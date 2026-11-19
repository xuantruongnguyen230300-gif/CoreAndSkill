import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  input,
  model,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreButton } from '../button/public-api';
import { CoreCheckbox } from '../checkbox/public-api';
import { CoreIcon } from '../icon/public-api';
import { CorePopover, CorePopoverTrigger } from '../popover/public-api';
import { CoreTooltip } from '../tooltip/public-api';
import { resolveColumnLayout, toggleColumn } from './column-layout';
import type { ToolbarColumn, ToolbarColumnState } from './toolbar.types';

/**
 * Nút và hộp *Cài đặt cột* của `Toolbar` (Toolbar.md, `columns`, `columnLayout`): một lớp nổi neo vào nút, mỗi cột
 * một ô tick, đứng đầu hàng (Toolbar.md *API*; `toggles` của HIG — không thay ô tick bằng công tắc). Cột `locked` luôn
 * hiện: ô đã chọn chỉ đọc.
 * Mã con của thư mục `toolbar`, không phải component dùng chung riêng.
 */
@Component({
  selector: 'core-toolbar-columns',
  imports: [
    TranslatePipe,
    CoreButton,
    CoreCheckbox,
    CoreIcon,
    CorePopover,
    CorePopoverTrigger,
    CoreTooltip,
  ],
  templateUrl: './toolbar-columns.component.html',
  styleUrl: './toolbar-columns.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CoreToolbarColumns {
  readonly columns = input.required<readonly ToolbarColumn[]>();
  readonly layout = model<readonly ToolbarColumnState[]>([]);
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly items = computed(() => {
    const khai = new Map(this.columns().map((c) => [c.key, c]));
    return resolveColumnLayout(this.columns(), this.layout()).map((l) => ({
      ...l,
      column: khai.get(l.key)!,
    }));
  });

  protected doi(key: string, visible: boolean): void {
    this.layout.set(toggleColumn(this.columns(), this.layout(), key, visible));
  }
}
