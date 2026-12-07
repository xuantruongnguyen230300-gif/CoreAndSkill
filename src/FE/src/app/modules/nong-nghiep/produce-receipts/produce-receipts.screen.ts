import type { StockDocScreen } from '../shared/stock/models/stock-doc-screen.model';

const b = (path: string): string => `nongNghiep.produceReceipts.type.${path}`;

/**
 * Cấu hình phiếu nhập kho nông sản (spec màn 71; card `produce-receipts.md`): tạo tay Nhập lại, Nhập thu mua (có phiếu thu mua nguồn,
 * card §0.1), Nhập khác (chọn sẵn); các loại còn lại do hệ thống sinh. Kho ở ĐẦU phiếu; Nguồn nhập bắt buộc; Chờ duyệt kho nhận, Từ chối
 * và nút Duyệt, Từ chối của người phụ trách kho nhận. Một ngày chứng từ — Ngày nhập kho.
 */
export const PRODUCE_RECEIPTS_SCREEN: StockDocScreen = {
  resource: 'produce-receipts',
  itemKind: 'produce',
  i18n: 'produceReceipts',
  kind: 'receipt',
  businessTypes: [
    { wire: 'REINSTATE', labelKey: b('relot'), manual: true },
    { wire: 'PURCHASE_IN', labelKey: b('purchase'), manual: true },
    { wire: 'OTHER_IN', labelKey: b('other'), manual: true, isDefault: true },
    { wire: 'FROM_GROUP', labelKey: b('fromGroup'), manual: false },
    { wire: 'TRANSFER_IN', labelKey: b('transfer'), manual: false },
    { wire: 'STOCKTAKE_IN', labelKey: b('stocktake'), manual: false },
    { wire: 'HARVEST_IN', labelKey: b('harvest'), manual: false },
    { wire: 'YEAR_CLOSE_IN', labelKey: b('yearClose'), manual: false },
    { wire: 'OPENING', labelKey: b('opening'), manual: false },
  ],
  columns: ['docNo', 'businessType', 'warehouse', 'totalQuantity', 'docDate', 'status'],
  hasRecipient: false,
  receiveApproval: true,
  postedLabelKey: 'nongNghiep.chung.chungTu.trangThai.daGhiSo',
  saveLabelKey: 'nongNghiep.chung.nongSan.luuNhap',
  post: {
    button: 'nongNghiep.chung.chungTu.ghiSo.nut',
    title: 'nongNghiep.chung.chungTu.ghiSo.tieuDe',
    message: 'nongNghiep.produceReceipts.post.message',
    confirm: 'nongNghiep.chung.chungTu.ghiSo.xacNhan',
    toast: 'nongNghiep.chung.chungTu.toast.daGhiSo',
  },
};
