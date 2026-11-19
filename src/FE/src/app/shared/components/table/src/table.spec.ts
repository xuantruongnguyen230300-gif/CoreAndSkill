import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  CoreRowActions,
  CoreSelection,
  CoreSort,
  CoreSortHeader,
  CoreSortState,
  CoreTable,
  CoreTablePlaceholder,
  CoreTableScroll,
} from './table';

@Component({
  imports: [CoreTable, CoreSort, CoreSortHeader],
  template: `
    <table coreTable stickyHeader [(coreSort)]="sort">
      <thead>
        <tr>
          <th coreSortHeader="name">Họ và tên</th>
          <th coreSortHeader="salary">Lương</th>
          <th>Phòng ban</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">Lê Minh Anh</th>
          <td class="core-table__num">18.000.000</td>
          <td>Kế toán</td>
        </tr>
      </tbody>
    </table>
  `,
})
class Host {
  readonly sort = signal<CoreSortState>({ active: '', direction: '' });
}

describe('CoreTable + CoreSort', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const headers = [...el.querySelectorAll<HTMLElement>('th[coreSortHeader]')];
    /** Open the column menu of header `i`. */
    const openMenu = async (i: number) => {
      headers[i].querySelector('button')!.click();
      await fixture.whenStable();
      return document.querySelector<HTMLElement>('.core-popover')!;
    };
    /** Open the column menu of header `i` and click a choice, like a pointer user. */
    const click = async (i: number, choice: 'none' | 'asc' | 'desc' = 'asc') => {
      const menu = await openMenu(i);
      const radio = menu.querySelector<HTMLInputElement>(`input[value="${choice}"]`)!;
      radio.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      radio.click();
      await fixture.whenStable();
    };
    return { fixture, host: fixture.componentInstance, el, headers, click, openMenu };
  }

  it('keeps native table semantics and the sticky flag', () => {
    const { el } = setup();
    const table = el.querySelector('table')!;
    expect(table.classList).toContain('core-table');
    expect(table.hasAttribute('data-sticky')).toBe(true);
    expect(table.hasAttribute('role')).toBe(false);
  });

  it('sortable headers are buttons inside the th that open the column menu; aria-sort "none" until sorted', async () => {
    const { headers, openMenu } = setup();
    const button = headers[0].querySelector('button')!;
    expect(button.textContent).toContain('Họ và tên');
    expect(button.getAttribute('aria-haspopup')).toBe('dialog');
    expect(headers.every((h) => h.getAttribute('aria-sort') === 'none')).toBe(true);
    expect(headers[0].querySelector('.core-sort-header__icon')).toBeNull();
    const menu = await openMenu(0);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(
      [...menu.querySelectorAll('input[type="radio"]')].map((r) => (r as HTMLInputElement).value),
    ).toEqual(['none', 'asc', 'desc']);
    expect(menu.textContent).toContain('Sắp xếp theo');
  });

  it('clicking a choice applies it and closes the menu; "no sorting" clears', async () => {
    const { host, headers, click } = setup();
    await click(1, 'asc');
    expect(host.sort()).toEqual({ active: 'salary', direction: 'asc' });
    expect(headers[1].getAttribute('aria-sort')).toBe('ascending');
    expect(headers[1].querySelector('.core-sort-header__icon')).not.toBeNull();
    expect(document.querySelector('.core-popover')).toBeNull();
    await click(1, 'desc');
    expect(host.sort()).toEqual({ active: 'salary', direction: 'desc' });
    expect(headers[1].getAttribute('aria-sort')).toBe('descending');
    await click(1, 'none');
    expect(host.sort()).toEqual({ active: '', direction: '' });
    expect(headers[1].getAttribute('aria-sort')).toBe('none');
  });

  it('a keyboard move only changes the choice; Enter applies it', async () => {
    const { fixture, host, openMenu } = setup();
    const menu = await openMenu(0);
    const desc = menu.querySelector<HTMLInputElement>('input[value="desc"]')!;
    desc.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    desc.checked = true;
    desc.dispatchEvent(new Event('change', { bubbles: true }));
    await fixture.whenStable();
    expect(host.sort()).toEqual({ active: '', direction: '' });
    desc.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await fixture.whenStable();
    expect(host.sort()).toEqual({ active: 'name', direction: 'desc' });
  });

  it('another column starts from its own choice; the previous column goes back to "none"', async () => {
    const { host, headers, click } = setup();
    await click(0, 'desc');
    await click(1, 'asc');
    expect(host.sort()).toEqual({ active: 'salary', direction: 'asc' });
    expect(headers[0].getAttribute('aria-sort')).toBe('none');
  });
});

@Component({
  imports: [CoreTable, CoreSort, CoreSortHeader],
  template: `
    <table coreTable [(coreSort)]="sort" disableClear>
      <thead>
        <tr>
          <th coreSortHeader="name">Họ và tên</th>
        </tr>
      </thead>
    </table>
  `,
})
class NoClearHost {
  readonly sort = signal<CoreSortState>({ active: 'name', direction: 'asc' });
}

