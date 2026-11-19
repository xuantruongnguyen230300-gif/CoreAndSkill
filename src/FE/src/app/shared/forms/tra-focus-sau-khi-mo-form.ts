/**
 * Design/Components/AuthCard.md §Accessibility, dòng *Focus sau khi gửi hỏng*. Khoá form lúc gửi
 * làm phần tử đang giữ focus mất focus (về `<body>`); sau khi mở khoá, trang trả focus lại.
 *
 * `focus()` thường — không đi qua cơ chế "ô tự đặt focus lúc mở màn" (fe-ui-conventions.md §6.5):
 * đây là trả focus, không phải mở màn.
 */

/** Phần tử đang giữ focus nếu nó nằm trong `goc`; không thì `null` (focus ở `<body>` hay ngoài vùng). */
export function phanTuDangFocus(goc: Node | null | undefined): HTMLElement | null {
  const dang = document.activeElement;
  return dang instanceof HTMLElement && dang !== document.body && !!goc?.contains(dang)
    ? dang
    : null;
}

/**
 * Trả focus về `truoc` nếu nó còn trong DOM và nhận focus được; ngược lại gọi `phuongAn` (ô đầu tiên
 * đang báo lỗi, không có thì ô đầu tiên của form — do trang cài). Gọi SAU lần render kế tiếp của
 * `moForm()`, khi ô đã hết `disabled` trên DOM.
 *
 * Lần gửi hỏng vì lỗi của lớp xuyên suốt thì tầng `core/` đã mở hộp thông báo lỗi — hộp chặn, giữ focus
 * (ADR-0142; Dialog.md). Lúc đó KHÔNG kéo focus ra sau hộp: chờ hộp đóng rồi mới trả, và chỉ trả khi focus đang
 * bỏ trống (`<body>`) — người dùng đóng hộp là về đúng ô đang gõ, nội dung gõ dở còn nguyên. Hộp mở lúc focus ở
 * `<body>` (ô đang khoá) nên tự nó không có chỗ nào để trả về.
 */
export function traFocus(truoc: HTMLElement | null, phuongAn: () => void): void {
  const hop = hopChanDangMo(truoc);
  if (hop) {
    choHopDong(hop, () => {
      const dang = document.activeElement;
      if (dang === null || dang === document.body) traFocusNgay(truoc, phuongAn);
    });
    return;
  }
  traFocusNgay(truoc, phuongAn);
}

/** Hộp chặn (`aria-modal="true"`) trên cùng đang mở mà không chứa `truoc`; `null` khi không có. */
function hopChanDangMo(truoc: HTMLElement | null): HTMLElement | null {
  const cacHop = document.querySelectorAll<HTMLElement>('[aria-modal="true"]');
  const tren = cacHop.item(cacHop.length - 1);
  return tren !== null && !(truoc !== null && tren.contains(truoc)) ? tren : null;
}

/** Gọi `xong` một lần, ngay sau khi `hop` rời DOM. */
function choHopDong(hop: HTMLElement, xong: () => void): void {
  const quanSat = new MutationObserver(() => {
    if (hop.isConnected) return;
    quanSat.disconnect();
    xong();
  });
  quanSat.observe(document.body, { childList: true, subtree: true });
}

function traFocusNgay(truoc: HTMLElement | null, phuongAn: () => void): void {
  const conNhanDuoc =
    truoc !== null &&
    truoc.isConnected &&
    !(truoc as HTMLElement & { disabled?: boolean }).disabled &&
    truoc.checkVisibility();
  if (conNhanDuoc) {
    truoc.focus();
    if (document.activeElement === truoc) return;
  }
  phuongAn();
}
