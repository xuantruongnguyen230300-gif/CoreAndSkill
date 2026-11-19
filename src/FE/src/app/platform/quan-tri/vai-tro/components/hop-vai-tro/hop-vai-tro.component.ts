import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  effect,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreAlert, CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { VaiTroHopForm } from '../../models/vai-tro-hop.model';

/** Trần mô tả (roles.md §2) — cùng số với validator của store; thuộc tính `maxlength` bật bộ đếm ký tự của ô. */
const TRAN_MO_TA = 500;

/**
 * Hộp thoại "Thêm vai trò" / "Sửa vai trò" (Design/Screens/11-vai-tro.md), dùng chung cho danh sách và trang chi tiết.
 * Component dumb (ADR-0049 điều 4): không biết `HopVaiTroStore` — page đọc store rồi truyền GIÁ TRỊ qua `input()` và
 * nghe `output()` để gọi hàm của store.
 */
@Component({
  selector: 'app-hop-vai-tro',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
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
  templateUrl: './hop-vai-tro.component.html',
  styleUrl: './hop-vai-tro.component.scss',
})
export class HopVaiTroComponent {
  readonly hienThi = input.required<boolean>();
  readonly tieuDe = input.required<string>();
  readonly form = input.required<VaiTroHopForm>();
  readonly loiTen = input.required<string | null>();
  readonly loiMoTa = input.required<string | null>();
  /** Lỗi không gắn được vào ô — `Alert` `danger` đầu thân. */
  readonly loiChung = input.required<string | null>();
  readonly xungDot = input.required<boolean>();
  readonly dangLuu = input.required<boolean>();
  /** Vai trò hệ thống: ô tên chỉ đọc kèm gợi ý. */
  readonly tenChiDoc = input.required<boolean>();
  /** Tăng mỗi lần Tải lại nạp xong — hộp đưa focus về ô "Tên vai trò". */
  readonly lanNapLai = input.required<number>();
  readonly hienThiXacNhanHuy = input.required<boolean>();

  readonly submitted = output<void>();
  readonly huy = output<void>();
  /** Escape khi form CHƯA đổi. */
  readonly closed = output<void>();
  /** Escape hay "Huỷ" khi form ĐÃ đổi: hộp ở lại, nơi dùng mở hộp hỏi rời. */
  readonly dismissAttempted = output<void>();
  readonly taiLai = output<void>();
  readonly discardConfirmed = output<void>();
  readonly discardCancelled = output<void>();

  protected readonly tranMoTa = TRAN_MO_TA;
  private readonly oTen = viewChild<ElementRef<HTMLInputElement>>('oTen');

  constructor() {
    // Tải lại sau xung đột nạp xong → focus về ô tên: nút Tải lại vừa rời đi cùng banner nên focus rơi mất
    // (Screens/11 §Trạng thái). Chờ render để ô đã mang giá trị mới.
    const injector = inject(Injector);
    effect(() => {
      if (this.lanNapLai() === 0) return;
      afterNextRender(() => this.oTen()?.nativeElement.focus(), { injector });
    });
  }
}
