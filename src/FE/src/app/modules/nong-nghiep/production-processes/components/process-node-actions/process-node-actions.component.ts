import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import type { TreePath } from '../../state/process-tree';
import type { NodeView } from '../../state/process-tree-view';

/**
 * Ba nút chỉ-icon của một hàng trong trình dựng cấu trúc: Đưa lên, Đưa xuống, Xoá (spec màn 53). Nút ở đầu danh sách có `Đưa lên`
 * `aria-disabled`, nút cuối có `Đưa xuống` `aria-disabled` (vẫn nhận focus). `data-role` để trang đưa focus về đúng nút vừa bấm
 * sau khi DOM đã dời. Component dumb: phát lệnh, không sửa cây.
 */
@Component({
  selector: 'app-process-node-actions',
  imports: [TranslatePipe, CoreButton, CoreIcon, CoreTooltip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'process-node-actions' },
  styles: ':host { display: inline-flex; margin-inline-start: auto; }',
  template: `
    @let v = view();
    <button
      coreIconButton
      variant="ghost"
      size="sm"
      type="button"
      data-role="up"
      [disabled]="v.first"
      [attr.aria-label]="'nongNghiep.productionProcesses.structure.moveUp' | translate"
      [coreTooltip]="'nongNghiep.productionProcesses.structure.moveUp' | translate"
      (click)="move.emit({ path: v.path, delta: -1 })"
    >
      <core-icon name="arrow-top" />
    </button>
    <button
      coreIconButton
      variant="ghost"
      size="sm"
      type="button"
      data-role="down"
      [disabled]="v.last"
      [attr.aria-label]="'nongNghiep.productionProcesses.structure.moveDown' | translate"
      [coreTooltip]="'nongNghiep.productionProcesses.structure.moveDown' | translate"
      (click)="move.emit({ path: v.path, delta: 1 })"
    >
      <core-icon name="arrow-bottom" />
    </button>
    <button
      coreIconButton
      variant="ghost"
      size="sm"
      type="button"
      data-role="remove"
      [attr.aria-label]="v.removeLabel"
      [coreTooltip]="v.removeLabel"
      (click)="remove.emit(v.path)"
    >
      <core-icon name="delete" />
    </button>
  `,
})
export class ProcessNodeActionsComponent {
  readonly view = input.required<NodeView>();
  readonly move = output<{ readonly path: TreePath; readonly delta: -1 | 1 }>();
  readonly remove = output<TreePath>();
}
