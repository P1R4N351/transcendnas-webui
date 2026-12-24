// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:License=MPL-2.0
// AI-NOTICE:Project=TranscendNAS
// AI-NOTICE:Repository=https://github.com/P1R4N351/transcendnas-webui
// SPDX-License-Identifier: MPL-2.0
// Copyright (c) 2026 PiSCES - The Piranesi-Satraj Composite Expert System.

import { DestroyRef, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatDialog } from '@angular/material/dialog';
import { marker as T } from '@biesbjerg/ngx-translate-extract-marker';
import { TranslateService } from '@ngx-translate/core';
import {
  catchError, filter, forkJoin, Observable, of, switchMap, tap,
} from 'rxjs';
import {
  TranscendRaidMonitorAction,
  transcendRaidMonitorActionLabels,
} from 'app/enums/transcendraid.enum';
import { Alert } from 'app/interfaces/alert.interface';
import { ApiJobMethod, ApiJobParams, ApiJobResponse } from 'app/interfaces/api/api-job-directory.interface';
import { Job } from 'app/interfaces/job.interface';
import { TranscendRaidDrive, TranscendRaidPool } from 'app/interfaces/transcendraid.interface';
import { DialogService } from 'app/modules/dialog/dialog.service';
import { SnackbarService } from 'app/modules/snackbar/services/snackbar.service';
import { ApiService } from 'app/modules/websocket/api.service';
import {
  TranscendRaidDiskDialogComponent,
  TranscendRaidDiskDialogData,
} from 'app/pages/storage/modules/transcendraid/components/transcendraid-disk-dialog/transcendraid-disk-dialog.component';
import {
  TranscendRaidRedundancyDialogComponent,
} from 'app/pages/storage/modules/transcendraid/components/transcendraid-redundancy-dialog/transcendraid-redundancy-dialog.component';
import {
  isTranscendRaidAlert,
  transcendRaidDriveLabel,
} from 'app/pages/storage/modules/transcendraid/utils/transcendraid.utils';
import { ErrorHandlerService } from 'app/services/error-handler.service';

/**
 * State and operations of the Storage > TranscendRAID page.
 *
 * Provided by the page component, so it lives as long as the page. Every
 * operation reloads the pools when its job ends, fails or is minimized.
 */
@Injectable()
export class TranscendRaidPoolsStore {
  readonly pools = signal<TranscendRaidPool[]>([]);
  readonly alerts = signal<Alert[]>([]);
  readonly isLoading = signal(false);
  readonly hasLoadError = signal(false);

  constructor(
    private api: ApiService,
    private dialogService: DialogService,
    private matDialog: MatDialog,
    private snackbar: SnackbarService,
    private translate: TranslateService,
    private errorHandler: ErrorHandlerService,
    private destroyRef: DestroyRef,
  ) {}

