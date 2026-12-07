import { stockDocRoutes } from '../shared/stock/stock-doc.routes';
import { PRODUCE_TRANSFERS_SCREEN } from './produce-transfers.screen';

/** Tuyến của feature `produce-transfers` (spec màn 72): danh sách, Thêm, xem, Sửa — khuôn chứng từ kho chung. */
export const PRODUCE_TRANSFERS_ROUTES = stockDocRoutes(PRODUCE_TRANSFERS_SCREEN);
