import {
  MAX_TABLE_ROWS,
  buildTable,
  countPoints,
  defaultAxisFormat,
  defaultValueFormat,
  escapeHtml,
  isEmptyData,
  toneOfPoint,
} from './chart-data';
import type { ChartCategory, ChartSeries } from './chart.model';

const cats = (n: number): ChartCategory[] =>
  Array.from({ length: n }, (_, i) => ({ id: `c${i}`, label: `Nhóm ${i + 1}` }));

const serie = (over: Partial<ChartSeries> = {}): ChartSeries => ({
  id: 's',
  label: 'Doanh thu',
  kind: 'bar',
  tone: 'series-1',
  values: [10, null, 30],
  ...over,
});

describe('chart-data', () => {
  it('escapeHtml thoát năm ký tự nguy hiểm — tên lớp, tên học sinh do người dùng gõ không thành HTML', () => {
    expect(escapeHtml(`<img src=x onerror="a('b')">&`)).toBe(
      '&lt;img src=x onerror=&quot;a(&#39;b&#39;)&quot;&gt;&amp;',
    );
  });

  it('định dạng mặc định theo ngôn ngữ: đầy đủ cho chú thích nổi, rút gọn cho nhãn trục', () => {
    expect(defaultValueFormat('en')(1500000)).toBe('1,500,000');
    expect(defaultAxisFormat('en')(1500000)).toBe('1.5M');
  });

  it('countPoints đếm điểm có giá trị; isEmptyData chỉ đúng khi không có chuỗi hay mọi giá trị là null', () => {
    expect(countPoints([serie()])).toBe(2);
    expect(isEmptyData([])).toBe(true);
    expect(isEmptyData([serie({ values: [null, null] })])).toBe(true);
    expect(isEmptyData([serie({ values: [null, 0] })])).toBe(false);
  });

  it('toneOfPoint: pointTones thắng; pie không có thì quay vòng sáu tông; chuỗi thường theo tone', () => {
    expect(toneOfPoint(serie({ pointTones: ['info', 'warning'] }), 1)).toBe('warning');
    const pie = serie({ kind: 'pie', tone: 'neutral' });
    expect(toneOfPoint(pie, 0)).toBe('series-1');
    expect(toneOfPoint(pie, 6)).toBe('series-1');
    expect(toneOfPoint(pie, 7)).toBe('series-2');
    expect(toneOfPoint(serie(), 2)).toBe('series-1');
  });

  describe('buildTable', () => {
    const base = {
      valueFormat: (v: number) => `${v}đ`,
      nullText: 'Chưa có dữ liệu',
      highlightIndex: null,
      highlightLabel: null,
    };

    it('một hàng mỗi nhóm; null là "chưa có dữ liệu", không bao giờ 0', () => {
      const table = buildTable({ ...base, categories: cats(3), series: [serie()] });
      expect(table).toEqual({
        kind: 'rows',
        columns: ['Doanh thu'],
        rows: [
          { header: 'Nhóm 1', cells: ['10đ'] },
          { header: 'Nhóm 2', cells: ['Chưa có dữ liệu'] },
          { header: 'Nhóm 3', cells: ['30đ'] },
        ],
      });
    });

    it('mốc được nhấn mang chữ ở ô đầu hàng', () => {
      const table = buildTable({
        ...base,
        categories: cats(3),
        series: [serie()],
        highlightIndex: 2,
        highlightLabel: 'Tháng đang chọn',
      });
      expect(table.kind === 'rows' && table.rows[2]?.header).toBe('Nhóm 3 (Tháng đang chọn)');
    });

    it(`đúng ${MAX_TABLE_ROWS} hàng vẫn là bảng; nhiều hơn thì tóm tắt mỗi chuỗi (đầu, cuối, nhỏ nhất, lớn nhất)`, () => {
      const full = (n: number) =>
        buildTable({
          ...base,
          categories: cats(n),
          series: [serie({ values: Array.from({ length: n }, (_, i) => i + 1) })],
        });
      expect(full(MAX_TABLE_ROWS).kind).toBe('rows');
      expect(full(MAX_TABLE_ROWS + 1)).toEqual({
        kind: 'summary',
        items: [
          {
            label: 'Doanh thu',
            count: MAX_TABLE_ROWS + 1,
            min: '1đ',
            max: `${MAX_TABLE_ROWS + 1}đ`,
            first: '1đ',
            last: `${MAX_TABLE_ROWS + 1}đ`,
          },
        ],
      });
    });

    it('tóm tắt chuỗi toàn null không bịa số 0', () => {
      const table = buildTable({
        ...base,
        categories: cats(MAX_TABLE_ROWS + 1),
        series: [serie({ values: Array.from({ length: MAX_TABLE_ROWS + 1 }, () => null) })],
      });
      expect(table.kind === 'summary' && table.items[0]).toMatchObject({
        count: 0,
        min: 'Chưa có dữ liệu',
        last: 'Chưa có dữ liệu',
      });
    });
  });
});
