import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';

import { TRUY_VAN_DUOI_BP_NAV } from '../../../core/theme/diem-ngat';
import { giaTriToken } from '../../../core/theme/do-token.testing';
import { CoreAppShell } from './app-shell.component';
import type { CoreNavItem } from './nav-item';
import { coreShellStateOf } from './shell-state';
import { CoreSidenav } from './sidenav.component';
import { CoreTopbar } from './topbar.component';

@Component({ template: '' })
class Blank {}

@Component({
  imports: [CoreAppShell, CoreTopbar, CoreSidenav],
  template: `
    <core-app-shell [activeRoute]="route()">
      <core-topbar>
        <a coreTopbarStart href="/">Ứng dụng</a>
        <button coreTopbarEnd type="button">Tài khoản</button>
      </core-topbar>
      <core-sidenav [items]="items" [(collapsed)]="collapsed">
        <p coreSidenavFooter>Chân dải</p>
      </core-sidenav>
      <h1>Trang</h1>
    </core-app-shell>
  `,
})
class Host {
  readonly route = signal('/a');
  readonly collapsed = signal(false);
  readonly items: CoreNavItem[] = [
    { label: 'Trang A', icon: 'home', link: '/a' },
    { label: 'Trang B', icon: 'group', link: '/b' },
  ];
}

/**
 * Truy vấn `$bp-nav` điều khiển được: cửa sổ ca là 749px nên thật sự khớp "dưới 1100px"; ca đặt khớp hay không rồi phát
 * `change` như trình duyệt. Truy vấn khác vẫn là của trình duyệt.
 */
const MATCH_MEDIA_THAT = window.matchMedia.bind(window);
let navHep = false;
const ngheNav = new Set<(e: MediaQueryListEvent) => void>();
function matchMediaGia(truyVan: string): MediaQueryList {
  if (truyVan !== TRUY_VAN_DUOI_BP_NAV) return MATCH_MEDIA_THAT(truyVan);
  return {
    media: truyVan,
    get matches() {
      return navHep;
    },
    addEventListener: (_: string, fn: (e: MediaQueryListEvent) => void) => ngheNav.add(fn),
    removeEventListener: (_: string, fn: (e: MediaQueryListEvent) => void) => ngheNav.delete(fn),
  } as unknown as MediaQueryList;
}
function doiNav(hep: boolean): void {
  navHep = hep;
  ngheNav.forEach((fn) => fn({ matches: hep } as MediaQueryListEvent));
}

