import { InjectionToken } from '@angular/core';

import type { CatalogScreenDef } from './models/catalog-screen.model';

/**
 * Cấu hình màn danh mục của tuyến hiện tại. Mỗi `*.routes.ts` của tài nguyên cấp giá trị ở `providers` của tuyến gốc của nó,
 * nên danh sách, hộp, trang form dưới tuyến đó cùng đọc một cấu hình và không có tuyến nào đọc nhầm của tài nguyên khác.
 */
export const CATALOG_SCREEN = new InjectionToken<CatalogScreenDef>('CATALOG_SCREEN');
