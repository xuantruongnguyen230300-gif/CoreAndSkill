import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { CATALOG_SCREEN } from '../shared/catalog/catalog-screen.token';
import { catalogPermissions } from '../shared/models/nong-nghiep-resources';
import { AGRI_PRODUCTS_SCREEN } from './agri-products.screen';

const PERM = catalogPermissions('agri-products');

/**
 * Tuyến của feature `agri-products` (spec màn `Screens/45-nong-nghiep-danh-muc-nuoi-trong.md`, mục Sản phẩm nông nghiệp). Màn
 * dùng trang danh sách chung; `CATALOG_SCREEN` cấp cấu hình riêng. Một tuyến danh sách và tuyến con `from-system` (không
 * component) mở hộp *Thêm từ hệ thống* (K10) — gác thêm `create` và `add-from-system`. Thêm và Sửa là hộp trong trang nên
 * không có tuyến form. `title` là khoá dịch ở `public/i18n-app/vi.json`.
 */
export const AGRI_PRODUCTS_ROUTES: Routes = [
  {
    path: '',
    providers: [{ provide: CATALOG_SCREEN, useValue: AGRI_PRODUCTS_SCREEN }],
    children: [
      {
        path: '',
        title: 'nongNghiep.agriProducts.title',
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
