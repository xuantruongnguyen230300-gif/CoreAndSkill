import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { unsavedChangesGuard } from '../../../core/guards/unsaved-changes.guard';
import { catalogPermissions } from '../shared/models/nong-nghiep-resources';

const PERM = catalogPermissions('procurement-plans');

/**
 * Tuyến của feature `procurement-plans` (spec màn `Screens/66-nong-nghiep-pha4-khung-menu-ke-hoach-thu-mua.md`). Bốn tuyến: danh sách,
 * Thêm, trang xem, Sửa — Thêm và Sửa là TRANG riêng (khối đợt nhiều ô, K4). Tuyến literal `new` khai TRƯỚC tuyến tham số `:id`, kẻo
 * `new` bị đọc thành một `id`. Mọi tuyến gác bằng `read`; tuyến form gác thêm hành động của chính nó (Thêm: `create`; Sửa: `update`)
 * để gõ địa chỉ thẳng không mở được trang mà nút đã ẩn (CH-BR-08). Chốt, Hoàn thành, Xoá là hộp nên không có tuyến. Hai tuyến form
 * có `canDeactivate: [unsavedChangesGuard]`. `title` là khoá dịch ở `public/i18n-app/vi.json`.
 */
export const PROCUREMENT_PLANS_ROUTES: Routes = [
  {
    path: '',
    title: 'nongNghiep.procurementPlans.title',
    canActivate: [permissionGuard(PERM.read)],
    loadComponent: () =>
      import('./pages/procurement-plan-list/procurement-plan-list.page').then(
        (m) => m.ProcurementPlanListPage,
      ),
  },
  {
    path: 'new',
    title: 'nongNghiep.procurementPlans.form.titleCreate',
    canActivate: [permissionGuard(PERM.read, PERM.create)],
    canDeactivate: [unsavedChangesGuard],
    loadComponent: () =>
      import('./pages/procurement-plan-form/procurement-plan-form.page').then(
        (m) => m.ProcurementPlanFormPage,
      ),
  },
  {
    path: ':id',
    title: 'nongNghiep.procurementPlans.title',
    canActivate: [permissionGuard(PERM.read)],
    loadComponent: () =>
      import('./pages/procurement-plan-detail/procurement-plan-detail.page').then(
        (m) => m.ProcurementPlanDetailPage,
      ),
  },
  {
    path: ':id/edit',
    title: 'nongNghiep.procurementPlans.form.titleEdit',
    canActivate: [permissionGuard(PERM.read, PERM.update)],
    canDeactivate: [unsavedChangesGuard],
    loadComponent: () =>
      import('./pages/procurement-plan-form/procurement-plan-form.page').then(
        (m) => m.ProcurementPlanFormPage,
      ),
  },
];
