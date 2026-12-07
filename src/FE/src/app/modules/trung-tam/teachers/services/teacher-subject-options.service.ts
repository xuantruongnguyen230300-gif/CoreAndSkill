import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { PagedList } from '../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import type { TeacherSubject } from '../models/teacher.model';

/** Phần của dòng môn học mà ô "Môn dạy" cần — card Môn học, `GET trung-tam/subjects`. */
interface SubjectLookupDto {
  readonly id: string;
  readonly name: string;
}

/** Trần cỡ trang của card (200) — danh mục môn của một trung tâm nhỏ hơn nhiều, nên một lời gọi đủ. */
const LOOKUP_PAGE_SIZE = 200;

/**
 * Nguồn lựa chọn của ô "Môn dạy" (GV-BR-03): card không có endpoint tra cứu riêng, nên dùng danh sách Môn học đúng một
 * trang cỡ lớn, theo tên. Mang `MAN_TU_HIEN_LOI` vì lỗi của ô này không được mở hộp chồng lên hộp form: màn tự hiện
 * dòng lỗi cạnh ô. Người gọi chỉ gọi khi có khoá `trung-tam.subjects.read` — thiếu khoá thì ô không có lựa chọn
 * (*Cần chốt* 2 của màn), không gửi lời gọi để khỏi nhận 403 toast.
 */
@Injectable({ providedIn: 'root' })
export class TeacherSubjectOptionsService {
  private readonly http = inject(HttpClient);
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  list(): Observable<readonly TeacherSubject[]> {
    return this.http
      .get<ApiResult<PagedList<SubjectLookupDto>>>('/trung-tam/subjects', {
        params: { page: 1, pageSize: LOOKUP_PAGE_SIZE, sortBy: 'name' },
        context: this.ctx,
      })
      .pipe(
        timeout(TIMEOUT_MAC_DINH),
        map(unwrapData),
        map((trang) => trang.items.map((s) => ({ id: s.id, name: s.name }))),
      );
  }
}
