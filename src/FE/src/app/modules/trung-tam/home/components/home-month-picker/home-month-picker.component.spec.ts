import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { HomeMonthPickerComponent } from './home-month-picker.component';

class DichGia extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({
      trungTam: {
        trangChu: {
          month: {
            label: 'Chọn tháng',
            prev: 'Tháng trước',
            next: 'Tháng sau',
            current: 'Tháng {{thang}}',
          },
        },
      },
    });
  }
}

@Component({
  imports: [HomeMonthPickerComponent],
  template: `<app-home-month-picker
    [monthText]="monthText()"
    [canPrev]="canPrev()"
    [canNext]="canNext()"
    (prev)="prev()"
    (next)="next()"
  />`,
})
class Host {
  readonly monthText = signal('11/2026');
  readonly canPrev = signal(true);
  readonly canNext = signal(false);
  readonly prev = vi.fn();
  readonly next = vi.fn();
}

describe('HomeMonthPickerComponent — chọn tháng lùi tiến (TC-US-02, Screens/43)', () => {
  async function dung() {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(DichGia),
        }),
      ],
    });
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    return {
      fixture,
      host: fixture.componentInstance,
      nhom: root.querySelector<HTMLElement>('[role="group"]')!,
      nutTruoc: root.querySelector<HTMLButtonElement>('button[aria-label="Tháng trước"]')!,
      nutSau: root.querySelector<HTMLButtonElement>('button[aria-label="Tháng sau"]')!,
      nhan: root.querySelector<HTMLElement>('.home-month__label')!,
    };
  }

  it('một nhóm có tên, hai nút có tên, một nhãn chữ "Tháng MM/yyyy" không bấm được', async () => {
    const { nhom, nutTruoc, nutSau, nhan } = await dung();
    expect(nhom.getAttribute('aria-label')).toBe('Chọn tháng');
    expect(nutTruoc).toBeTruthy();
    expect(nutSau).toBeTruthy();
    expect(nhan.textContent!.trim()).toBe('Tháng 11/2026');
    expect(nhan.closest('button')).toBeNull();
  });

  it('vô hiệu bằng aria-disabled chứ không thuộc tính disabled — nút vẫn nhận focus (Cần chốt 8a)', async () => {
    const { nutTruoc, nutSau } = await dung();
    expect(nutTruoc.hasAttribute('aria-disabled')).toBe(false);
    expect(nutSau.getAttribute('aria-disabled')).toBe('true');
    expect(nutSau.hasAttribute('disabled')).toBe(false);
  });

  it('bấm nút còn bấm được thì phát sự kiện; bấm nút đã tới biên thì KHÔNG phát (TC-AC-02.4)', async () => {
    const { host, nutTruoc, nutSau } = await dung();
    nutTruoc.click();
    expect(host.prev).toHaveBeenCalledTimes(1);
    nutSau.click();
    expect(host.next).not.toHaveBeenCalled();
  });

  it('ở tháng cũ nhất thì "Tháng trước" không phát (TC-AC-02.3), "Tháng sau" bấm được', async () => {
    const { fixture, host, nutTruoc, nutSau } = await dung();
    host.canPrev.set(false);
    host.canNext.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    nutTruoc.click();
    expect(host.prev).not.toHaveBeenCalled();
    expect(nutTruoc.getAttribute('aria-disabled')).toBe('true');
    nutSau.click();
    expect(host.next).toHaveBeenCalledTimes(1);
  });

  it('nút đang giữ focus thành không bấm được thì focus chuyển sang nút còn lại, không rơi ra body', async () => {
    const { fixture, host, nutTruoc, nutSau } = await dung();
    host.canNext.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    nutTruoc.focus();
    expect(document.activeElement).toBe(nutTruoc);

    host.canPrev.set(false);
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();

    expect(document.activeElement).toBe(nutSau);
    fixture.nativeElement.remove();
  });
});
