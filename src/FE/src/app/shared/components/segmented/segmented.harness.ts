import { ComponentHarness, HarnessPredicate, type BaseHarnessFilters } from '@angular/cdk/testing';

export interface SegmentedHarnessFilters extends BaseHarnessFilters {
  /** Chỉ lấy nhóm có tên (legend) khớp. */
  label?: string | RegExp;
}

export interface SegmentedOptionState {
  readonly label: string;
  readonly value: string;
  readonly selected: boolean;
  readonly disabled: boolean;
}

/** Harness của `core-segmented` (Design/Components/Segmented.md, mục Harness). Không bám DOM bên trong. */
export class SegmentedHarness extends ComponentHarness {
  static hostSelector = 'core-segmented';

  static with(options: SegmentedHarnessFilters = {}): HarnessPredicate<SegmentedHarness> {
    return new HarnessPredicate(SegmentedHarness, options).addOption(
      'label',
      options.label,
      async (h, label) => HarnessPredicate.stringMatches(await h.getLabel(), label),
    );
  }

  private readonly group = this.locatorFor('fieldset');
  private readonly legend = this.locatorFor('legend');
  private readonly optionEls = this.locatorForAll('.core-segmented__option');
  private readonly radios = this.locatorForAll('input[type="radio"]');

  /** Tên nhóm — chữ của `legend`, hiện hay ẩn thị giác đều đọc được. */
  async getLabel(): Promise<string> {
    return (await (await this.legend()).text()).trim();
  }

  /** `true` khi `showLabel` bật (legend không mang lớp ẩn-về-thị-giác). */
  async isLabelShown(): Promise<boolean> {
    return !(await (await this.legend()).hasClass('core-visually-hidden'));
  }

  async getOptions(): Promise<SegmentedOptionState[]> {
    const nhan = await this.optionEls();
    const radio = await this.radios();
    const ds: SegmentedOptionState[] = [];
    for (let i = 0; i < radio.length; i++) {
      ds.push({
        label: (await nhan[i].text()).trim(),
        value: await radio[i].getProperty<string>('value'),
        selected: await radio[i].getProperty<boolean>('checked'),
        disabled: await radio[i].getProperty<boolean>('disabled'),
      });
    }
    return ds;
  }

  async getSelectedLabel(): Promise<string | null> {
    return (await this.getOptions()).find((o) => o.selected)?.label ?? null;
  }

  /**
   * Chọn theo nhãn hay giá trị. Không làm gì với option khoá, khi cả nhóm khoá, hay khi `loading` — đúng thứ
   * người dùng làm được.
   */
  async select(by: { label?: string; value?: string }): Promise<void> {
    if ((await this.isDisabled()) || (await this.isBusy())) return;
    const ds = await this.getOptions();
    const i = ds.findIndex((o) =>
      by.label !== undefined ? o.label === by.label : o.value === by.value,
    );
    if (i < 0) throw new Error('SegmentedHarness.select: không có option khớp.');
    if (ds[i].disabled) return;
    await (await this.radios())[i].click();
  }

  async isDisabled(): Promise<boolean> {
    return (await (await this.group()).getProperty<boolean>('disabled')) === true;
  }

  async isBusy(): Promise<boolean> {
    return (await (await this.group()).getAttribute('aria-busy')) === 'true';
  }

  /** Đưa focus vào option đang chọn (hoặc option đầu chưa khoá khi chưa chọn). */
  async focus(): Promise<void> {
    const radio = await this.radios();
    const ds = await this.getOptions();
    const i = ds.findIndex((o) => o.selected);
    await radio[i >= 0 ? i : ds.findIndex((o) => !o.disabled)].focus();
  }

  async blur(): Promise<void> {
    for (const r of await this.radios()) await r.blur();
  }
}
