import {
  type StockFormValue,
  type StockPayloadMode,
  toOpeningPayload,
  toStockPayload,
} from './stock.mapper';

const MODE: StockPayloadMode = {
  kind: 'receipt',
  trackByLot: true,
  trackExpiry: true,
  trackBySeason: false,
  recipientRequired: false,
  keepOrigin: false,
};

const FORM: StockFormValue = {
  businessType: 'OTHER_IN',
  docDate: '2026-11-28',
  recipientId: null,
  note: '  Nhập phân  ',
  lines: [
    {
      warehouseId: 'w1',
      counterWarehouseId: null,
      itemKey: 'FERTILIZER|i1',
      lotNo: ' L01 ',
      expiryDate: '2027-12-31',
      seasonId: 's1',
      quantity: '12,5',
      reason: '',
    },
  ],
};

describe('toStockPayload — thân Lưu chứng từ kho (card material-receipts.md §4)', () => {
  it('phiếu nhập: gửi loại, ngày, ghi chú đã cắt; dòng mang lô, hạn khi công tắc bật; mùa vụ tắt thì không gửi', () => {
    const p = toStockPayload(FORM, MODE);
    expect(p).toMatchObject({ businessType: 'OTHER_IN', docDate: '2026-11-28', note: 'Nhập phân' });
    expect(p.lines[0]).toEqual({
      warehouseId: 'w1',
      itemType: 'FERTILIZER',
      itemId: 'i1',
      lotNo: 'L01',
      expiryDate: '2027-12-31',
      quantity: 12.5,
    });
    expect('seasonId' in p.lines[0]).toBe(false);
  });

  it('công tắc lô, hạn tắt thì dòng không có lotNo, expiryDate (máy chủ bỏ qua, lưu null)', () => {
    const p = toStockPayload(FORM, { ...MODE, trackByLot: false, trackExpiry: false });
    expect('lotNo' in p.lines[0]).toBe(false);
    expect('expiryDate' in p.lines[0]).toBe(false);
  });

  it('phiếu xuất không gửi hạn sử dụng (lấy từ lô); đối tượng nhận chỉ gửi khi loại TO_GROUP', () => {
    const issue: StockPayloadMode = { ...MODE, kind: 'issue', recipientRequired: true };
    const p = toStockPayload({ ...FORM, businessType: 'TO_GROUP', recipientId: 'g1' }, issue);
    expect('expiryDate' in p.lines[0]).toBe(false);
    expect(p).toMatchObject({ recipientType: 'PRODUCTION_GROUP', recipientId: 'g1' });
    const other = toStockPayload({ ...FORM, businessType: 'DISPOSAL', recipientId: 'g1' }, { ...issue, recipientRequired: false });
    expect('recipientId' in other).toBe(false);
  });

  it('phiếu điều chuyển gửi kho nhập của dòng; Sửa kèm version', () => {
    const transfer: StockPayloadMode = { ...MODE, kind: 'transfer' };
    const p = toStockPayload(
      { ...FORM, lines: [{ ...FORM.lines[0], counterWarehouseId: 'w2' }] },
      transfer,
      '7',
    );
    expect(p.lines[0].counterWarehouseId).toBe('w2');
    expect(p.version).toBe('7');
  });

  it('phiếu xuất cấp phát sinh từ yêu cầu (keepOrigin) không gửi lại loại và đối tượng nhận', () => {
    const p = toStockPayload(FORM, { ...MODE, kind: 'issue', keepOrigin: true });
    expect('businessType' in p).toBe(false);
    expect('recipientId' in p).toBe(false);
  });
});

describe('toOpeningPayload — thân Khai báo tồn đầu kỳ (card material-opening-stocks.md §4, §5)', () => {
  it('Thêm gửi kho và năm; dòng không mang kho', () => {
    const p = toOpeningPayload(FORM, { ...MODE, kind: 'opening' }, { warehouseId: 'w1', fiscalYear: '2026' });
    expect(p).toMatchObject({ warehouseId: 'w1', fiscalYear: 2026, note: 'Nhập phân' });
    expect('warehouseId' in p.lines[0]).toBe(false);
  });

  it('Sửa không gửi kho, năm (khoá sau khi tạo) và kèm version', () => {
    const p = toOpeningPayload(FORM, { ...MODE, kind: 'opening' }, null, '4');
    expect('warehouseId' in p).toBe(false);
    expect('fiscalYear' in p).toBe(false);
    expect(p.version).toBe('4');
  });
});
