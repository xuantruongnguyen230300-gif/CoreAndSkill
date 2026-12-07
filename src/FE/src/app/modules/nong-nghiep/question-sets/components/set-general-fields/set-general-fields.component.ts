import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreAlert, CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreCheckbox } from '../../../../../shared/components/checkbox/public-api';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import {
  CoreGrid,
  CoreSpan,
  type CoreResponsiveSpan,
} from '../../../../../shared/components/layout/public-api';
import { CONTROL_TYPES, SCORING_METHODS } from '../../models/question-set.model';
import type { QuestionSetFormStore } from '../../state/question-set-form.store';

/**
 * Phần *Thông tin chung* của form bộ câu hỏi (spec màn 75): lưới hai cột (một cột khi hẹp) — Mã kèm nút "Đặt mã tự động",
 * Tên, Loại kiểm soát, Ngưỡng đạt (%), Cách thức tính điểm, khối công thức, Ghi chú, Hoạt động. Dumb: đọc
 * `QuestionSetFormStore` qua `input()`. Bộ đã khoá: chỉ Tên, Ghi chú, Hoạt động sửa được, các ô còn lại chỉ đọc.
 */
@Component({
  selector: 'app-set-general-fields',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    CoreAlert,
    CoreButton,
    CoreCheckbox,
    CoreFormField,
    CoreGrid,
    CoreInput,
    CoreLiveRegion,
    CoreSpan,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './set-general-fields.component.html',
  styleUrl: './set-general-fields.component.scss',
})
export class SetGeneralFieldsComponent {
  readonly store = input.required<QuestionSetFormStore>();
  protected readonly controlTypes = CONTROL_TYPES;
  protected readonly methods = SCORING_METHODS;
  /** Hai cột theo bề rộng vùng chứa của chính lưới, một cột khi hẹp (Layout.md). */
  protected readonly half: CoreResponsiveSpan = { base: 'full', sm: 6 };
}
