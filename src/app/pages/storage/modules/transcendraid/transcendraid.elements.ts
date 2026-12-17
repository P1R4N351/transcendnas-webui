// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:License=MPL-2.0
// AI-NOTICE:Project=TranscendNAS
// AI-NOTICE:Repository=https://github.com/P1R4N351/transcendnas-webui
// SPDX-License-Identifier: MPL-2.0
// Copyright (c) 2026 PiSCES - The Piranesi-Satraj Composite Expert System.

import { marker as T } from '@biesbjerg/ngx-translate-extract-marker';
import { UiSearchableElement } from 'app/modules/global-search/interfaces/ui-searchable-element.interface';

export const transcendRaidElements = {
  hierarchy: [T('Storage'), T('TranscendRAID')],
  anchorRouterLink: ['/storage', 'transcendraid'],
  elements: {
    transcendRaid: {
      anchor: 'transcendraid-pools',
      synonyms: [T('TranscendRAID Pools'), T('Mixed Drive Sizes'), T('Btrfs')],
    },
    createPool: {
      hierarchy: [T('Create TranscendRAID Pool')],
      synonyms: [T('New TranscendRAID Pool'), T('Add TranscendRAID Pool')],
    },
  },
} satisfies UiSearchableElement;
