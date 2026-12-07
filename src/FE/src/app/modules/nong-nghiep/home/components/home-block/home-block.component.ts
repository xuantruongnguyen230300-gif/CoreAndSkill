import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { type Params, RouterLink } from '@angular/router';

import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreInline } from '../../../../../shared/components/layout/public-api';

let nextId = 0;

/**
 * Khung của một khối bảng ở trang chủ (Screens/79): hàng đầu — `<h2>` tiêu đề, phụ đề, liên kết "Xem tất cả" — rồi nội dung
 * (một `core-data-grid` KHÔNG bọc `core-card`: lưới tự có khung). Liên kết ẩn khi `showLink` tắt (bảng rỗng) hay khi không có
 * đích. Dumb: không biết dữ liệu.
 */
@Component({
  selector: 'app-home-block',
  imports: [RouterLink, CoreButton, CoreIcon, CoreInline],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home-block.component.html',
  styleUrl: './home-block.component.scss',
})
export class HomeBlockComponent {
  readonly title = input.required<string>();
  readonly subtitle = input<string | null>(null);
  /** Tuyến danh sách đích của "Xem tất cả"; `null`: không liên kết. */
  readonly link = input<string | null>(null);
  readonly queryParams = input<Params | null>(null);
  readonly viewAllLabel = input<string>('');
  /** Tắt khi bảng rỗng (không có gì để "xem tất cả"). */
  readonly showLink = input(true);

  protected readonly titleId = `home-block-${nextId++}-title`;
}
