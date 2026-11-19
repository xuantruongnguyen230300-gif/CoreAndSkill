import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Design/Components/AuthCard.md. Khung của MÀN XÁC THỰC — không thanh điều hướng, không thanh trên. Một cột
 * nền trung tính: `<main>` căn giữa dọc và ngang tên sản phẩm (khi có `brandName`) cùng khối form
 * (`core-auth-card`), rồi chân trang chiếu vào `[coreAuthFooter]`, đứng NGOÀI `<main>` để giữ vai `contentinfo`.
 *
 * - Cột cao TỐI THIỂU `100dvh`: đủ chỗ thì chân trang sát đáy, thiếu chỗ thì chân trang ngay dưới khối form
 *   và trang cuộn. Không `position: fixed`, không `100vh`.
 * - Component dumb: tên sản phẩm do trang đọc từ seam `CORE_BRANDING` rồi truyền xuống (luật F11).
 *   `brandName = null` thì khối thương hiệu không có trong DOM.
 */
@Component({
  selector: 'core-auth-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './auth-page.component.html',
  styleUrl: './auth-page.component.scss',
})
export class CoreAuthPage {
  /** Tên sản phẩm dạng chữ, phía trên thẻ. `null` thì không có khối thương hiệu. */
  readonly brandName = input<string | null>(null);
}
