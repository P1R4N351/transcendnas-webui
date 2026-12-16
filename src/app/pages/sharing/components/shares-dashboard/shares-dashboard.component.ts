// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { UntilDestroy } from '@ngneat/until-destroy';
import { UiSearchDirective } from 'app/directives/ui-search.directive';
import { sharesDashboardElements } from 'app/pages/sharing/components/shares-dashboard/shares-dashboard.elements';
import { NvmeOfCardComponent } from './nvme-of-card/nvme-of-card.component';
import { IscsiCardComponent } from './iscsi-card/iscsi-card.component';
import { NfsCardComponent } from './nfs-card/nfs-card.component';
import { SmbCardComponent } from './smb-card/smb-card.component';

@UntilDestroy()
@Component({
  selector: 'ix-shares-dashboard',
  templateUrl: './shares-dashboard.component.html',
  styleUrls: ['./shares-dashboard.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    UiSearchDirective,
    SmbCardComponent,
    NfsCardComponent,
    IscsiCardComponent,
    NvmeOfCardComponent,
  ],
})
export class SharesDashboardComponent {
  protected readonly searchableElements = sharesDashboardElements;
}
