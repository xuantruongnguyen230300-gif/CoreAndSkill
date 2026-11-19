/**
 * Đồng hồ hiện của MỘT toast: đếm `thoiGianMs`; có người giữ (con trỏ trên toast, focus trong toast) thì dừng, hết người
 * giữ thì đếm TIẾP phần còn lại — không đếm lại từ đầu. Toast.md mục *Thời gian tự tắt*, hàng *Con trỏ hay focus trên toast*.
 */
export type NguonGiu = 'chuot' | 'focus';

export class ToastDongHo {
  private timer: ReturnType<typeof setTimeout> | undefined;
  private conLaiMs: number;
  private batDauLuc = 0;
  private readonly giu = new Set<NguonGiu>();
  private daXong = false;

  constructor(
    thoiGianMs: number,
    private readonly khiHetGio: () => void,
  ) {
    this.conLaiMs = thoiGianMs;
    this.chay();
  }

  /** Báo `nguon` bắt đầu (`true`) hay thôi (`false`) giữ toast. Dừng khi còn ít nhất một nguồn giữ. */
  datGiu(nguon: NguonGiu, giu: boolean): void {
    if (this.daXong) return;
    const dangGiu = this.giu.size > 0;
    if (giu) this.giu.add(nguon);
    else this.giu.delete(nguon);
    const giuBayGio = this.giu.size > 0;
    if (giuBayGio && !dangGiu) {
      clearTimeout(this.timer);
      this.timer = undefined;
      this.conLaiMs = Math.max(0, this.conLaiMs - (Date.now() - this.batDauLuc));
    } else if (!giuBayGio && dangGiu) {
      this.chay();
    }
  }

  /** Huỷ hẳn — toast đã bắt đầu rời đi hay component bị huỷ. */
  huy(): void {
    this.daXong = true;
    clearTimeout(this.timer);
    this.timer = undefined;
  }

  private chay(): void {
    this.batDauLuc = Date.now();
    this.timer = setTimeout(() => {
      this.timer = undefined;
      this.daXong = true;
      this.khiHetGio();
    }, this.conLaiMs);
  }
}
