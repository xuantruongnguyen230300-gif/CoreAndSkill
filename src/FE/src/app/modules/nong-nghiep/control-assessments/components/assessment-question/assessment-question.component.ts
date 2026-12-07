import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import {
  CoreCheckbox,
  CoreCheckboxGroup,
} from '../../../../../shared/components/checkbox/public-api';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreRadio, CoreRadioGroup } from '../../../../../shared/components/radio-group/public-api';
import { type AssessmentQuestion, SCALE_VALUES } from '../../models/control-assessment.model';
import type { AnswerGroup } from '../../state/assessment-form.store';

/**
 * MỘT câu của phiếu đánh giá (spec màn 76): `<fieldset>` có `<legend>` "{{số}}. {{nội dung}}" kèm dấu bắt buộc, hướng dẫn chấm
 * (nếu có) là hint. *Chọn 1 đáp án* → nhóm radio dọc; *Chọn nhiều* → nhóm ô tick; *Văn bản tự do* → ô nhiều dòng; *Thang điểm* →
 * nhóm radio NGANG 1–10. Câu chưa chọn là "chưa trả lời" (không đáp án mặc định); *Chọn 1* chọn lại được nhưng không bỏ chọn được —
 * muốn bỏ thì bật "Không áp dụng", khoá câu trả lời. Đáp án đúng KHÔNG hiện lúc làm; phiếu đã hoàn thành chỉ đọc kèm dấu
 * đúng/sai bằng chữ và icon (không chỉ màu). Dumb: nhận điều khiển của câu qua `input()`.
 */
@Component({
  selector: 'app-assessment-question',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    CoreCheckbox,
    CoreCheckboxGroup,
    CoreFormField,
    CoreIcon,
    CoreInput,
    CoreRadio,
    CoreRadioGroup,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './assessment-question.component.html',
  styleUrl: './assessment-question.component.scss',
})
export class AssessmentQuestionComponent {
  readonly question = input.required<AssessmentQuestion>();
  readonly number = input.required<string>();
  readonly group = input.required<AnswerGroup>();
  readonly readonly = input(false);
  /** Câu còn thiếu khi Hoàn thành: dòng lỗi dưới câu. */
  readonly missing = input(false);
  /** Phiếu đã hoàn thành: hiện dấu đúng/sai của câu chấm được. */
  readonly completed = input(false);

  protected readonly scale = SCALE_VALUES;

  /** Đáp án đang chọn của câu *Chọn 1*; chưa chọn là `null` (không đáp án mặc định). */
  protected firstSelected(): number | null {
    return this.group().controls.selected.value.at(0) ?? null;
  }

  /** Chọn một đáp án (radio): đúng một chỉ số. */
  protected pickSingle(index: number | null): void {
    if (this.readonly() || index === null) return;
    this.group().controls.selected.setValue([index]);
    this.group().controls.selected.markAsDirty();
  }

  protected pickScale(value: number | null): void {
    if (this.readonly() || value === null) return;
    this.group().controls.number.setValue(value);
    this.group().controls.number.markAsDirty();
  }

  /** Bật/tắt một đáp án của câu chọn nhiều. */
  protected toggle(index: number, on: boolean): void {
    if (this.readonly()) return;
    const c = this.group().controls.selected;
    const next = on ? [...new Set([...c.value, index])] : c.value.filter((i) => i !== index);
    c.setValue(next.sort((a, b) => a - b));
    c.markAsDirty();
  }

  protected setNotApplicable(on: boolean): void {
    if (this.readonly()) return;
    this.group().controls.notApplicable.setValue(on);
    this.group().controls.notApplicable.markAsDirty();
  }
}
