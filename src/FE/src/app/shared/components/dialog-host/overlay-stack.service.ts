import { Dialog, type DialogConfig as CdkDialogConfig, type DialogRef } from '@angular/cdk/dialog';
import type { ComponentType, OverlayRef } from '@angular/cdk/overlay';
import { DOCUMENT } from '@angular/common';
import {
  type DestroyRef,
  Injectable,
  Injector,
  type TemplateRef,
  afterNextRender,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
} from '@angular/router';

import { ChieuRaHopThoai } from '../chuyen-dong-lop-noi';

/** `first-field` là mặc định của Core; `first-tabbable` rơi vào nút Đóng; chuỗi khác là selector. */
export type InitialFocus =
  'first-field' | 'first-tabbable' | 'container' | (string & Record<never, never>);

export interface OverlayOptions {
  initialFocus: InitialFocus;
  /** Đặt focus cho `initialFocus = 'first-field'`; nhận `.cdk-dialog-container` của lớp. */
  focusFirstField: (container: HTMLElement) => void;
  /** Hỏi trên mọi đường đóng không kèm kết quả. `false` giữ lớp ở lại. Mặc định cho đóng. */
  canClose?: () => boolean;
  /** Lượt điều hướng hoàn tất VÀ đổi path thì gỡ lớp (đổi query/fragment thì không). `false` cho hộp xác nhận. */
  closeOnNavigation: boolean;
  /** Chủ bị huỷ thì lớp gỡ ngay, bỏ qua `canClose` và `disableClose`. */
  destroyRef?: DestroyRef;
  /**
   * Bấm nền có là đường đóng không. `false` cho hộp thoại — nền che chỉ che, không đóng
   * (Dialog.md mục *Hành vi khi người dùng đóng*); bấm nền khi đó không làm gì, không hỏi `canClose`. Mặc định `true`.
   */
  bamNenDong?: boolean;
}

