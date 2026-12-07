import { ComponentHarness, HarnessPredicate, type BaseHarnessFilters } from '@angular/cdk/testing';

export interface PageHeaderHarnessFilters extends BaseHarnessFilters {
  /** Tiêu đề trang — chuỗi hay `RegExp`. */
  title?: string | RegExp;
}

/** Một mục của đường dẫn. */
export class BreadcrumbItemHarness extends ComponentHarness {
  static hostSelector = '.core-breadcrumb__item';

  async getLabel(): Promise<string> {
    return (await this.host()).text();
  }

  /** Mục cuối — trang hiện tại, mang `aria-current="page"`. */
  async isCurrent(): Promise<boolean> {
    return (await this.locatorForOptional('[aria-current="page"]')()) !== null;
  }

  /** Mục đã gom vào ô chọn "Thêm" thì bị ẩn khỏi hàng. */
  async isCollapsed(): Promise<boolean> {
    return (await (await this.host()).getAttribute('data-collapsed')) !== null;
  }

  /** Bấm liên kết hay nút của mục; mục là chữ thường hay trang hiện tại thì không có gì để bấm. */
  async click(): Promise<void> {
    const target = await this.locatorForOptional('a, button')();
    if (!target) throw new Error('Mục đường dẫn này không có liên kết hay nút để bấm.');
    await target.click();
  }
}

/** Harness của `core-breadcrumb` (Design/Components/PageHeader.md mục *Harness*). */
export class BreadcrumbHarness extends ComponentHarness {
  static hostSelector = 'core-breadcrumb';

  /** Các mục theo thứ tự, gồm cả mục đã gom (lọc bằng `isCollapsed()`). */
  async getItems(): Promise<BreadcrumbItemHarness[]> {
    return this.locatorForAll(BreadcrumbItemHarness)();
  }

  /** Tên landmark (`aria-label` của `<nav>`). */
  async getLabelText(): Promise<string | null> {
    return (await this.locatorFor('nav')()).getAttribute('aria-label');
  }

  /** Nút "Thêm" gom mục đầu; `null` khi đường dẫn vừa một hàng. */
  async getOverflow(): Promise<{ label: string | null; click(): Promise<void> } | null> {
    const button = await this.locatorForOptional('.core-breadcrumb__more-button')();
    if (!button) return null;
    return { label: await button.getAttribute('aria-label'), click: () => button.click() };
  }
}

/**
 * Harness của hàng chính của `core-page-header` (Design/Components/PageHeader.md mục *Harness*, ADR-0172 quyết định 7):
 * gắn vào gốc hàng chính — có mặt ở cả hai chỗ nó có thể nằm (tại chỗ, hay ở thẻ của thanh đầu). Đường dẫn không nằm trong
 * hàng chính: ca cần nó tìm thẳng `BreadcrumbHarness`.
 */
export class PageHeaderHarness extends ComponentHarness {
  static hostSelector = '.core-page-header__row';

  static with(options: PageHeaderHarnessFilters = {}): HarnessPredicate<PageHeaderHarness> {
    return new HarnessPredicate(PageHeaderHarness, options).addOption(
      'title',
      options.title,
      (h, title) => HarnessPredicate.stringMatches(h.getTitle(), title),
    );
  }

  private readonly titleEl = this.locatorFor('.core-page-header__title');

  /** Chữ tiêu đề; rỗng khi `loading`. */
  async getTitle(): Promise<string> {
    return (await (await this.titleEl()).text()).trim();
  }

  /** Cấp thẻ tiêu đề (1 hay 2); `null` khi `loading` (chưa có heading). */
  async getHeadingLevel(): Promise<1 | 2 | null> {
    const tag = await (await this.titleEl()).getProperty<string>('tagName');
    return tag === 'H1' ? 1 : tag === 'H2' ? 2 : null;
  }

  /** Câu mô tả; `null` khi không có. */
  async getDescription(): Promise<string | null> {
    const el = await this.locatorForOptional('.core-page-header__description')();
    return el ? (await el.text()).trim() : null;
  }

  async isLoading(): Promise<boolean> {
    return (await (await this.titleEl()).getAttribute('aria-busy')) === 'true';
  }

  /** Đưa focus lên tiêu đề (ca dùng khi ứng dụng thay cả màn mà không đổi tuyến). */
  async focusTitle(): Promise<void> {
    await (await this.titleEl()).focus();
  }

  async isTitleFocused(): Promise<boolean> {
    return (await this.titleEl()).isFocused();
  }
}
