import { stockDocRoutes } from '../shared/stock/stock-doc.routes';
import { PRODUCE_ISSUES_SCREEN } from './produce-issues.screen';

/** Tuyến của feature `produce-issues` (spec màn 71): danh sách, Thêm, xem, Sửa — khuôn chứng từ kho chung. */
export const PRODUCE_ISSUES_ROUTES = stockDocRoutes(PRODUCE_ISSUES_SCREEN);
