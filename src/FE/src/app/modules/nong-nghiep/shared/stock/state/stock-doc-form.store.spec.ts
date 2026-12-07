import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  type TestRequest,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';

import type { AttachedFile } from '../../models/file-attachment.model';
import { STOCK_DOC_SCREEN, type StockDocScreen } from '../models/stock-doc-screen.model';
import type { StockDocument } from '../models/stock.model';
import { StockDocumentService } from '../services/stock-document.service';
import { StockDocFormStore } from './stock-doc-form.store';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });
const page = (items: unknown[]): object => ok({ items, page: 1, pageSize: 200, totalCount: items.length });

const CONFIG = {
  trackByLot: true,
  trackExpiry: true,
  expiryWarningDays: 30,
  trackBySeason: false,
  allowNegativeStock: false,
  companyWarehouseType: 'PHYSICAL',
  warehouseCodeMode: 'AUTO',
};

const POST = { texts: 'x' };
const screen = (kind: StockDocScreen['kind'], resource: StockDocScreen['resource']): StockDocScreen => ({
  resource,
  i18n: resource === 'material-receipts' ? 'materialReceipts' : 'materialIssues',
  kind,
  businessTypes:
    kind === 'receipt'
      ? [{ wire: 'OTHER_IN', labelKey: 'a', manual: true, isDefault: true }]
      : [
          { wire: 'TO_GROUP', labelKey: 'b', manual: true, isDefault: true },
          { wire: 'TO_HOUSEHOLD', labelKey: 'c', manual: false },
        ],
  columns: ['docNo'],
  hasRecipient: kind === 'issue',
  postedLabelKey: 'x',
  post: { button: 'a', title: 'b', message: 'c', confirm: 'd', toast: POST.texts },
});

function setup(s: StockDocScreen, config: object = CONFIG): { store: StockDocFormStore; http: HttpTestingController } {
  TestBed.configureTestingModule({
    providers: [
      provideZonelessChangeDetection(),
      provideHttpClient(),
      provideHttpClientTesting(),
      { provide: TranslateService, useValue: { instant: (key: string) => key } },
      { provide: STOCK_DOC_SCREEN, useValue: s },
      StockDocumentService,
      StockDocFormStore,
    ],
  });
  const store = TestBed.inject(StockDocFormStore);
  const http = TestBed.inject(HttpTestingController);
  store.init(null);
  flushSources(http, config);
  return { store, http };
}

/** Nạp các nguồn của ô chọn: cấu hình thật, mọi danh sách khác rỗng. */
function flushSources(http: HttpTestingController, config: object): void {
  for (const req of http.match(() => true)) {
    req.flush(req.request.url.endsWith('/material-warehouse-config') ? ok(config) : page([]));
  }
}

function doc(extra: Partial<StockDocument>): StockDocument {
  return {
    id: 'd1',
    docType: 'ISSUE',
    businessType: 'TO_HOUSEHOLD',
    status: 'draft',
    docNo: 'PXK001',
    docDate: '2026-11-28',
    note: null,
    isSystemGenerated: false,
    sourceDocumentId: null,
    sourceDocNo: 'YCCP-1',
    originType: 'REQUISITION',
    originId: 'r1',
    recipientType: 'HOUSEHOLD',
    recipientId: 'h1',
    recipientName: 'Hộ Một',
    lineCount: 1,
    postedAt: null,
    postedBy: null,
    createdAt: null,
    createdBy: null,
    updatedAt: null,
    updatedBy: null,
    version: '2',
    warehouseId: null,
    warehouseName: null,
    fiscalYear: null,
    sourceParty: null,
    rejectReason: null,
    totalQuantity: null,
    totalUnit: null,
    isReceiveResponsible: false,
    warehouseResponsibleUserName: null,
    attachments: [],
    generatedDocuments: [],
    lines: [
      {
        id: 'l1',
        lineNo: 1,
        warehouseId: null,
        warehouseName: null,
        counterWarehouseId: null,
        counterWarehouseName: null,
        itemType: 'PESTICIDE',
        itemId: 'p1',
        itemCode: 'T1',
        itemName: 'Thuốc',
        baseUnit: 'lit',
        unit: 'lit',
        quantity: 5,
        lotNo: null,
        expiryDate: null,
        seasonId: null,
        gradeId: null,
        gradeName: null,
        gradeParentName: null,
        reason: null,
        available: null,
      },
    ],
    ...extra,
  };
}

