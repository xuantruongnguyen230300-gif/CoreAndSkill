import { LiveAnnouncer } from '@angular/cdk/a11y';
import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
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
import { NotificationsStore } from '../../state/notifications.store';
import { NotificationBellPage } from './notification-bell.page';

class FakeLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({
      chung: { thuLai: 'Thử lại' },
      khuThongBao: {
        chuong: {
          nhan: 'Thông báo',
          nhanChuaDoc: 'Thông báo, {{count}} chưa đọc',
          moi: 'Bạn có {{count}} thông báo chưa đọc.',
        },
        panel: {
          tieuDe: 'Thông báo',
          danhDauTatCa: 'Đánh dấu tất cả đã đọc',
          loc: 'Lọc thông báo',
          tatCa: 'Tất cả',
          chuaDoc: 'Chưa đọc',
          xemTatCa: 'Xem tất cả',
          coMoi: 'Có thông báo mới.',
          taiLai: 'Tải lại',
          rong: 'Chưa có thông báo nào.',
          hetChuaDoc: 'Bạn đã đọc hết thông báo.',
          loi: 'Không tải được thông báo.',
        },
        dong: { chuaDoc: 'Chưa đọc' },
        mau: {
          khongRo: { tieuDe: 'Thông báo mới', noiDung: 'Bạn có một thông báo mới.' },
          'vi-du': {
            mau: { 'thong-bao': { tieuDe: '{{Title}}', noiDung: '{{Content}}' } },
          },
        },
      },
    });
  }
}

const tb = (id: string, over: Partial<Notification> = {}): Notification => ({
  id,
  code: 'vi-du.mau.thong-bao',
  params: { Title: `Tiêu đề ${id}`, Content: `Nội dung ${id}` },
  createdAt: '2026-11-28T03:00:00Z',
  read: false,
  ...over,
});

const trang = (items: Notification[]): PagedList<Notification> => ({
  items,
  page: 1,
  pageSize: 10,
  totalCount: items.length,
});

