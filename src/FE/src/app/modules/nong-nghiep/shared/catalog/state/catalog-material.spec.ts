import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormArray } from '@angular/forms';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { ToastService } from '../../../../../core/toast/toast.service';
import { ACTIVE_INGREDIENTS_SCREEN } from '../../../active-ingredients/active-ingredients.screen';
import type { ActiveIngredient } from '../../../active-ingredients/models/active-ingredient.model';
import { ActiveIngredientsService } from '../../../active-ingredients/services/active-ingredients.service';
import { PESTICIDES_SCREEN } from '../../../pesticides/pesticides.screen';
import type { Pesticide } from '../../../pesticides/models/pesticide.model';
import { PesticidesService } from '../../../pesticides/services/pesticides.service';
import type { CatalogParent } from '../../models/catalog.model';
import { CATALOG_SCREEN } from '../catalog-screen.token';
import type { CatalogScreenDef } from '../models/catalog-screen.model';
import { buildCatalogForm, buildCatalogPayload } from './catalog-form-group';
import { CatalogFormStore } from './catalog-form.store';
import { CatalogLookupStore } from './catalog-lookup.store';
import { buildCatalogDetail, valueText } from './catalog-view-model';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const HOAT_CHAT: CatalogParent[] = [
  { id: 'h1', code: 'HC1', name: 'Abamectin', active: true, cropGroupId: null },
  { id: 'h2', code: 'HC2', name: 'Emamectin', active: true, cropGroupId: null },
  { id: 'h3', code: 'HC3', name: 'Chất ngừng', active: false, cropGroupId: null },
];
const NHOM: CatalogParent[] = [
  { id: 'g1', code: 'G1', name: 'Cây rau', active: true, cropGroupId: null },
  { id: 'g2', code: 'G2', name: 'Cây củ', active: true, cropGroupId: null },
];
const LOAI: CatalogParent[] = [
  { id: 's1', code: 'S1', name: 'Tía tô', active: true, cropGroupId: 'g1' },
  { id: 's2', code: 'S2', name: 'Khoai', active: true, cropGroupId: 'g2' },
];
const KHO: Record<string, CatalogParent[]> = {
  activeIngredients: HOAT_CHAT,
  cropGroups: NHOM,
  cropSpecies: LOAI,
  inputSuppliers: [],
  diseases: [],
};

const GOC = {
  id: 'p1',
  code: 'T1',
  name: 'Thuốc 1',
  source: 'enterprise',
  status: 'active',
  libraryKey: null,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v-1',
} as const;

const THUOC: Pesticide = {
  ...GOC,
  class: 'INSECTICIDE',
  unit: 'lit',
  dosageForm: null,
  packageForm: null,
  distributionForm: 'PUBLISHED',
  originCountry: 'Brazil',
  supplierId: 's9',
  supplierName: 'Công ty cũ',
  supplierIsActive: false,
  citation: null,
  description: null,
  ingredientsText: null,
  ingredients: [
    {
      activeIngredientId: 'h3',
      activeIngredientName: 'Chất ngừng',
      content: 1.5,
      unit: 'g/l',
      isMain: true,
    },
    {
      activeIngredientId: 'h1',
      activeIngredientName: 'Abamectin',
      content: null,
      unit: '%',
      isMain: false,
    },
  ],
  targets: [
    {
      cropGroupId: 'g1',
      cropGroupName: 'Cây rau',
      cropSpeciesId: 's1',
      cropSpeciesName: 'Tía tô',
      diseaseId: 'd1',
      diseaseName: null,
      preHarvestDays: 7,
      reentryDays: null,
    },
  ],
};

const HOAT_CHAT_BAN_GHI: ActiveIngredient = {
  ...GOC,
  field: 'crop',
  materialGroup: 'FERTILIZER',
  materialClass: 'ORGANIC',
  citation: null,
  controlStatus: 'BANNED',
  description: null,
};

