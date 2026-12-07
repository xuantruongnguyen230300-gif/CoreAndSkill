import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { giaTriToken } from '../../../../core/theme/do-token.testing';
import { ProgressHarness } from '../progress.harness';
import { CoreProgress } from './progress';

@Component({
  imports: [CoreProgress],
  template: `
    <core-progress
      label="Tỉ lệ nộp hồ sơ"
      [value]="value()"
      [max]="max()"
      [valueText]="valueText()"
      [tone]="tone()"
    />
  `,
})
class Host {
  readonly value = signal<number | string>(0);
  readonly max = signal<number | string>(100);
  readonly valueText = signal<string | null>(null);
  readonly tone = signal<'brand' | 'success' | 'warning' | 'danger'>('brand');
}

describe('CoreProgress', () => {
  async function dung() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const harness = await TestbedHarnessEnvironment.loader(fixture).getHarness(ProgressHarness);
    const el = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('core-progress')!;
    return { fixture, host: fixture.componentInstance, harness, el };
  }

  it('progressbar có tên, min 0, max, now; không nhận focus', async () => {
    const { host, fixture, harness, el } = await dung();
    host.value.set(40);
    fixture.detectChanges();
    expect(el.getAttribute('role')).toBe('progressbar');
    expect(await harness.getLabel()).toBe('Tỉ lệ nộp hồ sơ');
    expect(el.getAttribute('aria-valuemin')).toBe('0');
    expect(await harness.getMax()).toBe(100);
    expect(await harness.getValue()).toBe(40);
    expect(el.hasAttribute('tabindex')).toBe(false);
  });

  it('value kẹp trong 0..max rồi làm tròn; chuỗi số đọc qua numberAttribute', async () => {
    const { host, fixture, harness } = await dung();
    host.value.set(250);
    fixture.detectChanges();
    expect(await harness.getValue()).toBe(100);
    host.value.set(-5);
    fixture.detectChanges();
    expect(await harness.getValue()).toBe(0);
    host.value.set('33.6');
    fixture.detectChanges();
    expect(await harness.getValue()).toBe(34);
  });

  it('max tuỳ chọn: tỉ lệ theo max; max không hợp lệ rơi về 100', async () => {
    const { host, fixture, harness } = await dung();
    host.max.set(12);
    host.value.set(3);
    fixture.detectChanges();
    expect(await harness.getMax()).toBe(12);
    expect(await harness.getFillPercent()).toBe(25);
    const canhBao = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    host.max.set(0);
    fixture.detectChanges();
    expect(await harness.getMax()).toBe(100);
    expect(canhBao).toHaveBeenCalled();
    canhBao.mockRestore();
  });

  it('valueText: aria-valuetext khi có, không có thì không thuộc tính', async () => {
    const { host, fixture, harness } = await dung();
    expect(await harness.getValueText()).toBeNull();
    host.valueText.set('92 trên 100 hồ sơ');
    fixture.detectChanges();
    expect(await harness.getValueText()).toBe('92 trên 100 hồ sơ');
  });

  it('tone phản ánh ra data-tone, mặc định brand', async () => {
    const { host, fixture, harness } = await dung();
    expect(await harness.getTone()).toBe('brand');
    host.tone.set('danger');
    fixture.detectChanges();
    expect(await harness.getTone()).toBe('danger');
  });

  it('value 0: rãnh đầy đủ vẫn có chỗ (không ẩn cả thanh), phần đã đạt không vẽ', async () => {
    const { el } = await dung();
    expect(el.getBoundingClientRect().height).toBeGreaterThan(0);
    expect(el.querySelector('.core-progress__fill')!.getBoundingClientRect().width).toBe(0);
  });

  it('hình: đổi giá trị chạy transform (scaleX), KHÔNG animate inline-size; rãnh --core-color-bg-muted; tone brand tô icon.primary', async () => {
    const { host, fixture, el } = await dung();
    host.value.set(50);
    fixture.detectChanges();
    const rai = getComputedStyle(el);
    const fill = getComputedStyle(el.querySelector('.core-progress__fill')!);
    expect(fill.transitionProperty).toBe('transform');
    expect(fill.transitionDuration).toBe(
      giaTriToken('transitionDuration', '--core-motion-duration-normal'),
    );
    expect(rai.backgroundColor).toBe(giaTriToken('backgroundColor', '--core-color-bg-muted'));
    expect(fill.backgroundColor).toBe(giaTriToken('backgroundColor', '--core-color-icon-primary'));
    expect(rai.borderTopLeftRadius).toBe(giaTriToken('borderTopLeftRadius', '--core-radius-pill'));
    host.tone.set('success');
    fixture.detectChanges();
    expect(getComputedStyle(el.querySelector('.core-progress__fill')!).backgroundColor).toBe(
      giaTriToken('backgroundColor', '--core-color-icon-success'),
    );
  });
});
