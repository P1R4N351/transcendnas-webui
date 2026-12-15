// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui

import { AsyncPipe } from '@angular/common';
import {
  ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatMiniFabButton } from '@angular/material/button';
import { MatCard } from '@angular/material/card';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { MatTooltip } from '@angular/material/tooltip';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule } from '@ngx-translate/core';
import {
  Observable, forkJoin, map, of, pairwise, switchMap,
} from 'rxjs';
import { RequiresRolesDirective } from 'app/directives/requires-roles/requires-roles.directive';
import { Role } from 'app/enums/role.enum';
import { SystemUpdateStatus } from 'app/enums/system-update.enum';
import { filterAsync } from 'app/helpers/operators/filter-async.operator';
import { helptextSystemUpdate } from 'app/helptext/system/update';
import { Option } from 'app/interfaces/option.interface';
import { AuthService } from 'app/modules/auth/auth.service';
import { IxCheckboxComponent } from 'app/modules/forms/ix-forms/components/ix-checkbox/ix-checkbox.component';
import { IxSelectComponent } from 'app/modules/forms/ix-forms/components/ix-select/ix-select.component';
import { IxIconComponent } from 'app/modules/ix-icon/ix-icon.component';
import { TestDirective } from 'app/modules/test-id/test.directive';
import { ApiService } from 'app/modules/websocket/api.service';
import { TrainService } from 'app/pages/system/update/services/train.service';
import { UpdateService } from 'app/pages/system/update/services/update.service';
import { ErrorHandlerService } from 'app/services/error-handler.service';
import { SystemGeneralService } from 'app/services/system-general.service';

@UntilDestroy()
@Component({
  selector: 'ix-train-card',
  styleUrls: ['train-card.component.scss'],
  templateUrl: './train-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    MatCard,
    MatProgressSpinner,
    ReactiveFormsModule,
    RequiresRolesDirective,
    IxCheckboxComponent,
    IxSelectComponent,
    MatMiniFabButton,
    MatTooltip,
    TestDirective,
    IxIconComponent,
    TranslateModule,
    AsyncPipe,
  ],
})
export class TrainCardComponent implements OnInit {
  private updatingProfile = false;
  isUpdateRunning = false;
  checkable = false;
  singleDescription: string;
  trains: Option[] = [];
  profiles: Option[] = [];

  form = this.fb.nonNullable.group({
    auto_check: [false],
    profile: ['GENERAL', Validators.required],
    train: ['', Validators.required],
  });

  protected readonly requiredRoles = [Role.SystemUpdateRead];
  protected readonly writeRoles = [Role.SystemUpdateWrite];
  protected readonly clickForInformationLink = helptextSystemUpdate.clickForInformationLink;
  protected readonly SystemUpdateStatus = SystemUpdateStatus;
  protected readonly isStigMode = toSignal(this.api.call('system.security.config').pipe(
    map((config) => config.enable_gpos_stig),
  ));

  constructor(
    private api: ApiService,
    private sysGenService: SystemGeneralService,
    private fb: FormBuilder,
    private authService: AuthService,
    protected trainService: TrainService,
    protected updateService: UpdateService,
    private cdr: ChangeDetectorRef,
    private errorHandler: ErrorHandlerService,
  ) {
    this.sysGenService.updateRunning.pipe(untilDestroyed(this)).subscribe((isUpdating: string) => {
      this.isUpdateRunning = isUpdating === 'true';
      this.cdr.markForCheck();
    });
  }

  get trains$(): Observable<Option[]> {
    return of(this.trains);
  }

  get profiles$(): Observable<Option[]> {
    return of(this.profiles);
  }

