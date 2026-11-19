import { isChanged, ownLockReason, toggleCell } from './check-matrix-logic';
import type { CheckMatrixCell, CheckMatrixColumn, CheckMatrixRow } from './check-matrix.types';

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
