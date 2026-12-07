import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreCheckbox } from '../../../../../shared/components/checkbox/public-api';
import { CoreCombobox } from '../../../../../shared/components/combobox/public-api';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import {
  CoreGrid,
  CoreSpan,
  type CoreResponsiveSpan,
} from '../../../../../shared/components/layout/public-api';
import { WAREHOUSE_FIELD_ID, type WarehouseFormStore } from '../../state/warehouse-form.store';

/**
 * Phần *Thông tin cơ bản* của form kho (spec màn 62): Mã kho (tự sinh hay gõ tay), Tên, Loại kho chỉ đọc, Người phụ trách, Diện tích,
 * Sức chứa, Mô tả, Hoạt động. Tách khỏi trang để mỗi tệp vừa ngưỡng; ô nhập vẫn thuộc form của `WarehouseFormStore`. Component dumb.
 */
@Component({
  selector: 'app-warehouse-basic-fields',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    CoreCheckbox,
    CoreCombobox,
    CoreFormField,
    CoreGrid,
    CoreInput,
    CoreSpan,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './warehouse-basic-fields.component.html',
})
export class WarehouseBasicFieldsComponent {
  readonly store = input.required<WarehouseFormStore>();
  protected readonly ids = WAREHOUSE_FIELD_ID;
  protected readonly half: CoreResponsiveSpan = { base: 'full', sm: 6 };
}
