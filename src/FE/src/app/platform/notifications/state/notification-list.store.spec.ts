import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { Observable, Subject, of, throwError } from 'rxjs';

import { HienLoiThaoTac } from '../../../core/hien-loi/hien-loi-thao-tac';
import { ApiFailure, ApiFailureError } from '../../../core/http/api-result.model';
import type { PagedList } from '../../../core/http/paged.model';
import type { Notification } from '../models/notification.model';
import { NotificationsService } from '../services/notifications.service';
import { NotificationListStore } from './notification-list.store';
import { NotificationsStore } from './notifications.store';

const n = (id: string, read = false): Notification => ({
  id,
  code: 'x',
  params: {},
  createdAt: '2026-11-28T03:00:00Z',
  read,
});

const trang = (
  items: Notification[],
  totalCount = items.length,
  page = 1,
): PagedList<Notification> => ({
  items,
  page,
  pageSize: 10,
  totalCount,
});

function loi(code: string, status = 404): ApiFailureError {
  const body: ApiFailure = {
    success: false,
    data: null,
    error: { code, type: 'NotFound', message: code, messageParams: null, fieldErrors: null },
    traceId: 't',
  };
  return new ApiFailureError(body, status);
}

describe('NotificationListStore', () => {
  let service: {
    list: ReturnType<typeof vi.fn>;
    markRead: ReturnType<typeof vi.fn>;
    markAllRead: ReturnType<typeof vi.fn>;
  };
  let count: NotificationsStore;
  let hienLoi: { hien: ReturnType<typeof vi.fn> };
  let store: NotificationListStore;

  beforeEach(() => {
    service = {
      list: vi.fn(() => of(trang([n('a'), n('b', true)]))),
      markRead: vi.fn(() => of(undefined)),
      markAllRead: vi.fn(() => of(undefined)),
    };
    hienLoi = { hien: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        NotificationListStore,
        { provide: NotificationsService, useValue: { ...service, unreadCount: () => of(2) } },
        { provide: HienLoiThaoTac, useValue: hienLoi },
        { provide: TranslateService, useValue: { instant: (k: string) => k } },
      ],
    });
    service = TestBed.inject(NotificationsService) as unknown as typeof service;
    count = TestBed.inject(NotificationsStore);
    count.restore(3);
    store = TestBed.inject(NotificationListStore);
  });

  it('load() tải theo bộ lọc, trang, cỡ trang và giữ giá trị cũ khi tham số vắng', () => {
    store.load({ filter: 'unread', page: 2, pageSize: 20 });
    expect(service.list).toHaveBeenCalledWith(2, 20, 'unread');
    expect(store.state()).toBe('ready');
    expect(store.items().map((x) => x.id)).toEqual(['a', 'b']);

    store.load();
    expect(service.list).toHaveBeenLastCalledWith(2, 20, 'unread');
  });

  it('lần tải đầu là loading; các lần sau là refreshing và giữ dòng cũ; lỗi thì error', () => {
    const phat = new Subject<PagedList<Notification>>();
    service.list.mockReturnValueOnce(phat);
    store.load();
    expect(store.state()).toBe('loading');
    phat.next(trang([n('a')]));
    expect(store.state()).toBe('ready');

    const phat2 = new Subject<PagedList<Notification>>();
    service.list.mockReturnValueOnce(phat2);
    store.load({ filter: 'unread' });
    expect(store.state()).toBe('refreshing');
    expect(store.items()).toHaveLength(1);

    service.list.mockReturnValueOnce(throwError(() => new Error('x')));
    store.load();
    expect(store.state()).toBe('error');
  });

  it('trang vượt trang cuối (còn dòng ở trang trước) → lùi về trang cuối còn dòng', () => {
    service.list
      .mockReturnValueOnce(of({ items: [], page: 3, pageSize: 10, totalCount: 12 }))
      .mockReturnValueOnce(of(trang([n('z')], 12, 2)));
    store.load({ page: 3, pageSize: 10 });
    expect(service.list).toHaveBeenLastCalledWith(2, 10, 'all');
    expect(store.items().map((x) => x.id)).toEqual(['z']);
  });

  it('trang vượt trang cuối + onOverflow → báo trang cuối ra ngoài, store không tự tải lần hai', () => {
    service.list.mockReturnValueOnce(of({ items: [], page: 3, pageSize: 10, totalCount: 12 }));
    const onOverflow = vi.fn();
    store.load({ page: 3, pageSize: 10, onOverflow });
    expect(onOverflow).toHaveBeenCalledExactlyOnceWith(2);
    expect(service.list).toHaveBeenCalledTimes(1);
  });

  it('markRead() lạc quan: dòng hết chấm, số giảm 1, rồi hỏi lại số; dòng đã đọc không gọi gì', () => {
    store.load();
    store.markRead('a');
    expect(store.items()[0].read).toBe(true);
    expect(service.markRead).toHaveBeenCalledWith('a');
    expect(count.unread()).toBe(2);

    store.markRead('b');
    expect(service.markRead).toHaveBeenCalledTimes(1);
  });

  it('markRead() hai dòng chồng nhau: lượt hỏi sau lệnh đầu bị bỏ qua, không có "thông báo mới" giả', () => {
    const hoi = vi.fn(() => of(5));
    (service as unknown as { unreadCount: typeof hoi }).unreadCount = hoi;
    count.start(() => true); // số 5, đã có lần đọc đầu
    const a = new Subject<void>();
    const b = new Subject<void>();
    service.markRead.mockReturnValueOnce(a).mockReturnValueOnce(b);
    service.list.mockReturnValueOnce(of(trang([n('a'), n('d')])));
    store.load();
    store.markRead('a');
    store.markRead('d');
    expect(count.unread()).toBe(3);

    hoi.mockReturnValue(of(4)); // máy chủ chưa commit lệnh thứ hai
    a.next();
    a.complete();
    expect(count.unread()).toBe(3);
    expect(count.arrivals()).toBe(0);
    expect(hoi).toHaveBeenCalledTimes(1);

    hoi.mockReturnValue(of(3));
    b.next();
    b.complete();
    expect(count.unread()).toBe(3);
    expect(count.arrivals()).toBe(0);
    expect(hoi).toHaveBeenCalledTimes(2);
    count.stop();
  });

  it('component chủ bị huỷ thì lượt tải đang bay bị huỷ', () => {
    const phat = new Subject<PagedList<Notification>>();
    service.list.mockReturnValueOnce(phat);
    store.load();
    expect(phat.observed).toBe(true);

    TestBed.resetTestingModule();
    expect(phat.observed).toBe(false);
  });

  it('markRead() lỗi API thường: khôi phục dòng và số cũ, hiện qua HienLoiThaoTac kèm status và body', () => {
    store.load();
    const e = loi('CORE.SYSTEM.OOPS', 400);
    service.markRead.mockReturnValueOnce(throwError(() => e));
    store.markRead('a');
    expect(store.items()[0].read).toBe(false);
    expect(count.unread()).toBe(3);
    expect(hienLoi.hien).toHaveBeenCalledExactlyOnceWith(expect.any(String), 400, e.body);
  });

  it('markRead() lỗi không phải API (hết thời gian chờ): khôi phục dòng, hiện qua HienLoiThaoTac với status 0', () => {
    store.load();
    service.markRead.mockReturnValueOnce(throwError(() => new Error('x')));
    store.markRead('a');
    expect(store.items()[0].read).toBe(false);
    expect(hienLoi.hien).toHaveBeenCalledExactlyOnceWith(expect.any(String), 0, null);
  });

  it('markRead() lỗi sau khi markAllRead đã chạy: không khôi phục dòng và số về trước lệnh "tất cả"', () => {
    const hoi = vi.fn(() => of(5));
    (service as unknown as { unreadCount: typeof hoi }).unreadCount = hoi;
    count.start(() => true); // số 5
    const a = new Subject<void>();
    service.markRead.mockReturnValueOnce(a);
    service.list.mockReturnValueOnce(of(trang([n('a'), n('d')])));
    store.load();
    store.markRead('a'); // đang bay, badge 4
    store.markAllRead(); // mọi dòng hết chấm, badge 0; lệnh "tất cả" thành công ngay
    expect(count.unread()).toBe(0);
    expect(hoi).toHaveBeenCalledTimes(1); // refresh sau "tất cả" bị bỏ qua vì lệnh của dòng a còn bay

    hoi.mockReturnValue(of(0));
    a.error(new Error('timeout'));
    expect(store.items().every((x) => x.read)).toBe(true);
    expect(count.unread()).toBe(0);
    expect(count.arrivals()).toBe(0);
    expect(hoi).toHaveBeenCalledTimes(2); // lệnh ghi cuối xong thì lấy số thật từ máy chủ
    expect(hienLoi.hien).toHaveBeenCalledOnce();
    count.stop();
  });

  it('markRead() gặp CORE.NOTIFICATION.NOT_FOUND: dòng biến im lặng, không toast', () => {
    store.load();
    service.markRead.mockReturnValueOnce(throwError(() => loi('CORE.NOTIFICATION.NOT_FOUND')));
    store.markRead('a');
    expect(store.items().map((x) => x.id)).toEqual(['b']);
    expect(store.total()).toBe(1);
    expect(hienLoi.hien).not.toHaveBeenCalled();
  });

  it('markAllRead() lạc quan; ở bộ lọc "Chưa đọc" danh sách thành rỗng ngay', () => {
    store.load({ filter: 'unread' });
    store.markAllRead();
    expect(store.items()).toEqual([]);
    expect(store.total()).toBe(0);
    expect(service.markAllRead).toHaveBeenCalledOnce();
    expect(store.markingAll()).toBe(false);
  });

  it('markAllRead() ở "Tất cả": mọi dòng hết chấm, badge về 0', () => {
    store.load();
    const cho = new Subject<void>();
    service.markAllRead.mockReturnValueOnce(cho as Observable<void>);
    store.markAllRead();
    expect(store.markingAll()).toBe(true);
    expect(store.items().every((x) => x.read)).toBe(true);
    expect(count.unread()).toBe(0);
    store.markAllRead();
    expect(service.markAllRead).toHaveBeenCalledOnce();
  });

  it('markAllRead() lỗi: khôi phục dòng, số cũ và hiện lỗi qua HienLoiThaoTac', () => {
    store.load();
    service.markAllRead.mockReturnValueOnce(throwError(() => loi('CORE.SYSTEM.OOPS', 400)));
    store.markAllRead();
    expect(store.items()[0].read).toBe(false);
    expect(count.unread()).toBe(3);
    expect(store.markingAll()).toBe(false);
    expect(hienLoi.hien).toHaveBeenCalledOnce();
  });
});