describe('CoreSort disableClear', () => {
  it('the column menu has no "no sorting" choice', async () => {
    const fixture = TestBed.createComponent(NoClearHost);
    fixture.detectChanges();
    (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('th button')!.click();
    await fixture.whenStable();
    const values = [
      ...document.querySelectorAll<HTMLInputElement>('.core-popover input[type="radio"]'),
    ].map((r) => r.value);
    expect(values).toEqual(['asc', 'desc']);
  });
});

describe('CoreSelection', () => {
  const page = ['GD-KD', 'GD-CN', 'TP-NS', 'TP-KT', 'TP-KD'];

  it('selects single rows and reports page state', () => {
    const s = new CoreSelection<string>();
    s.select('TP-NS', true);
    expect(s.has('TP-NS')).toBe(true);
    expect(s.count()).toBe(1);
    expect(s.someSelected(page)).toBe(true);
    expect(s.allSelected(page)).toBe(false);
    s.setMany(page, true);
    expect(s.allSelected(page)).toBe(true);
    s.setMany(page, false);
    expect(s.count()).toBe(0);
  });

  it('Shift applies the new state to the range from the last toggled row (Gmail / Explorer)', () => {
    const s = new CoreSelection<string>();
    s.select('GD-CN', true, { order: page });
    s.select('TP-KD', true, { range: true, order: page });
    expect([...s.selected()]).toEqual(['GD-CN', 'TP-NS', 'TP-KT', 'TP-KD']);
    s.select('TP-NS', false, { order: page });
    s.select('GD-CN', false, { range: true, order: page });
    expect([...s.selected()].sort()).toEqual(['TP-KD', 'TP-KT']);
  });

  it('retain drops rows that no longer exist; clear resets the range anchor', () => {
    const s = new CoreSelection<string>();
    s.setMany(['GD-KD', 'TP-KT'], true);
    s.retain(['TP-KT', 'TP-KD']);
    expect([...s.selected()]).toEqual(['TP-KT']);
    s.clear();
    s.select('TP-KD', true, { range: true, order: page });
    expect([...s.selected()]).toEqual(['TP-KD']);
  });
});

@Component({
  imports: [CoreTableScroll, CoreTable],
  template: `
    <core-table-scroll label="Bảng chức danh" [fill]="fill()">
      <table coreTable stickyHeader>
        <thead>
          <tr>
            <th scope="col">Mã</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>KT-TH</td>
          </tr>
        </tbody>
      </table>
    </core-table-scroll>
  `,
})
class ScrollHost {
  readonly fill = signal(true);
}

describe('CoreTableScroll', () => {
  it('is a named, focusable scrolling region (keyboard users can scroll it)', async () => {
    const fixture = TestBed.createComponent(ScrollHost);
    fixture.detectChanges();
    const region = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(
      'core-table-scroll',
    )!;
    expect(region.getAttribute('role')).toBe('region');
    expect(region.getAttribute('aria-label')).toBe('Bảng chức danh');
    expect(region.tabIndex).toBe(0);
    expect(region.hasAttribute('data-fill')).toBe(true);
    fixture.componentInstance.fill.set(false);
    await fixture.whenStable();
    expect(region.hasAttribute('data-fill')).toBe(false);
  });
});

@Component({
  imports: [CoreTable, CoreRowActions],
  template: `
    <table coreTable aria-label="Chức danh">
      <thead>
        <tr>
          <th scope="col">Tên</th>
          <th scope="col" coreRowActions></th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">Kế toán thuế</th>
          <td coreRowActions>
            <button type="button" aria-label="Sửa Kế toán thuế">S</button>
            <button type="button" aria-label="Xoá Kế toán thuế">X</button>
          </td>
        </tr>
        <tr>
          <th scope="row">Lái xe</th>
          <td coreRowActions><button type="button" aria-label="Sửa Lái xe">S</button></td>
        </tr>
      </tbody>
    </table>
  `,
})
class RowActionsHost {}

describe('CoreRowActions', () => {
  async function setup() {
    const fixture = TestBed.createComponent(RowActionsHost);
    fixture.detectChanges();
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const cells = [...el.querySelectorAll<HTMLElement>('td[coreRowActions]')];
    const rows = [...el.querySelectorAll<HTMLElement>('tbody tr')];
    const escape = async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await fixture.whenStable();
    };
    const hover = async (row: HTMLElement, on: boolean) => {
      row.dispatchEvent(new MouseEvent(on ? 'mouseenter' : 'mouseleave'));
      await fixture.whenStable();
    };
    return { fixture, host: fixture.componentInstance, el, cells, rows, escape, hover };
  }

  it('the header cell is a real column header with a hidden name', async () => {
    const { el } = await setup();
    const th = el.querySelector<HTMLElement>('th[coreRowActions]')!;
    expect(th.getAttribute('scope')).toBe('col');
    expect(th.querySelector('.core-visually-hidden')!.textContent).toBe('Thao tác');
    expect(th.querySelector('.core-row-actions__bar')).toBeNull();
  });

  it('each row cell keeps its buttons, in DOM order, inside the bar', async () => {
    const { cells } = await setup();
    const bar = cells[0].querySelector('.core-row-actions__bar')!;
    expect([...bar.querySelectorAll('button')].map((b) => b.getAttribute('aria-label'))).toEqual([
      'Sửa Kế toán thuế',
      'Xoá Kế toán thuế',
    ]);
    expect(cells[0].classList).toContain('core-row-actions');
  });

  it('always visible: no hover state, no Escape dismissal, buttons stay in the Tab order', async () => {
    const { cells } = await setup();
    for (const cell of cells) {
      expect(cell.hasAttribute('data-reveal')).toBe(false);
      expect(cell.hasAttribute('data-dismissed')).toBe(false);
      expect(getComputedStyle(cell.querySelector('.core-row-actions__bar')!).opacity).toBe('1');
    }
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(cells[0].hasAttribute('data-dismissed')).toBe(false);
    expect([...cells[0].querySelectorAll('button')].every((b) => b.tabIndex === 0)).toBe(true);
  });
});

