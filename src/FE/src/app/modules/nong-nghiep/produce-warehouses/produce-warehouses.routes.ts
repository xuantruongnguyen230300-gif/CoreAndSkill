import { warehouseRoutes } from '../material-warehouses/material-warehouses.routes';
import type { WarehouseScreen } from '../material-warehouses/models/warehouse-screen.model';

/** Cấu hình kho nông sản (spec màn 70; card `produce-warehouses.md`): thêm cột Cấp kho, ô Nhóm sản xuất theo công tắc kho nhóm. */
export const PRODUCE_WAREHOUSE_SCREEN: WarehouseScreen = {
  resource: 'produce-warehouses',
  i18n: 'produceWarehouses',
  itemKind: 'produce',
};

/** Tuyến của feature `produce-warehouses` (spec màn 70): danh sách (hộp xem, xoá), Thêm, Sửa — dùng lại khuôn kho của vật tư. */
export const PRODUCE_WAREHOUSES_ROUTES = warehouseRoutes(PRODUCE_WAREHOUSE_SCREEN);
