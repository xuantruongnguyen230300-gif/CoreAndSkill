// Ca hình thức của RadioGroup: legend của nhóm là nhãn trường — một màu `--core-color-text-label` như nhãn FormField
// (DESIGN.md §2), chữ phương án vẫn là chữ thân. Đo trên Chromium thật.
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { giaTriToken } from '../../../../core/theme/do-token.testing';
import { CoreRadio, CoreRadioGroup } from './radio-group';

@Component({
  imports: [CoreRadioGroup, CoreRadio],
  template: `
    <core-radio-group label="Loại hợp đồng" value="a">
      <core-radio value="a" label="Chính thức" />
      <core-radio value="b" label="Thử việc" />
    </core-radio-group>
  `,
})
class Host {}

describe('CoreRadioGroup — hình thức', () => {
  afterEach(() => (document.body.innerHTML = ''));

  it('legend đọc --core-color-text-label, chữ phương án đọc --core-color-text-default', () => {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(getComputedStyle(el.querySelector('.core-radio-group__label')!).color).toBe(
      giaTriToken('color', '--core-color-text-label'),
    );
    expect(getComputedStyle(el.querySelector('.core-radio__label')!).color).toBe(
      giaTriToken('color', '--core-color-text-default'),
    );
  });
});
