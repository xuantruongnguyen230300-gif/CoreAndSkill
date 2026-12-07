import { Routes } from '@angular/router';

import { permissionGuard } from '../../../core/guards/permission.guard';
import { nongNghiepPermission } from '../shared/models/nong-nghiep-resources';

/**
 * Tuyến của feature `tasks` (spec màn `Screens/57-nong-nghiep-cong-viec.md`): MỘT tuyến — danh sách. Xem, Báo hoàn thành, Duyệt,
 * Yêu cầu làm lại, Thêm và Sửa công việc phát sinh đều là hộp trên danh sách nên không có tuyến con (K3, ngoại lệ có tên của
 * spec màn 57). Không có Xoá (`CV-BR-14`). Gác bằng `read`; hành động ghi gác ở nút (CH-BR-08). `title` là khoá dịch ở
 * `public/i18n-app/vi.json`.
 */
export const TASKS_ROUTES: Routes = [
  {
    path: '',
    title: 'nongNghiep.tasks.title',
    canActivate: [permissionGuard(nongNghiepPermission('tasks', 'read'))],
    loadComponent: () => import('./pages/task-list/task-list.page').then((m) => m.TaskListPage),
  },
];
