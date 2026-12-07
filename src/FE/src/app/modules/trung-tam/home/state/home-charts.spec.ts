import type { HomeMonth, HomeOverview } from '../models/home.model';
import { buildChartBlocks, type ChartContext } from './home-charts';
import { buildStatCards } from './home-stats';

const CTX: ChartContext = {
  t: (key, params) => (params ? `${key}|${JSON.stringify(params)}` : key),
  stat: {
    defaults: { locale: 'vi', empty: '—', currency: 'VND' },
    labels: { million: 'triệu', billion: 'tỷ' },
    moneyFull: (s) => `${s} đồng`,
    deltaPoints: (d) => `${d} điểm`,
    noData: 'Chưa có dữ liệu',
  },
  compactLabels: { thousand: 'nghìn', million: 'triệu', millionShort: 'tr', billion: 'tỷ' },
  month: '2026-11-01',
};

function mo(key: string, amount: number, paid: number, rate: number | null): HomeMonth {
  return {
    month: key,
    receivableAmount: amount,
    receivablePaid: paid,
    receivableRemaining: amount - paid,
    attendancePresent: 0,
    attendanceTotal: rate === null ? 0 : 100,
    attendanceRate: rate,
  };
}

/** 12 tháng 12/2025 → 11/2026, tăng dần; tháng 03/2026 chưa có lượt điểm danh. */
function muoiHaiThang(): HomeMonth[] {
  return Array.from({ length: 12 }, (_, i) => {
    const index = 2025 * 12 + 11 + i;
    const key = `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, '0')}-01`;
    return mo(
      key,
      10_000_000 + i * 1_000_000,
      5_000_000 + i * 1_000_000,
      key === '2026-03-01' ? null : 0.8,
    );
  });
}

function overview(over: Partial<HomeOverview> = {}): HomeOverview {
  return {
    month: '2026-11-01',
    studyingStudents: 100,
    months: muoiHaiThang(),
    paidBySubject: [
      { subjectId: 'toan', subjectName: 'Toán', paid: 3_000_000 },
      { subjectId: 'anh', subjectName: 'Tiếng Anh', paid: 1_000_000 },
    ],
    topClassesByPaid: [
      {
        classId: 'c1',
        className: 'Toán 9A',
        subjectId: 'toan',
        subjectName: 'Toán',
        paid: 2_000_000,
      },
      {
        classId: 'c2',
        className: 'IELTS',
        subjectId: 'anh',
        subjectName: 'Tiếng Anh',
        paid: 1_000_000,
      },
      {
        classId: 'c3',
        className: 'Toán 10A',
        subjectId: 'toan',
        subjectName: 'Toán',
        paid: 500_000,
      },
    ],
    subjects: [
      { subjectId: 'anh', subjectName: 'Tiếng Anh' },
      { subjectId: 'toan', subjectName: 'Toán' },
    ],
    ...over,
  };
}

const CHIA = {
  revenue: 'revenue',
  'by-subject': 'bySubject',
  'by-class': 'byClass',
  attendance: 'attendance',
} as const;
const block = (o: HomeOverview, id: keyof typeof CHIA) => buildChartBlocks(o, CTX)[CHIA[id]];

describe('buildChartBlocks — bốn khối', () => {
  it('12 tháng, cơ cấu theo môn, theo lớp, đi học', () => {
    const b = buildChartBlocks(overview(), CTX);
    expect([b.revenue, b.bySubject, b.byClass, b.attendance].map((x) => x.id)).toEqual([
      'revenue',
      'by-subject',
      'by-class',
      'attendance',
    ]);
  });
});

