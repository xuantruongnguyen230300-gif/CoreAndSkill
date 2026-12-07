import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { STOCK_DOC_SCREEN } from '../../shared/stock/models/stock-doc-screen.model';
import { StockDocumentService } from '../../shared/stock/services/stock-document.service';
import { MATERIAL_OPENING_STOCKS_SCREEN } from '../material-opening-stocks.screen';
import { OpeningStockDocService, OpeningStocksService } from './opening-stocks.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO = {
  id: 'o1',
  docNo: 'TDK-20260001',
  warehouseId: 'w1',
  warehouseCode: 'K01',
  warehouseName: 'Kho 1',
  responsibleUserId: null,
  responsibleUserName: 'An',
  fiscalYear: 2026,
  origin: 'INITIAL',
  status: 'DRAFT',
  declaredAt: '2026-11-28T03:00:00Z',
  closedAt: null,
  closedBy: null,
  note: null,
  lineCount: 1,
  stockDocumentId: null,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: '1',
  lines: [
    { id: 'l1', lineNo: 1, itemType: 'FERTILIZER', itemId: 'i1', itemCode: 'PB1', itemName: 'Phân A', baseUnit: 'kg', unit: 'kg', quantity: 100, lotNo: 'L1', expiryDate: null, seasonId: null },
  ],
};

describe('OpeningStocksService — card material-opening-stocks.md', () => {
  let service: OpeningStocksService;
  let docService: StockDocumentService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
        OpeningStocksService,
        { provide: STOCK_DOC_SCREEN, useValue: MATERIAL_OPENING_STOCKS_SCREEN },
        { provide: StockDocumentService, useClass: OpeningStockDocService },
      ],
    });
    service = TestBed.inject(OpeningStocksService);
    docService = TestBed.inject(StockDocumentService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('list: bộ lọc lặp theo tham số lặp, mặc định Năm tài chính giảm dần', () => {
    service.list({ page: 1, pageSize: 20, filters: { status: 'DRAFT,CLOSED' } }).subscribe();
    const req = http.expectOne((r) => r.url === '/nong-nghiep/material-opening-stocks');
    expect(req.request.params.getAll('status')).toEqual(['DRAFT', 'CLOSED']);
    expect(req.request.params.get('sortBy')).toBe('fiscalYear');
    expect(req.request.params.get('sortDescending')).toBe('true');
    req.flush(ok({ items: [], page: 1, pageSize: 20, totalCount: 0 }));
  });

  it('carryPreview gửi toYear = fromYear + 1 và đếm số kho đủ điều kiện từ mảng của máy chủ', () => {
    let eligible = -1;
    service.carryPreview(2026).subscribe((p) => (eligible = p.eligibleCount));
    const req = http.expectOne((r) => r.url === '/nong-nghiep/material-opening-stocks/carry-forward/preview');
    expect(req.request.params.get('fromYear')).toBe('2026');
    expect(req.request.params.get('toYear')).toBe('2027');
    req.flush(ok({ eligible: [{ warehouseId: 'a' }, { warehouseId: 'b' }], ineligibleCount: 1, alreadyClosedCount: 0 }));
    expect(eligible).toBe(2);
  });

  it('carryForward gửi warehouseIds null; map kết quả từng kho', () => {
    let outcomes: string[] = [];
    service.carryForward(2026).subscribe((r) => (outcomes = r.results.map((x) => x.outcome)));
    const req = http.expectOne('/nong-nghiep/material-opening-stocks/carry-forward');
    expect(req.request.body).toEqual({ fromYear: 2026, toYear: 2027, warehouseIds: null });
    req.flush(
      ok({
        doneCount: 1,
        alreadyDoneCount: 1,
        failedCount: 1,
        results: [
          { warehouseId: 'a', warehouseCode: 'K1', outcome: 'DONE', errorCode: null, messageParams: null },
          { warehouseId: 'b', warehouseCode: 'K2', outcome: 'ALREADY_DONE', errorCode: null, messageParams: null },
          { warehouseId: 'c', warehouseCode: 'K3', outcome: 'FAILED', errorCode: 'NONGNGHIEP.OPENING_STOCK.PENDING_DOCUMENTS', messageParams: { Count: '2' } },
        ],
      }),
    );
    expect(outcomes).toEqual(['done', 'alreadyDone', 'failed']);
  });

  it('cầu nối chứng từ: get đổi bản tồn đầu kỳ sang mô hình chứng từ; post là Chốt sổ', () => {
    let doc: { status: string; warehouseId: string | null; fiscalYear: number | null; docDate: string } | null = null;
    docService.get('o1').subscribe((d) => (doc = d));
    http.expectOne('/nong-nghiep/material-opening-stocks/o1').flush(ok(DTO));
    expect(doc).toMatchObject({ status: 'draft', warehouseId: 'w1', fiscalYear: 2026, docDate: '2026-11-28' });

    let lines = 0;
    docService.post('o1').subscribe((r) => (lines = r.lineCount));
    const close = http.expectOne('/nong-nghiep/material-opening-stocks/o1/close');
    expect(close.request.method).toBe('POST');
    close.flush(ok({ id: 'o1', status: 'CLOSED', stockDocumentId: 'd9', lineCount: 4 }));
    expect(lines).toBe(4);
  });

  it('bản do kết chuyển sinh là phiếu hệ thống sinh (khoá như CT7)', () => {
    let system = false;
    docService.get('o2').subscribe((d) => (system = d.isSystemGenerated));
    http.expectOne('/nong-nghiep/material-opening-stocks/o2').flush(ok({ ...DTO, id: 'o2', origin: 'CARRY_FORWARD', status: 'CLOSED' }));
    expect(system).toBe(true);
  });
});
