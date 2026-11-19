import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { CoreDialogConfirmBody } from './dialog-confirm-body.component';
import type { DialogConfirmConfig, DialogConfirmResult } from './dialog.types';

/**
 * Nội dung của `DialogService.confirm()` — Design/Components/Dialog.md, `DialogService`. Nội bộ thư mục, không xuất ra
 * ngoài. Vẽ bằng đúng thân của `core-dialog-confirm` (`CoreDialogConfirmBody`): icon trạng thái theo `severity`
 * (`ask` câu hỏi, `warning`, `danger`), Huỷ đứng trước nút xác nhận ngoài cùng phải, focus lúc mở vào Huỷ.
 * Khác mặt khai báo ở chỗ hỏi một lần: trả lời là đóng ngay — `'confirm'`, `'alternate'` hay `'cancel'`.
 */
@Component({
  selector: 'core-dialog-confirm-content',
  imports: [CoreDialogConfirmBody],
  template: `
    <core-dialog-confirm-body
      [title]="cauHinh.title"
      [message]="cauHinh.message"
      [confirmLabel]="cauHinh.confirmLabel"
      [cancelLabel]="cauHinh.cancelLabel ?? null"
      [alternateLabel]="cauHinh.alternateLabel ?? null"
      [severity]="cauHinh.severity ?? 'ask'"
      (confirmed)="ref.close('confirm')"
      (alternated)="ref.close('alternate')"
      (cancelled)="ref.close('cancel')"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CoreDialogConfirmContent {
  protected readonly ref = inject<DialogRef<DialogConfirmResult>>(DialogRef);
  protected readonly cauHinh = inject<DialogConfirmConfig>(DIALOG_DATA);
}
