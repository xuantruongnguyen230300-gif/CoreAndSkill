import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { nongNghiepPermission } from '../shared/models/nong-nghiep-resources';

const READ = nongNghiepPermission('harvests', 'read');

/**
 * Tuyến của feature `harvests` (spec màn `Screens/67-nong-nghiep-thu-hoach.md`). MỘT tuyến: danh sách hai chế độ (`?mode=plan|other`).
 * Bản đầu chỉ xem (`TH-AC-02.1`): không Thêm, Sửa, Xoá nên không tuyến form; hộp xem mở bằng nút `show` của dòng, không có địa chỉ
 * riêng. Gác bằng `read`. `title` là khoá dịch ở `public/i18n-app/vi.json`.
 */
export const HARVESTS_ROUTES: Routes = [
  {
    path: '',
    title: 'nongNghiep.harvests.title',
    canActivate: [permissionGuard(READ)],
    loadComponent: () =>
      import('./pages/harvest-list/harvest-list.page').then((m) => m.HarvestListPage),
  },
];
