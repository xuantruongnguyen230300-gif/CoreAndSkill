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

import { AuthService } from '../../../../../core/auth/auth.service';
import { provideBenHienLoiGhiLai } from '../../../../../core/hien-loi/ben-hien-loi.testing';
import {
  EMPTY_TASK,
  type ProcessNode,
  type ProductionProcess,
} from '../../../production-processes/models/production-process.model';
import { nongNghiepPermission } from '../../../shared/models/nong-nghiep-resources';
import type { ProductionPlan } from '../../models/production-plan.model';
import { ProductionPlansService } from '../../services/production-plans.service';
import { ProductionPlanDetailPage } from './production-plan-detail.page';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const TASK: ProcessNode = {
  key: 'k3',
  id: 't1',
  kind: 'task',
  name: 'Cày xới đất',
  days: null,
  children: [],
  task: { ...EMPTY_TASK, startDay: 1, endDay: 7 },
};
const PHASE: ProcessNode = {
  key: 'k2',
  id: 'ph1',
  kind: 'phase',
  name: 'Làm đất',
  days: null,
  children: [TASK],
  task: null,
};
const STAGE: ProcessNode = {
  key: 'k1',
  id: 'st1',
  kind: 'stage',
  name: 'Chuẩn bị',
  days: 7,
  children: [PHASE],
  task: null,
};

const PROCESS = {
  id: 'p1',
  name: 'Quy trình tía tô',
  baseUnit: 'ha',
  structureLevels: 3,
  tree: { levels: 3, roots: [STAGE] },
} as unknown as ProductionProcess;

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
  process: PROCESS,
  plots: [],
  taskDates: new Map([['t1', { from: '2027-03-01', to: '2027-03-07' }]]),
};

describe('ProductionPlanDetailPage — spec màn 56, mục Chi tiết kế hoạch sản xuất', () => {
  let fixture: ComponentFixture<ProductionPlanDetailPage>;

  async function dung(quyen: readonly string[], tab: string | null = null): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [ProductionPlanDetailPage],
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
              paramMap: convertToParamMap({ id: 'kh1' }),
              queryParamMap: convertToParamMap(tab ? { tab } : {}),
            },
            queryParamMap: of(convertToParamMap(tab ? { tab } : {})),
          },
        },
        { provide: ProductionPlansService, useValue: { get: () => of(PLAN) } },
        { provide: AuthService, useValue: { coQuyen: (k: string) => quyen.includes(k) } },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(ProductionPlanDetailPage);
    await vi.waitFor(async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      TestBed.tick();
      expect(text()).toContain('Tía tô vụ xuân');
    });
  }

  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const text = (): string => root().textContent ?? '';

  it('trang chỉ đọc: không trạng thái, không nút ở PageHeader; dải thông tin "chỉ để xem"; ba thẻ số; ba tab', async () => {
    await dung([]);
    expect(
      root().querySelectorAll(
        'core-page-header [corePageMeta], core-page-header [corePageActions] *',
      ),
    ).toHaveLength(0);
    expect(text()).toContain('nongNghiep.productionPlans.detail.readonlyNotice');
    expect(root().querySelectorAll('core-grid core-stat')).toHaveLength(3);
    expect(
      Array.from(root().querySelectorAll('[role="tab"]')).map((t) => t.textContent?.trim()),
    ).toEqual([
      'nongNghiep.productionPlans.detail.tabs.info',
      'nongNghiep.productionPlans.detail.tabs.plots',
      'nongNghiep.productionPlans.detail.tabs.tasks',
    ]);
  });

  it('liên kết "Mở mùa vụ" chỉ khi có quyền Xem mùa vụ', async () => {
    await dung([]);
    expect(text()).not.toContain('nongNghiep.productionPlans.detail.openSeason');
    TestBed.resetTestingModule();
    await dung([nongNghiepPermission('seasons', 'read')]);
    const open = Array.from(root().querySelectorAll('a')).find((a) =>
      (a.textContent ?? '').includes('nongNghiep.productionPlans.detail.openSeason'),
    );
    expect(open?.getAttribute('href')).toBe('/nong-nghiep/seasons/s1');
  });

  it('tab Công việc theo giai đoạn: cây chỉ đọc của quy trình đã chốt, mỗi công việc kèm ngày dự kiến thật theo công việc mẫu', async () => {
    await dung([], 'tasks');
    expect(text()).toContain('Chuẩn bị');
    expect(text()).toContain('Làm đất');
    expect(text()).toContain('Cày xới đất');
    expect(text()).toContain('nongNghiep.productionPlans.detail.taskDates');
    // Chỉ đọc: không ô nhập tên, không nút Thêm.
    expect(root().querySelectorAll('app-process-structure input')).toHaveLength(0);
  });
});