/** Phần đường dẫn của một URL: bỏ `?query` và `#fragment`, giữ matrix param (thuộc path). */
function duongCua(url: string): string {
  const i = url.search(/[?#]/);
  return i === -1 ? url : url.slice(0, i);
}

/** Phần của `DialogRef` mà chồng cần — không phụ thuộc kiểu kết quả và kiểu nội dung. */
export interface OverlayHandle {
  readonly overlayRef: OverlayRef;
  close(): void;
}

interface Entry {
  readonly ref: OverlayHandle;
  readonly closeOnNavigation: boolean;
  /** Phần tử giữ focus lúc mở — nơi trả focus về khi đóng. */
  readonly opener: HTMLElement | null;
  readonly chieuRa: ChieuRaHopThoai;
  /** Đã gỡ khỏi chồng (lúc chiều ra bắt đầu hay lúc đóng thật) — `khiDong` chạy đúng một lần. */
  daDong: boolean;
}

/**
 * Chồng lớp nổi của `DialogService`, dựng trên `@angular/cdk/dialog`:
 *
 * - **Một chồng lớp nổi.** Lớp mở sau nằm trên (top layer của CDK); lớp bên dưới mang `inert`, và lớp
 *   trên cùng là lớp duy nhất nhận Escape (bộ phát phím của CDK chỉ giao cho lớp trên cùng).
 * - **Vòng đời.** `closeOnNavigation` của CDK đóng lúc bấm Back, trước khi guard kịp hỏi, nên tắt đi;
 *   thay bằng: gỡ khi lượt điều hướng hoàn tất mà path đổi (chỉ lớp đã mở TRƯỚC lượt đó), và khi chủ bị huỷ.
 * - **Trả focus.** CDK trả về phần tử đã mở; phần còn lại là đường lui về lớp bên dưới và về `main`.
 * - **Chiều ra.** Điểm chặn duy nhất của Core cho CDK Dialog (ADR-0173 qđ 4.2): `ChieuRaHopThoai` bọc `closePredicate` —
 *   lần đóng đầu đã qua `canClose` thì lớp mang `inert`, rời chồng, trả focus, rồi chạy chiều ra và đóng thật với kết
 *   quả cũ. Đóng cưỡng bức (`forceClose`) gỡ ngay.
 */
@Injectable({ providedIn: 'root' })
export class OverlayStackService {
  private readonly dialog = inject(Dialog);
  private readonly injector = inject(Injector);
  private readonly doc = inject(DOCUMENT);
  private chong: Entry[] = [];
  private truocDieuHuong: Entry[] = [];
  /** Lớp đang bị đóng cưỡng bức: `closePredicate` cho qua. */
  private readonly cuongBuc = new Set<OverlayHandle>();

  constructor() {
    const router = inject(Router);
    // Đường dẫn của màn đang hiển thị. So bằng chuỗi cắt bỏ `?…#…` thay vì dựng `UrlTree`: `NavigationEnd`
    // đã mang URL chuẩn hoá sau redirect nên chỉ cần phần trước `?`/`#`, và đọc ra ngay ý định "chỉ path".
    let duongHienTai = duongCua(router.url);
    router.events.pipe(takeUntilDestroyed()).subscribe((su) => {
      if (su instanceof NavigationStart) {
        this.truocDieuHuong = this.chong.filter((e) => e.closeOnNavigation);
      } else if (su instanceof NavigationEnd) {
        const dongDuoc = this.truocDieuHuong;
        this.truocDieuHuong = [];
        const duongMoi = duongCua(su.urlAfterRedirects);
        // Đổi query param hay fragment (lọc, sắp xếp, phân trang trên URL) vẫn là MỘT màn: lớp ở lại.
        // Chỉ đổi path mới là rời màn — gồm cả Back về màn khác, nên không sót lớp phủ.
        const doiPath = duongMoi !== duongHienTai;
        duongHienTai = duongMoi;
        if (!doiPath) return;
        for (const e of dongDuoc) if (this.chong.includes(e)) this.forceClose(e.ref);
      } else if (su instanceof NavigationCancel || su instanceof NavigationError) {
        this.truocDieuHuong = [];
      }
    });
  }

  open<R, D, C>(
    noiDung: ComponentType<C> | TemplateRef<C>,
    cauHinh: CdkDialogConfig<D, DialogRef<R, C>>,
    tuyChon: OverlayOptions,
  ): DialogRef<R, C> {
    const opener = this.doc.activeElement instanceof HTMLElement ? this.doc.activeElement : null;
    const { initialFocus } = tuyChon;
    // Bấm nền: CDK gọi `closePredicate` không kèm biết nguồn. Cờ bật ở pha bắt (chạy trước bộ nghe của CDK trên
    // cùng phần tử nền) và tắt ở pha nổi (chạy sau nó) — giữa hai lúc đó lời hỏi đóng là của cú bấm nền.
    let dangBamNen = false;
    const chieuRa = new ChieuRaHopThoai({
      opener,
      cuongBuc: () => this.cuongBuc.has(ref),
      // Rời chồng, mở khoá lớp dưới, trả focus NGAY lúc lệnh đóng chạy — không đợi chiều ra (DESIGN.md §7).
      khiBatDauRa: () => this.khiDong(entry),
    });
    const ref: DialogRef<R, C> = this.dialog.open<R, D, C>(noiDung, {
      ...cauHinh,
      closeOnNavigation: false,
      restoreFocus: true,
      autoFocus:
        initialFocus === 'first-field' || initialFocus === 'container' ? 'dialog' : initialFocus,
      // Kết quả khác `undefined` là chủ ý đóng (ví dụ nút Lưu) nên không hỏi; chỉ Escape, nền, nút Đóng
      // và `ref.close()` trần đi qua `canClose`.
      closePredicate: chieuRa.boc(
        (ketQua) =>
          ketQua !== undefined ||
          (!(dangBamNen && tuyChon.bamNenDong === false) && (tuyChon.canClose?.() ?? true)),
      ),
    });
    chieuRa.gan(ref);
    const nen = ref.overlayRef.backdropElement;
    if (nen && tuyChon.bamNenDong === false) {
      nen.addEventListener('click', () => (dangBamNen = true), { capture: true });
      nen.addEventListener('click', () => (dangBamNen = false));
    }
    const entry: Entry = {
      ref,
      closeOnNavigation: tuyChon.closeOnNavigation,
      opener,
      chieuRa,
      daDong: false,
    };
    // Gắn dấu để harness tìm được nền của đúng lớp này (nền nằm ngoài cây của hộp).
    ref.overlayRef.backdropElement?.setAttribute('data-lop-noi', ref.id);
    this.chong.at(-1)?.ref.overlayRef.hostElement.setAttribute('inert', '');
    this.chong.push(entry);
    ref.closed.subscribe(() => this.khiDong(entry));

    const { destroyRef } = tuyChon;
    if (destroyRef) {
      const huyDangKy = destroyRef.onDestroy(() => this.forceClose(entry.ref));
      ref.closed.subscribe(() => huyDangKy());
    }
    if (initialFocus === 'first-field') {
      afterNextRender(
        () => {
          const goc =
            ref.overlayRef.overlayElement?.querySelector<HTMLElement>('.cdk-dialog-container');
          if (goc) tuyChon.focusFirstField(goc);
        },
        { injector: this.injector },
      );
    }
    return ref;
  }

  /**
   * Đóng bỏ qua `closePredicate` và `disableClose`. Chỉ `closed` của chính lớp phát ra. Lớp gỡ tức thì, không chiều ra
   * (DESIGN.md §7 *Không bắt người dùng chờ*) — điều hướng, chủ bị huỷ và `open = false` của nơi dùng như nhau.
   */
  forceClose(ref: OverlayHandle): void {
    this.cuongBuc.add(ref);
    try {
      ref.close();
    } finally {
      this.cuongBuc.delete(ref);
    }
  }

  /**
   * Đóng KHÔNG qua `canClose` (nơi dùng đã quyết đóng — ví dụ `open = false` sau khi lưu) nhưng vẫn có chiều ra: lớp rời
   * chồng, mang `inert`, trả focus ngay, chạy chiều ra rồi mới đóng thật. Chỉ `closed` của chính lớp phát ra. Khác
   * `forceClose` — đóng cưỡng bức (chủ bị huỷ, điều hướng) gỡ ngay.
   */
  closeAnimated(ref: OverlayHandle): void {
    const entry = this.chong.find((e) => e.ref === ref);
    if (entry) entry.chieuRa.dongCoChieuRa();
  }

  private khiDong(entry: Entry): void {
    if (entry.daDong) return;
    entry.daDong = true;
    this.chong = this.chong.filter((e) => e !== entry);
    const tren = this.chong.at(-1);
    tren?.ref.overlayRef.hostElement.removeAttribute('inert');
    this.traFocus(entry.opener, tren !== undefined, entry.ref.overlayRef.overlayElement);
  }

  /**
   * CDK đã trả focus về phần tử đã mở nếu nó làm được. Còn lại là hai ca nó bỏ rơi: phần tử mở nằm trong
   * lớp bên dưới (lúc đó còn `inert` nên `focus()` của CDK không ăn), và phần tử mở đã rời DOM.
   */
  private traFocus(
    opener: HTMLElement | null,
    conLopDuoi: boolean,
    pane: HTMLElement | null,
  ): void {
    const dangGiu = this.doc.activeElement;
    // Focus còn trong pane vừa `inert` (trình duyệt chỉ bỏ nó ra thân trang ở lần vẽ kế) coi như không còn chỗ đứng.
    if (dangGiu && dangGiu !== this.doc.body && !pane?.contains(dangGiu)) return;
    if (opener?.isConnected) {
      opener.focus({ preventScroll: true });
      return;
    }
    if (conLopDuoi) return;
    const main = this.doc.querySelector<HTMLElement>('main');
    if (!main) return;
    if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
    main.focus({ preventScroll: true });
  }
}
