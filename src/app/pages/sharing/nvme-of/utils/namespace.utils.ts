// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
import { NvmeOfNamespaceType } from 'app/enums/nvme-of.enum';
import { zvolPath } from 'app/helpers/storage.helper';

/**
 * Detects the namespace type based on the device path.
 * ZVOL paths start with '/dev/zvol/', everything else is treated as FILE.
 */
export function getNamespaceType(devicePath: string): NvmeOfNamespaceType {
  if (devicePath.startsWith(zvolPath)) {
    return NvmeOfNamespaceType.Zvol;
  }
  return NvmeOfNamespaceType.File;
}
