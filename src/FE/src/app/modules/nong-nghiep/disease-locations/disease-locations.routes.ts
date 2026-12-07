import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { CATALOG_SCREEN } from '../shared/catalog/catalog-screen.token';
import { catalogPermissions } from '../shared/models/nong-nghiep-resources';
import { DISEASE_LOCATIONS_SCREEN } from './disease-locations.screen';

const PERM = catalogPermissions('disease-locations');

/**
 * Tuyến của feature `disease-locations` (spec màn `Screens/47-nong-nghiep-danh-muc-dich-benh.md`, mục Vị trí gây bệnh). Danh
 * sách dùng trang chung của khuôn danh mục; `CATALOG_SCREEN` cấp cấu hình riêng. Mọi tuyến gác bằng `read`; tuyến con
 * `from-system` (không component) mở hộp *Thêm từ hệ thống* (K10), gác thêm `create` và `add-from-system`. Thêm và Sửa là hộp
 * trong trang nên không có tuyến form. `title` là khoá dịch ở `public/i18n-app/vi.json`.
 */
export const DISEASE_LOCATIONS_ROUTES: Routes = [
  {
    path: '',
    providers: [{ provide: CATALOG_SCREEN, useValue: DISEASE_LOCATIONS_SCREEN }],
    children: [
      {
        path: '',
        title: 'nongNghiep.diseaseLocations.title',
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
