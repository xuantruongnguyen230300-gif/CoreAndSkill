import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { unsavedChangesGuard } from '../../../core/guards/unsaved-changes.guard';
import { catalogPermissions } from '../shared/models/nong-nghiep-resources';
import { MATERIAL_STOCKTAKE_SCREEN, STOCKTAKE_SCREEN, type StocktakeScreen } from './models/stocktake-screen.model';
import { StocktakesService } from './services/stocktakes.service';

/**
 * Tuyến của feature `material-stocktakes` (spec màn `Screens/64-…` mục 4): danh sách, Lập (`new`), xem, Sửa. Tuyến literal `new`
 * khai TRƯỚC tuyến tham số `:id`. Mọi tuyến gác bằng `read`; tuyến form gác thêm hành động của chính nó. Hai tuyến form có
 * `canDeactivate: [unsavedChangesGuard]`. Cân bằng là hộp ở trang nên không có tuyến. `StocktakesService` cấp ở tuyến gốc. `title`
 * là khoá dịch ở `public/i18n-app/vi.json`.
 */
export function stocktakeRoutes(screen: StocktakeScreen): Routes {
  const PERM = catalogPermissions(screen.resource);
  const k = (path: string): string => `nongNghiep.${screen.i18n}.${path}`;
  return [
  {
    path: '',
    providers: [StocktakesService, { provide: STOCKTAKE_SCREEN, useValue: screen }],
    children: [
      {
        path: '',
        title: k('title'),
        canActivate: [permissionGuard(PERM.read)],
        loadComponent: () =>
          import('./pages/stocktake-list/stocktake-list.page').then((m) => m.StocktakeListPage),
      },
      {
        path: 'new',
        title: k('form.titleCreate'),
        canActivate: [permissionGuard(PERM.read, PERM.create)],
        canDeactivate: [unsavedChangesGuard],
        loadComponent: () =>
          import('./pages/stocktake-form/stocktake-form.page').then((m) => m.StocktakeFormPage),
      },
      {
        path: ':id',
        title: k('title'),
        canActivate: [permissionGuard(PERM.read)],
        loadComponent: () =>
          import('./pages/stocktake-detail/stocktake-detail.page').then(
            (m) => m.StocktakeDetailPage,
          ),
      },
      {
        path: ':id/edit',
        title: k('form.titleEdit'),
        canActivate: [permissionGuard(PERM.read, PERM.update)],
        canDeactivate: [unsavedChangesGuard],
        loadComponent: () =>
          import('./pages/stocktake-form/stocktake-form.page').then((m) => m.StocktakeFormPage),
      },
    ],
  },
  ];
}

export const MATERIAL_STOCKTAKES_ROUTES: Routes = stocktakeRoutes(MATERIAL_STOCKTAKE_SCREEN);
