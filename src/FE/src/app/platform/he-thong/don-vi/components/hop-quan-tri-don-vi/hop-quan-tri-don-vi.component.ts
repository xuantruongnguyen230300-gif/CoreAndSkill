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
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreFormField } from '../../../../../shared/components/form-field/public-api';
import { CoreInput } from '../../../../../shared/components/form-field/public-api';
import { CoreAlert } from '../../../../../shared/components/alert/public-api';
import { CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import {
  KhoiPhucForm,
  LoaiHopQuanTri,
  LoiTruongQuanTri,
  TaoQuanTriForm,
} from '../../models/don-vi-hop.model';
import { CoreTempPasswordField } from '../../../../../shared/components/temp-password-field/temp-password-field.component';
import { DonVi } from '../../models/don-vi.model';

/**
 * "Khôi phục quản trị" (tenants.md §4; hộp thoại `sm`) và "Tạo quản trị mới" (§6; hộp thoại `md`, Q2) —
 * Design/Screens/20-don-vi.md. Gộp một component vì chỉ một hộp mở tại một thời điểm (`dangMo()`)
 * và cùng chia sẻ đơn vị đang thao tác. Tách khỏi page để giữ *.html dưới ngưỡng dòng
 * (fe-architecture.md §5). Component dumb ĐÚNG NGHĨA của bảng trách nhiệm §3.1 và ADR-0049 điều 4:
 * không `inject` gì, không biết store, không biết `HttpClient`, không import DTO — chỉ nhận GIÁ TRỊ
 * qua `input()` và phát `output()` cho mọi hành động. Trang cha nối store ↔ component, và quyết
 * định Toast.
 */
@Component({
  selector: 'app-hop-quan-tri-don-vi',
  standalone: true,
  imports: [
    CoreTempPasswordField,
    ReactiveFormsModule,
    TranslatePipe,
    CoreDialogConfirm,
    CoreFormField,
    CoreInput,
    CoreAlert,
    CoreLiveRegion,
    CoreButton,
    CoreDialogHost,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hop-quan-tri-don-vi.component.html',
  styleUrl: './hop-quan-tri-don-vi.component.scss',
})
export class HopQuanTriDonViComponent {
  /** Hộp nào đang mở — `null` là không hộp nào. */
  readonly dangMo = input.required<LoaiHopQuanTri>();
  /** Đơn vị đang thao tác — chỉ để đọc tên (tiêu đề) và mã (gợi ý gõ lại mã). */
  readonly donVi = input.required<DonVi | null>();
  readonly formKhoiPhuc = input.required<KhoiPhucForm>();
  readonly formTaoQuanTri = input.required<TaoQuanTriForm>();
  /** Câu lỗi từng ô của cả hai hộp, đã tính sẵn — `null` = ô không có lỗi để hiện. */
  readonly loiTruong = input.required<LoiTruongQuanTri>();
  readonly loiChung = input.required<string | null>();
  readonly dangGui = input.required<boolean>();
  /** Hộp hỏi rời của hộp đang mở — store bật khi nhận `dismissAttempted`. */
  readonly hienThiXacNhanHuy = input.required<boolean>();
  /** Tăng mỗi lần bấm gửi mà form không hợp lệ — hộp đưa focus về ô sai đầu tiên. */
  readonly lanGuiSai = input.required<number>();

  readonly submittedKhoiPhuc = output<void>();
  readonly submittedTaoQuanTri = output<void>();
  /** Người dùng đóng khi form CHƯA đổi — cả hai hộp. Không phát khi lưu xong. */
  readonly closed = output<void>();
  /** Người dùng cố đóng (Escape; "Huỷ" của hộp tạo quản trị) khi form của hộp đang mở ĐÃ đổi. */
  readonly dismissAttempted = output<void>();
  readonly discardConfirmed = output<void>();
  readonly discardCancelled = output<void>();

  /**
   * Khoá dịch của hộp hỏi rời theo hộp đang mở: tạo quản trị là form tạo → `chung.roiBieuMau.*` (Screens/20, khung
   * *như hộp "Tạo đơn vị"*); khôi phục giữ `chung.roiTrang.*` với nút huỷ mặc định (`chung.huy`).
   */
  protected readonly cauHoiRoi = computed(() =>
    this.dangMo() === 'tao-quan-tri'
      ? {
          tieuDe: 'chung.roiBieuMau.tieuDe',
          moTa: 'chung.roiBieuMau.moTa',
          xacNhan: 'chung.roiBieuMau.roi',
          oLai: 'chung.roiBieuMau.o',
        }
      : {
          tieuDe: 'chung.roiTrang.tieuDe',
          moTa: 'chung.roiTrang.moTa',
          xacNhan: 'chung.roiTrang.xacNhan',
          oLai: null,
        },
  );

  private readonly formKhoiPhucEl = viewChild<ElementRef<HTMLFormElement>>('formKhoiPhucEl');
  private readonly formTaoQuanTriEl = viewChild<ElementRef<HTMLFormElement>>('formTaoQuanTriEl');

  constructor() {
    // Bấm gửi khi form không hợp lệ → focus về ô sai đầu tiên của HỘP ĐANG MỞ (09-forms-validation.md §5).
    focusOSaiKhiGuiSai(
      this.lanGuiSai,
      () =>
        (this.dangMo() === 'khoi-phuc' ? this.formKhoiPhucEl() : this.formTaoQuanTriEl())
          ?.nativeElement,
    );
  }

  /**
   * Nút "Huỷ" của hộp "Tạo quản trị mới" — đường đóng thứ hai cạnh Escape, cùng luật (Dialog.md *Hành vi khi người
   * dùng đóng*): đang gửi thì không gì xảy ra; form đã đổi thì hộp ở lại và hỏi; chưa đổi thì đóng. "Huỷ" của hộp
   * khôi phục giữ đường cũ (đóng thẳng).
   */
  protected huyTaoQuanTri(): void {
    if (this.dangGui()) return;
    if (this.formTaoQuanTri().dirty) this.dismissAttempted.emit();
    else this.closed.emit();
  }
}
