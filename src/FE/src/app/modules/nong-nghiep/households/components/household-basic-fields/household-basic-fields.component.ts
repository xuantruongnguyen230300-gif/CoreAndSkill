import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreCheckbox } from '../../../../../shared/components/checkbox/public-api';
import { CoreCombobox } from '../../../../../shared/components/combobox/public-api';
import { CoreDatePicker } from '../../../../../shared/components/date-picker/public-api';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import {
  CoreGrid,
  CoreSpan,
  type CoreResponsiveSpan,
} from '../../../../../shared/components/layout/public-api';
import { PRODUCTION_MAX } from '../../../shared/models/production-numbers';
import { HOUSEHOLD_FIELD_ID, type HouseholdFormStore } from '../../state/household-form.store';

/**
 * Phần *Thông tin cơ bản* của form nông hộ (spec màn 50): Mã (không vẽ ở hồ sơ của tôi), Tên, Số điện thoại, E-mail, Giới
 * tính, Ngày sinh, Số CCCD, Nơi cấp, Ngày cấp, Hoạt động (không vẽ ở hồ sơ của tôi). Tách khỏi trang để mỗi tệp vừa ngưỡng;
 * ô nhập vẫn thuộc form của `HouseholdFormStore` (`[formGroup]` trỏ cùng một nhóm điều khiển).
 */
@Component({
  selector: 'app-household-basic-fields',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    CoreCheckbox,
    CoreCombobox,
    CoreDatePicker,
    CoreFormField,
    CoreGrid,
    CoreInput,
    CoreSpan,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './household-basic-fields.component.html',
})
export class HouseholdBasicFieldsComponent {
  readonly store = input.required<HouseholdFormStore>();
  protected readonly ids = HOUSEHOLD_FIELD_ID;
  protected readonly max = PRODUCTION_MAX;
  protected readonly half: CoreResponsiveSpan = { base: 'full', sm: 6 };
  protected readonly third: CoreResponsiveSpan = { base: 'full', sm: 6, lg: 4 };
}
