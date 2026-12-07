import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { provideTranslateService } from '@ngx-translate/core';

import { CoreBusyIndicator } from './busy-indicator.component';
import { giaTriToken } from '../../../core/theme/do-token.testing';
import { BusyIndicatorHarness } from './busy-indicator.harness';

@Component({
  imports: [CoreBusyIndicator],
  template: `
    <div class="vung" style="position: relative">
      <button type="button" class="nut">Một nút trong vùng</button>
      <core-busy-indicator
        [busy]="busy()"
        [delay]="delay()"
        [label]="label()"
        [variant]="variant()"
      />
    </div>
  `,
})
class HostComponent {
  readonly busy = signal(false);
  readonly delay = signal(1000);
  readonly label = signal<string | null>(null);
  readonly variant = signal<'overlay' | 'inline'>('overlay');
}

/** BusyIndicator.md §Trạng thái, §Accessibility, §API dự kiến. Đồng hồ giả tiến quá `delay` mới đo (ADR-0130). */
describe('CoreBusyIndicator', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  });
  afterEach(() => vi.useRealTimers());

  function dung() {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideTranslateService()],
    });
    const fixture = TestBed.createComponent(HostComponent);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const goc = fixture.nativeElement as HTMLElement;
    const vung = goc.querySelector<HTMLElement>('.vung')!;
    const nut = goc.querySelector<HTMLButtonElement>('.nut')!;
    const chiBao = goc.querySelector<HTMLElement>('core-busy-indicator')!;
    const harness = () =>
      TestbedHarnessEnvironment.harnessForFixture(fixture, BusyIndicatorHarness);
    const tien = async (ms: number) => {
      vi.advanceTimersByTime(ms);
      fixture.detectChanges();
      await fixture.whenStable();
    };
    return {
      fixture,
      host: fixture.componentInstance,
      vung,
      nut,
      chiBao,
      harness,
      tien,
      don: () => fixture.nativeElement.remove(),
    };
  }

  it('busy tắt: không hiện gì, vùng chứa không mang aria-busy', async () => {
    const { vung, chiBao, harness, don } = dung();
    expect(await (await harness()).isShown()).toBe(false);
    expect(vung.hasAttribute('aria-busy')).toBe(false);
    expect(chiBao.querySelector('[role="progressbar"]')).toBeNull();
    don();
  });

  it('busy bật: vùng chứa mang aria-busy NGAY; chỉ báo chỉ hiện sau delay mặc định 1000 ms', async () => {
    const { host, vung, harness, tien, fixture, don } = dung();
    host.busy.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(vung.getAttribute('aria-busy')).toBe('true');
    expect(await (await harness()).isShown()).toBe(false);
    await tien(999);
    expect(await (await harness()).isShown()).toBe(false);
    await tien(1);
    expect(await (await harness()).isShown()).toBe(true);
    don();
  });

  it('busy tắt trước delay: không bao giờ hiện, aria-busy gỡ', async () => {
    const { host, vung, harness, tien, fixture, don } = dung();
    host.busy.set(true);
    fixture.detectChanges();
    await tien(500);
    host.busy.set(false);
    fixture.detectChanges();
    await tien(1000);
    expect(await (await harness()).isShown()).toBe(false);
    expect(vung.hasAttribute('aria-busy')).toBe(false);
    don();
  });

  it('delay 0: hiện ngay khi bật', async () => {
    const { host, harness, fixture, don } = dung();
    host.delay.set(0);
    host.busy.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(await (await harness()).isShown()).toBe(true);
    don();
  });

  it('lớp phủ: role progressbar không giá trị hiện tại, min 0, max 100; tên "Bận" (chung.dangBan), valuetext "Vui lòng chờ" (chung.vuiLongCho), tabindex 0; vòng quay aria-hidden', async () => {
    const { host, chiBao, harness, tien, fixture, don } = dung();
    host.busy.set(true);
    fixture.detectChanges();
    await tien(1000);
    const p = chiBao.querySelector('[role="progressbar"]')!;
    expect(p).not.toBeNull();
    expect(p.hasAttribute('aria-valuenow')).toBe(false);
    expect(p.getAttribute('aria-valuemin')).toBe('0');
    expect(p.getAttribute('aria-valuemax')).toBe('100');
    expect(p.getAttribute('tabindex')).toBe('0');
    expect(await (await harness()).getLabel()).toBe('chung.dangBan');
    expect(await (await harness()).getValueText()).toBe('chung.vuiLongCho');
    expect(chiBao.querySelector('.core-busy-indicator__spinner')!.getAttribute('aria-hidden')).toBe(
      'true',
    );
    expect(chiBao.querySelectorAll('.core-busy-indicator__spinner')).toHaveLength(1);
    don();
  });

  it('vòng quay là chỉ báo chờ lặp (luật F63): mang data-core-loop (lớp phủ thì không); quay tuyến tính theo --core-motion-duration-loop', async () => {
    const { host, chiBao, tien, fixture, don } = dung();
    host.busy.set(true);
    fixture.detectChanges();
    await tien(1000);
    const vong = chiBao.querySelector('.core-busy-indicator__spinner')!;
    expect(vong.hasAttribute('data-core-loop')).toBe(true);
    // Dấu đặt trên vòng quay, không trên lớp phủ (lớp phủ còn mờ vào — chuyển động người dùng phải tắt được).
    expect(
      chiBao.querySelector('.core-busy-indicator__panel')!.hasAttribute('data-core-loop'),
    ).toBe(false);
    const cs = getComputedStyle(vong);
    expect(cs.animationName).toBe('core-busy-spin');
    expect(cs.animationTimingFunction).toBe('linear');
    expect(cs.animationIterationCount).toBe('infinite');
    expect(cs.animationDuration).toBe(
      giaTriToken('animationDuration', '--core-motion-duration-loop'),
    );
    // Giảm chuyển động đổi token nhịp ở khối toàn cục (sinh-chuyen-dong.css) — component không có quy tắc riêng.
    don();
  });

  it('hình: vòng đường kính theo cỡ, lớp phủ là nền bề mặt pha — không backdrop-filter, không bóng', async () => {
    const { host, chiBao, tien, fixture, don } = dung();
    host.busy.set(true);
    fixture.detectChanges();
    await tien(1000);
    const vong = getComputedStyle(chiBao.querySelector('.core-busy-indicator__spinner')!);
    expect(vong.width).toBe(giaTriToken('width', '--core-size-icon-lg'));
    const phu = getComputedStyle(chiBao.querySelector('.core-busy-indicator__panel')!);
    expect(phu.backdropFilter).toBe('none');
    expect(phu.boxShadow).toBe('none');
    expect(phu.backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
    don();
  });

  it('label do nơi dùng truyền thắng câu mặc định', async () => {
    const { host, harness, tien, fixture, don } = dung();
    host.label.set('Đang tải bảng');
    host.busy.set(true);
    fixture.detectChanges();
    await tien(1000);
    expect(await (await harness()).getLabel()).toBe('Đang tải bảng');
    don();
  });

  it('lớp phủ hiện khi vùng đang giữ focus: focus lên lớp phủ, phần tử dưới thành inert; tắt thì trả focus', async () => {
    const { host, nut, chiBao, tien, fixture, don } = dung();
    nut.focus();
    expect(document.activeElement).toBe(nut);
    host.busy.set(true);
    fixture.detectChanges();
    await tien(1000);
    const lopPhu = chiBao.querySelector<HTMLElement>('.core-busy-indicator__panel')!;
    expect(document.activeElement).toBe(lopPhu);
    expect(nut.inert).toBe(true);
    host.busy.set(false);
    fixture.detectChanges();
    await tien(0);
    expect(nut.inert).toBe(false);
    expect(document.activeElement).toBe(nut);
    don();
  });

  it('inline: không chặn, không chạm vùng chứa, lớp phủ không nhận focus', async () => {
    const { host, vung, nut, chiBao, tien, fixture, don } = dung();
    host.variant.set('inline');
    host.busy.set(true);
    fixture.detectChanges();
    await tien(1000);
    expect(vung.hasAttribute('aria-busy')).toBe(false);
    expect(nut.inert).toBe(false);
    expect(chiBao.querySelector('.core-busy-indicator__panel')!.hasAttribute('tabindex')).toBe(
      false,
    );
    don();
  });
});
