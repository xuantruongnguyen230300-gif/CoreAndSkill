import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { type Observable, of } from 'rxjs';
import type { Mock } from 'vitest';

import type { GridQuery } from '../../../core/list/grid-query';
import { ListStateStore } from '../../../core/list/list-state.store';
import type { PagedList } from '../../../core/http/paged.model';
import { CoreColumnsState } from '../table/public-api';
import { listViewTargets } from './list-view-targets';
import { taoCheDoXem } from './list-view-targets';
import {
  CoreMemoryViewStore,
  type CoreViewData,
  type CoreViewState,
} from '../view-manager/public-api';

interface Hang {
  readonly id: number;
}

const TRANG_RONG: PagedList<Hang> = { items: [{ id: 1 }], page: 1, pageSize: 20, totalCount: 1 };

const cho = (ms = 0): Promise<void> => new Promise((xong) => setTimeout(xong, ms));

/** Cho router điều hướng xong và effect của `toObservable` chạy. */
async function onDinh(): Promise<void> {
  await cho();
  TestBed.tick();
  await cho();
  TestBed.tick();
}

const KHONG_SAP_XEP = { active: '', direction: '' } as const;

describe('listViewTargets — nối taoCheDoXem vào ListStateStore (fe-architecture.md §2.8 luật 12)', () => {
  let router: Router;
  let list: ListStateStore<Hang>;
  let cot: CoreColumnsState;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideRouter([]), ListStateStore],
    });
    router = TestBed.inject(Router);
    list = TestBed.inject<ListStateStore<Hang>>(ListStateStore);
    cot = new CoreColumnsState([
      { key: 'ten', label: 'Tên', locked: true },
      { key: 'email', label: 'Email' },
      { key: 'vaiTro', label: 'Vai trò' },
    ]);
  });

  async function den(url: string): Promise<void> {
    await router.navigateByUrl(url);
    await onDinh();
  }

  describe('current / standardState', () => {
    it('current đọc query() của URL; searchText vắng là chuỗi rỗng, sortBy vắng là không sắp xếp; cộng cột khi có columns', async () => {
      await den('/');
      const { current } = listViewTargets(list, cot);
      expect(current()).toEqual({
        query: '',
        filters: {},
        sort: KHONG_SAP_XEP,
        pageSize: 20,
        columns: cot.defaults,
      });
    });

    it('current theo URL mang truy vấn: tìm, lọc nguyên văn, sắp xếp giảm, pageSize — page là trạng thái phiên nên không vào chế độ xem; đổi khi URL đổi (không giữ bản sao)', async () => {
      await den('/?searchText=ke&status=locked&sortBy=ten&sortDescending=true&pageSize=50&page=3');
      const { current } = listViewTargets(list);
      expect(current()).toEqual({
        query: 'ke',
        filters: { status: 'locked' },
        sort: { active: 'ten', direction: 'desc' },
        pageSize: 50,
      });
      expect(current()).not.toHaveProperty('page');
      await den('/?sortBy=email');
      expect(current().sort).toEqual({ active: 'email', direction: 'asc' });
      expect(current().pageSize).toBe(20);
      expect(current()).not.toHaveProperty('columns');
    });

    it('standardState là trạng thái của URL không mang truy vấn kể cả khi URL đang mang truy vấn lúc dựng (Back từ chi tiết)', async () => {
      await den('/?searchText=ke&status=locked');
      const { standardState } = listViewTargets(list, cot);
      expect(standardState).toEqual({
        query: '',
        filters: {},
        sort: KHONG_SAP_XEP,
        pageSize: 20,
        columns: cot.defaults,
      });
    });

    it('"Tiêu chuẩn" dựng bằng standardState không hiện "Đã sửa" ngay lúc mở ở URL trống, và hiện khi URL mang truy vấn', async () => {
      await den('/');
      const views = taoCheDoXem({ ...listViewTargets(list, cot), standardName: 'Tiêu chuẩn' });
      expect(views.modified()).toBe(false);
      await den('/?searchText=ke');
      expect(views.modified()).toBe(true);
    });

    it('đổi cỡ trang làm "Tiêu chuẩn" hiện "Đã sửa" (cỡ trang là phần của chế độ xem); đổi trang thì không', async () => {
      await den('/');
      const views = taoCheDoXem({ ...listViewTargets(list, cot), standardName: 'Tiêu chuẩn' });
      await den('/?page=3');
      expect(views.modified()).toBe(false);
      await den('/?pageSize=50');
      expect(views.modified()).toBe(true);
    });
  });

  describe('apply', () => {
    const trangThai: CoreViewState<Record<string, string>> = {
      query: ' tai khoan ',
      filters: { status: 'locked' },
      sort: { active: 'ten', direction: 'desc' },
      pageSize: 50,
      columns: { order: ['ten', 'vaiTro', 'email'], hidden: ['email'] },
    };

    it('là ĐÚNG MỘT lời gọi applyQuery rồi columns.set — không gọi setter lẻ nào', async () => {
      await den('/');
      const applyQuery = vi.spyOn(list, 'applyQuery');
      const setFilters = vi.spyOn(list, 'setFilters');
      const setSort = vi.spyOn(list, 'setSort');
      const setSearchText = vi.spyOn(list, 'setSearchText');
      listViewTargets(list, cot).apply(trangThai);
      expect(applyQuery).toHaveBeenCalledTimes(1);
      expect(applyQuery).toHaveBeenCalledWith({
        searchText: ' tai khoan ',
        filters: { status: 'locked' },
        sort: { sortBy: 'ten', sortDescending: true },
        pageSize: 50,
      });
      for (const setter of [setFilters, setSort, setSearchText]) {
        expect(setter).not.toHaveBeenCalled();
      }
      expect(cot.value()).toEqual({ order: ['ten', 'vaiTro', 'email'], hidden: ['email'] });
    });

    it('là MỘT lần ghi URL: một lần router.navigate, thêm một bước lịch sử, về trang 1 (page gỡ, pageSize của chế độ xem lên URL)', async () => {
      await den('/?page=4&tab=hoatDong');
      const navigate = vi.spyOn(router, 'navigate');
      listViewTargets(list, cot).apply(trangThai);
      await onDinh();
      expect(navigate).toHaveBeenCalledTimes(1);
      expect(navigate.mock.calls[0][1]?.replaceUrl).toBe(false);
      const url = new URL(router.url, 'http://x');
      expect(Object.fromEntries(url.searchParams)).toEqual({
        searchText: 'tai khoan',
        status: 'locked',
        sortBy: 'ten',
        sortDescending: 'true',
        pageSize: '50',
        tab: 'hoatDong',
      });
    });

    it('filters thay cả tập: khoá đang trên URL mà chế độ xem không có thì bị gỡ', async () => {
      await den('/?status=active&roleId=3');
      listViewTargets(list).apply({ ...trangThai, filters: { status: 'locked' } });
      await onDinh();
      expect(list.query().filters).toEqual({ status: 'locked' });
    });

    it('pageSize của chế độ xem áp lên URL; 20 (mặc định) không lên URL; không sắp xếp thì gỡ sortBy', async () => {
      await den('/?sortBy=ten&sortDescending=true&pageSize=50');
      listViewTargets(list).apply({
        query: '',
        filters: {},
        sort: KHONG_SAP_XEP,
        pageSize: 100,
      });
      await onDinh();
      expect(list.query().pageSize).toBe(100);
      expect(router.url).toBe('/?pageSize=100');
      expect(list.query().sortBy).toBeUndefined();
      expect(list.query().sortDescending).toBeUndefined();

      listViewTargets(list).apply({ query: '', filters: {}, sort: KHONG_SAP_XEP, pageSize: 20 });
      await onDinh();
      expect(router.url).toBe('/');
    });

    it('chế độ xem cũ có pageSize lạ (25, 200, 0, số lẻ): kẹp về 20, không ném lỗi', async () => {
      for (const la of [25, 200, 0, 7.5, -50]) {
        await den('/?pageSize=100');
        expect(() =>
          listViewTargets(list).apply({
            query: '',
            filters: {},
            sort: KHONG_SAP_XEP,
            pageSize: la,
          }),
        ).not.toThrow();
        await onDinh();
        expect(list.pageSize(), String(la)).toBe(20);
      }
    });

    it('chế độ xem không mang pageSize (tài liệu cũ) giữ cỡ trang đang dùng; áp chế độ xem về trang 1', async () => {
      await den('/?pageSize=50&page=4');
      listViewTargets(list).apply({ query: '', filters: {}, sort: KHONG_SAP_XEP });
      await onDinh();
      expect(list.pageSize()).toBe(50);
      expect(list.page()).toBe(1);
    });

    it('chế độ xem không có cột thì columns.set(null) đưa cột về mặc định', async () => {
      await den('/');
      cot.set({ order: ['ten', 'vaiTro', 'email'], hidden: ['email'] });
      listViewTargets(list, cot).apply({ query: '', filters: {}, sort: KHONG_SAP_XEP });
      expect(cot.value()).toEqual(cot.defaults);
    });

    it('không có columns thì chỉ applyQuery, không ném lỗi', async () => {
      await den('/');
      expect(() => listViewTargets(list).apply(trangThai)).not.toThrow();
    });
  });

  describe('applyDefault — URL thắng', () => {
    const macDinh: CoreViewState<Record<string, string>> = {
      query: 'mac dinh',
      filters: { status: 'active' },
      sort: { active: 'ten', direction: 'asc' },
      columns: { order: ['ten', 'vaiTro', 'email'], hidden: ['email'] },
    };

    it('URL không mang truy vấn thì như apply', async () => {
      await den('/');
      const applyQuery = vi.spyOn(list, 'applyQuery');
      listViewTargets(list, cot).applyDefault?.(macDinh);
      await onDinh();
      expect(applyQuery).toHaveBeenCalledTimes(1);
      expect(list.query().searchText).toBe('mac dinh');
      expect(cot.value().hidden).toEqual(['email']);
    });

    it('URL mang truy vấn thì CHỈ áp cột: không ghi URL, URL giữ nguyên', async () => {
      await den('/?searchText=tu-lien-ket&status=locked');
      const applyQuery = vi.spyOn(list, 'applyQuery');
      const navigate = vi.spyOn(router, 'navigate');
      listViewTargets(list, cot).applyDefault?.(macDinh);
      await onDinh();
      expect(applyQuery).not.toHaveBeenCalled();
      expect(navigate).not.toHaveBeenCalled();
      expect(list.query().searchText).toBe('tu-lien-ket');
      expect(list.query().filters).toEqual({ status: 'locked' });
      expect(cot.value()).toEqual(macDinh.columns);
    });

    it('tham số sai dạng và tab không tính là truy vấn', async () => {
      await den('/?page=abc&tab=hoatDong');
      const applyQuery = vi.spyOn(list, 'applyQuery');
      listViewTargets(list, cot).applyDefault?.(macDinh);
      expect(applyQuery).toHaveBeenCalledTimes(1);
    });
  });

  describe('cả chuỗi: taoCheDoXem.ready → connect({ waitFor }) — một lần ghi URL, một lần tải', () => {
    const tai = (): Mock<(q: GridQuery) => Observable<PagedList<Hang>>> =>
      vi.fn<(q: GridQuery) => Observable<PagedList<Hang>>>(() => of(TRANG_RONG));

    const duLieu: CoreViewData<Record<string, string>> = {
      views: [
        {
          id: 'khoa',
          name: 'Đã khoá',
          state: {
            query: '',
            filters: { status: 'locked' },
            sort: { active: 'ten', direction: 'desc' },
            pageSize: 100,
            columns: { order: ['ten', 'vaiTro', 'email'], hidden: ['email'] },
          },
        },
      ],
      defaultId: 'khoa',
    };

    it('URL không mang truy vấn: chế độ xem mặc định áp trọn, lần tải đầu đã mang điều kiện của nó', async () => {
      await den('/');
      const navigate = vi.spyOn(router, 'navigate');
      const load = tai();
      const views = taoCheDoXem({
        ...listViewTargets(list, cot),
        standardName: 'Tiêu chuẩn',
        store: new CoreMemoryViewStore(duLieu),
      });
      list.connect(load, { waitFor: views.ready });
      await onDinh();
      await onDinh();
      expect(navigate).toHaveBeenCalledTimes(1);
      expect(load).toHaveBeenCalledTimes(1);
      expect(load.mock.calls[0][0]).toMatchObject({
        filters: { status: 'locked' },
        sortBy: 'ten',
        sortDescending: true,
        pageSize: 100,
        page: 1,
      });
      expect(cot.value().hidden).toEqual(['email']);
      expect(views.selectedId()).toBe('khoa');
      expect(views.modified()).toBe(false);
    });

    it('URL mang truy vấn (Back từ chi tiết): URL thắng, không ghi URL, tải một lần với truy vấn của URL, cột theo mặc định, "Đã sửa" hiện', async () => {
      await den('/?searchText=ke&status=active');
      const navigate = vi.spyOn(router, 'navigate');
      const load = tai();
      const views = taoCheDoXem({
        ...listViewTargets(list, cot),
        standardName: 'Tiêu chuẩn',
        store: new CoreMemoryViewStore(duLieu),
      });
      list.connect(load, { waitFor: views.ready });
      await onDinh();
      await onDinh();
      expect(navigate).not.toHaveBeenCalled();
      expect(load).toHaveBeenCalledTimes(1);
      expect(load.mock.calls[0][0]).toMatchObject({
        searchText: 'ke',
        filters: { status: 'active' },
        page: 1,
        pageSize: 20,
      });
      expect(cot.value().hidden).toEqual(['email']);
      expect(views.selectedId()).toBe('khoa');
      expect(views.modified()).toBe(true);
    });
  });
});
