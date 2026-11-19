// Ca của Calendar (Design/Components/Calendar.md): cột số tuần (showWeekNumbers mặc định true, ô rowheader "Tuần <n>",
// số tuần ISO 8601) và ô ngày đổi nền tức thì. Đo trên Chromium thật, stylesheet toàn cục đã nạp.
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { CoreCalendar, CoreCalendarLabels } from './calendar';

@Component({
  imports: [CoreCalendar],
  template: `
    <core-calendar
      today="2026-11-06"
      [startAt]="startAt()"
      [showWeekNumbers]="soTuan()"
      [labels]="labels()"
      [(value)]="value"
    />
  `,
})
class Host {
  readonly startAt = signal<string | null>(null);
  readonly soTuan = signal(true);
  readonly labels = signal<Partial<CoreCalendarLabels>>({});
  readonly value = signal<string | null>(null);
}

async function dung(init?: (h: Host) => void) {
  const fixture = TestBed.createComponent(Host);
  init?.(fixture.componentInstance);
  fixture.detectChanges();
  await fixture.whenStable();
  const el: HTMLElement = fixture.nativeElement;
  const hangTuan = () => [...el.querySelectorAll<HTMLElement>('tbody th[data-week]')];
  return { fixture, host: fixture.componentInstance, el, hangTuan };
}

describe('CoreCalendar — cột số tuần, ô ngày đổi nền tức thì', () => {
  it('mặc định có cột số tuần: mỗi hàng một rowheader "Tuần <n>" theo ISO 8601, đứng trước bảy ô ngày', async () => {
    const { el, hangTuan } = await dung();
    const o = hangTuan();
    expect(o.map((x) => x.textContent!.trim())).toEqual(['44', '45', '46', '47', '48', '49']);
    expect(o.map((x) => x.getAttribute('aria-label'))).toEqual([
      'Tuần 44',
      'Tuần 45',
      'Tuần 46',
      'Tuần 47',
      'Tuần 48',
      'Tuần 49',
    ]);
    for (const x of o) {
      expect(x.getAttribute('role')).toBe('rowheader');
      expect(x.getAttribute('scope')).toBe('row');
      expect(x.hasAttribute('tabindex')).toBe(false);
      expect(x.parentElement!.firstElementChild).toBe(x);
      expect(x.parentElement!.querySelectorAll('td[data-date]').length).toBe(7);
    }
    const dau = el.querySelector<HTMLElement>('thead th[data-week]')!;
    expect(dau.getAttribute('scope')).toBe('col');
    expect(dau.textContent!.trim()).toBe('Tuần');
    expect(dau.querySelector('.core-visually-hidden')).not.toBeNull();
  });

  it('tuần vắt qua năm theo ISO 8601: hàng chứa 31/12/2026 (thứ Năm) là tuần 53, hàng sau là tuần 1', async () => {
    const { hangTuan } = await dung((h) => h.startAt.set('2027-01-15'));
    const so = hangTuan().map((x) => x.textContent!.trim());
    expect(so[0]).toBe('53');
    expect(so[1]).toBe('1');
  });

  it('lịch rộng thêm một ô khi có cột số tuần; ô số tuần cùng kiểu chữ hàng tên thứ', async () => {
    const { el, host, fixture } = await dung();
    const cal = el.querySelector<HTMLElement>('core-calendar')!;
    const o = el.querySelector<HTMLElement>('td[data-date="2026-11-06"]')!;
    const rongCo = cal.getBoundingClientRect().width;
    const tuan = el.querySelector<HTMLElement>('tbody th[data-week]')!;
    const thu = el.querySelector<HTMLElement>('thead th:not([data-week])')!;
    expect(getComputedStyle(tuan).fontSize).toBe(getComputedStyle(thu).fontSize);
    expect(getComputedStyle(tuan).color).toBe(getComputedStyle(thu).color);
    host.soTuan.set(false);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(el.querySelector('[data-week]')).toBeNull();
    expect(rongCo - cal.getBoundingClientRect().width).toBeCloseTo(
      o.getBoundingClientRect().width,
      0,
    );
  });

  it('nhãn "Tuần" đổi được qua labels', async () => {
    const { hangTuan } = await dung((h) => h.labels.set({ week: 'Week' }));
    expect(hangTuan()[0].getAttribute('aria-label')).toBe('Week 44');
  });

  it('phím mũi tên vẫn chỉ đi trên ô ngày, không vào ô số tuần', async () => {
    const { el, fixture } = await dung((h) => h.value.set('2026-11-02'));
    const active = () => el.querySelector<HTMLElement>('.core-calendar__cell[tabindex="0"]')!;
    expect(active().getAttribute('data-date')).toBe('2026-11-02');
    active().dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }),
    );
    fixture.detectChanges();
    await fixture.whenStable();
    expect(active().getAttribute('data-date')).toBe('2026-11-01');
    expect(active().tagName).toBe('TD');
  });

  it('ô ngày không có chuyển động nền (đổi nền tức thì khi rê chuột)', async () => {
    const { el } = await dung();
    const ngay = el.querySelector<HTMLElement>('td[data-date="2026-11-18"] .core-calendar__day')!;
    const s = getComputedStyle(ngay);
    expect(s.transitionProperty === 'all' && s.transitionDuration === '0s').toBe(true);
  });
});
