import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { CoreCombobox } from '../../../../../shared/components/combobox/public-api';
import { CoreDatePicker } from '../../../../../shared/components/date-picker/public-api';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import {
  CoreGrid,
  CoreSpan,
  type CoreResponsiveSpan,
} from '../../../../../shared/components/layout/public-api';
import { DisplayTextPipe } from '../../../../../shared/pipes/format/format-pipes';
import {
  PLAN_FIELD_ID,
  type ProcurementPlanFormStore,
} from '../../state/procurement-plan-form.store';

/**
 * Phần *Thông tin chung* của form kế hoạch thu mua (spec màn 66): Nhóm sản xuất → Mùa vụ (đổi nhóm xoá mùa vụ — K7), Tên, Căn cứ kỳ
 * dự báo và Sản phẩm (ba ô tự điền, chỉ đọc), Ngày bắt đầu, Ngày kết thúc, Thời gian trễ, Ghi chú. Component dumb (ADR-0049 điều 4):
 * đọc `ProcurementPlanFormStore` qua `input()`.
 */
@Component({
  selector: 'app-procurement-general-fields',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    CoreCombobox,
    CoreDatePicker,
    CoreFormField,
    CoreGrid,
    CoreInput,
    CoreSpan,
    DisplayTextPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './procurement-general-fields.component.html',
})
export class ProcurementGeneralFieldsComponent {
  readonly store = input.required<ProcurementPlanFormStore>();
  private readonly translate = inject(TranslateService);
  protected readonly ids = PLAN_FIELD_ID;
  protected readonly half: CoreResponsiveSpan = { base: 'full', sm: 6 };
  /** Mùa vụ chỉ chọn được sau khi chọn nhóm (K7): câu hướng dẫn dưới ô. */
  protected readonly seasonHint = computed<string | undefined>(() =>
    this.store().groupChosen()
      ? undefined
      : (this.translate.instant('nongNghiep.chung.chon.chonTruoc', {
          truongCha: (
            this.translate.instant('nongNghiep.procurementPlans.form.field.group') as string
          ).toLowerCase(),
        }) as string),
  );
}
