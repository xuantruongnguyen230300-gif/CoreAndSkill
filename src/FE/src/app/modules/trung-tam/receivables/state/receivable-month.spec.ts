import { MONTHS_BACK, firstOfMonth, monthOptions, nextMonthKey } from './receivable-month';

describe('receivable-month', () => {
  it('firstOfMonth(): chuẩn về ngày đầu tháng từ một ngày bất kỳ hay yyyy-MM; chuỗi lạ là rỗng', () => {
    expect(firstOfMonth('2026-09-17')).toBe('2026-09-01');
    expect(firstOfMonth('2026-09')).toBe('2026-09-01');
    expect(firstOfMonth('2026-13-01')).toBe('');
    expect(firstOfMonth('09/2026')).toBe('');
    expect(firstOfMonth(undefined)).toBe('');
    expect(firstOfMonth(null)).toBe('');
  });

  it('nextMonthKey(): tháng kế tiếp, qua tháng 12 sang tháng 1 năm sau', () => {
    expect(nextMonthKey('2026-11-21')).toBe('2026-12-01');
    expect(nextMonthKey('2026-12-31')).toBe('2027-01-01');
  });

  it('monthOptions(): tháng kế tiếp ở đầu, tháng hiện tại, lùi đủ 24 tháng — mới nhất trước', () => {
    const options = monthOptions('2026-11-21');
    expect(options).toHaveLength(MONTHS_BACK + 2);
    expect(options[0]).toStrictEqual({ value: '2026-12-01', label: '12/2026' });
    expect(options[1]).toStrictEqual({ value: '2026-11-01', label: '11/2026' });
    expect(options.at(-1)).toStrictEqual({ value: '2024-11-01', label: '11/2024' });
  });

  it('monthOptions(): qua đầu năm vẫn đúng tháng và năm', () => {
    const values = monthOptions('2026-01-15').map((o) => o.value);
    expect(values.slice(0, 3)).toStrictEqual(['2026-02-01', '2026-01-01', '2025-12-01']);
  });

  it('monthOptions(): tháng đang chọn ngoài dải vẫn có mặt, đúng chỗ theo thời gian, không trùng', () => {
    const values = monthOptions('2026-11-21', '2022-03-09').map((o) => o.value);
    expect(values.at(-1)).toBe('2022-03-01');
    expect(new Set(values).size).toBe(values.length);
    expect(monthOptions('2026-11-21', '2026-10-05')).toHaveLength(MONTHS_BACK + 2);
  });
});
