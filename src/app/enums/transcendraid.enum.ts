// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:License=MPL-2.0
// AI-NOTICE:Project=TranscendNAS
// AI-NOTICE:Repository=https://github.com/P1R4N351/transcendnas-webui
// SPDX-License-Identifier: MPL-2.0
// Copyright (c) 2026 PiSCES - The Piranesi-Satraj Composite Expert System.

import { marker as T } from '@biesbjerg/ngx-translate-extract-marker';

export enum TranscendRaidRedundancy {
  Sdr = 'SDR',
  Ddr = 'DDR',
}

export const transcendRaidRedundancyLabels = new Map<TranscendRaidRedundancy, string>([
  [TranscendRaidRedundancy.Sdr, T('SDR: survives one drive failure')],
  [TranscendRaidRedundancy.Ddr, T('DDR: survives two drive failures')],
]);

/** Mirrors MIN_DRIVES in the middleware's TranscendRAID plugin. */
export const transcendRaidMinDrives: Record<TranscendRaidRedundancy, number> = {
  [TranscendRaidRedundancy.Sdr]: 2,
  [TranscendRaidRedundancy.Ddr]: 3,
};

export enum TranscendRaidPoolState {
  Protected = 'PROTECTED',
  Degraded = 'DEGRADED',
  Critical = 'CRITICAL',
  Recovering = 'RECOVERING',
  Unknown = 'UNKNOWN',
}

export const transcendRaidPoolStateLabels = new Map<TranscendRaidPoolState, string>([
  [TranscendRaidPoolState.Protected, T('Protected')],
  [TranscendRaidPoolState.Degraded, T('Degraded')],
  [TranscendRaidPoolState.Critical, T('Critical')],
  [TranscendRaidPoolState.Recovering, T('Recovering')],
  [TranscendRaidPoolState.Unknown, T('Unknown')],
]);

/** Values of `action` in the report of `transcendraid.pool.monitor`. */
export enum TranscendRaidMonitorAction {
  None = 'none',
  AutoReprotected = 'auto_reprotected',
  AlertOnly = 'alert_only',
  RemovalSyncing = 'removal_syncing',
  RemovalInProgress = 'removal_in_progress',
  ConversionInProgress = 'conversion_in_progress',
}

export const transcendRaidMonitorActionLabels = new Map<TranscendRaidMonitorAction, string>([
  [TranscendRaidMonitorAction.None, T('Health check finished: no action was needed.')],
  [TranscendRaidMonitorAction.AutoReprotected, T('Health check finished: the pool was re-protected on the surviving drives.')],
  [TranscendRaidMonitorAction.AlertOnly, T('Health check finished: the pool needs attention that the check could not provide.')],
  [TranscendRaidMonitorAction.RemovalSyncing, T('Health check finished: a drive removal is still synchronizing.')],
  [TranscendRaidMonitorAction.RemovalInProgress, T('Health check finished: a drive removal is in progress.')],
  [TranscendRaidMonitorAction.ConversionInProgress, T('Health check finished: a redundancy conversion is in progress.')],
]);
