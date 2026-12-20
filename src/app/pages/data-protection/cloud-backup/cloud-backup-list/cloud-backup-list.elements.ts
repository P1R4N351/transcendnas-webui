// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
import { marker as T } from '@biesbjerg/ngx-translate-extract-marker';
import { UiSearchableElement } from 'app/modules/global-search/interfaces/ui-searchable-element.interface';

export const cloudBackupListElements = {
  hierarchy: [T('Data Protection'), T('Cloud Backup Tasks')],
  anchorRouterLink: ['/data-protection', 'cloud-backup'],
  elements: {
    tasks: {
      anchor: 'cloud-backup-tasks',
      synonyms: [T('Data Protection'), T('Tasks'), T('Cloud Backup')],
    },
    add: {
      hierarchy: [T('Add Cloud Backup Task')],
      anchor: 'add-cloud-backup',
      synonyms: [
        T('Add Cloud Backup'),
        T('Create Cloud Backup Task'),
        T('Create Cloud Backup'),
        T('New Cloud Backup Task'),
        T('New Cloud Backup'),
        T('Task'),
      ],
    },
  },
} satisfies UiSearchableElement;
