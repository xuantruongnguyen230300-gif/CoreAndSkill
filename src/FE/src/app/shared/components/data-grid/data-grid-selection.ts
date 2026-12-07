/**
 * Chọn nhiều dòng theo khoá, giữ qua trang — Design/Components/DataGrid.md mục *Chọn nhiều dòng* (ADR-0145 quyết
 * định 7, 8). Hàm thuần trên `ReadonlyMap<khoá, ảnh chụp>`: mỗi thao tác trả Map mới, không sửa Map cũ.
 */
import { effect, untracked } from '@angular/core';

import type { ToolbarSelection } from '../toolbar/public-api';
import type { DataGridState } from './data-grid.types';

/** Thêm hay bỏ một khoá. */
export function chonDong<K>(
  sel: ReadonlyMap<K, unknown>,
  key: K,
  snapshot: unknown,
  checked: boolean,
): ReadonlyMap<K, unknown> {
  const m = new Map(sel);
  if (checked) m.set(key, snapshot);
  else m.delete(key);
  return m;
}

/** Ô tiêu đề: chọn hay bỏ đúng các dòng của trang đang xem; khoá ở trang khác giữ nguyên. */
export function chonTrang<K>(
  sel: ReadonlyMap<K, unknown>,
  page: readonly (readonly [K, unknown])[],
  checked: boolean,
): ReadonlyMap<K, unknown> {
  const m = new Map(sel);
  for (const [k, snap] of page) {
    if (checked) m.set(k, snap);
    else m.delete(k);
  }
  return m;
}

/** Trạng thái ô tiêu đề: `all` khi mọi dòng của trang đã chọn, `some` khi chọn một phần. */
export function trangThaiTrang<K>(
  sel: ReadonlyMap<K, unknown>,
  keys: readonly K[],
): 'none' | 'some' | 'all' {
  let n = 0;
  for (const k of keys) if (sel.has(k)) n++;
  if (n === 0 || keys.length === 0) return 'none';
  return n === keys.length ? 'all' : 'some';
}

/** Lựa chọn đưa xuống `Toolbar`: số đã chọn, số ở trang khác, có mời *Chọn tất cả N kết quả* hay không. */
export function luaChonChoToolbar<K extends string | number>(
  sel: ReadonlyMap<K, unknown>,
  keys: readonly K[],
  totalCount: number,
  allResults: boolean,
): ToolbarSelection {
  let trongTrang = 0;
  for (const k of keys) if (sel.has(k)) trongTrang++;
  const caTrang = keys.length > 0 && trongTrang === keys.length;
  return {
    count: allResults ? totalCount : sel.size,
    otherPagesCount: allResults ? 0 : sel.size - trongTrang,
    offerAllResults: !allResults && caTrang && totalCount > keys.length,
    allResults,
    keys: [...sel.keys()],
  };
}

/** Tham số của câu *Đang hiện a đến b trên tổng N* (vùng báo kết quả), số đã định dạng. */
export function khoangDangHien(
  page: number,
  pageSize: number,
  soDong: number,
  tong: number,
  so: (n: number) => string,
): { tu: string; den: string; tong: string } {
  const tu = (page - 1) * pageSize + 1;
  return { tu: so(tu), den: so(tu + soDong - 1), tong: so(tong) };
}

/** Khoá dịch của câu trong vùng báo kết quả theo trạng thái lưới; nhận tham số của `khoangDangHien` (chỉ câu kết quả dùng). */
export function khoaKetQuaLuoi(state: DataGridState): string {
  switch (state) {
    case 'ready':
      return 'chung.luoi.ketQua';
    case 'error':
      return 'chung.luoi.khongTaiDuoc';
    case 'empty':
    case 'empty-filtered':
      return 'chung.luoi.khongCoKetQua';
    default:
      return 'chung.luoi.dangTai';
  }
}

/** Nhãn truy cập ô chọn của từng dòng theo khoá — dựng một lần mỗi trang (DataGrid.md *Accessibility*). */
export function nhanCacDong<T, K>(
  rows: readonly T[],
  khoa: (r: T) => K,
  ten: (r: T) => string,
  dich: (ten: string) => string,
): ReadonlyMap<K, string> {
  return new Map(rows.map((r) => [khoa(r), dich(ten(r))] as const));
}

/**
 * `selectionScope` đổi (lọc, từ khoá) thì gọi `bo` — DataGrid.md *Chọn nhiều dòng*: đổi bộ lọc hay từ khoá thì bỏ chọn.
 * Không gọi ở giá trị đầu. Gọi trong ngữ cảnh tiêm (constructor của lưới).
 */
export function boChonKhiDoiPhamVi(scope: () => string, bo: () => void): void {
  let truoc: string | null = null;
  effect(() => {
    const s = scope();
    untracked(() => {
      const dau = truoc === null;
      const doi = truoc !== s;
      truoc = s;
      if (!dau && doi) bo();
    });
  });
}

/** Số hàng giữ chỗ lần tải đầu — lấp vùng cuộn, không quá `pageSize` (DataGrid.md *Cần chốt* 2). */
const HANG_GIU_CHO_TOI_DA = 20;

/** Chỉ số các hàng giữ chỗ của trạng thái `loading-first`. */
export function dayGiuCho(pageSize: number): number[] {
  return Array.from({ length: Math.min(pageSize, HANG_GIU_CHO_TOI_DA) }, (_, i) => i);
}
