import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { catalogPermissions } from '../shared/models/nong-nghiep-resources';

const PERM = catalogPermissions('system-notices');

/**
 * Tuyến của feature `system-notices` (spec màn `Screens/77-nong-nghiep-thong-bao-he-thong-lich-su.md`, mục *Danh sách thông
 * báo hệ thống*). Một tuyến danh sách gác bằng `read`; Thêm, Sửa, Gửi, Xem là hộp trong trang nên không có tuyến form.
 * `title` là khoá dịch ở `public/i18n-app/vi.json`.
 */
export const SYSTEM_NOTICES_ROUTES: Routes = [
  {
    path: '',
    title: 'nongNghiep.systemNotices.title',
    canActivate: [permissionGuard(PERM.read)],
    loadComponent: () =>
      import('./pages/system-notice-list/system-notice-list.page').then(
        (m) => m.SystemNoticeListPage,
      ),
  },
];
