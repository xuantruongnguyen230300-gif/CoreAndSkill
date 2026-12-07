import { Routes } from '@angular/router';

/**
 * Tuyến của module `trung-tam` — mỗi tài nguyên một `loadChildren`, đoạn URL tiếng Anh khớp thư mục feature
 * (ADR-0167 quyết định 7; ngoại lệ có tên của fe-routing-guard.md §1.1). Bảy feature theo ba spec màn
 * `Design/Screens/40…42`; trang chủ doanh thu (`Screens/43`) nối bằng `provideCoreHome` ở `app.config.ts`, không có
 * tuyến ở đây. URL của cả khu chuyển về trang chủ ở `app.routes.ts`, như khu của Core (§2.1).
 */
export const TRUNG_TAM_ROUTES: Routes = [
  {
    path: 'students',
    loadChildren: () => import('./students/students.routes').then((m) => m.STUDENTS_ROUTES),
  },
  {
    path: 'teachers',
    loadChildren: () => import('./teachers/teachers.routes').then((m) => m.TEACHERS_ROUTES),
  },
  {
    path: 'subjects',
    loadChildren: () => import('./subjects/subjects.routes').then((m) => m.SUBJECTS_ROUTES),
  },
  {
    path: 'classes',
    loadChildren: () => import('./classes/classes.routes').then((m) => m.CLASSES_ROUTES),
  },
  {
    path: 'enrollments',
    loadChildren: () =>
      import('./enrollments/enrollments.routes').then((m) => m.ENROLLMENTS_ROUTES),
  },
  {
    path: 'attendance',
    loadChildren: () => import('./attendance/attendance.routes').then((m) => m.ATTENDANCE_ROUTES),
  },
  {
    path: 'receivables',
    loadChildren: () =>
      import('./receivables/receivables.routes').then((m) => m.RECEIVABLES_ROUTES),
  },
  // Màn Báo cáo nhanh đã bỏ (Q-66, Q-67; J-2): địa chỉ cũ về trang chủ doanh thu, không trang lỗi, không cần quyền.
  { path: 'reports', pathMatch: 'full', redirectTo: '/trang-chu' },
];
