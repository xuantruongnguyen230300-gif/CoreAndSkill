import type { StockDocScreen } from '../shared/stock/models/stock-doc-screen.model';

/**
 * Cấu hình phiếu điều chuyển kho nông sản (spec màn 72; card `produce-transfers.md`): một loại nghiệp vụ, không ô Loại; nút chân là
 * [Điều chuyển…] thay [Ghi sổ…] (cùng quyền `post`), chỉ khi đủ điều kiện lập (≥ 2 kho vật lý hoạt động, kho công ty vật lý); hai bước —
 * kho xuất trừ ngay, kho nhận tăng sau khi người phụ trách kho nhận duyệt. Mỗi dòng có cặp kho xuất, kho nhận.
 */
export const PRODUCE_TRANSFERS_SCREEN: StockDocScreen = {
  resource: 'produce-transfers',
  itemKind: 'produce',
  i18n: 'produceTransfers',
  kind: 'transfer',
  businessTypes: [],
  columns: ['docNo', 'lineCount', 'docDate', 'note', 'status'],
  hasRecipient: false,
  postedLabelKey: 'nongNghiep.produceTransfers.status.transferred',
  saveLabelKey: 'nongNghiep.chung.nongSan.luuNhap',
  post: {
    button: 'nongNghiep.produceTransfers.form.transfer',
    title: 'nongNghiep.produceTransfers.transfer.title',
    message: 'nongNghiep.produceTransfers.transfer.message',
    confirm: 'nongNghiep.produceTransfers.transfer.confirm',
    toast: 'nongNghiep.produceTransfers.toast.transferred',
  },
};
