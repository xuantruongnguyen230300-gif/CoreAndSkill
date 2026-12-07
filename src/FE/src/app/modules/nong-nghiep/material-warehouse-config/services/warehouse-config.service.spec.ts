import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { toWarehouseConfigPayload, type WarehouseConfigFormValue } from './warehouse-config.mapper';
import { WarehouseConfigService } from './warehouse-config.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO = {
  itemKind: 'MATERIAL',
  companyWarehouseType: 'PHYSICAL',
  groupWarehouseType: 'VIRTUAL',
  householdWarehouseType: 'VIRTUAL',
  warehouseCodeMode: 'AUTO',
  warehouseCodePrefix: 'KHO',
  warehouseCodeSeparator: '-',
  warehouseCodeDigits: 3,
  warehouseCodeMaxLength: 20,
  fiscalYearStartMonth: 1,
  fiscalYearStartDay: 1,
  allowNegativeStock: false,
  trackByLot: true,
  allowNegativeByLot: false,
  trackExpiry: true,
  expiryWarningDays: 30,
  trackBySeason: false,
  allowNegativeBySeason: false,
  numbering: {
    resetEnabled: true,
    resetPeriod: 'MONTH',
    cycleSeparator: '',
    yearFormat: 'yyyy',
    separator: '',
    digits: 3,
    maxLength: 20,
    items: [
      { docType: 'RECEIPT', displayName: null, prefix: 'PNK', preview: 'PNK112026001' },
      { docType: 'ISSUE', displayName: null, prefix: 'PXK', preview: 'PXK112026001' },
      { docType: 'TRANSFER', displayName: null, prefix: 'PDCK', preview: 'PDCK112026001' },
      { docType: 'STOCKTAKE', displayName: null, prefix: 'PKK', preview: 'PKK112026001' },
    ],
  },
  lockedSwitches: ['trackByLot'],
  version: '0',
};

describe('WarehouseConfigService — card material-warehouse-config.md', () => {
  let service: WarehouseConfigService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
        WarehouseConfigService,
      ],
    });
    service = TestBed.inject(WarehouseConfigService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('get đọc bộ cấu hình; version "0" là chưa từng lưu (mặc định); displayName null giữ rỗng để FE tự dịch', () => {
    let isDefault = false;
    let name = 'x';
    service.get().subscribe((c) => {
      isDefault = c.isDefault;
      name = c.numbering.items[0].displayName;
    });
    http.expectOne('/nong-nghiep/material-warehouse-config').flush(ok(DTO));
    expect(isDefault).toBe(true);
    expect(name).toBe('');
  });

  it('save: PUT trả data null nên đọc lại bằng GET để lấy version mới', () => {
    let version = '';
    service.save({ version: '0' }).subscribe((c) => (version = c.version));
    const put = http.expectOne('/nong-nghiep/material-warehouse-config');
    expect(put.request.method).toBe('PUT');
    put.flush(ok(null));
    const get = http.expectOne('/nong-nghiep/material-warehouse-config');
    expect(get.request.method).toBe('GET');
    get.flush(ok({ ...DTO, version: '5' }));
    expect(version).toBe('5');
  });
});

describe('toWarehouseConfigPayload — thân PUT (card §3)', () => {
  const FORM: WarehouseConfigFormValue = {
    companyWarehouseType: 'PHYSICAL',
    warehouseCodeMode: 'MANUAL',
    warehouseCodePrefix: 'KHO',
    warehouseCodeSeparator: '-',
    warehouseCodeDigits: '3',
    warehouseCodeMaxLength: '20',
    fiscalYearStartMonth: '1',
    fiscalYearStartDay: '1',
    allowNegativeStock: false,
    trackByLot: false,
    allowNegativeByLot: false,
    trackExpiry: false,
    expiryWarningDays: '30',
    trackBySeason: false,
    allowNegativeBySeason: false,
    resetEnabled: false,
    resetPeriod: 'MONTH',
    cycleSeparator: '/',
    yearFormat: 'yy',
    separator: '',
    digits: '3',
    maxLength: '20',
    prefixes: { RECEIPT: ' PNK ', ISSUE: 'PXK', TRANSFER: 'PDCK', STOCKTAKE: 'PKK' },
  };
  const NAMES = { RECEIPT: '', ISSUE: '', TRANSFER: '', STOCKTAKE: '' };

  it('mã kho tay thì không gửi tiền tố; hạn dùng tắt thì số ngày null; reset tắt thì bỏ ba ô chu kỳ', () => {
    const p = toWarehouseConfigPayload(FORM, NAMES, '2') as Record<string, unknown>;
    expect(p['warehouseCodePrefix']).toBeNull();
    expect(p['expiryWarningDays']).toBeNull();
    expect(p['version']).toBe('2');
    const n = p['numbering'] as Record<string, unknown>;
    expect(n['resetPeriod']).toBeNull();
    expect(n['cycleSeparator']).toBeNull();
    expect(n['yearFormat']).toBeNull();
  });

  it('bốn dòng loại phiếu đúng thứ tự, tiền tố cắt khoảng trắng, displayName rỗng thành null', () => {
    const p = toWarehouseConfigPayload(FORM, NAMES, '0') as { numbering: { items: Record<string, unknown>[] } };
    expect(p.numbering.items.map((i) => i['docType'])).toEqual(['RECEIPT', 'ISSUE', 'TRANSFER', 'STOCKTAKE']);
    expect(p.numbering.items[0]).toEqual({ docType: 'RECEIPT', prefix: 'PNK', displayName: null });
  });
});
