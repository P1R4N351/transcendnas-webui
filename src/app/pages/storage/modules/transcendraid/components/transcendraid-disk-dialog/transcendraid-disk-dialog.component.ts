// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:License=MPL-2.0
// AI-NOTICE:Project=TranscendNAS
// AI-NOTICE:Repository=https://github.com/P1R4N351/transcendnas-webui
// SPDX-License-Identifier: MPL-2.0
// Copyright (c) 2026 PiSCES - The Piranesi-Satraj Composite Expert System.

import {
  ChangeDetectionStrategy, Component, Inject, signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import {
  MAT_DIALOG_DATA, MatDialogClose, MatDialogRef, MatDialogTitle,
} from '@angular/material/dialog';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { RequiresRolesDirective } from 'app/directives/requires-roles/requires-roles.directive';
import { Role } from 'app/enums/role.enum';
import { buildNormalizedFileSize } from 'app/helpers/file-size.utils';
import { Job } from 'app/interfaces/job.interface';
import { TranscendRaidDrive, TranscendRaidPool } from 'app/interfaces/transcendraid.interface';
import { DialogService } from 'app/modules/dialog/dialog.service';
import { UnusedDiskSelectComponent } from 'app/modules/forms/custom-selects/unused-disk-select/unused-disk-select.component';
import { FormActionsComponent } from 'app/modules/forms/ix-forms/components/form-actions/form-actions.component';
import { IxCheckboxComponent } from 'app/modules/forms/ix-forms/components/ix-checkbox/ix-checkbox.component';
import { IxFieldsetComponent } from 'app/modules/forms/ix-forms/components/ix-fieldset/ix-fieldset.component';
import { FormErrorHandlerService } from 'app/modules/forms/ix-forms/services/form-error-handler.service';
import { FakeProgressBarComponent } from 'app/modules/loader/components/fake-progress-bar/fake-progress-bar.component';
import { SnackbarService } from 'app/modules/snackbar/services/snackbar.service';
import { TestDirective } from 'app/modules/test-id/test.directive';
import { ApiService } from 'app/modules/websocket/api.service';
import { transcendRaidDriveLabel } from 'app/pages/storage/modules/transcendraid/utils/transcendraid.utils';

export interface TranscendRaidDiskDialogData {
  pool: TranscendRaidPool;
  /** The drive to replace; null adds a disk to the pool. */
  drive: TranscendRaidDrive | null;
}

/** Adds a disk to a TranscendRAID pool, or replaces one of its drives with a disk. */
@UntilDestroy()
@Component({
  selector: 'ix-transcendraid-disk-dialog',
  templateUrl: './transcendraid-disk-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    MatDialogTitle,
    ReactiveFormsModule,
    IxFieldsetComponent,
    UnusedDiskSelectComponent,
    IxCheckboxComponent,
    FormActionsComponent,
    MatButton,
    MatDialogClose,
    TestDirective,
    RequiresRolesDirective,
    FakeProgressBarComponent,
    TranslateModule,
  ],
})
export class TranscendRaidDiskDialogComponent {
  protected readonly requiredRoles = [Role.PoolWrite];
  protected readonly isLoading = signal(false);

  protected readonly form = this.fb.nonNullable.group({
    disk: ['', Validators.required],
    force_wipe: [false],
  });

  protected readonly driveLabel = this.data.drive ? transcendRaidDriveLabel(this.data.drive) : '';
  /** `d1 (sdc, 768 MiB)`, or `d1 (768 MiB)` for a detached drive. */
  protected readonly driveDescription = this.data.drive ? this.describe(this.data.drive) : '';

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private dialogService: DialogService,
    private dialogRef: MatDialogRef<TranscendRaidDiskDialogComponent, boolean>,
    private translate: TranslateService,
    private snackbar: SnackbarService,
    private formErrorHandler: FormErrorHandlerService,
    @Inject(MAT_DIALOG_DATA) protected data: TranscendRaidDiskDialogData,
  ) {}

  private describe(drive: TranscendRaidDrive): string {
    const size = buildNormalizedFileSize(drive.size);
    return drive.disk ? `${drive.drive_id} (${drive.disk}, ${size})` : `${drive.drive_id} (${size})`;
  }

  protected onSubmit(): void {
    const { disk, force_wipe: forceWipe } = this.form.getRawValue();
    const poolName = this.data.pool.name;
    let job$: Observable<Job<TranscendRaidPool>>;
    let title: string;
    let success: string;
    if (this.data.drive) {
      const params = { drive: this.driveLabel, disk, pool: poolName };
      job$ = this.api.job('transcendraid.pool.replace_disk', [
        poolName, { old: this.data.drive.drive_id, new: disk, force_wipe: forceWipe },
      ]);
      title = this.translate.instant('Replacing drive {drive} with {disk} in {pool}', params);
      success = this.translate.instant('Drive {drive} was replaced with {disk} in {pool}.', params);
    } else {
      const params = { disk, pool: poolName };
      job$ = this.api.job('transcendraid.pool.add_disk', [poolName, { disk, force_wipe: forceWipe }]);
      title = this.translate.instant('Adding {disk} to {pool}', params);
      success = this.translate.instant('{disk} was added to {pool}.', params);
    }

    this.isLoading.set(true);
    this.dialogService.jobDialog(job$, { title, canMinimize: true })
      .afterClosed()
      .pipe(untilDestroyed(this))
      .subscribe({
        next: () => this.snackbar.success(success),
        error: (error: unknown) => {
          this.isLoading.set(false);
          // The replace API names the new disk `new`; this form calls it `disk`.
          this.formErrorHandler.handleValidationErrors(error, this.form, { new: 'disk' });
        },
        // Also reached when the job dialog is minimized: the job keeps running.
        complete: () => this.dialogRef.close(true),
      });
  }
}
