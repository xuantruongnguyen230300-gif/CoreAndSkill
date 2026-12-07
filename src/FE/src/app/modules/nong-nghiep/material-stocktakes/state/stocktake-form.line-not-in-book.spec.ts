import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { of, throwError } from 'rxjs';
import type { Mock } from 'vitest';

import { type ApiFailure, ApiFailureError } from '../../../../core/http/api-result.model';
import { DialogService } from '../../../../shared/components/dialog-host/dialog.service';
import { DocumentFilesService } from '../../shared/services/document-files.service';
import { LookupOptionsService } from '../../shared/services/lookup-options.service';
import { StockLookupService } from '../../shared/stock/services/stock-lookup.service';
import type { Stocktake, StocktakeLine } from '../models/stocktake.model';
import { StocktakesService } from '../services/stocktakes.service';
import { StocktakeFormStore } from './stocktake-form.store';

const LINE_NOT_IN_BOOK = 'NONGNGHIEP.STOCKTAKE.LINE_NOT_IN_BOOK';

const line = (n: number): StocktakeLine => ({
  id: `l${n}`,
  lineNo: n + 1,
  itemType: 'FERTILIZER',
  itemId: `f${n}`,
  itemCode: `F${n}`,
  itemName: `Phân ${n}`,
  baseUnit: 'KG',
  lotNo: null,
  expiryDate: null,
  seasonId: null,
  gradeId: null,
  gradeName: null,
  gradeParentName: null,
  bookQuantity: 10,
  actualQuantity: 10,
  difference: 0,
  reason: null,
});

const stocktake = (lineCount: number): Stocktake => ({
  id: 's1',
  docNo: 'KK-001',
  name: 'Kiểm kê cuối tháng',
  warehouseId: 'w1',
  warehouseCode: 'K1',
  warehouseName: 'Kho 1',
  stocktakeAt: '2026-11-30T00:00:00+07:00',
  note: null,
  status: 'counting',
  lineCount,
  balancedAt: null,
  balancedBy: null,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v1',
  responsibleUserName: null,
  lines: Array.from({ length: lineCount }, (_, i) => line(i)),
  generatedDocuments: [],
  attachments: [],
});

const notInBook = (...indices: number[]): ApiFailureError => {
  const body: ApiFailure = {
    success: false,
    data: null,
    error: {
      code: 'CORE.VALIDATION.FAILED',
      type: 'V',
      message: 'x',
      messageParams: null,
      fieldErrors: Object.fromEntries(
        indices.map((i) => [`Lines[${i}]`, [{ code: LINE_NOT_IN_BOOK, messageParams: null }]]),
      ),
    },
    traceId: 't',
  };
  return new ApiFailureError(body, 400);
};

