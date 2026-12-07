import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';
import type { Mock } from 'vitest';

import { AuthService } from '../../../../../core/auth/auth.service';
import { provideBenHienLoiGhiLai } from '../../../../../core/hien-loi/ben-hien-loi.testing';
import {
  catalogPermissions,
  nongNghiepPermission,
} from '../../../shared/models/nong-nghiep-resources';
import { HouseholdScopeStore } from '../../../shared/state/household-scope.store';
import type { Season, SeasonStatus, SeasonSummary } from '../../models/season.model';
import { SeasonsService } from '../../services/seasons.service';
import { SeasonListPage } from './season-list.page';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const season = (id: string, status: SeasonStatus, extra: Partial<Season> = {}): Season => ({
  id,
  productionGroupId: 'g1',
  productionGroupName: 'Nhóm SX Rau tía tô',
  productionGroupActive: true,
  name: `Mùa vụ ${id}`,
  field: 'crop',
  cropSpeciesId: 'c1',
  cropSpeciesName: 'Tía tô',
  cropVarietyId: null,
  cropVarietyName: null,
  cropVarietyActive: null,
  provinceCode: null,
  provinceName: null,
  seasonType: null,
  mainProductId: null,
  mainProductName: null,
  mainProductActive: null,
  processId: 'p1',
  processName: 'Quy trình tía tô',
  processStatus: 'active',
  processVersionNo: 1,
  standard: 'VIETGAP',
  regulationId: null,
  regulationName: null,
  regulationActive: null,
  startDate: '2027-03-01',
  expectedEndDate: '2027-06-30',
  harvestFrom: '2027-05-15',
  harvestTo: '2027-06-20',
  lastLaunchDate: '2027-03-10',
  note: null,
  status,
  launchedAt: null,
  cancelReason: null,
  householdCount: 2,
  plotCount: 3,
  areaHa: 2.5,
  expectedYield: null,
  yieldUnit: null,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v1',
  plots: [],
  history: [],
  taskCount: 0,
  requiredTasksOpen: 0,
  productionPlanId: null,
  costPlanId: null,
  ...extra,
});

const SUMMARY: SeasonSummary = {
  seasonCount: 4,
  householdCount: 8,
  areaHa: 10.5,
  expectedYield: null,
  yieldUnit: null,
  hasMultipleYieldUnits: true,
};

const P = catalogPermissions('seasons');
const LAUNCH = nongNghiepPermission('seasons', 'launch');
const TRANSITION = nongNghiepPermission('seasons', 'transition');

