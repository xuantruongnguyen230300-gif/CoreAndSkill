import { signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Observable, catchError, concatMap, from, map, of, tap, throwError, toArray } from 'rxjs';

import { ApiFailureError, type ApiFieldError } from '../../../../core/http/api-result.model';
import { dichLoiBatKy } from '../../../../core/http/dich-loi';
import { cauMaCon } from '../../../../shared/forms/field-errors-text';
import type {
  DocumentAttachment,
  DocumentAttachmentRule,
} from '../models/document-attachment.model';
import type { AttachedFile } from '../models/file-attachment.model';
import { DocumentFilesService } from '../services/document-files.service';

/**
 * Khoá lỗi của `attachmentIds` trong `fieldErrors`: `AttachmentIds` hay `AttachmentIds[n]` (card `document-attachments.md` §3), và
 * dạng `AttachmentIds.n` sau khi form đã đổi khoá dòng lặp thành đường dẫn (`withRowKeys`).
 */
const ATTACHMENT_KEY = /^AttachmentIds(\[\d+\]|\.\d+)?$/;

/** Một tệp hỏng lúc tải lên: câu cho người dùng đã nằm ở `DocumentAttachmentsStore.error`, nơi bắt chỉ cần dừng lần Lưu. */
export class AttachmentUploadError extends Error {
  constructor(readonly fileName: string) {
    super(`Không tải được tệp ${fileName}.`);
    this.name = 'AttachmentUploadError';
  }
}

type PendingFile = AttachedFile & { readonly file: File };

/**
 * Trạng thái khối tệp đính kèm của MỘT form chứng từ (kho, kiểm kê, tồn đầu kỳ, phiếu thu mua) — lớp thường, không phải `@Injectable`:
 * store của form dựng nó cùng vòng đời với mình (`new` ở field, `DocumentFilesService` gốc cấp qua `inject`). `rule` là `null` khi
 * loại chứng từ không có tệp (`attachmentRuleOf` trả `null`): khối không vẽ, thân Lưu không mang `attachmentIds`.
 *
 * Luật của thẻ `document-attachments.md` §2, §3, §5: chỉ tải lên lúc bấm Lưu (`upload`), lần lượt từng tệp, đúng `purpose` của loại
 * chứng từ; một tệp hỏng thì dừng, báo dưới khối nêu tên tệp, KHÔNG gọi `POST`/`PUT` chứng từ; tệp đã tải xong trong lượt đó thành tệp
 * "đã có ở máy chủ" (`file: null`, `key` là `id`) nên lần Lưu sau không tải lại. Gỡ tệp là bỏ khỏi danh sách — không gọi `DELETE`.
 */
export class DocumentAttachmentsStore {
  private readonly _files = signal<readonly AttachedFile[]>([]);
  /** Danh sách tệp theo thứ tự hiển thị: tệp đã có ở máy chủ và tệp vừa chọn. */
  readonly files = this._files.asReadonly();
  private readonly _error = signal<string | null>(null);
  /** Câu lỗi dưới khối tệp (đã dịch): tệp tải hỏng hay máy chủ từ chối `attachmentIds`. */
  readonly error = this._error.asReadonly();
  private initialIds: readonly string[] = [];

  constructor(
    private readonly service: DocumentFilesService,
    private readonly translate: TranslateService,
    readonly rule: DocumentAttachmentRule | null,
  ) {}

  /** Điền danh sách từ chi tiết chứng từ (`attachments`), hay về trống khi Thêm. */
  reset(saved: readonly DocumentAttachment[] = []): void {
    this._files.set(saved.map((a) => ({ key: a.id, name: a.name, size: a.size, file: null })));
    this.initialIds = saved.map((a) => a.id);
    this._error.set(null);
  }

  /** Người dùng thêm hay gỡ tệp: danh sách mới thay danh sách cũ, lỗi cũ hết nghĩa. */
  setFiles(files: readonly AttachedFile[]): void {
    this._files.set(files);
    this._error.set(null);
  }

