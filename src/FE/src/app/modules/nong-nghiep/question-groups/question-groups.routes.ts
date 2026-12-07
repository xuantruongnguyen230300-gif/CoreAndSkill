import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { CATALOG_SCREEN } from '../shared/catalog/catalog-screen.token';
import { catalogPermissions } from '../shared/models/nong-nghiep-resources';
import { QUESTION_GROUPS_SCREEN } from './question-groups.screen';

const PERM = catalogPermissions('question-groups');

/**
 * Tuyến của feature `question-groups` (spec màn `Screens/74-nong-nghiep-nhom-cau-hoi-cau-hoi.md`). Danh sách dùng trang chung
 * của khuôn danh mục; `CATALOG_SCREEN` cấp cấu hình riêng. Không *Thêm từ hệ thống*; Thêm và Sửa là hộp trong trang nên
 * không có tuyến form. `title` là khoá dịch ở `public/i18n-app/vi.json`.
 */
export const QUESTION_GROUPS_ROUTES: Routes = [
  {
    path: '',
    providers: [{ provide: CATALOG_SCREEN, useValue: QUESTION_GROUPS_SCREEN }],
    children: [
      {
        path: '',
        title: 'nongNghiep.questionGroups.title',
        canActivate: [permissionGuard(PERM.read)],
        loadComponent: () =>
          import('../shared/catalog/pages/catalog-list/catalog-list.page').then(
            (m) => m.CatalogListPage,
          ),
      },
    ],
  },
];
