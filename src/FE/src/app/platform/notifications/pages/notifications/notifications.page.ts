import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { CoreButton } from '../../../../shared/components/button/public-api';
import { CoreCard } from '../../../../shared/components/card/public-api';
import { CoreEmptyState } from '../../../../shared/components/empty-state/public-api';
import { CorePageHeader } from '../../../../shared/components/page-header/public-api';
import {
  CORE_DEFAULT_PAGE_SIZE,
  CORE_PAGE_SIZES,
  CorePagination,
  type CorePageSize,
  type CorePageState,
} from '../../../../shared/components/pagination/public-api';
import { CoreSegmented } from '../../../../shared/components/segmented/public-api';
import { NotificationRowComponent } from '../../components/notification-row/notification-row.component';
import type { NotificationFilter } from '../../models/notification.model';
import { NotificationListStore } from '../../state/notification-list.store';
import { buildNotificationView } from '../../state/notification-text';
import { NotificationsStore } from '../../state/notifications.store';

/**
 * Trang `/thong-bao` (Design/Screens/78, mục *Trang thông báo*) — danh sách đầy đủ có phân trang của thông báo gửi cho
 * chính người dùng, mở từ "Xem tất cả" ở panel của chuông. Trạng thái trên URL: `page`, `pageSize`, `chuaDoc` (`true` =
 * chỉ chưa đọc); mặc định không lên URL; đổi bộ lọc hay cỡ trang thì về trang 1. Mỗi dòng hiện ĐỦ nội dung, kèm nút riêng
 * "Đánh dấu đã đọc". Dùng chung kho số chưa đọc với chuông nên badge cập nhật cùng lúc.
 */
@Component({
  selector: 'app-notifications',
  imports: [
    TranslatePipe,
    CoreButton,
    CoreCard,
    CoreEmptyState,
    CorePageHeader,
    CorePagination,
    CoreSegmented,
    NotificationRowComponent,
  ],
  providers: [NotificationListStore],
  templateUrl: './notifications.page.html',
  styleUrl: './notifications.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationsPage {
  protected readonly list = inject(NotificationListStore);
  protected readonly count = inject(NotificationsStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);

  private readonly query = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });
  protected readonly filter = computed<NotificationFilter>(() =>
    this.query().get('chuaDoc') === 'true' ? 'unread' : 'all',
  );
  protected readonly page = computed(() => {
    const n = Number.parseInt(this.query().get('page') ?? '', 10);
    return Number.isInteger(n) && n >= 1 ? n : 1;
  });
  protected readonly pageSize = computed<CorePageSize>(() => {
    const n = Number.parseInt(this.query().get('pageSize') ?? '', 10);
    return CORE_PAGE_SIZES.find((s) => s === n) ?? CORE_DEFAULT_PAGE_SIZE;
  });

  protected readonly views = computed(() =>
    this.list.items().map((n) => buildNotificationView(this.translate, n)),
  );
  protected readonly unreadCount = computed(() => this.count.unread() ?? 0);

  constructor() {
    // Lệnh tải chỉ gọi từ effect này (luật 4): URL → ba computed → tải. Thử lại (`reload`) cũng đi qua `load` nhưng giữ
    // trang đang xem; trang vượt trang cuối thì store báo ra, trang ghi URL, effect tải lại — không store tự tải lần ba.
    effect(() => {
      const opts = { filter: this.filter(), page: this.page(), pageSize: this.pageSize() };
      untracked(() => this.list.load({ ...opts, onOverflow: this.onOverflow }));
    });
  }

  protected changeFilter(filter: NotificationFilter | undefined): void {
    if (filter) this.navigate({ chuaDoc: filter === 'unread' ? 'true' : null, page: null });
  }

  protected changePaging(state: CorePageState): void {
    this.navigate({
      page: state.page === 1 ? null : String(state.page),
      pageSize: state.pageSize === CORE_DEFAULT_PAGE_SIZE ? null : String(state.pageSize),
    });
  }

  protected reload(): void {
    this.list.load({ onOverflow: this.onOverflow });
  }

  /** Trang vượt trang cuối: thay URL bằng trang cuối (không thêm mục lịch sử), effect tải lại — tổng hai request. */
  private readonly onOverflow = (lastPage: number): void =>
    this.navigate({ page: lastPage === 1 ? null : String(lastPage) }, true);

  /** Giá trị mặc định (trang 1, cỡ 20, tất cả) không lên URL: truyền `null` thì Angular gỡ tham số. */
  private navigate(params: Record<string, string | null>, replaceUrl = false): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: params,
      queryParamsHandling: 'merge',
      replaceUrl,
    });
  }
}
