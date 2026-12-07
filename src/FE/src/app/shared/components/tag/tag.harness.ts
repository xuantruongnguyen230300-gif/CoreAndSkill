import { ComponentHarness, HarnessPredicate, type BaseHarnessFilters } from '@angular/cdk/testing';

import type { CoreTone } from './public-api';

export interface TagHarnessFilters extends BaseHarnessFilters {
  /** Nhãn chữ — chuỗi hay `RegExp`, so trên nội dung đã cắt khoảng trắng đầu cuối. */
  text?: string | RegExp;
  tone?: CoreTone;
}

/** Harness của `core-tag` (Design/Components/Tag.md, checklist API mục 7). Đọc qua thuộc tính `data-`, không đọc lớp CSS. */
export class TagHarness extends ComponentHarness {
  static hostSelector = 'core-tag';

  static with(options: TagHarnessFilters = {}): HarnessPredicate<TagHarness> {
    return new HarnessPredicate(TagHarness, options)
      .addOption('text', options.text, (h, text) =>
        HarnessPredicate.stringMatches(h.getText(), text),
      )
      .addOption('tone', options.tone, async (h, tone) => (await h.getTone()) === tone);
  }

  async getText(): Promise<string> {
    return (await this.host()).text();
  }

  async getTone(): Promise<CoreTone> {
    return (await (await this.host()).getAttribute('data-tone')) as CoreTone;
  }

  async hasIcon(): Promise<boolean> {
    return (await this.locatorForOptional('core-icon')()) !== null;
  }
}

export interface BadgeHarnessFilters extends BaseHarnessFilters {
  tone?: 'danger' | 'neutral' | 'brand' | 'accent';
}

/** Harness của `core-badge`: số hiển thị, câu cho trình đọc màn hình, tông, chế độ chấm. */
export class BadgeHarness extends ComponentHarness {
  static hostSelector = 'core-badge';

  static with(options: BadgeHarnessFilters = {}): HarnessPredicate<BadgeHarness> {
    return new HarnessPredicate(BadgeHarness, options).addOption(
      'tone',
      options.tone,
      async (h, tone) => (await h.getTone()) === tone,
    );
  }

  /** Số hiển thị ("99+" khi vượt `max`); rỗng ở chế độ chấm. */
  async getText(): Promise<string> {
    const shown = await this.locatorForOptional('span:not(.core-visually-hidden)')();
    return shown ? shown.text() : '';
  }

  /** Câu đọc cho trình đọc màn hình; rỗng khi không có `label`. */
  async getLabel(): Promise<string> {
    const label = await this.locatorForOptional('.core-visually-hidden')();
    return label ? label.text() : '';
  }

  async getTone(): Promise<'danger' | 'neutral' | 'brand' | 'accent'> {
    return (await (await this.host()).getAttribute('data-tone')) as
      'danger' | 'neutral' | 'brand' | 'accent';
  }

  async isDot(): Promise<boolean> {
    return (await (await this.host()).getAttribute('data-dot')) !== null;
  }
}
