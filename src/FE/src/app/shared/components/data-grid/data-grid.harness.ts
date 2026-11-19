import { ComponentHarness, type TestKey } from '@angular/cdk/testing';

import { PaginationHarness } from '../pagination/pagination.harness';
import { ToolbarHarness } from '../toolbar/toolbar.harness';

/** Một dòng đọc ra: khoá cột → chữ của ô. */
export type DataGridRowText = Record<string, string>;

/** Harness của `core-data-grid` (Design/Components/DataGrid.md mục *Harness*). */
export class DataGridHarness extends ComponentHarness {
  static hostSelector = 'core-data-grid';

  private readonly hang = this.locatorForAll('tbody tr[data-row]');
  private readonly bang = this.locatorFor('table');
  private readonly baoKetQua = this.locatorFor('[role="status"]');

  /** Dòng dữ liệu đang vẽ, mỗi dòng là chữ theo khoá cột. */
  async getRows(): Promise<DataGridRowText[]> {
    const ds = await this.hang();
    return Promise.all(ds.map((_, i) => this.dongThu(i)));
  }

  async getCell(row: number, key: string): Promise<string> {
    const o = await this.locatorFor(
      `tbody tr[data-row]:nth-child(${row + 1}) [data-col="${key}"]`,
    )();
    return (await o.text()).trim();
  }

  async sortBy(key: string): Promise<void> {
    await (await this.locatorFor(`thead [data-col="${key}"] button`)()).click();
  }

  /** Cột đang sắp xếp và chiều; `null` khi không cột nào. */
  async getSort(): Promise<{ key: string; direction: 'ascending' | 'descending' } | null> {
    const th = await this.locatorForOptional(
      'thead th[aria-sort="ascending"], thead th[aria-sort="descending"]',
    )();
    if (!th) return null;
    const key = (await th.getAttribute('data-col')) ?? '';
    const huong = (await th.getAttribute('aria-sort')) as 'ascending' | 'descending';
    return { key, direction: huong };
  }

  /** Có cột chọn không — chỉ khi màn khai hành động hàng loạt (DataGrid.md *Chọn nhiều dòng*). */
  async hasSelectionColumn(): Promise<boolean> {
    return (await this.locatorForOptional('thead th.o-chon')()) !== null;
  }

  async selectRow(i: number): Promise<void> {
    await (await this.locatorFor(`tbody tr[data-row]:nth-child(${i + 1}) .o-chon input`)()).click();
  }

  /** Ô tiêu đề: chọn hay bỏ cả trang đang xem. */
  async selectPage(): Promise<void> {
    await (await this.locatorFor('thead .o-chon input')()).click();
  }

  /** Bấm dải *Chọn tất cả N kết quả* trên Toolbar. */
  async selectAllResults(): Promise<void> {
    await (await this.locatorFor('core-toolbar [data-role="all-results-on"]')()).click();
  }

  /** Số dòng đang chọn trên trang đang xem. */
  async getSelectedCount(): Promise<number> {
    return (await this.locatorForAll('tbody tr[aria-selected="true"]')()).length;
  }

  async getState(): Promise<string | null> {
    return (await this.host()).getAttribute('data-state');
  }

  /** Câu của vùng báo kết quả duy nhất. */
  async getStatusText(): Promise<string> {
    return (await (await this.baoKetQua()).text()).replace(/\s+/g, ' ').trim();
  }

  async isBusy(): Promise<boolean> {
    return (await (await this.bang()).getAttribute('aria-busy')) === 'true';
  }

  /** Nút *Thử lại* của mẫu lỗi mặc định. */
  async retry(): Promise<void> {
    await (await this.locatorFor('[data-role="retry"]')()).click();
  }

  /** Bề rộng đang vẽ của cột (px, theo ô tiêu đề). */
  async getColumnWidth(key: string): Promise<number> {
    const th = await this.locatorFor(`thead [data-col="${key}"]`)();
    return Math.round((await th.getDimensions()).width);
  }

  /** Có tay cầm đổi cỡ không — cột `grow`, cột chọn, cột hành động thì không (DataGrid.md *Đổi cỡ cột*). */
  async isColumnResizable(key: string): Promise<boolean> {
    return (
      (await this.locatorForOptional(`thead [data-col="${key}"] [role="separator"]`)()) !== null
    );
  }

  /** Đổi cỡ bằng bàn phím trên tay cầm, như người dùng: mũi tên trái, phải, `Home`, `End`. */
  async resizeColumnWithKey(key: string, phim: TestKey): Promise<void> {
    const tayCam = await this.locatorFor(`thead [data-col="${key}"] [role="separator"]`)();
    await tayCam.focus();
    await tayCam.sendKeys(phim);
  }

  toolbar(): Promise<ToolbarHarness> {
    return this.locatorFor(ToolbarHarness)();
  }

  pagination(): Promise<PaginationHarness> {
    return this.locatorFor(PaginationHarness)();
  }

  private async dongThu(i: number): Promise<DataGridRowText> {
    const o = await this.locatorForAll(`tbody tr[data-row]:nth-child(${i + 1}) [data-col]`)();
    const out: DataGridRowText = {};
    for (const x of o) out[(await x.getAttribute('data-col')) ?? ''] = (await x.text()).trim();
    return out;
  }
}