describe('CoreSelection.retain after the results change', () => {
  it('returns how many selected keys were dropped (rows filtered out of view)', () => {
    const s = new CoreSelection<string>();
    s.setMany(['GD-KD', 'TP-KT', 'TP-NS'], true);
    const before = s.selected();
    expect(s.retain(['GD-KD', 'TP-KT', 'TP-NS', 'TP-KD'])).toBe(0);
    expect(s.selected()).toBe(before);
    expect(s.retain(['TP-KT'])).toBe(2);
    expect([...s.selected()]).toEqual(['TP-KT']);
  });
});

@Component({
  imports: [CoreTable, CoreTablePlaceholder],
  template: `
    <table coreTable aria-label="Nhân viên" [loading]="loading()">
      <thead>
        <tr>
          <th scope="col">Họ và tên</th>
          <th scope="col">Phòng ban</th>
          <th scope="col">Lương</th>
        </tr>
      </thead>
      @if (first()) {
        <tbody coreTablePlaceholder [columns]="3" [rows]="4"></tbody>
      } @else {
        <tbody>
          <tr data-highlight="warning" aria-current="true">
            <th scope="row">Lê Minh Anh</th>
            <td>Kế toán</td>
            <td>18.000.000</td>
          </tr>
        </tbody>
      }
    </table>
  `,
})
class LoadingHost {
  readonly loading = signal(true);
  readonly first = signal(true);
}

describe('CoreTable loading', () => {
  it('loading sets aria-busy and data-loading; off removes both', async () => {
    const fixture = TestBed.createComponent(LoadingHost);
    fixture.detectChanges();
    const table = (fixture.nativeElement as HTMLElement).querySelector('table')!;
    expect(table.getAttribute('aria-busy')).toBe('true');
    expect(table.hasAttribute('data-loading')).toBe(true);
    fixture.componentInstance.loading.set(false);
    fixture.componentInstance.first.set(false);
    await fixture.whenStable();
    expect(table.hasAttribute('aria-busy')).toBe(false);
    expect(table.hasAttribute('data-loading')).toBe(false);
    // Row states are plain attributes the page sets; the table keeps them as they are.
    const row = table.querySelector('tbody tr')!;
    expect(row.getAttribute('data-highlight')).toBe('warning');
    expect(row.getAttribute('aria-current')).toBe('true');
  });

  it('placeholder rows: rows × columns cells with a bar, hidden from screen readers', () => {
    const fixture = TestBed.createComponent(LoadingHost);
    fixture.detectChanges();
    const body = (fixture.nativeElement as HTMLElement).querySelector('tbody')!;
    expect(body.classList).toContain('core-table-placeholder');
    expect(body.getAttribute('aria-hidden')).toBe('true');
    // Loop indicator: out of the global reduced-motion block, it slows down there instead of standing still.
    expect(body.hasAttribute('data-core-loop')).toBe(true);
    const rows = body.querySelectorAll('tr');
    expect(rows.length).toBe(4);
    expect(rows[0].querySelectorAll('td .core-table__placeholder-bar').length).toBe(3);
  });
});

describe('CoreTableScroll scrolled sideways', () => {
  it('reflects data-scrolled once the region leaves its start edge', async () => {
    const fixture = TestBed.createComponent(ScrollHost);
    fixture.detectChanges();
    await fixture.whenStable();
    const region = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(
      'core-table-scroll',
    )!;
    expect(region.hasAttribute('data-scrolled')).toBe(false);
    Object.defineProperty(region, 'scrollLeft', { configurable: true, get: () => 120 });
    region.dispatchEvent(new Event('scroll'));
    await fixture.whenStable();
    expect(region.hasAttribute('data-scrolled')).toBe(true);
    Object.defineProperty(region, 'scrollLeft', { configurable: true, get: () => 0 });
    region.dispatchEvent(new Event('scroll'));
    await fixture.whenStable();
    expect(region.hasAttribute('data-scrolled')).toBe(false);
  });
});
