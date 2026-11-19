import { signal } from '@angular/core';
import { of } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { CORE_ROUTES } from '../../../../../core/config/core-routes';
import { ListViewsService } from '../../../../../core/list/list-views.service';

/**
 * Nơi lưu chế độ xem giả cho spec của màn danh sách đơn vị: chưa lưu gì (`load` trả `null`), `save`
 * thành công. Màn inject `ListViewsService` (pha 6, ViewManager) — thiếu nó thì `HttpClient` không có
 * trong TestBed. Spec cần kiểm chế độ xem mặc định thì tự dựng giá trị khác.
 */
export const LIST_VIEWS_GIA = {
  provide: ListViewsService,
  useValue: {
    load: () => of(null),
    save: () => of(undefined),
  },
};

/**
 * Phiên giả cho màn Đơn vị: màn đọc cờ vận hành và đơn vị đang làm việc để dựng mục "Làm việc trong đơn vị này", và gọi
 * `vaoDonVi` rồi điều hướng về `sauDangNhap`. Mặc định KHÔNG phải tài khoản vận hành nên menu hàng giữ đúng bốn mục
 * cũ; spec của mục mới tự dựng phiên riêng (`danh-sach-don-vi.lam-viec.spec.ts`).
 */
export const PHIEN_GIA = [
  {
    provide: AuthService,
    useValue: {
      laVanHanhHeThong: () => false,
      nguoiDung: signal(null),
      vaoDonVi: () => of(undefined),
    },
  },
  {
    provide: CORE_ROUTES,
    useValue: {
      dangNhap: '/dang-nhap',
      doiMatKhauBatBuoc: '/doi',
      khongCoQuyen: '/403',
      sauDangNhap: '/',
    },
  },
];
