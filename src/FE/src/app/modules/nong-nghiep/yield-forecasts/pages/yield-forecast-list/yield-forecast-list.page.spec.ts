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
import { nongNghiepPermission } from '../../../shared/models/nong-nghiep-resources';
import { HouseholdScopeStore } from '../../../shared/state/household-scope.store';
import type {
  YieldPeriod,
  YieldSeasonStatus,
  YieldStatus,
  YieldSummary,
} from '../../models/yield-forecast.model';
import { YieldForecastsService } from '../../services/yield-forecasts.service';
import { YieldForecastListPage } from './yield-forecast-list.page';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const period = (
  id: string,
  status: YieldStatus,
  seasonStatus: YieldSeasonStatus = 'running',
  forecast: number | null = null,
): YieldPeriod => ({
  id,
  name: `Kỳ ${id}`,
  seasonId: 's1',
  seasonName: 'Tía tô vụ xuân',
  seasonStatus,
  productionGroupId: 'g1',
  productionGroupName: 'Nhóm 1',
  cycle: 'month',
  startDate: '2027-05-01',
  endDate: '2027-05-31',
  status,
  forecast,
  householdCount: 0,
  unit: 'kg',
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v1',
  cropSpeciesName: null,
  cropVarietyName: null,
  mainProductName: null,
  processName: null,
  standard: null,
  expectedYield: null,
  expectedYieldUnit: null,
});

const SUMMARY: YieldSummary = {
  periodCount: 4,
  householdCount: 12,
  expectedYield: null,
  expectedYieldUnit: null,
  currentForecast: 8.2,
  currentForecastUnit: 'tan',
  hasMultipleUnits: true,
};

const P = (a: 'read' | 'create' | 'update' | 'report' | 'close'): string =>
  nongNghiepPermission('yield-forecasts', a);

/** Màn Dự báo sản lượng dựng bằng DOM thật: chỉ service, quyền và phạm vi nông hộ là giả. */
describe('YieldForecastListPage — spec màn 59, mục Danh sách kỳ dự báo', () => {
  let fixture: ComponentFixture<YieldForecastListPage>;
  let api: { list: Mock; summary: Mock; get: Mock };
  const scoped = signal(false);
  const rows = [
    period('A', 'upcoming'),
    period('B', 'running', 'running', 2500),
    period('C', 'closed'),
    period('D', 'running', 'completed'),
  ];

  async function ve(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }

  async function dung(quyen: readonly string[]): Promise<void> {
    api = {
      list: vi
        .fn()
        .mockReturnValue(of({ items: rows, page: 1, pageSize: 20, totalCount: rows.length })),
      summary: vi.fn().mockReturnValue(of(SUMMARY)),
      get: vi.fn(),
    };
    await TestBed.configureTestingModule({
      imports: [YieldForecastListPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideBenHienLoiGhiLai(),
        { provide: YieldForecastsService, useValue: api },
        { provide: AuthService, useValue: { coQuyen: (k: string) => quyen.includes(k) } },
        {
          provide: HouseholdScopeStore,
          useValue: { scoped, scope: signal(null), householdActive: signal(true) },
        },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(YieldForecastListPage);
    await ve();
    await vi.waitFor(async () => {
      await ve();
      expect(text()).toContain('Kỳ A');
    });
  }

  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const text = (): string => root().textContent ?? '';
  const labels = (prefix: string): string[] =>
    Array.from(root().querySelectorAll(`[aria-label^="${prefix}"]`)).map(
      (b) => b.getAttribute('aria-label') ?? '',
    );

  beforeEach(() => scoped.set(false));

  it('lưới: tên là liên kết sang chi tiết, ngày dd/MM/yyyy, nhãn trạng thái theo C3, sắp xếp mặc định ngày bắt đầu giảm dần', async () => {
    await dung([P('read')]);
    expect(root().querySelector('a.yield-list__link')?.getAttribute('href')).toBe(
      '/nong-nghiep/yield-forecasts/A',
    );
    for (const s of ['upcoming', 'running', 'closed']) {
      expect(text()).toContain(`nongNghiep.yieldForecasts.status.${s}`);
    }
    expect(text()).toContain('01/05/2027');
    expect(root().querySelector('th[data-col="startDate"]')?.getAttribute('aria-sort')).toBe(
      'descending',
    );
    expect(text()).toMatch(/2[.,]500/);
  });

  it('dải tổng: bốn thẻ; sản lượng dự kiến khác đơn vị thì "-" kèm "Nhiều đơn vị tính"', async () => {
    await dung([P('read')]);
    expect(api.summary).toHaveBeenCalled();
    expect(root().querySelectorAll('app-summary-strip core-stat')).toHaveLength(4);
    expect(text()).toContain('nongNghiep.chung.tong.nhieuDonVi');
    expect(text()).toMatch(/8[.,]2/);
  });

  it('chỉ có quyền Xem: không nút Thêm kỳ, không cột hành động', async () => {
    await dung([P('read')]);
    expect(text()).not.toContain('nongNghiep.yieldForecasts.action.add');
    expect(labels('nongNghiep.yieldForecasts.row.')).toEqual([]);
  });

  it('Sửa… và Đóng kỳ… chỉ khi kỳ chưa Đã đóng và mùa vụ còn mở; không có Xoá', async () => {
    await dung([P('read'), P('update'), P('close')]);
    // A (chưa diễn ra) và B (đang diễn ra) được; C đã đóng, D thuộc mùa vụ đã hoàn thành thì không.
    expect(labels('nongNghiep.yieldForecasts.row.editLabel')).toHaveLength(2);
    expect(labels('nongNghiep.yieldForecasts.row.closeLabel')).toHaveLength(2);
    expect(text()).not.toContain('nongNghiep.chung.hanhDong.xoa');
  });

  it('tài khoản liên kết nông hộ: không Thêm kỳ, Sửa kỳ, Đóng kỳ dù vai trò có đủ quyền; có chip chỉ đọc (C8)', async () => {
    scoped.set(true);
    await dung([P('read'), P('create'), P('update'), P('close'), P('report')]);
    expect(labels('nongNghiep.yieldForecasts.row.')).toEqual([]);
    expect(text()).not.toContain('nongNghiep.yieldForecasts.action.add');
    expect(text()).toContain('nongNghiep.chung.phamVi.nongHoCuaToi');
  });

  it('có quyền Thêm kỳ: nút chính ở Toolbar', async () => {
    await dung([P('read'), P('create')]);
    expect(text()).toContain('nongNghiep.yieldForecasts.action.add');
  });
});
