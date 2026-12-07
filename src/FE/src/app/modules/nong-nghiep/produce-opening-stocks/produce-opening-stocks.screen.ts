import type { StockDocScreen } from '../shared/stock/models/stock-doc-screen.model';

/**
 * Cấu hình bản tồn đầu kỳ nông sản cho trang Thêm/Sửa/xem chứng từ kho chung (spec màn 73; card `produce-opening-stocks.md`): như vật
 * tư — kho và năm ở đầu bản, nút lưu [Lưu nháp], nút phụ [Chốt sổ…] (quyền `close`, một chiều). Dòng có Phân loại sản phẩm; Hạn sử dụng
 * không bắt buộc.
 */
export const PRODUCE_OPENING_STOCKS_SCREEN: StockDocScreen = {
  resource: 'produce-opening-stocks',
  itemKind: 'produce',
  i18n: 'produceOpeningStocks',
  kind: 'opening',
  businessTypes: [
    { wire: 'INITIAL', labelKey: 'nongNghiep.produceOpeningStocks.origin.initial', manual: false },
    {
      wire: 'CARRY_FORWARD',
      labelKey: 'nongNghiep.produceOpeningStocks.origin.carryForward',
      manual: false,
    },
  ],
  columns: [],
  hasRecipient: false,
  postedLabelKey: 'nongNghiep.produceOpeningStocks.status.closed',
  post: {
    button: 'nongNghiep.produceOpeningStocks.action.close',
    title: 'nongNghiep.produceOpeningStocks.close.title',
    message: 'nongNghiep.produceOpeningStocks.close.message',
    confirm: 'nongNghiep.produceOpeningStocks.close.confirm',
    toast: 'nongNghiep.produceOpeningStocks.toast.closed',
  },
  postPermission: 'close',
  saveLabelKey: 'nongNghiep.produceOpeningStocks.action.saveDraft',
  saveToastKey: 'nongNghiep.produceOpeningStocks.toast.savedDraft',
};
