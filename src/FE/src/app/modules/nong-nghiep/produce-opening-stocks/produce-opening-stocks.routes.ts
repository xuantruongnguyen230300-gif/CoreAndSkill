import { openingStockRoutes } from '../material-opening-stocks/material-opening-stocks.routes';
import { PRODUCE_OPENING_STOCKS_SCREEN } from './produce-opening-stocks.screen';

/**
 * Tuyến của feature `produce-opening-stocks` (spec màn 73): danh sách, tuyến con `carry-forward` (hộp Kết chuyển kho), Khai báo,
 * xem, Sửa — dùng lại khuôn tồn đầu kỳ của kho vật tư (`openingStockRoutes`) với cấu hình nông sản.
 */
export const PRODUCE_OPENING_STOCKS_ROUTES = openingStockRoutes(PRODUCE_OPENING_STOCKS_SCREEN);
