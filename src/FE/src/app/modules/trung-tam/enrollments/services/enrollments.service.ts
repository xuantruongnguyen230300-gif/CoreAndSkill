import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import { danhSachTrang } from '../../../../core/http/crud';
import type { PageQuery, PagedList } from '../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import type {
  CreateEnrollmentPayload,
  CreatedEnrollmentDto,
  EnrollmentDto,
  UpdateEnrollmentPayload,
} from '../models/enrollment.dto';
import type { Enrollment } from '../models/enrollment.model';
import { mapEnrollment } from './enrollments.mapper';

/** Thứ tự mặc định của màn: ngày vào giảm dần (spec màn Ghi danh) — máy chủ mặc định tăng, nên FE gửi rõ khi URL không chọn cột. */
const DEFAULT_SORT = { sortBy: 'startDate', sortDescending: true } as const;

/**
 * Card Ghi danh — endpoint `trung-tam/enrollments` (đường dẫn ngắn: interceptor ghép base, luật F19). `list` KHÔNG mang
 * `MAN_TU_HIEN_LOI`: `ListStateStore` không giữ chi tiết lỗi, nên hộp lỗi của interceptor là nơi hiện câu của lần tải
 * hỏng. Mọi lệnh ghi mang cờ (F43) — màn tự hiện lỗi theo bảng *Mã lỗi → chỗ hiện* của spec (K7). Lệnh ghi không retry
 * (F52); mỗi lời gọi có timeout (F42).
 *
 * `POST` chỉ trả `{ id }`, `PUT` trả `null`: `version` do cơ sở dữ liệu sinh lúc commit nên máy chủ không biết trước. Màn
 * tải lại danh sách sau khi ghi để có `version` mới. Đổi lớp (GD-BR-05) là hai lời gọi của người dùng (ghi ngày ra rồi
 * ghi danh mới) — không có endpoint "chuyển lớp".
 */
@Injectable({ providedIn: 'root' })
export class EnrollmentsService {
  private readonly http = inject(HttpClient);
  private readonly duongDan = '/trung-tam/enrollments';
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  list(q: PageQuery): Observable<PagedList<Enrollment>> {
    const query: PageQuery = q.sortBy === undefined ? { ...q, ...DEFAULT_SORT } : q;
    return danhSachTrang<EnrollmentDto, Enrollment>(
      this.http,
      this.duongDan,
      query,
      mapEnrollment,
    ).pipe(timeout(TIMEOUT_MAC_DINH));
  }

  create(payload: CreateEnrollmentPayload): Observable<CreatedEnrollmentDto> {
    return this.http
      .post<ApiResult<CreatedEnrollmentDto>>(this.duongDan, payload, { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData));
  }

  /** `version` từ lần tải danh sách gần nhất; lệch thì 409 `CORE.CONCURRENCY.CONFLICT`, không ghi gì. */
  update(id: string, payload: UpdateEnrollmentPayload): Observable<void> {
    return this.http
      .put<ApiResult<null>>(`${this.duongDan}/${id}`, payload, { context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(() => undefined),
      );
  }

  /** Huỷ ghi danh nhầm (xoá mềm). Đã có điểm danh hay khoản phải thu thì 422 `TRUNGTAM.ENROLLMENT.IN_USE` (GD-BR-06). */
  delete(id: string): Observable<void> {
    return this.http.delete<ApiResult<null>>(`${this.duongDan}/${id}`, { context: this.ctx }).pipe(
      timeout(TIMEOUT_MAC_DINH),
      map(() => undefined),
    );
  }
}
