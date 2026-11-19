// Ca bố cục của FormField (Design/Components/FormField.md): nhãn luôn trên ô ở mọi bề rộng; dòng chân giữ chỗ cố định
// nên hiện, đổi hay xoá thông điệp không dịch phần tử bên dưới; thông điệp dài cắt "…" và toàn văn có ở Tooltip.
// Đo trên Chromium thật, stylesheet toàn cục đã nạp. Thay hai khối ca ghim hành vi Fiori cũ (nhãn trái > 600, popup).
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { CoreFormField, CoreInput } from './form-field';

const khung = () =>
  new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
const rect = (el: Element) => el.getBoundingClientRect();

@Component({
  imports: [CoreFormField, CoreInput],
  template: `
    <div [style.inline-size.px]="rong()">
      <core-form-field label="Họ và tên" required [hideLabel]="anNhan()">
        <input coreInput type="text" />
      </core-form-field>
      <core-form-field label="Email" hint="Dùng email công việc." [error]="loi()">
        <input coreInput type="email" />
      </core-form-field>
      <core-form-field label="Ghi chú">
        <input coreInput type="text" />
      </core-form-field>
    </div>
  `,
})
class Host {
  readonly rong = signal(900);
  readonly anNhan = signal(false);
  readonly loi = signal<string | null>(null);
}

async function dung() {
  const fixture = TestBed.createComponent(Host);
  document.body.appendChild(fixture.nativeElement);
  fixture.detectChanges();
  await fixture.whenStable();
  await khung();
  const el: HTMLElement = fixture.nativeElement;
  const field = (i: number) => el.querySelectorAll<HTMLElement>('core-form-field')[i];
  const doi = async (f: () => void) => {
    f();
    fixture.detectChanges();
    await fixture.whenStable();
    await khung();
  };
  return { fixture, host: fixture.componentInstance, el, field, doi };
}

afterEach(() => (document.body.innerHTML = ''));

describe('CoreFormField — nhãn luôn trên ô', () => {
  it('cột rộng 900 (hơn 600): nhãn vẫn nằm trên ô, cùng mép trái, không có thuộc tính data-label-position', async () => {
    const { field } = await dung();
    const nhan = field(0).querySelector('.core-form-field__label')!;
    const o = field(0).querySelector('.core-form-field__control')!;
    expect(rect(nhan).bottom).toBeLessThanOrEqual(rect(o).top + 0.5);
    expect(rect(nhan).left).toBeCloseTo(rect(o).left, 0);
    expect(field(0).hasAttribute('data-label-position')).toBe(false);
  });

  it('đổi bề rộng cột qua ngưỡng 600 không đổi bố cục', async () => {
    const { host, field, doi } = await dung();
    const top = () => rect(field(0).querySelector('.core-form-field__control')!).top;
    const truoc = top();
    await doi(() => host.rong.set(400));
    expect(top()).toBeCloseTo(truoc, 0);
    expect(field(0).hasAttribute('data-label-position')).toBe(false);
  });
});

describe('CoreFormField — dòng chân giữ chỗ cố định', () => {
  it('trường không có hướng dẫn cũng chiếm một dòng chân: hai trường cùng cỡ cao bằng nhau', async () => {
    const { field } = await dung();
    // Họ và tên (không hướng dẫn) và Ghi chú (không hướng dẫn) cao bằng Email (có hướng dẫn).
    expect(rect(field(0)).height).toBeCloseTo(rect(field(1)).height, 0);
    expect(rect(field(2)).height).toBeCloseTo(rect(field(1)).height, 0);
    expect(field(0).querySelector('.core-form-field__footer')).not.toBeNull();
  });

  it('hiện, đổi rồi xoá lỗi: chiều cao field và vị trí trường bên dưới không đổi', async () => {
    const { host, field, doi } = await dung();
    const cao = rect(field(1)).height;
    const topDuoi = rect(field(2)).top;
    await doi(() => host.loi.set('Email chưa đúng định dạng.'));
    expect(rect(field(1)).height).toBeCloseTo(cao, 0);
    expect(rect(field(2)).top).toBeCloseTo(topDuoi, 0);
    await doi(() =>
      host.loi.set('Email đã có người dùng khác, nhập một email khác để tiếp tục lưu hồ sơ.'),
    );
    expect(rect(field(2)).top).toBeCloseTo(topDuoi, 0);
    await doi(() => host.loi.set(null));
    expect(rect(field(2)).top).toBeCloseTo(topDuoi, 0);
  });

  it('thông điệp nằm ở dòng chân, ngoài khung ô; hướng dẫn nhường chỗ rồi quay lại', async () => {
    const { host, field, doi } = await dung();
    expect(field(1).querySelector('.core-form-field__hint')).not.toBeNull();
    await doi(() => host.loi.set('Lỗi.'));
    const loi = field(1).querySelector<HTMLElement>('.core-form-field__error')!;
    expect(loi.closest('.core-form-field__footer')).not.toBeNull();
    expect(loi.closest('.core-form-field__control')).toBeNull();
    expect(rect(loi).top).toBeGreaterThanOrEqual(
      rect(field(1).querySelector('.core-form-field__control')!).bottom - 0.5,
    );
    expect(field(1).querySelector('.core-form-field__hint')).toBeNull();
    await doi(() => host.loi.set(null));
    expect(field(1).querySelector('.core-form-field__hint')).not.toBeNull();
  });

  it('thông điệp dài hơn một dòng bị cắt bằng "…" mà vẫn nằm đủ trong DOM cho aria-describedby', async () => {
    const { host, field, doi } = await dung();
    await doi(() => host.rong.set(180));
    const dai =
      'Email này đã được dùng cho một tài khoản khác trong hệ thống nên không thể dùng lại.';
    await doi(() => host.loi.set(dai));
    const chu = field(1).querySelector<HTMLElement>('.core-form-field__line-text')!;
    expect(getComputedStyle(chu).textOverflow).toBe('ellipsis');
    expect(chu.scrollWidth).toBeGreaterThan(chu.clientWidth);
    const input = field(1).querySelector('input')!;
    const mota = input.getAttribute('aria-describedby')!;
    expect(document.getElementById(mota)!.textContent).toContain(dai);
    // Không đổi cao: vẫn một dòng.
    expect(rect(chu).height).toBeLessThan(2 * parseFloat(getComputedStyle(chu).lineHeight));
  });
});
