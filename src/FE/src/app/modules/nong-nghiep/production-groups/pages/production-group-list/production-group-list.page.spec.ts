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
import { catalogPermissions } from '../../../shared/models/nong-nghiep-resources';
import { HouseholdScopeStore } from '../../../shared/state/household-scope.store';
import type { ProductionGroup } from '../../models/production-group.model';
import { ProductionGroupsService } from '../../services/production-groups.service';
import { ProductionGroupListPage } from './production-group-list.page';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const ADDRESS = {
  provinceCode: '80',
  provinceName: 'Tỉnh Tây Ninh',
  wardCode: '28165',
  wardName: 'Xã Phước Lý',
  detail: 'Ấp Trong',
  inCatalog: true,
};
const G1: ProductionGroup = {
  id: 'g1',
  code: 'NSX-PL15',
  name: 'Nhóm SX Thuốc dòi',
  field: 'crop',
  standard: 'VIETGAP',
  cropSpeciesId: 's1',
  cropSpeciesName: 'Thuốc dòi',
  mainProductId: 'p1',
  mainProductName: 'Thuốc dòi tươi',
  plantingAreaCode: null,
  isPublic: true,
  status: 'active',
  address: ADDRESS,
  longitude: 106.1,
  latitude: 11.3,
  householdCount: 2,
  totalAreaHa: 4,
  productionCapacity: 10,
  version: 'v1',
};
const G2: ProductionGroup = {
  ...G1,
  id: 'g2',
  code: 'NSX-PL14',
  name: 'Nhóm SX Rau ngót',
  isPublic: false,
  householdCount: 0,
  productionCapacity: null,
  address: { ...ADDRESS, inCatalog: false },
};

const P = catalogPermissions('production-groups');

/** Màn Nhóm sản xuất dựng bằng DOM thật: lưới, lọc, hộp là mã thật; chỉ service, quyền và phạm vi nông hộ là giả. */
describe('ProductionGroupListPage — spec màn 49, mục Danh sách nhóm sản xuất', () => {
  let fixture: ComponentFixture<ProductionGroupListPage>;
  let api: { list: Mock };
  const scoped = signal(false);

  async function ve(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }

  async function dung(quyen: readonly string[], trang = [G1, G2]): Promise<void> {
    api = {
      list: vi
        .fn()
        .mockReturnValue(of({ items: trang, page: 1, pageSize: 20, totalCount: trang.length })),
    };
    await TestBed.configureTestingModule({
      imports: [ProductionGroupListPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideBenHienLoiGhiLai(),
        { provide: ProductionGroupsService, useValue: api },
        { provide: AuthService, useValue: { coQuyen: (k: string) => quyen.includes(k) } },
        { provide: HouseholdScopeStore, useValue: { scoped, scope: signal(null) } },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(ProductionGroupListPage);
    await ve();
    await vi.waitFor(async () => {
      await ve();
      expect(text()).toContain('NSX-PL15');
    });
  }

  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const text = (): string => root().textContent ?? '';
  const labels = (prefix: string): string[] =>
    Array.from(root().querySelectorAll(`[aria-label^="${prefix}"]`)).map(
      (b) => b.getAttribute('aria-label') ?? '',
    );

  beforeEach(() => scoped.set(false));

  it('lưới hiện dòng: mã là liên kết sang chi tiết (không nút show), số nông hộ, năng lực "Đang cập nhật" khi chưa có, chế độ công khai là tag', async () => {
    await dung([P.read]);
    expect(api.list).toHaveBeenCalled();
    const link = root().querySelector('a.production-group-list__link');
    expect(link?.getAttribute('href')).toBe('/nong-nghiep/production-groups/g1');
    expect(text()).toContain('nongNghiep.productionGroups.standard.VIETGAP');
    expect(text()).toContain('nongNghiep.chung.nangLuc.dangCapNhat');
    expect(text()).toContain('nongNghiep.productionGroups.visibility.public');
    expect(text()).toContain('nongNghiep.productionGroups.visibility.private');
    // Xã không còn trong danh mục thì kèm tag (DCH-AC-02.1).
    expect(text()).toContain('nongNghiep.chung.diaChi.khongConTrongDanhMuc');
    expect(labels('nongNghiep.productionGroups.row.').length).toBe(0);
  });

  it('chỉ có quyền Xem: không nút Thêm mới, không cột hành động (CH-BR-08)', async () => {
    await dung([P.read]);
    expect(text()).not.toContain('nongNghiep.productionGroups.action.add');
    expect(labels('nongNghiep.productionGroups.row.editLabel')).toEqual([]);
  });

  it('quyền Sửa và Xoá: mỗi dòng có hai nút edit và delete, mỗi nút một khoá', async () => {
    await dung([P.read, P.update, P.delete]);
    expect(labels('nongNghiep.productionGroups.row.editLabel')).toHaveLength(2);
    expect(labels('nongNghiep.productionGroups.row.deleteLabel')).toHaveLength(2);
  });

  it('người liên kết nông hộ chỉ đọc dù vai trò có đủ quyền: không Sửa, Xoá, Thêm; có chip chỉ đọc (spec màn 51)', async () => {
    scoped.set(true);
    await dung([P.read, P.create, P.update, P.delete]);
    expect(labels('nongNghiep.productionGroups.row.')).toEqual([]);
    expect(text()).not.toContain('nongNghiep.productionGroups.action.add');
    expect(text()).toContain('nongNghiep.chung.phamVi.nongHoCuaToi');
  });
});
