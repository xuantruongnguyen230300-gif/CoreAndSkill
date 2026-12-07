import { Component, LOCALE_ID, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of, throwError } from 'rxjs';

import { TrangChuPage } from '../../../../../platform/trang-chu/pages/trang-chu/trang-chu.page';
import { thayDuongNapBieuDo } from '../../../../../shared/components/chart/chart.testing';
import type { HomeOverview, OverdueTask } from '../../models/home.model';
import { HomeService } from '../../services/home.service';
import { HomeDashboardPage } from './home-dashboard.page';

@Component({ selector: 'app-trang-chu', template: 'TRANG-CHAO-CORE' })
class TrangChaoGia {}

class DichGia extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({
      nongNghiep: {
        trangChu: {
          title: 'Trang chủ',
          description: 'Tình hình sản xuất.',
          stat: {
            seasons: 'Mùa vụ đang chạy',
            overdueTasks: 'Công việc quá hạn',
            pendingTasks: 'Công việc chờ duyệt',
            pendingRequisitions: 'Yêu cầu cấp phát chờ phê duyệt',
            pendingReceipts: 'Phiếu nhập chờ kho nhận duyệt',
            households: 'Nông hộ đang hoạt động',
            plotArea: 'Tổng diện tích vườn',
            householdsNote: '{{count}} nhóm sản xuất',
            areaUnit: 'ha',
          },
          tasksChart: { title: 'Công việc theo trạng thái', subtitle: 'Hôm nay', summary: 'x' },
          seasonsChart: { title: 'Mùa vụ theo trạng thái', subtitle: 'Hôm nay', summary: 'x' },
          diaryChart: { title: 'Nhật ký dịch bệnh 12 tháng', subtitle: 'Theo tháng', summary: 'x' },
          overdue: {
            title: 'Công việc quá hạn nhiều nhất',
            subtitle: 'Theo số ngày quá hạn',
            viewAll: 'Xem tất cả',
            col: {
              task: 'Công việc',
              season: 'Mùa vụ',
              plot: 'Vườn',
              dueDate: 'Ngày',
              daysOver: 'Quá hạn',
            },
          },
          empty: {
            chart: 'Chưa có dữ liệu để vẽ biểu đồ.',
            overdue: 'Không có công việc quá hạn.',
          },
          error: { block: 'Không tải được số liệu của khối này.' },
        },
        tasks: {
          status: {
            todo: 'Chưa thực hiện',
            pending: 'Chờ duyệt',
            rework: 'Làm lại',
            overdue: 'Quá hạn',
            done: 'Hoàn thành',
          },
        },
        seasons: {
          status: {
            created: 'Khởi tạo',
            running: 'Trong mùa vụ',
            completed: 'Hoàn thành',
            cancelled: 'Đã huỷ',
          },
        },
      },
      chung: { thuLai: 'Thử lại' },
    });
  }
}

const NULLS: HomeOverview = {
  asOf: '2026-11-28',
  seasonsRunning: null,
  overdueTasks: null,
  pendingTasks: null,
  pendingRequisitions: null,
  pendingProduceReceipts: null,
  households: null,
  plotAreaHa: null,
  tasksByStatus: null,
  seasonsByStatus: null,
  diaryMonths: null,
  topOverdueTasks: null,
};

const TASK = (n: number): OverdueTask => ({
  id: `t${n}`,
  name: `Việc ${n}`,
  seasonName: 'Tía tô vụ xuân',
  plotName: 'Vườn A',
  householdName: 'Nguyễn Thị Xuân',
  plannedEndDate: '2026-11-20',
  daysOverdue: 20 - n,
});

