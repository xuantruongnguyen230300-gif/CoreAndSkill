import { ComponentHarness, HarnessPredicate, type BaseHarnessFilters } from '@angular/cdk/testing';

export interface AvatarHarnessFilters extends BaseHarnessFilters {
  /** Chữ cái đầu đang hiện (không áp dụng khi hiện ảnh). */
  initials?: string;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Harness của `core-avatar` (Design/Components/Avatar.md, checklist API mục 7). Đọc qua thuộc tính `data-`, `alt` và
 * chữ ẩn — không đọc lớp CSS ngoài vùng nội dung.
 */
export class AvatarHarness extends ComponentHarness {
  static hostSelector = 'core-avatar';

  static with(options: AvatarHarnessFilters = {}): HarnessPredicate<AvatarHarness> {
    return new HarnessPredicate(AvatarHarness, options)
      .addOption(
        'initials',
        options.initials,
        async (h, initials) => (await h.getInitials()) === initials,
      )
      .addOption('size', options.size, async (h, size) => (await h.getSize()) === size);
  }

  /** Chữ cái đầu; rỗng khi hiện ảnh hay hình người. */
  async getInitials(): Promise<string> {
    const el = await this.locatorForOptional('.core-avatar__initials')();
    return el ? (await el.text()).trim() : '';
  }

  async hasImage(): Promise<boolean> {
    return (await this.locatorForOptional('img')()) !== null;
  }

  async getTone(): Promise<number> {
    return Number(await (await this.host()).getAttribute('data-tone'));
  }

  async getSize(): Promise<'sm' | 'md' | 'lg'> {
    return (await (await this.host()).getAttribute('data-size')) as 'sm' | 'md' | 'lg';
  }

  /** Tên truy cập: `alt` của ảnh (không rỗng) hay chữ ẩn; `null` khi avatar trang trí. */
  async getLabel(): Promise<string | null> {
    const img = await this.locatorForOptional('img')();
    if (img) return (await img.getAttribute('alt')) || null;
    const hidden = await this.locatorForOptional('.core-visually-hidden')();
    return hidden ? hidden.text() : null;
  }
}
