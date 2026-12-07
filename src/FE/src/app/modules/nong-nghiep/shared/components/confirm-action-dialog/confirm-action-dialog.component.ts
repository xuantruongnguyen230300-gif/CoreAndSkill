import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import type { ConfirmActionStore } from '../../state/confirm-action.store';

/**
 * Hộp xác nhận của một `ConfirmActionStore` (xoá, ngừng hoạt động, xuất bản…): một dòng ở template nơi dùng thay vì chín thuộc
 * tính `core-dialog-confirm`. Component dumb: đọc `request`, `busy`, `error` của store và chuyển `confirm`, `cancel` về store.
 */
@Component({
  selector: 'app-confirm-action-dialog',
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
export class ConfirmActionDialogComponent {
  readonly store = input.required<ConfirmActionStore>();
}
