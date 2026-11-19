import {
  ComponentHarness,
  HarnessPredicate,
  type BaseHarnessFilters,
  type TestElement,
} from '@angular/cdk/testing';

import type { CoreMessageType } from './public-api';

export interface MessageItemHarnessFilters extends BaseHarnessFilters {
  type?: CoreMessageType;
  /** Tiêu đề của tin — chuỗi hay `RegExp`, không gồm tiền tố ẩn "Lỗi:". */
  title?: string | RegExp;
}

/** Một tin trong danh sách thông báo. */
export class MessageItemHarness extends ComponentHarness {
  static hostSelector = '.core-message-list__item';

  static with(options: MessageItemHarnessFilters = {}): HarnessPredicate<MessageItemHarness> {
    return new HarnessPredicate(MessageItemHarness, options)
      .addOption('type', options.type, async (h, type) => (await h.getType()) === type)
      .addOption('title', options.title, (h, title) =>
        HarnessPredicate.stringMatches(h.getTitle(), title),
      );
  }

  async getType(): Promise<CoreMessageType> {
    return (await (await this.host()).getAttribute('data-type')) as CoreMessageType;
  }

  /** Câu của tin, không gồm tiền tố ẩn theo loại. */
  async getTitle(): Promise<string> {
    const title = await this.locatorFor('.core-message-list__title')();
    const prefix = await this.locatorForOptional(
      '.core-message-list__title .core-visually-hidden',
    )();
    const full = (await title.text()).trim();
    const hidden = prefix ? (await prefix.text()).trim() : '';
    return hidden && full.startsWith(hidden) ? full.slice(hidden.length).trim() : full;
  }

  async getDescription(): Promise<string | null> {
    const el = await this.locatorForOptional('.core-message-list__description')();
    return el ? (await el.text()).trim() : null;
  }

  /** Tin gắn trường (là nút) hay là chữ thường. */
  async hasTarget(): Promise<boolean> {
    return (await (await this.host()).getProperty<string>('tagName')) === 'BUTTON';
  }

  /** Bấm tin có `target`. */
  async select(): Promise<void> {
    if (!(await this.hasTarget())) throw new Error('Tin này không gắn trường nên không bấm được.');
    await (await this.host()).click();
  }
}

/** Harness của `core-message-list` (Design/Components/ActionBar.md mục *Harness*). */
export class MessageListHarness extends ComponentHarness {
  static hostSelector = 'core-message-list';

  /** Nhóm theo thứ tự hiển thị: nhãn nhóm đầy đủ ("Lỗi (2)") và số tin. */
  async getGroups(): Promise<{ label: string; count: number }[]> {
    const headings = await this.locatorForAll('.core-message-list__heading')();
    const items = await this.locatorForAll('.core-message-list__item')();
    // Các tin đã xếp theo nhóm: mỗi lần đổi loại là sang nhóm kế.
    const counts: number[] = [];
    let previous: string | null = null;
    for (const item of items) {
      const type = await item.getAttribute('data-type');
      if (type !== previous) counts.push(0);
      counts[counts.length - 1]++;
      previous = type;
    }
    return Promise.all(
      headings.map(async (h, i) => ({ label: (await h.text()).trim(), count: counts[i] ?? 0 })),
    );
  }

  async getItems(filter: MessageItemHarnessFilters = {}): Promise<MessageItemHarness[]> {
    return this.locatorForAll(MessageItemHarness.with(filter))();
  }
}

/** Harness của `core-action-bar` (Design/Components/ActionBar.md mục *Harness*). */
export class ActionBarHarness extends ComponentHarness {
  static hostSelector = 'core-action-bar';

  private readonly messageButton = this.locatorForOptional('.core-action-bar__messages');
  private readonly actionButtons = this.locatorForAll(
    '.core-action-bar__actions button, .core-action-bar__actions a',
  );

  /** Tên landmark (`aria-label`). */
  async getName(): Promise<string | null> {
    return (await this.host()).getAttribute('aria-label');
  }

  async hasMessageButton(): Promise<boolean> {
    return (await this.messageButton()) !== null;
  }

  /** Tên truy cập của nút thông báo, ví dụ "Thông báo: 2 lỗi, 1 cảnh báo"; `null` khi không có nút. */
  async getMessageButtonName(): Promise<string | null> {
    const button = await this.messageButton();
    return button ? button.getAttribute('aria-label') : null;
  }

  /** Loại nặng nhất đang tô nút; `null` khi không có nút. */
  async getSeverity(): Promise<CoreMessageType | null> {
    const button = await this.messageButton();
    return button ? ((await button.getAttribute('data-type')) as CoreMessageType) : null;
  }

  /** Bấm nút thông báo để mở danh sách (nếu đang đóng). */
  async openMessages(): Promise<void> {
    const button = await this.messageButton();
    if (!button) throw new Error('Thanh không có nút thông báo.');
    if (!(await this.isMessagesOpen())) await button.click();
  }

  async isMessagesOpen(): Promise<boolean> {
    const button = await this.messageButton();
    return !!button && (await button.getAttribute('aria-expanded')) === 'true';
  }

  /** Danh sách thông báo trong panel đang mở — panel nổi ở ngoài thanh nên tìm từ gốc tài liệu. */
  async getMessageList(): Promise<MessageListHarness> {
    return this.documentRootLocatorFactory().locatorFor(MessageListHarness)();
  }

  async getStatusText(): Promise<string> {
    return (await (await this.locatorFor('.core-action-bar__status')()).text()).trim();
  }

  /** Các nút hành động, theo thứ tự hiển thị (nút chính cuối). */
  async getButtons(): Promise<TestElement[]> {
    return this.actionButtons();
  }
}
