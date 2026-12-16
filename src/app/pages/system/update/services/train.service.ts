// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
import { Injectable } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TranslateService } from '@ngx-translate/core';
import {
  BehaviorSubject, Observable, combineLatest, take,
} from 'rxjs';
import { SystemUpdateOperationType, SystemUpdateStatus } from 'app/enums/system-update.enum';
import { extractApiError } from 'app/helpers/api.helper';
import { SystemUpdateTrain, SystemUpdateTrains } from 'app/interfaces/system-update.interface';
import { DialogService } from 'app/modules/dialog/dialog.service';
import { ApiService } from 'app/modules/websocket/api.service';
import { Package } from 'app/pages/system/update/interfaces/package.interface';
import { UpdateService } from 'app/pages/system/update/services/update.service';
import { ErrorHandlerService } from 'app/services/error-handler.service';

@UntilDestroy()
@Injectable({
  providedIn: 'root',
})
export class TrainService {
  selectedTrain$ = new BehaviorSubject<string | undefined>(undefined);
  releaseTrain$ = new BehaviorSubject<boolean | undefined>(undefined);
  preReleaseTrain$ = new BehaviorSubject<boolean | undefined>(undefined);
  nightlyTrain$ = new BehaviorSubject<boolean | undefined>(undefined);
  currentTrainDescription$ = new BehaviorSubject<string>('');
  trainDescriptionOnPageLoad$ = new BehaviorSubject<string>('');
  fullTrainList$ = new BehaviorSubject<Record<string, SystemUpdateTrain> | undefined>(undefined);
  trainVersion$ = new BehaviorSubject<string | null>(null);

  trainValue$ = new BehaviorSubject<string>('');
  pendingTrainWrite$ = new BehaviorSubject<boolean>(false);
  private checkGeneration = 0;

  invalidateCheck(): void {
    this.checkGeneration++;
    this.updateService.isLoading$.next(false);
  }

  constructor(
    private updateService: UpdateService,
    private api: ApiService,
    private translate: TranslateService,
    private dialogService: DialogService,
    private errorHandler: ErrorHandlerService,
  ) {}

  getAutoDownload(): Observable<boolean> {
    return this.api.call('update.get_auto_download');
  }

  getTrains(): Observable<SystemUpdateTrains> {
    return this.api.call('update.get_trains');
  }

  onTrainChanged(newTrain: string, prevTrain: string): void {
    if (this.pendingTrainWrite$.value) {
      this.trainValue$.next(prevTrain);
      return;
    }
    combineLatest([this.fullTrainList$, this.selectedTrain$, this.trainDescriptionOnPageLoad$])
      .pipe(take(1), untilDestroyed(this)).subscribe(([fullTrainList, selectedTrain, trainDescriptionOnPageLoad]) => {
        // For the case when the user switches away, then BACK to the train of the current OS
        if (newTrain === selectedTrain) {
          this.trainValue$.next(newTrain);
          this.currentTrainDescription$.next(trainDescriptionOnPageLoad);
          this.setTrainAndCheck(newTrain, prevTrain);
          return;
        }

        let warning = '';
        if (fullTrainList?.[newTrain]?.description?.includes('[nightly]')) {
          warning = this.translate.instant('Changing to a nightly train is one-way. Changing back to a stable train is not supported! ');
        }

        this.dialogService.confirm({
          title: this.translate.instant('Switch Train'),
          message: warning + this.translate.instant('Switch update trains?'),
        }).pipe(take(1), untilDestroyed(this)).subscribe((confirmSwitch: boolean) => {
          if (this.pendingTrainWrite$.value) {
            this.trainValue$.next(prevTrain);
            this.setTrainDescription();
            return;
          }
          if (confirmSwitch) {
            this.trainValue$.next(newTrain);
            this.setTrainDescription();
            this.setTrainAndCheck(newTrain, prevTrain);
          } else {
            this.trainValue$.next(prevTrain);
            this.setTrainDescription();
          }
        });
      });
  }

  setTrainDescription(): void {
    combineLatest([this.fullTrainList$, this.trainValue$])
      .pipe(take(1), untilDestroyed(this)).subscribe(([fullTrainList, trainValue]) => {
        if (fullTrainList?.[trainValue]) {
          this.currentTrainDescription$.next(fullTrainList?.[trainValue]?.description?.toLowerCase());
        } else {
          this.currentTrainDescription$.next('');
        }
      });
  }

