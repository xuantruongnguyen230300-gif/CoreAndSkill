import { ComponentHarness, type TestElement, TestKey } from '@angular/cdk/testing';

import type { CorePageItem } from './page-items';

/**
 * Harness của `core-pagination` (Design/Components/Pagination.md mục *Harness*). Thao tác như người dùng: bấm nút
 * đang `aria-disabled` hay khi thanh bận thì không có gì xảy ra.
 */
export class PaginationHarness extends ComponentHarness {
  static hostSelector = 'core-pagination';

  private readonly nav = this.locatorFor('nav');
  private readonly khoang = this.locatorFor('.khoang');
  private readonly chon = this.locatorFor('select.chon');
  private readonly oNhap = this.locatorFor('input.o-nhap');
  private readonly cacO = this.locatorForAll('.day > .o');
  private readonly nutDau = this.locatorFor('[data-key="first"]');
  private readonly nutTruoc = this.locatorFor('[data-key="prev"]');
  private readonly nutSau = this.locatorFor('[data-key="next"]');
  private readonly nutCuoi = this.locatorFor('[data-key="last"]');

  /** Tên vùng `nav`. */
  async getLabel(): Promise<string | null> {
    return (await this.nav()).getAttribute('aria-label');
  }

  /** Dòng *a–b / N*. */
  async getSummary(): Promise<string> {
    return (await (await this.khoang()).text()).trim();
  }

  async getCurrentPage(): Promise<number | null> {
    const hien = await this.locatorForOptional('.day > [aria-current="page"]')();
    if (hien) return Number((await hien.text()).trim());
    const hep = await (await this.locatorFor('.trang-hep')()).text();
    const so = /\d+/.exec(hep);
    return so ? Number(so[0]) : null;
  }

  async getPageSize(): Promise<number> {
    return Number(await (await this.chon()).getProperty<string>('value'));
  }

  /** Dãy ô đang vẽ, kể cả `…`. */
  async getPageItems(): Promise<CorePageItem[]> {
    const o = await this.cacO();
    return Promise.all(
      o.map(async (x) => {
        const chu = (await x.text()).trim();
        return chu === '…' ? '…' : Number(chu);
      }),
    );
  }

  async isPreviousDisabled(): Promise<boolean> {
    return (await (await this.nutTruoc()).getAttribute('aria-disabled')) === 'true';
  }

  async isNextDisabled(): Promise<boolean> {
    return (await (await this.nutSau()).getAttribute('aria-disabled')) === 'true';
  }

  async isBusy(): Promise<boolean> {
    return (await (await this.nav()).getAttribute('aria-busy')) === 'true';
  }

  async goToPage(n: number): Promise<void> {
    const nut = await this.locatorForOptional(`.day > button[data-key="p${n}"]`)();
    if (!nut) throw new Error(`PaginationHarness: không có nút trang ${n} trong dãy đang vẽ`);
    await nut.click();
  }

  async first(): Promise<void> {
    await (await this.nutDau()).click();
  }

  async last(): Promise<void> {
    await (await this.nutCuoi()).click();
  }

  async previous(): Promise<void> {
    await (await this.nutTruoc()).click();
  }

  async next(): Promise<void> {
    await (await this.nutSau()).click();
  }

  /** Gõ số vào ô *Tới trang* rồi `Enter`. */
  async jumpTo(n: number): Promise<void> {
    const o = await this.oNhap();
    await o.clear();
    await o.sendKeys(String(n), TestKey.ENTER);
  }

  async setPageSize(n: number): Promise<void> {
    const chon = await this.chon();
    const giaTri = await this.locatorForAll('select.chon option')();
    const thuTu = await Promise.all(giaTri.map((o) => o.getProperty<string>('value')));
    const i = thuTu.indexOf(String(n));
    if (i < 0) throw new Error(`PaginationHarness: không có cỡ trang ${n}`);
    await chon.selectOptions(i);
  }

  /** Focus đang nằm trong thanh. */
  async isFocused(): Promise<boolean> {
    const phanTu: TestElement[] = [
      await this.chon(),
      await this.oNhap(),
      await this.nutDau(),
      await this.nutTruoc(),
      await this.nutSau(),
      await this.nutCuoi(),
      ...(await this.locatorForAll('.day > button')()),
    ];
    for (const p of phanTu) if (await p.isFocused()) return true;
    return false;
  }
}
