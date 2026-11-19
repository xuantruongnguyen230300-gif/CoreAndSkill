import { ComponentHarness, HarnessPredicate, type BaseHarnessFilters } from '@angular/cdk/testing';

import type { CoreIconSize } from './icon.component';
import type { CoreIconName } from './sinh-du-lieu-icon';

export interface IconHarnessFilters extends BaseHarnessFilters {
  /** Chỉ lấy icon có đúng tên này (đọc qua `data-icon`). */
  name?: CoreIconName;
}

/** Harness của `core-icon` (Design/Components/Icon.md, checklist API mục 7). */
export class IconHarness extends ComponentHarness {
  static hostSelector = 'core-icon';

  static with(options: IconHarnessFilters = {}): HarnessPredicate<IconHarness> {
    return new HarnessPredicate(IconHarness, options).addOption('name', options.name, (h, name) =>
      HarnessPredicate.stringMatches(h.getName(), name),
    );
  }

  private readonly svg = this.locatorFor('svg');

  /** Tên icon, đọc từ `data-icon` của phần tử chủ — không đọc `path`. */
  async getName(): Promise<string> {
    return (await (await this.host()).getAttribute('data-icon')) ?? '';
  }

  /** Cỡ đã đặt qua input `size`; `null` khi icon kế thừa cỡ từ component chứa nó. */
  async getSize(): Promise<CoreIconSize | null> {
    const giaTri = await (await this.host()).getAttribute('data-size');
    return giaTri === 'sm' || giaTri === 'md' || giaTri === 'lg' ? giaTri : null;
  }

  /** `label` đang đặt; `null` khi icon trang trí. */
  async getLabel(): Promise<string | null> {
    return (await this.svg()).getAttribute('aria-label');
  }

  /** Icon đang là trang trí: ẩn với trình đọc màn hình, không có tên truy cập. */
  async isDecorative(): Promise<boolean> {
    return (await (await this.svg()).getAttribute('aria-hidden')) === 'true';
  }
}
