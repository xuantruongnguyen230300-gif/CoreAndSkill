import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CoreSearch, coreFold, coreMatches } from './search';
import { giaTriToken } from '../../../../core/theme/do-token.testing';

describe('coreFold / coreMatches', () => {
  it('folds Vietnamese diacritics and case', () => {
    expect(coreFold('Nguyễn Đức Thắng')).toBe('nguyen duc thang');
  });

  it('matches every word in any field, in any order, with or without diacritics', () => {
    expect(coreMatches('ke toan tong', 'KT-TH', 'Kế toán tổng hợp')).toBe(true);
    expect(coreMatches('hợp tổng', 'Kế toán tổng hợp')).toBe(true);
    expect(coreMatches('kt-th', 'KT-TH', 'Kế toán tổng hợp')).toBe(true);
    expect(coreMatches('ke toan thue', 'KT-TH', 'Kế toán tổng hợp')).toBe(false);
    expect(coreMatches('   ', 'bất kỳ')).toBe(true);
    expect(coreMatches('12', 'Nhân viên', 12, null)).toBe(true);
  });
});

@Component({
  imports: [CoreSearch],
  template: `
    <div tabindex="-1" (keydown)="outerKeys = outerKeys + 1">
      <core-search
        label="Tìm chức danh"
        placeholder="Mã hoặc tên"
        [debounce]="debounce()"
        [(value)]="query"
        (submitted)="submitted = $event"
      />
    </div>
  `,
})
class Host {
  readonly query = signal('');
  readonly debounce = signal(0);
  submitted = '';
  outerKeys = 0;
}

describe('CoreSearch', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const input = el.querySelector('input')!;
    const type = async (text: string) => {
      input.value = text;
      input.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    };
    const key = async (k: string) => {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
      await fixture.whenStable();
    };
    return { fixture, host: fixture.componentInstance, el, input, type, key };
  }

  it('is a labelled native search box', () => {
    const { el, input } = setup();
    expect(input.type).toBe('search');
    expect(el.querySelector('label')!.htmlFor).toBe(input.id);
    expect(el.querySelector('label')!.textContent).toContain('Tìm chức danh');
    expect(input.placeholder).toBe('Mã hoặc tên');
  });

  it('updates the value as you type and shows a clear button that is not a Tab stop', async () => {
    const { host, el, type } = setup();
    expect(el.querySelector('.core-search__clear')).toBeNull();
    await type('ke toan');
    expect(host.query()).toBe('ke toan');
    const clear = el.querySelector<HTMLButtonElement>('.core-search__clear')!;
    expect(clear.getAttribute('aria-label')).toBe('chung.timKiem.xoa');
    expect(clear.tabIndex).toBe(-1);
    clear.click();
    await new Promise((r) => setTimeout(r));
    expect(host.query()).toBe('');
  });

  it('kính lúp là icon trang trí đứng ĐẦU ô, TRƯỚC ô nhập, không là nút; không còn nút tìm; Enter chốt ngay và phát submitted', async () => {
    const { fixture, host, el, input, type, key } = setup();
    host.debounce.set(200);
    await fixture.whenStable();
    const bieuTuong = el.querySelector<HTMLElement>('.core-search__control > .core-search__icon')!;
    expect(bieuTuong.closest('button')).toBeNull();
    expect(bieuTuong.querySelector('[aria-hidden="true"]')).not.toBeNull();
    expect(
      bieuTuong.compareDocumentPosition(input) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(el.querySelector('.core-search__submit')).toBeNull();
    await type('kho');
    expect(host.query()).toBe('');
    await key('Enter');
    expect(host.query()).toBe('kho');
    expect(host.submitted).toBe('kho');
  });

  it('khung tự đủ: nền --core-search-bg, viền 1px trong suốt, không bóng; focus đổi nền + viền + quầng nhạt (không outline), kích thước không đổi', async () => {
    // Mọi hình của ô đến từ `search.css`.
    const { el, input } = setup();
    const khung = el.querySelector<HTMLElement>('.core-search__control')!;
    const truoc = khung.getBoundingClientRect();
    const mac = getComputedStyle(khung);
    expect(mac.borderTopWidth).toBe('1px');
    expect(mac.borderTopColor).toBe('rgba(0, 0, 0, 0)');
    expect(mac.boxShadow).toBe('none');
    const nenMacDinh = mac.backgroundColor;
    expect(nenMacDinh).not.toBe('rgba(0, 0, 0, 0)');
    input.focus();
    const sau = getComputedStyle(khung);
    expect(sau.backgroundColor).not.toBe(nenMacDinh);
    expect(sau.borderTopColor).not.toBe('rgba(0, 0, 0, 0)');
    expect(sau.outlineStyle).toBe('none');
    expect(sau.boxShadow).toContain(giaTriToken('color', '--core-color-border-input-focus-halo'));
    const r = khung.getBoundingClientRect();
    expect([r.width, r.height]).toEqual([truoc.width, truoc.height]);
  });

  it('Escape clears and is consumed; on an empty box it passes through (e.g. to close a drawer)', async () => {
    const { host, input, type, key } = setup();
    await type('ke toan');
    await key('Escape');
    expect(host.query()).toBe('');
    expect(input.value).toBe('');
    expect(host.outerKeys).toBe(0);
    await key('Escape');
    expect(host.outerKeys).toBe(1);
  });

  it('follows the value when it is cleared from outside', async () => {
    const { fixture, host, input, type } = setup();
    await type('lap trinh');
    host.query.set('');
    await fixture.whenStable();
    expect(input.value).toBe('');
  });

  it('debounces, and Enter commits immediately and emits submitted', async () => {
    const { fixture, host, type, key } = setup();
    host.debounce.set(200);
    await fixture.whenStable();
    await type('kho');
    expect(host.query()).toBe('');
    await key('Enter');
    expect(host.query()).toBe('kho');
    expect(host.submitted).toBe('kho');
  });
});

