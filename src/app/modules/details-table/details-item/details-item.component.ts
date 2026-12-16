// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TooltipComponent } from 'app/modules/tooltip/tooltip.component';
import { TranslatedString } from 'app/modules/translate/translate.helper';

@Component({
  selector: 'ix-details-item',
  templateUrl: './details-item.component.html',
  styleUrl: './details-item.component.scss',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TooltipComponent,
  ],
})
export class DetailsItemComponent {
  label = input<TranslatedString>('');
  tooltip = input<TranslatedString>('');
}