/** Dịch giả: trả khoá, để thấy khoá nào được chọn. */
const t = (key: string, params?: object): string =>
  params ? `${key}|${JSON.stringify(params)}` : key;

describe('form khối dòng lặp của thuốc — hàm lượng, loài theo nhóm cùng dòng (K5, K7)', () => {
  const them = (): ReturnType<typeof buildCatalogForm> =>
    buildCatalogForm(PESTICIDES_SCREEN, 'create');

  it('Thêm: đủ mười bốn control theo thứ tự section; hai khối dòng lặp bắt đầu rỗng (0..n dòng)', () => {
    const form = them();
    expect(Object.keys(form.controls)).toEqual([
      'code',
      'name',
      'class',
      'unit',
      'dosageForm',
      'packageForm',
      'distributionForm',
      'originCountry',
      'supplierId',
      'ingredients',
      'targets',
      'citation',
      'description',
      'isActive',
    ]);
    expect((form.get('ingredients') as FormArray).length).toBe(0);
    expect((form.get('targets') as FormArray).length).toBe(0);
  });

  it('hàm lượng: số không âm, tối đa bốn chữ số lẻ, dấu phẩy hay chấm đều nhận, trần 1.000.000.000', () => {
    const form = buildCatalogForm(PESTICIDES_SCREEN, 'edit', {
      fields: {},
      rows: {
        ingredients: [{ activeIngredientId: 'h1', content: null, unit: '%', isMain: false }],
      },
    });
    const content = form.get('ingredients.0.content');
    const kiem = (v: string): boolean => {
      content?.setValue(v);
      return content?.valid === true;
    };
    expect(kiem('')).toBe(true);
    expect(kiem('18')).toBe(true);
    expect(kiem('18,5')).toBe(true);
    expect(kiem('0.0001')).toBe(true);
    expect(kiem('1000000000')).toBe(true);
    expect(kiem('0.00001')).toBe(false);
    expect(kiem('-1')).toBe(false);
    expect(kiem('abc')).toBe(false);
    expect(kiem('1000000001')).toBe(false);
  });

  it('thân request: hàm lượng thành số (dấu phẩy thành chấm), trống thành null; đơn vị, chất chính theo dòng', () => {
    const form = buildCatalogForm(PESTICIDES_SCREEN, 'edit', {
      fields: {},
      rows: {
        ingredients: [
          { activeIngredientId: 'h1', content: null, unit: ' g/l ', isMain: true },
          { activeIngredientId: 'h2', content: null, unit: '%', isMain: false },
        ],
      },
    });
    form.get('ingredients.0.content')?.setValue('18,5');
    const body = buildCatalogPayload(PESTICIDES_SCREEN, 'edit', form, 'v9');
    expect(body['ingredients']).toEqual([
      { activeIngredientId: 'h1', content: 18.5, unit: 'g/l', isMain: true },
      { activeIngredientId: 'h2', content: null, unit: '%', isMain: false },
    ]);
    expect(body['version']).toBe('v9');
  });

  it('dòng đối tượng phòng trừ: loài khoá khi chưa chọn nhóm; chọn nhóm thì mở; đổi nhóm thì xoá loài; gửi null cho ô trống', () => {
    const form = buildCatalogForm(PESTICIDES_SCREEN, 'edit', {
      fields: {},
      rows: {
        targets: [
          {
            cropGroupId: null,
            cropSpeciesId: null,
            diseaseId: 'd1',
            preHarvestDays: 7,
            reentryDays: null,
          },
          {
            cropGroupId: 'g1',
            cropSpeciesId: 's1',
            diseaseId: 'd2',
            preHarvestDays: null,
            reentryDays: 1,
          },
        ],
      },
    });
    const loai0 = form.get('targets.0.cropSpeciesId');
    expect(loai0?.disabled).toBe(true);
    expect(form.get('targets.1.cropSpeciesId')?.enabled).toBe(true);

    form.get('targets.0.cropGroupId')?.setValue('g2');
    expect(loai0?.enabled).toBe(true);

    form.get('targets.1.cropGroupId')?.setValue('g2');
    expect(form.get('targets.1.cropSpeciesId')?.value).toBe('');
    form.get('targets.1.cropGroupId')?.setValue('');
    expect(form.get('targets.1.cropSpeciesId')?.disabled).toBe(true);

    form.get('targets.0.cropGroupId')?.setValue('');
    const body = buildCatalogPayload(PESTICIDES_SCREEN, 'edit', form);
    expect((body['targets'] as unknown[])[0]).toEqual({
      cropGroupId: null,
      cropSpeciesId: null,
      diseaseId: 'd1',
      preHarvestDays: 7,
      reentryDays: null,
    });
  });

  it('dòng hoạt chất bắt buộc chọn hoạt chất và đơn vị; hoạt chất lặp ở dòng đứng sau báo lỗi lặp (PB-BR-03)', () => {
    const form = buildCatalogForm(PESTICIDES_SCREEN, 'edit', {
      fields: {},
      rows: {
        ingredients: [
          { activeIngredientId: 'h1', content: null, unit: '%', isMain: false },
          { activeIngredientId: '', content: null, unit: '', isMain: false },
        ],
      },
    });
    expect(form.get('ingredients.1.activeIngredientId')?.hasError('catalogRule')).toBe(true);
    expect(form.get('ingredients.1.unit')?.hasError('catalogRule')).toBe(true);
    form.get('ingredients.1.activeIngredientId')?.setValue('h1');
    const loi = form.get('ingredients.1.activeIngredientId')?.errors?.['catalogRule'] as {
      messageKey: string;
    };
    expect(loi.messageKey).toBe('nongNghiep.pesticides.validation.ingredientRepeated');
    expect(form.get('ingredients.0.activeIngredientId')?.valid).toBe(true);
  });
});

