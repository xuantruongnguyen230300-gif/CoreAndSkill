import {
  type BaseHarnessFilters,
  ComponentHarness,
  HarnessPredicate,
  type TestElement,
} from '@angular/cdk/testing';

export interface EmptyStateHarnessFilters extends BaseHarnessFilters {
  variant?: string;
  title?: string | RegExp;
}

/** Harness của `core-empty-state` (Design/Components/EmptyState.md mục *Harness*). */
export class EmptyStateHarness extends ComponentHarness {
  static hostSelector = 'core-empty-state';

  static with(options: EmptyStateHarnessFilters = {}): HarnessPredicate<EmptyStateHarness> {
    return new HarnessPredicate(EmptyStateHarness, options)
      .addOption('variant', options.variant, async (h, v) => (await h.getVariant()) === v)
      .addOption('title', options.title, (h, t) => HarnessPredicate.stringMatches(h.getTitle(), t));
  }

  private readonly tieuDe = this.locatorFor('.core-empty-state__title');
  private readonly moTa = this.locatorForOptional('.core-empty-state__text');
  private readonly hanhDong = this.locatorForAll('.core-empty-state__hanh-dong > *');

  async getVariant(): Promise<string | null> {
    return (await this.host()).getAttribute('data-variant');
  }

  async getTitle(): Promise<string> {
    return (await (await this.tieuDe()).text()).trim();
  }

  /** Cấp heading của tiêu đề (1–4). */
  async getHeadingLevel(): Promise<number> {
    const the = await (await this.tieuDe()).getProperty<string>('tagName');
    return Number(the.slice(1));
  }

  async getDescription(): Promise<string | null> {
    const m = await this.moTa();
    return m ? (await m.text()).trim() : null;
  }

  /** Nút, liên kết chiếu vào `[coreEmptyActions]`. */
  getActions(): Promise<TestElement[]> {
    return this.hanhDong();
  }
}
