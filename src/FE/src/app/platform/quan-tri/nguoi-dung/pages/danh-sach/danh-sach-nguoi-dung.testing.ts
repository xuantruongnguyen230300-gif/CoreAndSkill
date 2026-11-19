import { of } from 'rxjs';

import { ListViewsService } from '../../../../../core/list/list-views.service';

/**
 * Nơi lưu chế độ xem giả cho spec của màn danh sách người dùng: chưa lưu gì (`load` trả `null`), `save`
 * thành công. Màn nay inject `ListViewsService` (pha 6, ViewManager) — thiếu nó thì `HttpClient` không có
 * trong TestBed. Spec cần kiểm chế độ xem mặc định thì tự dựng giá trị khác.
 */
export const LIST_VIEWS_GIA = {
  provide: ListViewsService,
  useValue: {
    load: () => of(null),
    save: () => of(undefined),
  },
};
