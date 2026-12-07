import { LiveAnnouncer } from '@angular/cdk/a11y';
import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  untracked,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { CoreButton } from '../../../../shared/components/button/public-api';
import { CoreEmptyState } from '../../../../shared/components/empty-state/public-api';
import { CoreIcon } from '../../../../shared/components/icon/public-api';
import { CorePopover, CorePopoverTrigger } from '../../../../shared/components/popover/public-api';
import { CoreSegmented } from '../../../../shared/components/segmented/public-api';
import {
  CoreSkeleton,
  coreDeferredLoading,
} from '../../../../shared/components/skeleton/public-api';
import { CoreBadge } from '../../../../shared/components/tag/public-api';
import { CoreTooltip } from '../../../../shared/components/tooltip/public-api';
import { NotificationRowComponent } from '../../components/notification-row/notification-row.component';
import { PANEL_PAGE_SIZE, type NotificationFilter } from '../../models/notification.model';
import { NotificationListStore } from '../../state/notification-list.store';
import { buildNotificationView } from '../../state/notification-text';
import { NotificationsStore } from '../../state/notifications.store';

/**
 * Chuông thông báo ở thanh đầu (Design/Screens/78, mục *Chuông thông báo*) — đổ vào khe `[coreTopbarEnd]`, đứng TRƯỚC
 * "Thoát" và nhóm tài khoản. Smart: giữ trạng thái panel, đọc hai kho (`NotificationsStore` cho số chưa đọc và hỏi định kỳ,
 * `NotificationListStore` cho danh sách panel). Chỉ biết mã và tham số của thông báo, không biết nghiệp vụ nào.
 *
 * Danh sách tải KHI MỞ panel (tối đa 10 dòng) và khi đổi bộ lọc; panel không tự làm mới khi đang mở — số chưa đọc tăng thì
 * hiện dòng "Có thông báo mới" kèm nút tải lại, không tự chèn dòng làm dịch chỗ người dùng đang đọc. Mở một dòng chưa
 * đọc thì đánh dấu đã đọc; mở dòng này không đóng dòng khác.
 *
 * Giữ vòng đời hỏi số chưa đọc: truyền cờ "tab đang hiện" cho kho (kho không đụng DOM) và nghe `visibilitychange` — tab
 * hiện lại thì hỏi ngay một lần.
 */
@Component({
  selector: 'app-notification-bell',
  imports: [
    RouterLink,
    TranslatePipe,
    CoreBadge,
    CoreButton,
    CoreEmptyState,
    CoreIcon,
    CorePopover,
    CorePopoverTrigger,
    CoreSegmented,
    CoreSkeleton,
    CoreTooltip,
    NotificationRowComponent,
  ],
  providers: [NotificationListStore],
  templateUrl: './notification-bell.page.html',
  styleUrl: './notification-bell.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationBellPage {
  protected readonly store = inject(NotificationsStore);
  protected readonly list = inject(NotificationListStore);
  private readonly translate = inject(TranslateService);
  private readonly doc = inject(DOCUMENT);
  private readonly announcer = inject(LiveAnnouncer);
  /** `arrivals()` đã đọc lên — để chuông dựng lại sau đăng nhập không đọc lại thông báo cũ. */
  private announcedArrivals = this.store.arrivals();

  /** Panel đang mở — nội dung chỉ dựng khi mở, để danh sách không tải lúc chuông vừa hiện. */
  protected readonly open = signal(false);
  /** Mã các dòng đang mở rộng (mở dòng này không đóng dòng khác). */
  protected readonly expanded = signal<ReadonlySet<string>>(new Set());
  /**
   * Giá trị `store.arrivals()` lúc tải danh sách — để biết có thông báo mới đến khi panel đang mở. Không so số chưa
   * đọc: đánh dấu đọc làm số giảm, lượt hỏi sau tăng lại bằng số cũ thì vẫn là thông báo mới.
   */
  private readonly arrivalsAtLoad = signal(0);

  protected readonly count = computed(() => this.store.unread() ?? 0);
  protected readonly hasNew = computed(
    () => this.open() && this.store.arrivals() > this.arrivalsAtLoad(),
  );
  protected readonly views = computed(() =>
    this.list.items().map((n) => buildNotificationView(this.translate, n)),
  );
  protected readonly showPlaceholder = coreDeferredLoading(
    computed(() => this.list.state() === 'loading'),
  );
  protected readonly rows = [0, 1, 2] as const;

  private readonly onVisibility = (): void => {
    if (this.isVisible()) this.store.refresh();
  };

  constructor() {
    // Đọc qua `LiveAnnouncer` (CDK xoá rồi đặt lại vùng đọc) chứ không qua một `aria-live` gắn chữ: câu trùng chữ với lần
    // trước (số lạc quan về 4, máy chủ đếm 5 rồi lại 4→5) vẫn được đọc. Chỉ khi số chưa đọc TĂNG, không đọc lần hỏi đầu.
    effect(() => {
      const arrivals = this.store.arrivals();
      if (arrivals === this.announcedArrivals) return;
      this.announcedArrivals = arrivals;
      const count = untracked(() => this.store.unread() ?? 0);
      void this.announcer.announce(
        this.translate.instant('khuThongBao.chuong.moi', { count }),
        'polite',
      );
    });
    this.store.start(() => this.isVisible());
    this.doc.addEventListener('visibilitychange', this.onVisibility);
    inject(DestroyRef).onDestroy(() => {
      this.doc.removeEventListener('visibilitychange', this.onVisibility);
      this.store.stop();
    });
  }

  private isVisible(): boolean {
    return this.doc.visibilityState === 'visible';
  }

  protected onOpened(): void {
    this.open.set(true);
    this.expanded.set(new Set());
    this.reload({ filter: 'all', page: 1, pageSize: PANEL_PAGE_SIZE });
  }

  protected onClosed(): void {
    this.open.set(false);
  }

  protected changeFilter(filter: NotificationFilter | undefined): void {
    if (filter && filter !== this.list.filter()) this.reload({ filter });
  }

  protected reload(
    opts: { filter?: NotificationFilter; page?: number; pageSize?: number } = {},
  ): void {
    this.arrivalsAtLoad.set(this.store.arrivals());
    this.list.load(opts);
  }

  protected toggleRow(id: string): void {
    const next = new Set(this.expanded());
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
      this.list.markRead(id);
    }
    this.expanded.set(next);
  }
}
