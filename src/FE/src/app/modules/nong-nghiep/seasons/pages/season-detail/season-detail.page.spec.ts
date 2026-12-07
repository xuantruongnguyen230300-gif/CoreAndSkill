import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of, throwError } from 'rxjs';
import type { Mock } from 'vitest';

import { ApiFailure, ApiFailureError } from '../../../../../core/http/api-result.model';
import { AuthService } from '../../../../../core/auth/auth.service';
import { provideBenHienLoiGhiLai } from '../../../../../core/hien-loi/ben-hien-loi.testing';
import type { PlotChoice } from '../../../shared/models/plot-choice.model';
import { nongNghiepPermission } from '../../../shared/models/nong-nghiep-resources';
import { HouseholdScopeStore } from '../../../shared/state/household-scope.store';
import type { Season, SeasonStatus } from '../../models/season.model';
import { SeasonsService } from '../../services/seasons.service';
import { SeasonDetailPage } from './season-detail.page';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const PLOT: PlotChoice = {
  plotId: 'pl1',
  plotCode: 'NH-0001.001',
  plotName: 'Vườn trước nhà',
  areaHa: 1,
  address: {
    provinceCode: '80',
    provinceName: 'Tỉnh Tây Ninh',
    wardCode: '28165',
    wardName: 'Xã Phước Lý',
    detail: 'Ấp Trong',
    inCatalog: true,
  },
  householdId: 'h1',
  householdCode: 'NH-0001',
  householdName: 'Nguyễn Thị Xuân',
  selectable: true,
  reason: null,
  heldBySeasonName: null,
  heldByEndDate: null,
};

const season = (status: SeasonStatus, extra: Partial<Season> = {}): Season => ({
  id: 's1',
  productionGroupId: 'g1',
  productionGroupName: 'Nhóm SX Rau tía tô',
  productionGroupActive: true,
  name: 'Tía tô vụ xuân',
  field: 'crop',
  cropSpeciesId: 'c1',
  cropSpeciesName: 'Tía tô',
  cropVarietyId: null,
  cropVarietyName: null,
  cropVarietyActive: null,
  provinceCode: null,
  provinceName: null,
  seasonType: 'main',
  mainProductId: null,
  mainProductName: null,
  mainProductActive: null,
  processId: 'p1',
  processName: 'Quy trình tía tô',
  processStatus: 'active',
  processVersionNo: 2,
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
  expectedYield: 37.5,
  yieldUnit: 'tan',
  createdAt: null,
  createdBy: 'quantri',
  updatedAt: null,
  updatedBy: null,
  version: 'v1',
  plots: [PLOT],
  history: [{ status: 'created', at: '2027-02-20T08:20:11+00:00', reason: null }],
  taskCount: 0,
  requiredTasksOpen: 0,
  productionPlanId: 'kh1',
  costPlanId: 'cp1',
  ...extra,
});

const perm = (a: 'read' | 'update' | 'launch' | 'transition' | 'assign'): string =>
  nongNghiepPermission('seasons', a);

