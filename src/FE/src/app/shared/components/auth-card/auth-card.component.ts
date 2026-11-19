import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreAlert, CoreLiveRegion } from '../alert/public-api';

/**
 * Design/Components/AuthCard.md. Khối form của MÀN XÁC THỰC — tiêu đề, mô tả, khu lỗi và nội dung chiếu
 * (form, liên kết phụ). Đứng trong `<main>` của `core-auth-page`; không có `<main>` riêng, không dòng thương
 * hiệu (việc của `core-auth-page`). Component dumb: không gọi API đăng nhập, không đọc token, không điều hướng,
 * không `inject` gì. Không có input `loading`: form và nút là nội dung chiếu của trang, khung không chạm tới.
 *
 * Khu lỗi là `core-alert` tone `danger` trong vùng `[coreLiveRegion]` mức `assertive` LUÔN có trong DOM — `Alert`
 * không tự đặt `role`, nên `role="alert"` nằm ở vùng; `errorMessage = null` thì `core-alert` không tồn tại.
 *
 * `ViewEncapsulation.None` (luật F55): khe trong form là của KHUNG, nhưng `<form>` và các trường nằm trong nội
 * dung chiếu — style đóng gói theo component không chạm tới, còn `::ng-deep` bị cấm. Style chạm phần tử chiếu:
 * `<form>` con trực tiếp của `.auth-card`. Toàn bộ SCSS mở đầu bằng `core-auth-card`.
 */
@Component({
  selector: 'core-auth-card',
  imports: [CoreAlert, CoreLiveRegion, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './auth-card.component.html',
  styleUrl: './auth-card.component.scss',
  encapsulation: ViewEncapsulation.None,
})
export class CoreAuthCard {
  /** Nội dung của `<h1>` — tiêu đề duy nhất của trang, nói rõ bước đang ở. */
  readonly title = input.required<string>();
  /** Một câu dưới tiêu đề. `null` thì không có trong DOM. */
  readonly description = input<string | null>(null);
  /** Chuỗi đã dịch, giữ ngắt dòng. `null` thì `core-alert` không tồn tại trong DOM, không chỉ là ẩn. */
  readonly errorMessage = input<string | null>(null);
}
