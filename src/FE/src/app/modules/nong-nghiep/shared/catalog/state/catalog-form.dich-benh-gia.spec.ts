import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  TranslateService,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';
import type { Mock } from 'vitest';

import { ToastService } from '../../../../../core/toast/toast.service';
import { DISEASES_SCREEN } from '../../../diseases/diseases.screen';
import type { Disease } from '../../../diseases/models/disease.model';
import { DiseasesService } from '../../../diseases/services/diseases.service';
import type { PriceItem } from '../../../price-bank/models/price-item.model';
import { PRICE_BANK_SCREEN } from '../../../price-bank/price-bank.screen';
import { PriceBankService } from '../../../price-bank/services/price-bank.service';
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

const p = (
  id: string,
  name: string,
  extra: Partial<CatalogParent> = {},
  active = true,
): CatalogParent => ({ id, code: id.toUpperCase(), name, active, cropGroupId: null, ...extra });

const NHOM = [p('g1', 'Cây rau'), p('g2', 'Cây củ')];
const LOAI = [
  p('s1', 'Tía tô', { cropGroupId: 'g1' }),
  p('s2', 'Khoai', { cropGroupId: 'g2' }),
  p('s3', 'Cải', { cropGroupId: 'g1' }),
];
const TAC_NHAN = [
  p('t1', 'Nấm A', { pathogenGroup: 'FUNGUS' }),
  p('t2', 'Bọ B', { pathogenGroup: 'INSECT' }),
];
const VI_TRI = [p('l1', 'Lá')];
const VAT_TU = [
  p('v1', 'Giống A', { materialGroup: 'CROP_VARIETY', unit: 'kg' }),
  p('t1', 'Thuốc 1', {
    materialGroup: 'PESTICIDE',
    materialClass: 'FUNGICIDE',
    unit: 'lit',
    supplierName: 'Công ty X',
  }),
  p('t2', 'Thuốc 2', { materialGroup: 'PESTICIDE', materialClass: 'HERBICIDE', unit: 'lit' }),
  p('t3', 'Thuốc đã có giá', {
    materialGroup: 'PESTICIDE',
    materialClass: 'FUNGICIDE',
    unit: 'lit',
    priced: true,
  }),
];
const KHO: Record<string, CatalogParent[]> = {
  cropGroups: NHOM,
  cropSpecies: LOAI,
  pathogens: TAC_NHAN,
  diseaseLocations: VI_TRI,
  materials: VAT_TU,
};

const GOC = {
  source: 'enterprise',
  status: 'active',
  libraryKey: null,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v-7',
} as const;

const keys = (opts: readonly { key: unknown }[]): unknown[] => opts.map((o) => o.key);

