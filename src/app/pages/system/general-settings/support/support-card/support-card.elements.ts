// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
import { marker as T } from '@biesbjerg/ngx-translate-extract-marker';
import { UiSearchableElement } from 'app/modules/global-search/interfaces/ui-searchable-element.interface';

export const supportCardElements = {
  hierarchy: [T('System'), T('Support')],
  anchorRouterLink: ['/system', 'support'],
  elements: {
    support: {
      anchor: 'support',
    },
    updateLicense: {
      hierarchy: [T('License')],
      synonyms: [
        T('Update License'),
        T('Add License'),
        T('License Update'),
      ],
    },
    reportIssue: {
      hierarchy: [T('Report an issue')],
      synonyms: [T('Bug'), T('Issue')],
    },
  },
} satisfies UiSearchableElement;
