import {
  displayMoney,
  displayNumber,
  displayPercent,
} from '../../../../shared/pipes/format/format-number';
import { NBSP } from '../../../../shared/pipes/format/format-core';
import type { FormatDefaults } from '../../../../shared/pipes/format/format-pipes';
import type { HomeMonth, HomeOverview } from '../models/home.model';

/** Ngưỡng rút gọn của thẻ tiền (Q-71): dưới 1 triệu hiện đủ đồng; từ 1 triệu hiện "triệu"; từ 1 tỷ hiện "tỷ". */
const MILLION = 1_000_000;
const BILLION = 1_000_000_000;

/** Chữ của màn cần cho thẻ — đã dịch, do nơi gọi cấp (hàm thuần không biết ngx-translate). */
export interface StatFormat {
  readonly defaults: FormatDefaults;
  /** `chung.dinhDang.soGon.trieu` · `.ty`. */
  readonly labels: { readonly million: string; readonly billion: string };
  /** `trungTam.trangChu.stat.moneyFull` — nhận số đủ có phân cách nghìn, trả câu "… đồng". */
  readonly moneyFull: (soTien: string) => string;
  /** `trungTam.trangChu.stat.deltaPoints` — nhận số điểm đã định dạng. */
  readonly deltaPoints: (diem: string) => string;
  /** `trungTam.trangChu.stat.noData`. */
  readonly noData: string;
}

export type StatTrend = 'up' | 'down' | 'flat';
export type StatTone = 'positive' | 'negative' | 'neutral';

/** Mọi input của một `core-stat` do dữ liệu quyết (nhãn, icon, tông ô icon do mẫu giữ). */
export interface StatCardModel {
  readonly value: string;
  readonly unit: string | null;
  readonly fullValue: string | null;
  /** `null`: không có dòng biến động (tháng trước bằng 0 hay chưa có dữ liệu — TC-AC-03.3). */
  readonly delta: string | null;
  readonly trend: StatTrend;
  readonly deltaTone: StatTone;
}

export interface HomeStatCards {
  readonly paid: StatCardModel;
  readonly receivable: StatCardModel;
  readonly debt: StatCardModel;
  readonly studying: StatCardModel;
  readonly attendance: StatCardModel;
}

/** Cắt "850.000 ₫" thành số và ký hiệu theo khoảng trắng cuối (kể cả khoảng trắng không ngắt); không có ký hiệu thì `unit` là `null`. */
function splitUnit(text: string): { value: string; unit: string | null } {
  const m = /^(.*)\s(\S+)$/s.exec(text);
  return m ? { value: m[1], unit: m[2] } : { value: text, unit: null };
}

/**
 * Số tiền của một thẻ (TC-BR-13, Q-71). Dưới 1 triệu: đủ đồng bằng `displayMoney` thường, không `fullValue` (số nhìn thấy đã
 * là số đủ). Từ 1 triệu: chia ra "triệu" (từ 1 tỷ, hay khi làm tròn chạm 1.000 triệu, thì "tỷ") với đúng MỘT chữ số thập
 * phân — "10,0 triệu ₫" (TC-AC-01.1) — còn số đủ đồng vào `fullValue` cho lời chú và tên truy cập (TC-AC-01.10).
 */
export function moneyParts(
  amount: number,
  fmt: StatFormat,
): Pick<StatCardModel, 'value' | 'unit' | 'fullValue'> {
  if (amount < MILLION) {
    return { ...splitUnit(displayMoney(amount, fmt.defaults)), fullValue: null };
  }
  const symbol = splitUnit(displayMoney(0, fmt.defaults)).unit;
  const ty = amount >= BILLION || Number((amount / MILLION).toFixed(1)) >= 1000;
  const label = ty ? fmt.labels.billion : fmt.labels.million;
  const scaled = amount / (ty ? BILLION : MILLION);
  return {
    value: displayNumber(scaled, { ...fmt.defaults, fractionDigits: 1 }),
    unit: symbol ? `${label}${NBSP}${symbol}` : label,
    fullValue: fmt.moneyFull(displayNumber(amount, fmt.defaults)),
  };
}

/** Tốt khi tăng hay khi giảm — quyết `deltaTone` (TC-AC-03.4). */
type Good = 'up' | 'down' | 'neutral';

