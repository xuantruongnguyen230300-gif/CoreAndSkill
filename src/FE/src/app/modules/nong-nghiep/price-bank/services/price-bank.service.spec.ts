import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';

import { buildCatalogDetail, toRowView } from '../../shared/catalog/state/catalog-view-model';
import { PRICE_ITEM_IMPORT_FIELDS } from '../models/price-item-import';
import type { PriceItemDto } from '../models/price-item.dto';
import { PRICE_BANK_SCREEN } from '../price-bank.screen';
import { mapPriceItem } from './price-bank.mapper';
import { PriceBankService } from './price-bank.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO: PriceItemDto = {
  id: 'r1',
  materialGroup: 'FERTILIZER',
  materialId: 'm1',
  materialCode: 'PB-001',
  materialName: 'Phân hữu cơ vi sinh A',
  materialClass: 'MICROBIAL',
  unit: 'kg',
  supplierName: 'Công ty X',
  materialIsActive: true,
  unitPrice: 12000,
  note: null,
  isActive: true,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v1',
};

const t = (key: string): string => key;

describe('mapPriceItem — dòng ngân hàng giá (card price-bank.md §0)', () => {
  it('mã và tên của dòng là của vật tư; nhóm hạ chữ thường cho khoá dịch; nguồn luôn enterprise', () => {
    expect(mapPriceItem(DTO)).toMatchObject({
      code: 'PB-001',
      name: 'Phân hữu cơ vi sinh A',
      materialGroup: 'FERTILIZER',
      unitPrice: 12000,
      materialInactive: false,
      source: 'enterprise',
      libraryKey: null,
    });
  });

  it('vật tư gốc đã ngừng thì materialInactive bật (thẻ "Vật tư đã ngừng", NHG-AC-03.5)', () => {
    expect(mapPriceItem({ ...DTO, materialIsActive: false }).materialInactive).toBe(true);
  });
});

describe('PRICE_BANK_SCREEN — cấu hình màn (spec 48)', () => {
  it('không Nguồn dữ liệu, không thư viện, không nơi dùng, không thẻ Nhân công; hộp md', () => {
    expect(PRICE_BANK_SCREEN.hasSource).toBe(false);
    expect(PRICE_BANK_SCREEN.library).toBeUndefined();
    expect(PRICE_BANK_SCREEN.inUse).toEqual([]);
    expect(PRICE_BANK_SCREEN.formMode).toBe('dialog');
    expect(PRICE_BANK_SCREEN.columns.map((c) => c.key)).toEqual([
      'code',
      'name',
      'materialGroup',
      'materialClass',
      'unit',
      'unitPrice',
      'status',
    ]);
  });

  it('lưới: đơn giá có dấu ngăn nghìn, không ký hiệu tiền; cột tên kèm thẻ khi vật tư ngừng', () => {
    const dong = toRowView(PRICE_BANK_SCREEN, mapPriceItem(DTO), t);
    expect(String(dong['unitPrice'])).toMatch(/^12\D?000$/);
    expect(dong['materialGroup']).toBe('nongNghiep.priceBank.group.FERTILIZER');
    // Dịch trả nguyên khoá nên rơi về tiền tố đầu (thuốc) — bản dịch thật chọn tiền tố có câu.
    expect(dong['materialClass']).toBe('nongNghiep.pesticides.class.MICROBIAL');
    const badge = PRICE_BANK_SCREEN.columns.find((c) => c.key === 'name')?.badge;
    expect(badge).toMatchObject({ field: 'materialInactive', tone: 'warning' });
    expect(PRICE_BANK_SCREEN.columns.find((c) => c.key === 'unitPrice')?.align).toBe('end');
  });

  it('hộp xem: đơn giá tiền, doanh nghiệp trống là "—"', () => {
    const view = buildCatalogDetail(
      PRICE_BANK_SCREEN,
      mapPriceItem({ ...DTO, supplierName: null, materialClass: null }),
      t,
    );
    const theoNhan = (nhan: string) => view.items.find((i) => i.label === nhan)!;
    expect(theoNhan('nongNghiep.priceBank.form.field.unitPrice').text).toMatch(/12.?000/);
    expect(theoNhan('nongNghiep.priceBank.form.field.supplier').text).toBe('—');
    expect(theoNhan('nongNghiep.priceBank.form.field.materialClass').text).toBe('—');
  });

  it('form: nhóm, phân loại, mã, tên khoá ở Sửa; Mã và Tên đồng bộ nhau; đơn vị, doanh nghiệp là ô suy ra', () => {
    const fields = PRICE_BANK_SCREEN.sections.flatMap((s) => s.fields ?? []);
    const by = (key: string) => fields.find((f) => f.key === key)!;
    for (const key of ['materialGroup', 'materialClass', 'materialId', 'materialIdByName']) {
      expect(by(key).readonlyInEdit).toBe(true);
    }
    expect(by('materialIdByName')).toMatchObject({ mirrorOf: 'materialId', submit: false });
    expect(by('unit').type).toBe('derived');
    expect(by('supplierName').type).toBe('derived');
    expect(by('unitPrice')).toMatchObject({ type: 'integer', required: true, defaultValue: '0' });
  });

  it('toFormValue: Mã và Tên cùng trỏ một vật tư; đơn giá là chữ', () => {
    expect(PRICE_BANK_SCREEN.toFormValue(mapPriceItem(DTO)).fields).toMatchObject({
      materialGroup: 'FERTILIZER',
      materialClass: 'MICROBIAL',
      materialId: 'm1',
      materialIdByName: 'm1',
      unitPrice: '12000',
      isActive: true,
    });
  });
});

describe('PRICE_ITEM_IMPORT_FIELDS — cột tệp nhập (NHG-AC-04.1)', () => {
  it('nhóm, mã, đơn giá (bắt buộc), ghi chú; tên, phân loại, đơn vị, doanh nghiệp không là cột', () => {
    expect(PRICE_ITEM_IMPORT_FIELDS.map((f) => f.key)).toEqual([
      'materialGroup',
      'materialCode',
      'unitPrice',
      'note',
    ]);
    expect(PRICE_ITEM_IMPORT_FIELDS.filter((f) => f.required).map((f) => f.key)).toEqual([
      'materialGroup',
      'materialCode',
      'unitPrice',
    ]);
    const nhom = PRICE_ITEM_IMPORT_FIELDS[0];
    expect(nhom.type === 'choice' ? nhom.options.map((o) => o.code) : []).toEqual([
      'CROP_VARIETY',
      'PESTICIDE',
      'FERTILIZER',
      'ACTIVE_INGREDIENT',
      'EQUIPMENT',
    ]);
  });
});

describe('PriceBankService', () => {
  let service: PriceBankService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: TranslateService, useValue: { instant: (k: string) => k, currentLang: 'vi' } },
      ],
    });
    service = TestBed.inject(PriceBankService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('get() đọc `nong-nghiep/price-bank/<id>` và map; create gửi nhóm, id vật tư, đơn giá', () => {
    let mot: { code: string } | undefined;
    service.get('r1').subscribe((d) => (mot = d));
    httpMock.expectOne('/nong-nghiep/price-bank/r1').flush(ok(DTO));
    expect(mot?.code).toBe('PB-001');

    const thanDung = { materialGroup: 'FERTILIZER', materialId: 'm1', unitPrice: 12000 };
    service.create(thanDung).subscribe();
    const post = httpMock.expectOne('/nong-nghiep/price-bank');
    expect(post.request.body).toEqual(thanDung);
    post.flush(ok({ id: 'pb2' }));
  });
});
