import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';

import type { CoreNavItem } from './nav-item';
import { CoreSidenav } from './sidenav.component';

@Component({ template: '' })
class Blank {}

@Component({
  imports: [CoreSidenav],
  template: `<core-sidenav
    label="Điều hướng chính"
    [items]="items"
    [activeRoute]="route()"
    [(collapsed)]="collapsed"
  />`,
})
class Host {
  readonly collapsed = signal(false);
  readonly route = signal('/tong-quan');
  readonly items: CoreNavItem[] = [
    { label: 'Tổng quan', icon: 'home', link: '/tong-quan', exact: true },
    { label: 'Phê duyệt', icon: 'account', link: '/phe-duyet', badge: 12 },
    {
      label: 'Nhân sự',
      icon: 'group',
      children: [
        { label: 'Hồ sơ', heading: true },
        { label: 'Danh sách nhân viên', link: '/nhan-su/danh-sach' },
        { label: 'Hợp đồng', link: '/nhan-su/hop-dong' },
      ],
    },
    { label: 'Thiết lập', heading: true },
    {
      label: 'Danh mục',
      icon: 'database',
      badge: 2,
      children: [{ label: 'Chức danh', link: '/danh-muc/chuc-danh' }],
    },
    {
      label: 'Tiền lương',
      icon: 'wallet',
      disabled: true,
      hint: 'Bạn chưa có quyền xem bảng lương',
    },
  ];
}

/**
 * Design/Components/AppShell.md §`SidenavComponent`, §Accessibility, §Bản đồ phím. Ca của bản NXT (sidenav.spec.ts của
 * bản chụp) chuyển sang hình mới: nút thu gọn rời dải lên thanh đầu (ca ở app-shell.component.spec.ts); nhóm là
 * `treeitem` mở/đóng thay nút disclosure; dải icon là `menubar` dọc với vạch ngăn `separator`.
 */
