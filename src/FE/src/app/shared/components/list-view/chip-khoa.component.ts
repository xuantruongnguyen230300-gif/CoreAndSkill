import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { CoreTooltip } from '../tooltip/public-api';
import type { ChipLoc } from './chip-loc';

/**
 * Chip điều kiện chỉ đọc của màn danh sách (xem `ChipLoc`): nhãn, không nút gỡ. Mã riêng — `core-filter-chips` của mã
 * sinh không có chip chỉ đọc. Component dumb.
 *
 * Hợp đồng ở Design/Components/Filter.md mục *Chip chỉ đọc của Filter* và hàng 32 của danh sách hành vi: chip là MỘT
 * điểm dừng Tab (`tabindex="0"`), báo khoá bằng `aria-disabled="true"` (không phải nút bị khoá — thứ cố định), lý do
 * khoá đi vào `coreTooltip` — hiện ngay khi focus, sau độ trễ khi rê chuột, `Esc` ẩn mà focus ở lại, rời focus thì ẩn;
 * `aria-describedby` có mặt khi lời chú hiện.
 */
@Component({
  selector: 'core-chip-khoa',
  imports: [CoreTooltip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (c of chips(); track c.key) {
      <span
        class="chip-khoa__chip"
        tabindex="0"
        aria-disabled="true"
        [coreTooltip]="c.lockReason ?? ''"
        >{{ c.value ? c.label + ': ' + c.value : c.label }}</span
      >
    }
  `,
  styleUrl: './chip-khoa.component.scss',
})
export class CoreChipKhoa {
  readonly chips = input.required<readonly ChipLoc[]>();
}
