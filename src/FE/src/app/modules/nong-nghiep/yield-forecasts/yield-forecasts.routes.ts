import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { nongNghiepPermission } from '../shared/models/nong-nghiep-resources';

const READ = nongNghiepPermission('yield-forecasts', 'read');

/**
 * Tuyến của feature `yield-forecasts` (spec màn `Screens/59-nong-nghiep-du-bao-san-luong.md`). Hai tuyến: danh sách kỳ và chi tiết
 * kỳ (trang đọc có bảng *Dự báo theo nông hộ*). Thêm, Sửa kỳ, nhập số và Đóng kỳ là hộp nên không có tuyến form. Tuyến literal khai
 * TRƯỚC tuyến tham số `:id` cho nhất quán với các màn khác (không tuyến literal nào ở đây). Không có Xoá kỳ (`DBSL-BR-07`). Gác bằng
 * `read`; hành động ghi gác ở nút (CH-BR-08). `title` là khoá dịch ở `public/i18n-app/vi.json`.
 */
export const YIELD_FORECASTS_ROUTES: Routes = [
  {
    path: '',
    title: 'nongNghiep.yieldForecasts.title',
    canActivate: [permissionGuard(READ)],
    loadComponent: () =>
      import('./pages/yield-forecast-list/yield-forecast-list.page').then(
        (m) => m.YieldForecastListPage,
      ),
  },
  {
    path: ':id',
    title: 'nongNghiep.yieldForecasts.title',
    canActivate: [permissionGuard(READ)],
    loadComponent: () =>
      import('./pages/yield-forecast-detail/yield-forecast-detail.page').then(
        (m) => m.YieldForecastDetailPage,
      ),
  },
];
