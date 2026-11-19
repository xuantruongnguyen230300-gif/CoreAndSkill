import {
  ComponentHarness,
  HarnessPredicate,
  TestKey,
  type BaseHarnessFilters,
  type TestElement,
} from '@angular/cdk/testing';

import { ButtonHarness } from '../button/button.harness';

export interface DialogHarnessFilters extends BaseHarnessFilters {
  /** Chữ của tiêu đề — chuỗi hay `RegExp`. */
  title?: string | RegExp;
  role?: 'dialog' | 'alertdialog';
}

/**
 * Harness của hộp thoại, hộp xác nhận và hộp thông báo (Design/Components/Dialog.md, checklist API mục 7).
 * Hộp nằm ở vùng chứa lớp nổi của CDK, ngoài cây của nơi dùng — tìm bằng
 * `TestbedHarnessEnvironment.documentRootLoader(fixture)`. Phân biệt ba hình dạng bằng `getRole()` và
 * `getSeverity()`.
 *
 * Mọi thao tác đọc thuộc tính `role`, `aria-*`, `data-*` của chính phần tử; không đọc lớp CSS ngoài tên
 * lớp của khung.
 */
export class DialogHarness extends ComponentHarness {
  static hostSelector = '.cdk-dialog-container:has(core-dialog-layout)';

  static with(options: DialogHarnessFilters = {}): HarnessPredicate<DialogHarness> {
    return new HarnessPredicate(DialogHarness, options)
      .addOption('title', options.title, (h, title) =>
        HarnessPredicate.stringMatches(h.getTitle(), title),
      )
      .addOption('role', options.role, async (h, role) => (await h.getRole()) === role);
  }

  private readonly root = this.documentRootLocatorFactory();
  private readonly tieuDe = this.locatorFor('.core-dialog__title');
  private readonly moTa = this.locatorForOptional('.core-dialog__description');
  private readonly nutDong = this.locatorForOptional('.core-dialog__header > button');
  private readonly mucDo = this.locatorForOptional('[data-severity]');

  async getTitle(): Promise<string> {
    return (await this.tieuDe()).text();
  }

  /** `null` khi hộp không có mô tả. */
  async getDescription(): Promise<string | null> {
    return (await this.moTa())?.text() ?? null;
  }

  async getRole(): Promise<string | null> {
    return (await this.host()).getAttribute('role');
  }

  /** Tên truy cập: chữ của phần tử mà `aria-labelledby` trỏ tới. */
  async getAccessibleName(): Promise<string | null> {
    const id = await (await this.host()).getAttribute('aria-labelledby');
    return id ? ((await this.root.locatorForOptional(`#${id}`)())?.text() ?? null) : null;
  }

  async isBusy(): Promise<boolean> {
    return (await (await this.host()).getAttribute('aria-busy')) === 'true';
  }

  /** `ask`, `warning`, `danger` ở hộp xác nhận; `null` ở hai hình dạng còn lại. */
  async getSeverity(): Promise<string | null> {
    return (await this.mucDo())?.getAttribute('data-severity') ?? null;
  }

  async hasCloseButton(): Promise<boolean> {
    return (await this.nutDong()) !== null;
  }

  /**
   * Gõ Escape vào hộp. Sự kiện đi lên `body` như phím thật, nên CDK giao cho lớp trên cùng — gọi trên hộp
   * bên dưới vẫn là hộp trên cùng nhận. `sendKeys` của CDK testing đưa focus vào phần tử đó trước khi gõ.
   */
  async pressEscape(): Promise<void> {
    await (await this.host()).sendKeys(TestKey.ESCAPE);
  }

  /** Bấm nền của đúng hộp này (nền nằm ngoài hộp, `DialogService` gắn `data-lop-noi` = id hộp). */
  async clickBackdrop(): Promise<void> {
    const id = await (await this.host()).getAttribute('id');
    await (await this.root.locatorFor(`[data-lop-noi="${id}"]`)()).click();
  }

  async clickClose(): Promise<void> {
    const nut = await this.nutDong();
    if (!nut) throw new Error('[DialogHarness] hộp không có nút Đóng ở đầu.');
    await nut.click();
  }

  /** Nút trong chân, theo thứ tự trên màn hình. */
  async getFooterButtons(): Promise<ButtonHarness[]> {
    return this.locatorForAll(ButtonHarness.with({ ancestor: '.core-dialog__footer' }))();
  }

  /** Phần tử đang giữ focus trong hộp; chính hộp nếu focus rơi vào hộp; `null` nếu focus ở ngoài. */
  async getFocusedElement(): Promise<TestElement | null> {
    const trong = await this.locatorForOptional(':focus')();
    if (trong) return trong;
    const hop = await this.host();
    return (await hop.isFocused()) ? hop : null;
  }
}
