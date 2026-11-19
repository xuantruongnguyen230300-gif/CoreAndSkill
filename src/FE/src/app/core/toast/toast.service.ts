import { Injectable, signal } from '@angular/core';
import { EMPTY, Observable, ReplaySubject, Subject } from 'rxjs';

import type { ToastAction, ToastDismissReason, ToastItem, ToastTone } from './toast.model';

export type { ToastAction, ToastDismissReason, ToastItem, ToastTone } from './toast.model';

/** Tay cầm của một toast, trả về từ mỗi lần gọi. */
export class ToastRef {
  constructor(
    readonly id: number,
    /** Phát đúng một lần khi toast rời đi, rồi hoàn tất. Người dùng tắt toast thì phát `'close'`. */
    readonly afterDismissed: Observable<ToastDismissReason>,
    private readonly dong: () => void,
    /** Toast có nút: phát `action.id` MỖI lần bấm nút hành động (bấm không đóng toast). Toast không nút không bao giờ phát. */
    readonly afterAction: Observable<string> = EMPTY,
  ) {}

  dismiss(): void {
    this.dong();
  }
}

/** Tuỳ chọn của mọi tone: một dòng chi tiết và tối đa một nút hành động. */
export interface ToastTuyChon {
  readonly details?: string;
  readonly action?: ToastAction;
}

/**
 * Nơi DUY NHẤT hiện thông báo nổi (Design/Components/Toast.md). Bốn tone — `thanhCong`, `thongTin`, `canhBao`, `loi` —
 * cùng một hình dạng: tiêu đề, một dòng chi tiết tuỳ chọn, tối đa một nút hành động; MỌI toast tự tắt (4000 ms thành
 * công/thông tin, 8000 ms cảnh báo/lỗi, 10000 ms khi có nút). Ở `core/` nên KHÔNG biết thư viện UI (F1):
 * `shared/components/toast-host/` vẽ `danhSach()` và giữ đồng hồ, nơi ghép ứng dụng (`app.html`) nối `dismissed`,
 * `actionTriggered` của nó với `dismiss()`, `kichHoat()`.
 *
 * `danhSach` là trạng thái chứ không phải hộp thư: toast ở trong đó tới khi rời đi. Toast mới xếp thêm, nằm dưới cùng.
 */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private seq = 0;
  private readonly _danhSach = signal<readonly ToastItem[]>([]);
  private readonly hoanTat = new Map<number, ReplaySubject<ToastDismissReason>>();
  private readonly hanhDong = new Map<number, Subject<string>>();

  /** Các toast đang hiện, cũ nhất trước. */
  readonly danhSach = this._danhSach.asReadonly();

  /** Một việc vừa thành công: "Đã lưu người dùng". */
  thanhCong(summary: string, tuyChon: ToastTuyChon = {}): ToastRef {
    return this.day('thanhCong', summary, tuyChon);
  }

  /** Một thông tin nhỏ bỏ lỡ được: "Đã sao chép". */
  thongTin(summary: string, tuyChon: ToastTuyChon = {}): ToastRef {
    return this.day('thongTin', summary, tuyChon);
  }

  /**
   * Cảnh báo: việc xong một phần hay cần để ý — "Đã thêm 12 dòng · 3 dòng lỗi" kèm nút *Tải dòng lỗi* —, hay xung đột,
   * siết tần suất của một thao tác.
   */
  canhBao(summary: string, tuyChon: ToastTuyChon = {}): ToastRef {
    return this.day('canhBao', summary, tuyChon);
  }

  /** Lỗi của một thao tác mà màn không tự hiện tại chỗ. Lớp lỗi xuyên suốt không đi đường này (hộp thông báo). */
  loi(summary: string, tuyChon: ToastTuyChon = {}): ToastRef {
    return this.day('loi', summary, tuyChon);
  }

  /** Nơi ghép ứng dụng báo người dùng vừa bấm nút hành động của toast `id`. Toast không có hành động đó thì bỏ qua. */
  kichHoat(id: number, actionId: string): void {
    const item = this._danhSach().find((t) => t.id === id);
    if (item?.action?.id === actionId) {
      this.hanhDong.get(id)?.next(actionId);
    }
  }

  /**
   * Gỡ toast có `id` đó; không có thì không làm gì. `lyDo` do `core-toast` báo lên khi toast mờ xong (hết giờ, người dùng
   * tắt); mã gọi thẳng để mặc định `'dismiss'`.
   */
  dismiss(id: number, lyDo: ToastDismissReason = 'dismiss'): void {
    if (!this._danhSach().some((t) => t.id === id)) {
      return;
    }
    this._danhSach.update((ds) => ds.filter((t) => t.id !== id));
    this.phat(id, lyDo);
  }

  /** Gỡ mọi toast ngay, ví dụ khi rời trang. */
  clear(): void {
    const ids = this._danhSach().map((t) => t.id);
    this._danhSach.set([]);
    ids.forEach((id) => this.phat(id, 'dismiss'));
  }

  private day(tone: ToastTone, summary: string, tuyChon: ToastTuyChon): ToastRef {
    const { details, action } = tuyChon;
    const item: ToastItem = {
      id: ++this.seq,
      tone,
      summary,
      ...(details === undefined ? {} : { details }),
      ...(action === undefined ? {} : { action }),
    };
    const phat$ = new ReplaySubject<ToastDismissReason>(1);
    this.hoanTat.set(item.id, phat$);
    const hanhDong$ = action === undefined ? undefined : new Subject<string>();
    if (hanhDong$) {
      this.hanhDong.set(item.id, hanhDong$);
    }
    this._danhSach.update((ds) => [...ds, item]);
    return new ToastRef(
      item.id,
      phat$.asObservable(),
      () => this.dismiss(item.id),
      hanhDong$?.asObservable(),
    );
  }

  private phat(id: number, lyDo: ToastDismissReason): void {
    const phat$ = this.hoanTat.get(id);
    this.hoanTat.delete(id);
    phat$?.next(lyDo);
    phat$?.complete();
    this.hanhDong.get(id)?.complete();
    this.hanhDong.delete(id);
  }
}
