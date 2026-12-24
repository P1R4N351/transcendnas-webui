// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { provideMockStore } from '@ngrx/store/testing';
import { SystemInfo } from 'app/interfaces/system-info.interface';
import { HeaderBadgeComponent } from 'app/modules/page-header/header-badge/header-badge.component';
import { selectSystemInfo } from 'app/store/system-info/system-info.selectors';

describe('HeaderBadgeComponent', () => {
  let spectator: Spectator<HeaderBadgeComponent>;
  const createComponent = createComponentFactory({
    component: HeaderBadgeComponent,
    providers: [
      provideMockStore({
        selectors: [
          {
            selector: selectSystemInfo,
            value: {
              version: 'MASTER',
            } as SystemInfo,
          },
        ],
      }),
    ],
  });

  beforeEach(() => {
    spectator = createComponent();
  });

  describe('shows new indicator', () => {
    it('shows the new indicator', () => {
      expect(spectator.query('span')).toHaveText('NEW');
    });
  });
});
