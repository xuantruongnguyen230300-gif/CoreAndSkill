import { ComponentHarness, HarnessPredicate, type BaseHarnessFilters } from '@angular/cdk/testing';

export interface TimelineItemHarnessFilters extends BaseHarnessFilters {
  /** Tiêu đề của mục — chuỗi hay `RegExp`; so trên chữ đã cắt khoảng trắng, không gồm "Bỏ qua:". */
  title?: string | RegExp;
  tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'brand';
  skipped?: boolean;
}

/** Harness của `core-timeline-item` (Design/Components/Timeline.md mục *Harness*). Đọc qua thuộc tính `data-`. */
export class TimelineItemHarness extends ComponentHarness {
  static hostSelector = 'core-timeline-item';

  static with(options: TimelineItemHarnessFilters = {}): HarnessPredicate<TimelineItemHarness> {
    return new HarnessPredicate(TimelineItemHarness, options)
      .addOption('title', options.title, (h, title) =>
        HarnessPredicate.stringMatches(h.getTitle(), title),
      )
      .addOption('tone', options.tone, async (h, tone) => (await h.getTone()) === tone)
      .addOption(
        'skipped',
        options.skipped,
        async (h, skipped) => (await h.isSkipped()) === skipped,
      );
  }

  /** Tiêu đề kèm chữ "Bỏ qua:" khi mục bị bỏ qua — đúng cái trình đọc màn hình đọc. */
  async getTitle(): Promise<string> {
    return (await this.locatorFor('.core-timeline__title')()).text();
  }

  /** Thời gian đã định dạng; rỗng khi mục không có. */
  async getTime(): Promise<string> {
    const el = await this.locatorForOptional('.core-timeline__time')();
    return el ? (await el.text()).trim() : '';
  }

  /** Giá trị `datetime` của `<time>`; `null` khi không có. */
  async getDateTime(): Promise<string | null> {
    const el = await this.locatorForOptional('time')();
    return el ? el.getAttribute('datetime') : null;
  }

  async getTone(): Promise<NonNullable<TimelineItemHarnessFilters['tone']>> {
    return (await (await this.host()).getAttribute('data-tone')) as NonNullable<
      TimelineItemHarnessFilters['tone']
    >;
  }

  async isSkipped(): Promise<boolean> {
    return (await (await this.host()).getAttribute('data-skipped')) !== null;
  }

  async getBodyText(): Promise<string> {
    return (await this.locatorFor('.core-timeline__body')()).text();
  }
}

/** Harness của `core-timeline`: các mục theo thứ tự hiển thị. */
export class TimelineHarness extends ComponentHarness {
  static hostSelector = 'core-timeline';

  async getItems(filter: TimelineItemHarnessFilters = {}): Promise<TimelineItemHarness[]> {
    return this.locatorForAll(TimelineItemHarness.with(filter))();
  }
}
