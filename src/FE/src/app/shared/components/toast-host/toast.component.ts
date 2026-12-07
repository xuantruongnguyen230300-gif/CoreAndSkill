import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterRenderEffect,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';

import { toSignal } from '@angular/core/rxjs-interop';
import { TranslateService } from '@ngx-translate/core';

import { thoiGianHienMs } from '../../../core/toast/toast-thoi-gian';
import type { ToastItem, ToastTone } from '../../../core/toast/toast.model';
import { CoreButton } from '../button/public-api';
import { CoreIcon } from '../icon/public-api';
import { type NguonGiu, ToastDongHo } from './toast-dong-ho';
import { ToastDonCho, msLonNhat } from './toast-don-cho';

/** Lý do một toast rời đi, do component quyết: hết giờ, hay người dùng tắt (bấm thân toast, `Esc`). */
export type ToastLyDoRoi = 'timeout' | 'close';

/** Icon theo tone — cùng bảng với `Alert`. */
const ICON_THEO_TONE = {
  thanhCong: 'sys-enter-2',
  thongTin: 'information',
  canhBao: 'alert',
  loi: 'error',
} as const satisfies Record<ToastTone, string>;

/** Người dùng bấm nút hành động của một toast. */
export interface ToastActionTriggered {
  readonly id: number;
  readonly actionId: string;
}

/** Một toast đã mờ xong và rời đi. */
export interface ToastDismissed {
  readonly id: number;
  readonly reason: ToastLyDoRoi;
}

/**
 * Design/Components/Toast.md. Mã riêng, không bọc thư viện, không CDK Overlay. Component **dumb**: vẽ `items`, giữ đồng
 * hồ hiện của từng toast, báo `dismissed` khi toast đã mờ xong; danh sách nằm ở `ToastService` (`core/`), nơi ghép ứng
 * dụng nối hai bên.
 *
 * - Bốn tone (`ToastItem.tone`): màu, icon, mức đọc. Thành công, thông tin: `role="status"` — đọc `polite`; cảnh báo, lỗi:
 *   `role="alert"` — đọc `assertive`. Chữ nằm trong phần tử mang role; nút hành động là `<button>` thật nằm NGOÀI nó để
 *   câu đọc lên không lẫn tên nút. Phần tử chủ mang `aria-live` ngay từ lúc dựng, RỖNG — vùng đọc có mặt trước toast đầu
 *   tiên. Toast không lấy focus khi hiện.
 * - MỌI toast tự tắt: `thoiGianHienMs(tone, coNut)`. Rê chuột lên toast hay focus vào toast thì đồng hồ dừng, rời ra thì
 *   đếm tiếp PHẦN CÒN LẠI. Hết giờ thì mờ ra và trượt sang phải theo chuyển tiếp của vai toast (CSS), rồi mới báo
 *   `dismissed`. Toast đang ra rời luồng bố cục ngay và mang `inert`; các toast còn lại dồn chỗ bằng FLIP trên `transform`
 *   (`ToastDonCho`) — nhịp `--core-motion-duration-toast-shift`, về 0 khi giảm chuyển động nên không chạy.
 * - Bấm vào thân toast (ngoài nút) tắt toast ngay; `Esc` khi focus đang trong toast tắt toast đó. Bấm ra ngoài toast không
 *   làm gì.
 * - Góc phải dưới khung nhìn, nhiều toast xếp cột, toast mới ở dưới cùng (CSS).
 * - Phần tử chủ là `popover="manual"`: lớp nổi ở top layer. Hiện một lần lúc dựng (vùng có trong cây truy cập), rồi
 *   đưa lên đầu top layer bằng `hidePopover()` + `showPopover()` mỗi khi có toast mới hay một lớp nổi khác mở sau —
 *   lớp mở sau nằm trên lớp mở trước, `z-index` vô tác dụng (Toast.md hàng *Toast nằm trên Dialog*).
 */
