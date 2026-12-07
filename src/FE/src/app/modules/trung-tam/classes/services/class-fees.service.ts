import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import type { ClassEffectiveFeeDto, ClassFeeDto, SetClassFeePayload } from '../models/class.dto';
import type { ClassEffectiveFee, ClassFee } from '../models/class.model';
import { mapClassFees, mapEffectiveFee } from './classes.mapper';

/**
 * Card Lớp học, nhóm học phí theo tháng (LH-US-02): `trung-tam/classes/{id}/fees`. Cả hai lời gọi mang
 * `MAN_TU_HIEN_LOI` (F43): khối Học phí của trang chi tiết tự hiện lỗi tải; hộp "Đặt mức học phí" tự hiện lỗi lưu. Lệnh ghi
 * không retry (F52); mỗi lời gọi có timeout (F42).
 */
@Injectable({ providedIn: 'root' })
export class ClassFeesService {
  private readonly http = inject(HttpClient);
  private readonly duongDan = '/trung-tam/classes';
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  /** Mọi mức đã đặt của lớp, theo thứ tự thời gian — không có dòng cho tháng kế thừa (LH-BR-05). */
  list(classId: string): Observable<ClassFee[]> {
    return this.http
      .get<ApiResult<readonly ClassFeeDto[]>>(`${this.duongDan}/${classId}/fees`, {
        context: this.ctx,
      })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapClassFees));
  }

  /** Mức hiệu lực của một tháng sau khi kế thừa (LH-BR-05) — máy chủ giữ luật, FE không tự tính. `month` là `yyyy-MM-01`. */
  effective(classId: string, month: string): Observable<ClassEffectiveFee> {
    return this.http
      .get<ApiResult<ClassEffectiveFeeDto>>(`${this.duongDan}/${classId}/fees/effective`, {
        params: { month },
        context: this.ctx,
      })
      .pipe(timeout(TIMEOUT_MAC_DINH), map(unwrapData), map(mapEffectiveFee));
  }

  /** Đặt mức từ tháng `month` (`yyyy-MM-01`); tháng đã có mức thì ghi đè (LH-AC-02.2). Cần `trung-tam.classes.set-fee`. */
  set(classId: string, payload: SetClassFeePayload): Observable<void> {
    return this.http
      .put<ApiResult<null>>(`${this.duongDan}/${classId}/fees`, payload, { context: this.ctx })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(() => undefined),
      );
  }
}
