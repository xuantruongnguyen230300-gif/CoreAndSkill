import { stocktakeRoutes } from '../material-stocktakes/material-stocktakes.routes';
import type { StocktakeScreen } from '../material-stocktakes/models/stocktake-screen.model';

/** Cấu hình kiểm kê kho nông sản (spec màn 73; card `produce-stocktakes.md`): cột Phân loại, Mùa vụ, Ngày tạo, Người phụ trách. */
export const PRODUCE_STOCKTAKE_SCREEN: StocktakeScreen = {
  resource: 'produce-stocktakes',
  i18n: 'produceStocktakes',
  itemKind: 'produce',
};

/** Tuyến của feature `produce-stocktakes` (spec màn 73): danh sách, Lập, xem, Sửa — dùng lại khuôn kiểm kê của kho vật tư. */
export const PRODUCE_STOCKTAKES_ROUTES = stocktakeRoutes(PRODUCE_STOCKTAKE_SCREEN);
