// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
import { AsyncPipe } from '@angular/common';
import {
  ChangeDetectionStrategy, Component, effect, signal,
} from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { MatTooltip } from '@angular/material/tooltip';
import { TranslateModule } from '@ngx-translate/core';
import { isObservable, Subscription } from 'rxjs';
import { RequiresRolesDirective } from 'app/directives/requires-roles/requires-roles.directive';
import { Role } from 'app/enums/role.enum';
import { IxIconComponent } from 'app/modules/ix-icon/ix-icon.component';
import { IconActionConfig } from 'app/modules/ix-table/components/ix-table-body/cells/ix-cell-actions/icon-action-config.interface';
import { ColumnComponent, Column } from 'app/modules/ix-table/interfaces/column-component.class';
import { TestDirective } from 'app/modules/test-id/test.directive';

@Component({
  selector: 'ix-cell-actions-with-menu',
  templateUrl: './ix-cell-actions-with-menu.component.html',
  styleUrls: ['./ix-cell-actions-with-menu.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    MatTooltip,
    RequiresRolesDirective,
    MatIconButton,
    IxIconComponent,
    AsyncPipe,
    TestDirective,
    MatMenu,
    MatMenuItem,
    MatMenuTrigger,
    TranslateModule,
  ],
})
export class IxCellActionsWithMenuComponent<T> extends ColumnComponent<T> {
  actions: IconActionConfig<T>[] = [];
  Role = Role;

  readonly visibleActions = signal<IconActionConfig<T>[]>([]);

  constructor() {
    super();

    effect((onCleanup) => {
      const hidden = new Map<IconActionConfig<T>, boolean>();
      const subscriptions: Subscription[] = [];
      const updateVisibleActions = (): void => {
        this.visibleActions.set(this.actions.filter((action) => !hidden.get(action)));
      };

      this.actions.forEach((action) => {
        if (!action.hidden) {
          hidden.set(action, false);
          return;
        }

        const result$ = action.hidden(this.row());
        if (isObservable(result$)) {
          hidden.set(action, true);
          subscriptions.push(result$.subscribe((shouldHide) => {
            hidden.set(action, shouldHide);
            updateVisibleActions();
          }));
        } else {
          hidden.set(action, result$);
        }
      });

      updateVisibleActions();
      onCleanup(() => subscriptions.forEach((subscription) => subscription.unsubscribe()));
    });
  }
}

export function actionsWithMenuColumn<T>(
  options: Partial<IxCellActionsWithMenuComponent<T>>,
): Column<T, IxCellActionsWithMenuComponent<T>> {
  return { type: IxCellActionsWithMenuComponent, ...options };
}
