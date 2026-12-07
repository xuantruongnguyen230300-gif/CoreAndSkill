import {
  ComponentHarness,
  HarnessPredicate,
  type BaseHarnessFilters,
  type TestElement,
} from '@angular/cdk/testing';

export interface CheckMatrixRowHarnessFilters extends BaseHarnessFilters {
  /** Nhãn hàng — chuỗi hay `RegExp`. */
  label?: string | RegExp;
}

/** Giá trị của ô tổng: bật hết, tắt hết, một phần. */
export type CheckMatrixBulkValue = boolean | 'mixed';

async function docHop(hop: TestElement): Promise<CheckMatrixBulkValue> {
  if (await hop.getProperty<boolean>('indeterminate')) return 'mixed';
  return hop.getProperty<boolean>('checked');
}

/** Bộ chọn ô tổng theo thuộc tính `data-bulk`: cả bảng, một cột, một hàng, một nhóm. */
export type CheckMatrixBulkScope =
  | { readonly all: true }
  | { readonly column: string }
  | { readonly row: string }
  | { readonly group: string };

function chonOTong(scope: CheckMatrixBulkScope): string {
  if ('all' in scope) return '[data-bulk="all"]';
  if ('column' in scope) return `[data-bulk="col:${scope.column}"]`;
  if ('row' in scope) return `[data-bulk="row:${scope.row}"]`;
  return `[data-bulk="group:${scope.group}"]`;
}

/** Một hàng của `core-check-matrix` (Design/Components/CheckMatrix.md mục *API* dòng 7). */
export class CheckMatrixRowHarness extends ComponentHarness {
  static hostSelector = 'core-check-matrix tr[data-row-key]';

  static with(options: CheckMatrixRowHarnessFilters = {}): HarnessPredicate<CheckMatrixRowHarness> {
    return new HarnessPredicate(CheckMatrixRowHarness, options).addOption(
      'label',
      options.label,
      (h, label) => HarnessPredicate.stringMatches(h.getLabel(), label),
    );
  }

  async getLabel(): Promise<string> {
    return (await this.locatorFor('.core-check-matrix__row-label')()).text();
  }

  /** Ô ở cột chung theo khoá ô — `null` khi hàng không có ô đó (ô vắng); `true` là đang bật. */
  async getCell(cellKey: string): Promise<boolean | null> {
    const hop = await this.locatorForOptional(`[data-cell-key="${cellKey}"] input`)();
    return hop ? hop.getProperty<boolean>('checked') : null;
  }

  /** Ô riêng theo nhãn nhìn thấy — `null` khi không có; `true` là đang bật. */
  async getExtra(label: string): Promise<boolean | null> {
    const ds = await this.locatorForAll('.core-check-matrix__extras .core-check-matrix__box')();
    for (const d of ds) {
      if (!(await d.text()).trim().startsWith(label)) continue;
      return d.matchesSelector(':has(input:checked)');
    }
    return null;
  }

  /** Ô tổng của hàng (mọi ô của màn): `true` là mọi ô đổi được đã bật, `'mixed'` là một phần. */
  async getBulk(): Promise<CheckMatrixBulkValue> {
    return docHop(await this.locatorFor(`[data-bulk^="row:"] input`)());
  }

  /** Bấm ô tổng của hàng. */
  async toggleBulk(): Promise<void> {
    await (await this.locatorFor(`[data-bulk^="row:"] input`)()).click();
  }

  async isChanged(cellKey: string): Promise<boolean> {
    const o = await this.locatorForOptional(`[data-cell-key="${cellKey}"]`)();
    return o ? (await o.getAttribute('data-changed')) !== null : false;
  }
}

/** Harness của `core-check-matrix`: nhóm, hàng, bấm ô, ô chỉ đọc, câu đọc lên. */
export class CheckMatrixHarness extends ComponentHarness {
  static hostSelector = 'core-check-matrix';

  /** Nhãn các nhóm theo thứ tự hiện. */
  async getGroups(): Promise<string[]> {
    const ds = await this.locatorForAll('.core-check-matrix__group')();
    return Promise.all(ds.map((d) => d.text()));
  }

  async getRow(filter: CheckMatrixRowHarnessFilters = {}): Promise<CheckMatrixRowHarness> {
    return this.locatorFor(CheckMatrixRowHarness.with(filter))();
  }

  /** Bấm một ô theo khoá. */
  async toggle(cellKey: string): Promise<void> {
    await (await this.locatorFor(`[data-cell-key="${cellKey}"] input[type="checkbox"]`)()).click();
  }

  async isChecked(cellKey: string): Promise<boolean> {
    return (
      await this.locatorFor(`[data-cell-key="${cellKey}"] input[type="checkbox"]`)()
    ).getProperty<boolean>('checked');
  }

  async isReadonly(cellKey: string): Promise<boolean> {
    const o = await this.locatorFor(`[data-cell-key="${cellKey}"] input[type="checkbox"]`)();
    return (await o.getAttribute('aria-readonly')) === 'true';
  }

  /** Giá trị ô tổng của một phạm vi (`{ all: true }`, `{ column }`, `{ row }`, `{ group }` theo khoá). */
  async getBulk(scope: CheckMatrixBulkScope): Promise<CheckMatrixBulkValue> {
    return docHop(await this.locatorFor(`${chonOTong(scope)} input`)());
  }

  /** Bấm ô tổng của một phạm vi. */
  async toggleBulk(scope: CheckMatrixBulkScope): Promise<void> {
    await (await this.locatorFor(`${chonOTong(scope)} input`)()).click();
  }

  /** Ô tổng của phạm vi không đổi được (`readonly`). */
  async isBulkReadonly(scope: CheckMatrixBulkScope): Promise<boolean> {
    const o = await this.locatorFor(`${chonOTong(scope)} input`)();
    return (await o.getAttribute('aria-readonly')) === 'true';
  }

  /** Câu của vùng `role="status"` — rỗng khi chưa có ô nào tự đổi. */
  async getAnnouncement(): Promise<string> {
    return (await this.locatorFor('[role="status"]')()).text();
  }
}
