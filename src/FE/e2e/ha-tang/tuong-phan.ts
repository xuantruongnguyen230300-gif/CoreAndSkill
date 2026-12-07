// Phép đo tường minh tương phản chữ trên nền HIỆU LỰC (docs/wiki-core/fe/15-accessibility.md bảng hiện trạng, hàng
// *Tương phản*; dòng 2026-11-12 ở docs/adr/nhat-ky-quyet-dinh.md): axe trả `incomplete` lý do `bgGradient` cho chữ
// trong ô nhập vì khung ô Horizon vẽ vạch đáy bằng `background-image` (NL-301), nên cổng axe không chấm được cặp đó.
//
// Cách đo: đi từ phần tử chữ lên `<html>`, lấy `background-color` và `opacity` của từng tầng, rồi chồng màu theo đúng
// cách trình duyệt vẽ — nhóm `opacity` gộp cả cây con trước khi trộn với phía sau (đo được độ mờ của ô vô hiệu). Màu
// chữ là màu SƠN thật (`-webkit-text-fill-color`, mặc định trùng `color`); chữ gợi ý đọc ở `::placeholder`.
// Chỉ đo được nền màu phẳng: tầng có `background-image` phủ quá dải đáy, có `filter`/`mix-blend-mode`/
// `backdrop-filter`, hay phần tử giả có nền trên đường đi — phép đo KHÔNG áp được và báo lỗi, không đoán.
import type { Locator } from '@playwright/test';

/** r, g, b trong 0–255; a trong 0–1. */
export type Rgba = readonly [number, number, number, number];

export const NGUONG_CHU_THUONG = 4.5;
/** Dải ảnh nền cao tối đa (px) coi là vạch đáy — vạch Horizon 1px, 2px ở trạng thái giá trị. */
export const DAI_DAY_TOI_DA_PX = 3;

/**
 * Đọc màu đã tính của trình duyệt: `rgb()`, `rgba()`, `color(srgb r g b [/ a])`, `transparent`. Dạng khác (`color(display-p3 …)`,
 * `oklch()`, `lab()`…) thì ném — không đoán.
 *
 * `color(srgb …)` là dạng trình duyệt trả cho mọi màu suy ra từ `color-mix()` (nền trung tính ngả sắc của ADR-0165): ba
 * kênh trong 0..1, đổi sang 0..255 KHÔNG làm tròn — làm tròn thô lệch tỉ lệ tương phản ở hàng thập phân thứ hai.
 */
export function docMau(s: string): Rgba {
  const v = s.trim();
  if (v === 'transparent') return [0, 0, 0, 0];
  const so = '([+-]?(?:\\d+\\.?\\d*|\\.\\d+)(?:e[+-]?\\d+)?)';
  const alpha = (t: string | undefined): number =>
    t === undefined ? 1 : t.endsWith('%') ? Number(t.slice(0, -1)) / 100 : Number(t);
  const rgb = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(v);
  if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3]), alpha(rgb[4])];
  const srgb = new RegExp(
    `^color\\(\\s*srgb\\s+${so}\\s+${so}\\s+${so}(?:\\s*/\\s*([\\d.]+%?))?\\s*\\)$`,
    'i',
  ).exec(v);
  if (srgb) {
    const k = (t: string | undefined): number => Math.min(255, Math.max(0, Number(t) * 255));
    return [k(srgb[1]), k(srgb[2]), k(srgb[3]), alpha(srgb[4])];
  }
  throw new Error(
    `tương phản: màu "${s}" không ở dạng rgb()/rgba()/color(srgb …) — phép đo không đọc được`,
  );
}

/** Chồng `tren` lên `duoi` (source-over, màu không nhân trước). */
export function chong(tren: Rgba, duoi: Rgba): Rgba {
  const a = tren[3] + duoi[3] * (1 - tren[3]);
  if (a === 0) return [0, 0, 0, 0];
  const k = (i: 0 | 1 | 2) => (tren[i] * tren[3] + duoi[i] * duoi[3] * (1 - tren[3])) / a;
  return [k(0), k(1), k(2), a];
}

