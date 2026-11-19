import { InjectionToken } from '@angular/core';

/**
 * Cổng hiện lỗi của tầng `core/` — ADR-0142 quyết định 1, 3. `core/` tự phát hiện lỗi (interceptor, tải phần mã
 * hỏng) nhưng KHÔNG biết hộp thoại nằm ở `shared/` (luật F1): nó chỉ nói "có một lỗi cần hiện" qua cổng này.
 * Nơi ghép ứng dụng (`app.config.ts`) cấp bản hiện thực mở hộp thông báo lỗi (Fiori `MessageBox.error`).
 */

/** Hành động kèm lỗi — thành một nút của hộp, đứng trước nút Đóng. */
export interface HanhDongLoi {
  /** Nhãn nút, đã dịch. */
  readonly nhan: string;
  readonly chay: () => void;
}

/** Một lỗi do tầng `core/` phát hiện, cần hiện cho người dùng. */
export interface LoiCanHien {
  /** Câu đã dịch — giữ nguyên chữ của kênh cũ. */
  readonly cau: string;
  /**
   * Mã lỗi để gộp hộp trùng (quyết định 5): mã của envelope, hay mã phía client do chính `core/` đặt.
   * `null` với lỗi không envelope — khi đó gộp theo `cau`.
   */
  readonly ma: string | null;
  /** `traceId` của phản hồi — vào vùng chi tiết của hộp; `null` khi không có. */
  readonly traceId: string | null;
  readonly hanhDong?: HanhDongLoi;
  /**
   * Mức của tin: `loi` (mặc định) — hộp lỗi, Fiori `MessageBox.error`; `canh-bao` — hộp cảnh báo, Fiori
   * `MessageBox.warning` (Toast.md: cảnh báo của một thao tác rời toast sang hộp thông báo).
   */
  readonly muc?: 'loi' | 'canh-bao';
}

/** Bên hiện lỗi. Gọi `hien` không chờ — bản hiện thực tự xếp hàng, tự gộp. */
export interface BenHienLoi {
  hien(loi: LoiCanHien): void;
}

/**
 * Không có giá trị mặc định: thiếu provider thì lỗi tiêm ngay ở request lỗi đầu tiên — lỗi im lặng là thứ cổng này
 * sinh ra để chặn (`traceId` không được phụ thuộc chuyện có ai nhớ hiện).
 */
export const BEN_HIEN_LOI = new InjectionToken<BenHienLoi>('BEN_HIEN_LOI');
