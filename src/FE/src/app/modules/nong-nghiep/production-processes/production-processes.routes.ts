import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { unsavedChangesGuard } from '../../../core/guards/unsaved-changes.guard';
import { catalogPermissions, nongNghiepPermission } from '../shared/models/nong-nghiep-resources';

const PERM = catalogPermissions('production-processes');
const LIBRARY = nongNghiepPermission('production-processes', 'library');

/**
 * Tuyến của feature `production-processes` (spec màn `Screens/53-nong-nghiep-quy-trinh-san-xuat.md`). Danh sách (có tuyến con
 * `library` không component — mở hộp *Thư viện quy trình mẫu* trên danh sách, gác thêm quyền Thư viện), Thêm, chi tiết, Sửa, và
 * một phiên bản đã xuất bản. Tuyến literal (`new`) khai TRƯỚC tuyến tham số `:id`; `:id/versions/:versionNo` khai TRƯỚC `:id/edit`
 * cũng được vì hai đường khác đoạn. Mọi tuyến gác bằng `read`; tuyến form gác thêm hành động của chính nó (Thêm: `create`; Sửa:
 * `update`) để gõ địa chỉ thẳng không mở được trang mà nút đã ẩn (CH-BR-08); hai tuyến form có `unsavedChangesGuard`.
 * `title` là khoá dịch ở `public/i18n-app/vi.json`.
 */
export const PRODUCTION_PROCESSES_ROUTES: Routes = [
  {
    path: '',
    title: 'nongNghiep.productionProcesses.title',
    canActivate: [permissionGuard(PERM.read)],
    loadComponent: () =>
      import('./pages/production-process-list/production-process-list.page').then(
        (m) => m.ProductionProcessListPage,
      ),
    children: [
      {
        path: 'library',
        canActivate: [permissionGuard(PERM.read, LIBRARY)],
        children: [],
      },
    ],
  },
  {
    path: 'new',
    title: 'nongNghiep.productionProcesses.form.titleCreate',
    canActivate: [permissionGuard(PERM.read, PERM.create)],
    canDeactivate: [unsavedChangesGuard],
    loadComponent: () =>
      import('./pages/production-process-form/production-process-form.page').then(
        (m) => m.ProductionProcessFormPage,
      ),
  },
  {
    path: ':id',
    title: 'nongNghiep.productionProcesses.title',
    canActivate: [permissionGuard(PERM.read)],
    loadComponent: () =>
      import('./pages/production-process-detail/production-process-detail.page').then(
        (m) => m.ProductionProcessDetailPage,
      ),
  },
  {
    path: ':id/versions/:versionNo',
    title: 'nongNghiep.productionProcesses.title',
    canActivate: [permissionGuard(PERM.read)],
    loadComponent: () =>
      import('./pages/production-process-detail/production-process-detail.page').then(
        (m) => m.ProductionProcessDetailPage,
      ),
  },
  {
    path: ':id/edit',
    title: 'nongNghiep.productionProcesses.form.titleEdit',
    canActivate: [permissionGuard(PERM.read, PERM.update)],
    canDeactivate: [unsavedChangesGuard],
    loadComponent: () =>
      import('./pages/production-process-form/production-process-form.page').then(
        (m) => m.ProductionProcessFormPage,
      ),
  },
];
