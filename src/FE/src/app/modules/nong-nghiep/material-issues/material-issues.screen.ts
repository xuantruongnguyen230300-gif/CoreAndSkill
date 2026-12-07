import type { StockDocScreen } from '../shared/stock/models/stock-doc-screen.model';

const b = (path: string): string => `nongNghiep.materialIssues.businessType.${path}`;

/**
 * Cấu hình phiếu xuất kho nguyên vật liệu (spec màn 64 mục 2; card `material-issues.md`): ba loại tạo tay (Xuất cấp phát cho nhóm
 * sản xuất chọn sẵn, Xuất hủy, Xuất trả); Đối tượng nhận bắt buộc khi loại là `TO_GROUP`. Xuất cấp phát nông hộ sinh từ yêu cầu
 * cấp phát: sửa một phần (chỉ Kho xuất, Số lô, Số lượng; không thêm, xoá dòng). Ba loại `use`, `toSupplier`, `other` của spec chưa
 * có mã trên dây trong card nên chưa khai.
 */
export const MATERIAL_ISSUES_SCREEN: StockDocScreen = {
  resource: 'material-issues',
  i18n: 'materialIssues',
  kind: 'issue',
  businessTypes: [
    { wire: 'TO_GROUP', labelKey: b('toGroup'), manual: true, isDefault: true },
    { wire: 'DISPOSAL', labelKey: b('discard'), manual: true },
    { wire: 'RETURN', labelKey: b('return'), manual: true },
    { wire: 'TO_HOUSEHOLD', labelKey: b('toHousehold'), manual: false },
    { wire: 'TRANSFER_OUT', labelKey: b('transfer'), manual: false },
    { wire: 'STOCKTAKE_OUT', labelKey: b('stocktake'), manual: false },
    { wire: 'YEAR_CLOSE_OUT', labelKey: b('fiscalClose'), manual: false },
  ],
  columns: ['docNo', 'businessType', 'lineCount', 'docDate', 'recipient', 'status'],
  hasRecipient: true,
  postedLabelKey: 'nongNghiep.chung.chungTu.trangThai.daGhiSo',
  post: {
    button: 'nongNghiep.chung.chungTu.ghiSo.nut',
    title: 'nongNghiep.chung.chungTu.ghiSo.tieuDe',
    message: 'nongNghiep.chung.chungTu.ghiSo.moTa',
    confirm: 'nongNghiep.chung.chungTu.ghiSo.xacNhan',
    toast: 'nongNghiep.chung.chungTu.toast.daGhiSo',
  },
};
