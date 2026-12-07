import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';
import { giaTriToken } from '../../../../core/theme/do-token.testing';
import { CoreAlert, CoreAlertTone, CoreLiveRegion } from './alert';

// Nhãn nút đóng đi qua khoá `chung.thongBao.dong` (luật F8).
class TranslateLoaderGia extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({ chung: { thongBao: { dong: 'Đóng thông báo' } } });
  }
}

@Component({
  imports: [CoreAlert, CoreLiveRegion],
  template: `
    <div coreLiveRegion data-testid="polite">
      @if (shown()) {
        <core-alert
          [tone]="tone()"
          [title]="title()"
          [dismissible]="dismissible()"
          (dismissed)="dismissals = dismissals + 1"
        >
          Đã xoá 3 chức danh.
          <button coreAlertActions type="button">Hoàn tác</button>
        </core-alert>
      }
    </div>
    <div coreLiveRegion="assertive" data-testid="assertive"></div>
  `,
})
class Host {
  readonly shown = signal(true);
  readonly tone = signal<CoreAlertTone>('success');
  readonly title = signal<string | undefined>(undefined);
  readonly dismissible = signal(false);
  dismissals = 0;
}

describe('CoreAlert', () => {
  function setup() {
    TestBed.configureTestingModule({
      providers: [
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(TranslateLoaderGia),
        }),
      ],
    });
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    return {
      fixture,
      host: fixture.componentInstance,
      el,
      alert: () => el.querySelector<HTMLElement>('core-alert')!,
    };
  }

  it('reflects the tone and picks the icon for it', () => {
    const { fixture, host, alert } = setup();
    expect(alert().getAttribute('data-tone')).toBe('success');
    const before = alert().querySelector('.core-alert__icon')!.innerHTML;
    host.tone.set('danger');
    fixture.detectChanges();
    expect(alert().getAttribute('data-tone')).toBe('danger');
    expect(alert().querySelector('.core-alert__icon')!.innerHTML).not.toBe(before);
  });

  it('has no role of its own; the text and the actions are inside', () => {
    const { alert } = setup();
    expect(alert().hasAttribute('role')).toBe(false);
    expect(alert().querySelector('.core-alert__message')!.textContent).toContain(
      'Đã xoá 3 chức danh.',
    );
    expect(alert().querySelector('.core-alert__actions button')!.textContent).toBe('Hoàn tác');
  });

  it('shows a title without leaving a native title attribute', () => {
    const { fixture, host, alert } = setup();
    expect(alert().querySelector('.core-alert__title')).toBeNull();
    host.title.set('Chưa áp dụng được');
    fixture.detectChanges();
    expect(alert().querySelector('.core-alert__title')!.textContent).toBe('Chưa áp dụng được');
    expect(alert().hasAttribute('title')).toBe(false);
  });

  it('dismissible: a named close button emits dismissed', () => {
    const { fixture, host, alert } = setup();
    expect(alert().querySelector('button[aria-label="Đóng thông báo"]')).toBeNull();
    host.dismissible.set(true);
    fixture.detectChanges();
    alert().querySelector<HTMLButtonElement>('button[aria-label="Đóng thông báo"]')!.click();
    expect(host.dismissals).toBe(1);
  });

  it('hình: nằm trong luồng, bo --core-radius-control, viền hairline, nền nhạt theo tông, không bóng, không hoạt cảnh', () => {
    const { alert } = setup();
    const cs = getComputedStyle(alert());
    expect(cs.position).toBe('static');
    expect(cs.borderTopLeftRadius).toBe(
      giaTriToken('borderTopLeftRadius', '--core-radius-control'),
    );
    expect(cs.borderTopWidth).toBe('1px');
    expect(cs.backgroundColor).toBe(
      giaTriToken('backgroundColor', '--core-color-bg-success-subtle'),
    );
    expect(cs.boxShadow).toBe('none');
    expect(cs.animationName).toBe('none');
    expect(cs.backdropFilter).toBe('none');
    expect(getComputedStyle(alert().querySelector('.core-alert__message')!).whiteSpace).toBe(
      'pre-line',
    );
  });

  it('coreLiveRegion: status by default, alert when assertive; stays in the DOM when empty', () => {
    const { fixture, host, el } = setup();
    const polite = el.querySelector('[data-testid="polite"]')!;
    expect(polite.getAttribute('role')).toBe('status');
    expect(polite.classList).toContain('core-live-region');
    expect(el.querySelector('[data-testid="assertive"]')!.getAttribute('role')).toBe('alert');
    host.shown.set(false);
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="polite"]')).toBe(polite);
    expect(polite.querySelector('core-alert')).toBeNull();
  });
});
