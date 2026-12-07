import { provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import type { ListGridState } from '../../../../../core/list/list-paging';
import {
  type CatalogReturnFocus,
  catalogReturnFocus,
  catalogReturnFocusState,
} from './catalog-return-focus';

/** Spec màn 74, mục *Trang thêm / sửa câu hỏi*: Lưu → focus dòng vừa lưu; Huỷ → focus nút đã mở trang (Thêm / Sửa của dòng). */
describe('catalogReturnFocus — focus khi trang form về danh sách', () => {
  const hosts: HTMLElement[] = [];

  afterEach(() => {
    for (const h of hosts.splice(0)) h.remove();
  });

  function setup(state: Record<string, unknown> | null) {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        {
          provide: Router,
          useValue: { getCurrentNavigation: () => (state === null ? null : { extras: { state } }) },
        },
      ],
    });
    const host = document.createElement('div');
    host.innerHTML = `
      <core-data-grid>
        <button data-action="add"></button>
        <div role="region" tabindex="0"></div>
        <button data-row-id="r1" data-row-action="view"></button>
        <button data-row-id="r1" data-row-action="edit"></button>
        <button data-row-id="r2" data-row-action="view"></button>
      </core-data-grid>`;
    document.body.append(host);
    hosts.push(host);
    const grid = signal<ListGridState>('ready');
    const focus = TestBed.runInInjectionContext(() => catalogReturnFocus(host, grid));
    const active = (): string | null => {
      const el = document.activeElement;
      return (
        el?.getAttribute('data-row-id') ??
        el?.getAttribute('data-action') ??
        el?.getAttribute('role') ??
        null
      );
    };
    const actionOf = (): string | null =>
      document.activeElement?.getAttribute('data-row-action') ?? null;
    /** Lượt tải đầu của danh sách: đang tải rồi xong. */
    const load = (): void => {
      grid.set('loading-first');
      TestBed.tick();
      grid.set('ready');
      TestBed.tick();
    };
    return { host, grid, focus, active, actionOf, load };
  }

  const nav = (focus: CatalogReturnFocus): Record<string, unknown> =>
    catalogReturnFocusState(focus);

  it('không mang đích (mở danh sách bình thường, hay tải lại trang): trả null, không focus gì', () => {
    const t = setup(null);
    expect(t.focus).toBeNull();
    t.load();
    expect(document.activeElement).toBe(document.body);
  });

  it.each([{ kind: 'row' }, { kind: 'xyz', id: 'r1' }, 'r1', 42])(
    'đích lạ hay thiếu id (%j): bỏ qua',
    (bad) => {
      expect(setup({ catalogReturnFocus: bad }).focus).toBeNull();
    },
  );

  it('Lưu: focus nút của dòng vừa lưu, sau khi lượt tải xong — chưa tải xong thì chưa focus', () => {
    const t = setup(nav({ kind: 'row', id: 'r1' }));
    expect(t.focus).toStrictEqual({ kind: 'row', id: 'r1' });
    TestBed.tick();
    expect(document.activeElement).toBe(document.body);
    t.load();
    expect(t.active()).toBe('r1');
    expect(t.actionOf()).toBe('view');
  });

  it('Huỷ trang Sửa: focus nút Sửa của đúng dòng', () => {
    const t = setup(nav({ kind: 'edit', id: 'r1' }));
    t.load();
    expect(t.active()).toBe('r1');
    expect(t.actionOf()).toBe('edit');
  });

  it('Huỷ trang Thêm: focus nút Thêm của thanh công cụ', () => {
    const t = setup(nav({ kind: 'add' }));
    t.load();
    expect(t.active()).toBe('add');
  });

  it('dòng không còn trên trang đang xem (xếp sang trang khác): focus vùng cuộn của lưới', () => {
    const t = setup(nav({ kind: 'row', id: 'khong-co' }));
    t.load();
    expect(t.active()).toBe('region');
  });

  it('chỉ focus một lần: lượt tải sau (đổi trang, lọc) không kéo focus về nữa', () => {
    const t = setup(nav({ kind: 'row', id: 'r1' }));
    t.load();
    (t.host.querySelector('[data-action="add"]') as HTMLElement).focus();
    t.load();
    expect(t.active()).toBe('add');
  });
});
