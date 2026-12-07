// Ca hình thức của DatePicker theo Design/Components/DatePicker.md: ô `sm` cao đúng `--core-size-control-sm` (nút lịch thu
// cho vừa khung), ô chỉ đọc — của chính picker hay của FormField — không nút lịch và không mở lịch, MỘT chỉ báo focus
// một lúc (ô gõ → khung; nút lịch → chỉ nút), nền ô trên lớp nổi đọc bậc `-raised`. Đo trên Chromium thật. Phần cần `Tab` thật
// (`:focus-visible` của nút lịch) đo ở `e2e/trung-bay/chi-bao-focus.spec.ts`.
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { CoreFormField, CoreInput } from '../../form-field/public-api';
import { giaTriToken } from '../../../../core/theme/do-token.testing';
import { batTheme, datVaoLopNoi } from '../../lop-noi.testing';
import { guiPhim } from '../../phim.testing';
import { CoreDatePicker, CoreDateRangePicker } from './date-picker';

@Component({
  imports: [CoreFormField, CoreInput, CoreDatePicker, CoreDateRangePicker],
  template: `
    <div style="inline-size: 22rem">
      <core-form-field id="ff-nhap" label="Họ tên"><input coreInput type="text" /></core-form-field>
      <core-form-field id="ff-nhap-sm" label="Họ tên nhỏ" size="sm"
        ><input coreInput type="text"
      /></core-form-field>
      <core-form-field id="ff-md" label="Ngày hiệu lực"><core-date-picker /></core-form-field>
      <core-form-field id="ff-sm" label="Ngày nhỏ" size="sm"><core-date-picker /></core-form-field>
      <core-form-field id="ff-khoang-sm" label="Kỳ nhỏ" size="sm"
        ><core-date-range-picker
      /></core-form-field>
      <core-form-field id="ff-doc" label="Ngày chỉ đọc" readonly
        ><core-date-picker
      /></core-form-field>
      <core-form-field id="ff-khoang-doc" label="Kỳ chỉ đọc" readonly
        ><core-date-range-picker
      /></core-form-field>
      <core-date-picker id="rieng-doc" readonly />
      <core-date-picker id="rieng" />
    </div>
  `,
})
class Host {}

describe('CoreDatePicker — hình thức', () => {
  function dung() {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const cao = (sel: string) => el.querySelector<HTMLElement>(sel)!.getBoundingClientRect().height;
    return { fixture, el, cao };
  }
  let tra: (() => void) | undefined;
  afterEach(() => {
    tra?.();
    tra = undefined;
    document.querySelectorAll('.cdk-overlay-container').forEach((c) => (c.innerHTML = ''));
    document.body.innerHTML = '';
  });

  it('khung cao đúng 32 (md) và 28 (sm), bằng ô nhập thường cạnh nó — cả ngày đơn và khoảng ngày', () => {
    const { cao } = dung();
    const md = parseFloat(giaTriToken('height', '--core-size-control-md'));
    const sm = parseFloat(giaTriToken('height', '--core-size-control-sm'));
    expect(cao('#ff-nhap .core-form-field__control')).toBe(md);
    expect(cao('#ff-md .core-form-field__control')).toBe(md);
    expect(cao('#ff-nhap-sm .core-form-field__control')).toBe(sm);
    expect(cao('#ff-sm .core-form-field__control')).toBe(sm);
    expect(cao('#ff-khoang-sm .core-form-field__control')).toBe(sm);
  });

  it('nút lịch trong ô sm vẫn là vùng bấm ≥ 24×24', () => {
    const { el } = dung();
    const r = el
      .querySelector<HTMLElement>('#ff-sm .core-date-picker__trigger')!
      .getBoundingClientRect();
    expect(r.width).toBeGreaterThanOrEqual(24);
    expect(r.height).toBeGreaterThanOrEqual(24);
  });

  // Alt+↓ tự phát mở lịch ở ô thường: không có ca này thì hai ca chỉ đọc bên dưới xanh cả khi sự kiện không tới được bộ lắng phím.
  it('đối chứng: bấm ô rồi Alt+↓ mở lịch ở ô KHÔNG chỉ đọc', () => {
    const { el } = dung();
    const o = el.querySelector<HTMLInputElement>('#rieng input')!;
    o.focus();
    o.click();
    guiPhim('ArrowDown', { alt: true });
    expect(document.querySelector('.core-date-picker__panel')).not.toBeNull();
  });

  it('chỉ đọc của FormField: không nút lịch trong DOM, Alt+↓ và bấm ô không mở lịch (ngày đơn và khoảng)', () => {
    const { el } = dung();
    for (const id of ['ff-doc', 'ff-khoang-doc']) {
      expect(el.querySelector(`#${id} .core-date-picker__trigger`), id).toBeNull();
      const o = el.querySelector<HTMLInputElement>(`#${id} input`)!;
      o.focus();
      o.click();
      guiPhim('ArrowDown', { alt: true });
      expect(document.querySelector('.core-date-picker__panel'), id).toBeNull();
    }
  });

  it('chỉ đọc của chính picker (đứng riêng): không nút lịch, không mở lịch', () => {
    const { el } = dung();
    expect(el.querySelector('#rieng-doc .core-date-picker__trigger')).toBeNull();
    const o = el.querySelector<HTMLInputElement>('#rieng-doc input')!;
    o.focus();
    o.click();
    guiPhim('ArrowDown', { alt: true });
    expect(document.querySelector('.core-date-picker__panel')).toBeNull();
  });

  it('một chỉ báo focus một lúc: focus ở ô gõ thì khung vẽ quầng (phần Tab sang nút lịch: e2e/trung-bay/chi-bao-focus.spec.ts)', () => {
    const { el } = dung();
    const khung = el.querySelector<HTMLElement>('#ff-md .core-form-field__control')!;
    el.querySelector<HTMLInputElement>('#ff-md input')!.focus();
    expect(getComputedStyle(khung).boxShadow).toContain(
      giaTriToken('color', '--core-color-border-input-focus-halo'),
    );
  });

  it('một chỉ báo focus một lúc cũng đúng với ô đứng riêng: focus ở ô gõ thì khung vẽ quầng', () => {
    const { el } = dung();
    const rieng = el.querySelector<HTMLElement>('#rieng')!;
    el.querySelector<HTMLInputElement>('#rieng input')!.focus();
    expect(getComputedStyle(rieng).boxShadow).toContain(
      giaTriToken('color', '--core-color-border-input-focus-halo'),
    );
  });

  it('trên lớp nổi, theme tối: khung ô đọc bg-input-raised', () => {
    tra = batTheme('dark');
    const { fixture, el } = dung();
    datVaoLopNoi(fixture.nativeElement);
    expect(
      getComputedStyle(el.querySelector('#ff-md .core-form-field__control')!).backgroundColor,
    ).toBe(giaTriToken('backgroundColor', '--core-color-bg-input-raised'));
    expect(getComputedStyle(el.querySelector('#rieng')!).backgroundColor).toBe(
      giaTriToken('backgroundColor', '--core-color-bg-input-raised'),
    );
  });
});
