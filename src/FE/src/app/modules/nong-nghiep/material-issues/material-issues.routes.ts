import { stockDocRoutes } from '../shared/stock/stock-doc.routes';
import { MATERIAL_ISSUES_SCREEN } from './material-issues.screen';

/** Tuyến của feature `material-issues` (spec màn 64 mục 2): danh sách, Thêm, xem, Sửa — khuôn chứng từ kho chung. */
export const MATERIAL_ISSUES_ROUTES = stockDocRoutes(MATERIAL_ISSUES_SCREEN);
