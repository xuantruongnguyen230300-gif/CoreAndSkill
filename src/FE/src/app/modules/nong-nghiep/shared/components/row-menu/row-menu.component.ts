import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreMenuList } from '../../../../../shared/components/menu-list/menu-list.component';
import type { UiMenuItem } from '../../../../../shared/components/menu-list/ui-menu-item';
import { CoreMenuTrigger } from '../../../../../shared/components/menu/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';

/**
 * Nút `…` (chỉ-icon `ghost`) mở menu của một dòng ở cột hành động (K2): không vẽ gì khi không có mục nào (thiếu khoá thì mục
 * không có — CH-BR-08). Component dumb: nhận mục đã dịch, phát `selected` với `key` của mục.
 */
@Component({
  selector: 'app-row-menu',
  imports: [CoreButton, CoreIcon, CoreMenuList, CoreMenuTrigger, CoreTooltip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (items().length > 0) {
      <button
        coreIconButton
        variant="ghost"
        size="sm"
        type="button"
        [coreMenuTriggerFor]="menu"
        [attr.aria-label]="ariaLabel()"
        [coreTooltip]="tooltip()"
      >
        <core-icon name="overflow" />
      </button>
      <ng-template #menu>
        <core-menu-list
          [items]="items()"
          [ariaLabel]="ariaLabel()"
          (selected)="selected.emit($event)"
        />
      </ng-template>
    }
  `,
})
export class RowMenuComponent {
  readonly items = input.required<readonly UiMenuItem[]>();
  /** Tên truy cập của nút và của menu: "Thao tác khác với quy trình A". */
  readonly ariaLabel = input.required<string>();
  /** Lời chú của nút: "Thao tác khác". */
  readonly tooltip = input.required<string>();
  readonly selected = output<string>();
}
