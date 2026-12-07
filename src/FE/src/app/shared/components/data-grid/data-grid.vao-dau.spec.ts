import { type ComponentFixture, TestBed } from '@angular/core/testing';

import { giaTriToken } from '../../../core/theme/do-token.testing';
import { laDangRa } from '../chuyen-dong.testing';
import { ChuLuoi, cauHinhThu } from './data-grid-host.testing';

/**
 * Hàng lưới hiện lần lượt CHỈ ở lần dữ liệu về đầu tiên, và hàng giữ chỗ mờ chéo ra (DataGrid.md hàng `loading`; DESIGN.md
 * §7 hàng *Hàng lưới khi dữ liệu về lần đầu*, *Skeleton → nội dung*; ADR-0173). Logic bật/tắt dấu `data-vao` có spec riêng ở
 * `data-grid-vao-dau.spec.ts`; ở đây đo trên lưới thật. Đồng hồ giả chỉ `setTimeout`, `clearTimeout`, `Date` như spec lưới
 * khác — nên ca này không dùng `choChuyenDongXong` (nó chờ bằng hẹn giờ); chờ hoạt cảnh bằng `Animation.finished`.
 * `animate.leave` tắt sẵn trong TestBed nên bật `animationsEnabled`.
 */
describe('CoreDataGrid — hiện lần đầu và mờ chéo hàng giữ chỗ', () => {
  let fixture: ComponentFixture<ChuLuoi>;
  let host: ChuLuoi;

  beforeEach(async () => {
    cauHinhThu();
    TestBed.configureTestingModule({ animationsEnabled: true });
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
    fixture = TestBed.createComponent(ChuLuoi);
    host = fixture.componentInstance;
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
  });

  afterEach(() => {
    vi.useRealTimers();
    (fixture.nativeElement as HTMLElement).remove();
  });

  const goc = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const xong = async (): Promise<void> => {
    await fixture.whenStable();
    TestBed.tick();
  };
  const tienToi = async (ms: number): Promise<void> => {
    vi.advanceTimersByTime(ms);
    await xong();
  };
  const than = (): HTMLElement | null =>
    goc().querySelector<HTMLElement>('tbody.than:not(.than--giu-cho)');
  const hang = (): HTMLElement[] => [...goc().querySelectorAll<HTMLElement>('tbody.than tr[data-row]')];
  const tenHoatCanh = (el: HTMLElement): string[] =>
    el.getAnimations().map((a) => (a as CSSAnimation).animationName);

  it('dữ liệu về lần đầu: thân mang data-vao, mỗi hàng chạy keyframe hàng vào và mang nhánh mờ thiết kế sẵn', async () => {
    host.trangThai.set('loading-first');
    await tienToi(400);
    host.trangThai.set('ready');
    await xong();

    expect(than()!.hasAttribute('data-vao')).toBe(true);
    const hangDau = hang()[0];
    expect(hang().length).toBe(20);
    expect(hang().every((h) => h.hasAttribute('data-core-fade'))).toBe(true);
    expect(tenHoatCanh(hangDau).some((t) => t.endsWith('luoi-hang-vao'))).toBe(true);
  });

  it('lần lượt: hàng thứ k trễ (k − 1) bước, hàng thứ mười một trở đi cùng bậc hàng thứ mười (trần mười hàng)', async () => {
    host.trangThai.set('loading-first');
    await tienToi(400);
    host.trangThai.set('ready');
    await xong();

    const buoc = parseFloat(giaTriToken('transitionDuration', '--core-motion-stagger-row')) * 1000;
    expect(buoc, 'Rõ: bước trễ lớn hơn 0 thì ca này mới đo được').toBeGreaterThan(0);
    const tre = (h: HTMLElement) => parseFloat(getComputedStyle(h).animationDelay) * 1000;
    const hs = hang();
    expect(tre(hs[0])).toBeCloseTo(0, 0);
    expect(tre(hs[1])).toBeCloseTo(buoc, 0);
    expect(tre(hs[8])).toBeCloseTo(8 * buoc, 0);
    expect(tre(hs[9])).toBeCloseTo(9 * buoc, 0);
    expect(tre(hs[10])).toBeCloseTo(9 * buoc, 0);
    expect(tre(hs[19])).toBeCloseTo(9 * buoc, 0);
  });

  it('gỡ dấu sau 1000 ms: hàng thôi chạy hoạt cảnh (lần dựng lại hàng sau đó không chạy lại)', async () => {
    host.trangThai.set('loading-first');
    await tienToi(400);
    host.trangThai.set('ready');
    await xong();
    await tienToi(999);
    expect(than()!.hasAttribute('data-vao')).toBe(true);
    await tienToi(1);
    expect(than()!.hasAttribute('data-vao')).toBe(false);
    expect(getComputedStyle(hang()[0]).animationName).toBe('none');
  });

  it('đối chứng: lưới dựng sẵn ở ready (không qua loading-first) không có dấu và hàng không chạy hoạt cảnh', async () => {
    expect(than()!.hasAttribute('data-vao')).toBe(false);
    expect(getComputedStyle(hang()[0]).animationName).toBe('none');
  });

  it('đối chứng: đổi trang (loading → ready) sau lần đầu — dòng mới thay tức thì, không dấu', async () => {
    host.trangThai.set('loading-first');
    await tienToi(400);
    host.trangThai.set('ready');
    await xong();
    await tienToi(1000);

    host.trangThai.set('loading');
    await xong();
    host.dong.set([...host.dong()].reverse());
    host.trangThai.set('ready');
    await xong();

    expect(than()!.hasAttribute('data-vao')).toBe(false);
    expect(getComputedStyle(hang()[0]).animationName).toBe('none');
  });

  describe('hàng giữ chỗ ra khi dữ liệu về (mờ chéo, vai skeleton-crossfade)', () => {
    async function denLucThayHang(): Promise<HTMLElement> {
      host.trangThai.set('loading-first');
      await tienToi(1000);
      const giuCho = goc().querySelector<HTMLElement>('tbody.than--giu-cho')!;
      expect(giuCho, 'hàng giữ chỗ đã hiện sau 1000 ms').not.toBeNull();
      host.trangThai.set('ready');
      await tienToi(500);
      return giuCho;
    }

    it('khối giữ chỗ còn trong DOM, inert, rời luồng (absolute), chồng lên hàng thật — không đẩy nhau', async () => {
      const giuCho = await denLucThayHang();

      expect(giuCho.isConnected, 'còn tới hết mờ ra').toBe(true);
      expect(laDangRa(giuCho)).toBe(true);
      expect(giuCho.style.position).toBe('absolute');
      expect(giuCho.hasAttribute('data-core-skeleton-ra')).toBe(true);
      expect(hang().filter((h) => !giuCho.contains(h)).length).toBe(20);
      expect(than()!.hasAttribute('data-vao')).toBe(true);
    });

    it('hết mờ ra thì khối giữ chỗ gỡ khỏi DOM', async () => {
      const giuCho = await denLucThayHang();
      await Promise.allSettled(giuCho.getAnimations().map((a) => a.finished));
      await xong();
      expect(giuCho.isConnected).toBe(false);
      expect(goc().querySelector('tbody.than--giu-cho')).toBeNull();
    });

    it('đối chứng: dữ liệu về TRƯỚC khi hàng giữ chỗ hiện (dưới ngưỡng 1000 ms) thì không có khối nào để mờ ra', async () => {
      host.trangThai.set('loading-first');
      await tienToi(400);
      host.trangThai.set('ready');
      await xong();
      // Không có hàng giữ chỗ nào để mờ ra (khối thân trống của loading-first có thể còn đang ra, nhưng rỗng).
      expect(goc().querySelectorAll('tbody.than--giu-cho tr').length).toBe(0);
    });
  });
});