describe('khối 12 tháng (TC-US-04)', () => {
  it('đúng 12 tháng, tháng cuối là tháng đang chọn và được nhấn bằng chữ (TC-AC-04.2, 04.5)', () => {
    const b = block(overview(), 'revenue');
    expect(b.categories).toHaveLength(12);
    expect(b.categories[0].label).toBe('12/2025');
    expect(b.categories.at(-1)!.label).toBe('11/2026');
    expect(b.highlightIndex).toBe(11);
    expect(b.highlightLabel).toBe('trungTam.trangChu.chart.selectedMonth');
  });

  it('cửa sổ trượt: chọn tháng giữa thì nhấn đúng vị trí tháng đó; tháng ngoài cửa sổ thì không nhấn', () => {
    const o = overview();
    const giua = buildChartBlocks(o, { ...CTX, month: '2026-03-01' }).revenue;
    expect(giua.highlightIndex).toBe(3);
    const ngoai = buildChartBlocks(o, { ...CTX, month: '2020-01-01' }).revenue;
    expect(ngoai.highlightIndex).toBeNull();
    expect(ngoai.highlightLabel).toBeNull();
  });

  it('cột đôi: Đã thu series-1 cạnh Phải thu neutral, giá trị đủ đồng', () => {
    const b = block(overview(), 'revenue');
    expect(b.series.map((s) => [s.id, s.kind, s.tone])).toEqual([
      ['paid', 'bar', 'series-1'],
      ['receivable', 'bar', 'neutral'],
    ]);
    expect(b.series[0].values.at(-1)).toBe(16_000_000);
    expect(b.series[1].values.at(-1)).toBe(21_000_000);
  });

  it('giá trị tháng đang chọn trên biểu đồ bằng số đủ đồng đã cấp cho thẻ — một nguồn (TC-AC-04.1, TC-BR-02)', () => {
    const o = overview();
    const b = block(o, 'revenue');
    const cur = o.months.at(-1)!;
    expect(b.series[0].values.at(-1)).toBe(cur.receivablePaid);
    expect(buildStatCards(o, CTX.stat).paid.fullValue).toBe('16.000.000 đồng');
  });

  it('tháng chưa có khoản nào vẫn có mặt với 0, không mất, không lệch tháng khác (TC-AC-04.3)', () => {
    const months = muoiHaiThang();
    months[4] = mo(months[4].month, 0, 0, null);
    const b = block(overview({ months }), 'revenue');
    expect(b.series[0].values).toHaveLength(12);
    expect(b.series[0].values[4]).toBe(0);
    expect(b.empty).toBe(false);
  });

  it('câu kết luận tính từ dữ liệu: tháng chọn và tháng thu cao nhất', () => {
    const b = block(overview(), 'revenue');
    expect(b.summary).toContain('trungTam.trangChu.revenue.summary');
    expect(b.summary).toContain('"thang":"11/2026"');
    expect(b.summary).toContain('"thangCao":"11/2026"');
  });
});

describe('khối cơ cấu theo môn (TC-US-05)', () => {
  it('mỗi môn có đã thu một phần, theo thứ tự máy chủ (giảm dần), không "Khác" (TC-AC-05.10)', () => {
    const b = block(overview(), 'by-subject');
    expect(b.categories.map((c) => c.label)).toEqual(['Toán', 'Tiếng Anh']);
    expect(b.series[0].kind).toBe('pie');
    expect(b.series[0].values).toEqual([3_000_000, 1_000_000]);
    expect(b.categories.some((c) => c.label === 'Khác')).toBe(false);
  });

  it('màu môn theo thứ tự subjects[] (Tiếng Anh series-1, Toán series-2), không theo thứ tự đã thu (TC-AC-05.11)', () => {
    const b = block(overview(), 'by-subject');
    expect(b.series[0].pointTones).toEqual(['series-2', 'series-1']);
  });

  it('chú giải kèm số tiền và phần trăm; nhãn giữa vòng là tổng Đã thu rút gọn', () => {
    const b = block(overview(), 'by-subject');
    expect(b.legendValues!(0)).toMatch(/^3\.000\.000\s₫ · 75%$/);
    expect(b.legendValues!(1)).toMatch(/^1\.000\.000\s₫ · 25%$/);
    expect(b.center).toMatch(/^4,0 triệu\s₫$/);
    expect(b.legend).toBe('list');
  });

  it('tổng các phần bằng tổng Đã thu — ràng buộc nhất quán của card (TC-AC-05.1)', () => {
    const b = block(overview(), 'by-subject');
    const sum = b.series[0].values.reduce<number>((a, v) => a + (v ?? 0), 0);
    expect(sum).toBe(4_000_000);
  });

  it('tháng Đã thu = 0: khối ở trạng thái rỗng kèm câu, không biểu đồ rỗng không giải thích (TC-AC-05.6)', () => {
    const b = block(overview({ paidBySubject: [] }), 'by-subject');
    expect(b.empty).toBe(true);
    expect(b.emptyText).toBe('trungTam.trangChu.empty.revenue');
  });
});

