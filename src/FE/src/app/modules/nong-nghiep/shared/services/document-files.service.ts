import { HttpClient, HttpContext, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, tap, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import { luuTepXuat } from '../../../../core/http/tai-tep';
import { TIMEOUT_XUAT_FILE } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import type { DocumentAttachmentDto } from '../models/document-attachment.dto';
import type { DocumentAttachment } from '../models/document-attachment.model';
import { mapDocumentAttachment } from './document-attachment.mapper';

/** Đường tệp của Core (`files.md`), viết ngắn như mọi lời gọi HTTP (F19). */
const FILES_PATH = '/core/files';

/**
 * Tải tệp đính kèm của chứng từ qua cơ chế tệp CỦA CORE (card `document-attachments.md`; `files.md` §1–§2) — module không có endpoint
 * tệp riêng. `upload` gửi từng tệp với `purpose` của loại chứng từ và mang `MAN_TU_HIEN_LOI` (lỗi hiện dưới khối tệp); `download`
 * KHÔNG mang cờ — lỗi tải về đi đường chuẩn (hộp lỗi của interceptor). KHÔNG có `delete`: gỡ tệp chỉ là bỏ id ở lần Sửa (§5). Ghi
 * không retry (F52); timeout là `TIMEOUT_XUAT_FILE` vì tệp lên tới 50 MB (F42, F53).
 */
@Injectable({ providedIn: 'root' })
export class DocumentFilesService {
  private readonly http = inject(HttpClient);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  /** `POST /core/files`: multipart `file` + `purpose`; trả mô tả tệp để gắn vào chứng từ bằng `id`. */
  upload(file: File, purpose: string): Observable<DocumentAttachment> {
    const form = new FormData();
    form.append('file', file, file.name);
    form.append('purpose', purpose);
    return this.http
      .post<ApiResult<DocumentAttachmentDto>>(FILES_PATH, form, { context: this.ctx })
      .pipe(timeout(TIMEOUT_XUAT_FILE), map(unwrapData), map(mapDocumentAttachment));
  }

  /** `GET /core/files/{id}`: thân là chính tệp, `Content-Disposition: attachment`. Lấy `Blob` rồi lưu — không mở thẳng URL API. */
  fetch(id: string): Observable<HttpResponse<Blob>> {
    return this.http
      .get(`${FILES_PATH}/${encodeURIComponent(id)}`, { responseType: 'blob', observe: 'response' })
      .pipe(timeout(TIMEOUT_XUAT_FILE));
  }

  /** Tải một tệp về máy (`luuTepXuat`). Lỗi HTTP đã được interceptor hiện bằng hộp lỗi nên không xử lý lại ở đây. */
  download(id: string): void {
    this.fetch(id)
      .pipe(tap((res) => luuTepXuat(res)))
      .subscribe({ error: () => undefined });
  }
}
