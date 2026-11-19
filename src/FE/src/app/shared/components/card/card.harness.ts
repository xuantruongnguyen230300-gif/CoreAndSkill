import { ComponentHarness, HarnessPredicate, type BaseHarnessFilters } from '@angular/cdk/testing';

export interface CardHarnessFilters extends BaseHarnessFilters {
  /** Tiêu đề của thẻ (input `title`). */
  heading?: string | RegExp;
  /** Trạng thái `data-state`: `ready`, `loading`, `empty`, `error`. */
  state?: string;
}

/** `core-card` — Design/Components/Card.md mục *Harness*. */
export class CardHarness extends ComponentHarness {
  static hostSelector = 'core-card';

  static with(options: CardHarnessFilters = {}): HarnessPredicate<CardHarness> {
    return new HarnessPredicate(CardHarness, options)
      .addOption('heading', options.heading, async (h, heading) =>
        HarnessPredicate.stringMatches(await h.getHeading(), heading),
      )
      .addOption('state', options.state, async (h, state) => (await h.getState()) === state);
  }

  private readonly tieuDe = this.locatorForOptional('.core-card__title');
  private readonly phuDe = this.locatorForOptional('.core-card__subtitle');
  private readonly khoiTrangThai = this.locatorForOptional(
    '.core-card__state .core-card__message, .core-card__state > .core-visually-hidden',
  );
  private readonly bode = this.locatorForOptional('.core-card__count [aria-hidden="true"]');
  private readonly xemTatCa = this.locatorForOptional(
    '.core-card__footer:not([data-hidden]) .core-card__view-all',
  );
  private readonly chan = this.locatorForOptional('.core-card__footer-slot:not(:empty)');
  private readonly hanhDong = this.locatorForAll(
    '.core-card__actions button, .core-card__state-action button',
  );

  /** Chữ tiêu đề; `null` khi thẻ không có đầu (không `title`). */
  async getHeading(): Promise<string | null> {
    const t = await this.tieuDe();
    return t ? (await t.text()).trim() : null;
  }

  /** Cấp heading thật (2, 3 hay 4); `null` khi không có tiêu đề. */
  async getHeadingLevel(): Promise<number | null> {
    const t = await this.tieuDe();
    return t ? Number((await t.getProperty<string>('tagName')).slice(1)) : null;
  }

  async getSubtitle(): Promise<string | null> {
    const p = await this.phuDe();
    return p ? (await p.text()).trim() : null;
  }

  /** `data-state` của thẻ: `ready`, `loading`, `empty` hay `error`. */
  async getState(): Promise<string | null> {
    return (await this.host()).getAttribute('data-state');
  }

  /** `aria-busy` của thẻ (chỉ khi `state` là `loading`). */
  async isBusy(): Promise<boolean> {
    return (await (await this.host()).getAttribute('aria-busy')) === 'true';
  }

  async isClickable(): Promise<boolean> {
    return (await (await this.host()).getAttribute('data-clickable')) !== null;
  }

  /** Bộ đếm nhìn thấy ("5/12"); `null` khi ẩn. */
  async getCount(): Promise<string | null> {
    const b = await this.bode();
    return b ? (await b.text()).trim() : null;
  }

  /** Liên kết "Xem tất cả" ở chân: `href` và tên; `null` khi không có. */
  async getViewAllLink(): Promise<{ href: string | null; name: string } | null> {
    const a = await this.xemTatCa();
    return a ? { href: await a.getAttribute('href'), name: (await a.text()).trim() } : null;
  }

  /** Chữ của trạng thái `empty`/`error` (hay chữ ẩn của `loading`); `null` khi thẻ `ready`. */
  async getStateText(): Promise<string | null> {
    const k = await this.khoiTrangThai();
    return k ? (await k.text()).trim() : null;
  }

  async hasFooter(): Promise<boolean> {
    return (await this.chan()) !== null;
  }

  /** Nhãn các nút hành động của đầu thẻ và của khe hành động trạng thái. */
  async getActionLabels(): Promise<string[]> {
    return Promise.all((await this.hanhDong()).map(async (b) => (await b.text()).trim()));
  }

  /** Chiều cao cả thẻ (px) — đo "không đổi theo `state`" (thân giữ chỗ bằng `--core-card-body-min-height`). */
  async getHeight(): Promise<number> {
    return (await (await this.host()).getDimensions()).height;
  }
}
