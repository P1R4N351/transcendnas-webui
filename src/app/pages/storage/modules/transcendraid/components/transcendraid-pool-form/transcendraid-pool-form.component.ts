// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:License=MPL-2.0
// AI-NOTICE:Project=TranscendNAS
// AI-NOTICE:Repository=https://github.com/P1R4N351/transcendnas-webui
// SPDX-License-Identifier: MPL-2.0
// Copyright (c) 2026 PiSCES - The Piranesi-Satraj Composite Expert System.

import {
  ChangeDetectionStrategy, Component, OnInit, signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatCheckbox } from '@angular/material/checkbox';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { sortBy } from 'lodash-es';
import {
  catchError, combineLatest, debounceTime, filter, map, Observable, of, startWith, switchMap,
} from 'rxjs';
import { RequiresRolesDirective } from 'app/directives/requires-roles/requires-roles.directive';
import { Role } from 'app/enums/role.enum';
import {
  TranscendRaidRedundancy, transcendRaidMinDrives, transcendRaidRedundancyLabels,
} from 'app/enums/transcendraid.enum';
import { mapToOptions } from 'app/helpers/options.helper';
import { DetailsDisk } from 'app/interfaces/disk.interface';
import { TranscendRaidPlan } from 'app/interfaces/transcendraid.interface';
import { buildNormalizedFileSize } from 'app/helpers/file-size.utils';
import { DialogService } from 'app/modules/dialog/dialog.service';
import { FormActionsComponent } from 'app/modules/forms/ix-forms/components/form-actions/form-actions.component';
import { IxCheckboxComponent } from 'app/modules/forms/ix-forms/components/ix-checkbox/ix-checkbox.component';
import { IxErrorsComponent } from 'app/modules/forms/ix-forms/components/ix-errors/ix-errors.component';
import { IxFieldsetComponent } from 'app/modules/forms/ix-forms/components/ix-fieldset/ix-fieldset.component';
import { IxInputComponent } from 'app/modules/forms/ix-forms/components/ix-input/ix-input.component';
import { IxRadioGroupComponent } from 'app/modules/forms/ix-forms/components/ix-radio-group/ix-radio-group.component';
import { FormErrorHandlerService } from 'app/modules/forms/ix-forms/services/form-error-handler.service';
import { FileSizePipe } from 'app/modules/pipes/file-size/file-size.pipe';
import { ModalHeaderComponent } from 'app/modules/slide-ins/components/modal-header/modal-header.component';
import { SlideInRef } from 'app/modules/slide-ins/slide-in-ref';
import { SnackbarService } from 'app/modules/snackbar/services/snackbar.service';
import { TestDirective } from 'app/modules/test-id/test.directive';
import { ApiService } from 'app/modules/websocket/api.service';
import { ErrorHandlerService } from 'app/services/error-handler.service';

/** Mirrors POOL_NAME_RE in the middleware's TranscendRAID plugin. */
export const transcendRaidPoolNamePattern = /^[a-z][a-z0-9_-]{1,31}$/;

export interface TranscendRaidDiskChoice {
  name: string;
  size: number;
  description: string;
  /** Pool that already uses the disk; such a disk cannot be selected. */
  transcendRaidPool: string | null;
  exportedZpool: string | null;
}

interface PlanState {
  plan: TranscendRaidPlan | null;
  error: string | null;
  /** The disks the plan was computed for, in order: the plan's drive dN is disks[N]. */
  disks: string[];
}

/** Creates a TranscendRAID pool from two or more disks of any sizes. */
@UntilDestroy()
@Component({
  selector: 'ix-transcendraid-pool-form',
  templateUrl: './transcendraid-pool-form.component.html',
  styleUrls: ['./transcendraid-pool-form.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    ModalHeaderComponent,
    ReactiveFormsModule,
    IxFieldsetComponent,
    IxInputComponent,
    IxRadioGroupComponent,
    IxCheckboxComponent,
    IxErrorsComponent,
    MatCheckbox,
    FormActionsComponent,
    MatButton,
    TestDirective,
    RequiresRolesDirective,
    FileSizePipe,
    TranslateModule,
  ],
})
export class TranscendRaidPoolFormComponent implements OnInit {
  protected readonly requiredRoles = [Role.PoolWrite];
  protected readonly isLoading = signal(false);
  protected readonly areDisksLoading = signal(true);
  protected readonly diskChoices = signal<TranscendRaidDiskChoice[]>([]);
  protected readonly isPlanning = signal(false);
  protected readonly planState = signal<PlanState>({ plan: null, error: null, disks: [] });
  protected readonly redundancyOptions$ = of(mapToOptions(transcendRaidRedundancyLabels, this.translate));

