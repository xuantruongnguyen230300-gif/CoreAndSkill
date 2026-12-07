import {
  ComponentHarness,
  HarnessPredicate,
  type BaseHarnessFilters,
  type LocatorFactory,
} from '@angular/cdk/testing';

export interface ChartHarnessFilters extends BaseHarnessFilters {
  /** Tên biểu đồ (input `label`). */
  label?: string | RegExp;
  /** `data-state`: `ready`, `loading`, `empty`, `error`. */
  state?: string;
}

export interface ChartLegendItem {
  readonly label: string;
  /** `aria-pressed` của mục chú giải bật tắt; `null` ở chú giải danh sách thường. */
  readonly pressed: boolean | null;
  /** Giá trị đi kèm mục (số tiền, phần trăm); `null` khi không có. */
  readonly value: string | null;
}

/**
 * `core-chart` — Design/Components/Chart.md mục *API*, dòng 7. Canvas không đọc được qua DOM, nên **bảng số là bề mặt
 * kiểm**: `getTableRows()` đọc bảng ẩn thị giác, `openTable()` đọc bảng nhìn thấy trong hộp thoại.
 */
export class ChartHarness extends ComponentHarness {
  static hostSelector = 'core-chart';

  static with(options: ChartHarnessFilters = {}): HarnessPredicate<ChartHarness> {
    return new HarnessPredicate(ChartHarness, options)
      .addOption('label', options.label, async (h, label) =>
        HarnessPredicate.stringMatches(await h.getLabel(), label),
      )
      .addOption('state', options.state, async (h, state) => (await h.getState()) === state);
  }

  private readonly nhan = this.locatorFor('.core-chart__label');
  private readonly tomTat = this.locatorForOptional('.core-chart__summary');
  private readonly mucChuGiai = this.locatorForAll('.core-chart__legend-item');
  private readonly nutXemBang = this.locatorForOptional('.core-chart__footer button');
  private readonly nutThuLai = this.locatorForOptional('.core-chart__message button');
  private readonly goc = this.documentRootLocatorFactory();

  /** Tên biểu đồ — nhãn của khung (`aria-labelledby`). */
  async getLabel(): Promise<string> {
    return (await (await this.nhan()).text()).trim();
  }

  /** Câu kết luận (`aria-describedby`); `null` khi biểu đồ trang trí. */
  async getSummary(): Promise<string | null> {
    const el = await this.tomTat();
    return el ? (await el.text()).trim() : null;
  }

  /** `data-state` của khung: `ready`, `loading`, `empty` hay `error`. */
  async getState(): Promise<string | null> {
    return (await this.host()).getAttribute('data-state');
  }

  /** Bảng số ẩn thị giác: mỗi hàng là chữ các ô (ô đầu là nhãn nhóm). */
  async getTableRows(): Promise<string[][]> {
    return this.docBang(this.locatorFactory, '.core-chart__table');
  }

  async getLegend(): Promise<ChartLegendItem[]> {
    const items = await this.mucChuGiai();
    const out: ChartLegendItem[] = [];
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (!item) continue;
      const pressed = await item.getAttribute('aria-pressed');
      const nth = `.core-chart__legend-item:nth-child(${i + 1})`;
      const label = await this.locatorFor(`${nth} .core-chart__legend-label`)();
      const value = await this.locatorForOptional(`${nth} .core-chart__legend-value`)();
      out.push({
        label: (await label.text()).trim(),
        pressed: pressed === null ? null : pressed === 'true',
        value: value ? (await value.text()).trim() : null,
      });
    }
    return out;
  }

  /** Bấm mục chú giải bật tắt theo nhãn. */
  async toggleLegend(label: string): Promise<void> {
    const items = await this.mucChuGiai();
    const legend = await this.getLegend();
    const index = legend.findIndex((entry) => entry.label === label);
    const target = items[index];
    if (!target) throw new Error(`Không có mục chú giải "${label}".`);
    await target.click();
  }

  /** Bấm "Xem bảng số", trả các hàng của bảng nhìn thấy trong hộp thoại (đóng bằng `closeTable()`). */
  async openTable(): Promise<string[][]> {
    const nut = await this.nutXemBang();
    if (!nut) throw new Error('Không có nút "Xem bảng số" — biểu đồ đang rỗng.');
    await nut.click();
    return this.docBang(this.goc, '.core-dialog');
  }

  /** Đóng hộp thoại bảng số bằng nút Đóng. */
  async closeTable(): Promise<void> {
    await (await this.goc.locatorFor('.core-dialog button[aria-label="Đóng"]')()).click();
  }

  /** Bấm "Thử lại" ở khối lỗi nạp thư viện. */
  async clickRetry(): Promise<void> {
    const nut = await this.nutThuLai();
    if (!nut) throw new Error('Không có nút "Thử lại" — biểu đồ không ở trạng thái lỗi.');
    await nut.click();
  }

  /** Đọc `tbody tr` của bảng nằm dưới `goc`: chữ từng ô, theo hàng. */
  private async docBang(factory: LocatorFactory, goc: string): Promise<string[][]> {
    const rows = await factory.locatorForAll(`${goc} tbody tr`)();
    const out: string[][] = [];
    for (let i = 0; i < rows.length; i++) {
      const cells = await factory.locatorForAll(`${goc} tbody tr:nth-child(${i + 1}) > *`)();
      out.push(await Promise.all(cells.map(async (cell) => (await cell.text()).trim())));
    }
    return out;
  }
}
