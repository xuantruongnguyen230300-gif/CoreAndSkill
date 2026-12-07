import { Component, LOCALE_ID, provideZonelessChangeDetection, signal } from '@angular/core';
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
import { TrangChuPage } from '../../../../../platform/trang-chu/pages/trang-chu/trang-chu.page';
import type { FarmerHome } from '../../models/home.model';
import { HomeService } from '../../services/home.service';
import { HomeFarmerPage } from './home-farmer.page';

@Component({ selector: 'app-trang-chu', template: 'TRANG-CHAO-CORE' })
class TrangChaoGia {}

class DichGia extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({
      nongNghiep: {
        trangChu: {
          title: 'Trang chủ',
          overdue: { viewAll: 'Xem tất cả' },
          error: { block: 'Không tải được số liệu của khối này.' },
          farmer: {
            scope: 'Số liệu của nông hộ {{household}}.',
            noGroup: 'Chưa thuộc nhóm nào',
            stat: {
              plots: 'Vườn của tôi',
              seasons: 'Mùa vụ tôi tham gia',
              todoTasks: 'Công việc cần làm',
              overdueTasks: 'Công việc quá hạn',
              pendingRequisitions: 'Yêu cầu cấp phát đang chờ',
              plotsNote: '{{ha}} ha',
            },
            todo: {
              title: 'Việc cần làm của tôi',
              col: { task: 'Công việc', plot: 'Vườn', dueDate: 'Ngày', status: 'Trạng thái' },
            },
            empty: {
              todo: 'Bạn chưa có việc nào cần làm.',
              assess: 'Chưa có kết quả kiểm tra nào.',
            },
            shortcut: { profile: 'Hồ sơ nông hộ của tôi', diary: 'Nhật ký dịch bệnh' },
            assess: {
              title: 'Kết quả kiểm tra gần nhất',
              col: { plan: 'Kế hoạch', date: 'Ngày', score: 'Điểm (%)', result: 'Kết quả' },
              result: { passed: 'Đạt', failed: 'Không đạt' },
            },
          },
        },
        tasks: { status: { todo: 'Chưa thực hiện', rework: 'Làm lại', overdue: 'Quá hạn' } },
        households: { mine: { inactiveNotice: 'Hộ đang Ngừng hoạt động.' } },
      },
      chung: { thuLai: 'Thử lại' },
    });
  }
}

const HOME: FarmerHome = {
  asOf: '2026-11-28',
  household: {
    id: 'h1',
    name: 'Nguyễn Thị Xuân',
    isActive: true,
    productionGroupName: 'Nhóm lúa Phước Lý',
  },
  plots: { count: 1, areaHa: 1.9 },
  seasonsParticipating: 1,
  todoTasks: 2,
  overdueTasks: 1,
  pendingRequisitions: 0,
  todoList: [
    {
      id: 't1',
      name: 'Bón phân',
      seasonName: 'Tía tô vụ xuân',
      plotName: 'Vườn A',
      plannedEndDate: '2026-11-20',
      status: 'overdue',
    },
    {
      id: 't2',
      name: 'Tỉa cành',
      seasonName: 'Tía tô vụ xuân',
      plotName: 'Vườn A',
      plannedEndDate: '2026-12-01',
      status: 'todo',
    },
  ],
  recentAssessments: [
    {
      id: 'a1',
      controlPlanId: 'cp1',
      controlPlanName: 'Kiểm tra vệ sinh vườn quý 4',
      completedAt: '2026-11-25T03:12:00+00:00',
      scorePercent: 82.5,
      passed: true,
    },
  ],
};

