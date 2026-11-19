import { resolveColumnLayout, toggleColumn } from './column-layout';

/** 11-grid-and-metadata.md §6 — bố cục đã lưu trỏ tới tập cột cũ: bỏ khoá lạ, cột mới đứng đúng chỗ mặc định. */
describe('column-layout', () => {
  const COT = [{ key: 'ma', locked: true }, { key: 'ten' }, { key: 'email' }, { key: 'trangThai' }];

  it('bố cục rỗng: mọi cột hiện, theo thứ tự khai', () => {
    expect(resolveColumnLayout(COT, [])).toEqual([
      { key: 'ma', visible: true },
      { key: 'ten', visible: true },
      { key: 'email', visible: true },
      { key: 'trangThai', visible: true },
    ]);
  });

  it('giữ thứ tự đã lưu; bỏ khoá lạ và khoá trùng; cột mới chèn sau cột khai liền trước', () => {
    const daLuu = [
      { key: 'trangThai', visible: true },
      { key: 'cotDaBo', visible: true },
      { key: 'ma', visible: true },
      { key: 'ten', visible: false },
      { key: 'ten', visible: true },
    ];
    expect(resolveColumnLayout(COT, daLuu)).toEqual([
      { key: 'trangThai', visible: true },
      { key: 'ma', visible: true },
      { key: 'ten', visible: false },
      { key: 'email', visible: true },
    ]);
  });

  it('cột locked luôn hiện, kể cả khi bố cục đã lưu ẩn nó', () => {
    expect(resolveColumnLayout(COT, [{ key: 'ma', visible: false }])[0]).toEqual({
      key: 'ma',
      visible: true,
    });
    expect(toggleColumn(COT, [], 'ma', false)[0]).toEqual({ key: 'ma', visible: true });
  });

  it('toggleColumn đổi đúng một cột, giữ thứ tự', () => {
    expect(toggleColumn(COT, [], 'email', false).map((c) => `${c.key}:${c.visible}`)).toEqual([
      'ma:true',
      'ten:true',
      'email:false',
      'trangThai:true',
    ]);
  });
});
