// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { nvmeOfNamespaceTypeLabels, NvmeOfNamespaceType } from 'app/enums/nvme-of.enum';
import { MapValuePipe } from 'app/modules/pipes/map-value/map-value.pipe';

@Component({
  selector: 'ix-namespace-description',
  templateUrl: './namespace-description.component.html',
  styleUrl: './namespace-description.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MapValuePipe,
    TranslateModule,
  ],
})
export class NamespaceDescriptionComponent {
  namespace = input.required<{ device_type: NvmeOfNamespaceType; device_path: string }>();

  protected readonly typeLabels = nvmeOfNamespaceTypeLabels;
}
