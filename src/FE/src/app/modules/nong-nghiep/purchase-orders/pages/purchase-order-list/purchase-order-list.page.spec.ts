import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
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
  PurchaseKind,
  PurchaseOrder,
  PurchaseStatus,
} from '../../models/purchase-order.model';
import { PurchaseOrdersService } from '../../services/purchase-orders.service';
import { PurchaseOrderListPage } from './purchase-order-list.page';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const order = (id: string, status: PurchaseStatus, kind: PurchaseKind): PurchaseOrder => ({
  id,
  code: `PTM-${id}`,
  name: `Phiếu ${id}`,
  kind,
  status,
  seasonId: 's1',
  seasonName: 'Tía tô vụ xuân',
  productionGroupId: 'g1',
  productionGroupName: 'Nhóm 1',
  householdId: 'h1',
  householdCode: 'NH-01',
  householdName: 'Hộ A',
  householdPhone: null,
  householdEmail: null,
  householdAddress: null,
  procurementPlanId: kind === 'plan' ? 'k1' : null,
  procurementPlanName: kind === 'plan' ? 'KHTM 1' : null,
  procurementPeriodId: kind === 'plan' ? 'd1' : null,
  procurementPeriodName: kind === 'plan' ? 'Đợt 1' : null,
  harvestRound: 1,
  plotId: null,
  plotName: null,
  agriProductId: 'p1',
  agriProductName: 'Tía tô',
  unit: 'kg',
  quantity: 120,
  unitPrice: 8500,
  totalAmount: 1020000,
  debtAmount: 420000,
  paidAmount: 600000,
  expiryDate: '2027-12-31',
  purchaseDate: '2027-05-02',
  completedDate: status === 'completed' ? '2027-05-03' : null,
  completedAt: null,
  qualityPassRate: null,
  note: null,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v1',
  subProducts: [],
  attachments: [],
});

const P = (a: 'read' | 'create' | 'update' | 'delete' | 'complete' | 'export'): string =>
  nongNghiepPermission('purchase-orders', a);

/** Màn Phiếu thu mua dựng bằng DOM thật: chỉ service, quyền và phạm vi nông hộ là giả. */
describe('PurchaseOrderListPage — spec màn 68, mục Danh sách phiếu thu mua', () => {
  let fixture: ComponentFixture<PurchaseOrderListPage>;
  let api: { list: Mock; counts: Mock };
  const scoped = signal(false);

  async function ve(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }

  async function dung(quyen: readonly string[], mode: PurchaseKind = 'plan'): Promise<void> {
    const rows = [order('A', 'draft', mode), order('B', 'completed', mode)];
    api = {
      list: vi.fn().mockReturnValue(of({ items: rows, page: 1, pageSize: 20, totalCount: 2 })),
      counts: vi.fn().mockReturnValue(of({ plan: 12, other: 3 })),
    };
    await TestBed.configureTestingModule({
      imports: [PurchaseOrderListPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideBenHienLoiGhiLai(),
        { provide: PurchaseOrdersService, useValue: api },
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
    if (mode === 'other') {
      await TestBed.inject(Router).navigate([], { queryParams: { mode: 'other' } });
    }
    fixture = TestBed.createComponent(PurchaseOrderListPage);
    await ve();
    await vi.waitFor(async () => {
      await ve();
      expect(text()).toContain('PTM-A');
    });
  }

  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const text = (): string => root().textContent ?? '';
  const labels = (prefix: string): string[] =>
    Array.from(root().querySelectorAll(`[aria-label^="${prefix}"]`)).map(
      (b) => b.getAttribute('aria-label') ?? '',
    );

  beforeEach(() => scoped.set(false));

  it('hai nút chế độ kèm số đếm do máy chủ tính; số đếm hỏi KHÔNG kèm chế độ', async () => {
    await dung([P('read')]);
    expect(text()).toContain('nongNghiep.purchaseOrders.mode.plan');
    expect(api.counts).toHaveBeenCalled();
    const q = api.counts.mock.calls[0]?.[0] as { filters: Record<string, string> };
    expect(q.filters['mode']).toBeUndefined();
  });

  it('chế độ theo kế hoạch có cột Kế hoạch, Đợt; chế độ khác có cột Vườn thay thế', async () => {
    await dung([P('read')]);
    expect(root().querySelector('th[data-col="procurementPlanName"]')).not.toBeNull();
    expect(root().querySelector('th[data-col="procurementPeriodName"]')).not.toBeNull();
    expect(root().querySelector('th[data-col="plotName"]')).toBeNull();
    TestBed.resetTestingModule();
    await dung([P('read')], 'other');
    expect(root().querySelector('th[data-col="procurementPlanName"]')).toBeNull();
    expect(root().querySelector('th[data-col="plotName"]')).not.toBeNull();
  });

  it('mã phiếu là liên kết tới trang xem; tổng tiền là số nguyên có phân cách; nhãn trạng thái theo P2', async () => {
    await dung([P('read')]);
    expect(root().querySelector('a.po-list__link')?.getAttribute('href')).toBe(
      '/nong-nghiep/purchase-orders/A',
    );
    expect(text()).toMatch(/1[.,]020[.,]000/);
    expect(text()).toContain('nongNghiep.purchaseOrders.status.draft');
    expect(text()).toContain('nongNghiep.purchaseOrders.status.done');
  });

  it('Sửa, Xoá CHỈ phiếu Lưu nháp: phiếu Hoàn thành không vẽ nút nào (PTM-BR-06)', async () => {
    await dung([P('read'), P('update'), P('delete')]);
    expect(labels('nongNghiep.purchaseOrders.row.editLabel')).toEqual([
      'nongNghiep.purchaseOrders.row.editLabel',
    ]);
    expect(labels('nongNghiep.purchaseOrders.row.deleteLabel')).toHaveLength(1);
  });

  it('chỉ có quyền Xem: không nút Thêm, không cột hành động', async () => {
    await dung([P('read')]);
    expect(text()).not.toContain('nongNghiep.purchaseOrders.action.add');
    expect(labels('nongNghiep.purchaseOrders.row.')).toEqual([]);
  });

  it('tài khoản nông hộ: chip "nông hộ tôi", không cột Nông hộ, Nhóm, Trạng thái, không Thêm, không hành động', async () => {
    scoped.set(true);
    await dung([P('read'), P('create'), P('update'), P('delete'), P('complete')]);
    expect(text()).toContain('nongNghiep.chung.phamVi.nongHoCuaToi');
    for (const col of ['householdName', 'productionGroupName', 'status']) {
      expect(root().querySelector(`th[data-col="${col}"]`)).toBeNull();
    }
    expect(text()).not.toContain('nongNghiep.purchaseOrders.action.add');
    expect(labels('nongNghiep.purchaseOrders.row.')).toEqual([]);
  });
});
