// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:License=MPL-2.0
// AI-NOTICE:Project=TranscendNAS
// AI-NOTICE:Repository=https://github.com/P1R4N351/transcendnas-webui
// SPDX-License-Identifier: MPL-2.0
// Copyright (c) 2026 PiSCES - The Piranesi-Satraj Composite Expert System.

import {
  ChangeDetectionStrategy, Component, Inject, signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import {
  MAT_DIALOG_DATA, MatDialogClose, MatDialogRef, MatDialogTitle,
} from '@angular/material/dialog';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import { RequiresRolesDirective } from 'app/directives/requires-roles/requires-roles.directive';
import { Role } from 'app/enums/role.enum';
import {
  TranscendRaidRedundancy, transcendRaidMinDrives, transcendRaidRedundancyLabels,
} from 'app/enums/transcendraid.enum';
import { mapToOptions } from 'app/helpers/options.helper';
import { TranscendRaidPool } from 'app/interfaces/transcendraid.interface';
import { DialogService } from 'app/modules/dialog/dialog.service';
import { FormActionsComponent } from 'app/modules/forms/ix-forms/components/form-actions/form-actions.component';
import { IxFieldsetComponent } from 'app/modules/forms/ix-forms/components/ix-fieldset/ix-fieldset.component';
import { IxRadioGroupComponent } from 'app/modules/forms/ix-forms/components/ix-radio-group/ix-radio-group.component';
import { FormErrorHandlerService } from 'app/modules/forms/ix-forms/services/form-error-handler.service';
import { FakeProgressBarComponent } from 'app/modules/loader/components/fake-progress-bar/fake-progress-bar.component';
import { SnackbarService } from 'app/modules/snackbar/services/snackbar.service';
import { TestDirective } from 'app/modules/test-id/test.directive';
import { ApiService } from 'app/modules/websocket/api.service';
import { isRetiredDrive } from 'app/pages/storage/modules/transcendraid/utils/transcendraid.utils';

/** Converts a TranscendRAID pool online between single (SDR) and dual (DDR) redundancy. */
@UntilDestroy()
@Component({
  selector: 'ix-transcendraid-redundancy-dialog',
  templateUrl: './transcendraid-redundancy-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    MatDialogTitle,
    ReactiveFormsModule,
    IxFieldsetComponent,
    IxRadioGroupComponent,
    FormActionsComponent,
    MatButton,
    MatDialogClose,
    TestDirective,
    RequiresRolesDirective,
    FakeProgressBarComponent,
    TranslateModule,
  ],
})
export class TranscendRaidRedundancyDialogComponent {
  protected readonly requiredRoles = [Role.PoolWrite];
  protected readonly isLoading = signal(false);
  protected readonly options$ = of(mapToOptions(transcendRaidRedundancyLabels, this.translate));
  protected readonly activeDrives = this.pool.drives.filter((drive) => !isRetiredDrive(drive)).length;
  protected readonly ddrMinDrives = transcendRaidMinDrives[TranscendRaidRedundancy.Ddr];

  protected readonly form = this.fb.nonNullable.group({
    redundancy: [this.pool.redundancy],
  });

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private dialogService: DialogService,
    private dialogRef: MatDialogRef<TranscendRaidRedundancyDialogComponent, boolean>,
    private translate: TranslateService,
    private snackbar: SnackbarService,
    private formErrorHandler: FormErrorHandlerService,
    @Inject(MAT_DIALOG_DATA) protected pool: TranscendRaidPool,
  ) {}

  protected get isUnchanged(): boolean {
    return this.form.controls.redundancy.value === this.pool.redundancy;
  }

  protected onSubmit(): void {
    const { redundancy } = this.form.getRawValue();
    const params = { pool: this.pool.name, redundancy };
    this.isLoading.set(true);
    this.dialogService.jobDialog(
      this.api.job('transcendraid.pool.set_redundancy', [this.pool.name, { redundancy }]),
      { title: this.translate.instant('Converting {pool} to {redundancy}', params), canMinimize: true },
    )
      .afterClosed()
      .pipe(untilDestroyed(this))
      .subscribe({
        next: () => this.snackbar.success(this.translate.instant('Pool {pool} now uses {redundancy}.', params)),
        error: (error: unknown) => {
          this.isLoading.set(false);
          this.formErrorHandler.handleValidationErrors(error, this.form);
        },
        complete: () => this.dialogRef.close(true),
      });
  }
}
