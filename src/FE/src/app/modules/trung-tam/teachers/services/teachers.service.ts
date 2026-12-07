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
  CreateTeacherPayload,
  CreatedTeacherDto,
  TeacherDto,
  UpdateTeacherPayload,
} from '../models/teacher.dto';
import { TEACHER_IMPORT_FIELDS } from '../models/teacher-import';
import type { Teacher } from '../models/teacher.model';
import { mapTeacher } from './teachers.mapper';

/**
 * Card Giáo viên — endpoint `trung-tam/teachers` (đường dẫn ngắn: interceptor ghép base, luật F19). `list` KHÔNG mang
 * `MAN_TU_HIEN_LOI`: hộp lỗi của interceptor là nơi hiện câu của lần tải hỏng. Mọi lệnh ghi mang cờ (F43) — màn tự hiện
 * lỗi theo bảng *Mã lỗi → chỗ hiện* của spec (K7). Lệnh ghi không retry (F52); mỗi lời gọi có timeout (F42).
 *
 * `POST` chỉ trả `{ id }`, `PUT` trả `null`: màn tải lại danh sách sau khi ghi để có `version` mới.
 */
@Injectable({ providedIn: 'root' })
export class TeachersService {
  private readonly http = inject(HttpClient);
  private readonly duongDan = '/trung-tam/teachers';
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  list(q: PageQuery): Observable<PagedList<Teacher>> {
    return danhSachTrang<TeacherDto, Teacher>(this.http, this.duongDan, q, mapTeacher).pipe(
      timeout(TIMEOUT_MAC_DINH),
    );
  }

  /**
   * Một giáo viên cho hộp chi tiết chỉ đọc (K9, `CH-BR-08` — endpoint §2 của card). KHÔNG mang `MAN_TU_HIEN_LOI` (K7: lệnh đọc
   * một bản ghi): 404 đi đường chung của interceptor, hộp chi tiết không mở.
   */
  get(id: string): Observable<Teacher> {
    return this.http
      .get<ApiResult<TeacherDto>>(`${this.duongDan}/${id}`)
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapTeacher));
  }

  /**
   * Nguồn của hộp nhập tệp (K10, card §6 tệp mẫu, §7 nhập): luồng chung của Core nối hai request tới `…/import/template` và
   * `…/import`. Cột Môn dạy ghi TÊN môn, máy chủ tra (GV-BR-07) — không cần quyền đọc môn học. `translate` do trang truyền
   * vào: phần trình bày dựng từ ngôn ngữ đang dùng lúc gửi.
   */
  importSource(translate: TranslateService): NguonNhapTep {
    return dungNguonNhapHttp(this.http, this.duongDan, TEACHER_IMPORT_FIELDS, { translate });
  }

  create(payload: CreateTeacherPayload): Observable<CreatedTeacherDto> {
    return this.http
      .post<ApiResult<CreatedTeacherDto>>(this.duongDan, payload, { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData));
  }

  /** `version` từ lần tải danh sách gần nhất; lệch thì 409 `CORE.CONCURRENCY.CONFLICT`, không ghi gì. */
  update(id: string, payload: UpdateTeacherPayload): Observable<void> {
    return this.http
      .put<ApiResult<null>>(`${this.duongDan}/${id}`, payload, { context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(() => undefined),
      );
  }

  /** Xoá mềm. Đang gán cho lớp thì 422 `TRUNGTAM.TEACHER.IN_USE` (GV-BR-04) — màn mở hộp "đang được dùng". */
  delete(id: string): Observable<void> {
    return this.http.delete<ApiResult<null>>(`${this.duongDan}/${id}`, { context: this.ctx }).pipe(
      timeout(TIMEOUT_MAC_DINH),
      map(() => undefined),
    );
  }
}
