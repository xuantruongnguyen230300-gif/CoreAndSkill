import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { unsavedChangesGuard } from '../../../core/guards/unsaved-changes.guard';
import { CATALOG_SCREEN } from '../shared/catalog/catalog-screen.token';
import { catalogPermissions } from '../shared/models/nong-nghiep-resources';
import { ACTIVE_INGREDIENTS_SCREEN } from './active-ingredients.screen';

const PERM = catalogPermissions('active-ingredients');

/**
 * Tuyến của feature `active-ingredients` (spec màn `Screens/46-nong-nghiep-danh-muc-vat-tu.md`, mục Hoạt chất / thành phần). Danh sách dùng
 * trang chung của khuôn danh mục; `CATALOG_SCREEN` cấp cấu hình riêng. Mọi tuyến gác bằng `read`; tuyến con `from-system` (không component) mở hộp *Thêm từ hệ thống* (K10), gác thêm `create` và `add-from-system`. Thêm và Sửa là TRANG riêng (K4): `new` khai TRƯỚC `:id/edit`, mỗi tuyến gác hành động của chính nó (`create`, `update` — CH-BR-08) và có `canDeactivate: [unsavedChangesGuard]`.
 * `title` là khoá dịch ở `public/i18n-app/vi.json`.
 */
export const ACTIVE_INGREDIENTS_ROUTES: Routes = [
  {
    path: '',
    providers: [{ provide: CATALOG_SCREEN, useValue: ACTIVE_INGREDIENTS_SCREEN }],
    children: [
      {
        path: '',
        title: 'nongNghiep.activeIngredients.title',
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
      {
        path: 'new',
        title: 'nongNghiep.activeIngredients.form.titleCreate',
        canActivate: [permissionGuard(PERM.read, PERM.create)],
        canDeactivate: [unsavedChangesGuard],
        loadComponent: () =>
          import('../shared/catalog/pages/catalog-form/catalog-form.page').then(
            (m) => m.CatalogFormPage,
          ),
      },
      {
        path: ':id/edit',
        title: 'nongNghiep.activeIngredients.form.titleEdit',
        canActivate: [permissionGuard(PERM.read, PERM.update)],
        canDeactivate: [unsavedChangesGuard],
        loadComponent: () =>
          import('../shared/catalog/pages/catalog-form/catalog-form.page').then(
            (m) => m.CatalogFormPage,
          ),
      },
    ],
  },
];
