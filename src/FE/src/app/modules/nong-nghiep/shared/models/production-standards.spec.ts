import { PRODUCTION_STANDARDS, standardLabelKey } from './production-standards';

describe('PRODUCTION_STANDARDS — hai mươi hai mã của card production-groups.md §6 (NSX-BR-12)', () => {
  it('đúng 22 mã, không trùng, thứ tự như ô chọn', () => {
    expect(PRODUCTION_STANDARDS).toHaveLength(22);
    expect(new Set(PRODUCTION_STANDARDS).size).toBe(22);
    expect(PRODUCTION_STANDARDS[0]).toBe('VIETGAP');
    expect(PRODUCTION_STANDARDS[8]).toBe('CANADA_ORGANIC_COR');
    expect(PRODUCTION_STANDARDS[9]).toBe('PGS_VIETNAM');
    expect(PRODUCTION_STANDARDS[21]).toBe('HALAL');
  });

  it('nhãn là khoá dịch theo mã', () => {
    expect(standardLabelKey('VIETGAP')).toBe('nongNghiep.productionGroups.standard.VIETGAP');
  });
});
