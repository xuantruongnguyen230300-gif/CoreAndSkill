import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { unsavedChangesGuard } from '../../../core/guards/unsaved-changes.guard';
import { CATALOG_SCREEN } from '../shared/catalog/catalog-screen.token';
import { catalogPermissions } from '../shared/models/nong-nghiep-resources';
import { CROP_SPECIES_SCREEN } from './crop-species.screen';

const PERM = catalogPermissions('crop-species');

/**
 * Tuyến của feature `crop-species` (spec màn `Screens/45-nong-nghiep-danh-muc-nuoi-trong.md`, mục Loài cây trồng). Danh sách
 * và trang form dùng trang chung của khuôn danh mục; `CATALOG_SCREEN` cấp cấu hình riêng. Bốn tuyến: danh sách (kèm tuyến
 * con `from-system` mở hộp *Thêm từ hệ thống*, K10), Thêm, Sửa — Thêm và Sửa là TRANG riêng (K4). Tuyến literal `new` khai
 * TRƯỚC tuyến tham số `:id`. Mọi tuyến gác bằng `read`; tuyến form gác thêm hành động của chính nó (Thêm: `create`; Sửa:
 * `update`) để gõ địa chỉ thẳng không mở được trang mà nút đã ẩn (CH-BR-08). Hai tuyến form có
 * `canDeactivate: [unsavedChangesGuard]`. `title` là khoá dịch ở `public/i18n-app/vi.json`.
 */
export const CROP_SPECIES_ROUTES: Routes = [
  {
    path: '',
    providers: [{ provide: CATALOG_SCREEN, useValue: CROP_SPECIES_SCREEN }],
    children: [
      {
        path: '',
        title: 'nongNghiep.cropSpecies.title',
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
        title: 'nongNghiep.cropSpecies.form.titleCreate',
        canActivate: [permissionGuard(PERM.read, PERM.create)],
        canDeactivate: [unsavedChangesGuard],
        loadComponent: () =>
          import('../shared/catalog/pages/catalog-form/catalog-form.page').then(
            (m) => m.CatalogFormPage,
          ),
      },
      {
        path: ':id/edit',
        title: 'nongNghiep.cropSpecies.form.titleEdit',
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
