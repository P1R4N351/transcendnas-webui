// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:License=MPL-2.0
// AI-NOTICE:Project=TranscendNAS
// AI-NOTICE:Repository=https://github.com/P1R4N351/transcendnas-webui
// SPDX-License-Identifier: MPL-2.0
// Copyright (c) 2026 PiSCES - The Piranesi-Satraj Composite Expert System.

import {
  ChangeDetectionStrategy, Component, computed, input,
} from '@angular/core';
import { MatButton } from '@angular/material/button';
import {
  MatCard, MatCardContent, MatCardHeader, MatCardTitle,
} from '@angular/material/card';
import { TranslateModule } from '@ngx-translate/core';
import { RequiresRolesDirective } from 'app/directives/requires-roles/requires-roles.directive';
import { AlertLevel } from 'app/enums/alert-level.enum';
import { Role } from 'app/enums/role.enum';
import {
  TranscendRaidPoolState,
  transcendRaidPoolStateLabels,
  transcendRaidRedundancyLabels,
} from 'app/enums/transcendraid.enum';
import { Alert } from 'app/interfaces/alert.interface';
import { TranscendRaidDrive, TranscendRaidPool } from 'app/interfaces/transcendraid.interface';
import { FileSizePipe } from 'app/modules/pipes/file-size/file-size.pipe';
import { TestDirective } from 'app/modules/test-id/test.directive';
import { TranscendRaidPoolsStore } from 'app/pages/storage/modules/transcendraid/stores/transcendraid-pools.store';
import { isRetiredDrive, transcendRaidDriveLabel } from 'app/pages/storage/modules/transcendraid/utils/transcendraid.utils';

/** One TranscendRAID pool: health, capacity, drives, zones, alerts and the operations on it. */
@Component({
  selector: 'ix-transcendraid-pool-card',
  templateUrl: './transcendraid-pool-card.component.html',
  styleUrls: ['./transcendraid-pool-card.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    MatCard,
    MatCardHeader,
    MatCardTitle,
    MatCardContent,
    MatButton,
    RequiresRolesDirective,
    TestDirective,
    FileSizePipe,
    TranslateModule,
  ],
})
export class TranscendRaidPoolCardComponent {
  readonly pool = input.required<TranscendRaidPool>();
  readonly alerts = input<Alert[]>([]);

  protected readonly requiredRoles = [Role.PoolWrite];
  protected readonly redundancyLabels = transcendRaidRedundancyLabels;

  protected readonly stateLabel = computed(() => {
    return transcendRaidPoolStateLabels.get(this.pool().state) || this.pool().state;
  });

  protected readonly stateClass = computed(() => {
    switch (this.pool().state) {
      case TranscendRaidPoolState.Protected:
        return 'state-ok';
      case TranscendRaidPoolState.Degraded:
      case TranscendRaidPoolState.Recovering:
        return 'state-warning';
      default:
        return 'state-error';
    }
  });

  protected readonly activeDriveCount = computed(() => {
    return this.pool().drives.filter((drive) => !isRetiredDrive(drive)).length;
  });

  protected readonly survivability = computed(() => this.pool().details?.survivability ?? []);

  constructor(protected store: TranscendRaidPoolsStore) {}

  protected isRetired(drive: TranscendRaidDrive): boolean {
    return isRetiredDrive(drive);
  }

  /** Removing evacuates the drive's data first, so the drive must be attached. */
  protected canRemove(drive: TranscendRaidDrive): boolean {
    return !isRetiredDrive(drive) && Boolean(drive.disk);
  }

  protected driveLabels(driveIds: string[]): string {
    const drives = this.pool().drives;
    return driveIds.map((driveId) => {
      const drive = drives.find((item) => item.drive_id === driveId);
      return drive ? transcendRaidDriveLabel(drive) : driveId;
    }).join(', ');
  }

  protected alertTone(alert: Alert): 'error' | 'warning' | 'info' {
    if ([AlertLevel.Critical, AlertLevel.Alert, AlertLevel.Emergency, AlertLevel.Error].includes(alert.level)) {
      return 'error';
    }
    return alert.level === AlertLevel.Warning ? 'warning' : 'info';
  }
}
