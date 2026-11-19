import { EMPTY_DISPLAY, toValidDate } from './format-core';
import {
  displayDate,
  displayDateRange,
  displayRelative,
  displayTime,
  displayTimeRange,
} from './format-date';
import {
  displayCompact,
  displayDuration,
  displayFileSize,
  displayList,
  displayMoney,
  displayNumber,
  displayPercent,
  displayText,
  displayUnit,
} from './format-number';

/** Design/Components/Format.md — hàm thuần. Mọi ca nêu `locale` tường minh: hàm thuần không giữ mã ngôn ngữ mặc định. */
const vi = { locale: 'vi' } as const;
const S = ' ';

// Ngày theo giờ máy để ca không phụ thuộc múi giờ của máy chạy.
const AUG_17 = new Date(2023, 7, 17, 14, 5, 9);
const NOW = new Date(2026, 10, 6, 9, 30); // 06/11/2026 09:30
const NHAN_SO_GON = {
  thousand: 'nghìn',
  million: 'triệu',
  millionShort: 'tr',
  billion: 'tỷ',
  trillion: 'nghìn tỷ',
};

describe('giá trị rỗng', () => {
  const rong = [null, undefined, '', '   ', Number.NaN, Number.POSITIVE_INFINITY, 'abc'];

  it('mọi hàm số trả ký hiệu rỗng cho đầu vào rỗng hay không hợp lệ', () => {
    for (const v of rong) {
      expect(displayNumber(v, vi)).toBe(EMPTY_DISPLAY);
      expect(displayMoney(v, vi)).toBe(EMPTY_DISPLAY);
      expect(displayPercent(v, vi)).toBe(EMPTY_DISPLAY);
      expect(displayCompact(v, vi)).toBe(EMPTY_DISPLAY);
      expect(displayUnit(v, 'kg', vi)).toBe(EMPTY_DISPLAY);
      expect(displayFileSize(v, vi)).toBe(EMPTY_DISPLAY);
      expect(displayDuration(v, vi)).toBe(EMPTY_DISPLAY);
    }
  });

  it('mọi hàm ngày giờ trả ký hiệu rỗng cho đầu vào rỗng hay không hợp lệ', () => {
    const khongNgay = [
      null,
      undefined,
      '',
      '  ',
      'không phải ngày',
      new Date(Number.NaN),
      Number.NaN,
    ];
    for (const v of khongNgay) {
      expect(displayDate(v, vi)).toBe(EMPTY_DISPLAY);
      expect(displayTime(v, vi)).toBe(EMPTY_DISPLAY);
      expect(displayRelative(v, { ...vi, now: NOW })).toBe(EMPTY_DISPLAY);
      expect(displayDateRange(v, v, vi)).toBe(EMPTY_DISPLAY);
      expect(displayTimeRange(v, v, vi)).toBe(EMPTY_DISPLAY);
    }
  });

  it('chữ thay cho giá trị rỗng đổi được', () => {
    expect(displayMoney(null, { ...vi, empty: '' })).toBe('');
    expect(displayDate(undefined, { ...vi, empty: 'Chưa có' })).toBe('Chưa có');
  });

  it('không bao giờ in số 0 giả hay "Invalid Date"; chuỗi đã định dạng không phải số', () => {
    expect(displayNumber(null, vi)).not.toBe('0');
    expect(displayDate('2026-13-45', vi)).toBe(EMPTY_DISPLAY);
    // "1.250" là chuỗi số hợp lệ của JavaScript (1,25) nên không phân biệt được với dạng đã định dạng; chỉ
    // dạng nhiều nhóm, có dấu phẩy hay kèm ký hiệu mới thành rỗng.
    for (const daDinhDang of ['1.250.000', '1,25', '15.000 ₫', '12 kg']) {
      expect(displayNumber(daDinhDang, vi), daDinhDang).toBe(EMPTY_DISPLAY);
    }
  });
});

describe('displayText', () => {
  it('bỏ khoảng trắng hai đầu (dữ liệu dán từ bảng tính)', () => {
    expect(displayText('  Kế toán tổng hợp \t')).toBe('Kế toán tổng hợp');
  });

  it('giữ khoảng trắng bên trong; rỗng thì ký hiệu rỗng', () => {
    expect(displayText('Phòng  Nhân sự')).toBe('Phòng  Nhân sự');
    expect(displayText('   ')).toBe(EMPTY_DISPLAY);
    expect(displayText(null)).toBe(EMPTY_DISPLAY);
  });
});

