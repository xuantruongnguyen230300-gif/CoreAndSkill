import {
  ComponentHarness,
  HarnessPredicate,
  TestKey,
  type BaseHarnessFilters,
} from '@angular/cdk/testing';

export interface ComboboxHarnessFilters extends BaseHarnessFilters {
  /** Chỉ lấy ô có tên truy cập khớp (`aria-label`, hay nhãn của `core-form-field` bọc nó). */
  label?: string | RegExp;
}

export interface ComboboxOptionState {
  readonly label: string;
  readonly description: string | null;
  readonly selected: boolean;
}

/**
 * Harness của `core-combobox` (Design/Components/Combobox.md, mục Harness). Không bám DOM bên trong.
 * Danh sách mở nằm trong lớp phủ nên được lấy qua bộ định vị gốc của tài liệu, không qua `hostSelector`.
 * `typeText` gõ từng ký tự như người dùng nên `debounce` và `minChars` chạy thật.
 */
export class ComboboxHarness extends ComponentHarness {
  static hostSelector = 'core-combobox';

  static with(options: ComboboxHarnessFilters = {}): HarnessPredicate<ComboboxHarness> {
    return new HarnessPredicate(ComboboxHarness, options).addOption(
      'label',
      options.label,
      async (h, label) => HarnessPredicate.stringMatches(await h.getAccessibleName(), label),
    );
  }

  private readonly input = this.locatorFor('input[role="combobox"]');
  private readonly tokenTexts = this.locatorForAll('.core-combobox__token-text');
  private readonly clearButton = this.locatorForOptional('.core-combobox__clear');
  private readonly overlay = this.documentRootLocatorFactory();

  /** Chữ trong ô gõ: nhãn đã chọn (chọn một) hay chữ đang gõ dở. */
  async getText(): Promise<string> {
    return (await this.input()).getProperty<string>('value');
  }

  /** Nhãn của giá trị đang chọn khi chọn một; `null` khi chưa chọn. */
  async getValue(): Promise<string | null> {
    return (await this.getText()) || null;
  }

  /** Nhãn từng token theo thứ tự chọn, kể cả token gộp vào chip "+N". */
  async getValues(): Promise<string[]> {
    return Promise.all((await this.tokenTexts()).map(async (token) => (await token.text()).trim()));
  }

  async isOpen(): Promise<boolean> {
    return (await (await this.input()).getAttribute('aria-expanded')) === 'true';
  }

  async isDisabled(): Promise<boolean> {
    return (await this.input()).getProperty<boolean>('disabled');
  }

  async isReadonly(): Promise<boolean> {
    return (await this.input()).getProperty<boolean>('readOnly');
  }

  /** Đang tải `options`: danh sách mở mang `aria-busy`. Danh sách đóng thì `false`. */
  async isBusy(): Promise<boolean> {
    const listbox = await this.overlay.locatorForOptional('.core-combobox__listbox')();
    return !!listbox && (await listbox.getAttribute('aria-busy')) === 'true';
  }

  async isFocused(): Promise<boolean> {
    return (await this.input()).isFocused();
  }

  async open(): Promise<void> {
    if (!(await this.isOpen())) await (await this.input()).click();
  }

  async close(): Promise<void> {
    if (await this.isOpen()) await (await this.input()).sendKeys(TestKey.ESCAPE);
  }

  /** Gõ từng ký tự vào ô như người dùng. */
  async typeText(text: string): Promise<void> {
    await (await this.input()).sendKeys(text);
  }

  async getOptions(): Promise<ComboboxOptionState[]> {
    const rows = await this.overlay.locatorForAll('.core-combobox__option')();
    return Promise.all(
      rows.map(async (row) => {
        const description = (await row.text({ exclude: '.core-combobox__option-label' })).trim();
        return {
          label: (await row.text({ exclude: '.core-combobox__option-description' })).trim(),
          description: description || null,
          selected: (await row.getAttribute('data-selected')) !== null,
        };
      }),
    );
  }

  /** Dòng thông báo trong danh sách ("Đang tải…", "Không có kết quả…", "Gõ ít nhất…"); `null` khi không có. */
  async getMessage(): Promise<string | null> {
    const message = await this.overlay.locatorForOptional('.core-combobox__message')();
    return message ? (await message.text()).trim() : null;
  }

  /** Mở danh sách nếu cần rồi bấm mục có nhãn khớp. */
  async selectOption(label: string | RegExp): Promise<void> {
    await this.open();
    const rows = await this.overlay.locatorForAll('.core-combobox__option')();
    for (const row of rows) {
      const text = (await row.text({ exclude: '.core-combobox__option-description' })).trim();
      if (await HarnessPredicate.stringMatches(text, label)) {
        await row.click();
        return;
      }
    }
    throw new Error(`ComboboxHarness.selectOption: không có mục khớp "${String(label)}".`);
  }

  /** Bấm dấu × của token có nhãn khớp. */
  async removeToken(label: string | RegExp): Promise<void> {
    const labels = await this.getValues();
    const buttons = await this.locatorForAll('.core-combobox__token-remove')();
    for (let i = 0; i < labels.length; i++) {
      if (await HarnessPredicate.stringMatches(labels[i], label)) {
        await buttons[i].click();
        return;
      }
    }
    throw new Error(`ComboboxHarness.removeToken: không có token khớp "${String(label)}".`);
  }

  /** Bấm nút xoá lựa chọn (chọn một, `clearable`). Không làm gì khi không có nút. */
  async clear(): Promise<void> {
    await (await this.clearButton())?.click();
  }

  private async getAccessibleName(): Promise<string> {
    const input = await this.input();
    const own = await input.getAttribute('aria-label');
    if (own) return own;
    const id = await input.getAttribute('id');
    const label = id ? await this.overlay.locatorForOptional('label[for="' + id + '"]')() : null;
    return label ? (await label.text({ exclude: '.core-form-field__required' })).trim() : '';
  }
}
