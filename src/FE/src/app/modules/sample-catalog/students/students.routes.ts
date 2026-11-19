import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { unsavedChangesGuard } from '../../../core/guards/unsaved-changes.guard';
import { STUDENT_PERMISSION } from './models/student-permissions';
import { StudentsService } from './services/students.service';

/**
 * Tuyến của feature `students` (spec màn `Screens/30-sample-catalog-students.md`). `StudentsService` cấp ở tuyến gốc:
 * một thể hiện cho danh sách, form lẫn chi tiết, sống tới khi tải lại trang (ADR-0155 quyết định 12; BR-01). Form là
 * trang riêng; tuyến literal `new` khai trước tuyến tham số `:id`. Tuyến gốc gác bằng `sample-catalog.students.read`
 * (BR-36: thiếu thì danh sách lẫn chi tiết bị chặn — như Core chặn tuyến thiếu quyền); form Thêm, Sửa gác thêm khoá của
 * chính nó, nên gõ địa chỉ thẳng không mở được form mà nút đã ẩn (ADR-0159 quyết định 7). `title` là khoá dịch; trang
 * Sửa và chi tiết dùng tên danh sách vì tiêu đề của chúng mang tham số.
 */
export const STUDENTS_ROUTES: Routes = [
  {
    path: '',
    providers: [StudentsService],
    canActivate: [permissionGuard(STUDENT_PERMISSION.read)],
    children: [
      {
        path: '',
        title: 'sampleCatalog.students.title',
        loadComponent: () =>
          import('./pages/student-list/student-list.page').then((m) => m.StudentListPage),
      },
      {
        path: 'new',
        title: 'sampleCatalog.students.form.titleCreate',
        canActivate: [permissionGuard(STUDENT_PERMISSION.create)],
        canDeactivate: [unsavedChangesGuard],
        loadComponent: () =>
          import('./pages/student-form/student-form.page').then((m) => m.StudentFormPage),
      },
      {
        path: ':id',
        title: 'sampleCatalog.students.title',
        loadComponent: () =>
          import('./pages/student-detail/student-detail.page').then((m) => m.StudentDetailPage),
      },
      {
        path: ':id/edit',
        title: 'sampleCatalog.students.title',
        canActivate: [permissionGuard(STUDENT_PERMISSION.update)],
        canDeactivate: [unsavedChangesGuard],
        loadComponent: () =>
          import('./pages/student-form/student-form.page').then((m) => m.StudentFormPage),
      },
    ],
  },
];
