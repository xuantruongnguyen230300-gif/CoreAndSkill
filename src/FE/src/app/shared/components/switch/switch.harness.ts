import { ComponentHarness, HarnessPredicate, type BaseHarnessFilters } from '@angular/cdk/testing';

export interface SwitchHarnessFilters extends BaseHarnessFilters {
  /** Chỉ lấy công tắc có nhãn khớp (chuỗi đủ hay biểu thức chính quy). */
  label?: string | RegExp;
  /** Chỉ lấy công tắc đang bật (hay đang tắt). */
  checked?: boolean;
}

/** Harness của `core-switch` (Design/Components/Switch.md, mục Harness). Không bám DOM bên trong. */
export class SwitchHarness extends ComponentHarness {
  static hostSelector = 'core-switch';

  static with(options: SwitchHarnessFilters = {}): HarnessPredicate<SwitchHarness> {
    return new HarnessPredicate(SwitchHarness, options)
      .addOption('label', options.label, (h, label) =>
        HarnessPredicate.stringMatches(h.getLabelText(), label),
      )
      .addOption(
        'checked',
        options.checked,
        async (h, checked) => (await h.isChecked()) === checked,
      );
  }

  private readonly control = this.locatorFor('button[role="switch"]');
  private readonly label = this.locatorFor('.core-switch__label');
  private readonly hint = this.locatorForOptional('.core-switch__hint');
  private readonly state = this.locatorForOptional('.core-switch__state');

  async isChecked(): Promise<boolean> {
    return (await (await this.control()).getAttribute('aria-checked')) === 'true';
  }

  async isDisabled(): Promise<boolean> {
    return (await this.control()).getProperty<boolean>('disabled');
  }

  async isReadonly(): Promise<boolean> {
    return (await (await this.control()).getAttribute('aria-readonly')) === 'true';
  }

  async getLabelText(): Promise<string> {
    return (await this.label()).text();
  }

  async getHint(): Promise<string | null> {
    return (await this.hint())?.text() ?? null;
  }

  /** Chữ trạng thái ("Bật"/"Tắt"); `null` khi nơi dùng không bật `showState`. */
  async getStateText(): Promise<string | null> {
    return (await this.state())?.text() ?? null;
  }

  /** Bấm công tắc như người dùng. Không làm gì khi `disabled`; khi `readonly` bấm không đổi gì (hành vi của component). */
  async toggle(): Promise<void> {
    if (await this.isDisabled()) return;
    await (await this.control()).click();
  }

  /** Không làm gì khi công tắc `readonly` hay `disabled`. */
  async check(): Promise<void> {
    if (!(await this.isChecked()) && (await this.coTheDoi())) await this.toggle();
  }

  /** Không làm gì khi công tắc `readonly` hay `disabled`. */
  async uncheck(): Promise<void> {
    if ((await this.isChecked()) && (await this.coTheDoi())) await this.toggle();
  }

  async focus(): Promise<void> {
    await (await this.control()).focus();
  }

  async blur(): Promise<void> {
    await (await this.control()).blur();
  }

  async isFocused(): Promise<boolean> {
    return (await this.control()).isFocused();
  }

  private async coTheDoi(): Promise<boolean> {
    return !(await this.isDisabled()) && !(await this.isReadonly());
  }
}