describe('displayNumber', () => {
  it('hàng nghìn dấu chấm, thập phân dấu phẩy', () => {
    expect(displayNumber(10_000_000, vi)).toBe('10.000.000');
    expect(displayNumber(1_590_000.99, vi)).toBe('1.590.000,99');
  });

  it('chuỗi số từ API', () => {
    expect(displayNumber('15000000', vi)).toBe('15.000.000');
    expect(displayNumber(' 1.5 ', vi)).toBe('1,5');
  });

  it('số âm, cố định số lẻ cho một cột, làm tròn nửa lên', () => {
    expect(displayNumber(-1234.5, vi)).toBe('-1.234,5');
    expect(displayNumber(1.5, { ...vi, fractionDigits: 2 })).toBe('1,50');
    expect(displayNumber(1.256, { ...vi, maximumFractionDigits: 1 })).toBe('1,3');
  });

  it('ngôn ngữ khác', () => {
    expect(displayNumber(1_590_000.99, { locale: 'en-US' })).toBe('1,590,000.99');
  });
});

describe('displayMoney', () => {
  it('VND không số lẻ, ký hiệu đứng sau số', () => {
    expect(displayMoney(15_000_000, vi)).toBe(`15.000.000${S}₫`);
    expect(displayMoney(0, vi)).toBe(`0${S}₫`);
  });

  it('mã tiền hoặc không ký hiệu (đơn vị ở tiêu đề cột)', () => {
    expect(displayMoney(15_000_000, { ...vi, display: 'code' })).toBe(`15.000.000${S}VND`);
    expect(displayMoney(15_000_000, { ...vi, display: 'none' })).toBe('15.000.000');
  });

  it('loại tiền khác giữ số lẻ riêng', () => {
    expect(displayMoney(1500.5, { ...vi, currency: 'USD' })).toBe(`1.500,50${S}US$`);
    expect(displayMoney(1500.5, { ...vi, currency: 'USD', display: 'none' })).toBe('1.500,50');
  });

  it('số tiền gọn cho chỉ số', () => {
    const o = { ...vi, labels: NHAN_SO_GON };
    expect(displayMoney(18_640_000_000, { ...o, compact: true })).toBe(`18,6${S}tỷ${S}₫`);
    expect(displayMoney(214_000_000, { ...o, compact: 'short' })).toBe(`214${S}tr${S}₫`);
    expect(displayMoney(214_000_000, { ...o, compact: true, display: 'none' })).toBe(
      `214${S}triệu`,
    );
  });

  it('số âm', () => {
    expect(displayMoney(-2_500_000, vi)).toBe(`-2.500.000${S}₫`);
  });
});

describe('displayPercent', () => {
  it('mặc định là tỉ lệ, tối đa một chữ số lẻ', () => {
    expect(displayPercent(0.022, vi)).toBe('2,2%');
    expect(displayPercent(0.25, vi)).toBe('25%');
    expect(displayPercent(0.96449, vi)).toBe('96,4%');
  });

  it('giá trị đã là phần trăm', () => {
    expect(displayPercent(96.4, { ...vi, ratio: false })).toBe('96,4%');
  });

  it('cố định số lẻ và biến động âm', () => {
    expect(displayPercent(0.5, { ...vi, fractionDigits: 1 })).toBe('50,0%');
    expect(displayPercent(-0.021, vi)).toBe('-2,1%');
  });
});

