import { ComponentHarness, HarnessPredicate, type BaseHarnessFilters } from '@angular/cdk/testing';

import type {
  CoreButtonSize as ButtonSize,
  CoreButtonVariant as ButtonVariant,
} from './public-api';

export interface ButtonHarnessFilters extends BaseHarnessFilters {
  /** Chữ nhìn thấy của nút — chuỗi hay `RegExp`; so trên nội dung đã cắt khoảng trắng đầu cuối. */
  text?: string | RegExp;
  variant?: ButtonVariant;
}

/**
 * Harness của `coreButton` / `appIconButton` (Design/Components/Button.md, checklist API mục 7).
 * Đọc trạng thái qua thuộc tính `data-` và `aria-` của phần tử chủ — không đọc lớp CSS.
 */
export class ButtonHarness extends ComponentHarness {
  static hostSelector =
    'button[coreButton], a[coreButton], button[coreIconButton], a[coreIconButton]';

  static with(options: ButtonHarnessFilters = {}): HarnessPredicate<ButtonHarness> {
    return new HarnessPredicate(ButtonHarness, options)
      .addOption('text', options.text, (h, text) =>
        HarnessPredicate.stringMatches(h.getText(), text),
      )
      .addOption(
        'variant',
        options.variant,
        async (h, variant) => (await h.getVariant()) === variant,
      );
  }

  /** Nhãn chữ nhìn thấy (rỗng ở nút chỉ-icon, hoặc chỉ có `Icon` trang trí). */
  async getText(): Promise<string> {
    return (await this.host()).text();
  }

  /** Tên truy cập: `aria-label` nếu có, không thì chữ nhìn thấy. */
  async getAccessibleName(): Promise<string> {
    return (await (await this.host()).getAttribute('aria-label')) ?? (await this.getText());
  }

  async getVariant(): Promise<ButtonVariant> {
    return (await (await this.host()).getAttribute('data-variant')) as ButtonVariant;
  }

  async getSize(): Promise<ButtonSize> {
    return (await (await this.host()).getAttribute('data-size')) as ButtonSize;
  }

  /** Khoá kích hoạt — đọc `aria-disabled`, vì nút không dùng `disabled` native. */
  async isDisabled(): Promise<boolean> {
    return (await (await this.host()).getAttribute('aria-disabled')) === 'true';
  }

  async isLoading(): Promise<boolean> {
    return (await (await this.host()).getAttribute('aria-busy')) === 'true';
  }

  /** Nút bật/tắt đang bật. `false` cả khi nút thường — phân biệt hai ca bằng `isToggle()`. */
  async isPressed(): Promise<boolean> {
    return (await (await this.host()).getAttribute('aria-pressed')) === 'true';
  }

  /** Nút có phải nút bật/tắt (mang `aria-pressed`, dù `true` hay `false`). */
  async isToggle(): Promise<boolean> {
    return (await (await this.host()).getAttribute('aria-pressed')) !== null;
  }

  async isIconOnly(): Promise<boolean> {
    return (await (await this.host()).getAttribute('data-icon-only')) !== null;
  }

  async click(): Promise<void> {
    return (await this.host()).click();
  }

  async focus(): Promise<void> {
    return (await this.host()).focus();
  }

  async isFocused(): Promise<boolean> {
    return (await this.host()).isFocused();
  }
}
