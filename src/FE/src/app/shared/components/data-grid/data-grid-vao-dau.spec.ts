import { provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { lanDauVe } from './data-grid-vao-dau';
import type { DataGridState } from './data-grid.types';

/**
 * `lanDauVe` — dấu hiện lần lượt của hàng CHỈ ở lần dữ liệu về đầu tiên của một lưới (ADR-0173, vai `row-enter`;
 * DESIGN.md §7 *Khi nào KHÔNG animate*: đổi trang, lọc, sắp xếp, tải lại thay tức thì). Thời gian là đồng hồ giả (chỉ
 * `setTimeout`); effect của Angular chạy qua `TestBed.tick()`. Mỗi ca kiểm "bật" có ca đối chứng khác đúng một điều kiện
 * (T12 ở `docs/RULES-CHUNG.md`).
 */
const HAN_MS = 1000;

describe('lanDauVe', () => {
  function dung(truoc: DataGridState = 'loading-first', thanThat = false) {
    const state = signal<DataGridState>(truoc);
    const that = signal(thanThat);
    const vao = TestBed.runInInjectionContext(() => lanDauVe(state, that));
    TestBed.tick();
    return { state, that, vao };
  }

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  });
  afterEach(() => vi.useRealTimers());

  it('đang tải lần đầu: chưa bật', () => {
    const { vao } = dung('loading-first');
    expect(vao()).toBe(false);
  });

  it('dữ liệu về lần đầu (loading-first → ready, thân thật hiện): bật', () => {
    const { state, that, vao } = dung('loading-first');
    state.set('ready');
    that.set(true);
    TestBed.tick();
    expect(vao()).toBe(true);
  });

  it('gỡ sau 1000 ms (dài hơn trần 700 ms của một lần dựng màn): hết hoạt cảnh, lần dựng lại hàng sau đó không chạy lại', () => {
    const { state, that, vao } = dung('loading-first');
    state.set('ready');
    that.set(true);
    TestBed.tick();
    vi.advanceTimersByTime(HAN_MS - 1);
    expect(vao()).toBe(true);
    vi.advanceTimersByTime(1);
    expect(vao()).toBe(false);
  });

  it('đối chứng: sẵn sàng mà KHÔNG qua loading-first (đổi trang, lọc, sắp xếp: loading → ready) không bật', () => {
    const { state, that, vao } = dung('ready', true);
    state.set('loading');
    TestBed.tick();
    state.set('ready');
    that.set(true);
    TestBed.tick();
    expect(vao()).toBe(false);
  });

  it('đối chứng: sau lần đầu đã gỡ, đổi trang (loading → ready) không bật lại', () => {
    const { state, that, vao } = dung('loading-first');
    state.set('ready');
    that.set(true);
    TestBed.tick();
    vi.advanceTimersByTime(HAN_MS);
    expect(vao()).toBe(false);

    state.set('loading');
    TestBed.tick();
    state.set('ready');
    TestBed.tick();
    expect(vao()).toBe(false);
  });

  it('hàng giữ chỗ còn được giữ tối thiểu một lúc dù dữ liệu đã về: chỉ bật khi thân thật được dựng', () => {
    const { state, that, vao } = dung('loading-first', false);
    state.set('ready');
    TestBed.tick();
    expect(vao(), 'thân thật chưa hiện').toBe(false);

    that.set(true);
    TestBed.tick();
    expect(vao()).toBe(true);
  });

  it('rời trạng thái ready lúc đang hoạt cảnh (tải lại): tắt ngay và huỷ hẹn gỡ', () => {
    const { state, that, vao } = dung('loading-first');
    state.set('ready');
    that.set(true);
    TestBed.tick();
    expect(vao()).toBe(true);

    state.set('loading');
    TestBed.tick();
    expect(vao()).toBe(false);
    expect(vi.getTimerCount(), 'hẹn gỡ đã huỷ').toBe(0);
  });

  it('lần đầu mà kết quả rỗng hay lỗi (không qua ready): không bật', () => {
    for (const cuoi of ['empty', 'empty-filtered', 'error'] as const) {
      const { state, that, vao } = dung('loading-first');
      state.set(cuoi);
      that.set(true);
      TestBed.tick();
      expect(vao(), cuoi).toBe(false);
    }
  });

  it('chủ bị huỷ: hẹn gỡ được dọn, không còn hẹn nào treo', () => {
    const { state, that, vao } = dung('loading-first');
    state.set('ready');
    that.set(true);
    TestBed.tick();
    expect(vi.getTimerCount()).toBe(1);

    TestBed.resetTestingModule();

    expect(vi.getTimerCount()).toBe(0);
    expect(vao).toBeDefined();
  });
});