describe('HomeFarmerPage — trang của tài khoản Nông hộ (Screens/79, TC-US-03)', () => {
  const quyen = signal<ReadonlySet<string>>(new Set());
  let farmer: ReturnType<typeof vi.fn>;

  async function dung() {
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
        { provide: HomeService, useValue: { farmer } },
      ],
    });
    TestBed.overrideComponent(HomeFarmerPage, {
      remove: { imports: [TrangChuPage] },
      add: { imports: [TrangChaoGia] },
    });
    const fixture = TestBed.createComponent(HomeFarmerPage);
    const unlinked = vi.fn();
    fixture.componentInstance.unlinked.subscribe(unlinked);
    const ve = async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      TestBed.tick();
      fixture.detectChanges();
    };
    await ve();
    return { fixture, root: fixture.nativeElement as HTMLElement, ve, unlinked };
  }

  beforeEach(() => {
    quyen.set(new Set(['nong-nghiep.households.read', 'nong-nghiep.disease-diaries.read']));
    farmer = vi.fn().mockReturnValue(of(HOME));
  });

  const nhanThe = (root: HTMLElement) =>
    Array.from(root.querySelectorAll('app-home-stat-cards core-card')).map((c) =>
      c.querySelector('.core-card__title')!.textContent!.trim(),
    );

  it('mở trang: MỘT lời gọi; năm thẻ của hộ, KHÔNG biểu đồ; bảng việc cần làm, lối tắt, kết quả kiểm tra (TC-AC-03.1)', async () => {
    const { root } = await dung();
    expect(farmer).toHaveBeenCalledTimes(1);
    expect(nhanThe(root)).toEqual([
      'Vườn của tôi',
      'Mùa vụ tôi tham gia',
      'Công việc cần làm',
      'Công việc quá hạn',
      'Yêu cầu cấp phát đang chờ',
    ]);
    expect(root.querySelector('core-chart, app-home-chart-card')).toBeNull();
    expect(root.querySelector('app-home-todo-block h2')!.textContent).toContain(
      'Việc cần làm của tôi',
    );
    expect(root.querySelector('app-home-assess-block')).not.toBeNull();
    expect(root.textContent).toContain('1,9 ha');
  });

  it('mô tả đầu trang: tên nông hộ · nhóm sản xuất; bị loại khỏi nhóm thì "Chưa thuộc nhóm nào" và số vườn vẫn hiện (TC-AC-03.5)', async () => {
    const { root } = await dung();
    expect(root.querySelector('core-page-header')!.textContent).toContain(
      'Số liệu của nông hộ Nguyễn Thị Xuân. · Nhóm lúa Phước Lý',
    );
  });

  it('hộ bị Loại bỏ khỏi nhóm: mô tả ghi "Chưa thuộc nhóm nào", thẻ vườn của hộ vẫn hiện (TC-AC-03.5)', async () => {
    farmer.mockReturnValue(
      of({ ...HOME, household: { ...HOME.household, productionGroupName: null } }),
    );
    const { root } = await dung();
    expect(root.querySelector('core-page-header')!.textContent).toContain('Chưa thuộc nhóm nào');
    expect(nhanThe(root)).toContain('Vườn của tôi');
  });

  it('hộ Ngừng hoạt động: cảnh báo "chưa tạo được chứng từ mới" (TC-AC-03.6)', async () => {
    farmer.mockReturnValue(of({ ...HOME, household: { ...HOME.household, isActive: false } }));
    const { root } = await dung();
    expect(root.querySelector('core-alert')!.textContent).toContain('Ngừng hoạt động');
  });

  it('hộ đang hoạt động: không có cảnh báo', async () => {
    const { root } = await dung();
    expect(root.querySelector('core-alert')).toBeNull();
  });

  it('bảng việc cần làm: giữ thứ tự máy chủ (quá hạn lên đầu), trạng thái là nhãn chữ (TC-AC-03.2)', async () => {
    const { root } = await dung();
    const tags = Array.from(root.querySelectorAll('app-home-todo-block core-tag')).map((t) =>
      t.textContent!.trim(),
    );
    expect(tags).toEqual(['Quá hạn', 'Chưa thực hiện']);
  });

  it('không có quyền Xem công việc: không thẻ công việc, không bảng việc cần làm (TC-AC-03.3)', async () => {
    farmer.mockReturnValue(of({ ...HOME, todoTasks: null, overdueTasks: null, todoList: null }));
    const { root } = await dung();
    expect(nhanThe(root)).toEqual([
      'Vườn của tôi',
      'Mùa vụ tôi tham gia',
      'Yêu cầu cấp phát đang chờ',
    ]);
    expect(root.querySelector('app-home-todo-block')).toBeNull();
  });

  it('vai trò Nông hộ gợi ý không có quyền Xem kết quả đánh giá: KHÔNG khối Kết quả kiểm tra gần nhất (TC-AC-03.4)', async () => {
    farmer.mockReturnValue(of({ ...HOME, recentAssessments: null }));
    const { root } = await dung();
    expect(root.querySelector('app-home-assess-block')).toBeNull();
    expect(root.textContent).not.toContain('Kết quả kiểm tra gần nhất');
  });

  it('kết quả kiểm tra: kế hoạch là liên kết sang phiếu chỉ đọc, kết quả là nhãn chữ, không hành động khắc phục (DG-AC-03.2, 03.3)', async () => {
    const { root } = await dung();
    const lienKet = root.querySelector<HTMLAnchorElement>('app-home-assess-block a[href]')!;
    expect(lienKet.textContent).toContain('Kiểm tra vệ sinh vườn quý 4');
    expect(lienKet.getAttribute('href')).toBe('/nong-nghiep/control-plans/cp1/assessments/a1');
    expect(root.querySelector('app-home-assess-block core-tag')!.textContent).toContain('Đạt');
    expect(root.querySelector('app-home-assess-block button:not([data-key])')).toBeNull();
    expect(
      root.querySelector('app-home-assess-block td, app-home-assess-block [role="cell"]')!
        .textContent,
    ).toBeTruthy();
  });

  it('lối tắt chỉ vẽ khi có quyền Xem tài nguyên đích; không cái nào có thì không vẽ cả khối', async () => {
    const { root } = await dung();
    const hrefs = Array.from(
      root.querySelectorAll<HTMLAnchorElement>('core-card a[coreButton]'),
    ).map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual(['/nong-nghiep/households/h1', '/nong-nghiep/disease-diaries']);
  });

  it('chỉ có quyền Xem nhật ký: một lối tắt', async () => {
    quyen.set(new Set(['nong-nghiep.disease-diaries.read']));
    const { root } = await dung();
    const hrefs = Array.from(
      root.querySelectorAll<HTMLAnchorElement>('core-card a[coreButton]'),
    ).map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual(['/nong-nghiep/disease-diaries']);
  });

  it('không khối nào vẽ được: trang chào của Core (TC-AC-03.7)', async () => {
    quyen.set(new Set());
    farmer.mockReturnValue(
      of({
        ...HOME,
        plots: null,
        seasonsParticipating: null,
        todoTasks: null,
        overdueTasks: null,
        pendingRequisitions: null,
        todoList: null,
        recentAssessments: null,
      }),
    );
    const { root } = await dung();
    expect(root.querySelector('app-trang-chu')).not.toBeNull();
    expect(root.querySelector('core-page-header')).toBeNull();
  });

  it('không còn liên kết nông hộ (data null): phát unlinked để nơi chọn trang dựng dashboard đơn vị (CH-BR-13)', async () => {
    farmer.mockReturnValue(of(null));
    const { unlinked } = await dung();
    expect(unlinked).toHaveBeenCalledTimes(1);
  });

  it('hồ sơ không đọc được: EmptyState lỗi thay cả trang kèm "Thử lại"; bấm thì tải lại và hiện số', async () => {
    farmer.mockReturnValueOnce(throwError(() => new Error('mạng')));
    const { root, ve } = await dung();
    expect(root.querySelector('core-empty-state')).not.toBeNull();
    expect(root.querySelector('app-home-stat-cards')).toBeNull();

    root.querySelector<HTMLButtonElement>('core-empty-state button')!.click();
    await ve();

    expect(farmer).toHaveBeenCalledTimes(2);
    expect(root.querySelector('core-empty-state[variant="error"]')).toBeNull();
    expect(nhanThe(root)).toHaveLength(5);
  });
});
