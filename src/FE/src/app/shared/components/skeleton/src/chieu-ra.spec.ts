import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { giaTriToken } from '../../../../core/theme/do-token.testing';
import { choChuyenDongXong, laDangRa } from '../../chuyen-dong.testing';
import { coreNoiDungVao, coreSkeletonRa } from './chieu-ra';
import { CoreSkeleton } from './skeleton';

/**
 * Mờ chéo skeleton → nội dung (DESIGN.md §7 hàng *Skeleton → nội dung*, vai `skeleton-crossfade`; ADR-0173). Hai nửa: khung
 * giữ chỗ ra (`coreSkeletonRa`, gắn `(animate.leave)`) và nội dung vào (`coreNoiDungVao`, gắn `(animate.enter)`). Ca đo trên
 * Chromium thật, dùng chính CSS toàn cục `_mo-cheo.scss`. Mỗi ca có hoạt cảnh đi cùng ca đối chứng khác đúng một điều kiện
 * (T12 ở `docs/RULES-CHUNG.md`).
 */

const nghi = (ms: number): Promise<void> => new Promise((xong) => setTimeout(xong, ms));

let goc: HTMLElement;
beforeEach(() => {
  TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
  goc = document.createElement('div');
  document.body.appendChild(goc);
});
afterEach(() => goc.remove());

function su(el: HTMLElement) {
  const xong = vi.fn();
  return { event: { target: el, animationComplete: xong }, xong };
}

describe('coreSkeletonRa — khung giữ chỗ ra', () => {
  /** Khung chứa định vị, đệm lệch để toạ độ tương đối khác 0; khung giữ chỗ cỡ cố định và một anh em đứng sau. */
  function dung(viTriKhung: 'relative' | 'static' = 'relative') {
    goc.style.cssText = `position: ${viTriKhung}; padding: 5px 10px; inline-size: 300px; margin: 20px; border: 3px solid transparent;`;
    const khung = document.createElement('div');
    khung.style.cssText = 'inline-size: 100px; block-size: 20px; margin: 4px;';
    const anhEm = document.createElement('div');
    anhEm.style.blockSize = '10px';
    goc.append(khung, anhEm);
    return { khung, anhEm };
  }

  it('rời luồng bố cục NGAY tại chỗ đang đứng: cùng toạ độ, cùng kích thước, anh em không bị kéo lên', () => {
    const { khung, anhEm } = dung();
    const truoc = khung.getBoundingClientRect();
    const anhEmTruoc = anhEm.getBoundingClientRect().top;

    coreSkeletonRa(su(khung).event);

    const sau = khung.getBoundingClientRect();
    expect(getComputedStyle(khung).position).toBe('absolute');
    expect(sau.left).toBeCloseTo(truoc.left, 0);
    expect(sau.top).toBeCloseTo(truoc.top, 0);
    expect(sau.width).toBeCloseTo(truoc.width, 0);
    expect(sau.height).toBeCloseTo(truoc.height, 0);
    // Khung rời luồng thì anh em dồn lên chỗ của nó — nội dung thật chiếm chỗ, hai lớp chồng nhau, không đẩy nhau.
    expect(anhEm.getBoundingClientRect().top).toBeLessThan(anhEmTruoc);
  });

  it('cha định vị là static: neo vào gốc tài liệu nhưng vẫn đúng chỗ cũ', () => {
    const { khung } = dung('static');
    const truoc = khung.getBoundingClientRect();
    coreSkeletonRa(su(khung).event);
    const sau = khung.getBoundingClientRect();
    expect(sau.left).toBeCloseTo(truoc.left, 0);
    expect(sau.top).toBeCloseTo(truoc.top, 0);
  });

  it('cha là vùng cuộn đã cuộn: toạ độ bù scrollLeft, scrollTop của cha nên khung không nhảy', () => {
    goc.style.cssText =
      'position: relative; inline-size: 150px; block-size: 60px; overflow: auto; margin: 20px;';
    const dem = document.createElement('div');
    dem.style.cssText = 'block-size: 300px; inline-size: 400px;';
    const khung = document.createElement('div');
    khung.style.cssText = 'margin-block-start: 120px; margin-inline-start: 200px; inline-size: 50px; block-size: 20px;';
    dem.appendChild(khung);
    goc.appendChild(dem);
    goc.scrollTop = 100;
    goc.scrollLeft = 150;
    const truoc = khung.getBoundingClientRect();
    expect(goc.scrollTop, 'ca phải thật sự cuộn').toBe(100);

    coreSkeletonRa(su(khung).event);

    const sau = khung.getBoundingClientRect();
    expect(sau.left).toBeCloseTo(truoc.left, 0);
    expect(sau.top).toBeCloseTo(truoc.top, 0);
  });

  it('gắn dấu mờ-chéo-ra và dấu nhánh mờ thiết kế sẵn; mang inert và data-ra; mờ ra đúng thời lượng token skeleton-crossfade', () => {
    const { khung } = dung();
    coreSkeletonRa(su(khung).event);

    expect(khung.hasAttribute('data-core-skeleton-ra')).toBe(true);
    expect(khung.hasAttribute('data-core-fade')).toBe(true);
    expect(laDangRa(khung)).toBe(true);
    const ra = khung
      .getAnimations()
      .find((a) => (a as CSSAnimation).animationName.endsWith('-ra'));
    expect(ra, 'khung chạy keyframe -ra').toBeDefined();
    const ms =
      parseFloat(giaTriToken('transitionDuration', '--core-motion-duration-skeleton-crossfade')) *
      1000;
    expect(ra!.effect!.getComputedTiming().duration).toBe(ms);
    expect(getComputedStyle(khung).pointerEvents).toBe('none');
  });

  it('báo xong cho Angular sau khi mờ ra hết, rồi gỡ khung', async () => {
    const { khung } = dung();
    const { event, xong } = su(khung);
    coreSkeletonRa(event);
    expect(xong).not.toHaveBeenCalled();
    await choChuyenDongXong();
    expect(xong).toHaveBeenCalledTimes(1);
    expect(khung.isConnected).toBe(false);
  });
});

