import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { nongNghiepPermission } from '../shared/models/nong-nghiep-resources';

const READ = nongNghiepPermission('production-plans', 'read');

/**
 * Tuyến của feature `production-plans` (spec màn `Screens/56-nong-nghiep-ke-hoach-san-xuat-chi-phi.md`). Màn CHỈ ĐỌC: hai tuyến —
 * danh sách và chi tiết (trang). Kế hoạch sinh khi mùa vụ khởi chạy nên không tuyến Thêm, Sửa (`KHSX-BR-03`). Cả hai gác bằng
 * `read`, quyền xem RIÊNG của kế hoạch sản xuất (`KHSX-BR-05`: vai trò Nông hộ không có), để gõ địa chỉ thẳng bị chặn như thiếu quyền.
 * `title` là khoá dịch ở `public/i18n-app/vi.json`.
 */
export const PRODUCTION_PLANS_ROUTES: Routes = [
  {
    path: '',
    title: 'nongNghiep.productionPlans.title',
    canActivate: [permissionGuard(READ)],
    loadComponent: () =>
      import('./pages/production-plan-list/production-plan-list.page').then(
        (m) => m.ProductionPlanListPage,
      ),
  },
  {
    path: ':id',
    title: 'nongNghiep.productionPlans.title',
    canActivate: [permissionGuard(READ)],
    loadComponent: () =>
      import('./pages/production-plan-detail/production-plan-detail.page').then(
        (m) => m.ProductionPlanDetailPage,
      ),
  },
];
