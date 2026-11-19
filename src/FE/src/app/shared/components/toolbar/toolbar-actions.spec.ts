import {
  type ToolbarActionView,
  type ToolbarContext,
  hanhDongChinh,
  hanhDongKhiChon,
  hanhDongPhu,
  laCheDoChon,
  phamViChon,
} from './toolbar-actions';
import {
  TOOLBAR_NO_SELECTION,
  type ToolbarBulkAction,
  type ToolbarConfig,
  type ToolbarSelection,
} from './toolbar.types';

/** Design/Components/Toolbar.md mục *Trạng thái* (ẩn · vô hiệu có lý do · đang chạy) và *Biến thể*. */
const CAU_HINH: ToolbarConfig = {
  primary: { id: 'tao', labelKey: 'k.tao' },
  import: { id: 'nhap', labelKey: 'k.nhap' },
  export: { id: 'xuat', labelKey: 'k.xuat', bySelection: true },
  bulk: [
    { id: 'khoa', labelKey: 'k.khoa', variant: 'danger', confirmKey: 'k.hoiKhoa' },
    { id: 'gan', labelKey: 'k.gan', variant: 'neutral', icon: 'tag' },
  ],
};

function ctx(
  over: Partial<ToolbarContext> = {},
  sel: Partial<ToolbarSelection> = {},
): ToolbarContext {
  return {
    selection: { ...TOOLBAR_NO_SELECTION, ...sel },
    totalCount: 120,
    bulkLimit: null,
    busy: {},
    disabled: false,
    so: (n) => n.toLocaleString('vi-VN'),
    ...over,
  };
}

describe('toolbar-actions — chế độ thường', () => {
  it('nhóm phụ theo thứ tự Nhập · Xuất · hàng loạt; icon mặc định theo vai', () => {
    const v = hanhDongPhu(CAU_HINH, ctx());
    expect(v.map((a) => a.id)).toEqual(['nhap', 'xuat', 'khoa', 'gan']);
    expect(v.map((a) => a.icon)).toEqual(['upload', 'download', null, 'tag']);
    expect(hanhDongChinh(CAU_HINH, ctx())).toMatchObject({
      id: 'tao',
      icon: 'add',
      variant: 'primary',
    });
  });

  it('display: Xuất và Nhập mặc định chỉ icon; khai display đổi được; chế độ chọn Xuất luôn chữ', () => {
    const phu = hanhDongPhu(CAU_HINH, ctx());
    expect(phu.map((a) => a.iconOnly)).toEqual([true, true, false, false]);
    const doi: ToolbarConfig = {
      import: { id: 'nhap', labelKey: 'k.nhap', display: 'label' },
      export: { id: 'xuat', labelKey: 'k.xuat', display: 'label' },
    };
    expect(hanhDongPhu(doi, ctx()).map((a) => a.iconOnly)).toEqual([false, false]);
    expect(hanhDongChinh(CAU_HINH, ctx())!.iconOnly).toBe(false);
    const chon = hanhDongKhiChon(CAU_HINH, ctx({}, { count: 3, keys: [1, 2, 3] }));
    expect(chon.find((a) => a.id === 'xuat')!.iconOnly).toBe(false);
  });

  it('hàng loạt luôn hiện nhưng vô hiệu, lý do "chọn ít nhất một dòng"', () => {
    const khoa = hanhDongPhu(CAU_HINH, ctx()).find((a) => a.id === 'khoa')!;
    expect(khoa.disabled).toBe(true);
    expect(khoa.reason).toEqual({ key: 'chung.thanhCongCu.hangLoatChonTruoc' });
    expect(khoa.variant).toBe('danger');
    expect(khoa.confirmKey).toBe('k.hoiKhoa');
  });

  it('Xuất theo bộ lọc; tổng 0 thì vô hiệu với lý do', () => {
    const xuat = hanhDongPhu(CAU_HINH, ctx()).find((a) => a.id === 'xuat')!;
    expect(xuat.disabled).toBe(false);
    expect(xuat.hint).toEqual({ key: 'chung.thanhCongCu.xuatGoiYBoLoc' });
    expect(xuat.scope).toEqual({ kind: 'none' });
    const rong = hanhDongPhu(CAU_HINH, ctx({ totalCount: 0 })).find((a) => a.id === 'xuat')!;
    expect(rong.reason).toEqual({ key: 'chung.thanhCongCu.xuatTrong' });
  });

  it('hidden: không vẽ; disabled của nơi dùng mang lý do của nơi dùng', () => {
    const c: ToolbarConfig = {
      ...CAU_HINH,
      primary: { id: 'tao', labelKey: 'k', hidden: true },
      import: { id: 'nhap', labelKey: 'k', disabled: true, disabledReasonKey: 'k.lyDo' },
    };
    expect(hanhDongChinh(c, ctx())).toBeNull();
    expect(hanhDongPhu(c, ctx())[0]).toMatchObject({
      id: 'nhap',
      disabled: true,
      reason: { key: 'k.lyDo' },
    });
  });

  it('busy theo id; thanh bị khoá thì mọi nút vô hiệu, không lý do', () => {
    expect(hanhDongPhu(CAU_HINH, ctx({ busy: { xuat: true } }))[1].busy).toBe(true);
    const khoa = hanhDongPhu(CAU_HINH, ctx({ disabled: true }));
    expect(khoa.every((a) => a.disabled && a.reason === null)).toBe(true);
  });
});

