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
import type { ProcurementPlan, ProcurementPlanStatus } from '../../models/procurement-plan.model';
import { ProcurementPlansService } from '../../services/procurement-plans.service';
import { ProcurementPlanListPage } from './procurement-plan-list.page';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const plan = (id: string, status: ProcurementPlanStatus): ProcurementPlan => ({
  id,
  name: `Kế hoạch ${id}`,
  seasonId: 's1',
  seasonName: 'Tía tô vụ xuân',
  productionGroupId: 'g1',
  productionGroupName: 'Nhóm 1',
  agriProductId: 'p1',
  agriProductName: 'Tía tô',
  unit: 'kg',
  forecastPeriodId: null,
  forecastPeriodName: null,
  startDate: '2027-04-01',
  endDate: '2027-06-30',
  delayDays: null,
  note: null,
  status,
  confirmedAt: null,
  completedAt: null,
  periodCount: 2,
  missingPriceCount: 0,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v1',
  periods: [],
});

const P = (a: 'read' | 'create' | 'update' | 'delete' | 'confirm' | 'export'): string =>
  nongNghiepPermission('procurement-plans', a);

/** Màn Kế hoạch thu mua dựng bằng DOM thật: chỉ service, quyền và phạm vi nông hộ là giả. */
describe('ProcurementPlanListPage — spec màn 66, mục Danh sách kế hoạch thu mua', () => {
  let fixture: ComponentFixture<ProcurementPlanListPage>;
  let api: { list: Mock };
  const scoped = signal(false);
  const rows = [plan('A', 'created'), plan('B', 'inProgress'), plan('C', 'completed')];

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
    };
    await TestBed.configureTestingModule({
      imports: [ProcurementPlanListPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideBenHienLoiGhiLai(),
        { provide: ProcurementPlansService, useValue: api },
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
    fixture = TestBed.createComponent(ProcurementPlanListPage);
    await ve();
    await vi.waitFor(async () => {
      await ve();
      expect(text()).toContain('Kế hoạch A');
    });
  }

  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const text = (): string => root().textContent ?? '';
  const labels = (prefix: string): string[] =>
    Array.from(root().querySelectorAll(`[aria-label^="${prefix}"]`)).map(
      (b) => b.getAttribute('aria-label') ?? '',
    );

  beforeEach(() => scoped.set(false));

  it('lưới: tên là liên kết sang trang xem, ngày dd/MM/yyyy, nhãn trạng thái theo P2, sắp xếp mặc định ngày bắt đầu giảm dần', async () => {
    await dung([P('read')]);
    expect(root().querySelector('a.plan-list__link')?.getAttribute('href')).toBe(
      '/nong-nghiep/procurement-plans/A',
    );
    for (const s of ['draft', 'inProgress', 'done']) {
      expect(text()).toContain(`nongNghiep.procurementPlans.status.${s}`);
    }
    expect(text()).toContain('01/04/2027');
    expect(root().querySelector('th[data-col="startDate"]')?.getAttribute('aria-sort')).toBe(
      'descending',
    );
    expect(root().querySelector('th[data-col="periodCount"]')).not.toBeNull();
  });

  it('chỉ có quyền Xem: không nút Thêm, không cột hành động', async () => {
    await dung([P('read')]);
    expect(text()).not.toContain('nongNghiep.procurementPlans.action.add');
    expect(labels('nongNghiep.procurementPlans.row.')).toEqual([]);
  });

  it('Sửa và Xoá chỉ cho kế hoạch Khởi tạo, Đang tiến hành — Hoàn thành không vẽ nút nào', async () => {
    await dung([P('read'), P('update'), P('delete')]);
    expect(labels('nongNghiep.procurementPlans.row.editLabel')).toHaveLength(2);
    expect(labels('nongNghiep.procurementPlans.row.deleteLabel')).toHaveLength(2);
  });

  it('có quyền Thêm: nút chính ở Toolbar; có quyền Xuất: nút Xuất', async () => {
    await dung([P('read'), P('create'), P('export')]);
    expect(text()).toContain('nongNghiep.procurementPlans.action.add');
    expect(root().querySelector('[aria-label="chung.thanhCongCu.xuat"]')).not.toBeNull();
  });

  it('tài khoản liên kết nông hộ (cấp NHÓM): chip chỉ đọc, không cột Nhóm sản xuất, không Thêm, Sửa, Xoá dù vai trò có đủ quyền', async () => {
    scoped.set(true);
    await dung([P('read'), P('create'), P('update'), P('delete'), P('confirm')]);
    expect(text()).toContain('nongNghiep.chung.phamVi.nhomCuaToi');
    expect(root().querySelector('th[data-col="productionGroupName"]')).toBeNull();
    expect(text()).not.toContain('nongNghiep.procurementPlans.action.add');
    expect(labels('nongNghiep.procurementPlans.row.')).toEqual([]);
  });
});
