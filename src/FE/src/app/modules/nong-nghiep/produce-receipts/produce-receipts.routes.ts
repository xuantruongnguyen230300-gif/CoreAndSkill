import { stockDocRoutes } from '../shared/stock/stock-doc.routes';
import { PRODUCE_RECEIPTS_SCREEN } from './produce-receipts.screen';

/** Tuyến của feature `produce-receipts` (spec màn 71): danh sách, Thêm, xem, Sửa — khuôn chứng từ kho chung. */
export const PRODUCE_RECEIPTS_ROUTES = stockDocRoutes(PRODUCE_RECEIPTS_SCREEN);
