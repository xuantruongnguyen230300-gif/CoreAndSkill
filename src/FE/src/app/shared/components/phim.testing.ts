/**
 * Phím tự phát cho spec (luật F66: spec dưới `src/FE/src` không dùng browser mode của Vitest, nên không có bàn phím thật).
 * Chỉ dùng cho phím mà component TỰ NGHE bằng bộ lắng `keydown` (Escape, Enter, mũi tên, Alt+↓…). Phím mà trình duyệt tự
 * xử lý — `Tab` đổi focus, `:focus-visible`, Enter kích hoạt liên kết, `:hover` — sự kiện tự phát không làm được: đo ở
 * lưới Playwright dưới `src/FE/e2e/`. Không vào bundle ứng dụng — chỉ spec import.
 */

/**
 * `keyCode` của phím — CDK (`CdkMenuTrigger`, `CdkMenuItem`, `OverlayKeyboardDispatcher`) so `keyCode`, không so `key`.
 * Không thêm phím ở đây trừ khi có ca dùng nó.
 */
const MA_PHIM: Readonly<Record<string, number>> = {
  Enter: 13,
  Escape: 27,
  ' ': 32,
  ArrowUp: 38,
  ArrowDown: 40,
};

export interface TuyChonPhim {
  /** Giá trị `code` (vị trí phím); mặc định để trống. */
  readonly code?: string;
  readonly alt?: boolean;
}

/**
 * Bắn một `keydown` nổi bọt, huỷ được, vào `dich` (mặc định phần tử đang focus, hoặc `<body>`), rồi trả về chính sự kiện
 * để ca đọc `defaultPrevented`. Sự kiện này `isTrusted === false`: nơi nào code (CDK) rẽ nhánh theo `isTrusted` thì
 * nhánh đó là nhánh của sự kiện tự phát, không phải của bàn phím thật.
 */
export function guiPhim(
  key: string,
  tuyChon: TuyChonPhim = {},
  dich: EventTarget = document.activeElement ?? document.body,
): KeyboardEvent {
  const keyCode = MA_PHIM[key];
  if (keyCode === undefined) throw new Error(`guiPhim: chưa khai keyCode cho phím "${key}"`);
  const phim = new KeyboardEvent('keydown', {
    key,
    code: tuyChon.code ?? '',
    altKey: tuyChon.alt ?? false,
    bubbles: true,
    cancelable: true,
  });
  // Trình duyệt không nhận `keyCode` ở hàm dựng thì trả 0; đặt lại để CDK đọc được.
  if (phim.keyCode !== keyCode) Object.defineProperty(phim, 'keyCode', { get: () => keyCode });
  dich.dispatchEvent(phim);
  return phim;
}
