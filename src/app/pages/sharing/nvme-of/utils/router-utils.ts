// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
import { Location } from '@angular/common';

export function setSubsystemNameInUrl(location: Location, name: string | null): void {
  const baseUrl = 'sharing/nvme-of';
  const newUrl = name ? `${baseUrl}/${encodeURIComponent(name)}` : baseUrl;
  location.replaceState(newUrl);
}
