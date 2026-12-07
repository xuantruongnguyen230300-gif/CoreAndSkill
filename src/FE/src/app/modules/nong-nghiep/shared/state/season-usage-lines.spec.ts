import { seasonUsageLines } from './season-usage-lines';

const line = (name: string): string => `Mùa vụ ${name}`;
const more = (n: number): string => `Còn ${n} mùa vụ khác`;

describe('seasonUsageLines — nơi dùng của quy trình, quy định (card IN_USE)', () => {
  it('mỗi tên mùa vụ một dòng, rồi "Còn n mùa vụ khác" khi tổng lớn hơn số tên (tối đa 5 tên)', () => {
    expect(
      seasonUsageLines({ SeasonNames: 'Vụ xuân, Vụ hè,Vụ thu', SeasonCount: '7' }, line, more),
    ).toEqual(['Mùa vụ Vụ xuân', 'Mùa vụ Vụ hè', 'Mùa vụ Vụ thu', 'Còn 4 mùa vụ khác']);
  });

  it('đủ tên thì không dòng "Còn…"; thiếu tham số thì không dòng nào', () => {
    expect(seasonUsageLines({ SeasonNames: 'A', SeasonCount: '1' }, line, more)).toEqual([
      'Mùa vụ A',
    ]);
    expect(seasonUsageLines(null, line, more)).toEqual([]);
    expect(seasonUsageLines({}, line, more)).toEqual([]);
  });
});
