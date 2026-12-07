import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { giaTriToken } from '../../../../core/theme/do-token.testing';
import { DescriptionsHarness } from '../descriptions.harness';
import { CoreDescription, CoreDescriptions } from './descriptions';

@Component({
  imports: [CoreDescriptions, CoreDescription],
  template: `
    <dl coreDescriptions [columns]="columns()">
      <div coreDescription label="Mã">KT-TH</div>
      <div coreDescription label="Tên">Kế toán tổng hợp</div>
      <div coreDescription label="Mô tả" full>Lập báo cáo tài chính hằng tháng.</div>
    </dl>
  `,
})
class Host {
  readonly columns = signal<'auto' | 1 | 2 | 3>('auto');
}

describe('CoreDescriptions', () => {
  it('renders a valid description list: dl > div > dt + dd', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const dl = (fixture.nativeElement as HTMLElement).querySelector('dl')!;
    const items = [...dl.children];
    expect(items.map((i) => i.tagName)).toEqual(['DIV', 'DIV', 'DIV']);
    for (const item of items)
      expect([...item.children].map((c) => c.tagName)).toEqual(['DT', 'DD']);
    expect(items[0].querySelector('dt')!.textContent).toBe('Mã');
    expect(items[0].querySelector('dd')!.textContent).toContain('KT-TH');
  });

  it('spans a full row and switches column count', async () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const dl = (fixture.nativeElement as HTMLElement).querySelector('dl')!;
    expect(dl.children[2].hasAttribute('data-full')).toBe(true);
    expect(dl.children[0].hasAttribute('data-full')).toBe(false);
    expect(dl.dataset['columns']).toBe('auto');
    fixture.componentInstance.columns.set(2);
    await fixture.whenStable();
    expect(dl.dataset['columns']).toBe('2');
  });
});

@Component({
  imports: [CoreDescriptions, CoreDescription],
  template: `
    <div style="inline-size: 536px">
      <dl coreDescriptions>
        <div coreDescription label="Tên đăng nhập">an.nv</div>
        <div coreDescription label="Email">an.nv@don-vi-mau.example</div>
      </dl>
    </div>
  `,
})
class HostHaiMuc {}

describe('CoreDescriptions look and harness', () => {
  it('columns="auto": số mục ít hơn số cột vừa chỗ thì các mục chia đều bề rộng — email không gãy dòng vì cột tối thiểu quá hẹp', () => {
    const fixture = TestBed.createComponent(HostHaiMuc);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const [tenDangNhap, email] = Array.from(el.querySelectorAll<HTMLElement>('dd'));
    const dong = (dd: HTMLElement) => {
      const r = document.createRange();
      r.selectNodeContents(dd);
      return new Set(Array.from(r.getClientRects()).map((x) => Math.round(x.top))).size;
    };
    expect(email.getBoundingClientRect().width, 'hai mục chia đều ~ nửa danh sách').toBeGreaterThan(
      536 / 2 - 24,
    );
    expect(dong(email), 'email một dòng').toBe(1);
    expect(dong(tenDangNhap)).toBe(1);
  });

  it('label sits above the value in the semantic text colours; a long value wraps instead of stretching the column', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const dt = el.querySelector('dt')!;
    const dd = el.querySelector('dd')!;
    expect(dt.getBoundingClientRect().bottom).toBeLessThanOrEqual(dd.getBoundingClientRect().top);
    expect(getComputedStyle(dt).color).toBe(giaTriToken('color', '--core-color-text-subtle'));
    expect(getComputedStyle(dd).color).toBe(giaTriToken('color', '--core-color-text-default'));
    expect(getComputedStyle(dd).overflowWrap).toBe('anywhere');
    expect(dt.textContent).not.toContain(':');
  });

  it('harness reads columns, labels, values and full', async () => {
    const fixture = TestBed.createComponent(Host);
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const list = await loader.getHarness(DescriptionsHarness);
    expect(await list.getColumns()).toBe('auto');
    const items = await list.getItems();
    expect(items.length).toBe(3);
    expect(await items[1].getLabel()).toBe('Tên');
    expect(await items[1].getValueText()).toBe('Kế toán tổng hợp');
    expect(await items[2].isFull()).toBe(true);
    expect((await list.getItems({ label: 'Mã' })).length).toBe(1);
  });
});

@Component({
  imports: [CoreDescriptions, CoreDescription],
  template: `
    <div style="inline-size: 536px">
      <dl coreDescriptions>
        <div coreDescription label="Ghi chú" full multiline>{{ note }}</div>
        <div coreDescription label="Mô tả" full>{{ note }}</div>
      </dl>
    </div>
  `,
})
class HostNhieuDong {
  readonly note = 'Dòng một, có dấu phẩy.\nDòng hai có "nháy kép".\nDòng ba.';
}

describe('CoreDescription multiline', () => {
  const soDong = (dd: HTMLElement): number => {
    const r = document.createRange();
    r.selectNodeContents(dd);
    return new Set(Array.from(r.getClientRects()).map((x) => Math.round(x.top))).size;
  };

  it('multiline giữ chỗ xuống dòng có sẵn trong chữ; mục không khai giữ một dòng như HTML', async () => {
    const fixture = TestBed.createComponent(HostNhieuDong);
    fixture.detectChanges();
    const [nhieuDong, motDong] = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('dd'),
    );
    expect(getComputedStyle(nhieuDong).whiteSpace).toBe('pre-line');
    expect(soDong(nhieuDong), 'ba dòng như chuỗi').toBe(3);
    expect(getComputedStyle(motDong).whiteSpace).toBe('normal');
    expect(soDong(motDong), 'không khai multiline: gộp một dòng').toBe(1);
    expect(nhieuDong.textContent).toContain('"nháy kép"');

    const loader = TestbedHarnessEnvironment.loader(fixture);
    const [h1, h2] = await (await loader.getHarness(DescriptionsHarness)).getItems();
    expect(await h1.isMultiline()).toBe(true);
    expect(await h2.isMultiline()).toBe(false);
  });
});
