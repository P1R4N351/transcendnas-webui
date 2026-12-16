// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui

import { AsyncPipe } from '@angular/common';
import {
  ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit,
} from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatMiniFabButton } from '@angular/material/button';
import { MatCard } from '@angular/material/card';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { MatTooltip } from '@angular/material/tooltip';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule } from '@ngx-translate/core';
import {
  Observable, combineLatest, forkJoin, of, take,
} from 'rxjs';
import { RequiresRolesDirective } from 'app/directives/requires-roles/requires-roles.directive';
import { Role } from 'app/enums/role.enum';
import { SystemUpdateStatus } from 'app/enums/system-update.enum';
import { filterAsync } from 'app/helpers/operators/filter-async.operator';
import { helptextSystemUpdate } from 'app/helptext/system/update';
import { Option } from 'app/interfaces/option.interface';
import { SystemUpdateTrains } from 'app/interfaces/system-update.interface';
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
  protected updatingProfile = false;
  private confirmedProfile: string | null = null;
  private lastTrainValue = '';
  private stateGeneration = 0;
  isUpdateRunning = false;
  checkable = false;
  singleDescription: string;
  trains: Option[] = [];
  profiles: Option[] = [];

  form = this.fb.nonNullable.group({
    auto_check: [{ value: false, disabled: true }],
    profile: ['GENERAL', Validators.required],
    train: ['', Validators.required],
  });

  protected readonly requiredRoles = [Role.SystemUpdateRead];
  protected readonly writeRoles = [Role.SystemUpdateWrite];
  protected readonly clickForInformationLink = helptextSystemUpdate.clickForInformationLink;
  protected readonly SystemUpdateStatus = SystemUpdateStatus;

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
        this.form.controls.auto_check.patchValue(isAutoDownloadOn, { emitEvent: false });
        this.confirmedProfile = profile;
        this.form.controls.profile.patchValue(profile, { emitEvent: false });
        this.profiles = Object.entries(profileChoices).map(([value, choice]) => ({
          value,
          label: `${choice.name} — ${choice.description}`,
        }));
        this.checkable = true;
        this.cdr.markForCheck();
        this.trainService.fullTrainList$.next(trains.trains);

        this.lastTrainValue = trains.selected || '';
        this.trainService.trainValue$.next(this.lastTrainValue);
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

    this.trainService.pendingTrainWrite$.pipe(untilDestroyed(this)).subscribe((pending) => {
      if (pending) {
        this.stateGeneration++;
        this.form.controls.profile.disable({ emitEvent: false });
        this.form.controls.train.disable({ emitEvent: false });
      } else if (!this.updatingProfile) {
        this.form.controls.profile.enable({ emitEvent: false });
        this.form.controls.train.enable({ emitEvent: false });
      }
      this.cdr.markForCheck();
    });

    this.trainService.trainValue$.pipe(untilDestroyed(this)).subscribe((trainValue) => {
      if (trainValue !== this.lastTrainValue) {
        this.stateGeneration++;
      }
      this.lastTrainValue = trainValue;
      this.form.controls.train.patchValue(trainValue, { emitEvent: false });
    });

    this.form.controls.train.valueChanges.pipe(untilDestroyed(this)).subscribe((newTrain) => {
      if (this.updatingProfile || !newTrain || newTrain === this.lastTrainValue) {
        return;
      }
      const previous = this.lastTrainValue;
      this.stateGeneration++;
      this.lastTrainValue = newTrain;
      this.trainService.onTrainChanged(newTrain, previous);
    });

    this.form.controls.profile.valueChanges.pipe(
      filterAsync(() => this.authService.hasRole(Role.SystemUpdateWrite)),
      untilDestroyed(this),
    ).subscribe((profile) => {
      if (!this.confirmedProfile || this.updatingProfile || this.trainService.pendingTrainWrite$.value
          || profile === this.confirmedProfile) {
        return;
      }
      this.trainService.invalidateCheck();
      this.stateGeneration++;
      this.updatingProfile = true;
      this.form.controls.profile.disable({ emitEvent: false });
      this.form.controls.train.disable({ emitEvent: false });
      this.api.call('update.set_profile', [profile]).pipe(take(1), untilDestroyed(this)).subscribe({
        next: () => {
          this.confirmedProfile = profile;
          this.trainService.getTrains().pipe(take(1), untilDestroyed(this)).subscribe({
            next: (trains) => {
              this.applyProfileTrains(trains);
              this.finishProfileUpdate();
              this.trainService.check();
            },
            error: (error: unknown) => {
              // The profile was saved; retain it and let Refresh retry the train lookup.
              this.finishProfileUpdate();
              this.errorHandler.showErrorModal(error);
            },
          });
        },
        error: (error: unknown) => {
          this.form.controls.profile.setValue(this.confirmedProfile, { emitEvent: false });
          this.finishProfileUpdate();
          this.errorHandler.showErrorModal(error);
        },
      });
    });

    combineLatest([
      this.api.call('system.security.config'),
      this.authService.hasRole(Role.SystemUpdateWrite),
    ]).pipe(take(1), untilDestroyed(this)).subscribe(([config, canWrite]) => {
      if (config.enable_gpos_stig || !canWrite) {
        return;
      }
      this.form.controls.auto_check.enable({ emitEvent: false });
      this.form.controls.auto_check.valueChanges.pipe(untilDestroyed(this)).subscribe((value) => {
        this.trainService.toggleAutoCheck(value);
      });
    });
  }

  protected refreshTrains(): void {
    if (this.updatingProfile || this.trainService.pendingTrainWrite$.value) {
      return;
    }
    const request = ++this.stateGeneration;
    const profile = this.form.controls.profile.value;
    const train = this.form.controls.train.value;
    this.trainService.getTrains().pipe(take(1), untilDestroyed(this)).subscribe({
      next: (trains) => {
        if (request !== this.stateGeneration || this.updatingProfile || this.trainService.pendingTrainWrite$.value
            || profile !== this.form.controls.profile.value || train !== this.form.controls.train.value) {
          return;
        }
        this.applyProfileTrains(trains);
        this.trainService.check();
      },
      error: (error: unknown) => {
        if (request === this.stateGeneration) {
          this.errorHandler.showErrorModal(error);
        }
      },
    });
  }

  private applyProfileTrains(trains: SystemUpdateTrains): void {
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
    this.lastTrainValue = trains.selected || '';
    this.trainService.trainValue$.next(this.lastTrainValue);
    this.form.controls.train.patchValue(this.lastTrainValue, { emitEvent: false });
    this.cdr.markForCheck();
  }

  private finishProfileUpdate(): void {
    this.updatingProfile = false;
    if (this.confirmedProfile) {
      this.form.controls.profile.setValue(this.confirmedProfile, { emitEvent: false });
    }
    this.form.controls.profile.enable({ emitEvent: false });
    this.form.controls.train.enable({ emitEvent: false });
    this.cdr.markForCheck();
  }

}
