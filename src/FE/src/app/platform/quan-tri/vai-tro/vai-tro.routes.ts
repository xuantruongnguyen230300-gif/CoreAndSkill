import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { unsavedChangesGuard } from '../../../core/guards/unsaved-changes.guard';

/**
 * Design/Screens/11-vai-tro.md. Quyền vào CẢ HAI màn: core.role.read (roles.md §1, §5; permissions.md §4). Trang chi tiết
 * còn `unsavedChangesGuard` — bảng quyền có ô chưa lưu thì rời trang phải hỏi (fe-routing-guard.md §4.1).
 */
export const VAI_TRO_ROUTES: Routes = [
  {
    path: '',
    title: 'vaiTro.tieuDe',
    canActivate: [permissionGuard('core.role.read')],
    loadComponent: () =>
      import('./pages/danh-sach/danh-sach-vai-tro.page').then((m) => m.DanhSachVaiTroPage),
  },
  {
    path: ':id',
    title: 'vaiTro.chiTiet.tieuDeTab',
    canActivate: [permissionGuard('core.role.read')],
    canDeactivate: [unsavedChangesGuard],
    loadComponent: () =>
      import('./pages/chi-tiet/chi-tiet-vai-tro.page').then((m) => m.ChiTietVaiTroPage),
  },
];
