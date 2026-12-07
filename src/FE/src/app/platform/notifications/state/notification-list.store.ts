import { DestroyRef, Injectable, Injector, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import type { Subscription } from 'rxjs';

import { HienLoiThaoTac } from '../../../core/hien-loi/hien-loi-thao-tac';
import { ApiFailureError } from '../../../core/http/api-result.model';
import { dichLoiBatKy } from '../../../core/http/dich-loi';
import type { Notification, NotificationFilter } from '../models/notification.model';
import { NotificationsService } from '../services/notifications.service';
import { NotificationsStore } from './notifications.store';

export type NotificationListState = 'loading' | 'refreshing' | 'ready' | 'error';

const MA_KHONG_CO = 'CORE.NOTIFICATION.NOT_FOUND';

/**
 * Danh sách thông báo của MỘT nơi hiện (panel của chuông hay trang `/thong-bao`) — mỗi nơi tự cấp một bản (`providers`
 * của component), cùng đọc-ghi số chưa đọc ở `NotificationsStore`. Đánh dấu đọc LẠC QUAN: dòng hết chấm, số trên badge giảm
 * ngay; lỗi thì khôi phục dòng và số cũ kèm câu lỗi qua `HienLoiThaoTac`; `CORE.NOTIFICATION.NOT_FOUND` (đã bị dọn) thì dòng biến khỏi
 * danh sách im lặng và số tải lại. Lần tải đầu (`loading`) chưa có dòng nào; các lần sau (`refreshing`) giữ dòng cũ, làm mờ.
 */
@Injectable()
export class NotificationListStore {
  private readonly service = inject(NotificationsService);
  private readonly count = inject(NotificationsStore);
  private readonly translate = inject(TranslateService);
  /** `HienLoiThaoTac` lấy lúc CẦN, không lúc dựng — thiếu provider `BEN_HIEN_LOI` (ADR-0142) chỉ lỗi ở lần hiện lỗi đầu. */
  private readonly injector = inject(Injector);

  private readonly _items = signal<readonly Notification[]>([]);
  private readonly _state = signal<NotificationListState>('loading');
  private readonly _total = signal(0);
  private readonly _filter = signal<NotificationFilter>('all');
  private readonly _page = signal(1);
  private readonly _pageSize = signal(10);
  private readonly _markingAll = signal(false);
  private loading?: Subscription;
  /** Tăng mỗi lần `markAllRead` bắt đầu: `markRead` ghi giá trị lúc gửi để biết lệnh "tất cả" đã chạy sau nó chưa. */
  private markAllSeq = 0;

  constructor() {
    // Store cấp ở `providers` của component: component bị huỷ (rời `/thong-bao`, đóng khung chuông) thì huỷ lượt tải đang bay.
    // Lệnh ghi (`markRead`, `markAllRead`) KHÔNG huỷ: đó là thao tác thật của người dùng, phải chạy tới cùng để `endWrite` chạy.
    inject(DestroyRef).onDestroy(() => this.loading?.unsubscribe());
  }

  readonly items = this._items.asReadonly();
  readonly state = this._state.asReadonly();
  readonly total = this._total.asReadonly();
  readonly filter = this._filter.asReadonly();
  readonly page = this._page.asReadonly();
  readonly pageSize = this._pageSize.asReadonly();
  readonly markingAll = this._markingAll.asReadonly();

  /**
   * Tải danh sách theo bộ lọc, trang, cỡ trang; tham số vắng thì giữ giá trị đang có.
   *
   * Trang vượt trang cuối: có `onOverflow` (nơi chứa giữ trang trên URL — trang `/thong-bao`) thì store KHÔNG tự tải lại,
   * chỉ báo trang cuối để nơi đó ghi URL rồi tải qua effect của nó (một đường tải duy nhất, fe-architecture §2.8 luật 4);
   * không có thì store tự lùi về trang cuối (panel của chuông, không có URL).
   */
  load(
    opts: {
      filter?: NotificationFilter;
      page?: number;
      pageSize?: number;
      onOverflow?: (lastPage: number) => void;
    } = {},
  ): void {
    if (opts.filter) this._filter.set(opts.filter);
    if (opts.page) this._page.set(opts.page);
    if (opts.pageSize) this._pageSize.set(opts.pageSize);
    this.loading?.unsubscribe();
    this._state.set(this._state() === 'ready' ? 'refreshing' : 'loading');
    this.loading = this.service.list(this._page(), this._pageSize(), this._filter()).subscribe({
      next: (r) => {
        const last = Math.max(1, Math.ceil(r.totalCount / r.pageSize));
        if (r.items.length === 0 && r.totalCount > 0 && this._page() > last) {
          // Trang vượt trang cuối (sau khi đánh dấu làm đổi tập): lùi về trang cuối còn dòng.
          if (opts.onOverflow) opts.onOverflow(last);
          else this.load({ page: last });
          return;
        }
        this._items.set(r.items);
        this._total.set(r.totalCount);
        this._state.set('ready');
      },
      error: () => this._state.set('error'),
    });
  }

  /** Đánh dấu một thông báo đã đọc. Thông báo đã đọc thì không gọi gì. */
  markRead(id: string): void {
    const target = this._items().find((n) => n.id === id);
    if (!target || target.read) return;
    this.setRead(id, true);
    const seq = this.markAllSeq;
    this.count.beginWrite();
    this.count.adjust(-1);
    this.service.markRead(id).subscribe({
      next: () => {
        this.count.endWrite();
        this.count.refresh();
      },
      error: (e: unknown) => {
        this.count.endWrite();
        if (e instanceof ApiFailureError && e.body?.error.code === MA_KHONG_CO) {
          this._items.update((xs) => xs.filter((n) => n.id !== id));
          this._total.update((n) => Math.max(0, n - 1));
          this.count.refresh();
          return;
        }
        if (seq !== this.markAllSeq) {
          // "Đánh dấu tất cả" đã chạy sau lệnh này: dòng và số cục bộ do lệnh đó quyết, không khôi phục về trước nó.
          // Số lấy lại từ máy chủ khi lệnh ghi cuối xong (`refresh` bị bỏ qua nếu còn lệnh ghi khác đang bay).
          this.count.refresh();
        } else {
          this.setRead(id, false);
          this.count.adjust(1);
        }
        this.warn(e);
      },
    });
  }

  /** Đánh dấu tất cả đã đọc: lạc quan; ở bộ lọc "Chưa đọc" danh sách thành rỗng ngay. */
  markAllRead(): void {
    if (this._markingAll()) return;
    const items = this._items();
    const total = this._total();
    const before = this.count.unread();
    this._markingAll.set(true);
    this.markAllSeq++;
    if (this._filter() === 'unread') {
      this._items.set([]);
      this._total.set(0);
    } else {
      this._items.set(items.map((n) => ({ ...n, read: true })));
    }
    this.count.beginWrite();
    this.count.clear();
    this.service.markAllRead().subscribe({
      next: () => {
        this._markingAll.set(false);
        this.count.endWrite();
        this.count.refresh();
      },
      error: (e: unknown) => {
        this._markingAll.set(false);
        this.count.endWrite();
        this._items.set(items);
        this._total.set(total);
        this.count.restore(before);
        this.warn(e);
      },
    });
  }

  private setRead(id: string, read: boolean): void {
    this._items.update((xs) => xs.map((n) => (n.id === id ? { ...n, read } : n)));
  }

  /**
   * Lỗi ghi: mọi lỗi đi qua `HienLoiThaoTac` (kênh theo status, kèm `traceId`); lỗi không phải API (hết thời gian chờ)
   * là status 0 như mất kết nối, vào hộp thông báo lỗi. Lớp lỗi xuyên suốt đã có hộp của interceptor nên câu `null`,
   * không hiện thêm.
   */
  private warn(e: unknown): void {
    const cau = dichLoiBatKy(this.translate, e);
    if (!cau) return;
    const api = e instanceof ApiFailureError ? e : null;
    this.injector.get(HienLoiThaoTac).hien(cau, api?.status ?? 0, api?.body ?? null);
  }
}
