import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { Subject, of, throwError } from 'rxjs';

import { type ApiFailure, ApiFailureError } from '../../../../core/http/api-result.model';
import type {
  DocumentAttachment,
  DocumentAttachmentRule,
} from '../models/document-attachment.model';
import type { AttachedFile } from '../models/file-attachment.model';
import { DocumentFilesService } from '../services/document-files.service';
import { AttachmentUploadError, DocumentAttachmentsStore } from './document-attachments.store';

const RULE: DocumentAttachmentRule = {
  purpose: 'nong-nghiep-material-issue',
  formats: ['pdf'],
  maxFiles: 5,
};

const failure = (
  code: string,
  status = 400,
  fieldErrors: ApiFailure['error']['fieldErrors'] = null,
  messageParams: Record<string, string> | null = null,
): ApiFailureError =>
  new ApiFailureError(
    {
      success: false,
      data: null,
      error: { code, type: 'Validation', message: 'x', messageParams, fieldErrors },
      traceId: 't',
    },
    status,
  );

const fresh = (name: string): AttachedFile => ({
  key: `new-${name}`,
  name,
  size: 10,
  file: new File(['x'], name, { type: 'application/pdf' }),
});

const saved = (id: string, name = `${id}.pdf`): DocumentAttachment => ({
  id,
  name,
  contentType: 'application/pdf',
  size: 10,
});

/** Bảng dịch giả: trả khoá kèm tham số để test khẳng định theo khoá. */
const translate = {
  instant: (key: string, params?: Record<string, unknown>): string =>
    params === undefined ? key : `${key}|${JSON.stringify(params)}`,
};

