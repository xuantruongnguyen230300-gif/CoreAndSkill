import type { StockDocScreen } from '../shared/stock/models/stock-doc-screen.model';

const b = (path: string): string => `nongNghiep.produceIssues.type.${path}`;

/**
 * Cấu hình phiếu xuất kho nông sản (spec màn 71; card `produce-issues.md`): bốn loại tạo tay (Xuất hủy chọn sẵn, Xuất sử dụng, Xuất
 * trả, Xuất khác); Xuất thu mua, Xuất cho DNLK, Xuất điều chuyển, Xuất kiểm kê và Chốt sổ năm do hệ thống sinh. Kho ở ĐẦU phiếu; Lý
 * do hủy bắt buộc chỉ khi `Xuất hủy`; không Đối tượng nhận, không bước duyệt xuất hủy.
 */
export const PRODUCE_ISSUES_SCREEN: StockDocScreen = {
  resource: 'produce-issues',
  itemKind: 'produce',
  i18n: 'produceIssues',
  kind: 'issue',
  businessTypes: [
    { wire: 'DISPOSAL', labelKey: b('waste'), manual: true, isDefault: true },
    { wire: 'USE_UP', labelKey: b('use'), manual: true },
    { wire: 'RETURN', labelKey: b('return'), manual: true },
    { wire: 'OTHER_OUT', labelKey: b('other'), manual: true },
    { wire: 'PURCHASE_OUT', labelKey: b('purchase'), manual: false },
    { wire: 'TO_DNLK', labelKey: b('toLinked'), manual: false },
    { wire: 'TRANSFER_OUT', labelKey: b('transfer'), manual: false },
    { wire: 'STOCKTAKE_OUT', labelKey: b('stocktake'), manual: false },
    { wire: 'YEAR_CLOSE_OUT', labelKey: b('yearClose'), manual: false },
  ],
  columns: ['docNo', 'businessType', 'warehouse', 'lineCount', 'docDate', 'status'],
  hasRecipient: false,
  postedLabelKey: 'nongNghiep.chung.chungTu.trangThai.daGhiSo',
  saveLabelKey: 'nongNghiep.chung.nongSan.luuNhap',
  post: {
    button: 'nongNghiep.chung.chungTu.ghiSo.nut',
    title: 'nongNghiep.chung.chungTu.ghiSo.tieuDe',
    message: 'nongNghiep.produceIssues.post.message',
    confirm: 'nongNghiep.chung.chungTu.ghiSo.xacNhan',
    toast: 'nongNghiep.chung.chungTu.toast.daGhiSo',
  },
};
