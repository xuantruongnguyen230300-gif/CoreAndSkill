import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { CATALOG_SCREEN } from '../shared/catalog/catalog-screen.token';
import { catalogPermissions } from '../shared/models/nong-nghiep-resources';
import { PRICE_BANK_SCREEN } from './price-bank.screen';

const PERM = catalogPermissions('price-bank');

/**
 * Tuyến của feature `price-bank` (spec màn `Screens/48-nong-nghiep-ngan-hang-gia.md`). Một tuyến danh sách gác bằng `read`;
 * KHÔNG tuyến con `from-system` (ngân hàng giá không có *Thêm từ hệ thống*). Thêm và Sửa là hộp trong trang nên không có
 * tuyến form. `title` là khoá dịch ở `public/i18n-app/vi.json`.
 */
export const PRICE_BANK_ROUTES: Routes = [
  {
    path: '',
    providers: [{ provide: CATALOG_SCREEN, useValue: PRICE_BANK_SCREEN }],
    children: [
      {
        path: '',
        title: 'nongNghiep.priceBank.title',
        canActivate: [permissionGuard(PERM.read)],
        loadComponent: () =>
          import('../shared/catalog/pages/catalog-list/catalog-list.page').then(
            (m) => m.CatalogListPage,
          ),
      },
    ],
  },
];
