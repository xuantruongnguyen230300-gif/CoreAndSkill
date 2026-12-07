import {
  HOME_MONTHS_BACK,
  canGoNext,
  canGoPrev,
  currentMonth,
  firstOfMonthOf,
  oldestMonth,
  shiftMonth,
} from './home-month';

describe('home-month — chọn tháng lùi tiến từng tháng (TC-US-02)', () => {
  const HOM_NAY = '2026-11-27';

  it('tháng mặc định là tháng của hôm nay (TC-AC-02.1)', () => {
    expect(currentMonth(HOM_NAY)).toBe('2026-11-01');
  });

  it('shiftMonth: lùi qua đầu năm, tiến qua cuối năm, về đúng tháng cũ khi tiến rồi lùi (TC-AC-02.5)', () => {
    expect(shiftMonth('2026-01-01', -1)).toBe('2025-12-01');
    expect(shiftMonth('2025-12-01', 1)).toBe('2026-01-01');
    expect(shiftMonth(shiftMonth('2026-09-01', 1), -1)).toBe('2026-09-01');
    expect(shiftMonth('2026-11-01', -12)).toBe('2025-11-01');
  });

  it('tháng cũ nhất là đúng 24 tháng trước tháng hiện tại (TC-AC-02.3)', () => {
    expect(HOME_MONTHS_BACK).toBe(24);
    expect(oldestMonth(HOM_NAY)).toBe('2024-11-01');
  });

  it('"Tháng trước": bấm được đến tháng cũ nhất, không bấm được ở tháng cũ nhất', () => {
    expect(canGoPrev('2026-11-01', HOM_NAY)).toBe(true);
    expect(canGoPrev('2024-12-01', HOM_NAY)).toBe(true);
    expect(canGoPrev('2024-11-01', HOM_NAY)).toBe(false);
  });

  it('"Tháng sau": không bấm được ở tháng hiện tại (TC-AC-02.4), bấm được ở các tháng trước đó', () => {
    expect(canGoNext('2026-11-01', HOM_NAY)).toBe(false);
    expect(canGoNext('2026-10-01', HOM_NAY)).toBe(true);
    expect(canGoNext('2024-11-01', HOM_NAY)).toBe(true);
  });

  it('firstOfMonthOf: chuẩn một ngày bất kỳ về ngày đầu tháng; chuỗi sai thì rỗng', () => {
    expect(firstOfMonthOf('2026-03-31')).toBe('2026-03-01');
    expect(firstOfMonthOf('2026-13-01')).toBe('');
    expect(firstOfMonthOf('')).toBe('');
  });
});
