import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, Subject, of } from 'rxjs';
import type { Mock } from 'vitest';

import { AuthService } from '../../../../../../core/auth/auth.service';
import { provideBenHienLoiGhiLai } from '../../../../../../core/hien-loi/ben-hien-loi.testing';
import { ACTIVE_INGREDIENTS_SCREEN } from '../../../../active-ingredients/active-ingredients.screen';
import type { ActiveIngredient } from '../../../../active-ingredients/models/active-ingredient.model';
import { EQUIPMENT_SCREEN } from '../../../../equipment/equipment.screen';
import { INPUT_SUPPLIERS_SCREEN } from '../../../../input-suppliers/input-suppliers.screen';
import type { InputSupplier } from '../../../../input-suppliers/models/input-supplier.model';
import type { Pesticide } from '../../../../pesticides/models/pesticide.model';
import { PESTICIDES_SCREEN } from '../../../../pesticides/pesticides.screen';
import { catalogPermissions } from '../../../models/nong-nghiep-resources';
import { LibraryService } from '../../../services/library.service';
import { CATALOG_SCREEN } from '../../catalog-screen.token';
import type { CatalogScreenDef } from '../../models/catalog-screen.model';
import { CatalogLookupService } from '../../services/catalog-lookup.service';
import { CatalogListPage } from './catalog-list.page';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const GOC = {
  source: 'enterprise',
  status: 'active',
  libraryKey: null,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v-1',
} as const;

const HOAT_CHAT: ActiveIngredient[] = [
  {
    ...GOC,
    id: 'h1',
    code: 'HC-001',
    name: 'Abamectin',
    field: 'crop',
    materialGroup: 'PESTICIDE',
    materialClass: 'INSECTICIDE',
    citation: null,
    controlStatus: 'BANNED',
    description: null,
  },
  {
    ...GOC,
    id: 'h2',
    code: 'HC-002',
    name: 'Đạm',
    field: 'crop',
    materialGroup: 'FERTILIZER',
    materialClass: 'ORGANIC',
    citation: null,
    controlStatus: null,
    description: null,
  },
];

const THUOC: Pesticide = {
  ...GOC,
  id: 'p1',
  code: 'T-001',
  name: 'Thuốc A',
  class: 'FUNGICIDE',
  unit: 'lit',
  dosageForm: null,
  packageForm: null,
  distributionForm: 'INTERNAL',
  originCountry: 'Việt Nam',
  supplierId: 's1',
  supplierName: 'Công ty Hùng Cường',
  supplierIsActive: true,
  citation: null,
  description: null,
  ingredientsText: 'Abamectin, Emamectin',
  ingredients: [],
  targets: [],
};

const DOANH_NGHIEP: InputSupplier = {
  ...GOC,
  id: 'd1',
  code: 'DN-001',
  name: 'Công ty Hùng Cường',
  address: 'Cần Thơ',
  phone: '0292123456',
  taxCode: null,
};

