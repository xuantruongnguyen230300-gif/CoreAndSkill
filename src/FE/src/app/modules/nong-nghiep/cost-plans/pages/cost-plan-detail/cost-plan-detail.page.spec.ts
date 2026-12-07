import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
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
import type { CostLine, CostPlan } from '../../models/cost-plan.model';
import { CostPlansService } from '../../services/cost-plans.service';
import { CostPlanDetailPage } from './cost-plan-detail.page';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const PLAN: CostPlan = {
  id: 'cp1',
  name: 'Tía tô vụ xuân',
  seasonId: 's1',
  seasonName: 'Mùa vụ tía tô xuân',
  productionGroupId: 'g1',
  productionGroupName: 'Nhóm SX Rau tía tô',
  startDate: '2027-03-01',
  expectedEndDate: '2027-06-30',
  totalEstimate: 15000000,
  laborEstimate: 5000000,
  materialEstimate: 10000000,
  missingPriceItemCount: 3,
  missingLaborRateCount: 14,
  householdCount: 2,
  plotCount: 3,
  areaHa: 2.5,
};

const LINES: CostLine[] = [
  {
    id: 'l1',
    taskName: 'Cày xới đất',
    plotName: 'Vườn trước nhà',
    householdName: 'Hộ A',
    kind: 'labor',
    quantity: 4,
    amount: 0,
    missingPrice: true,
  },
  {
    id: 'l2',
    taskName: 'Bón lót',
    plotName: 'Vườn sau nhà',
    householdName: 'Hộ A',
    kind: 'material',
    quantity: null,
    amount: 20000,
    missingPrice: false,
  },
];

describe('CostPlanDetailPage — spec màn 56, mục Kế hoạch chi phí', () => {
  let fixture: ComponentFixture<CostPlanDetailPage>;
  const get: Mock = vi.fn();
  const lines: Mock = vi.fn();

  async function dung(
    quyen: readonly string[],
    plan: CostPlan = PLAN,
    tab: string | null = null,
  ): Promise<void> {
    get.mockReturnValue(of(plan));
    lines.mockReturnValue(of({ items: LINES, page: 1, pageSize: 20, totalCount: LINES.length }));
    await TestBed.configureTestingModule({
      imports: [CostPlanDetailPage],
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
              paramMap: convertToParamMap({ id: 'cp1' }),
              queryParamMap: convertToParamMap(tab ? { tab } : {}),
            },
            queryParamMap: of(convertToParamMap(tab ? { tab } : {})),
          },
        },
        { provide: CostPlansService, useValue: { get, lines } },
        { provide: AuthService, useValue: { coQuyen: (k: string) => quyen.includes(k) } },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(CostPlanDetailPage);
    await vi.waitFor(async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      TestBed.tick();
      expect(text()).toContain('Tía tô vụ xuân');
    });
  }

  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const text = (): string => root().textContent ?? '';

  it('ba thẻ tiền là số đã chốt của máy chủ (15.000.000 = 5.000.000 + 10.000.000); không nút nào ở PageHeader (chỉ đọc)', async () => {
    await dung([]);
    expect(root().querySelectorAll('core-grid core-stat')).toHaveLength(3);
    const money = Array.from(root().querySelectorAll('core-grid core-stat')).map((e) =>
      (e.textContent ?? '').replace(/\s/g, ' '),
    );
    expect(money[0]).toMatch(/15[.,]000[.,]000/);
    expect(money[1]).toMatch(/5[.,]000[.,]000/);
    expect(money[2]).toMatch(/10[.,]000[.,]000/);
    expect(root().querySelectorAll('core-page-header [corePageActions] *')).toHaveLength(0);
    expect(text()).toContain('nongNghiep.costPlans.detail.frozenNotice');
  });

  it('có khoản thiếu đơn giá: cảnh báo KHCP-TB-01 kèm số khoản; liên kết "Mở Ngân hàng giá" chỉ khi có quyền Xem', async () => {
    await dung([]);
    expect(text()).toContain('nongNghiep.costPlans.detail.missingPriceNotice');
    expect(text()).not.toContain('nongNghiep.costPlans.detail.openPriceBank');

    TestBed.resetTestingModule();
    await dung([nongNghiepPermission('price-bank', 'read')]);
    expect(text()).toContain('nongNghiep.costPlans.detail.openPriceBank');
  });

  it('không khoản nào thiếu đơn giá: không cảnh báo', async () => {
    await dung([], { ...PLAN, missingPriceItemCount: 0 });
    expect(text()).not.toContain('nongNghiep.costPlans.detail.missingPriceNotice');
    expect(text()).toContain('nongNghiep.costPlans.detail.frozenNotice');
  });

  it('tab Chi tiết dự toán (?tab=items): Segmented ba loại, lưới dòng công việc – vườn – loại, dòng thiếu đơn giá mang tag cảnh báo', async () => {
    await dung([], PLAN, 'items');
    expect(root().querySelectorAll('core-segmented input[type="radio"]')).toHaveLength(3);
    expect(text()).toContain('Cày xới đất');
    expect(text()).toContain('Vườn sau nhà');
    expect(text()).toContain('nongNghiep.costPlans.items.kind.labor');
    expect(text()).toContain('nongNghiep.costPlans.items.kind.material');
    expect(
      root().querySelectorAll('core-tag[tone="warning"], core-tag[data-tone="warning"]'),
    ).toHaveLength(1);
    expect(text()).toMatch(/20[.,\s]?000/);
  });
});
