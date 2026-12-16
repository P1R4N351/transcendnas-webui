// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui

import { HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButtonHarness } from '@angular/material/button/testing';
import { createComponentFactory, mockProvider, Spectator } from '@ngneat/spectator/jest';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { mockApi, mockCall } from 'app/core/testing/utils/mock-api.utils';
import { mockAuth } from 'app/core/testing/utils/mock-auth.utils';
import { SystemSecurityConfig } from 'app/interfaces/system-security-config.interface';
import { SystemUpdateTrains } from 'app/interfaces/system-update.interface';
import { IxFormHarness } from 'app/modules/forms/ix-forms/testing/ix-form.harness';
import { ApiService } from 'app/modules/websocket/api.service';
import { TrainCardComponent } from 'app/pages/system/update/components/train-card/train-card.component';
import { TrainService } from 'app/pages/system/update/services/train.service';
import { UpdateService } from 'app/pages/system/update/services/update.service';
import { SystemGeneralService } from 'app/services/system-general.service';

describe('TrainCardComponent', () => {
  let spectator: Spectator<TrainCardComponent>;
  let loader: HarnessLoader;

  const createComponent = createComponentFactory({
    component: TrainCardComponent,
    imports: [
      ReactiveFormsModule,
    ],
    providers: [
      mockAuth(),
      mockApi([
        mockCall('system.security.config', { enable_gpos_stig: false, enable_fips: false } as SystemSecurityConfig),
        mockCall('update.get_profile', 'GENERAL'),
        mockCall('update.profile_choices', {
          DEVELOPER: { name: 'Developer', description: 'Development releases.' },
          GENERAL: { name: 'General', description: 'Field-tested releases.' },
        }),
        mockCall('update.set_profile', true),
      ]),
      mockProvider(TrainService, {
        getAutoDownload: jest.fn(() => of(false)),
        getTrains: jest.fn(() => of({
          trains: { 'some train': { sequence: '', description: 'Some train description' } },
          current: 'some train',
          selected: 'some train',
        } as SystemUpdateTrains)),
        trainValue$: new BehaviorSubject('train1'),
        pendingTrainWrite$: new BehaviorSubject(false),
        fullTrainList$: new BehaviorSubject(undefined),
        selectedTrain$: new BehaviorSubject(undefined),
        currentTrainDescription$: new BehaviorSubject<string>(''),
        trainDescriptionOnPageLoad$: new BehaviorSubject<string>(''),
      }),
      mockProvider(UpdateService, {
      }),
      mockProvider(SystemGeneralService, {
        updateRunning: of('false'),
      }),
    ],
  });

  beforeEach(() => {
    spectator = createComponent();
    loader = TestbedHarnessEnvironment.loader(spectator.fixture);
  });

  it('shows single train name', () => {
    expect(spectator.query('.single-train-name')).toHaveText('Current Train: some train - Some train description');
  });

  it('calls "check" when Refresh button is pressed', async () => {
    const refreshButton = await loader.getHarness(MatButtonHarness.with({ selector: '[ixTest="refresh"]' }));
    await refreshButton.click();

    expect(spectator.inject(TrainService).check).toHaveBeenCalled();
  });

  it('calls "toggleAutoCheck" when auto check is changed', async () => {
    const form = await loader.getHarness(IxFormHarness);
    await form.fillForm({
      'Check for Updates Daily and Download if Available': true,
    });

    expect(spectator.inject(TrainService).toggleAutoCheck).toHaveBeenCalledWith(true);
  });

  it('sends the first user-selected train with the loaded train as previous', () => {
    spectator.component.form.controls.train.setValue('another train');
    expect(spectator.inject(TrainService).onTrainChanged).toHaveBeenCalledWith('another train', 'some train');
  });

  it('does not write profile or auto-check during the initial settings load', () => {
    expect(spectator.inject(ApiService).call).not.toHaveBeenCalledWith('update.set_profile', expect.anything());
    expect(spectator.inject(TrainService).toggleAutoCheck).not.toHaveBeenCalled();
  });

  it('discards a refresh result from before a profile change', async () => {
    const pending = new Subject<SystemUpdateTrains>();
    const service = spectator.inject(TrainService);
    jest.spyOn(service, 'getTrains').mockReturnValueOnce(pending).mockReturnValueOnce(of({
      trains: { 'new train': { sequence: '', description: 'New profile train' } },
      current: 'new train',
      selected: 'new train',
    } as SystemUpdateTrains));
    const refreshButton = await loader.getHarness(MatButtonHarness.with({ selector: '[ixTest="refresh"]' }));
    await refreshButton.click();
    spectator.component.form.controls.profile.setValue('DEVELOPER');
    pending.next({
      trains: { 'old train': { sequence: '', description: 'Old profile train' } },
      current: 'old train',
      selected: 'old train',
    } as SystemUpdateTrains);
    pending.complete();
    expect(spectator.component.singleDescription).toBe('New profile train');
    expect(spectator.component.form.controls.train.value).toBe('new train');
  });

  it('discards a refresh result that arrives while a train write is pending', async () => {
    const pending = new Subject<SystemUpdateTrains>();
    const service = spectator.inject(TrainService);
    jest.spyOn(service, 'getTrains').mockReturnValueOnce(pending);
    const refreshButton = await loader.getHarness(MatButtonHarness.with({ selector: '[ixTest="refresh"]' }));
    await refreshButton.click();

    service.pendingTrainWrite$.next(true);
    pending.next({
      trains: { 'old train': { sequence: '', description: 'Stale train' } },
      current: 'old train',
      selected: 'old train',
    } as SystemUpdateTrains);
    pending.complete();

    expect(spectator.component.form.controls.train.value).toBe('some train');
    expect(spectator.component.singleDescription).toBe('Some train description');
    expect(service.check).not.toHaveBeenCalled();
  });

  it('saves the selected update profile and refreshes eligible trains', async () => {
    await spectator.fixture.whenStable();
    jest.spyOn(spectator.inject(TrainService), 'getTrains').mockReturnValue(of({
      trains: { 'new train': { sequence: '', description: 'geNASis [release] [developer]' } },
      current: 'new train',
      selected: 'new train',
    } as SystemUpdateTrains));
    spectator.component.form.controls.profile.setValue('DEVELOPER');
    await spectator.fixture.whenStable();

    expect(spectator.inject(ApiService).call).toHaveBeenCalledWith('update.set_profile', ['DEVELOPER']);
    expect(spectator.inject(TrainService).getTrains).toHaveBeenCalledTimes(2);
    expect(spectator.component.singleDescription).toBe('geNASis [release] [developer]');
    expect(spectator.inject(TrainService).currentTrainDescription$.value).toBe('genasis [release] [developer]');
  });
});
