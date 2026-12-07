import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { SUBJECT_PERMISSION } from './models/subject-permissions';

/**
 * Tuyến của feature `subjects` (spec màn `Screens/40-trung-tam-danh-muc-goc.md`, màn Môn học). Một tuyến duy nhất: thêm
 * và sửa là hộp thoại trong trang, nên không có `canDeactivate` — chưa lưu thì hộp ở lại, rời trang chỉ qua việc đóng
 * hộp. Gác bằng `trung-tam.subjects.read`; khoá của Thêm, Sửa, Xoá chỉ ẩn nút (CH-BR-04). `title` là khoá dịch ở
 * `public/i18n-app/vi.json`.
 */
export const SUBJECTS_ROUTES: Routes = [
  {
    path: '',
    title: 'trungTam.subjects.title',
    canActivate: [permissionGuard(SUBJECT_PERMISSION.read)],
    loadComponent: () =>
      import('./pages/subject-list/subject-list.page').then((m) => m.SubjectListPage),
  },
];
