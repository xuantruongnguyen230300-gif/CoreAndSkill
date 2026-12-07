import { InjectionToken } from '@angular/core';

import type { NongNghiepResource } from '../../shared/models/nong-nghiep-resources';
import type { StockKind } from '../../shared/stock/models/stock.model';

/**
 * Cấu hình KHAI BÁO của màn kho (spec màn 62 cho vật tư, màn 70 cho nông sản): cùng trang danh sách, form, hộp xem; tài nguyên, đoạn
 * khoá dịch và loại hàng do cấu hình quyết. Kho nông sản thêm cột *Cấp kho*, ô *Nhóm sản xuất* theo công tắc `Sử dụng kho nhóm sản
 * xuất`. Mặc định là kho vật tư — spec, service cũ chạy không cần cấp token.
 */
export interface WarehouseScreen {
  readonly resource: NongNghiepResource;
  /** Đoạn tài nguyên của khoá dịch `nongNghiep.<i18n>.*`. */
  readonly i18n: string;
  readonly itemKind: StockKind;
}

export const MATERIAL_WAREHOUSE_SCREEN: WarehouseScreen = {
  resource: 'material-warehouses',
  i18n: 'materialWarehouses',
  itemKind: 'material',
};

export const WAREHOUSE_SCREEN = new InjectionToken<WarehouseScreen>('WAREHOUSE_SCREEN', {
  providedIn: 'root',
  factory: () => MATERIAL_WAREHOUSE_SCREEN,
});
