import { provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { ListStateStore } from '../../../core/list/list-state.store';
import type { ToolbarColumn, ToolbarColumnState } from '../toolbar/public-api';
import {
  columnLayoutSource,
  columnsValueToLayout,
  layoutToColumnsValue,
} from './list-view-columns';
import { listViewTargets, taoCheDoXem } from './list-view-targets';

const COT: readonly ToolbarColumn[] = [
  { key: 'ten', labelKey: 'k.ten', locked: true },
  { key: 'email', labelKey: 'k.email' },
  { key: 'vaiTro', labelKey: 'k.vaiTro' },
];

const cho = (ms = 0): Promise<void> => new Promise((xong) => setTimeout(xong, ms));

describe('list-view-columns — bộ chuyển CoreColumnsValue {order, hidden} ↔ ToolbarColumnState[] {key, visible}', () => {
  describe('layoutToColumnsValue', () => {
    it('thứ tự cột là order, cột ẩn vào hidden', () => {
      const layout: ToolbarColumnState[] = [
        { key: 'ten', visible: true },
        { key: 'vaiTro', visible: false },
        { key: 'email', visible: true },
      ];
      expect(layoutToColumnsValue(layout)).toEqual({
        order: ['ten', 'vaiTro', 'email'],
        hidden: ['vaiTro'],
      });
    });

    it('bố cục rỗng → giá trị rỗng', () => {
      expect(layoutToColumnsValue([])).toEqual({ order: [], hidden: [] });
    });
  });

  describe('columnsValueToLayout', () => {
    it('order thành thứ tự, hidden thành visible = false', () => {
      expect(
        columnsValueToLayout({ order: ['ten', 'vaiTro', 'email'], hidden: ['email'] }),
      ).toEqual([
        { key: 'ten', visible: true },
        { key: 'vaiTro', visible: true },
        { key: 'email', visible: false },
      ]);
    });

    it('khoá ẩn mà vắng trong order (tài liệu lạ) thành mục ẩn ở cuối, không mất; khoá lặp bỏ', () => {
      expect(columnsValueToLayout({ order: ['ten', 'ten', 'email'], hidden: ['vaiTro'] })).toEqual([
        { key: 'ten', visible: true },
        { key: 'email', visible: true },
        { key: 'vaiTro', visible: false },
      ]);
    });

    it('hai chiều khứ hồi giữ nguyên giá trị', () => {
      const giaTri = { order: ['vaiTro', 'ten', 'email'], hidden: ['vaiTro', 'email'] };
      expect(layoutToColumnsValue(columnsValueToLayout(giaTri))).toEqual(giaTri);
    });
  });

  describe('columnLayoutSource — nối signal columnLayout của DataGrid vào chế độ xem', () => {
    it('layout còn rỗng vẫn đọc ra bố cục mặc định (mọi cột hiện, thứ tự khai)', () => {
      const layout = signal<readonly ToolbarColumnState[]>([]);
      const nguon = columnLayoutSource(layout, COT);
      expect(nguon.defaults).toEqual({ order: ['ten', 'email', 'vaiTro'], hidden: [] });
      expect(nguon.value()).toEqual(nguon.defaults);
    });

    it('value() chuẩn hoá: khoá lạ bị bỏ, cột locked luôn hiện, cột mới đứng chỗ mặc định', () => {
      const layout = signal<readonly ToolbarColumnState[]>([
        { key: 'cu', visible: true },
        { key: 'email', visible: false },
        { key: 'ten', visible: false },
      ]);
      expect(columnLayoutSource(layout, COT).value()).toEqual({
        order: ['email', 'vaiTro', 'ten'],
        hidden: ['email'],
      });
    });

    it('set(giá trị) ghi bố cục đã chuẩn hoá; set(null) về mặc định', () => {
      const layout = signal<readonly ToolbarColumnState[]>([]);
      const nguon = columnLayoutSource(layout, COT);

      nguon.set({ order: ['vaiTro', 'ten', 'email'], hidden: ['email', 'khongCo'] });
      expect(layout()).toEqual([
        { key: 'vaiTro', visible: true },
        { key: 'ten', visible: true },
        { key: 'email', visible: false },
      ]);
      expect(nguon.value().hidden).toEqual(['email']);

      nguon.set(null);
      expect(layout()).toEqual([
        { key: 'ten', visible: true },
        { key: 'email', visible: true },
        { key: 'vaiTro', visible: true },
      ]);
    });
  });

  describe('nối vào listViewTargets', () => {
    let router: Router;
    let list: ListStateStore<unknown>;
    let layout: ReturnType<typeof signal<readonly ToolbarColumnState[]>>;

    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [provideZonelessChangeDetection(), provideRouter([]), ListStateStore],
      });
      router = TestBed.inject(Router);
      list = TestBed.inject<ListStateStore<unknown>>(ListStateStore);
      layout = signal<readonly ToolbarColumnState[]>([]);
    });

    async function den(url: string): Promise<void> {
      await router.navigateByUrl(url);
      await cho();
      TestBed.tick();
    }

    it('current mang columns của bố cục; "Tiêu chuẩn" không hiện "Đã sửa" lúc mở dù layout còn rỗng', async () => {
      await den('/');
      const nguon = columnLayoutSource(layout, COT);
      const views = taoCheDoXem({ ...listViewTargets(list, nguon), standardName: 'Tiêu chuẩn' });
      expect(listViewTargets(list, nguon).current().columns).toEqual(nguon.defaults);
      expect(views.modified()).toBe(false);

      layout.set([
        { key: 'ten', visible: true },
        { key: 'email', visible: false },
        { key: 'vaiTro', visible: true },
      ]);
      expect(views.modified()).toBe(true);
    });

    it('apply chế độ xem có cột → bố cục của lưới đổi theo; chế độ xem không có cột → về mặc định', async () => {
      await den('/');
      const nguon = columnLayoutSource(layout, COT);
      const { apply } = listViewTargets(list, nguon);

      apply({
        query: '',
        filters: {},
        sort: { active: '', direction: '' },
        columns: { order: ['ten', 'vaiTro', 'email'], hidden: ['email'] },
      });
      expect(layout()).toEqual([
        { key: 'ten', visible: true },
        { key: 'vaiTro', visible: true },
        { key: 'email', visible: false },
      ]);

      apply({ query: '', filters: {}, sort: { active: '', direction: '' } });
      expect(layoutToColumnsValue(layout())).toEqual(nguon.defaults);
    });
  });
});
