// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
import { DockerStatus } from 'app/enums/docker-status.enum';

export interface DockerConfig {
  id: number;
  pool: string;
  dataset: string;
  enable_image_updates: boolean;
  nvidia: boolean;
  address_pools: DockerAddressPool[];
  secure_registry_mirrors: string[];
  insecure_registry_mirrors: string[];
}

export interface DockerAddressPool {
  base: string;
  size: number;
}

export interface DockerConfigUpdate {
  pool?: string | null;
  migrate_applications?: boolean;
  nvidia?: boolean;
  address_pools?: DockerAddressPool[];
  enable_image_updates?: boolean;
  secure_registry_mirrors?: string[];
  insecure_registry_mirrors?: string[];
}

export interface DockerStatusData {
  status: DockerStatus;
  description: string;
}
