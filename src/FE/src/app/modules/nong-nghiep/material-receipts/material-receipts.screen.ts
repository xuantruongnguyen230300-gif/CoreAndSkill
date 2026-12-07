import type { StockDocScreen } from '../shared/stock/models/stock-doc-screen.model';

const b = (path: string): string => `nongNghiep.materialReceipts.businessType.${path}`;

/**
 * Cấu hình phiếu nhập kho nguyên vật liệu (spec màn 64 mục 1; card `material-receipts.md`): ba loại tạo tay (Nhập lại, Nhập khác
 * chọn sẵn, Nhập từ nhà cung cấp), các loại còn lại do hệ thống sinh. Một ngày chứng từ — Ngày nhập kho (`P3-Q12`).
 */
export const MATERIAL_RECEIPTS_SCREEN: StockDocScreen = {
  resource: 'material-receipts',
  i18n: 'materialReceipts',
  kind: 'receipt',
  businessTypes: [
    { wire: 'REINSTATE', labelKey: b('return'), manual: true },
    { wire: 'OTHER_IN', labelKey: b('other'), manual: true, isDefault: true },
    { wire: 'FROM_SUPPLIER', labelKey: b('supplier'), manual: true },
    { wire: 'TRANSFER_IN', labelKey: b('transfer'), manual: false },
    { wire: 'FROM_GROUP', labelKey: b('productionGroup'), manual: false },
    { wire: 'STOCKTAKE_IN', labelKey: b('stocktake'), manual: false },
    { wire: 'YEAR_CLOSE_IN', labelKey: b('fiscalClose'), manual: false },
    { wire: 'OPENING', labelKey: b('opening'), manual: false },
  ],
  columns: ['docNo', 'businessType', 'lineCount', 'docDate', 'status'],
  hasRecipient: false,
  postedLabelKey: 'nongNghiep.chung.chungTu.trangThai.daGhiSo',
  post: {
    button: 'nongNghiep.chung.chungTu.ghiSo.nut',
    title: 'nongNghiep.chung.chungTu.ghiSo.tieuDe',
    message: 'nongNghiep.chung.chungTu.ghiSo.moTa',
    confirm: 'nongNghiep.chung.chungTu.ghiSo.xacNhan',
    toast: 'nongNghiep.chung.chungTu.toast.daGhiSo',
  },
};