@Component({
  selector: 'core-toast',
  imports: [CoreButton, CoreIcon],
  templateUrl: './toast.component.html',
  styleUrl: './toast.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    popover: 'manual',
    'aria-live': 'polite',
    // Vùng có tên để người dùng trình đọc màn hình nhảy tới nút của toast bằng phím vùng (Toast.md *Accessibility*).
    role: 'region',
    '[attr.aria-label]': 'nhanVung()',
    '[attr.data-empty]': 'items().length === 0 ? "" : null',
    // Bộ nghe ủy quyền ở phần tử chủ: thân toast là phần tử không tương tác, rule `interactive-supports-focus`
    // cấm gắn bộ nghe lên nó trong template.
    '(mouseover)': 'onChuot($event, true)',
    '(mouseout)': 'onChuot($event, false)',
    '(focusin)': 'onFocus($event, true)',
    '(focusout)': 'onFocus($event, false)',
    '(click)': 'onBam($event)',
    '(keydown.escape)': 'onEsc($event)',
  },
})
export class CoreToastList {
  /** Danh sách vẽ, cũ nhất trước. */
  readonly items = input<readonly ToastItem[]>([]);
  /** Toast đã mờ xong và rời đi: hết giờ, hay người dùng tắt. */
  readonly dismissed = output<ToastDismissed>();
  /** Bấm nút hành động của toast. Bấm không đóng toast: nơi ghép nối vào `ToastService` như `dismissed`. */
  readonly actionTriggered = output<ToastActionTriggered>();

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly doc = inject(DOCUMENT);
  private readonly i18n = inject(TranslateService);
  private readonly banDichVung = toSignal(this.i18n.stream('chung.thongBao.vung'));
  /** Tên vùng — đọc lại khi bản dịch về hay đổi ngôn ngữ. */
  protected readonly nhanVung = computed(() => {
    this.banDichVung();
    return this.i18n.instant('chung.thongBao.vung');
  });

  protected readonly icon = ICON_THEO_TONE;

  /** Toast đang mờ ra (lớp `toast--dong`), cùng lý do rời. */
  protected readonly dangMo = signal<ReadonlyMap<number, ToastLyDoRoi>>(new Map());
  private readonly dongHo = new Map<number, ToastDongHo>();
  /** Hẹn báo `dismissed` lúc chuyển tiếp mờ ra xong. */
  private readonly henRoi = new Map<number, ReturnType<typeof setTimeout>>();
  private idCaoNhat = 0;
  /** Dồn chỗ bằng FLIP cho các toast còn lại khi một toast vào hay ra (ADR-0173, vai `toast-shift`). */
  private readonly donCho = new ToastDonCho(this.host);

  constructor() {
    effect(() => this.dongBo(this.items()));

    // Sau mỗi lần vẽ: đưa vùng lên đầu top layer khi có toast mới (lần chạy đầu: hiện vùng).
    afterRenderEffect(() => {
      const moiNhat = Math.max(0, ...this.items().map((t) => t.id));
      untracked(() => {
        const lenDau = moiNhat > this.idCaoNhat || this.idCaoNhat === 0;
        this.idCaoNhat = Math.max(this.idCaoNhat, moiNhat);
        if (lenDau) {
          this.lenDauTopLayer();
        }
      });
    });

    // Danh sách hay toast đang ra đổi → các toast còn lại có thể đã đổi chỗ: dồn chỗ bằng FLIP.
    afterRenderEffect(() => {
      this.items();
      this.dangMo();
      untracked(() => this.donCho.chay());
    });

    // Lớp `toast--dong` đã vào DOM: đọc thời lượng chuyển tiếp THẬT của toast (giảm chuyển động đưa nó về gần 0) rồi
    // hẹn báo rời đúng lúc nó mờ xong.
    afterRenderEffect(() => {
      const ds = this.dangMo();
      untracked(() => {
        for (const [id, lyDo] of ds) {
          if (!this.henRoi.has(id)) this.henBaoRoi(id, lyDo);
        }
      });
    });

    // Lớp nổi khác mở SAU toast (hộp thoại, bóng mờ dần của hộp vừa đóng) nằm trên toast trong top layer: đưa toast lên
    // lại mỗi khi một popover khác mở và còn toast đang hiện. `toggle` không nổi bọt — bắt ở pha capture. Bỏ qua popover
    // của chính vùng toast (kể cả một vùng toast khác): hai vùng cùng đưa nhau lên đầu sẽ đuổi nhau mãi.
    const khiPopoverMo = (event: Event): void => {
      const nguon = event.target;
      if (
        nguon instanceof Element &&
        nguon.localName !== this.host.localName &&
        (event as ToggleEvent).newState === 'open' &&
        this.items().length > 0
      ) {
        this.lenDauTopLayer();
      }
    };
    this.doc.addEventListener('toggle', khiPopoverMo, true);

    inject(DestroyRef).onDestroy(() => {
      this.doc.removeEventListener('toggle', khiPopoverMo, true);
      this.dongHo.forEach((d) => d.huy());
      this.henRoi.forEach((h) => clearTimeout(h));
      this.donCho.huy();
    });
  }

  /** Mức đọc theo tone: thành công, thông tin lịch sự (`status`); cảnh báo, lỗi ngắt lời (`alert`). */
  protected vai(tone: ToastTone): 'status' | 'alert' {
    return tone === 'canhBao' || tone === 'loi' ? 'alert' : 'status';
  }

  /** Toast chứa `muc` (phần tử bất kỳ trong toast), cùng id của nó. */
  private toastCua(muc: EventTarget | null): { el: HTMLElement; id: number } | null {
    const el = muc instanceof Element ? muc.closest<HTMLElement>('[data-toast-id]') : null;
    return el && this.host.contains(el) ? { el, id: Number(el.dataset['toastId']) } : null;
  }

