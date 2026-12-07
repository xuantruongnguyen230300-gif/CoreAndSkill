import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { giaTriToken } from '../../../../core/theme/do-token.testing';
import { batTheme, datVaoLopNoi } from '../../lop-noi.testing';
import { CoreSkeleton, CoreSkeletonVariant, coreDeferredLoading } from './skeleton';

@Component({
  imports: [CoreSkeleton],
  template: `<core-skeleton [variant]="variant()" [lines]="lines()" size="lg" width="medium" />`,
})
class Host {
  readonly variant = signal<CoreSkeletonVariant>('text');
  readonly lines = signal(1);
}

@Component({ template: '' })
class TimingHost {
  readonly loading = signal(false);
  readonly shown = coreDeferredLoading(this.loading, { delay: 1000, minDuration: 500 });
}

describe('CoreSkeleton', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement.querySelector('core-skeleton');
    return { fixture, el, host: fixture.componentInstance };
  }

  it('is hidden from assistive tech and not focusable', () => {
    const { el } = setup();
    expect(el.getAttribute('aria-hidden')).toBe('true');
    expect(el.querySelector('[tabindex], a, button, input')).toBeNull();
    // Không phải chỉ báo chờ lặp: không mang `data-core-loop`, nên đứng yên khi giảm chuyển động (Skeleton.md).
    expect(el.hasAttribute('data-core-loop')).toBe(false);
  });

  it('renders one bar per text line and marks several lines so the last one is shorter', () => {
    const { fixture, el, host } = setup();
    expect(el.querySelectorAll('.core-skeleton__line').length).toBe(1);
    expect(el.getAttribute('data-lines')).toBeNull();
    host.lines.set(3);
    fixture.detectChanges();
    expect(el.querySelectorAll('.core-skeleton__line').length).toBe(3);
    expect(el.getAttribute('data-lines')).toBe('multi');
  });

  it('hình: nền placeholder, nhịp mờ pulse chỉ opacity, thanh text cao --core-skeleton-height, không bóng', () => {
    const { el } = setup();
    const cs = getComputedStyle(el);
    expect(cs.animationName).toBe('core-skeleton-pulse');
    expect(cs.animationDuration).toBe(
      giaTriToken('animationDuration', '--core-motion-duration-pulse'),
    );
    expect(cs.animationIterationCount).toBe('infinite');
    const dong = getComputedStyle(el.querySelector('.core-skeleton__line')!);
    expect(dong.backgroundColor).toBe(
      giaTriToken('backgroundColor', '--core-color-bg-placeholder'),
    );
    expect(parseFloat(dong.height)).toBeCloseTo(
      parseFloat(getComputedStyle(document.documentElement).fontSize) * 0.625,
      1,
    );
    expect(dong.boxShadow).toBe('none');
  });

  it('treats an invalid line count as one line', () => {
    const { fixture, el, host } = setup();
    host.lines.set(0);
    fixture.detectChanges();
    expect(el.querySelectorAll('.core-skeleton__line').length).toBe(1);
  });

  it('reflects variant, width and (for circles) size as data attributes', () => {
    const { fixture, el, host } = setup();
    expect(el.getAttribute('data-variant')).toBe('text');
    expect(el.getAttribute('data-width')).toBe('medium');
    expect(el.getAttribute('data-size')).toBeNull();
    host.variant.set('circle');
    fixture.detectChanges();
    expect(el.getAttribute('data-variant')).toBe('circle');
    expect(el.getAttribute('data-size')).toBe('lg');
    expect(el.getAttribute('data-width')).toBeNull();
    expect(el.querySelector('.core-skeleton__line')).toBeNull();
  });
});

describe('coreDeferredLoading', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  function setup() {
    const fixture = TestBed.createComponent(TimingHost);
    fixture.detectChanges();
    const host = fixture.componentInstance;
    const set = (value: boolean) => {
      host.loading.set(value);
      TestBed.tick();
    };
    return { fixture, host, set };
  }

  it('shows nothing for loads that finish before the delay', () => {
    const { host, set } = setup();
    set(true);
    vi.advanceTimersByTime(900);
    expect(host.shown()).toBe(false);
    set(false);
    vi.advanceTimersByTime(2000);
    expect(host.shown()).toBe(false);
  });

  it('shows after the delay and keeps showing for the minimum duration', () => {
    const { host, set } = setup();
    set(true);
    vi.advanceTimersByTime(1000);
    expect(host.shown()).toBe(true);
    // Loaded 300 ms after it appeared: stays until 500 ms have passed.
    vi.advanceTimersByTime(300);
    set(false);
    expect(host.shown()).toBe(true);
    vi.advanceTimersByTime(199);
    expect(host.shown()).toBe(true);
    vi.advanceTimersByTime(1);
    expect(host.shown()).toBe(false);
  });

  it('hides at once when it has already been shown long enough', () => {
    const { host, set } = setup();
    set(true);
    vi.advanceTimersByTime(1000 + 800);
    set(false);
    expect(host.shown()).toBe(false);
  });

  it('stays shown when loading starts again during the minimum duration', () => {
    const { host, set } = setup();
    set(true);
    vi.advanceTimersByTime(1100);
    set(false);
    set(true);
    vi.advanceTimersByTime(1000);
    expect(host.shown()).toBe(true);
  });
});

@Component({
  imports: [CoreSkeleton],
  template: `
    <div class="ngoai"><core-skeleton variant="block" /></div>
    <div class="trong"><core-skeleton variant="block" /></div>
  `,
})
class LopNoiHost {}

describe('CoreSkeleton — trên lớp nổi', () => {
  afterEach(() => document.documentElement.removeAttribute('data-core-color'));

  it('trong lớp nổi (con của .cdk-overlay-container) nền là bậc placeholder-raised; ngoài lớp nổi vẫn là placeholder; tối: hai bậc khác nhau', () => {
    batTheme('dark');
    const fixture = TestBed.createComponent(LopNoiHost);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    datVaoLopNoi(fixture.nativeElement.querySelector('.trong'));
    const nen = (lop: string) =>
      getComputedStyle(fixture.nativeElement.querySelector(`${lop} core-skeleton`)).backgroundColor;
    expect(nen('.ngoai')).toBe(giaTriToken('backgroundColor', '--core-color-bg-placeholder'));
    expect(nen('.trong')).toBe(
      giaTriToken('backgroundColor', '--core-color-bg-placeholder-raised'),
    );
    expect(nen('.trong')).not.toBe(nen('.ngoai'));
    // Trên nền lớp nổi tối khối giữ chỗ phải thấy được: khác nền của chính lớp nổi.
    expect(nen('.trong')).not.toBe(
      giaTriToken('backgroundColor', '--core-color-bg-surface-raised'),
    );
    fixture.nativeElement.remove();
  });
});
