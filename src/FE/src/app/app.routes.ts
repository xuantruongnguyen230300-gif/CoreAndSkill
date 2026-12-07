import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';
import { mustChangePasswordGuard } from './core/guards/must-change-password.guard';
import { TRUNG_BAY_DO_ROUTES, TRUNG_BAY_ROUTES } from './trung-bay.routes';

/**
 * quy-uoc/fe-routing-guard.md §2.1. Chuyển hướng URL gốc `/` là phần tử ĐẦU; nhánh xác thực khai
 * TRƯỚC nhánh khung app; `xac-thuc.routes.ts` KHÔNG khai path `''` hay `'**'`. Feature chỉ vào
 * `app.routes.ts` qua `loadChildren`/`loadComponent`, không import tĩnh từ `./platform/` hay
 * `./modules/` — luật F20. Dòng `redirectTo` của URL gốc không phải feature nên không vi phạm F20.
 */
export const routes: Routes = [
  // URL gốc: phần tử ĐẦU, trước nhánh xác thực — docs/audit/2026-10-05-nhanh-path-rong-khong-component-nuot-url-goc.md
  { path: '', pathMatch: 'full', redirectTo: 'trang-chu' },
  {
    path: '',
    loadChildren: () =>
      import('./platform/xac-thuc/xac-thuc.routes').then((m) => m.XAC_THUC_ROUTES),
  },
  // Trang trưng bày — NGOÀI khung ứng dụng và NGOÀI authGuard (ADR-0131 quyết định 15, luật F68). Mảng rỗng
  // ở build production. Khai TRƯỚC nhánh khung để '**' của khung không nuốt 'trung-bay'.
  ...TRUNG_BAY_ROUTES,
  {
    path: '',
    canActivate: [authGuard, mustChangePasswordGuard],
    // Cho AuthService chạy lại guard của URL hiện tại khi cờ buộc đổi mật khẩu bật giữa phiên (§5.4).
    runGuardsAndResolvers: 'always',
    loadComponent: () => import('./platform/shell/shell.component').then((m) => m.ShellComponent),
    children: [
      {
        path: 'trang-chu',
        loadChildren: () =>
          import('./platform/trang-chu/trang-chu.routes').then((m) => m.TRANG_CHU_ROUTES),
      },
      {
        path: 'ho-so',
        loadChildren: () => import('./platform/ho-so/ho-so.routes').then((m) => m.HO_SO_ROUTES),
      },
      // Khu thông báo trong ứng dụng (Design/Screens/78): trang đầy đủ, lối vào là chuông ở thanh đầu — không mục menu.
      {
        path: 'thong-bao',
        loadChildren: () =>
          import('./platform/notifications/notifications.routes').then((m) => m.NOTIFICATIONS_ROUTES),
      },
      // URL của CẢ khu (không trỏ màn cụ thể) → /trang-chu; khai TRƯỚC loadChildren cùng path, pathMatch 'full'
      // để màn con vẫn vào được — docs/audit/2026-10-05-nhanh-path-rong-khong-component-nuot-url-goc.md mục 3.
      { path: 'quan-tri', pathMatch: 'full', redirectTo: '/trang-chu' },
      { path: 'he-thong', pathMatch: 'full', redirectTo: '/trang-chu' },
      {
        path: 'quan-tri',
        loadChildren: () =>
          import('./platform/quan-tri/quan-tri.routes').then((m) => m.QUAN_TRI_ROUTES),
      },
      {
        // Khu quản trị đơn vị — gác bằng systemOperatorGuard TRONG he-thong/don-vi.routes.ts, không
        // ở đây (fe-routing-guard.md §2.2, §3.5). Sau F3, đóng khi B3 xong (00-lo-trinh-tong-the.md §1).
        path: 'he-thong',
        loadChildren: () =>
          import('./platform/he-thong/he-thong.routes').then((m) => m.HE_THONG_ROUTES),
      },
      // Route nghiệp vụ — mỗi module một dòng, không import component trực tiếp (fe-architecture.md §2.4).
      // Module thật `trung-tam` (ADR-0167 quyết định 7). URL của cả khu về /trang-chu, khai TRƯỚC loadChildren cùng path.
      { path: 'trung-tam', pathMatch: 'full', redirectTo: '/trang-chu' },
      {
        path: 'trung-tam',
        loadChildren: () =>
          import('./modules/trung-tam/trung-tam.routes').then((m) => m.TRUNG_TAM_ROUTES),
      },
      // Module `nong-nghiep` (ADR-0176 quyết định 2): khung pha 0, tuyến con thêm theo pha. Cùng khuôn với `trung-tam`.
      { path: 'nong-nghiep', pathMatch: 'full', redirectTo: '/trang-chu' },
      {
        path: 'nong-nghiep',
        loadChildren: () =>
          import('./modules/nong-nghiep/nong-nghiep.routes').then((m) => m.NONG_NGHIEP_ROUTES),
      },

      // Trang đo kính mờ — TRONG khung, sau authGuard (ADR-0171 quyết định 4, luật F68). Mảng rỗng ở build
      // production. Khai TRƯỚC '**' của khung.
      ...TRUNG_BAY_DO_ROUTES,

      // Trang lỗi nằm TRONG khung (§1). '**' là dòng cuối.
      {
        path: 'khong-co-quyen',
        title: 'trangLoi.khongCoQuyen.tieuDe',
        loadComponent: () =>
          import('./platform/loi/pages/khong-co-quyen/khong-co-quyen.page').then(
            (m) => m.KhongCoQuyenPage,
          ),
      },
      {
        path: '**',
        title: 'trangLoi.khongTimThay.tieuDe',
        loadComponent: () =>
          import('./platform/loi/pages/khong-tim-thay/khong-tim-thay.page').then(
            (m) => m.KhongTimThayPage,
          ),
      },
    ],
  },
];
