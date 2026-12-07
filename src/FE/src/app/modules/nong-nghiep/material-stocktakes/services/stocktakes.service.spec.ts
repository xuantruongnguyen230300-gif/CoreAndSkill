import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { type StocktakeFormValue, toStocktakeAt, toStocktakePayload } from './stocktakes.mapper';
import { StocktakesService } from './stocktakes.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

describe('StocktakesService — card material-stocktakes.md', () => {
  let service: StocktakesService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting(), StocktakesService],
    });
    service = TestBed.inject(StocktakesService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('list: kho lọc nhiều theo tham số lặp, mặc định Thời gian kiểm kê giảm dần', () => {
    service.list({ page: 1, pageSize: 20, filters: { warehouseId: 'a,b', status: 'IN_PROGRESS' } }).subscribe();
    const req = http.expectOne((r) => r.url === '/nong-nghiep/material-stocktakes');
    expect(req.request.params.getAll('warehouseId')).toEqual(['a', 'b']);
    expect(req.request.params.get('sortBy')).toBe('stocktakeAt');
    req.flush(ok({ items: [], page: 1, pageSize: 20, totalCount: 0 }));
  });

  it('bookData gửi warehouseId và map dòng tồn sổ sách', () => {
    let book = 0;
    service.bookData('w1').subscribe((rows) => (book = rows[0].bookQuantity));
    const req = http.expectOne((r) => r.url === '/nong-nghiep/material-stocktakes/book-data');
    expect(req.request.params.get('warehouseId')).toBe('w1');
    req.flush(
      ok([{ itemType: 'PESTICIDE', itemId: 'i', itemCode: 'T1', itemName: 'Thuốc', baseUnit: 'lit', lotNo: 'L1', expiryDate: null, seasonId: null, bookQuantity: 12 }]),
    );
    expect(book).toBe(12);
  });

  it('balance POST thân rỗng ở /post và map chứng từ sinh kèm', () => {
    let generated = 0;
    service.balance('s1', 'PKK001').subscribe((r) => (generated = r.generatedDocuments.length));
    const req = http.expectOne('/nong-nghiep/material-stocktakes/s1/post');
    expect(req.request.body).toEqual({});
    req.flush(ok({ id: 's1', status: 'BALANCED', generatedDocuments: [{ id: 'd1', docType: 'ISSUE', docNo: 'PXK1' }, { id: 'd2', docType: 'RECEIPT', docNo: 'PNK1' }] }));
    expect(generated).toBe(2);
  });
});

describe('toStocktakePayload — thân Lưu đợt kiểm kê (card §5, §6)', () => {
  const FORM: StocktakeFormValue = {
    warehouseId: 'w1',
    name: ' Kiểm kê cuối tháng ',
    takenAt: '2026-11-30',
    note: '',
    rows: [
      { itemType: 'FERTILIZER', itemId: 'i1', itemCode: 'PB', itemName: 'Phân', baseUnit: 'kg', lotNo: 'L1', expiryDate: null, seasonId: null, bookQuantity: 100, actual: '95', reason: ' Hao hụt ' },
      { itemType: 'FERTILIZER', itemId: 'i2', itemCode: 'PB2', itemName: 'Phân 2', baseUnit: 'kg', lotNo: null, expiryDate: null, seasonId: null, bookQuantity: 5, actual: '5', reason: '' },
    ],
  };

  it('Thêm gửi kho; thời gian kiểm kê là ISO giờ Việt Nam; dòng mang số sổ lúc lấy và số thực tế', () => {
    const p = toStocktakePayload(FORM, { create: true }) as { warehouseId: string; stocktakeAt: string; note: null; lines: Record<string, unknown>[] };
    expect(p.warehouseId).toBe('w1');
    expect(p.stocktakeAt).toBe('2026-11-30T00:00:00+07:00');
    expect(toStocktakeAt('2026-01-02')).toBe('2026-01-02T00:00:00+07:00');
    expect(p.note).toBeNull();
    expect(p.lines[0]).toMatchObject({ bookQuantity: 100, actualQuantity: 95, reason: 'Hao hụt' });
    expect('reason' in p.lines[1]).toBe(false);
  });

  it('Sửa không gửi kho (khoá sau khi tạo) và kèm version', () => {
    const p = toStocktakePayload(FORM, { create: false, version: '3' }) as Record<string, unknown>;
    expect('warehouseId' in p).toBe(false);
    expect(p['version']).toBe('3');
  });
});
