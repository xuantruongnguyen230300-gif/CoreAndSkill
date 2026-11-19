// Ca hình thức của Calendar theo Design/Components/Calendar.md và DESIGN.md §2: trong panel DatePicker (lớp nổi) ô ngày khi
// rê đọc `bg-surface-raised-hover` — theme tối nhìn thấy trên nền panel; ngoài lớp nổi vẫn `bg-surface-hover`.
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { userEvent } from 'vitest/browser';

import { giaTriToken } from '../../do-token.testing';
import { batTheme, datVaoLopNoi } from '../../lop-noi.testing';
import { CoreCalendar } from './calendar';

@Component({
  imports: [CoreCalendar],
  template: `<core-calendar today="2026-11-06" value="2026-11-10" />`,
})
class Host {}

describe('CoreCalendar — hình thức', () => {
  let tra: (() => void) | undefined;
  function dung() {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const o = () =>
      fixture.nativeElement.querySelector(
        '.core-calendar__cell:not([data-selected]):not([aria-disabled="true"]) .core-calendar__day',
      ) as HTMLElement;
    return { fixture, o };
  }
  afterEach(() => {
    tra?.();
    tra = undefined;
    document.body.innerHTML = '';
  });

  it('ngoài lớp nổi, theme tối: ô rê đọc bg-surface-hover', async () => {
    tra = batTheme('dark');
    const { o } = dung();
    await userEvent.hover(o());
    expect(getComputedStyle(o()).backgroundColor).toBe(
      giaTriToken('backgroundColor', '--core-color-bg-surface-hover'),
    );
  });

  it('trong lớp nổi, theme tối: ô rê đọc bg-surface-raised-hover', async () => {
    tra = batTheme('dark');
    const { fixture, o } = dung();
    datVaoLopNoi(fixture.nativeElement);
    await userEvent.hover(o());
    expect(giaTriToken('backgroundColor', '--core-color-bg-surface-raised-hover')).not.toBe(
      giaTriToken('backgroundColor', '--core-color-bg-surface-hover'),
    );
    expect(getComputedStyle(o()).backgroundColor).toBe(
      giaTriToken('backgroundColor', '--core-color-bg-surface-raised-hover'),
    );
  });
});
