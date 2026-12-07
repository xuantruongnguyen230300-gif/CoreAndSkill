import { DestroyRef, type Signal, effect, inject, signal, untracked } from '@angular/core';

import type { DataGridState } from './data-grid.types';

/**
 * Hàng hiện lần lượt giữ `tbody[data-vao]` bấy lâu rồi gỡ — lớn hơn trần 700 ms của một lần dựng màn (DESIGN.md §7), nên gỡ
 * không cắt hoạt cảnh nào đang chạy; gỡ để lần dựng lại hàng sau đó (đổi trang, lọc) không chạy lại.
 */
const HAN_VAO_DAU_MS = 1000;

/**
 * Dữ liệu về LẦN ĐẦU của một lưới (ADR-0173, vai `row-enter`; DataGrid.md hàng `loading`): `true` đúng quãng các hàng thật hiện
 * lần lượt. Bắt đầu khi thân thật được dựng lần đầu sau `loading-first` — kể cả khi hàng giữ chỗ còn được giữ tối thiểu một
 * lúc sau khi dữ liệu đã về —; gỡ sau `HAN_VAO_DAU_MS`, hay khi trạng thái rời `ready`. Đổi trang, lọc, sắp xếp, tải lại
 * không bao giờ đặt nó: những lần đó dòng mới thay tức thì (DESIGN.md §7 *Khi nào KHÔNG animate*).
 *
 * Gọi trong ngữ cảnh inject của component (trường hay constructor); hẹn giờ được dọn khi component bị huỷ.
 *
 * @param state trạng thái của lưới.
 * @param thanThat `true` khi thân thật (không phải hàng giữ chỗ) đang hiện.
 */
export function lanDauVe(state: Signal<DataGridState>, thanThat: Signal<boolean>): Signal<boolean> {
  const vao = signal(false);
  let choVao = false;
  let hen: ReturnType<typeof setTimeout> | undefined;
  inject(DestroyRef).onDestroy(() => clearTimeout(hen));
  effect(() => {
    const s = state();
    const that = thanThat();
    untracked(() => {
      if (s === 'loading-first') choVao = true;
      if (s !== 'ready') {
        clearTimeout(hen);
        vao.set(false);
        return;
      }
      if (!choVao || !that) return;
      choVao = false;
      vao.set(true);
      hen = setTimeout(() => vao.set(false), HAN_VAO_DAU_MS);
    });
  });
  return vao.asReadonly();
}
