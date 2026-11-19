import { ComponentHarness, type TestElement, TestKey } from '@angular/cdk/testing';

/**
 * Harness của `core-toolbar` (Design/Components/Toolbar.md mục *Harness*). Thao tác như người dùng: khung hẹp gộp
 * Nhập, Xuất, hàng loạt vào menu `…` thì `clickAction` mở menu rồi bấm mục; nút vô hiệu hay đang chạy thì không có
 * gì xảy ra.
 */
export class ToolbarHarness extends ComponentHarness {
  static hostSelector = 'core-toolbar';

  private readonly goc = this.documentRootLocatorFactory();
  private readonly oTim = this.locatorForOptional('core-search input');
  private readonly nutTran = this.locatorForOptional('[data-role="overflow"]');
  private readonly nhomPhu = this.locatorForOptional('.nhom-phu');

  /** Gõ vào ô tìm (xoá chữ cũ trước). */
  async search(text: string): Promise<void> {
    const o = await this.oTim();
    if (!o) throw new Error('ToolbarHarness: cấu hình không có ô tìm');
    await o.clear();
    if (text) await o.sendKeys(text);
  }

  /** Bấm nút lọc do `filterTemplate` vẽ. */
  async openFilter(): Promise<void> {
    const nut = await this.locatorForOptional('.vung-loc button')();
    if (!nut) throw new Error('ToolbarHarness: không có nút lọc');
    await nut.click();
  }

  async clickAction(id: string): Promise<void> {
    if (await this.trongMenu(id)) {
      await this.openOverflowMenu();
      await (await this.goc.locatorFor(`[role="menu"] [data-action="${id}"]`)()).click();
      return;
    }
    await (await this.nut(id)).click();
  }

  /** Không vẽ: thiếu khai, hay `hidden`. */
  async isActionHidden(id: string): Promise<boolean> {
    return (await this.locatorForOptional(`[data-action="${id}"]`)()) === null;
  }

  async isActionDisabled(id: string): Promise<boolean> {
    return (await (await this.nut(id)).getAttribute('aria-disabled')) === 'true';
  }

  /** Lý do vô hiệu đã dịch — chữ của chú giải. */
  async getActionDisabledReason(id: string): Promise<string | null> {
    return (await this.nut(id)).getAttribute('data-reason');
  }

  async isActionBusy(id: string): Promise<boolean> {
    return (await (await this.nut(id)).getAttribute('aria-busy')) === 'true';
  }

  /** "N đã chọn" hay "Tất cả N kết quả"; `null` ở chế độ thường. */
  async getSelectionLabel(): Promise<string | null> {
    const dem = await this.locatorForOptional('.dem')();
    return dem ? (await dem.text()).trim() : null;
  }

  async isSelectionMode(): Promise<boolean> {
    return (await (await this.host()).getAttribute('data-mode')) === 'selection';
  }

  async clearSelection(): Promise<void> {
    await (await this.locatorFor('[data-role="clear-selection"]')()).click();
  }

  async openOverflowMenu(): Promise<void> {
    const nut = await this.nutTran();
    if (!nut) throw new Error('ToolbarHarness: không có menu …');
    if ((await nut.getAttribute('aria-expanded')) !== 'true') await nut.click();
  }

  /** Nút `…` đang hiện: có trong DOM và không bị ẩn theo truy vấn vùng chứa. */
  async isOverflowVisible(): Promise<boolean> {
    const nut = await this.nutTran();
    return nut !== null && (await nut.getCssValue('display')) !== 'none';
  }

  /** Liên kết phụ trong menu `…` (mở menu, đọc, đóng bằng `Escape`) — rỗng khi không có nút `…`. */
  async getOverflowLinks(): Promise<{ id: string; text: string; href: string | null }[]> {
    if (!(await this.isOverflowVisible())) return [];
    await this.openOverflowMenu();
    const muc = await this.goc.locatorForAll('[role="menu"] a[role="menuitem"]')();
    const out = await Promise.all(
      muc.map(async (a) => ({
        id: (await a.getAttribute('data-link')) ?? '',
        text: (await a.text()).trim(),
        href: await a.getAttribute('href'),
      })),
    );
    await (await this.goc.locatorFor('[role="menu"]')()).sendKeys(TestKey.ESCAPE);
    return out;
  }

  /** Chọn một liên kết phụ như người dùng: mở menu `…`, bấm mục. Router điều hướng; không có `actionTriggered`. */
  async clickLink(id: string): Promise<void> {
    await this.openOverflowMenu();
    const a = await this.goc.locatorForOptional(`[role="menu"] a[data-link="${id}"]`)();
    if (!a) throw new Error(`ToolbarHarness: không có liên kết "${id}" trong menu …`);
    await a.click();
  }

  /**
   * Định dạng Xuất đang chọn được, theo thứ tự hiện — đọc từ menu định dạng (nút Xuất ở > 980px và ở chế độ chọn) hay từ
   * các mục Xuất của menu `…` (≤ 980px). Mở menu, đọc, đóng bằng `Escape`. Rỗng khi Xuất không có menu định dạng.
   */
  async getExportFormats(): Promise<{ id: string; text: string }[]> {
    if (!(await this.coMenuDinhDang())) return [];
    await this.moMenuDinhDang();
    const muc = await this.goc.locatorForAll('[role="menu"] [data-format]')();
    const out = await Promise.all(
      muc.map(async (m) => ({
        id: (await m.getAttribute('data-format')) ?? '',
        text: (await m.text()).trim(),
      })),
    );
    await (await this.goc.locatorFor('[role="menu"]')()).sendKeys(TestKey.ESCAPE);
    return out;
  }

  /** Chọn một định dạng Xuất như người dùng: mở menu định dạng (hay menu `…`), bấm mục. `actionTriggered` phát kèm `format`. */
  async chooseExportFormat(id: string): Promise<void> {
    await this.moMenuDinhDang();
    const muc = await this.goc.locatorForOptional(`[role="menu"] [data-format="${id}"]`)();
    if (!muc) throw new Error(`ToolbarHarness: Xuất không có định dạng "${id}"`);
    await muc.click();
  }

  /** Xuất có menu định dạng: có nút Xuất mở menu, hay (đang gộp) có mục định dạng trong menu `…`. */
  private async coMenuDinhDang(): Promise<boolean> {
    const nut = await this.locatorForOptional('[data-role="export"][data-menu="format"]')();
    return nut !== null;
  }

  private async moMenuDinhDang(): Promise<void> {
    const nhom = await this.nhomPhu();
    const gop = nhom !== null && (await nhom.getCssValue('display')) === 'none';
    if (gop && (await this.locatorForOptional('.nhom-phu [data-role="export"]')()) !== null) {
      await this.openOverflowMenu();
      return;
    }
    const nut = await this.locatorFor('[data-role="export"][data-menu="format"]')();
    if ((await nut.getAttribute('aria-expanded')) !== 'true') await nut.click();
  }

  private async nut(id: string): Promise<TestElement> {
    const nut = await this.locatorForOptional(`[data-action="${id}"]`)();
    if (!nut) throw new Error(`ToolbarHarness: không có hành động "${id}"`);
    return nut;
  }

  /** Hành động thuộc nhóm phụ, và nhóm đó đang gộp vào menu `…` theo truy vấn vùng chứa. */
  private async trongMenu(id: string): Promise<boolean> {
    const nhom = await this.nhomPhu();
    if (!nhom || (await nhom.getCssValue('display')) !== 'none') return false;
    return (await this.locatorForOptional(`.nhom-phu [data-action="${id}"]`)()) !== null;
  }
}
