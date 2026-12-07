import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreAlert } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreGrid, CoreSpan } from '../../../../../shared/components/layout/public-api';
import { DisplayMoneyPipe } from '../../../../../shared/pipes/format/format-label-pipes';
import type { ClassEffectiveFee, ClassFee } from '../../models/class.model';
import { monthLabel } from '../../state/class-fee-lookup';

/** Mười hai tháng của ô "Tháng". */
const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

/**
 * Nội dung phần *Học phí* của trang chi tiết lớp (Screens/41): khối tra cứu theo tháng (hai ô `select` Tháng, Năm và kết
 * quả đọc lên qua `aria-live`), danh sách các mức đã đặt, nút "Đặt mức học phí…" (chỉ khi có quyền). Component dumb
 * (ADR-0049 điều 4): không biết `ClassFeeStore` — trang truyền GIÁ TRỊ qua `input()` và nghe `output()`. Hai ô chọn là
 * `select` native (*Cần chốt* 1 của chi tiết lớp: Core chưa có ô chọn tháng).
 */
@Component({
  selector: 'app-class-fee-section',
  imports: [
    FormsModule,
    TranslatePipe,
    DisplayMoneyPipe,
    CoreAlert,
    CoreButton,
    CoreDescription,
    CoreDescriptions,
    CoreFormField,
    CoreGrid,
    CoreIcon,
    CoreInput,
    CoreSpan,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './class-fee-section.component.html',
  styleUrl: './class-fee-section.component.scss',
})
export class ClassFeeSectionComponent {
  /** Lần tải hỏng (`message` `null` với lớp lỗi xuyên suốt) — `Alert` kèm Thử lại; `null` là không lỗi. */
  readonly loadError = input.required<{ readonly message: string | null } | null>();
  readonly month = input.required<number>();
  readonly year = input.required<number>();
  readonly years = input.required<readonly number[]>();
  /** Kết quả tra cứu; `null` là chưa tra lần nào. */
  readonly effective = input.required<ClassEffectiveFee | null>();
  /** Mức đặt cho tháng khác tháng tra — hiện dòng "Kế thừa từ mức đặt cho tháng …". */
  readonly inherited = input.required<boolean>();
  /** Đang tra tháng khác: khối kết quả mờ đi, giữ kết quả cũ. */
  readonly lookupLoading = input.required<boolean>();
  readonly fees = input.required<readonly ClassFee[]>();
  /** Có quyền đặt học phí — không có thì không vẽ nút (LH-AC-02.6). */
  readonly canSetFee = input.required<boolean>();

  readonly monthChange = output<number>();
  readonly yearChange = output<number>();
  readonly retry = output<void>();
  readonly setFee = output<void>();

  protected readonly months = MONTHS;

  /** "MM/yyyy" cho câu hiển thị. */
  protected monthText(dateIso: string | null): string {
    return monthLabel(dateIso);
  }
}
