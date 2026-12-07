import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { giaTriToken } from './do-token.testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  beforeEach(() => {
    localStorage.removeItem('theme');
    document.documentElement.removeAttribute('data-core-color');
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
  });

  afterEach(() => {
    localStorage.removeItem('theme');
    document.documentElement.removeAttribute('data-core-color');
  });

  it('preference() là "light" khi localStorage chưa có gì — DESIGN.md §8: mặc định là sáng', () => {
    const service = TestBed.inject(ThemeService);
    expect(service.preference()).toBe('light');
  });

  it('preference() là "light" khi localStorage chứa giá trị lạ — suy giảm êm, không vỡ màn hình', () => {
    localStorage.setItem('theme', 'khong-hop-le');
    const service = TestBed.inject(ThemeService);
    expect(service.preference()).toBe('light');
  });

  it('đọc lại đúng lựa chọn đã lưu trước đó — "dark"', () => {
    localStorage.setItem('theme', 'dark');
    const service = TestBed.inject(ThemeService);
    expect(service.preference()).toBe('dark');
  });

  it('đọc lại đúng lựa chọn đã lưu trước đó — "system"', () => {
    localStorage.setItem('theme', 'system');
    const service = TestBed.inject(ThemeService);
    expect(service.preference()).toBe('system');
  });

  it('setPreference("dark") ghi localStorage, đặt data-core-color="dark", và cập nhật signal', () => {
    const service = TestBed.inject(ThemeService);
    service.setPreference('dark');

    expect(localStorage.getItem('theme')).toBe('dark');
    expect(document.documentElement.getAttribute('data-core-color')).toBe('dark');
    expect(service.preference()).toBe('dark');
  });

  it('setPreference("light") ghi localStorage và đặt data-core-color="light"', () => {
    const service = TestBed.inject(ThemeService);
    service.setPreference('light');

    expect(localStorage.getItem('theme')).toBe('light');
    expect(document.documentElement.getAttribute('data-core-color')).toBe('light');
  });

  it('setPreference("system") ghi localStorage và đặt data-core-color="auto" — để theo hệ điều hành (ADR-0139 quyết định 11)', () => {
    const service = TestBed.inject(ThemeService);
    service.setPreference('dark'); // đặt trước để chắc chắn thuộc tính đổi giá trị
    service.setPreference('system');

    expect(localStorage.getItem('theme')).toBe('system');
    expect(document.documentElement.getAttribute('data-core-color')).toBe('auto');
    expect(service.preference()).toBe('system');
  });
});

/**
 * Dấu tắt chuyển tiếp khi đổi theme (ADR-0173 quyết định 7): `ThemeService` gắn `data-core-theme-switching` lên gốc trước khi
 * đổi `data-core-color` và gỡ sau MỘT khung; luật CSS `:root[data-core-theme-switching] * { transition: none !important }` ở
 * `styles.scss` làm phần còn lại. Đo trên Chromium thật. Ca có dấu đi cùng ca đối chứng khác đúng một điều kiện (T12 ở
 * `docs/RULES-CHUNG.md`): đổi thuộc tính trực tiếp không qua dịch vụ → có chuyển tiếp; giá trị không đổi → không dấu.
 */
describe('ThemeService — dấu tắt chuyển tiếp lúc đổi theme', () => {
  const DAU = 'data-core-theme-switching';
  const goc = document.documentElement;
  let mau: HTMLElement;

  /** Chờ đủ hai khung để bộ hẹn một khung của dịch vụ chắc chắn đã chạy. */
  const doiKhung = (): Promise<void> =>
    new Promise((xong) => requestAnimationFrame(() => requestAnimationFrame(() => xong())));

  beforeEach(() => {
    localStorage.removeItem('theme');
    goc.setAttribute('data-core-color', 'light');
    goc.removeAttribute(DAU);
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
    mau = document.createElement('div');
    mau.style.cssText =
      'inline-size: 40px; block-size: 40px; background-color: var(--core-color-bg-canvas); transition: background-color 1s linear;';
    document.body.appendChild(mau);
    void getComputedStyle(mau).backgroundColor;
  });

  afterEach(async () => {
    await doiKhung();
    mau.remove();
    goc.removeAttribute(DAU);
    goc.removeAttribute('data-core-color');
    localStorage.removeItem('theme');
  });

  it('đổi thật: dấu và thuộc tính màu cùng được đặt ngay trong lời gọi', () => {
    TestBed.inject(ThemeService).setPreference('dark');
    expect(goc.hasAttribute(DAU)).toBe(true);
    expect(goc.getAttribute('data-core-color')).toBe('dark');
  });

  it('gỡ dấu sau một khung', async () => {
    TestBed.inject(ThemeService).setPreference('dark');
    await doiKhung();
    expect(goc.hasAttribute(DAU)).toBe(false);
    expect(goc.getAttribute('data-core-color')).toBe('dark');
  });

  it('trong quãng có dấu mọi transition về none; hết dấu thì chuyển tiếp của phần tử trở lại', async () => {
    expect(getComputedStyle(mau).transitionDuration).toBe('1s');
    TestBed.inject(ThemeService).setPreference('dark');
    expect(getComputedStyle(mau).transitionDuration).toBe('0s');
    await doiKhung();
    expect(getComputedStyle(mau).transitionDuration).toBe('1s');
  });

  it('màu đổi thẳng sang giá trị mới, không có chuyển tiếp màu nào chạy', () => {
    TestBed.inject(ThemeService).setPreference('dark');
    const nen = getComputedStyle(mau).backgroundColor;
    expect(nen).toBe(giaTriToken('backgroundColor', '--core-color-bg-canvas'));
    expect(mau.getAnimations().filter((a) => a instanceof CSSTransition)).toHaveLength(0);
  });

  it('đối chứng: đổi data-core-color trực tiếp (không qua dịch vụ, không dấu) thì chuyển tiếp màu CHẠY', () => {
    goc.setAttribute('data-core-color', 'dark');
    void getComputedStyle(mau).backgroundColor;
    expect(mau.getAnimations().filter((a) => a instanceof CSSTransition).length).toBeGreaterThan(0);
  });

  it('đối chứng: đặt đúng giá trị đang áp thì KHÔNG gắn dấu (không có gì để tắt)', async () => {
    const dich = TestBed.inject(ThemeService);
    dich.setPreference('dark');
    await doiKhung();
    dich.setPreference('dark');
    expect(goc.hasAttribute(DAU)).toBe(false);
  });

  it('"system" cũng là một lần đổi thật: đặt auto kèm dấu', () => {
    TestBed.inject(ThemeService).setPreference('system');
    expect(goc.getAttribute('data-core-color')).toBe('auto');
    expect(goc.hasAttribute(DAU)).toBe(true);
  });

  it('hai lần đổi liên tiếp trong một khung: dấu vẫn còn sau lần thứ hai, gỡ đúng một khung sau lần cuối', async () => {
    const dich = TestBed.inject(ThemeService);
    dich.setPreference('dark');
    dich.setPreference('light');
    expect(goc.hasAttribute(DAU)).toBe(true);
    expect(goc.getAttribute('data-core-color')).toBe('light');
    await doiKhung();
    expect(goc.hasAttribute(DAU)).toBe(false);
  });

  it('ghi lựa chọn vào localStorage kể cả khi giá trị màu không đổi', () => {
    TestBed.inject(ThemeService).setPreference('light');
    expect(localStorage.getItem('theme')).toBe('light');
  });
});
