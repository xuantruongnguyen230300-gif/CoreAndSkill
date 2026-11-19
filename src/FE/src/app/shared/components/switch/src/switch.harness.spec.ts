import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { SwitchHarness } from '../switch.harness';
import { CoreSwitch } from './switch';

@Component({
  imports: [CoreSwitch],
  template: `
    <core-switch
      label="Nhận thông báo qua email"
      hint="Có hiệu lực ngay."
      showState
      [(checked)]="bat"
    />
    <core-switch label="Chế độ chỉ xem" readonly [checked]="true" />
    <core-switch label="Tắt hẳn" [disabled]="khoa()" />
  `,
})
class Host {
  readonly bat = signal(false);
  readonly khoa = signal(true);
}

describe('SwitchHarness', () => {
  async function dung() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);
    return { host: fixture.componentInstance, loader };
  }

  it('with({ label, checked }) tìm công tắc; đọc nhãn, gợi ý, chữ trạng thái', async () => {
    const { loader } = await dung();
    const sw = await loader.getHarness(SwitchHarness.with({ label: 'Nhận thông báo qua email' }));
    expect(await sw.getLabelText()).toBe('Nhận thông báo qua email');
    expect(await sw.getHint()).toBe('Có hiệu lực ngay.');
    expect(await sw.getStateText()).toBe('Tắt');
    expect((await loader.getAllHarnesses(SwitchHarness.with({ checked: true }))).length).toBe(1);
  });

  it('toggle/check/uncheck đổi giá trị hai chiều', async () => {
    const { host, loader } = await dung();
    const sw = await loader.getHarness(SwitchHarness.with({ label: /thông báo/ }));
    await sw.check();
    expect(host.bat()).toBe(true);
    expect(await sw.getStateText()).toBe('Bật');
    await sw.check();
    expect(host.bat()).toBe(true);
    await sw.uncheck();
    expect(host.bat()).toBe(false);
  });

  it('công tắc chỉ đọc nhận focus nhưng check/uncheck không đổi; công tắc khoá thì toggle không làm gì', async () => {
    const { loader } = await dung();
    const chiXem = await loader.getHarness(SwitchHarness.with({ label: 'Chế độ chỉ xem' }));
    expect(await chiXem.isReadonly()).toBe(true);
    await chiXem.uncheck();
    expect(await chiXem.isChecked()).toBe(true);
    await chiXem.focus();
    expect(await chiXem.isFocused()).toBe(true);
    const khoa = await loader.getHarness(SwitchHarness.with({ label: 'Tắt hẳn' }));
    expect(await khoa.isDisabled()).toBe(true);
    await khoa.toggle();
    expect(await khoa.isChecked()).toBe(false);
  });
});
