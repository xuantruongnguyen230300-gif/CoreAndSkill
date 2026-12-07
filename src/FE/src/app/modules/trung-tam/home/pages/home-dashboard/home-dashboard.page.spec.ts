import { LOCALE_ID, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of, throwError } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { thayDuongNapBieuDo } from '../../../../../shared/components/chart/chart.testing';
import { coreTodayIso } from '../../../../../shared/components/calendar/public-api';
import { RECEIVABLE_PERMISSION } from '../../../receivables/models/receivable-permissions';
import type { HomeDebtor, HomeOverview } from '../../models/home.model';
import { HomeService } from '../../services/home.service';
import { currentMonth, shiftMonth } from '../../state/home-month';
import { HomeDashboardPage } from './home-dashboard.page';

class DichGia extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({
      trungTam: {
        trangChu: {
          title: 'Trang chủ',
          month: {
            label: 'Chọn tháng',
            prev: 'Tháng trước',
            next: 'Tháng sau',
            current: 'Tháng {{thang}}',
            announce: 'Đang xem tháng {{thang}}.',
          },
          stat: {
            paid: 'Đã thu',
            receivable: 'Phải thu',
            debt: 'Còn nợ',
            studying: 'Học sinh đang học',
            attendance: 'Tỉ lệ đi học',
            moneyFull: '{{soTien}} đồng',
            vsPrev: 'so với tháng trước',
            debtVsPrev: 'so với số hôm nay của tháng trước',
            studyingNote: 'Số hiện tại, không đổi theo tháng chọn',
            deltaPoints: '{{diem}} điểm phần trăm',
            noData: 'Chưa có dữ liệu',
          },
          debt: { title: 'Học sinh còn nợ nhiều nhất', viewAll: 'Xem tất cả' },
          error: { block: 'Không tải được số liệu của khối này.' },
        },
      },
      chung: {
        thuLai: 'Thử lại',
        dinhDang: { soGon: { nghin: 'nghìn', trieu: 'triệu', trieuNgan: 'tr', ty: 'tỷ' } },
      },
    });
  }
}

const THANG = (month: string, paid: number, rate: number | null) => ({
  month,
  receivableAmount: 10_000_000,
  receivablePaid: paid,
  receivableRemaining: 10_000_000 - paid,
  attendancePresent: 0,
  attendanceTotal: rate === null ? 0 : 100,
  attendanceRate: rate,
});

function tongQuan(month: string): HomeOverview {
  return {
    month,
    studyingStudents: 100,
    months: [THANG(shiftMonth(month, -1), 6_000_000, 0.85), THANG(month, 7_500_000, 0.9)],
    paidBySubject: [{ subjectId: 's1', subjectName: 'Toán', paid: 7_500_000 }],
    topClassesByPaid: [
      {
        classId: 'c1',
        className: 'Toán 9A',
        subjectId: 's1',
        subjectName: 'Toán',
        paid: 2_000_000,
      },
    ],
    subjects: [{ subjectId: 's1', subjectName: 'Toán' }],
  };
}

const NO: HomeDebtor = {
  studentId: 'h1',
  studentName: 'Nguyễn Văn An',
  classCount: 1,
  className: 'Toán 9A',
  oldestMonth: '2026-09-01',
  monthCount: 2,
  remaining: 1_400_000,
};

/** Bộ vẽ giả: không nạp ECharts thật, không vẽ — chỉ kiểm việc nối trang vào `core-chart`. */
function napGia(): void {
  thayDuongNapBieuDo(async () => ({
    create: () => ({
      setOption: () => undefined,
      resize: () => undefined,
      dispose: () => undefined,
    }),
  }));
}

