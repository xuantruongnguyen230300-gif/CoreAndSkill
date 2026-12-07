import type { HomeMonth, HomeOverview } from '../models/home.model';
import {
  attendanceDelta,
  buildStatCards,
  moneyDelta,
  moneyParts,
  type StatFormat,
} from './home-stats';

const FMT: StatFormat = {
  defaults: { locale: 'vi', empty: '—', currency: 'VND' },
  labels: { million: 'triệu', billion: 'tỷ' },
  moneyFull: (soTien) => `${soTien} đồng`,
  deltaPoints: (diem) => `${diem} điểm phần trăm`,
  noData: 'Chưa có dữ liệu',
};

/** Khoảng trắng không ngắt và khoảng trắng hẹp về khoảng trắng thường — so chữ, không so mã ký tự. */
const norm = (s: string | null): string | null => (s === null ? null : s.replace(/\s/g, ' '));

function month(key: string, amount: number, paid: number, rate: number | null): HomeMonth {
  return {
    month: key,
    receivableAmount: amount,
    receivablePaid: paid,
    receivableRemaining: Math.max(amount - paid, 0),
    attendancePresent: 0,
    attendanceTotal: rate === null ? 0 : 100,
    attendanceRate: rate,
  };
}

function overviewOf(months: HomeMonth[], studying = 100): HomeOverview {
  return {
    month: months.at(-1)!.month,
    studyingStudents: studying,
    months,
    paidBySubject: [],
    topClassesByPaid: [],
    subjects: [],
  };
}

describe('moneyParts — số tiền trên thẻ (TC-BR-13, Q-71)', () => {
  it('từ 1 triệu rút gọn một chữ số thập phân, số đủ đồng đi vào fullValue (TC-AC-01.1, 01.10)', () => {
    const p = moneyParts(7_500_000, FMT);
    expect([p.value, norm(p.unit), p.fullValue]).toEqual(['7,5', 'triệu ₫', '7.500.000 đồng']);
    expect(moneyParts(10_000_000, FMT).value).toBe('10,0');
    const lon = moneyParts(204_612_345, FMT);
    expect([lon.value, norm(lon.unit), lon.fullValue]).toEqual([
      '204,6',
      'triệu ₫',
      '204.612.345 đồng',
    ]);
  });

  it('đúng ngưỡng 1 triệu là "triệu", dưới đó là đủ đồng không fullValue (TC-AC-01.11)', () => {
    expect(moneyParts(1_000_000, FMT).value).toBe('1,0');
    const duoi = moneyParts(999_999, FMT);
    expect([duoi.value, norm(duoi.unit), duoi.fullValue]).toEqual(['999.999', '₫', null]);
    const nho = moneyParts(40_000, FMT);
    expect([nho.value, norm(nho.unit), nho.fullValue]).toEqual(['40.000', '₫', null]);
    expect(moneyParts(850_000, FMT).value).toBe('850.000');
  });

  it('không có tiền là 0 ₫, không "0,0 triệu"', () => {
    const p = moneyParts(0, FMT);
    expect([p.value, norm(p.unit), p.fullValue]).toEqual(['0', '₫', null]);
  });

  it('từ 1 tỷ hiện "tỷ"; làm tròn chạm 1.000 triệu cũng sang "tỷ", không "1.000,0 triệu"', () => {
    const ty = moneyParts(1_200_000_000, FMT);
    expect([ty.value, norm(ty.unit)]).toEqual(['1,2', 'tỷ ₫']);
    const chamNguong = moneyParts(999_960_000, FMT);
    expect([chamNguong.value, norm(chamNguong.unit)]).toEqual(['1,0', 'tỷ ₫']);
  });
});

describe('moneyDelta — biến động so với tháng trước (TC-US-03)', () => {
  it('phần trăm làm tròn số nguyên: 6 triệu → 7,5 triệu là tăng 25%; → 7 triệu là tăng 17% (TC-AC-03.1, 03.6)', () => {
    expect(moneyDelta(7_500_000, 6_000_000, 'up', FMT)).toEqual({
      delta: '25%',
      trend: 'up',
      deltaTone: 'positive',
    });
    expect(moneyDelta(7_000_000, 6_000_000, 'up', FMT).delta).toBe('17%');
  });

  it('giảm thì trend down và chữ là giá trị tuyệt đối', () => {
    expect(moneyDelta(4_500_000, 6_000_000, 'up', FMT)).toEqual({
      delta: '25%',
      trend: 'down',
      deltaTone: 'negative',
    });
  });

  it('tháng trước bằng 0, chưa có tháng trước: không biến động — không vô cực, NaN, 100% (TC-AC-03.3)', () => {
    for (const prev of [0, null, undefined]) {
      expect(moneyDelta(5_000_000, prev, 'up', FMT)).toEqual({
        delta: null,
        trend: 'flat',
        deltaTone: 'neutral',
      });
    }
  });

  it('Còn nợ tăng là xấu, giảm là tốt; Phải thu luôn trung tính (TC-AC-03.4)', () => {
    expect(moneyDelta(3_000_000, 2_000_000, 'down', FMT).deltaTone).toBe('negative');
    expect(moneyDelta(1_000_000, 2_000_000, 'down', FMT).deltaTone).toBe('positive');
    expect(moneyDelta(3_000_000, 2_000_000, 'neutral', FMT).deltaTone).toBe('neutral');
    expect(moneyDelta(1_000_000, 2_000_000, 'neutral', FMT).deltaTone).toBe('neutral');
  });

  it('bằng nhau: 0%, đi ngang, trung tính', () => {
    expect(moneyDelta(2_000_000, 2_000_000, 'up', FMT)).toEqual({
      delta: '0%',
      trend: 'flat',
      deltaTone: 'neutral',
    });
  });
});

