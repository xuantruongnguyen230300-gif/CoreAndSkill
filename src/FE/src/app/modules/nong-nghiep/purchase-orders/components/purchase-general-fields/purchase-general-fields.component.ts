import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreCombobox } from '../../../../../shared/components/combobox/public-api';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import {
  CoreGrid,
  CoreSpan,
  type CoreResponsiveSpan,
} from '../../../../../shared/components/layout/public-api';
import { CoreRadio, CoreRadioGroup } from '../../../../../shared/components/radio-group/public-api';
import { DisplayTextPipe } from '../../../../../shared/pipes/format/format-pipes';
import { PURCHASE_ORDER_MAX } from '../../models/purchase-order.model';
import { PO_FIELD_ID, type PurchaseOrderFormStore } from '../../state/purchase-order-form.store';

/**
 * Phần *Thông tin chung* của form phiếu thu mua (spec màn 68): Hình thức (theo kế hoạch · khác), Mã (tự sinh), Tên, Nhóm sản xuất →
 * Mùa vụ, Nông hộ (đổi nhóm xoá các ô con — K7); *theo kế hoạch* có Kế hoạch (tự hiện, chỉ đọc) và Đợt; cả hai có Lần thu hoạch;
 * *khác* có Vườn (tuỳ chọn); Ghi chú. Ô phụ thuộc `disabled` kèm hướng dẫn "Chọn … trước". Component dumb (ADR-0049 điều 4): đọc
 * `PurchaseOrderFormStore` qua `input()`.
 */
@Component({
  selector: 'app-purchase-general-fields',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    CoreCombobox,
    CoreFormField,
    CoreGrid,
    CoreInput,
    CoreRadio,
    CoreRadioGroup,
    CoreSpan,
    DisplayTextPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './purchase-general-fields.component.html',
})
export class PurchaseGeneralFieldsComponent {
  readonly store = input.required<PurchaseOrderFormStore>();
  protected readonly ids = PO_FIELD_ID;
  protected readonly max = PURCHASE_ORDER_MAX;
  protected readonly half: CoreResponsiveSpan = { base: 'full', sm: 6 };
}
