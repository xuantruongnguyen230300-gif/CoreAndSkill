/** `"1s, 0.5s"` / `"150ms"` → mili-giây lớn nhất. */
export function msLonNhat(chuoi: string): number {
  return Math.max(
    0,
    ...chuoi.split(',').map((x) => {
      const v = parseFloat(x);
      if (!Number.isFinite(v)) return 0;
      return x.trim().endsWith('ms') ? v : v * 1000;
    }),
  );
}

/**
 * Dồn chỗ của các toast còn lại khi một toast vào hay ra (ADR-0173, vai `toast-shift`; Toast.md, mục *Chuyển động*).
 *
 * FLIP trên `transform`: so chỗ đứng theo bố cục (không tính `transform`) với lần vẽ trước, đặt `transform` ngược lại
 * rồi cho nó về `none` bằng hoạt cảnh Web Animations. Chạy bằng mã nên khối giảm chuyển động F63 không phủ: nhánh giảm là
 * thời lượng 0 của token — không chạy gì. Toast mới (chưa có chỗ cũ) và toast đang ra bỏ qua: hai loại đó có hoạt cảnh
 * riêng. Hoạt cảnh đang chạy được tính từ vị trí hiện tại, nên dồn chỗ liên tiếp không giật.
 */
export class ToastDonCho {
  /** Chỗ đứng theo bố cục của từng toast ở lần vẽ trước, theo trục dọc khung nhìn — gốc của FLIP. */
  private readonly viTri = new Map<number, number>();
  private readonly hoatCanh = new Map<number, Animation>();

  constructor(private readonly host: HTMLElement) {}

  /**
   * Ghi chỗ đứng cuối cùng của toast sắp ra (cách mép dưới của vùng, bề rộng) vào hai biến CSS, TRƯỚC khi gắn lớp
   * `toast--dong` kéo nó ra khỏi luồng: nó mờ và trượt ngay tại chỗ, còn các toast phía trên dồn xuống cùng lúc.
   */
  chotChoDung(id: number): void {
    const el = this.host.querySelector<HTMLElement>(`[data-toast-id="${id}"]`);
    if (!el) return;
    el.style.setProperty(
      '--_ra-cuoi',
      `${this.host.clientHeight - el.offsetTop - el.offsetHeight}px`,
    );
    el.style.setProperty('--_ra-rong', `${el.offsetWidth}px`);
  }

  /** Gọi sau mỗi lần vẽ có đổi danh sách hay toast đang ra. */
  chay(): void {
    const kieu = getComputedStyle(this.host);
    const ms = msLonNhat(kieu.getPropertyValue('--core-motion-duration-toast-shift'));
    const duongCong = kieu.getPropertyValue('--core-motion-ease-standard').trim() || 'ease';
    const goc = this.host.getBoundingClientRect().top;
    const con = new Set<number>();
    for (const el of this.host.querySelectorAll<HTMLElement>('[data-toast-id]')) {
      const id = Number(el.dataset['toastId']);
      if (el.classList.contains('toast--dong')) {
        this.viTri.delete(id);
        continue;
      }
      con.add(id);
      const moi = goc + el.offsetTop;
      const cu = this.viTri.get(id);
      this.viTri.set(id, moi);
      if (cu === undefined || Math.abs(cu - moi) < 0.5) continue;
      const dangDich = this.hoatCanh.get(id)
        ? new DOMMatrixReadOnly(getComputedStyle(el).transform).m42
        : 0;
      this.hoatCanh.get(id)?.cancel();
      this.hoatCanh.delete(id);
      if (ms <= 0) continue;
      const a = el.animate(
        [{ transform: `translateY(${cu + dangDich - moi}px)` }, { transform: 'translateY(0)' }],
        { duration: ms, easing: duongCong },
      );
      this.hoatCanh.set(id, a);
      const xong = (): void => {
        if (this.hoatCanh.get(id) === a) this.hoatCanh.delete(id);
      };
      a.addEventListener('finish', xong);
      a.addEventListener('cancel', xong);
    }
    for (const id of [...this.viTri.keys()]) {
      if (!con.has(id)) this.viTri.delete(id);
    }
  }

  huy(): void {
    this.hoatCanh.forEach((a) => a.cancel());
    this.hoatCanh.clear();
  }
}
