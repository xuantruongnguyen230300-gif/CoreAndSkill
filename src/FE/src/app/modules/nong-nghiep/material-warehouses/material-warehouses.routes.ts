import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { unsavedChangesGuard } from '../../../core/guards/unsaved-changes.guard';
import { catalogPermissions } from '../shared/models/nong-nghiep-resources';
import { MATERIAL_WAREHOUSE_SCREEN, WAREHOUSE_SCREEN, type WarehouseScreen } from './models/warehouse-screen.model';
import { WarehousesService } from './services/warehouses.service';

/**
 * Tuyến của feature `material-warehouses` (spec màn `Screens/62-…`): danh sách (hộp xem, xoá ở trong trang) và trang form Thêm,
 * Sửa — kho có mười ô nên form là TRANG (K4). Tuyến literal `new` khai TRƯỚC `:id/edit`. Mọi tuyến gác bằng `read`; tuyến form gác
 * thêm hành động của chính nó. Hai tuyến form có `canDeactivate: [unsavedChangesGuard]`. `WarehousesService` cấp ở tuyến gốc. `title`
 * là khoá dịch ở `public/i18n-app/vi.json`.
 */
export function warehouseRoutes(screen: WarehouseScreen): Routes {
  const PERM = catalogPermissions(screen.resource);
  const k = (path: string): string => `nongNghiep.${screen.i18n}.${path}`;
  return [
  {
    path: '',
    providers: [WarehousesService, { provide: WAREHOUSE_SCREEN, useValue: screen }],
    children: [
      {
        path: '',
        title: k('title'),
        canActivate: [permissionGuard(PERM.read)],
        loadComponent: () =>
          import('./pages/warehouse-list/warehouse-list.page').then((m) => m.WarehouseListPage),
      },
      {
        path: 'new',
        title: k('form.titleCreate'),
        canActivate: [permissionGuard(PERM.read, PERM.create)],
        canDeactivate: [unsavedChangesGuard],
        loadComponent: () =>
          import('./pages/warehouse-form/warehouse-form.page').then((m) => m.WarehouseFormPage),
      },
      {
        path: ':id/edit',
        title: k('form.titleEdit'),
        canActivate: [permissionGuard(PERM.read, PERM.update)],
        canDeactivate: [unsavedChangesGuard],
        loadComponent: () =>
          import('./pages/warehouse-form/warehouse-form.page').then((m) => m.WarehouseFormPage),
      },
    ],
  },
  ];
}

export const MATERIAL_WAREHOUSES_ROUTES: Routes = warehouseRoutes(MATERIAL_WAREHOUSE_SCREEN);
