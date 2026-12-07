import type { StockDocScreen } from '../shared/stock/models/stock-doc-screen.model';

/**
 * Cấu hình bản tồn đầu kỳ cho trang Thêm/Sửa/xem chứng từ kho chung (spec màn 63 — "một biến thể của phiếu chứng từ kho"; card
 * `material-opening-stocks.md`): kho và năm ở đầu bản, không số phiếu tự sinh, không ô Loại tạo tay; nút lưu là [Lưu nháp], nút phụ là
 * [Chốt sổ…] (quyền `close`, một chiều). Loại `Chốt sổ năm tài chính` do kết chuyển sinh — xem được, không sửa.
 */
export const MATERIAL_OPENING_STOCKS_SCREEN: StockDocScreen = {
  resource: 'material-opening-stocks',
  itemKind: 'material',
  i18n: 'materialOpeningStocks',
  kind: 'opening',
  businessTypes: [
    {
      wire: 'INITIAL',
      labelKey: 'nongNghiep.materialOpeningStocks.origin.initial',
      manual: false,
    },
    {
      wire: 'CARRY_FORWARD',
      labelKey: 'nongNghiep.materialOpeningStocks.origin.carryForward',
      manual: false,
    },
  ],
  columns: [],
  hasRecipient: false,
  postedLabelKey: 'nongNghiep.materialOpeningStocks.status.closed',
  post: {
    button: 'nongNghiep.materialOpeningStocks.action.close',
    title: 'nongNghiep.materialOpeningStocks.close.title',
    message: 'nongNghiep.materialOpeningStocks.close.message',
    confirm: 'nongNghiep.materialOpeningStocks.close.confirm',
    toast: 'nongNghiep.materialOpeningStocks.toast.closed',
  },
  postPermission: 'close',
  saveLabelKey: 'nongNghiep.materialOpeningStocks.action.saveDraft',
  saveToastKey: 'nongNghiep.materialOpeningStocks.toast.savedDraft',
};
