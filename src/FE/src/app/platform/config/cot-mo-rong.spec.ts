import { kiemCotMoRong, sangCotDataGrid } from './cot-mo-rong';
import type { ScreenExtColumn } from './core-screen-ext';

interface Dong {
  readonly ma: string;
}

/**
 * fe-architecture.md §2.7 (ADR-0057) và ADR-0152 quyết định 5 — một hàm thuần dùng chung cho ba màn danh sách
 * Core. Hồi quy ở đây hiện ra cùng lúc trên cả ba màn.
 */
describe('sangCotDataGrid()', () => {
  it('không khai seam (`undefined`) → không cột nào, không lỗi', () => {
    expect(sangCotDataGrid<Dong>(undefined)).toStrictEqual([]);
  });

  it('danh sách rỗng → không cột nào', () => {
    expect(sangCotDataGrid<Dong>([])).toStrictEqual([]);
  });

  it('`labelKey` là CHÍNH `headerKey` (khoá, chưa dịch) — lưới tự dịch tiêu đề', () => {
    const [cot] = sangCotDataGrid<Dong>([
      { key: 'maNv', headerKey: 'duAn.cot.maNv', value: (d) => d.ma },
    ]);
    expect(cot.labelKey).toBe('duAn.cot.maNv');
  });

  it('giữ nguyên `key` và `width`, `align`; bỏ `hideBelow`, `priority` (lưới không ẩn cột)', () => {
    const nguon: ScreenExtColumn<Dong> = {
      key: 'maNv',
      headerKey: 'duAn.cot.maNv',
      value: (d) => d.ma,
      width: '8rem',
      align: 'end',
      hideBelow: 'md',
      priority: 'low',
    };

    const [cot] = sangCotDataGrid<Dong>([nguon]);

    expect(cot).toStrictEqual({
      key: 'maNv',
      labelKey: 'duAn.cot.maNv',
      width: '8rem',
      align: 'end',
    });
  });

  it('cột ra KHÔNG sắp xếp được, không định danh, không `grow` — sortBy chỉ nhận allowlist của endpoint Core', () => {
    const [cot] = sangCotDataGrid<Dong>([
      { key: 'maNv', headerKey: 'duAn.cot.maNv', value: (d) => d.ma },
    ]);
    expect(cot.sortable, 'sortBy chỉ nhận allowlist của endpoint Core').toBeFalsy();
    expect(cot.identifier).toBeFalsy();
    expect(cot.grow).toBeFalsy();
  });

  it('giữ thứ tự khai — cột nối vào sau cột Core theo đúng thứ tự dự án viết', () => {
    const cot = sangCotDataGrid<Dong>([
      { key: 'b', headerKey: 'k.b', value: () => 'b' },
      { key: 'a', headerKey: 'k.a', value: () => 'a' },
    ]);
    expect(cot.map((c) => c.key)).toStrictEqual(['b', 'a']);
  });
});

/**
 * fe-architecture.md §2.7 luật 6 (ADR-0084): khoá trùng là lỗi cấu hình — ném `Error` ở MỌI môi
 * trường, không bỏ qua cột, không đè cột Core. Thông báo nêu mã màn và khoá.
 */
describe('kiemCotMoRong()', () => {
  const cot = (key: string): ScreenExtColumn<Dong> => ({
    key,
    headerKey: `duAn.cot.${key}`,
    value: (d) => d.ma,
  });
  const KHOA_CORE = ['userName', 'email', 'createdAt'];

  it('không khai seam (`undefined`) → danh sách rỗng, không lỗi', () => {
    expect(kiemCotMoRong<Dong>('users', KHOA_CORE, undefined)).toStrictEqual([]);
  });

  it('khoá không trùng → trả lại CHÍNH các cột, đúng thứ tự khai', () => {
    const b = cot('b');
    const a = cot('a');
    const ra = kiemCotMoRong<Dong>('users', KHOA_CORE, [b, a]);
    expect(ra.length).toBe(2);
    expect(ra[0]).toBe(b);
    expect(ra[1]).toBe(a);
  });

  /** Gọi `fn`, trả lỗi nó ném (hoặc `undefined` nếu không ném) — thay cho `toThrowMatching` của Jasmine. */
  const batLoi = (fn: () => unknown): unknown => {
    try {
      fn();
    } catch (e) {
      return e;
    }
    return undefined;
  };

  it('cột dự án trùng khoá cột Core → ném Error nêu mã màn và khoá', () => {
    const loi = batLoi(() => kiemCotMoRong<Dong>('users', KHOA_CORE, [cot('maNv'), cot('email')]));

    expect(loi).toBeDefined();
    expect(loi).toBeInstanceOf(Error);
    expect((loi as Error).message).toContain('"users"');
    expect((loi as Error).message).toContain('"email"');
  });

  it('hai cột dự án trùng khoá nhau → ném Error nêu mã màn và khoá', () => {
    const loi = batLoi(() => kiemCotMoRong<Dong>('roles', KHOA_CORE, [cot('maNv'), cot('maNv')]));

    expect(loi).toBeDefined();
    expect(loi).toBeInstanceOf(Error);
    expect((loi as Error).message).toContain('"roles"');
    expect((loi as Error).message).toContain('"maNv"');
  });

  it('nhiều khoá trùng → một lần ném nêu ĐỦ các khoá, không dừng ở khoá đầu', () => {
    const loi = batLoi(() =>
      kiemCotMoRong<Dong>('tenants', KHOA_CORE, [
        cot('email'),
        cot('x'),
        cot('x'),
        cot('createdAt'),
      ]),
    );

    expect(loi).toBeDefined();
    expect(loi).toBeInstanceOf(Error);
    expect((loi as Error).message).toContain('"tenants"');
    for (const k of ['"email"', '"x"', '"createdAt"']) {
      expect((loi as Error).message).toContain(k);
    }
  });
});
