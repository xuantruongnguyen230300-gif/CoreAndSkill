import { ComponentHarness, HarnessPredicate, type BaseHarnessFilters } from '@angular/cdk/testing';

export interface ProgressHarnessFilters extends BaseHarnessFilters {
  /** Tên truy cập của thanh (input `label`). */
  label?: string | RegExp;
}

/** `core-progress` — Design/Components/Progress.md mục *Harness*. */
export class ProgressHarness extends ComponentHarness {
  static hostSelector = 'core-progress';

  static with(options: ProgressHarnessFilters = {}): HarnessPredicate<ProgressHarness> {
    return new HarnessPredicate(ProgressHarness, options).addOption(
      'label',
      options.label,
      (h, label) => HarnessPredicate.stringMatches(h.getLabel(), label),
    );
  }

  private readonly phanDat = this.locatorFor('.core-progress__fill');

  async getLabel(): Promise<string | null> {
    return (await this.host()).getAttribute('aria-label');
  }

  /** `aria-valuenow`, đã kẹp trong 0..`max` và làm tròn. */
  async getValue(): Promise<number> {
    return Number(await (await this.host()).getAttribute('aria-valuenow'));
  }

  async getMax(): Promise<number> {
    return Number(await (await this.host()).getAttribute('aria-valuemax'));
  }

  async getValueText(): Promise<string | null> {
    return (await this.host()).getAttribute('aria-valuetext');
  }

  async getTone(): Promise<string | null> {
    return (await this.host()).getAttribute('data-tone');
  }

  /** Phần trăm rãnh được tô (0–100), theo tỉ lệ phần đã đạt vẽ ra. */
  async getFillPercent(): Promise<number> {
    const tyLe = await (await this.phanDat()).getCssValue('--_ratio');
    return Math.round(Number(tyLe) * 100);
  }
}