  ngOnInit(): void {
    forkJoin([
      this.trainService.getAutoDownload(),
      this.trainService.getTrains(),
      this.api.call('update.get_profile'),
      this.api.call('update.profile_choices'),
    ]).pipe(untilDestroyed(this)).subscribe({
      next: ([isAutoDownloadOn, trains, profile, profileChoices]) => {
        this.form.controls.auto_check.patchValue(isAutoDownloadOn);
        this.form.controls.profile.patchValue(profile);
        this.profiles = Object.entries(profileChoices).map(([value, choice]) => ({
          value,
          label: `${choice.name} — ${choice.description}`,
        }));
        this.checkable = true;
        this.cdr.markForCheck();
        this.trainService.fullTrainList$.next(trains.trains);

        this.trainService.trainValue$.next(trains.selected || '');
        this.trainService.selectedTrain$.next(trains.selected);

        if (isAutoDownloadOn) {
          this.trainService.check();
        }

        this.trains = Object.entries(trains.trains).map(([name, train]) => ({
          label: train.description,
          value: name,
        }));
        if (this.trains.length > 0) {
          this.singleDescription = Object.values(trains.trains)[0]?.description;
        }

        let currentTrainDescription = '';

        if (trains.trains[trains.current]) {
          if (trains.trains[trains.current].description.toLowerCase().includes('[nightly]')) {
            currentTrainDescription = '[nightly]';
          } else if (trains.trains[trains.current].description.toLowerCase().includes('[release]')) {
            currentTrainDescription = '[release]';
          } else if (trains.trains[trains.current].description.toLowerCase().includes('[prerelease]')) {
            currentTrainDescription = '[prerelease]';
          } else {
            currentTrainDescription = trains.trains[trains.selected].description.toLowerCase();
          }
        }
        this.trainService.currentTrainDescription$.next(currentTrainDescription);
        // To remember train description if user switches away and then switches back
        this.trainService.trainDescriptionOnPageLoad$.next(currentTrainDescription);

        this.cdr.markForCheck();
      },
      error: (error: unknown) => {
        this.errorHandler.showErrorModal(error);
      },
    });

    this.trainService.trainValue$.pipe(untilDestroyed(this)).subscribe((trainValue) => {
      this.form.controls.train.patchValue(trainValue);
    });

    this.form.controls.train.valueChanges.pipe(pairwise(), untilDestroyed(this)).subscribe(([prevTrain, newTrain]) => {
      if (!this.updatingProfile) {
        this.trainService.onTrainChanged(newTrain, prevTrain);
      }
    });

    this.form.controls.profile.valueChanges.pipe(
      pairwise(),
      filterAsync(() => this.authService.hasRole(Role.SystemUpdateWrite)),
      untilDestroyed(this),
    ).subscribe(([previous, profile]) => {
      this.api.call('update.set_profile', [profile]).pipe(
        switchMap(() => this.trainService.getTrains()),
        untilDestroyed(this),
      ).subscribe({
        next: (trains) => {
          this.updatingProfile = true;
          this.trains = Object.entries(trains.trains).map(([value, train]) => ({
            value,
            label: train.description,
          }));
          this.singleDescription = Object.values(trains.trains)[0]?.description;
          const selectedDescription = trains.trains[trains.selected]?.description?.toLowerCase() ?? '';
          this.trainService.currentTrainDescription$.next(selectedDescription);
          this.trainService.trainDescriptionOnPageLoad$.next(selectedDescription);
          this.trainService.fullTrainList$.next(trains.trains);
          this.trainService.selectedTrain$.next(trains.selected);
          this.trainService.trainValue$.next(trains.selected);
          this.form.controls.train.patchValue(trains.selected, { emitEvent: false });
          this.updatingProfile = false;
          this.trainService.check();
          this.cdr.markForCheck();
        },
        error: (error: unknown) => {
          this.form.controls.profile.patchValue(previous, { emitEvent: false });
          this.errorHandler.showErrorModal(error);
        },
      });
    });

    if (!this.isStigMode()) {
      this.form.controls.auto_check.valueChanges.pipe(
        filterAsync(() => this.authService.hasRole(Role.SystemUpdateWrite)),
        untilDestroyed(this),
      ).subscribe(() => {
        this.trainService.toggleAutoCheck(this.form.controls.auto_check.value);
      });
    }
  }
}
