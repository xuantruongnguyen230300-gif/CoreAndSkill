import type { ConnectedPosition, OverlayRef } from '@angular/cdk/overlay';
import { type AnimationCallbackEvent, type Injector, afterNextRender, signal } from '@angular/core';

/**
 * Chiều ra của lớp nổi (DESIGN.md §7 *Lớp nổi neo*, *Không bắt người dùng chờ*; ADR-0173 quyết định 4). Hai đường, chọn
 * theo cách CDK đóng — không theo sở thích:
 *
 * 1. `chieuRaLopNoi` — lớp nổi CDK đóng bằng `detach()` (menu, ô chọn, popover, bảng lọc): gắn vào `animate.leave` của
 *    `@angular/core` ở dạng hàm; Angular giữ phần tử tới khi hàm báo xong. KHÔNG phải bộ chạy hoạt ảnh của Angular (F64):
 *    không gói `@angular/animations`, không provider.
 * 2. `ChieuRaHopThoai` — lớp nổi mở bằng CDK Dialog (hộp thoại, bảng chọn ngày): `DialogRef.close()` gọi `dispose()` gỡ
 *    host ngay nên `animate.leave` không giữ được gì. Một điểm chặn duy nhất — bọc `closePredicate` — gắn lớp đang ra,
 *    `inert`, trả focus; hết hoạt cảnh mới đóng thật với kết quả cũ.
 *
 * Cả hai chạy bằng hoạt cảnh CSS và thời lượng đã tính, nên khối giảm chuyển động toàn cục (F63) phủ được chúng. Dấu
 * `data-core-fade` trên phần tử có nhánh mờ thiết kế sẵn đưa phần tử đó ra khỏi khối: nó đọc token đã đổi giá trị lúc giảm
 * chuyển động (mờ 100 ms, không phóng, không trượt).
 */

/** Dấu "đang ra" — CSS của từng lớp nổi đọc nó để chạy keyframe ra. */
export const DANG_RA = 'data-ra';
/** Dấu nhánh mờ thiết kế sẵn của ADR-0173 quyết định 6 (ra khỏi khối giảm chuyển động F63). */
export const DAU_MO_SAN = 'data-core-fade';

/**
 * Lớp CSS ghi phía neo mà CDK đã chọn (`panelClass` của vị trí): lớp nổi nằm dưới phần tử gọi trượt xuống, nằm trên thì
 * trượt lên (DESIGN.md §7). Phần tử nổi đọc `--core-lop-noi-huong` thừa kế từ pane.
 */
export const PHIA_DUOI = 'core-lop-noi--duoi';
export const PHIA_TREN = 'core-lop-noi--tren';

/**
 * Gắn lớp phía neo vào `panelClass` của từng vị trí theo `overlayY`: `top` (panel dưới phần tử gọi) → `PHIA_DUOI`,
 * `bottom` (panel trên) → `PHIA_TREN`. CDK ghi lớp của vị trí đang áp lên pane — kể cả khi lật — nên hướng trượt luôn
 * theo phía thật. Giữ nguyên `panelClass` đã có của vị trí.
 */
export function themPhia(viTri: readonly ConnectedPosition[]): ConnectedPosition[] {
  return viTri.map((v) => {
    const phia = v.overlayY === 'top' ? PHIA_DUOI : v.overlayY === 'bottom' ? PHIA_TREN : null;
    if (!phia) return v;
    const cu =
      v.panelClass === undefined ? [] : Array.isArray(v.panelClass) ? v.panelClass : [v.panelClass];
    return { ...v, panelClass: [...cu, phia] };
  });
}

/** Dự phòng khi không sự kiện nào bắn (tab ẩn): lớn hơn trần 350 ms của một chuyển động (§7). */
const HAN_CHO_MS = 1000;

/** Hoạt cảnh chiều ra của lớp nổi — keyframe đặt tên kết thúc bằng `-ra` (dialog.scss, `_lop-noi-neo.scss`). */
function laChieuRa(a: Animation): boolean {
  if (!(a instanceof CSSAnimation) || !a.animationName.endsWith('-ra')) return false;
  return a.effect?.getComputedTiming().iterations !== Number.POSITIVE_INFINITY;
}