describe('CoreSidenav', () => {
  async function setup(route = '/tong-quan') {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService(),
        provideRouter([{ path: '**', component: Blank }]),
      ],
    });
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.route.set(route);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const muc = (ten: string) =>
      [...el.querySelectorAll<HTMLElement>('[role="treeitem"], [role="menuitemradio"]')].find((m) =>
        m.querySelector('.core-sidenav__label')!.textContent!.trim().startsWith(ten),
      )!;
    const on = async () => {
      fixture.detectChanges();
      await fixture.whenStable();
    };
    const phim = async (key: string) => {
      (document.activeElement as HTMLElement).dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
      );
      await on();
    };
    return { fixture, host: fixture.componentInstance, el, muc, on, phim, don: () => el.remove() };
  }

  it('là landmark <nav> có tên; dải đầy đủ là cây role="tree" cùng tên', async () => {
    const { el, don } = await setup();
    expect(el.querySelector('nav')!.getAttribute('aria-label')).toBe('Điều hướng chính');
    const cay = el.querySelector('[role="tree"]')!;
    expect(cay.getAttribute('aria-label')).toBe('Điều hướng chính');
    expect(el.querySelector('nav [role="tree"]')).toBe(cay);
    don();
  });

  it('thu gọn thành dải icon và trở lại (collapsed hai chiều); nhãn còn trong DOM làm tên truy cập', async () => {
    const { host, el, on, don } = await setup();
    host.collapsed.set(true);
    await on();
    expect(el.querySelector('core-sidenav')!.hasAttribute('data-rail')).toBe(true);
    const menubar = el.querySelector('[role="menubar"]')!;
    expect(menubar.getAttribute('aria-orientation')).toBe('vertical');
    expect(el.querySelector('a[href="/tong-quan"]')!.textContent).toContain('Tổng quan');
    host.collapsed.set(false);
    await on();
    expect(el.querySelector('core-sidenav')!.hasAttribute('data-rail')).toBe(false);
    expect(el.querySelector('[role="tree"]')).not.toBeNull();
    don();
  });

  it('nhóm là treeitem mở/đóng điều khiển role="group" của nó; bấm hay Enter thì đảo, không điều hướng', async () => {
    const { el, muc, on, don } = await setup();
    const nhom = muc('Danh mục');
    expect(nhom.tagName).toBe('DIV');
    expect(nhom.getAttribute('aria-expanded')).toBe('false');
    expect(nhom.hasAttribute('href')).toBe(false);
    const con = nhom.parentElement!.querySelector<HTMLElement>('[role="group"]')!;
    expect(con.hidden).toBe(true);
    nhom.click();
    await on();
    expect(nhom.getAttribute('aria-expanded')).toBe('true');
    expect(con.hidden).toBe(false);
    nhom.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await on();
    expect(nhom.getAttribute('aria-expanded')).toBe('false');
    expect(el.querySelector('a[href="/danh-muc/chuc-danh"]')!.closest('[role="group"]')).toBe(con);
    don();
  });

  it('tự mở nhóm chứa trang hiện tại; đúng MỘT mục aria-current="page", mục đó aria-selected; tiêu đề con vẫn hiện', async () => {
    const { el, muc, don } = await setup('/nhan-su/hop-dong/5');
    expect(muc('Nhân sự').getAttribute('aria-expanded')).toBe('true');
    const hienTai = el.querySelectorAll('[aria-current="page"]');
    expect(hienTai.length).toBe(1);
    expect(hienTai[0].getAttribute('href')).toBe('/nhan-su/hop-dong');
    expect(hienTai[0].getAttribute('aria-selected')).toBe('true');
    expect(hienTai[0].classList.contains('is-active')).toBe(true);
    expect(el.querySelector('a[href="/tong-quan"]')!.getAttribute('aria-selected')).toBe('false');
    expect(el.querySelector('.core-sidenav__heading')!.textContent).toContain('Hồ sơ');
    don();
  });

  it('nhóm đóng chứa mục đang chọn mang hình chọn (has-active)', async () => {
    const { muc, on, don } = await setup('/nhan-su/hop-dong');
    const nhom = muc('Nhân sự');
    expect(nhom.classList.contains('has-active')).toBe(false);
    nhom.click();
    await on();
    expect(nhom.classList.contains('has-active')).toBe(true);
    don();
  });

  it('mục disabled: treeitem aria-disabled, không href, tới được bằng phím mũi tên', async () => {
    const { muc, phim, don } = await setup();
    const mucKhoa = muc('Tiền lương');
    expect(mucKhoa.getAttribute('role')).toBe('treeitem');
    expect(mucKhoa.getAttribute('aria-disabled')).toBe('true');
    expect(mucKhoa.hasAttribute('href')).toBe(false);
    muc('Danh mục').focus();
    await phim('ArrowDown');
    expect(document.activeElement).toBe(mucKhoa);
    don();
  });

  it('một điểm dừng Tab: mục đang chọn tabindex 0, mọi mục khác -1', async () => {
    const { el, don } = await setup('/phe-duyet');
    const dung = [...el.querySelectorAll<HTMLElement>('[role="treeitem"]')].filter(
      (m) => m.tabIndex === 0,
    );
    expect(dung.length).toBe(1);
    expect(dung[0].getAttribute('href')).toBe('/phe-duyet');
    don();
  });

  it('↑ ↓ Home End đi giữa mục đang hiện, không vòng; → mở nhóm, ← đóng nhóm, ← trên mục con về mục cha', async () => {
    const { el, muc, phim, don } = await setup();
    const dau = el.querySelector<HTMLElement>('a[href="/tong-quan"]')!;
    dau.focus();
    await phim('ArrowUp');
    expect(document.activeElement).toBe(dau);
    await phim('ArrowDown');
    await phim('ArrowDown');
    expect(document.activeElement).toBe(muc('Nhân sự'));
    await phim('ArrowRight');
    expect(muc('Nhân sự').getAttribute('aria-expanded')).toBe('true');
    await phim('ArrowDown');
    expect(document.activeElement!.getAttribute('href')).toBe('/nhan-su/danh-sach');
    await phim('ArrowLeft');
    expect(document.activeElement).toBe(muc('Nhân sự'));
    await phim('ArrowLeft');
    expect(muc('Nhân sự').getAttribute('aria-expanded')).toBe('false');
    await phim('End');
    expect(document.activeElement).toBe(muc('Tiền lương'));
    await phim('ArrowDown');
    expect(document.activeElement).toBe(muc('Tiền lương'));
    await phim('Home');
    expect(document.activeElement).toBe(dau);
    don();
  });

  it('huy hiệu nằm trong tên; ở dải icon nhóm thành nút mở flyout, tiêu đề thành vạch ngăn', async () => {
    const { host, el, muc, on, don } = await setup();
    expect(el.querySelector('a[href="/phe-duyet"] .core-sidenav__badge')!.textContent).toContain(
      '12',
    );
    host.collapsed.set(true);
    await on();
    const nhom = muc('Nhân sự');
    expect(nhom.tagName).toBe('BUTTON');
    expect(nhom.getAttribute('aria-haspopup')).toBe('menu');
    expect(el.querySelector('.core-sidenav__heading')).toBeNull();
    const vach = el.querySelector('.core-sidenav__vach')!;
    expect(vach.getAttribute('role')).toBe('separator');
    expect(muc('Danh mục').querySelector('.core-sidenav__badge')!.textContent).toContain('2');
    don();
  });

  it('dải icon: ↓ đi tới mục kế, không mở flyout của nút nhóm', async () => {
    const { host, muc, on, phim, don } = await setup();
    host.collapsed.set(true);
    await on();
    muc('Phê duyệt').focus();
    await phim('ArrowDown');
    expect(document.activeElement).toBe(muc('Nhân sự'));
    await phim('ArrowDown');
    expect(document.activeElement).toBe(muc('Danh mục'));
    expect(document.querySelector('.core-sidenav__flyout')).toBeNull();
    don();
  });
});
