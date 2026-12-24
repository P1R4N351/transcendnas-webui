// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
import { marker as T } from '@biesbjerg/ngx-translate-extract-marker';
import { UiSearchableElement } from 'app/modules/global-search/interfaces/ui-searchable-element.interface';

export const toolBarElements = {
  hierarchy: [T('Toolbar')],
  elements: {
    reportIssue: {
      hierarchy: [T('Report an issue')],
      synonyms: [
        T('Bug'),
        T('Feature Request'),
        T('Suggestion'),
        T('Improvement'),
        T('Review'),
        T('Report Bug'),
        T('Ticket'),
        T('Issue'),
        T('Defect'),
        T('File Ticket'),
      ],
    },
    alerts: {
      hierarchy: [T('Alerts')],
      synonyms: [T('Notifications')],
    },
  },
} satisfies UiSearchableElement;
