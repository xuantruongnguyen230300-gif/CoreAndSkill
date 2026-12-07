import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { catalogPermissions } from '../shared/models/nong-nghiep-resources';

const PERM = catalogPermissions('plots');

/**
 * Tuyến của feature `plots` (spec màn `Screens/50-nong-nghiep-nong-ho-vuon.md`, mục *Danh sách vườn*). Một tuyến danh sách:
 * Thêm, Sửa là hộp `md` trong trang, xem là hộp xem — nên không có tuyến form hay chi tiết. Gác bằng `read`; nút Thêm, Sửa,
 * Xoá gác theo khoá của chính nó trong trang. `title` là khoá dịch ở `public/i18n-app/vi.json`.
 */
export const PLOTS_ROUTES: Routes = [
  {
    path: '',
    title: 'nongNghiep.plots.title',
    canActivate: [permissionGuard(PERM.read)],
    loadComponent: () => import('./pages/plot-list/plot-list.page').then((m) => m.PlotListPage),
  },
];
