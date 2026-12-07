import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, Subject, of } from 'rxjs';

import { ToastService } from '../../../../core/toast/toast.service';
import type { PagedList } from '../../../../core/http/paged.model';
import type { Notification } from '../../models/notification.model';
import { NotificationsService } from '../../services/notifications.service';
import { NotificationsPage } from './notifications.page';

class FakeLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({
      khuThongBao: {
        trang: { tieuDe: 'Thông báo', rong: 'Chưa có thông báo nào.' },
        mau: {
          khongRo: { tieuDe: 'Thông báo mới', noiDung: 'Bạn có một thông báo mới.' },
          'vi-du': { mau: { 'thong-bao': { tieuDe: '{{Title}}', noiDung: '{{Content}}' } } },
        },
      },
    });
  }
}

const tb = (id: string): Notification => ({
  id,
  code: 'vi-du.mau.thong-bao',
  params: { Title: `Tiêu đề ${id}`, Content: `Nội dung ${id}` },
  createdAt: '2026-11-28T03:00:00Z',
  read: true,
});

const trang = (items: Notification[]): PagedList<Notification> => ({
  items,
  page: 1,
  pageSize: 20,
  totalCount: items.length,
});

describe('NotificationsPage — trang /thong-bao', () => {
  let fixture: ComponentFixture<NotificationsPage>;
  let phat: Subject<PagedList<Notification>>;
  let service: { list: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    phat = new Subject();
    service = { list: vi.fn(() => phat) };
    await TestBed.configureTestingModule({
      imports: [NotificationsPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        {
          provide: NotificationsService,
          useValue: {
            ...service,
            unreadCount: () => of(0),
            markRead: () => of(undefined),
            markAllRead: () => of(undefined),
          },
        },
        { provide: ToastService, useValue: { canhBao: vi.fn() } },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeLoader),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(NotificationsPage);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => fixture.destroy());

  const the = (): HTMLElement => (fixture.nativeElement as HTMLElement).querySelector('core-card')!;

  // Design/Screens/78, mục *Trang thông báo* → *Trạng thái*: lần tải đầu, thân thẻ ở `aria-busy`. Trạng thái đi qua
  // input `state` của Card — gắn `[attr.aria-busy]` thẳng lên host bị host binding của Card đè mất.
  it('lần tải đầu: thẻ danh sách mang aria-busy="true", không câu "chưa có" nào trong DOM', async () => {
    expect(the().getAttribute('aria-busy')).toBe('true');
    expect(the().getAttribute('data-state')).toBe('loading');
    expect(the().querySelector('core-empty-state')).toBeNull();

    phat.next(trang([tb('a'), tb('b')]));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(the().hasAttribute('aria-busy')).toBe(false);
    expect(the().querySelectorAll('app-notification-row')).toHaveLength(2);
  });

  it('các lần tải sau: giữ dòng cũ, làm mờ, thẻ không về loading', async () => {
    phat.next(trang([tb('a')]));
    fixture.detectChanges();
    await fixture.whenStable();

    service.list.mockReturnValueOnce(new Subject<PagedList<Notification>>());
    (fixture.componentInstance as unknown as { reload(): void }).reload();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(the().getAttribute('data-state')).toBe('ready');
    expect(the().querySelector('.trang__than--mo')).not.toBeNull();
    expect(the().querySelectorAll('app-notification-row')).toHaveLength(1);
  });

  // fe-architecture §2.8 luật 4: lệnh tải chỉ chạy khi một trong ba giá trị `filter`, `page`, `pageSize` đổi.
  it('điều hướng tới đúng tham số đang có (URL khác, ba giá trị giống) thì không phát request thứ hai', async () => {
    const router = TestBed.inject(Router);
    service.list.mockImplementation(() => of(trang([tb('a')])));
    service.list.mockClear();

    await router.navigate([], { queryParams: { page: '2' } });
    fixture.detectChanges();
    await fixture.whenStable();
    expect(service.list).toHaveBeenCalledTimes(1);
    expect(service.list).toHaveBeenLastCalledWith(2, 20, 'all');

    await router.navigate([], { queryParams: { page: '2', chuaDoc: 'false', khac: '1' } });
    fixture.detectChanges();
    await fixture.whenStable();
    expect(service.list).toHaveBeenCalledTimes(1);
  });

  it('trang vượt trang cuối: ghi page bằng trang cuối với replaceUrl, tổng đúng hai request', async () => {
    const router = TestBed.inject(Router);
    const dieuHuong = vi.spyOn(router, 'navigate');
    // 25 dòng, cỡ 20 → trang cuối là 2; trang 5 trả rỗng.
    service.list.mockImplementation((page: number) =>
      of(
        page <= 2
          ? { items: [tb('z')], page, pageSize: 20, totalCount: 25 }
          : { items: [], page, pageSize: 20, totalCount: 25 },
      ),
    );
    service.list.mockClear();

    await router.navigate([], { queryParams: { page: '5' } });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(service.list.mock.calls.map((c: unknown[]) => c[0])).toEqual([5, 2]);
    expect(dieuHuong).toHaveBeenLastCalledWith(
      [],
      expect.objectContaining({
        queryParams: { page: '2' },
        queryParamsHandling: 'merge',
        replaceUrl: true,
      }),
    );
    expect(router.url).toBe('/?page=2');
    expect(the().querySelectorAll('app-notification-row')).toHaveLength(1);
  });

  it('trang cuối là trang 1 thì page lên URL là null (gỡ tham số)', async () => {
    const router = TestBed.inject(Router);
    service.list.mockImplementation((page: number) =>
      of(
        page === 1
          ? { items: [tb('z')], page, pageSize: 20, totalCount: 5 }
          : { items: [], page, pageSize: 20, totalCount: 5 },
      ),
    );
    service.list.mockClear();

    await router.navigate([], { queryParams: { page: '3' } });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(service.list.mock.calls.map((c: unknown[]) => c[0])).toEqual([3, 1]);
    expect(router.url).toBe('/');
  });
});
