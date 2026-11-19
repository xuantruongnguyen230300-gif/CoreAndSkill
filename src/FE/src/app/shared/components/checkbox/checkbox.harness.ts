import { ComponentHarness, HarnessPredicate, type BaseHarnessFilters } from '@angular/cdk/testing';

export interface CheckboxHarnessFilters extends BaseHarnessFilters {
  /** Chỉ lấy ô có nhãn khớp (chuỗi đủ hay biểu thức chính quy). */
  label?: string | RegExp;
  /** Chỉ lấy ô đang chọn (hay không chọn). */
  checked?: boolean;
}

export interface CheckboxGroupHarnessFilters extends BaseHarnessFilters {
  /** Chỉ lấy nhóm có legend khớp. */
  label?: string | RegExp;
}

/** Harness của `core-checkbox` (Design/Components/Checkbox.md, mục Harness). Không bám DOM bên trong. */
export class CheckboxHarness extends ComponentHarness {
  static hostSelector = 'core-checkbox';

  static with(options: CheckboxHarnessFilters = {}): HarnessPredicate<CheckboxHarness> {
    return new HarnessPredicate(CheckboxHarness, options)
      .addOption('label', options.label, (h, label) =>
        HarnessPredicate.stringMatches(h.getLabelText(), label),
      )
      .addOption(
        'checked',
        options.checked,
        async (h, checked) => (await h.isChecked()) === checked,
      );
  }

  private readonly input = this.locatorFor('input[type="checkbox"]');
  private readonly text = this.locatorFor('.core-checkbox__text');
  private readonly hint = this.locatorForOptional('.core-checkbox__hint');
  private readonly error = this.locatorForOptional('.core-checkbox__error');

  /** `isChecked()` là câu trả lời của `<input>` gốc. */
  async isChecked(): Promise<boolean> {
    return (await this.input()).getProperty<boolean>('checked');
  }

  async isIndeterminate(): Promise<boolean> {
    return (await this.input()).getProperty<boolean>('indeterminate');
  }

  async isDisabled(): Promise<boolean> {
    return (await this.input()).getProperty<boolean>('disabled');
  }

  async isReadonly(): Promise<boolean> {
    return (await (await this.input()).getAttribute('aria-readonly')) === 'true';
  }

  async isRequired(): Promise<boolean> {
    return (await (await this.input()).getAttribute('aria-required')) === 'true';
  }

  async isInvalid(): Promise<boolean> {
    return (await (await this.input()).getAttribute('aria-invalid')) === 'true';
  }

  /** Chữ của nhãn, không kể dấu `*` bắt buộc. Nhãn ẩn (`hideLabel`) vẫn được đọc. */
  async getLabelText(): Promise<string> {
    return (await this.text()).text({ exclude: '.core-checkbox__required' });
  }

  async getHint(): Promise<string | null> {
    return (await this.hint())?.text() ?? null;
  }

  async getError(): Promise<string | null> {
    return (await (await this.error())?.text()) || null;
  }

  /** Chữ mà `aria-describedby` trỏ tới, theo thứ tự id; `''` khi ô không có mô tả. */
  async getDescription(): Promise<string> {
    const ids = ((await (await this.input()).getAttribute('aria-describedby')) ?? '')
      .split(/\s+/)
      .filter(Boolean);
    const goc = this.documentRootLocatorFactory();
    const chu: string[] = [];
    for (const id of ids) {
      const phanTu = await goc.locatorForOptional(`[id="${id}"]`)();
      if (phanTu) chu.push(await phanTu.text());
    }
    return chu.join(' ');
  }

  /** Không làm gì khi ô `readonly` hay `disabled`. */
  async check(): Promise<void> {
    if (!(await this.isChecked()) && (await this.coTheDoi())) await this.toggle();
  }

  /** Không làm gì khi ô `readonly` hay `disabled`. */
  async uncheck(): Promise<void> {
    if ((await this.isChecked()) && (await this.coTheDoi())) await this.toggle();
  }

  /** Bấm ô như người dùng; `shift` giữ Shift lúc bấm (`toggled.shiftKey = true`). */
  async toggle(options: { shift?: boolean } = {}): Promise<void> {
    await (await this.input()).click({ shift: options.shift ?? false });
  }

  async focus(): Promise<void> {
    await (await this.input()).focus();
  }

  async blur(): Promise<void> {
    await (await this.input()).blur();
  }

  async isFocused(): Promise<boolean> {
    return (await this.input()).isFocused();
  }

  private async coTheDoi(): Promise<boolean> {
    return !(await this.isDisabled()) && !(await this.isReadonly());
  }
}

/** Harness của `core-checkbox-group` (Design/Components/Checkbox.md, mục Harness). */
export class CheckboxGroupHarness extends ComponentHarness {
  static hostSelector = 'core-checkbox-group';

  static with(options: CheckboxGroupHarnessFilters = {}): HarnessPredicate<CheckboxGroupHarness> {
    return new HarnessPredicate(CheckboxGroupHarness, options).addOption(
      'label',
      options.label,
      (h, label) => HarnessPredicate.stringMatches(h.getLabelText(), label),
    );
  }

  private readonly fieldset = this.locatorFor('fieldset');
  private readonly legend = this.locatorFor('legend');
  private readonly hint = this.locatorForOptional('.core-checkbox-group__hint');
  private readonly error = this.locatorForOptional('.core-checkbox-group__error');
  private readonly required = this.locatorForOptional('.core-checkbox-group__required');

  /** Chữ của legend, không kể dấu `*` và chữ ẩn "(bắt buộc)". */
  async getLabelText(): Promise<string> {
    return (await this.legend()).text({
      exclude: '.core-checkbox-group__required, .core-visually-hidden',
    });
  }

  async getHint(): Promise<string | null> {
    return (await this.hint())?.text() ?? null;
  }

  async getError(): Promise<string | null> {
    return (await (await this.error())?.text()) || null;
  }

  async isRequired(): Promise<boolean> {
    return (await this.required()) !== null;
  }

  async isDisabled(): Promise<boolean> {
    return (await this.fieldset()).getProperty<boolean>('disabled');
  }

  async getCheckboxes(filter: CheckboxHarnessFilters = {}): Promise<CheckboxHarness[]> {
    return this.locatorForAll(CheckboxHarness.with(filter))();
  }
}
