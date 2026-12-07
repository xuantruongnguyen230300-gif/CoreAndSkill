import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { unsavedChangesGuard } from '../../../core/guards/unsaved-changes.guard';
import { catalogPermissions } from '../shared/models/nong-nghiep-resources';

const PERM = catalogPermissions('seasons');

/**
 * Tuyến của feature `seasons` (spec màn `Screens/55-nong-nghiep-mua-vu.md`). Bốn tuyến: danh sách, Thêm, chi tiết, Sửa — Thêm và
 * Sửa là TRANG riêng, chi tiết là trang (không hộp xem). Tuyến literal `new` khai TRƯỚC tuyến tham số `:id`, kẻo `new` bị đọc thành
 * một `id`. Mọi tuyến gác bằng `read`; tuyến form gác thêm hành động của chính nó (Thêm: `create`; Sửa: `update`) để gõ địa chỉ
 * thẳng không mở được trang mà nút đã ẩn (CH-BR-08). Khởi chạy, Hoàn thành, Huỷ là hộp trên danh sách và chi tiết nên không có
 * tuyến. Không có Xoá (`P2-Q54`). Hai tuyến form có `canDeactivate: [unsavedChangesGuard]`. `title` là khoá dịch ở
 * `public/i18n-app/vi.json`.
 */
export const SEASONS_ROUTES: Routes = [
  {
    path: '',
    title: 'nongNghiep.seasons.title',
    canActivate: [permissionGuard(PERM.read)],
    loadComponent: () =>
      import('./pages/season-list/season-list.page').then((m) => m.SeasonListPage),
  },
  {
    path: 'new',
    title: 'nongNghiep.seasons.form.titleCreate',
    canActivate: [permissionGuard(PERM.read, PERM.create)],
    canDeactivate: [unsavedChangesGuard],
    loadComponent: () =>
      import('./pages/season-form/season-form.page').then((m) => m.SeasonFormPage),
  },
  {
    path: ':id',
    title: 'nongNghiep.seasons.title',
    canActivate: [permissionGuard(PERM.read)],
    loadComponent: () =>
      import('./pages/season-detail/season-detail.page').then((m) => m.SeasonDetailPage),
  },
  {
    path: ':id/edit',
    title: 'nongNghiep.seasons.form.titleEdit',
    canActivate: [permissionGuard(PERM.read, PERM.update)],
    canDeactivate: [unsavedChangesGuard],
    loadComponent: () =>
      import('./pages/season-form/season-form.page').then((m) => m.SeasonFormPage),
  },
];
