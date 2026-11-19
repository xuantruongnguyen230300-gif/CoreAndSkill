import { provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';

import type { GridQuery } from '../../../../core/list/grid-query';
import { ListStateStore } from '../../../../core/list/list-state.store';
import { LocNhatKyStore } from './loc-nhat-ky.store';

/** Hôm nay 2026-11-18 → khoảng mặc định 2026-11-12 … 2026-11-18. */
const HOM_NAY = new Date(2026, 10, 18, 9, 30, 0);

function truyVan(filters: Record<string, string> = {}, searchText?: string): GridQuery {
  return { page: 1, pageSize: 20, ...(searchText ? { searchText } : {}), filters };
}

describe('LocNhatKyStore', () => {
  let query: ReturnType<typeof signal<GridQuery>>;
  let setFilters: ReturnType<typeof vi.fn>;
  let applyQuery: ReturnType<typeof vi.fn>;
  let store: LocNhatKyStore;

  function dung(filters: Record<string, string> = {}, searchText?: string): void {
    query = signal(truyVan(filters, searchText));
    setFilters = vi.fn();
    applyQuery = vi.fn();
    const dich = {
      instant: (khoa: string, tham?: Record<string, unknown>) =>
        tham ? `[${khoa}:${JSON.stringify(tham)}]` : khoa,
    } as unknown as TranslateService;
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        LocNhatKyStore,
        { provide: ListStateStore, useValue: { query, setFilters, applyQuery } },
        { provide: TranslateService, useValue: dich },
      ],
    });
    store = TestBed.inject(LocNhatKyStore);
  }

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(HOM_NAY);
  });

  afterEach(() => vi.useRealTimers());

  it('khoảng mặc định là 7 ngày gần nhất tính cả hôm nay; không điều kiện nào người dùng đặt', () => {
    dung();
    expect(store.macDinh).toEqual({ start: '2026-11-12', end: '2026-11-18' });
    expect(store.khoangDangAp()).toEqual(store.macDinh);
    expect(store.soDieuKien()).toBe(0);
  });

  it('chip khoảng thời gian LUÔN có, chỉ đọc, kèm lý do; không lọt vào chip gỡ được', () => {
    dung();
    const [chip] = store.chipCoDinh();
    expect(chip.removable).toBe(false);
    expect(chip.lockReason).toBe('nhatKy.loc.lyDoChipThoiGian');
    expect(chip.label).toContain('nhatKy.loc.chipThoiGian');
    expect(store.chipGo()).toEqual([]);
  });

  describe('truyVanGuiDi', () => {
    it('luôn mang from, to; sortBy=occurredAt, sortDescending=true; không searchText', () => {
      dung();
      const q = store.truyVanGuiDi(truyVan({}, undefined));
      expect(q.sortBy).toBe('occurredAt');
      expect(q.sortDescending).toBe(true);
      expect(q.filters['from']).toMatch(/^2026-11-12T00:00:00[+-]\d{2}:\d{2}$/);
      expect(q.filters['to']).toMatch(/^2026-11-19T00:00:00[+-]\d{2}:\d{2}$/);
      expect(q.searchText).toBeUndefined();
      expect(Object.keys(q.filters).sort()).toEqual(['from', 'to']);
    });

    it('chữ ở ô tìm đi thành actor; loại thao tác đi thành actionCode', () => {
      dung({ actionCode: 'core.user.lock' });
      const q = store.truyVanGuiDi(truyVan({ actionCode: 'core.user.lock' }, '  an.nv '));
      expect(q.filters['actor']).toBe('an.nv');
      expect(q.filters['actionCode']).toBe('core.user.lock');
    });

    it('khoảng đã đặt trên URL đi theo URL', () => {
      dung({ from: '2026-10-01', to: '2026-10-31' });
      const q = store.truyVanGuiDi(truyVan({ from: '2026-10-01', to: '2026-10-31' }));
      expect(q.filters['from']).toMatch(/^2026-10-01T00:00:00/);
      expect(q.filters['to']).toMatch(/^2026-11-01T00:00:00/);
    });

    it.each([
      ['thiếu một đầu', { from: '2026-10-01' }],
      ['đảo đầu', { from: '2026-11-18', to: '2026-11-01' }],
      ['quá trần', { from: '2025-01-01', to: '2026-11-18' }],
      ['ngày lạ', { from: 'abc', to: '2026-11-18' }],
    ])('URL sai (%s) → khoảng mặc định, không bao giờ gọi API với khoảng sai', (_ten, filters) => {
      dung(filters);
      const q = store.truyVanGuiDi(truyVan(filters));
      expect(q.filters['from']).toMatch(/^2026-11-12T00:00:00/);
      expect(q.filters['to']).toMatch(/^2026-11-19T00:00:00/);
    });

    it('actor dài quá 100 ký tự bị cắt về 100, actionCode quá dài bị bỏ', () => {
      dung();
      const q = store.truyVanGuiDi(truyVan({ actionCode: 'x'.repeat(101) }, 'a'.repeat(150)));
      expect(q.filters['actor']).toHaveLength(100);
      expect(q.filters['actionCode']).toBeUndefined();
    });
  });

  describe('gomUrl', () => {
    it('URL sai thì gỡ from, to bằng đúng một lần ghi', () => {
      dung({ from: '2026-11-18', to: '2026-11-01' });
      store.gomUrl();
      expect(setFilters).toHaveBeenCalledTimes(1);
      expect(setFilters).toHaveBeenCalledWith({ from: null, to: null });
    });

    it('URL đúng hay không mang điều kiện nào thì không ghi', () => {
      dung({ from: '2026-10-01', to: '2026-10-31', actionCode: 'core.user.lock' });
      store.gomUrl();
      expect(setFilters).not.toHaveBeenCalled();
    });
  });

  describe('áp dụng khoảng ở panel', () => {
    it('thiếu một đầu → lỗi "thieu", KHÔNG áp, không ghi URL', () => {
      dung();
      store.moPanel();
      store.datKhoang(null);
      expect(store.apDung()).toBe(false);
      expect(store.loiKhoang()).toBe('thieu');
      expect(setFilters).not.toHaveBeenCalled();
    });

    it('quá 366 ngày → lỗi "qua-tran", KHÔNG áp', () => {
      dung();
      store.moPanel();
      store.datKhoang({ start: '2025-01-01', end: '2026-11-18' });
      expect(store.apDung()).toBe(false);
      expect(store.loiKhoang()).toBe('qua-tran');
      expect(setFilters).not.toHaveBeenCalled();
    });

    it('mở lại panel sau lần bị từ chối giữ bản nháp đang sửa; lần mở sau đó lại bắt đầu từ điều kiện đang áp', () => {
      dung();
      store.moPanel();
      store.datKhoang({ start: '2025-01-01', end: '2026-11-18' });
      store.apDung();
      store.moPanel();
      expect(store.khoangNhap()).toEqual({ start: '2025-01-01', end: '2026-11-18' });
      store.moPanel();
      expect(store.khoangNhap()).toEqual(store.macDinh);
    });

    it('khoảng khác mặc định được áp: lên URL, số điều kiện tính MỘT cho khoảng', () => {
      dung();
      store.moPanel();
      store.datKhoang({ start: '2026-10-01', end: '2026-10-31' });
      expect(store.apDung()).toBe(true);
      expect(setFilters).toHaveBeenCalledWith({
        from: '2026-10-01',
        to: '2026-10-31',
        actionCode: '',
      });
    });

    it('khoảng bằng mặc định thì KHÔNG lên URL', () => {
      dung();
      store.moPanel();
      store.datThaoTac('core.user.lock');
      expect(store.apDung()).toBe(true);
      expect(setFilters).toHaveBeenCalledWith({
        from: null,
        to: null,
        actionCode: 'core.user.lock',
      });
    });
  });

  it('số điều kiện: khoảng khác mặc định đếm một, loại thao tác đếm một, ô tìm không đếm', () => {
    dung({ from: '2026-10-01', to: '2026-10-31', actionCode: 'core.user.lock' }, 'an');
    expect(store.soDieuKien()).toBe(2);
  });

  it('chip loại thao tác gỡ được; gỡ chip này không đụng khoảng', () => {
    dung({ actionCode: 'core.user.lock' });
    expect(store.chipGo().map((c) => c.key)).toEqual(['actionCode']);
    store.goChip('actionCode');
    expect(setFilters).toHaveBeenCalledWith({ from: null, to: null, actionCode: '' });
  });

  it('khoá chip khoảng không gỡ được: goChip("khoang") không làm gì', () => {
    dung();
    store.goChip('khoang');
    expect(setFilters).not.toHaveBeenCalled();
  });

  it('xoaTatCa: một applyQuery xoá chữ ô tìm, gỡ ba khoá của panel, giữ khoá ngoài panel', () => {
    dung({ from: '2026-10-01', to: '2026-10-31', actionCode: 'a.b.c', khac: '1' }, 'an');
    store.xoaTatCa();
    expect(applyQuery).toHaveBeenCalledTimes(1);
    expect(applyQuery).toHaveBeenCalledWith({ searchText: '', filters: { khac: '1' } });
  });
});
