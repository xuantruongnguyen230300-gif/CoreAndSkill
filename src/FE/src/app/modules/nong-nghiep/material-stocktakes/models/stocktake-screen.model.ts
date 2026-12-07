import { InjectionToken } from '@angular/core';

import type { NongNghiepResource } from '../../shared/models/nong-nghiep-resources';
import type { StockKind } from '../../shared/stock/models/stock.model';

/**
 * Cấu hình KHAI BÁO của màn kiểm kê (spec màn 64 mục 4 cho vật tư, màn 73 cho nông sản): cùng trang danh sách, trang lập, trang xem;
 * tài nguyên, đoạn khoá dịch và loại hàng do cấu hình quyết. Mặc định là kho vật tư — spec, service cũ chạy không cần cấp token.
 */
export interface StocktakeScreen {
  readonly resource: NongNghiepResource;
  /** Đoạn tài nguyên của khoá dịch `nongNghiep.<i18n>.*`. */
  readonly i18n: string;
  readonly itemKind: StockKind;
}

export const MATERIAL_STOCKTAKE_SCREEN: StocktakeScreen = {
  resource: 'material-stocktakes',
  i18n: 'materialStocktakes',
  itemKind: 'material',
};

export const STOCKTAKE_SCREEN = new InjectionToken<StocktakeScreen>('STOCKTAKE_SCREEN', {
  providedIn: 'root',
  factory: () => MATERIAL_STOCKTAKE_SCREEN,
});
