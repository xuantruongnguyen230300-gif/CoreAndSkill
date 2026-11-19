import { ComponentHarness, TestKey } from '@angular/cdk/testing';

/**
 * Harness của `core-import-dialog` (Design/Components/ImportDialog.md mục *Harness*). Hộp nằm ở vùng chứa lớp nổi của CDK,
 * ngoài cây của nơi dùng — tìm bằng `TestbedHarnessEnvironment.documentRootLoader(fixture)`. Thao tác như người dùng.
 *
 * Ô chọn tệp thật của trình duyệt không cho đặt `files` bằng sự kiện người dùng, nên `chooseFile`, `dropFiles` đặt `files`
 * trên phần tử rồi phát sự kiện `change` / `drop` — chỉ dùng trong kiểm thử.
 */
export class ImportDialogHarness extends ComponentHarness {
  static hostSelector = 'core-import-dialog';

  private readonly oTep = this.locatorFor('input[type="file"]');
  private readonly vungTha = this.locatorFor('.vung-tha');
  private readonly nutNhap = this.locatorFor('[data-role="import"]');
  private readonly nutHuy = this.locatorFor('[data-role="cancel"]');
  private readonly nutMau = this.locatorFor('[data-role="template"]');
  private readonly nutBo = this.locatorForOptional('[data-role="remove-file"]');
  private readonly huongDan = this.locatorForOptional('.core-form-field__hint');
  private readonly loi = this.locatorForOptional('.core-form-field__error');
  private readonly nhanNhap = this.locatorFor('.nhan-nhap .nhan:not(.an)');
  private readonly tenTep = this.locatorForOptional('.ten-tep');

  /** Hướng dẫn của ô Tệp: đuôi nhận và giới hạn; rỗng khi đang hiện lỗi (dòng chân của ô nhường chỗ cho lỗi). */
  async getHint(): Promise<string> {
    return ((await (await this.huongDan())?.text()) ?? '').trim();
  }

  async chooseFile(file: File): Promise<void> {
    const o = (await this.oTep()) as unknown as { element: HTMLInputElement };
    Object.defineProperty(o.element, 'files', {
      configurable: true,
      value: { item: (i: number) => (i === 0 ? file : null) },
    });
    await (await this.oTep()).dispatchEvent('change');
  }

  /** Thả tệp vào vùng thả; chỉ tệp đầu được nhận. */
  async dropFiles(files: readonly File[]): Promise<void> {
    const v = (await this.vungTha()) as unknown as { element: HTMLElement };
    const sk = new Event('drop', { bubbles: true, cancelable: true });
    Object.defineProperty(sk, 'dataTransfer', {
      value: { files: { item: (i: number) => files[i] ?? null } },
    });
    v.element.dispatchEvent(sk);
  }

  /** Tên tệp đã chọn; `null` khi ô trống. */
  async getFileName(): Promise<string | null> {
    const t = await this.tenTep();
    return t ? (await t.text()).trim() : null;
  }

  async removeFile(): Promise<void> {
    const n = await this.nutBo();
    if (!n) throw new Error('ImportDialogHarness: chưa chọn tệp nào để bỏ.');
    await n.click();
  }

  async clickTemplate(): Promise<void> {
    await (await this.nutMau()).click();
  }

  async isImportDisabled(): Promise<boolean> {
    return (await (await this.nutNhap()).getAttribute('aria-disabled')) === 'true';
  }

  /** Lý do Nhập vô hiệu — chữ của chú giải (`Tooltip`) khi rê hay focus. */
  async getImportDisabledReason(): Promise<string | null> {
    const n = await this.nutNhap();
    await n.hover();
    const id = (await n.getAttribute('aria-describedby'))?.split(' ').at(-1);
    if (!id) return null;
    const goc = this.documentRootLocatorFactory();
    return ((await (await goc.locatorForOptional(`#${id}`)())?.text()) ?? '').trim() || null;
  }

  async clickImport(): Promise<void> {
    await (await this.nutNhap()).click();
  }

  /** Nhãn đang hiện của nút Nhập: *Nhập*, hay *Đang xử lý* lúc đang nhập. */
  async getImportLabel(): Promise<string> {
    return (await (await this.nhanNhap()).text()).trim();
  }

  /** Đang nhập: hộp `aria-busy`. */
  async isBusy(): Promise<boolean> {
    return (await (await this.host()).getAttribute('data-busy')) !== null;
  }

  /** Câu lỗi dưới ô Tệp; `null` khi không có. */
  async getError(): Promise<string | null> {
    const l = await this.loi();
    return l ? (await l.text()).trim() : null;
  }

  async clickCancel(): Promise<void> {
    await (await this.nutHuy()).click();
  }

  /** Gõ Escape vào vùng thả — sự kiện đi lên `body` như phím thật, CDK giao cho lớp trên cùng. */
  async pressEscape(): Promise<void> {
    await (await this.vungTha()).sendKeys(TestKey.ESCAPE);
  }
}
