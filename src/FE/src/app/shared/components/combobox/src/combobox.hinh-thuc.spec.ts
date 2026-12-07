// Ca hình thức của Combobox theo Design/Components/Combobox.md và DESIGN.md §2: khung cao đúng 32/28 (không cộng thêm
// viền của khung field), danh sách mở rộng ít nhất bằng khung, nền ô và mục đọc bậc `-raised` trên lớp nổi.
// Đo trên Chromium thật, qua harness và DOM.
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';

import { giaTriToken } from '../../../../core/theme/do-token.testing';
import { choChuyenDongXong } from '../../chuyen-dong.testing';
import { batTheme, datVaoLopNoi } from '../../lop-noi.testing';
import { guiPhim } from '../../phim.testing';
import { CoreFormField, CoreInput } from '../../form-field/public-api';
import { ComboboxHarness } from '../combobox.harness';
import { CoreCombobox, CoreComboboxOption } from './combobox';

const DS: CoreComboboxOption[] = [
  { key: 'a', label: 'Kế toán', description: 'KT' },
  { key: 'b', label: 'Nhân sự', description: 'NS' },
];

@Component({
  imports: [CoreCombobox, CoreFormField, CoreInput],
  template: `
    <div id="goc" style="inline-size: 22rem">
      <core-form-field id="ff-md" label="Phòng ban">
        <core-combobox label="Phòng ban" [options]="ds" />
      </core-form-field>
      <core-form-field id="ff-sm" label="Phòng ban nhỏ" size="sm">
        <core-combobox label="Phòng ban nhỏ" [options]="ds" />
      </core-form-field>
      <core-form-field id="ff-nhap" label="Họ tên"><input coreInput type="text" /></core-form-field>
      <core-form-field id="ff-nhap-sm" label="Họ tên nhỏ" size="sm"
        ><input coreInput type="text"
      /></core-form-field>
      <core-combobox id="don" label="Đứng một mình" [options]="ds" />
      <core-combobox id="don-doc" label="Đứng một mình chỉ đọc" readonly [options]="ds" />
      <core-form-field id="ff-doc" label="Chỉ đọc trong field" readonly>
        <core-combobox label="Chỉ đọc trong field" [options]="ds" />
      </core-form-field>
      <core-combobox id="don-sm" label="Đứng một mình nhỏ" size="sm" [options]="ds" />
    </div>
  `,
})
class Host {
  readonly ds = DS;
}

describe('CoreCombobox — hình thức', () => {
  async function dung() {
    TestBed.configureTestingModule({
      animationsEnabled: true, // `animate.leave` tắt sẵn trong TestBed (ADR-0173 qđ 10)
      providers: [provideTranslateService()],
    });
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const cao = (sel: string) => el.querySelector<HTMLElement>(sel)!.getBoundingClientRect().height;
    return { fixture, el, loader, cao };
  }
  let tra: (() => void) | undefined;
  afterEach(() => {
    tra?.();
    tra = undefined;
    document.querySelectorAll('.cdk-overlay-container').forEach((c) => (c.innerHTML = ''));
    document.body.innerHTML = '';
  });

  it('khung trong FormField cao đúng 32 (md) và 28 (sm), bằng ô nhập thường cạnh nó', async () => {
    const { cao } = await dung();
    const md = parseFloat(giaTriToken('height', '--core-size-control-md'));
    const sm = parseFloat(giaTriToken('height', '--core-size-control-sm'));
    expect(cao('#ff-nhap .core-form-field__control')).toBe(md);
    expect(cao('#ff-md .core-form-field__control')).toBe(md);
    expect(cao('#ff-nhap-sm .core-form-field__control')).toBe(sm);
    expect(cao('#ff-sm .core-form-field__control')).toBe(sm);
  });

  it('ô đứng một mình cao đúng 32 (md) và 28 (sm)', async () => {
    const { cao } = await dung();
    expect(cao('#don')).toBe(parseFloat(giaTriToken('height', '--core-size-control-md')));
    expect(cao('#don-sm')).toBe(parseFloat(giaTriToken('height', '--core-size-control-sm')));
  });

  it('danh sách mở rộng ít nhất bằng khung: trong FormField (khung của field) và đứng một mình', async () => {
    const { el, loader } = await dung();
    const [trongField, , dung1] = await loader.getAllHarnesses(ComboboxHarness);
    await trongField.open();
    // Đo bề rộng khi danh sách đã vào xong: giữa chừng nó đang phóng từ `scale` nhỏ, bề rộng đo được nhỏ hơn thật.
    await choChuyenDongXong();
    const popup = document.querySelector<HTMLElement>('.core-combobox__popup:not([data-ra])')!;
    const khung = el.querySelector<HTMLElement>('#ff-md .core-form-field__control')!;
    expect(popup.getBoundingClientRect().width).toBeGreaterThanOrEqual(
      khung.getBoundingClientRect().width - 0.5,
    );
    // Harness mở danh sách bằng `click` mà không đặt focus, nên phím phải nhắm thẳng vào ô — gửi vào `activeElement` thì rơi vào `<body>`.
    guiPhim('Escape', {}, el.querySelector<HTMLElement>('#ff-md input')!);
    expect(await trongField.isOpen(), 'Escape đóng danh sách đang mở').toBe(false);
    await choChuyenDongXong();
    await dung1.open();
    await choChuyenDongXong();
    const popup2 = document.querySelector<HTMLElement>('.core-combobox__popup:not([data-ra])')!;
    expect(popup2.getBoundingClientRect().width).toBeGreaterThanOrEqual(
      el.querySelector<HTMLElement>('#don')!.getBoundingClientRect().width - 0.5,
    );
  });

  it('trên lớp nổi, theme tối: ô đứng một mình đọc bg-input-raised (phần rê mục: e2e/trung-bay/re-chuot-hinh-thuc.spec.ts)', async () => {
    tra = batTheme('dark');
    const { fixture, el } = await dung();
    datVaoLopNoi(fixture.nativeElement);
    const o = el.querySelector<HTMLElement>('#don')!;
    expect(getComputedStyle(o).backgroundColor).toBe(
      giaTriToken('backgroundColor', '--core-color-bg-input-raised'),
    );
  });

  it('chỉ đọc: nền trong suốt, viền nét đứt border-input-readonly — đứng một mình và trong FormField; cỡ không đổi', async () => {
    const { el, cao } = await dung();
    const md = parseFloat(giaTriToken('height', '--core-size-control-md'));
    for (const sel of ['#don-doc', '#ff-doc .core-form-field__control']) {
      const c = getComputedStyle(el.querySelector(sel)!);
      expect(c.backgroundColor, sel).toBe('rgba(0, 0, 0, 0)');
      expect(c.borderTopStyle, sel).toBe('dashed');
      expect(c.borderTopColor, sel).toBe(
        giaTriToken('color', '--core-color-border-input-readonly'),
      );
      expect(cao(sel), sel).toBe(md);
    }
  });
});