/** Design/Components/AppShell.md — §Cấu tạo, hành vi 2–4, 10, 11, 14, §Accessibility. */
describe('CoreAppShell', () => {
  beforeEach(() => {
    navHep = false;
    window.matchMedia = matchMediaGia;
  });
  afterEach(() => {
    window.matchMedia = MATCH_MEDIA_THAT;
    ngheNav.clear();
  });

  async function setup() {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService(),
        provideRouter([{ path: '**', component: Blank }]),
      ],
    });
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const on = async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      await new Promise((r) => setTimeout(r));
    };
    const menu = () => el.querySelector<HTMLButtonElement>('.core-topbar__menu')!;
    const state = () => coreShellStateOf(el.querySelector('core-sidenav')!)!;
    const main = () => el.querySelector<HTMLElement>('main')!;
    return {
      fixture,
      host: fixture.componentInstance,
      el,
      on,
      menu,
      state,
      main,
      don: () => el.remove(),
    };
  }

  it('thanh đầu phủ toàn bề rộng ở trên; dưới nó dải rồi vùng nội dung — thứ tự landmark header → nav → main', async () => {
    const { el, main, don } = await setup();
    const shell = el.querySelector<HTMLElement>('core-app-shell')!;
    const header = el.querySelector('header')!;
    const nav = el.querySelector('nav')!;
    expect(header.closest('core-topbar')).not.toBeNull();
    expect(header.compareDocumentPosition(nav) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(nav.compareDocumentPosition(main()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(Math.round(el.querySelector('core-topbar')!.getBoundingClientRect().width)).toBe(
      Math.round(shell.getBoundingClientRect().width),
    );
    expect(main().getBoundingClientRect().top).toBeGreaterThanOrEqual(
      header.getBoundingClientRect().bottom - 1,
    );
    expect(el.querySelectorAll('main').length).toBe(1);
    don();
  });

  it('thanh đầu trong suốt (--core-color-bg-header, ADR-0170): không còn nền riêng, nổi trên nền trang và khối trang trí', async () => {
    const { el, don } = await setup();
    const nen = getComputedStyle(el.querySelector('core-topbar')!).backgroundColor;
    expect(nen).toBe(giaTriToken('backgroundColor', '--core-color-bg-header'));
    expect(nen).toBe('rgba(0, 0, 0, 0)');
    expect(nen).not.toBe(giaTriToken('backgroundColor', '--core-color-bg-surface'));
    don();
  });

  it('nền khung: nền trang đặc, khối trang trí (::before) và cột thanh bên tối (::after) dưới nội dung; dải đọc trong suốt trên cột', async () => {
    const { el, don } = await setup();
    const khung = el.querySelector('core-app-shell')!;
    expect(getComputedStyle(khung).backgroundColor).toBe(
      giaTriToken('backgroundColor', '--core-color-bg-canvas'),
    );
    const trangTri = getComputedStyle(khung, '::before');
    expect(trangTri.backgroundImage).toContain('radial-gradient');
    expect(trangTri.pointerEvents).toBe('none');
    const cot = getComputedStyle(khung, '::after');
    expect(cot.backgroundColor).toBe(giaTriToken('backgroundColor', '--core-color-bg-sidebar'));
    expect(cot.backgroundImage).toContain('linear-gradient');
    expect(cot.width).toBe(giaTriToken('width', '--core-layout-sidebar-width'));
    // Có khung từ 600px: cột do khung vẽ, dải để trong suốt để cột liền từ đỉnh tới đáy.
    expect(getComputedStyle(el.querySelector('core-sidenav')!).backgroundImage).toBe('none');
    don();
  });

  it('thanh đầu: nút ☰ và thương hiệu nằm trong phần đầu rộng đúng cột thanh bên', async () => {
    const { el, don } = await setup();
    const cot = el.querySelector<HTMLElement>('.core-topbar__cot')!;
    expect(cot.contains(el.querySelector('.core-topbar__menu'))).toBe(true);
    expect(getComputedStyle(cot).width).toBe(giaTriToken('width', '--core-layout-sidebar-width'));
    don();
  });

  it('chân dải ngoài <nav>; liên kết bỏ qua đứng đầu DOM và đưa focus vào <main>', async () => {
    const { el, on, state, main, don } = await setup();
    state().autoNarrow.set(false); // chân dải không vẽ ở dải icon
    await on();
    expect(el.querySelector('[coreSidenavFooter]')!.closest('nav')).toBeNull();
    const skip = el.querySelector<HTMLAnchorElement>('.core-app-shell__skip')!;
    expect(el.querySelector('core-app-shell')!.firstElementChild).toBe(skip);
    skip.click();
    expect(document.activeElement).toBe(main());
    don();
  });

  it('từ 600px: ☰ ở thanh đầu đảo dải icon; nhãn, aria-expanded, aria-controls theo trạng thái', async () => {
    const { host, el, on, menu, state, don } = await setup();
    state().mobile.set(false);
    state().autoNarrow.set(false);
    await on();
    const nut = menu();
    expect(nut.getAttribute('aria-label')).toBe('khung.dieuHuong.thuGon');
    expect(nut.getAttribute('aria-expanded')).toBe('true');
    expect(nut.getAttribute('aria-controls')).toBe(el.querySelector('nav')!.id);
    expect(el.querySelector('core-sidenav button[aria-label]')).toBeNull();
    nut.click();
    await on();
    expect(host.collapsed()).toBe(true);
    expect(nut.getAttribute('aria-label')).toBe('khung.dieuHuong.moRong');
    expect(nut.getAttribute('aria-expanded')).toBe('false');
    nut.click();
    await on();
    expect(host.collapsed()).toBe(false);
    don();
  });

  describe('cờ doiDai (ADR-0173, vai sidebar): hoạt cảnh bề rộng dải chỉ khi người dùng bấm ☰', () => {
    it('lúc khởi động và sau khi áp lựa chọn đã lưu: không cờ, dải không mang data-doi-dai', async () => {
      const { host, el, on, state, don } = await setup();
      state().mobile.set(false);
      host.collapsed.set(true);
      await on();
      expect(state().doiDai()).toBe(false);
      expect(el.querySelector('core-sidenav')!.hasAttribute('data-doi-dai')).toBe(false);
      don();
    });

    it('bấm ☰ (từ 600px): cờ bật và dải mang data-doi-dai', async () => {
      const { el, on, menu, state, don } = await setup();
      state().mobile.set(false);
      state().autoNarrow.set(false);
      await on();
      menu().click();
      await on();
      expect(state().doiDai()).toBe(true);
      expect(el.querySelector('core-sidenav')!.hasAttribute('data-doi-dai')).toBe(true);
      don();
    });

    it('hết hoạt cảnh mờ vào core-sidenav-vao thì cờ gỡ; hoạt cảnh khác không gỡ', async () => {
      const { el, on, menu, state, don } = await setup();
      state().mobile.set(false);
      state().autoNarrow.set(false);
      await on();
      menu().click();
      await on();
      const khung = el.querySelector('core-app-shell')!;
      khung.dispatchEvent(
        new AnimationEvent('animationend', { animationName: 'khac-hoan-toan', bubbles: true }),
      );
      expect(state().doiDai()).toBe(true);
      khung.dispatchEvent(
        new AnimationEvent('animationend', { animationName: 'core-sidenav-vao', bubbles: true }),
      );
      expect(state().doiDai()).toBe(false);
      don();
    });

    it('khung đổi khổ qua $bp-nav (tự thu hẹp, rộng trở lại) lúc cờ đang bật: cờ về false, đổi tức thì', async () => {
      const { el, on, menu, state, don } = await setup();
      state().mobile.set(false);
      await on();
      menu().click();
      await on();
      expect(state().doiDai()).toBe(true);
      doiNav(true);
      await on();
      expect(state().autoNarrow()).toBe(true);
      expect(state().doiDai()).toBe(false);
      expect(el.querySelector('core-sidenav')!.hasAttribute('data-doi-dai')).toBe(false);
      menu().click();
      await on();
      expect(state().doiDai()).toBe(true);
      doiNav(false);
      await on();
      expect(state().doiDai()).toBe(false);
      don();
    });

    it('dưới 600px: ☰ mở dải phủ, KHÔNG bật cờ (dải phủ không đổi bề rộng)', async () => {
      const { on, menu, state, don } = await setup();
      state().mobile.set(true);
      await on();
      menu().click();
      await on();
      expect(state().mobileOpen()).toBe(true);
      expect(state().doiDai()).toBe(false);
      don();
    });
  });

  it('tự thu hẹp (600px tới dưới 1100px): dải về dải icon; ☰ chỉ đổi tạm, KHÔNG ghi lựa chọn đã lưu', async () => {
    const { host, el, on, menu, state, don } = await setup();
    state().mobile.set(false);
    state().autoNarrow.set(true);
    await on();
    const dai = el.querySelector('core-sidenav')!;
    expect(dai.hasAttribute('data-rail')).toBe(true);
    expect(host.collapsed()).toBe(false);
    expect(menu().getAttribute('aria-label')).toBe('khung.dieuHuong.moRong');
    menu().click();
    await on();
    expect(dai.hasAttribute('data-rail')).toBe(false);
    expect(host.collapsed()).toBe(false);
    expect(menu().getAttribute('aria-expanded')).toBe('true');
    menu().click();
    await on();
    expect(dai.hasAttribute('data-rail')).toBe(true);
    expect(host.collapsed()).toBe(false);
    don();
  });

  it('dưới $bp-nav tự thu hẹp; rộng trở lại thì áp lại lựa chọn đã lưu, bỏ ghi đè tạm', async () => {
    const { host, el, on, menu, state, don } = await setup();
    state().mobile.set(false);
    host.collapsed.set(false);
    await on();
    expect(state().autoNarrow()).toBe(false);
    doiNav(true);
    await on();
    expect(state().autoNarrow()).toBe(true);
    menu().click(); // đổi tạm: dải mở
    await on();
    expect(state().tamRail()).toBe(false);
    doiNav(false);
    await on();
    expect(state().autoNarrow()).toBe(false);
    expect(state().tamRail()).toBeNull();
    host.collapsed.set(true);
    await on();
    expect(el.querySelector('core-sidenav')!.hasAttribute('data-rail')).toBe(true);
    don();
  });

  it('dưới 600px: ☰ mở dải phủ — không hộp thoại, chỉ <main> inert; focus vào cây; Escape đóng, focus về ☰', async () => {
    const { host, el, on, menu, state, main, don } = await setup();
    host.collapsed.set(true);
    state().mobile.set(true);
    await on();
    expect(el.querySelector('core-sidenav')!.hasAttribute('data-rail')).toBe(false);
    const nut = menu();
    expect(nut.getAttribute('aria-label')).toBe('khung.dieuHuong.moDrawer');
    nut.focus();
    nut.click();
    await on();
    const vung = el.querySelector<HTMLElement>('.core-app-shell__nav')!;
    expect(vung.hasAttribute('data-open')).toBe(true);
    expect(vung.hasAttribute('role')).toBe(false);
    expect(el.querySelector('[aria-modal]')).toBeNull();
    expect(main().hasAttribute('inert')).toBe(true);
    expect(el.querySelector('header')!.closest('[inert]')).toBeNull();
    expect(nut.getAttribute('aria-expanded')).toBe('true');
    expect(nut.getAttribute('aria-label')).toBe('khung.dieuHuong.dongDrawer');
    expect(document.activeElement!.getAttribute('href')).toBe('/a');
    (document.activeElement as HTMLElement).dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    await on();
    expect(vung.hasAttribute('data-open')).toBe(false);
    expect(main().hasAttribute('inert')).toBe(false);
    expect(document.activeElement).toBe(nut);
    expect(host.collapsed()).toBe(true);
    don();
  });

  // AppShell.md *Hành vi* 4: mở dải phủ thì focus vào mục ĐANG CHỌN (aria-current), không phải mục đầu.
  it('dưới 600px: mở dải phủ khi đang ở mục B thì focus vào mục B (aria-current), không phải mục đầu', async () => {
    const { host, el, on, menu, state, don } = await setup();
    host.route.set('/b');
    state().mobile.set(true);
    await on();
    menu().click();
    await on();
    const dich = document.activeElement as HTMLElement;
    expect(dich.getAttribute('href')).toBe('/b');
    expect(dich.getAttribute('aria-current')).toBe('page');
    expect(el.querySelector('.core-app-shell__nav')!.contains(dich)).toBe(true);
    don();
  });

  it('dưới 600px: chọn một mục, hay đổi tuyến, thì dải phủ đóng', async () => {
    const { host, el, on, menu, state, don } = await setup();
    state().mobile.set(true);
    await on();
    menu().click();
    await on();
    el.querySelector<HTMLAnchorElement>('a[href="/b"]')!.click();
    await on();
    expect(state().mobileOpen()).toBe(false);
    menu().click();
    await on();
    expect(state().mobileOpen()).toBe(true);
    host.route.set('/b');
    await on();
    expect(state().mobileOpen()).toBe(false);
    don();
  });

  it('thanh đầu ngoài khung không vẽ nút ☰', async () => {
    @Component({
      imports: [CoreTopbar],
      template: `<core-topbar><span coreTopbarStart>Ứng dụng</span></core-topbar>`,
    })
    class Rieng {}
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideTranslateService()],
    });
    const fixture = TestBed.createComponent(Rieng);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('button')).toBeNull();
    expect((fixture.nativeElement as HTMLElement).querySelector('header')).not.toBeNull();
  });
});
