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
import { HouseholdScopeStore } from '../../../shared/state/household-scope.store';
import type { ProductionPlan } from '../../models/production-plan.model';
import { ProductionPlansService } from '../../services/production-plans.service';
import { ProductionPlanListPage } from './production-plan-list.page';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const PLAN: ProductionPlan = {
  id: 'kh1',
  name: 'Tía tô vụ xuân',
  seasonId: 's1',
  seasonName: 'Mùa vụ tía tô xuân',
  productionGroupId: 'g1',
  productionGroupName: 'Nhóm SX Rau tía tô',
  processId: 'p1',
  processName: 'Quy trình tía tô',
  processVersionNo: 2,
  startDate: '2027-03-01',
  expectedEndDate: '2027-06-30',
  householdCount: 2,
  plotCount: 3,
  areaHa: 2.5,
  expectedYield: null,
  yieldUnit: null,
  process: null,
  plots: [],
  taskDates: new Map(),
};

/** Màn Kế hoạch sản xuất (chỉ đọc) dựng bằng DOM thật: lưới, dải tổng, lọc là mã thật; chỉ service, quyền và phạm vi là giả. */
describe('ProductionPlanListPage — spec màn 56, mục Kế hoạch sản xuất', () => {
  let fixture: ComponentFixture<ProductionPlanListPage>;
  let api: { list: Mock; summary: Mock };

  async function dung(trang: ProductionPlan[] = [PLAN]): Promise<void> {
    api = {
      list: vi
        .fn()
        .mockReturnValue(of({ items: trang, page: 1, pageSize: 20, totalCount: trang.length })),
      summary: vi.fn().mockReturnValue(
        of({
          planCount: 1,
          householdCount: 2,
          plotCount: 3,
          expectedYield: null,
          yieldUnit: null,
          hasMultipleYieldUnits: false,
        }),
      ),
    };
    await TestBed.configureTestingModule({
      imports: [ProductionPlanListPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideBenHienLoiGhiLai(),
        { provide: ProductionPlansService, useValue: api },
        { provide: AuthService, useValue: { coQuyen: () => true } },
        { provide: HouseholdScopeStore, useValue: { scoped: signal(false), scope: signal(null) } },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(ProductionPlanListPage);
    await vi.waitFor(async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      TestBed.tick();
      fixture.detectChanges();
      expect(text()).toContain('Mùa vụ tía tô xuân');
    });
  }

  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const text = (): string => root().textContent ?? '';

  it('màn chỉ đọc: tên là liên kết sang trang chi tiết; không Thêm mới, không cột hành động, không Nhập, Xuất', async () => {
    await dung();
    expect(root().querySelector('a.production-plan-list__link')?.getAttribute('href')).toBe(
      '/nong-nghiep/production-plans/kh1',
    );
    expect(text()).not.toContain('action.add');
    expect(root().querySelectorAll('app-row-menu, [data-role="row-actions"]')).toHaveLength(0);
    expect(text()).toContain('01/03/2027');
  });

  it('dải tổng ngoài phía trên khối danh sách: bốn thẻ số, máy chủ tính', async () => {
    await dung();
    expect(api.summary).toHaveBeenCalled();
    expect(root().querySelectorAll('app-summary-strip core-stat')).toHaveLength(4);
    expect(text()).toContain('nongNghiep.productionPlans.stat.plans');
  });

  it('chưa có kế hoạch: EmptyState không nút (không có thao tác tạo — KHSX-AC-01.6)', async () => {
    api = { list: vi.fn(), summary: vi.fn() };
    api.list.mockReturnValue(of({ items: [], page: 1, pageSize: 20, totalCount: 0 }));
    api.summary.mockReturnValue(
      of({
        planCount: 0,
        householdCount: 0,
        plotCount: 0,
        expectedYield: null,
        yieldUnit: null,
        hasMultipleYieldUnits: false,
      }),
    );
    await TestBed.configureTestingModule({
      imports: [ProductionPlanListPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideBenHienLoiGhiLai(),
        { provide: ProductionPlansService, useValue: api },
        { provide: AuthService, useValue: { coQuyen: () => true } },
        { provide: HouseholdScopeStore, useValue: { scoped: signal(false), scope: signal(null) } },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(ProductionPlanListPage);
    await vi.waitFor(async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      TestBed.tick();
      fixture.detectChanges();
      expect(text()).toContain('nongNghiep.productionPlans.empty.title');
    });
    expect(root().querySelector('core-empty-state a, core-empty-state button')).toBeNull();
  });
});
