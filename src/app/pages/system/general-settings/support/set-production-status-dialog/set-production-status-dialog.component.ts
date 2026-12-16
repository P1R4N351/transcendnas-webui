/*
 * AI-NOTICE:Schema-Version=0.1
 * AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
 * AI-NOTICE:License=GPL-3.0-only
 * AI-NOTICE:Project=genasis
 * AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
 */

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatButton } from '@angular/material/button';
import {
  MatDialogRef, MatDialogTitle, MatDialogContent, MatDialogActions, MatDialogClose,
} from '@angular/material/dialog';
import { UntilDestroy } from '@ngneat/until-destroy';
import { TranslateModule } from '@ngx-translate/core';
import { RequiresRolesDirective } from 'app/directives/requires-roles/requires-roles.directive';
import { Role } from 'app/enums/role.enum';
import { FormActionsComponent } from 'app/modules/forms/ix-forms/components/form-actions/form-actions.component';
import { TestDirective } from 'app/modules/test-id/test.directive';

export interface SetProductionStatusDialogResult {
  sendInitialDebug: boolean;
}

@UntilDestroy()
@Component({
  selector: 'ix-set-production-status-dialog',
  templateUrl: './set-production-status-dialog.component.html',
  styleUrls: ['./set-production-status-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    MatDialogTitle,
    MatDialogContent,
    FormActionsComponent,
    MatDialogActions,
    MatButton,
    TestDirective,
    MatDialogClose,
    RequiresRolesDirective,
    TranslateModule,
  ],
})
export class SetProductionStatusDialogComponent {
  protected readonly requiredRoles = [Role.FullAdmin];

  constructor(
    private dialogRef: MatDialogRef<SetProductionStatusDialogComponent, SetProductionStatusDialogResult>,
  ) { }

  onSubmit(): void {
    this.dialogRef.close({ sendInitialDebug: false });
  }
}
