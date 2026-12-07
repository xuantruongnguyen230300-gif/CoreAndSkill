import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';

import type { HomeOverview } from '../models/home.model';
import { HomeService } from '../services/home.service';
import { HomeOverviewStore } from './home-overview.store';
import { currentMonth, shiftMonth } from './home-month';

function overview(month: string, paid: number): HomeOverview {
  return {
    month,
    studyingStudents: 100,
    months: [
      {
        month,
        receivableAmount: paid,
        receivablePaid: paid,
        receivableRemaining: 0,
        attendancePresent: 0,
        attendanceTotal: 0,
        attendanceRate: null,
      },
    ],
    paidBySubject: [],
    topClassesByPaid: [],
    subjects: [],
  };
}

describe('HomeOverviewStore', () => {
  let overviewCall: ReturnType<typeof vi.fn>;
  let store: HomeOverviewStore;
  let nay: string;

  beforeEach(() => {
    overviewCall = vi.fn().mockImplementation((m: string) => of(overview(m, 1)));
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        HomeOverviewStore,
        { provide: HomeService, useValue: { overview: overviewCall } },
      ],
    });
    store = TestBed.inject(HomeOverviewStore);
    nay = currentMonth(store.today);
  });

  it('mở trang: tháng đang chọn là tháng hiện tại, chưa có số, đang chờ lần đầu (TC-AC-02.1)', () => {
    expect(store.month()).toBe(nay);
    expect(store.view()).toBe('loading');
    expect(store.overview()).toBeNull();
  });

  it('load(): gọi đúng tháng đang chọn, rồi ready với số của tháng đó', () => {
    store.load();
    expect(overviewCall).toHaveBeenCalledWith(nay);
    expect(store.view()).toBe('ready');
    expect(store.overview()?.month).toBe(nay);
    expect(store.busy()).toBe(false);
  });

  it('prev(): nhãn tháng đổi NGAY, các khối giữ số cũ (busy) tới khi số mới về, rồi đổi cùng lúc', () => {
    store.load();
    const sau = new Subject<HomeOverview>();
    overviewCall.mockReturnValueOnce(sau);
    store.prev();
    expect(store.month()).toBe(shiftMonth(nay, -1));
    expect(store.view()).toBe('ready');
    expect(store.busy()).toBe(true);
    expect(store.overview()?.month).toBe(nay);
    sau.next(overview(shiftMonth(nay, -1), 2));
    expect(store.busy()).toBe(false);
    expect(store.overview()?.month).toBe(shiftMonth(nay, -1));
  });

  it('bấm tháng liên tiếp: chỉ kết quả của tháng CUỐI được áp, kết quả tháng đã bỏ về muộn bị bỏ (TC-AC-02.2)', () => {
    store.load();
    const cham = new Subject<HomeOverview>();
    const nhanh = new Subject<HomeOverview>();
    overviewCall.mockReturnValueOnce(cham).mockReturnValueOnce(nhanh);
    store.prev();
    store.prev();
    expect(store.month()).toBe(shiftMonth(nay, -2));
    nhanh.next(overview(shiftMonth(nay, -2), 3));
    cham.next(overview(shiftMonth(nay, -1), 9));
    expect(store.overview()?.month).toBe(shiftMonth(nay, -2));
    expect(store.busy()).toBe(false);
  });

  it('tiến rồi lùi về đúng tháng cũ (TC-AC-02.5)', () => {
    store.load();
    store.prev();
    store.next();
    expect(store.month()).toBe(nay);
    expect(overviewCall).toHaveBeenLastCalledWith(nay);
  });

  it('tháng hiện tại: "Tháng sau" không đi tới tháng kế tiếp và không gọi API (TC-AC-02.4)', () => {
    store.load();
    overviewCall.mockClear();
    expect(store.canNext()).toBe(false);
    store.next();
    expect(store.month()).toBe(nay);
    expect(overviewCall).not.toHaveBeenCalled();
  });

  it('tháng cũ nhất: "Tháng trước" không đi tiếp (TC-AC-02.3)', () => {
    store.load();
    for (let i = 0; i < 24; i++) store.prev();
    expect(store.month()).toBe(shiftMonth(nay, -24));
    expect(store.canPrev()).toBe(false);
    overviewCall.mockClear();
    store.prev();
    expect(store.month()).toBe(shiftMonth(nay, -24));
    expect(overviewCall).not.toHaveBeenCalled();
  });

  it('lỗi khi đổi tháng: giữ tháng đang chọn, view là error; Thử lại tải đúng tháng đó', () => {
    store.load();
    overviewCall.mockReturnValueOnce(throwError(() => new Error('mạng')));
    store.prev();
    expect(store.month()).toBe(shiftMonth(nay, -1));
    expect(store.view()).toBe('error');
    expect(store.busy()).toBe(false);
    store.retry();
    expect(overviewCall).toHaveBeenLastCalledWith(shiftMonth(nay, -1));
    expect(store.view()).toBe('ready');
    expect(store.overview()?.month).toBe(shiftMonth(nay, -1));
  });

  it('lỗi lần đầu rồi Thử lại: về giữ chỗ trong lúc chờ, không làm luồng chết', () => {
    overviewCall.mockReturnValueOnce(throwError(() => new Error('mạng')));
    store.load();
    expect(store.view()).toBe('error');
    const sau = new Subject<HomeOverview>();
    overviewCall.mockReturnValueOnce(sau);
    store.retry();
    expect(store.view()).toBe('loading');
    sau.next(overview(nay, 5));
    expect(store.view()).toBe('ready');
  });
});
