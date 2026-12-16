// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
import { marker as T } from '@biesbjerg/ngx-translate-extract-marker';
import { EmptyType } from 'app/enums/empty-type.enum';
import { EmptyConfig } from 'app/interfaces/empty-config.interface';
import { iconMarker } from 'app/modules/ix-icon/icon-marker.util';

export const nvmeOfEmptyConfig: EmptyConfig = {
  type: EmptyType.NoPageData,
  title: T('No NVMe-oF subsystems'),
  icon: iconMarker('ix-nvme-share'),
  large: true,
  message: T('Create a subsystem to share block storage using NVMe over Fabrics.'),
};