@Component({
  imports: [CoreSearch],
  template: `<core-search label="Tìm" [maxLength]="max()" [(value)]="query" />`,
})
class MaxLengthHost {
  readonly max = signal<number | null>(200);
  readonly query = signal('');
}

describe('CoreSearch maxLength', () => {
  it('at most 200 characters by default; null lifts the limit', async () => {
    const fixture = TestBed.createComponent(MaxLengthHost);
    fixture.detectChanges();
    await fixture.whenStable();
    const input = (fixture.nativeElement as HTMLElement).querySelector('input')!;
    expect(input.maxLength).toBe(200);
    fixture.componentInstance.max.set(null);
    fixture.detectChanges();
    expect(input.hasAttribute('maxlength')).toBe(false);
  });

  it('a longer value set from outside (URL) is not cut', async () => {
    const fixture = TestBed.createComponent(MaxLengthHost);
    const long = 'a'.repeat(250);
    fixture.componentInstance.query.set(long);
    fixture.detectChanges();
    await fixture.whenStable();
    const input = (fixture.nativeElement as HTMLElement).querySelector('input')!;
    expect(input.value).toBe(long);
    expect(fixture.componentInstance.query()).toBe(long);
  });
});

describe('CoreSearch debounce + outside changes', () => {
  it('a value cleared from outside during the debounce is not overwritten by the old text', async () => {
    const fixture = TestBed.createComponent(Host);
    const host = fixture.componentInstance;
    host.debounce.set(50);
    fixture.detectChanges();
    await fixture.whenStable();
    const input = (fixture.nativeElement as HTMLElement).querySelector('input')!;
    host.query.set('ke toan');
    await fixture.whenStable();
    input.value = 'ke toan tong';
    input.dispatchEvent(new Event('input'));
    host.query.set('');
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 80));
    await fixture.whenStable();
    expect(host.query()).toBe('');
    expect(input.value).toBe('');
  });
});
