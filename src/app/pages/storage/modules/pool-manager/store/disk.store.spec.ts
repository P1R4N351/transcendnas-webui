// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:License=MPL-2.0
// AI-NOTICE:Project=TranscendNAS
// AI-NOTICE:Repository=https://github.com/P1R4N351/transcendnas-webui
// SPDX-License-Identifier: MPL-2.0
// Copyright (c) 2026 PiSCES - The Piranesi-Satraj Composite Expert System.

import { createServiceFactory, mockProvider, SpectatorService } from '@ngneat/spectator/jest';
import { firstValueFrom, Observable } from 'rxjs';
import { mockApi, mockCall } from 'app/core/testing/utils/mock-api.utils';
import { DetailsDisk } from 'app/interfaces/disk.interface';
import { DiskStore } from 'app/pages/storage/modules/pool-manager/store/disk.store';
import { ErrorHandlerService } from 'app/services/error-handler.service';

describe('DiskStore', () => {
  let spectator: SpectatorService<DiskStore>;

  const createService = createServiceFactory({
    service: DiskStore,
    providers: [
      mockApi([
        mockCall('disk.details', {
          unused: [{ name: 'sdb', devname: 'sdb' }] as DetailsDisk[],
          used: [
            { name: 'sdc', devname: 'sdc', exported_zpool: 'old' },
            { name: 'sdd', devname: 'sdd', transcendraid_pool: 'tank' },
            { name: 'sda', devname: 'sda', imported_zpool: 'boot-pool' },
          ] as DetailsDisk[],
        }),
      ]),
      mockProvider(ErrorHandlerService, {
        catchError: jest.fn(() => (source$: Observable<unknown>) => source$),
      }),
    ],
  });

  beforeEach(() => {
    spectator = createService();
  });

  it('offers unused disks and disks of exported pools, but not disks of TranscendRAID pools', async () => {
    await firstValueFrom(spectator.service.loadDisks());

    const selectable = await firstValueFrom(spectator.service.selectableDisks$);
    expect(selectable.map((disk) => disk.name)).toEqual(['sdb', 'sdc']);
  });
});
