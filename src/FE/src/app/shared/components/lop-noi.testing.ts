/**
 * Chủ thử cho ca "control nằm TRONG lớp nổi" (hộp thoại, popover, menu, panel — DESIGN.md §2 hàng *Control … trên lớp
 * nổi*). Mọi lớp nổi đi qua CDK nên là con của `.cdk-overlay-container`; control đọc bậc `-raised` khi đứng trong vùng
 * chứa đó. Không vào bundle ứng dụng — chỉ spec import.
 */

/** Bọc `goc` vào một vùng chứa lớp nổi giả (đủ lớp CSS để control nhận ra) và trả về vùng chứa. */
export function datVaoLopNoi(goc: HTMLElement): HTMLElement {
  const vung = document.createElement('div');
  vung.className = 'cdk-overlay-container';
  // CDK đặt `position: fixed`, `pointer-events: none` cho vùng chứa thật; ca đo cần rê chuột được.
  vung.style.cssText = 'position: static; pointer-events: auto; inline-size: 30rem;';
  goc.parentElement?.insertBefore(vung, goc);
  vung.appendChild(goc);
  return vung;
}

/** Bật theme tối trên `<html>`; trả hàm trả về như cũ. */
export function batTheme(theme: 'dark' | 'light'): () => void {
  const html = document.documentElement;
  const cu = html.getAttribute('data-core-color');
  html.setAttribute('data-core-color', theme);
  return () =>
    cu === null
      ? html.removeAttribute('data-core-color')
      : html.setAttribute('data-core-color', cu);
}
