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
import type { SaleRequest, SaleRequestStatus } from '../../models/sale-request.model';
import { SaleRequestsService } from '../../services/sale-requests.service';
import { SaleRequestListPage } from './sale-request-list.page';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const request = (id: string, status: SaleRequestStatus): SaleRequest => ({
  id,
  code: `YCBH-${id}`,
  name: `Phiếu ${id}`,
  status,
  seasonId: 's1',
  seasonName: 'Tía tô vụ xuân',
  productionGroupId: 'g1',
  productionGroupName: 'Nhóm 1',
  householdId: 'h1',
  householdCode: 'NH-01',
  householdName: 'Hộ A',
  plotId: 'v1',
  plotCode: 'NH-01.001',
  plotName: 'Vườn 1',
  agriProductId: 'p1',
  agriProductName: 'Tía tô',
  unit: 'kg',
  quantity: 200,
  expectedHarvestDate: null,
  note: null,
  submittedDate: '2027-05-01',
  handledBy: null,
  handledAt: null,
  rejectReason: status === 'rejected' ? 'Chưa đến vụ thu' : null,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v1',
});

const P = (a: 'read' | 'create' | 'confirm'): string => nongNghiepPermission('sale-requests', a);

/** Màn Phiếu yêu cầu bán hàng dựng bằng DOM thật: chỉ service, quyền và phạm vi nông hộ là giả. */
describe('SaleRequestListPage — spec màn 69, mục Danh sách phiếu yêu cầu bán hàng', () => {
  let fixture: ComponentFixture<SaleRequestListPage>;
  let api: { list: Mock; get: Mock };
  const scoped = signal(false);
  const householdActive = signal(true);
  const rows = [request('A', 'pending'), request('B', 'confirmed'), request('C', 'rejected')];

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
      get: vi.fn(),
    };
    await TestBed.configureTestingModule({
      imports: [SaleRequestListPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideBenHienLoiGhiLai(),
        { provide: SaleRequestsService, useValue: api },
        { provide: AuthService, useValue: { coQuyen: (k: string) => quyen.includes(k) } },
        {
          provide: HouseholdScopeStore,
          useValue: { scoped, scope: signal(null), householdActive },
        },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(SaleRequestListPage);
    await ve();
    await vi.waitFor(async () => {
      await ve();
      expect(text()).toContain('YCBH-A');
    });
  }

  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const text = (): string => root().textContent ?? '';
  const labels = (prefix: string): string[] =>
    Array.from(root().querySelectorAll(`[aria-label^="${prefix}"]`)).map(
      (b) => b.getAttribute('aria-label') ?? '',
    );

  beforeEach(() => {
    scoped.set(false);
    householdActive.set(true);
  });

  it('lưới: mã phiếu là liên kết mở hộp xem, ngày dd/MM/yyyy, nhãn trạng thái theo P2, sắp xếp mặc định ngày gửi giảm dần', async () => {
    await dung([P('read')]);
    expect(root().querySelector('a.sale-list__link')?.getAttribute('href')).toBe(
      '/nong-nghiep/sale-requests/A',
    );
    for (const s of ['pending', 'confirmed', 'rejected']) {
      expect(text()).toContain(`nongNghiep.saleRequests.status.${s}`);
    }
    expect(text()).toContain('01/05/2027');
    expect(root().querySelector('th[data-col="submittedDate"]')?.getAttribute('aria-sort')).toBe(
      'descending',
    );
    // Không cột Số lượng dự kiến trên lưới (spec màn 69, Cần chốt 2).
    expect(root().querySelector('th[data-col="quantity"]')).toBeNull();
  });

  it('Xác nhận…, Từ chối… chỉ khi có quyền Xác nhận VÀ phiếu Chờ tiếp nhận', async () => {
    await dung([P('read'), P('confirm')]);
    expect(labels('nongNghiep.saleRequests.row.confirmLabel')).toHaveLength(1);
    expect(labels('nongNghiep.saleRequests.row.rejectLabel')).toHaveLength(1);
  });

  it('chỉ có quyền Xem: không nút Thêm, không cột hành động', async () => {
    await dung([P('read')]);
    expect(text()).not.toContain('nongNghiep.saleRequests.action.add');
    expect(labels('nongNghiep.saleRequests.row.')).toEqual([]);
  });

  it('có quyền Thêm: nút chính ở Toolbar', async () => {
    await dung([P('read'), P('create')]);
    expect(text()).toContain('nongNghiep.saleRequests.action.add');
  });

  it('tài khoản nông hộ: chip chỉ đọc, không cột Nông hộ, Nhóm, không nút xử lý dù vai trò có quyền Xác nhận (YCBH-BR-02)', async () => {
    scoped.set(true);
    await dung([P('read'), P('create'), P('confirm')]);
    expect(text()).toContain('nongNghiep.chung.phamVi.nongHoCuaToi');
    expect(root().querySelector('th[data-col="householdName"]')).toBeNull();
    expect(root().querySelector('th[data-col="productionGroupName"]')).toBeNull();
    expect(labels('nongNghiep.saleRequests.row.')).toEqual([]);
    expect(text()).toContain('nongNghiep.saleRequests.action.add');
  });

  it('hộ Ngừng hoạt động: không có nút Thêm, danh sách vẫn đọc được (NH-AC-05.10)', async () => {
    scoped.set(true);
    householdActive.set(false);
    await dung([P('read'), P('create')]);
    expect(text()).not.toContain('nongNghiep.saleRequests.action.add');
    expect(text()).toContain('YCBH-A');
  });
});
