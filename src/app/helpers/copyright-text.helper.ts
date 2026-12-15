// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
import { environment } from 'environments/environment';
import { ProductType } from 'app/enums/product-type.enum';

export function getCopyrightHtml(_productType?: ProductType): string {
  return `© ${environment.buildYear} Transcend Spectrum Inc.`;
}
