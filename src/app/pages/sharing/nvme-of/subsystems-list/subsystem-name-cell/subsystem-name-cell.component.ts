// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule } from '@ngx-translate/core';
import { NvmeOfSubsystemDetails } from 'app/interfaces/nvme-of.interface';
import { IxIconComponent } from 'app/modules/ix-icon/ix-icon.component';

@Component({
  selector: 'ix-subsystem-name-cell',
  templateUrl: './subsystem-name-cell.component.html',
  styleUrls: ['./subsystem-name-cell.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslateModule, MatTooltipModule, IxIconComponent],
})
export class SubSystemNameCellComponent {
  subsystem = input.required<NvmeOfSubsystemDetails>();

  showWarning = computed(() => {
    const {
      ports, namespaces, hosts, allow_any_host: allowAnyHost,
    } = this.subsystem();

    return !namespaces.length || !ports.length || (!hosts.length && !allowAnyHost);
  });
}
