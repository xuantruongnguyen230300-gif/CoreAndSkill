import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { PagedList } from '../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import type { ClassOptionDto, StudentOptionDto } from '../models/enrollment.dto';
import type { ClassOption, StudentOption } from '../models/enrollment.model';
import { mapClassOption, mapStudentOption } from './enrollments.mapper';

/** Trần cỡ trang của card (200) — số lớp của một trung tâm nhỏ hơn nhiều, nên một lời gọi đủ. */
const CLASS_PAGE_SIZE = 200;

/** Số mục tối đa mỗi lần tìm học sinh (card: 1..50, mặc định 20). */
export const STUDENT_SEARCH_LIMIT = 20;

/**
 * Nguồn lựa chọn của hai ô chọn ở hộp Ghi danh và panel lọc. Học sinh: tìm trên máy chủ (`searchMode="server"`) — `GET enrollments/student-options` cho hộp
 * Ghi danh (chỉ học sinh Đang học, GD-BR-03, mảng trần không phân trang), danh sách Học sinh cho panel lọc. Lớp: danh sách lớp đúng
 * một trang cỡ lớn, theo tên (card Lớp học không có endpoint tra cứu riêng). Mang `MAN_TU_HIEN_LOI`: lỗi của ô không
 * được mở hộp chồng lên hộp form — màn tự hiện dòng lỗi cạnh ô.
 */
@Injectable({ providedIn: 'root' })
export class EnrollmentOptionsService {
  private readonly http = inject(HttpClient);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  students(searchText: string): Observable<readonly StudentOption[]> {
    return this.http
      .get<ApiResult<readonly StudentOptionDto[]>>('/trung-tam/enrollments/student-options', {
        params: { searchText, limit: STUDENT_SEARCH_LIMIT },
        context: this.ctx,
      })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((ds) => ds.map(mapStudentOption)),
      );
  }

  /**
   * Nguồn ô "Học sinh" của panel lọc: MỌI học sinh chưa xoá, kể cả đã nghỉ (xem ghi danh cũ — spec màn Ghi danh). Dùng
   * danh sách của card Học sinh, trang đầu theo họ tên; cần khoá `trung-tam.students.read`.
   */
  allStudents(searchText: string): Observable<readonly StudentOption[]> {
    return this.http
      .get<ApiResult<PagedList<StudentOptionDto>>>('/trung-tam/students', {
        params: { page: 1, pageSize: STUDENT_SEARCH_LIMIT, sortBy: 'fullName', searchText },
        context: this.ctx,
      })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((trang) => trang.items.map(mapStudentOption)),
      );
  }

  classes(): Observable<readonly ClassOption[]> {
    return this.http
      .get<ApiResult<PagedList<ClassOptionDto>>>('/trung-tam/classes', {
        params: { page: 1, pageSize: CLASS_PAGE_SIZE, sortBy: 'name' },
        context: this.ctx,
      })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((trang) => trang.items.map(mapClassOption)),
      );
  }
}
