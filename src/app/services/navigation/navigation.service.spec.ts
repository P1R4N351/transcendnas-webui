// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui

import { Store } from '@ngrx/store';
import { firstValueFrom, of } from 'rxjs';
import { AuthService } from 'app/modules/auth/auth.service';
import { AppState } from 'app/store';
import { NavigationService } from './navigation.service';

describe('NavigationService', () => {
  it('shows available management pages without a support-license feature list', async () => {
    const store = { select: jest.fn(() => of(false)) } as unknown as Store<AppState>;
    const auth = { user$: of(null) } as unknown as AuthService;
    const navigation = new NavigationService(store, auth);

    for (const state of ['instances', 'vm', 'apps']) {
      const item = navigation.menuItems.find((entry) => entry.state === state);
      expect(item).toBeDefined();
      expect(await firstValueFrom(item!.isVisible$!)).toBe(true);
    }

    const credentials = navigation.menuItems.find((entry) => entry.state === 'credentials');
    const kmip = credentials?.sub?.find((entry) => entry.state === 'kmip');
    expect(kmip).toBeDefined();
    expect(kmip?.isVisible$).toBeUndefined();
  });
});
