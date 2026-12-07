import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import { danhSachTrang } from '../../../../core/http/crud';
import type { PageQuery, PagedList } from '../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import type {
  CreateClassPayload,
  CreatedClassDto,
  StudyClassDto,
  UpdateClassPayload,
} from '../models/class.dto';
import type { StudyClass } from '../models/class.model';
import { mapStudyClass } from './classes.mapper';

/**
 * Card Lớp học — endpoint `trung-tam/classes` (đường dẫn ngắn: interceptor ghép base, luật F19). `list` KHÔNG mang
 * `MAN_TU_HIEN_LOI`: hộp lỗi của interceptor là nơi hiện câu của lần tải hỏng. `get` và mọi lệnh ghi mang cờ (F43) —
 * màn tự hiện lỗi (không tìm thấy, lỗi theo ô, hộp "đang được dùng"). Lệnh ghi không retry (F52); mỗi lời gọi có
 * timeout (F42). Học phí theo tháng ở `ClassFeesService`, nguồn ô chọn ở `ClassOptionsService`.
 *
 * `POST` chỉ trả `{ id }`, `PUT` trả `null`: màn đọc lại bản ghi khi cần `version` mới.
 */
@Injectable({ providedIn: 'root' })
export class ClassesService {
  private readonly http = inject(HttpClient);
  private readonly duongDan = '/trung-tam/classes';
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  list(q: PageQuery): Observable<PagedList<StudyClass>> {
    return danhSachTrang<StudyClassDto, StudyClass>(
      this.http,
      this.duongDan,
      q,
      mapStudyClass,
    ).pipe(timeout(TIMEOUT_MAC_DINH));
  }

  get(id: string): Observable<StudyClass> {
    return this.http
      .get<ApiResult<StudyClassDto>>(`${this.duongDan}/${id}`, { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapStudyClass));
  }

  create(payload: CreateClassPayload): Observable<CreatedClassDto> {
    return this.http
      .post<ApiResult<CreatedClassDto>>(this.duongDan, payload, { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData));
  }

  /** `version` từ lần đọc bản ghi gần nhất; lệch thì 409 `CORE.CONCURRENCY.CONFLICT`, không ghi gì. */
  update(id: string, payload: UpdateClassPayload): Observable<void> {
    return this.http
      .put<ApiResult<null>>(`${this.duongDan}/${id}`, payload, { context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(() => undefined),
      );
  }

  /** Xoá mềm. Đã có ghi danh thì 422 `TRUNGTAM.CLASS.IN_USE` (LH-BR-08) — màn mở hộp "đang được dùng". */
  delete(id: string): Observable<void> {
    return this.http.delete<ApiResult<null>>(`${this.duongDan}/${id}`, { context: this.ctx }).pipe(
      timeout(TIMEOUT_MAC_DINH),
      map(() => undefined),
    );
  }
}