describe('displayCompact', () => {
  const o = { ...vi, labels: NHAN_SO_GON };

  it('dưới 1.000 thì số đầy đủ', () => {
    expect(displayCompact(999, o)).toBe('999');
    expect(displayCompact(12.34, o)).toBe('12,3');
  });

  it('nghìn, triệu, tỷ, nghìn tỷ viết đủ chữ theo mặc định', () => {
    expect(displayCompact(1_250, o)).toBe(`1,3${S}nghìn`);
    expect(displayCompact(1_200_000, o)).toBe(`1,2${S}triệu`);
    expect(displayCompact(3_400_000_000, o)).toBe(`3,4${S}tỷ`);
    expect(displayCompact(2_500_000_000_000, o)).toBe(`2,5${S}nghìn tỷ`);
  });

  it('dạng short cho chỗ chật', () => {
    expect(displayCompact(1_200_000, { ...o, display: 'short' })).toBe(`1,2${S}tr`);
    expect(displayCompact(3_400_000_000, { ...o, display: 'short' })).toBe(`3,4${S}tỷ`);
  });

  it('nhích lên một bậc khi làm tròn chạm 1.000', () => {
    expect(displayCompact(999_960, o)).toBe(`1${S}triệu`);
    expect(displayCompact(999_940, o)).toBe(`999,9${S}nghìn`);
  });

  it('số âm, đơn vị, số lẻ và nhãn dịch', () => {
    expect(displayCompact(-1_500_000, o)).toBe(`-1,5${S}triệu`);
    expect(displayCompact(1_284, { ...o, unit: 'người' })).toBe(`1,3${S}nghìn${S}người`);
    expect(displayCompact(1_234_567, { ...o, maximumFractionDigits: 2 })).toBe(`1,23${S}triệu`);
    expect(displayCompact(1_200_000, { ...vi, labels: { million: 'triệu đồng' } })).toBe(
      `1,2${S}triệu đồng`,
    );
  });

  it('không có nhãn của bậc cần dùng thì rơi về cách viết gọn của Intl', () => {
    expect(displayCompact(1_200_000, { ...vi, labels: { thousand: 'nghìn' } })).toBe(
      displayCompact(1_200_000, vi),
    );
  });

  it('ngôn ngữ khác vi dùng cách viết gọn của Intl', () => {
    expect(displayCompact(1_600_000, { locale: 'en-US', display: 'short' })).toBe('1.6M');
  });
});

describe('displayUnit, displayFileSize, displayDuration', () => {
  it('số và đơn vị cách nhau khoảng trắng không ngắt', () => {
    expect(displayUnit(12.5, 'kg', vi)).toBe(`12,5${S}kg`);
    expect(displayUnit(1200, '₫/kg', vi)).toBe(`1.200${S}₫/kg`);
    expect(displayUnit(3, '  ', vi)).toBe('3');
  });

  it('kích thước tệp cơ số 1024', () => {
    expect(displayFileSize(0, vi)).toBe(`0${S}B`);
    expect(displayFileSize(512, vi)).toBe(`512${S}B`);
    expect(displayFileSize(1536, vi)).toBe(`1,5${S}KB`);
    expect(displayFileSize(1_258_291, vi)).toBe(`1,2${S}MB`);
    expect(displayFileSize(5 * 1024 ** 3, vi)).toBe(`5${S}GB`);
    expect(displayFileSize(-1, vi)).toBe(EMPTY_DISPLAY);
  });

  it('thời lượng theo phút, viết đủ chữ — nhãn đã dịch', () => {
    const nhan = { ...vi, hourLabel: 'giờ', minuteLabel: 'phút' };
    expect(displayDuration(510, nhan)).toBe(`8${S}giờ 30${S}phút`);
    expect(displayDuration(480, nhan)).toBe(`8${S}giờ`);
    expect(displayDuration(45, nhan)).toBe(`45${S}phút`);
    expect(displayDuration(0, nhan)).toBe(`0${S}phút`);
    expect(displayDuration(75_000, nhan)).toBe(`1.250${S}giờ`);
    expect(displayDuration(-90, nhan)).toBe(`-1${S}giờ 30${S}phút`);
    expect(displayDuration(90, { ...vi, hourLabel: 'h', minuteLabel: 'min' })).toBe(
      `1${S}h 30${S}min`,
    );
  });

  it('thời lượng không nhãn lấy chữ từ Intl của ngôn ngữ', () => {
    expect(displayDuration(510, vi)).toMatch(/^8\s+giờ 30\s+phút$/);
    expect(displayDuration(510, { locale: 'en-US' })).toMatch(/^8 hours 30 minutes$/);
  });
});

