import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { nongNghiepPermission } from '../shared/models/nong-nghiep-resources';

/**
 * Tuyến của feature `disease-diaries` (spec màn `Screens/58-nong-nghiep-nhat-ky-dich-benh.md`): MỘT tuyến — danh sách. Ghi nhật
 * ký và xem nhật ký là hộp trên danh sách nên không có tuyến con. Không Sửa, không Xoá (`NKDB-BR-06`). Gác bằng `read`; hành động
 * ghi gác ở nút (CH-BR-08). `title` là khoá dịch ở `public/i18n-app/vi.json`.
 */
export const DISEASE_DIARIES_ROUTES: Routes = [
  {
    path: '',
    title: 'nongNghiep.diseaseDiaries.title',
    canActivate: [permissionGuard(nongNghiepPermission('disease-diaries', 'read'))],
    loadComponent: () =>
      import('./pages/disease-diary-list/disease-diary-list.page').then(
        (m) => m.DiseaseDiaryListPage,
      ),
  },
];
