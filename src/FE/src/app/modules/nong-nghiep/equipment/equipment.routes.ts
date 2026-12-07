import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { CATALOG_SCREEN } from '../shared/catalog/catalog-screen.token';
import { catalogPermissions } from '../shared/models/nong-nghiep-resources';
import { EQUIPMENT_SCREEN } from './equipment.screen';

const PERM = catalogPermissions('equipment');

/**
 * Tuyến của feature `equipment` (spec màn `Screens/46-nong-nghiep-danh-muc-vat-tu.md`, mục Thiết bị – dụng cụ). Danh sách dùng
 * trang chung của khuôn danh mục; `CATALOG_SCREEN` cấp cấu hình riêng. Mọi tuyến gác bằng `read`; tuyến con `from-system` (không component) mở hộp *Thêm từ hệ thống* (K10), gác thêm `create` và `add-from-system`. Thêm và Sửa là hộp trong trang nên không có tuyến form.
 * `title` là khoá dịch ở `public/i18n-app/vi.json`.
 */
export const EQUIPMENT_ROUTES: Routes = [
  {
    path: '',
    providers: [{ provide: CATALOG_SCREEN, useValue: EQUIPMENT_SCREEN }],
    children: [
      {
        path: '',
        title: 'nongNghiep.equipment.title',
        canActivate: [permissionGuard(PERM.read)],
        loadComponent: () =>
          import('../shared/catalog/pages/catalog-list/catalog-list.page').then(
            (m) => m.CatalogListPage,
          ),
        children: [
          {
            path: 'from-system',
            canActivate: [permissionGuard(PERM.read, PERM.create, PERM.addFromSystem)],
            children: [],
          },
        ],
      },
    ],
  },
];
