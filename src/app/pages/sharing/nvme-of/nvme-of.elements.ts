// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
import { marker as T } from '@biesbjerg/ngx-translate-extract-marker';
import { UiSearchableElement } from 'app/modules/global-search/interfaces/ui-searchable-element.interface';

export const nvmeOfElements = {
  hierarchy: [T('Shares'), T('NVMe-oF')],
  anchorRouterLink: ['/sharing', 'nvme-of'],
  synonyms: [T('NVMeOF')],
  elements: {
    config: {
      hierarchy: [T('Global Configuration')],
      anchor: 'global-configuration',
    },
    addSubsystem: {
      hierarchy: [T('Add Subsystem')],
      synonyms: [T('Create Subsystem'), T('New Subsystem')],
      anchor: 'add-subsystem',
    },
  },
} satisfies UiSearchableElement;
