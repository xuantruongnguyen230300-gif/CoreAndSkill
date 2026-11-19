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
import { TranslatePipe } from '@ngx-translate/core';

import { focusOSaiKhiGuiSai } from '../../../../../shared/forms/focus-o-sai-dau-tien';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreCombobox } from '../../../../../shared/components/combobox/public-api';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreFormField } from '../../../../../shared/components/form-field/public-api';
import { CoreInput } from '../../../../../shared/components/form-field/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import {
  KieuOVaiTro,
  LoiTruongSuaNguoiDung,
  SuaNguoiDungForm,
  VaiTroChon,
} from '../../models/nguoi-dung-hop.model';
import { duNguongTimVaiTro } from '../../models/nguong-tim-vai-tro';
import { BannerLoiHopComponent } from '../banner-loi-hop/banner-loi-hop.component';

/** Vai trò chỉ cần id và tên để hiển thị: đứng ngoài ô chọn, hay là token của ô chỉ đọc. */
export interface VaiTroHienThi {
  readonly id: string;
  readonly name: string;
}

/**
 * Hộp thoại "Sửa người dùng" (chi-tiet-nguoi-dung.page, hanh-dong-dong-nguoi-dung). Component dumb ĐÚNG NGHĨA của ADR-0049
 * điều 4: không `inject` gì, không biết store hay service — chỉ nhận GIÁ TRỊ (form, cờ, chuỗi lỗi, trạng thái ô chọn vai
 * trò) qua `input()` và phát `output()` cho mọi hành động. Một nút Lưu gửi cả hồ sơ lẫn tập vai trò (users.md §6).
 */
@Component({
  selector: 'app-hop-sua-nguoi-dung',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    CoreButton,
    CoreCombobox,
    CoreDialogHost,
    CoreFormField,
    CoreIcon,
    CoreInput,
    CoreTag,
    BannerLoiHopComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hop-sua-nguoi-dung.component.html',
  styleUrl: './hop-sua-nguoi-dung.component.scss',
})
export class HopSuaNguoiDungComponent {
  readonly hienThi = input.required<boolean>();
  readonly tenDangNhap = input.required<string>();
  readonly form = input.required<SuaNguoiDungForm>();
  /** Câu lỗi từng ô, đã tính sẵn — `null` = ô không có lỗi để hiện. */
  readonly loiTruong = input.required<LoiTruongSuaNguoiDung>();
  readonly xungDot = input.required<boolean>();
  readonly loiChung = input.required<string | null>();
  readonly dangGui = input.required<boolean>();
  /** Tăng mỗi lần bấm gửi mà form không hợp lệ — hộp đưa focus về ô sai đầu tiên. */
  readonly lanGuiSai = input.required<number>();

  readonly kieuVaiTro = input.required<KieuOVaiTro>();
  /** Trạng thái ô chọn vai trò (ca `sua`) — `GanVaiTroChonStore.vaiTroChon`. */
  readonly vaiTro = input.required<VaiTroChon>();
  /** Ô chọn đã đổi so với lúc mở — cộng vào `dirty` của hộp. */
  readonly vaiTroDirty = input.required<boolean>();
  /** Vai trò hệ thống của chính người đang xem, đứng ngoài ô chọn (users.md §2 luật 2). */
  readonly heThongCuaMinh = input.required<readonly VaiTroHienThi[]>();
  /** Vai trò hiện có của đích — token của ô chỉ đọc (ca `chi-doc`). */
  readonly vaiTroHienCo = input.required<readonly VaiTroHienThi[]>();

  readonly submitted = output<void>();
  readonly closed = output<void>();
  readonly dismissAttempted = output<void>();
  readonly thuLai = output<void>();
  readonly timKiem = output<string>();
  readonly chon = output<readonly string[]>();

  /** `values` của Combobox là mảng ghi được; trạng thái của hộp thì chỉ đọc. */
  protected readonly daChon = computed(() => [...this.vaiTro().selected]);
  protected readonly tuyChonHienCo = computed(() =>
    this.vaiTroHienCo().map((r) => ({ key: r.id, label: r.name })),
  );
  protected readonly idHienCo = computed(() => this.vaiTroHienCo().map((r) => r.id));

  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');
  /** Chuỗi gõ gần nhất — "Thử lại" phát lại đúng lời tìm đó (Combobox.md hàng 16). */
  private chuoiTimGanNhat = '';

  constructor() {
    // Bấm gửi khi form không hợp lệ → focus về ô sai đầu tiên (09-forms-validation.md §5).
    focusOSaiKhiGuiSai(this.lanGuiSai, () => this.formEl()?.nativeElement);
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