/** Độ chói tương đối WCAG 2.x của màu đục. */
export function doChoi(c: Rgba): number {
  const kenh = (v: number) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * kenh(c[0]) + 0.7152 * kenh(c[1]) + 0.0722 * kenh(c[2]);
}

/** Tỉ lệ tương phản WCAG của hai màu đục. */
export function tiLe(a: Rgba, b: Rgba): number {
  const [s, t] = [doChoi(a), doChoi(b)].sort((x, y) => y - x) as [number, number];
  return (s + 0.05) / (t + 0.05);
}

// ---- Dữ liệu đọc trong trang ----

export interface TangNen {
  readonly ten: string;
  readonly nen: string;
  readonly doMo: number;
  readonly anh: string;
  readonly coAnh: string;
  readonly lapAnh: string;
  /** `filter`, `mix-blend-mode`, `backdrop-filter` khác mặc định — tên thuộc tính. */
  readonly hieuUng: readonly string[];
  /** Phần tử giả có nội dung và có nền (màu hay ảnh). */
  readonly giaCoNen: readonly string[];
}
export interface DuLieuChu {
  /** Từ `<html>` xuống phần tử chữ. */
  readonly chuoi: readonly TangNen[];
  readonly chu: string;
  readonly goiY: string;
  readonly doMoGoiY: number;
  readonly coGoiY: boolean;
}

/** Đọc chuỗi nền và màu chữ của một phần tử — chạy trong trang. */
export async function docDuLieuChu(loc: Locator): Promise<DuLieuChu> {
  return loc.evaluate((el) => {
    const chuoi: TangNen[] = [];
    for (let e: Element | null = el; e; e = e.parentElement) {
      const cs = getComputedStyle(e);
      const hieuUng: string[] = [];
      if (cs.filter !== 'none') hieuUng.push(`filter: ${cs.filter}`);
      if (cs.mixBlendMode !== 'normal') hieuUng.push(`mix-blend-mode: ${cs.mixBlendMode}`);
      const bd = (cs as unknown as { backdropFilter?: string }).backdropFilter;
      if (bd && bd !== 'none') hieuUng.push(`backdrop-filter: ${bd}`);
      const giaCoNen: string[] = [];
      for (const p of ['::before', '::after']) {
        const g = getComputedStyle(e, p);
        if (g.content === 'none' || g.content === 'normal' || g.display === 'none') continue;
        const coMau = !/^(transparent|rgba\(0, 0, 0, 0\))$/.test(g.backgroundColor);
        if (coMau || g.backgroundImage !== 'none') giaCoNen.push(`${p} nền ${g.backgroundColor} ảnh ${g.backgroundImage}`);
      }
      chuoi.unshift({
        ten: e.tagName.toLowerCase() + (e.classList.length ? `.${[...e.classList].join('.')}` : ''),
        nen: cs.backgroundColor,
        doMo: Number(cs.opacity),
        anh: cs.backgroundImage,
        coAnh: cs.backgroundSize,
        lapAnh: cs.backgroundRepeat,
        hieuUng,
        giaCoNen,
      });
    }
    const cs = getComputedStyle(el);
    const ph = getComputedStyle(el, '::placeholder');
    return {
      chuoi,
      chu: cs.webkitTextFillColor || cs.color,
      // Màu sơn của chữ gợi ý: `-webkit-text-fill-color` của `::placeholder` (kế thừa từ ô, mặc định trùng `color`).
      goiY: ph.webkitTextFillColor || ph.color,
      doMoGoiY: Number(ph.opacity),
      coGoiY: !!el.getAttribute('placeholder'),
    };
  });
}

// ---- Tính ----

