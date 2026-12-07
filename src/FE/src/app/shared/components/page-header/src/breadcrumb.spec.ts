import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { BreadcrumbHarness } from '../page-header.harness';
import { CoreBreadcrumb, CoreBreadcrumbItem } from './breadcrumb';
import { provideDichGia } from './dich.testing';
import { giaTriToken } from '../../../../core/theme/do-token.testing';

@Component({ template: '' })
class Blank {}

const frames = () =>
  new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())));

@Component({
  imports: [CoreBreadcrumb],
  template: `<div [style.inline-size.px]="width()">
    <core-breadcrumb [items]="crumbs" (navigate)="navigated.push($event)" />
  </div>`,
})
class TrailHost {
  readonly width = signal(1200);
  readonly navigated: CoreBreadcrumbItem[] = [];
  readonly crumbs: CoreBreadcrumbItem[] = [
    { label: 'Thiết lập hệ thống', link: '/thiet-lap' },
    { label: 'Quản trị người dùng', link: '/quan-tri' },
    { label: 'Danh sách tài khoản', navigable: true },
    { label: 'Nguyễn Văn An', link: '/quan-tri/an' },
    { label: 'Lịch sử đăng nhập' },
  ];
}

describe('CoreBreadcrumb', () => {
  async function setup() {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', component: Blank }]), provideDichGia()],
    });
    const fixture = TestBed.createComponent(TrailHost);
    fixture.detectChanges();
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const settle = async () => {
      await frames();
      fixture.detectChanges();
      await fixture.whenStable();
    };
    await settle();
    const shown = () =>
      [...el.querySelectorAll<HTMLElement>('.core-breadcrumb__item')]
        .filter((li) => !li.hasAttribute('data-collapsed'))
        .map((li) => li.textContent!.replace('/', '').trim());
    const more = () => el.querySelector<HTMLElement>('.core-breadcrumb__more');
    return { fixture, host: fixture.componentInstance, el, settle, shown, more };
  }

  it('names its landmark from the key chung.duongDan.nhan; an ordered list; the current page is not a link', async () => {
    const { el } = await setup();
    const nav = el.querySelector('nav')!;
    expect(nav.getAttribute('aria-label')).toBe('Đường dẫn trang');
    expect(nav.querySelector('ol')).not.toBeNull();
    const current = el.querySelector('[aria-current="page"]')!;
    expect(current.textContent).toBe('Lịch sử đăng nhập');
    expect(current.closest('a, button')).toBeNull();
  });

  it('a navigable item emits navigate with the item; a router link does not', async () => {
    const { host, el } = await setup();
    const items = [...el.querySelectorAll<HTMLElement>('.core-breadcrumb__item')];
    items[2].querySelector('button')!.click();
    expect(host.navigated).toEqual([{ label: 'Danh sách tài khoản', navigable: true }]);
    items[1]
      .querySelector('a')!
      .dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    expect(host.navigated).toHaveLength(1);
  });

  it('fits: every item on one line, no drop-down', async () => {
    const { shown, more } = await setup();
    expect(shown()).toHaveLength(5);
    expect(more()).toBeNull();
  });

  it('too narrow: the first items go into a drop-down; the parent and the current page stay; one line', async () => {
    const { host, el, settle, shown, more } = await setup();
    host.width.set(320);
    await settle();
    expect(more()).not.toBeNull();
    expect(shown().slice(-2)).toEqual(['Nguyễn Văn An', 'Lịch sử đăng nhập']);
    expect(shown().length).toBeLessThan(5);
    const button = more()!.querySelector('button')!;
    expect(button.getAttribute('aria-label')).toBe('Thêm');
    expect(button.getAttribute('aria-haspopup')).toBe('menu');
    const list = el.querySelector<HTMLElement>('.core-breadcrumb__list')!;
    expect(list.scrollHeight).toBeLessThanOrEqual(list.clientHeight + 1);
  });

  it('the drop-down lists the hidden items nearest first, as real links or buttons', async () => {
    const { host, el, settle, more } = await setup();
    host.width.set(320);
    await settle();
    more()!.querySelector('button')!.click();
    await settle();
    const hidden = el.querySelectorAll('.core-breadcrumb__item[data-collapsed]').length;
    const items = [
      ...document.querySelectorAll<HTMLElement>('.core-breadcrumb__menu [role="menuitem"]'),
    ];
    expect(items.map((m) => m.textContent!.trim())).toEqual(
      host.crumbs
        .slice(0, hidden)
        .map((c) => c.label)
        .reverse(),
    );
    expect(items.at(-1)!.getAttribute('href')).toBe('/thiet-lap');
  });

  it('wider again: the hidden items come back', async () => {
    const { host, settle, shown, more } = await setup();
    host.width.set(320);
    await settle();
    host.width.set(1200);
    await settle();
    expect(shown()).toHaveLength(5);
    expect(more()).toBeNull();
  });

  it('look: link colour, current page and separators subtle; link hover underlines; link keeps a 24px target', async () => {
    const { el } = await setup();
    const link = el.querySelector<HTMLElement>('.core-breadcrumb__link')!;
    expect(getComputedStyle(link).color).toBe(giaTriToken('color', '--core-color-text-link'));
    expect(getComputedStyle(el.querySelector('.core-breadcrumb__current')!).color).toBe(
      giaTriToken('color', '--core-color-text-subtle'),
    );
    expect(getComputedStyle(el.querySelector('.core-breadcrumb__sep')!).color).toBe(
      giaTriToken('color', '--core-color-text-subtle'),
    );
    expect(link.getBoundingClientRect().height).toBeGreaterThanOrEqual(24);
  });

  it('harness reads the items, the current one and the landmark name', async () => {
    const { fixture } = await setup();
    const trail = await TestbedHarnessEnvironment.loader(fixture).getHarness(BreadcrumbHarness);
    const items = await trail.getItems();
    expect(items).toHaveLength(5);
    expect(await items[4].isCurrent()).toBe(true);
    expect(await items[0].isCurrent()).toBe(false);
    expect(await trail.getLabelText()).toBe('Đường dẫn trang');
    expect(await trail.getOverflow()).toBeNull();
  });
});

