import type { QuyenManHinh, QuyenThaoTac, QuyenVaiTro } from '../models/quyen-vai-tro.model';
import {
  apLaiSauTai,
  coThayDoi,
  demOGo,
  dungCot,
  dungEntries,
  dungNhom,
  tapDaCap,
} from './bang-quyen-vai-tro';

const t = (
  id: string,
  action: string,
  granted: boolean,
  tuy: Partial<QuyenThaoTac> = {},
): QuyenThaoTac => ({
  permissionId: id,
  code: `x.${action}`,
  action,
  nameKey: `permission.x.${action}`,
  isStandard: ['read', 'create', 'update', 'delete', 'export', 'import'].includes(action),
  granted,
  ...tuy,
});

const NGUOI_DUNG: QuyenManHinh = {
  resourceKey: 'core.user',
  nameKey: 'resource.core.user',
  moduleKey: null,
  displayOrder: 10,
  actions: [
    t('u-r', 'read', true),
    t('u-c', 'create', false),
    t('u-lock', 'lock', false, { code: 'core.user.lock' }),
  ],
};
const VAI_TRO: QuyenManHinh = {
  resourceKey: 'core.role',
  nameKey: 'resource.core.role',
  moduleKey: null,
  displayOrder: 20,
  actions: [
    t('r-r', 'read', true, { code: 'core.role.read' }),
    t('r-grant', 'grant', true, { code: 'core.role.grant' }),
  ],
};
const HOC_SINH: QuyenManHinh = {
  resourceKey: 'sample-catalog.students',
  nameKey: 'resource.sample-catalog.students',
  moduleKey: 'sample-catalog',
  displayOrder: 100,
  actions: [t('h-r', 'read', false), t('h-x', 'export', false)],
};
const QUYEN: QuyenVaiTro = {
  roleId: 'vt',
  version: 'v1',
  screens: [NGUOI_DUNG, VAI_TRO, HOC_SINH],
};

/** Dịch giả: chỉ khoá có trong bảng, còn lại lùi về dự phòng — đúng hợp đồng của `DichHoacLui`. */
const dich = (khoa: string, duPhong: string): string =>
  ({
    'permission.action.read': 'Xem',
    'permission.action.create': 'Thêm',
    'permission.group.core': 'Quản trị',
    'resource.core.user': 'Người dùng',
    'permission.x.lock': 'Khoá',
  })[khoa] ?? duPhong;

describe('dungCot — sáu cột chuẩn theo thứ tự đầu tiên xuất hiện', () => {
  it('chỉ lấy thao tác chuẩn; nhãn là khoá chung permission.action.*, thiếu bản dịch thì lùi về mã', () => {
    expect(dungCot(QUYEN, dich)).toEqual([
      { key: 'read', label: 'Xem' },
      { key: 'create', label: 'Thêm' },
      { key: 'export', label: 'export' },
    ]);
  });
});

describe('dungNhom — gom theo module, hàng dựng từ danh mục', () => {
  const nhom = (laHeThong = false) =>
    dungNhom(QUYEN, tapDaCap(QUYEN), laHeThong, 'Khoá hệ thống', dich);

  it('moduleKey null là nhóm Core (nhãn permission.group.core), module khác theo moduleKey; giữ thứ tự response', () => {
    const n = nhom();
    expect(n.map((g) => [g.key, g.label])).toEqual([
      ['core', 'Quản trị'],
      ['sample-catalog', 'sample-catalog'],
    ]);
    expect(n[0].rows.map((r) => r.key)).toEqual(['core.user', 'core.role']);
  });

  it('thao tác chuẩn vào cột của nó, thao tác riêng vào ô riêng kèm nhãn dịch; cột chuẩn không khai là ô vắng', () => {
    const nd = nhom()[0].rows[0];
    expect(Object.keys(nd.cells)).toEqual(['read', 'create']);
    expect(nd.cells['read']).toEqual(expect.objectContaining({ key: 'u-r', baseline: true }));
    expect(nd.extras.map((e) => [e.key, e.label])).toEqual([['u-lock', 'Khoá']]);
    expect(nd.label).toBe('Người dùng');
  });

  it('hàng của màn chưa tick ô nào vẫn có mặt (không dựng từ bảng cấp)', () => {
    const hs = nhom()[1].rows[0];
    // Thiếu bản dịch của `nameKey` thì nhãn hàng lùi về `resourceKey` (Screens/11-vai-tro.md, bảng *Câu chữ*).
    expect(hs.label).toBe('sample-catalog.students');
    expect(hs.cells['read'].baseline).toBe(false);
  });

  it('vai trò hệ thống: ô core.role.grant mang lý do khoá; vai trò thường thì không', () => {
    const grant = (h: boolean) => nhom(h)[0].rows[1].extras[0];
    expect(grant(true).lockedReason).toBe('Khoá hệ thống');
    expect(grant(false).lockedReason).toBeUndefined();
  });

  it('mốc lấy từ `goc` truyền vào, không từ `granted`', () => {
    const n = dungNhom(QUYEN, new Set(['h-r']), false, '', dich);
    expect(n[1].rows[0].cells['read'].baseline).toBe(true);
    expect(n[0].rows[0].cells['read'].baseline).toBe(false);
  });
});

