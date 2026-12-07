import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { unsavedChangesGuard } from '../../../core/guards/unsaved-changes.guard';
import { catalogPermissions } from '../shared/models/nong-nghiep-resources';

const PERM = catalogPermissions('production-groups');

/**
 * Tuyến của feature `production-groups` (spec màn `Screens/49-nong-nghiep-nhom-san-xuat.md`). Bốn tuyến: danh sách, Thêm,
 * chi tiết, Sửa — Thêm và Sửa là TRANG riêng, chi tiết là trang (không hộp xem). Tuyến literal `new` khai TRƯỚC tuyến tham
 * số `:id`, kẻo `new` bị đọc thành một `id`. Mọi tuyến gác bằng `read`; tuyến form gác thêm hành động của chính nó (Thêm:
 * `create`; Sửa: `update`) để gõ địa chỉ thẳng không mở được trang mà nút đã ẩn (CH-BR-08). Hai tuyến form có
 * `canDeactivate: [unsavedChangesGuard]`. `title` là khoá dịch ở `public/i18n-app/vi.json`.
 */
export const PRODUCTION_GROUPS_ROUTES: Routes = [
  {
    path: '',
    title: 'nongNghiep.productionGroups.title',
    canActivate: [permissionGuard(PERM.read)],
    loadComponent: () =>
      import('./pages/production-group-list/production-group-list.page').then(
        (m) => m.ProductionGroupListPage,
      ),
  },
  {
    path: 'new',
    title: 'nongNghiep.productionGroups.form.titleCreate',
    canActivate: [permissionGuard(PERM.read, PERM.create)],
    canDeactivate: [unsavedChangesGuard],
    loadComponent: () =>
      import('./pages/production-group-form/production-group-form.page').then(
        (m) => m.ProductionGroupFormPage,
      ),
  },
  {
    path: ':id',
    title: 'nongNghiep.productionGroups.title',
    canActivate: [permissionGuard(PERM.read)],
    loadComponent: () =>
      import('./pages/production-group-detail/production-group-detail.page').then(
        (m) => m.ProductionGroupDetailPage,
      ),
  },
  {
    path: ':id/edit',
    title: 'nongNghiep.productionGroups.form.titleEdit',
    canActivate: [permissionGuard(PERM.read, PERM.update)],
    canDeactivate: [unsavedChangesGuard],
    loadComponent: () =>
      import('./pages/production-group-form/production-group-form.page').then(
        (m) => m.ProductionGroupFormPage,
      ),
  },
];
