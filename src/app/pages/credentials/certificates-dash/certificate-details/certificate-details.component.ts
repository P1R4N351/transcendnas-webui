// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=truenas-webui
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
import {
  ChangeDetectionStrategy, Component, input,
} from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Certificate } from 'app/interfaces/certificate.interface';

@Component({
  selector: 'ix-certificate-details',
  templateUrl: './certificate-details.component.html',
  styleUrls: ['./certificate-details.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslateModule],
})
export class CertificateDetailsComponent {
  readonly certificate = input.required<Pick<Certificate,
    'common' | 'san' | 'DN' | 'country' | 'state' | 'city' | 'organization' |
    'organizational_unit' | 'email' | 'cert_type' | 'root_path' | 'digest_algorithm' |
    'key_length' | 'key_type' | 'until' | 'lifetime'>>();
}
