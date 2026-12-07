import type { CatalogParent } from '../../models/catalog.model';
import { lookupOptions } from './catalog-lookup-options';

const NGUNG = 'Ngừng hoạt động';

function p(
  id: string,
  name: string,
  active = true,
  cropGroupId: string | null = null,
): CatalogParent {
  return { id, code: id.toUpperCase(), name, active, cropGroupId };
}

const ITEMS = [p('a', 'Cây rau'), p('b', 'Cây củ', false), p('c', 'Cây ăn quả')];

describe('lookupOptions — danh sách cho ô chọn theo dữ liệu (K7)', () => {
  it('form Thêm: chỉ bản Hoạt động; key là id, label là tên, description là mã', () => {
    expect(lookupOptions({ items: ITEMS, activeOnly: true, inactiveText: NGUNG })).toEqual([
      { key: 'a', label: 'Cây rau', description: 'A' },
      { key: 'c', label: 'Cây ăn quả', description: 'C' },
    ]);
  });

  it('bộ lọc của danh sách: cả bản ngừng, đánh dấu chữ "Ngừng hoạt động" cạnh mã', () => {
    const opts = lookupOptions({ items: ITEMS, activeOnly: false, inactiveText: NGUNG });
    expect(opts.map((o) => o.key)).toEqual(['a', 'b', 'c']);
    expect(opts[1].description).toBe(`B · ${NGUNG}`);
  });

  it('form Sửa trỏ tới bản đã ngừng: vẫn hiện giá trị cũ kèm chữ ngừng, không thêm bản ngừng khác', () => {
    const opts = lookupOptions({
      items: ITEMS,
      activeOnly: true,
      keep: { id: 'z', label: 'Cây cũ', active: false },
      inactiveText: NGUNG,
    });
    expect(opts[0]).toEqual({ key: 'z', label: 'Cây cũ', description: NGUNG });
    expect(opts.map((o) => o.key)).toEqual(['z', 'a', 'c']);
  });

  it('bản đang giữ có trong trang đã tải thì không lặp', () => {
    const opts = lookupOptions({
      items: ITEMS,
      activeOnly: true,
      keep: { id: 'b', label: 'Cây củ', active: false },
      inactiveText: NGUNG,
    });
    expect(opts.filter((o) => o.key === 'b')).toHaveLength(1);
  });

  it('ô phụ thuộc: chưa chọn cha thì không có mục nào; có cha thì chỉ bản thuộc cha đó', () => {
    const species = [p('s1', 'Lúa', true, 'g1'), p('s2', 'Ngô', true, 'g2')];
    const base = { items: species, activeOnly: true, inactiveText: NGUNG };
    expect(lookupOptions({ ...base, parentId: '' })).toEqual([]);
    expect(lookupOptions({ ...base, parentId: null })).toEqual([]);
    expect(lookupOptions({ ...base, parentId: 'g1' }).map((o) => o.key)).toEqual(['s1']);
  });
});

describe('lookupOptions — mở rộng cho dịch bệnh và ngân hàng giá', () => {
  const NGU = 'Ngừng hoạt động';

  it('parentField: so cha với thuộc tính khác cropGroupId (nhóm tác nhân)', () => {
    const items: CatalogParent[] = [
      { ...p('t1', 'Nấm A'), pathogenGroup: 'FUNGUS' },
      { ...p('t2', 'Bọ B'), pathogenGroup: 'INSECT' },
    ];
    const ids = lookupOptions({
      items,
      activeOnly: true,
      parentId: 'FUNGUS',
      parentField: 'pathogenGroup',
      inactiveText: NGU,
    }).map((o) => o.key);
    expect(ids).toEqual(['t1']);
  });

  it('cha chỉ thu hẹp mà chưa chọn: caller truyền parentId undefined thì liệt kê tất cả', () => {
    const species = [p('s1', 'Lúa', true, 'g1'), p('s2', 'Ngô', true, 'g2')];
    expect(
      lookupOptions({ items: species, activeOnly: true, parentId: undefined, inactiveText: NGU }),
    ).toHaveLength(2);
  });

  it('narrow: thu hẹp thêm theo thuộc tính thứ hai; giá trị rỗng thì không thu hẹp', () => {
    const items: CatalogParent[] = [
      { ...p('a', 'A'), materialClass: 'ORGANIC' },
      { ...p('b', 'B'), materialClass: 'FOLIAR' },
    ];
    const base = { items, activeOnly: true, inactiveText: NGU };
    expect(
      lookupOptions({ ...base, narrow: { field: 'materialClass', value: 'FOLIAR' } }).map(
        (o) => o.key,
      ),
    ).toEqual(['b']);
    expect(lookupOptions({ ...base, narrow: { field: 'materialClass', value: '' } })).toHaveLength(
      2,
    );
  });

  it('keepMany: mọi mục đã chọn luôn hiện, kể cả đã ngừng hay ngoài bộ lọc; không lặp mục có sẵn', () => {
    const items = [p('a', 'Rau'), p('b', 'Củ', false)];
    const opts = lookupOptions({
      items,
      activeOnly: true,
      parentId: 'g9',
      keepMany: [
        { id: 'a', label: 'Rau', active: true },
        { id: 'z', label: 'Cũ', active: false },
      ],
      inactiveText: NGU,
    });
    expect(opts.map((o) => o.key)).toEqual(['a', 'z']);
    expect(opts[1]).toEqual({ key: 'z', label: 'Cũ', description: NGU });
  });

  it('skipPriced: bỏ vật tư đã có giá, trừ mục đang chọn (form Sửa)', () => {
    const items: CatalogParent[] = [{ ...p('a', 'A'), priced: true }, p('b', 'B')];
    const base = { items, activeOnly: true, skipPriced: true, inactiveText: NGU };
    expect(lookupOptions(base).map((o) => o.key)).toEqual(['b']);
    expect(
      lookupOptions({ ...base, keep: { id: 'a', label: 'A', active: true } }).map((o) => o.key),
    ).toEqual(['a', 'b']);
  });

  it('optionLabel code: nhãn là mã, mô tả là tên (ô Mã nguyên vật liệu)', () => {
    expect(
      lookupOptions({
        items: [p('a', 'Phân A')],
        activeOnly: true,
        optionLabel: 'code',
        inactiveText: NGU,
      }),
    ).toEqual([{ key: 'a', label: 'A', description: 'Phân A' }]);
  });
});