/** Spec màn 64, bảng *Mã lỗi → chỗ hiện*: dòng không còn trong sổ sách của kho (`Lines[n]`) báo ở chính dòng đó. */
describe('StocktakeFormStore — dòng không có trong sổ sách (NONGNGHIEP.STOCKTAKE.LINE_NOT_IN_BOOK)', () => {
  let service: { get: Mock; create: Mock; update: Mock; balance: Mock; bookData: Mock };
  let store: StocktakeFormStore;

  function setup(lineCount: number): void {
    service = {
      get: vi.fn().mockReturnValue(of(stocktake(lineCount))),
      create: vi.fn(),
      update: vi.fn(),
      balance: vi.fn(),
      bookData: vi.fn().mockReturnValue(of([])),
    };
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        StocktakeFormStore,
        { provide: StocktakesService, useValue: service },
        { provide: DocumentFilesService, useValue: { upload: vi.fn() } },
        {
          provide: StockLookupService,
          useValue: { warehouses: () => of([]), config: () => of({}) },
        },
        { provide: LookupOptionsService, useValue: { items: () => of([]) } },
        { provide: DialogService, useValue: {} },
        { provide: TranslateService, useValue: { instant: (k: string) => k } },
      ],
    });
    store = TestBed.inject(StocktakeFormStore);
    store.init('s1');
  }

  /** Đổi một ô để [Lưu] gửi `PUT`, máy chủ báo các dòng `indices`. */
  function saveRefused(...indices: number[]): void {
    service.update.mockReturnValue(throwError(() => notInBook(...indices)));
    store.form.controls.name.setValue('Tên khác');
    store.form.markAsDirty();
    store.save(vi.fn());
  }

  it('lỗi hiện ở chính dòng đó, đếm vào số dòng chưa hợp lệ, có trong thanh tin, và đưa focus về ô sai đầu tiên', () => {
    setup(3);
    const before = store.failedSubmits();
    saveRefused(1);
    expect(store.rowErrors(1).line).toBe(`loi.${LINE_NOT_IN_BOOK}`);
    expect(store.rowErrors(0).line).toBeNull();
    expect(store.invalidRowCount()).toBe(1);
    expect(
      store
        .messages()
        .some(
          (m) =>
            m.title.includes(`loi.${LINE_NOT_IN_BOOK}`) && m.target === 'stocktake-row-1-actual',
        ),
    ).toBe(true);
    expect(store.failedSubmits()).toBeGreaterThan(before);
  });

  it('sửa số của dòng KHÔNG xoá lỗi mức dòng; Lưu lại bị chặn ở trình duyệt; lấy lại sổ sách thì hết lỗi', () => {
    setup(2);
    saveRefused(0);
    store.setActual(0, '9');
    store.setReason(0, 'Hao hụt');
    expect(store.rowErrors(0).line).toBe(`loi.${LINE_NOT_IN_BOOK}`);
    store.save(vi.fn());
    expect(service.update).toHaveBeenCalledTimes(1);
    store.loadBook();
    expect(store.invalidRowCount()).toBe(0);
    expect(store.rowErrors(0).line).toBeNull();
  });

  it('dòng đầu bị báo ở trang cục bộ khác hay bị ô tìm ẩn: bỏ lọc và chuyển tới trang chứa nó', () => {
    setup(120);
    store.setSearch('không khớp dòng nào');
    expect(store.visibleIndices()).toHaveLength(0);
    saveRefused(115, 110);
    expect(store.search()).toBe('');
    expect(store.pageIndices()).toContain(110);
  });
});

/** Spec màn 64, mục *Trạng thái* — *kiểm tra dữ liệu*: lỗi kiểm ở trình duyệt cũng đưa dòng lỗi đầu vào trang đang xem. */
describe('StocktakeFormStore — kiểm tra dữ liệu ở trình duyệt đưa dòng lỗi đầu vào trang đang xem', () => {
  let store: StocktakeFormStore;
  let service: { update: Mock };

  beforeEach(() => {
    service = { update: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        StocktakeFormStore,
        {
          provide: StocktakesService,
          useValue: {
            ...service,
            get: vi.fn().mockReturnValue(of(stocktake(120))),
            create: vi.fn(),
            balance: vi.fn(),
            bookData: vi.fn().mockReturnValue(of([])),
          },
        },
        { provide: DocumentFilesService, useValue: { upload: vi.fn() } },
        {
          provide: StockLookupService,
          useValue: { warehouses: () => of([]), config: () => of({}) },
        },
        { provide: LookupOptionsService, useValue: { items: () => of([]) } },
        { provide: DialogService, useValue: {} },
        { provide: TranslateService, useValue: { instant: (k: string) => k } },
      ],
    });
    store = TestBed.inject(StocktakeFormStore);
    store.init('s1');
  });

  it('Kiểm tra dữ liệu: dòng lỗi đầu bị ô tìm ẩn và ở trang cục bộ khác — bỏ lọc, sang trang chứa nó, tăng lần gửi sai', () => {
    store.setActual(110, '');
    store.setActual(115, '');
    store.setSearch('không khớp dòng nào');
    const before = store.failedSubmits();
    expect(store.validate()).toBe(false);
    expect(store.search()).toBe('');
    expect(store.pageIndices()).toContain(110);
    expect(store.failedSubmits()).toBeGreaterThan(before);
  });

  it('Lưu: dòng lỗi đầu ở trang cục bộ khác — sang trang chứa nó, không gửi', () => {
    store.setActual(70, '');
    expect(store.pageIndices()).not.toContain(70);
    store.save(vi.fn());
    expect(service.update).not.toHaveBeenCalled();
    expect(store.pageIndices()).toContain(70);
  });

  it('dòng lỗi đầu đã ở trang đang xem: giữ lọc và trang', () => {
    store.setActual(3, '');
    store.setSearch('Phân 3');
    expect(store.validate()).toBe(false);
    expect(store.search()).toBe('Phân 3');
    expect(store.pageIndices()).toContain(3);
  });
});
