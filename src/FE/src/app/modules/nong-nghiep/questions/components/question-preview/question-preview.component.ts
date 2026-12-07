import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import type { QuestionType } from '../../models/question.model';

/** Câu hỏi đang soạn, đủ để vẽ bản xem trước — KHÔNG mang đáp án đúng (người đánh giá không thấy). */
export interface QuestionPreviewView {
  readonly type: QuestionType;
  readonly content: string;
  readonly options: readonly string[];
}

/** Thang điểm 1–10 (`DG-AC-02.5`). */
const SCALE = Array.from({ length: 10 }, (_, i) => i + 1);

/**
 * Khối xem trước câu hỏi (spec màn 74, `CQ-AC-02.9`): hiện câu như người đánh giá thấy — nội dung, rồi tuỳ loại nhóm radio
 * (*Chọn 1*), nhóm ô tick (*Chọn nhiều*), ô nhiều dòng (*Văn bản tự do*), nhóm radio 1–10 (*Thang điểm*). Các điều khiển chỉ là
 * MẪU: không lưu, `aria-disabled` và `tabindex="-1"` để đọc được mà không nhập được. Đáp án đúng không hiện. Dumb.
 */
@Component({
  selector: 'app-question-preview',
  imports: [TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './question-preview.component.html',
  styleUrl: './question-preview.component.scss',
})
export class QuestionPreviewComponent {
  readonly view = input.required<QuestionPreviewView>();
  protected readonly scale = SCALE;
  /** Đáp án trống chưa có chữ thì chưa vẽ dòng. */
  protected readonly options = computed(() => this.view().options.filter((o) => o.trim() !== ''));
}
