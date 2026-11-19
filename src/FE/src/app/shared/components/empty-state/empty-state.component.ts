import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Vì sao vùng này trống — Design/Components/EmptyState.md bảng *Biến thể*. */
export type CoreEmptyStateVariant =
  | 'first-use'
  | 'no-results'
  | 'error'
  | 'no-permission'
  | 'not-configured'
  | 'not-found'
  | 'record-not-found';

/**
 * Design/Components/EmptyState.md — khối chữ căn giữa: tiêu đề (heading thật cấp `headingLevel`), mô tả, hành động
 * chiếu qua `[coreEmptyActions]`. Không hình minh hoạ. `variant` nói vì sao vùng trống, câu chữ do nơi dùng truyền.
 * Component dumb.
 */
@Component({
  selector: 'core-empty-state',
  templateUrl: './empty-state.component.html',
  styleUrl: './empty-state.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'core-empty-state',
    '[attr.data-variant]': 'variant()',
    // Input `title` không được để lại thuộc tính `title` gốc (tooltip của trình duyệt) trên phần tử chủ.
    '[attr.title]': 'null',
  },
})
export class CoreEmptyState {
  /** Vì sao vùng này trống — bắt buộc. */
  readonly variant = input.required<CoreEmptyStateVariant>();
  /** Tiêu đề nói tình huống, chuỗi đã dịch. */
  readonly title = input.required<string>();
  /** Nói làm gì tiếp, chuỗi đã dịch. */
  readonly description = input<string | null>(null);
  /** Cấp heading theo vị trí trong trang — ngoại lệ trợ năng Q6. */
  readonly headingLevel = input<1 | 2 | 3 | 4>(3);
}
