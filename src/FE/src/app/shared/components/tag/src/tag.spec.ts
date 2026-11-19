import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { giaTriToken } from '../../do-token.testing';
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
    const label = tags[4].querySelector('.core-tag__label')!;
    expect(getComputedStyle(label).textOverflow).not.toBe('ellipsis');
    expect(label.textContent).toBe('Khối Vận hành · Trung tâm Chăm sóc khách hàng miền Nam');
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