  /** `mouseover`/`mouseout` nổi bọt, nên chỉ tính khi con trỏ vào hay ra khỏi CẢ toast, không phải giữa các con của nó. */
  protected onChuot(event: MouseEvent, vao: boolean): void {
    this.datGiu(event.target, event.relatedTarget, 'chuot', vao);
  }

  /** Cùng khuôn với con trỏ: focus chuyển giữa các con của một toast thì toast vẫn đang bị giữ. */
  protected onFocus(event: FocusEvent, vao: boolean): void {
    this.datGiu(event.target, event.relatedTarget, 'focus', vao);
  }

  private datGiu(
    muc: EventTarget | null,
    doiDien: EventTarget | null,
    nguon: NguonGiu,
    vao: boolean,
  ): void {
    const t = this.toastCua(muc);
    if (t && !(doiDien instanceof Node && t.el.contains(doiDien))) {
      this.dongHo.get(t.id)?.datGiu(nguon, vao);
    }
  }

  /** Bấm vào thân toast thì tắt ngay; bấm nút của toast thì để nút làm việc của nó. Bấm ngoài toast: bỏ qua. */
  protected onBam(event: Event): void {
    const t = this.toastCua(event.target);
    if (!t || (event.target instanceof Element && event.target.closest('button'))) {
      return;
    }
    this.batDauMo(t.id, 'close');
  }

  protected bamHanhDong(id: number, actionId: string): void {
    this.actionTriggered.emit({ id, actionId });
  }

  /** `Esc` khi focus đang trong một toast thì tắt toast đó và trả focus về `main`. */
  protected onEsc(event: Event): void {
    const t = this.toastCua(event.target);
    if (!t) return;
    event.preventDefault();
    this.batDauMo(t.id, 'close');
    const main = this.doc.querySelector<HTMLElement>('main');
    if (main) {
      if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
      main.focus({ preventScroll: true });
    }
  }

  private batDauMo(id: number, lyDo: ToastLyDoRoi): void {
    if (this.dangMo().has(id)) {
      return;
    }
    this.dongHo.get(id)?.huy();
    this.dongHo.delete(id);
    this.donCho.chotChoDung(id);
    this.dangMo.update((m) => new Map(m).set(id, lyDo));
  }

  private henBaoRoi(id: number, lyDo: ToastLyDoRoi): void {
    const el = this.host.querySelector<HTMLElement>(`[data-toast-id="${id}"]`);
    const kieu = el ? getComputedStyle(el) : null;
    const ms = kieu ? msLonNhat(kieu.transitionDuration) + msLonNhat(kieu.transitionDelay) : 0;
    this.henRoi.set(
      id,
      setTimeout(() => {
        this.henRoi.delete(id);
        this.dangMo.update((m) => {
          const moi = new Map(m);
          moi.delete(id);
          return moi;
        });
        this.dismissed.emit({ id, reason: lyDo });
      }, ms),
    );
  }

  /** Khớp đồng hồ với danh sách: toast vào thì có đồng hồ, toast ra (kể cả bị gỡ giữa lúc mờ) thì huỷ. */
  private dongBo(ds: readonly ToastItem[]): void {
    untracked(() => {
      const con = new Set(ds.map((t) => t.id));
      for (const [id, dongHo] of this.dongHo) {
        if (!con.has(id)) {
          dongHo.huy();
          this.dongHo.delete(id);
        }
      }
      for (const [id, hen] of this.henRoi) {
        if (!con.has(id)) {
          clearTimeout(hen);
          this.henRoi.delete(id);
        }
      }
      if ([...this.dangMo().keys()].some((id) => !con.has(id))) {
        this.dangMo.update((m) => new Map([...m].filter(([id]) => con.has(id))));
      }
      for (const t of ds) {
        if (!this.dongHo.has(t.id) && !this.dangMo().has(t.id)) {
          this.dongHo.set(
            t.id,
            new ToastDongHo(thoiGianHienMs(t.tone, t.action !== undefined), () =>
              this.batDauMo(t.id, 'timeout'),
            ),
          );
        }
      }
    });
  }

  /** Đưa vùng lên đầu top layer. Focus đang ở nút của một toast thì trả lại sau nhịp ẩn–hiện (ẩn popover làm mất focus). */
  private lenDauTopLayer(): void {
    if (typeof this.host.showPopover !== 'function') {
      return;
    }
    const dangFocus = this.doc.activeElement;
    const giuFocus = dangFocus instanceof HTMLElement && this.host.contains(dangFocus);
    if (this.host.matches(':popover-open')) {
      this.host.hidePopover();
    }
    this.host.showPopover();
    if (giuFocus) {
      (dangFocus as HTMLElement).focus({ preventScroll: true });
    }
  }
}
