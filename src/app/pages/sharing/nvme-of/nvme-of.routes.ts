// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
import { Routes } from '@angular/router';
import { NvmeOfComponent } from 'app/pages/sharing/nvme-of/nvme-of.component';

export const nvmeOfRoutes: Routes = [
  {
    path: '',
    component: NvmeOfComponent,
    data: { title: 'NVMe-oF', breadcrumb: null },
  },
  {
    path: ':name',
    component: NvmeOfComponent,
    data: { title: 'NVMe-oF', breadcrumb: null },
  },
];
