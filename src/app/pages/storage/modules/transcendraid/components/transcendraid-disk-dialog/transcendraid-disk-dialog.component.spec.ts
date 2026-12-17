// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:License=MPL-2.0
// AI-NOTICE:Project=TranscendNAS
// AI-NOTICE:Repository=https://github.com/P1R4N351/transcendnas-webui
// SPDX-License-Identifier: MPL-2.0
// Copyright (c) 2026 PiSCES - The Piranesi-Satraj Composite Expert System.

import { HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { createComponentFactory, mockProvider, Spectator } from '@ngneat/spectator/jest';
import { of } from 'rxjs';
import { GiB } from 'app/constants/bytes.constant';
import { fakeSuccessfulJob } from 'app/core/testing/utils/fake-job.utils';
import { mockApi, mockCall, mockJob } from 'app/core/testing/utils/mock-api.utils';
import { mockAuth } from 'app/core/testing/utils/mock-auth.utils';
import { DetailsDisk } from 'app/interfaces/disk.interface';
import { DialogService } from 'app/modules/dialog/dialog.service';
import {
  UnusedDiskSelectComponent,
} from 'app/modules/forms/custom-selects/unused-disk-select/unused-disk-select.component';
import { IxFormHarness } from 'app/modules/forms/ix-forms/testing/ix-form.harness';
import { FormErrorHandlerService } from 'app/modules/forms/ix-forms/services/form-error-handler.service';
import { SnackbarService } from 'app/modules/snackbar/services/snackbar.service';
import { ApiService } from 'app/modules/websocket/api.service';
import {
  TranscendRaidDiskDialogComponent,
  TranscendRaidDiskDialogData,
} from 'app/pages/storage/modules/transcendraid/components/transcendraid-disk-dialog/transcendraid-disk-dialog.component';
import { fakeTranscendRaidPool } from 'app/pages/storage/modules/transcendraid/testing/fake-transcendraid-pool';

describe('TranscendRaidDiskDialogComponent', () => {
  let spectator: Spectator<TranscendRaidDiskDialogComponent>;
  let loader: HarnessLoader;
  const pool = fakeTranscendRaidPool();

  const createComponent = createComponentFactory({
    component: TranscendRaidDiskDialogComponent,
    imports: [ReactiveFormsModule, UnusedDiskSelectComponent],
    providers: [
      mockAuth(),
      mockApi([
        mockCall('disk.details', {
          unused: [{ name: 'sde', devname: 'sde', size: 8 * GiB }] as DetailsDisk[],
          used: [],
        }),
        mockJob('transcendraid.pool.add_disk', fakeSuccessfulJob(pool)),
        mockJob('transcendraid.pool.replace_disk', fakeSuccessfulJob(pool)),
      ]),
      mockProvider(DialogService, {
        jobDialog: jest.fn(() => ({ afterClosed: () => of(fakeSuccessfulJob(pool)) })),
      }),
      mockProvider(FormErrorHandlerService),
      mockProvider(SnackbarService),
      mockProvider(MatDialogRef),
    ],
  });

  function setup(data: TranscendRaidDiskDialogData): void {
    spectator = createComponent({ providers: [{ provide: MAT_DIALOG_DATA, useValue: data }] });
    loader = TestbedHarnessEnvironment.loader(spectator.fixture);
  }

  it('adds a disk to the pool', async () => {
    setup({ pool, drive: null });
    expect(spectator.query('h1')).toHaveExactTrimmedText('Add Disk');

    const form = await loader.getHarness(IxFormHarness);
    await form.fillForm({ Disk: 'sde (8 GiB)' });
    await (await loader.getHarness(MatButtonHarness.with({ text: 'Add' }))).click();

    expect(spectator.inject(ApiService).job).toHaveBeenCalledWith(
      'transcendraid.pool.add_disk',
      ['tank', { disk: 'sde', force_wipe: false }],
    );
    expect(spectator.inject(DialogService).jobDialog).toHaveBeenCalledWith(
      expect.anything(),
      { title: 'Adding sde to tank', canMinimize: true },
    );
    expect(spectator.inject(SnackbarService).success).toHaveBeenCalledWith('sde was added to tank.');
    expect(spectator.inject(MatDialogRef).close).toHaveBeenCalledWith(true);
  });

  it('replaces a drive by its identifier', async () => {
    setup({ pool, drive: pool.drives[1] });
    expect(spectator.query('h1')).toHaveExactTrimmedText('Replace Drive');
    expect(spectator.query('.description')).toHaveText('Drive d1 (4 GiB) of pool tank');

    const form = await loader.getHarness(IxFormHarness);
    await form.fillForm({
      'New Disk': 'sde (8 GiB)',
      'Erase existing partition tables and signatures': true,
    });
    await (await loader.getHarness(MatButtonHarness.with({ text: 'Replace' }))).click();

    expect(spectator.inject(ApiService).job).toHaveBeenCalledWith(
      'transcendraid.pool.replace_disk',
      ['tank', { old: 'd1', new: 'sde', force_wipe: true }],
    );
    expect(spectator.inject(MatDialogRef).close).toHaveBeenCalledWith(true);
  });
});
