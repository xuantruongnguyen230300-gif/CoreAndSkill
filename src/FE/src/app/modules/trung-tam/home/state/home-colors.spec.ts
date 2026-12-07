import { subjectToneMap, toneOfSubject } from './home-colors';

const MON = (id: string, name: string) => ({ subjectId: id, subjectName: name });

describe('subjectToneMap — màu môn bản đầu (TC-BR-11, Q-72)', () => {
  it('gán series-1, 2, 3… theo đúng thứ tự máy chủ trả, không sắp lại', () => {
    const map = subjectToneMap([MON('b', 'Toán'), MON('a', 'Anh'), MON('c', 'Văn')]);
    expect([map.get('b'), map.get('a'), map.get('c')]).toEqual([
      'series-1',
      'series-2',
      'series-3',
    ]);
  });

  it('quay vòng sau series-6: môn thứ bảy trùng màu môn thứ nhất', () => {
    const subjects = Array.from({ length: 7 }, (_, i) => MON(`m${i}`, `Môn ${i}`));
    const map = subjectToneMap(subjects);
    expect(map.get('m5')).toBe('series-6');
    expect(map.get('m6')).toBe('series-1');
  });

  it('hai môn khác tên mang hai màu khác nhau khi chưa quá sáu môn (TC-AC-05.13)', () => {
    const map = subjectToneMap([MON('a', 'Toán'), MON('b', 'Lý')]);
    expect(map.get('a')).not.toBe(map.get('b'));
  });

  it('hai môn trùng tên cùng màu và không chiếm thêm tông của tên kế tiếp', () => {
    const map = subjectToneMap([MON('a', 'Toán'), MON('b', 'Toán'), MON('c', 'Văn')]);
    expect(map.get('a')).toBe(map.get('b'));
    expect(map.get('c')).toBe('series-2');
  });

  it('một môn giữ màu giữa các tháng: ánh xạ chỉ phụ thuộc danh sách môn, không phụ thuộc đã thu (TC-AC-05.11, 05.12)', () => {
    const subjects = [MON('toan', 'Toán'), MON('van', 'Văn')];
    expect(subjectToneMap(subjects).get('toan')).toBe(subjectToneMap([...subjects]).get('toan'));
    expect(subjectToneMap(subjects).get('toan')).toBe('series-1');
  });

  it('môn không có trong danh sách (đã xoá) mang tông trung tính', () => {
    const map = subjectToneMap([MON('a', 'Toán')]);
    expect(toneOfSubject(map, 'a')).toBe('series-1');
    expect(toneOfSubject(map, 'khong-co')).toBe('neutral');
  });

  it('danh sách rỗng: ánh xạ rỗng, mọi môn trung tính', () => {
    expect(toneOfSubject(subjectToneMap([]), 'a')).toBe('neutral');
  });
});
