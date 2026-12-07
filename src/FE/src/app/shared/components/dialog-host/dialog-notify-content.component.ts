import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { ChangeDetectionStrategy, Component, Injector, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreButton } from '../button/public-api';
import { VungMoRong } from '../chuyen-dong-lop-noi';
import { CoreDialogLayout } from '../dialog/public-api';
import { CoreIcon } from '../icon/public-api';
import { DONG_HOP_THONG_BAO, type DialogNotifyConfig } from './dialog.types';

let demChiTiet = 0;

/**
 * Nội dung của `DialogService.notify()` — hộp thông báo (Dialog.md mục *Biến thể*, ADR-0142): icon theo tone trong vòng
 * tròn, tiêu đề, câu; vùng "Xem chi tiết" (mẫu APG disclosure) khi có `details`; chân dồn phải — nút Đóng TRƯỚC, nút
 * hành động sau; nút đầu của `actions` là nút chính, ngoài cùng phải. Focus lúc mở vào nút Đóng (an toàn như Huỷ của hộp
 * xác nhận). Escape và nút Đóng ra `'close'`; bấm nền không đóng. Nội bộ thư mục — không xuất ra ngoài.
 */
@Component({
  selector: 'core-dialog-notify-content',
  imports: [CoreButton, CoreDialogLayout, CoreIcon, TranslatePipe],
  templateUrl: './dialog-notify-content.component.html',
  styleUrl: './dialog-noi-dung.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(keydown.escape)': 'dong()' },
})
export class CoreDialogNotifyContent {
  protected readonly ref = inject<DialogRef<string>>(DialogRef);
  protected readonly cauHinh = inject<DialogNotifyConfig>(DIALOG_DATA);
  /** Đảo thứ tự: nút đầu của `actions` thành nút cuối của chân, ngoài cùng phải. */
  protected readonly hanhDongNguoc = [...(this.cauHinh.actions ?? [])].reverse();
  /**
   * Cảnh báo không kèm hành động: MỘT nút "Đã hiểu", là nút chính. Có hành động, hay tone khác (lỗi, thành công, thông
   * tin): nút Đóng thường như cũ. `closeLabel` của nơi gọi luôn thắng nhãn mặc định.
   */
  protected readonly chiMotNutCanhBao =
    this.cauHinh.tone === 'warning' && this.hanhDongNguoc.length === 0;
  /** Vùng *Xem chi tiết*: giãn bằng `grid-template-rows` (DESIGN.md §7 hàng *Mở rộng*). */
  protected readonly vung = new VungMoRong(inject(Injector));
  protected readonly idChiTiet = `core-dialog-chi-tiet-${demChiTiet++}`;

  protected dong(): void {
    this.ref.close(DONG_HOP_THONG_BAO);
  }
}
