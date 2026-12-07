import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type { TranslateService } from '@ngx-translate/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import { danhSachTrang } from '../../../../core/http/crud';
import type { PageQuery, PagedList } from '../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import { dungNguonNhapHttp } from '../../../../core/nhap-tep/nguon-nhap-http';
import type { NguonNhapTep } from '../../../../core/nhap-tep/nhap-tep.model';
import type {
  CreateSubjectPayload,
  CreatedSubjectDto,
  SubjectDto,
  UpdateSubjectPayload,
} from '../models/subject.dto';
import { SUBJECT_IMPORT_FIELDS } from '../models/subject-import';
import type { Subject } from '../models/subject.model';
import { mapSubject } from './subjects.mapper';

/**
 * Card Môn học — endpoint `trung-tam/subjects` (đường dẫn ngắn: interceptor ghép base, luật F19). `list` KHÔNG mang
 * `MAN_TU_HIEN_LOI`: hộp lỗi của interceptor là nơi hiện câu của lần tải hỏng. Mọi lệnh ghi mang cờ (F43) — màn tự hiện
 * lỗi theo bảng *Mã lỗi → chỗ hiện* của spec (K7). Lệnh ghi không retry (F52); mỗi lời gọi có timeout (F42).
 *
 * `POST` chỉ trả `{ id }`, `PUT` trả `null`: màn tải lại danh sách sau khi ghi để có `version` mới.
 */
@Injectable({ providedIn: 'root' })
export class SubjectsService {
  private readonly http = inject(HttpClient);
  private readonly duongDan = '/trung-tam/subjects';
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  list(q: PageQuery): Observable<PagedList<Subject>> {
    return danhSachTrang<SubjectDto, Subject>(this.http, this.duongDan, q, mapSubject).pipe(
      timeout(TIMEOUT_MAC_DINH),
    );
  }

  /**
   * Một môn học cho hộp chi tiết chỉ đọc (K9, `CH-BR-08` — endpoint §2 của card). KHÔNG mang `MAN_TU_HIEN_LOI` (K7: lệnh đọc
   * một bản ghi): 404 đi đường chung của interceptor, hộp chi tiết không mở.
   */
  get(id: string): Observable<Subject> {
    return this.http
      .get<ApiResult<SubjectDto>>(`${this.duongDan}/${id}`)
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapSubject));
  }

  /**
   * Nguồn của hộp nhập tệp (K10, card §6 tệp mẫu, §7 nhập): luồng chung của Core nối hai request tới `…/import/template` và
   * `…/import`. Một cột Tên môn; máy chủ chặn trùng tên ở đường nhập (MH-BR-12). `translate` do trang truyền vào: phần trình
   * bày dựng từ ngôn ngữ đang dùng lúc gửi.
   */
  importSource(translate: TranslateService): NguonNhapTep {
    return dungNguonNhapHttp(this.http, this.duongDan, SUBJECT_IMPORT_FIELDS, { translate });
  }

  create(payload: CreateSubjectPayload): Observable<CreatedSubjectDto> {
    return this.http
      .post<ApiResult<CreatedSubjectDto>>(this.duongDan, payload, { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData));
  }

  /** `version` từ lần tải danh sách gần nhất; lệch thì 409 `CORE.CONCURRENCY.CONFLICT`, không ghi gì. */
  update(id: string, payload: UpdateSubjectPayload): Observable<void> {
    return this.http
      .put<ApiResult<null>>(`${this.duongDan}/${id}`, payload, { context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(() => undefined),
      );
  }

  /** Xoá mềm. Đang có lớp hoặc giáo viên dùng thì 422 `TRUNGTAM.SUBJECT.IN_USE` (MH-BR-03) — màn mở hộp "đang được dùng". */
  delete(id: string): Observable<void> {
    return this.http.delete<ApiResult<null>>(`${this.duongDan}/${id}`, { context: this.ctx }).pipe(
      timeout(TIMEOUT_MAC_DINH),
      map(() => undefined),
    );
  }
}
