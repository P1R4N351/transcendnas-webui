// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:License=MPL-2.0
// AI-NOTICE:Project=TranscendNAS
// AI-NOTICE:Repository=https://github.com/P1R4N351/transcendnas-webui
// SPDX-License-Identifier: MPL-2.0
// Copyright (c) 2026 PiSCES - The Piranesi-Satraj Composite Expert System.

import {
  ChangeDetectionStrategy, Component, computed, OnInit,
} from '@angular/core';
import { MatAnchor, MatButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { filter } from 'rxjs';
import { RequiresRolesDirective } from 'app/directives/requires-roles/requires-roles.directive';
import { UiSearchDirective } from 'app/directives/ui-search.directive';
import { EmptyType } from 'app/enums/empty-type.enum';
import { Role } from 'app/enums/role.enum';
import { Alert } from 'app/interfaces/alert.interface';
import { EmptyConfig } from 'app/interfaces/empty-config.interface';
import { EmptyComponent } from 'app/modules/empty/empty.component';
import { PageHeaderComponent } from 'app/modules/page-header/page-title-header/page-header.component';
import { SlideIn } from 'app/modules/slide-ins/slide-in';
import { TestDirective } from 'app/modules/test-id/test.directive';
import {
  TranscendRaidPoolCardComponent,
} from 'app/pages/storage/modules/transcendraid/components/transcendraid-pool-card/transcendraid-pool-card.component';
import {
  TranscendRaidPoolFormComponent,
} from 'app/pages/storage/modules/transcendraid/components/transcendraid-pool-form/transcendraid-pool-form.component';
import { TranscendRaidPoolsStore } from 'app/pages/storage/modules/transcendraid/stores/transcendraid-pools.store';
import { transcendRaidElements } from 'app/pages/storage/modules/transcendraid/transcendraid.elements';
import { transcendRaidAlertPool } from 'app/pages/storage/modules/transcendraid/utils/transcendraid.utils';

/** Storage > TranscendRAID: pools of mixed-size drives on md RAID zones under one Btrfs filesystem. */
@UntilDestroy()
@Component({
  selector: 'ix-transcendraid-pools',
  templateUrl: './transcendraid-pools.component.html',
  styleUrls: ['./transcendraid-pools.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    PageHeaderComponent,
    MatButton,
    MatAnchor,
    RouterLink,
    RequiresRolesDirective,
    UiSearchDirective,
    TestDirective,
    EmptyComponent,
    TranscendRaidPoolCardComponent,
    TranslateModule,
  ],
  providers: [TranscendRaidPoolsStore],
})
export class TranscendRaidPoolsComponent implements OnInit {
  protected readonly requiredRoles = [Role.PoolWrite];
  protected readonly searchableElements = transcendRaidElements;
  protected readonly noAlerts: Alert[] = [];

  protected readonly alertsByPool = computed(() => {
    const byPool: Record<string, Alert[]> = {};
    for (const alert of this.store.alerts()) {
      const pool = transcendRaidAlertPool(alert);
      if (pool) {
        byPool[pool] = [...(byPool[pool] || []), alert];
      }
    }
    return byPool;
  });

  protected readonly emptyConfig: EmptyConfig = {
    type: EmptyType.NoPageData,
    large: true,
    title: this.translate.instant('No TranscendRAID Pools'),
    message: this.translate.instant('A TranscendRAID pool combines two or more disks of any sizes and keeps the data protected when a drive fails.'),
    button: {
      label: this.translate.instant('Create Pool'),
      action: () => this.onCreatePool(),
    },
  };

  protected readonly errorConfig: EmptyConfig = {
    type: EmptyType.Errors,
    large: true,
    title: this.translate.instant('TranscendRAID Pools Could Not Be Loaded'),
    message: this.translate.instant('The middleware did not return the TranscendRAID pools.'),
    button: {
      label: this.translate.instant('Retry'),
      action: () => this.store.load(),
    },
  };

  constructor(
    protected store: TranscendRaidPoolsStore,
    private slideIn: SlideIn,
    private translate: TranslateService,
  ) {}

  ngOnInit(): void {
    this.store.load();
  }

  protected onCreatePool(): void {
    this.slideIn.open(TranscendRaidPoolFormComponent, { wide: true })
      .pipe(filter((response) => !!response.response), untilDestroyed(this))
      .subscribe(() => this.store.load());
  }
}
