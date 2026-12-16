/*
 * AI-NOTICE:Schema-Version=0.1
 * AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
 * AI-NOTICE:License=GPL-3.0-only
 * AI-NOTICE:Project=genasis
 * AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
 */

import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatCard, MatCardContent } from '@angular/material/card';
import { Store } from '@ngrx/store';
import { take } from 'rxjs';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { RequiresRolesDirective } from 'app/directives/requires-roles/requires-roles.directive';
import { Role } from 'app/enums/role.enum';
import { isApiError, isErrorResponse } from 'app/helpers/api.helper';
import { FormActionsComponent } from 'app/modules/forms/ix-forms/components/form-actions/form-actions.component';
import { FormErrorHandlerService } from 'app/modules/forms/ix-forms/services/form-error-handler.service';
import { IxFieldsetComponent } from 'app/modules/forms/ix-forms/components/ix-fieldset/ix-fieldset.component';
import { IxTextareaComponent } from 'app/modules/forms/ix-forms/components/ix-textarea/ix-textarea.component';
import { DialogService } from 'app/modules/dialog/dialog.service';
import { SlideInRef } from 'app/modules/slide-ins/slide-in-ref';
import { ModalHeaderComponent } from 'app/modules/slide-ins/components/modal-header/modal-header.component';
import { SnackbarService } from 'app/modules/snackbar/services/snackbar.service';
import { TestDirective } from 'app/modules/test-id/test.directive';
import { ApiService } from 'app/modules/websocket/api.service';
import { AppState } from 'app/store';
import { systemInfoUpdated } from 'app/store/system-info/system-info.actions';

@Component({
  selector: 'ix-supporter-receipt',
  templateUrl: './supporter-receipt.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    ModalHeaderComponent,
    MatCard,
    MatCardContent,
    ReactiveFormsModule,
    IxFieldsetComponent,
    IxTextareaComponent,
    FormActionsComponent,
    RequiresRolesDirective,
    MatButton,
    TestDirective,
    TranslateModule,
  ],
})
export class SupporterReceiptComponent implements OnDestroy {
  private destroyed = false;
  protected readonly requiredRoles = [Role.FullAdmin];
  protected readonly receipt = { fcName: 'receipt', label: 'Signed supporter receipt or revocation' };
  protected readonly form = this.fb.nonNullable.group({
    receipt: ['', Validators.required],
  });
  protected isFormLoading = false;

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private store: Store<AppState>,
    private snackbar: SnackbarService,
    private translate: TranslateService,
    private cdr: ChangeDetectorRef,
    private dialog: DialogService,
    private errorHandler: FormErrorHandlerService,
    public slideInRef: SlideInRef<undefined, boolean>,
  ) {}

  ngOnDestroy(): void {
    this.destroyed = true;
  }

  onSubmit(kind: 'receipt' | 'revocation'): void {
    if (this.form.invalid || this.isFormLoading) {
      return;
    }
    this.isFormLoading = true;
    const record = this.form.controls.receipt.value.trim();
    const request = kind === 'receipt'
      ? this.api.call('supporter.import_receipts', [[record]])
      : this.api.call('supporter.import_revocations', [[record]]);
    request.pipe(take(1)).subscribe({
      next: (status) => {
        this.isFormLoading = false;
        this.store.dispatch(systemInfoUpdated());
        if (this.destroyed) {
          return;
        }
        this.snackbar.success(this.translate.instant('Verified supporter badges remaining: {count}', {
          count: status.badges.length,
        }));
        this.slideInRef.close({ response: true, error: null });
      },
      error: (error: unknown) => {
        this.isFormLoading = false;
        if (this.destroyed) {
          return;
        }
        const reason = isErrorResponse(error) && isApiError(error.error.data)
          ? error.error.data.reason
          : '';
        if (reason.startsWith('Invalid supporter receipt:') || reason.startsWith('Invalid supporter revocation:')) {
          this.dialog.error({
            title: this.translate.instant('Signed record rejected'),
            message: this.translate.instant('The signed record could not be verified. Check the record and try again.'),
          });
        } else {
          this.errorHandler.handleValidationErrors(error, this.form);
        }
        this.cdr.markForCheck();
      },
    });
  }
}
