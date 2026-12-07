import type { TranslateService } from '@ngx-translate/core';

import { displayNumber } from '../../../../shared/pipes/format/format-number';
import type { FormatDefaults } from '../../../../shared/pipes/format/format-pipes';
import type { SummaryItem } from '../components/summary-strip/summary-strip.component';

/** Dấu "-" của dải tổng khi chưa có dữ liệu (nguồn; lưới hiện "—", spec màn 52, *Cần chốt chung* 5). */
export const SUMMARY_EMPTY = '-';

/** Số của dải tổng — nguyên hay tối đa `digits` chữ số lẻ, theo ngôn ngữ đang dùng. */
export function summaryNumber(fmt: FormatDefaults, value: number, digits = 0): string {
  return displayNumber(value, { ...fmt, maximumFractionDigits: digits });
}

/** Phần sản lượng của một thẻ (spec màn 52, C2): khác đơn vị tính thì "-" kèm chữ phụ "Nhiều đơn vị tính". */
export interface YieldSummary {
  readonly expectedYield: number | null;
  readonly yieldUnit: string | null;
  readonly hasMultipleYieldUnits: boolean;
}

export function yieldSummaryItem(
  fmt: FormatDefaults,
  translate: TranslateService,
  label: string,
  y: YieldSummary | null,
): SummaryItem {
  const base = { key: 'expectedYield', label, icon: 'bar-chart' } as const;
  if (y === null || y.expectedYield === null) {
    return y?.hasMultipleYieldUnits
      ? {
          ...base,
          value: SUMMARY_EMPTY,
          caption: translate.instant('nongNghiep.chung.tong.nhieuDonVi') as string,
        }
      : { ...base, value: SUMMARY_EMPTY };
  }
  return {
    ...base,
    value: summaryNumber(fmt, y.expectedYield, 2),
    ...(y.yieldUnit ? { unit: unitLabel(translate, y.yieldUnit) } : {}),
  };
}

/** Nhãn đơn vị tính theo mã (`kg`, `tan`…); mã lạ giữ nguyên. */
export function unitLabel(translate: TranslateService, code: string): string {
  const key = `nongNghiep.chung.donVi.${code}`;
  const text = translate.instant(key) as string;
  return text === key ? code : text;
}
