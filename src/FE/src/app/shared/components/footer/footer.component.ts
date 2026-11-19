import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { CoreIcon } from '../icon/public-api';

/** Chữ ký FooterLink — fe-ui-conventions.md §9. */
export interface FooterLink {
  readonly label: string;
  readonly href: string;
  readonly external?: boolean;
}

/**
 * Design/Components/Footer.md. Tự dựng — dải chữ nhận dạng bản dựng: bản quyền, phiên bản, vài liên kết
 * phụ. Nội dung TRANG, không phải khung — thuộc luồng cuộn, không `position: fixed`. Component dumb:
 * không tự đọc phiên bản từ service cấu hình; nơi gọi truyền chuỗi đã dịch và đã ghép.
 *
 * - `<footer>` ở mọi biến thể; nơi gọi đặt nó NGOÀI `<main>`, `<nav>` để còn vai `contentinfo`.
 * - Liên kết ngoài mang `target="_blank"`, `rel="noopener"` và icon trang trí; liên kết nội bộ KHÔNG
 *   mang hai thuộc tính đó (ràng buộc bằng `attr.` để `null` gỡ hẳn thuộc tính, không thành chuỗi "null").
 * - Không có nội dung nào để vẽ → không render phần tử nào, không để lại dải trống mang vạch.
 */
@Component({
  selector: 'core-footer',
  imports: [CoreIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss',
})
export class CoreFooter {
  readonly variant = input<'full' | 'compact' | 'auth' | 'sidebar'>('full');
  /** Chỉ đổi đệm; `sidebar` không đệm riêng nên bỏ qua. */
  readonly size = input<'sm' | 'md'>('md');
  /** Dòng phiên bản đã dịch và ghép sẵn ở nơi gọi; `null` thì ẩn cả phần phiên bản lẫn dấu `·`. */
  readonly version = input<string | null>(null);
  /** Dòng bản quyền đã dịch và ghép năm ở nơi gọi. */
  readonly copyright = input<string | null>(null);
  /** Chỉ vẽ ở biến thể `full`. */
  readonly links = input<readonly FooterLink[]>([]);
  /** Chỉ có nghĩa với `full`, `compact`; `auth`, `sidebar` không vẽ vạch dù giá trị nào. */
  readonly showDivider = input(true);

  protected readonly coLienKet = computed(
    () => this.variant() === 'full' && this.links().length > 0,
  );
  protected readonly coVach = computed(
    () => this.showDivider() && (this.variant() === 'full' || this.variant() === 'compact'),
  );
  protected readonly coNoiDung = computed(
    () => !!this.copyright() || !!this.version() || this.coLienKet(),
  );
}
