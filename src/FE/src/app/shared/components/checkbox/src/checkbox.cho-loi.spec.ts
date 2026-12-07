// Ca chỗ giữ cho dòng lỗi của Checkbox (Design/Components/Checkbox.md, mục Ổn định bố cục): nơi dùng nối `error` thì ô
// giữ sẵn một dòng (rỗng khi không có lỗi), lỗi hiện ra không đẩy phần tử bên dưới; lỗi dài cắt "…". Đo trên Chromium thật.
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { giaTriToken } from '../../../../core/theme/do-token.testing';
import { CheckboxGroupHarness, CheckboxHarness } from '../checkbox.harness';
import { CoreCheckbox, CoreCheckboxGroup } from './checkbox';

@Component({
  imports: [CoreCheckbox, CoreCheckboxGroup],
  template: `
    <div id="goc" style="inline-size: 220px">
      <core-checkbox id="co-loi" label="Tôi đồng ý" [error]="loi()" />
      <p id="duoi">bên dưới</p>
      <core-checkbox id="khong-loi" label="Chọn hàng" hideLabel />
      <core-checkbox-group id="nhom" label="Kênh nhận" [error]="loiNhom()">
        <core-checkbox label="Email" />
      </core-checkbox-group>
      <p id="duoi-nhom">bên dưới nhóm</p>
    </div>
  `,
})
class Host {
  readonly loi = signal<string | null>(null);
  readonly loiNhom = signal<string | null>(null);
}

describe('CoreCheckbox — chỗ giữ cho dòng lỗi', () => {
  async function dung() {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const doi = async (f: (h: Host) => void) => {
      f(fixture.componentInstance);
      fixture.detectChanges();
      await fixture.whenStable();
    };
    return { fixture, el, doi, loader: TestbedHarnessEnvironment.loader(fixture) };
  }
  afterEach(() => (document.body.innerHTML = ''));

  it('nối error (kể cả null): dòng lỗi có sẵn, rỗng; lỗi hiện/đổi/xoá không dịch phần tử bên dưới', async () => {
    const { el, doi } = await dung();
    const duoi = () => el.querySelector('#duoi')!.getBoundingClientRect().top;
    const truoc = duoi();
    expect(el.querySelector('#co-loi .core-checkbox__error')!.textContent!.trim()).toBe('');
    await doi((h) => h.loi.set('Đánh dấu ô xác nhận để gửi.'));
    expect(duoi()).toBeCloseTo(truoc, 0);
    await doi((h) =>
      h.loi.set('Đánh dấu ô xác nhận để gửi bảng công, nếu không hệ thống không nhận được.'),
    );
    expect(duoi()).toBeCloseTo(truoc, 0);
    await doi((h) => h.loi.set(null));
    expect(duoi()).toBeCloseTo(truoc, 0);
  });

  it('lỗi dài hơn một dòng cắt bằng "…", toàn văn vẫn trong DOM để aria-describedby đọc', async () => {
    const { el, doi } = await dung();
    const dai = 'Đánh dấu ô xác nhận để gửi bảng công, nếu không hệ thống không nhận được.';
    await doi((h) => h.loi.set(dai));
    const chu = el.querySelector<HTMLElement>('#co-loi .core-checkbox__error-text')!;
    expect(getComputedStyle(chu).textOverflow).toBe('ellipsis');
    expect(chu.scrollWidth).toBeGreaterThan(chu.clientWidth);
    const input = el.querySelector<HTMLInputElement>('#co-loi input')!;
    expect(document.getElementById(input.getAttribute('aria-describedby')!)!.textContent).toContain(
      dai,
    );
  });

  it('không nối error (ô chọn hàng trong bảng): không có dòng nào, ô không phình', async () => {
    const { el } = await dung();
    expect(el.querySelector('#khong-loi .core-checkbox__error')).toBeNull();
    const o = el.querySelector<HTMLElement>('#khong-loi')!;
    expect(o.getBoundingClientRect().height).toBeCloseTo(
      parseFloat(giaTriToken('height', '--core-size-control-sm')),
      0,
    );
  });

  it('nhóm: lỗi của nhóm giữ chỗ một dòng khi nối error; harness đọc lỗi (null khi rỗng)', async () => {
    const { el, doi, loader } = await dung();
    const duoi = () => el.querySelector('#duoi-nhom')!.getBoundingClientRect().top;
    const truoc = duoi();
    const nhom = await loader.getHarness(CheckboxGroupHarness);
    expect(await nhom.getError()).toBeNull();
    await doi((h) => h.loiNhom.set('Chọn ít nhất một kênh.'));
    expect(duoi()).toBeCloseTo(truoc, 0);
    expect(await nhom.getError()).toBe('Chọn ít nhất một kênh.');
  });

  it('harness (đã sửa lớp core-): đọc nhãn, lỗi, trạng thái của ô', async () => {
    const { doi, loader } = await dung();
    await doi((h) => h.loi.set('Sai.'));
    const o = await loader.getHarness(CheckboxHarness.with({ label: 'Tôi đồng ý' }));
    expect(await o.getLabelText()).toBe('Tôi đồng ý');
    expect(await o.getError()).toBe('Sai.');
    expect(await o.isInvalid()).toBe(true);
    await o.check();
    expect(await o.isChecked()).toBe(true);
  });
});
