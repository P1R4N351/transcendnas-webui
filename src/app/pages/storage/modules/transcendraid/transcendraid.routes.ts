// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:License=MPL-2.0
// AI-NOTICE:Project=TranscendNAS
// AI-NOTICE:Repository=https://github.com/P1R4N351/transcendnas-webui
// SPDX-License-Identifier: MPL-2.0
// Copyright (c) 2026 PiSCES - The Piranesi-Satraj Composite Expert System.

import { Routes } from '@angular/router';
import { marker as T } from '@biesbjerg/ngx-translate-extract-marker';
import {
  TranscendRaidPoolsComponent,
} from 'app/pages/storage/modules/transcendraid/components/transcendraid-pools/transcendraid-pools.component';

export const transcendRaidRoutes: Routes = [
  {
    path: '',
    component: TranscendRaidPoolsComponent,
    data: { title: T('TranscendRAID'), breadcrumb: null },
  },
];
