import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import type {
  AttendanceClassOptionDto,
  AttendanceSheetDto,
  CreateAttendancePayload,
  CreatedAttendanceDto,
  UpdateAttendancePayload,
} from '../models/attendance.dto';
import type { AttendanceClassOption, AttendanceSheet } from '../models/attendance.model';
import { mapAttendanceClassOption, mapAttendanceSheet } from './attendance.mapper';

/**
 * Card Điểm danh — endpoint `trung-tam/attendance` (đường dẫn ngắn: interceptor ghép base, luật F19). Hai lệnh đọc KHÔNG
 * mang `MAN_TU_HIEN_LOI`: lỗi tải hiện ở thân lưới và cạnh ô Lớp, còn hộp lỗi của interceptor là đường chung (spec màn,
 * *Mã lỗi → chỗ hiện*). Hai lệnh ghi mang cờ (F43): màn tự hiện lỗi ngày, danh sách đã đổi và 409. Lệnh ghi không retry
 * (F52); mỗi lời gọi có timeout (F42).
 *
 * `POST` chỉ trả `{ id }`, `PUT` trả `null`: `version` do cơ sở dữ liệu sinh lúc commit nên máy chủ không biết trước. Màn
 * gọi lại `sheet` sau khi ghi để lấy `sessionId` và `version` mới.
 */
@Injectable({ providedIn: 'root' })
export class AttendanceService {
  private readonly http = inject(HttpClient);
  private readonly duongDan = '/trung-tam/attendance';
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  /** Bảng điểm danh của (lớp, ngày): buổi đã có chưa, học sinh hiệu lực ngày đó, điểm danh đã lưu. Ngày `yyyy-MM-dd`. */
  sheet(classId: string, sessionDate: string): Observable<AttendanceSheet> {
    return this.http
      .get<ApiResult<AttendanceSheetDto>>(this.duongDan, { params: { classId, sessionDate } })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapAttendanceSheet));
  }

  /** Nguồn ô Lớp — mảng trần theo tên; chỉ đòi quyền Xem điểm danh, không đòi quyền Xem lớp học. */
  classOptions(): Observable<readonly AttendanceClassOption[]> {
    return this.http
      .get<ApiResult<readonly AttendanceClassOptionDto[]>>(`${this.duongDan}/class-options`)
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((ds) => ds.map(mapAttendanceClassOption)),
      );
  }

  /** Buổi mới. Buổi của (lớp, ngày) đã có thì 409 `CORE.CONCURRENCY.CONFLICT` — màn tải lại buổi. */
  create(payload: CreateAttendancePayload): Observable<CreatedAttendanceDto> {
    return this.http
      .post<ApiResult<CreatedAttendanceDto>>(this.duongDan, payload, { context: this.ctx })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData));
  }

  /** `version` từ lần tải bảng gần nhất; lệch thì 409 `CORE.CONCURRENCY.CONFLICT`, không ghi gì. */
  update(sessionId: string, payload: UpdateAttendancePayload): Observable<void> {
    return this.http
      .put<ApiResult<null>>(`${this.duongDan}/${sessionId}`, payload, { context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(() => undefined),
      );
  }
}