/** Năm màn vật tư dựng bằng DOM thật: lưới, hộp, dialog là mã thật; chỉ service và quyền là giả. */
describe('CatalogListPage — năm màn danh mục vật tư (Screens/46)', () => {
  let fixture: ComponentFixture<CatalogListPage>;
  let api: { list: Mock; get: Mock; importSource: Mock; delete: Mock; export?: Mock };

  async function ve(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }

  async function cho(dieuKien: () => boolean): Promise<void> {
    await vi.waitFor(
      async () => {
        await ve();
        expect(dieuKien()).toBe(true);
      },
      { timeout: 2000, interval: 20 },
    );
  }

  async function dung(
    screen: CatalogScreenDef,
    quyen: readonly string[],
    trang: readonly object[],
    chiTiet?: object,
  ): Promise<void> {
    api = {
      list: vi
        .fn()
        .mockReturnValue(of({ items: trang, page: 1, pageSize: 20, totalCount: trang.length })),
      get: vi.fn().mockReturnValue(of(chiTiet ?? trang[0])),
      importSource: vi.fn().mockReturnValue(null),
      delete: vi.fn().mockReturnValue(of(undefined)),
    };
    const rong = (): Observable<never[]> => of([]);
    await TestBed.configureTestingModule({
      imports: [CatalogListPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideBenHienLoiGhiLai(),
        { provide: CATALOG_SCREEN, useValue: screen },
        { provide: screen.api, useValue: api },
        { provide: AuthService, useValue: { coQuyen: (k: string) => quyen.includes(k) } },
        { provide: LibraryService, useValue: { list: () => new Subject(), copy: vi.fn() } },
        {
          provide: CatalogLookupService,
          useValue: {
            cropGroups: rong,
            cropSpecies: rong,
            activeIngredients: rong,
            inputSuppliers: rong,
            diseases: rong,
          },
        },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(CatalogListPage);
    await ve();
  }

  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const text = (): string => root().textContent ?? '';
  const tags = (): HTMLElement[] => Array.from(root().querySelectorAll<HTMLElement>('core-tag'));

  it('hoạt chất: nhóm và phân loại dịch theo mã (phân loại phân bón dịch bằng tiền tố thứ hai); tình trạng kiểm soát là tag danger, trống là "—"', async () => {
    const P = catalogPermissions('active-ingredients');
    await dung(ACTIVE_INGREDIENTS_SCREEN, [P.read], HOAT_CHAT);
    expect(text()).toContain('HC-001');
    expect(text()).toContain('nongNghiep.chung.nhomVatTu.PESTICIDE');
    expect(text()).toContain('nongNghiep.chung.nhomVatTu.FERTILIZER');
    expect(text()).toContain('nongNghiep.chung.tinhTrangKiemSoat.BANNED');
    const banned = tags().find((t) =>
      t.textContent?.includes('nongNghiep.chung.tinhTrangKiemSoat.BANNED'),
    );
    expect(banned?.getAttribute('data-tone')).toBe('danger');
    // Hai dòng, mỗi dòng nguồn + trạng thái (4 tag) + một tag tình trạng kiểm soát.
    expect(tags().length).toBe(5);
  });

  it('thuốc: cột Hoạt chất là tên nối bằng dấu phẩy, phân loại và hình thức lưu hành dịch theo mã', async () => {
    const P = catalogPermissions('pesticides');
    await dung(PESTICIDES_SCREEN, [P.read], [THUOC]);
    expect(text()).toContain('Abamectin, Emamectin');
    expect(text()).toContain('nongNghiep.pesticides.class.FUNGICIDE');
    expect(text()).toContain('nongNghiep.chung.hinhThucLuuHanh.INTERNAL');
    expect(text()).toContain('Công ty Hùng Cường');
  });

  it('doanh nghiệp vật tư: khuôn rút gọn — không cột Nguồn dữ liệu, không nút Xuất dù có quyền, không Thêm từ hệ thống', async () => {
    const P = catalogPermissions('input-suppliers');
    await dung(
      INPUT_SUPPLIERS_SCREEN,
      [P.read, P.create, P.export, P.addFromSystem],
      [DOANH_NGHIEP],
    );
    expect(text()).toContain('DN-001');
    expect(text()).toContain('Cần Thơ');
    expect(text()).not.toContain('nongNghiep.chung.nguon');
    expect(root().querySelector('[aria-label="chung.thanhCongCu.xuat"]')).toBeNull();
    expect(text()).not.toContain('nongNghiep.chung.tuHeThong.lienKet');
    // Chỉ tag Trạng thái.
    expect(tags().length).toBe(1);
  });

  it('thiết bị – dụng cụ: Thêm mới mở hộp với sáu ô; phân loại chỉ một giá trị nên không có mục "Chọn…"', async () => {
    const P = catalogPermissions('equipment');
    await dung(EQUIPMENT_SCREEN, [P.read, P.create], []);
    const them = Array.from(root().querySelectorAll('button')).find((b) =>
      b.textContent?.includes('nongNghiep.equipment.action.add'),
    );
    them?.click();
    await cho(() => document.querySelector('#catalog-form') !== null);
    expect(document.querySelectorAll('#catalog-form app-catalog-field').length).toBe(6);
    const phanLoai = document.querySelector<HTMLSelectElement>('#catalog-form select');
    expect(phanLoai?.options.length).toBe(1);
    expect(phanLoai?.value).toBe('EQUIPMENT_TOOL');
  });

  it('hộp xem hoạt chất: tình trạng kiểm soát là tag; có dòng Nguồn dữ liệu', async () => {
    const P = catalogPermissions('active-ingredients');
    await dung(ACTIVE_INGREDIENTS_SCREEN, [P.read], HOAT_CHAT);
    root()
      .querySelector<HTMLButtonElement>(
        'button[aria-label="nongNghiep.activeIngredients.row.viewLabel"]',
      )
      ?.click();
    const hop = (): HTMLElement | null =>
      document.querySelector('.cdk-overlay-container [role="dialog"]');
    await cho(() => hop()?.querySelector('dl') != null);
    expect(hop()?.querySelector('core-tag[data-tone="danger"]')).not.toBeNull();
    expect(hop()?.textContent).toContain('nongNghiep.chung.nguon.nhan');
  });
});
