// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
import { EmptyType } from 'app/enums/empty-type.enum';
import { BaseDataProvider } from 'app/modules/ix-table/classes/base-data-provider';

export class ArrayDataProvider<T> extends BaseDataProvider<T> {
  setEmptyType(type: EmptyType): void {
    this.emptyType$.next(type);
  }
}
