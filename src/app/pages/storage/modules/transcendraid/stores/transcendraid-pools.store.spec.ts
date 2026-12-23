// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:License=MPL-2.0
// AI-NOTICE:Project=TranscendNAS
// AI-NOTICE:Repository=https://github.com/P1R4N351/transcendnas-webui
// SPDX-License-Identifier: MPL-2.0
// Copyright (c) 2026 PiSCES - The Piranesi-Satraj Composite Expert System.

import { MatDialog } from '@angular/material/dialog';
import { createServiceFactory, mockProvider, SpectatorService } from '@ngneat/spectator/jest';
import { Observable, of, throwError } from 'rxjs';
import { fakeSuccessfulJob } from 'app/core/testing/utils/fake-job.utils';
import { mockApi, mockCall, mockJob } from 'app/core/testing/utils/mock-api.utils';
import { AlertLevel } from 'app/enums/alert-level.enum';
import { Alert } from 'app/interfaces/alert.interface';
import { Job } from 'app/interfaces/job.interface';
import { DialogService } from 'app/modules/dialog/dialog.service';
import { SnackbarService } from 'app/modules/snackbar/services/snackbar.service';
import { ApiService } from 'app/modules/websocket/api.service';
import {
  TranscendRaidDiskDialogComponent,
} from 'app/pages/storage/modules/transcendraid/components/transcendraid-disk-dialog/transcendraid-disk-dialog.component';
import { TranscendRaidPoolsStore } from 'app/pages/storage/modules/transcendraid/stores/transcendraid-pools.store';
import { fakeTranscendRaidPool } from 'app/pages/storage/modules/transcendraid/testing/fake-transcendraid-pool';
import { ErrorHandlerService } from 'app/services/error-handler.service';

