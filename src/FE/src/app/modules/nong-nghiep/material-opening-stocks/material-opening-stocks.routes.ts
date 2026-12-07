import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { unsavedChangesGuard } from '../../../core/guards/unsaved-changes.guard';
import { catalogPermissions, nongNghiepPermission } from '../shared/models/nong-nghiep-resources';
import {
  STOCK_DOC_SCREEN,
  type StockDocScreen,
} from '../shared/stock/models/stock-doc-screen.model';
import { StockDocumentService } from '../shared/stock/services/stock-document.service';
import { MATERIAL_OPENING_STOCKS_SCREEN } from './material-opening-stocks.screen';
import { OpeningStockDocService, OpeningStocksService } from './services/opening-stocks.service';

/**
 * Tuyến của tồn đầu kỳ — `openingStockRoutes(screen)` dùng cho kho vật tư (spec màn `Screens/63-…`) và kho nông sản (spec màn 73): danh sách, tuyến con `carry-forward` (mở hộp Kết chuyển kho
 * trên danh sách, không component — gác `read` và `carry-forward`), Khai báo (`new`), xem, Sửa. Trang form và xem dùng khuôn chứng
 * từ kho chung; `StockDocumentService` được thay bằng cầu nối sang endpoint tồn đầu kỳ. Tuyến literal khai TRƯỚC `:id`. Hai tuyến
 * form có `canDeactivate: [unsavedChangesGuard]`. Chốt sổ là hộp ở trang nên không có tuyến. `title` là khoá dịch ở
 * `public/i18n-app/vi.json`.
 */
export function openingStockRoutes(screen: StockDocScreen): Routes {
  const PERM = catalogPermissions(screen.resource);
  const CARRY = nongNghiepPermission(screen.resource, 'carry-forward');
  const k = (path: string): string => `nongNghiep.${screen.i18n}.${path}`;
  return [
    {
      path: '',
      providers: [
        OpeningStocksService,
        { provide: StockDocumentService, useClass: OpeningStockDocService },
        { provide: STOCK_DOC_SCREEN, useValue: screen },
      ],
      children: [
        {
          path: '',
          title: k('title'),
          canActivate: [permissionGuard(PERM.read)],
          loadComponent: () =>
            import('./pages/opening-stock-list/opening-stock-list.page').then(
              (m) => m.OpeningStockListPage,
            ),
          children: [
            {
              path: 'carry-forward',
              canActivate: [permissionGuard(PERM.read, CARRY)],
              children: [],
            },
          ],
        },
        {
          path: 'new',
          title: k('form.titleCreate'),
          canActivate: [permissionGuard(PERM.read, PERM.create)],
          canDeactivate: [unsavedChangesGuard],
          loadComponent: () =>
            import('../shared/stock/pages/stock-doc-form/stock-doc-form.page').then(
              (m) => m.StockDocFormPage,
            ),
        },
        {
          path: ':id',
          title: k('title'),
          canActivate: [permissionGuard(PERM.read)],
          loadComponent: () =>
            import('../shared/stock/pages/stock-doc-detail/stock-doc-detail.page').then(
              (m) => m.StockDocDetailPage,
            ),
        },
        {
          path: ':id/edit',
          title: k('form.titleEdit'),
          canActivate: [permissionGuard(PERM.read, PERM.update)],
          canDeactivate: [unsavedChangesGuard],
          loadComponent: () =>
            import('../shared/stock/pages/stock-doc-form/stock-doc-form.page').then(
              (m) => m.StockDocFormPage,
            ),
        },
      ],
    },
  ];
}

export const MATERIAL_OPENING_STOCKS_ROUTES: Routes = openingStockRoutes(
  MATERIAL_OPENING_STOCKS_SCREEN,
);
