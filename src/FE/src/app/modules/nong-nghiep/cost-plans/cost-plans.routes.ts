import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { nongNghiepPermission } from '../shared/models/nong-nghiep-resources';

const READ = nongNghiepPermission('cost-plans', 'read');

/**
 * Tuyến của feature `cost-plans` (spec màn `Screens/56-nong-nghiep-ke-hoach-san-xuat-chi-phi.md`). Màn CHỈ ĐỌC: hai tuyến — danh sách
 * và chi tiết (trang). Kế hoạch sinh khi mùa vụ khởi chạy nên không tuyến Thêm, Sửa. Cả hai gác bằng `read` — quyền xem RIÊNG của kế
 * hoạch chi phí, tách khỏi Xem kế hoạch sản xuất và Xem mùa vụ (`KHCP-BR-07`: vai trò Nông hộ không có), để gõ địa chỉ thẳng bị chặn
 * như thiếu quyền. `title` là khoá dịch ở `public/i18n-app/vi.json`.
 */
export const COST_PLANS_ROUTES: Routes = [
  {
    path: '',
    title: 'nongNghiep.costPlans.title',
    canActivate: [permissionGuard(READ)],
    loadComponent: () =>
      import('./pages/cost-plan-list/cost-plan-list.page').then((m) => m.CostPlanListPage),
  },
  {
    path: ':id',
    title: 'nongNghiep.costPlans.title',
    canActivate: [permissionGuard(READ)],
    loadComponent: () =>
      import('./pages/cost-plan-detail/cost-plan-detail.page').then((m) => m.CostPlanDetailPage),
  },
];
