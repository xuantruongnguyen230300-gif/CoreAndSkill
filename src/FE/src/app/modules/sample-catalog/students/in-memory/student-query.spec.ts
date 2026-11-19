import type { PageQuery } from '../../../../core/http/paged.model';
import {
  filterStudents,
  matchStudents,
  normalizeText,
  pageOf,
  sortStudents,
  splitList,
} from './student-query';
import { seedStudents } from './student-seed';

const ALL = seedStudents();
const q = (extra: Partial<PageQuery> = {}): PageQuery => ({ page: 1, pageSize: 20, ...extra });
const codes = (rows: readonly { code: string }[]): string[] => rows.map((s) => s.code);

describe('student-query — tìm (BR-16)', () => {
  it('normalizeText bỏ dấu, chữ thường, đổi đ, cắt hai đầu', () => {
    expect(normalizeText('  Đặng Thị Ánh Tuyết ')).toBe('dang thi anh tuyet');
    expect(splitList(' 6A1, ,9A2 ')).toEqual(['6A1', '9A2']);
    expect(splitList(undefined)).toEqual([]);
  });

  it('theo mã, khớp khi chứa (AC-02.1)', () => {
    expect(codes(filterStudents(ALL, q({ searchText: 'HS005' })))).toEqual([
      'HS0050',
      'HS0051',
      'HS0052',
      'HS0053',
      'HS0054',
      'HS0055',
      'HS0056',
      'HS0057',
      'HS0058',
      'HS0059',
    ]);
  });

  it('theo họ tên, không phân biệt hoa thường và dấu (AC-02.2, 02.3); trùng họ tên hiện cả hai (AC-01.8)', () => {
    expect(codes(filterStudents(ALL, q({ searchText: 'nguyen van an' })))).toContain('HS0001');
    expect(codes(filterStudents(ALL, q({ searchText: 'dang thi anh' })))).toEqual(['HS0160']);
    const mai = codes(filterStudents(ALL, q({ searchText: 'Trần Thị Mai' })));
    expect(mai).toEqual(expect.arrayContaining(['HS0075', 'HS0076']));
  });

  it('chỉ khoảng trắng là không tìm; ký tự đặc biệt là chữ thường, không lỗi (AC-02.6, 02.8)', () => {
    expect(filterStudents(ALL, q({ searchText: '   ' })).length).toBe(200);
    for (const s of ['%', '*', "'", '"', 'zzzz']) {
      expect(filterStudents(ALL, q({ searchText: s })).length, s).toBe(0);
    }
  });
});

describe('student-query — lọc (BR-17)', () => {
  const f = (filters: Record<string, string>): string[] =>
    codes(filterStudents(ALL, q({ filters })));

  it('trạng thái Bảo lưu: 16 dòng gồm HS0150 (AC-03.1); hai trạng thái là HOẶC: 40 (AC-03.3)', () => {
    expect(f({ status: 'onHold' }).length).toBe(16);
    expect(f({ status: 'onHold' })).toContain('HS0150');
    expect(f({ status: 'left,onHold' }).length).toBe(40);
  });

  it('khối 9: 30 dòng, lớp 9A1–9A3 (AC-03.2); giới tính Nữ: 98 (AC-03.4)', () => {
    const grade9 = filterStudents(ALL, q({ filters: { grade: '9' } }));
    expect(grade9.length).toBe(30);
    expect(new Set(grade9.map((s) => s.className))).toEqual(new Set(['9A1', '9A2', '9A3']));
    expect(f({ gender: 'female' }).length).toBe(98);
  });

  it('giữa các tiêu chí là VÀ (AC-03.5, 03.7); lớp nhiều giá trị (AC-03.6)', () => {
    expect(f({ grade: '9', status: 'left' })).toContain('HS0120');
    expect(f({ className: '6A1', grade: '7' })).toEqual([]);
    const a1 = f({ className: '6A1' });
    expect(f({ className: '6A1,6A2' }).length).toBeGreaterThan(a1.length);
  });

  it('tìm và lọc cùng áp: khối 6 + HS0050 (khối 7) không ra (AC-02.4)', () => {
    expect(filterStudents(ALL, q({ searchText: 'HS0050', filters: { grade: '6' } }))).toEqual([]);
  });
});

describe('student-query — sắp xếp (BR-18)', () => {
  it('mặc định mã tăng; sortBy lạ cũng về mã tăng', () => {
    expect(codes(sortStudents(ALL, undefined, undefined)).slice(0, 2)).toEqual([
      'HS0001',
      'HS0002',
    ]);
    expect(codes(sortStudents(ALL, 'khong-co', true))[0]).toBe('HS0001');
  });

  it('họ tên theo bảng chữ cái tiếng Việt, hai chiều ngược nhau (AC-04.1)', () => {
    const up = sortStudents(ALL, 'name', false);
    for (let i = 1; i < up.length; i++) {
      expect(up[i - 1].name.localeCompare(up[i].name, 'vi')).toBeLessThanOrEqual(0);
    }
    const down = sortStudents(ALL, 'name', true);
    expect(down[0].name.localeCompare(down[1].name, 'vi')).toBeGreaterThanOrEqual(0);
  });

  it('email trống luôn cuối ở cả hai chiều (AC-04.3)', () => {
    for (const desc of [false, true]) {
      const rows = sortStudents(ALL, 'email', desc);
      const firstEmpty = rows.findIndex((s) => !s.email);
      expect(
        rows.slice(firstEmpty).every((s) => !s.email),
        String(desc),
      ).toBe(true);
      expect(firstEmpty).toBe(140);
    }
  });

  it('lớp theo khối rồi tên — 9A3 trước 10A1 (AC-04.4); trạng thái Đang học, Bảo lưu, Đã nghỉ (AC-04.5)', () => {
    const classes = [...new Set(sortStudents(ALL, 'className', false).map((s) => s.className))];
    expect(classes.indexOf('9A3') + 1).toBe(classes.indexOf('10A1'));
    expect(classes[0]).toBe('6A1');
    expect(classes.at(-1)).toBe('12A3');
    const statuses = [...new Set(sortStudents(ALL, 'status', false).map((s) => s.status))];
    expect(statuses).toEqual(['studying', 'onHold', 'left']);
  });

  it('bằng nhau thì theo mã tăng, kể cả khi sắp giảm (AC-04.6)', () => {
    const males = sortStudents(ALL, 'gender', true).filter((s) => s.gender === 'male');
    expect(codes(males)).toEqual([...codes(males)].sort());
  });
});

describe('student-query — phân trang (BR-19)', () => {
  it('trang 1 cỡ 20: HS0001 … HS0020, tổng 200 (AC-01.1); cỡ 100 trang 2 có 100 dòng (AC-04.8)', () => {
    const p1 = pageOf(matchStudents(ALL, q()), q());
    expect(p1.items.length).toBe(20);
    expect(p1.items[0].code).toBe('HS0001');
    expect(p1.items[19].code).toBe('HS0020');
    expect(p1.totalCount).toBe(200);
    expect(pageOf(ALL, q({ page: 2, pageSize: 100 })).items.length).toBe(100);
  });

  it('Nữ cỡ 20: trang 5 có 18 dòng; trang vượt trang cuối trả rỗng cùng tổng — store tự lùi (AC-04.10)', () => {
    const female = matchStudents(ALL, q({ filters: { gender: 'female' } }));
    expect(pageOf(female, q({ page: 5 })).items.length).toBe(18);
    expect(pageOf(female, q({ page: 6 }))).toEqual({
      items: [],
      page: 6,
      pageSize: 20,
      totalCount: 98,
    });
  });
});