describe('coreNoiDungVao — nội dung vào', () => {
  function dung() {
    const el = document.createElement('div');
    el.innerHTML = '<span class="con">nội dung</span>';
    goc.appendChild(el);
    return el;
  }

  it('gắn dấu mờ vào và dấu nhánh mờ thiết kế sẵn; mờ vào đúng thời lượng token skeleton-crossfade', () => {
    const el = dung();
    coreNoiDungVao(su(el).event);

    expect(el.hasAttribute('data-core-mo-vao')).toBe(true);
    expect(el.hasAttribute('data-core-fade')).toBe(true);
    const vao = el.getAnimations().find((a) => (a as CSSAnimation).animationName.endsWith('-vao'));
    expect(vao, 'nội dung chạy keyframe -vao').toBeDefined();
    const ms =
      parseFloat(giaTriToken('transitionDuration', '--core-motion-duration-skeleton-crossfade')) *
      1000;
    expect(vao!.effect!.getComputedTiming().duration).toBe(ms);
  });

  it('nội dung đang vào vẫn nhận tương tác ngay: không inert, không pointer-events none', () => {
    const el = dung();
    coreNoiDungVao(su(el).event);
    expect(el.hasAttribute('inert')).toBe(false);
    expect(getComputedStyle(el).pointerEvents).not.toBe('none');
  });

  it('hết mờ vào: gỡ CẢ HAI dấu (dấu miễn không ở lại để khối giảm chuyển động F63 vẫn phủ chuyển động khác) và báo xong một lần', async () => {
    const el = dung();
    const { event, xong } = su(el);
    coreNoiDungVao(event);

    await choChuyenDongXong();

    expect(el.hasAttribute('data-core-mo-vao')).toBe(false);
    expect(el.hasAttribute('data-core-fade')).toBe(false);
    expect(xong).toHaveBeenCalledTimes(1);
  });

  it('đối chứng: animationend nổi lên từ phần tử CON không kết thúc nửa vào của phần tử gốc', () => {
    const el = dung();
    const { event, xong } = su(el);
    coreNoiDungVao(event);

    el.querySelector('.con')!.dispatchEvent(new Event('animationend', { bubbles: true }));

    expect(xong).not.toHaveBeenCalled();
    expect(el.hasAttribute('data-core-mo-vao')).toBe(true);
    // dọn: kết thúc thật.
    el.dispatchEvent(new Event('animationend'));
    expect(xong).toHaveBeenCalledTimes(1);
  });

  it('animationend của chính phần tử kết thúc ngay và chỉ một lần dù bắn hai lần', () => {
    const el = dung();
    const { event, xong } = su(el);
    coreNoiDungVao(event);
    el.dispatchEvent(new Event('animationend'));
    el.dispatchEvent(new Event('animationend'));
    expect(xong).toHaveBeenCalledTimes(1);
  });

  it('dự phòng: không animationend nào (tab ẩn) thì sau 1000 ms vẫn gỡ dấu và báo xong', async () => {
    const el = dung();
    // Chặn sự kiện thật để buộc đường dự phòng chạy.
    el.addEventListener('animationend', (e) => e.stopImmediatePropagation(), true);
    const { event, xong } = su(el);
    coreNoiDungVao(event);
    await nghi(900);
    expect(xong).not.toHaveBeenCalled();
    await nghi(250);
    expect(xong).toHaveBeenCalledTimes(1);
    expect(el.hasAttribute('data-core-mo-vao')).toBe(false);
  });
});