/** Các lớp của `background-size` / `background-repeat` (phân cách bằng dấu phẩy ở mức ngoài). */
const tachLop = (s: string): string[] => s.split(/,(?![^(]*\))/).map((x) => x.trim());

/** Tầng có ảnh nền phủ vùng chữ (không phải dải đáy mỏng không lặp dọc) — lý do, hay null. */
export function anhPhuVungChu(t: TangNen): string | null {
  if (t.anh === 'none') return null;
  const co = tachLop(t.coAnh);
  const lap = tachLop(t.lapAnh);
  const soLop = tachLop(t.anh).length;
  for (let i = 0; i < soLop; i++) {
    const c = co[i % co.length] ?? 'auto';
    const l = lap[i % lap.length] ?? 'repeat';
    const cao = c.split(/\s+/)[1];
    const m = cao ? /^([\d.]+)px$/.exec(cao) : null;
    const lapDoc = l === 'repeat' || l === 'repeat-y' || l.split(/\s+/)[1] === 'repeat';
    if (!m || Number(m[1]) > DAI_DAY_TOI_DA_PX || lapDoc)
      return `${t.ten}: ảnh nền lớp ${i + 1} (size "${c}", repeat "${l}") phủ quá dải đáy ${DAI_DAY_TOI_DA_PX}px`;
  }
  return null;
}

/**
 * Màu hiệu lực khi vẽ `tren` (null = chỉ nền) ở đỉnh chuỗi: chồng từ trong ra ngoài, nhóm `opacity` của mỗi tầng nhân
 * độ phủ của cả cây con. Kết quả phải đục — phía sau `<html>` không có gì đo được.
 */
export function mauHieuLuc(chuoi: readonly TangNen[], tren: Rgba | null): Rgba {
  let dinh: Rgba = tren ?? [0, 0, 0, 0];
  for (let i = chuoi.length - 1; i >= 0; i--) {
    const t = chuoi[i]!;
    dinh = chong(dinh, docMau(t.nen));
    if (t.doMo < 1) dinh = [dinh[0], dinh[1], dinh[2], dinh[3] * t.doMo];
  }
  if (dinh[3] < 0.999)
    throw new Error(`tương phản: chuỗi nền tới <html> không đục (alpha ${dinh[3].toFixed(3)}) — không xác định được nền`);
  return dinh;
}

export interface KetQuaTuongPhan {
  readonly tiLe: number;
  readonly chu: Rgba;
  readonly nen: Rgba;
}

/** Tương phản hiệu lực của chữ (hay chữ gợi ý) trên nền của nó; ném khi phép đo không áp được. */
export function tinhTuongPhan(d: DuLieuChu, loai: 'chu' | 'goi-y'): KetQuaTuongPhan {
  const loi = [
    ...d.chuoi.map(anhPhuVungChu).filter((x): x is string => !!x),
    ...d.chuoi.flatMap((t) => t.hieuUng.map((h) => `${t.ten}: ${h}`)),
    ...d.chuoi.flatMap((t) => t.giaCoNen.map((g) => `${t.ten}${g}`)),
  ];
  if (loi.length) throw new Error(`tương phản: nền không phẳng — phép đo không áp được:\n  ${loi.join('\n  ')}`);
  if (loai === 'goi-y' && !d.coGoiY) throw new Error('tương phản: phần tử không có thuộc tính placeholder — không có chữ gợi ý để đo');
  const goc = docMau(loai === 'chu' ? d.chu : d.goiY);
  const chuGoc: Rgba = loai === 'goi-y' ? [goc[0], goc[1], goc[2], goc[3] * d.doMoGoiY] : goc;
  const nen = mauHieuLuc(d.chuoi, null);
  const chu = mauHieuLuc(d.chuoi, chuGoc);
  return { tiLe: tiLe(chu, nen), chu, nen };
}

export const inMau = (c: Rgba): string => `rgb(${c.slice(0, 3).map((v) => Math.round(v)).join(', ')})`;
