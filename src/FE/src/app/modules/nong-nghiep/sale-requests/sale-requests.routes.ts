import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { catalogPermissions } from '../shared/models/nong-nghiep-resources';
import { SaleRequestsService } from './services/sale-requests.service';

const PERM = catalogPermissions('sale-requests');

/**
 * Tuyến của feature `sale-requests` (spec màn `Screens/69-…`): MỘT trang danh sách, hai tuyến con không component mở hộp trên danh
 * sách — `new` (hộp Thêm; gác `read` và `create`) và `:id` (hộp xem, Xác nhận, Từ chối; gác `read`). Tuyến literal `new` khai TRƯỚC
 * tuyến tham số `:id`. Không có Sửa, Xoá (`YCBH-AC-01.11`). Xác nhận, Từ chối là hộp nên không có tuyến. `SaleRequestsService` cấp ở
 * tuyến gốc. `title` là khoá dịch ở `public/i18n-app/vi.json`.
 */
export const SALE_REQUESTS_ROUTES: Routes = [
  {
    path: '',
    providers: [SaleRequestsService],
    children: [
      {
        path: '',
        title: 'nongNghiep.saleRequests.title',
        canActivate: [permissionGuard(PERM.read)],
        loadComponent: () =>
          import('./pages/sale-request-list/sale-request-list.page').then(
            (m) => m.SaleRequestListPage,
          ),
        children: [
          {
            path: 'new',
            canActivate: [permissionGuard(PERM.read, PERM.create)],
            children: [],
          },
          {
            path: ':id',
            canActivate: [permissionGuard(PERM.read)],
            children: [],
          },
        ],
      },
    ],
  },
];
