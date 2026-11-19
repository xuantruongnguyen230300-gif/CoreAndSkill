import {
  ComponentHarness,
  HarnessPredicate,
  type BaseHarnessFilters,
  type TestKey,
} from '@angular/cdk/testing';

export interface MenuItemHarnessFilters extends BaseHarnessFilters {
  /** Chỉ lấy mục mà chữ khớp. */
  text?: string | RegExp;
}

/**
 * Harness của một mục menu (`menuitem` hay `menuitemradio`) — Design/Components/Menu.md, checklist API mục 7.
 * Nơi dùng đo "mục khoá vẫn nhận focus" bằng `isFocused()` thật, không bằng thuộc tính ảo.
 */
export class MenuItemHarness extends ComponentHarness {
  static hostSelector = '[role^="menuitem"]';

  static with(options: MenuItemHarnessFilters = {}): HarnessPredicate<MenuItemHarness> {
    return new HarnessPredicate(MenuItemHarness, options).addOption(
      'text',
      options.text,
      (h, text) => HarnessPredicate.stringMatches(h.getText(), text),
    );
  }

  async getText(): Promise<string> {
    return (await (await this.host()).text()).replace(/\s+/g, ' ').trim();
  }

  async isDisabled(): Promise<boolean> {
    return (await (await this.host()).getAttribute('aria-disabled')) === 'true';
  }

  /** `true` khi mục là `menuitemradio` đang chọn (`aria-checked="true"`). */
  async isChecked(): Promise<boolean> {
    return (await (await this.host()).getAttribute('aria-checked')) === 'true';
  }

  async isFocused(): Promise<boolean> {
    return (await this.host()).isFocused();
  }

  async click(): Promise<void> {
    await (await this.host()).click();
  }

  /** Rê chuột lên mục. Lời chú hiện sau độ trễ của `coreTooltip`. */
  async hover(): Promise<void> {
    await (await this.host()).hover();
  }

  /** Chữ của lời chú khi đang hiện (qua `aria-describedby`); `null` khi không có. */
  async getDescription(): Promise<string | null> {
    const id = (await (await this.host()).getAttribute('aria-describedby'))?.trim();
    if (!id) {
      return null;
    }
    const goc = this.documentRootLocatorFactory();
    const hop = await goc.locatorForOptional(`[id="${id}"]`)();
    return hop ? (await hop.text()).trim() : null;
  }
}

export interface MenuHarnessFilters extends BaseHarnessFilters {
  /** Chỉ lấy menu có `aria-label` khớp. */
  label?: string | RegExp;
}

/**
 * Harness của hộp menu. Hộp nằm trong vùng chứa lớp nổi ngoài cây của nút mở, nên tìm bằng
 * `documentRootLocatorFactory()` — `TestbedHarnessEnvironment.documentRootLoader(fixture)` ở nơi dùng, hay
 * `MenuTriggerHarness.getMenu()`.
 */
export class MenuHarness extends ComponentHarness {
  static hostSelector = '[role="menu"]';

  static with(options: MenuHarnessFilters = {}): HarnessPredicate<MenuHarness> {
    return new HarnessPredicate(MenuHarness, options).addOption(
      'label',
      options.label,
      (h, label) => HarnessPredicate.stringMatches(h.getLabel(), label),
    );
  }

  /** Tên truy cập của hộp. */
  async getLabel(): Promise<string | null> {
    return (await this.host()).getAttribute('aria-label');
  }

  /** Dòng tiêu đề trong hộp; `null` khi không có — `core-menu-list` không có tiêu đề. */
  async getHeader(): Promise<string | null> {
    const header = await this.locatorForOptional('.core-menu__label')();
    return header ? (await header.text()).trim() : null;
  }

  async getItems(filter: MenuItemHarnessFilters = {}): Promise<MenuItemHarness[]> {
    return this.locatorForAll(MenuItemHarness.with(filter))();
  }

  /**
   * Gửi một phím tới mục đang giữ focus; không mục nào giữ focus thì tới hộp. Gửi tới phần tử sẽ đưa focus vào
   * nó, nên không gửi tới phần tử khác mục đang giữ focus — việc đó làm đổi chỗ trỏ của người dùng.
   */
  async pressKey(key: TestKey | string): Promise<void> {
    for (const muc of await this.getItems()) {
      if (await muc.isFocused()) {
        await (await muc.host()).sendKeys(key as never);
        return;
      }
    }
    await (await this.host()).sendKeys(key as never);
  }
}

export interface MenuTriggerHarnessFilters extends BaseHarnessFilters {
  /** Chỉ lấy nút mở có `aria-label` khớp. */
  ariaLabel?: string | RegExp;
}

/** Harness của nút mở menu (`[coreMenuTriggerFor]`). */
export class MenuTriggerHarness extends ComponentHarness {
  // `[coreMenuTriggerFor]` là binding thuộc tính — không để lại thuộc tính DOM; CdkMenuTrigger (hostDirective) gắn lớp `cdk-menu-trigger`.
  static hostSelector = '.cdk-menu-trigger, [data-menu-trigger]';

  static with(options: MenuTriggerHarnessFilters = {}): HarnessPredicate<MenuTriggerHarness> {
    return new HarnessPredicate(MenuTriggerHarness, options).addOption(
      'ariaLabel',
      options.ariaLabel,
      async (h, ariaLabel) =>
        HarnessPredicate.stringMatches(
          (await (await h.host()).getAttribute('aria-label')) ?? '',
          ariaLabel,
        ),
    );
  }

  async isOpen(): Promise<boolean> {
    return (await (await this.host()).getAttribute('aria-expanded')) === 'true';
  }

  /** Mở menu bằng cú bấm vào nút. Đang mở thì không làm gì. */
  async open(): Promise<void> {
    if (!(await this.isOpen())) {
      await (await this.host()).click();
    }
  }

  /** Đóng menu bằng cú bấm vào nút. Đang đóng thì không làm gì. */
  async close(): Promise<void> {
    if (await this.isOpen()) {
      await (await this.host()).click();
    }
  }

  /** Hộp menu mà nút này điều khiển (`aria-controls`); `null` khi đang đóng. */
  async getMenu(): Promise<MenuHarness | null> {
    const id = await (await this.host()).getAttribute('aria-controls');
    if (!id || !(await this.isOpen())) {
      return null;
    }
    return this.documentRootLocatorFactory().locatorForOptional(
      MenuHarness.with({ selector: `[id="${id}"]` }),
    )();
  }
}
