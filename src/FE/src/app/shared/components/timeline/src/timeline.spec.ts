import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';
import { TimelineHarness } from '../timeline.harness';
import { CoreIcon } from '../../icon/public-api';
import { CoreTimeline, CoreTimelineItem } from './timeline';

class TranslateLoaderGia extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({ chung: { dongThoiGian: { boQua: 'Bỏ qua:' } } });
  }
}

beforeEach(() => {
  TestBed.configureTestingModule({
    providers: [
      provideTranslateService({
        lang: 'vi',
        fallbackLang: 'vi',
        loader: provideTranslateLoader(TranslateLoaderGia),
      }),
    ],
  });
});

@Component({
  imports: [CoreTimeline, CoreTimelineItem],
  template: `
    <core-timeline aria-label="Đường đi của đơn nghỉ phép">
      <core-timeline-item
        title="Lê Minh Anh gửi đơn"
        time="08:15 · 14/10/2026"
        dateTime="2026-10-14T08:15:00+07:00"
        icon="paper-plane"
        tone="brand"
      />
      <core-timeline-item title="Bước 1 · Trưởng phòng Kế toán" tone="success" />
      <core-timeline-item
        title="Bước 2 · Giám đốc khối"
        time="Chỉ áp dụng khi số ngày nghỉ > 3"
        tone="warning"
        [skipped]="skipped()"
        >Đơn này: 2 ngày</core-timeline-item
      >
      <core-timeline-item title="Bước 3 · Phòng Nhân sự" icon="less" skipped />
    </core-timeline>
  `,
})
class Host {
  readonly skipped = signal(true);
}

describe('CoreTimeline', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const items = [...el.querySelectorAll<HTMLElement>('core-timeline-item')];
    /** Name of the icon in the marker of item `i`, read from the CoreIcon instance. */
    const markerIcon = (i: number) =>
      fixture.debugElement
        .queryAll(By.directive(CoreIcon))
        .find((d) => items[i].contains(d.nativeElement))
        ?.componentInstance.name() as string | undefined;
    return { fixture, el, items, markerIcon };
  }

  it('is a list of list items with a decorative marker', () => {
    const { el, items } = setup();
    expect(el.querySelector('core-timeline')!.getAttribute('role')).toBe('list');
    expect(items).toHaveLength(4);
    for (const item of items) {
      expect(item.getAttribute('role')).toBe('listitem');
      expect(item.querySelector('.core-timeline__marker')!.getAttribute('aria-hidden')).toBe(
        'true',
      );
    }
    expect(items[0].dataset['tone']).toBe('brand');
    expect(items[0].hasAttribute('data-skipped')).toBe(false);
    expect(items[0].querySelector('.core-timeline__title')!.textContent!.trim()).toBe(
      'Lê Minh Anh gửi đơn',
    );
    // No time → no time line.
    expect(items[1].querySelector('.core-timeline__time')).toBeNull();
    // No icon → empty marker.
    expect(items[1].querySelector('.core-timeline__marker core-icon')).toBeNull();
  });

  it('a skipped step says so in text before its title (the marker is aria-hidden)', () => {
    const { items } = setup();
    const skipped = items[2];
    expect(skipped.hasAttribute('data-skipped')).toBe(true);
    const title = skipped.querySelector('.core-timeline__title')!;
    const hidden = title.querySelector('.core-timeline__skipped')!;
    expect(hidden.textContent).toBe('Bỏ qua: ');
    expect(title.textContent).toBe('Bỏ qua: Bước 2 · Giám đốc khối');
    expect(skipped.querySelector('.core-timeline__time')!.textContent!.trim()).toBe(
      'Chỉ áp dụng khi số ngày nghỉ > 3',
    );
    // Steps that are not skipped carry no extra text.
    expect(items[1].querySelector('.core-timeline__title .core-timeline__skipped')).toBeNull();
  });

  it('a skipped step gets the skip icon unless one is given', () => {
    const { items, markerIcon } = setup();
    expect(markerIcon(0)).toBe('paper-plane');
    expect(markerIcon(2)).toBe('media-forward');
    expect(markerIcon(3)).toBe('less');
    expect(items[3].hasAttribute('data-skipped')).toBe(true);
  });

  it('turns skipped off again', async () => {
    const { fixture, items } = setup();
    fixture.componentInstance.skipped.set(false);
    await fixture.whenStable();
    expect(items[2].hasAttribute('data-skipped')).toBe(false);
    expect(items[2].dataset['tone']).toBe('warning');
    expect(items[2].querySelector('.core-timeline__title .core-timeline__skipped')).toBeNull();
    expect(items[2].querySelector('.core-timeline__marker core-icon')).toBeNull();
  });

  it('marker ring uses the control border width; a skipped marker is dashed; the last item has no connector', () => {
    const { items } = setup();
    const ring = (i: number) => getComputedStyle(items[i].querySelector('.core-timeline__marker')!);
    const probe = document.createElement('span');
    probe.style.border = 'var(--core-border-width-control) solid';
    document.body.append(probe);
    expect(ring(0).borderTopWidth).toBe(getComputedStyle(probe).borderTopWidth);
    probe.remove();
    expect(ring(0).borderTopStyle).toBe('solid');
    expect(ring(2).borderTopStyle).toBe('dashed');
    expect(getComputedStyle(items[0], '::before').content).not.toBe('none');
    expect(getComputedStyle(items[3], '::before').content).toBe('none');
  });

  it('time is wrapped in <time datetime> only when a machine value is given; harness reads the item', async () => {
    const fixture = TestBed.createComponent(Host);
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const items = await (await loader.getHarness(TimelineHarness)).getItems();
    expect(await items[0].getDateTime()).toBe('2026-10-14T08:15:00+07:00');
    expect(await items[0].getTime()).toBe('08:15 · 14/10/2026');
    expect(await items[2].getDateTime()).toBeNull();
    expect(await items[2].getTitle()).toBe('Bỏ qua: Bước 2 · Giám đốc khối');
    expect(await items[2].isSkipped()).toBe(true);
    expect(await items[2].getBodyText()).toBe('Đơn này: 2 ngày');
    expect(await items[1].getTone()).toBe('success');
  });
});
