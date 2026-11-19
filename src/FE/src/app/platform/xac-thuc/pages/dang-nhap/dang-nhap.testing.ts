import { Observable, of } from 'rxjs';

import type { DonViDangNhap } from '../../models/don-vi-dang-nhap.model';
import { DonViDangNhapService } from '../../services/don-vi-dang-nhap.service';

/** Một đơn vị nghiệp vụ — danh sách "đúng một mục": ô Đơn vị ẩn, form hai ô. */
export const MOT_DON_VI: readonly DonViDangNhap[] = [
  { code: 'DV', name: 'Đơn vị mẫu', isSystem: false },
];

/** Đơn vị nghiệp vụ cùng đơn vị hệ thống — mọi bản cài bình thường (ADR-0162 quyết định 6): ô Đơn vị hiện. */
export const HAI_DON_VI: readonly DonViDangNhap[] = [
  { code: 'DV', name: 'Đơn vị mẫu', isSystem: false },
  { code: 'HE-THONG', name: 'Quản trị hệ thống', isSystem: true },
];

/**
 * `DonViDangNhapService` giả cho spec của màn đăng nhập: trả `nguon` (đổi được giữa các ca — `of`, `throwError`,
 * `Subject`) và đếm số lần gọi. Màn inject service này lúc dựng — thiếu nó thì `HttpClient` không có trong TestBed.
 */
export class DonViGia {
  nguon: Observable<readonly DonViDangNhap[]> = of(HAI_DON_VI);
  soLanGoi = 0;

  danhSach = (): Observable<readonly DonViDangNhap[]> => {
    this.soLanGoi++;
    return this.nguon;
  };

  provider(): { provide: typeof DonViDangNhapService; useValue: DonViGia } {
    return { provide: DonViDangNhapService, useValue: this };
  }
}
