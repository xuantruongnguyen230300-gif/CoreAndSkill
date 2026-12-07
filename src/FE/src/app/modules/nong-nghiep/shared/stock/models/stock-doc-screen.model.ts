import { InjectionToken } from '@angular/core';

import type { NongNghiepAction, NongNghiepResource } from '../../models/nong-nghiep-resources';
import type { StockKind } from './stock.model';

/** Một loại nghiệp vụ của phiếu: mã trên dây, khoá dịch nhãn, tạo tay được hay do hệ thống sinh. */
export interface StockBusinessType {
  readonly wire: string;
  readonly labelKey: string;
  readonly manual: boolean;
  /** Loại chọn sẵn ở form Thêm (một loại). */
  readonly isDefault?: boolean;
}

/** Cột của danh sách phiếu (khuôn `61-…` CT1 và bảng CT12). */
export type StockListColumn =
  | 'docNo'
  | 'businessType'
  | 'lineCount'
  | 'docDate'
  | 'recipient'
  | 'status'
  /** Kho nông sản: Kho nhận / Kho xuất của đầu phiếu, Tổng khối lượng (phiếu nhập), Ghi chú (điều chuyển). */
  | 'warehouse'
  | 'totalQuantity'
  | 'note';

/** Khoá dịch của hộp xác nhận Ghi sổ (hay Điều chuyển): nút, tiêu đề, mô tả, nút xác nhận, toast. */
export interface StockPostTexts {
  readonly button: string;
  readonly title: string;
  readonly message: string;
  readonly confirm: string;
  readonly toast: string;
}

/**
 * Cấu hình KHAI BÁO của một loại chứng từ kho (khuôn `61-…` CT1–CT13, bảng tham số CT12): phiếu nhập, xuất, điều chuyển của vật tư
 * dùng cùng trang danh sách, trang tạo/sửa, trang xem. Pha 5 (nông sản) khai bản của mình, dùng lại các trang.
 */
export interface StockDocScreen {
  readonly resource: NongNghiepResource;
  /**
   * Loại hàng (mặc định `material`). `produce` (kho nông sản, spec màn 70–73): mặt hàng là sản phẩm nông nghiệp, cấu hình và kho đọc từ
   * tài nguyên `produce-*`, chiều Phân loại sản phẩm; phiếu nhập, xuất có kho ở ĐẦU phiếu; phiếu nhập có nguồn nhập, duyệt kho nhận;
   * phiếu xuất có Lý do hủy; điều chuyển có điều kiện lập.
   */
  readonly itemKind?: StockKind;
  /** Đoạn tài nguyên của khoá dịch `nongNghiep.<i18n>.*`. */
  readonly i18n: string;
  /** `opening` là bản tồn đầu kỳ: kho và năm ở đầu phiếu, Lưu nháp rồi Chốt sổ (spec màn 63). */
  readonly kind: 'receipt' | 'issue' | 'transfer' | 'opening';
  /** Phiếu nhập nông sản có trạng thái Chờ duyệt kho nhận, Từ chối và nút Duyệt, Từ chối nhận (NS6). */
  readonly receiveApproval?: boolean;
  /** Rỗng ở phiếu điều chuyển (một loại, không ô loại). */
  readonly businessTypes: readonly StockBusinessType[];
  readonly columns: readonly StockListColumn[];
  /** Phiếu xuất có ô Đối tượng nhận (nhóm sản xuất) khi loại là `TO_GROUP`. */
  readonly hasRecipient: boolean;
  /** Khoá dịch nhãn trạng thái `POSTED` (điều chuyển: "Đã điều chuyển"). */
  readonly postedLabelKey: string;
  readonly post: StockPostTexts;
  /** Thao tác quyền của nút Ghi sổ (mặc định `post`; tồn đầu kỳ: `close`). */
  readonly postPermission?: NongNghiepAction;
  /** Nhãn nút lưu nếu không phải "Lưu" (tồn đầu kỳ: "Lưu nháp"). */
  readonly saveLabelKey?: string;
  /** Toast lưu nếu khác câu chung (`nongNghiep.chung.chungTu.toast.daLuuNhap`). */
  readonly saveToastKey?: string;
}

export const STOCK_DOC_SCREEN = new InjectionToken<StockDocScreen>('STOCK_DOC_SCREEN');

/** Tuyến chi tiết của chứng từ gốc theo `originType` hay phiếu nguồn — nơi "Xem chứng từ gốc" trỏ tới. */
export function sourceRoute(
  doc: {
    readonly originType: string | null;
    readonly originId: string | null;
    readonly sourceDocumentId: string | null;
  },
  kind: StockKind = 'material',
): readonly string[] | null {
  const base = '/nong-nghiep';
  const p = kind === 'produce' ? 'produce' : 'material';
  if (doc.sourceDocumentId !== null) return [base, `${p}-transfers`, doc.sourceDocumentId];
  if (doc.originId === null) return null;
  switch (doc.originType) {
    case 'STOCKTAKE':
      return [base, `${p}-stocktakes`, doc.originId];
    case 'REQUISITION':
      return kind === 'produce' ? null : [base, 'material-requisitions', doc.originId];
    case 'PURCHASE_ORDER':
      return [base, 'purchase-orders', doc.originId];
    case 'OPENING_BALANCE':
    case 'YEAR_CLOSE':
      return [base, `${p}-opening-stocks`, doc.originId];
    default:
      return null;
  }
}
