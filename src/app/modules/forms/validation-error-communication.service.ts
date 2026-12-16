// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
import { Injectable, OnDestroy } from '@angular/core';
import { ReplaySubject } from 'rxjs';

export interface ValidationErrorEvent {
  fieldName: string;
}

@Injectable({ providedIn: 'root' })
export class ValidationErrorCommunicationService implements OnDestroy {
  private validationErrorSubject = new ReplaySubject<ValidationErrorEvent>(1);

  /**
   * Observable stream of validation errors for components to subscribe to
   */
  validationErrors$ = this.validationErrorSubject.asObservable();

  /**
   * Notify components about a validation error for a specific field
   * @param fieldName The name of the field with validation error
   */
  notifyValidationError(fieldName: string): void {
    this.validationErrorSubject.next({ fieldName });
  }

  /**
   * Cleanup resources when service is destroyed
   */
  ngOnDestroy(): void {
    this.validationErrorSubject.complete();
  }
}