@Component({
  imports: [CoreBreadcrumb],
  template: `<div [style.inline-size.px]="width()"><core-breadcrumb [items]="crumbs" /></div>`,
})
class QueryHost {
  readonly width = signal(1200);
  readonly crumbs: CoreBreadcrumbItem[] = [
    // A detail page opened from a filtered list: its parent goes back to that list, query and all.
    { label: 'Người dùng', link: '/nguoi-dung', queryParamsHandling: 'preserve' },
    { label: 'Quản trị hệ thống', link: '/quan-tri' },
    { label: 'Hồ sơ', link: '/ho-so' },
    { label: 'Nguyễn Văn An' },
  ];
}

describe('CoreBreadcrumb — queryParamsHandling of an item', () => {
  const LIST = '/nguoi-dung?searchText=an&status=locked';

  async function setup() {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', component: Blank }]), provideDichGia()],
    });
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/nguoi-dung/1?searchText=an&status=locked');
    const fixture = TestBed.createComponent(QueryHost);
    const el: HTMLElement = fixture.nativeElement;
    const settle = async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      await frames();
      fixture.detectChanges();
      await fixture.whenStable();
    };
    await settle();
    return { fixture, host: fixture.componentInstance, el, router, settle };
  }

  it('preserve: the parent link keeps the query of the list, and following it goes back to the filtered list', async () => {
    const { el, router, settle } = await setup();
    const links = [...el.querySelectorAll<HTMLAnchorElement>('.core-breadcrumb__item a')];
    expect(links[0].getAttribute('href')).toBe(LIST);
    expect(links[1].getAttribute('href')).toBe('/quan-tri');
    links[0].click();
    await settle();
    expect(router.url).toBe(LIST);
  });

  it('preserve: an item moved into the drop-down keeps the query too', async () => {
    const { host, el, settle } = await setup();
    host.width.set(200);
    await settle();
    el.querySelector<HTMLElement>('.core-breadcrumb__more button')!.click();
    await settle();
    const item = [...document.querySelectorAll<HTMLAnchorElement>('.core-breadcrumb__menu a')].find(
      (a) => a.textContent!.trim() === 'Người dùng',
    )!;
    expect(item.getAttribute('href')).toBe(LIST);
  });
});
