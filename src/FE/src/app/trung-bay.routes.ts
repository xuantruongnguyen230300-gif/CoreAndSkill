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

/**
 * Tuyến của trang đo kính mờ ở thẻ — ADR-0171 quyết định 4, luật F68 (chỉ trên nhánh dự án). Khác `TRUNG_BAY_ROUTES`:
 * `app.routes.ts` trải mảng này vào `children` của NHÁNH KHUNG (`ShellComponent`), nên trang chạy trong khung ứng
 * dụng thật — thanh bên, thanh trên, nền trang trí — và nằm SAU `authGuard`, vì chi phí làm mờ phụ thuộc thứ nằm sau
 * bề mặt. Đường dẫn đều chứa `trung-bay` để lệnh kiểm 1 của ADR-0131 phủ luôn nó. Không va `/trung-bay` ở trên:
 * tuyến đó là lá, không có `children`, nên `/trung-bay/do-the` không khớp nó mà rơi xuống nhánh khung. Bản `production`
 * xuất mảng rỗng. `title` chữ thẳng, cùng lý do như trên.
 */
export const TRUNG_BAY_DO_ROUTES: Routes = [
  {
    path: 'trung-bay/do-the',
    title: 'Đo kính mờ — thẻ',
    loadComponent: () =>
      import('./platform/trung-bay/pages/do-the/do-the.page').then((m) => m.DoThePage),
  },
];
