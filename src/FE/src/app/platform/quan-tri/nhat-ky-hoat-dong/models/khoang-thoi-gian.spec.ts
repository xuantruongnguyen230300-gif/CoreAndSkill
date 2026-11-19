import {
  SO_NGAY_MAC_DINH,
  SO_NGAY_TOI_DA,
  cungKhoang,
  demSoNgay,
  docKhoangTuUrl,
  khoangMacDinh,
  kiemKhoang,
  sangThamSoApi,
} from './khoang-thoi-gian';

describe('khoang-thoi-gian', () => {
  it('khoangMacDinh: 7 ngày gần nhất tính cả hôm nay — hôm nay lùi 6 ngày → hôm nay', () => {
    const k = khoangMacDinh('2026-11-18');
    expect(k).toEqual({ start: '2026-11-12', end: '2026-11-18' });
    expect(demSoNgay(k)).toBe(SO_NGAY_MAC_DINH);
  });

  it('khoangMacDinh qua đầu tháng và đầu năm', () => {
    expect(khoangMacDinh('2026-01-03')).toEqual({ start: '2025-12-28', end: '2026-01-03' });
  });

  it('demSoNgay tính cả hai đầu', () => {
    expect(demSoNgay({ start: '2026-11-01', end: '2026-11-01' })).toBe(1);
    expect(demSoNgay({ start: '2026-11-01', end: '2026-11-30' })).toBe(30);
  });

  describe('kiemKhoang — trần 366 ngày tính cả hai đầu', () => {
    it('đúng 366 ngày hợp lệ, 367 quá trần', () => {
      // 2026-11-18 lùi 365 ngày là 2025-11-18: đủ 366 ngày tính cả hai đầu.
      expect(kiemKhoang({ start: '2025-11-18', end: '2026-11-18' })).toBeNull();
      expect(kiemKhoang({ start: '2025-11-17', end: '2026-11-18' })).toBe('qua-tran');
      expect(SO_NGAY_TOI_DA).toBe(366);
    });

    it('thiếu một đầu hay cả hai là "thieu"', () => {
      expect(kiemKhoang(null)).toBe('thieu');
      expect(kiemKhoang({ start: '', end: '2026-11-18' })).toBe('thieu');
      expect(kiemKhoang({ start: '2026-11-18', end: '' })).toBe('thieu');
    });
  });

  describe('docKhoangTuUrl — khoảng sai thì null để dùng khoảng mặc định', () => {
    it('hai đầu hợp lệ', () => {
      expect(docKhoangTuUrl('2026-11-01', '2026-11-18')).toEqual({
        start: '2026-11-01',
        end: '2026-11-18',
      });
      expect(docKhoangTuUrl('2026-11-18', '2026-11-18')).toEqual({
        start: '2026-11-18',
        end: '2026-11-18',
      });
    });

    it.each([
      ['thiếu đầu', undefined, '2026-11-18'],
      ['thiếu cuối', '2026-11-01', undefined],
      ['rỗng', '', ''],
      ['ngày không đọc được', 'hom-qua', '2026-11-18'],
      ['ngày không có thật', '2026-02-30', '2026-03-05'],
      ['đảo đầu', '2026-11-18', '2026-11-01'],
      ['quá trần', '2025-01-01', '2026-11-18'],
    ])('%s', (_ten, from, to) => {
      expect(docKhoangTuUrl(from, to)).toBeNull();
    });
  });

  it('cungKhoang so từng đầu', () => {
    expect(cungKhoang({ start: 'a', end: 'b' }, { start: 'a', end: 'b' })).toBe(true);
    expect(cungKhoang({ start: 'a', end: 'b' }, { start: 'a', end: 'c' })).toBe(false);
  });

  describe('sangThamSoApi', () => {
    it('from = 00:00 ngày đầu, to = 00:00 ngày SAU ngày cuối, kèm độ lệch múi giờ', () => {
      const p = sangThamSoApi({ start: '2026-11-12', end: '2026-11-18' });
      expect(p.from).toMatch(/^2026-11-12T00:00:00[+-]\d{2}:\d{2}$/);
      expect(p.to).toMatch(/^2026-11-19T00:00:00[+-]\d{2}:\d{2}$/);
    });

    it('ngày cuối là cuối tháng thì to sang tháng sau', () => {
      expect(sangThamSoApi({ start: '2026-11-30', end: '2026-11-30' }).to).toMatch(
        /^2026-12-01T00:00:00/,
      );
    });

    it('độ lệch khớp giờ máy của chính ngày đó', () => {
      const lech = -new Date(2026, 10, 12).getTimezoneOffset();
      const dau = lech >= 0 ? '+' : '-';
      const hh = String(Math.trunc(Math.abs(lech) / 60)).padStart(2, '0');
      const mm = String(Math.abs(lech) % 60).padStart(2, '0');
      expect(sangThamSoApi({ start: '2026-11-12', end: '2026-11-12' }).from).toBe(
        `2026-11-12T00:00:00${dau}${hh}:${mm}`,
      );
    });
  });
});
