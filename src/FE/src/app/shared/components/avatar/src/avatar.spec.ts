import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { giaTriToken } from '../../do-token.testing';
import { AvatarHarness } from '../avatar.harness';
import { CoreAvatar, coreAvatarTone, coreInitials } from './avatar';

describe('coreInitials', () => {
  it('uses family name + given name, as Vietnamese names are written', () => {
    expect(coreInitials('Nguyễn Thị Ngọc Diệp')).toBe('ND');
    expect(coreInitials('Đặng Anh')).toBe('ĐA');
    expect(coreInitials('  lê   minh  anh ')).toBe('LA');
    expect(coreInitials('Minh')).toBe('M');
    expect(coreInitials('')).toBe('');
    expect(coreInitials('   ')).toBe('');
  });
});

describe('coreAvatarTone', () => {
  it('is stable for a name and always within 1–10', () => {
    expect(coreAvatarTone('Phạm Thu Hà')).toBe(coreAvatarTone('Phạm Thu Hà'));
    for (const name of [
      'A',
      'Lê Minh Anh',
      'Võ Thành Nam',
      'Hoàng Văn Đức',
      'Bùi Khánh Linh',
      'Đỗ Minh Khoa',
    ]) {
      const tone = coreAvatarTone(name);
      expect(tone).toBeGreaterThanOrEqual(1);
      expect(tone).toBeLessThanOrEqual(10);
    }
  });

  it('reaches all ten tones; no name takes the default tone 6', () => {
    const tones = new Set(Array.from({ length: 200 }, (_, i) => coreAvatarTone(`Người ${i}`)));
    expect([...tones].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(coreAvatarTone('')).toBe(6);
    expect(coreAvatarTone('  ')).toBe(6);
  });
});

@Component({
  imports: [CoreAvatar],
  template: `
    <core-avatar name="Nguyễn Thị Ngọc Diệp" />
    <core-avatar name="Võ Thành Nam" label="Võ Thành Nam, đang trực tuyến" size="lg" />
    <core-avatar name="Lê Minh Anh" [src]="src()" />
  `,
})
class Host {
  readonly src = signal('data:image/gif;base64,R0lGODlhAQABAAAAACw=');
}

@Component({
  imports: [CoreAvatar],
  template: `<core-avatar name="" /><core-avatar name="Đặng Anh" />`,
})
class EmptyNameHost {}

describe('CoreAvatar without a name', () => {
  it('shows the person placeholder on the default tone, no initials; a name keeps its Vietnamese initials', () => {
    const fixture = TestBed.createComponent(EmptyNameHost);
    fixture.detectChanges();
    const [empty, named] = [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('core-avatar'),
    ];
    expect(empty.querySelector('.core-avatar__initials')).toBeNull();
    expect(empty.querySelector('core-icon.core-avatar__placeholder')).not.toBeNull();
    expect(empty.dataset['tone']).toBe('6');
    expect(named.querySelector('core-icon')).toBeNull();
    expect(named.querySelector('.core-avatar__initials')!.textContent!.trim()).toBe('ĐA');
  });
});

describe('CoreAvatar', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const avatars = [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('core-avatar'),
    ];
    return { fixture, avatars };
  }

  it('shows initials as decoration (the name is usually visible next to it)', () => {
    const { avatars } = setup();
    const initials = avatars[0].querySelector('.core-avatar__initials')!;
    expect(initials.textContent!.trim()).toBe('ND');
    expect(initials.getAttribute('aria-hidden')).toBe('true');
    expect(avatars[0].textContent!.trim()).toBe('ND');
    expect(avatars[0].dataset['tone']).toBe(String(coreAvatarTone('Nguyễn Thị Ngọc Diệp')));
  });

  it('exposes a label when it stands alone', () => {
    const { avatars } = setup();
    expect(avatars[1].querySelector('.core-visually-hidden')!.textContent).toBe(
      'Võ Thành Nam, đang trực tuyến',
    );
    expect(avatars[1].dataset['size']).toBe('lg');
  });

  it('falls back to initials when the photo fails to load', async () => {
    const { fixture, avatars } = setup();
    const img = avatars[2].querySelector('img')!;
    expect(img.getAttribute('alt')).toBe('');
    img.dispatchEvent(new Event('error'));
    await fixture.whenStable();
    expect(avatars[2].querySelector('img')).toBeNull();
    expect(avatars[2].querySelector('.core-avatar__initials')!.textContent!.trim()).toBe('LA');
  });

  it('tries again when the photo URL changes after a failure', async () => {
    const { fixture, avatars } = setup();
    avatars[2].querySelector('img')!.dispatchEvent(new Event('error'));
    await fixture.whenStable();
    fixture.componentInstance.src.set('data:image/gif;base64,R0lGODlhAgACAAAAACw=');
    await fixture.whenStable();
    expect(avatars[2].querySelector('img')!.getAttribute('src')).toContain('AgACAAAA');
  });
});

describe('CoreAvatar look', () => {
  it('every tone shares one light primary pair; no border; sizes 28 / 44 / 56 come from the size tokens', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const [sm, lg] = [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('core-avatar'),
    ];
    const face = (el: HTMLElement) => getComputedStyle(el.querySelector('.core-avatar__face')!);
    expect(face(sm).backgroundColor).toBe(
      giaTriToken('backgroundColor', '--core-color-bg-primary-subtle'),
    );
    expect(face(lg).backgroundColor).toBe(face(sm).backgroundColor);
    expect(face(sm).color).toBe(giaTriToken('color', '--core-color-text-on-primary-subtle'));
    expect(getComputedStyle(sm).borderTopWidth).toBe('0px');
    expect(getComputedStyle(sm).borderTopLeftRadius).toBe(
      giaTriToken('borderTopLeftRadius', '--core-radius-pill'),
    );
    expect(getComputedStyle(sm).width).toBe(giaTriToken('width', '--core-size-control-sm'));
    expect(getComputedStyle(lg).width).toBe(giaTriToken('width', '--core-size-56'));
    const probe = document.createElement('span');
    probe.style.fontSize = 'var(--core-typography-heading-md-size)';
    document.body.append(probe);
    expect(face(lg).fontSize).toBe(getComputedStyle(probe).fontSize);
    probe.remove();
  });

  it('md is 44 wide', () => {
    const fixture = TestBed.createComponent(EmptyNameHost);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement.querySelector('core-avatar');
    el.setAttribute('data-size', 'md');
    expect(getComputedStyle(el).width).toBe(giaTriToken('width', '--core-size-44'));
  });

  it('harness reads initials, size, image and label', async () => {
    const fixture = TestBed.createComponent(Host);
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const [first, second, third] = await loader.getAllHarnesses(AvatarHarness);
    expect(await first.getInitials()).toBe('ND');
    expect(await first.getLabel()).toBeNull();
    expect(await second.getSize()).toBe('lg');
    expect(await second.getLabel()).toBe('Võ Thành Nam, đang trực tuyến');
    expect(await third.hasImage()).toBe(true);
    expect(await third.getInitials()).toBe('');
  });
});
