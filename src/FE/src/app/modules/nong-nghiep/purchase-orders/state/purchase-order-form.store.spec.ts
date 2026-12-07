import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of, throwError } from 'rxjs';
import type { Mock } from 'vitest';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import { ToastService } from '../../../../core/toast/toast.service';
import { HarvestsService } from '../../harvests/services/harvests.service';
import { HouseholdsService } from '../../households/services/households.service';
import { ProcurementPlansService } from '../../procurement-plans/services/procurement-plans.service';
import { SeasonsService } from '../../seasons/services/seasons.service';
import type { AttachedFile } from '../../shared/models/file-attachment.model';
import { DocumentFilesService } from '../../shared/services/document-files.service';
import { LookupOptionsService } from '../../shared/services/lookup-options.service';
import { AttachmentUploadError } from '../../shared/state/document-attachments.store';
import type { PurchaseOrder } from '../models/purchase-order.model';
import { PurchaseOrdersService } from '../services/purchase-orders.service';
import { PurchaseOrderFormStore } from './purchase-order-form.store';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const ORDER: PurchaseOrder = {
  id: 'o1',
  code: 'PTM-2027-0001',
  name: 'Thu mua đợt 1 — hộ A',
  kind: 'plan',
  status: 'draft',
  seasonId: 's1',
  seasonName: 'Tía tô vụ xuân',
  productionGroupId: 'g1',
  productionGroupName: 'Nhóm 1',
  householdId: 'h1',
  householdCode: 'NH-01',
  householdName: 'Hộ A',
  householdPhone: null,
  householdEmail: null,
  householdAddress: null,
  procurementPlanId: 'k1',
  procurementPlanName: 'KHTM 1',
  procurementPeriodId: 'd1',
  procurementPeriodName: 'Đợt 1',
  harvestRound: 1,
  plotId: null,
  plotName: null,
  agriProductId: 'p1',
  agriProductName: 'Tía tô',
  unit: 'kg',
  quantity: 120,
  unitPrice: 8500,
  totalAmount: 1020000,
  debtAmount: 420000,
  paidAmount: 600000,
  expiryDate: '2027-12-31',
  purchaseDate: '2027-05-02',
  completedDate: null,
  completedAt: null,
  qualityPassRate: 60,
  note: null,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v1',
  attachments: [],
  subProducts: [
    {
      id: 'sp1',
      agriProductId: 'p2',
      agriProductName: 'Cành',
      unit: 'kg',
      quantity: 5,
      unitPrice: 3000,
      amount: 15000,
    },
  ],
};