describe('DocumentAttachmentsStore — tải lên lúc Lưu, danh sách id gửi theo thân (card document-attachments.md §2, §3)', () => {
  let upload: ReturnType<typeof vi.fn>;
  let store: DocumentAttachmentsStore;

  const build = (rule: DocumentAttachmentRule | null = RULE): DocumentAttachmentsStore =>
    new DocumentAttachmentsStore(
      { upload } as unknown as DocumentFilesService,
      translate as unknown as TranslateService,
      rule,
    );

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
    upload = vi.fn((file: File) => of(saved(`srv-${file.name}`, file.name)));
    store = build();
  });

  it('reset dựng danh sách tệp cũ từ attachments: key là id, không có nội dung ở trình duyệt', () => {
    store.reset([saved('a'), saved('b')]);
    expect(store.files().map((f) => [f.key, f.file])).toStrictEqual([
      ['a', null],
      ['b', null],
    ]);
    expect(store.ids()).toStrictEqual(['a', 'b']);
  });

  it('upload: tải lần lượt từng tệp vừa chọn đúng purpose, trả id cả danh sách theo thứ tự hiển thị', () => {
    store.reset([saved('cu')]);
    store.setFiles([...store.files(), fresh('m1.pdf'), fresh('m2.pdf')]);
    const order: string[] = [];
    upload.mockImplementation((file: File) => {
      order.push(file.name);
      return of(saved(`srv-${file.name}`, file.name));
    });

    let ids: readonly string[] = [];
    store.upload().subscribe((r) => (ids = r));

    expect(order).toStrictEqual(['m1.pdf', 'm2.pdf']);
    expect(upload.mock.calls.map((c) => c[1])).toStrictEqual([
      'nong-nghiep-material-issue',
      'nong-nghiep-material-issue',
    ]);
    expect(ids).toStrictEqual(['cu', 'srv-m1.pdf', 'srv-m2.pdf']);
    expect(store.files().every((f) => f.file === null)).toBe(true);
  });

  it('upload không tải tệp thứ hai khi tệp thứ nhất chưa xong (lần lượt, không song song)', () => {
    const first = new Subject<DocumentAttachment>();
    upload.mockImplementation((file: File) =>
      file.name === 'a.pdf' ? first : of(saved('srv-b', 'b.pdf')),
    );
    store.setFiles([fresh('a.pdf'), fresh('b.pdf')]);
    store.upload().subscribe();
    expect(upload).toHaveBeenCalledTimes(1);
    first.next(saved('srv-a', 'a.pdf'));
    first.complete();
    expect(upload).toHaveBeenCalledTimes(2);
  });

  it('một tệp hỏng: dừng, lỗi nêu tên tệp, tệp đã xong giữ lại để lần Lưu sau không tải lại', () => {
    upload.mockImplementation((file: File) =>
      file.name === 'hong.pdf'
        ? throwError(() => failure('CORE.FILE.TOO_LARGE', 400, null, { MaxBytes: '52428800' }))
        : of(saved(`srv-${file.name}`, file.name)),
    );
    store.setFiles([fresh('tot.pdf'), fresh('hong.pdf'), fresh('sau.pdf')]);

    let error: unknown;
    store.upload().subscribe({ error: (e: unknown) => (error = e) });

    expect(error).toBeInstanceOf(AttachmentUploadError);
    expect((error as AttachmentUploadError).fileName).toBe('hong.pdf');
    expect(upload).toHaveBeenCalledTimes(2);
    expect(store.error()).toContain('nongNghiep.chung.tep.loiTaiLen');
    expect(store.error()).toContain('hong.pdf');
    const left = store.files();
    expect(left[0]).toMatchObject({ key: 'srv-tot.pdf', file: null });
    expect(left[1].file).not.toBeNull();
    expect(left[2].file).not.toBeNull();

    // Lần Lưu sau: chỉ tải hai tệp còn lại, tệp đã tải không tải lại.
    upload.mockClear();
    upload.mockImplementation((file: File) => of(saved(`srv-${file.name}`, file.name)));
    let ids: readonly string[] = [];
    store.upload().subscribe((r) => (ids = r));
    expect(upload.mock.calls.map((c) => (c[0] as File).name)).toStrictEqual([
      'hong.pdf',
      'sau.pdf',
    ]);
    expect(ids).toStrictEqual(['srv-tot.pdf', 'srv-hong.pdf', 'srv-sau.pdf']);
  });

  it('lỗi tải lên không phải lỗi API (timeout) vẫn thành AttachmentUploadError với câu nêu tên tệp', () => {
    upload.mockImplementation(() => throwError(() => new Error('timeout')));
    store.setFiles([fresh('a.pdf')]);
    let error: unknown;
    store.upload().subscribe({ error: (e: unknown) => (error = e) });
    expect(error).toBeInstanceOf(AttachmentUploadError);
    expect(store.error()).toContain('a.pdf');
  });

  it('không có tệp vừa chọn: không gọi tải lên, trả id hiện có', () => {
    store.reset([saved('a')]);
    let ids: readonly string[] = [];
    store.upload().subscribe((r) => (ids = r));
    expect(upload).not.toHaveBeenCalled();
    expect(ids).toStrictEqual(['a']);
  });

  it('loại không có tệp (rule null): không tải, không gửi field', () => {
    const none = build(null);
    none.setFiles([fresh('a.pdf')]);
    let ids: readonly string[] = ['x'];
    none.upload().subscribe((r) => (ids = r));
    expect(upload).not.toHaveBeenCalled();
    expect(ids).toStrictEqual([]);
    expect(none.field(['a'], true)).toStrictEqual({});
    expect(none.field(['a'], false)).toStrictEqual({});
  });

  it('field POST: có tệp thì gửi attachmentIds, không tệp thì vắng', () => {
    expect(store.field(['a', 'b'], true)).toStrictEqual({ attachmentIds: ['a', 'b'] });
    expect(store.field([], true)).toStrictEqual({});
  });

  it('field PUT: không đổi so với lúc mở thì vắng (giữ nguyên); thêm, bớt, đổi thứ tự thì gửi; gỡ hết thì []', () => {
    store.reset([saved('a'), saved('b')]);
    expect(store.field(['a', 'b'], false)).toStrictEqual({});
    expect(store.field(['a', 'b', 'c'], false)).toStrictEqual({ attachmentIds: ['a', 'b', 'c'] });
    expect(store.field(['a'], false)).toStrictEqual({ attachmentIds: ['a'] });
    expect(store.field(['b', 'a'], false)).toStrictEqual({ attachmentIds: ['b', 'a'] });
    expect(store.field([], false)).toStrictEqual({ attachmentIds: [] });
  });

  it('setFiles xoá lỗi cũ', () => {
    upload.mockImplementation(() => throwError(() => failure('CORE.FILE.TYPE_NOT_ALLOWED')));
    store.setFiles([fresh('a.pdf')]);
    store.upload().subscribe({ error: () => undefined });
    expect(store.error()).not.toBeNull();
    store.setFiles([]);
    expect(store.error()).toBeNull();
  });

  describe('absorbFailure — lỗi AttachmentIds của máy chủ xuống dưới khối tệp', () => {
    it('lấy câu của từng mã AttachmentIds…, trả lỗi đã bỏ các khoá đó', () => {
      const err = failure('CORE.VALIDATION.FAILED', 400, {
        'AttachmentIds[0]': [
          { code: 'NONGNGHIEP.ATTACHMENT.PURPOSE_MISMATCH', messageParams: null },
        ],
        'AttachmentIds.1': [{ code: 'CORE.FILE.NOT_FOUND', messageParams: null }],
        Note: [{ code: 'CORE.VALIDATION.MAX_LENGTH', messageParams: null }],
      });

      const rest = store.absorbFailure(err) as ApiFailureError;

      expect(store.error()).toContain('loi.NONGNGHIEP.ATTACHMENT.PURPOSE_MISMATCH');
      expect(store.error()).toContain('loi.CORE.FILE.NOT_FOUND');
      expect(Object.keys(rest.body?.error.fieldErrors ?? {})).toStrictEqual(['Note']);
      expect(rest.status).toBe(400);
    });

    it('lỗi không có khoá của tệp, hay không phải lỗi API: trả nguyên, không đặt lỗi', () => {
      const err = failure('CORE.VALIDATION.FAILED', 400, {
        Note: [{ code: 'CORE.VALIDATION.MAX_LENGTH', messageParams: null }],
      });
      expect(store.absorbFailure(err)).toBe(err);
      const plain = new Error('x');
      expect(store.absorbFailure(plain)).toBe(plain);
      expect(store.error()).toBeNull();
    });
  });
});