  toggleAutoCheck(autoCheck: boolean): void {
    this.api.call('update.set_auto_download', [autoCheck])
      .pipe(
        this.errorHandler.catchError(),
        untilDestroyed(this),
      )
      .subscribe(() => {
        this.check();
      });
  }

  setTrainAndCheck(newTrain: string, prevTrain: string): void {
    if (this.pendingTrainWrite$.value) {
      return;
    }
    this.invalidateCheck();
    this.pendingTrainWrite$.next(true);
    this.updateService.isLoading$.next(true);
    let saved = false;
    this.api.call('update.set_train', [newTrain]).pipe(take(1), untilDestroyed(this)).subscribe({
      next: () => {
        saved = true;
      },
      error: (error: unknown) => {
        this.pendingTrainWrite$.next(false);
        this.dialogService.error(this.errorHandler.parseError(error));
        this.trainValue$.next(prevTrain);
        this.setTrainDescription();
        this.updateService.isLoading$.next(false);
      },
      complete: () => {
        this.pendingTrainWrite$.next(false);
        this.updateService.isLoading$.next(false);
        if (saved) {
          this.check();
        }
      },
    });
  }

  check(): void {
    const generation = ++this.checkGeneration;
    // Reset the template
    this.updateService.updatesAvailable$.next(false);
    this.updateService.releaseNotesUrl$.next('');

    this.updateService.isLoading$.next(true);
    this.updateService.pendingUpdates();
    this.updateService.error$.next(false);
    sessionStorage.updateLastChecked = Date.now();

    combineLatest([
      this.api.call('update.check_available'),
      this.currentTrainDescription$,
    ]).pipe(take(1), untilDestroyed(this)).subscribe({
      next: ([update, currentTrainDescription]) => {
        if (generation !== this.checkGeneration) {
          return;
        }
        if (update.version) {
          this.trainVersion$.next(update.version);
        }
        this.updateService.status$.next(update.status);
        if (update.status === SystemUpdateStatus.Available) {
          sessionStorage.updateAvailable = 'true';
          this.updateService.updatesAvailable$.next(true);

          const packages: Package[] = [];
          update.changes.forEach((change) => {
            if (change.operation === SystemUpdateOperationType.Upgrade) {
              packages.push({
                operation: 'Upgrade',
                name: change.old.name + '-' + change.old.version
                  + ' -> ' + change.new.name + '-'
                  + change.new.version,
              });
            } else if (change.operation === SystemUpdateOperationType.Install) {
              packages.push({
                operation: 'Install',
                name: change.new.name + '-' + change.new.version,
              });
            } else if (change.operation === SystemUpdateOperationType.Delete) {
              if (change.old) {
                packages.push({
                  operation: 'Delete',
                  name: change.old.name + '-' + change.old.version,
                });
              } else if (change.new) {
                packages.push({
                  operation: 'Delete',
                  name: change.new.name + '-' + change.new.version,
                });
              }
            } else {
              console.error('Unknown operation:', change.operation);
            }
          });
          this.updateService.packages$.next(packages);

          if (update.changelog) {
            this.updateService.changeLog$.next(update.changelog.replace(/\n/g, '<br>'));
          }
          if (update.release_notes_url) {
            this.updateService.releaseNotesUrl$.next(update.release_notes_url);
          }
        }
        if (currentTrainDescription?.includes('[release]')) {
          this.releaseTrain$.next(true);
          this.preReleaseTrain$.next(false);
          this.nightlyTrain$.next(false);
        } else if (currentTrainDescription.includes('[prerelease]')) {
          this.releaseTrain$.next(false);
          this.preReleaseTrain$.next(true);
          this.nightlyTrain$.next(false);
        } else {
          this.releaseTrain$.next(false);
          this.preReleaseTrain$.next(false);
          this.nightlyTrain$.next(true);
        }
        this.updateService.isLoading$.next(false);
      },
      error: (err: unknown) => {
        if (generation !== this.checkGeneration) {
          return;
        }
        const apiError = extractApiError(err);
        this.updateService.generalUpdateError$.next(
          `${apiError?.reason?.replace('>', '')?.replace('<', '')}: ${this.translate.instant('Automatic update check failed. Please check system network settings.')}`,
        );
        this.updateService.isLoading$.next(false);
      },
      complete: () => {
        if (generation === this.checkGeneration) {
          this.updateService.isLoading$.next(false);
        }
      },
    });
  }
}
