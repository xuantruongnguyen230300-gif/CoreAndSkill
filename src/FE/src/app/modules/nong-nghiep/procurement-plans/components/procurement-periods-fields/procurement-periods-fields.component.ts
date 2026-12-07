import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { type AbstractControl, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreAlert } from '../../../../../shared/components/alert/public-api';
import { CoreCombobox } from '../../../../../shared/components/combobox/public-api';
import { CoreDatePicker } from '../../../../../shared/components/date-picker/public-api';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import {
  CoreGrid,
  CoreSpan,
  type CoreResponsiveSpan,
} from '../../../../../shared/components/layout/public-api';
import { RepeatRowsComponent } from '../../../shared/components/repeat-rows/repeat-rows.component';
import { PROCUREMENT_PLAN_MAX } from '../../models/procurement-plan.model';
import {
  type PeriodGroup,
  ProcurementPlanFormStore,
} from '../../state/procurement-plan-form.store';

/**
 * Khối *Các đợt thu mua* của form kế hoạch (spec màn 66, K5): mỗi đợt một dòng bảy ô — Tên, Ngày bắt đầu, Ngày kết thúc, Sản lượng dự
 * báo (kg, nhập tay), Kế hoạch thu mua (kg, nhập tay), Đơn giá kế hoạch (đồng nguyên, tuỳ chọn), Người phụ trách (tìm trên máy chủ).
 * Không bắt buộc có dòng để Lưu. Dải nhắc đếm số đợt chưa có đơn giá (giá trống hay 0), không chặn lưu (`KHTM-AC-01.12`); chỉ hiện
 * khi form còn sửa được đợt — kế hoạch đã chốt thì khối đợt khoá nên không còn gì để nhắc. Kế hoạch đã chốt: dòng chỉ đọc, không
 * thêm, không xoá. Component dumb (ADR-0049 điều 4): đọc `ProcurementPlanFormStore` qua `input()`.
 */
@Component({
  selector: 'app-procurement-periods-fields',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    RepeatRowsComponent,
    CoreAlert,
    CoreCombobox,
    CoreDatePicker,
    CoreFormField,
    CoreGrid,
    CoreInput,
    CoreSpan,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './procurement-periods-fields.component.html',
})
export class ProcurementPeriodsFieldsComponent {
  readonly store = input.required<ProcurementPlanFormStore>();
  protected readonly max = PROCUREMENT_PLAN_MAX;
  protected readonly wide: CoreResponsiveSpan = { base: 'full', sm: 6 };
  protected readonly narrow: CoreResponsiveSpan = { base: 'full', sm: 3 };

  protected row(control: AbstractControl): PeriodGroup {
    return control as PeriodGroup;
  }
}
