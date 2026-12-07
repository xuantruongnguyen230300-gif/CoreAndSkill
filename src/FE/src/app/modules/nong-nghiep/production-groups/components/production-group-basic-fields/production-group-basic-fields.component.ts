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
import { PRODUCTION_MAX } from '../../../shared/models/production-numbers';
import {
  GROUP_FIELD_ID,
  type ProductionGroupFormStore,
} from '../../state/production-group-form.store';

/**
 * Phần *Thông tin cơ bản* của form nhóm sản xuất (spec màn 49): Mã (khoá khi Sửa), Tên, Lĩnh vực, Tiêu chuẩn, Loài nuôi
 * trồng, Sản phẩm chính (phụ thuộc loài), Mã số vùng trồng, Công khai, Hoạt động. Tách khỏi trang để mỗi tệp vừa ngưỡng; ô
 * nhập vẫn thuộc form của `ProductionGroupFormStore` (`[formGroup]` trỏ cùng một nhóm điều khiển).
 */
@Component({
  selector: 'app-production-group-basic-fields',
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
  templateUrl: './production-group-basic-fields.component.html',
})
export class ProductionGroupBasicFieldsComponent {
  readonly store = input.required<ProductionGroupFormStore>();
  protected readonly ids = GROUP_FIELD_ID;
  protected readonly max = PRODUCTION_MAX;
  protected readonly half: CoreResponsiveSpan = { base: 'full', sm: 6 };
}
