// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
import { ValidationErrorCommunicationService } from './validation-error-communication.service';

describe('ValidationErrorCommunicationService', () => {
  it('delivers active errors without replaying them to a later form', () => {
    const service = new ValidationErrorCommunicationService();
    const first = jest.fn();
    const firstSubscription = service.validationErrors$.subscribe(first);

    service.notifyValidationError('name');
    expect(first).toHaveBeenCalledWith({ fieldName: 'name' });
    firstSubscription.unsubscribe();

    const second = jest.fn();
    service.validationErrors$.subscribe(second);
    expect(second).not.toHaveBeenCalled();

    service.notifyValidationError('path');
    expect(second).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledWith({ fieldName: 'path' });
    service.ngOnDestroy();
  });
});
