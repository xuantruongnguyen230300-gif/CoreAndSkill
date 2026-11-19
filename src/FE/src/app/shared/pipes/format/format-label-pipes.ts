/*
 * Design/Components/Format.md — pipe CÓ NHÃN CHỮ đã dịch: `coreMoney` (khi số gọn), `coreCompact`, `coreDateRange`,
 * `coreRelative`, `coreDuration`. Hàm thuần không biết ngx-translate; pipe đọc nhãn từ khoá `chung.dinhDang.*` rồi
 * cấp cho hàm. Nhãn đổi theo ngôn ngữ giao diện lúc chạy mà pipe thuần không tự tính lại — nên nhóm này
 * `pure: false`, kèm bộ nhớ: chỉ tính lại khi đầu vào, tuỳ chọn hay ngôn ngữ đổi (Format.md, Cần chốt 2).
 */
import { Pipe, inject, type PipeTransform } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import type { DateInput, NumberInput } from './format-core';
import {
  displayDateRange,
  displayRelative,
  type DateRangeOptions,
  type RelativeOptions,
} from './format-date';
import {
  displayCompact,
  displayDuration,
  displayMoney,
  type CompactLabels,
  type CompactOptions,
  type DurationOptions,
  type MoneyOptions,
} from './format-number';
import {
  DisplayDatePipe,
  DisplayFileSizePipe,
  DisplayListPipe,
  DisplayNumberPipe,
  DisplayPercentPipe,
  DisplayTextPipe,
  DisplayTimePipe,
  DisplayTimeRangePipe,
  DisplayUnitPipe,
  FormatPipeBase,
} from './format-pipes';

/** Gốc của pipe có nhãn: đọc khoá dịch, nhớ kết quả lần trước. */
abstract class LabelledPipeBase extends FormatPipeBase {
  private readonly translate = inject(TranslateService);
  private last: { lang: string | null | undefined; args: readonly unknown[]; out: string } | null =
    null;

  /** Chữ đã dịch của một khoá; chưa có bản dịch (dịch vụ trả lại chính khoá) thì `undefined` để hàm dùng `Intl`. */
  protected label(key: string): string | undefined {
    const text = this.translate.instant(key) as unknown;
    return typeof text === 'string' && text !== key ? text : undefined;
  }

  protected compactLabels(): CompactLabels {
    return {
      thousand: this.label('chung.dinhDang.soGon.nghin'),
      million: this.label('chung.dinhDang.soGon.trieu'),
      millionShort: this.label('chung.dinhDang.soGon.trieuNgan'),
      billion: this.label('chung.dinhDang.soGon.ty'),
      trillion: this.label('chung.dinhDang.soGon.nghinTy'),
    };
  }

  /** Tính lại khi tham số hay ngôn ngữ hiện hành đổi; đọc `currentLang` (signal) nên cả khung nhìn OnPush cũng được báo. */
  protected memo(args: readonly unknown[], compute: () => string): string {
    const lang = this.translate.currentLang();
    const last = this.last;
    if (last && last.lang === lang && last.args.every((a, i) => Object.is(a, args[i]))) {
      return last.out;
    }
    const out = compute();
    this.last = { lang, args, out };
    return out;
  }
}

/** `{{ 15000000 | coreMoney }}` → "15.000.000 ₫"; `coreMoney: { display: 'none' }` ở ô bảng; `{ compact: true }` → "15 triệu ₫". */
@Pipe({ name: 'coreMoney', pure: false })
export class DisplayMoneyPipe extends LabelledPipeBase implements PipeTransform {
  transform(value: NumberInput, options?: MoneyOptions): string {
    return this.memo([value, options], () =>
      displayMoney(value, {
        ...this.merge(options),
        labels: options?.compact ? this.compactLabels() : undefined,
      }),
    );
  }
}

/** `{{ 1600000 | coreCompact }}` → "1,6 triệu". */
@Pipe({ name: 'coreCompact', pure: false })
export class DisplayCompactPipe extends LabelledPipeBase implements PipeTransform {
  transform(value: NumberInput, options?: CompactOptions): string {
    return this.memo([value, options], () =>
      displayCompact(value, { labels: this.compactLabels(), ...this.merge(options) }),
    );
  }
}

/** `{{ 510 | coreDuration }}` (số phút) → "8 giờ 30 phút". */
@Pipe({ name: 'coreDuration', pure: false })
export class DisplayDurationPipe extends LabelledPipeBase implements PipeTransform {
  transform(minutes: NumberInput, options?: DurationOptions): string {
    return this.memo([minutes, options], () =>
      displayDuration(minutes, {
        hourLabel: this.label('chung.dinhDang.gio'),
        minuteLabel: this.label('chung.dinhDang.phut'),
        ...this.merge(options),
      }),
    );
  }
}

/** `{{ start | coreDateRange: end }}` → "17/08/2023 – 19/08/2023"; chỉ một đầu: "Từ 17/08/2023". */
@Pipe({ name: 'coreDateRange', pure: false })
export class DisplayDateRangePipe extends LabelledPipeBase implements PipeTransform {
  transform(start: DateInput, end: DateInput, options?: DateRangeOptions): string {
    return this.memo([start, end, options], () =>
      displayDateRange(start, end, {
        fromLabel: this.label('chung.dinhDang.tu'),
        toLabel: this.label('chung.dinhDang.den'),
        ...this.merge(options),
      }),
    );
  }
}

/**
 * `{{ date | coreRelative: { now } }}` → "3 phút trước", "Hôm qua". Tính theo giờ lúc gọi lần đầu; truyền `now` do
 * app cập nhật (mỗi phút) khi cần chữ tươi. Đi cùng ngày tuyệt đối ở `title` (Format.md, Accessibility).
 */
@Pipe({ name: 'coreRelative', pure: false })
export class DisplayRelativePipe extends LabelledPipeBase implements PipeTransform {
  transform(value: DateInput, options?: RelativeOptions): string {
    return this.memo([value, options], () =>
      displayRelative(value, {
        justNow: this.label('chung.dinhDang.vuaXong'),
        ...this.merge(options),
      }),
    );
  }
}

/** Mọi pipe định dạng, cho `imports: [FORMAT_PIPES]`. */
export const FORMAT_PIPES = [
  DisplayNumberPipe,
  DisplayMoneyPipe,
  DisplayPercentPipe,
  DisplayCompactPipe,
  DisplayUnitPipe,
  DisplayFileSizePipe,
  DisplayDurationPipe,
  DisplayDatePipe,
  DisplayTimePipe,
  DisplayDateRangePipe,
  DisplayTimeRangePipe,
  DisplayRelativePipe,
  DisplayListPipe,
  DisplayTextPipe,
] as const;