describe('NotificationBellPage — chuông thông báo', () => {
  let fixture: ComponentFixture<NotificationBellPage>;
  let service: {
    list: ReturnType<typeof vi.fn>;
    unreadCount: ReturnType<typeof vi.fn>;
    markRead: ReturnType<typeof vi.fn>;
    markAllRead: ReturnType<typeof vi.fn>;
  };

  let announce: ReturnType<typeof vi.fn>;

  async function dung(soChuaDoc: number): Promise<void> {
    announce = vi.fn(() => Promise.resolve());
    service = {
      list: vi.fn(() => of(trang([tb('a'), tb('b', { read: true })]))),
      unreadCount: vi.fn(() => of(soChuaDoc)),
      markRead: vi.fn(() => of(undefined)),
      markAllRead: vi.fn(() => of(undefined)),
    };
    await TestBed.configureTestingModule({
      animationsEnabled: true,
      imports: [NotificationBellPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: NotificationsService, useValue: service },
        { provide: ToastService, useValue: { canhBao: vi.fn() } },
        { provide: LiveAnnouncer, useValue: { announce } },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeLoader),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(NotificationBellPage);
    fixture.detectChanges();
    await fixture.whenStable();
  }

  const goc = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const nut = (): HTMLButtonElement => goc().querySelector('button.chuong__nut')!;
  const panel = (): HTMLElement | null => document.querySelector('.core-popover[role="dialog"]');

  async function mo(): Promise<HTMLElement> {
    nut().click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return panel()!;
  }

  afterEach(() => {
    if (panel()) nut().click();
    fixture.destroy();
  });

  it('hỏi số chưa đọc khi dựng; badge hiện số, tên truy cập nêu số, badge là trang trí', async () => {
    await dung(3);
    expect(service.unreadCount).toHaveBeenCalledTimes(1);
    const badge = goc().querySelector('core-badge')!;
    expect(badge.textContent).toContain('3');
    expect(badge.getAttribute('aria-hidden')).toBe('true');
    expect(nut().getAttribute('aria-label')).toBe('Thông báo, 3 chưa đọc');
    expect(nut().getAttribute('aria-haspopup')).toBe('dialog');
    expect(nut().getAttribute('aria-expanded')).toBe('false');
  });

  it('từ 100 hiện "99+"; 0 thì không vẽ badge và tên nút là "Thông báo"', async () => {
    await dung(100);
    expect(goc().querySelector('core-badge')?.textContent).toContain('99+');

    TestBed.resetTestingModule();
    await dung(0);
    expect(goc().querySelector('core-badge')).toBeNull();
    expect(nut().getAttribute('aria-label')).toBe('Thông báo');
  });

  it('chưa mở thì chưa tải danh sách; mở thì tải 10 dòng đầu, "tất cả"', async () => {
    await dung(2);
    expect(service.list).not.toHaveBeenCalled();
    const p = await mo();
    expect(service.list).toHaveBeenCalledWith(1, 10, 'all');
    expect(p.getAttribute('aria-labelledby')).toBeTruthy();
    expect(p.querySelectorAll('app-notification-row')).toHaveLength(2);
    expect(p.textContent).toContain('Tiêu đề a');
    expect(nut().getAttribute('aria-expanded')).toBe('true');
  });

  it('mở dòng chưa đọc → đánh dấu đã đọc, badge giảm; mở dòng khác không đóng dòng trước', async () => {
    await dung(2);
    const p = await mo();
    const dong = p.querySelectorAll<HTMLButtonElement>('app-notification-row button');
    service.unreadCount.mockReturnValue(of(1)); // máy chủ đếm lại sau khi đánh dấu
    dong[0].click();
    fixture.detectChanges();
    expect(service.markRead).toHaveBeenCalledWith('a');
    expect(goc().querySelector('core-badge')?.textContent).toContain('1');

    dong[1].click();
    fixture.detectChanges();
    expect(service.markRead).toHaveBeenCalledTimes(1);
    const mo2 = p.querySelectorAll('app-notification-row button[aria-expanded="true"]');
    expect(mo2).toHaveLength(2);
    expect(p.textContent).toContain('Nội dung a');
  });

  it('"Đánh dấu tất cả đã đọc" chỉ có khi còn chưa đọc và gọi read-all', async () => {
    await dung(2);
    const p = await mo();
    const btn = [...p.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Đánh dấu tất cả đã đọc'),
    )!;
    service.unreadCount.mockReturnValue(of(0));
    btn.click();
    fixture.detectChanges();
    expect(service.markAllRead).toHaveBeenCalledOnce();
    expect(goc().querySelector('core-badge')).toBeNull();
  });

  it('danh sách rỗng: hai câu khác nhau theo bộ lọc, không nút', async () => {
    await dung(0);
    service.list.mockReturnValue(of(trang([])));
    const p = await mo();
    expect(p.textContent).toContain('Chưa có thông báo nào.');
    expect(p.querySelector('core-empty-state button')).toBeNull();

    const chuaDoc = [...p.querySelectorAll<HTMLInputElement>('core-segmented input')].find(
      (i) => i.value === 'unread',
    )!;
    chuaDoc.click();
    fixture.detectChanges();
    expect(service.list).toHaveBeenLastCalledWith(1, 10, 'unread');
    expect(p.textContent).toContain('Bạn đã đọc hết thông báo.');
  });

  it('lỗi tải: EmptyState lỗi kèm "Thử lại" tải lại đúng truy vấn cũ', async () => {
    await dung(1);
    const phat = new Subject<PagedList<Notification>>();
    service.list.mockReturnValueOnce(phat);
    const p = await mo();
    phat.error(new Error('x'));
    fixture.detectChanges();
    expect(p.textContent).toContain('Không tải được thông báo.');
    const thuLai = [...p.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Thử lại'),
    )!;
    thuLai.click();
    fixture.detectChanges();
    expect(service.list).toHaveBeenCalledTimes(2);
  });

  it('có thông báo mới khi panel đang mở: dòng "Có thông báo mới" kèm "Tải lại", không tự chèn dòng', async () => {
    await dung(1);
    const p = await mo();
    expect(p.textContent).not.toContain('Có thông báo mới.');

    service.unreadCount.mockReturnValue(of(4));
    TestBed.inject(NotificationsStore).refresh();
    fixture.detectChanges();
    expect(p.querySelector('.panel__moi')?.textContent).toContain('Có thông báo mới.');
    expect(p.querySelectorAll('app-notification-row')).toHaveLength(2);
    expect(announce).toHaveBeenCalledWith('Bạn có 4 thông báo chưa đọc.', 'polite');

    const taiLai = p.querySelector<HTMLButtonElement>('.panel__moi button')!;
    taiLai.click();
    fixture.detectChanges();
    expect(service.list).toHaveBeenCalledTimes(2);
    expect(p.querySelector('.panel__moi')).toBeNull();
  });

  const coMoi = (p: HTMLElement): string | undefined =>
    p.querySelector('.panel__moi')?.textContent ?? undefined;

  it('đánh dấu một dòng đã đọc rồi số tăng lại bằng số cũ: vẫn hiện "Có thông báo mới"', async () => {
    await dung(2);
    const p = await mo();
    service.unreadCount.mockReturnValue(of(1));
    p.querySelector<HTMLButtonElement>('app-notification-row button')!.click();
    fixture.detectChanges();
    expect(coMoi(p)).toBeUndefined();

    service.unreadCount.mockReturnValue(of(2));
    TestBed.inject(NotificationsStore).refresh();
    fixture.detectChanges();
    expect(coMoi(p)).toContain('Có thông báo mới.');
  });

  it('"Đánh dấu tất cả" rồi có thông báo mới: hiện "Có thông báo mới"', async () => {
    await dung(2);
    const p = await mo();
    service.unreadCount.mockReturnValue(of(0));
    [...p.querySelectorAll('button')]
      .find((b) => b.textContent?.includes('Đánh dấu tất cả đã đọc'))!
      .click();
    fixture.detectChanges();
    expect(coMoi(p)).toBeUndefined();

    service.unreadCount.mockReturnValue(of(1));
    TestBed.inject(NotificationsStore).refresh();
    fixture.detectChanges();
    expect(coMoi(p)).toContain('Có thông báo mới.');
  });

  it('đọc lên cả khi câu trùng chữ lần trước: 4 → 5 → số lạc quan về 4 → máy chủ lại 5', async () => {
    await dung(4);
    const store = TestBed.inject(NotificationsStore);
    expect(announce).not.toHaveBeenCalled(); // lượt hỏi đầu không đọc

    service.unreadCount.mockReturnValue(of(5));
    store.refresh();
    fixture.detectChanges();
    expect(announce).toHaveBeenCalledTimes(1);
    expect(announce).toHaveBeenLastCalledWith('Bạn có 5 thông báo chưa đọc.', 'polite');

    store.adjust(-1); // mở một dòng: lạc quan về 4
    service.unreadCount.mockReturnValue(of(4)); // máy chủ đếm lại cũng 4
    store.refresh();
    fixture.detectChanges();
    expect(announce).toHaveBeenCalledTimes(1);

    service.unreadCount.mockReturnValue(of(5)); // có thông báo mới: lại đúng câu cũ
    store.refresh();
    fixture.detectChanges();
    expect(announce).toHaveBeenCalledTimes(2);
    expect(announce).toHaveBeenLastCalledWith('Bạn có 5 thông báo chưa đọc.', 'polite');
  });

  it('tab ẩn: bỏ lượt hỏi định kỳ, sự kiện chuyển sang ẩn không hỏi; tab hiện lại thì hỏi ngay', async () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    const state = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    try {
      await dung(1);
      expect(service.unreadCount).toHaveBeenCalledTimes(1);
      vi.advanceTimersByTime(180_000);
      document.dispatchEvent(new Event('visibilitychange'));
      expect(service.unreadCount).toHaveBeenCalledTimes(1);

      state.mockReturnValue('visible');
      document.dispatchEvent(new Event('visibilitychange'));
      expect(service.unreadCount).toHaveBeenCalledTimes(2);
      vi.advanceTimersByTime(60_000);
      expect(service.unreadCount).toHaveBeenCalledTimes(3);
    } finally {
      fixture?.destroy();
      state.mockRestore();
      vi.useRealTimers();
    }
  });

  it('huỷ chuông thì gỡ nghe tab và dừng hỏi', async () => {
    await dung(1);
    fixture.destroy();
    document.dispatchEvent(new Event('visibilitychange'));
    expect(service.unreadCount).toHaveBeenCalledTimes(1);
  });

  it('chân panel có liên kết "Xem tất cả" tới /thong-bao', async () => {
    await dung(1);
    const p = await mo();
    const a = [...p.querySelectorAll('a')].find((x) => x.textContent?.includes('Xem tất cả'))!;
    expect(a.getAttribute('href')).toBe('/thong-bao');
  });
});
