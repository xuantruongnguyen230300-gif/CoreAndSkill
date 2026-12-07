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

import { CoreAlert, CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreCombobox } from '../../../../../shared/components/combobox/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import { focusOSaiKhiGuiSai } from '../../../../../shared/forms/focus-o-sai-dau-tien';
import { monthLabel } from '../../../classes/state/class-fee-lookup';
import type {
  CreateMonthlyForm,
  CreateMonthlyFormErrors,
  MonthOption,
  ReceivableOption,
} from '../../models/receivable-form.model';
import type { MonthlyResult } from '../../models/receivable.model';

/**
 * Hộp H1 — Tạo phiếu thu tháng (Screens/42, màn Học phí): `Dialog` cỡ `md`, một cột — Tháng (bắt buộc, focus lúc mở) và Lớp
 * (để trống là mọi lớp). Chạy xong thì CÙNG hộp đổi sang chế độ kết quả (`result` khác `null`): thân thay bằng một `Alert`
 * (tông `success` khi không lớp nào bị bỏ qua, `warning` khi có) cộng ba dòng và mỗi lớp chưa tạo được một dòng; nút chính
 * biến mất, chân chỉ còn [Đóng]. Dumb (ADR-0049 điều 4): không biết `ReceivableCreateStore` — trang đọc store rồi truyền GIÁ
 * TRỊ qua `input()` và nghe `output()`.
 */
@Component({
  selector: 'app-receivable-create-dialog',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    CoreAlert,
    CoreButton,
    CoreCombobox,
    CoreDialogConfirm,
    CoreDialogHost,
    CoreFormField,
    CoreInput,
    CoreLiveRegion,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './receivable-create-dialog.component.html',
  styleUrl: './receivable-create-dialog.component.scss',
})
export class ReceivableCreateDialogComponent {
  readonly open = input.required<boolean>();
  readonly form = input.required<CreateMonthlyForm>();
  readonly errors = input.required<CreateMonthlyFormErrors>();
  /** Lỗi không gắn được vào ô — `Alert` `danger` đầu thân. */
  readonly error = input.required<string | null>();
  readonly saving = input.required<boolean>();
  /** Lượt tạo thua một lượt đồng thời (409): [Tạo phiếu thu] vô hiệu; đóng hộp thì trang tải lại, mở lại rồi tạo lại. */
  readonly stale = input.required<boolean>();
  readonly failedSubmits = input.required<number>();
  readonly confirmDiscard = input.required<boolean>();
  readonly months = input.required<readonly MonthOption[]>();
  readonly classOptions = input.required<readonly ReceivableOption[]>();
  readonly classesLoading = input.required<boolean>();
  /** Kết quả của lần chạy vừa xong; `null` là chế độ nhập. */
  readonly result = input.required<MonthlyResult | null>();

  readonly submitted = output<void>();
  readonly cancelled = output<void>();
  /** `Esc` khi form CHƯA đổi, hay [Đóng] của chế độ kết quả. */
  readonly closed = output<void>();
  /** `Esc` khi form ĐÃ đổi: hộp ở lại, trang quyết hỏi hay đóng. */
  readonly dismissAttempted = output<void>();
  readonly discardConfirmed = output<void>();
  readonly discardCancelled = output<void>();

  /** `MM/yyyy` của tháng đã tạo, cho tiêu đề và câu từng lớp của chế độ kết quả. */
  protected readonly resultMonth = computed(() => monthLabel(this.result()?.month ?? null));

  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  constructor() {
    // Bấm [Tạo phiếu thu] không hợp lệ: không gửi, focus về ô sai đầu tiên (K3).
    focusOSaiKhiGuiSai(this.failedSubmits, () => this.formEl()?.nativeElement);
  }
}
