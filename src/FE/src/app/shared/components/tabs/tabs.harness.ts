import { ComponentHarness, HarnessPredicate, type BaseHarnessFilters } from '@angular/cdk/testing';

export interface TabButtonHarnessFilters extends BaseHarnessFilters {
  /** Nhãn của tab (không gồm số đếm). */
  label?: string | RegExp;
  selected?: boolean;
}

/** Một tab (`[role="tab"]`) trong `core-tabs` — Design/Components/Tabs.md mục *Harness*. */
export class TabButtonHarness extends ComponentHarness {
  static hostSelector = 'core-tabs [role="tab"]';

  static with(options: TabButtonHarnessFilters = {}): HarnessPredicate<TabButtonHarness> {
    return new HarnessPredicate(TabButtonHarness, options)
      .addOption('label', options.label, (h, label) =>
        HarnessPredicate.stringMatches(h.getLabel(), label),
      )
      .addOption(
        'selected',
        options.selected,
        async (h, selected) => (await h.isSelected()) === selected,
      );
  }

  private readonly nhan = this.locatorFor('.core-tabs__label');
  private readonly dem = this.locatorForOptional('.core-tabs__count');

  async getLabel(): Promise<string> {
    return (await (await this.nhan()).text()).trim();
  }

  /** Số đếm cạnh nhãn; `null` khi tab không có. */
  async getCount(): Promise<string | null> {
    const dem = await this.dem();
    return dem ? (await dem.text()).trim() : null;
  }

  async isSelected(): Promise<boolean> {
    return (await (await this.host()).getAttribute('aria-selected')) === 'true';
  }

  /** Tab đang nằm dưới "Xem thêm" (không hiện trên dải). */
  async isInOverflow(): Promise<boolean> {
    return (await (await this.host()).getAttribute('data-overflow')) !== null;
  }

  async isDisabled(): Promise<boolean> {
    return (await this.host()).getProperty<boolean>('disabled');
  }

  async select(): Promise<void> {
    await (await this.host()).click();
  }

  async focus(): Promise<void> {
    await (await this.host()).focus();
  }

  async isFocused(): Promise<boolean> {
    return (await this.host()).isFocused();
  }
}

export interface TabsHarnessFilters extends BaseHarnessFilters {
  /** Tên truy cập của `tablist` (input `label`). */
  name?: string | RegExp;
}

/** `core-tabs` — Design/Components/Tabs.md mục *Harness*. */
export class TabsHarness extends ComponentHarness {
  static hostSelector = 'core-tabs';

  static with(options: TabsHarnessFilters = {}): HarnessPredicate<TabsHarness> {
    return new HarnessPredicate(TabsHarness, options).addOption('name', options.name, (h, name) =>
      HarnessPredicate.stringMatches(h.getName(), name),
    );
  }

  private readonly danhSach = this.locatorFor('[role="tablist"]');
  private readonly bang = this.locatorForOptional('[role="tabpanel"]');
  private readonly nutThem = this.locatorFor('.core-tabs__more');

  /** Tên truy cập của `tablist`. */
  async getName(): Promise<string | null> {
    return (await this.danhSach()).getAttribute('aria-label');
  }

  /** Mọi tab đang hiện (tab tràn vào "Xem thêm" không tính). */
  async getTabs(filter: TabButtonHarnessFilters = {}): Promise<TabButtonHarness[]> {
    const tatCa = await this.locatorForAll(TabButtonHarness.with(filter))();
    const hien: TabButtonHarness[] = [];
    for (const t of tatCa) if (!(await t.isInOverflow())) hien.push(t);
    return hien;
  }

  async getSelectedTab(): Promise<TabButtonHarness> {
    return this.locatorFor(TabButtonHarness.with({ selected: true }))();
  }

  async selectTab(filter: TabButtonHarnessFilters = {}): Promise<void> {
    await (await this.locatorFor(TabButtonHarness.with(filter))()).select();
  }

  /** Chữ của panel; chuỗi rỗng khi `panels` tắt. */
  async getPanelText(): Promise<string> {
    const bang = await this.bang();
    return bang ? (await bang.text()).trim() : '';
  }

  /** `aria-busy` của panel (input `busy`). */
  async isPanelBusy(): Promise<boolean> {
    const bang = await this.bang();
    return bang ? (await bang.getAttribute('aria-busy')) === 'true' : false;
  }

  /** Có tab tràn vào "Xem thêm" không (nút "Xem thêm" hiện). */
  async hasOverflow(): Promise<boolean> {
    return (await (await this.nutThem()).getAttribute('data-hidden')) === null;
  }

  /** Nhãn các tab đang nằm dưới "Xem thêm". */
  async getOverflowLabels(): Promise<string[]> {
    const tabs = await this.locatorForAll('.core-tabs__tab[data-overflow] .core-tabs__label')();
    return Promise.all(tabs.map(async (t) => (await t.text()).trim()));
  }
}
