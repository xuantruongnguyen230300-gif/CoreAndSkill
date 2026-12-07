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
import { Observable, of } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { provideBenHienLoiGhiLai } from '../../../../../core/hien-loi/ben-hien-loi.testing';
import { HouseholdsService } from '../../../households/services/households.service';
import { ManagementBoardsService } from '../../../management-boards/services/management-boards.service';
import { PlotsService } from '../../../plots/services/plots.service';
import { nongNghiepPermission } from '../../../shared/models/nong-nghiep-resources';
import { HouseholdScopeStore } from '../../../shared/state/household-scope.store';
import type { ProductionGroup } from '../../models/production-group.model';
import { ProductionGroupsService } from '../../services/production-groups.service';
import { ProductionGroupDetailPage } from './production-group-detail.page';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const G: ProductionGroup = {
  id: 'g1',
  code: 'NSX-PL06',
  name: 'Nhóm SX Rau tía tô',
  field: 'crop',
  standard: 'VIETGAP',
  cropSpeciesId: 's1',
  cropSpeciesName: 'Tía tô',
  mainProductId: null,
  mainProductName: null,
  plantingAreaCode: null,
  isPublic: true,
  status: 'active',
  address: {
    provinceCode: '80',
    provinceName: 'Tỉnh Tây Ninh',
    wardCode: '28165',
    wardName: 'Xã Phước Lý',
    detail: 'Ấp Trong',
    inCatalog: true,
  },
  longitude: 106.1,
  latitude: 11.3,
  householdCount: 5,
  totalAreaHa: 5.7,
  productionCapacity: null,
  version: 'v1',
};

const perm = (
  r: Parameters<typeof nongNghiepPermission>[0],
  a: Parameters<typeof nongNghiepPermission>[1],
): string => nongNghiepPermission(r, a);
const empty = { items: [], page: 1, pageSize: 20, totalCount: 0 };

/** Chi tiết nhóm dựng bằng DOM thật: thẻ số, khối thông tin, tab theo quyền; service là giả. */
describe('ProductionGroupDetailPage — spec màn 49, mục Chi tiết nhóm sản xuất', () => {
  let fixture: ComponentFixture<ProductionGroupDetailPage>;
  const scoped = signal(false);
  const get = vi.fn();

  async function dung(quyen: readonly string[], tab: string | null = null): Promise<void> {
    get.mockReturnValue(of(G));
    await TestBed.configureTestingModule({
      imports: [ProductionGroupDetailPage],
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
              paramMap: convertToParamMap({ id: 'g1' }),
              queryParamMap: convertToParamMap(tab ? { tab } : {}),
            },
            queryParamMap: of(convertToParamMap(tab ? { tab } : {})),
          },
        },
        { provide: ProductionGroupsService, useValue: { get } },
        { provide: HouseholdsService, useValue: { list: () => of(empty) } },
        { provide: ManagementBoardsService, useValue: { list: () => of(empty) } },
        { provide: PlotsService, useValue: { list: () => of(empty) } },
        { provide: AuthService, useValue: { coQuyen: (k: string) => quyen.includes(k) } },
        { provide: HouseholdScopeStore, useValue: { scoped, scope: signal(null) } },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(ProductionGroupDetailPage);
    await vi.waitFor(async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      TestBed.tick();
      expect(text()).toContain('NSX-PL06');
    });
  }

  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const text = (): string => root().textContent ?? '';
  const tabs = (): string[] =>
    Array.from(root().querySelectorAll('[role="tab"]')).map((t) => t.textContent?.trim() ?? '');

  beforeEach(() => scoped.set(false));

  it('ba thẻ số do máy chủ tính: số nông hộ, tổng diện tích (ha), năng lực "Đang cập nhật" khi chưa có (NSX-AC-03.5)', async () => {
    await dung([perm('production-groups', 'read')]);
    expect(root().querySelectorAll('core-stat')).toHaveLength(3);
    expect(text()).toContain('nongNghiep.productionGroups.stat.householdCount');
    expect(text()).toContain('5');
    expect(text()).toMatch(/5[.,]7/);
    expect(text()).toContain('nongNghiep.chung.nangLuc.dangCapNhat');
    // Mã nhóm, địa chỉ ghép "chi tiết, xã, tỉnh" trong khối thông tin.
    expect(text()).toContain('Ấp Trong, Xã Phước Lý, Tỉnh Tây Ninh');
  });

  it('chỉ vẽ tab mà người xem có quyền Xem của tài nguyên con; không quyền nào thì không có khối Tabs', async () => {
    await dung([
      perm('production-groups', 'read'),
      perm('households', 'read'),
      perm('plots', 'read'),
    ]);
    expect(tabs()).toEqual([
      'nongNghiep.productionGroups.tabs.households',
      'nongNghiep.productionGroups.tabs.plots',
    ]);
  });

  it('chỉ có quyền Xem nhóm: thấy thẻ số và thông tin, không tab, không nút nào ở PageHeader', async () => {
    await dung([perm('production-groups', 'read')]);
    expect(tabs()).toEqual([]);
    expect(root().querySelector('core-tabs')).toBeNull();
    expect(text()).not.toContain('nongNghiep.productionGroups.detail.action.edit');
  });

  it('có quyền Sửa: nút Sửa… dẫn tới /:id/edit; người liên kết nông hộ thì chỉ đọc dù có quyền (spec màn 51)', async () => {
    await dung([perm('production-groups', 'read'), perm('production-groups', 'update')]);
    const edit = Array.from(root().querySelectorAll('a')).find((a) =>
      (a.textContent ?? '').includes('nongNghiep.productionGroups.detail.action.edit'),
    );
    expect(edit?.getAttribute('href')).toBe('/nong-nghiep/production-groups/g1/edit');
  });

  it('người liên kết nông hộ: không nút Sửa… dù vai trò có quyền Sửa', async () => {
    scoped.set(true);
    await dung([perm('production-groups', 'read'), perm('production-groups', 'update')]);
    expect(text()).not.toContain('nongNghiep.productionGroups.detail.action.edit');
  });

  it('tab mặc định là Nông hộ; `?tab=plots` mở tab Vườn', async () => {
    await dung([
      perm('production-groups', 'read'),
      perm('households', 'read'),
      perm('plots', 'read'),
    ]);
    const selected = (): string =>
      root().querySelector('[role="tab"][aria-selected="true"]')?.textContent?.trim() ?? '';
    expect(selected()).toBe('nongNghiep.productionGroups.tabs.households');
    TestBed.resetTestingModule();
    await dung(
      [perm('production-groups', 'read'), perm('households', 'read'), perm('plots', 'read')],
      'plots',
    );
    expect(selected()).toBe('nongNghiep.productionGroups.tabs.plots');
  });
});
