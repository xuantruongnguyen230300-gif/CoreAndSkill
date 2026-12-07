import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreCheckbox } from '../../../../../shared/components/checkbox/public-api';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreRadio, CoreRadioGroup } from '../../../../../shared/components/radio-group/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import type { QuestionFormStore } from '../../state/question-form.store';

/**
 * Khối "Danh sách đáp án" của form câu hỏi (spec màn 74, K5): công tắc đáp án đúng (chỉ loại chọn), `<fieldset>` + `<ul>` các
 * dòng, mỗi dòng ô chữ · điều khiển "Đáp án đúng" · nút xoá, nút "Thêm đáp án khác" (`aria-disabled` kèm hướng dẫn ở 10 dòng).
 * *Chọn 1* dùng nhóm radio (đúng một dòng đúng); *Chọn nhiều* dùng ô tick từng dòng. Dumb: đọc `QuestionFormStore` qua `input()`.
 */
@Component({
  selector: 'app-question-options',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    CoreButton,
    CoreCheckbox,
    CoreFormField,
    CoreIcon,
    CoreInput,
    CoreRadio,
    CoreRadioGroup,
    CoreTooltip,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './question-options.component.html',
  styleUrl: './question-options.component.scss',
})
export class QuestionOptionsComponent {
  readonly store = input.required<QuestionFormStore>();

  /** Chỉ số dòng đang được đánh dấu đúng (*Chọn 1*); `null` khi chưa có. */
  protected readonly correctIndex = computed<number | null>(() => {
    const s = this.store();
    s.errors();
    const i = s.options.controls.findIndex((o) => o.controls.isCorrect.value);
    return i < 0 ? null : i;
  });
  protected readonly full = computed(() => {
    const s = this.store();
    s.errors();
    return s.options.length >= s.max.optionsMax;
  });
}
