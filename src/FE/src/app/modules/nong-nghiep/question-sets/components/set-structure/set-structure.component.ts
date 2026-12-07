import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreAlert, CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import type { QuestionLevel } from '../../models/question-set.model';
import type { QuestionSetFormStore } from '../../state/question-set-form.store';

/**
 * Trình dựng cấu trúc hai cấp của bộ câu hỏi (spec màn 75, mục *Trình dựng cấu trúc hai cấp*; mẫu của trình dựng quy trình):
 * `<ol>` lồng nhau nhóm → câu, nút thu/mở kiểu disclosure, nút lên/xuống, KHÔNG kéo thả, KHÔNG `role="tree"`. Số thứ tự là chữ
 * do màn tính (`1`, `1.1`), nằm trong tên truy cập. Nhánh thu gọn không có trong DOM. Dumb: đọc `QuestionSetFormStore` qua
 * `input()`; mở hộp chọn nhóm / câu là việc của trang (phát `pickGroups`, `pickQuestions`). Bộ đã khoá: không nút thêm, gỡ,
 * lên/xuống, không ô trọng số hay mức độ — chỉ đọc.
 */
@Component({
  selector: 'app-set-structure',
  imports: [
    TranslatePipe,
    CoreAlert,
    CoreButton,
    CoreFormField,
    CoreIcon,
    CoreInput,
    CoreLiveRegion,
    CoreTag,
    CoreTooltip,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './set-structure.component.html',
  styleUrl: './set-structure.component.scss',
})
export class SetStructureComponent {
  readonly store = input.required<QuestionSetFormStore>();
  /** Đã có quyền đọc ngân hàng nhóm, câu để chọn (`BCH-BR-09`) — thiếu thì hai nút thêm không vẽ. */
  readonly canPick = input(true);
  readonly pickGroups = output<void>();
  readonly pickQuestions = output<number>();

  protected onWeight(index: number, event: Event): void {
    this.store().setWeight(index, (event.target as HTMLInputElement).value);
  }

  protected onLevel(group: number, item: number, event: Event): void {
    const level = (event.target as HTMLSelectElement).value as QuestionLevel;
    this.store().setLevel(group, item, level);
  }
}
