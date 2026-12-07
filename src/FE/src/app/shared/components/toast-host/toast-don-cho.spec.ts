import { ToastDonCho, msLonNhat } from './toast-don-cho';

/**
 * Dồn chỗ toast bằng FLIP (ADR-0173, vai `toast-shift`; Toast.md mục *Chuyển động*). Đo trên Chromium thật: vùng giả là
 * cột flex neo ĐÁY khung nhìn như `core-toast` thật, nên thêm một toast mới ở dưới đẩy các toast trên nó lên — đúng cái
 * mà FLIP phải bù. Mỗi ca "có hoạt cảnh" đi cùng ca đối chứng khác đúng một điều kiện (toast mới, toast đang ra, thời
 * lượng 0, xê dịch dưới nửa điểm ảnh) — T12 ở `docs/RULES-CHUNG.md`.
 */
describe('msLonNhat', () => {
  it.each([
    ['150ms', 150],
    ['1s', 1000],
    ['0.5s', 500],
    ['1s, 0.5s', 1000],
    ['0.2s, 100ms', 200],
    ['0s', 0],
    ['', 0],
    ['abc', 0],
    ['  250ms ', 250],
  ])('"%s" → %d ms', (chuoi, ms) => {
    expect(msLonNhat(chuoi)).toBe(ms);
  });

  it('chuỗi chỉ có phần không đọc được cạnh phần đọc được: lấy phần đọc được', () => {
    expect(msLonNhat('abc, 300ms')).toBe(300);
  });
});

