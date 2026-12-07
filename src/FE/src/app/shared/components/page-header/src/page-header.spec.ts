import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { giaTriToken } from '../../../../core/theme/do-token.testing';
import { BreadcrumbHarness, PageHeaderHarness } from '../page-header.harness';
import { CoreBreadcrumbItem } from './breadcrumb';
import { provideDichGia } from './dich.testing';
import { CorePageHeader } from './page-header';

@Component({ template: '' })
class Blank {}

const MO_TA =
  'Ai duyệt từng loại đơn, theo thứ tự nào, và khi nào đơn được tự động chuyển sang bước kế tiếp.';

@Component({
  imports: [CorePageHeader],
  template: `
    <div class="khung" [style.inline-size.px]="width()" style="container: core-trang / inline-size">
      <core-page-header
        [title]="title()"
        [description]="description()"
        [headingLevel]="level()"
        [loading]="loading()"
        [breadcrumb]="crumbs"
        (navigate)="navigated.push($event)"
      >
        <a corePageBack href="/ds" aria-label="Về danh sách">‹</a>
        <span corePageMeta>Phiên bản 3</span>
        <button corePageActions type="button">Huỷ</button>
        <button corePageActions type="button">Lưu</button>
        <div class="tabs">Tabs của trang</div>
      </core-page-header>
    </div>
  `,
})
class Host {
  readonly width = signal(1200);
  readonly title = signal('Nghỉ phép · Khối Vận hành');
  readonly description = signal<string | null>(MO_TA);
  readonly level = signal<1 | 2>(1);
  readonly loading = signal(false);
  readonly navigated: CoreBreadcrumbItem[] = [];
  readonly crumbs: CoreBreadcrumbItem[] = [
    { label: 'Thiết lập' },
    { label: 'Tổng quan', link: '/tong-quan' },
    { label: 'Quy trình duyệt', navigable: true },
    { label: 'Nghỉ phép · Khối Vận hành' },
  ];
  readonly header = viewChild.required(CorePageHeader);
}