/** Màn Mùa vụ dựng bằng DOM thật: lưới, dải tổng, lọc, hộp là mã thật; chỉ service, quyền và phạm vi nông hộ là giả. */
describe('SeasonListPage — spec màn 55, mục Danh sách mùa vụ', () => {
  let fixture: ComponentFixture<SeasonListPage>;
  let api: { list: Mock; summary: Mock };
  const scoped = signal(false);
  const rows = [
    season('A', 'created'),
    season('B', 'running', { expectedYield: 37.5, yieldUnit: 'tan' }),
    season('C', 'completed'),
    season('D', 'cancelled'),
  ];

  async function ve(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }

  async function dung(quyen: readonly string[], trang: Season[] = rows): Promise<void> {
    api = {
      list: vi
        .fn()
        .mockReturnValue(of({ items: trang, page: 1, pageSize: 20, totalCount: trang.length })),
      summary: vi.fn().mockReturnValue(of(SUMMARY)),
    };
    await TestBed.configureTestingModule({
      imports: [SeasonListPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideBenHienLoiGhiLai(),
        { provide: SeasonsService, useValue: api },
        { provide: AuthService, useValue: { coQuyen: (k: string) => quyen.includes(k) } },
        { provide: HouseholdScopeStore, useValue: { scoped, scope: signal(null) } },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(SeasonListPage);
    await ve();
    await vi.waitFor(async () => {
      await ve();
      expect(text()).toContain('Mùa vụ A');
    });
  }

  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const text = (): string => root().textContent ?? '';
  const labels = (prefix: string): string[] =>
    Array.from(root().querySelectorAll(`[aria-label^="${prefix}"]`)).map(
      (b) => b.getAttribute('aria-label') ?? '',
    );

  beforeEach(() => scoped.set(false));

  it('lưới hiện dòng: tên là liên kết sang chi tiết (không nút show), nhãn trạng thái theo C3, ngày dd/MM/yyyy', async () => {
    await dung([P.read]);
    const link = root().querySelector('a.season-list__link');
    expect(link?.getAttribute('href')).toBe('/nong-nghiep/seasons/A');
    for (const status of ['created', 'running', 'completed', 'cancelled']) {
      expect(text()).toContain(`nongNghiep.seasons.status.${status}`);
    }
    expect(text()).toContain('01/03/2027');
    expect(text()).toContain('30/06/2027');
    // Sản lượng dự kiến: số kèm đơn vị khi có, "—" khi chưa có.
    expect(text()).toMatch(/37[.,]5/);
  });

  it('chưa chọn cột sắp xếp: gửi Ngày bắt đầu giảm dần — lưới đọc đúng chiều đó', async () => {
    await dung([P.read]);
    const startDate = root().querySelector('th[data-col="startDate"]');
    expect(api.list).toHaveBeenCalled();
    expect(startDate?.getAttribute('aria-sort')).toBe('descending');
  });

  it('dải tổng: bốn thẻ số do máy chủ tính; sản lượng khác đơn vị thì "-" kèm "Nhiều đơn vị tính" (C2)', async () => {
    await dung([P.read]);
    expect(api.summary).toHaveBeenCalled();
    const group = root().querySelector('app-summary-strip core-card[role="group"]');
    expect(group).not.toBeNull();
    expect(root().querySelectorAll('app-summary-strip core-stat')).toHaveLength(4);
    expect(text()).toContain('nongNghiep.seasons.stat.seasons');
    expect(text()).toContain('nongNghiep.chung.tong.nhieuDonVi');
    expect(text()).toMatch(/10[.,]5/);
  });

  it('chỉ có quyền Xem: không nút Thêm mới, không cột hành động (CH-BR-08)', async () => {
    await dung([P.read]);
    expect(text()).not.toContain('nongNghiep.seasons.action.add');
    expect(labels('nongNghiep.seasons.row.')).toEqual([]);
  });

  it('cột hành động có ngữ cảnh: Sửa… chỉ ở Khởi tạo và Trong mùa vụ; menu `…` chỉ ở hai trạng thái đó; không có Xoá', async () => {
    await dung([P.read, P.update, LAUNCH, TRANSITION]);
    expect(labels('nongNghiep.seasons.row.editLabel')).toHaveLength(2);
    expect(labels('nongNghiep.seasons.row.moreLabel')).toHaveLength(2);
    expect(text()).not.toContain('nongNghiep.seasons.row.delete');
  });

  it('mỗi nút một khoá: chỉ có Khởi chạy thì dòng Trong mùa vụ không có menu `…`', async () => {
    await dung([P.read, LAUNCH]);
    expect(labels('nongNghiep.seasons.row.editLabel')).toEqual([]);
    expect(labels('nongNghiep.seasons.row.moreLabel')).toEqual([
      'nongNghiep.seasons.row.moreLabel',
    ]);
  });

  it('tài khoản liên kết nông hộ chỉ đọc dù vai trò có đủ quyền: không Thêm, Sửa, menu; có chip chỉ đọc (C8)', async () => {
    scoped.set(true);
    await dung([P.read, P.create, P.update, LAUNCH, TRANSITION]);
    expect(labels('nongNghiep.seasons.row.')).toEqual([]);
    expect(text()).not.toContain('nongNghiep.seasons.action.add');
    expect(text()).toContain('nongNghiep.chung.phamVi.nongHoCuaToi');
  });

  it('có quyền Thêm: nút Thêm mới ở Toolbar', async () => {
    await dung([P.read, P.create]);
    expect(text()).toContain('nongNghiep.seasons.action.add');
  });
});
