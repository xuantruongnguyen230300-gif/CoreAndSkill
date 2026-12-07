import { Routes } from '@angular/router';

/**
 * Design/Screens/78-nong-nghiep-khu-thong-bao-trong-ung-dung.md, mục *Trang thông báo*. KHÔNG `permissionGuard`: mọi người
 * dùng đã đăng nhập thấy trang, chỉ thấy thông báo của chính mình (`AuthenticatedOnly`) — guard chung của nhánh khung app
 * lo đủ. Không mục menu: lối vào là chuông ở thanh đầu.
 */
export const NOTIFICATIONS_ROUTES: Routes = [
  {
    path: '',
    title: 'khuThongBao.trang.tieuDe',
    loadComponent: () =>
      import('./pages/notifications/notifications.page').then((m) => m.NotificationsPage),
  },
];
