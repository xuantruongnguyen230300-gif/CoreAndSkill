import { ComponentHarness } from '@angular/cdk/testing';

/** Harness của `core-busy-indicator` (Design/Components/BusyIndicator.md mục *API dự kiến*). */
export class BusyIndicatorHarness extends ComponentHarness {
  static hostSelector = 'core-busy-indicator';

  private readonly panel = this.locatorForOptional('.core-busy-indicator__panel');

  /** Chỉ báo đang hiện — đã qua `delay`. Đo sau khi đồng hồ giả tiến quá `delay` (ADR-0130). */
  async isShown(): Promise<boolean> {
    return (await this.panel()) !== null;
  }

  /** Tên truy cập của chỉ báo đang hiện; `null` khi chưa hiện. */
  async getLabel(): Promise<string | null> {
    const p = await this.panel();
    return p ? p.getAttribute('aria-label') : null;
  }

  /** `aria-valuetext` của chỉ báo đang hiện ("Vui lòng chờ"); `null` khi chưa hiện. */
  async getValueText(): Promise<string | null> {
    const p = await this.panel();
    return p ? p.getAttribute('aria-valuetext') : null;
  }
}