describe('StockDocFormStore — form chứng từ kho (khuôn 61-…, card material-receipts.md)', () => {
  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('phiếu nhập mở ra với một dòng trống, loại mặc định, ngày hôm nay; số lô và hạn bắt buộc khi công tắc bật', () => {
    const { store } = setup(screen('receipt', 'material-receipts'));
    expect(store.lines.length).toBe(1);
    expect(store.form.controls.businessType.value).toBe('OTHER_IN');
    expect(store.form.controls.docDate.value).not.toBeNull();
    const line = store.lines.at(0).controls;
    expect(line.lotNo.errors).toEqual({ required: true });
    expect(line.expiryDate.errors).toEqual({ required: true });
    expect(line.warehouseId.errors).toEqual({ required: true });
    expect(line.quantity.errors).not.toBeNull();
  });

  it('ô Mặt hàng tìm trên máy chủ: gõ chữ thì hỏi lại từng danh mục kèm searchText; mục đã chọn giữ nhãn khi kết quả đổi', () => {
    const { store, http } = setup(screen('receipt', 'material-receipts'));
    store.searchItems('phân');
    const fertilizers = http.expectOne((r) => r.url === '/nong-nghiep/fertilizers');
    expect(fertilizers.request.params.get('searchText')).toBe('phân');
    fertilizers.flush(
      page([{ id: 'f1', code: 'F1', name: 'Phân NPK', isActive: true, unit: 'kg' }]),
    );
    for (const r of http.match((x) => x.url.startsWith('/nong-nghiep/'))) r.flush(page([]));
    expect(store.itemOptions()).toEqual([{ key: 'FERTILIZER|f1', label: 'Phân NPK', description: 'F1' }]);

    store.lines.at(0).patchValue({ itemKey: 'FERTILIZER|f1' });
    store.searchItems('không có');
    for (const r of http.match((x) => x.url.startsWith('/nong-nghiep/'))) r.flush(page([]));
    expect(store.itemOptions().map((o) => o.key)).toEqual(['FERTILIZER|f1']);
  });

  it('đổi Danh mục: chỉ hỏi danh mục đó, giữ chữ đang gõ và xoá lọc Loại', () => {
    const { store, http } = setup(screen('receipt', 'material-receipts'));
    store.searchItems('bình');
    for (const r of http.match((x) => x.url.startsWith('/nong-nghiep/'))) r.flush(page([]));
    store.setCategory('EQUIPMENT');
    const equipment = http.expectOne((r) => r.url === '/nong-nghiep/equipment');
    expect(equipment.request.params.get('searchText')).toBe('bình');
    equipment.flush(page([]));
    expect(store.materialClass()).toBeNull();
  });

  it('công tắc lô, hạn tắt thì hai ô không bắt buộc (cột vắng hẳn, không ô trống bắt buộc)', () => {
    const { store } = setup(screen('receipt', 'material-receipts'), {
      ...CONFIG,
      trackByLot: false,
      trackExpiry: false,
    });
    const line = store.lines.at(0).controls;
    expect(line.lotNo.errors).toBeNull();
    expect(line.expiryDate.errors).toBeNull();
  });

  it('Lưu hợp lệ POST thân đúng; số lượng gõ dấu phẩy; kiểm không hợp lệ thì không gửi', () => {
    const { store, http } = setup(screen('receipt', 'material-receipts'));
    let saved = '';
    store.save((s) => (saved = s.id));
    http.expectNone('/nong-nghiep/material-receipts');
    const line = store.lines.at(0);
    line.patchValue({
      warehouseId: 'w1',
      itemKey: 'FERTILIZER|i1',
      lotNo: 'L1',
      expiryDate: '2027-12-31',
      quantity: '2,5',
    });
    store.save((s) => (saved = s.id));
    const req: TestRequest = http.expectOne('/nong-nghiep/material-receipts');
    expect(req.request.method).toBe('POST');
    expect(req.request.body.businessType).toBe('OTHER_IN');
    expect(req.request.body.lines[0]).toMatchObject({
      warehouseId: 'w1',
      itemType: 'FERTILIZER',
      itemId: 'i1',
      lotNo: 'L1',
      expiryDate: '2027-12-31',
      quantity: 2.5,
    });
    req.flush(ok({ id: 'new1', docNo: 'PNK009' }));
    expect(saved).toBe('new1');
  });

  it('phiếu không có dòng bị chặn (KHO-TB-01): lỗi ở khối dòng', () => {
    const { store } = setup(screen('receipt', 'material-receipts'));
    store.removeLine(0);
    expect(store.lines.errors).not.toBeNull();
    expect(store.validate()).toBe(false);
  });

  it('phiếu xuất: đổi Kho xuất thì xoá Mặt hàng và Lô của dòng (K7)', () => {
    const { store, http } = setup(screen('issue', 'material-issues'));
    const c = store.lines.at(0).controls;
    c.warehouseId.setValue('w1');
    c.itemKey.setValue('FERTILIZER|i1');
    c.lotNo.setValue('L1');
    c.warehouseId.markAsDirty();
    c.warehouseId.setValue('w2');
    expect(c.itemKey.value).toBeNull();
    expect(c.lotNo.value).toBe('');
    // Chọn mặt hàng ở kho xuất thì tải tồn của kho cho ô Lô, cột Tồn kho.
    for (const req of http.match((r) => r.url.endsWith('/balances'))) req.flush(ok([]));
  });

  it('Đối tượng nhận bắt buộc khi loại TO_GROUP; đổi sang loại khác thì ô bị xoá', () => {
    const { store } = setup(screen('issue', 'material-issues'));
    expect(store.showRecipient()).toBe(true);
    expect(store.form.controls.recipientId.errors).not.toBeNull();
    store.form.controls.recipientId.setValue('g1');
    expect(store.form.controls.recipientId.errors).toBeNull();
    store.form.controls.businessType.markAsDirty();
    store.form.controls.businessType.setValue('DISCARD');
    expect(store.form.controls.recipientId.value).toBeNull();
  });
});

