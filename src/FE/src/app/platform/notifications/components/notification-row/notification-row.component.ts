import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreButton } from '../../../../shared/components/button/public-api';
import { DisplayDatePipe } from '../../../../shared/pipes/format/format-pipes';
import type { Notification } from '../../models/notification.model';

/** `panel`: dòng thu/mở của chuông; `page`: khối đầy đủ của trang `/thong-bao`. */
export type NotificationRowVariant = 'panel' | 'page';

/**
 * Một dòng thông báo (Design/Screens/78). Dumb: nhận thông báo cùng câu ĐÃ dựng (`title`, `content` — nội dung là chữ
 * thuần, render bằng nội suy, giữ xuống dòng, không `innerHTML`), phát ý định.
 *
 * `panel` theo mẫu disclosure: nút có `aria-expanded`, `aria-controls` chỉ khi đang mở; thu gọn thì nội dung tối đa hai
 * dòng, mở ra thì đủ. Trạng thái chưa đọc KHÔNG chỉ bằng màu: chấm kèm chữ ẩn "Chưa đọc" đứng đầu dòng, tiêu đề đậm hơn.
 * `page` hiện đủ nội dung, kèm nút "Đánh dấu đã đọc" riêng cho dòng chưa đọc; tên truy cập nêu tiêu đề.
 */
@Component({
  selector: 'app-notification-row',
  imports: [TranslatePipe, CoreButton, DisplayDatePipe],
  templateUrl: './notification-row.component.html',
  styleUrl: './notification-row.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.data-variant]': 'variant()',
    '[attr.data-unread]': '!item().read || null',
  },
})
export class NotificationRowComponent {
  readonly item = input.required<Notification>();
  readonly title = input.required<string>();
  readonly content = input.required<string>();
  readonly variant = input<NotificationRowVariant>('panel');
  /** Chỉ cho `panel`: nội dung đủ đang mở. */
  readonly expanded = input(false);
  /** `panel`: người dùng bấm dòng (mở hay đóng nội dung đủ). */
  readonly toggled = output<void>();
  readonly markRead = output<void>();

  protected readonly bodyId = computed(() => `thong-bao-${this.item().id}`);
}