describe('HomeDashboardPage — trang chủ doanh thu (Screens/43)', () => {
  afterEach(() => thayDuongNapBieuDo());

  const quyen = signal<ReadonlySet<string>>(new Set());
  let overview: ReturnType<typeof vi.fn>;
  let topDebtors: ReturnType<typeof vi.fn>;

  async function dung() {
    napGia();
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: LOCALE_ID, useValue: 'vi' },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(DichGia),
        }),
        { provide: AuthService, useValue: { coQuyen: (ma: string) => quyen().has(ma) } },
        { provide: HomeService, useValue: { overview, topDebtors } },
      ],
    });
    const fixture = TestBed.createComponent(HomeDashboardPage);
    const ve = async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      TestBed.tick();
      fixture.detectChanges();
    };
    await ve();
    const root = fixture.nativeElement as HTMLElement;
    return { fixture, root, ve };
  }

  beforeEach(() => {
    quyen.set(new Set());
    overview = vi.fn().mockImplementation((m: string) => of(tongQuan(m)));
    topDebtors = vi.fn().mockReturnValue(of([NO]));
  });

  const nhan = (root: HTMLElement) =>
    Array.from(root.querySelectorAll<HTMLElement>('core-stat')).map((s) =>
      s.querySelector('.core-stat__label')!.textContent!.trim(),
    );

  it('mở trang: tải tháng hiện tại MỘT lần cho cả năm thẻ và bốn biểu đồ — một lời gọi, một nguồn (TC-AC-02.1, TC-BR-02)', async () => {
    const { root } = await dung();
    expect(overview).toHaveBeenCalledTimes(1);
    expect(overview).toHaveBeenCalledWith(currentMonth(coreTodayIso()));
    expect(nhan(root)).toEqual([
      'Đã thu',
      'Phải thu',
      'Còn nợ',
      'Học sinh đang học',
      'Tỉ lệ đi học',
    ]);
    expect(root.querySelectorAll('app-home-chart-card')).toHaveLength(4);
  });

  it('thẻ Đã thu: số rút gọn, số đủ đồng ở chữ ẩn, tăng 25% so với tháng trước (TC-AC-01.1, 03.1)', async () => {
    const { root } = await dung();
    const the = root.querySelector('core-stat')!;
    expect(
      the
        .querySelector('.core-stat__figure [aria-hidden="true"]')!
        .textContent!.replace(/\s+/g, ' ')
        .trim(),
    ).toBe('7,5 triệu ₫');
    expect(the.querySelector('.core-stat__figure .core-visually-hidden')!.textContent!.trim()).toBe(
      '7.500.000 đồng',
    );
    expect(the.querySelector('.core-stat__delta')!.textContent).toContain('25%');
    expect(the.querySelector('.core-stat__delta')!.getAttribute('data-tone')).toBe('positive');
  });

  it('thẻ Học sinh đang học: số hiện tại kèm chú thích, KHÔNG biến động (TC-AC-01.6, 03.5)', async () => {
    const { root } = await dung();
    const the = root.querySelectorAll('core-stat')[3]!;
    expect(the.querySelector('.core-stat__value')!.textContent!.trim()).toBe('100');
    expect(the.querySelector('.core-stat__caption')!.textContent).toContain('Số hiện tại');
    expect(the.querySelector('.core-stat__delta core-icon')).toBeNull();
  });

  it('thiếu quyền công nợ: KHÔNG khối nợ, KHÔNG gọi API nợ, mọi khối khác vẫn hiện (TC-AC-06.8, 07.9)', async () => {
    const { root } = await dung();
    expect(root.querySelector('app-home-debt-block')).toBeNull();
    expect(topDebtors).not.toHaveBeenCalled();
    expect(root.querySelectorAll('core-stat')).toHaveLength(5);
  });

  it('có quyền xem công nợ: gọi API nợ MỘT lần và hiện khối (TC-AC-07.12)', async () => {
    quyen.set(new Set([RECEIVABLE_PERMISSION.read]));
    const { root } = await dung();
    expect(topDebtors).toHaveBeenCalledTimes(1);
    expect(root.querySelector('app-home-debt-block')).not.toBeNull();
    expect(root.querySelector('app-home-debt-block h2')!.textContent!.trim()).toBe(
      'Học sinh còn nợ nhiều nhất',
    );
  });

  it('mất quyền công nợ giữa phiên: khối nợ biến mất, thẻ và biểu đồ còn nguyên', async () => {
    quyen.set(new Set([RECEIVABLE_PERMISSION.read]));
    const { root, ve } = await dung();
    expect(root.querySelector('app-home-debt-block')).not.toBeNull();

    quyen.set(new Set());
    await ve();

    expect(root.querySelector('app-home-debt-block')).toBeNull();
    expect(root.querySelectorAll('core-stat')).toHaveLength(5);
  });

  it('bấm "Tháng trước": tải đúng tháng trước; bảng nợ (cộng dồn mọi tháng) KHÔNG tải lại (TC-AC-02.2, TC-BR-03)', async () => {
    quyen.set(new Set([RECEIVABLE_PERMISSION.read]));
    const { root, ve } = await dung();
    overview.mockClear();
    topDebtors.mockClear();

    root.querySelector<HTMLButtonElement>('button[aria-label="Tháng trước"]')!.click();
    await ve();

    expect(overview).toHaveBeenCalledTimes(1);
    expect(overview).toHaveBeenCalledWith(shiftMonth(currentMonth(coreTodayIso()), -1));
    expect(topDebtors).not.toHaveBeenCalled();
    expect(root.querySelector('.home-month__label')!.textContent).toContain(
      shiftMonth(currentMonth(coreTodayIso()), -1).slice(5, 7),
    );
  });

  it('đọc tháng đang xem sau mỗi lần đổi tháng ở vùng aria-live', async () => {
    const { root, ve } = await dung();
    const vung = root.querySelector('p.core-visually-hidden[aria-live="polite"]')!;
    const truoc = vung.textContent;
    root.querySelector<HTMLButtonElement>('button[aria-label="Tháng trước"]')!.click();
    await ve();
    expect(vung.textContent).not.toBe(truoc);
    expect(vung.textContent).toContain('Đang xem tháng');
  });

  it('lỗi tải: các khối hiện câu lỗi của khối kèm "Thử lại"; bấm thì tải lại đúng tháng đang chọn (TC lỗi theo khối)', async () => {
    overview.mockReturnValueOnce(throwError(() => new Error('mạng')));
    const { root, ve } = await dung();
    const loi = root.querySelectorAll('core-card[data-state="error"]');
    expect(loi.length).toBeGreaterThanOrEqual(9);
    expect(root.textContent).toContain('Không tải được số liệu của khối này.');

    overview.mockClear();
    root.querySelector<HTMLButtonElement>('core-card[data-state="error"] button')!.click();
    await ve();

    expect(overview).toHaveBeenCalledTimes(1);
    expect(overview).toHaveBeenCalledWith(currentMonth(coreTodayIso()));
    expect(root.querySelectorAll('core-card[data-state="error"]')).toHaveLength(0);
  });
});
