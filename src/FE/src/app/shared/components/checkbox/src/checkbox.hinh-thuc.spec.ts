// Ca hình thức của Checkbox theo Design/Components/Checkbox.md và DESIGN.md §6.2: dấu tick (đã chọn) và gạch ngang (hỗn
// hợp) phải VẼ RA — kênh thứ hai ngoài màu (hàng 11, 53, 54 của bảng dịch). `--core-size-icon-stroke` là số không đơn
// vị; đặt trần vào `border-*` thì khai báo hỏng lúc tính, độ dày về 0 và ô chỉ còn một hình vuông xanh. Đo trên
// Chromium thật, stylesheet toàn cục đã nạp.
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { giaTriToken } from '../../../../core/theme/do-token.testing';
import { CoreCheckbox, CoreCheckboxGroup } from './checkbox';

@Component({
  imports: [CoreCheckbox, CoreCheckboxGroup],
  template: `
    <core-checkbox id="tat" label="Tắt" />
    <core-checkbox id="chon" label="Chọn" [checked]="true" />
    <core-checkbox id="hon" label="Hỗn hợp" [indeterminate]="true" />
    <core-checkbox id="doi" label="Đổi" [checked]="chon()" />
    <core-checkbox id="doc-tat" label="Chỉ đọc chưa chọn" readonly />
    <core-checkbox id="doc-chon" label="Chỉ đọc đã chọn" readonly [checked]="true" />
    <core-checkbox id="doc-hon" label="Chỉ đọc hỗn hợp" readonly [indeterminate]="true" />
    <div>
      <core-checkbox-group id="nhom" label="Kênh nhận thông báo">
        <core-checkbox id="trong-nhom" label="Email" />
      </core-checkbox-group>
    </div>
    <div id="cha-con">
      <core-checkbox id="cha" label="Chọn tất cả" />
      <core-checkbox-group id="con" label="Kênh con"
        ><core-checkbox id="con-1" label="Tin nhắn"
      /></core-checkbox-group>
    </div>
  `,
})
class Host {
  readonly chon = signal(false);
}

describe('CoreCheckbox — hình thức của dấu', () => {
  function dung() {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const o = (id: string) =>
      (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>(
        `#${id} input[type="checkbox"]`,
      )!;
    return { fixture, host: fixture.componentInstance, o };
  }
  afterEach(() => (document.body.innerHTML = ''));

  const dayNet = (e: Element, canh: 'Right' | 'Bottom'): number =>
    parseFloat(
      getComputedStyle(e, '::before').getPropertyValue(`border-${canh.toLowerCase()}-width`),
    );

  it('đã chọn: dấu tick có hai cạnh dày > 0 (nét = 1px × --core-size-icon-stroke), không chỉ khác màu', () => {
    const { o } = dung();
    const e = o('chon');
    expect(e.checked).toBe(true);
    expect(dayNet(e, 'Right')).toBeGreaterThan(0);
    expect(dayNet(e, 'Bottom')).toBeGreaterThan(0);
    expect(getComputedStyle(e, '::before').borderRightStyle).toBe('solid');
  });

  it('hỗn hợp: gạch ngang dày > 0, không có cạnh phải — khác hình dấu tick, không chỉ khác màu', () => {
    const { o } = dung();
    const e = o('hon');
    expect(e.indeterminate).toBe(true);
    expect(dayNet(e, 'Bottom')).toBeGreaterThan(0);
    expect(dayNet(e, 'Right')).toBe(0);
    const tick = getComputedStyle(o('chon'), '::before');
    const gach = getComputedStyle(e, '::before');
    expect(gach.transform).not.toBe(tick.transform);
    expect(gach.width).not.toBe(tick.width);
  });

  it('chưa chọn: dấu ẩn (scale 0), chọn rồi mới hiện', async () => {
    const { fixture, host, o } = dung();
    const e = o('doi');
    const ma = (): string => getComputedStyle(e, '::before').transform;
    const an = ma();
    host.chon.set(true);
    fixture.detectChanges();
    await Promise.all(e.getAnimations({ subtree: true }).map((h) => h.finished));
    expect(ma()).not.toBe(an);
  });

  it('legend của nhóm là nhãn trường --core-color-text-label; chữ từng ô vẫn --core-color-text-default', () => {
    const { fixture } = dung();
    const el: HTMLElement = fixture.nativeElement;
    expect(getComputedStyle(el.querySelector('#nhom .core-checkbox-group__label')!).color).toBe(
      giaTriToken('color', '--core-color-text-label'),
    );
    expect(getComputedStyle(el.querySelector('#trong-nhom .core-checkbox__label')!).color).toBe(
      giaTriToken('color', '--core-color-text-default'),
    );
  });

  it('chỉ đọc: ô nền trong suốt, viền nét đứt border-input-readonly ở cả chưa chọn, đã chọn và hỗn hợp; cỡ ô không đổi', () => {
    const { o } = dung();
    const thuong = o('tat').getBoundingClientRect();
    for (const id of ['doc-tat', 'doc-chon', 'doc-hon']) {
      const c = getComputedStyle(o(id));
      expect(c.backgroundColor, id).toBe('rgba(0, 0, 0, 0)');
      expect(c.borderTopStyle, id).toBe('dashed');
      expect(c.borderTopColor, id).toBe(giaTriToken('color', '--core-color-border-input-readonly'));
      expect(o(id).getBoundingClientRect().width, id).toBe(thuong.width);
    }
  });

  it('chỉ đọc đã chọn / hỗn hợp: vẫn vẽ dấu tick / gạch, màu icon-subtle (không nền chủ đạo)', () => {
    const { o } = dung();
    for (const id of ['doc-chon', 'doc-hon']) {
      const e = o(id);
      expect(getComputedStyle(e, '::before').borderBottomWidth, id).not.toBe('0px');
      expect(getComputedStyle(e).color, id).toBe(giaTriToken('color', '--core-color-icon-subtle'));
    }
    expect(getComputedStyle(o('doc-tat'), '::before').transform).toBe(
      getComputedStyle(o('tat'), '::before').transform,
    );
  });

  it('"Chọn tất cả": nhóm con ngay sau ô cha thụt đúng --core-checkbox-size + --core-space-gap-sm; nhóm không đứng sau ô thì không thụt', () => {
    const { fixture } = dung();
    const el: HTMLElement = fixture.nativeElement;
    const mep = (sel: string) => el.querySelector<HTMLElement>(sel)!.getBoundingClientRect().left;
    const thut = mep('#con-1 input') - mep('#cha input');
    const kich =
      parseFloat(giaTriToken('width', '--core-space-gap-sm')) +
      el.querySelector<HTMLElement>('#cha input')!.getBoundingClientRect().width;
    expect(thut).toBe(kich);
    expect(mep('#trong-nhom input')).toBe(mep('#tat input'));
  });
});
