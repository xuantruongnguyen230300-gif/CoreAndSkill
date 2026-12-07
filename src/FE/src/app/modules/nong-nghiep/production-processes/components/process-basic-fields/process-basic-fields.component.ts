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
import { YIELD_UNIT_CODES } from '../../../shared/catalog/models/catalog-units';
import { PROCESS_MAX } from '../../models/production-process.model';
import { PROCESS_FIELD_ID, ProcessFormStore } from '../../state/process-form.store';

/**
 * Các ô của khối *Thông tin cơ bản* của form quy trình (spec màn 53): tên, lĩnh vực, loài, giống, tiêu chuẩn, khu vực (kèm
 * "Chọn tất cả khu vực"), sản lượng dự kiến và đơn vị, ba ô chỉ đọc, ô duyệt công việc phát sinh, mô tả. Component dumb về
 * nghiệp vụ: đọc `ProcessFormStore` do trang cấp; không gọi máy chủ.
 */
@Component({
  selector: 'app-process-basic-fields',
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
  templateUrl: './process-basic-fields.component.html',
  styleUrl: './process-basic-fields.component.scss',
})
export class ProcessBasicFieldsComponent {
  readonly store = input.required<ProcessFormStore>();
  /** Chữ đã dịch của đơn vị cơ sở của loài đang chọn ("" khi chưa có). */
  readonly baseUnitText = input('');

  protected readonly ids = PROCESS_FIELD_ID;
  protected readonly max = PROCESS_MAX;
  protected readonly half: CoreResponsiveSpan = { base: 'full', sm: 6, lg: 4 };
  protected readonly yieldUnits = YIELD_UNIT_CODES;
}
