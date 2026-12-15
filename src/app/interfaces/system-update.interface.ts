// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui

import { SystemUpdateOperationType, SystemUpdateStatus } from 'app/enums/system-update.enum';

export interface UpdateProfileChoices {
  [profile: string]: { name: string; description: string };
}

export interface SystemUpdate {
  changelog: string;
  changes: SystemUpdateChange[];
  checksum: string;
  filename: string;
  notice: string;
  release_notes_url: string;
  status: SystemUpdateStatus;
  version: string;
}

export interface SystemUpdateChange {
  operation: SystemUpdateOperationType;
  new: {
    name: string;
    version: string;
  };
  old: {
    name: string;
    version: string;
  };
}

export interface SystemUpdateTrains {
  current: string;
  selected: string;
  trains: Record<string, SystemUpdateTrain>;
}

export interface SystemUpdateTrain {
  description: string;
  profile?: string;
  sequence: string;
}

export interface UpdateParams {
  reboot: boolean;
  resume?: boolean;
}
