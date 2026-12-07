import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { unsavedChangesGuard } from '../../../core/guards/unsaved-changes.guard';
import { catalogPermissions } from '../shared/models/nong-nghiep-resources';

const PERM = catalogPermissions('households');

/**
 * Tuyến của feature `households` (spec màn `Screens/50-nong-nghiep-nong-ho-vuon.md`, mục Nông hộ; chế độ hồ sơ của tôi ở
 * `Screens/51-nong-nghiep-ho-so-nong-ho-cua-toi.md`). Bốn tuyến: danh sách, Thêm, chi tiết, Sửa — Thêm và Sửa là TRANG riêng,
 * chi tiết là trang. Tuyến literal `new` khai TRƯỚC tuyến tham số `:id`, kẻo `new` bị đọc thành một `id`. Mọi tuyến gác bằng
 * `read`; tuyến form gác thêm hành động của chính nó (Thêm: `create`; Sửa: `update`). Tài khoản liên kết nông hộ vào tuyến
 * danh sách thì trang tự chuyển hướng sang chi tiết của hộ mình (xem `HouseholdListPage`); tuyến chi tiết dùng chung cho cả
 * hai chế độ. `title` là khoá dịch ở `public/i18n-app/vi.json`.
 */
export const HOUSEHOLDS_ROUTES: Routes = [
  {
    path: '',
    title: 'nongNghiep.households.title',
    canActivate: [permissionGuard(PERM.read)],
    loadComponent: () =>
      import('./pages/household-list/household-list.page').then((m) => m.HouseholdListPage),
  },
  {
    path: 'new',
    title: 'nongNghiep.households.form.titleCreate',
    canActivate: [permissionGuard(PERM.read, PERM.create)],
    canDeactivate: [unsavedChangesGuard],
    loadComponent: () =>
      import('./pages/household-form/household-form.page').then((m) => m.HouseholdFormPage),
  },
  {
    path: ':id',
    title: 'nongNghiep.households.title',
    canActivate: [permissionGuard(PERM.read)],
    loadComponent: () =>
      import('./pages/household-detail/household-detail.page').then((m) => m.HouseholdDetailPage),
  },
  {
    path: ':id/edit',
    title: 'nongNghiep.households.form.titleEdit',
    canActivate: [permissionGuard(PERM.read, PERM.update)],
    canDeactivate: [unsavedChangesGuard],
    loadComponent: () =>
      import('./pages/household-form/household-form.page').then((m) => m.HouseholdFormPage),
  },
];