/** Phần tử đang ra → hàm đóng ngay. Mở lại lúc bản cũ còn ra thì gọi (`goBanDangRa`). */
const dangRa = new WeakMap<Element, () => void>();

/**
 * Giữ khoảng cách tới phần tử neo (lề của panel) ở giá trị đang áp. CDK `detach()` xoá lớp phía (`panelClass` của vị trí)
 * khỏi pane ngay, nên lề viết theo lớp đó biến mất đúng lúc chiều ra bắt đầu và panel nhảy một nhịp. Gọi TRƯỚC `detach()`.
 */
export function giuKheCach(panel: HTMLElement | null | undefined): void {
  if (!panel) return;
  const kieu = getComputedStyle(panel);
  panel.style.marginBlock = `${kieu.marginBlockStart} ${kieu.marginBlockEnd}`;
  panel.style.marginInline = `${kieu.marginInlineStart} ${kieu.marginInlineEnd}`;
}

/**
 * Hàm cho `(animate.leave)` của phần tử gốc của nội dung lớp nổi đóng bằng `detach()`. Phần tử mang `inert` — không nhận
 * chuột, không nhận focus, ra khỏi cây trợ năng — rồi chạy keyframe ra do CSS của nó khai; xong thì báo cho Angular gỡ.
 * Không hoạt cảnh nào chạy (không có CSS, thời lượng 0) thì báo xong ngay.
 */
export function chieuRaLopNoi(event: AnimationCallbackEvent): void {
  const el = event.target as HTMLElement;
  el.setAttribute('inert', '');
  el.setAttribute(DANG_RA, '');

  let xong = false;
  // Hàm dạng này của Angular nghe `animationend` MỘT lần trên chính phần tử, kể cả sự kiện nổi lên từ phần tử con: một
  // hoạt cảnh con kết thúc giữa chừng sẽ gỡ lớp ra sớm. Chặn sự kiện của phần tử con ở pha bắt.
  const chan = (e: Event): void => {
    if (e.target !== el) e.stopPropagation();
  };
  el.addEventListener('animationend', chan, true);
  const hoanTat = (): void => {
    if (xong) return;
    xong = true;
    clearTimeout(hen);
    el.removeEventListener('animationend', chan, true);
    dangRa.delete(el);
    event.animationComplete();
    // Gỡ ngay, không đợi vi tác vụ của Angular: lớp mở lại ngay sau đó không được thấy hai bản cùng lúc.
    el.remove();
  };
  const hen = setTimeout(hoanTat, HAN_CHO_MS);
  dangRa.set(el, hoanTat);

  // `getAnimations()` buộc tính lại style, nên thấy hoạt cảnh vừa được dấu `data-ra` khởi động.
  // Phần tử chủ có thể không tự vẽ (`display: contents`): hoạt cảnh nằm ở phần tử con, nên tìm cả cây con.
  const hoat = el.getAnimations({ subtree: true }).filter(laChieuRa);
  if (!hoat.length) {
    hoanTat();
    return;
  }
  void Promise.allSettled(hoat.map((a) => a.finished)).then(hoanTat);
}

/**
 * Lớp nổi vừa mở lại trong lúc bản cũ còn đang ra: gỡ bản cũ ngay — một lớp nổi neo một lúc (§7). `vung` là pane (hay
 * phần tử chứa) của lớp nổi; gọi TRƯỚC khi gắn nội dung mới.
 */
export function goBanDangRa(vung: ParentNode | null | undefined): void {
  if (!vung) return;
  for (const el of Array.from(vung.querySelectorAll(`[${DANG_RA}]`))) {
    const xong = dangRa.get(el);
    if (xong) xong();
    else el.remove();
  }
}

/** Phần của `DialogRef` mà chiều ra cần — không phụ thuộc kiểu kết quả và kiểu nội dung. */
export interface HopThoaiCdk {
  readonly overlayRef: OverlayRef;
  close(ketQua?: unknown): void;
}

