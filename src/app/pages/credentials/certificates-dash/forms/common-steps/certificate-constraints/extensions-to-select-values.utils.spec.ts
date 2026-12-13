// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=truenas-webui
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
import {
  extensionsToSelectValues,
} from 'app/pages/credentials/certificates-dash/forms/common-steps/certificate-constraints/extensions-to-select-values.utils';

describe('extensionsToSelectValues', () => {
  it('converts a dictionary of boolean keys with true value to an array of strings', () => {
    expect(extensionsToSelectValues({
      digital_signature: true,
      content_commitment: false,
      key_agreement: true,
    })).toEqual(['digital_signature', 'key_agreement']);
  });
});
