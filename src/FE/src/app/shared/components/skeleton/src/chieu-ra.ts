import type { AnimationCallbackEvent } from '@angular/core';

import { DAU_MO_SAN, chieuRaLopNoi } from '../../chuyen-dong-lop-noi';

/**
 * Phần tử cha chứa (containing block) của một phần tử `position: absolute`: tổ tiên gần nhất có `position` khác `static`;
 * không có thì gốc tài liệu.
 */
function chaDinhVi(el: HTMLElement): HTMLElement {
  for (let a = el.parentElement; a; a = a.parentElement) {
    if (getComputedStyle(a).position !== 'static') return a;
  }
  return document.documentElement;
}

/**
 * Đưa phần tử khỏi luồng bố cục NGAY TẠI chỗ nó đang đứng: giữ nguyên vị trí và kích thước đã đo, để nội dung thật chiếm
 * chỗ của nó mà hai lớp chồng nhau, không đẩy nhau (Skeleton.md *Ổn định bố cục*: khung giữ chỗ không chiếm thêm chỗ).
 */
function roiKhoiLuong(el: HTMLElement): void {
  const cha = chaDinhVi(el);
  const r = el.getBoundingClientRect();
  const c = cha.getBoundingClientRect();
  const kieu = el.style;
  kieu.position = 'absolute';
  kieu.margin = '0';
  kieu.insetInlineStart = `${r.left - c.left - cha.clientLeft + cha.scrollLeft}px`;
  kieu.insetBlockStart = `${r.top - c.top - cha.clientTop + cha.scrollTop}px`;
  kieu.inlineSize = `${r.width}px`;
  kieu.blockSize = `${r.height}px`;
}

/**
 * Chiều ra của khung giữ chỗ khi dữ liệu về — nửa "ra" của mờ chéo skeleton → nội dung (DESIGN.md §7 hàng *Skeleton → nội
 * dung*, vai `skeleton-crossfade`; ADR-0173). Gắn vào `(animate.leave)` của phần tử bị `@if` gỡ khi nội dung thật vào:
 *
 *   @if (dangTai()) { <core-skeleton (animate.leave)="coreSkeletonRa($event)" /> } @else { …nội dung… }
 *
 * Phần tử đang ra rời luồng tại chỗ, mang `inert`, mờ ra theo hoạt cảnh `-ra` của CSS rồi mới bị gỡ; nội dung thật vào cùng
 * khung hình nên hai lớp chồng nhau — mờ chéo. Nửa "vào" là việc của nội dung: nó tự mờ vào bằng `animate.enter` hay
 * keyframe của chính nó. KHÔNG phải bộ chạy hoạt ảnh của Angular (F64): không gói `@angular/animations`, không provider.
 * Giảm chuyển động: phần tử mang dấu `data-core-fade` nên chỉ còn mờ ngắn theo token anh em `-duration-reduced`.
 * Keyframe ra chung ở `src/styles/_mo-cheo.scss` (dấu `data-core-skeleton-ra`); component có nhịp riêng tự đè.
 */
export function coreSkeletonRa(event: AnimationCallbackEvent): void {
  const el = event.target as HTMLElement;
  roiKhoiLuong(el);
  el.setAttribute(DAU_MO_SAN, '');
  el.setAttribute('data-core-skeleton-ra', '');
  chieuRaLopNoi(event);
}

/** Dự phòng khi không sự kiện nào bắn (tab ẩn): lớn hơn trần 350 ms của một chuyển động (§7). */
const HAN_CHO_MS = 1000;

/**
 * Nửa "vào" của mờ chéo: gốc của nội dung thật thay khung giữ chỗ mờ vào cùng nhịp với nửa "ra" (`coreSkeletonRa`). Gắn vào
 * `(animate.enter)` của phần tử gốc nội dung trong nhánh `@else` của chính `@if` đã gỡ skeleton:
 *
 *   @if (dangTai()) { <core-skeleton (animate.leave)="coreSkeletonRa($event)" /> }
 *   @else { <div (animate.enter)="coreNoiDungVao($event)">…</div> }
 *
 * Phần tử chỉ mang dấu `data-core-mo-vao` (CSS ở `src/styles/_mo-cheo.scss`) và `data-core-fade` trong lúc mờ vào, gỡ cả hai
 * khi xong — dấu miễn không ở lại để khối giảm chuyển động F63 vẫn phủ chuyển động khác của chính phần tử đó. Nội dung đang vào
 * nhận tương tác ngay (§7 *Không bắt người dùng chờ*).
 */
export function coreNoiDungVao(event: AnimationCallbackEvent): void {
  const el = event.target as HTMLElement;
  el.setAttribute(DAU_MO_SAN, '');
  el.setAttribute('data-core-mo-vao', '');
  let xong = false;
  const hoanTat = (): void => {
    if (xong) return;
    xong = true;
    clearTimeout(hen);
    el.removeEventListener('animationend', khiXong);
    el.removeAttribute('data-core-mo-vao');
    el.removeAttribute(DAU_MO_SAN);
    event.animationComplete();
  };
  // Sự kiện của phần tử con nổi lên: chỉ tính hoạt cảnh của chính phần tử gốc.
  const khiXong = (e: Event): void => {
    if (e.target === el) hoanTat();
  };
  const hen = setTimeout(hoanTat, HAN_CHO_MS);
  el.addEventListener('animationend', khiXong);
}
