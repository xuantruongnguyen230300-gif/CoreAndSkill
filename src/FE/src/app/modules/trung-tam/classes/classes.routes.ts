import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { unsavedChangesGuard } from '../../../core/guards/unsaved-changes.guard';
import { CLASS_PERMISSION } from './models/class-permissions';

/**
 * Tuyến của feature `classes` (spec màn `Screens/41-trung-tam-lop-hoc-ghi-danh.md`, mục Lớp học). Bốn tuyến: danh sách, Thêm,
 * chi tiết, Sửa — Thêm và Sửa là TRANG riêng (form có lịch học nhiều dòng), không hộp thoại. Tuyến literal `new` khai TRƯỚC
 * tuyến tham số `:id`, kẻo `new` bị đọc thành một `id`. Mọi tuyến gác bằng `trung-tam.classes.read`; tuyến form gác thêm
 * hành động của chính nó (Thêm: `create`; Sửa: `update`) để gõ địa chỉ thẳng không mở được trang mà nút đã ẩn (CH-BR-04).
 * Hai tuyến form có `canDeactivate: [unsavedChangesGuard]`: trang đăng ký "còn thay đổi chưa lưu" với
 * `UnsavedChangesService`. `title` là khoá dịch ở `public/i18n-app/vi.json`.
 */
export const CLASSES_ROUTES: Routes = [
  {
    path: '',
    title: 'trungTam.classes.title',
    canActivate: [permissionGuard(CLASS_PERMISSION.read)],
    loadComponent: () => import('./pages/class-list/class-list.page').then((m) => m.ClassListPage),
  },
  {
    path: 'new',
    title: 'trungTam.classes.form.titleCreate',
    canActivate: [permissionGuard(CLASS_PERMISSION.read, CLASS_PERMISSION.create)],
    canDeactivate: [unsavedChangesGuard],
    loadComponent: () => import('./pages/class-form/class-form.page').then((m) => m.ClassFormPage),
  },
  {
    path: ':id',
    title: 'trungTam.classes.title',
    canActivate: [permissionGuard(CLASS_PERMISSION.read)],
    loadComponent: () =>
      import('./pages/class-detail/class-detail.page').then((m) => m.ClassDetailPage),
  },
  {
    path: ':id/edit',
    title: 'trungTam.classes.form.titleEdit',
    canActivate: [permissionGuard(CLASS_PERMISSION.read, CLASS_PERMISSION.update)],
    canDeactivate: [unsavedChangesGuard],
    loadComponent: () => import('./pages/class-form/class-form.page').then((m) => m.ClassFormPage),
  },
];
