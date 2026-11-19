// Ca khối chú giải của Calendar (Design/Components/Calendar.md, mục Kích thước): bật legend thì luôn có khối cao cố định,
// nên đổi tháng hay đổi mức xem không đổi chiều cao lịch. Đo trên Chromium thật.
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { CoreCalendar, type CoreCalendarSpecialDay } from './calendar';

const NGAY_DAC_BIET: CoreCalendarSpecialDay[] = [
  { date: '2026-09-02', kind: 'holiday', label: 'Quốc khánh' },
  { date: '2026-09-03', kind: 'event', label: 'Họp' },
];

@Component({
  imports: [CoreCalendar],
  template: `<core-calendar
    today="2026-11-06"
    [startAt]="startAt()"
    [specialDays]="ngayDacBiet()"
    [legend]="legend()"
  />`,
})
class Host {
  readonly ngayDacBiet = signal<CoreCalendarSpecialDay[]>(NGAY_DAC_BIET);
  readonly startAt = signal<string | null>('2026-09-10');
  readonly legend = signal(true);
}

async function dung() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  await fixture.whenStable();
  const el: HTMLElement = fixture.nativeElement;
  const cao = () =>
    (el.querySelector('core-calendar') as HTMLElement).getBoundingClientRect().height;
  const doi = async (f: (h: Host) => void) => {
    f(fixture.componentInstance);
    fixture.detectChanges();
    await fixture.whenStable();
  };
  return { el, cao, doi };
}

describe('CoreCalendar — khối chú giải giữ chỗ cố định', () => {
  it('không có ngày đặc biệt vẫn có khối chú giải rỗng, cao bằng khi có ngày đặc biệt', async () => {
    const { el, cao, doi } = await dung();
    const coNgay = cao();
    expect(el.querySelector('.core-calendar__legend')!.textContent).toContain('Quốc khánh');
    await doi((h) => h.ngayDacBiet.set([]));
    expect(el.querySelector('.core-calendar__legend')).not.toBeNull();
    expect(el.querySelector('.core-calendar__legend')!.textContent!.trim()).toBe('');
    expect(cao()).toBeCloseTo(coNgay, 0);
  });

  it('đổi mức xem (ngày → tháng) không đổi chiều cao lịch', async () => {
    const { el, cao } = await dung();
    const ngay = cao();
    el.querySelector<HTMLButtonElement>('.core-calendar__title')!.click();
    await new Promise((r) => setTimeout(r));
    expect(el.querySelector('core-calendar')!.getAttribute('data-level')).toBe('month');
    expect(cao()).toBeCloseTo(ngay, 0);
  });

  it('tắt legend thì không có khối', async () => {
    const { el, doi } = await dung();
    await doi((h) => h.legend.set(false));
    expect(el.querySelector('.core-calendar__legend')).toBeNull();
  });
});