describe('toolbar-actions — chế độ chọn', () => {
  it('vào chế độ chọn khi count > 0 hay allResults', () => {
    expect(laCheDoChon(TOOLBAR_NO_SELECTION)).toBe(false);
    expect(laCheDoChon({ ...TOOLBAR_NO_SELECTION, count: 1 })).toBe(true);
    expect(laCheDoChon({ ...TOOLBAR_NO_SELECTION, allResults: true })).toBe(true);
  });

  it('theo khoá: Xuất N mang khoá; hàng loạt dùng được', () => {
    const v = hanhDongKhiChon(CAU_HINH, ctx({}, { count: 3, keys: [1, 2, 3] }));
    expect(v.map((a) => a.id)).toEqual(['xuat', 'khoa', 'gan']);
    expect(v[0].label).toEqual({ key: 'chung.thanhCongCu.xuatN', params: { n: '3' } });
    expect(v[0].scope).toEqual({ kind: 'keys', keys: [1, 2, 3] });
    expect(v[1]).toMatchObject({
      disabled: false,
      reason: null,
      scope: { kind: 'keys', keys: [1, 2, 3] },
    });
  });

  it('mọi kết quả: Xuất theo bộ lọc; hàng loạt vô hiệu với lý do', () => {
    const v = hanhDongKhiChon(CAU_HINH, ctx({}, { count: 120, allResults: true }));
    expect(v[0].label).toEqual({ key: 'k.xuat' });
    expect(v[0].scope).toEqual({ kind: 'all-results' });
    expect(v[1].reason).toEqual({ key: 'chung.thanhCongCu.hangLoatTatCa' });
    expect(phamViChon({ ...TOOLBAR_NO_SELECTION, allResults: true })).toEqual({
      kind: 'all-results',
    });
  });

  it('vượt bulkLimit: hàng loạt vô hiệu, lý do nêu trần', () => {
    const v = hanhDongKhiChon(CAU_HINH, ctx({ bulkLimit: 100 }, { count: 1200 }));
    expect(v[1].reason).toEqual({
      key: 'chung.thanhCongCu.hangLoatVuotTran',
      params: { tran: '100' },
    });
  });
});

describe('toolbar-actions — export.bySelection', () => {
  const CHON = { count: 3, keys: [1, 2, 3] };

  it('không bật bySelection (mặc định): chế độ chọn KHÔNG vẽ export, hàng loạt vẫn có', () => {
    const c: ToolbarConfig = { ...CAU_HINH, export: { id: 'xuat', labelKey: 'k.xuat' } };
    expect(hanhDongKhiChon(c, ctx({}, CHON)).map((a) => a.id)).toEqual(['khoa', 'gan']);
    const sai: ToolbarConfig = {
      ...CAU_HINH,
      export: { id: 'xuat', labelKey: 'k', bySelection: false },
    };
    expect(hanhDongKhiChon(sai, ctx({}, CHON)).map((a) => a.id)).toEqual(['khoa', 'gan']);
    // chế độ thường không đổi: Xuất theo bộ lọc vẫn có
    expect(hanhDongPhu(c, ctx()).map((a) => a.id)).toContain('xuat');
  });

  it('bật bySelection nhưng export hidden: không Xuất N', () => {
    const c: ToolbarConfig = {
      export: { id: 'xuat', labelKey: 'k.xuat', hidden: true, bySelection: true },
    };
    expect(hanhDongKhiChon(c, ctx({}, CHON))).toEqual([]);
  });

  it('bySelection một mình (không bulk): chế độ chọn chỉ còn Xuất N', () => {
    const c: ToolbarConfig = { export: { id: 'xuat', labelKey: 'k.xuat', bySelection: true } };
    const v = hanhDongKhiChon(c, ctx({}, CHON));
    expect(v.map((a) => a.id)).toEqual(['xuat']);
    expect(v[0].label).toEqual({ key: 'chung.thanhCongCu.xuatN', params: { n: '3' } });
  });

  it('Xuất N vượt bulkLimit: vô hiệu, lý do xuatVuotTran mang trần; đúng trần thì dùng được', () => {
    const vuot = hanhDongKhiChon(CAU_HINH, ctx({ bulkLimit: 100 }, { count: 101, keys: [] }))[0];
    expect(vuot.disabled).toBe(true);
    expect(vuot.reason).toEqual({
      key: 'chung.thanhCongCu.xuatVuotTran',
      params: { tran: '100' },
    });
    const dung = hanhDongKhiChon(CAU_HINH, ctx({ bulkLimit: 100 }, { count: 100, keys: [] }))[0];
    expect(dung.disabled).toBe(false);
    expect(dung.reason).toBeNull();
  });

  it('allResults không áp trần: Xuất theo bộ lọc dù count vượt bulkLimit', () => {
    const v = hanhDongKhiChon(
      CAU_HINH,
      ctx({ bulkLimit: 100 }, { count: 1200, allResults: true }),
    )[0];
    expect(v.disabled).toBe(false);
    expect(v.reason).toBeNull();
    expect(v.scope).toEqual({ kind: 'all-results' });
  });
});