/** Form phiếu thu mua dựng bằng store thật; chỉ các service gọi máy chủ là giả. */
describe('PurchaseOrderFormStore — spec màn 68, mục Trang form', () => {
  let service: { get: Mock; create: Mock; update: Mock; complete: Mock };
  let files: { upload: Mock };
  let store: PurchaseOrderFormStore;

  beforeEach(() => {
    service = {
      get: vi.fn().mockReturnValue(of(ORDER)),
      create: vi.fn().mockReturnValue(of({ id: 'o1' })),
      update: vi.fn().mockReturnValue(of(undefined)),
      complete: vi.fn().mockReturnValue(of(undefined)),
    };
    files = {
      upload: vi.fn((file: File) =>
        of({ id: `srv-${file.name}`, name: file.name, contentType: 'application/pdf', size: 3 }),
      ),
    };
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        PurchaseOrderFormStore,
        { provide: PurchaseOrdersService, useValue: service },
        { provide: DocumentFilesService, useValue: files },
        { provide: SeasonsService, useValue: { get: vi.fn().mockReturnValue(of(null)) } },
        {
          provide: ProcurementPlansService,
          useValue: {
            list: vi.fn().mockReturnValue(of({ items: [] })),
            get: vi.fn().mockReturnValue(of(null)),
          },
        },
        {
          provide: HarvestsService,
          useValue: { list: vi.fn().mockReturnValue(of({ items: [] })) },
        },
        { provide: HouseholdsService, useValue: { get: vi.fn().mockReturnValue(of(null)) } },
        { provide: LookupOptionsService, useValue: { items: vi.fn().mockReturnValue(of([])) } },
        { provide: ToastService, useValue: { thanhCong: vi.fn(), canhBao: vi.fn() } },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    });
    store = TestBed.inject(PurchaseOrderFormStore);
  });

  const fill = (): void => {
    const c = store.form.controls;
    c.quantity.setValue('120');
    c.unitPrice.setValue('8500');
  };

  it('tổng tiền = làm tròn(số lượng × giá) + Σ sản phẩm phụ; Đã trả = tổng − còn nợ (PTM-BR-02, PTM-BR-14)', () => {
    store.init(null);
    fill();
    expect(store.total()).toBe(1020000);
    const sub = store.addSubProduct();
    sub.controls.quantity.setValue('5');
    sub.controls.unitPrice.setValue('3000');
    expect(store.total()).toBe(1035000);
    store.form.controls.debtAmount.setValue('420000');
    expect(store.paid()).toBe(615000);
  });

  it('còn nợ lớn hơn tổng: lỗi dưới ô nêu tổng; đổi số lượng làm còn nợ vượt tổng mới thì ô hiện lỗi, không tự sửa (PTM-TB-01)', () => {
    store.init(null);
    fill();
    const debt = store.form.controls.debtAmount;
    debt.setValue('900000');
    debt.markAsTouched();
    expect(store.errors().debtAmount).toBeNull();
    store.form.controls.quantity.setValue('50');
    expect(store.errors().debtAmount).toBe('nongNghiep.purchaseOrders.validation.debtOverTotal');
    expect(debt.value).toBe('900000');
    expect(store.paid()).toBeNull();
  });

  it('còn nợ là số nguyên đồng không âm; số lượng phải lớn hơn 0', () => {
    store.init(null);
    const c = store.form.controls;
    c.debtAmount.setValue('-1');
    expect(c.debtAmount.invalid).toBe(true);
    c.quantity.setValue('0');
    expect(c.quantity.invalid).toBe(true);
    c.quantity.setValue('1,5');
    expect(c.quantity.valid).toBe(true);
  });

  it('hình thức theo kế hoạch bắt buộc Đợt; hình thức khác không bắt buộc (PTM-AC-01.16)', () => {
    store.init(null);
    expect(store.form.controls.procurementPeriodId.valid).toBe(false);
    store.presetKind('other');
    expect(store.kind()).toBe('other');
    expect(store.form.controls.procurementPeriodId.valid).toBe(true);
    store.form.controls.kind.setValue('plan');
    expect(store.form.controls.procurementPeriodId.valid).toBe(false);
  });

  it('Sửa: nạp đủ ô, sản phẩm phụ và tỉ lệ chất lượng; Lưu nháp gọi PUT với version, không gọi complete', () => {
    store.init('o1');
    expect(store.form.controls.quantity.value).toBe('120');
    expect(store.subProducts.length).toBe(1);
    expect(store.qualityText()).toBe('60');
    store.form.controls.name.setValue('Tên mới');
    store.form.markAsDirty();
    store.save(vi.fn());
    const [id, payload] = service.update.mock.calls[0] as [
      string,
      { version: string; qualityPassRate: number | null; subProducts: unknown[] },
    ];
    expect(id).toBe('o1');
    expect(payload.version).toBe('v1');
    expect(payload.qualityPassRate).toBe(60);
    expect(payload.subProducts).toHaveLength(1);
    expect(service.complete).not.toHaveBeenCalled();
  });

  it('hộp chất lượng chỉ ghi nhận vào form, không gọi máy chủ; lưu cùng Lưu nháp', () => {
    store.init(null);
    store.openQuality();
    expect(store.qualityOpen()).toBe(true);
    store.setQuality('72.5');
    expect(store.qualityOpen()).toBe(false);
    expect(store.qualityText()).toBe('72.5');
    expect(store.form.dirty).toBe(true);
    expect(service.create).not.toHaveBeenCalled();
  });

  it('Hoàn thành từ form: lưu rồi đọc lại version rồi POST complete — HAI lệnh riêng (một lượt xác nhận)', () => {
    service.get.mockReturnValue(of({ ...ORDER, version: 'v9' }));
    store.init('o1');
    store.form.controls.name.setValue('Tên mới');
    store.form.markAsDirty();
    let result = '';
    store.saveAndComplete().subscribe((id) => (result = id));
    expect(service.update).toHaveBeenCalledTimes(1);
    expect(service.complete).toHaveBeenCalledWith('o1', 'v9');
    expect(result).toBe('o1');
  });

  it('phiếu Hoàn thành: store báo closed để trang chuyển về trang xem (PTM-AC-01.11)', () => {
    service.get.mockReturnValue(of({ ...ORDER, status: 'completed' }));
    store.init('o1');
    expect(store.closed()).toBe(true);
  });

  describe('tệp đính kèm (thẻ document-attachments.md §2, §3)', () => {
    const withFiles = {
      ...ORDER,
      attachments: [
        { id: 'a1', name: 'hoa-don.pdf', contentType: 'application/pdf', size: 5 },
        { id: 'a2', name: 'anh.png', contentType: 'image/png', size: 6 },
      ],
    };
    const pdf = (name: string): AttachedFile => ({
      key: `new-${name}`,
      name,
      size: 3,
      file: new File(['abc'], name, { type: 'application/pdf' }),
    });
    const updatePayload = (): Record<string, unknown> =>
      (service.update.mock.calls[0] as [string, Record<string, unknown>])[1];

    beforeEach(() => service.get.mockReturnValue(of(withFiles)));

    it('Sửa dựng danh sách tệp cũ từ attachments; không đổi tệp thì PUT không mang attachmentIds', () => {
      store.init('o1');
      expect(store.attachments.files().map((f) => f.name)).toStrictEqual([
        'hoa-don.pdf',
        'anh.png',
      ]);
      store.form.controls.name.setValue('Tên mới');
      store.form.markAsDirty();
      store.save(vi.fn());
      expect('attachmentIds' in updatePayload()).toBe(false);
      expect(files.upload).not.toHaveBeenCalled();
    });

    it('thêm tệp: tải đúng purpose của phiếu thu mua rồi PUT mang toàn bộ id theo thứ tự', () => {
      store.init('o1');
      store.setAttachments([...store.attachments.files(), pdf('moi.pdf')]);
      expect(store.form.dirty).toBe(true);
      store.save(vi.fn());
      expect(files.upload).toHaveBeenCalledTimes(1);
      expect(files.upload.mock.calls[0][1]).toBe('nong-nghiep-purchase-order');
      expect(updatePayload()['attachmentIds']).toStrictEqual(['a1', 'a2', 'srv-moi.pdf']);
    });

    it('gỡ tệp chỉ bỏ id khỏi danh sách gửi đi', () => {
      store.init('o1');
      store.setAttachments(store.attachments.files().filter((f) => f.key !== 'a2'));
      store.save(vi.fn());
      expect(updatePayload()['attachmentIds']).toStrictEqual(['a1']);
    });

    it('Thêm có tệp: POST mang attachmentIds', () => {
      store.init(null);
      store.setAttachments([pdf('a.pdf')]);
      store.saveAndComplete().subscribe({ error: () => undefined });
      expect(service.create).toHaveBeenCalledTimes(1);
      const body = (service.create.mock.calls[0] as [Record<string, unknown>])[0];
      expect(body['attachmentIds']).toStrictEqual(['srv-a.pdf']);
    });

    it('một tệp hỏng: KHÔNG gọi PUT, câu lỗi ở khối tệp, khu lỗi chung trống', () => {
      files.upload.mockReturnValue(throwError(() => new Error('mạng')));
      store.init('o1');
      store.setAttachments([...store.attachments.files(), pdf('hong.pdf')]);
      store.save(vi.fn());
      expect(service.update).not.toHaveBeenCalled();
      expect(store.attachments.error()).toContain('nongNghiep.chung.tep.loiTaiLen');
      expect(store.error()).toBeNull();
      expect(store.saving()).toBe(false);
    });

    it('Hoàn thành từ form với tệp hỏng: dừng ở bước tải, không lưu, không complete', () => {
      files.upload.mockReturnValue(throwError(() => new Error('mạng')));
      store.init('o1');
      store.setAttachments([...store.attachments.files(), pdf('hong.pdf')]);
      let error: unknown;
      store.saveAndComplete().subscribe({ error: (e: unknown) => (error = e) });
      expect(error).toBeInstanceOf(AttachmentUploadError);
      expect(service.update).not.toHaveBeenCalled();
      expect(service.complete).not.toHaveBeenCalled();
    });

    it('máy chủ từ chối AttachmentIds.n (khoá đã đổi thành đường dẫn dòng lặp): câu hiện dưới khối tệp', () => {
      service.update.mockReturnValue(
        throwError(
          () =>
            new ApiFailureError(
              {
                success: false,
                data: null,
                error: {
                  code: 'CORE.VALIDATION.FAILED',
                  type: 'Validation',
                  message: 'x',
                  messageParams: null,
                  fieldErrors: {
                    'AttachmentIds[0]': [
                      { code: 'NONGNGHIEP.ATTACHMENT.PURPOSE_MISMATCH', messageParams: null },
                    ],
                  },
                },
                traceId: 't',
              },
              400,
            ),
        ),
      );
      store.init('o1');
      store.setAttachments(store.attachments.files().slice(1));
      store.save(vi.fn());
      expect(store.attachments.error()).toContain('NONGNGHIEP.ATTACHMENT.PURPOSE_MISMATCH');
    });
  });
});
