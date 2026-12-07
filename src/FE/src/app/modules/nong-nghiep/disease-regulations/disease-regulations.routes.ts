import { inject } from '@angular/core';
import { Routes } from '@angular/router';

import { AuthService } from '../../../core/auth/auth.service';
import { permissionGuard } from '../../../core/guards/permission.guard';
import { CATALOG_SCREEN } from '../shared/catalog/catalog-screen.token';
import { catalogPermissions, nongNghiepPermission } from '../shared/models/nong-nghiep-resources';
import { createDiseaseRegulationsScreen } from './disease-regulations.screen';

const PERM = catalogPermissions('disease-regulations');

/**
 * Tuyến của feature `disease-regulations` (spec màn `Screens/54-nong-nghiep-quy-dinh-dich-benh.md`). Một tuyến danh sách trên
 * trang chung của khuôn danh mục; Thêm, Sửa, xem là hộp trong trang nên không tuyến form. `CATALOG_SCREEN` dựng theo quyền của
 * phiên: ô *Hoạt động* của hộp Thêm chỉ có khi người dùng có quyền `update-status`. `title` là khoá dịch ở `vi.json`.
 */
export const DISEASE_REGULATIONS_ROUTES: Routes = [
  {
    path: '',
    providers: [
      {
        provide: CATALOG_SCREEN,
        useFactory: () =>
          createDiseaseRegulationsScreen(
            inject(AuthService).coQuyen(
              nongNghiepPermission('disease-regulations', 'update-status'),
            ),
          ),
      },
    ],
    children: [
      {
        path: '',
        title: 'nongNghiep.diseaseRegulations.title',
        canActivate: [permissionGuard(PERM.read)],
        loadComponent: () =>
          import('../shared/catalog/pages/catalog-list/catalog-list.page').then(
            (m) => m.CatalogListPage,
          ),
      },
    ],
  },
];
