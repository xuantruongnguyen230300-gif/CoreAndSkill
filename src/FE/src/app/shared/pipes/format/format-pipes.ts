/*
 * Design/Components/Format.md — mặc định của pipe (`FORMAT_DEFAULTS`, `provideFormat`) và các pipe THUẦN không có
 * nhãn chữ: số, phần trăm, đơn vị, kích thước tệp, ngày, giờ, khoảng giờ, danh sách, chữ. Pipe có nhãn đã dịch
 * (tiền gọn, số gọn, khoảng ngày, thời gian tương đối, thời lượng) ở `format-label-pipes.ts`.
 */
import { InjectionToken, Pipe, inject, type PipeTransform, type Provider } from '@angular/core';

import { injectCoreLocale } from '../../../core/config/core-i18n';

import { EMPTY_DISPLAY, type DateInput, type FormatOptions, type NumberInput } from './format-core';
import {
  displayDate,
  displayTime,
  displayTimeRange,
  type DateOptions,
  type TimeOptions,
} from './format-date';
import {
  displayFileSize,
  displayList,
  displayNumber,
  displayPercent,
  displayText,
  displayUnit,
  type FileSizeOptions,
  type ListOptions,
  type NumberOptions,
  type PercentOptions,
} from './format-number';

/** Mặc định của mọi pipe định dạng. */
export interface FormatDefaults extends FormatOptions {
  /** Loại tiền của `coreMoney` (ISO 4217). Mặc định `VND`. */
  currency?: string;
  /** Múi giờ IANA của pipe ngày giờ. Mặc định: giờ máy. */
  timeZone?: string;
}

export const FORMAT_DEFAULTS = new InjectionToken<FormatDefaults>('FORMAT_DEFAULTS', {
  providedIn: 'root',
  factory: () => ({ locale: injectCoreLocale(), empty: EMPTY_DISPLAY, currency: 'VND' }),
});

/** Đổi ngôn ngữ, ký hiệu rỗng, loại tiền hay múi giờ cho mọi pipe dưới injector này (cấu hình app hay `providers` của component). */
export function provideFormat(defaults: FormatDefaults): Provider {
  return {
    provide: FORMAT_DEFAULTS,
    useFactory: (): FormatDefaults => ({
      locale: injectCoreLocale(),
      empty: EMPTY_DISPLAY,
      currency: 'VND',
      ...defaults,
    }),
  };
}

/** Gốc của mọi pipe định dạng: gộp mặc định với tuỳ chọn của lời gọi (lời gọi thắng). */
export abstract class FormatPipeBase {
  protected readonly defaults = inject(FORMAT_DEFAULTS);

  protected merge<T extends object>(options: T | undefined): T {
    return { ...this.defaults, ...options } as T;
  }
}

/** `{{ 1590000.99 | coreNumber }}` → "1.590.000,99". */
@Pipe({ name: 'coreNumber' })
export class DisplayNumberPipe extends FormatPipeBase implements PipeTransform {
  transform(value: NumberInput, options?: NumberOptions): string {
    return displayNumber(value, this.merge(options));
  }
}

/** `{{ 0.022 | corePercent }}` → "2,2%"; `corePercent: { ratio: false }` cho 2,2. */
@Pipe({ name: 'corePercent' })
export class DisplayPercentPipe extends FormatPipeBase implements PipeTransform {
  transform(value: NumberInput, options?: PercentOptions): string {
    return displayPercent(value, this.merge(options));
  }
}

/** `{{ 12.5 | coreUnit: 'kg' }}` → "12,5 kg". */
@Pipe({ name: 'coreUnit' })
export class DisplayUnitPipe extends FormatPipeBase implements PipeTransform {
  transform(value: NumberInput, unit: string, options?: NumberOptions): string {
    return displayUnit(value, unit, this.merge(options));
  }
}

/** `{{ 1258291 | coreFileSize }}` → "1,2 MB". */
@Pipe({ name: 'coreFileSize' })
export class DisplayFileSizePipe extends FormatPipeBase implements PipeTransform {
  transform(bytes: NumberInput, options?: FileSizeOptions): string {
    return displayFileSize(bytes, this.merge(options));
  }
}

/** `{{ date | coreDate }}` → "17/08/2023"; `coreDate: { time: true }` → "14:05 17/08/2023". */
@Pipe({ name: 'coreDate' })
export class DisplayDatePipe extends FormatPipeBase implements PipeTransform {
  transform(value: DateInput, options?: DateOptions): string {
    return displayDate(value, this.merge(options));
  }
}

/** `{{ date | coreTime }}` → "14:05". */
@Pipe({ name: 'coreTime' })
export class DisplayTimePipe extends FormatPipeBase implements PipeTransform {
  transform(value: DateInput, options?: TimeOptions): string {
    return displayTime(value, this.merge(options));
  }
}

/** `{{ start | coreTimeRange: end }}` → "08:00 – 17:30". */
@Pipe({ name: 'coreTimeRange' })
export class DisplayTimeRangePipe extends FormatPipeBase implements PipeTransform {
  transform(start: DateInput, end: DateInput, options?: TimeOptions): string {
    return displayTimeRange(start, end, this.merge(options));
  }
}

/** `{{ ['Hà Nội', 'Đà Nẵng', 'TP.HCM'] | coreList }}` → "Hà Nội, Đà Nẵng và TP.HCM". */
@Pipe({ name: 'coreList' })
export class DisplayListPipe extends FormatPipeBase implements PipeTransform {
  transform(
    items: readonly (string | null | undefined)[] | null | undefined,
    options?: ListOptions,
  ): string {
    return displayList(items, this.merge(options));
  }
}

/** `{{ '  Kế toán  ' | coreText }}` → "Kế toán"; rỗng → "—". */
@Pipe({ name: 'coreText' })
export class DisplayTextPipe extends FormatPipeBase implements PipeTransform {
  transform(value: string | null | undefined, options?: Pick<FormatOptions, 'empty'>): string {
    return displayText(value, this.merge(options));
  }
}
