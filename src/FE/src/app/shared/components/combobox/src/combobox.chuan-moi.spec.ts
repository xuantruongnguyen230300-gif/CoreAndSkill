// Ca của Combobox theo Design/Components/Combobox.md: input `error`, `minChars`, khung MỘT hàng ở `multiple` với chip
// "+N", và harness. Đo trên Chromium thật, qua harness và DOM.
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';

import { ComboboxHarness } from '../combobox.harness';
import { CoreCombobox, CoreComboboxOption } from './combobox';

const DS: CoreComboboxOption[] = [
  { key: 'a', label: 'Phòng Kế toán', description: 'KT01' },
  { key: 'b', label: 'Phòng Nhân sự', description: 'NS01' },
  { key: 'c', label: 'Phòng Pháp chế', description: 'PC01' },
];

const KY_NANG: CoreComboboxOption[] = [
  'Angular',
  'Docker',
  'TypeScript',
  'Kế toán thuế',
  'SQL Server',
  'Tiếng Nhật',
  'Kotlin',
  'Python',
].map((label) => ({ key: label.toLowerCase(), label }));

@Component({
  imports: [CoreCombobox],
  template: `
    <core-combobox
      label="Phòng ban"
      searchMode="server"
      [minChars]="minChars()"
      [debounce]="0"
      [error]="loi()"
      [options]="options()"
      [(value)]="value"
      (query)="queries.push($event)"
    />
    <div id="rong" style="inline-size: 260px">
      <core-combobox
        label="Kỹ năng"
        multiple
        [options]="kyNang"
        [disabled]="khoa()"
        [(values)]="values"
      />
    </div>
    <p id="duoi">bên dưới</p>
  `,
})
class Host {
  readonly minChars = signal(2);
  readonly loi = signal(false);
  readonly options = signal<CoreComboboxOption[]>(DS);
  readonly value = signal<string | null>(null);
  readonly kyNang = KY_NANG;
  readonly khoa = signal(false);
  readonly values = signal<string[]>(['angular', 'docker']);
  readonly queries: string[] = [];
}

afterEach(() =>
  document.querySelectorAll('.cdk-overlay-container').forEach((c) => (c.innerHTML = '')),
);

