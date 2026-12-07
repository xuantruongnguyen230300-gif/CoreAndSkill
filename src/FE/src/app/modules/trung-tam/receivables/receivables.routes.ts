import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { RECEIVABLE_PERMISSION } from './models/receivable-permissions';

/**
 * Tuyến của feature `receivables` (spec màn `Screens/42-trung-tam-diem-danh-hoc-phi-bao-cao.md`, mục Học phí). Hai tuyến:
 * danh sách khoản phải thu và chi tiết một khoản (`:id`). Mọi hành động ghi là hộp thoại trong trang, nên không có
 * `canDeactivate` — chưa lưu thì hộp ở lại, rời trang chỉ qua việc đóng hộp. Cả hai tuyến gác bằng
 * `trung-tam.receivables.read`; khoá của các hành động chỉ ẩn nút (CH-BR-04). Bộ lọc (`month`, `classId`, `studentId`,
 * `status`) là tham số URL của chính danh sách, nên liên kết từ Báo cáo không cần tuyến riêng. `title` là khoá dịch ở
 * `public/i18n-app/vi.json`.
 */
export const RECEIVABLES_ROUTES: Routes = [
  {
    path: '',
    title: 'trungTam.receivables.title',
    canActivate: [permissionGuard(RECEIVABLE_PERMISSION.read)],
    loadComponent: () =>
      import('./pages/receivable-list/receivable-list.page').then((m) => m.ReceivableListPage),
  },
  {
    path: ':id',
    title: 'trungTam.receivables.detail.title',
    canActivate: [permissionGuard(RECEIVABLE_PERMISSION.read)],
    loadComponent: () =>
      import('./pages/receivable-detail/receivable-detail.page').then(
        (m) => m.ReceivableDetailPage,
      ),
  },
];