describe('displayDate và displayTime', () => {
  it('dd/MM/yyyy có số 0 đầu (không phải "17/8/23" của dateStyle short)', () => {
    expect(displayDate(AUG_17, vi)).toBe('17/08/2023');
    expect(displayDate(new Date(2026, 0, 5), vi)).toBe('05/01/2026');
  });

  it('giờ 24 giờ đứng TRƯỚC ngày theo mặc định (khuôn đã chốt 2026-11-06)', () => {
    expect(displayDate(AUG_17, { ...vi, time: true })).toBe('14:05 17/08/2023');
    expect(displayDate(AUG_17, { ...vi, time: true, seconds: true })).toBe('14:05:09 17/08/2023');
    expect(displayDate(AUG_17, { ...vi, time: true, timeFirst: false })).toBe('17/08/2023 14:05');
    expect(displayTime(AUG_17, vi)).toBe('14:05');
    expect(displayTime(new Date(2026, 10, 6, 0, 7), vi)).toBe('00:07');
    expect(displayTime(AUG_17, { ...vi, seconds: true })).toBe('14:05:09');
  });

  it('kiểu text và weekday', () => {
    expect(displayDate(AUG_17, { ...vi, style: 'text' })).toBe('17 tháng 8, 2023');
    expect(displayDate(AUG_17, { ...vi, style: 'weekday' })).toBe('Thứ Năm, 17/08/2023');
  });

  it('chuỗi chỉ có ngày là ngày theo giờ máy, không lệch múi giờ', () => {
    expect(displayDate('2026-11-06', vi)).toBe('06/11/2026');
    expect(toValidDate('2026-11-06')!.getDate()).toBe(6);
    expect(toValidDate('2026-02-30')).toBeNull();
  });

  it('epoch mili-giây và chuỗi ISO có múi giờ', () => {
    expect(displayDate(AUG_17.getTime(), vi)).toBe('17/08/2023');
    const iso = new Date(Date.UTC(2026, 10, 5, 18, 0)).toISOString();
    expect(displayDate(iso, { ...vi, timeZone: 'Asia/Ho_Chi_Minh', time: true })).toBe(
      '01:00 06/11/2026',
    );
  });

  it('ngôn ngữ khác', () => {
    expect(displayDate(AUG_17, { locale: 'en-US' })).toBe('08/17/2023');
  });
});

describe('khoảng ngày giờ', () => {
  const START = new Date(2023, 7, 17);
  const END = new Date(2023, 7, 19);

  it('hai ngày nối bằng gạch ngang en, hai đầu đầy đủ', () => {
    expect(displayDateRange(START, END, vi)).toBe(`17/08/2023${S}– 19/08/2023`);
    expect(displayDateRange(new Date(2026, 10, 2), new Date(2026, 11, 31), vi)).toBe(
      `02/11/2026${S}– 31/12/2026`,
    );
  });

  it('cùng một ngày thì một ngày; có time thì khoảng giờ cạnh ngày, giờ trước', () => {
    expect(displayDateRange(START, new Date(2023, 7, 17, 18), vi)).toBe('17/08/2023');
    const sang = new Date(2026, 10, 6, 8);
    const chieu = new Date(2026, 10, 6, 17, 30);
    expect(displayDateRange(sang, chieu, { ...vi, time: true })).toBe(
      `08:00${S}– 17:30 06/11/2026`,
    );
    expect(displayDateRange(sang, chieu, { ...vi, time: true, timeFirst: false })).toBe(
      `06/11/2026 08:00${S}– 17:30`,
    );
  });

  it('khác ngày có time: mỗi đầu đủ ngày và giờ', () => {
    expect(
      displayDateRange(new Date(2026, 10, 6, 8), new Date(2026, 10, 7, 9), { ...vi, time: true }),
    ).toBe(`08:00 06/11/2026${S}– 09:00 07/11/2026`);
  });

  it('khoảng mở một đầu — nhãn đã dịch, thiếu nhãn thì chỉ còn dấu gạch', () => {
    const nhan = { ...vi, fromLabel: 'Từ', toLabel: 'Đến' };
    expect(displayDateRange(START, null, nhan)).toBe('Từ 17/08/2023');
    expect(displayDateRange(undefined, END, nhan)).toBe('Đến 19/08/2023');
    expect(displayDateRange(START, null, { ...vi, fromLabel: 'Kể từ' })).toBe('Kể từ 17/08/2023');
    expect(displayDateRange(START, null, vi)).toBe(`17/08/2023${S}–`);
    expect(displayDateRange(undefined, END, vi)).toBe('– 19/08/2023');
  });

  it('khoảng giờ', () => {
    expect(displayTimeRange(new Date(2026, 10, 6, 8), new Date(2026, 10, 6, 17, 30), vi)).toBe(
      `08:00${S}– 17:30`,
    );
    expect(displayTimeRange(new Date(2026, 10, 6, 8), null, vi)).toBe('08:00');
  });
});

