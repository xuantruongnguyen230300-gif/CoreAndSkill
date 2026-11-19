import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  CoreFill,
  CoreGap,
  CoreGrid,
  CoreGridColumns,
  CoreInline,
  CoreResponsiveSpan,
  CoreSpan,
  CoreSpanValue,
  CoreStack,
} from './layout';

@Component({
  imports: [CoreStack, CoreInline, CoreGrid, CoreSpan],
  template: `
    <core-stack [gap]="gap()" align="start"><span>A</span><span>B</span></core-stack>
    <core-inline justify="between" [wrap]="false"><span>A</span></core-inline>
    <core-grid [columns]="columns()" minItem="lg">
      <div id="item" [coreSpan]="span()">Họ và tên</div>
    </core-grid>
  `,
})
class Host {
  readonly gap = signal<CoreGap>('md');
  readonly columns = signal<CoreGridColumns>(12);
  readonly span = signal<CoreSpanValue | CoreResponsiveSpan>(6);
}

describe('layout primitives', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const q = (s: string) => fixture.nativeElement.querySelector(s) as HTMLElement;
    const update = (fn: (h: Host) => void) => {
      fn(fixture.componentInstance);
      fixture.detectChanges();
    };
    return { q, update };
  }

  it('core-stack reflects gap and align', () => {
    const { q, update } = setup();
    const stack = q('core-stack');
    expect(stack.classList).toContain('core-stack');
    expect(stack.dataset['gap']).toBe('md');
    expect(stack.dataset['align']).toBe('start');
    update((h) => h.gap.set('xl'));
    expect(stack.dataset['gap']).toBe('xl');
  });

  it('core-inline reflects justify and nowrap', () => {
    const { q } = setup();
    const inline = q('core-inline');
    expect(inline.dataset['justify']).toBe('between');
    expect(inline.hasAttribute('data-nowrap')).toBe(true);
    expect(inline.dataset['gap']).toBe('sm');
  });

  it('core-grid projects content into the track and exposes the column count', () => {
    const { q } = setup();
    const grid = q('core-grid');
    expect(grid.dataset['gap']).toBe('gutter');
    expect(grid.style.getPropertyValue('--_columns')).toBe('12');
    expect(grid.hasAttribute('data-min-item')).toBe(false);
    expect(q('.core-grid__track > #item')).toBeTruthy();
  });

  it('core-grid auto mode drops the column count and sets min item width', () => {
    const { q, update } = setup();
    update((h) => h.columns.set('auto'));
    const grid = q('core-grid');
    expect(grid.dataset['columns']).toBe('auto');
    expect(grid.dataset['minItem']).toBe('lg');
    expect(grid.style.getPropertyValue('--_columns')).toBe('');
  });

  it('coreSpan accepts a number, full, or a responsive object', () => {
    const { q, update } = setup();
    const item = q('#item');
    expect(item.dataset['span']).toBe('6');
    update((h) => h.span.set('full'));
    expect(item.dataset['span']).toBe('full');
    update((h) => h.span.set({ base: 12, md: 6, xl: 4 }));
    expect(item.dataset['span']).toBe('12');
    expect(item.dataset['spanMd']).toBe('6');
    expect(item.dataset['spanXl']).toBe('4');
    expect(item.hasAttribute('data-span-sm')).toBe(false);
  });
});

@Component({
  imports: [CoreFill, CoreStack],
  template: `<core-stack coreFill><div>Toolbar</div></core-stack>`,
})
class FillHost {}

describe('CoreFill', () => {
  it('marks the element so it fills its flex-column parent', () => {
    const fixture = TestBed.createComponent(FillHost);
    fixture.detectChanges();
    const stack = (fixture.nativeElement as HTMLElement).querySelector('core-stack')!;
    expect(stack.classList).toContain('core-fill');
    expect(stack.classList).toContain('core-stack');
  });
});
