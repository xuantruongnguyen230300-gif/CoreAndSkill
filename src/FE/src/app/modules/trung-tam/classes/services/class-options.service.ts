import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { PagedList } from '../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import type { LookupDto, TeacherLookupDto } from '../models/class.dto';
import type { ClassLookup } from '../models/class.model';
import { mapLookup, mapTeacherLookup } from './classes.mapper';

/** Trần cỡ trang của card (200) — danh mục của một trung tâm nhỏ hơn nhiều, nên một lời gọi đủ. */
const LOOKUP_PAGE_SIZE = 200;

/**
 * Nguồn lựa chọn của hai ô chọn ở form lớp: Môn học và Giáo viên Đang dạy (LH-AC-01.9). Card không có endpoint tra
 * cứu riêng, nên dùng danh sách của từng danh mục đúng một trang cỡ lớn, theo tên. Mang `MAN_TU_HIEN_LOI`: lỗi của ô
 * này không được mở hộp chồng lên trang form — màn tự hiện dòng lỗi cạnh ô.
 */
@Injectable({ providedIn: 'root' })
export class ClassOptionsService {
  private readonly http = inject(HttpClient);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  subjects(): Observable<readonly ClassLookup[]> {
    return this.lookup<LookupDto>('/trung-tam/subjects', 'name', {}, mapLookup);
  }

  /** Chỉ giáo viên Đang dạy: giáo viên của lớp đang sửa mà đã nghỉ do store thêm vào từ chính bản ghi lớp. */
  teachers(): Observable<readonly ClassLookup[]> {
    return this.lookup<TeacherLookupDto>(
      '/trung-tam/teachers',
      'fullName',
      { status: 'active' },
      mapTeacherLookup,
    );
  }

  /** `sortBy` theo allowlist của TỪNG endpoint: môn là `name` (subjects.md §1), giáo viên là `fullName` (teachers.md §1). */
  private lookup<TDto>(
    duongDan: string,
    sortBy: string,
    boLoc: Record<string, string>,
    mapOne: (dto: TDto) => ClassLookup,
  ): Observable<readonly ClassLookup[]> {
    return this.http
      .get<ApiResult<PagedList<TDto>>>(duongDan, {
        params: { page: 1, pageSize: LOOKUP_PAGE_SIZE, sortBy, ...boLoc },
        context: this.ctx,
      })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((trang) => trang.items.map(mapOne)),
      );
  }
}
