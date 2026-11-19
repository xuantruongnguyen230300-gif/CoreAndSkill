// Ca của Segmented theo Design/Components/Segmented.md: output `selected` (chỉ khi người dùng chọn option KHÁC) và input
// `loading` (aria-busy, giữ giá trị). Đo qua harness và DOM thật.
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { SegmentedHarness } from '../segmented.harness';
import { CoreSegmented, CoreSegmentedOption } from './segmented';

const OPTIONS: CoreSegmentedOption[] = [
  { value: 'all', label: 'Tất cả' },
  { value: 'locked', label: 'Đã khoá' },
  { value: 'off', label: 'Tạm ẩn', disabled: true },
];

@Component({
  imports: [CoreSegmented],
  template: `
    <core-segmented
      label="Trạng thái"
      [options]="options"
      [loading]="loading()"
      [(value)]="value"
      (selected)="chon.push($event)"
    />
  `,
})
class Host {
  readonly options = OPTIONS;
  readonly loading = signal(false);
  readonly value = signal<string | undefined>('all');
  readonly chon: string[] = [];
}

describe('CoreSegmented — selected, loading', () => {
  async function dung() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const h = await loader.getHarness(SegmentedHarness);
    return { fixture, host: fixture.componentInstance, h };
  }

  it('selected phát khi người dùng chọn option khác; không phát khi bấm lại option đang chọn hay khi giá trị đến từ ngoài', async () => {
    const { fixture, host, h } = await dung();
    await h.select({ label: 'Đã khoá' });
    expect(host.chon).toEqual(['locked']);
    expect(host.value()).toBe('locked');
    await h.select({ label: 'Đã khoá' });
    expect(host.chon).toEqual(['locked']);
    host.value.set('all');
    fixture.detectChanges();
    expect(host.chon).toEqual(['locked']);
  });

  it('option bị khoá không chọn được, không phát selected', async () => {
    const { host, h } = await dung();
    await h.select({ label: 'Tạm ẩn' });
    expect(host.value()).toBe('all');
    expect(host.chon).toEqual([]);
  });

  it('loading: aria-busy trên nhóm, bấm không đổi giá trị và không phát selected; hết loading thì chọn lại được', async () => {
    const { fixture, host, h } = await dung();
    host.loading.set(true);
    fixture.detectChanges();
    expect(await h.isBusy()).toBe(true);
    const radio = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLInputElement>(
      'input[type="radio"]',
    )[1];
    radio.click();
    fixture.detectChanges();
    expect(host.value()).toBe('all');
    expect(radio.checked).toBe(false);
    expect(host.chon).toEqual([]);
    host.loading.set(false);
    fixture.detectChanges();
    expect(await h.isBusy()).toBe(false);
    await h.select({ label: 'Đã khoá' });
    expect(host.value()).toBe('locked');
  });

  it('showLabel: harness đọc legend hiện hay ẩn (lớp core-visually-hidden)', async () => {
    const { h } = await dung();
    expect(await h.getLabel()).toBe('Trạng thái');
    expect(await h.isLabelShown()).toBe(false);
  });
});