describe('apLaiSauTai — áp lại ô đã đổi lên dữ liệu máy chủ mới', () => {
  const goc = new Set(['u-r', 'r-r', 'r-grant']);

  it('ô không chạm lấy giá trị máy chủ mới', () => {
    const moi: QuyenVaiTro = {
      ...QUYEN,
      screens: [{ ...NGUOI_DUNG, actions: [t('u-r', 'read', false), t('u-c', 'create', true)] }],
    };
    expect(apLaiSauTai(moi, false, goc, goc)).toEqual(['u-c']);
  });

  it('ô đã đổi giữ giá trị đích dù máy chủ đã khác', () => {
    const dangSua = new Set(['u-r', 'u-c', 'r-r', 'r-grant']); // tick thêm u-c
    const moi: QuyenVaiTro = {
      ...QUYEN,
      screens: [{ ...NGUOI_DUNG, actions: [t('u-r', 'read', true), t('u-c', 'create', false)] }],
    };
    expect([...apLaiSauTai(moi, false, dangSua, goc)].sort()).toEqual(['u-c', 'u-r']);
  });

  it('ô đã đổi mà máy chủ đã bằng đích: bằng mốc mới, hết dấu đã đổi', () => {
    const dangSua = new Set(['u-r', 'u-c']);
    const moi: QuyenVaiTro = {
      ...QUYEN,
      screens: [{ ...NGUOI_DUNG, actions: [t('u-r', 'read', true), t('u-c', 'create', true)] }],
    };
    const kq = new Set(apLaiSauTai(moi, false, dangSua, new Set(['u-r'])));
    expect(coThayDoi(tapDaCap(moi), kq)).toBe(false);
  });

  it('thay đổi ở ô không còn trong danh mục thì rơi', () => {
    const dangSua = new Set(['u-r', 'bien-mat']);
    const kq = apLaiSauTai(QUYEN, false, dangSua, new Set(['u-r', 'bien-mat', 'r-r']));
    expect(kq).not.toContain('bien-mat');
  });

  it('ô khoá riêng của vai trò hệ thống không áp: giữ giá trị máy chủ', () => {
    // Người dùng (không thể, nhưng dữ liệu lệch) đang có r-grant tắt so với mốc cũ có bật.
    const dangSua = new Set(['u-r', 'r-r']);
    expect(apLaiSauTai(QUYEN, true, dangSua, goc)).toContain('r-grant');
    expect(apLaiSauTai(QUYEN, false, dangSua, goc)).not.toContain('r-grant');
  });
});

describe('demOGo, coThayDoi, dungEntries', () => {
  it('đếm ô chuyển từ có sang không, bỏ ô mới tick', () => {
    expect(demOGo(new Set(['a', 'b']), new Set(['b', 'c']))).toBe(1);
    expect(demOGo(new Set(['a']), new Set(['a', 'b']))).toBe(0);
  });

  it('coThayDoi so tập, không so thứ tự', () => {
    expect(coThayDoi(new Set(['a', 'b']), new Set(['b', 'a']))).toBe(false);
    expect(coThayDoi(new Set(['a']), new Set(['a', 'b']))).toBe(true);
    expect(coThayDoi(new Set(['a', 'b']), new Set(['a', 'c']))).toBe(true);
  });

  it('entries phủ ĐỦ mọi ô của danh mục, granted theo bản đang sửa', () => {
    const e = dungEntries(QUYEN, new Set(['u-c', 'h-x']));
    expect(e).toHaveLength(7);
    expect(e.filter((x) => x.granted).map((x) => x.permissionId)).toEqual(['u-c', 'h-x']);
    expect(new Set(e.map((x) => x.permissionId)).size).toBe(7);
  });
});
