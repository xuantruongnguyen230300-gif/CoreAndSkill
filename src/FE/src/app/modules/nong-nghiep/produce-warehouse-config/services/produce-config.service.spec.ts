import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import type { WarehouseConfigDto } from '../../shared/stock/models/stock.dto';
import { type ProduceConfigFormValue, mapProduceConfig, toProduceConfigPayload } from './produce-config.mapper';
import { ProduceConfigService } from './produce-config.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO: WarehouseConfigDto = {
  itemKind: 'PRODUCE',
  companyWarehouseType: 'PHYSICAL',
  groupWarehouseType: 'VIRTUAL',
  householdWarehouseType: 'VIRTUAL',
  warehouseCodeMode: 'AUTO',
  warehouseCodePrefix: 'NS',
  warehouseCodeSeparator: '-',
  warehouseCodeDigits: 3,
  warehouseCodeMaxLength: 50,
  fiscalYearStartMonth: 1,
  fiscalYearStartDay: 1,
  allowNegativeStock: false,
  trackByLot: true,
  allowNegativeByLot: false,
  trackExpiry: true,
  expiryWarningDays: 7,
  trackBySeason: false,
  allowNegativeBySeason: false,
  trackByGrade: true,
  useGroupWarehouse: true,
  numbering: {
    resetEnabled: false,
    resetPeriod: null,
    cycleSeparator: null,
    yearFormat: null,
    separator: '',
    digits: 3,
    maxLength: 50,
    items: [
      { docType: 'RECEIPT', displayName: '', prefix: 'PNK' },
      { docType: 'ISSUE', displayName: '', prefix: 'PXK' },
      { docType: 'TRANSFER', displayName: '', prefix: 'PDCK' },
      { docType: 'STOCKTAKE', displayName: '', prefix: 'PKK' },
    ],
  },
  lockedSwitches: ['trackByGrade', 'useGroupWarehouse', 'bậy'],
  version: '4',
};

const FORM: ProduceConfigFormValue = {
  companyWarehouseType: 'PHYSICAL',
  useGroupWarehouse: true,
  warehouseCodeMode: 'AUTO',
  warehouseCodePrefix: ' NS ',
  warehouseCodeSeparator: '-',
  warehouseCodeDigits: '4',
  fiscalYearStartMonth: '1',
  fiscalYearStartDay: '1',
  allowNegativeStock: false,
  trackByLot: true,
  allowNegativeByLot: false,
  trackExpiry: false,
  expiryWarningDays: '7',
  trackBySeason: false,
  trackByGrade: true,
  resetEnabled: false,
  resetPeriod: 'MONTH',
  cycleSeparator: '',
  yearFormat: 'yyyy',
  separator: '',
  digits: '5',
  prefixes: { RECEIPT: 'PNK', ISSUE: ' PXK ', TRANSFER: 'PDCK', STOCKTAKE: 'PKK' },
};

describe('ProduceConfigService — card produce-warehouse-config.md', () => {
  let service: ProduceConfigService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting(), ProduceConfigService],
    });
    service = TestBed.inject(ProduceConfigService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('get đọc cấu hình nông sản: hai công tắc riêng, cờ khoá chỉ giữ tên đã biết', () => {
    let got: ReturnType<typeof mapProduceConfig> | null = null;
    service.get().subscribe((c) => (got = c));
    http.expectOne('/nong-nghiep/produce-warehouse-config').flush(ok(DTO));
    expect(got).toMatchObject({ trackByGrade: true, useGroupWarehouse: true, isDefault: false });
    expect((got as unknown as { lockedSwitches: string[] }).lockedSwitches).toEqual([
      'trackByGrade',
      'useGroupWarehouse',
    ]);
  });

  it('chưa lưu (version 0) là mặc định; tiền tố bốn loại phiếu đọc theo docType', () => {
    const c = mapProduceConfig({ ...DTO, version: '0', trackByGrade: undefined, useGroupWarehouse: undefined });
    expect(c.isDefault).toBe(true);
    expect(c.trackByGrade).toBe(false);
    expect(c.numbering.items.map((i) => i.prefix)).toEqual(['PNK', 'PXK', 'PDCK', 'PKK']);
    expect(c.numbering.items[0].preview).toBe('PNK001');
  });

  it('save gửi PUT rồi đọc lại để lấy version mới', () => {
    let version = '';
    service.save({ version: '4' }).subscribe((c) => (version = c.version));
    const put = http.expectOne('/nong-nghiep/produce-warehouse-config');
    expect(put.request.method).toBe('PUT');
    put.flush(ok(null));
    http.expectOne('/nong-nghiep/produce-warehouse-config').flush(ok({ ...DTO, version: '5' }));
    expect(version).toBe('5');
  });
});

describe('toProduceConfigPayload — thân PUT (card §3)', () => {
  it('gửi trackByGrade, useGroupWarehouse; KHÔNG gửi allowNegativeBySeason, độ dài tối đa của mã kho, mã phiếu', () => {
    const p = toProduceConfigPayload(FORM, { RECEIPT: '', ISSUE: '', TRANSFER: '', STOCKTAKE: '' }, '4');
    expect(p).toMatchObject({
      companyWarehouseType: 'PHYSICAL',
      useGroupWarehouse: true,
      trackByGrade: true,
      warehouseCodePrefix: 'NS',
      warehouseCodeDigits: 4,
      version: '4',
    });
    expect('allowNegativeBySeason' in p).toBe(false);
    expect('warehouseCodeMaxLength' in p).toBe(false);
    const numbering = p['numbering'] as Record<string, unknown>;
    expect('maxLength' in numbering).toBe(false);
    expect(numbering['digits']).toBe(5);
    expect((numbering['items'] as { docType: string; prefix: string }[])[1]).toMatchObject({
      docType: 'ISSUE',
      prefix: 'PXK',
      displayName: null,
    });
  });

  it('hạn tắt thì không gửi ngày cảnh báo; mã kho nhập tay thì tiền tố null; không reset thì ba field chu kỳ null', () => {
    const p = toProduceConfigPayload(
      { ...FORM, warehouseCodeMode: 'MANUAL', trackExpiry: false },
      { RECEIPT: '', ISSUE: '', TRANSFER: '', STOCKTAKE: '' },
      '1',
    );
    expect(p['expiryWarningDays']).toBeNull();
    expect(p['warehouseCodePrefix']).toBeNull();
    expect(p['numbering']).toMatchObject({ resetPeriod: null, cycleSeparator: null, yearFormat: null });
  });
});