function toneOf(trend: StatTrend, good: Good): StatTone {
  if (trend === 'flat' || good === 'neutral') return 'neutral';
  return trend === good ? 'positive' : 'negative';
}

const SANS_DELTA = { delta: null, trend: 'flat', deltaTone: 'neutral' } as const;

/**
 * Biến động của một số tiền so với tháng trước, phần trăm làm tròn số nguyên (TC-AC-03.1, 03.6). Tháng trước bằng 0 hay
 * chưa có thì KHÔNG có biến động — không "vô cực", không "NaN", không "100%" (TC-AC-03.3). Chữ là giá trị tuyệt đối:
 * hướng nói bằng icon và chữ ẩn của `core-stat`.
 */
export function moneyDelta(
  cur: number,
  prev: number | null | undefined,
  good: Good,
  fmt: StatFormat,
): Pick<StatCardModel, 'delta' | 'trend' | 'deltaTone'> {
  if (prev === null || prev === undefined || prev === 0 || !Number.isFinite(prev))
    return SANS_DELTA;
  const change = ((cur - prev) / prev) * 100;
  const pct = Math.sign(change) * Math.round(Math.abs(change));
  const trend: StatTrend = pct > 0 ? 'up' : pct < 0 ? 'down' : 'flat';
  return {
    delta: displayPercent(Math.abs(pct), { ...fmt.defaults, ratio: false, fractionDigits: 0 }),
    trend,
    deltaTone: toneOf(trend, good),
  };
}

/**
 * Biến động của tỉ lệ đi học bằng ĐIỂM phần trăm, một chữ số thập phân (TC-AC-03.2, 03.7): `0,9 − 0,855` là "4,5 điểm
 * phần trăm", không phải "5,3%". Một trong hai tháng chưa có dữ liệu thì không có biến động.
 */
export function attendanceDelta(
  cur: number | null,
  prev: number | null | undefined,
  fmt: StatFormat,
): Pick<StatCardModel, 'delta' | 'trend' | 'deltaTone'> {
  if (cur === null || prev === null || prev === undefined) return SANS_DELTA;
  const points = Math.round((cur - prev) * 1000) / 10;
  const trend: StatTrend = points > 0 ? 'up' : points < 0 ? 'down' : 'flat';
  return {
    delta: fmt.deltaPoints(displayNumber(Math.abs(points), { ...fmt.defaults, fractionDigits: 1 })),
    trend,
    deltaTone: toneOf(trend, 'up'),
  };
}

function moneyCard(
  pick: (m: HomeMonth) => number,
  cur: HomeMonth | undefined,
  prev: HomeMonth | undefined,
  good: Good,
  fmt: StatFormat,
): StatCardModel {
  const amount = cur ? pick(cur) : 0;
  return {
    ...moneyParts(amount, fmt),
    ...moneyDelta(amount, prev ? pick(prev) : null, good, fmt),
  };
}

/**
 * Năm thẻ của tháng đang chọn. Tháng đang chọn và tháng trước đều lấy từ HAI PHẦN TỬ CUỐI của `months` (card
 * `reports.md` §1) — FE không gọi thêm, không tự cộng lại (TC-BR-02). Phải thu luôn trung tính; Còn nợ tăng là xấu; Đã thu
 * và Tỉ lệ đi học tăng là tốt; Học sinh đang học là số hiện tại, không biến động (TC-AC-03.5).
 */
export function buildStatCards(overview: HomeOverview, fmt: StatFormat): HomeStatCards {
  const cur = overview.months.at(-1);
  const prev = overview.months.length >= 2 ? overview.months.at(-2) : undefined;
  const rate = cur?.attendanceRate ?? null;
  return {
    paid: moneyCard((m) => m.receivablePaid, cur, prev, 'up', fmt),
    receivable: moneyCard((m) => m.receivableAmount, cur, prev, 'neutral', fmt),
    debt: moneyCard((m) => m.receivableRemaining, cur, prev, 'down', fmt),
    studying: {
      value: displayNumber(overview.studyingStudents, fmt.defaults),
      unit: null,
      fullValue: null,
      ...SANS_DELTA,
    },
    attendance: {
      value: rate === null ? fmt.noData : displayPercent(rate, fmt.defaults),
      unit: null,
      fullValue: null,
      ...attendanceDelta(rate, prev?.attendanceRate, fmt),
    },
  };
}