describe('toolbar-actions — mức hộp xác nhận suy từ variant', () => {
  const bulk = (b: Partial<ToolbarBulkAction>): ToolbarActionView =>
    hanhDongPhu({ bulk: [{ id: 'h', labelKey: 'k.h', variant: 'neutral', ...b }] }, ctx())[0];

  it('danger có confirmKey → danger; neutral có confirmKey → warning; neutral không confirmKey → không hỏi', () => {
    expect(bulk({ variant: 'danger', confirmKey: 'k.c' }).confirmSeverity).toBe('danger');
    expect(bulk({ confirmKey: 'k.c' }).confirmSeverity).toBe('warning');
    const khongHoi = bulk({});
    expect(khongHoi.confirmSeverity).toBeNull();
    expect(khongHoi.confirmKey).toBeNull();
  });

  it('confirmMessageKey chỉ có nghĩa khi có confirmKey', () => {
    expect(bulk({ confirmKey: 'k.c', confirmMessageKey: 'k.m' }).confirmMessageKey).toBe('k.m');
    expect(bulk({ confirmKey: 'k.c' }).confirmMessageKey).toBeNull();
    expect(bulk({ confirmMessageKey: 'k.m' }).confirmMessageKey).toBeNull();
  });
});

describe('toolbar-actions — định dạng Xuất (ADR-0158 quyết định 33)', () => {
  const FORMATS = [
    { id: 'csv', labelKey: 'k.csv' },
    { id: 'xlsx', labelKey: 'k.xlsx' },
  ];
  const xuat = (formats?: readonly { id: string; labelKey: string }[]): ToolbarActionView =>
    hanhDongPhu({ export: { id: 'xuat', labelKey: 'k.xuat', formats } }, ctx())[0];

  it('không khai hay `formats` rỗng: không menu, không `format`', () => {
    for (const v of [xuat(), xuat([])]) {
      expect(v.menu).toEqual([]);
      expect(v.format).toBeNull();
    }
  });

  it('một định dạng: phát ngay và mang id của nó; không menu', () => {
    const v = xuat([FORMATS[1]]);
    expect(v.menu).toEqual([]);
    expect(v.format).toBe('xlsx');
  });

  it('từ hai định dạng: menu theo đúng thứ tự khai; không `format` cho tới khi chọn', () => {
    const v = xuat(FORMATS);
    expect(v.menu.map((m) => ({ id: m.id, labelKey: m.labelKey }))).toEqual(FORMATS);
    expect(v.format).toBeNull();
  });

  it('chế độ chọn: Xuất N cũng mang menu định dạng, phạm vi giữ nguyên', () => {
    const cfg: ToolbarConfig = {
      export: { id: 'xuat', labelKey: 'k.xuat', bySelection: true, formats: FORMATS },
    };
    const v = hanhDongKhiChon(cfg, ctx({}, { count: 2, keys: [1, 2] }))[0];
    expect(v.menu.map((m) => ({ id: m.id, labelKey: m.labelKey }))).toEqual(FORMATS);
    expect(v.scope).toEqual({ kind: 'keys', keys: [1, 2] });
  });

  it('vai khác Xuất không mang định dạng', () => {
    const khac = hanhDongPhu(CAU_HINH, ctx()).filter((a) => a.id !== 'xuat' && a.id !== 'nhap');
    expect(khac.every((a) => a.menu.length === 0 && a.format === null)).toBe(true);
  });
});

describe('toolbar-actions — nút Nhập chỉ icon, mở form (ADR-0158 quyết định 21)', () => {
  it('Nhập là nút thường: không menu, không format; mặc định chỉ icon upload', () => {
    const v = hanhDongPhu({ import: { id: 'nhap', labelKey: 'k.nhap' } }, ctx())[0];
    expect(v.menu).toEqual([]);
    expect(v.format).toBeNull();
    expect(v.iconOnly).toBe(true);
    expect(v.icon).toBe('upload');
  });

  it('vào menu … thành một mục "Nhập…" (mở form); mọi vai khác giữ nhãn của mình', () => {
    const v = hanhDongPhu(CAU_HINH, ctx());
    expect(v.find((a) => a.id === 'nhap')!.labelGop).toEqual({ key: 'chung.thanhCongCu.nhapGop' });
    expect(v.find((a) => a.id === 'xuat')!.labelGop).toEqual({ key: 'k.xuat' });
    expect(v.find((a) => a.id === 'nhap')!.label).toEqual({ key: 'k.nhap' });
  });

  it('vô hiệu giữ nguyên lý do', () => {
    const v = hanhDongPhu(
      { import: { id: 'nhap', labelKey: 'k.nhap', disabled: true, disabledReasonKey: 'k.lyDo' } },
      ctx(),
    )[0];
    expect(v.disabled).toBe(true);
    expect(v.reason).toEqual({ key: 'k.lyDo' });
  });
});
