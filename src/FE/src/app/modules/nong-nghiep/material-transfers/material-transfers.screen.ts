import type { StockDocScreen } from '../shared/stock/models/stock-doc-screen.model';

/**
 * Cấu hình phiếu điều chuyển kho (spec màn 64 mục 3; card `material-transfers.md`): một loại nghiệp vụ, không ô Loại; nút chân là
 * [Điều chuyển…] thay [Ghi sổ…] (cùng quyền `post`), trạng thái `POSTED` là "Đã điều chuyển"; mỗi dòng có cặp kho xuất, kho nhập.
 */
export const MATERIAL_TRANSFERS_SCREEN: StockDocScreen = {
  resource: 'material-transfers',
  i18n: 'materialTransfers',
  kind: 'transfer',
  businessTypes: [],
  columns: ['docNo', 'lineCount', 'docDate', 'status'],
  hasRecipient: false,
  postedLabelKey: 'nongNghiep.materialTransfers.status.transferred',
  post: {
    button: 'nongNghiep.materialTransfers.action.execute',
    title: 'nongNghiep.materialTransfers.execute.title',
    message: 'nongNghiep.materialTransfers.execute.message',
    confirm: 'nongNghiep.materialTransfers.execute.confirm',
    toast: 'nongNghiep.materialTransfers.toast.transferred',
  },
};
