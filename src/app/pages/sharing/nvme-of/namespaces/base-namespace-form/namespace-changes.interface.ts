// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
import { NvmeOfNamespaceType } from 'app/enums/nvme-of.enum';

export interface NamespaceChanges {
  device_path: string;
  device_type: NvmeOfNamespaceType;
  filesize: number | null;
}
