import { stockDocRoutes } from '../shared/stock/stock-doc.routes';
import { MATERIAL_TRANSFERS_SCREEN } from './material-transfers.screen';

/** Tuyến của feature `material-transfers` (spec màn 64 mục 3): danh sách, Thêm, xem, Sửa — khuôn chứng từ kho chung. */
export const MATERIAL_TRANSFERS_ROUTES = stockDocRoutes(MATERIAL_TRANSFERS_SCREEN);
