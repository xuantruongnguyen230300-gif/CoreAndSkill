import { ComponentHarness, HarnessPredicate, type BaseHarnessFilters } from '@angular/cdk/testing';

export interface DescriptionHarnessFilters extends BaseHarnessFilters {
  /** Nhãn của mục — chuỗi hay `RegExp`. */
  label?: string | RegExp;
}

/** Harness của `div[coreDescription]` (Design/Components/Descriptions.md mục *Harness*). */
export class DescriptionHarness extends ComponentHarness {
  static hostSelector = 'div[coreDescription]';

  static with(options: DescriptionHarnessFilters = {}): HarnessPredicate<DescriptionHarness> {
    return new HarnessPredicate(DescriptionHarness, options).addOption(
      'label',
      options.label,
      (h, label) => HarnessPredicate.stringMatches(h.getLabel(), label),
    );
  }

  async getLabel(): Promise<string> {
    return (await this.locatorFor('dt')()).text();
  }

  async getValueText(): Promise<string> {
    return (await this.locatorFor('dd')()).text();
  }

  async isFull(): Promise<boolean> {
    return (await (await this.host()).getAttribute('data-full')) !== null;
  }

  async isMultiline(): Promise<boolean> {
    return (await (await this.host()).getAttribute('data-multiline')) !== null;
  }
}

/** Harness của `dl[coreDescriptions]`: số cột đã khai và các mục theo thứ tự hiển thị. */
export class DescriptionsHarness extends ComponentHarness {
  static hostSelector = 'dl[coreDescriptions]';

  async getColumns(): Promise<'auto' | 1 | 2 | 3> {
    const value = await (await this.host()).getAttribute('data-columns');
    return value === 'auto' ? 'auto' : (Number(value) as 1 | 2 | 3);
  }

  async getItems(filter: DescriptionHarnessFilters = {}): Promise<DescriptionHarness[]> {
    return this.locatorForAll(DescriptionHarness.with(filter))();
  }
}
