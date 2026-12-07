import { monthKey, monthLabel, yearOptions } from './class-fee-lookup';
import { scheduleLineText, scheduleSummary, timeRangeText } from './class-schedule-text';

/** Dấu gạch của khoảng giờ đi sau một khoảng trắng không ngắt — `RANGE_SEP` của Core. */
const NBSP = ' ';

const DAY = (d: number): string => ({ 2: 'Thứ ba', 4: 'Thứ năm' })[d as 2 | 4] ?? `Thứ ${d}`;

describe('class-schedule-text', () => {
  it('timeRangeText: giờ 24, gạch en — cùng khuôn pipe coreTimeRange', () => {
    expect(timeRangeText({ dayOfWeek: 2, startTime: '18:00', endTime: '19:30' }, 'vi')).toBe(
      `18:00${NBSP}– 19:30`,
    );
  });

  it('scheduleLineText: tên thứ rồi khoảng giờ', () => {
    expect(
      scheduleLineText({ dayOfWeek: 2, startTime: '08:05', endTime: '09:00' }, DAY, 'vi'),
    ).toBe(`Thứ ba 08:05${NBSP}– 09:00`);
  });

  it('scheduleSummary: các dòng nối bằng dấu chấm phẩy; chưa xếp lịch là chuỗi rỗng (ô hiện "—")', () => {
    expect(
      scheduleSummary(
        [
          { dayOfWeek: 2, startTime: '18:00', endTime: '19:30' },
          { dayOfWeek: 4, startTime: '18:00', endTime: '19:30' },
        ],
        DAY,
        'vi',
      ),
    ).toBe(`Thứ ba 18:00${NBSP}– 19:30; Thứ năm 18:00${NBSP}– 19:30`);
    expect(scheduleSummary([], DAY, 'vi')).toBe('');
  });
});

describe('class-fee-lookup', () => {
  it('monthKey: ngày đầu tháng yyyy-MM-01', () => {
    expect(monthKey(2026, 9)).toBe('2026-09-01');
    expect(monthKey(2027, 12)).toBe('2027-12-01');
  });

  it('monthLabel: MM/yyyy; chuỗi lạ hay null là rỗng', () => {
    expect(monthLabel('2026-09-01')).toBe('09/2026');
    expect(monthLabel(null)).toBe('');
    expect(monthLabel('abc')).toBe('');
  });

  it('yearOptions: từ năm bắt đầu tới năm hiện tại cộng một; lớp bắt đầu ở tương lai xa vẫn có năm bắt đầu và năm kế', () => {
    expect(yearOptions('2025-09-01', 2026)).toEqual([2025, 2026, 2027]);
    expect(yearOptions('2030-01-01', 2026)).toEqual([2030, 2031]);
  });
});
