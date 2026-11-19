import { ComponentHarness, HarnessPredicate, type BaseHarnessFilters } from '@angular/cdk/testing';

export interface ToastItemHarnessFilters extends BaseHarnessFilters {
  /** Chỉ lấy toast mà câu khớp. */
  text?: string | RegExp;
}

/**
 * Harness của một toast (Design/Components/Toast.md mục *Harness*). Role nằm ở phần tử chữ của toast — `getRole()`
 * đọc đúng phần tử mà trình đọc màn hình đọc.
 *
 * Đợi đồng hồ không thuộc harness này: nơi dùng dùng đồng hồ giả khai `toFake` tường minh, không `fakeAsync`
 * (ADR-0130). Thời gian hiện và thời gian mờ ra chỉ chạy khi nơi dùng đẩy đồng hồ đi.
 */
export class ToastItemHarness extends ComponentHarness {
  static hostSelector = '[data-toast-id]';

  static with(options: ToastItemHarnessFilters = {}): HarnessPredicate<ToastItemHarness> {
    return new HarnessPredicate(ToastItemHarness, options).addOption(
      'text',
      options.text,
      (h, text) => HarnessPredicate.stringMatches(h.getText(), text),
    );
  }

  private readonly tomTat = this.locatorForOptional('.toast__tom-tat');
  private readonly chiTiet = this.locatorForOptional('.toast__chi-tiet');
  private readonly phanTuChu = this.locatorForOptional('.toast__chu');
  private readonly nutHanhDong = this.locatorForOptional('[data-role="action"]');

  /** Câu `summary` của toast; không tính dòng chi tiết và nhãn nút. */
  async getText(): Promise<string> {
    const ngan = await this.tomTat();
    return (await (ngan ?? (await this.host())).text()).trim();
  }

  /** `status` (thành công, thông tin) hay `alert` (cảnh báo, lỗi) — role nằm ở phần tử chữ, KHÔNG ở phần tử chứa nút. */
  async getRole(): Promise<string | null> {
    const chu = await this.phanTuChu();
    return chu ? chu.getAttribute('role') : null;
  }

  /** Tone: `thanhCong`, `thongTin`, `canhBao`, `loi`. */
  async getTone(): Promise<string | null> {
    return (await this.host()).getAttribute('data-tone');
  }

  /** Dòng chi tiết của toast; `null` khi không có. */
  async getDetails(): Promise<string | null> {
    const d = await this.chiTiet();
    return d ? (await d.text()).trim() : null;
  }

  /** Nhãn nút hành động; `null` khi không có. */
  async getActionLabel(): Promise<string | null> {
    const n = await this.nutHanhDong();
    return n ? (await n.text()).trim() : null;
  }

  /** Bấm nút hành động — toast KHÔNG đóng. */
  async clickAction(): Promise<void> {
    const n = await this.nutHanhDong();
    if (!n) throw new Error('[ToastItemHarness] toast không có nút hành động.');
    await n.click();
  }

  /** Toast đã bắt đầu mờ ra (hết giờ hay người dùng tắt) — còn trong DOM tới khi mờ xong. */
  async isFadingOut(): Promise<boolean> {
    return (await this.host()).hasClass('toast--dong');
  }

  /** Bấm vào thân toast (không phải nút): toast tắt ngay. */
  async clickBody(): Promise<void> {
    await (await this.host()).click(8, 8);
  }

  /** Đưa con trỏ lên toast: đồng hồ dừng. */
  async hover(): Promise<void> {
    await (await this.host()).hover();
  }

  /** Rời con trỏ khỏi toast: đồng hồ đếm tiếp phần còn lại. */
  async mouseAway(): Promise<void> {
    await (await this.host()).mouseAway();
  }
}

export type ToastHarnessFilters = BaseHarnessFilters;

/** Harness của vùng toast `core-toast`. */
export class ToastHarness extends ComponentHarness {
  static hostSelector = 'core-toast';

  static with(options: ToastHarnessFilters = {}): HarnessPredicate<ToastHarness> {
    return new HarnessPredicate(ToastHarness, options);
  }

  /** Các toast đang hiện, cũ nhất trước. */
  async getToasts(filter: ToastItemHarnessFilters = {}): Promise<ToastItemHarness[]> {
    return this.locatorForAll(ToastItemHarness.with(filter))();
  }

  /** Phần tử chủ mang `aria-live` — vùng đọc có mặt trước toast đầu tiên. */
  async hasLiveRegion(): Promise<boolean> {
    const live = await (await this.host()).getAttribute('aria-live');
    return live === 'polite' || live === 'assertive';
  }
}