describe('StockDocFormStore — phiếu xuất cấp phát nông hộ sinh từ yêu cầu (spec màn 64 mục 2)', () => {
  afterEach(() => TestBed.inject(HttpTestingController).verify());

  function open(extra: Partial<StockDocument> = {}): { store: StockDocFormStore; http: HttpTestingController } {
    const ctx = setup(screen('issue', 'material-issues'));
    ctx.store.init('d1');
    for (const req of ctx.http.match(() => true)) {
      req.flush(
        req.request.url.endsWith('/material-issues/d1')
          ? ok(toDto(doc(extra)))
          : req.request.url.endsWith('/material-warehouse-config')
            ? ok(CONFIG)
            : page([]),
      );
    }
    return ctx;
  }

  it('chỉ sửa Kho xuất, Số lô, Số lượng: Mặt hàng chỉ đọc, không thêm hay xoá dòng, Loại bị khoá', () => {
    const { store } = open();
    expect(store.fromRequisition()).toBe(true);
    expect(store.notEditable()).toBe(false);
    expect(store.form.controls.businessType.disabled).toBe(true);
    store.appendLine();
    expect(store.lines.length).toBe(1);
    store.removeLine(0);
    expect(store.lines.length).toBe(1);
  });

  it('Lưu không gửi lại loại nghiệp vụ và đối tượng nhận; gửi version', () => {
    const { store, http } = open();
    store.lines.at(0).patchValue({ warehouseId: 'w1', lotNo: 'L1', quantity: '5' });
    store.form.markAsDirty();
    store.save(() => undefined);
    const req = http.expectOne('/nong-nghiep/material-issues/d1');
    expect(req.request.method).toBe('PUT');
    expect('businessType' in req.request.body).toBe(false);
    expect('recipientId' in req.request.body).toBe(false);
    expect(req.request.body.version).toBe('2');
    req.flush(ok(null));
  });

  it('phiếu đã ghi sổ hay hệ thống sinh không còn sửa được (CT2: về trang xem)', () => {
    expect(open({ status: 'posted' }).store.notEditable()).toBe(true);
  });
});

