import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  input,
  output,
  viewChild,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { focusOSaiKhiGuiSai } from '../../../../../shared/forms/focus-o-sai-dau-tien';
import { CoreAlert } from '../../../../../shared/components/alert/public-api';
import { CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreCombobox } from '../../../../../shared/components/combobox/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreFormField } from '../../../../../shared/components/form-field/public-api';
import { CoreInput } from '../../../../../shared/components/form-field/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreTempPasswordField } from '../../../../../shared/components/temp-password-field/temp-password-field.component';
import {
  LoiTruongTaoNguoiDung,
  TaoNguoiDungForm,
  VaiTroChon,
} from '../../models/nguoi-dung-hop.model';
import { duNguongTimVaiTro } from '../../models/nguong-tim-vai-tro';

/**
 * Hộp thoại md "Thêm người dùng" (danh-sach-nguoi-dung.page; Design/Screens/10-nguoi-dung.md). Component dumb
 * ĐÚNG NGHĨA của ADR-0049 điều 4: không `inject` gì, không biết `TraCuuVaiTroStore` hay service — chỉ
 * nhận GIÁ TRỊ (form, cờ, chuỗi lỗi, trạng thái ô chọn vai trò, cờ hộp hỏi rời) qua `input()` và phát
 * `output()` cho mọi hành động. Form đã đổi thì Escape và "Huỷ" phát `dismissAttempted` — page nhờ store bật
 * hộp hỏi rời (`hienThiXacNhanHuy`); đang gửi thì `loadingBlocksClose` chặn mọi đường đóng (Dialog.md *Hành vi
 * khi người dùng đóng*).
 */
@Component({
  selector: 'app-hop-tao-nguoi-dung',
  standalone: true,
  imports: [
    RouterLink,
    CoreTempPasswordField,
    ReactiveFormsModule,
    TranslatePipe,
    CoreCombobox,
    CoreAlert,
    CoreLiveRegion,
    CoreButton,
    CoreDialogConfirm,
    CoreDialogHost,
    CoreFormField,
    CoreIcon,
    CoreInput,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hop-tao-nguoi-dung.component.html',
  styleUrl: './hop-tao-nguoi-dung.component.scss',
})
export class HopTaoNguoiDungComponent {
  readonly hienThi = input.required<boolean>();
  readonly form = input.required<TaoNguoiDungForm>();
  /** Câu lỗi từng ô, đã tính sẵn — `null` = ô không có lỗi để hiện. */
  readonly loiTruong = input.required<LoiTruongTaoNguoiDung>();
  readonly loiChung = input.required<string | null>();
  readonly dangLuu = input.required<boolean>();
  /** Đơn vị chưa có vai trò nào — hiện thông báo kèm đường tới *Thêm vai trò* (ADR-0159 quyết định 15). */
  readonly chuaCoVaiTro = input.required<boolean>();
  /** Có `core.role.create` — liên kết *Thêm vai trò* chỉ vẽ khi có. */
  readonly coQuyenTaoVaiTro = input.required<boolean>();
  readonly vaiTro = input.required<VaiTroChon>();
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
  readonly timKiem = output<string>();
  readonly chon = output<readonly string[]>();

  /** `values` của Combobox là mảng ghi được; trạng thái của hộp thì chỉ đọc. */
  protected readonly daChon = computed(() => [...this.vaiTro().selected]);

  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');
  /** Chuỗi gõ gần nhất — "Thử lại" phát lại đúng lời tìm đó (Combobox.md hàng 16). */
  private chuoiTimGanNhat = '';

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

  /** Qua ngưỡng ký tự thì phát lời tìm; ngưỡng 0, mở ô là tải (Screens/10 §Ô chọn vai trò). */
  protected onTim(chuoi: string): void {
    this.chuoiTimGanNhat = chuoi;
    if (duNguongTimVaiTro(chuoi)) this.timKiem.emit(chuoi);
  }

  protected thuLaiTim(): void {
    this.timKiem.emit(this.chuoiTimGanNhat);
  }
}