describe('displayRelative', () => {
  const luc = (ngay: number, gio: number, phut = 0) => new Date(2026, 10, 6 + ngay, gio, phut);
  const o = { ...vi, now: NOW };

  it('dưới một phút ở quá khứ: chữ đã dịch; thiếu thì lấy từ Intl', () => {
    expect(displayRelative(new Date(NOW.getTime() - 30_000), { ...o, justNow: 'Vừa xong' })).toBe(
      'Vừa xong',
    );
    expect(displayRelative(NOW, { ...o, justNow: 'Mới đây' })).toBe('Mới đây');
    expect(displayRelative(NOW, o)).not.toBe(EMPTY_DISPLAY);
    expect(displayRelative(NOW, o)).not.toBe('');
  });

  it('phút và giờ, quá khứ và tương lai', () => {
    expect(displayRelative(luc(0, 9, 27), o)).toBe('3 phút trước');
    expect(displayRelative(luc(0, 7, 15), o)).toBe('2 giờ trước');
    expect(displayRelative(luc(0, 9, 45), o)).toMatch(/^sau 15 phút/);
    expect(displayRelative(luc(0, 13, 30), o)).toMatch(/^sau 4 giờ/);
  });

  it('hôm qua, ngày mai theo ngày lịch chứ không theo 24 giờ', () => {
    expect(displayRelative(luc(-1, 23, 50), o)).toBe('Hôm qua');
    expect(displayRelative(luc(1, 8), o)).toBe('Ngày mai');
  });

  it('2–6 ngày là số (không "Hôm kia")', () => {
    expect(displayRelative(luc(-2, 9), o)).toBe('2 ngày trước');
    expect(displayRelative(luc(-6, 9), o)).toBe('6 ngày trước');
    expect(displayRelative(luc(3, 9), o)).toMatch(/^sau 3 ngày/);
  });

  it('precision "day" cho giá trị chỉ có ngày: hôm nay, ngày mai, N ngày — không bao giờ giờ', () => {
    const ngay = { ...o, precision: 'day' } as const;
    expect(displayRelative('2026-11-06', ngay)).toBe('Hôm nay');
    expect(displayRelative('2026-11-07', ngay)).toBe('Ngày mai');
    expect(displayRelative('2026-11-04', ngay)).toBe('2 ngày trước');
    expect(displayRelative('2026-11-09', ngay)).toMatch(/^sau 3 ngày/);
    expect(displayRelative('2026-11-20', ngay)).toBe('20/11/2026');
    // Không có precision, nửa đêm là "9 giờ trước" — sai cho sinh nhật.
    expect(displayRelative('2026-11-06', o)).toBe('9 giờ trước');
  });

  it('ngoài ±6 ngày: ngày tuyệt đối', () => {
    expect(displayRelative(luc(-7, 9), o)).toBe('30/10/2026');
    expect(displayRelative(luc(-3, 9), { ...o, maxDays: 2 })).toBe('03/11/2026');
  });
});

describe('displayList', () => {
  it('nối bằng "và" hay "hoặc", bỏ phần tử rỗng', () => {
    expect(displayList(['Hà Nội', ' Đà Nẵng ', '', null, 'TP.HCM'], vi)).toBe(
      'Hà Nội, Đà Nẵng và TP.HCM',
    );
    expect(displayList(['Nghỉ phép', 'Tăng ca', 'Công tác'], { ...vi, type: 'disjunction' })).toBe(
      'Nghỉ phép, Tăng ca hoặc Công tác',
    );
    expect(displayList(['Nghỉ phép'], vi)).toBe('Nghỉ phép');
    expect(displayList([], vi)).toBe(EMPTY_DISPLAY);
  });
});
