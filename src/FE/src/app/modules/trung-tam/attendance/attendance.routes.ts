import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { unsavedChangesGuard } from '../../../core/guards/unsaved-changes.guard';
import { ATTENDANCE_PERMISSION } from './models/attendance-permissions';

/**
 * Tuyến của feature `attendance` (spec màn `Screens/42-trung-tam-diem-danh-hoc-phi-bao-cao.md`, mục Điểm danh). Một tuyến
 * duy nhất, gác bằng `trung-tam.attendance.read`; khoá Thêm và Sửa chỉ đổi chế độ của ô Điểm danh và ẩn nút Lưu (CH-BR-04).
 * `canDeactivate: [unsavedChangesGuard]`: trang đăng ký "còn thay đổi chưa lưu" với `UnsavedChangesService`, nên rời màn khi
 * đã đổi ít nhất một ô Điểm danh thì hỏi. Lớp và ngày đang hiện là tham số URL `classId`, `sessionDate` — liên kết mang sẵn
 * hai tham số này mở đúng buổi. `title` là khoá dịch ở `public/i18n-app/vi.json`.
 */
export const ATTENDANCE_ROUTES: Routes = [
  {
    path: '',
    title: 'trungTam.attendance.title',
    canActivate: [permissionGuard(ATTENDANCE_PERMISSION.read)],
    canDeactivate: [unsavedChangesGuard],
    loadComponent: () => import('./pages/attendance/attendance.page').then((m) => m.AttendancePage),
  },
];