describe('ToastDonCho', () => {
  let host: HTMLElement;
  let donCho: ToastDonCho;

  beforeEach(() => {
    host = document.createElement('div');
    host.style.cssText =
      'position: fixed; inset-block-end: 0; inset-inline-start: 0; inline-size: 200px; display: flex; flex-direction: column; gap: 8px; margin: 0; padding: 0;';
    host.style.setProperty('--core-motion-duration-toast-shift', '200ms');
    host.style.setProperty('--core-motion-ease-standard', 'linear');
    document.body.appendChild(host);
    donCho = new ToastDonCho(host);
  });

  afterEach(() => {
    donCho.huy();
    host.remove();
  });

  function them(id: number, cao = 40): HTMLElement {
    const el = document.createElement('div');
    el.dataset['toastId'] = String(id);
    el.style.blockSize = `${cao}px`;
    el.style.boxSizing = 'border-box';
    host.appendChild(el);
    return el;
  }

  /** Hoạt cảnh Web Animations do mã chạy (không tính chuyển tiếp/hoạt cảnh CSS). */
  const flip = (el: HTMLElement): Animation[] =>
    el.getAnimations().filter((a) => !(a instanceof CSSTransition) && !(a instanceof CSSAnimation));

  const tuKeyframe = (a: Animation): number =>
    parseFloat(String((a.effect as KeyframeEffect).getKeyframes()[0]['transform']).replace(/[^\d.-]/g, ''));

  it('lần ghi đầu chỉ nhớ chỗ đứng, không chạy gì', () => {
    const a = them(1);
    donCho.chay();
    expect(flip(a)).toHaveLength(0);
  });

  it('toast phía trên bị đẩy lên khi toast mới vào dưới: chạy FLIP translateY từ chỗ cũ về 0, đúng thời lượng token', () => {
    const a = them(1);
    donCho.chay();
    const truoc = a.getBoundingClientRect().top;
    them(2);
    const sau = a.getBoundingClientRect().top;
    expect(sau).toBeLessThan(truoc);

    donCho.chay();

    const hoat = flip(a);
    expect(hoat).toHaveLength(1);
    const kf = (hoat[0].effect as KeyframeEffect).getKeyframes();
    expect(tuKeyframe(hoat[0])).toBeCloseTo(truoc - sau, 0);
    expect(kf[1]['transform']).toMatch(/^translateY\(0(px)?\)$/);
    expect(hoat[0].effect!.getComputedTiming().duration).toBe(200);
  });

  it('đối chứng: toast mới (chưa có chỗ cũ) không chạy FLIP — nó có hoạt cảnh vào riêng', () => {
    them(1);
    donCho.chay();
    const moi = them(2);
    donCho.chay();
    expect(flip(moi)).toHaveLength(0);
  });

  it('đối chứng: toast không đổi chỗ thì không chạy', () => {
    const a = them(1);
    donCho.chay();
    donCho.chay();
    expect(flip(a)).toHaveLength(0);
  });

  it('đối chứng: xê dịch dưới nửa điểm ảnh bị bỏ qua', () => {
    const a = them(1, 40);
    donCho.chay();
    host.style.insetBlockEnd = '0.3px';
    donCho.chay();
    expect(flip(a)).toHaveLength(0);
  });

  it('đối chứng: thời lượng 0 (giảm chuyển động đưa token về 0) không chạy gì dù toast đổi chỗ', () => {
    host.style.setProperty('--core-motion-duration-toast-shift', '0ms');
    const a = them(1);
    donCho.chay();
    them(2);
    donCho.chay();
    expect(flip(a)).toHaveLength(0);
  });

  it('đối chứng: toast đang ra (lớp toast--dong) bị bỏ qua và quên chỗ cũ — không FLIP cho nó', () => {
    const a = them(1);
    them(2);
    donCho.chay();
    a.classList.add('toast--dong');
    donCho.chay();
    them(3);
    donCho.chay();
    expect(flip(a)).toHaveLength(0);
  });

  it('chỗ cũ của toast đã gỡ bị quên: toast cùng id vào lại được coi là mới, không FLIP', () => {
    const a = them(1);
    donCho.chay();
    a.remove();
    donCho.chay();
    const lai = them(1);
    donCho.chay();
    expect(flip(lai)).toHaveLength(0);
  });

  it('dồn chỗ liên tiếp lúc hoạt cảnh trước còn chạy: huỷ hoạt cảnh cũ, chỉ còn MỘT hoạt cảnh, bắt đầu từ vị trí đang thấy', () => {
    const a = them(1);
    donCho.chay();
    them(2);
    donCho.chay();
    const dau = flip(a)[0];
    expect(dau).toBeDefined();
    dau.pause();
    dau.currentTime = 100;
    const dangThay = a.getBoundingClientRect().top;
    const dangDich = new DOMMatrixReadOnly(getComputedStyle(a).transform).m42;
    expect(dangDich, 'hoạt cảnh cũ đã đi được nửa đường').not.toBe(0);
    them(3);
    // Chỗ theo bố cục mới (bỏ phần dịch chuyển của hoạt cảnh cũ).
    const choMoi = a.getBoundingClientRect().top - dangDich;

    donCho.chay();

    const hoat = flip(a);
    expect(hoat).toHaveLength(1);
    expect(hoat[0]).not.toBe(dau);
    expect(dau.playState).toBe('idle');
    // Liền mạch: vị trí bắt đầu của hoạt cảnh mới (chỗ bố cục mới cộng khoảng dịch đầu) trùng vị trí vừa thấy, không nhảy.
    expect(choMoi + tuKeyframe(hoat[0])).toBeCloseTo(dangThay, 0);
  });

  it('huy huỷ mọi hoạt cảnh đang chạy', () => {
    const a = them(1);
    donCho.chay();
    them(2);
    donCho.chay();
    expect(flip(a)).toHaveLength(1);
    donCho.huy();
    expect(flip(a)).toHaveLength(0);
  });

  describe('chotChoDung — ghi chỗ đứng cuối của toast sắp ra', () => {
    it('ghi khoảng cách tới mép dưới vùng và bề rộng vào hai biến CSS', () => {
      them(1, 40);
      const b = them(2, 50);
      donCho.chotChoDung(2);
      expect(b.style.getPropertyValue('--_ra-cuoi')).toBe(
        `${host.clientHeight - b.offsetTop - b.offsetHeight}px`,
      );
      expect(b.style.getPropertyValue('--_ra-rong')).toBe(`${b.offsetWidth}px`);
    });

    it('toast ở trên: khoảng cách tới đáy lớn hơn toast ở dưới (đo đúng theo chỗ đứng)', () => {
      const a = them(1, 40);
      const b = them(2, 40);
      donCho.chotChoDung(1);
      donCho.chotChoDung(2);
      expect(parseFloat(a.style.getPropertyValue('--_ra-cuoi'))).toBeGreaterThan(
        parseFloat(b.style.getPropertyValue('--_ra-cuoi')),
      );
    });

    it('id không có trong vùng: không làm gì, không ném', () => {
      expect(() => donCho.chotChoDung(99)).not.toThrow();
    });
  });
});
