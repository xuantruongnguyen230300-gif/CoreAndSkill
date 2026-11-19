import { sangMucGiaTri } from './gia-tri-nhat-ky';

describe('sangMucGiaTri — giá trị trước và sau, một cách chung cho mọi mã', () => {
  it('null và undefined → null (màn in câu "không ghi")', () => {
    expect(sangMucGiaTri(null)).toBeNull();
    expect(sangMucGiaTri(undefined)).toBeNull();
  });

  it('đối tượng ở gốc: mỗi khoá cấp một một mục, giữ thứ tự trong dữ liệu, nhãn là tên khoá nguyên chữ', () => {
    expect(sangMucGiaTri({ fullName: 'An', email: 'an@vd.vn', isLocked: false })).toEqual([
      { nhan: 'fullName', giaTri: 'An' },
      { nhan: 'email', giaTri: 'an@vd.vn' },
      { nhan: 'isLocked', giaTri: 'false' },
    ]);
  });

  it('chuỗi giữ nguyên chữ (kể cả rỗng — màn in "—"); số, true, false, null là chữ JSON', () => {
    expect(sangMucGiaTri({ a: '', b: 42, c: true, d: false, e: null })).toEqual([
      { nhan: 'a', giaTri: '' },
      { nhan: 'b', giaTri: '42' },
      { nhan: 'c', giaTri: 'true' },
      { nhan: 'd', giaTri: 'false' },
      { nhan: 'e', giaTri: 'null' },
    ]);
  });

  it('mảng và đối tượng lồng là chữ JSON gọn một dòng', () => {
    expect(sangMucGiaTri({ granted: ['a', 'b'], meta: { x: 1 } })).toEqual([
      { nhan: 'granted', giaTri: '["a","b"]' },
      { nhan: 'meta', giaTri: '{"x":1}' },
    ]);
  });

  it('gốc không phải đối tượng: một mục không nhãn, chữ JSON', () => {
    expect(sangMucGiaTri(['a', 1])).toEqual([{ nhan: null, giaTri: '["a",1]' }]);
    expect(sangMucGiaTri('chữ')).toEqual([{ nhan: null, giaTri: 'chữ' }]);
    expect(sangMucGiaTri(7)).toEqual([{ nhan: null, giaTri: '7' }]);
  });

  it('đối tượng không có khoá nào → null: không có gì để hiện', () => {
    expect(sangMucGiaTri({})).toBeNull();
  });
});
