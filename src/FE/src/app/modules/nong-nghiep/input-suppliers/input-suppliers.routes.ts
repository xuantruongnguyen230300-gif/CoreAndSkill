import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { CATALOG_SCREEN } from '../shared/catalog/catalog-screen.token';
import { catalogPermissions } from '../shared/models/nong-nghiep-resources';
import { INPUT_SUPPLIERS_SCREEN } from './input-suppliers.screen';

const PERM = catalogPermissions('input-suppliers');

/**
 * Tuyến của feature `input-suppliers` (spec màn `Screens/46-nong-nghiep-danh-muc-vat-tu.md`, mục Doanh nghiệp vật tư đầu vào). Danh sách dùng
 * trang chung của khuôn danh mục; `CATALOG_SCREEN` cấp cấu hình riêng. Mọi tuyến gác bằng `read`; màn không có *Thêm từ hệ thống*. Thêm và Sửa là hộp trong trang nên không có tuyến form.
 * `title` là khoá dịch ở `public/i18n-app/vi.json`.
 */
export const INPUT_SUPPLIERS_ROUTES: Routes = [
  {
    path: '',
    providers: [{ provide: CATALOG_SCREEN, useValue: INPUT_SUPPLIERS_SCREEN }],
    children: [
      {
        path: '',
        title: 'nongNghiep.inputSuppliers.title',
        canActivate: [permissionGuard(PERM.read)],
        loadComponent: () =>
          import('../shared/catalog/pages/catalog-list/catalog-list.page').then(
            (m) => m.CatalogListPage,
          ),
      },
    ],
  },
];
