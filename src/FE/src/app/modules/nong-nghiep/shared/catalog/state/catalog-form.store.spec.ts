import { provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, Subject, of, throwError } from 'rxjs';
import type { Mock } from 'vitest';

import { type ApiFailure, ApiFailureError } from '../../../../../core/http/api-result.model';
import { ToastService } from '../../../../../core/toast/toast.service';
import { AGRI_PRODUCTS_SCREEN } from '../../../agri-products/agri-products.screen';
import type { AgriProduct } from '../../../agri-products/models/agri-product.model';
import { AgriProductsService } from '../../../agri-products/services/agri-products.service';
import { CROP_GROUPS_SCREEN } from '../../../crop-groups/crop-groups.screen';
import { CropGroupsService } from '../../../crop-groups/services/crop-groups.service';
import type { CatalogParent } from '../../models/catalog.model';
import { CATALOG_SCREEN } from '../catalog-screen.token';
import type { CatalogScreenDef } from '../models/catalog-screen.model';
import { type CatalogFormHooks, CatalogFormStore } from './catalog-form.store';
import { CatalogLookupStore } from './catalog-lookup.store';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

function apiError(
  code: string,
  status: number,
  fieldErrors: ApiFailure['error']['fieldErrors'] = null,
): ApiFailureError {
  const body: ApiFailure = {
    success: false,
    data: null,
    error: { code, type: 'x', message: `msg:${code}`, messageParams: null, fieldErrors },
    traceId: 't',
  };
  return new ApiFailureError(body, status);
}

const NHOM: CatalogParent[] = [
  { id: 'g1', code: 'G1', name: 'Cây rau', active: true, cropGroupId: null },
  { id: 'g2', code: 'G2', name: 'Cây củ', active: true, cropGroupId: null },
];
const LOAI: CatalogParent[] = [
  { id: 's1', code: 'S1', name: 'Tía tô', active: true, cropGroupId: 'g1' },
  { id: 's2', code: 'S2', name: 'Khoai', active: true, cropGroupId: 'g2' },
];

const SAN_PHAM: AgriProduct = {
  id: 'p1',
  code: 'SP-1',
  name: 'Tía tô tươi',
  source: 'enterprise',
  status: 'active',
  libraryKey: null,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v-1',
  unit: 'kg',
  cropSpeciesId: 'sx',
  cropSpeciesCode: 'SX',
  cropSpeciesName: 'Loài cũ',
  cropSpeciesIsActive: false,
  cropGroupId: 'g1',
  cropGroupCode: 'G1',
  cropGroupName: 'Cây rau',
  cropGroupIsActive: true,
  field: 'crop',
};