describe('khối doanh thu theo lớp (TC-US-05)', () => {
  it('cột ngang, đúng các lớp máy chủ trả theo thứ tự, không chú giải của core-chart', () => {
    const b = block(overview(), 'by-class');
    expect(b.horizontal).toBe(true);
    expect(b.legend).toBe('none');
    expect(b.categories.map((c) => c.label)).toEqual(['Toán 9A', 'IELTS', 'Toán 10A']);
    expect(b.series[0].values).toEqual([2_000_000, 1_000_000, 500_000]);
  });

  it('cột của lớp mang tông của MÔN của lớp, cùng ánh xạ với khối cơ cấu (TC-AC-05.8)', () => {
    const o = overview();
    const lop = block(o, 'by-class').series[0].pointTones!;
    const mon = block(o, 'by-subject');
    const toneToan = mon.series[0].pointTones![mon.categories.findIndex((c) => c.id === 'toan')];
    expect(lop[0]).toBe(toneToan);
    expect(lop[2]).toBe(toneToan);
    expect(lop[1]).not.toBe(toneToan);
  });

  it('hàng phụ của chú thích nổi là tên môn; môn đã xoá (rỗng) thì không có hàng', () => {
    const o = overview();
    const b = block(o, 'by-class');
    expect(b.tooltipRows(0)).toEqual([
      { label: 'trungTam.trangChu.byClass.subjectRow', value: 'Toán' },
    ]);
    const xoa = block(
      overview({
        topClassesByPaid: [
          { classId: 'c9', className: 'Lớp cũ', subjectId: 'x', subjectName: '', paid: 1 },
        ],
      }),
      'by-class',
    );
    expect(xoa.tooltipRows(0)).toEqual([]);
    expect(xoa.series[0].pointTones).toEqual(['neutral']);
    expect(xoa.subjectLegend).toEqual([]);
  });

  it('chú giải môn: mỗi tên một lần, theo thứ tự lớp (TC-AC-05.7)', () => {
    const b = block(overview(), 'by-class');
    expect(b.subjectLegend).toEqual([
      { name: 'Toán', tone: 'series-2' },
      { name: 'Tiếng Anh', tone: 'series-1' },
    ]);
  });

  it('không có lớp nào đã thu: rỗng, không độn cho đủ 10 (TC-AC-05.4, 05.6)', () => {
    const b = block(overview({ topClassesByPaid: [] }), 'by-class');
    expect(b.empty).toBe(true);
    expect(b.categories).toEqual([]);
  });
});

describe('khối tỉ lệ đi học (TC-US-04)', () => {
  it('tháng chưa có lượt điểm danh là null — không vẽ thành 0%, không mất tháng khác (TC-AC-04.4)', () => {
    const b = block(overview(), 'attendance');
    expect(b.series).toHaveLength(1);
    expect(b.series[0].kind).toBe('line');
    expect(b.series[0].tone).toBe('series-3');
    expect(b.series[0].values).toHaveLength(12);
    expect(b.series[0].values[3]).toBeNull();
    expect(b.series[0].values[4]).toBe(0.8);
  });

  it('chỉ lượt vắng cho 0 — có dữ liệu, khác null (TC-AC-01.9)', () => {
    const months = muoiHaiThang();
    months[11] = mo(months[11].month, 1, 1, 0);
    expect(block(overview({ months }), 'attendance').series[0].values[11]).toBe(0);
  });

  it('không có đường mục tiêu hay mức nào — đúng một chuỗi (TC-AC-04.6)', () => {
    expect(block(overview(), 'attendance').series.map((s) => s.id)).toEqual(['rate']);
  });

  it('cả 12 tháng chưa có lượt điểm danh: khối rỗng', () => {
    const months = muoiHaiThang().map((m) => mo(m.month, 1, 1, null));
    expect(block(overview({ months }), 'attendance').empty).toBe(true);
  });

  it('một vài tháng null không là rỗng; câu kết luận nêu tháng thấp nhất', () => {
    const b = block(overview(), 'attendance');
    expect(b.empty).toBe(false);
    expect(b.summary).toContain('trungTam.trangChu.attendance.summary');
  });

  it('tháng đang chọn chưa có lượt: câu kết luận nói chưa có dữ liệu của tháng đó', () => {
    const b = buildChartBlocks(overview(), { ...CTX, month: '2026-03-01' }).attendance;
    expect(b.summary).toContain('trungTam.trangChu.attendance.summaryNone');
  });

  it('nhãn trục và chú thích nổi là phần trăm', () => {
    const b = block(overview(), 'attendance');
    expect(b.valueFormat(0.9)).toBe('90%');
    expect(b.axisFormat(0.9)).toBe('90%');
  });
});
