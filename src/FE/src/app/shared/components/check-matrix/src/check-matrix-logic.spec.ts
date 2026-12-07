import {
  applyBulk,
  bulkState,
  entriesOfColumn,
  entriesOfGroups,
  entriesOfRows,
  isChanged,
  ownLockReason,
  toggleCell,
} from './check-matrix-logic';
import type {
  CheckMatrixCell,
  CheckMatrixColumn,
  CheckMatrixGroup,
  CheckMatrixRow,
} from './check-matrix.types';

const o = (key: string, baseline = false, lockedReason?: string): CheckMatrixCell => ({
  key,
  label: key,
  baseline,
  lockedReason,
});

const COT: readonly CheckMatrixColumn[] = [
  { key: 'read', label: 'Xem' },
  { key: 'create', label: 'Thêm' },
  { key: 'update', label: 'Sửa' },
];

/** Hàng đủ ba cột chung, một ô riêng. */
function hang(duoi: { extra?: CheckMatrixCell } = {}): CheckMatrixRow {
  return {
    key: 'nd',
    label: 'Người dùng',
    cells: { read: o('r'), create: o('c'), update: o('u') },
    extras: duoi.extra ? [duoi.extra] : [],
  };
}

describe('toggleCell — bật tắt một ô kèm cột bắt buộc', () => {
  it('bật ô Thêm khi Xem tắt: tự bật Xem và báo "tuBat" kèm nhãn cột, nhãn hàng', () => {
    const h = hang();
    const kq = toggleCell(h, h.cells['create'], [], 'read', COT);
    expect(new Set(kq.value)).toEqual(new Set(['c', 'r']));
    expect(kq.announcement).toEqual({ kind: 'tuBat', cot: 'Xem', hang: 'Người dùng' });
  });

  it('bật ô Thêm khi Xem đã bật: không báo gì', () => {
    const h = hang();
    const kq = toggleCell(h, h.cells['create'], ['r'], 'read', COT);
    expect(new Set(kq.value)).toEqual(new Set(['r', 'c']));
    expect(kq.announcement).toBeNull();
  });

  it('tắt Xem: tắt mọi ô của hàng, kể cả ô riêng, và báo "tuBoHang"', () => {
    const h = hang({ extra: o('lock') });
    const kq = toggleCell(h, h.cells['read'], ['r', 'c', 'lock', 'khac'], 'read', COT);
    expect(kq.value).toEqual(['khac']);
    expect(kq.announcement).toEqual({ kind: 'tuBoHang', hang: 'Người dùng' });
  });

  it('tắt Xem khi hàng chỉ có Xem bật: không báo (không ô nào bị kéo theo)', () => {
    const h = hang();
    const kq = toggleCell(h, h.cells['read'], ['r'], 'read', COT);
    expect(kq.value).toEqual([]);
    expect(kq.announcement).toBeNull();
  });

  it('không khai cột bắt buộc: các ô độc lập, không tự đổi ô nào', () => {
    const h = hang();
    expect(toggleCell(h, h.cells['create'], [], null, COT).value).toEqual(['c']);
    expect(toggleCell(h, h.cells['read'], ['r', 'c'], null, COT).value).toEqual(['c']);
  });

  it('hàng không có ô ở cột bắt buộc (ô vắng): bật ô khác không tự bật gì', () => {
    const h: CheckMatrixRow = { ...hang(), cells: { create: o('c') } };
    const kq = toggleCell(h, h.cells['create'], [], 'read', COT);
    expect(kq.value).toEqual(['c']);
    expect(kq.announcement).toBeNull();
  });

  it('không sửa mảng đầu vào', () => {
    const h = hang();
    const dau = Object.freeze(['r']) as readonly string[];
    expect(() => toggleCell(h, h.cells['create'], dau, 'read', COT)).not.toThrow();
  });
});

describe('ownLockReason — ô khoá riêng kéo ô cột bắt buộc khoá theo', () => {
  const khoa = o('lock', true, 'Vai trò hệ thống luôn giữ quyền này.');

  it('ô có lý do khoá riêng thì trả đúng câu đó', () => {
    const h = hang({ extra: khoa });
    expect(ownLockReason(h, khoa, new Set(['lock']), 'read')).toBe(khoa.lockedReason);
  });

  it('ô cột bắt buộc khoá cùng câu khi ô khoá của hàng đang bật', () => {
    const h = hang({ extra: khoa });
    expect(ownLockReason(h, h.cells['read'], new Set(['r', 'lock']), 'read')).toBe(
      khoa.lockedReason,
    );
  });

  it('ô cột bắt buộc không khoá khi ô khoá của hàng đang tắt', () => {
    const h = hang({ extra: khoa });
    expect(ownLockReason(h, h.cells['read'], new Set(['r']), 'read')).toBeNull();
  });

  it('ô thường không bị khoá theo ô khoá cùng hàng', () => {
    const h = hang({ extra: khoa });
    expect(ownLockReason(h, h.cells['create'], new Set(['r', 'lock']), 'read')).toBeNull();
  });
});

