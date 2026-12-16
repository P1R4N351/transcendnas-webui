// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
import { HarnessLoader, parallel } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatListItemHarness } from '@angular/material/list/testing';
import { Spectator } from '@ngneat/spectator';
import { createComponentFactory, mockProvider } from '@ngneat/spectator/jest';
import { provideMockStore } from '@ngrx/store/testing';
import { BehaviorSubject } from 'rxjs';
import { mockAuth } from 'app/core/testing/utils/mock-auth.utils';
import { Codename } from 'app/enums/codename.enum';
import { ProductType } from 'app/enums/product-type.enum';
import { LoadingState } from 'app/helpers/operators/to-loading-state.helper';
import { SystemLicense, SystemInfo, ContractType } from 'app/interfaces/system-info.interface';
import { selectUpdateJobForActiveNode } from 'app/modules/jobs/store/job.selectors';
import { LocaleService } from 'app/modules/language/locale.service';
import { WidgetResourcesService } from 'app/pages/dashboard/services/widget-resources.service';
import { SlotSize } from 'app/pages/dashboard/types/widget.interface';
import { WidgetSysInfoActiveComponent } from 'app/pages/dashboard/widgets/system/widget-sys-info-active/widget-sys-info-active.component';
import { selectIsHaLicensed, selectIsHaEnabled } from 'app/store/ha-info/ha-info.selectors';
import {
  selectIsIxHardware, selectProductType,
  selectHasEnclosureSupport,
} from 'app/store/system-info/system-info.selectors';

describe('WidgetSysInfoActiveComponent', () => {
  let spectator: Spectator<WidgetSysInfoActiveComponent>;
  let loader: HarnessLoader;
  const refreshInterval$ = new BehaviorSubject<number>(0);

  const systemInfo = {
    platform: 'TRUENAS-M40-HA',
    version: '26.2.0-GoldenGate.2',
    codename: Codename.Goldeye,
    license: {
      contract_type: ContractType.Gold,
      contract_end: {
        $type: 'date',
        $value: '2025-01-01',
      },
    } as SystemLicense,
    system_serial: 'AA-00001',
    hostname: 'test-hostname-a',
    uptime_seconds: 83532.938532175,
    datetime: {
      $date: 1710491651000,
    },
  } as SystemInfo;

  const systemInfo$ = new BehaviorSubject({
    isLoading: false,
    error: null,
    value: systemInfo,
  } as LoadingState<SystemInfo>);

  const updateAvailable$ = new BehaviorSubject(true);

  const createComponent = createComponentFactory({
    component: WidgetSysInfoActiveComponent,
    providers: [
      mockAuth(),
      mockProvider(WidgetResourcesService, {
        systemInfo$,
        updateAvailable$,
        refreshInterval$,
      }),
      mockProvider(LocaleService, {
        getDateAndTime: () => ['2024-03-15', '10:34:11'],
        getDateFromString: (date: string) => new Date(date),
      }),
      provideMockStore({
        selectors: [
          {
            selector: selectProductType,
            value: ProductType.Enterprise,
          },
          {
            selector: selectHasEnclosureSupport,
            value: true,
          },
          {
            selector: selectIsIxHardware,
            value: true,
          },
          {
            selector: selectIsHaLicensed,
            value: true,
          },
          {
            selector: selectIsHaEnabled,
            value: true,
          },
          {
            selector: selectUpdateJobForActiveNode,
            value: null,
          },
        ],
      }),
    ],
  });

  beforeEach(() => {
    spectator = createComponent({
      props: {
        size: SlotSize.Full,
      },
    });
    loader = TestbedHarnessEnvironment.loader(spectator.fixture);
  });

  it('checks title', () => {
    expect(spectator.query('.header h3')).toHaveText('System Information');
    expect(spectator.query('.genasis-brand')).toHaveText('geNASis');
    expect(spectator.query('.genasis-planet-logo')).toHaveAttribute('src', 'assets/images/genasis-planet-genesis.png');
  });

  it('checks system info rows', async () => {
    const matListItems = await loader.getAllHarnesses(MatListItemHarness);
    const items = await parallel(() => matListItems.map((item) => item.getFullText()));
    expect(items).toEqual([
      'Platform: TRUENAS-M40-HA',
      'Edition: Planet Forbidden',
      'Version: Golden Gate 26.2.0',
      'Support License: Gold Contract,  Expires on 2025-01-01',
      'System Serial: AA-00001',
      'Uptime: 23 hours 12 minutes as of 10:34',
    ]);
  });

  it('shows each locally verified supporter badge below Uptime', async () => {
    expect(spectator.query('.supporter-row')).not.toExist();

    systemInfo$.next({
      isLoading: false,
      error: null,
      value: { ...systemInfo, supporter_status: { badges: [{ kind: 'supporter' }, { kind: 'contributor' }] } },
    });
    spectator.detectChanges();

    const row = spectator.query('.supporter-row');
    expect(row).toHaveText('geNASis badges');
    expect(row.querySelectorAll('img')).toHaveLength(2);
    expect(row.querySelectorAll('img')[0]).toHaveAttribute('src', 'assets/images/supporter-badge-genesis.svg');
    expect(row.querySelectorAll('img')[1]).toHaveAttribute('src', 'assets/images/contributor-badge-planet-forbidden.svg');
    expect(row.querySelectorAll('img')[0]).toHaveAttribute('alt', 'geNASis supporter badge');
    expect(row.querySelectorAll('img')[1]).toHaveAttribute('alt', 'Planet Forbidden contributor badge');
    expect(row.querySelector('.supporter-badges')).toHaveAttribute('aria-label', 'geNASis badges: 2');
    expect(row.previousElementSibling?.textContent).toContain('Uptime:');

    systemInfo$.next({
      isLoading: false,
      error: null,
      value: { ...systemInfo, supporter_status: { badges: [] } },
    });
    spectator.detectChanges();
    expect(spectator.query('.supporter-row')).not.toExist();

    systemInfo$.next({ isLoading: false, error: null, value: systemInfo });
  });

  it('checks Uptime changed over time', () => {
    jest.useFakeTimers();

    const initialUptime = spectator.component.uptime();
    const initialDatetime = spectator.component.datetime();

    jest.advanceTimersByTime(5000);
    refreshInterval$.next(1);

    spectator.detectChanges();

    const updatedUptime = spectator.component.uptime();
    const updatedDatetime = spectator.component.datetime();

    expect(updatedUptime).toBeGreaterThan(initialUptime);
    expect(updatedDatetime).toBe(initialDatetime);

    jest.useRealTimers();
  });

  it('checks update button text', async () => {
    updateAvailable$.next(false);
    const checkUpdateButton = await loader.getHarness(MatButtonHarness.with({ text: /Check for Updates/ }));
    expect(await checkUpdateButton.host()).toExist();

    updateAvailable$.next(true);
    const updateButton = await loader.getHarness(MatButtonHarness.with({ text: /Updates Available/ }));
    expect(await updateButton.host()).toExist();
  });

  it('shows hostname near product image when system serial is present', () => {
    expect(spectator.query('.hostname').textContent.trim()).toBe('test-hostname-a');
  });
});
