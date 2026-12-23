// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:License=MPL-2.0
// AI-NOTICE:Project=TranscendNAS
// AI-NOTICE:Repository=https://github.com/P1R4N351/transcendnas-webui
// SPDX-License-Identifier: MPL-2.0
// Copyright (c) 2026 PiSCES - The Piranesi-Satraj Composite Expert System.

// Shapes of the transcendraid.pool.* API in the TranscendNAS middleware
// (src/middlewared/middlewared/api/v25_04_2/transcendraid.py).

import { TranscendRaidPoolState, TranscendRaidRedundancy } from 'app/enums/transcendraid.enum';

export interface TranscendRaidDrive {
  /** TranscendRAID's identifier for the drive, such as `d0`. */
  drive_id: string;
  /** Current device node; a detached drive keeps a marked path such as `/dev/sdc#detached-d1`. */
  path: string | null;
  /** Kernel disk name, as `disk.query` uses it; null while the drive is detached. */
  disk: string | null;
  size: number;
  status: string;
}

export interface TranscendRaidZone {
  zone: number;
  raid_level: string;
  raid_devices: number;
  device: string | null;
  degraded: boolean;
  sync_action: string | null;
}

/** One entry of the status report's survivability check: what losing `if_lost` would do. */
export interface TranscendRaidSurvivability {
  if_lost: string[];
  survives_degraded: boolean;
  can_auto_reprotect: boolean;
  post_reprotect_usable_bytes: number;
}

/** TranscendRAID's own status report, passed through as `details`. */
export interface TranscendRaidStatusDetails {
  survivability?: TranscendRaidSurvivability[];
  quarantined_bytes?: number;
  [key: string]: unknown;
}

export interface TranscendRaidPool {
  name: string;
  mountpoint: string;
  redundancy: TranscendRaidRedundancy;
  state: TranscendRaidPoolState;
  mounted: boolean;
  raw: number;
  protected_usable: number;
  used: number;
  free_estimate: number;
  unprotected: number;
  degraded_zones: number;
  missing_zones: number;
  pending_remove: boolean;
  pending_reclaim: boolean;
  scrub_due: number[];
  relayout_gain: number;
  disks: string[];
  drives: TranscendRaidDrive[];
  zones: TranscendRaidZone[];
  status_error: string | null;
  details: TranscendRaidStatusDetails;
}

export interface TranscendRaidPlanParams {
  redundancy: TranscendRaidRedundancy;
  disks: string[];
  sizes?: number[];
}

export interface TranscendRaidPlanZone {
  zone_idx: number;
  start_byte: number;
  span_bytes: number;
  /** Planned drives `d0`, `d1`, ... in the order of the requested sizes, then the requested disks. */
  member_ids: string[];
  raid_level: string;
  raid_devices: number;
  usable_bytes: number;
}

export interface TranscendRaidPlan {
  redundancy: string;
  min_drives: number;
  raw_bytes: number;
  protected_usable_bytes: number;
  unprotected_tail_bytes: number;
  plain_md_usable_bytes: number;
  btrfs_raid1_usable_bytes: number;
  zone_count: number;
  zones: TranscendRaidPlanZone[];
  [key: string]: unknown;
}

export interface TranscendRaidPoolCreate {
  name: string;
  redundancy: TranscendRaidRedundancy;
  disks: string[];
  force_wipe: boolean;
}

export interface TranscendRaidAddDisk {
  disk: string;
  force_wipe: boolean;
}

export interface TranscendRaidRemoveDisk {
  /** Drive identifier such as `d2`, or the disk name of an attached member. */
  drive: string;
}

export interface TranscendRaidReplaceDisk {
  old: string;
  new: string;
  force_wipe: boolean;
}

export interface TranscendRaidSetRedundancy {
  redundancy: TranscendRaidRedundancy;
}

export interface TranscendRaidAssembleOptions {
  without_missing?: boolean;
}

export interface TranscendRaidDestroyPool {
  confirm: boolean;
}

/** TranscendRAID's report of a repair, a scrub or a health check. */
export interface TranscendRaidReport {
  action?: string;
  state?: string;
  [key: string]: unknown;
}
