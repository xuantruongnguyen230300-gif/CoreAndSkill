// Ca hình thức của ValueHelp theo Design/Components/ValueHelp.md: hàng bảng chọn nhiều cao đúng hàng chọn một
// (--core-data-grid-row-height ≈ --core-size-row-md, ô tick không phình hàng), hàng giá trị hiện tại nền
// `--core-value-help-current-bg`, danh mục trống không kèm gợi ý "thử tìm", rê hàng trong hộp thoại (theme tối) đọc bậc
// `-raised`. Đo trên Chromium thật.
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { userEvent } from 'vitest/browser';

import { giaTriToken } from '../../do-token.testing';
import { batTheme, datVaoLopNoi } from '../../lop-noi.testing';
import { CoreValueHelp, CoreValueHelpColumn } from './value-help';

interface NV {
  code: string;
  name: string;
}

const NV: NV[] = [
  { code: 'NV-1', name: 'Nguyễn Văn An' },
  { code: 'NV-2', name: 'Trần Thị Bích' },
  { code: 'NV-3', name: 'Lê Hoàng Phúc' },
];

const COT: CoreValueHelpColumn<NV>[] = [
  { id: 'code', header: 'Mã', value: (e) => e.code },
  { id: 'name', header: 'Họ tên', value: (e) => e.name, rowHeader: true },
];

@Component({
  imports: [CoreValueHelp],
  template: `
    <core-value-help
      caption="Nhân viên"
      [items]="items()"
      [columns]="cot"
      [itemKey]="khoa"
      [itemLabel]="nhan"
      [multiple]="nhieu()"
      [(value)]="value"
      [(values)]="values"
      [(query)]="query"
    />
  `,
})
class Host {
  readonly items = signal<NV[]>(NV);
  readonly cot = COT;
  readonly khoa = (e: NV) => e.code;
  readonly nhan = (e: NV) => e.name;
  readonly nhieu = signal(false);
  readonly value = signal<string | null>('NV-2');
  readonly values = signal<string[]>([]);
  readonly query = signal('');
}

describe('CoreValueHelp — hình thức', () => {
  async function dung(nhieu = false) {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.nhieu.set(nhieu);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const hang = () => [...el.querySelectorAll<HTMLElement>('tbody tr[data-row]')];
    return { fixture, host: fixture.componentInstance, el, hang };
  }
  let tra: (() => void) | undefined;
  afterEach(() => {
    tra?.();
    tra = undefined;
    document.body.innerHTML = '';
  });

  it('chọn nhiều: hàng cao đúng bằng hàng chọn một (ô tick không phình hàng)', async () => {
    const mot = await dung(false);
    const caoMot = mot.hang()[0].getBoundingClientRect().height;
    mot.fixture.destroy();
    document.body.innerHTML = '';
    const nhieu = await dung(true);
    const cao = nhieu.hang().map((h) => h.getBoundingClientRect().height);
    expect(caoMot).toBe(parseFloat(giaTriToken('height', '--core-size-row-md')));
    for (const c of cao) expect(c).toBe(caoMot);
  });

  it('hàng giá trị hiện tại (chọn một): nền --core-color-bg-selected, vẫn kèm dải đầu hàng và dấu ✓', async () => {
    const { el } = await dung(false);
    const hang = el.querySelector<HTMLElement>('tbody tr[aria-current="true"]')!;
    expect(getComputedStyle(hang).backgroundColor).toBe(
      giaTriToken('backgroundColor', '--core-color-bg-selected'),
    );
    expect(hang.querySelector('.core-value-help__current')).not.toBeNull();
    expect(getComputedStyle(hang.firstElementChild!).backgroundImage).not.toBe('none');
  });

  it('danh mục trống (chưa gõ gì): không gợi ý "thử tìm"; có chữ tìm mà không khớp thì có', async () => {
    const { fixture, host, el } = await dung(false);
    host.items.set([]);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(el.querySelector('.core-value-help__empty')).not.toBeNull();
    expect(
      el.querySelector('.core-empty-state__description, .core-empty-state p')?.textContent ?? '',
    ).not.toContain('Thử tìm');
    host.query.set('zzz');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(el.querySelector('.core-value-help__empty')?.textContent).toContain('Thử tìm');
  });

  it('trong hộp thoại, theme tối: hàng rê đọc bg-surface-raised-hover; hàng hiện tại vẫn bg-selected', async () => {
    tra = batTheme('dark');
    const { fixture, el, hang } = await dung(false);
    datVaoLopNoi(fixture.nativeElement);
    const h = hang().find((x) => x.getAttribute('aria-current') !== 'true')!;
    await userEvent.hover(h);
    expect(getComputedStyle(h).backgroundColor).toBe(
      giaTriToken('backgroundColor', '--core-color-bg-surface-raised-hover'),
    );
    expect(
      getComputedStyle(el.querySelector('tbody tr[aria-current="true"]')!).backgroundColor,
    ).toBe(giaTriToken('backgroundColor', '--core-color-bg-selected'));
  });
});