describe('attendanceDelta — điểm phần trăm (TC-AC-03.2, 03.7)', () => {
  it('85% → 90% là tăng 5,0 điểm phần trăm, không phải 5,9%', () => {
    expect(attendanceDelta(0.9, 0.85, FMT)).toEqual({
      delta: '5,0 điểm phần trăm',
      trend: 'up',
      deltaTone: 'positive',
    });
  });

  it('85,5% → 90% là tăng 4,5 điểm; giảm thì xấu', () => {
    expect(attendanceDelta(0.9, 0.855, FMT).delta).toBe('4,5 điểm phần trăm');
    expect(attendanceDelta(0.8, 0.9, FMT)).toEqual({
      delta: '10,0 điểm phần trăm',
      trend: 'down',
      deltaTone: 'negative',
    });
  });

  it('một trong hai tháng chưa có dữ liệu: không biến động', () => {
    expect(attendanceDelta(null, 0.9, FMT).delta).toBeNull();
    expect(attendanceDelta(0.9, null, FMT).delta).toBeNull();
    expect(attendanceDelta(0.9, undefined, FMT).delta).toBeNull();
  });
});

describe('buildStatCards — năm thẻ từ hai phần tử cuối của months (card reports.md §1)', () => {
  const thang8 = month('2026-08-01', 8_000_000, 6_000_000, 0.85);
  const thang9 = month('2026-09-01', 10_000_000, 7_500_000, 0.9);

  it('Đã thu 7,5 triệu tăng 25%; Phải thu 10,0 triệu; Còn nợ 2,5 triệu (TC-AC-01.1)', () => {
    const c = buildStatCards(overviewOf([thang8, thang9]), FMT);
    expect([c.paid.value, c.paid.delta, c.paid.deltaTone]).toEqual(['7,5', '25%', 'positive']);
    expect([c.receivable.value, c.receivable.deltaTone]).toEqual(['10,0', 'neutral']);
    expect(c.debt.value).toBe('2,5');
    expect(c.debt.fullValue).toBe('2.500.000 đồng');
  });

  it('Còn nợ so với tháng trước: 2,5 triệu so với 2 triệu là tăng, xấu', () => {
    const c = buildStatCards(overviewOf([thang8, thang9]), FMT);
    expect(c.debt.trend).toBe('up');
    expect(c.debt.deltaTone).toBe('negative');
  });

  it('Học sinh đang học: số hiện tại, không biến động (TC-AC-01.5, 03.5)', () => {
    const c = buildStatCards(overviewOf([thang8, thang9], 100), FMT);
    expect(c.studying).toMatchObject({ value: '100', unit: null, fullValue: null, delta: null });
  });

  it('Tỉ lệ đi học: 90% kèm biến động điểm; tháng chưa có lượt thì "Chưa có dữ liệu", không 0% (TC-AC-01.8)', () => {
    const c = buildStatCards(overviewOf([thang8, thang9]), FMT);
    expect([c.attendance.value, c.attendance.delta]).toEqual(['90%', '5,0 điểm phần trăm']);
    const chua = buildStatCards(overviewOf([thang8, month('2026-09-01', 0, 0, null)]), FMT);
    expect(chua.attendance.value).toBe('Chưa có dữ liệu');
    expect(chua.attendance.delta).toBeNull();
  });

  it('chỉ có lượt vắng thì 0%, có dữ liệu, khác "chưa có dữ liệu" (TC-AC-01.9)', () => {
    const c = buildStatCards(overviewOf([thang8, month('2026-09-01', 0, 0, 0)]), FMT);
    expect(c.attendance.value).toBe('0%');
  });

  it('tháng không có khoản nào: 0 ₫ cả ba thẻ tiền, không lỗi, không biến động khi tháng trước cũng 0 (TC-AC-01.4)', () => {
    const c = buildStatCards(
      overviewOf([month('2026-08-01', 0, 0, null), month('2026-09-01', 0, 0, null)]),
      FMT,
    );
    for (const t of [c.paid, c.receivable, c.debt]) {
      expect([t.value, norm(t.unit), t.delta]).toEqual(['0', '₫', null]);
    }
  });

  it('chỉ có một tháng (không có tháng trước): không biến động nào', () => {
    const c = buildStatCards(overviewOf([thang9]), FMT);
    expect([c.paid.delta, c.debt.delta, c.attendance.delta]).toEqual([null, null, null]);
  });
});