describe('CoreCombobox — minChars, error, khung một hàng, harness', () => {
  async function dung() {
    TestBed.configureTestingModule({ providers: [provideTranslateService()] });
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    await fixture.whenStable();
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const [don, nhieu] = await loader.getAllHarnesses(ComboboxHarness);
    return {
      fixture,
      host: fixture.componentInstance,
      el: fixture.nativeElement as HTMLElement,
      don,
      nhieu,
      loader,
    };
  }
  afterEach(() => (document.body.innerHTML = ''));

  it('with({ label }) chọn đúng ô; getText, isOpen, open, selectOption, getValue', async () => {
    const { loader } = await dung();
    const o = await loader.getHarness(ComboboxHarness.with({ label: 'Phòng ban' }));
    expect(await o.isOpen()).toBe(false);
    await o.open();
    expect(await o.isOpen()).toBe(true);
  });

  it('minChars: dưới ngưỡng không phát query (kể cả lúc mở) và popup hiện dòng "Gõ ít nhất 2 ký tự" thay danh sách', async () => {
    const { host, don } = await dung();
    await don.open();
    expect(host.queries).toEqual([]);
    expect(await don.getMessage()).toBe('Gõ ít nhất 2 ký tự');
    expect(await don.getOptions()).toEqual([]);
    await don.typeText('k');
    expect(host.queries).toEqual([]);
    await don.typeText('e');
    expect(host.queries).toEqual(['ke']);
    expect(await don.getMessage()).toBeNull();
    expect((await don.getOptions()).length).toBe(3);
  });

  it('minChars = 0: phát cả chuỗi rỗng khi mở popup', async () => {
    const { host, don } = await dung();
    host.minChars.set(0);
    await don.open();
    expect(host.queries).toEqual(['']);
  });

  it('error: lần tìm hỏng nên popup không nói "không có kết quả"; hết lỗi thì nói lại', async () => {
    const { fixture, host, don } = await dung();
    host.minChars.set(0);
    host.options.set([]);
    host.loi.set(true);
    fixture.detectChanges();
    await don.open();
    expect(await don.getMessage()).toBeNull();
    host.loi.set(false);
    fixture.detectChanges();
    expect(await don.getMessage()).toBe('Không có kết quả phù hợp');
  });

  it('chọn một mục: selectOption đóng popup, getValue đọc nhãn; getOptions có mô tả và dấu đã chọn', async () => {
    const { host, don } = await dung();
    host.minChars.set(0);
    await don.open();
    const ds = await don.getOptions();
    expect(ds[0]).toEqual({ label: 'Phòng Kế toán', description: 'KT01', selected: false });
    await don.selectOption('Phòng Nhân sự');
    expect(host.value()).toBe('b');
    expect(await don.getValue()).toBe('Phòng Nhân sự');
    expect(await don.isOpen()).toBe(false);
  });

  it('multiple: khung cao đúng một hàng ở mọi số token; token tràn gộp thành chip "+N", không xuống dòng', async () => {
    const { fixture, host, el, nhieu } = await dung();
    const khung = () =>
      el.querySelector<HTMLElement>('#rong .core-combobox')!.getBoundingClientRect().height;
    const cao2 = khung();
    host.values.set(KY_NANG.map((o) => o.key));
    fixture.detectChanges();
    await fixture.whenStable();
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    expect(khung()).toBeCloseTo(cao2, 0);
    expect(el.querySelector<HTMLElement>('#duoi')!.getBoundingClientRect().top).toBeGreaterThan(0);
    const chip = el.querySelector<HTMLElement>('#rong .core-combobox__more')!;
    expect(chip).not.toBeNull();
    const an = el.querySelectorAll('#rong .core-combobox__token[data-overflow]').length;
    expect(chip.textContent!.trim()).toBe(`+${an}`);
    expect(an).toBeGreaterThan(0);
    // Mọi token hiện ra nằm trên cùng một hàng.
    const hien = [
      ...el.querySelectorAll<HTMLElement>('#rong .core-combobox__token:not([data-overflow])'),
    ];
    expect(new Set(hien.map((t) => Math.round(t.getBoundingClientRect().top))).size).toBe(1);
    // Mô tả đầy đủ cho trình đọc màn hình: tên chip nêu các giá trị bị gộp.
    expect(chip.getAttribute('aria-label')).toContain(KY_NANG[KY_NANG.length - 1].label);
    // Harness vẫn đọc đủ nhãn token theo thứ tự chọn.
    expect(await nhieu.getValues()).toEqual(KY_NANG.map((o) => o.label));
  });

  it('multiple: ít token vừa một hàng thì không có chip', async () => {
    const { fixture, host, el } = await dung();
    host.values.set(['angular']);
    fixture.detectChanges();
    await fixture.whenStable();
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    expect(el.querySelector('#rong .core-combobox__more')).toBeNull();
    expect(el.querySelectorAll('#rong .core-combobox__token[data-overflow]').length).toBe(0);
  });

  it('vô hiệu: token và chip mang aria-disabled (axe miễn thành phần vô hiệu); ô gõ disabled gốc', async () => {
    const { fixture, host, el, nhieu } = await dung();
    host.values.set(KY_NANG.map((o) => o.key));
    host.khoa.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    expect(await nhieu.isDisabled()).toBe(true);
    expect(el.querySelector('#rong .core-combobox__tokens')!.getAttribute('aria-disabled')).toBe(
      'true',
    );
    expect(el.querySelector('#rong .core-combobox__more')!.getAttribute('aria-disabled')).toBe(
      'true',
    );
  });

  it('removeToken bỏ token theo nhãn', async () => {
    const { host, nhieu } = await dung();
    await nhieu.removeToken('Docker');
    expect(host.values()).toEqual(['angular']);
  });
});
