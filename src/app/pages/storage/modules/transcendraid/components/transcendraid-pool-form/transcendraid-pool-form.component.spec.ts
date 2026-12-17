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
import { MatCheckboxHarness } from '@angular/material/checkbox/testing';
import { createComponentFactory, mockProvider, Spectator } from '@ngneat/spectator/jest';
import { Observable, of } from 'rxjs';
import { GiB } from 'app/constants/bytes.constant';
import { fakeSuccessfulJob } from 'app/core/testing/utils/fake-job.utils';
import { mockApi, mockCall, mockJob } from 'app/core/testing/utils/mock-api.utils';
import { mockAuth } from 'app/core/testing/utils/mock-auth.utils';
import { TranscendRaidRedundancy } from 'app/enums/transcendraid.enum';
import { DetailsDisk } from 'app/interfaces/disk.interface';
import { TranscendRaidPlan } from 'app/interfaces/transcendraid.interface';
import { DialogService } from 'app/modules/dialog/dialog.service';
import { IxFormHarness } from 'app/modules/forms/ix-forms/testing/ix-form.harness';
import { FormErrorHandlerService } from 'app/modules/forms/ix-forms/services/form-error-handler.service';
import { SlideInRef } from 'app/modules/slide-ins/slide-in-ref';
import { SnackbarService } from 'app/modules/snackbar/services/snackbar.service';
import { ApiService } from 'app/modules/websocket/api.service';
import {
  TranscendRaidPoolFormComponent,
} from 'app/pages/storage/modules/transcendraid/components/transcendraid-pool-form/transcendraid-pool-form.component';
import { fakeTranscendRaidPool } from 'app/pages/storage/modules/transcendraid/testing/fake-transcendraid-pool';
import { ErrorHandlerService } from 'app/services/error-handler.service';