  protected readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.pattern(transcendRaidPoolNamePattern)]],
    redundancy: [TranscendRaidRedundancy.Sdr],
    disks: [[] as string[]],
    force_wipe: [false],
  });

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private dialogService: DialogService,
    private translate: TranslateService,
    private snackbar: SnackbarService,
    private errorHandler: ErrorHandlerService,
    private formErrorHandler: FormErrorHandlerService,
    public slideInRef: SlideInRef<undefined, boolean>,
  ) {
    this.slideInRef.requireConfirmationWhen(() => of(this.form.dirty));
  }

  protected get minDisks(): number {
    return transcendRaidMinDrives[this.form.controls.redundancy.value];
  }

  protected get hasEnoughDisks(): boolean {
    return this.form.controls.disks.value.length >= this.minDisks;
  }

  ngOnInit(): void {
    this.loadDisks();
    this.planOnChanges();
  }

  /** Size, model and serial, e.g. `4 GiB, Disk B SB`. */
  protected diskSummary(disk: TranscendRaidDiskChoice): string {
    return [buildNormalizedFileSize(disk.size), disk.description].filter(Boolean).join(', ');
  }

  protected isSelected(disk: string): boolean {
    return this.form.controls.disks.value.includes(disk);
  }

  /** Keeps disks in the order they were selected; the plan numbers drives in that order. */
  protected toggleDisk(disk: string, isChecked: boolean): void {
    const others = this.form.controls.disks.value.filter((selected) => selected !== disk);
    this.form.controls.disks.setValue(isChecked ? [...others, disk] : others);
    this.form.controls.disks.markAsDirty();
  }

  /** The plan names drives d0, d1, ... in the order of the planned disks. */
  protected zoneDisks(memberIds: string[]): string {
    const disks = this.planState().disks;
    return memberIds.map((driveId) => disks[Number(driveId.replace(/^d/, ''))] ?? driveId).join(', ');
  }

  protected onSubmit(): void {
    const values = this.form.getRawValue();
    const confirmed$: Observable<boolean> = values.force_wipe
      ? this.dialogService.confirm({
        title: this.translate.instant('Erase Disks'),
        message: this.translate.instant(
          'Everything on {disks} is erased, including partition tables and filesystem signatures.',
          { disks: values.disks.join(', ') },
        ),
        buttonText: this.translate.instant('Erase and Create'),
        buttonColor: 'warn',
      })
      : of(true);

    confirmed$.pipe(filter(Boolean), untilDestroyed(this)).subscribe(() => this.createPool());
  }

  private createPool(): void {
    const values = this.form.getRawValue();
    this.isLoading.set(true);
    this.dialogService.jobDialog(
      this.api.job('transcendraid.pool.create', [values]),
      {
        title: this.translate.instant('Creating TranscendRAID pool {pool}', { pool: values.name }),
        canMinimize: true,
      },
    )
      .afterClosed()
      .pipe(untilDestroyed(this))
      .subscribe({
        next: () => this.snackbar.success(this.translate.instant('Pool {pool} was created.', { pool: values.name })),
        error: (error: unknown) => {
          this.isLoading.set(false);
          this.formErrorHandler.handleValidationErrors(error, this.form);
        },
        // Also reached when the job dialog is minimized: the job keeps running.
        complete: () => this.slideInRef.close({ response: true, error: null }),
      });
  }

  private loadDisks(): void {
    this.api.call('disk.details')
      .pipe(this.errorHandler.catchError(), untilDestroyed(this))
      .subscribe((details) => {
        const disks = [
          ...details.unused,
          // Disks of exported ZFS pools may be reused; TranscendRAID members are shown but cannot be picked.
          ...details.used.filter((disk) => disk.exported_zpool || disk.transcendraid_pool),
        ];
        this.diskChoices.set(sortBy(disks.map((disk) => this.toChoice(disk)), 'name'));
        this.areDisksLoading.set(false);
      });
  }

  private toChoice(disk: DetailsDisk): TranscendRaidDiskChoice {
    return {
      name: disk.name,
      size: disk.size,
      description: [disk.model, disk.serial].filter(Boolean).join(' '),
      transcendRaidPool: disk.transcendraid_pool || null,
      exportedZpool: disk.exported_zpool || null,
    };
  }

  private planOnChanges(): void {
    const { redundancy, disks } = this.form.controls;
    combineLatest([
      redundancy.valueChanges.pipe(startWith(redundancy.value)),
      disks.valueChanges.pipe(startWith(disks.value)),
    ])
      .pipe(
        debounceTime(300),
        switchMap(([selectedRedundancy, selectedDisks]) => {
          if (selectedDisks.length < transcendRaidMinDrives[selectedRedundancy]) {
            return of<PlanState>({ plan: null, error: null, disks: [] });
          }
          this.isPlanning.set(true);
          return this.api.call('transcendraid.pool.plan', [{ redundancy: selectedRedundancy, disks: selectedDisks }]).pipe(
            map((plan): PlanState => ({ plan, error: null, disks: selectedDisks })),
            catchError((error: unknown) => of<PlanState>({
              plan: null, error: this.errorText(error), disks: selectedDisks,
            })),
          );
        }),
        untilDestroyed(this),
      )
      .subscribe((state) => {
        this.isPlanning.set(false);
        this.planState.set(state);
      });
  }

  private errorText(error: unknown): string {
    const report = this.errorHandler.parseError(error);
    const reports = Array.isArray(report) ? report : [report];
    return reports.map((item) => item.message).join(' ');
  }
}
