// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:License=MPL-2.0
// AI-NOTICE:Project=TranscendNAS
// AI-NOTICE:Repository=https://github.com/P1R4N351/transcendnas-webui
// SPDX-License-Identifier: MPL-2.0
// Copyright (c) 2026 PiSCES - The Piranesi-Satraj Composite Expert System.

import { GiB } from 'app/constants/bytes.constant';
import { TranscendRaidPoolState, TranscendRaidRedundancy } from 'app/enums/transcendraid.enum';
import { TranscendRaidPool } from 'app/interfaces/transcendraid.interface';

/** A degraded SDR pool: d0 attached, d1 detached, d2 replaced earlier. */
export function fakeTranscendRaidPool(overrides: Partial<TranscendRaidPool> = {}): TranscendRaidPool {
  return {
    name: 'tank',
    mountpoint: '/mnt/tank',
    redundancy: TranscendRaidRedundancy.Sdr,
    state: TranscendRaidPoolState.Degraded,
    mounted: true,
    raw: 18 * GiB,
    protected_usable: 10 * GiB,
    used: 1 * GiB,
    free_estimate: 9 * GiB,
    unprotected: 4 * GiB,
    degraded_zones: 1,
    missing_zones: 0,
    pending_remove: false,
    pending_reclaim: false,
    scrub_due: [],
    relayout_gain: 0,
    disks: ['sdb', 'sdd'],
    drives: [
      {
        drive_id: 'd0', path: '/dev/sdb', disk: 'sdb', size: 2 * GiB, status: 'online',
      },
      {
        drive_id: 'd1', path: '/dev/sdc#detached-d1', disk: null, size: 4 * GiB, status: 'missing',
      },
      {
        drive_id: 'd2', path: '/dev/sdd#replaced-d2', disk: null, size: 8 * GiB, status: 'replaced',
      },
    ],
    zones: [
      {
        zone: 0, raid_level: 'raid1', raid_devices: 2, device: '/dev/md127', degraded: true, sync_action: 'idle',
      },
    ],
    status_error: null,
    details: {
      survivability: [
        {
          if_lost: ['d0'], survives_degraded: true, can_auto_reprotect: false, post_reprotect_usable_bytes: 2 * GiB,
        },
      ],
    },
    ...overrides,
  };
}
