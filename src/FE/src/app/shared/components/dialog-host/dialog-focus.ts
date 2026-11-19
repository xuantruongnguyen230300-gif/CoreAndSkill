import { datFocusLucMo } from '../../forms/focus-luc-mo';

/** Ô nhập nhận được chữ: không `disabled`, không `hidden`, không `readonly`. */
const O_NHAP = ':is(input, select, textarea):not([disabled]):not([type="hidden"]):not([readonly])';
/** Phần tử tương tác đầu tiên khi vùng không có ô nhập. `aria-disabled` vẫn nhận focus nên vẫn tính. */
const TUONG_TAC = 'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';

function nhinThay(phanTu: HTMLElement): boolean {
  return !phanTu.closest('[hidden]') && (phanTu.checkVisibility?.() ?? true);
}

/** Phần tử đầu tiên khớp `chon` trong lần lượt các `vung`, bỏ qua phần tử không nhìn thấy. */
export function timPhanTu(vung: readonly HTMLElement[], chon: string): HTMLElement | null {
  for (const v of vung) {
    for (const phanTu of v.querySelectorAll<HTMLElement>(chon)) {
      if (nhinThay(phanTu)) return phanTu;
    }
  }
  return null;
}

/**
 * Dialog.md, mục *Accessibility*, hàng *Focus lúc mở — hộp thoại*: ô nhập đầu tiên của thân rồi chân;
 * không có ô thì phần tử tương tác đầu của thân và chân; không có nữa thì chính hộp. KHÔNG bao giờ nút Đóng
 * — nút đó nằm ở đầu hộp, ngoài hai vùng được quét. Đặt qua `datFocusLucMo` để ô không bị tính là đã chạm.
 */
export function datFocusDauHop(goc: HTMLElement): void {
  const vung = [...goc.querySelectorAll<HTMLElement>('.core-dialog__body, .core-dialog__footer')];
  const dich = timPhanTu(vung, O_NHAP) ?? timPhanTu(vung, TUONG_TAC);
  if (dich) {
    datFocusLucMo(dich);
  } else {
    // CDK đã đặt focus lên chính hộp (`tabindex="-1"` có sẵn); gọi lại để chắc khi nội dung vừa đổi.
    goc.focus();
  }
}