  load(): void {
    this.isLoading.set(true);
    forkJoin([
      this.api.call('transcendraid.pool.query'),
      // Alerts add context; failing to list them must not hide the pools.
      this.api.call('alert.list').pipe(catchError(() => of([] as Alert[]))),
    ])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ([pools, alerts]) => {
          this.pools.set(pools);
          this.alerts.set(alerts.filter(isTranscendRaidAlert));
          this.hasLoadError.set(false);
          this.isLoading.set(false);
        },
        error: (error: unknown) => {
          this.hasLoadError.set(true);
          this.isLoading.set(false);
          this.errorHandler.showErrorModal(error);
        },
      });
  }

  addDisk(pool: TranscendRaidPool): void {
    this.openDiskDialog({ pool, drive: null });
  }

  replaceDrive(pool: TranscendRaidPool, drive: TranscendRaidDrive): void {
    this.openDiskDialog({ pool, drive });
  }

  setRedundancy(pool: TranscendRaidPool): void {
    this.matDialog.open(TranscendRaidRedundancyDialogComponent, { data: pool })
      .afterClosed()
      .pipe(filter(Boolean), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.load());
  }

  removeDrive(pool: TranscendRaidPool, drive: TranscendRaidDrive): void {
    const params = { drive: transcendRaidDriveLabel(drive), pool: pool.name };
    this.dialogService.confirm({
      title: this.translate.instant('Remove Drive'),
      message: this.translate.instant(
        'The data on drive {drive} moves to the other drives of pool {pool}, then the drive is released. The pool must be healthy and have room for that data. Keep the drive attached until the job finishes.',
        params,
      ),
      buttonText: this.translate.instant('Remove'),
      buttonColor: 'warn',
    })
      .pipe(
        filter(Boolean),
        switchMap(() => this.runJob(
          'transcendraid.pool.remove_disk',
          [pool.name, { drive: drive.drive_id }],
          this.translate.instant('Removing drive {drive} from {pool}', params),
        )),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        this.snackbar.success(this.translate.instant('Drive {drive} was removed from {pool}.', params));
      });
  }

  reprotect(pool: TranscendRaidPool): void {
    this.runJob('transcendraid.pool.reprotect', [pool.name], this.translate.instant('Re-protecting {pool}', { pool: pool.name }))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((job) => {
        this.snackbar.success(this.translate.instant('Re-protection of {pool} finished. Pool state: {state}.', {
          pool: pool.name,
          state: String(job.result?.state ?? '-'),
        }));
      });
  }

  scrub(pool: TranscendRaidPool): void {
    this.runJob('transcendraid.pool.scrub', [pool.name], this.translate.instant('Scrubbing {pool}', { pool: pool.name }))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((job) => {
        this.snackbar.success(this.translate.instant('Scrub of {pool} finished. Pool state: {state}.', {
          pool: pool.name,
          state: String(job.result?.state ?? '-'),
        }));
      });
  }

  monitor(pool: TranscendRaidPool): void {
    this.runJob('transcendraid.pool.monitor', [pool.name], this.translate.instant('Checking {pool}', { pool: pool.name }))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((job) => {
        const action = job.result?.action as TranscendRaidMonitorAction | undefined;
        const message = this.translate.instant(
          (action && transcendRaidMonitorActionLabels.get(action)) || T('Health check finished.'),
        );
        if (action === TranscendRaidMonitorAction.AlertOnly) {
          this.dialogService.warn(this.translate.instant('Pool {pool} Needs Attention', { pool: pool.name }), message);
        } else {
          this.snackbar.success(message);
        }
      });
  }

  assemble(pool: TranscendRaidPool): void {
    this.runJob('transcendraid.pool.assemble', [pool.name], this.translate.instant('Assembling {pool}', { pool: pool.name }))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.snackbar.success(this.translate.instant('Pool {pool} was assembled and mounted.', { pool: pool.name }));
      });
  }

  assembleWithoutMissing(pool: TranscendRaidPool): void {
    const params = { pool: pool.name };
    this.dialogService.confirm({
      title: this.translate.instant('Assemble Without Missing Drive'),
      message: this.translate.instant(
        'Pool {pool} stopped uncleanly while degraded. Starting without the missing drive may expose damaged blocks written during that failure. Run a scrub afterwards.',
        params,
      ),
      buttonText: this.translate.instant('Assemble'),
      buttonColor: 'warn',
    })
      .pipe(
        filter(Boolean),
        switchMap(() => this.runJob(
          'transcendraid.pool.assemble',
          [pool.name, { without_missing: true }],
          this.translate.instant('Assembling {pool} without missing drive', params),
        )),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        this.snackbar.success(this.translate.instant('Pool {pool} was assembled and mounted. Run a scrub to verify checksums.', params));
      });
  }

  relayout(pool: TranscendRaidPool): void {
    const params = { pool: pool.name };
    this.dialogService.confirm({
      title: this.translate.instant('Re-layout Zones'),
      message: this.translate.instant(
        'Split eligible zones in pool {pool} to recover stranded mixed-drive capacity. Data remains online during the operation.',
        params,
      ),
      buttonText: this.translate.instant('Re-layout'),
    })
      .pipe(
        filter(Boolean),
        switchMap(() => this.runJob(
          'transcendraid.pool.relayout',
          [pool.name],
          this.translate.instant('Re-laying out {pool}', params),
        )),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        this.snackbar.success(this.translate.instant('Zones of pool {pool} were re-laid out.', params));
      });
  }

  // Not offered on the pool card until a pinned TranscendRAID engine has a destroy command.
  destroyPool(pool: TranscendRaidPool): void {
    const params = { pool: pool.name };
    this.dialogService.confirm({
      title: this.translate.instant('Destroy Pool'),
      message: this.translate.instant(
        'Permanently destroy pool {pool}? Its mount is unmounted, zone arrays are stopped, verified partitions are removed, and all data on the pool is lost. Remove SMB and NFS shares first.',
        params,
      ),
      buttonText: this.translate.instant('Destroy'),
      buttonColor: 'warn',
    })
      .pipe(
        filter(Boolean),
        switchMap(() => this.runJob(
          'transcendraid.pool.destroy',
          [pool.name, { confirm: true }],
          this.translate.instant('Destroying {pool}', params),
        )),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        this.snackbar.success(this.translate.instant('Pool {pool} was destroyed.', params));
      });
  }

  private openDiskDialog(data: TranscendRaidDiskDialogData): void {
    this.matDialog.open(TranscendRaidDiskDialogComponent, { data })
      .afterClosed()
      .pipe(filter(Boolean), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.load());
  }

  /**
   * Runs a job in a job dialog that may be minimized; a rebuild can take hours.
   * Emits the finished job; errors are shown and swallowed. Reloads the pools
   * whenever the dialog closes.
   */
  private runJob<M extends ApiJobMethod>(
    method: M,
    params: ApiJobParams<M>,
    title: string,
  ): Observable<Job<ApiJobResponse<M>>> {
    return this.dialogService.jobDialog(this.api.job(method, params), { title, canMinimize: true })
      .afterClosed()
      .pipe(
        this.errorHandler.catchError(),
        tap({ complete: () => this.load() }),
      );
  }
}
