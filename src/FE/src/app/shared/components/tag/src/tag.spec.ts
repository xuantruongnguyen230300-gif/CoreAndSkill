import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { giaTriToken } from '../../../../core/theme/do-token.testing';
import { CoreBadge, CoreTag } from './tag';
import { BadgeHarness, TagHarness } from '../tag.harness';

@Component({
  imports: [CoreTag, CoreBadge],
  template: `
    <core-tag>Ngưng hoạt động</core-tag>
    <core-tag tone="success">Hoạt động</core-tag>
    <core-tag tone="warning" inverted>Đã khoá</core-tag>
    <core-tag tone="danger" [icon]="null">Từ chối</core-tag>
    <core-tag tone="info" icon="pending"
      >Khối Vận hành · Trung tâm Chăm sóc khách hàng miền Nam</core-tag
    >
    <core-badge [value]="128" label="128 đơn chờ duyệt" />
    <core-badge [value]="5" />
    <core-badge dot tone="danger" label="Có thông báo mới" />
  `,
})
class Host {}

describe('CoreTag', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const tags = [...el.querySelectorAll<HTMLElement>('core-tag')];
    return { fixture, el, tags };
  }

  it('tone has five values; none (default) has no icon, status tones get their default icon', () => {
    const { tags } = setup();
    expect(tags.map((t) => t.dataset['tone'])).toEqual([
      'none',
      'success',
      'warning',
      'danger',
      'info',
    ]);
    expect(tags[0].querySelector('core-icon')).toBeNull();
    expect(tags[1].querySelector('core-icon')).not.toBeNull();
    expect(tags[2].querySelector('core-icon svg')!.getAttribute('aria-hidden')).toBe('true');
  });

  it('icon null removes the icon; a named icon replaces the default', () => {
    const { tags } = setup();
    expect(tags[3].querySelector('core-icon')).toBeNull();
    expect(tags[4].querySelector('core-icon')).not.toBeNull();
  });

  it('a pill with the light fill of its tone, the height of the tag token, and never a tab stop', () => {
    const { tags } = setup();
    const cs = getComputedStyle(tags[1]);
    expect(cs.backgroundColor).toBe(
      giaTriToken('backgroundColor', '--core-color-bg-success-subtle'),
    );
    expect(cs.color).toBe(giaTriToken('color', '--core-color-text-success'));
    expect(cs.borderTopLeftRadius).toBe(giaTriToken('borderTopLeftRadius', '--core-radius-pill'));
    expect(cs.paddingLeft).toBe(giaTriToken('paddingLeft', '--core-space-inset-sm'));
    expect(parseFloat(cs.minHeight)).toBeGreaterThan(0);
    expect(getComputedStyle(tags[0]).backgroundColor).toBe(
      giaTriToken('backgroundColor', '--core-color-bg-subtle'),
    );
    for (const tag of tags) {
      expect(tag.hasAttribute('tabindex')).toBe(false);
      expect(tag.querySelector('[tabindex]')).toBeNull();
      expect(tag.hasAttribute('data-size')).toBe(false);
      expect(tag.hasAttribute('data-wrap')).toBe(false);
    }
  });

  it('a long label wraps inside the pill, is never cut with an ellipsis', () => {
    const { tags } = setup();
    const tag = tags[4];
    expect(getComputedStyle(tag).textOverflow).not.toBe('ellipsis');
    expect(getComputedStyle(tag).overflowWrap).toBe('anywhere');
    expect(tag.textContent?.trim()).toBe('Khối Vận hành · Trung tâm Chăm sóc khách hàng miền Nam');
  });

  it('chữ đứng thẳng trong viên, không bọc phần tử nào — ngân sách DOM của lưới (ADR-0146 quyết định 2)', () => {
    const { tags } = setup();
    expect(tags[0].children).toHaveLength(0);
    expect(tags[0].textContent?.trim()).toBe('Ngưng hoạt động');
    // Có icon: đúng một phần tử con — chính icon.
    expect([...tags[1].children].map((c) => c.localName)).toEqual(['core-icon']);
  });

  it('inverted is drawn like a plain tag: same fill, same padding, same weight', () => {
    const { tags } = setup();
    const inverted = getComputedStyle(tags[2]);
    expect(tags[2].hasAttribute('data-inverted')).toBe(true);
    expect(inverted.backgroundColor).toBe(
      giaTriToken('backgroundColor', '--core-color-bg-warning-subtle'),
    );
    expect(inverted.paddingLeft).toBe(getComputedStyle(tags[1]).paddingLeft);
    expect(inverted.fontWeight).toBe(getComputedStyle(tags[1]).fontWeight);
    expect(inverted.borderTopStyle).toBe('none');
  });

  it('harness reads text, tone and icon', async () => {
    const fixture = TestBed.createComponent(Host);
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const tag = await loader.getHarness(TagHarness.with({ tone: 'success' }));
    expect(await tag.getText()).toBe('Hoạt động');
    expect(await tag.hasIcon()).toBe(true);
    expect(await (await loader.getHarness(TagHarness.with({ text: 'Từ chối' }))).hasIcon()).toBe(
      false,
    );
  });
});

