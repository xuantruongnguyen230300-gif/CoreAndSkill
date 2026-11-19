// Ca hình thức của FormField theo Design/Components/FormField.md và DESIGN.md §2: ô chỉ đọc nền trong suốt + viền
// nét đứt (khác ô sửa được mà cỡ không đổi), ô trên lớp nổi đọc bậc `-raised`, nhãn trường một màu `text-label`.
// Đo trên Chromium thật, stylesheet toàn cục đã nạp.
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { userEvent } from 'vitest/browser';

import { giaTriToken } from '../../do-token.testing';
import { batTheme, datVaoLopNoi } from '../../lop-noi.testing';
import { CoreFormField, CoreInput } from './form-field';

@Component({
  imports: [CoreFormField, CoreInput],
  template: `
    <core-form-field id="sua" label="Họ tên"><input coreInput type="text" /></core-form-field>
    <core-form-field id="doc" label="Mã nhân viên"
      ><input coreInput type="text" readonly value="NV001"
    /></core-form-field>
    <core-form-field id="loi" label="Email" error="Sai định dạng"
      ><input coreInput type="text" readonly value="a"
    /></core-form-field>
  `,
})
class Host {}

describe('CoreFormField — hình thức', () => {
  function dung() {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const khung = (id: string) =>
      el.querySelector<HTMLElement>(`#${id} .core-form-field__control`)!;
    return { fixture, el, khung };
  }
  let tra: (() => void) | undefined;
  afterEach(() => {
    tra?.();
    tra = undefined;
    document.body.innerHTML = '';
  });

  it('chỉ đọc: nền trong suốt, viền nét đứt màu border-input-readonly, cỡ khung bằng ô sửa được', () => {
    const { khung } = dung();
    const doc = getComputedStyle(khung('doc'));
    expect(doc.backgroundColor).toBe('rgba(0, 0, 0, 0)');
    expect(doc.borderTopStyle).toBe('dashed');
    expect(doc.borderTopColor).toBe(giaTriToken('color', '--core-color-border-input-readonly'));
    expect(doc.borderTopWidth).toBe(getComputedStyle(khung('sua')).borderTopWidth);
    expect(khung('doc').getBoundingClientRect().height).toBe(
      khung('sua').getBoundingClientRect().height,
    );
    expect(getComputedStyle(khung('sua')).borderTopStyle).toBe('solid');
  });

  it('chỉ đọc nhưng có trạng thái (lỗi): viền theo trạng thái, nét liền', () => {
    const { khung } = dung();
    const loi = getComputedStyle(khung('loi'));
    expect(loi.borderTopStyle).toBe('solid');
    expect(loi.borderTopColor).toBe(giaTriToken('color', '--core-color-border-danger'));
  });

  it('chỉ đọc đang focus: viền focus nét liền', () => {
    const { el, khung } = dung();
    el.querySelector<HTMLInputElement>('#doc input')!.focus();
    const doc = getComputedStyle(khung('doc'));
    expect(doc.borderTopStyle).toBe('solid');
    expect(doc.borderTopColor).toBe(giaTriToken('color', '--core-color-border-input-focus'));
  });

  it('nhãn trường đọc --core-color-text-label', () => {
    const { el } = dung();
    expect(getComputedStyle(el.querySelector('#sua .core-form-field__label')!).color).toBe(
      giaTriToken('color', '--core-color-text-label'),
    );
  });

  it('trong lớp nổi, theme tối: nền ô nghỉ và rê đọc bg-input-raised (ô nhìn thấy trên hộp thoại)', async () => {
    tra = batTheme('dark');
    const { fixture, khung } = dung();
    datVaoLopNoi(fixture.nativeElement);
    const raised = giaTriToken('backgroundColor', '--core-color-bg-input-raised');
    expect(raised).not.toBe(giaTriToken('backgroundColor', '--core-color-bg-input'));
    expect(getComputedStyle(khung('sua')).backgroundColor).toBe(raised);
    await userEvent.hover(khung('sua'));
    expect(getComputedStyle(khung('sua')).backgroundColor).toBe(raised);
  });

  it('trong lớp nổi: ô chỉ đọc vẫn trong suốt, ô đang focus vẫn bg-input-focus', () => {
    tra = batTheme('dark');
    const { fixture, el, khung } = dung();
    datVaoLopNoi(fixture.nativeElement);
    expect(getComputedStyle(khung('doc')).backgroundColor).toBe('rgba(0, 0, 0, 0)');
    el.querySelector<HTMLInputElement>('#sua input')!.focus();
    expect(getComputedStyle(khung('sua')).backgroundColor).toBe(
      giaTriToken('backgroundColor', '--core-color-bg-input-focus'),
    );
  });
});