describe('TranscendRaidPoolsStore', () => {
  let spectator: SpectatorService<TranscendRaidPoolsStore>;
  let api: ApiService;
  let jobResult: Job<unknown>;
  const pool = fakeTranscendRaidPool();

  const alerts = [
    {
      uuid: 'a1', klass: 'TranscendRAIDPoolDegraded', level: AlertLevel.Warning, args: { pool: 'tank' }, dismissed: false,
    },
    {
      uuid: 'a2', klass: 'TranscendRAIDPoolUnprotectedCapacity', level: AlertLevel.Info, args: { pool: 'tank' }, dismissed: true,
    },
    {
      uuid: 'a3', klass: 'ZpoolCapacityWarning', level: AlertLevel.Warning, args: { pool: 'tank' }, dismissed: false,
    },
  ] as unknown as Alert[];

  const createService = createServiceFactory({
    service: TranscendRaidPoolsStore,
    providers: [
      mockApi([
        mockCall('transcendraid.pool.query', [pool]),
        mockCall('alert.list', alerts),
        mockJob('transcendraid.pool.remove_disk', fakeSuccessfulJob(pool)),
        mockJob('transcendraid.pool.monitor', fakeSuccessfulJob({ action: 'none' })),
        mockJob('transcendraid.pool.reprotect', fakeSuccessfulJob({ state: 'PROTECTED' })),
        mockJob('transcendraid.pool.scrub', fakeSuccessfulJob({ state: 'PROTECTED' })),
        mockJob('transcendraid.pool.assemble', fakeSuccessfulJob(pool)),
        mockJob('transcendraid.pool.relayout', fakeSuccessfulJob(pool)),
        mockJob('transcendraid.pool.destroy', fakeSuccessfulJob(true)),
      ]),
      mockProvider(DialogService, {
        confirm: jest.fn(() => of(true)),
        warn: jest.fn(() => of(true)),
        jobDialog: jest.fn(() => ({ afterClosed: () => of(jobResult) })),
      }),
      mockProvider(MatDialog, {
        open: jest.fn(() => ({ afterClosed: () => of(true) })),
      }),
      mockProvider(SnackbarService),
      mockProvider(ErrorHandlerService, {
        catchError: jest.fn(() => (source$: Observable<unknown>) => source$),
        showErrorModal: jest.fn(),
      }),
    ],
  });

  beforeEach(() => {
    jest.clearAllMocks();
    spectator = createService();
    api = spectator.inject(ApiService);
    jobResult = fakeSuccessfulJob(pool);
  });

  it('loads the pools and the TranscendRAID alerts that are not dismissed', () => {
    spectator.service.load();

    expect(api.call).toHaveBeenCalledWith('transcendraid.pool.query');
    expect(spectator.service.pools()).toEqual([pool]);
    expect(spectator.service.alerts().map((alert) => alert.uuid)).toEqual(['a1']);
    expect(spectator.service.isLoading()).toBe(false);
    expect(spectator.service.hasLoadError()).toBe(false);
  });

  it('reports a failed pool query', () => {
    jest.spyOn(api, 'call').mockReturnValue(throwError(() => new Error('Method not found')));

    spectator.service.load();

    expect(spectator.service.hasLoadError()).toBe(true);
    expect(spectator.inject(ErrorHandlerService).showErrorModal).toHaveBeenCalled();
  });

  it('removes a drive by its identifier after confirmation, then reloads', () => {
    spectator.service.removeDrive(pool, pool.drives[0]);

    expect(spectator.inject(DialogService).confirm).toHaveBeenCalledWith(expect.objectContaining({
      title: 'Remove Drive',
      buttonText: 'Remove',
    }));
    expect(api.job).toHaveBeenCalledWith('transcendraid.pool.remove_disk', ['tank', { drive: 'd0' }]);
    expect(spectator.inject(DialogService).jobDialog).toHaveBeenCalledWith(
      expect.anything(),
      { title: 'Removing drive d0 (sdb) from tank', canMinimize: true },
    );
    expect(spectator.inject(SnackbarService).success).toHaveBeenCalledWith('Drive d0 (sdb) was removed from tank.');
    expect(api.call).toHaveBeenCalledWith('transcendraid.pool.query');
  });

  it('does nothing when removal is not confirmed', () => {
    (spectator.inject(DialogService).confirm as jest.Mock).mockReturnValue(of(false));

    spectator.service.removeDrive(pool, pool.drives[0]);

    expect(api.job).not.toHaveBeenCalled();
  });

  it('runs relayout, assembleWithoutMissing, and destroyPool after confirmation', () => {
    // An earlier test leaves the shared confirm mock answering false.
    (spectator.inject(DialogService).confirm as jest.Mock).mockReturnValue(of(true));
    spectator.service.relayout(pool);
    expect(api.job).toHaveBeenCalledWith('transcendraid.pool.relayout', ['tank']);

    spectator.service.assembleWithoutMissing(pool);
    expect(api.job).toHaveBeenCalledWith('transcendraid.pool.assemble', ['tank', { without_missing: true }]);

    spectator.service.destroyPool(pool);
    expect(api.job).toHaveBeenCalledWith('transcendraid.pool.destroy', ['tank', { confirm: true }]);
  });

  it('reports a health check that needs attention in a dialog', () => {
    jobResult = fakeSuccessfulJob({ action: 'alert_only', state: 'DEGRADED' });

    spectator.service.monitor(pool);

    expect(api.job).toHaveBeenCalledWith('transcendraid.pool.monitor', ['tank']);
    expect(spectator.inject(DialogService).warn).toHaveBeenCalledWith(
      'Pool tank Needs Attention',
      'Health check finished: the pool needs attention that the check could not provide.',
    );
  });

  it('reports an uneventful health check in a snackbar', () => {
    jobResult = fakeSuccessfulJob({ action: 'none', state: 'PROTECTED' });

    spectator.service.monitor(pool);

    expect(spectator.inject(SnackbarService).success).toHaveBeenCalledWith('Health check finished: no action was needed.');
  });

  it('starts reprotect, scrub and assembly jobs for the pool', () => {
    spectator.service.reprotect(pool);
    spectator.service.scrub(pool);
    spectator.service.assemble(pool);

    expect(api.job).toHaveBeenCalledWith('transcendraid.pool.reprotect', ['tank']);
    expect(api.job).toHaveBeenCalledWith('transcendraid.pool.scrub', ['tank']);
    expect(api.job).toHaveBeenCalledWith('transcendraid.pool.assemble', ['tank']);
  });

  it('opens the disk dialog to add a disk or replace a drive, then reloads', () => {
    spectator.service.addDisk(pool);
    spectator.service.replaceDrive(pool, pool.drives[1]);

    const matDialog = spectator.inject(MatDialog);
    expect(matDialog.open).toHaveBeenCalledWith(TranscendRaidDiskDialogComponent, { data: { pool, drive: null } });
    expect(matDialog.open).toHaveBeenCalledWith(TranscendRaidDiskDialogComponent, { data: { pool, drive: pool.drives[1] } });
    expect(api.call).toHaveBeenCalledWith('transcendraid.pool.query');
  });
});
