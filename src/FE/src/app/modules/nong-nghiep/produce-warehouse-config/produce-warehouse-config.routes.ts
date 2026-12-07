import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { unsavedChangesGuard } from '../../../core/guards/unsaved-changes.guard';
import { catalogPermissions } from '../shared/models/nong-nghiep-resources';

const PERM = catalogPermissions('produce-warehouse-config');

/**
 * Tuyến của feature `produce-warehouse-config` (spec màn `Screens/70-…`): MỘT trang cài đặt, không danh sách, không tuyến con. Gác
 * bằng `read`; ô sửa được và nút Lưu do quyền `update` quyết trong trang (không quyền Sửa thì chỉ xem). Có
 * `canDeactivate: [unsavedChangesGuard]` vì trang giữ form và cây phân loại. `title` là khoá dịch ở `public/i18n-app/vi.json`.
 */
export const PRODUCE_WAREHOUSE_CONFIG_ROUTES: Routes = [
  {
    path: '',
    title: 'nongNghiep.produceWarehouseConfig.title',
    canActivate: [permissionGuard(PERM.read)],
    canDeactivate: [unsavedChangesGuard],
    loadComponent: () =>
      import('./pages/produce-config/produce-config.page').then((m) => m.ProduceConfigPage),
  },
];
