import { stockDocRoutes } from '../shared/stock/stock-doc.routes';
import { MATERIAL_RECEIPTS_SCREEN } from './material-receipts.screen';

/** Tuyến của feature `material-receipts` (spec màn 64 mục 1): danh sách, Thêm, xem, Sửa — khuôn chứng từ kho chung. */
export const MATERIAL_RECEIPTS_ROUTES = stockDocRoutes(MATERIAL_RECEIPTS_SCREEN);