export interface TuyChonChieuRaHopThoai {
  /** Đóng cưỡng bức (chủ bị huỷ, đóng hết khi điều hướng): đóng ngay, không chiều ra. */
  cuongBuc?: () => boolean;
  /** Phần tử giữ focus lúc mở — nơi trả focus ngay khi lệnh đóng chạy. */
  opener?: HTMLElement | null;
  /** Chạy ngay khi chiều ra bắt đầu: gỡ lớp khỏi chồng, mở khoá lớp bên dưới. */
  khiBatDauRa?: () => void;
}

/**
 * Điểm chặn duy nhất của chiều ra CDK Dialog (ADR-0173 quyết định 4.2), cùng cách Angular Material dựng hộp thoại trên
 * CDK Dialog: lần gọi đóng đầu đã qua câu hỏi đóng thì gắn dấu đang ra, `inert` lên pane và nền che, trả focus; hết hoạt
 * cảnh dài nhất thì gọi đóng thật với kết quả cũ. Logic chờ không chép vào từng component.
 *
 * Cách dùng: `closePredicate: chieuRa.boc(hoi)` trong cấu hình mở, rồi `chieuRa.gan(ref)` ngay sau khi mở. Hộp mở bằng
 * `Dialog.open` trực tiếp mà không qua đây thì chiều ra mất lặng lẽ (không lỗi nào báo).
 */
export class ChieuRaHopThoai {
  private ref: HopThoaiCdk | null = null;
  private dangRa = false;
  private daDong = false;
  private choDongThat = false;
  private boQuaHoi = false;
  private ketQuaCho: unknown;
  private hen: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly tuyChon: TuyChonChieuRaHopThoai = {}) {}

  /** Bọc câu hỏi đóng; `hoi` trả `false` thì lớp ở lại, như không có chiều ra. */
  boc(hoi: (ketQua: unknown) => boolean = () => true): (ketQua: unknown) => boolean {
    return (ketQua) => {
      if (this.choDongThat || this.tuyChon.cuongBuc?.()) return true;
      // Đã đang ra: lần đóng thứ hai (Escape, nút Đóng bấm lại) không làm gì.
      if (this.dangRa) return false;
      if (!this.boQuaHoi && !hoi(ketQua)) return false;
      return !this.batDauRa(ketQua);
    };
  }

  /** Gọi ngay sau khi mở: ghi dấu nhánh mờ thiết kế sẵn lên khung và nền che (CDK dựng chúng, không có móc khác). */
  gan(ref: HopThoaiCdk): void {
    this.ref = ref;
    ref.overlayRef.overlayElement
      ?.querySelector('.cdk-dialog-container')
      ?.setAttribute(DAU_MO_SAN, '');
    ref.overlayRef.backdropElement?.setAttribute(DAU_MO_SAN, '');
  }

  /**
   * Đóng KHÔNG hỏi câu hỏi đóng (`canDismiss`, `dirty`…) nhưng vẫn chạy chiều ra — đường của nơi dùng đặt `open = false`
   * sau khi đã lưu: việc đóng đã quyết, chỉ còn hoạt cảnh. Đóng cưỡng bức thật vẫn qua `cuongBuc`, gỡ ngay.
   */
  dongCoChieuRa(): void {
    this.boQuaHoi = true;
    try {
      this.ref?.close();
    } finally {
      this.boQuaHoi = false;
    }
  }

  /** Lớp đang ra thì đóng thật ngay — mở lại hay chủ bị huỷ lúc bản cũ còn ra. */
  gapRut(): void {
    if (this.dangRa) this.dongThat(this.ketQuaCho);
  }

  private batDauRa(ketQua: unknown): boolean {
    const ref = this.ref;
    const pane = ref?.overlayRef.overlayElement;
    if (!ref || !pane) return false;
    const nen = ref.overlayRef.backdropElement;
    for (const el of [pane, nen]) {
      el?.setAttribute('inert', '');
      el?.setAttribute(DANG_RA, '');
    }
    this.tuyChon.khiBatDauRa?.();
    this.traFocus(pane);

    const hoat = [...pane.getAnimations({ subtree: true }), ...(nen?.getAnimations() ?? [])].filter(
      laChieuRa,
    );
    if (!hoat.length) return false;

    this.dangRa = true;
    this.ketQuaCho = ketQua;
    this.hen = setTimeout(() => this.dongThat(ketQua), HAN_CHO_MS);
    void Promise.allSettled(hoat.map((a) => a.finished)).then(() => this.dongThat(ketQua));
    return true;
  }

  private dongThat(ketQua: unknown): void {
    if (this.daDong) return;
    this.daDong = true;
    clearTimeout(this.hen);
    this.choDongThat = true;
    try {
      this.ref?.close(ketQua);
    } finally {
      this.choDongThat = false;
    }
  }

  /**
   * Trả focus về nơi đã mở NGAY, không đợi chiều ra. Focus còn nằm trong pane vừa `inert` (trình duyệt chỉ bỏ nó ra thân
   * trang ở lần vẽ kế) hay đã ở thân trang thì mới trả; focus đã chuyển sang chỗ khác thì giữ nguyên.
   */
  private traFocus(pane: HTMLElement): void {
    const dangGiu = document.activeElement;
    if (dangGiu && dangGiu !== document.body && !pane.contains(dangGiu)) return;
    const opener = this.tuyChon.opener;
    if (opener?.isConnected) opener.focus({ preventScroll: true });
  }
}

