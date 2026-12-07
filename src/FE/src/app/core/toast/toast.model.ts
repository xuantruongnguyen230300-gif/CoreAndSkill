/**
 * Kiểu công khai của toast — Design/Components/Toast.md §API. Ở `core/` nên không biết thư viện UI (F1);
 * `shared/components/toast-host/` đọc các kiểu này, không ngược lại.
 */

/** Bốn tone: xanh lá, màu chủ đạo, vàng, đỏ. Tone quyết màu, icon, thời gian hiện và mức đọc của trình đọc màn hình. */
export type ToastTone = 'thanhCong' | 'thongTin' | 'canhBao' | 'loi';

/**
 * `timeout`: hết thời gian hiện rồi mờ xong · `close`: người dùng tắt (bấm vào thân toast, `Esc` khi focus trong
 * toast) rồi mờ xong · `dismiss`: mã gỡ — `ToastRef.dismiss()`, `clear()`.
 */
export type ToastDismissReason = 'timeout' | 'close' | 'dismiss';

/** Nút hành động của toast. `label` đã dịch; `id` phát lại ở `ToastRef.afterAction`. */
export interface ToastAction {
  readonly id: string;
  readonly label: string;
}

/**
 * Một toast đang hiện: tiêu đề `summary`, một dòng chi tiết `details` tuỳ chọn, tối đa một nút hành động. Không toast nào
 * ở lại tới khi đóng — mọi toast tự tắt (`toast-thoi-gian.ts`).
 */
export interface ToastItem {
  /** Tăng dần — hai toast trùng nội dung là hai lần hiện khác nhau. */
  readonly id: number;
  readonly tone: ToastTone;
  readonly summary: string;
  /** Dòng thứ hai, chữ thường. */
  readonly details?: string;
  readonly action?: ToastAction;
}