describe('form hoạt chất — Lĩnh vực không gửi, phân loại theo nhóm vật tư (K7, HC-BR-02)', () => {
  it('thân request: không có `field`; nhóm, phân loại, tình trạng trống thành null; Sửa mang version', () => {
    const form = buildCatalogForm(ACTIVE_INGREDIENTS_SCREEN, 'create');
    expect(form.get('field')?.value).toBe('CROP');
    form.get('code')?.setValue('HC-1');
    form.get('name')?.setValue('Abamectin');
    const body = buildCatalogPayload(ACTIVE_INGREDIENTS_SCREEN, 'create', form);
    expect(body).toEqual({
      code: 'HC-1',
      name: 'Abamectin',
      materialGroup: null,
      materialClass: null,
      citation: null,
      controlStatus: null,
      description: null,
      isActive: true,
    });
    expect('field' in body).toBe(false);
  });
});

describe('CatalogFormStore — danh sách của ô chọn cố định và của dòng lặp', () => {
  let store: CatalogFormStore;

  function dung(screen: CatalogScreenDef, service: unknown): void {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        CatalogFormStore,
        { provide: CATALOG_SCREEN, useValue: screen },
        { provide: service as never, useValue: { get: vi.fn(), create: vi.fn(), update: vi.fn() } },
        { provide: ToastService, useValue: { thanhCong: vi.fn() } },
        {
          provide: CatalogLookupStore,
          useValue: { load: vi.fn(), itemsOf: (l: string) => KHO[l] ?? [] },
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

  const hooks = {
    created: vi.fn(),
    createdAndNew: vi.fn(),
    updated: vi.fn(),
    stale: vi.fn(),
    closed: vi.fn(),
  };
  const keys = (list: readonly { key: string }[] | undefined): string[] =>
    (list ?? []).map((o) => o.key);

  it('phân loại vật tư: khoá khi chưa chọn nhóm; 13 loại thuốc / 5 loại phân bón theo nhóm; đổi nhóm thì xoá phân loại', () => {
    dung(ACTIVE_INGREDIENTS_SCREEN, ActiveIngredientsService);
    store.openCreate(hooks);
    const form = store.form();
    expect(form?.get('materialClass')?.disabled).toBe(true);
    expect(store.comboOptions()['materialClass']).toEqual([]);

    form?.get('materialGroup')?.setValue('PESTICIDE');
    expect(form?.get('materialClass')?.enabled).toBe(true);
    expect(store.comboOptions()['materialClass']).toHaveLength(13);

    form?.get('materialClass')?.setValue('FUNGICIDE');
    form?.get('materialGroup')?.setValue('FERTILIZER');
    expect(form?.get('materialClass')?.value).toBe('');
    expect(keys(store.comboOptions()['materialClass'])).toEqual([
      'INORGANIC',
      'ORGANIC',
      'BIOLOGICAL',
      'MICROBIAL',
      'FOLIAR',
    ]);
    expect(store.announcement()).toContain('nongNghiep.chung.chon.daXoaCon');
  });

  it('form Sửa hoạt chất: nhóm và phân loại điền sẵn, phân loại giữ giá trị (không bị xoá lúc mở)', () => {
    dung(ACTIVE_INGREDIENTS_SCREEN, ActiveIngredientsService);
    store.openEdit(HOAT_CHAT_BAN_GHI, hooks);
    expect(store.form()?.get('materialClass')?.value).toBe('ORGANIC');
    expect(store.form()?.get('materialClass')?.enabled).toBe(true);
    expect(keys(store.comboOptions()['materialClass'])).toContain('ORGANIC');
  });

  it('xuất xứ ngoài danh sách (nhập tệp) vẫn hiện được ở form Sửa, đứng đầu danh sách', () => {
    dung(PESTICIDES_SCREEN, PesticidesService);
    store.openEdit(THUOC, hooks);
    const nuoc = store.comboOptions()['originCountry'] ?? [];
    expect(nuoc[0]).toEqual({ key: 'Brazil', label: 'Brazil' });
    expect(nuoc).toHaveLength(20);
    expect(keys(store.comboOptions()['class'])).toHaveLength(13);
  });

  it('doanh nghiệp đã ngừng hoạt động vẫn hiện ở form Sửa kèm chữ "Ngừng hoạt động" (K7, TBV-BR-02)', () => {
    dung(PESTICIDES_SCREEN, PesticidesService);
    store.openEdit(THUOC, hooks);
    const dn = store.comboOptions()['supplierId'] ?? [];
    expect(dn).toEqual([
      { key: 's9', label: 'Công ty cũ', description: 'nongNghiep.chung.trangThai.inactive' },
    ]);
  });

  it('hoạt chất ở dòng: loại bỏ mục đã chọn ở dòng khác; giữ mục của chính dòng, kể cả đã ngừng hoạt động; mục ngừng khác không hiện', () => {
    dung(PESTICIDES_SCREEN, PesticidesService);
    store.openEdit(THUOC, hooks);
    // Dòng 0 chọn h3 (ngừng), dòng 1 chọn h1; thứ tự theo nguồn.
    expect(keys(store.rowOptions('ingredients', 0, 'activeIngredientId'))).toEqual(['h2', 'h3']);
    expect(keys(store.rowOptions('ingredients', 1, 'activeIngredientId'))).toEqual(['h1', 'h2']);

    store.addRowTo('ingredients');
    expect(keys(store.rowOptions('ingredients', 2, 'activeIngredientId'))).toEqual(['h2']);
    store.form()?.get('ingredients.2.activeIngredientId')?.setValue('h2');
    expect(keys(store.rowOptions('ingredients', 0, 'activeIngredientId'))).toEqual(['h3']);
  });

  it('loài ở dòng đối tượng phòng trừ: chỉ loài của nhóm CÙNG DÒNG; đổi nhóm thì danh sách đổi theo', () => {
    dung(PESTICIDES_SCREEN, PesticidesService);
    store.openEdit(THUOC, hooks);
    expect(keys(store.rowOptions('targets', 0, 'cropSpeciesId'))).toEqual(['s1']);
    store.form()?.get('targets.0.cropGroupId')?.setValue('g2');
    expect(keys(store.rowOptions('targets', 0, 'cropSpeciesId'))).toEqual(['s2']);
    store.form()?.get('targets.0.cropGroupId')?.setValue('');
    expect(store.rowOptions('targets', 0, 'cropSpeciesId')).toEqual([]);
    // Dịch bệnh chưa có tài nguyên: ô chọn rỗng, không lỗi.
    expect(store.rowOptions('targets', 0, 'diseaseId')).toEqual([]);
  });

  it('khối hay ô không phải combobox: danh sách rỗng', () => {
    dung(PESTICIDES_SCREEN, PesticidesService);
    store.openCreate(hooks);
    expect(store.rowOptions('ingredients', 0, 'unit')).toEqual([]);
    expect(store.rowOptions('khongCo', 0, 'x')).toEqual([]);
  });
});

describe('hộp xem — cờ, tag, mã dịch theo nhiều tiền tố (K8)', () => {
  it('valueText: nhiều tiền tố thì lấy tiền tố đầu có câu dịch; không có tiền tố nào thì giữ dạng khoá của tiền tố đầu', () => {
    const dich = (key: string): string =>
      key === 'nongNghiep.fertilizers.class.ORGANIC' ? 'Phân bón hữu cơ' : key;
    const tienTo = ['nongNghiep.pesticides.class', 'nongNghiep.fertilizers.class'];
    expect(valueText('ORGANIC', tienTo, dich)).toBe('Phân bón hữu cơ');
    expect(valueText('LA', tienTo, dich)).toBe('nongNghiep.pesticides.class.LA');
    expect(valueText(null, tienTo, dich)).toBe('—');
  });

  it('hoạt chất: tình trạng kiểm soát là tag đúng tông (Cấm danger, Hạn chế warning); nhóm và phân loại được dịch', () => {
    const view = buildCatalogDetail(ACTIVE_INGREDIENTS_SCREEN, HOAT_CHAT_BAN_GHI, t);
    const tinhTrang = view.items.find((i) => i.label.includes('controlStatus'));
    expect(tinhTrang?.tag).toEqual({
      tone: 'danger',
      label: 'nongNghiep.chung.tinhTrangKiemSoat.BANNED',
    });
    const han = buildCatalogDetail(
      ACTIVE_INGREDIENTS_SCREEN,
      { ...HOAT_CHAT_BAN_GHI, controlStatus: 'RESTRICTED' } as ActiveIngredient,
      t,
    ).items.find((i) => i.label.includes('controlStatus'));
    expect(han?.tag?.tone).toBe('warning');
    const khong = buildCatalogDetail(
      ACTIVE_INGREDIENTS_SCREEN,
      { ...HOAT_CHAT_BAN_GHI, controlStatus: null } as ActiveIngredient,
      t,
    ).items.find((i) => i.label.includes('controlStatus'));
    expect(khong?.tag).toBeNull();
    expect(khong?.text).toBe('—');
  });

  it('thuốc: bảng Hoạt chất — chất chính "Có" hay "—", hàm lượng trống "—"; bảng Đối tượng phòng trừ — dịch bệnh chưa có tên là "—"', () => {
    const view = buildCatalogDetail(PESTICIDES_SCREEN, THUOC, t);
    const [hoatChat, doiTuong] = view.tables;
    expect(hoatChat.rows).toEqual([
      ['1', 'Chất ngừng', '1.5', 'g/l', 'nongNghiep.chung.co'],
      ['2', 'Abamectin', '—', '%', '—'],
    ]);
    expect(doiTuong.rows).toEqual([['1', 'Cây rau', 'Tía tô', '—', '7', '—']]);
    expect(hoatChat.title).toContain('"count":2');
  });
});
