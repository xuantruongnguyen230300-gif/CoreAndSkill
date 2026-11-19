// Ca hình thức của Switch theo Design/Components/Switch.md và DESIGN.md §2: công tắc chỉ đọc theo hình chỉ đọc chung —
// rãnh trong suốt, viền nét đứt thật, núm `icon-subtle` — và vẫn có vòng focus; nhãn trên của công tắc là nhãn trường
// (`text-label`), nhãn cùng hàng là chữ thân. Đo trên Chromium thật.
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { userEvent } from 'vitest/browser';

import { giaTriToken } from '../../do-token.testing';
import { CoreSwitch } from './switch';

@Component({
  imports: [CoreSwitch],
  template: `
    <core-switch id="doc" label="Chế độ duyệt nhanh" readonly [checked]="true" />
    <core-switch id="doc-tat" label="Chế độ ẩn" readonly />
    <core-switch id="tren" label="Nhận thông báo" labelPosition="top" />
    <core-switch id="cung-hang" label="Gửi email" />
  `,
})
class Host {}

describe('CoreSwitch — hình thức', () => {
  function dung() {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const rang = (id: string) => el.querySelector<HTMLElement>(`#${id} .core-switch__track`)!;
    return { el, rang };
  }
  afterEach(() => (document.body.innerHTML = ''));

  it('chỉ đọc: rãnh trong suốt, viền nét đứt thật màu border-input-readonly, cỡ rãnh không đổi', () => {
    const { rang } = dung();
    const thuong = rang('tren').getBoundingClientRect();
    for (const id of ['doc', 'doc-tat']) {
      const r = getComputedStyle(rang(id));
      expect(r.backgroundColor, id).toBe('rgba(0, 0, 0, 0)');
      expect(r.borderTopStyle, id).toBe('dashed');
      expect(r.borderTopColor, id).toBe(giaTriToken('color', '--core-color-border-input-readonly'));
      expect(rang(id).getBoundingClientRect().width, id).toBe(thuong.width);
      expect(rang(id).getBoundingClientRect().height, id).toBe(thuong.height);
    }
  });

  it('chỉ đọc: núm màu icon-subtle (thấy được trên rãnh trong suốt), giữ vị trí bật/tắt, núm vẫn nằm trong rãnh', () => {
    const { el, rang } = dung();
    const num = (id: string) => el.querySelector<HTMLElement>(`#${id} .core-switch__thumb`)!;
    expect(getComputedStyle(num('doc')).backgroundColor).toBe(
      giaTriToken('backgroundColor', '--core-color-icon-subtle'),
    );
    const bat = num('doc').getBoundingClientRect();
    const tat = num('doc-tat').getBoundingClientRect();
    expect(bat.left - rang('doc').getBoundingClientRect().left).toBeGreaterThan(
      tat.left - rang('doc-tat').getBoundingClientRect().left,
    );
    // Viền không đẩy núm: khoảng cách núm tới mép rãnh ở trạng thái tắt bằng công tắc thường.
    const thuongTat = el
      .querySelector<HTMLElement>('#tren .core-switch__thumb')!
      .getBoundingClientRect();
    expect(tat.left - rang('doc-tat').getBoundingClientRect().left).toBe(
      thuongTat.left - rang('tren').getBoundingClientRect().left,
    );
    expect(tat.top - rang('doc-tat').getBoundingClientRect().top).toBe(
      thuongTat.top - rang('tren').getBoundingClientRect().top,
    );
  });

  it('chỉ đọc vẫn nhận focus và có vòng focus (bóng --core-focus-ring-color trên rãnh)', async () => {
    const { el, rang } = dung();
    await userEvent.keyboard('{Tab}');
    const nut = el.querySelector<HTMLElement>('#doc button')!;
    expect(document.activeElement).toBe(nut);
    expect(nut.matches(':focus-visible')).toBe(true);
    expect(getComputedStyle(rang('doc')).boxShadow).toContain(
      giaTriToken('color', '--core-focus-ring-color'),
    );
    expect(getComputedStyle(rang('doc')).borderTopStyle).toBe('dashed');
  });

  it('nhãn trên: --core-color-text-label; nhãn cùng hàng: --core-color-text-default', () => {
    const { el } = dung();
    expect(getComputedStyle(el.querySelector('#tren .core-switch__label')!).color).toBe(
      giaTriToken('color', '--core-color-text-label'),
    );
    expect(getComputedStyle(el.querySelector('#cung-hang .core-switch__label')!).color).toBe(
      giaTriToken('color', '--core-color-text-default'),
    );
  });
});
