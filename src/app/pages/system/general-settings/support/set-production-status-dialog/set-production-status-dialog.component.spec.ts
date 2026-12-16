/*
 * AI-NOTICE:Schema-Version=0.1
 * AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
 * AI-NOTICE:License=GPL-3.0-only
 * AI-NOTICE:Project=genasis
 * AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
 */

import { HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatDialogRef } from '@angular/material/dialog';
import { createComponentFactory, mockProvider, Spectator } from '@ngneat/spectator/jest';
import { mockAuth } from 'app/core/testing/utils/mock-auth.utils';
import {
  SetProductionStatusDialogComponent,
} from 'app/pages/system/general-settings/support/set-production-status-dialog/set-production-status-dialog.component';

describe('SetProductionStatusDialogComponent', () => {
  let spectator: Spectator<SetProductionStatusDialogComponent>;
  let loader: HarnessLoader;
  const createComponent = createComponentFactory({
    component: SetProductionStatusDialogComponent,
    providers: [
      mockAuth(),
      mockProvider(MatDialogRef),
    ],
  });

  beforeEach(() => {
    spectator = createComponent();
    loader = TestbedHarnessEnvironment.loader(spectator.fixture);
  });

  it('sets the production marker without sending a debug upload', async () => {
    const proceedButton = await loader.getHarness(MatButtonHarness.with({ text: 'Proceed' }));
    await proceedButton.click();

    expect(spectator.inject(MatDialogRef).close).toHaveBeenCalledWith({
      sendInitialDebug: false,
    });
  });
});
