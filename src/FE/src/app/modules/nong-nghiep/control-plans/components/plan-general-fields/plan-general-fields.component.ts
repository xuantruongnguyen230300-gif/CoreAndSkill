import { ChangeDetectionStrategy, Component, input } from '@angular/core';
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
import { PLAN_FREQUENCIES } from '../../models/control-plan.model';
import type { ControlPlanFormStore } from '../../state/control-plan-form.store';

/**
 * Phần *Thông tin chung* của form kế hoạch (spec màn 76): lưới hai cột (một cột khi hẹp) — Mã (chỉ đọc, tự sinh), Tên, Bộ câu
 * hỏi áp dụng, Tần suất, Nhân viên phụ trách (chọn nhiều, tìm trên máy chủ), hai ngày, Ghi chú. Kế hoạch đã chốt: các ô nội
 * dung chỉ đọc (kèm hint), chỉ Ghi chú và Người phụ trách sửa được. Dumb: đọc `ControlPlanFormStore` qua `input()`.
 */
@Component({
  selector: 'app-plan-general-fields',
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
  templateUrl: './plan-general-fields.component.html',
})
export class PlanGeneralFieldsComponent {
  readonly store = input.required<ControlPlanFormStore>();
  protected readonly frequencies = PLAN_FREQUENCIES;
  /** Hai cột theo bề rộng vùng chứa của chính lưới, một cột khi hẹp (Layout.md). */
  protected readonly half: CoreResponsiveSpan = { base: 'full', sm: 6 };
}
