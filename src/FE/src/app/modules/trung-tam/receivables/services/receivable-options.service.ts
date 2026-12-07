import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import type { ClassOptionDto, StudentOptionDto } from '../models/receivable.dto';
import type { ClassOption, StudentOption } from '../models/receivable.model';
import { mapClassOption, mapStudentOption } from './receivables.mapper';

/** Số mục tối đa mỗi lần tìm học sinh (BE: 1..50, mặc định 20). */
export const STUDENT_SEARCH_LIMIT = 20;

/**
 * Nguồn của hai ô chọn Lớp và Học sinh ở panel lọc và hộp Tạo phiếu thu tháng. Cả hai endpoint chỉ đòi quyền Xem khoản
 * phải thu, không đòi quyền Xem lớp, Xem học sinh. Lớp: `class-options` trả mọi lớp chưa xoá theo tên (ô lọc tại chỗ).
 * Học sinh: `student-options` tìm trên máy chủ, mọi trạng thái học sinh. Mang `MAN_TU_HIEN_LOI`: lỗi của ô không được mở
 * hộp chồng lên hộp form — màn tự hiện dòng lỗi cạnh ô.
 */
@Injectable({ providedIn: 'root' })
export class ReceivableOptionsService {
  private readonly http = inject(HttpClient);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  classes(): Observable<readonly ClassOption[]> {
    return this.http
      .get<ApiResult<readonly ClassOptionDto[]>>('/trung-tam/receivables/class-options', {
        context: this.ctx,
      })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((ds) => ds.map(mapClassOption)),
      );
  }

  students(searchText: string): Observable<readonly StudentOption[]> {
    return this.http
      .get<ApiResult<readonly StudentOptionDto[]>>('/trung-tam/receivables/student-options', {
        params: { searchText, limit: STUDENT_SEARCH_LIMIT },
        context: this.ctx,
      })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((ds) => ds.map(mapStudentOption)),
      );
  }
}
