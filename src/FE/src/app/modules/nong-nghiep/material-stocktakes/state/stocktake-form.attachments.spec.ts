import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { of, throwError } from 'rxjs';
import type { Mock } from 'vitest';

import { DialogService } from '../../../../shared/components/dialog-host/dialog.service';
import type { AttachedFile } from '../../shared/models/file-attachment.model';
import { DocumentFilesService } from '../../shared/services/document-files.service';
import { LookupOptionsService } from '../../shared/services/lookup-options.service';
import { AttachmentUploadError } from '../../shared/state/document-attachments.store';
import { StockLookupService } from '../../shared/stock/services/stock-lookup.service';
import type { Stocktake } from '../models/stocktake.model';
import { StocktakesService } from '../services/stocktakes.service';
import { StocktakeFormStore } from './stocktake-form.store';

const STOCKTAKE: Stocktake = {
  id: 's1',
  docNo: 'KK-001',
  name: 'Kiểm kê cuối tháng',
  warehouseId: 'w1',
  warehouseCode: 'K1',
  warehouseName: 'Kho 1',
  stocktakeAt: '2026-11-30T00:00:00+07:00',
  note: null,
  status: 'counting',
  lineCount: 1,
  balancedAt: null,
  balancedBy: null,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v1',
  responsibleUserName: null,
  lines: [
    {
      id: 'l1',
      lineNo: 1,
      itemType: 'FERTILIZER',
      itemId: 'f1',
      itemCode: 'F1',
      itemName: 'Phân NPK',
      baseUnit: 'KG',
      lotNo: 'L1',
      expiryDate: null,
      seasonId: null,
      gradeId: null,
      gradeName: null,
      gradeParentName: null,
      bookQuantity: 10,
      actualQuantity: 10,
      difference: 0,
      reason: null,
    },
  ],
  generatedDocuments: [],
  attachments: [
    { id: 'a1', name: 'bien-ban.pdf', contentType: 'application/pdf', size: 5 },
    { id: 'a2', name: 'anh.png', contentType: 'image/png', size: 6 },
  ],
};

const pdf = (name: string): AttachedFile => ({
  key: `new-${name}`,
  name,
  size: 3,
  file: new File(['abc'], name, { type: 'application/pdf' }),
});

