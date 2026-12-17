// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:License=MPL-2.0
// AI-NOTICE:Project=TranscendNAS
// AI-NOTICE:Repository=https://github.com/P1R4N351/transcendnas-webui
// SPDX-License-Identifier: MPL-2.0
// Copyright (c) 2026 PiSCES - The Piranesi-Satraj Composite Expert System.

import { Alert } from 'app/interfaces/alert.interface';
import { TranscendRaidDrive } from 'app/interfaces/transcendraid.interface';

/** Alert classes raised by the middleware's TranscendRAID alert source all start with this. */
export const transcendRaidAlertClassPrefix = 'TranscendRAIDPool';

/** Drive states after which TranscendRAID holds no pool data on the drive. */
const retiredDriveStatuses = ['replaced', 'removed'];

export function isTranscendRaidAlert(alert: Alert): boolean {
  return !alert.dismissed && String(alert.klass).startsWith(transcendRaidAlertClassPrefix);
}

export function transcendRaidAlertPool(alert: Alert): string | null {
  const args = alert.args as { pool?: unknown } | null | undefined;
  return typeof args?.pool === 'string' ? args.pool : null;
}

export function isRetiredDrive(drive: TranscendRaidDrive): boolean {
  return retiredDriveStatuses.includes(drive.status);
}

/** `d1 (sdc)` for an attached drive, `d1` for a detached one. */
export function transcendRaidDriveLabel(drive: TranscendRaidDrive): string {
  return drive.disk ? `${drive.drive_id} (${drive.disk})` : drive.drive_id;
}
