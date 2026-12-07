import { type CodePattern, formatCodePreview } from './warehouse-config.model';

const NOW = new Date(2026, 10, 28); // 28/11/2026

const BASE: CodePattern = {
  prefix: 'PNK',
  separator: '',
  digits: 3,
  resetEnabled: false,
  resetPeriod: 'MONTH',
  cycleSeparator: '',
  yearFormat: 'yyyy',
};

describe('formatCodePreview — mã mẫu với số 1 (card material-warehouse-config.md §4)', () => {
  it('không reset: tiền tố và số thứ tự đệm 0', () => {
    expect(formatCodePreview(BASE, NOW)).toBe('PNK001');
  });

  it('reset theo tháng: kỳ = MM + dấu chu kỳ + năm; ví dụ của card cho PNK112026001', () => {
    expect(formatCodePreview({ ...BASE, resetEnabled: true }, NOW)).toBe('PNK112026001');
    expect(
      formatCodePreview({ ...BASE, resetEnabled: true, cycleSeparator: '/', yearFormat: 'yy', separator: '-' }, NOW),
    ).toBe('PNK-11/26-001');
  });

  it('reset theo năm: chỉ năm, không có phần tháng (VTCH-AC-02.4)', () => {
    expect(formatCodePreview({ ...BASE, resetEnabled: true, resetPeriod: 'YEAR', separator: '.' }, NOW)).toBe('PNK.2026.001');
  });

  it('số chữ số lớn hơn thì đệm thêm 0', () => {
    expect(formatCodePreview({ ...BASE, digits: 6 }, NOW)).toBe('PNK000001');
  });
});
