import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { STUDENT_PERMISSION } from './models/student-permissions';

/**
 * Tuyến của feature `students` (spec màn `Screens/40-trung-tam-danh-muc-goc.md`, màn Học sinh). Một tuyến duy nhất: thêm
 * và sửa là hộp thoại trong trang, không có màn chi tiết (*Cần chốt* 4), nên không có `canDeactivate` — chưa lưu thì hộp
 * ở lại, rời trang chỉ qua việc đóng hộp. Gác bằng `trung-tam.students.read`; khoá của Thêm, Sửa, Xoá chỉ ẩn nút (CH-BR-04).
 * `title` là khoá dịch ở `public/i18n-app/vi.json`.
 */
export const STUDENTS_ROUTES: Routes = [
  {
    path: '',
    title: 'trungTam.students.title',
    canActivate: [permissionGuard(STUDENT_PERMISSION.read)],
    loadComponent: () =>
      import('./pages/student-list/student-list.page').then((m) => m.StudentListPage),
  },
];