describe('StockDocFormStore — tệp đính kèm (thẻ document-attachments.md §2–§5)', () => {
  afterEach(() => TestBed.inject(HttpTestingController).verify());

  const fileDto = (id: string, name: string): object =>
    ok({ id, originalName: name, contentType: 'application/pdf', sizeBytes: 3 });
  const pdf = (name: string): AttachedFile => ({
    key: `new-${name}`,
    name,
    size: 3,
    file: new File(['abc'], name, { type: 'application/pdf' }),
  });
  const fillLine = (store: StockDocFormStore): void => {
    store.lines.at(0).patchValue({
      warehouseId: 'w1',
      itemKey: 'FERTILIZER|i1',
      lotNo: 'L1',
      expiryDate: '2027-12-31',
      quantity: '2',
    });
  };
  const failBody = (
    code: string,
    fieldErrors: Record<string, unknown> | null = null,
  ): object => ({
    success: false,
    data: null,
    error: { code, type: 'Validation', message: 'x', messageParams: null, fieldErrors },
    traceId: 't',
  });
  const BAD = { status: 400, statusText: 'Bad Request' };

  /** Mở phiếu nhập đang Sửa với hai tệp cũ trên máy chủ. */
  function openWithFiles(): { store: StockDocFormStore; http: HttpTestingController } {
    const ctx = setup(screen('receipt', 'material-receipts'));
    ctx.store.init('d1');
    for (const req of ctx.http.match(() => true)) {
      req.flush(
        req.request.url.endsWith('/material-receipts/d1')
          ? ok({
              ...toDto(doc({ docType: 'RECEIPT', businessType: 'OTHER_IN', originType: null })),
              attachments: [
                { id: 'a1', originalName: 'cu-1.pdf', contentType: 'application/pdf', sizeBytes: 5 },
                { id: 'a2', originalName: 'cu-2.pdf', contentType: 'application/pdf', sizeBytes: 6 },
              ],
            })
          : req.request.url.endsWith('/material-warehouse-config')
            ? ok(CONFIG)
            : page([]),
      );
    }
    // Dòng của phiếu nạp từ máy chủ mang mặt hàng của fixture; điền cho đủ ô bắt buộc của phiếu nhập rồi coi như chưa đổi.
    fillLine(ctx.store);
    ctx.store.form.markAsPristine();
    return ctx;
  }

  it('mỗi loại phiếu một purpose riêng; điều chuyển nông sản cũng có khối tệp', () => {
    const issue = setup(screen('issue', 'material-issues'));
    expect(issue.store.attachments.rule?.purpose).toBe('nong-nghiep-material-issue');
    TestBed.inject(HttpTestingController).verify();
    TestBed.resetTestingModule();
    const produce = setup(screen('transfer', 'produce-transfers'));
    expect(produce.store.attachments.rule?.purpose).toBe('nong-nghiep-produce-transfer');
    expect(produce.store.attachments.rule?.maxFiles).toBe(10);
  });

  it('Thêm: tải lần lượt từng tệp với purpose của loại phiếu rồi mới POST phiếu mang attachmentIds theo thứ tự', () => {
    const { store, http } = setup(screen('receipt', 'material-receipts'));
    fillLine(store);
    store.setAttachments([pdf('a.pdf'), pdf('b.pdf')]);
    expect(store.form.dirty).toBe(true);

    let saved = '';
    store.save((r) => (saved = r.id));

    const first = http.expectOne('/core/files');
    expect((first.request.body as FormData).get('purpose')).toBe('nong-nghiep-material-receipt');
    expect(((first.request.body as FormData).get('file') as File).name).toBe('a.pdf');
    http.expectNone('/nong-nghiep/material-receipts');
    first.flush(fileDto('f1', 'a.pdf'));

    const second = http.expectOne('/core/files');
    expect(((second.request.body as FormData).get('file') as File).name).toBe('b.pdf');
    second.flush(fileDto('f2', 'b.pdf'));

    const post = http.expectOne('/nong-nghiep/material-receipts');
    expect(post.request.method).toBe('POST');
    expect(post.request.body.attachmentIds).toStrictEqual(['f1', 'f2']);
    post.flush(ok({ id: 'new1', docNo: 'PNK009' }));
    expect(saved).toBe('new1');
  });

  it('Thêm không tệp: thân không mang attachmentIds', () => {
    const { store, http } = setup(screen('receipt', 'material-receipts'));
    fillLine(store);
    store.save(() => undefined);
    const post = http.expectOne('/nong-nghiep/material-receipts');
    expect('attachmentIds' in post.request.body).toBe(false);
    post.flush(ok({ id: 'new1', docNo: 'PNK009' }));
  });

  it('một tệp hỏng: KHÔNG POST phiếu, lỗi nêu tên tệp ở khối tệp; lần Lưu sau không tải lại tệp đã xong', () => {
    const { store, http } = setup(screen('receipt', 'material-receipts'));
    fillLine(store);
    store.setAttachments([pdf('tot.pdf'), pdf('hong.pdf')]);

    store.save(() => undefined);
    http.expectOne('/core/files').flush(fileDto('f1', 'tot.pdf'));
    http.expectOne('/core/files').flush(failBody('CORE.FILE.TYPE_NOT_ALLOWED'), BAD);

    http.expectNone('/nong-nghiep/material-receipts');
    // Bảng dịch giả của spec này không thay tham số; tên tệp trong câu được `document-attachments.store.spec.ts` kiểm.
    expect(store.attachments.error()).toContain('nongNghiep.chung.tep.loiTaiLen');
    expect(store.error()).toBeNull();
    expect(store.saving()).toBe(false);
    expect(store.attachments.files()[0]).toMatchObject({ key: 'f1', file: null });

    store.save(() => undefined);
    const again = http.expectOne('/core/files');
    expect(((again.request.body as FormData).get('file') as File).name).toBe('hong.pdf');
    again.flush(fileDto('f2', 'hong.pdf'));
    const post = http.expectOne('/nong-nghiep/material-receipts');
    expect(post.request.body.attachmentIds).toStrictEqual(['f1', 'f2']);
    post.flush(ok({ id: 'new1', docNo: 'PNK009' }));
  });

  it('Sửa: dựng danh sách tệp cũ từ attachments của GET; không đổi tệp thì PUT KHÔNG mang attachmentIds (giữ nguyên)', () => {
    const { store, http } = openWithFiles();
    expect(store.attachments.files().map((f) => f.name)).toStrictEqual(['cu-1.pdf', 'cu-2.pdf']);
    expect(store.attachments.files().every((f) => f.file === null)).toBe(true);

    store.form.controls.note.setValue('đổi ghi chú');
    store.form.markAsDirty();
    store.save(() => undefined);
    const put = http.expectOne('/nong-nghiep/material-receipts/d1');
    expect(put.request.method).toBe('PUT');
    expect('attachmentIds' in put.request.body).toBe(false);
    put.flush(ok(null));
  });

  it('Sửa: gỡ một tệp chỉ là bỏ id khỏi attachmentIds — không gọi DELETE /core/files', () => {
    const { store, http } = openWithFiles();
    store.setAttachments(store.attachments.files().filter((f) => f.key !== 'a1'));
    store.save(() => undefined);
    http.expectNone('/core/files');
    const put = http.expectOne('/nong-nghiep/material-receipts/d1');
    expect(put.request.body.attachmentIds).toStrictEqual(['a2']);
    put.flush(ok(null));
  });

  it('Sửa: gỡ hết tệp gửi [] (khác vắng field)', () => {
    const { store, http } = openWithFiles();
    store.setAttachments([]);
    store.save(() => undefined);
    const put = http.expectOne('/nong-nghiep/material-receipts/d1');
    expect(put.request.body.attachmentIds).toStrictEqual([]);
    put.flush(ok(null));
  });

  it('Sửa: thêm tệp mới nối sau tệp cũ còn giữ', () => {
    const { store, http } = openWithFiles();
    store.setAttachments([...store.attachments.files(), pdf('moi.pdf')]);
    store.save(() => undefined);
    http.expectOne('/core/files').flush(fileDto('f9', 'moi.pdf'));
    const put = http.expectOne('/nong-nghiep/material-receipts/d1');
    expect(put.request.body.attachmentIds).toStrictEqual(['a1', 'a2', 'f9']);
    put.flush(ok(null));
  });

  it('chỉ đổi tệp (không sửa ô nào) vẫn coi là form đã đổi nên [Lưu] gửi PUT', () => {
    const { store, http } = openWithFiles();
    expect(store.hasUnsavedChanges()).toBe(false);
    store.setAttachments([]);
    expect(store.hasUnsavedChanges()).toBe(true);
    store.save(() => undefined);
    http.expectOne('/nong-nghiep/material-receipts/d1').flush(ok(null));
  });

  it('bản tồn đầu kỳ: khai báo lần đầu sửa được tệp; bản do kết chuyển sinh chỉ xem', () => {
    const initial = setup(screen('opening', 'material-opening-stocks'));
    expect(initial.store.attachmentsEditable()).toBe(true);
    TestBed.inject(HttpTestingController).verify();
    TestBed.resetTestingModule();

    const carry = setup(screen('opening', 'material-opening-stocks'));
    carry.store.init('d1');
    for (const req of carry.http.match(() => true)) {
      req.flush(
        req.request.url.endsWith('/material-opening-stocks/d1')
          ? ok({
              ...toDto(
                doc({ docType: 'OPENING', businessType: 'CARRY_FORWARD', isSystemGenerated: true }),
              ),
              attachments: [],
            })
          : req.request.url.endsWith('/material-warehouse-config')
            ? ok(CONFIG)
            : page([]),
      );
    }
    expect(carry.store.attachmentsEditable()).toBe(false);
  });
});

/** Mô hình → dây (chỉ phần mà `mapStockDocument` đọc) để dùng lại `doc()` làm phản hồi `GET`. */
function toDto(d: StockDocument): object {
  return {
    ...d,
    itemKind: 'MATERIAL',
    status: d.status === 'posted' ? 'POSTED' : 'DRAFT',
    lines: d.lines,
  };
}
