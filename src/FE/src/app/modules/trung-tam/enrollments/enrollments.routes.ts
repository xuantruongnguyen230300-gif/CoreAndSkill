import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { ENROLLMENT_PERMISSION } from './models/enrollment-permissions';

/**
 * Tuyến của feature `enrollments` (spec màn `Screens/41-trung-tam-lop-hoc-ghi-danh.md`, màn Ghi danh). Một tuyến duy nhất:
 * Ghi danh và Sửa là hộp thoại trong trang, nên không có `canDeactivate` — chưa lưu thì hộp ở lại, rời trang chỉ qua việc
 * đóng hộp. Gác bằng `trung-tam.enrollments.read`; khoá của Ghi danh, Sửa, Huỷ chỉ ẩn nút (CH-BR-04). Bộ lọc theo lớp
 * (`?classId=`) là tham số URL của chính danh sách, nên liên kết từ chi tiết lớp không cần tuyến riêng. `title` là khoá
 * dịch ở `public/i18n-app/vi.json`.
 */
export const ENROLLMENTS_ROUTES: Routes = [
  {
    path: '',
    title: 'trungTam.enrollments.title',
    canActivate: [permissionGuard(ENROLLMENT_PERMISSION.read)],
    loadComponent: () =>
      import('./pages/enrollment-list/enrollment-list.page').then((m) => m.EnrollmentListPage),
  },
];
