import { Injectable, inject, signal } from '@angular/core';
import type { Subscription } from 'rxjs';

import { UNREAD_POLL_MS } from '../models/notification.model';
import { NotificationsService } from '../services/notifications.service';

/**
 * Số thông báo chưa đọc của người đăng nhập — MỘT nguồn cho chuông ở thanh đầu và trang `/thong-bao` (Design/Screens/78).
 * Hỏi ngay khi khung dựng xong, rồi mỗi 60 giây CHỈ khi tab đang hiện (cờ do người gọi `start()` truyền vào — kho không
 * đụng DOM; nghe `visibilitychange` và hỏi ngay khi tab hiện lại là việc của trang chuông); dừng khi khung bị huỷ
 * (đăng xuất, hết phiên). Lỗi hỏi: giữ số cũ, không hiện gì (cờ `NEN_IM_LANG` ở service); lần đầu chưa có số thì
 * `unread()` là `null` và badge không vẽ. `arrivals()` chỉ tăng khi số TĂNG so với lần đọc trước và không phải lần hỏi đầu.
 * Không biết gì về nghiệp vụ: chỉ đếm.
 */
@Injectable({ providedIn: 'root' })
export class NotificationsStore {
  private readonly service = inject(NotificationsService);

  private readonly _unread = signal<number | null>(null);
  private readonly _arrivals = signal(0);
  private asking?: Subscription;
  private timer?: ReturnType<typeof setInterval>;
  private running = false;
  private hasReading = false;
  private writes = 0;

  /** `null` = chưa biết (chưa có lần hỏi nào thành công). */
  readonly unread = this._unread.asReadonly();
  /**
   * Số lần có thông báo mới đến (số chưa đọc tăng giữa hai lượt hỏi, không tính lượt đầu). Chuông đọc lên theo mỗi lần
   * tăng (kể cả khi câu trùng chữ lần trước) và panel so với giá trị lúc tải danh sách, không so số chưa đọc (đánh dấu
   * đọc làm số giảm rồi tăng lại).
   */
  readonly arrivals = this._arrivals.asReadonly();

  /**
   * Bắt đầu hỏi định kỳ; gọi lại khi đang chạy thì không làm gì.
   * @param isVisible tab đang hiện không — lượt hỏi định kỳ bị bỏ khi `false`.
   */
  start(isVisible: () => boolean): void {
    if (this.running) return;
    this.running = true;
    this.refresh();
    this.timer = setInterval(() => {
      if (isVisible()) this.refresh();
    }, UNREAD_POLL_MS);
  }

  stop(): void {
    if (!this.running) return;
    this.running = false;
    clearInterval(this.timer);
    this.timer = undefined;
    this.asking?.unsubscribe();
    this.asking = undefined;
    this.hasReading = false;
    this._unread.set(null);
  }

  /**
   * Hỏi ngay một lần; lời hỏi đang bay thì bị thay (không để kết quả cũ ghi đè kết quả mới). Còn lệnh ghi đang bay
   * (`beginWrite` chưa có `endWrite` tương ứng) thì bỏ qua: máy chủ chưa chắc đã commit lệnh kia, số trả về có thể cũ
   * hơn số lạc quan và thành "có thông báo mới" giả; lệnh ghi cuối cùng xong sẽ gọi `refresh` lại.
   * Kho đã `stop()` (đăng xuất, khung bị huỷ) cũng bỏ qua: lệnh ghi trả về muộn không được đánh thức kho đã dừng.
   */
  refresh(): void {
    if (!this.running || this.writes > 0) return;
    this.asking?.unsubscribe();
    this.asking = this.service.unreadCount().subscribe({
      next: (n) => this.apply(n),
      error: () => undefined,
    });
  }

  /**
   * Báo có một lệnh ghi (đánh dấu đọc một, đánh dấu tất cả) bắt đầu bay; huỷ lượt hỏi đang bay. Gọi `endWrite` đúng một
   * lần khi lệnh xong (thành công hay lỗi), TRƯỚC khi gọi `refresh`. Bộ đếm, không phải cờ: hai lệnh chồng nhau thì lượt
   * hỏi sau lệnh đầu vẫn bị bỏ qua cho tới khi lệnh thứ hai xong.
   */
  beginWrite(): void {
    this.cancelAsking();
    this.writes++;
  }

  endWrite(): void {
    this.writes = Math.max(0, this.writes - 1);
  }

  /**
   * Cập nhật lạc quan khi đánh dấu đọc (`-1`) hay khôi phục (`+1`); chưa biết số thì giữ `null`. Huỷ lượt hỏi đang bay:
   * kết quả của nó phản ánh trạng thái trước thao tác, so với số lạc quan sẽ thành "có thông báo mới" giả.
   */
  adjust(delta: number): void {
    this.cancelAsking();
    this._unread.update((v) => (v === null ? null : Math.max(0, v + delta)));
  }

  /** Đánh dấu tất cả: badge ẩn ngay; huỷ lượt hỏi đang bay vì cùng lý do với `adjust`. */
  clear(): void {
    this.cancelAsking();
    this._unread.update((v) => (v === null ? null : 0));
  }

  /** Khôi phục số cũ khi lệnh đánh dấu tất cả hỏng. */
  restore(value: number | null): void {
    this._unread.set(value);
  }

  private cancelAsking(): void {
    this.asking?.unsubscribe();
    this.asking = undefined;
  }

  private apply(n: number): void {
    const before = this._unread();
    this._unread.set(n);
    if (this.hasReading && before !== null && n > before) {
      this._arrivals.update((v) => v + 1);
    }
    this.hasReading = true;
  }
}