describe('CorePageHeader', () => {
  async function setup() {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', component: Blank }]), provideDichGia()],
    });
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const settle = async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      await new Promise<void>((done) =>
        requestAnimationFrame(() => requestAnimationFrame(() => done())),
      );
      fixture.detectChanges();
    };
    await settle();
    return { fixture, host: fixture.componentInstance, el, settle };
  }

  it('the title is a heading outside the tab order that focusTitle() focuses; headingLevel 2 gives an h2', async () => {
    const { host, el, settle } = await setup();
    const h1 = el.querySelector('h1')!;
    expect(h1.getAttribute('tabindex')).toBe('-1');
    expect(h1.textContent).toBe('Nghỉ phép · Khối Vận hành');
    host.header().focusTitle();
    expect(document.activeElement).toBe(h1);
    host.level.set(2);
    await settle();
    expect(el.querySelector('h1')).toBeNull();
    const h2 = el.querySelector('h2')!;
    host.header().focusTitle({ preventScroll: true });
    expect(document.activeElement).toBe(h2);
  });

  it('DOM order: breadcrumb, back, title, meta, description, actions, default content', async () => {
    const { el } = await setup();
    const order = [
      'nav',
      '[corePageBack]',
      'h1',
      '[corePageMeta]',
      '.core-page-header__description',
      '.core-page-header__actions',
      '.tabs',
    ].map((s) => el.querySelector(s)!);
    for (let i = 1; i < order.length; i++) {
      expect(
        order[i - 1].compareDocumentPosition(order[i]) & Node.DOCUMENT_POSITION_FOLLOWING,
        String(i),
      ).toBeTruthy();
    }
  });

  it('no fill, border, shadow or own padding; description beside the title on one line, actions flush right', async () => {
    const { el } = await setup();
    const cs = getComputedStyle(el.querySelector('.core-page-header__body')!);
    expect(getComputedStyle(el.querySelector('core-page-header')!).display).toBe('contents');
    expect(cs.backgroundColor).toBe('rgba(0, 0, 0, 0)');
    expect(cs.borderTopWidth).toBe('0px');
    expect(cs.boxShadow).toBe('none');
    expect(cs.paddingLeft).toBe('0px');
    const title = el.querySelector('h1')!.getBoundingClientRect();
    const description = el.querySelector('.core-page-header__description')!.getBoundingClientRect();
    const actions = el.querySelector('.core-page-header__actions')!.getBoundingClientRect();
    // Same row: the description starts after the title and does not sit below it.
    expect(description.left).toBeGreaterThanOrEqual(title.right);
    expect(description.top).toBeLessThan(title.bottom);
    expect(actions.right).toBeCloseTo(el.querySelector('.khung')!.getBoundingClientRect().right, 0);
    expect(getComputedStyle(el.querySelector('.core-page-header__description')!).whiteSpace).toBe(
      'nowrap',
    );
  });

  it('title: heading-lg size and weight, strong colour; a long title wraps instead of being cut', async () => {
    const { fixture, host, el, settle } = await setup();
    const title = el.querySelector<HTMLElement>('h1')!;
    const cs = getComputedStyle(title);
    const probe = document.createElement('span');
    probe.style.fontSize = 'var(--core-typography-heading-lg-size)';
    document.body.append(probe);
    expect(cs.fontSize).toBe(getComputedStyle(probe).fontSize);
    probe.remove();
    expect(cs.color).toBe(giaTriToken('color', '--core-color-text-strong'));
    const one = title.getBoundingClientRect().height;
    host.width.set(320);
    host.title.set('nguyen.van.an.truong.phong.khoi.van.hanh@congty.example.vn');
    await settle();
    expect(getComputedStyle(title).textOverflow).not.toBe('ellipsis');
    expect(title.getBoundingClientRect().height).toBeGreaterThan(one);
    expect(title.scrollWidth).toBeLessThanOrEqual(title.clientWidth + 1);
    fixture.detectChanges();
  });

  it('description is cut with "…" at a normal width (full text in the DOM) and wraps, uncut, when the content area is narrow', async () => {
    const { host, el, settle } = await setup();
    const description = el.querySelector<HTMLElement>('.core-page-header__description')!;
    host.width.set(900);
    await settle();
    expect(getComputedStyle(description).textOverflow).toBe('ellipsis');
    expect(description.textContent).toBe(MO_TA);
    expect(description.scrollWidth).toBeGreaterThan(description.clientWidth);
    host.width.set(500);
    await settle();
    expect(getComputedStyle(description).whiteSpace).toBe('normal');
    expect(description.scrollWidth).toBeLessThanOrEqual(description.clientWidth + 1);
    expect(description.getBoundingClientRect().height).toBeGreaterThan(
      el.querySelector('h1')!.getBoundingClientRect().height,
    );
  });

  it('actions wrap below the text block when the row is too narrow; they never overlap the title', async () => {
    const { host, el, settle } = await setup();
    host.width.set(320);
    await settle();
    const title = el.querySelector('h1')!.getBoundingClientRect();
    const actions = el.querySelector('.core-page-header__actions')!.getBoundingClientRect();
    expect(actions.top).toBeGreaterThanOrEqual(title.bottom - 1);
  });

  it('loading: the title line keeps one title line of height, busy and empty, with no heading; the breadcrumb stays', async () => {
    const { host, el, settle } = await setup();
    const line = el
      .querySelector<HTMLElement>('.core-page-header__row')!
      .getBoundingClientRect().height;
    host.description.set(null);
    host.loading.set(true);
    await settle();
    expect(el.querySelector('h1, h2')).toBeNull();
    const busy = el.querySelector<HTMLElement>('.core-page-header__title[aria-busy="true"]')!;
    expect(busy.textContent).toBe('');
    expect(el.querySelector('nav')).not.toBeNull();
    expect(
      el.querySelector<HTMLElement>('.core-page-header__row')!.getBoundingClientRect().height,
    ).toBeCloseTo(line, 0);
  });

  it('focusTitle() while loading focuses the title as soon as it arrives', async () => {
    const { host, el, settle } = await setup();
    host.loading.set(true);
    await settle();
    host.header().focusTitle();
    host.loading.set(false);
    await settle();
    expect(document.activeElement).toBe(el.querySelector('h1'));
  });

  it('a navigable crumb is forwarded through the page header; no native title tooltip on the host', async () => {
    const { host, el } = await setup();
    el.querySelectorAll<HTMLElement>('.core-breadcrumb__item')[2].querySelector('button')!.click();
    expect(host.navigated).toEqual([{ label: 'Quy trình duyệt', navigable: true }]);
    expect(el.querySelector('core-page-header')!.hasAttribute('title')).toBe(false);
  });

  it('harness reads title, level, description, loading, breadcrumb and focus', async () => {
    const { fixture, host, settle } = await setup();
    const header = await TestbedHarnessEnvironment.loader(fixture).getHarness(
      PageHeaderHarness.with({ title: /Nghỉ phép/ }),
    );
    expect(await header.getTitle()).toBe('Nghỉ phép · Khối Vận hành');
    expect(await header.getHeadingLevel()).toBe(1);
    expect(await header.getDescription()).toBe(MO_TA);
    expect(await header.isLoading()).toBe(false);
    // Đường dẫn không nằm trong hàng chính (ADR-0172 quyết định 7): tìm thẳng `BreadcrumbHarness`.
    const duongDan = await TestbedHarnessEnvironment.loader(fixture).getHarness(BreadcrumbHarness);
    expect((await duongDan.getItems()).length).toBe(4);
    await header.focusTitle();
    expect(await header.isTitleFocused()).toBe(true);
    host.loading.set(true);
    await settle();
    expect(await header.isLoading()).toBe(true);
    expect(await header.getHeadingLevel()).toBeNull();
  });
});
