// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
import {
  MockEnclosureConfig,
} from 'app/core/testing/mock-enclosure/interfaces/mock-enclosure.interface';

export interface WebUiEnvironment {
  environmentVersion: string;
  remote: string;
  buildYear: number;
  port?: number;
  production: boolean;
  sentryPublicDsn: string;
  mockConfig: MockEnclosureConfig;
}

export const environmentVersion = '0.0.3';

export const sentryPublicDsn = '';

export const remote = document.location.host;