describe('SeasonDetailPage — spec màn 55, mục Chi tiết mùa vụ', () => {
  let fixture: ComponentFixture<SeasonDetailPage>;
  const get: Mock = vi.fn();
  const scoped = signal(false);

  async function dung(
    quyen: readonly string[],
    s: Season = season('created'),
    tab: string | null = null,
  ): Promise<void> {
    get.mockReturnValue(of(s));
    await TestBed.configureTestingModule({
      imports: [SeasonDetailPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideBenHienLoiGhiLai(),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ id: 's1' }),
              queryParamMap: convertToParamMap(tab ? { tab } : {}),
            },
            queryParamMap: of(convertToParamMap(tab ? { tab } : {})),
          },
        },
        { provide: SeasonsService, useValue: { get } },
        { provide: AuthService, useValue: { coQuyen: (k: string) => quyen.includes(k) } },
        { provide: HouseholdScopeStore, useValue: { scoped, scope: signal(null) } },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(SeasonDetailPage);
    await vi.waitFor(async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      TestBed.tick();
      expect(text()).toContain('Tía tô vụ xuân');
    });
  }

  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const text = (): string => root().textContent ?? '';
  const buttons = (): string[] =>
    Array.from(
      root().querySelectorAll(
        'core-page-header [corePageActions] a, core-page-header [corePageActions] button',
      ),
    ).map((b) => (b.textContent ?? '').trim() || (b.getAttribute('aria-label') ?? ''));

  beforeEach(() => scoped.set(false));

  it('bốn thẻ số do máy chủ tính; Tổng quan có năm thẻ thông tin và lịch sử trạng thái', async () => {
    await dung([perm('read')]);
    expect(root().querySelectorAll('core-grid core-stat')).toHaveLength(4);
    expect(text()).toContain('nongNghiep.seasons.detail.stat.households');
    expect(text()).toContain('nongNghiep.seasons.detail.card.history');
    expect(text()).toContain('nongNghiep.seasons.detail.history.created');
    expect(text()).toContain('01/03/2027');
    expect(text()).toMatch(/37[.,]5/);
  });

  it('chỉ có quyền Xem: không nút nào ở PageHeader', async () => {
    await dung([perm('read')]);
    expect(buttons()).toEqual([]);
  });

  it('Khởi tạo: Khởi chạy… (chính), Sửa…, menu Huỷ; không Hoàn thành, không Xoá', async () => {
    await dung([perm('read'), perm('update'), perm('launch'), perm('transition')]);
    const b = buttons();
    expect(b).toContain('nongNghiep.seasons.detail.action.launch');
    expect(b).toContain('nongNghiep.seasons.detail.action.edit');
    expect(b).toContain('nongNghiep.seasons.detail.action.more');
    expect(b).not.toContain('nongNghiep.seasons.detail.action.complete');
    expect(text()).not.toContain('nongNghiep.seasons.detail.action.delete');
  });

  it('Trong mùa vụ: Hoàn thành… thay cho Khởi chạy…; Sửa… vẫn có', async () => {
    await dung(
      [perm('read'), perm('update'), perm('launch'), perm('transition')],
      season('running'),
    );
    const b = buttons();
    expect(b).toContain('nongNghiep.seasons.detail.action.complete');
    expect(b).toContain('nongNghiep.seasons.detail.action.edit');
    expect(b).not.toContain('nongNghiep.seasons.detail.action.launch');
  });

  it('Hoàn thành hay Đã huỷ: không nút nào; mùa vụ đã huỷ có dải cảnh báo kèm lý do', async () => {
    await dung(
      [perm('read'), perm('update'), perm('launch'), perm('transition')],
      season('cancelled', { cancelReason: 'Mất mùa do úng' }),
    );
    expect(buttons()).toEqual([]);
    expect(root().querySelector('core-alert[data-tone="warning"]')).not.toBeNull();
    expect(text()).toContain('nongNghiep.seasons.detail.cancelledNoticeReason');
  });

  it('tài khoản liên kết nông hộ: không nút nào dù vai trò có đủ quyền (MV-AC-06.8)', async () => {
    scoped.set(true);
    await dung([perm('read'), perm('update'), perm('launch'), perm('transition'), perm('assign')]);
    expect(buttons()).toEqual([]);
  });

  it('thẻ Liên quan: liên kết tới kế hoạch chỉ khi có quyền Xem của chính kế hoạch đó và mùa vụ đã sinh kế hoạch', async () => {
    await dung([perm('read'), nongNghiepPermission('production-plans', 'read')]);
    const links = Array.from(root().querySelectorAll('a')).map((a) => a.getAttribute('href'));
    expect(links).toContain('/nong-nghiep/production-plans/kh1');
    expect(links).not.toContain('/nong-nghiep/cost-plans/cp1');
  });

  it('tab Nông hộ và vườn (?tab=plots): lưới vườn của mùa vụ; Khởi tạo có quyền Gán vườn thì có nút "Chọn vườn…"', async () => {
    await dung([perm('read'), perm('assign')], season('created'), 'plots');
    expect(text()).toContain('Vườn trước nhà');
    expect(text()).toContain('Nguyễn Thị Xuân');
    expect(text()).toContain('nongNghiep.seasons.form.plots.choose');
  });

  it('tab Nông hộ và vườn: mùa vụ Trong mùa vụ không đổi vườn nữa — không nút "Chọn vườn…"', async () => {
    await dung([perm('read'), perm('assign')], season('running'), 'plots');
    expect(text()).toContain('Vườn trước nhà');
    expect(text()).not.toContain('nongNghiep.seasons.form.plots.choose');
  });

  it('không còn tồn tại (hay mùa vụ không có vườn của hộ): EmptyState, không thẻ số, không nút', async () => {
    const body: ApiFailure = {
      success: false,
      data: null,
      error: {
        code: 'NONGNGHIEP.SEASON.NOT_FOUND',
        type: 'NotFound',
        message: 'x',
        messageParams: null,
        fieldErrors: null,
      },
      traceId: 't',
    };
    get.mockReturnValue(throwError(() => new ApiFailureError(body, 404)));
    await TestBed.configureTestingModule({
      imports: [SeasonDetailPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideBenHienLoiGhiLai(),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ id: 's1' }),
              queryParamMap: convertToParamMap({}),
            },
            queryParamMap: of(convertToParamMap({})),
          },
        },
        { provide: SeasonsService, useValue: { get } },
        { provide: AuthService, useValue: { coQuyen: () => true } },
        { provide: HouseholdScopeStore, useValue: { scoped, scope: signal(null) } },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(SeasonDetailPage);
    await vi.waitFor(async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      TestBed.tick();
      expect(text()).toContain('nongNghiep.seasons.detail.notFound');
    });
    expect(root().querySelectorAll('core-stat')).toHaveLength(0);
    expect(buttons()).toEqual([]);
  });
});
