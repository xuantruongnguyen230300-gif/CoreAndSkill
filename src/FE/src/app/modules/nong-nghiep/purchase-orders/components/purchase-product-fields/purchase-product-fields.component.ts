import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { type AbstractControl, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreCombobox } from '../../../../../shared/components/combobox/public-api';
import { CoreDatePicker } from '../../../../../shared/components/date-picker/public-api';
import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import {
  CoreGrid,
  CoreSpan,
  type CoreResponsiveSpan,
} from '../../../../../shared/components/layout/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import { DisplayTextPipe } from '../../../../../shared/pipes/format/format-pipes';
import { RepeatRowsComponent } from '../../../shared/components/repeat-rows/repeat-rows.component';
import { PURCHASE_ORDER_MAX } from '../../models/purchase-order.model';
import {
  PO_FIELD_ID,
  type PurchaseOrderFormStore,
  type SubProductGroup,
} from '../../state/purchase-order-form.store';

/**
 * Phần *Thông tin sản phẩm* của form phiếu thu mua (spec màn 68): Sản phẩm và Đơn vị tính (chữ, chỉ đọc), Số lượng, Giá thu mua, Tổng
 * tiền (chỉ đọc, tự tính, KHÔNG `aria-live`), Số tiền còn nợ (nhập tay) kèm "Đã trả" suy ra, Hạn sử dụng, khối Kiểm tra chất lượng
 * (nút mở hộp, tag kết quả) và khối Sản phẩm phụ (K5: chọn sản phẩm trước, rồi Số lượng, Giá). Component dumb (ADR-0049 điều 4): đọc
 * `PurchaseOrderFormStore` qua `input()`.
 */
@Component({
  selector: 'app-purchase-product-fields',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    RepeatRowsComponent,
    CoreButton,
    CoreCombobox,
    CoreDatePicker,
    CoreDescription,
    CoreDescriptions,
    CoreFormField,
    CoreGrid,
    CoreIcon,
    CoreInput,
    CoreSpan,
    CoreTag,
    DisplayTextPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './purchase-product-fields.component.html',
  styles: `
    :host {
      display: contents;
    }
    .purchase-product__block {
      display: flex;
      flex-direction: column;
      gap: var(--core-space-gap-md);
    }
    .purchase-product__quality {
      display: flex;
      align-items: center;
      gap: var(--core-space-gap-md);
      flex-wrap: wrap;
    }
    .purchase-product__paid {
      margin: 0;
      color: var(--core-color-text-muted);
    }
  `,
})
export class PurchaseProductFieldsComponent {
  readonly store = input.required<PurchaseOrderFormStore>();
  protected readonly ids = PO_FIELD_ID;
  protected readonly max = PURCHASE_ORDER_MAX;
  protected readonly third: CoreResponsiveSpan = { base: 'full', sm: 4 };

  protected row(control: AbstractControl): SubProductGroup {
    return control as SubProductGroup;
  }
}
