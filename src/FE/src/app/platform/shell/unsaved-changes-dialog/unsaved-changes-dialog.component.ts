import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { UnsavedChangesService } from '../../../core/unsaved-changes/unsaved-changes.service';
import { CoreDialogConfirm } from '../../../shared/components/dialog-host/dialog-confirm.component';

/**
 * Tầng SMART — inject `UnsavedChangesService` nên KHÔNG được nằm ở `shared/components/` (luật F11)
 * và không ở `core/` (core cấm component có template — fe-architecture.md §2.1). Nằm cạnh
 * `platform/shell` — phần smart của khung ứng dụng (fe-architecture.md §2.3).
 *
 * Định nghĩa gốc: quy-uoc/fe-routing-guard.md §4.1. Hộp DUY NHẤT toàn app cho "Rời trang?" —
 * dựng MỘT lần ở gốc (`app.html`, cùng khuôn `<core-toast>`), đọc `UnsavedChangesService` (core/,
 * không biết thư viện UI) rồi vẽ bằng `core-dialog-confirm` (Design/Components/Dialog.md): hộp khai báo, KHÔNG tự
 * đóng sau `confirmed` — service đặt `dangHoi` về `false` thì hộp mới đóng; Escape, bấm nền và nút huỷ đều ra
 * `cancelled`; hộp không đóng vì điều hướng (nó là câu hỏi của chính lượt điều hướng đang treo ở guard).
 * `unsavedChangesGuard` và `platform/shell` (đăng xuất, đổi ngôn ngữ) đều đi qua CÙNG service này nên chỉ một
 * hộp, không hỏi hai lần. `cancelLabel` để mặc định (`null`) → dùng nhãn huỷ chung `chung.huy` (§4.1).
 */
@Component({
  selector: 'app-unsaved-changes-dialog',
  standalone: true,
  imports: [TranslatePipe, CoreDialogConfirm],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './unsaved-changes-dialog.component.html',
})
export class UnsavedChangesDialogComponent {
  protected readonly prompt = inject(UnsavedChangesService);
}
