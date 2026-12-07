import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { CATALOG_SCREEN } from '../shared/catalog/catalog-screen.token';
import { catalogPermissions } from '../shared/models/nong-nghiep-resources';
import { CROP_GROUPS_SCREEN } from './crop-groups.screen';

const PERM = catalogPermissions('crop-groups');

/**
 * Tuyến của feature `crop-groups` (spec màn `Screens/45-nong-nghiep-danh-muc-nuoi-trong.md`, mục Nhóm nuôi trồng). Màn dùng
 * trang danh sách chung của khuôn danh mục; `CATALOG_SCREEN` cấp cấu hình riêng của tài nguyên. Một tuyến danh sách và tuyến
 * con `from-system` (không component) mở hộp *Thêm từ hệ thống* trên danh sách (K10) — gác thêm `create` và
 * `add-from-system`. Thêm và Sửa là hộp trong trang nên không có tuyến form. `title` là khoá dịch ở `public/i18n-app/vi.json`.
 */
export const CROP_GROUPS_ROUTES: Routes = [
  {
    path: '',
    providers: [{ provide: CATALOG_SCREEN, useValue: CROP_GROUPS_SCREEN }],
    children: [
      {
        path: '',
        title: 'nongNghiep.cropGroups.title',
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
