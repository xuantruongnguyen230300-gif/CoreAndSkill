import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { TEACHER_PERMISSION } from './models/teacher-permissions';

/**
 * Tuyến của feature `teachers` (spec màn `Screens/40-trung-tam-danh-muc-goc.md`, màn Giáo viên). Một tuyến duy nhất: thêm
 * và sửa là hộp thoại trong trang, nên không có `canDeactivate` — chưa lưu thì hộp ở lại, rời trang chỉ qua việc đóng
 * hộp. Gác bằng `trung-tam.teachers.read`; khoá của Thêm, Sửa, Xoá chỉ ẩn nút (CH-BR-04). `title` là khoá dịch ở
 * `public/i18n-app/vi.json`.
 */
export const TEACHERS_ROUTES: Routes = [
  {
    path: '',
    title: 'trungTam.teachers.title',
    canActivate: [permissionGuard(TEACHER_PERMISSION.read)],
    loadComponent: () =>
      import('./pages/teacher-list/teacher-list.page').then((m) => m.TeacherListPage),
  },
];
