/** Model màn hình của một thông báo gửi cho chính người đăng nhập (Design/Screens/78). */
export interface Notification {
  readonly id: string;
  /** Mã thông báo (`core.user.locked`) — khoá để dựng câu từ bảng dịch `khuThongBao.mau.<mã>.*`. */
  readonly code: string;
  /** Tham số của câu, khoá PascalCase (`UserName`, `Title`, `Content`). */
  readonly params: Readonly<Record<string, string>>;
  readonly createdAt: string;
  readonly read: boolean;
}

/** Bộ lọc của panel và trang: tất cả, hay chỉ thông báo chưa đọc. */
export type NotificationFilter = 'all' | 'unread';

/** Chu kỳ hỏi lại số chưa đọc — đã chốt 60 giây (Design/Screens/78, *Cần chốt* 2). */
export const UNREAD_POLL_MS = 60_000;

/** Số thông báo tối đa panel hiện (Design/Screens/78, mục *Sơ đồ bố cục*). */
export const PANEL_PAGE_SIZE = 10;