/** Tông nhấn và sáu tông phân loại của tag (Tag.md bảng *Biến thể*, ADR-0165) với cặp token nền nhạt · chữ. */
const TONG_MOI: readonly (readonly [string, string, string])[] = [
  ['accent', '--core-color-bg-accent-subtle', '--core-color-text-on-accent-subtle'],
  ['cat-1', '--core-color-cat-1-subtle', '--core-color-cat-1-text'],
  ['cat-2', '--core-color-cat-2-subtle', '--core-color-cat-2-text'],
  ['cat-3', '--core-color-cat-3-subtle', '--core-color-cat-3-text'],
  ['cat-4', '--core-color-cat-4-subtle', '--core-color-cat-4-text'],
  ['cat-5', '--core-color-cat-5-subtle', '--core-color-cat-5-text'],
  ['cat-6', '--core-color-cat-6-subtle', '--core-color-cat-6-text'],
];

@Component({
  imports: [CoreTag, CoreBadge],
  template: `
    <core-tag tone="accent">Mới</core-tag>
    <core-tag tone="cat-1">Loại 1</core-tag>
    <core-tag tone="cat-2">Loại 2</core-tag>
    <core-tag tone="cat-3">Loại 3</core-tag>
    <core-tag tone="cat-4">Loại 4</core-tag>
    <core-tag tone="cat-5">Loại 5</core-tag>
    <core-tag tone="cat-6" icon="pending">Loại 6</core-tag>
    <core-badge tone="accent" [value]="7" label="7 mục mới" />
    <core-badge tone="brand" [value]="7" />
    <core-badge tone="danger" [value]="7" />
  `,
})
class NewTonesHost {}

describe('CoreTag — accent and category tones (Tag.md, ADR-0165)', () => {
  function setup() {
    const fixture = TestBed.createComponent(NewTonesHost);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    return {
      fixture,
      tags: [...el.querySelectorAll<HTMLElement>('core-tag')],
      badges: [...el.querySelectorAll<HTMLElement>('core-badge')],
    };
  }

  for (const [tong, nen, chu] of TONG_MOI) {
    it(`tone ${tong}: fill ${nen}, text ${chu}`, () => {
      const { tags } = setup();
      const tag = tags[TONG_MOI.findIndex(([t]) => t === tong)];
      expect(tag.dataset['tone']).toBe(tong);
      const cs = getComputedStyle(tag);
      expect(cs.backgroundColor).toBe(giaTriToken('backgroundColor', nen));
      expect(cs.color).toBe(giaTriToken('color', chu));
    });
  }

  it('the seven new tones draw as many different fills as their tokens give (accent and cat-5 share Pink, DESIGN.md §12.3; a tone that fell back to none would repeat)', () => {
    const { tags } = setup();
    const nen = tags.map((t) => getComputedStyle(t).backgroundColor);
    const mong = TONG_MOI.map(([, nenToken]) => giaTriToken('backgroundColor', nenToken));
    expect(new Set(mong).size).toBeGreaterThan(1);
    expect(new Set(nen).size).toBe(new Set(mong).size);
    expect(nen).not.toContain(giaTriToken('backgroundColor', '--core-color-bg-subtle'));
  });

  it('accent and category tones carry no default icon; an explicit icon is still drawn', () => {
    const { tags } = setup();
    for (const tag of tags.slice(0, 6)) expect(tag.querySelector('core-icon')).toBeNull();
    expect(tags[6].querySelector('core-icon')).not.toBeNull();
  });

  it('harness finds a tag by its category tone and reads the tone back', async () => {
    const fixture = TestBed.createComponent(NewTonesHost);
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const tag = await loader.getHarness(TagHarness.with({ tone: 'cat-3' }));
    expect(await tag.getText()).toBe('Loại 3');
    expect(await tag.getTone()).toBe('cat-3');
    expect(await (await loader.getHarness(TagHarness.with({ tone: 'accent' }))).getText()).toBe(
      'Mới',
    );
  });

  it('badge accent: solid accent fill and its on-accent text; brand and danger keep their own', () => {
    const { badges } = setup();
    const [accent, brand, danger] = badges.map((b) => getComputedStyle(b));
    expect(badges[0].dataset['tone']).toBe('accent');
    expect(accent.backgroundColor).toBe(giaTriToken('backgroundColor', '--core-color-bg-accent'));
    expect(accent.color).toBe(giaTriToken('color', '--core-color-text-on-accent'));
    expect(brand.backgroundColor).toBe(giaTriToken('backgroundColor', '--core-color-bg-primary'));
    expect(danger.backgroundColor).toBe(giaTriToken('backgroundColor', '--core-color-bg-danger'));
    expect(accent.backgroundColor).not.toBe(brand.backgroundColor);
  });

  it('badge harness filters by the accent tone', async () => {
    const fixture = TestBed.createComponent(NewTonesHost);
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const badge = await loader.getHarness(BadgeHarness.with({ tone: 'accent' }));
    expect(await badge.getLabel()).toBe('7 mục mới');
  });
});

describe('CoreBadge', () => {
  it('reads its label instead of the shortened number', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const badge = (fixture.nativeElement as HTMLElement).querySelector('core-badge')!;
    const [shown, spoken] = [...badge.querySelectorAll('span')];
    expect(shown.textContent).toBe('99+');
    expect(shown.getAttribute('aria-hidden')).toBe('true');
    expect(spoken.classList).toContain('core-visually-hidden');
    expect(spoken.textContent).toBe('128 đơn chờ duyệt');
  });

  it('tone defaults to neutral — forgetting it never gives a red count', async () => {
    const fixture = TestBed.createComponent(Host);
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const badges = await loader.getAllHarnesses(BadgeHarness);
    expect(await badges[1].getTone()).toBe('neutral');
    expect(await badges[1].getText()).toBe('5');
    expect(await badges[0].getLabel()).toBe('128 đơn chờ duyệt');
    expect(await badges[2].isDot()).toBe(true);
  });
});
