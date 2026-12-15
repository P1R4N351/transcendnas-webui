// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
import { marker as T } from '@biesbjerg/ngx-translate-extract-marker';
import { UiSearchableElement } from 'app/modules/global-search/interfaces/ui-searchable-element.interface';

export const subsystemDetailsElements = {
  hierarchy: [T('Shares'), T('NVMe-oF')],
  anchorRouterLink: ['/sharing', 'nvme-of'],
  elements: {
    detailsCard: { hierarchy: [T('Details')] },
    namespacesCard: { hierarchy: [T('Namespaces')] },
    portsCard: { hierarchy: [T('Ports')] },
    hostsCard: { hierarchy: [T('Associated Hosts')] },
  },
} satisfies UiSearchableElement;
