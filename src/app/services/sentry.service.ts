// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as Sentry from '@sentry/angular';
import { UUID } from 'angular2-uuid';
import { environment } from 'environments/environment';
import { BehaviorSubject, combineLatest } from 'rxjs';
import { AppState } from 'app/store';
import { waitForSystemInfo } from 'app/store/system-info/system-info.selectors';

@Injectable({
  providedIn: 'root',
})
export class SentryService {
  sessionId$ = new BehaviorSubject<string>(UUID.UUID());

  constructor(
    private store$: Store<AppState>,
  ) {}

  init(): void {
    if (!environment.production || !environment.sentryPublicDsn) {
      return;
    }

    combineLatest([
      this.store$.pipe(waitForSystemInfo),
      this.sessionId$,
    ]).subscribe(([sysInfo, sessionId]) => {
      Sentry.init({
        dsn: environment.sentryPublicDsn,
        release: sysInfo.version,
      });
      Sentry.configureScope((scope) => {
        scope.setTag('session_id', sessionId);
      });
    });
  }
}
