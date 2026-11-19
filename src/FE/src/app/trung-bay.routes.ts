import { Routes } from '@angular/router';

/**
 * Tuyến của trang trưng bày — ADR-0131 quyết định 15, luật F68. Đây là tệp DUY NHẤT dưới `src/`
 * trỏ vào `platform/trung-bay/`; cấu hình `production` của `angular.json` thay nó bằng
 * `trung-bay.routes.production.ts` (mảng rỗng), nên bản production không còn gì tham chiếu trang,
 * kể cả chunk tải chậm. Tuyến nằm NGOÀI khung ứng dụng và NGOÀI `authGuard`: trang không gọi API.
 * `app.routes.ts` trải mảng này vào trước nhánh khung; tệp đó import tĩnh MỘT tệp không nằm dưới
 * `./platform/` nên không chạm F20.
 *
 * `title` là chữ thẳng, không phải khoá i18n: trang là công cụ dev không có nghiệp vụ nên chữ của trang không vào
 * `vi.json` (ADR-0131 quyết định 15). `CoreTitleStrategy` đưa chuỗi qua `translate.stream`; chuỗi không phải khoá
 * thì ngx-translate trả lại đúng chuỗi, nên tiêu đề tab vẫn đúng.
 */
export const TRUNG_BAY_ROUTES: Routes = [
  {
    path: 'trung-bay',
    title: 'Trang trưng bày component',
    loadComponent: () =>
      import('./platform/trung-bay/pages/trung-bay/trung-bay.page').then((m) => m.TrungBayPage),
  },
];
