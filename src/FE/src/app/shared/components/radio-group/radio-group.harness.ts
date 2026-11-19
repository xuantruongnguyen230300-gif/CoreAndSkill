import { ComponentHarness, HarnessPredicate, type BaseHarnessFilters } from '@angular/cdk/testing';

export interface RadioHarnessFilters extends BaseHarnessFilters {
  /** Chỉ lấy phương án có nhãn khớp (chuỗi đủ hay biểu thức chính quy). */
  label?: string | RegExp;
  /** Chỉ lấy phương án đang chọn (hay không chọn). */
  checked?: boolean;
}

export interface RadioGroupHarnessFilters extends BaseHarnessFilters {
  /** Chỉ lấy nhóm có legend khớp. */
  label?: string | RegExp;
}

/** Harness của `core-radio` (Design/Components/RadioGroup.md, mục Harness). Không bám DOM bên trong. */
export class RadioHarness extends ComponentHarness {
  static hostSelector = 'core-radio';

  static with(options: RadioHarnessFilters = {}): HarnessPredicate<RadioHarness> {
    return new HarnessPredicate(RadioHarness, options)
      .addOption('label', options.label, (h, label) =>
        HarnessPredicate.stringMatches(h.getLabelText(), label),
      )
      .addOption(
        'checked',
        options.checked,
        async (h, checked) => (await h.isChecked()) === checked,
      );
  }

  private readonly input = this.locatorFor('input[type="radio"]');
  private readonly text = this.locatorFor('.core-radio__text');
  private readonly hint = this.locatorForOptional('.core-radio__hint');

  async getLabelText(): Promise<string> {
    return (await this.text()).text();
  }

  async getHint(): Promise<string | null> {
    return (await this.hint())?.text() ?? null;
  }

  /** `isChecked()` là câu trả lời của `<input>` gốc. */
  async isChecked(): Promise<boolean> {
    return (await this.input()).getProperty<boolean>('checked');
  }

  async isDisabled(): Promise<boolean> {
    return (await this.input()).getProperty<boolean>('disabled');
  }

  /** Bấm phương án như người dùng. Không làm gì khi phương án `disabled` hay nhóm `readonly`. */
  async select(): Promise<void> {
    if (await this.isDisabled()) return;
    await (await this.input()).click();
  }

  async focus(): Promise<void> {
    await (await this.input()).focus();
  }

  async isFocused(): Promise<boolean> {
    return (await this.input()).isFocused();
  }
}

/** Harness của `core-radio-group` (Design/Components/RadioGroup.md, mục Harness). */
export class RadioGroupHarness extends ComponentHarness {
  static hostSelector = 'core-radio-group';

  static with(options: RadioGroupHarnessFilters = {}): HarnessPredicate<RadioGroupHarness> {
    return new HarnessPredicate(RadioGroupHarness, options).addOption(
      'label',
      options.label,
      (h, label) => HarnessPredicate.stringMatches(h.getLabelText(), label),
    );
  }

  private readonly fieldset = this.locatorFor('fieldset');
  private readonly legend = this.locatorFor('legend');
  private readonly hint = this.locatorForOptional('.core-radio-group__hint');
  private readonly error = this.locatorForOptional('.core-radio-group__error');
  private readonly required = this.locatorForOptional('.core-radio-group__required');

  /** Chữ của legend, không kể dấu `*` bắt buộc. Legend ẩn (`hideLabel`) vẫn được đọc. */
  async getLabelText(): Promise<string> {
    return (await this.legend()).text({ exclude: '.core-radio-group__required' });
  }

  async getHint(): Promise<string | null> {
    return (await this.hint())?.text() ?? null;
  }

  /** `null` khi không có lỗi (chỗ giữ sẵn rỗng). */
  async getError(): Promise<string | null> {
    return (await (await this.error())?.text()) || null;
  }

  async isRequired(): Promise<boolean> {
    return (await this.required()) !== null;
  }

  async isDisabled(): Promise<boolean> {
    return (await this.fieldset()).getProperty<boolean>('disabled');
  }

  async isReadonly(): Promise<boolean> {
    return (await (await this.fieldset()).getAttribute('aria-readonly')) === 'true';
  }

  async isInvalid(): Promise<boolean> {
    return (await (await this.fieldset()).getAttribute('aria-invalid')) === 'true';
  }

  async getRadios(filter: RadioHarnessFilters = {}): Promise<RadioHarness[]> {
    return this.locatorForAll(RadioHarness.with(filter))();
  }

  /** Nhãn của phương án đang chọn; `null` khi chưa chọn. */
  async getSelectedLabel(): Promise<string | null> {
    const [dangChon] = await this.getRadios({ checked: true });
    return dangChon ? dangChon.getLabelText() : null;
  }

  /** Không làm gì khi nhóm `readonly` hay `disabled`. */
  async selectByLabel(text: string | RegExp): Promise<void> {
    if ((await this.isReadonly()) || (await this.isDisabled())) return;
    const [radio] = await this.getRadios({ label: text });
    await radio.select();
  }
}
