import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { catalogPermissions } from '../shared/models/nong-nghiep-resources';

const PERM = catalogPermissions('notice-history');

/**
 * Tuyến của feature `notice-history` (spec màn `Screens/77-nong-nghiep-thong-bao-he-thong-lich-su.md`, mục *Lịch sử thông
 * báo*). Một tuyến danh sách chỉ đọc, gác bằng `read`; không Thêm, Sửa, Xoá nên không tuyến form. `title` là khoá dịch ở
 * `public/i18n-app/vi.json`.
 */
export const NOTICE_HISTORY_ROUTES: Routes = [
  {
    path: '',
    title: 'nongNghiep.noticeHistory.title',
    canActivate: [permissionGuard(PERM.read)],
    loadComponent: () =>
      import('./pages/notice-history-list/notice-history-list.page').then(
        (m) => m.NoticeHistoryListPage,
      ),
  },
];
