import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { MAN_TU_HIEN_LOI, NEN_IM_LANG } from '../../../core/http/api-result.model';
import { NotificationsService } from './notifications.service';

const envelope = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

describe('NotificationsService', () => {
  let service: NotificationsService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(NotificationsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('list() gửi page, pageSize; "chưa đọc" thêm unreadOnly; map readAt thành cờ read', () => {
    let kq: unknown;
    service.list(2, 10, 'unread').subscribe((r) => (kq = r));
    const req = http.expectOne((r) => r.url === '/core/notifications');
    expect(req.request.params.get('page')).toBe('2');
    expect(req.request.params.get('pageSize')).toBe('10');
    expect(req.request.params.get('unreadOnly')).toBe('true');
    req.flush(
      envelope({
        items: [
          {
            id: 'a',
            code: 'core.user.locked',
            params: { UserName: 'an' },
            createdAt: 't1',
            readAt: null,
          },
          { id: 'b', code: 'x', params: null, createdAt: 't2', readAt: 't3' },
        ],
        page: 2,
        pageSize: 10,
        totalCount: 12,
      }),
    );
    expect(kq).toStrictEqual({
      page: 2,
      pageSize: 10,
      totalCount: 12,
      items: [
        {
          id: 'a',
          code: 'core.user.locked',
          params: { UserName: 'an' },
          createdAt: 't1',
          read: false,
        },
        { id: 'b', code: 'x', params: {}, createdAt: 't2', read: true },
      ],
    });
  });

  it('list() bộ lọc "tất cả" không gửi unreadOnly', () => {
    service.list(1, 20, 'all').subscribe();
    const req = http.expectOne((r) => r.url === '/core/notifications');
    expect(req.request.params.has('unreadOnly')).toBe(false);
    req.flush(envelope({ items: [], page: 1, pageSize: 20, totalCount: 0 }));
  });

  // Lỗi tải danh sách đi kênh của interceptor (fe-api-client §2.2); hai lệnh đánh dấu tự hiện lỗi nên giữ cờ.
  it('list() không mang MAN_TU_HIEN_LOI; markRead() và markAllRead() vẫn mang', () => {
    service.list(1, 20, 'all').subscribe();
    const ds = http.expectOne((r) => r.url === '/core/notifications');
    expect(ds.request.context.get(MAN_TU_HIEN_LOI)).toBe(false);
    ds.flush(envelope({ items: [], page: 1, pageSize: 20, totalCount: 0 }));

    service.markRead('abc').subscribe();
    const mot = http.expectOne('/core/notifications/abc/read');
    expect(mot.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    mot.flush(envelope(null));

    service.markAllRead().subscribe();
    const tatCa = http.expectOne('/core/notifications/read-all');
    expect(tatCa.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    tatCa.flush(envelope(null));
  });

  it('unreadCount() đọc số nguyên và mang cờ hỏi nền', () => {
    let kq = -1;
    service.unreadCount().subscribe((n) => (kq = n));
    const req = http.expectOne('/core/notifications/unread-count');
    expect(req.request.context.get(NEN_IM_LANG)).toBe(true);
    req.flush(envelope(7));
    expect(kq).toBe(7);
  });

  it('markRead() và markAllRead() là PUT, lệnh ghi không mang cờ hỏi nền', () => {
    service.markRead('abc').subscribe();
    const mot = http.expectOne('/core/notifications/abc/read');
    expect(mot.request.method).toBe('PUT');
    expect(mot.request.context.get(NEN_IM_LANG)).toBe(false);
    mot.flush(envelope(null));

    service.markAllRead().subscribe();
    const tatCa = http.expectOne('/core/notifications/read-all');
    expect(tatCa.request.method).toBe('PUT');
    tatCa.flush(envelope(null));
  });
});
