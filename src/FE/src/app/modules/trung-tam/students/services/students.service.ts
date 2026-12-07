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
  CreateStudentPayload,
  CreatedStudentDto,
  OpenEnrollmentDto,
  StudentDto,
  UpdateStudentPayload,
} from '../models/student.dto';
import { STUDENT_IMPORT_FIELDS } from '../models/student-import';
import type { OpenEnrollment, Student } from '../models/student.model';
import { mapOpenEnrollment, mapStudent } from './students.mapper';

/**
 * Card Học sinh — endpoint `trung-tam/students` (đường dẫn ngắn: interceptor ghép base, luật F19). `list` KHÔNG mang
 * `MAN_TU_HIEN_LOI`: `ListStateStore` không giữ chi tiết lỗi, nên hộp lỗi của interceptor là nơi hiện câu của lần tải
 * hỏng. Mọi lệnh ghi mang cờ (F43) — màn tự hiện lỗi theo bảng *Mã lỗi → chỗ hiện* của spec (K7). Lệnh ghi không retry
 * (F52); mỗi lời gọi có timeout (F42).
 *
 * `POST` chỉ trả `{ id }`, `PUT` trả `null`: `version` do cơ sở dữ liệu sinh lúc commit nên máy chủ không biết trước. Màn
 * tải lại danh sách sau khi ghi để có `version` mới.
 */
@Injectable({ providedIn: 'root' })
export class StudentsService {
  private readonly http = inject(HttpClient);
  private readonly duongDan = '/trung-tam/students';
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  list(q: PageQuery): Observable<PagedList<Student>> {
    return danhSachTrang<StudentDto, Student>(this.http, this.duongDan, q, mapStudent).pipe(
      timeout(TIMEOUT_MAC_DINH),
    );
  }

  /**
   * Một học sinh cho hộp chi tiết chỉ đọc (K9, `CH-BR-08` — endpoint §2 của card). KHÔNG mang `MAN_TU_HIEN_LOI` (K7: lệnh đọc
   * một bản ghi): 404 đi đường chung của interceptor, hộp chi tiết không mở.
   */
  get(id: string): Observable<Student> {
    return this.http
      .get<ApiResult<StudentDto>>(`${this.duongDan}/${id}`)
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapStudent));
  }

  /**
   * Nguồn của hộp nhập tệp (K10, card §8 tệp mẫu, §9 nhập): luồng chung của Core nối hai request tới `…/import/template` và
   * `…/import`. `dateFormat` `dd/MM/yyyy` — máy chủ chuẩn hoá khoá trùng theo ngày nên cần biết khuôn ngày của tệp (HS-BR-07).
   * `translate` do trang truyền vào: phần trình bày dựng từ ngôn ngữ đang dùng lúc gửi.
   */
  importSource(translate: TranslateService): NguonNhapTep {
    return dungNguonNhapHttp(this.http, this.duongDan, STUDENT_IMPORT_FIELDS, {
      translate,
      dateFormat: 'dd/MM/yyyy',
    });
  }

  create(payload: CreateStudentPayload): Observable<CreatedStudentDto> {
    return this.http
      .post<ApiResult<CreatedStudentDto>>(this.duongDan, payload, { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData));
  }

  /** `version` từ lần tải danh sách gần nhất; lệch thì 409 `CORE.CONCURRENCY.CONFLICT`, không ghi gì. */
  update(id: string, payload: UpdateStudentPayload): Observable<void> {
    return this.http
      .put<ApiResult<null>>(`${this.duongDan}/${id}`, payload, { context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(() => undefined),
      );
  }

  /**
   * Các ghi danh chưa có ngày ra của học sinh (khối HS-BR-04 ở hộp Sửa; khoá `trung-tam.students.update`), sắp theo ngày
   * vào rồi tên lớp. Mang `MAN_TU_HIEN_LOI`: lỗi của khối không được mở hộp chồng lên hộp form — hộp tự hiện câu lỗi.
   */
  openEnrollments(id: string): Observable<readonly OpenEnrollment[]> {
    return this.http
      .get<ApiResult<readonly OpenEnrollmentDto[]>>(`${this.duongDan}/${id}/open-enrollments`, {
        context: this.ctx,
      })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((ds) => ds.map(mapOpenEnrollment)),
      );
  }

  /** Xoá mềm. Đã có ghi danh thì 422 `TRUNGTAM.STUDENT.IN_USE` (HS-BR-03) — màn mở hộp "đang được dùng". */
  delete(id: string): Observable<void> {
    return this.http.delete<ApiResult<null>>(`${this.duongDan}/${id}`, { context: this.ctx }).pipe(
      timeout(TIMEOUT_MAC_DINH),
      map(() => undefined),
    );
  }
}
