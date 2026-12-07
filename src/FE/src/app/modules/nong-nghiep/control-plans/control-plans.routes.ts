import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { unsavedChangesGuard } from '../../../core/guards/unsaved-changes.guard';
import { catalogPermissions } from '../shared/models/nong-nghiep-resources';

const PERM = catalogPermissions('control-plans');
const ASSESSMENT_PERM = catalogPermissions('control-assessments');

/**
 * Tuyến của feature `control-plans` (spec màn `Screens/76-nong-nghiep-ke-hoach-kiem-soat-thuc-hien-danh-gia.md`). Năm tuyến:
 * danh sách, Tạo, trang chi tiết kế hoạch (kèm danh sách phiếu), Sửa, và PHIẾU đánh giá của một nông hộ
 * (`:planId/assessments/:id`) — thực hiện đánh giá không có mục menu riêng, mở từ chi tiết kế hoạch. Tuyến literal `new` khai
 * TRƯỚC tuyến tham số `:id`. Mọi tuyến gác bằng `read` của chính tài nguyên; tuyến form gác thêm hành động của chính nó
 * (Tạo: `create`; Sửa: `update`) để gõ địa chỉ thẳng không mở được trang mà nút đã ẩn (CH-BR-08). Hai tuyến form và tuyến phiếu
 * có `canDeactivate: [unsavedChangesGuard]`. `title` là khoá dịch ở `public/i18n-app/vi.json`.
 */
export const CONTROL_PLANS_ROUTES: Routes = [
  {
    path: '',
    title: 'nongNghiep.controlPlans.title',
    canActivate: [permissionGuard(PERM.read)],
    loadComponent: () =>
      import('./pages/control-plan-list/control-plan-list.page').then((m) => m.ControlPlanListPage),
  },
  {
    path: 'new',
    title: 'nongNghiep.controlPlans.form.titleNew',
    canActivate: [permissionGuard(PERM.read, PERM.create)],
    canDeactivate: [unsavedChangesGuard],
    loadComponent: () =>
      import('./pages/control-plan-form/control-plan-form.page').then((m) => m.ControlPlanFormPage),
  },
  {
    path: ':planId/assessments/:id',
    title: 'nongNghiep.controlAssessments.form.title',
    canActivate: [permissionGuard(PERM.read, ASSESSMENT_PERM.read)],
    canDeactivate: [unsavedChangesGuard],
    loadComponent: () =>
      import('../control-assessments/pages/assessment-form/assessment-form.page').then(
        (m) => m.AssessmentFormPage,
      ),
  },
  {
    path: ':id',
    title: 'nongNghiep.controlPlans.title',
    canActivate: [permissionGuard(PERM.read)],
    loadComponent: () =>
      import('./pages/control-plan-detail/control-plan-detail.page').then(
        (m) => m.ControlPlanDetailPage,
      ),
  },
  {
    path: ':id/edit',
    title: 'nongNghiep.controlPlans.form.titleEdit',
    canActivate: [permissionGuard(PERM.read, PERM.update)],
    canDeactivate: [unsavedChangesGuard],
    loadComponent: () =>
      import('./pages/control-plan-form/control-plan-form.page').then((m) => m.ControlPlanFormPage),
  },
];