describe('TranscendRaidPoolFormComponent', () => {
  let spectator: Spectator<TranscendRaidPoolFormComponent>;
  let loader: HarnessLoader;
  let api: ApiService;

  const plan = {
    redundancy: 'sdr',
    min_drives: 2,
    raw_bytes: 12 * GiB,
    protected_usable_bytes: 4 * GiB,
    unprotected_tail_bytes: 4 * GiB,
    plain_md_usable_bytes: 4 * GiB,
    btrfs_raid1_usable_bytes: 4 * GiB,
    zone_count: 1,
    zones: [{
      zone_idx: 0,
      start_byte: 0,
      span_bytes: 4 * GiB,
      member_ids: ['d0', 'd1'],
      raid_level: 'raid1',
      raid_devices: 2,
      usable_bytes: 4 * GiB,
    }],
  } as TranscendRaidPlan;

  const slideInRef: SlideInRef<undefined, boolean> = {
    close: jest.fn(),
    requireConfirmationWhen: jest.fn(),
    getData: jest.fn((): undefined => undefined),
  };

  const createComponent = createComponentFactory({
    component: TranscendRaidPoolFormComponent,
    imports: [ReactiveFormsModule],
    providers: [
      mockAuth(),
      mockApi([
        mockCall('disk.details', {
          unused: [
            {
              name: 'sdc', devname: 'sdc', size: 8 * GiB, model: 'Disk C', serial: 'SC',
            },
            {
              name: 'sdb', devname: 'sdb', size: 4 * GiB, model: 'Disk B', serial: 'SB',
            },
          ] as DetailsDisk[],
          used: [
            {
              name: 'sdd', devname: 'sdd', size: 2 * GiB, transcendraid_pool: 'tank',
            },
            {
              name: 'sde', devname: 'sde', size: 6 * GiB, exported_zpool: 'old',
            },
            {
              name: 'sda', devname: 'sda', size: 16 * GiB, imported_zpool: 'boot-pool',
            },
          ] as DetailsDisk[],
        }),
        mockCall('transcendraid.pool.plan', plan),
        mockJob('transcendraid.pool.create', fakeSuccessfulJob(fakeTranscendRaidPool({ name: 'media' }))),
      ]),
      mockProvider(DialogService, {
        jobDialog: jest.fn(() => ({
          afterClosed: () => of(fakeSuccessfulJob(fakeTranscendRaidPool({ name: 'media' }))),
        })),
        confirm: jest.fn(() => of(true)),
      }),
      mockProvider(ErrorHandlerService, {
        catchError: jest.fn(() => (source$: Observable<unknown>) => source$),
        parseError: jest.fn(() => ({ title: 'Error', message: 'Planning failed' })),
      }),
      mockProvider(FormErrorHandlerService),
      mockProvider(SnackbarService),
      { provide: SlideInRef, useValue: slideInRef },
    ],
  });

  async function selectDisks(...names: string[]): Promise<void> {
    for (const name of names) {
      const checkbox = await loader.getHarness(MatCheckboxHarness.with({
        ancestor: '.disk-picker',
        label: new RegExp(`^${name} `),
      }));
      await checkbox.check();
    }
    await spectator.fixture.whenStable();
    spectator.detectChanges();
  }

  beforeEach(() => {
    jest.clearAllMocks();
    spectator = createComponent();
    loader = TestbedHarnessEnvironment.loader(spectator.fixture);
    api = spectator.inject(ApiService);
  });

  it('lists unused disks and marks the disks of TranscendRAID pools', async () => {
    const checkboxes = await loader.getAllHarnesses(MatCheckboxHarness.with({ ancestor: '.disk-picker' }));
    const labels = await Promise.all(checkboxes.map((checkbox) => checkbox.getLabelText()));
    expect(labels).toEqual([
      'sdb 4 GiB, Disk B SB',
      'sdc 8 GiB, Disk C SC',
      'sdd 2 GiB',
      'sde 6 GiB',
    ]);

    expect(await checkboxes[2].isDisabled()).toBe(true);
    expect(await checkboxes[0].isDisabled()).toBe(false);
    expect(spectator.query('.disk.unavailable')).toHaveText('In TranscendRAID pool tank');
    expect(spectator.fixture.nativeElement).toHaveText('Part of exported ZFS pool old');
    expect(spectator.fixture.nativeElement).not.toHaveText('sda');
  });

  it('plans the selected disks in the order they were selected', async () => {
    await selectDisks('sdc', 'sdb');

    expect(api.call).toHaveBeenCalledWith('transcendraid.pool.plan', [{
      redundancy: TranscendRaidRedundancy.Sdr,
      disks: ['sdc', 'sdb'],
    }]);
    expect(spectator.queryAll('.capacity dt')[0]).toHaveExactTrimmedText('Protected capacity');
    expect(spectator.queryAll('.capacity dd')[0]).toHaveExactTrimmedText('4 GiB');
    expect(spectator.query('.zones tbody tr')).toHaveText('sdc, sdb');
  });

  it('does not plan or create with fewer disks than the redundancy needs', async () => {
    await selectDisks('sdb');

    expect(api.call).not.toHaveBeenCalledWith('transcendraid.pool.plan', expect.anything());
    expect(spectator.fixture.nativeElement).toHaveText('SDR needs at least 2 disks.');
    const createButton = await loader.getHarness(MatButtonHarness.with({ text: 'Create' }));
    expect(await createButton.isDisabled()).toBe(true);
  });

  it('creates the pool and closes the form', async () => {
    const form = await loader.getHarness(IxFormHarness);
    await form.fillForm({ Name: 'media' });
    await selectDisks('sdb', 'sdc');

    const createButton = await loader.getHarness(MatButtonHarness.with({ text: 'Create' }));
    await createButton.click();

    expect(spectator.inject(DialogService).confirm).not.toHaveBeenCalled();
    expect(api.job).toHaveBeenCalledWith('transcendraid.pool.create', [{
      name: 'media',
      redundancy: TranscendRaidRedundancy.Sdr,
      disks: ['sdb', 'sdc'],
      force_wipe: false,
    }]);
    expect(spectator.inject(SnackbarService).success).toHaveBeenCalledWith('Pool media was created.');
    expect(slideInRef.close).toHaveBeenCalledWith({ response: true, error: null });
  });

  it('asks before erasing disks', async () => {
    const form = await loader.getHarness(IxFormHarness);
    await form.fillForm({
      Name: 'media',
      'Erase existing partition tables and signatures': true,
    });
    await selectDisks('sdb', 'sdc');

    const createButton = await loader.getHarness(MatButtonHarness.with({ text: 'Create' }));
    await createButton.click();

    expect(spectator.inject(DialogService).confirm).toHaveBeenCalledWith(expect.objectContaining({
      title: 'Erase Disks',
      message: 'Everything on sdb, sdc is erased, including partition tables and filesystem signatures.',
    }));
    expect(api.job).toHaveBeenCalledWith('transcendraid.pool.create', [expect.objectContaining({ force_wipe: true })]);
  });
});
