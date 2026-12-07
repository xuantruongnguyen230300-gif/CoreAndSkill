import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreCombobox } from '../../../../../shared/components/combobox/public-api';
import { CoreDatePicker } from '../../../../../shared/components/date-picker/public-api';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import {
  CoreGrid,
  CoreSpan,
  type CoreResponsiveSpan,
} from '../../../../../shared/components/layout/public-api';
import { dateText } from '../../models/date-text';
import { STOCK_DOC_SCREEN } from '../models/stock-doc-screen.model';
import { STOCK_FIELD_ID, type StockDocFormStore } from '../state/stock-doc-form.store';

/**
 * Phần *Thông tin chung* của form chứng từ kho (khuôn `61-…` CT2, bảng CT12): số phiếu "Tự sinh khi lưu", Loại nghiệp vụ, ngày chứng
 * từ, Đối tượng nhận (phiếu xuất), Ghi chú; bản tồn đầu kỳ thay bằng Kho, Năm tài chính, Loại chỉ đọc, Thời gian khai báo chỉ đọc.
 * Tách khỏi trang để mỗi tệp vừa ngưỡng; ô nhập vẫn thuộc form của `StockDocFormStore`. Component dumb (ADR-0049 điều 4).
 */
@Component({
  selector: 'app-stock-doc-header',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    CoreCombobox,
    CoreDatePicker,
    CoreFormField,
    CoreGrid,
    CoreInput,
    CoreSpan,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './stock-doc-header.component.html',
})
export class StockDocHeaderComponent {
  readonly store = input.required<StockDocFormStore>();
  protected readonly screen = inject(STOCK_DOC_SCREEN);
  protected readonly ids = STOCK_FIELD_ID;
  /** Ba nguồn nhập của phiếu nhập nông sản (card `produce-receipts.md` §0): mã trên dây và đoạn khoá dịch. */
  protected readonly sourceParties = [
    { wire: 'AGENT', key: 'agent' },
    { wire: 'LINKED_HOUSEHOLD', key: 'household' },
    { wire: 'EXTERNAL_SUPPLIER', key: 'supplier' },
  ] as const;
  protected readonly half: CoreResponsiveSpan = { base: 'full', sm: 6 };
  /** Năm tài chính của ô chọn (tồn đầu kỳ): ba năm trước, năm nay, một năm sau (spec màn 63 *Cần chốt* 3). */
  protected readonly years = Array.from({ length: 5 }, (_, i) => String(new Date().getFullYear() - 3 + i));

  /** Thời gian khai báo: hôm nay lúc Thêm, ngày đã lưu lúc Sửa (chỉ đọc). */
  protected declaredText(): string {
    return dateText(this.store().form.controls.docDate.value);
  }
}