@Component({
  imports: [CoreSkeleton],
  template: `
    <div class="chua" style="position: relative; inline-size: 240px;">
      @if (dangTai()) {
        <core-skeleton id="gc" variant="text" (animate.leave)="ra($event)" />
      } @else {
        <p id="nd" (animate.enter)="vao($event)">Nội dung thật</p>
      }
    </div>
  `,
})
class MoCheoHost {
  readonly dangTai = signal(true);
  protected readonly ra = coreSkeletonRa;
  protected readonly vao = coreNoiDungVao;
}

describe('mờ chéo trong template thật (animate.leave + animate.enter của cùng @if)', () => {
  beforeEach(() => TestBed.configureTestingModule({ animationsEnabled: true }));

  it('dữ liệu về: khung giữ chỗ ra (inert, rời luồng) CHỒNG lên nội dung thật đang vào; hết hoạt cảnh chỉ còn nội dung sạch dấu', async () => {
    const fixture = TestBed.createComponent(MoCheoHost);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    await fixture.whenStable();
    const gc = fixture.nativeElement.querySelector('#gc') as HTMLElement;
    expect(gc).not.toBeNull();

    fixture.componentInstance.dangTai.set(false);
    fixture.detectChanges();
    await fixture.whenStable();

    const nd = fixture.nativeElement.querySelector('#nd') as HTMLElement;
    expect(nd, 'nội dung thật vào cùng khung hình').not.toBeNull();
    expect(gc.isConnected, 'khung giữ chỗ còn tới hết mờ ra').toBe(true);
    expect(laDangRa(gc)).toBe(true);
    expect(nd.hasAttribute('data-core-mo-vao')).toBe(true);
    const a = gc.getBoundingClientRect();
    const b = nd.getBoundingClientRect();
    expect(Math.abs(a.top - b.top), 'hai lớp chồng nhau, không đẩy nhau').toBeLessThan(2);

    await choChuyenDongXong();

    expect(gc.isConnected).toBe(false);
    expect(nd.hasAttribute('data-core-mo-vao')).toBe(false);
    expect(nd.hasAttribute('data-core-fade')).toBe(false);
    fixture.nativeElement.remove();
  });

  it('đối chứng: lần dựng đầu (không có khung bị gỡ) — nội dung không bị gắn dấu ra nào', async () => {
    const fixture = TestBed.createComponent(MoCheoHost);
    fixture.componentInstance.dangTai.set(false);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('[data-core-skeleton-ra]')).toBeNull();
    await choChuyenDongXong();
    fixture.nativeElement.remove();
  });
});
