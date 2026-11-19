import {
  Directive,
  ElementRef,
  afterRenderEffect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';

/** Khoảng bề rộng của cột đổi cỡ được, đã đổi ra px. */
export interface GioiHanCot {
  readonly min: number;
  readonly max: number;
  readonly step: number;
}

/** Kẹp trong khoảng; giới hạn không đọc được (`NaN`) thì không kẹp phía đó. */
export function kepBeRong(w: number, g: GioiHanCot): number {
  const tren = Number.isFinite(g.max) ? Math.min(w, g.max) : w;
  return Math.round(Number.isFinite(g.min) ? Math.max(tren, g.min) : tren);
}

/** Bề rộng mới theo phím (DataGrid.md *Đổi cỡ cột*); phím khác trả `null`. */
export function beRongTheoPhim(phim: string, hienTai: number, g: GioiHanCot): number | null {
  switch (phim) {
    case 'ArrowLeft':
      return kepBeRong(hienTai - g.step, g);
    case 'ArrowRight':
      return kepBeRong(hienTai + g.step, g);
    case 'Home':
      return kepBeRong(g.min, g);
    case 'End':
      return kepBeRong(g.max, g);
    default:
      return null;
  }
}

/**
 * Đổi một độ dài CSS đã tính (`px`, `rem`) ra px. Thuộc tính tuỳ biến chưa đăng ký giữ nguyên chữ của token sau
 * khi thế `var()`, nên đọc được đơn vị gốc; đơn vị khác trả `NaN` — không kẹp.
 */
export function doiRaPx(giaTri: string, coChuGoc: number): number {
  const m = /^\s*(-?[\d.]+)(px|rem)\s*$/.exec(giaTri);
  if (!m) return Number.NaN;
  return m[2] === 'rem' ? parseFloat(m[1]) * coChuGoc : parseFloat(m[1]);
}

/**
 * Tay cầm đổi cỡ cột của `DataGrid` — ADR-0150 quyết định 2: đúng một phần tử ở ô tiêu đề, không gì ở ô thân.
 * `role="separator"` dọc mang giá trị hiện tại, nhỏ nhất, lớn nhất (px); kéo bằng con trỏ, hay phím mũi tên trái,
 * phải (một bước), `Home`, `End`. Giới hạn đọc từ ba thuộc tính nội bộ mà CSS của lưới gán từ token
 * `--core-data-grid-col-*`; mã không viết số. Directive con của thư mục `data-grid`, không dùng riêng.
 */
@Directive({
  selector: '[coreDataGridColResize]',
  host: {
    role: 'separator',
    'aria-orientation': 'vertical',
    tabindex: '0',
    '[attr.aria-valuenow]': 'hienTai()',
    '[attr.aria-valuemin]': 'huuHan(gioiHan().min)',
    '[attr.aria-valuemax]': 'huuHan(gioiHan().max)',
    '[attr.data-keo]': 'keoTu() !== null || null',
    '(keydown)': 'phim($event)',
    '(pointerdown)': 'batDau($event)',
    '(pointermove)': 'keo($event)',
    '(pointerup)': 'xong($event)',
    '(pointercancel)': 'xong($event)',
  },
})
export class CoreDataGridColResize {
  private readonly el: HTMLElement = inject(ElementRef).nativeElement;

  /** Bề rộng đã đặt (px) của cột; `null` thì cột đang theo bề rộng khai. */
  readonly coreDataGridColResize = input<number | null>(null);
  /** Bề rộng mới, đã kẹp (px). */
  readonly widthChange = output<number>();

  protected readonly hienTai = signal<number | null>(null);
  protected readonly gioiHan = signal<GioiHanCot>({ min: Number.NaN, max: Number.NaN, step: 0 });
  protected readonly keoTu = signal<{ x: number; w: number } | null>(null);

  constructor() {
    // Giá trị đọc lên là bề rộng thật của ô tiêu đề sau lần vẽ — kể cả khi cột chưa đổi cỡ.
    afterRenderEffect(() => {
      this.coreDataGridColResize();
      this.gioiHan.set(this.docGioiHan());
      this.hienTai.set(this.doRong());
    });
  }

  /** Giới hạn không đọc được thì không khai thuộc tính ARIA — không ghi "NaN". */
  protected huuHan(n: number): number | null {
    return Number.isFinite(n) ? Math.round(n) : null;
  }

  protected phim(e: KeyboardEvent): void {
    const moi = beRongTheoPhim(e.key, this.doRong(), this.docGioiHan());
    if (moi === null) return;
    e.preventDefault();
    this.widthChange.emit(moi);
  }

  protected batDau(e: PointerEvent): void {
    if (e.button !== 0) return;
    e.preventDefault();
    // Giữ con trỏ khi kéo ra ngoài tay cầm; con trỏ không còn hoạt động thì trình duyệt ném lỗi — bỏ qua.
    try {
      this.el.setPointerCapture(e.pointerId);
    } catch {
      /* con trỏ đã nhả */
    }
    this.gioiHan.set(this.docGioiHan());
    this.keoTu.set({ x: e.clientX, w: this.doRong() });
  }

  protected keo(e: PointerEvent): void {
    const tu = this.keoTu();
    if (tu) this.widthChange.emit(kepBeRong(tu.w + e.clientX - tu.x, this.gioiHan()));
  }

  protected xong(e: PointerEvent): void {
    if (!this.keoTu()) return;
    this.keoTu.set(null);
    if (this.el.hasPointerCapture?.(e.pointerId)) this.el.releasePointerCapture(e.pointerId);
  }

  private doRong(): number {
    return Math.round(this.el.closest('th')?.getBoundingClientRect().width ?? 0);
  }

  private docGioiHan(): GioiHanCot {
    const cs = getComputedStyle(this.el);
    const goc = parseFloat(getComputedStyle(this.el.ownerDocument.documentElement).fontSize);
    const doc = (ten: string): number => doiRaPx(cs.getPropertyValue(ten), goc);
    return { min: doc('--dg-col-min'), max: doc('--dg-col-max'), step: doc('--dg-col-step') || 0 };
  }
}
