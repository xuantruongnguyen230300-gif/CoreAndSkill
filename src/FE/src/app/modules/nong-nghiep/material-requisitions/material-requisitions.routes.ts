import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { catalogPermissions } from '../shared/models/nong-nghiep-resources';
import { RequisitionsService } from './services/requisitions.service';

const PERM = catalogPermissions('material-requisitions');

/**
 * Tuyến của feature `material-requisitions` (spec màn `Screens/65-…`): MỘT trang danh sách, hai tuyến con không component mở hộp trên
 * danh sách — `new` (hộp Thêm; gác `read` và `create`) và `:id` (hộp xem, Phê duyệt, Từ chối; gác `read`). Tuyến literal `new` khai
 * TRƯỚC tuyến tham số `:id`. Không có Sửa, Xoá (`VTCP-AC-01.9`). Phê duyệt, Từ chối là hộp nên không có tuyến. `RequisitionsService`
 * cấp ở tuyến gốc. `title` là khoá dịch ở `public/i18n-app/vi.json`.
 */
export const MATERIAL_REQUISITIONS_ROUTES: Routes = [
  {
    path: '',
    providers: [RequisitionsService],
    children: [
      {
        path: '',
        title: 'nongNghiep.materialRequisitions.title',
        canActivate: [permissionGuard(PERM.read)],
        loadComponent: () =>
          import('./pages/requisition-list/requisition-list.page').then(
            (m) => m.RequisitionListPage,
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
