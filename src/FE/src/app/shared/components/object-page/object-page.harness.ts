import { ComponentHarness } from '@angular/cdk/testing';

import type { CoreObjectPageHeaderState } from './public-api';

/**
 * Harness của `core-object-page` (Design/Components/ObjectPage.md mục *Harness*): liệt kê phần, phần hiện hành, trạng
 * thái đầu trang, thu gọn / mở rộng, ghim, có thanh chân hay không. Đi tới một phần bằng cách bấm neo hay tab của nó.
 */
export class ObjectPageHarness extends ComponentHarness {
  static hostSelector = 'core-object-page';

  private readonly navItems = this.locatorForAll('.core-object-page-nav__item');
  private readonly sections = this.locatorForAll('.core-object-page-section');
  private readonly toggle = this.locatorForOptional('[data-header-toggle]');
  private readonly pinButton = this.locatorForOptional('[data-header-pin]');
  private readonly footer = this.locatorForOptional('.core-object-page__footer');

  /** Tiêu đề từng phần theo thứ tự, đọc từ thanh neo hay tab (cả khi chế độ tab chỉ dựng phần đã mở). */
  async getSectionTitles(): Promise<string[]> {
    return Promise.all((await this.navItems()).map(async (item) => (await item.text()).trim()));
  }

  /** `id` của phần hiện hành: neo đang thấy (`aria-current`) hay tab đang chọn (`aria-selected`). */
  async getCurrentSection(): Promise<string | null> {
    const host = await this.host();
    const items = await this.navItems();
    const sections = await this.sections();
    for (let i = 0; i < items.length; i++) {
      const current =
        (await items[i].getAttribute('aria-current')) === 'true' ||
        (await items[i].getAttribute('aria-selected')) === 'true';
      if (current)
        return (await host.getAttribute('data-navigation')) === 'tabs'
          ? await this.tabSectionId(items[i])
          : ((await sections[i]?.getAttribute('id')) ?? null);
    }
    return null;
  }

  private async tabSectionId(tab: {
    getAttribute(name: string): Promise<string | null>;
  }): Promise<string | null> {
    return tab.getAttribute('aria-controls');
  }

  /** Giá trị `data-header` của phần tử gốc; `null` khi trang không có header. */
  async getHeaderState(): Promise<CoreObjectPageHeaderState | null> {
    return (await (
      await this.host()
    ).getAttribute('data-header')) as CoreObjectPageHeaderState | null;
  }

  /** Bấm neo hay tab có tiêu đề này. */
  async goTo(title: string): Promise<void> {
    for (const item of await this.navItems()) {
      if ((await item.text()).trim() === title) return item.click();
    }
    throw new Error(`Không có phần "${title}" trên thanh neo.`);
  }

  async collapseHeader(): Promise<void> {
    await this.setHeaderShown(false);
  }

  async expandHeader(): Promise<void> {
    await this.setHeaderShown(true);
  }

  private async setHeaderShown(shown: boolean): Promise<void> {
    const button = await this.toggle();
    if (!button) throw new Error('Trang không có nút thu gọn / mở rộng.');
    if (((await button.getAttribute('aria-expanded')) === 'true') !== shown) await button.click();
  }

  async pin(): Promise<void> {
    await this.setPinned(true);
  }

  async unpin(): Promise<void> {
    await this.setPinned(false);
  }

  private async setPinned(pinned: boolean): Promise<void> {
    const button = await this.pinButton();
    if (!button) throw new Error('Nút ghim đang ẩn (trang hẹp hay header quá cao).');
    if ((await this.isPinned()) !== pinned) await button.click();
  }

  async isPinned(): Promise<boolean> {
    const button = await this.pinButton();
    return !!button && (await button.getAttribute('aria-pressed')) === 'true';
  }

  /** Thanh chân dính chỉ có khi khe `[coreObjectPageFooter]` có nội dung. */
  async hasFooter(): Promise<boolean> {
    const footer = await this.footer();
    return !!footer && (await footer.getProperty<number>('childElementCount')) > 0;
  }
}