describe('CatalogFormStore — mở rộng khuôn cho dịch bệnh và ngân hàng giá', () => {
  let api: { get: Mock; create: Mock; update: Mock };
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

  beforeEach(() => {
    api = {
      get: vi.fn(),
      create: vi.fn().mockReturnValue(of({ id: '1' })),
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

  describe('dịch bệnh — ô chọn nhiều và ô cha chỉ thu hẹp', () => {
    beforeEach(() => {
      dung(DISEASES_SCREEN, DiseasesService);
      store.openCreate(hooks);
    });

    it('loài: chưa chọn nhóm thì liệt kê MỌI loài và ô không khoá; chọn nhóm thì chỉ loài của nhóm', () => {
      const form = store.form()!;
      expect(form.get('speciesIds')?.disabled).toBe(false);
      expect(keys(store.comboOptions()['speciesIds'])).toEqual(['s1', 's2', 's3']);
      form.get('cropGroupId')?.setValue('g1');
      expect(keys(store.comboOptions()['speciesIds'])).toEqual(['s1', 's3']);
    });

    it('đổi nhóm KHÔNG xoá loài đã chọn (ngoại lệ có chủ đích của K7) và mục đã chọn vẫn có trong danh sách', () => {
      const form = store.form()!;
      form.get('speciesIds')?.setValue(['s2']);
      form.get('cropGroupId')?.setValue('g1');
      expect(form.get('speciesIds')?.value).toEqual(['s2']);
      expect(keys(store.comboOptions()['speciesIds'])).toEqual(['s2', 's1', 's3']);
      expect(store.announcement()).toBe('');
    });

    it('tác nhân: nhóm thu hẹp danh sách; đổi nhóm thì xoá tác nhân không còn thuộc nhóm, giữ tác nhân còn thuộc', () => {
      const form = store.form()!;
      expect(form.get('pathogenId')?.disabled).toBe(false);
      expect(keys(store.comboOptions()['pathogenId'])).toEqual(['t1', 't2']);
      form.get('pathogenId')?.setValue('t2');
      form.get('pathogenGroup')?.setValue('INSECT');
      expect(form.get('pathogenId')?.value).toBe('t2');
      expect(keys(store.comboOptions()['pathogenId'])).toEqual(['t2']);
      form.get('pathogenGroup')?.setValue('FUNGUS');
      expect(form.get('pathogenId')?.value).toBe('');
      expect(keys(store.comboOptions()['pathogenId'])).toEqual(['t1']);
      expect(store.announcement()).toContain('nongNghiep.chung.chon.daXoaCon');
    });

    it('Lưu: thân gửi mảng loài; nhóm tác nhân và nhóm nuôi trồng chỉ để lọc nên KHÔNG gửi; ô tuỳ chọn trống là null', () => {
      const form = store.form()!;
      form.get('code')?.setValue(' DB-1 ');
      form.get('name')?.setValue('Sâu tơ');
      form.get('speciesIds')?.setValue(['s1', 's3']);
      form.get('pathogenGroup')?.setValue('FUNGUS');
      form.get('cropGroupId')?.setValue('g1');
      form.markAsDirty();
      store.save();
      expect(api.create).toHaveBeenCalledTimes(1);
      const body = api.create.mock.calls[0][0] as Record<string, unknown>;
      expect(body).toMatchObject({
        code: 'DB-1',
        name: 'Sâu tơ',
        field: 'CROP',
        speciesIds: ['s1', 's3'],
        pathogenId: null,
        diseaseLocationId: null,
        legalCategory: null,
        isActive: true,
      });
      expect('pathogenGroup' in body).toBe(false);
      expect('cropGroupId' in body).toBe(false);
    });

    it('thiếu mã và tên: không gửi; loài không bắt buộc nên mảng rỗng vẫn hợp lệ', () => {
      store.save();
      expect(api.create).not.toHaveBeenCalled();
      expect(store.form()?.get('code')?.invalid).toBe(true);
      expect(store.form()?.get('speciesIds')?.valid).toBe(true);
    });

    it('Sửa: loài đã lưu hiện tên dù không có trong nguồn đã nạp', () => {
      const ban: Disease = {
        ...GOC,
        id: 'd1',
        code: 'DB-1',
        name: 'Sâu tơ',
        field: 'crop',
        scientificName: null,
        pathogenId: null,
        pathogenName: null,
        pathogenIsActive: null,
        diseaseLocationId: null,
        diseaseLocationName: null,
        diseaseLocationIsActive: null,
        legalCategory: null,
        citation: null,
        description: null,
        speciesText: 'Loài cũ',
        species: [{ id: 'sx', code: 'SX', name: 'Loài cũ', isActive: false }],
        speciesIds: ['sx'],
      };
      store.openEdit(ban, hooks);
      expect(store.form()?.get('speciesIds')?.value).toEqual(['sx']);
      const moi = store.comboOptions()['speciesIds'];
      expect(moi[0]).toMatchObject({ key: 'sx', label: 'Loài cũ' });
    });
  });

  describe('ngân hàng giá — vật tư đa hình, Mã ↔ Tên, ô suy ra, ô chỉ đọc khi Sửa', () => {
    beforeEach(() => {
      dung(PRICE_BANK_SCREEN, PriceBankService);
      store.openCreate(hooks);
    });

    it('chưa chọn nhóm: phân loại, Mã, Tên khoá; chọn nhóm thì mở và chỉ liệt kê vật tư của nhóm, bỏ vật tư đã có giá', () => {
      const form = store.form()!;
      for (const k of ['materialClass', 'materialId', 'materialIdByName']) {
        expect(form.get(k)?.disabled).toBe(true);
      }
      form.get('materialGroup')?.setValue('PESTICIDE');
      expect(form.get('materialId')?.enabled).toBe(true);
      expect(keys(store.comboOptions()['materialId'])).toEqual(['t1', 't2']);
      expect(keys(store.comboOptions()['materialIdByName'])).toEqual(['t1', 't2']);
      // Mã hiện mã làm nhãn, Tên hiện tên làm nhãn.
      expect(store.comboOptions()['materialId'][0]).toMatchObject({
        label: 'T1',
        description: 'Thuốc 1',
      });
      expect(store.comboOptions()['materialIdByName'][0]).toMatchObject({
        label: 'Thuốc 1',
        description: 'T1',
      });
    });

    it('phân loại chỉ thu hẹp Mã, Tên (không xoá vật tư đã chọn); giống không có phân loại', () => {
      const form = store.form()!;
      form.get('materialGroup')?.setValue('PESTICIDE');
      form.get('materialClass')?.setValue('HERBICIDE');
      expect(keys(store.comboOptions()['materialId'])).toEqual(['t2']);
      form.get('materialId')?.setValue('t2');
      form.get('materialClass')?.setValue('FUNGICIDE');
      expect(form.get('materialId')?.value).toBe('t2');
      expect(keys(store.comboOptions()['materialClass'])).toContain('INSECTICIDE');
      form.get('materialGroup')?.setValue('CROP_VARIETY');
      expect(keys(store.comboOptions()['materialClass'])).toEqual([]);
      expect(keys(store.comboOptions()['materialId'])).toEqual(['v1']);
    });

    it('chọn Mã thì Tên tự điền và ngược lại; đổi nhóm xoá phân loại, Mã, Tên', () => {
      const form = store.form()!;
      form.get('materialGroup')?.setValue('PESTICIDE');
      form.get('materialId')?.setValue('t1');
      expect(form.get('materialIdByName')?.value).toBe('t1');
      form.get('materialIdByName')?.setValue('t2');
      expect(form.get('materialId')?.value).toBe('t2');
      form.get('materialClass')?.setValue('HERBICIDE');
      form.get('materialGroup')?.setValue('FERTILIZER');
      expect(form.get('materialId')?.value).toBe('');
      expect(form.get('materialIdByName')?.value).toBe('');
      expect(form.get('materialClass')?.value).toBe('');
      expect(store.announcement()).toContain('nongNghiep.chung.chon.daXoaCon');
    });

    it('đơn vị tính và doanh nghiệp suy ra từ vật tư đang chọn; không chọn hay giống không có doanh nghiệp thì "—"', () => {
      const form = store.form()!;
      expect(store.derivedText()['unit']).toBe('—');
      form.get('materialGroup')?.setValue('PESTICIDE');
      form.get('materialId')?.setValue('t1');
      expect(store.derivedText()).toEqual({
        unit: 'nongNghiep.chung.donVi.lit',
        supplierName: 'Công ty X',
      });
      form.get('materialGroup')?.setValue('CROP_VARIETY');
      form.get('materialId')?.setValue('v1');
      expect(store.derivedText()['supplierName']).toBe('—');
    });

    it('đơn giá: mặc định 0 hợp lệ; âm hay thập phân bị chặn; gửi số nguyên; không gửi tên, phân loại, ô suy ra', () => {
      const form = store.form()!;
      expect(form.get('unitPrice')?.value).toBe('0');
      form.get('unitPrice')?.setValue('-5');
      expect(form.get('unitPrice')?.invalid).toBe(true);
      form.get('unitPrice')?.setValue('1500.5');
      expect(form.get('unitPrice')?.invalid).toBe(true);
      form.get('materialGroup')?.setValue('PESTICIDE');
      form.get('materialClass')?.setValue('FUNGICIDE');
      form.get('materialIdByName')?.setValue('t1');
      form.get('unitPrice')?.setValue('12000');
      form.markAsDirty();
      const dich = vi.spyOn(TestBed.inject(TranslateService), 'instant');
      store.save();
      const body = api.create.mock.calls[0][0] as Record<string, unknown>;
      expect(body).toEqual({
        materialGroup: 'PESTICIDE',
        materialId: 't1',
        unitPrice: 12000,
        note: null,
        isActive: true,
      });
      // Payload không có `name`: tên ở toast là tên vật tư đang chọn ở ô Tên.
      expect(toast.thanhCong).toHaveBeenCalled();
      expect(dich).toHaveBeenCalledWith('nongNghiep.priceBank.toast.created', { name: 'Thuốc 1' });
    });

    it('thiếu nhóm hay vật tư: không gửi', () => {
      store.save();
      expect(api.create).not.toHaveBeenCalled();
      expect(store.form()?.get('materialGroup')?.invalid).toBe(true);
    });

    it('[Lưu và tạo mới]: giữ nhóm và phân loại, KHÔNG giữ vật tư (vừa có giá) và đơn giá', () => {
      const form = store.form()!;
      form.get('materialGroup')?.setValue('PESTICIDE');
      form.get('materialClass')?.setValue('FUNGICIDE');
      form.get('materialId')?.setValue('t1');
      form.get('unitPrice')?.setValue('900');
      form.markAsDirty();
      store.save(true);
      expect(hooks.createdAndNew).toHaveBeenCalled();
      const moi = store.form()!;
      expect(moi.get('materialGroup')?.value).toBe('PESTICIDE');
      expect(moi.get('materialClass')?.value).toBe('FUNGICIDE');
      expect(moi.get('materialId')?.value).toBe('');
      expect(moi.get('unitPrice')?.value).toBe('0');
    });
  });

  describe('ngân hàng giá — form Sửa', () => {
    const DONG: PriceItem = {
      ...GOC,
      id: 'r1',
      code: 'T9',
      name: 'Thuốc đã ngừng',
      materialGroup: 'PESTICIDE',
      materialId: 'tx',
      materialClass: 'FUNGICIDE',
      unit: 'lit',
      supplierName: 'Công ty cũ',
      materialIsActive: false,
      materialInactive: true,
      unitPrice: 5000,
      note: 'Ghi chú',
    };

    beforeEach(() => {
      dung(PRICE_BANK_SCREEN, PriceBankService);
      store.openEdit(DONG, hooks);
    });

    it('nhóm, phân loại, Mã, Tên chỉ đọc (khoá); đơn giá, ghi chú, hoạt động sửa được', () => {
      const form = store.form()!;
      for (const k of ['materialGroup', 'materialClass', 'materialId', 'materialIdByName']) {
        expect(form.get(k)?.disabled).toBe(true);
      }
      for (const k of ['unitPrice', 'note', 'isActive']) expect(form.get(k)?.enabled).toBe(true);
      expect(form.get('unitPrice')?.value).toBe('5000');
    });

    it('vật tư đã ngừng vẫn hiện ở ô Mã và Tên kèm chữ ngừng; ô suy ra rơi về bản ghi khi nguồn không còn vật tư', () => {
      expect(store.comboOptions()['materialId'][0]).toEqual({
        key: 'tx',
        label: 'T9',
        description: 'nongNghiep.chung.trangThai.inactive',
      });
      expect(store.comboOptions()['materialIdByName'][0]).toMatchObject({
        key: 'tx',
        label: 'Thuốc đã ngừng',
      });
      expect(store.derivedText()).toEqual({
        unit: 'nongNghiep.chung.donVi.lit',
        supplierName: 'Công ty cũ',
      });
    });

    it('Lưu: gửi lại nhóm, id vật tư (ô khoá vẫn có trong thân), đơn giá mới và version', () => {
      store.form()?.get('unitPrice')?.setValue('6000');
      store.form()?.markAsDirty();
      store.save();
      expect(api.update).toHaveBeenCalledWith('r1', {
        materialGroup: 'PESTICIDE',
        materialId: 'tx',
        unitPrice: 6000,
        note: 'Ghi chú',
        isActive: true,
        version: 'v-7',
      });
      expect(hooks.updated).toHaveBeenCalled();
    });
  });
});
