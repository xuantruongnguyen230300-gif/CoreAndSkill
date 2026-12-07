import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import type { StockPostStore } from '../state/stock-post.store';

/** Hộp xác nhận của một `StockPostStore` — một dòng ở template nơi dùng. Component dumb: chuyển `confirm`, `cancel` về store. */
@Component({
  selector: 'app-stock-post-dialog',
  imports: [CoreDialogConfirm],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let s = store();
    <core-dialog-confirm
      [open]="s.request() !== null"
      [severity]="s.request()?.severity ?? 'warning'"
      [title]="s.request()?.title ?? ''"
      [message]="s.request()?.message ?? ''"
      [confirmLabel]="s.request()?.confirmLabel ?? ''"
      [loading]="s.busy()"
      [error]="s.error()"
      (confirmed)="s.confirm()"
      (cancelled)="s.cancel()"
    />
  `,
})
export class StockPostDialogComponent {
  readonly store = input.required<StockPostStore>();
}
