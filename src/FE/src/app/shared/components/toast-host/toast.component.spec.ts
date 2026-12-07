import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component, inject, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';

import { provideBenHienLoiGhiLai } from '../../../core/hien-loi/ben-hien-loi.testing';
import type { ToastDismissReason } from '../../../core/toast/toast.model';
import { ToastService } from '../../../core/toast/toast.service';
import { giaTriToken } from '../../../core/theme/do-token.testing';
import { CoreToastList } from './toast.component';
import { ToastHarness } from './toast.harness';

// Nơi ghép giống `app.html`: truyền danh sách của service vào `items`, nghe `dismissed` rồi gọi `dismiss`.
@Component({
  imports: [CoreToastList],
  template: `
    <input id="o-nhap" aria-label="Ô nhập" />
    <button id="ngoai" type="button">Ngoài</button>
    <core-toast
      [items]="toast.danhSach()"
      (dismissed)="toast.dismiss($event.id, $event.reason)"
      (actionTriggered)="toast.kichHoat($event.id, $event.actionId)"
    />
  `,
})
class HostComponent {
  protected readonly toast = inject(ToastService);
}

const TOAST = '[data-toast-id]';

/** Design/Components/Toast.md: mục *Bốn tone*, *Thời gian tự tắt*, *Accessibility*. */
describe('CoreToastList', () => {
  let fixture: ComponentFixture<HostComponent>;
  let goc: HTMLElement;
  let toast: ToastService;

  async function ve(): Promise<void> {
    TestBed.tick();
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }

  async function dung<T = HostComponent>(kieu: new () => T = HostComponent as new () => T) {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideBenHienLoiGhiLai(),
        provideTranslateService({ lang: 'vi', fallbackLang: 'vi' }),
      ],
    });
    const f = TestBed.createComponent(kieu);
    fixture = f as unknown as ComponentFixture<HostComponent>;
    goc = f.nativeElement as HTMLElement;
    toast = TestBed.inject(ToastService);
    await ve();
    return TestbedHarnessEnvironment.loader(f);
  }

  const cacToast = (): HTMLElement[] => Array.from(goc.querySelectorAll<HTMLElement>(TOAST));
  const chuCua = (e: Element): string => (e.textContent ?? '').replace(/\s+/g, ' ').trim();
  const vungToast = (): HTMLElement => goc.querySelector<HTMLElement>('core-toast')!;
  const dangMo = (e: HTMLElement): boolean => e.classList.contains('toast--dong');
  const nutHanhDong = (): HTMLButtonElement | null =>
    goc.querySelector<HTMLButtonElement>('[data-role="action"]');

  afterEach(() => {
    vi.useRealTimers();
    toast?.clear();
  });

  describe('vùng đọc', () => {
    it('phần tử chủ mang aria-live từ lúc dựng, RỖNG, trước toast đầu tiên', async () => {
      const loader = await dung();

      const vung = await loader.getHarness(ToastHarness);

      expect(await vung.hasLiveRegion()).toBe(true);
      expect(await vung.getToasts()).toHaveLength(0);
      expect(vungToast().getAttribute('aria-live')).toBe('polite');
      expect(chuCua(vungToast())).toBe('');
    });

    it('vùng mang role="region" có tên chung.thongBao.vung', async () => {
      await dung();
      expect(vungToast().getAttribute('role')).toBe('region');
      expect(vungToast().getAttribute('aria-label')).toBe('chung.thongBao.vung');
    });
  });

  describe('bốn tone — hình dạng và mức đọc', () => {
    it.each([
      { tone: 'thanhCong', day: () => toast.thanhCong('Đã lưu.'), role: 'status' },
      { tone: 'thongTin', day: () => toast.thongTin('Đã lưu.'), role: 'status' },
      { tone: 'canhBao', day: () => toast.canhBao('Đã lưu.'), role: 'alert' },
      { tone: 'loi', day: () => toast.loi('Đã lưu.'), role: 'alert' },
    ])(
      '$tone → phần tử chữ mang role="$role" (polite cho thành công/thông tin, assertive cho cảnh báo/lỗi)',
      async ({ tone, day, role }) => {
        const loader = await dung();
        day();
        await ve();

        const [t] = await (await loader.getHarness(ToastHarness)).getToasts();
        expect(await t.getTone()).toBe(tone);
        expect(await t.getText()).toBe('Đã lưu.');
        expect(await t.getRole()).toBe(role);
        expect(goc.querySelectorAll('[role="alert"], [role="status"]')).toHaveLength(1);
      },
    );

    it('mỗi toast có icon đầu dòng; icon của bốn tone khác nhau; không nút đóng', async () => {
      await dung();
      toast.thanhCong('A.');
      toast.thongTin('B.');
      toast.canhBao('C.');
      toast.loi('D.');
      await ve();

      const icon = cacToast().map((t) => t.querySelector('core-icon')?.innerHTML ?? '');
      expect(icon.every((i) => i !== '')).toBe(true);
      expect(new Set(icon).size).toBe(4);
      expect(vungToast().querySelectorAll('button')).toHaveLength(0);
      expect(goc.querySelector('[data-role="close"]')).toBeNull();
    });

    it('viền đầu dòng đậm theo tone: màu --core-color-border-{tone}, dày --core-space-gap-sm', async () => {
      await dung();
      toast.thanhCong('A.');
      toast.thongTin('B.');
      toast.canhBao('C.');
      toast.loi('D.');
      await ve();

      const mong = [
        '--core-color-border-success',
        '--core-color-border-info',
        '--core-color-border-warning',
        '--core-color-border-danger',
      ];
      cacToast().forEach((t, i) => {
        const cs = getComputedStyle(t);
        expect(cs.borderInlineStartColor, `tone ${i}`).toBe(
          giaTriToken('borderInlineStartColor', mong[i]),
        );
        expect(cs.borderInlineStartWidth).toBe(giaTriToken('paddingTop', '--core-space-gap-sm'));
      });
    });

    it('hình: nền nhạt xếp trên nền khối nổi, bóng --core-elevation-pop, bo --core-radius-overlay, chữ bên trái, không backdrop-filter', async () => {
      await dung();
      toast.loi('Đã lưu.');
      await ve();

      const cs = getComputedStyle(cacToast()[0]);
      expect(cs.boxShadow).toBe(giaTriToken('boxShadow', '--core-elevation-pop'));
      expect(cs.backdropFilter).toBe('none');
      expect(cs.borderTopLeftRadius).toBe(
        giaTriToken('borderTopLeftRadius', '--core-radius-overlay'),
      );
      expect(cs.backgroundImage).toContain('linear-gradient');
      expect(cs.backgroundColor).toBe(
        giaTriToken('backgroundColor', '--core-color-bg-surface-raised'),
      );
      expect(cs.color).toBe(giaTriToken('color', '--core-color-text-default'));
    });

    it('tiêu đề + tối đa một dòng chi tiết; không details thì không có dòng đó', async () => {
      const loader = await dung();
      toast.loi('Không lưu được hồ sơ', { details: 'Mã theo dõi: abc' });
      toast.thanhCong('Đã lưu.');
      await ve();

      const [a, b] = await (await loader.getHarness(ToastHarness)).getToasts();
      expect(await a.getText()).toBe('Không lưu được hồ sơ');
      expect(await a.getDetails()).toBe('Mã theo dõi: abc');
      expect(await b.getDetails()).toBeNull();
    });

    it('toast không lấy focus: focus ở lại ô đang gõ', async () => {
      await dung();
      const o = goc.querySelector<HTMLInputElement>('#o-nhap')!;
      o.focus();

      toast.canhBao('Đã lưu.', { action: { id: 'tai', label: 'Tải' } });
      await ve();

      expect(document.activeElement).toBe(o);
      expect(goc.querySelector('[autofocus]')).toBeNull();
    });
  });

  describe('nút hành động', () => {
    it('nút là <button> thật nằm NGOÀI phần tử mang role; toast không action thì không nút', async () => {
      const loader = await dung();
      toast.canhBao('Đã thêm 5 dòng · 2 dòng lỗi', {
        details: 'Bỏ qua các cột không nhận ra: Khối.',
        action: { id: 'tai', label: 'Tải dòng lỗi' },
      });
      toast.loi('Không nút.');
      await ve();

      const [t] = await (await loader.getHarness(ToastHarness)).getToasts();
      expect(await t.getActionLabel()).toBe('Tải dòng lỗi');
      expect(nutHanhDong()!.tagName).toBe('BUTTON');
      expect(goc.querySelector('[role="alert"] button')).toBeNull();
      expect(vungToast().querySelectorAll('button')).toHaveLength(1);
    });

    it('bấm nút phát afterAction(action.id) mỗi lần bấm, KHÔNG đóng toast và không tắt toast bằng cú bấm thân', async () => {
      const loader = await dung();
      const ref = toast.canhBao('Kết quả', { action: { id: 'tai', label: 'Tải' } });
      const da: string[] = [];
      ref.afterAction.subscribe((id) => da.push(id));
      await ve();
      const [t] = await (await loader.getHarness(ToastHarness)).getToasts();

      await t.clickAction();
      await t.clickAction();
      await ve();

      expect(da).toEqual(['tai', 'tai']);
      expect(toast.danhSach()).toHaveLength(1);
      expect(dangMo(cacToast()[0])).toBe(false);
    });
  });

  describe('nhiều toast', () => {
    it('xếp cột: toast mới ở DƯỚI CÙNG, khe --core-space-gap-md, cùng mép phải; không toast nào chồng lên nhau', async () => {
      await dung();
      toast.thanhCong('Một.');
      toast.thongTin('Hai, câu dài hơn một chút.');
      await ve();

      const [a, b] = cacToast().map((e) => e.getBoundingClientRect());
      expect(b.top).toBeGreaterThan(a.top);
      expect(
        Math.abs(b.top - a.bottom - parseFloat(giaTriToken('paddingTop', '--core-space-gap-md'))),
      ).toBeLessThan(1);
      expect(Math.abs(a.right - b.right)).toBeLessThan(1);
    });

    it('hai toast CÙNG nội dung trong một nhịp → hai phần tử, không gộp', async () => {
      await dung();
      toast.thanhCong('Trùng.');
      toast.thanhCong('Trùng.');
      await ve();

      expect(cacToast()).toHaveLength(2);
    });
  });

  describe('đồng hồ — mọi toast tự tắt', () => {
    async function dungDongHoGia() {
      const loader = await dung();
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
      return loader;
    }

    async function chay(ms: number): Promise<void> {
      await vi.advanceTimersByTimeAsync(ms);
      await ve();
    }

    /** Thời lượng chuyển tiếp mờ ra mà toast đang mang (ms). */
    const moRaMs = (el: HTMLElement): number =>
      parseFloat(getComputedStyle(el).transitionDuration) * 1000;

    it.each([
      { ten: 'thanhCong', day: () => toast.thanhCong('A.'), ms: 4000 },
      { ten: 'thongTin', day: () => toast.thongTin('A.'), ms: 4000 },
      { ten: 'canhBao', day: () => toast.canhBao('A.'), ms: 8000 },
      { ten: 'loi', day: () => toast.loi('A.'), ms: 8000 },
      {
        ten: 'toast có nút (mọi tone)',
        day: () => toast.thanhCong('A.', { action: { id: 'x', label: 'X' } }),
        ms: 10000,
      },
    ])('$ten tự tắt sau $ms ms', async ({ day, ms }) => {
      await dungDongHoGia();
      day();
      await ve();

      await chay(ms - 1);
      expect(dangMo(cacToast()[0])).toBe(false);
      await chay(1);

      expect(dangMo(cacToast()[0])).toBe(true);
    });

    it('hết giờ → mờ ra và trượt sang phải theo vai toast: thời lượng --core-motion-duration-toast-exit, đường cong --core-motion-ease-toast-exit; mờ xong mới rời, lý do "timeout"', async () => {
      await dungDongHoGia();
      const ref = toast.thanhCong('Đã lưu.');
      const lyDo: ToastDismissReason[] = [];
      ref.afterDismissed.subscribe((r) => lyDo.push(r));
      await ve();

      await chay(4000);

      const el = cacToast()[0];
      expect(dangMo(el)).toBe(true);
      const cs = getComputedStyle(el);
      expect(cs.transitionProperty).toBe('opacity, transform');
      const thoiLuong =
        parseFloat(giaTriToken('transitionDuration', '--core-motion-duration-toast-exit')) * 1000;
      expect(moRaMs(el)).toBe(thoiLuong);
      expect(cs.transitionTimingFunction).toBe(
        `${giaTriToken('transitionTimingFunction', '--core-motion-ease-toast-exit')}, ${giaTriToken('transitionTimingFunction', '--core-motion-ease-toast-exit')}`,
      );

      await chay(thoiLuong - 1);
      expect(cacToast()).toHaveLength(1);
      await chay(1);

      expect(cacToast()).toHaveLength(0);
      expect(lyDo).toStrictEqual(['timeout']);
    });

    it('chiều ra KHÔNG đọc nhịp chung --core-motion-duration-normal (hai nhịp cùng lái một phần tử là lỗi cũ P1)', async () => {
      await dungDongHoGia();
      toast.thanhCong('Đã lưu.');
      await ve();
      await chay(4000);
      const thoiLuong =
        parseFloat(giaTriToken('transitionDuration', '--core-motion-duration-toast-exit')) * 1000;
      const chung =
        parseFloat(giaTriToken('transitionDuration', '--core-motion-duration-normal')) * 1000;
      expect(thoiLuong, 'hai token phải khác nhau thì ca này mới phân biệt được').not.toBe(chung);
      expect(moRaMs(cacToast()[0])).toBe(thoiLuong);
    });

    it('rê chuột lên toast → đồng hồ dừng; rời ra → đếm TIẾP phần còn lại, không đếm lại từ đầu', async () => {
      const loader = await dungDongHoGia();
      toast.thanhCong('Đã lưu.');
      await ve();
      const [t] = await (await loader.getHarness(ToastHarness)).getToasts();

      await chay(3000);
      await t.hover();
      await chay(20_000);
      expect(await t.isFadingOut()).toBe(false);

      await t.mouseAway();
      await chay(999);
      expect(await t.isFadingOut()).toBe(false);
      await chay(1);
      expect(dangMo(cacToast()[0])).toBe(true);
    });

    it('focus vào nút của toast → đồng hồ dừng; rời focus → đếm tiếp phần còn lại', async () => {
      await dungDongHoGia();
      toast.canhBao('Kết quả', { action: { id: 'tai', label: 'Tải' } });
      await ve();
      const nut = nutHanhDong()!;

      await chay(6000);
      nut.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
      await chay(30_000);
      expect(dangMo(cacToast()[0])).toBe(false);

      nut.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
      await chay(3999);
      expect(dangMo(cacToast()[0])).toBe(false);
      await chay(1);
      expect(dangMo(cacToast()[0])).toBe(true);
    });

    it('con trỏ và focus cùng giữ: chỉ đếm tiếp khi CẢ HAI đã thôi', async () => {
      await dungDongHoGia();
      toast.canhBao('Kết quả', { action: { id: 'tai', label: 'Tải' } });
      await ve();
      const el = cacToast()[0];
      const nut = nutHanhDong()!;

      nut.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
      el.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
      el.dispatchEvent(new MouseEvent('mouseout', { bubbles: true }));
      await chay(30_000);
      expect(dangMo(el)).toBe(false);

      nut.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
      await chay(10_000);
      expect(dangMo(el)).toBe(true);
    });

    it('bấm vào thân toast → tắt ngay: mờ ra rồi rời với lý do "close"', async () => {
      await dungDongHoGia();
      const ref = toast.loi('Một.');
      const lyDo: ToastDismissReason[] = [];
      ref.afterDismissed.subscribe((r) => lyDo.push(r));
      await ve();

      cacToast()[0].dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await ve();
      expect(dangMo(cacToast()[0])).toBe(true);

      await chay(1000);
      expect(cacToast()).toHaveLength(0);
      expect(lyDo).toStrictEqual(['close']);
    });

    it('bấm ra ngoài toast không làm gì: không toast nào mờ ra', async () => {
      await dungDongHoGia();
      toast.thanhCong('Một.');
      toast.loi('Hai.');
      await ve();

      const ngoai = goc.querySelector('#ngoai')!;
      ngoai.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      ngoai.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await ve();

      expect(cacToast().some((e) => dangMo(e))).toBe(false);
    });

    it('clear() gỡ ngay, kể cả toast đang mờ; không báo rời lần hai', async () => {
      await dungDongHoGia();
      const ref = toast.thanhCong('Một.');
      const lyDo: ToastDismissReason[] = [];
      ref.afterDismissed.subscribe((r) => lyDo.push(r));
      await ve();
      await chay(4000);

      toast.clear();
      await ve();
      await chay(2000);

      expect(cacToast()).toHaveLength(0);
      expect(lyDo).toStrictEqual(['dismiss']);
    });
  });

  describe('chuyển động vào, ra, dồn chỗ (ADR-0173, vai toast)', () => {
    /** Tạm dừng hoạt cảnh CSS vào của toast ở thời điểm 0 và đọc kiểu đã tính: khoảng trượt lúc bắt đầu. */
    function trangThaiLucDauVao(el: HTMLElement) {
      const vao = el.getAnimations().find((a) => (a as CSSAnimation).animationName?.endsWith('toast-vao'));
      expect(vao, 'toast chạy keyframe toast-vao').toBeDefined();
      vao!.pause();
      vao!.currentTime = 0;
      const cs = getComputedStyle(el);
      return { vao: vao!, opacity: cs.opacity, m41: new DOMMatrixReadOnly(cs.transform).m41 };
    }

    it('vào: trượt NGANG từ bên phải một khoảng bằng token --core-motion-distance-toast, mờ từ 0; thời lượng --core-motion-duration-toast-enter', async () => {
      await dung();
      toast.thanhCong('Đã lưu.');
      TestBed.tick();
      fixture.detectChanges();

      const { vao, opacity, m41 } = trangThaiLucDauVao(cacToast()[0]);

      expect(opacity).toBe('0');
      const khoang = parseFloat(giaTriToken('width', '--core-motion-distance-toast'));
      expect(khoang).toBeGreaterThan(0);
      expect(m41).toBeCloseTo(khoang, 0);
      const ms =
        parseFloat(giaTriToken('transitionDuration', '--core-motion-duration-toast-enter')) * 1000;
      expect(vao.effect!.getComputedTiming().duration).toBe(ms);
      vao.finish();
    });

    it('vào: không trượt dọc (translateY của keyframe vào bằng 0) — trục ngang, không phải lên từ dưới', async () => {
      await dung();
      toast.thanhCong('Đã lưu.');
      TestBed.tick();
      fixture.detectChanges();
      const el = cacToast()[0];
      const { vao } = trangThaiLucDauVao(el);
      expect(new DOMMatrixReadOnly(getComputedStyle(el).transform).m42).toBeCloseTo(0, 1);
      vao.finish();
    });

    it('ra: toast đang ra mang inert, rời luồng bố cục (absolute) và trượt sang phải một khoảng token', async () => {
      await dung();
      toast.thanhCong('A.');
      toast.thanhCong('B.');
      await ve();
      await Promise.allSettled(cacToast().flatMap((e) => e.getAnimations().map((a) => a.finished)));

      cacToast()[1].dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await ve();

      const ra = cacToast()[1];
      expect(dangMo(ra)).toBe(true);
      expect(ra.hasAttribute('inert')).toBe(true);
      expect(cacToast()[0].hasAttribute('inert')).toBe(false);
      const cs = getComputedStyle(ra);
      expect(cs.position).toBe('absolute');
      expect(cs.pointerEvents).toBe('none');
      // Đọc ĐÍCH của hai chuyển tiếp chiều ra từ keyframe của chúng, không đợi chúng chạy xong: hết giờ chuyển tiếp thì chính toast
      // gỡ phần tử khỏi DOM (hẹn báo rời), nên kiểu đã tính của phần tử khi đó là chuỗi rỗng.
      const dich = (prop: 'opacity' | 'transform'): string => {
        const t = ra
          .getAnimations()
          .find((x): x is CSSTransition => x instanceof CSSTransition && x.transitionProperty === prop);
        expect(t, `chuyển tiếp ${prop} của chiều ra`).toBeDefined();
        return String((t!.effect as KeyframeEffect).getKeyframes().at(-1)![prop]);
      };
      expect(dich('opacity')).toBe('0');
      const khoang = parseFloat(giaTriToken('width', '--core-motion-distance-toast'));
      expect(new DOMMatrixReadOnly(dich('transform')).m41).toBeCloseTo(khoang, 0);
    });

    it('đối chứng: toast không bị tắt không mang inert và vẫn trong luồng bố cục', async () => {
      await dung();
      toast.thanhCong('A.');
      await ve();
      const el = cacToast()[0];
      expect(el.hasAttribute('inert')).toBe(false);
      expect(getComputedStyle(el).position).not.toBe('absolute');
    });

    it('toast đang ra không nhận bấm: bấm lần hai vào nó không làm gì thêm (không báo rời hai lần)', async () => {
      await dung();
      const rois: number[] = [];
      toast.thanhCong('A.').afterDismissed.subscribe(() => rois.push(1));
      await ve();
      const el = cacToast()[0];
      el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await ve();
      await new Promise((xong) => setTimeout(xong, 600));
      await ve();
      expect(rois).toHaveLength(1);
    });

    it('dồn chỗ: toast mới vào dưới đẩy toast cũ lên — toast cũ chạy FLIP bằng hoạt cảnh transform (không phải chuyển tiếp CSS)', async () => {
      await dung();
      toast.thanhCong('Một.');
      await ve();
      await Promise.allSettled(cacToast()[0].getAnimations().map((a) => a.finished));
      const cu = cacToast()[0];

      toast.thanhCong('Hai.');
      await ve();

      const flip = cu
        .getAnimations()
        .filter((a) => !(a instanceof CSSTransition) && !(a instanceof CSSAnimation));
      expect(flip).toHaveLength(1);
      const kf = (flip[0].effect as KeyframeEffect).getKeyframes();
      expect(String(kf[0]['transform'])).toMatch(/^translateY\(-?[\d.]+px\)$/);
      expect(kf[1]['transform']).toMatch(/^translateY\(0(px)?\)$/);
      const ms =
        parseFloat(giaTriToken('transitionDuration', '--core-motion-duration-toast-shift')) * 1000;
      expect(flip[0].effect!.getComputedTiming().duration).toBe(ms);
      flip[0].finish();
    });

    it('đối chứng: toast mới không tự chạy FLIP (nó có hoạt cảnh vào riêng)', async () => {
      await dung();
      toast.thanhCong('Một.');
      toast.thanhCong('Hai.');
      await ve();
      const hai = cacToast()[1];
      const flip = hai
        .getAnimations()
        .filter((a) => !(a instanceof CSSTransition) && !(a instanceof CSSAnimation));
      expect(flip).toHaveLength(0);
    });
  });

  describe('bàn phím', () => {
    it('Esc khi focus trong toast tắt toast đó và đưa focus về main; Esc ở nơi khác không tắt', async () => {
      await dung();
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
      const main = document.createElement('main');
      document.body.appendChild(main);
      try {
        toast.canhBao('Kết quả', { action: { id: 'tai', label: 'Tải' } });
        await ve();
        goc
          .querySelector<HTMLElement>('#o-nhap')!
          .dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        expect(dangMo(cacToast()[0])).toBe(false);

        const nut = nutHanhDong()!;
        nut.focus();
        nut.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        await vi.advanceTimersByTimeAsync(2000);
        await ve();
        expect(toast.danhSach()).toHaveLength(0);
        expect(document.activeElement).toBe(main);
      } finally {
        main.remove();
      }
    });
  });

  describe('lớp nổi và vị trí', () => {
    it('phần tử chủ là popover="manual", đã hiện từ đầu (vùng đọc có trong cây truy cập)', async () => {
      await dung();

      expect(vungToast().getAttribute('popover')).toBe('manual');
      expect(vungToast().matches(':popover-open')).toBe(true);
    });

    it('vùng rỗng không chặn chuột; từng toast nhận chuột', async () => {
      await dung();

      expect(getComputedStyle(vungToast()).pointerEvents).toBe('none');

      toast.thanhCong('Đã lưu.');
      await ve();

      expect(getComputedStyle(cacToast()[0]).pointerEvents).toBe('auto');
    });

    it('toast luôn trên cùng: lớp nổi mở TRƯỚC không che toast đẩy sau', async () => {
      await dung();
      const lop = document.createElement('div');
      lop.setAttribute('popover', 'manual');
      lop.style.cssText = 'position: fixed; inset: 0; margin: 0; padding: 0; border: 0';
      document.body.appendChild(lop);
      lop.showPopover();
      try {
        toast.thanhCong('Toast đẩy sau khi lớp khác đã mở.');
        await ve();

        const hop = cacToast()[0].getBoundingClientRect();
        const tai = document.elementFromPoint(hop.left + hop.width / 2, hop.top + hop.height / 2);
        expect(vungToast().contains(tai), `phần tử trên cùng: ${tai?.tagName}`).toBe(true);
      } finally {
        lop.remove();
      }
    });

    it('toast luôn trên cùng: lớp nổi mở SAU khi toast đã hiện cũng không che nó', async () => {
      await dung();
      toast.thanhCong('Toast hiện trước khi lớp khác mở.');
      await ve();
      const lop = document.createElement('div');
      lop.setAttribute('popover', 'manual');
      lop.style.cssText = 'position: fixed; inset: 0; margin: 0; padding: 0; border: 0';
      document.body.appendChild(lop);
      try {
        lop.showPopover();
        // Trình duyệt phát `toggle` ở một tác vụ riêng; toast nghe nó để lên lại đầu top layer.
        await new Promise((xong) => setTimeout(xong, 0));
        await ve();

        const hop = cacToast()[0].getBoundingClientRect();
        const tai = document.elementFromPoint(hop.left + hop.width / 2, hop.top + hop.height / 2);
        expect(vungToast().contains(tai), `phần tử trên cùng: ${tai?.tagName}`).toBe(true);
      } finally {
        lop.remove();
      }
    });

    it('GÓC PHẢI DƯỚI khung nhìn, cách mép phải và đáy --core-space-section-xl; bề rộng tối đa --core-size-popover-md', async () => {
      await dung();
      toast.thanhCong('Đã lưu.');
      await ve();
      // Toast vào bằng `toast-vao` (trượt `translateY` từ dưới lên): đo vị trí sau khi nó đã vào xong, không giữa chừng.
      await Promise.all(
        cacToast()[0]
          .getAnimations()
          .map((a) => a.finished),
      );

      const hop = cacToast()[0].getBoundingClientRect();
      const mep = parseFloat(giaTriToken('paddingTop', '--core-space-section-xl'));
      expect(Math.abs(document.documentElement.clientWidth - hop.right - mep)).toBeLessThan(2);
      expect(Math.abs(window.innerHeight - hop.bottom - mep)).toBeLessThan(2);
      toast.thanhCong('Câu dài. '.repeat(40));
      await ve();
      const rong = cacToast()[1].getBoundingClientRect().width;
      expect(rong).toBeLessThanOrEqual(
        parseFloat(giaTriToken('width', '--core-size-popover-md')) + 0.5,
      );
    });

    it('thêm toast không đổi vị trí của component nào khác (DESIGN.md §9.1)', async () => {
      await dung();
      toast.thanhCong('Đã lưu.');
      await ve();
      const o = goc.querySelector<HTMLElement>('#o-nhap')!;
      const truoc = o.getBoundingClientRect().top;
      toast.thanhCong('Hai.');
      await ve();
      expect(o.getBoundingClientRect().top).toBe(truoc);
    });
  });
});
