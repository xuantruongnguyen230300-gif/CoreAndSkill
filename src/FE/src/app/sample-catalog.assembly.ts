import type { Provider } from '@angular/core';
import type { Routes } from '@angular/router';

import { MenuService } from './core/menu/menu.service';
import { SampleCatalogMenuService } from './modules/sample-catalog/sample-catalog-menu.service';

/**
 * Tệp lắp ráp của module ví dụ `sample-catalog` — ADR-0155 quyết định 7, 8, 9; luật F68. Đây là tệp DUY NHẤT ngoài
 * thư mục module trỏ vào nó. Cấu hình `production` và `e2e` của `angular.json` thay tệp này bằng
 * `sample-catalog.assembly.empty.ts` (ba hằng cùng tên, đều rỗng), nên hai bản đó không có tuyến, menu, tệp dịch hay
 * mã nào của module. Dự án thật xoá module ví dụ theo docs/quy-uoc/repo-artifact.md §15.6, mục *Gỡ module ví dụ*.
 */

/**
 * Trải vào `children` của nhánh khung ở `app.routes.ts`, sau `authGuard` và trước trang lỗi: URL của cả khu về trang
 * chủ (fe-routing-guard.md §2.1), rồi tuyến của khu nạp chậm.
 */
export const SAMPLE_CATALOG_ROUTES: Routes = [
  { path: 'sample-catalog', pathMatch: 'full', redirectTo: '/trang-chu' },
  {
    path: 'sample-catalog',
    loadChildren: () =>
      import('./modules/sample-catalog/sample-catalog.routes').then(
        (m) => m.SAMPLE_CATALOG_AREA_ROUTES,
      ),
  },
];

/** Trải vào `providers` của `app.config.ts`: menu bản dev thêm nhóm *Danh mục › Học sinh* (quyết định 9). */
export const SAMPLE_CATALOG_PROVIDERS: Provider[] = [
  { provide: MenuService, useClass: SampleCatalogMenuService },
];

/** Nguồn tệp dịch chỉ-dev của module, nạp sau tầng Core (quyết định 11). */
export const SAMPLE_CATALOG_I18N_SOURCES: readonly string[] = ['/i18n-sample/'];
