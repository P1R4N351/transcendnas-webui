// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
import { ExplorerNodeType } from 'app/enums/explorer-type.enum';
import { mntPath } from 'app/enums/mnt-path.enum';
import { zvolPath } from 'app/helpers/storage.helper';
import { ExplorerNodeData } from 'app/interfaces/tree-node.interface';

export const slashRootNode: ExplorerNodeData = {
  path: '/',
  name: '/',
  hasChildren: true,
  type: ExplorerNodeType.Directory,
};

export const emptyRootNode: ExplorerNodeData = {
  path: '',
  name: '',
  hasChildren: true,
  type: ExplorerNodeType.Directory,
};

export const zvolsRootNode = {
  path: zvolPath,
  name: zvolPath,
  hasChildren: true,
  type: ExplorerNodeType.Directory,
} as ExplorerNodeData;

export const datasetsRootNode = {
  path: mntPath,
  name: mntPath,
  hasChildren: true,
  type: ExplorerNodeType.Directory,
};
