// Ca hình thức của Segmented (Design/Components/Segmented.md, `segmented-controls`): các đoạn chữ cùng bề rộng (bằng
// đoạn rộng nhất), nhãn hiện (`showLabel`) là nhãn trường `--core-color-text-label`. Đo trên Chromium thật.
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { giaTriToken } from '../../../../core/theme/do-token.testing';
import { CoreSegmented, CoreSegmentedOption } from './segmented';

@Component({
  imports: [CoreSegmented],
  template: `
    <core-segmented id="chu" label="Kỳ" showLabel [options]="ky" value="month" />
    <core-segmented id="chu-sm" label="Lọc" size="sm" [options]="loc" value="all" />
    <core-segmented id="icon" label="Màu" iconOnly [options]="mau" value="light" />
  `,
})
class Host {
  readonly ky: CoreSegmentedOption[] = [
    { value: 'month', label: 'Tháng' },
    { value: 'quarter', label: 'Quý' },
    { value: 'year', label: 'Năm' },
  ];
  readonly loc: CoreSegmentedOption[] = [
    { value: 'all', label: 'Tất cả' },
    { value: 'locked', label: 'Đã khoá' },
  ];
  readonly mau: CoreSegmentedOption[] = [
    { value: 'light', label: 'Sáng', icon: 'light-mode' },
    { value: 'dark', label: 'Tối', icon: 'dark-mode' },
  ];
}

describe('CoreSegmented — hình thức', () => {
  function dung() {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const rong = (id: string) =>
      [...el.querySelectorAll<HTMLElement>(`#${id} .core-segmented__option`)].map(
        (o) => o.getBoundingClientRect().width,
      );
    return { el, rong };
  }
  afterEach(() => (document.body.innerHTML = ''));

  it('đoạn chữ cùng bề rộng, bằng đoạn rộng nhất ("Tháng" 3 đoạn, "Đã khoá" 2 đoạn)', () => {
    const { rong } = dung();
    for (const id of ['chu', 'chu-sm']) {
      const w = rong(id);
      expect(Math.max(...w) - Math.min(...w), `các đoạn của #${id}: ${w.join(', ')}`).toBeLessThan(
        0.5,
      );
    }
    expect(rong('chu')[0]).toBeGreaterThan(rong('icon')[0]);
  });

  it('đoạn chỉ icon cũng cùng bề rộng; chiều cao đoạn không đổi so với đường trượt', () => {
    const { el, rong } = dung();
    const w = rong('icon');
    expect(Math.abs(w[0] - w[1])).toBeLessThan(0.5);
    const duong = el.querySelector<HTMLElement>('#chu .core-segmented__track')!;
    expect(duong.getBoundingClientRect().height).toBe(
      parseFloat(giaTriToken('height', '--core-size-control-md')),
    );
  });

  it('nhãn hiện (legend) đọc --core-color-text-label', () => {
    const { el } = dung();
    expect(getComputedStyle(el.querySelector('#chu .core-segmented__label')!).color).toBe(
      giaTriToken('color', '--core-color-text-label'),
    );
  });
});
