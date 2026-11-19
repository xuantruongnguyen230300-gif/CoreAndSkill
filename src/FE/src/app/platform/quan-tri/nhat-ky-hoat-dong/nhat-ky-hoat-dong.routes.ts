import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';

/** Design/Screens/13-nhat-ky-hoat-dong.md. Quyền vào CẢ HAI màn: core.audit.read (audit-logs.md §1, §2). */
export const NHAT_KY_HOAT_DONG_ROUTES: Routes = [
  {
    path: '',
    title: 'nhatKy.tieuDe',
    canActivate: [permissionGuard('core.audit.read')],
    loadComponent: () =>
      import('./pages/danh-sach/danh-sach-nhat-ky.page').then((m) => m.DanhSachNhatKyPage),
  },
  {
    path: ':id',
    title: 'nhatKy.chiTiet.tieuDeTab',
    canActivate: [permissionGuard('core.audit.read')],
    loadComponent: () =>
      import('./pages/chi-tiet/chi-tiet-nhat-ky.page').then((m) => m.ChiTietNhatKyPage),
  },
];
