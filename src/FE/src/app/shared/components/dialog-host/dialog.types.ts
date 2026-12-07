import type { DestroyRef, Injector } from '@angular/core';

import type { InitialFocus } from './overlay-stack.service';

/** Cỡ hộp — Design/Components/Dialog.md mục *Kích thước*. */
export type DialogSize = 'sm' | 'md' | 'lg';

/** Mức của hộp xác nhận — mục *Biến thể*. Mặc định `ask`: mức nhẹ nhất, sai theo hướng an toàn. */
export type DialogSeverity = 'ask' | 'warning' | 'danger';

/** Tone của hộp thông báo: icon (và màu của nó) trước tiêu đề. */
export type DialogTone = 'info' | 'success' | 'warning' | 'danger';

export interface DialogConfig<D = unknown> {
  /** `sm` cho form một-hai trường; `md` mặc định; `lg` khi có bảng nhỏ. */
  size?: DialogSize;
  data?: D;
  /** Chặn Escape, bấm nền và nút Đóng (ví dụ lúc đang ghi). Đặt lại được qua `ref.disableClose`. */
  disableClose?: boolean;
  /** `alertdialog` khi nội dung là câu hỏi hay tin cần trả lời ngay. */
  role?: 'dialog' | 'alertdialog';
  /** Mặc định `first-field`; `first-tabbable` rơi vào nút Đóng nên chỉ nhận khi nơi dùng thật sự cần. */
  initialFocus?: InitialFocus;
  /**
   * CoreAndSkill thêm. Hỏi trên mọi đường đóng của người dùng (Escape, nền, nút Đóng) khi không kèm
   * kết quả; `false` giữ hộp ở lại. `CoreDialogHost` dùng nó để cài bảng *Hành vi khi người dùng đóng*.
   */
  canDismiss?: () => boolean;
  /** CoreAndSkill thêm. `false` thì lượt điều hướng hoàn tất không đóng hộp (hộp xác nhận). Mặc định `true`. */
  closeOnNavigation?: boolean;
  /** CoreAndSkill thêm. Chủ bị huỷ thì hộp gỡ ngay, kể cả khi `dirty` hay đang ghi. */
  destroyRef?: DestroyRef;
  /** CoreAndSkill thêm. Injector của nơi gọi, để nội dung nhận được provider của nơi đó. */
  injector?: Injector;
}

export interface DialogConfirmConfig {
  /** Câu hỏi nói rõ hành động và đối tượng: "Xoá vai trò Kế toán?". Cũng là tên truy cập. */
  title: string;
  /** Hậu quả và cách tránh; là mô tả truy cập. */
  message: string;
  /** Động từ + đối tượng: "Xoá vai trò". Không có mặc định "Đồng ý". */
  confirmLabel: string;
  /** Lựa chọn an toàn. Không đặt thì dùng khoá `chung.huy`. */
  cancelLabel?: string;
  /** Lựa chọn thứ ba, đứng giữa nút xác nhận và Huỷ ở chân: "Bỏ thay đổi". */
  alternateLabel?: string;
  /** Mặc định `ask`. Đổi icon trạng thái ở trái hộp (`ask` màu chủ đạo, `warning` vàng, `danger` đỏ); mức `danger` dùng nút xác nhận `danger` nền đỏ đặc. */
  severity?: DialogSeverity;
}

/** Escape, bấm nền và nút huỷ đều ra `'cancel'`. */
export type DialogConfirmResult = 'confirm' | 'alternate' | 'cancel';

export interface DialogNotifyConfig {
  /** Điều gì đã xảy ra: "Không lưu được hồ sơ". Cũng là tên truy cập. */
  title: string;
  /** Vì sao và việc cần làm tiếp; là mô tả truy cập. */
  message: string;
  /** Icon trước tiêu đề. Mặc định `info`. */
  tone?: DialogTone;
  /** Thông tin KHÁC `message` (mã lỗi, thời điểm, mã yêu cầu), sau nút "Xem chi tiết". */
  details?: string;
  /** Nhãn nút disclosure. Không đặt thì dùng khoá `chung.xemChiTiet`. */
  detailsLabel?: string;
  /** Nhãn nút Đóng. Không đặt thì dùng khoá `chung.dong`. */
  closeLabel?: string;
  /**
   * Nút hành động, đứng SAU nút Đóng; nút đầu của mảng là nút chính, ngoài cùng phải. Nhãn đã dịch. Mặc định rỗng — hộp chỉ có nút Đóng.
   */
  actions?: readonly DialogNotifyAction[];
}

export interface DialogNotifyAction {
  /** Phát ra khi người dùng bấm nút này. Không được là `'close'`. */
  readonly id: string;
  readonly label: string;
}

/** Kết quả của `notify` khi đóng bằng nút Đóng hay Escape. */
export const DONG_HOP_THONG_BAO = 'close';
