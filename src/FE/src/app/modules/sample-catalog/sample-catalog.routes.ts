import { Routes } from '@angular/router';

/**
 * Tuyến của khu `sample-catalog` — mỗi feature một `loadChildren`. Khu có đúng một feature, `students` (ADR-0155
 * quyết định 1); URL của cả khu chuyển về trang chủ ở tệp lắp ráp, như khu của Core (fe-routing-guard.md §2.1).
 */
export const SAMPLE_CATALOG_AREA_ROUTES: Routes = [
  {
    path: 'students',
    loadChildren: () => import('./students/students.routes').then((m) => m.STUDENTS_ROUTES),
  },
];
