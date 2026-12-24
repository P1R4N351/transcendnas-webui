// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:License=MPL-2.0
// AI-NOTICE:Project=TranscendNAS
// AI-NOTICE:Repository=https://github.com/P1R4N351/transcendnas-webui
// SPDX-License-Identifier: MPL-2.0
// Copyright (c) 2026 PiSCES - The Piranesi-Satraj Composite Expert System.

import { HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { MatButtonHarness } from '@angular/material/button/testing';
import { createComponentFactory, mockProvider, Spectator } from '@ngneat/spectator/jest';
import { mockAuth } from 'app/core/testing/utils/mock-auth.utils';
import { AlertLevel } from 'app/enums/alert-level.enum';
import { Alert } from 'app/interfaces/alert.interface';
import {
  TranscendRaidPoolCardComponent,
} from 'app/pages/storage/modules/transcendraid/components/transcendraid-pool-card/transcendraid-pool-card.component';
import { TranscendRaidPoolsStore } from 'app/pages/storage/modules/transcendraid/stores/transcendraid-pools.store';
import { fakeTranscendRaidPool } from 'app/pages/storage/modules/transcendraid/testing/fake-transcendraid-pool';

describe('TranscendRaidPoolCardComponent', () => {
  let spectator: Spectator<TranscendRaidPoolCardComponent>;
  let loader: HarnessLoader;
  const pool = fakeTranscendRaidPool();

  const alert = {
    uuid: 'a1',
    klass: 'TranscendRAIDPoolDegraded',
    level: AlertLevel.Warning,
    formatted: 'TranscendRAID pool tank is DEGRADED with 1 degraded zone(s).',
    args: { pool: 'tank' },
    dismissed: false,
  } as unknown as Alert;

  const createComponent = createComponentFactory({
    component: TranscendRaidPoolCardComponent,
    providers: [
      mockAuth(),
      mockProvider(TranscendRaidPoolsStore),
    ],
  });

  function rowOf(driveId: string): HTMLElement {
    return spectator.queryAll<HTMLElement>('table')[0].querySelectorAll('tbody tr')
      .item(pool.drives.findIndex((drive) => drive.drive_id === driveId)) as HTMLElement;
  }

  beforeEach(() => {
    spectator = createComponent({ props: { pool, alerts: [alert] } });
    loader = TestbedHarnessEnvironment.loader(spectator.fixture);
  });

  it('shows the pool state, redundancy and capacity', () => {
    expect(spectator.query('.title')).toHaveText('tank');
    expect(spectator.query('.state')).toHaveExactTrimmedText('Degraded');
    expect(spectator.query('.state')).toHaveClass('state-warning');

    const terms = spectator.queryAll('.summary dt').map((term) => term.textContent?.trim());
    const values = spectator.queryAll('.summary dd').map((value) => value.textContent?.replace(/\s+/g, ' ').trim());
    expect(Object.fromEntries(terms.map((term, i) => [term, values[i]]))).toEqual({
      Redundancy: 'SDR: survives one drive failure',
      Mountpoint: '/mnt/tank (mounted)',
      'Protected Capacity': '10 GiB',
      'Unprotected Capacity': '4 GiB No partner drive is large enough to protect it yet, so it stays out of the filesystem.',
      Used: '1 GiB',
      'Free (estimate)': '9 GiB',
      'Raw Capacity': '18 GiB',
      Drives: '2',
      Zones: '1 (1 degraded, 0 missing)',
    });
  });

  it('shows the alerts of the pool', () => {
    expect(spectator.query('.notice.warning')).toHaveExactTrimmedText(
      'TranscendRAID pool tank is DEGRADED with 1 degraded zone(s).',
    );
  });

  it('offers replace and remove only where they apply', () => {
    expect(rowOf('d0')).toHaveText('sdb');
    expect(rowOf('d0').querySelectorAll('button')).toHaveLength(2);
    expect(rowOf('d1')).toHaveText('detached');
    expect(Array.from(rowOf('d1').querySelectorAll('button')).map((button) => button.textContent?.trim()))
      .toEqual(['Replace']);
    expect(rowOf('d2')).toHaveText('released');
    expect(rowOf('d2').querySelectorAll('button')).toHaveLength(0);
  });

  it('starts the pool operations', async () => {
    const store = spectator.inject(TranscendRaidPoolsStore);
    const operations: [string, jest.Mock][] = [
      ['Add Disk', store.addDisk as jest.Mock],
      ['Set Redundancy', store.setRedundancy as jest.Mock],
      ['Re-protect', store.reprotect as jest.Mock],
      ['Scrub', store.scrub as jest.Mock],
      ['Run Health Check', store.monitor as jest.Mock],
    ];
    for (const [text, operation] of operations) {
      await (await loader.getHarness(MatButtonHarness.with({ text }))).click();
      expect(operation).toHaveBeenCalledWith(pool);
    }

    spectator.click(rowOf('d0').querySelectorAll('button')[0]);
    expect(store.replaceDrive).toHaveBeenCalledWith(pool, pool.drives[0]);
    spectator.click(rowOf('d0').querySelectorAll('button')[1]);
    expect(store.removeDrive).toHaveBeenCalledWith(pool, pool.drives[0]);
  });

  it('offers assembly and blocks scrubbing while the pool is not mounted', async () => {
    expect(await loader.getHarnessOrNull(MatButtonHarness.with({ text: 'Assemble and Mount' }))).toBeNull();

    const unmounted = fakeTranscendRaidPool({ mounted: false });
    spectator.setInput('pool', unmounted);

    await (await loader.getHarness(MatButtonHarness.with({ text: 'Assemble and Mount' }))).click();
    expect(spectator.inject(TranscendRaidPoolsStore).assemble).toHaveBeenCalledWith(unmounted);
    expect(await (await loader.getHarness(MatButtonHarness.with({ text: 'Scrub' }))).isDisabled()).toBe(true);
    await (await loader.getHarness(MatButtonHarness.with({ text: 'Assemble Without Missing Drive' }))).click();
    expect(spectator.inject(TranscendRaidPoolsStore).assembleWithoutMissing).toHaveBeenCalledWith(unmounted);
  });

  it('shows scrub_due warning and relayout action when gain > 0, and no destroy action', async () => {
    const expandable = fakeTranscendRaidPool({ scrub_due: [0, 2], relayout_gain: 4096 });
    spectator.setInput('pool', expandable);
    const store = spectator.inject(TranscendRaidPoolsStore);

    expect(spectator.query('[data-test="text-tank-scrub-due"]')).toBeTruthy();
    expect(spectator.query('[data-test="text-tank-relayout-gain"]')).toBeTruthy();
    await (await loader.getHarness(MatButtonHarness.with({ text: 'Re-layout Zones' }))).click();
    expect(store.relayout).toHaveBeenCalledWith(expandable);
    // No TranscendRAID release has a destroy command yet, so the card does not offer one.
    expect(await loader.getHarnessOrNull(MatButtonHarness.with({ text: 'Destroy Pool' }))).toBeNull();
    expect(store.destroyPool).not.toHaveBeenCalled();
  });

  it('shows what losing each drive would do', () => {
    const survivability = spectator.queryAll('table')[2];
    expect(survivability.querySelector('tbody tr')).toHaveText('d0 (sdb)');
    expect(survivability.querySelector('tbody tr')).toHaveText('Not possible');
  });
});
