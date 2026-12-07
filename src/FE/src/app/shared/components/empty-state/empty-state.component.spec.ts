import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';

import { giaTriToken } from '../../../core/theme/do-token.testing';
import { CoreEmptyState, type CoreEmptyStateVariant } from './public-api';
import { EmptyStateHarness } from './empty-state.harness';

@Component({
  imports: [CoreEmptyState],
  template: `
    <div [style.width.px]="rong()">
      <core-empty-state
        [variant]="variant()"
        [headingLevel]="cap()"
        title="Chưa có nhân viên nào"
        [description]="moTa()"
      >
        @if (coNut()) {
          <button coreEmptyActions type="button">Thêm nhân viên</button>
        }
      </core-empty-state>
    </div>
  `,
})
class Host {
  readonly rong = signal(900);
  readonly variant = signal<CoreEmptyStateVariant>('first-use');
  readonly cap = signal<1 | 2 | 3 | 4>(3);
  readonly moTa = signal<string | null>('Thêm nhân viên đầu tiên để bắt đầu quản lý hồ sơ.');
  readonly coNut = signal(true);
}

describe('CoreEmptyState — khối chữ căn giữa (EmptyState.md)', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let el: HTMLElement;

  beforeEach(() =>
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] }),
  );
  afterEach(() => el?.remove());

  async function dung(): Promise<EmptyStateHarness> {
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    el = fixture.nativeElement as HTMLElement;
    document.body.appendChild(el);
    await ve();
    return TestbedHarnessEnvironment.loader(fixture).getHarness(EmptyStateHarness);
  }

  async function ve(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
  }

  it('bảy biến thể phản ánh ra data-variant; không hình minh hoạ, không data-size, không data-illustration', async () => {
    const bang = await dung();
    for (const v of [
      'first-use',
      'no-results',
      'error',
      'no-permission',
      'not-configured',
      'not-found',
      'record-not-found',
    ] as const) {
      host.variant.set(v);
      await ve();
      expect(await bang.getVariant()).toBe(v);
    }
    const goc = el.querySelector('core-empty-state')!;
    expect(goc.querySelector('svg, img')).toBeNull();
    expect(goc.hasAttribute('data-size')).toBe(false);
    expect(goc.hasAttribute('data-illustration')).toBe(false);
  });

  it('tiêu đề là heading thật cấp headingLevel; mô tả; vùng hành động chiếu [coreEmptyActions]; rỗng thì ẩn', async () => {
    const bang = await dung();
    expect(await bang.getTitle()).toBe('Chưa có nhân viên nào');
    expect(await bang.getHeadingLevel()).toBe(3);
    host.cap.set(1);
    await ve();
    expect(await bang.getHeadingLevel()).toBe(1);
    expect(await bang.getDescription()).toBe('Thêm nhân viên đầu tiên để bắt đầu quản lý hồ sơ.');
    expect((await bang.getActions()).length).toBe(1);
    host.moTa.set(null);
    host.coNut.set(false);
    await ve();
    expect(await bang.getDescription()).toBeNull();
    expect(getComputedStyle(el.querySelector('.core-empty-state__hanh-dong')!).display).toBe(
      'none',
    );
  });

  it('khối chữ căn giữa, đệm dọc section-xl, đệm ngang inset-xl, mô tả màu subtle; mọi bề rộng không đổi hình dạng', async () => {
    await dung();
    const goc = el.querySelector<HTMLElement>('core-empty-state')!;
    const cs = getComputedStyle(goc);
    expect(cs.textAlign).toBe('center');
    expect(cs.paddingTop).toBe(giaTriToken('paddingTop', '--core-space-section-xl'));
    expect(cs.paddingLeft).toBe(giaTriToken('paddingLeft', '--core-space-inset-xl'));
    expect(getComputedStyle(el.querySelector('.core-empty-state__text')!).color).toBe(
      giaTriToken('color', '--core-color-text-subtle'),
    );
    const cao = goc.getBoundingClientRect().height;
    host.rong.set(900);
    await ve();
    expect(goc.getBoundingClientRect().height).toBe(cao);
  });

  it('khe giữa khối chữ và vùng hành động là --core-space-gap-xs (EmptyState.md mục Kích thước)', async () => {
    await dung();
    const goc = el.querySelector<HTMLElement>('core-empty-state')!;
    expect(getComputedStyle(goc).rowGap).toBe(giaTriToken('rowGap', '--core-space-gap-xs'));
  });

  it('không nền, không viền; không vùng aria-live; input title không để lại thuộc tính title gốc', async () => {
    await dung();
    const goc = el.querySelector<HTMLElement>('core-empty-state')!;
    const cs = getComputedStyle(goc);
    expect(cs.backgroundColor).toBe('rgba(0, 0, 0, 0)');
    expect(cs.borderTopWidth).toBe('0px');
    expect(goc.querySelector('[aria-live], [role="status"], [role="alert"]')).toBeNull();
    expect(goc.hasAttribute('title')).toBe(false);
  });
});
