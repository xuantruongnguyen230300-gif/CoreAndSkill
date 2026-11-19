import { HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';

import { TrangThaiViecNen } from '../jobs/viec-nen.model';

/**
 * Khuôn nhập tệp dùng chung — ADR-0158 quyết định 19, hợp đồng docs/contracts/exports.md §2. Không hộp, không bước kiểm
 * trước: luồng ở `shared/` mở hộp chọn tệp của hệ điều hành rồi nhập ngay. Nguồn là HÀM (`dungNguonNhapHttp` cho màn có BE,
 * nguồn trong bộ nhớ cho module ví dụ); luồng không biết HTTP hay bộ nhớ, và không đọc nội dung tệp.
 */

/** Kiểu của một trường — ADR-0158 quyết định 35. Quyết định cách máy chủ đọc ô của tệp. */
export type KieuTruongNhap = 'text' | 'number' | 'date' | 'boolean' | 'choice';

/** Một giá trị nhận của trường `choice`/`boolean`: mã trên dây và khoá dịch nhãn của mã đó. */
export interface LuaChonTruongNhap {
  readonly code: string;
  readonly labelKey: string;
}

interface TruongNhapChung {
  /** Đúng tên trường trên dây của lệnh tạo — cũng là khoá cột. */
  readonly key: string;
  /** Khoá dịch nhãn — CÙNG khoá nhãn ô của form *Thêm* (quyết định 35). */
  readonly labelKey: string;
  readonly required: boolean;
}

/**
 * Khai báo một trường của danh mục — danh sách này là lần khai DUY NHẤT phía FE (quyết định 35), nằm trong thư mục của
 * danh mục. Chỉ gồm trường của form *Thêm*: trường hệ thống và trường chỉ để xem không phải cột. `choice`, `boolean`
 * BẮT BUỘC kèm mã và khoá dịch nhãn từng mã — kiểu ép điều đó; `boolean` khai mã `true`, `false` như mọi mã khác.
 */
export type KhaiBaoTruong =
  | (TruongNhapChung & { readonly type: Extract<KieuTruongNhap, 'text' | 'number' | 'date'> })
  | (TruongNhapChung & {
      readonly type: Extract<KieuTruongNhap, 'boolean' | 'choice'>;
      readonly options: readonly LuaChonTruongNhap[];
    });

/**
 * Kết quả việc nhập khi `succeeded` — dữ liệu thuần, không dòng lỗi và không hàm: dòng lỗi chỉ có ở tệp `resultFileId`
 * (quyết định 43). Nhập một phần VẪN là `succeeded`.
 */
export interface KetQuaNhap {
  readonly totalRows: number;
  /** Số dòng đã thêm. */
  readonly succeeded: number;
  /** Số dòng không thêm (lỗi dữ liệu, lỗi luật, dòng trùng khoá). */
  readonly failedCount: number;
  /** Tiêu đề cột bị bỏ qua, đúng chữ trong tệp; rỗng khi không có. */
  readonly ignoredColumns: readonly string[];
  /** Tệp dòng lỗi; `null` khi không dòng nào lỗi hay nguồn không sinh tệp. */
  readonly resultFileId: string | null;
}

/**
 * Sự kiện của bước nhập. Luồng phát 0..n `progress` rồi ĐÚNG MỘT `result` và hoàn tất. Việc hỏng, bị huỷ hay lỗi
 * request đi kênh lỗi của Observable (`ApiFailureError` khi có mã; dịch bằng `dichLoiBatKy`), không phải một sự kiện.
 */
export type SuKienNhap =
  | { readonly type: 'progress'; readonly status: TrangThaiViecNen; readonly percent: number }
  | { readonly type: 'result'; readonly result: KetQuaNhap };

/**
 * Giá trị giới hạn của nguồn — CHỈ để chặn sớm ở máy khách trước khi gửi (ADR-0158 quyết định 43), không hiện ở đâu.
 * Mỗi khoá tuỳ chọn.
 */
export interface GioiHanNhap {
  /** Dung lượng tệp tối đa, byte. */
  readonly maxFileBytes?: number;
  /** Số dòng dữ liệu tối đa, không tính dòng tiêu đề. Chỉ nguồn tự đọc tệp (trong bộ nhớ) mới biết để chặn. */
  readonly maxRows?: number;
}

/**
 * Nguồn nhập — các hàm, cùng khuôn `ListStateStore.connect()` nhận hàm tải trang. Request của nguồn KHÔNG mang dấu màn
 * tự hiện lỗi: lỗi cả tệp đi đường lỗi chuẩn của Core (quyết định 23).
 */
export interface NguonNhapTep {
  /** Tệp mẫu để tải về — nơi gọi lưu bằng `luuTepXuat` (tên từ `Content-Disposition`). */
  readonly downloadTemplate: () => Observable<HttpResponse<Blob>>;
  /**
   * Nhập thật, chạy nền. Hủy đăng ký là ngừng hỏi tiến độ — KHÔNG huỷ việc (không có endpoint huỷ, quyết định 24).
   */
  readonly execute: (file: File) => Observable<SuKienNhap>;
  /** Tải tệp dòng lỗi theo `KetQuaNhap.resultFileId`. Vắng khi nguồn không sinh tệp kết quả. */
  readonly downloadResultFile?: (fileId: string) => Observable<HttpResponse<Blob>>;
  /** Giới hạn nguồn cấp, chỉ để chặn sớm. Nguồn HTTP theo khuôn KHÔNG cấp: FE không giữ bản sao khoá cấu hình BE. */
  readonly limits?: GioiHanNhap;
}