describe('CatalogFormStore — form Thêm / Sửa dùng chung cho hộp và trang (K3, K4, K7)', () => {
  let api: {
    get: Mock;
    create: Mock;
    update: Mock;
  };
  let toast: { thanhCong: Mock };
  let hooks: { [K in keyof CatalogFormHooks]: Mock };
  let store: CatalogFormStore;

  function dung(screen: CatalogScreenDef, token: unknown): void {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        CatalogFormStore,
        { provide: CATALOG_SCREEN, useValue: screen },
        { provide: token as never, useValue: api },
        { provide: ToastService, useValue: toast },
        {
          provide: CatalogLookupStore,
          useValue: {
            load: vi.fn(),
            itemsOf: (l: string) => (l === 'cropGroups' ? NHOM : LOAI),
          },
        },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    });
    store = TestBed.inject(CatalogFormStore);
  }

  beforeEach(() => {
    api = {
      get: vi.fn().mockReturnValue(of(SAN_PHAM)),
      create: vi.fn().mockReturnValue(of({ ids: ['1'] })),
      update: vi.fn().mockReturnValue(of(undefined)),
    };
    toast = { thanhCong: vi.fn() };
    hooks = {
      created: vi.fn(),
      createdAndNew: vi.fn(),
      updated: vi.fn(),
      stale: vi.fn(),
      closed: vi.fn(),
    };
  });

  /** Điền form Thêm sản phẩm: nhóm, loài và một dòng hợp lệ. */
  function dienSanPham(): void {
    const form = store.form()!;
    form.get('cropGroupId')?.setValue('g1');
    form.get('cropSpeciesId')?.setValue('s1');
    form.get('items.0.code')?.setValue('SP-1');
    form.get('items.0.name')?.setValue('Tía tô tươi');
    form.get('items.0.unit')?.setValue('kg');
    form.markAsDirty();
  }

  describe('sản phẩm — hộp Thêm / Sửa', () => {
    beforeEach(() => dung(AGRI_PRODUCTS_SCREEN as never, AgriProductsService));

    it('openCreate(): form Thêm trắng, mở hộp, tiêu đề Thêm, chưa có thay đổi', () => {
      store.openCreate(hooks);
      expect(store.open()).toBe(true);
      expect(store.mode()).toBe('create');
      expect(store.titleKey()).toBe('nongNghiep.agriProducts.form.titleCreate');
      expect(store.hasUnsavedChanges()).toBe(false);
    });

    it('ô loài bị khoá tới khi chọn nhóm; chọn nhóm thì mở và chỉ liệt kê loài của nhóm đó (K7)', () => {
      store.openCreate(hooks);
      expect(store.form()?.get('cropSpeciesId')?.disabled).toBe(true);
      expect(store.comboOptions()['cropSpeciesId']).toEqual([]);

      store.form()?.get('cropGroupId')?.setValue('g1');
      expect(store.form()?.get('cropSpeciesId')?.enabled).toBe(true);
      expect(store.comboOptions()['cropSpeciesId'].map((o) => o.key)).toEqual(['s1']);
    });

    it('đổi nhóm thì xoá loài đã chọn và đọc lên câu "Đã xoá … vì đổi …" (K7)', () => {
      store.openCreate(hooks);
      store.form()?.get('cropGroupId')?.setValue('g1');
      store.form()?.get('cropSpeciesId')?.setValue('s1');
      store.form()?.get('cropGroupId')?.setValue('g2');
      expect(store.form()?.get('cropSpeciesId')?.value).toBe('');
      expect(store.announcement()).toContain('nongNghiep.chung.chon.daXoaCon');
    });

    it('Lưu không hợp lệ: không gửi, tăng failedSubmits, hiện lỗi dưới ô (lỗi dòng cũng thế)', () => {
      store.openCreate(hooks);
      store.save();
      expect(api.create).not.toHaveBeenCalled();
      expect(store.failedSubmits()).toBe(1);
      expect(store.errorOf('cropGroupId')).not.toBeNull();
      expect(store.errorOf('items.0.code')).not.toBeNull();
    });

    it('Lưu hợp lệ: gửi { cropSpeciesId, items }, toast thành công, đóng hộp, báo màn về trang 1', () => {
      store.openCreate(hooks);
      dienSanPham();
      store.save();
      expect(api.create).toHaveBeenCalledWith({
        cropSpeciesId: 's1',
        items: [{ code: 'SP-1', name: 'Tía tô tươi', unit: 'kg' }],
      });
      expect(toast.thanhCong).toHaveBeenCalledTimes(1);
      expect(store.open()).toBe(false);
      expect(hooks.created).toHaveBeenCalledTimes(1);
      expect(store.saving()).toBe(false);
    });

    it('[Lưu và tạo mới]: form ở lại, trắng, giữ nhóm và loài đã chọn, không giữ ô khác; danh sách tải lại', () => {
      store.openCreate(hooks);
      dienSanPham();
      store.save(true);
      expect(store.open()).toBe(true);
      expect(hooks.createdAndNew).toHaveBeenCalledTimes(1);
      expect(hooks.created).not.toHaveBeenCalled();
      expect(store.form()?.get('cropGroupId')?.value).toBe('g1');
      expect(store.form()?.get('cropSpeciesId')?.value).toBe('s1');
      expect(store.form()?.get('items.0.code')?.value).toBe('');
      expect(store.hasUnsavedChanges()).toBe(false);
      expect(store.focusTick()).toBe(1);
    });

    it('bấm Lưu lặp khi đang gửi chỉ gửi một lần', () => {
      api.create.mockReturnValue(new Subject());
      store.openCreate(hooks);
      dienSanPham();
      store.save();
      store.save();
      expect(api.create).toHaveBeenCalledTimes(1);
      expect(store.saving()).toBe(true);
    });

    it('lỗi theo ô của máy chủ (Items[0].Code trùng) vào đúng ô của dòng; hộp ở lại; không có câu ở khu chung', () => {
      api.create.mockReturnValue(
        throwError(() =>
          apiError('CORE.VALIDATION.FAILED', 400, {
            'Items[0].Code': [
              { code: 'NONGNGHIEP.CATALOG.CODE_TAKEN', messageParams: { Code: 'SP-1' } },
            ],
          }),
        ),
      );
      store.openCreate(hooks);
      dienSanPham();
      store.save();
      expect(store.open()).toBe(true);
      expect(store.error()).toBeNull();
      expect(store.errorOf('items.0.code')).not.toBeNull();
      expect(hooks.created).not.toHaveBeenCalled();
    });

    it('openEdit(): form Sửa điền từ bản ghi; ô loài đã ngừng vẫn có trong danh sách kèm chữ ngừng hoạt động (K7)', () => {
      store.openEdit(SAN_PHAM, hooks);
      expect(store.mode()).toBe('edit');
      expect(store.form()?.get('code')?.value).toBe('SP-1');
      const loai = store.comboOptions()['cropSpeciesId'];
      expect(loai[0]).toMatchObject({ key: 'sx', label: 'Loài cũ' });
      expect(loai[0].description).toBe('nongNghiep.chung.trangThai.inactive');
    });

    it('Sửa không đổi gì rồi Lưu: không gọi lệnh, đóng như Huỷ', () => {
      store.openEdit(SAN_PHAM, hooks);
      store.save();
      expect(api.update).not.toHaveBeenCalled();
      expect(hooks.closed).toHaveBeenCalledTimes(1);
    });

    it('Sửa: PUT mang version của bản ghi; xong toast, đóng, báo màn tải lại GIỮ trang', () => {
      store.openEdit(SAN_PHAM, hooks);
      const ten = store.form()!.get('name')!;
      ten.setValue('Tía tô khô');
      ten.markAsDirty();
      store.save();
      expect(api.update).toHaveBeenCalledWith('p1', {
        cropSpeciesId: 'sx',
        code: 'SP-1',
        name: 'Tía tô khô',
        unit: 'kg',
        isActive: true,
        version: 'v-1',
      });
      expect(hooks.updated).toHaveBeenCalledTimes(1);
      expect(store.open()).toBe(false);
    });

    it('409 (người khác vừa sửa): bản ghi cũ — [Lưu] không gửi lại, đóng thì báo màn tải lại danh sách (K5)', () => {
      api.update.mockReturnValue(throwError(() => apiError('CORE.CONCURRENCY.CONFLICT', 409)));
      store.openEdit(SAN_PHAM, hooks);
      store.form()?.get('name')?.setValue('Đổi');
      store.form()?.markAsDirty();
      store.save();
      expect(store.stale()).toBe(true);
      expect(store.error()).not.toBeNull();

      store.save();
      expect(api.update).toHaveBeenCalledTimes(1);

      store.close();
      expect(hooks.stale).toHaveBeenCalledTimes(1);
    });

    it('404 khi sửa: cũng là bản ghi cũ', () => {
      api.update.mockReturnValue(
        throwError(() => apiError('NONGNGHIEP.AGRI_PRODUCT.NOT_FOUND', 404)),
      );
      store.openEdit(SAN_PHAM, hooks);
      store.form()?.get('name')?.setValue('Đổi');
      store.form()?.markAsDirty();
      store.save();
      expect(store.stale()).toBe(true);
    });

    it('Huỷ: chưa đổi thì đóng ngay; đã đổi thì hỏi "ở lại hay bỏ" (CH-TB-08), Rời đi mới đóng', () => {
      store.openCreate(hooks);
      store.cancel();
      expect(hooks.closed).toHaveBeenCalledTimes(1);

      store.openCreate(hooks);
      store.form()?.get('cropGroupId')?.setValue('g1');
      store.form()?.markAsDirty();
      store.cancel();
      expect(store.confirmDiscard()).toBe(true);
      expect(hooks.closed).toHaveBeenCalledTimes(1);

      store.keepEditing();
      expect(store.confirmDiscard()).toBe(false);
      store.cancel();
      store.discard();
      expect(store.open()).toBe(false);
      expect(hooks.closed).toHaveBeenCalledTimes(2);
    });

    it('thêm hay gỡ dòng và đổi tệp đều tính là thay đổi chưa lưu', () => {
      store.openCreate(hooks);
      store.addRowTo('items');
      expect(store.form()?.get('items.1')).not.toBeNull();
      expect(store.hasUnsavedChanges()).toBe(true);
      store.removeRowAt('items', 1);
      expect(store.form()?.get('items.1')).toBeNull();

      store.openCreate(hooks);
      expect(store.hasUnsavedChanges()).toBe(false);
      store.setFiles('images', []);
      expect(store.hasUnsavedChanges()).toBe(true);
    });
  });

  describe('nhóm nuôi trồng — hộp Thêm không có ô phụ thuộc', () => {
    beforeEach(() => dung(CROP_GROUPS_SCREEN as never, CropGroupsService));

    it('Lưu hợp lệ gửi thân phẳng của card; toast mang tên bản ghi', () => {
      store.openCreate(hooks);
      const f = store.form()!;
      f.get('code')?.setValue('ZZ-1');
      f.get('name')?.setValue('Bản mới');
      f.get('yieldUnit')?.setValue('tan');
      f.get('baseUnit')?.setValue('ha');
      f.markAsDirty();
      store.save();
      expect(api.create).toHaveBeenCalledWith({
        field: 'CROP',
        code: 'ZZ-1',
        name: 'Bản mới',
        yieldUnit: 'tan',
        baseUnit: 'ha',
        description: null,
        isActive: true,
      });
      expect(toast.thanhCong).toHaveBeenCalledWith(expect.stringContaining('toast.created'));
    });
  });

  describe('trang riêng (K4) — initPage', () => {
    beforeEach(() => dung(AGRI_PRODUCTS_SCREEN as never, AgriProductsService));

    it('id rỗng là Thêm: dựng form ngay, không gọi API', () => {
      store.initPage(null, hooks);
      expect(api.get).not.toHaveBeenCalled();
      expect(store.mode()).toBe('create');
      expect(store.form()).not.toBeNull();
    });

    it('có id: tải bản ghi rồi dựng form Sửa; loading bật rồi tắt', () => {
      const cho = new Subject<AgriProduct>();
      api.get.mockReturnValue(cho);
      store.initPage('p1', hooks);
      expect(store.loading()).toBe(true);
      expect(store.form()).toBeNull();
      cho.next(SAN_PHAM);
      cho.complete();
      expect(store.loading()).toBe(false);
      expect(store.form()?.get('code')?.value).toBe('SP-1');
    });

    it('bản ghi không còn (404): notFound, không form; lỗi khác: loadError, và reloadPage() tải lại', () => {
      api.get.mockReturnValue(throwError(() => apiError('NONGNGHIEP.AGRI_PRODUCT.NOT_FOUND', 404)));
      store.initPage('p1', hooks);
      expect(store.notFound()).toBe(true);
      expect(store.form()).toBeNull();

      api.get.mockReturnValue(throwError(() => new Error('mạng')));
      store.initPage('p1', hooks);
      expect(store.notFound()).toBe(false);
      expect(store.loadError()).toBe(true);

      api.get.mockReturnValue(of(SAN_PHAM));
      store.reloadPage();
      expect(store.loadError()).toBe(false);
      expect(store.form()).not.toBeNull();
    });
  });
});

describe('CatalogFormStore — dùng tín hiệu của signal lookup', () => {
  it('danh sách ô chọn đổi khi nguồn nạp xong (computed theo signal)', () => {
    const nhom = signal<CatalogParent[]>([]);
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        CatalogFormStore,
        { provide: CATALOG_SCREEN, useValue: AGRI_PRODUCTS_SCREEN },
        { provide: AgriProductsService, useValue: {} },
        { provide: ToastService, useValue: { thanhCong: vi.fn() } },
        {
          provide: CatalogLookupStore,
          useValue: { load: vi.fn(), itemsOf: (l: string) => (l === 'cropGroups' ? nhom() : []) },
        },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    });
    const store = TestBed.inject(CatalogFormStore);
    expect(store.comboOptions()['cropGroupId']).toEqual([]);
    nhom.set(NHOM);
    expect(store.comboOptions()['cropGroupId']).toHaveLength(2);
  });
});
