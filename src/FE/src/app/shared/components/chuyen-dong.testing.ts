/**
 * Chờ chuyển động cho spec (ADR-0173 quyết định 10: spec unit chạy trên Chromium thật, ca chạm chiều ra chờ hết hoạt cảnh).
 * Mức Rõ giữ phần tử đang ra trong DOM tới hết hoạt cảnh (DESIGN.md §7 *Không bắt người dùng chờ*), nên ca đếm phần tử
 * SAU lệnh đóng phải chờ hoạt cảnh kết thúc — hàm ở đây chờ bằng chính `Animation.finished` của trình duyệt, không đoán
 * mili-giây, không đồng hồ giả. Không vào bundle ứng dụng — chỉ spec import.
 *
 * Hai cơ chế chiều ra, hai cách đọc trong TestBed:
 * - `ChieuRaHopThoai` (hộp thoại, bảng chọn ngày — chặn `closePredicate`): chạy thật trong TestBed.
 * - `animate.leave` (menu, ô chọn, popover, bảng lọc, khung vào lớp nổi): TestBed tắt sẵn (`animationsEnabled` mặc định
 *   `false`) — hàm `chieuRaLopNoi` KHÔNG được gọi, phần tử gỡ ngay ở lần vẽ kế. Ca nào kiểm chiều ra của nhóm này phải
 *   cấu hình `TestBed.configureTestingModule({ animationsEnabled: true })`.
 */
import { TestBed } from '@angular/core/testing';

/** Dấu "đang ra" mà `chieuRaLopNoi` / `ChieuRaHopThoai` gắn vào phần tử (`DANG_RA` ở `chuyen-dong-lop-noi.ts`). */
export const DAU_DANG_RA = 'data-ra';

/** Hoạt cảnh HỮU HẠN còn đang chạy trên cả tài liệu — vòng lặp vô hạn (skeleton, chỉ báo bận) không tính. */
function hoatCanhHuuHan(): Animation[] {
  return document.getAnimations().filter((a) => {
    if (a.playState !== 'running' && !a.pending) return false;
    const lan = a.effect?.getComputedTiming().iterations;
    return lan !== Number.POSITIVE_INFINITY;
  });
}

const sangTacVuSau = (): Promise<void> => new Promise<void>((xong) => setTimeout(xong, 0));

/**
 * Chờ mọi hoạt cảnh hữu hạn (CSS animation, CSS transition, Web Animations) của tài liệu kết thúc, rồi cho Angular gỡ
 * phần tử đang ra và chạy bộ nghe `closed`. Lặp vì một hoạt cảnh kết thúc có thể khởi động hoạt cảnh khác (đóng hộp →
 * gỡ nền che). Dừng ở `toiDaVong` để không treo ca khi có hoạt cảnh không bao giờ xong. `allSettled`: hoạt cảnh bị huỷ
 * (chuyển tiếp bị thay giữa chừng) làm `finished` từ chối, không phải lỗi của ca.
 */
export async function choChuyenDongXong(toiDaVong = 8): Promise<void> {
  for (let i = 0; i < toiDaVong; i++) {
    const dangChay = hoatCanhHuuHan();
    if (dangChay.length === 0) break;
    await Promise.allSettled(dangChay.map((a) => a.finished));
    await sangTacVuSau();
    TestBed.tick();
  }
  await sangTacVuSau();
  TestBed.tick();
  await sangTacVuSau();
}

/** Phần tử đang ở chiều ra của lớp nổi: mang `data-ra` và `inert` (không nhận chuột, focus, ra khỏi cây trợ năng). */
export function laDangRa(el: Element | null | undefined): boolean {
  return !!el && el.hasAttribute(DAU_DANG_RA) && el.hasAttribute('inert');
}
