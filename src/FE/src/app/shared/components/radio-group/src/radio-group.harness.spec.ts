import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { RadioGroupHarness, RadioHarness } from '../radio-group.harness';
import { CoreRadio, CoreRadioGroup } from './radio-group';

@Component({
  imports: [CoreRadio, CoreRadioGroup],
  template: `
    <core-radio-group
      label="Hình thức làm việc"
      hint="Áp dụng từ kỳ lương kế tiếp."
      required
      [error]="loi()"
      [readonly]="chiDoc()"
      [(value)]="mode"
    >
      <core-radio value="office" label="Tại văn phòng" />
      <core-radio value="hybrid" label="Kết hợp" hint="Tối đa 2 ngày làm từ xa mỗi tuần." />
      <core-radio value="remote" label="Từ xa" disabled />
    </core-radio-group>
    <core-radio-group label="Kỳ báo cáo">
      <core-radio value="month" label="Tháng" />
    </core-radio-group>
  `,
})
class Host {
  readonly mode = signal<string | null>(null);
  readonly loi = signal<string | null>(null);
  readonly chiDoc = signal(false);
}

describe('RadioGroupHarness / RadioHarness', () => {
  async function dung() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const nhom = await loader.getHarness(RadioGroupHarness.with({ label: 'Hình thức làm việc' }));
    return { fixture, host: fixture.componentInstance, loader, nhom };
  }

  it('with({ label }) chọn đúng nhóm; đọc legend (không kể dấu *), gợi ý, bắt buộc', async () => {
    const { loader, nhom } = await dung();
    expect(await nhom.getLabelText()).toBe('Hình thức làm việc');
    expect(await nhom.getHint()).toBe('Áp dụng từ kỳ lương kế tiếp.');
    expect(await nhom.isRequired()).toBe(true);
    const khac = await loader.getHarness(RadioGroupHarness.with({ label: /Kỳ báo cáo/ }));
    expect(await khac.isRequired()).toBe(false);
  });

  it('selectByLabel chọn phương án, getSelectedLabel trả nhãn (null khi chưa chọn)', async () => {
    const { host, nhom } = await dung();
    expect(await nhom.getSelectedLabel()).toBeNull();
    await nhom.selectByLabel('Kết hợp');
    expect(host.mode()).toBe('hybrid');
    expect(await nhom.getSelectedLabel()).toBe('Kết hợp');
  });

  it('getRadios lọc theo nhãn, đọc gợi ý và trạng thái của từng phương án; phương án khoá thì select() không làm gì', async () => {
    const { host, nhom } = await dung();
    const [ketHop] = await nhom.getRadios({ label: 'Kết hợp' });
    expect(await ketHop.getHint()).toBe('Tối đa 2 ngày làm từ xa mỗi tuần.');
    const [tuXa] = await nhom.getRadios({ label: 'Từ xa' });
    expect(await tuXa.isDisabled()).toBe(true);
    await tuXa.select();
    expect(host.mode()).toBeNull();
    expect((await nhom.getRadios()).length).toBe(3);
    expect((await nhom.getRadios({ checked: true })).length).toBe(0);
  });

  it('lỗi của nhóm: getError/isInvalid; chỗ giữ sẵn rỗng thì getError là null', async () => {
    const { fixture, host, nhom } = await dung();
    expect(await nhom.getError()).toBeNull();
    host.loi.set('Chọn hình thức làm việc.');
    fixture.detectChanges();
    expect(await nhom.getError()).toBe('Chọn hình thức làm việc.');
    expect(await nhom.isInvalid()).toBe(true);
  });

  it('nhóm chỉ đọc: selectByLabel không làm gì, isReadonly đúng; phương án focus được', async () => {
    const { fixture, host, nhom } = await dung();
    host.chiDoc.set(true);
    fixture.detectChanges();
    expect(await nhom.isReadonly()).toBe(true);
    await nhom.selectByLabel('Tại văn phòng');
    expect(host.mode()).toBeNull();
    const [vp] = await nhom.getRadios({ label: 'Tại văn phòng' });
    await vp.focus();
    expect(await vp.isFocused()).toBe(true);
  });

  it('RadioHarness.with tìm thẳng phương án theo nhãn', async () => {
    const { loader } = await dung();
    const r = await loader.getHarness(RadioHarness.with({ label: 'Tháng' }));
    expect(await r.isChecked()).toBe(false);
  });
});