describe('isChanged — so với giá trị mốc', () => {
  it('khác mốc là đã đổi, bằng mốc là chưa', () => {
    expect(isChanged(o('a', false), new Set(['a']))).toBe(true);
    expect(isChanged(o('a', true), new Set(['a']))).toBe(false);
    expect(isChanged(o('a', true), new Set())).toBe(true);
    expect(isChanged(o('a', false), new Set())).toBe(false);
  });
});

describe('bulkState, applyBulk — ô tổng ("chọn tất cả")', () => {
  const h1 = (): CheckMatrixRow => hang();
  const h2: CheckMatrixRow = {
    key: 'vt',
    label: 'Vai trò',
    cells: { read: o('vr'), create: o('vc') },
    extras: [],
  };
  const nhom: CheckMatrixGroup[] = [{ key: 'g', label: 'Nhóm', rows: [h1(), h2] }];
  const tatCa = entriesOfGroups(nhom);

  it('trạng thái: không bật → unchecked, đủ → checked, một phần → mixed, không ô đổi được → none', () => {
    expect(bulkState(tatCa, new Set(), 'read')).toBe('unchecked');
    expect(bulkState(tatCa, new Set(['r', 'c', 'u', 'vr', 'vc']), 'read')).toBe('checked');
    expect(bulkState(tatCa, new Set(['r']), 'read')).toBe('mixed');
    expect(bulkState([], new Set(), 'read')).toBe('none');
  });

  it('ô khoá bật không làm ô tổng kẹt ở "một phần": nó không tham gia', () => {
    const khoa = hang({ extra: o('lock', true, 'Bất biến') });
    const e = entriesOfRows([khoa]);
    // Xem bị ô khoá bật giữ → Xem cũng không đổi được; còn Thêm, Sửa.
    expect(bulkState(e, new Set(['lock', 'r']), 'read')).toBe('unchecked');
    expect(bulkState(e, new Set(['lock', 'r', 'c', 'u']), 'read')).toBe('checked');
  });

  it('bật: còn ô chưa bật → bật mọi ô đổi được và kéo theo cột bắt buộc của hàng', () => {
    const kq = applyBulk(entriesOfColumn(nhom, 'create'), ['vr'], 'read');
    expect(kq.on).toBe(true);
    expect(new Set(kq.value)).toEqual(new Set(['vr', 'c', 'r', 'vc']));
    expect(kq.count).toBe(3);
  });

  it('tắt: đủ ô → tắt hết; tắt cột bắt buộc kéo cả hàng (trừ ô khoá)', () => {
    const khoa = hang({ extra: o('lock', true, 'Bất biến') });
    const e = entriesOfColumn([{ key: 'g', label: 'N', rows: [khoa] }], 'read');
    // Xem bị ô khoá bật giữ → không đổi được → không có gì để tắt.
    expect(applyBulk(e, ['r', 'c', 'lock'], 'read').count).toBe(0);
    const kq = applyBulk(entriesOfColumn(nhom, 'read'), ['r', 'c', 'u', 'vr', 'vc'], 'read');
    expect(kq.on).toBe(false);
    expect(kq.value).toEqual([]);
  });

  it('tắt ô tổng của hàng có ô khoá bật: giữ ô khoá và Xem, tắt phần còn lại', () => {
    const khoa = hang({ extra: o('lock', true, 'Bất biến') });
    const kq = applyBulk(entriesOfRows([khoa]), ['r', 'c', 'u', 'lock'], 'read');
    expect(kq.on).toBe(false);
    expect(new Set(kq.value)).toEqual(new Set(['r', 'lock']));
  });

  it('bật ô tổng không bật ô khoá tắt', () => {
    const khoa = hang({ extra: o('lock', false, 'Không đổi') });
    const kq = applyBulk(entriesOfRows([khoa]), [], 'read');
    expect(new Set(kq.value)).toEqual(new Set(['r', 'c', 'u']));
  });

  it('cột bắt buộc khoá tắt: bật ô khác không tự bật nó, như toggleCell', () => {
    const khoaXem: CheckMatrixRow = {
      key: 'k',
      label: 'K',
      cells: { read: o('kr', false, 'Không cấp'), create: o('kc') },
      extras: [],
    };
    const kq = applyBulk(entriesOfRows([khoaXem]), [], 'read');
    expect(kq.value).toEqual(['kc']);
  });

  it('không khai cột bắt buộc: chỉ đổi đúng ô trong phạm vi', () => {
    const kq = applyBulk(entriesOfColumn(nhom, 'create'), [], null);
    expect(new Set(kq.value)).toEqual(new Set(['c', 'vc']));
  });
});
