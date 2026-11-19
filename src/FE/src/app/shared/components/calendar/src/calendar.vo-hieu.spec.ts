// Calendar vô hiệu (Design/Components/Calendar.md, trạng thái disabled): vẫn xem và đi focus được, không chọn được, và
// được đánh dấu aria-disabled để công nghệ trợ giúp và axe (WCAG 1.4.3 miễn thành phần vô hiệu) nhận ra.
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { CoreCalendar } from './calendar';

@Component({
  imports: [CoreCalendar],
  template: `<core-calendar today="2026-11-06" [disabled]="khoa()" [(value)]="value" />`,
})
class Host {
  readonly khoa = signal(true);
  readonly value = signal<string | null>(null);
}

describe('CoreCalendar — vô hiệu', () => {
  async function dung() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    await fixture.whenStable();
    return { fixture, host: fixture.componentInstance, el: fixture.nativeElement as HTMLElement };
  }

  it('lưới và tiêu đề mang aria-disabled; hết vô hiệu thì bỏ', async () => {
    const { fixture, host, el } = await dung();
    expect(el.querySelector('[role="grid"]')!.getAttribute('aria-disabled')).toBe('true');
    expect(el.querySelector('.core-calendar__title')!.getAttribute('aria-disabled')).toBe('true');
    host.khoa.set(false);
    fixture.detectChanges();
    expect(el.querySelector('[role="grid"]')!.hasAttribute('aria-disabled')).toBe(false);
    expect(el.querySelector('.core-calendar__title')!.hasAttribute('aria-disabled')).toBe(false);
  });

  it('vẫn nhận focus ở ô, nhưng bấm tiêu đề không đổi mức xem và bấm ngày không chọn', async () => {
    const { host, el } = await dung();
    const o = el.querySelector<HTMLElement>('td[tabindex="0"]')!;
    o.focus();
    expect(document.activeElement).toBe(o);
    el.querySelector<HTMLButtonElement>('.core-calendar__title')!.click();
    expect(el.querySelector('core-calendar')!.getAttribute('data-level')).toBe('day');
    o.click();
    expect(host.value()).toBeNull();
  });
});