const FULL: HomeOverview = {
  asOf: '2026-11-28',
  seasonsRunning: 4,
  overdueTasks: 3,
  pendingTasks: 5,
  pendingRequisitions: 1,
  pendingProduceReceipts: 2,
  households: { active: 12, productionGroups: 3 },
  plotAreaHa: 8.5,
  tasksByStatus: { notStarted: 10, pending: 5, rework: 1, overdue: 3, completed: 20 },
  seasonsByStatus: { created: 1, inSeason: 4, completed: 2, cancelled: 0 },
  diaryMonths: Array.from({ length: 12 }, (_, i) => ({
    month: `2026-${String(i + 1).padStart(2, '0')}-01`,
    count: i === 0 ? 3 : 0,
  })),
  topOverdueTasks: [TASK(1), TASK(2)],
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

describe('HomeDashboardPage — dashboard đơn vị (Screens/79)', () => {
  afterEach(() => thayDuongNapBieuDo());

  let overview: ReturnType<typeof vi.fn>;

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
        { provide: HomeService, useValue: { overview } },
      ],
    });
    // Trang chào của Core kéo cả khung ứng dụng — ở đây chỉ kiểm việc CHỌN, nên thay bằng phần tử giả cùng selector.
    TestBed.overrideComponent(HomeDashboardPage, {
      remove: { imports: [TrangChuPage] },
      add: { imports: [TrangChaoGia] },
    });
    const fixture = TestBed.createComponent(HomeDashboardPage);
    const ve = async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      TestBed.tick();
      fixture.detectChanges();
    };
    await ve();
    return { fixture, root: fixture.nativeElement as HTMLElement, ve };
  }

  beforeEach(() => {
    overview = vi.fn().mockReturnValue(of(FULL));
  });

  const nhanThe = (root: HTMLElement) =>
    Array.from(root.querySelectorAll('app-home-stat-cards core-card')).map((c) =>
      c.querySelector('.core-card__title')!.textContent!.trim(),
    );

  it('mở trang: MỘT lời gọi cho cả trang, không tham số (không chọn tháng) — bảy thẻ, ba biểu đồ, một bảng (TC-US-02)', async () => {
    const { root } = await dung();
    expect(overview).toHaveBeenCalledTimes(1);
    expect(overview).toHaveBeenCalledWith();
    expect(nhanThe(root)).toEqual([
      'Mùa vụ đang chạy',
      'Công việc quá hạn',
      'Công việc chờ duyệt',
      'Yêu cầu cấp phát chờ phê duyệt',
      'Phiếu nhập chờ kho nhận duyệt',
      'Nông hộ đang hoạt động',
      'Tổng diện tích vườn',
    ]);
    expect(root.querySelectorAll('app-home-chart-card')).toHaveLength(3);
    expect(root.querySelector('app-home-overdue-block')).not.toBeNull();
    // TC-AC-02.11: không bộ lọc thời gian, không chọn tháng.
    expect(root.querySelector('core-page-header button, core-page-header input')).toBeNull();
  });

  it('giá trị thẻ: số đã định dạng, diện tích kèm đơn vị, nông hộ kèm số nhóm (TC-AC-02.3, 02.4)', async () => {
    const { root } = await dung();
    const gia = Array.from(root.querySelectorAll('app-home-stat-cards core-stat')).map((s) =>
      s.querySelector('.core-stat__value')!.textContent!.replace(/\s+/g, ' ').trim(),
    );
    expect(gia).toEqual(['4', '3', '5', '1', '2', '12', '8,5 ha']);
    expect(root.textContent).toContain('3 nhóm sản xuất');
  });

  it('thẻ có đích là một liên kết: công việc quá hạn tới danh sách công việc lọc Quá hạn (TC-AC-02.10)', async () => {
    const { root } = await dung();
    const lienKet = root.querySelectorAll<HTMLAnchorElement>(
      'app-home-stat-cards core-card .core-card__title a',
    );
    expect(lienKet[1].getAttribute('href')).toBe('/nong-nghiep/tasks?status=overdue');
    expect(lienKet[0].getAttribute('href')).toBe('/nong-nghiep/seasons?status=IN_SEASON');
  });

  it('bảng quá hạn: hiện đúng số dòng và liên kết "Xem tất cả" sang danh sách lọc Quá hạn (TC-AC-02.7)', async () => {
    const { root } = await dung();
    expect(
      root.querySelectorAll('app-home-overdue-block tbody tr, app-home-overdue-block [role="row"]')
        .length,
    ).toBeGreaterThanOrEqual(2);
    const xemTatCa = root.querySelector<HTMLAnchorElement>('app-home-overdue-block a[href]');
    expect(xemTatCa?.textContent).toContain('Xem tất cả');
    expect(xemTatCa?.getAttribute('href')).toBe('/nong-nghiep/tasks?status=overdue');
  });

  it('chỉ có quyền Mùa vụ: chỉ thẻ 1 và biểu đồ 9, không khối nào của công việc, cấp phát… (TC-AC-02.8)', async () => {
    overview.mockReturnValue(
      of({ ...NULLS, seasonsRunning: 4, seasonsByStatus: FULL.seasonsByStatus }),
    );
    const { root } = await dung();
    expect(nhanThe(root)).toEqual(['Mùa vụ đang chạy']);
    expect(root.querySelectorAll('app-home-chart-card')).toHaveLength(1);
    expect(root.querySelector('.core-card__title')!.textContent).toContain('Mùa vụ');
    expect(root.querySelector('app-home-overdue-block')).toBeNull();
    expect(root.textContent).not.toContain('Trang chào');
  });

  it('chưa có dữ liệu: thẻ 0, biểu đồ rỗng có câu "chưa có dữ liệu", bảng rỗng không liên kết, không lỗi (TC-AC-02.9)', async () => {
    overview.mockReturnValue(
      of({
        ...FULL,
        seasonsRunning: 0,
        overdueTasks: 0,
        pendingTasks: 0,
        pendingRequisitions: 0,
        pendingProduceReceipts: 0,
        households: { active: 0, productionGroups: 0 },
        plotAreaHa: 0,
        tasksByStatus: { notStarted: 0, pending: 0, rework: 0, overdue: 0, completed: 0 },
        seasonsByStatus: { created: 0, inSeason: 0, completed: 0, cancelled: 0 },
        diaryMonths: FULL.diaryMonths!.map((m) => ({ ...m, count: 0 })),
        topOverdueTasks: [],
      }),
    );
    const { root } = await dung();
    const so = Array.from(
      root.querySelectorAll('app-home-stat-cards core-stat .core-stat__value'),
    ).map((s) => s.textContent!.replace(/\s+/g, ' ').trim());
    expect(so.slice(0, 6)).toEqual(['0', '0', '0', '0', '0', '0']);
    expect(root.querySelectorAll('app-home-chart-card core-card[data-state="empty"]')).toHaveLength(
      3,
    );
    expect(root.textContent).toContain('Chưa có dữ liệu để vẽ biểu đồ.');
    expect(root.textContent).toContain('Không có công việc quá hạn.');
    expect(root.querySelector('app-home-overdue-block a[href]')).toBeNull();
    expect(root.querySelector('core-card[data-state="error"]')).toBeNull();
  });

  it('không khối nào vẽ được (thiếu quyền mọi nguồn): trang chào của Core thay trọn nội dung (TC-AC-01.2)', async () => {
    overview.mockReturnValue(of(NULLS));
    const { root } = await dung();
    expect(root.querySelector('app-trang-chu')).not.toBeNull();
    expect(root.querySelector('core-page-header')).toBeNull();
    expect(root.querySelector('app-home-stat-cards')).toBeNull();
  });

  it('lỗi tải: một khung lỗi kèm "Thử lại"; bấm thì tải lại cả lô và hiện số', async () => {
    overview.mockReturnValueOnce(throwError(() => new Error('mạng')));
    const { root, ve } = await dung();
    expect(root.querySelector('core-card[data-state="error"]')).not.toBeNull();
    expect(root.textContent).toContain('Không tải được số liệu của khối này.');
    expect(root.querySelector('app-home-stat-cards')).toBeNull();

    root.querySelector<HTMLButtonElement>('core-card[data-state="error"] button')!.click();
    await ve();

    expect(overview).toHaveBeenCalledTimes(2);
    expect(root.querySelector('core-card[data-state="error"]')).toBeNull();
    expect(nhanThe(root)).toHaveLength(7);
  });
});
