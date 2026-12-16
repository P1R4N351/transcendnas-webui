// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
import { Codename } from 'app/enums/codename.enum';
import {
  getProductEnclosure, getProductImageSrc, getServerProduct, getSystemVersion,
} from 'app/pages/dashboard/widgets/system/common/widget-sys-info.utils';

describe('getSystemVersion', () => {
  it('shows the Golden Gate release name for a 26.2.0 build', () => {
    expect(getSystemVersion('26.2.0-GoldenGate.2', Codename.Goldeye)).toBe('Golden Gate 26.2.0');
  });

  it('shows the Golden Gate release name for a 26.1.0 build', () => {
    expect(getSystemVersion('26.1.0-GoldenGate.1', Codename.Goldeye)).toBe('Golden Gate 26.1.0');
  });

  it('preserves the patch version for Golden Gate maintenance releases', () => {
    expect(getSystemVersion('26.1.2-GoldenGate', Codename.Goldeye)).toBe('Golden Gate 26.1.2');
    expect(getSystemVersion('26.2.1-GoldenGate', Codename.Goldeye)).toBe('Golden Gate 26.2.1');
    expect(getSystemVersion('26.1.2x-GoldenGate', Codename.Goldeye)).toBe('26.1.2x-GoldenGate');
  });

  it('should return the correct system version when valid input is provided', () => {
    expect(getSystemVersion('TrueNAS-COMMUNITY_EDITION-25.10.0-MASTER-20250126-184805', Codename.Goldeye)).toBe(
      'Goldeye-25.10.0-MASTER-20250126-184805',
    );
  });

  it('should initial version if second argument is skipped', () => {
    expect(getSystemVersion('TrueNAS-COMMUNITY_EDITION-25.10.0-MASTER-20250126-184805')).toBe(
      'TrueNAS-COMMUNITY_EDITION-25.10.0-MASTER-20250126-184805',
    );
  });
});

describe('getServerProduct', () => {
  it('should return the correct image path for provided product', () => {
    expect(getServerProduct('TRUENAS-M40-HA')).toBe('M40');
    expect(getServerProduct('TRUENAS-F130-HA')).toBe('F130');
    expect(getServerProduct('TRUENAS-MINI-R')).toBeUndefined();
    expect(getServerProduct('TRUENAS-MINI-3.0-XL+')).toBeUndefined();
    expect(getServerProduct('FREENAS-MINI-XL')).toBeUndefined();
  });
});

describe('getProductImageSrc', () => {
  it('should return the correct image path for provided product', () => {
    expect(
      getProductImageSrc('TRUENAS-M40-HA'),
    ).toBe('assets/images/servers/M40.png');
    expect(
      getProductImageSrc('TRUENAS-MINI-R'),
    ).toBe('assets/images/servers/MINI-R.png');
    expect(
      getProductImageSrc('FREENAS-MINI-XL'),
    ).toBe('assets/images/freenas_mini_xl_cropped.png');
    expect(
      getProductImageSrc('TRUENAS-MINI-R'),
    ).toBe('assets/images/servers/MINI-R.png');
    expect(
      getProductImageSrc('FREENAS-MINI-XL'),
    ).toBe('assets/images/freenas_mini_xl_cropped.png');
  });

  it('returns null for missing product image', () => {
    expect(getProductImageSrc('UNKNOWN-PRODUCT')).toBeNull();
  });
});

describe('getProductEnclosure', () => {
  it('should return the correct product enclosure for provided product', () => {
    expect(getProductEnclosure('TRUENAS-M40-HA')).toBe('rackmount');
    expect(getProductEnclosure('FREENAS-MINI-XL')).toBe('tower');
  });
});
