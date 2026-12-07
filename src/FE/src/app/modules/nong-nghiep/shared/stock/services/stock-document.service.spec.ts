import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { STOCK_DOC_SCREEN, type StockDocScreen } from '../models/stock-doc-screen.model';
import { StockDocumentService } from './stock-document.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const SCREEN: StockDocScreen = {
  resource: 'material-receipts',
  i18n: 'materialReceipts',
  kind: 'receipt',
  businessTypes: [],
  columns: ['docNo'],
  hasRecipient: false,
  postedLabelKey: 'x',
  post: { button: 'a', title: 'b', message: 'c', confirm: 'd', toast: 'e' },
};

const DTO = {
  id: 'd1',
  itemKind: 'MATERIAL',
  docType: 'RECEIPT',
  businessType: 'OTHER_IN',
  status: 'POSTED',
  docNo: 'PNK001',
  docDate: '2026-11-28',
  note: null,
  isSystemGenerated: false,
  sourceDocumentId: null,
  sourceDocNo: null,
  originType: null,
  originId: null,
  recipientType: null,
  recipientId: null,
  recipientName: null,
  lineCount: 1,
  postedAt: '2026-11-28T01:00:00Z',
  postedBy: 'an',
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: '3',
  lines: [
    {
      id: 'l1',
      lineNo: 1,
      warehouseId: 'w1',
      warehouseCode: 'K01',
      warehouseName: 'Kho 1',
      itemType: 'FERTILIZER',
      itemId: 'i1',
      itemCode: 'PB1',
      itemName: 'Phân A',
      baseUnit: 'kg',
      unit: null,
      quantity: 10,
      lotNo: 'L1',
      expiryDate: null,
      seasonId: null,
    },
  ],
};

describe('StockDocumentService — card material-receipts.md (khuôn chứng từ kho)', () => {
  let service: StockDocumentService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: STOCK_DOC_SCREEN, useValue: SCREEN },
        StockDocumentService,
      ],
    });
    service = TestBed.inject(StockDocumentService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('list gửi bộ lọc lặp theo tham số lặp, mặc định ngày chứng từ giảm dần, đổi mô hình trạng thái', () => {
    let rows: readonly { status: string; docNo: string }[] = [];
    service
      .list({ page: 1, pageSize: 20, filters: { status: 'DRAFT,POSTED', docDateFrom: '2026-11-01' } })
      .subscribe((p) => (rows = p.items));
    const req = http.expectOne((r) => r.url === '/nong-nghiep/material-receipts');
    expect(req.request.params.getAll('status')).toEqual(['DRAFT', 'POSTED']);
    expect(req.request.params.get('docDateFrom')).toBe('2026-11-01');
    expect(req.request.params.get('sortBy')).toBe('docDate');
    expect(req.request.params.get('sortDescending')).toBe('true');
    req.flush(ok({ items: [DTO], page: 1, pageSize: 20, totalCount: 1 }));
    expect(rows[0]).toMatchObject({ status: 'posted', docNo: 'PNK001' });
  });

  it('get map dòng: đơn vị mặc định về đơn vị gốc, trạng thái POSTED thành posted', () => {
    let unit = '';
    service.get('d1').subscribe((d) => (unit = d.lines[0].unit));
    http.expectOne('/nong-nghiep/material-receipts/d1').flush(ok(DTO));
    expect(unit).toBe('kg');
  });

  it('create POST thân như card; update PUT kèm version; post thân rỗng ở /post', () => {
    service.create({ docDate: '2026-11-28', lines: [] }).subscribe();
    const c = http.expectOne('/nong-nghiep/material-receipts');
    expect(c.request.method).toBe('POST');
    c.flush(ok({ id: 'd2', docNo: 'PNK002' }));

    service.update('d2', { version: '1', lines: [] }).subscribe();
    const u = http.expectOne('/nong-nghiep/material-receipts/d2');
    expect(u.request.method).toBe('PUT');
    expect(u.request.body).toMatchObject({ version: '1' });
    u.flush(ok(null));

    let lineCount = 0;
    service.post('d2').subscribe((r) => (lineCount = r.lineCount));
    const p = http.expectOne('/nong-nghiep/material-receipts/d2/post');
    expect(p.request.method).toBe('POST');
    expect(p.request.body).toEqual({});
    p.flush(ok({ id: 'd2', docNo: 'PNK002', lineCount: 3, postedAt: 'x' }));
    expect(lineCount).toBe(3);
  });

  it('delete gọi DELETE', () => {
    service.delete('d1').subscribe();
    const r = http.expectOne('/nong-nghiep/material-receipts/d1');
    expect(r.request.method).toBe('DELETE');
    r.flush(ok(null));
  });
});
