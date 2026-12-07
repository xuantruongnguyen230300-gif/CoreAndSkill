import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';

import { CoreShellState } from './shell-state';

/**
 * Thương hiệu ở thanh đầu (Design/Components/AppShell.md mục *Thương hiệu*, người dùng chốt 2026-11-17): ô logo vuông
 * bo góc nền màu chủ đạo mang chữ viết tắt, tên sản phẩm đậm, tên đơn vị nhỏ bên dưới. `logoUrl` thay ô chữ; mặc định
 * của Core là chữ, không ảnh. Lúc dải điều hướng ở dạng dải icon chỉ còn ô logo — chữ ẩn thị giác chứ không gỡ, nên
 * liên kết bọc nó vẫn có tên truy cập.
 *
 * Component dumb: tên, chữ tắt, ảnh, đơn vị đi vào qua `input()` — nơi dựng khung đọc `CORE_BRANDING` (luật F11).
 * Đứng ngoài khung (không có `CoreShellState`) thì luôn đủ chữ.
 */
@Component({
  selector: 'core-brand',
  templateUrl: './brand.component.html',
  styleUrl: './brand.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'core-brand',
    '[attr.data-compact]': 'gon() || null',
    '[attr.data-tren-cot]': 'state?.coCot() || null',
    '[attr.data-logo]': 'logoUrl() ? "" : null',
  },
})
export class CoreBrand {
  protected readonly state = inject(CoreShellState, { optional: true });

  /** Tên sản phẩm — chữ đậm; một phần của tên truy cập của liên kết bọc nó. */
  readonly name = input.required<string>();
  /** Chữ viết tắt trong ô vuông khi không có `logoUrl`; dài hơn ô thì cắt. */
  readonly shortName = input.required<string>();
  /** Dòng phụ nhỏ bên dưới tên — tên đơn vị của phiên; rỗng thì không vẽ. */
  readonly subtitle = input<string | null>(null);
  /** Ảnh logo (SVG, PNG) thay ô chữ; ảnh trang trí nên `alt` rỗng. Core không kèm logo mặc định. */
  readonly logoUrl = input<string | null>(null);

  /** Dải đang là dải icon (`rail`): chỉ còn ô logo. */
  protected readonly gon = computed(() => this.state?.rail() ?? false);
}