/** Tệp đính kèm của form kiểm kê (thẻ document-attachments.md §2, §3, §5): tải lúc Lưu, `attachmentIds` trong thân. */
describe('StocktakeFormStore — tệp đính kèm', () => {
  let service: { get: Mock; create: Mock; update: Mock; balance: Mock; bookData: Mock };
  let files: { upload: Mock };
  let store: StocktakeFormStore;

  beforeEach(() => {
    service = {
      get: vi.fn().mockReturnValue(of(STOCKTAKE)),
      create: vi.fn().mockReturnValue(of({ id: 's2', docNo: 'KK-002' })),
      update: vi.fn().mockReturnValue(of(undefined)),
      balance: vi.fn().mockReturnValue(of({ id: 's1', docNo: 'KK-001', lineCount: 1 })),
      bookData: vi.fn().mockReturnValue(of([])),
    };
    files = {
      upload: vi.fn((file: File) =>
        of({ id: `srv-${file.name}`, name: file.name, contentType: 'application/pdf', size: 3 }),
      ),
    };
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        StocktakeFormStore,
        { provide: StocktakesService, useValue: service },
        { provide: DocumentFilesService, useValue: files },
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
  });

  const updatePayload = (): Record<string, unknown> =>
    (service.update.mock.calls[0] as [string, Record<string, unknown>])[1];

  it('đợt kiểm kê vật tư dùng purpose riêng và bộ kiểu chung của mọi chứng từ', () => {
    expect(store.attachments.rule?.purpose).toBe('nong-nghiep-material-stocktake');
    expect(store.attachments.rule?.formats).toStrictEqual([
      'pdf',
      'docx',
      'xlsx',
      'csv',
      'png',
      'jpeg',
    ]);
  });

  it('Sửa dựng tệp cũ từ attachments; không đổi tệp thì PUT không mang attachmentIds', () => {
    store.init('s1');
    expect(store.attachments.files().map((f) => f.name)).toStrictEqual(['bien-ban.pdf', 'anh.png']);
    store.form.controls.name.setValue('Tên khác');
    store.form.markAsDirty();
    store.save(vi.fn());
    expect(service.update).toHaveBeenCalledTimes(1);
    expect('attachmentIds' in updatePayload()).toBe(false);
    expect(files.upload).not.toHaveBeenCalled();
  });

  it('thêm tệp: tải trước rồi PUT mang toàn bộ id; chỉ đổi tệp cũng đủ để [Lưu] gửi', () => {
    store.init('s1');
    expect(store.hasUnsavedChanges()).toBe(false);
    store.setAttachments([...store.attachments.files(), pdf('moi.pdf')]);
    expect(store.hasUnsavedChanges()).toBe(true);
    store.save(vi.fn());
    expect(files.upload.mock.calls[0][1]).toBe('nong-nghiep-material-stocktake');
    expect(updatePayload()['attachmentIds']).toStrictEqual(['a1', 'a2', 'srv-moi.pdf']);
  });

  it('gỡ hết tệp gửi [] — khác vắng field', () => {
    store.init('s1');
    store.setAttachments([]);
    store.save(vi.fn());
    expect(updatePayload()['attachmentIds']).toStrictEqual([]);
  });

  it('một tệp hỏng: KHÔNG gọi PUT, câu lỗi ở khối tệp, khu lỗi chung trống', () => {
    files.upload.mockReturnValue(throwError(() => new Error('mạng')));
    store.init('s1');
    store.setAttachments([...store.attachments.files(), pdf('hong.pdf')]);
    store.save(vi.fn());
    expect(service.update).not.toHaveBeenCalled();
    expect(store.attachments.error()).toContain('nongNghiep.chung.tep.loiTaiLen');
    expect(store.error()).toBeNull();
  });

  it('Cân bằng từ form: tải tệp, lưu, rồi cân bằng; tệp hỏng thì dừng trước khi lưu', () => {
    store.init('s1');
    store.setAttachments([...store.attachments.files(), pdf('moi.pdf')]);
    let ok = false;
    store.saveAndBalance().subscribe(() => (ok = true));
    expect(ok).toBe(true);
    expect(updatePayload()['attachmentIds']).toStrictEqual(['a1', 'a2', 'srv-moi.pdf']);
    expect(service.balance).toHaveBeenCalledTimes(1);

    service.update.mockClear();
    service.balance.mockClear();
    files.upload.mockReturnValue(throwError(() => new Error('mạng')));
    store.setAttachments([...store.attachments.files(), pdf('hong.pdf')]);
    store.form.markAsDirty();
    let error: unknown;
    store.saveAndBalance().subscribe({ error: (e: unknown) => (error = e) });
    expect(error).toBeInstanceOf(AttachmentUploadError);
    expect(service.update).not.toHaveBeenCalled();
    expect(service.balance).not.toHaveBeenCalled();
    expect(store.handleSaveFailure(error)).toBe(true);
  });

  it('Thêm có tệp: POST mang attachmentIds', () => {
    store.init(null);
    store.setAttachments([pdf('a.pdf')]);
    store.form.controls.warehouseId.setValue('w1');
    store.form.controls.name.setValue('Đợt mới');
    // Bảng nhập chưa có dòng nên `save` không qua kiểm; gọi `saveAndBalance` đi đúng đường tải rồi tạo mới.
    store.saveAndBalance().subscribe({ error: () => undefined });
    expect(
      (service.create.mock.calls[0] as [Record<string, unknown>])[0]['attachmentIds'],
    ).toStrictEqual(['srv-a.pdf']);
  });
});
