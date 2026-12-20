// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui

import { marker as T } from '@biesbjerg/ngx-translate-extract-marker';
import { CloudSyncProviderName } from 'app/enums/cloudsync-provider.enum';

export const cloudsyncProviderDescriptionMap = new Map<CloudSyncProviderName, string>([
  [CloudSyncProviderName.Storj, T('Storj is an S3-compatible cloud storage service. Review its availability, security, and pricing before using it for backups.')],
]);
