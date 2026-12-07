import type { TranslateService } from '@ngx-translate/core';

import type { FormatDefaults } from '../../../../shared/pipes/format/format-pipes';
import { SUMMARY_EMPTY, summaryNumber, unitLabel, yieldSummaryItem } from './summary-text';

const translate = {
  instant: (key: string) =>
    ({
      'nongNghiep.chung.donVi.tan': 'tấn',
      'nongNghiep.chung.tong.nhieuDonVi': 'Nhiều đơn vị tính',
    })[key] ?? key,
} as unknown as TranslateService;
const fmt: FormatDefaults = { locale: 'vi-VN', empty: '—', currency: 'VND' };

describe('summary-text — chữ của dải tổng (spec màn 52, C2)', () => {
  it('số theo ngôn ngữ đang dùng, tối đa `digits` chữ số lẻ', () => {
    expect(summaryNumber(fmt, 1234)).toBe('1.234');
    expect(summaryNumber(fmt, 48.25, 2)).toBe('48,25');
    expect(summaryNumber(fmt, 12.3456, 2)).toBe('12,35');
  });

  it('sản lượng cùng đơn vị: số kèm đơn vị đã dịch', () => {
    expect(
      yieldSummaryItem(fmt, translate, 'Tổng sản lượng', {
        expectedYield: 120.5,
        yieldUnit: 'tan',
        hasMultipleYieldUnits: false,
      }),
    ).toMatchObject({ value: '120,5', unit: 'tấn', icon: 'bar-chart' });
  });

  it('khác đơn vị tính: "-" kèm chữ phụ "Nhiều đơn vị tính"; chưa có sản lượng: "-" không chữ phụ', () => {
    const many = yieldSummaryItem(fmt, translate, 'Tổng', {
      expectedYield: null,
      yieldUnit: null,
      hasMultipleYieldUnits: true,
    });
    expect(many.value).toBe(SUMMARY_EMPTY);
    expect(many.caption).toBe('Nhiều đơn vị tính');
    const none = yieldSummaryItem(fmt, translate, 'Tổng', {
      expectedYield: null,
      yieldUnit: null,
      hasMultipleYieldUnits: false,
    });
    expect(none.value).toBe(SUMMARY_EMPTY);
    expect(none.caption).toBeUndefined();
    expect(yieldSummaryItem(fmt, translate, 'Tổng', null).value).toBe(SUMMARY_EMPTY);
  });

  it('nhãn đơn vị tính theo mã; mã lạ giữ nguyên', () => {
    expect(unitLabel(translate, 'tan')).toBe('tấn');
    expect(unitLabel(translate, 'xe')).toBe('xe');
  });
});
