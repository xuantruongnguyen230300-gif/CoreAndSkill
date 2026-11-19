import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { ApiResult, MAN_TU_HIEN_LOI } from '../../../core/http/api-result.model';
import { unwrapData } from '../../../core/http/unwrap';
import type { DonViDangNhapDto } from '../models/don-vi-dang-nhap.dto';
import type { DonViDangNhap } from '../models/don-vi-dang-nhap.model';
import { mapDonViDangNhap } from './don-vi-dang-nhap.mapper';

/**
 * contracts/auth.md §12: `GET /core/auth/tenants` — ẩn danh, không tham số, không phân trang. Mang `MAN_TU_HIEN_LOI`:
 * màn đăng nhập tự hiện lỗi ở khu lỗi của khung kèm nút "Thử lại" (Design/Screens/01-dang-nhap.md §Trạng thái); lớp lỗi
 * xuyên suốt vẫn do interceptor hiện bằng hộp thông báo.
 */
@Injectable({ providedIn: 'root' })
export class DonViDangNhapService {
  private readonly http = inject(HttpClient);

  danhSach(): Observable<readonly DonViDangNhap[]> {
    return this.http
      .get<ApiResult<readonly DonViDangNhapDto[]>>('/core/auth/tenants', {
        context: new HttpContext().set(MAN_TU_HIEN_LOI, true),
      })
      .pipe(
        map(unwrapData),
        map((ds) => ds.map(mapDonViDangNhap)),
      );
  }
}