/** `transition-duration` + `transition-delay` lớn nhất của phần tử > 0 (đọc giá trị đã tính). */
function coChuyenTiep(el: HTMLElement): boolean {
  const kieu = getComputedStyle(el);
  const ms = (v: string): number[] =>
    v.split(',').map((x) => (x.includes('ms') ? parseFloat(x) : parseFloat(x) * 1000) || 0);
  const dai = ms(kieu.transitionDuration);
  const tre = ms(kieu.transitionDelay);
  return dai.some((d, i) => d + (tre[i % tre.length] ?? 0) > 0);
}

/**
 * Vùng mở rộng (DESIGN.md §7 hàng *Mở rộng*): `grid-template-rows` 0fr ↔ 1fr, nội dung mờ và trượt. Vùng có `hidden` khi thu
 * xong; trong lúc thu mang `inert`. Khuôn của template: một phần tử lưới mang `[hidden]="!vung.hien()"`,
 * `[attr.data-open]="vung.mo() || null"`, `[attr.inert]="vung.mo() ? null : ''"`,
 * `(transitionend)="vung.khiChuyenXong($event)"`; nút bấm gọi `vung.toggle(phanTuLuoi)`.
 */
export class VungMoRong {
  /** Đích: `aria-expanded` của nút. */
  readonly dich = signal(false);
  /** Vùng có trong bố cục (không `hidden`). */
  readonly hien = signal(false);
  /** Dấu `data-open` — trạng thái CSS của hoạt cảnh. */
  readonly mo = signal(false);
  private hen: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly injector: Injector) {}

  toggle(vung: HTMLElement): void {
    clearTimeout(this.hen);
    if (this.dich()) {
      this.dich.set(false);
      this.mo.set(false);
      // Thời lượng hiệu lực 0 (vai `expand` tắt, hay giảm chuyển động): `transitionend` không bao giờ bắn — ẩn ngay.
      if (!coChuyenTiep(vung)) {
        this.xongThu();
        return;
      }
      this.hen = setTimeout(() => this.xongThu(), HAN_CHO_MS);
      return;
    }
    this.dich.set(true);
    this.hien.set(true);
    // Vùng phải được vẽ ở 0fr một lần trước khi sang 1fr, không thì không có chuyển tiếp: đọc `offsetHeight` buộc tính
    // style ở trạng thái thu rồi mới bật `data-open`.
    afterNextRender(
      () => {
        void vung.offsetHeight;
        this.mo.set(true);
      },
      { injector: this.injector },
    );
  }

  khiChuyenXong(event: TransitionEvent): void {
    if (event.target !== event.currentTarget || event.propertyName !== 'grid-template-rows') return;
    this.xongThu();
  }

  private xongThu(): void {
    if (!this.dich()) this.hien.set(false);
  }
}
