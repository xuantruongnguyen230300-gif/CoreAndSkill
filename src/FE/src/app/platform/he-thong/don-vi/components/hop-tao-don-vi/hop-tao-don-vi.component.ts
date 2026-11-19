import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  viewChild,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { focusOSaiKhiGuiSai } from '../../../../../shared/forms/focus-o-sai-dau-tien';
import { CoreFormField } from '../../../../../shared/components/form-field/public-api';
import { CoreInput } from '../../../../../shared/components/form-field/public-api';
import { CoreAlert } from '../../../../../shared/components/alert/public-api';
import { CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreTempPasswordField } from '../../../../../shared/components/temp-password-field/temp-password-field.component';
import { LoiTruongTaoDonVi, TaoDonViForm } from '../../models/don-vi-hop.model';

/**
 * Hộp thoại md "Tạo đơn vị" (danh-sach-don-vi.page, Design/Screens/20-don-vi.md) — tách khỏi page để
 * giữ *.html dưới ngưỡng dòng (fe-architecture.md §5). Component dumb ĐÚNG NGHĨA của bảng trách
 * nhiệm §3.1 và ADR-0049 điều 4: không `inject` gì, không biết store, không biết `HttpClient`, không
 * import DTO — chỉ nhận GIÁ TRỊ (form, cờ, chuỗi lỗi, cờ hộp hỏi rời) qua `input()` và phát `output()`
 * cho mọi hành động. Trang cha nối store ↔ component, và quyết định Toast + `list.reload()`. Form đã đổi thì
 * Escape và "Huỷ" phát `dismissAttempted` — store bật hộp hỏi rời; đang gửi thì `loadingBlocksClose`.
 */
@Component({
  selector: 'app-hop-tao-don-vi',
  standalone: true,
  imports: [
    CoreTempPasswordField,
    ReactiveFormsModule,
    TranslatePipe,
    CoreFormField,
    CoreInput,
    CoreAlert,
    CoreLiveRegion,
    CoreButton,
    CoreDialogConfirm,
    CoreDialogHost,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hop-tao-don-vi.component.html',
  styleUrl: './hop-tao-don-vi.component.scss',
})
export class HopTaoDonViComponent {
  readonly hienThi = input.required<boolean>();
  readonly form = input.required<TaoDonViForm>();
  /** Câu lỗi từng ô, đã tính sẵn — `null` = ô không có lỗi để hiện. */
  readonly loiTruong = input.required<LoiTruongTaoDonVi>();
  readonly loiChung = input.required<string | null>();
  readonly dangLuu = input.required<boolean>();
  /** Tăng mỗi lần bấm gửi mà form không hợp lệ — hộp đưa focus về ô sai đầu tiên. */
  readonly lanGuiSai = input.required<number>();
  /** Hộp hỏi "Rời khỏi biểu mẫu khi chưa lưu?" đang mở — store bật khi nhận `dismissAttempted`. */
  readonly hienThiXacNhanHuy = input.required<boolean>();

  readonly submitted = output<void>();
  /** Người dùng đóng (Escape, "Huỷ") khi form CHƯA đổi. Không phát khi lưu xong — nơi dùng tự đặt `hienThi` về `false`. */
  readonly closed = output<void>();
  /** Người dùng cố đóng (Escape, "Huỷ") khi form ĐÃ đổi: hộp ở lại, nơi dùng mở hộp hỏi rời. */
  readonly dismissAttempted = output<void>();
  /** Hộp hỏi rời: "Rời khỏi". */
  readonly discardConfirmed = output<void>();
  /** Hộp hỏi rời: "Ở lại" hay Escape của chính hộp hỏi. */
  readonly discardCancelled = output<void>();
  /** Ô mã vừa mất focus — page nhờ store chuẩn hoá về chữ hoa. */
  readonly maBlurred = output<void>();

  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  constructor() {
    // Bấm gửi khi form không hợp lệ → focus về ô sai đầu tiên (09-forms-validation.md §5).
    focusOSaiKhiGuiSai(this.lanGuiSai, () => this.formEl()?.nativeElement);
  }

  /**
   * Nút "Huỷ" ở chân — đường đóng thứ hai cạnh Escape, cùng luật (Dialog.md *Hành vi khi người dùng đóng*): đang gửi
   * thì không gì xảy ra; form đã đổi thì hộp ở lại và hỏi; chưa đổi thì đóng.
   */
  protected huy(): void {
    if (this.dangLuu()) return;
    if (this.form().dirty) this.dismissAttempted.emit();
    else this.closed.emit();
  }
}
