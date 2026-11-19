import {
  ariaSort,
  beRongCot,
  coCotChon,
  cotChoToolbar,
  cotHien,
  giaTriO,
  kiemCot,
  sapXepKe,
  tongBeRong,
} from './data-grid-columns';
import type { ToolbarConfig } from '../toolbar/public-api';
import type { DataGridColumn } from './data-grid.types';

/** DataGrid.md mục *Biến thể* (vai cột), *Accessibility* (sắp xếp), *API* (`columns`, `columnLayout`). */
describe('data-grid-columns', () => {
  const COT: DataGridColumn[] = [
    { key: 'ten', labelKey: 'k.ten', grow: true, width: '10rem' },
    { key: 'ma', labelKey: 'k.ma', identifier: true, width: '8rem', sortable: true },
    { key: 'email', labelKey: 'k.email', width: '12rem' },
  ];

  it('kiemCot: đúng một grow, khoá không trùng', () => {
    expect(kiemCot(COT)).toBe(COT);
    expect(() => kiemCot([{ key: 'a', labelKey: 'a' }])).toThrow(/grow/);
    expect(() =>
      kiemCot([
        { key: 'a', labelKey: 'a', grow: true },
        { key: 'a', labelKey: 'a' },
      ]),
    ).toThrow(/trùng/);
    expect(kiemCot([])).toEqual([]);
  });

  it('cotHien: cột định danh đứng đầu; ẩn theo bố cục; định danh không ẩn được', () => {
    expect(cotHien(COT, []).map((c) => c.key)).toEqual(['ma', 'ten', 'email']);
    const boCuc = [
      { key: 'email', visible: true },
      { key: 'ten', visible: false },
      { key: 'ma', visible: false },
    ];
    expect(cotHien(COT, boCuc).map((c) => c.key)).toEqual(['ma', 'email']);
  });

  it('coCotChon: bulk có mục hiện, hoặc export hiện kèm bySelection; ngoài ra không', () => {
    const hl = { id: 'h', labelKey: 'k', variant: 'neutral' as const };
    const xuat = { id: 'x', labelKey: 'k' };
    const ca: readonly [ToolbarConfig | null, boolean][] = [
      [null, false],
      [{}, false],
      [{ bulk: [] }, false],
      [{ bulk: [{ ...hl, hidden: true }] }, false],
      [{ bulk: [hl] }, true],
      [{ export: xuat }, false],
      [{ export: { ...xuat, bySelection: false } }, false],
      [{ export: { ...xuat, bySelection: true } }, true],
      [{ export: { ...xuat, bySelection: true, hidden: true } }, false],
      [{ export: { ...xuat, bySelection: true, hidden: true }, bulk: [hl] }, true],
    ];
    for (const [cauHinh, mong] of ca) expect(coCotChon(cauHinh)).toBe(mong);
  });

  it('cotChoToolbar: cột định danh khoá', () => {
    expect(cotChoToolbar(COT).find((c) => c.key === 'ma')?.locked).toBe(true);
  });

  it('tongBeRong: cộng bề rộng khai', () => {
    expect(tongBeRong(COT)).toBe('calc(10rem + 8rem + 12rem)');
    expect(tongBeRong([{ key: 'a', labelKey: 'a', grow: true }])).toBe('0rem');
  });

  it('beRongCot: bề rộng đã kéo kẹp bằng token; grow không có bề rộng; tổng tính bề rộng đã kéo', () => {
    expect(beRongCot(COT[1], {})).toBe('8rem');
    expect(beRongCot(COT[1], { ma: 200 })).toBe(
      'clamp(var(--dg-col-min), 200px, var(--dg-col-max))',
    );
    expect(beRongCot(COT[0], { ten: 300 })).toBeNull();
    expect(tongBeRong(COT, { email: 150 })).toBe(
      'calc(10rem + 8rem + clamp(var(--dg-col-min), 150px, var(--dg-col-max)))',
    );
  });

  it('ariaSort và chu kỳ tăng → giảm → bỏ', () => {
    expect(ariaSort(COT[0], null, false)).toBeNull();
    expect(ariaSort(COT[1], null, false)).toBe('none');
    expect(ariaSort(COT[1], 'ma', true)).toBe('descending');
    expect(sapXepKe('ma', null, false)).toEqual({ sortBy: 'ma', sortDescending: false });
    expect(sapXepKe('ma', 'ma', false)).toEqual({ sortBy: 'ma', sortDescending: true });
    expect(sapXepKe('ma', 'ma', true)).toEqual({ sortBy: null, sortDescending: false });
    expect(sapXepKe('ten', 'ma', true)).toEqual({ sortBy: 'ten', sortDescending: false });
  });

  it('giaTriO đọc trường cùng tên', () => {
    expect(giaTriO({ ma: 'A1' }, 'ma')).toBe('A1');
    expect(giaTriO(null, 'ma')).toBeUndefined();
  });
});
