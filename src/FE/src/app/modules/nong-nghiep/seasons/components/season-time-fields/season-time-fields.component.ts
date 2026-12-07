import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import {
  CoreDatePicker,
  CoreDateRangePicker,
} from '../../../../../shared/components/date-picker/public-api';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import {
  CoreGrid,
  CoreSpan,
  type CoreResponsiveSpan,
} from '../../../../../shared/components/layout/public-api';
import { SEASON_MAX } from '../../models/season.model';
import { SEASON_FIELD_ID, type SeasonFormStore } from '../../state/season-form.store';

/**
 * Phần *Thời gian mùa vụ* của form mùa vụ (spec màn 55): bốn ô ngày — Ngày bắt đầu, Ngày kết thúc dự kiến, Thời gian thu hoạch
 * dự kiến (một ô khoảng ngày), Ngày cuối cùng được phép khởi chạy — cộng Ghi chú. Ô ngày chặn trên lịch bằng `min`/`max` và báo
 * lỗi dưới ô khi gõ ngoài khoảng (`MV-BR-09`); đổi ngày bắt đầu hay kết thúc thì ô phụ thuộc hiện lỗi, không tự xoá giá trị. Mùa
 * vụ Trong mùa vụ chỉ còn ba ô sửa được: kết thúc dự kiến, thu hoạch, ghi chú.
 */
@Component({
  selector: 'app-season-time-fields',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    CoreDatePicker,
    CoreDateRangePicker,
    CoreFormField,
    CoreGrid,
    CoreInput,
    CoreSpan,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './season-time-fields.component.html',
})
export class SeasonTimeFieldsComponent {
  readonly store = input.required<SeasonFormStore>();
  protected readonly ids = SEASON_FIELD_ID;
  protected readonly max = SEASON_MAX;
  protected readonly half: CoreResponsiveSpan = { base: 'full', sm: 6 };
}
