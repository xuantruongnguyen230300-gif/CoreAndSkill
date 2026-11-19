/**
 * Phần mã thuần của chế độ ủy quyền của `coreTooltip` (Design/Components/Tooltip.md, `coreTooltipDelegate`): một lời
 * chú dùng chung cho cả thân bảng thay vì gắn chỉ thị lên từng ô.
 */

/** Phần tử khớp bộ chọn, tính từ đích của sự kiện, và nằm TRONG vùng chứa (không lấy tổ tiên của vùng chứa). */
export function timODuocUyQuyen(
  dich: EventTarget | null,
  vung: HTMLElement,
  boChon: string,
): HTMLElement | null {
  if (!(dich instanceof Element)) return null;
  const o = dich.closest<HTMLElement>(boChon);
  return o && vung.contains(o) && o !== vung ? o : null;
}

function biCatMotPhanTu(el: HTMLElement): boolean {
  return el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight;
}

/**
 * Ô bị cắt: chính nó, hay một phần tử con trực tiếp (ô bảng thường bọc chữ trong một phần tử cắt dòng), có nội dung
 * rộng hay cao hơn khung. Chỉ lúc đó lời chú mới thêm thông tin — chữ đã hiện đủ thì không hiện lời chú lặp lại.
 */
export function biCat(el: HTMLElement): boolean {
  return (
    biCatMotPhanTu(el) ||
    [...el.children].some((c) => c instanceof HTMLElement && biCatMotPhanTu(c))
  );
}

/** Chữ của lời chú: nội dung chữ của ô, gộp khoảng trắng. */
export function chuCuaO(el: HTMLElement): string {
  return (el.textContent ?? '').replace(/\s+/g, ' ').trim();
}

/** Giá trị `--core-motion-delay-tooltip` (mili-giây) đọc từ `:root`; không đọc được thì dùng `lui`. */
export function doTreHienLoiChu(lui: number): number {
  if (typeof document === 'undefined') return lui;
  const chuoi = getComputedStyle(document.documentElement)
    .getPropertyValue('--core-motion-delay-tooltip')
    .trim();
  const so = parseFloat(chuoi);
  if (Number.isNaN(so)) return lui;
  return chuoi.endsWith('ms') ? so : chuoi.endsWith('s') ? so * 1000 : lui;
}