  /** `id` các tệp đã có ở máy chủ, theo thứ tự hiển thị. */
  ids(): readonly string[] {
    return this._files()
      .filter((f) => f.file === null)
      .map((f) => f.key);
  }

  /**
   * Tải mọi tệp vừa chọn, lần lượt từng tệp, rồi trả `id` của TOÀN BỘ danh sách (tệp cũ còn giữ + tệp vừa tải) theo thứ tự hiển thị.
   * Mỗi tệp xong thì được thay bằng bản "đã có ở máy chủ" ngay — tệp hỏng giữa chừng không làm mất việc của các tệp trước nó.
   * Hỏng thì ném `AttachmentUploadError` sau khi đặt `error`.
   */
  upload(): Observable<readonly string[]> {
    const rule = this.rule;
    const pending = this._files().filter((f): f is PendingFile => f.file !== null);
    if (rule === null || pending.length === 0) return of(this.ids());
    this._error.set(null);
    return from(pending).pipe(
      concatMap((p) =>
        this.service.upload(p.file, rule.purpose).pipe(
          tap((saved) => this.markUploaded(p.key, saved)),
          catchError((err: unknown) => {
            this._error.set(this.uploadMessage(p.name, err));
            return throwError(() => new AttachmentUploadError(p.name));
          }),
        ),
      ),
      toArray(),
      map(() => this.ids()),
    );
  }

  /**
   * Field của thân `POST`/`PUT` (thẻ §3). Loại không có tệp: không field. `POST`: chỉ khi có tệp. `PUT`: chỉ khi danh sách ĐỔI so với
   * lúc mở form — vắng field là "giữ nguyên", nên form không đụng tới tệp thì không gửi gì (`[]` là gỡ hết).
   */
  field(ids: readonly string[], creating: boolean): { readonly attachmentIds?: readonly string[] } {
    if (this.rule === null) return {};
    if (creating) return ids.length > 0 ? { attachmentIds: ids } : {};
    const same =
      ids.length === this.initialIds.length && ids.every((id, i) => id === this.initialIds[i]);
    return same ? {} : { attachmentIds: ids };
  }

  /**
   * Lỗi `AttachmentIds…` của máy chủ ở `fieldErrors` hiện dưới khối tệp; trả lỗi đã bỏ các khoá đó để form không hiện lần hai.
   * Lỗi khác (hay không có khoá nào của tệp) trả nguyên.
   */
  absorbFailure(err: unknown): unknown {
    const fields = err instanceof ApiFailureError ? err.body?.error.fieldErrors : undefined;
    if (!(err instanceof ApiFailureError) || !err.body || !fields) return err;
    const mine: ApiFieldError[] = [];
    const rest: Record<string, readonly ApiFieldError[]> = {};
    for (const [key, list] of Object.entries(fields)) {
      if (ATTACHMENT_KEY.test(key)) mine.push(...list);
      else rest[key] = list;
    }
    if (mine.length === 0) return err;
    const texts = [...new Set(mine.map((l) => cauMaCon(this.translate, l)))];
    this._error.set(texts.join(' '));
    return new ApiFailureError(
      { ...err.body, error: { ...err.body.error, fieldErrors: rest } },
      err.status,
    );
  }

  private markUploaded(key: string, saved: DocumentAttachment): void {
    this._files.update((list) =>
      list.map((f) =>
        f.key === key ? { key: saved.id, name: saved.name, size: saved.size, file: null } : f,
      ),
    );
  }

  private uploadMessage(fileName: string, err: unknown): string {
    const reason = dichLoiBatKy(this.translate, err);
    return reason === null || reason === ''
      ? (this.translate.instant('nongNghiep.chung.tep.loiTaiLenKhongRo', {
          tenTep: fileName,
        }) as string)
      : (this.translate.instant('nongNghiep.chung.tep.loiTaiLen', {
          tenTep: fileName,
          lyDo: reason,
        }) as string);
  }
}
