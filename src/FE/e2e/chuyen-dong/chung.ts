// Hạ tầng chung của bộ ca CHUYỂN ĐỘNG mức Rõ (ADR-0173 quyết định 10; DESIGN.md §7). Khác lưới chức năng: ở đây chuyển động
// phải CHẠY THẬT, nên mỗi spec của thư mục này đặt `test.use(CHAY_CHUYEN_DONG)` — `reducedMotion: 'no-preference'` và KHÔNG
// nạp tệp style tắt chuyển động của lưới (`ha-tang/tat-chuyen-dong.css`). Nhánh giảm chuyển động có cấu hình riêng
// (`CHE_DO_GIAM`): `reduce`, vẫn không tệp style — để thấy đúng cái người dùng bật giảm chuyển động thấy.
//
// Chốt chống rỗng, đặt ở hàm mở trang (`moTrangChuyenDong`, `chotHaTang`): đo `matchMedia` và tìm thẻ style của lưới — spec
// quên `test.use` thì đỏ ngay ở bước mở, không âm thầm kiểm một chuyển động đã bị tắt.
//
// Bộ ghi (`caiGhi`): một script cài TRƯỚC khi trang chạy, nghe `animationstart`, `transitionrun`, `transitionend` ở pha bắt trên
// `document`. Mỗi bản ghi mang phần tử, tên, thời lượng và độ trễ tính ra (ms), và — chỉ với `animation` — một ẢNH CHỤP kiểu tính
// ra ở một phần thời lượng của hoạt cảnh: ngay trong lúc `animationstart` bắn, bộ ghi tạm dừng hoạt cảnh, đặt tới phần đó,
// đọc `opacity`, `transform`, rồi trả về chỗ cũ. Ảnh chụp không phụ thuộc đồng hồ nên không chập chờn theo tải máy.
import type { Locator, Page } from '@playwright/test';

import type { ApiGia } from '../ha-tang/api-gia';
import { ID_STYLE_TAT_CHUYEN_DONG, expect } from '../ha-tang/fixture';
import type { ThemeLuoi } from '../ha-tang/fixture';
import { vaoTrungBay } from '../trung-bay/ca-trung-bay';

/** Cấu hình `test.use` của ca chuyển động thật. */
export const CHAY_CHUYEN_DONG = { reducedMotion: 'no-preference', tatChuyenDong: false } as const;
/** Cấu hình `test.use` của nhánh giảm chuyển động: hệ điều hành bật giảm, KHÔNG tệp style của lưới. */
export const CHE_DO_GIAM = { reducedMotion: 'reduce', tatChuyenDong: false } as const;

/** Một bản ghi của bộ ghi — dữ liệu thuần, đọc ra từ trang. */
export interface BanGhi {
  readonly loai: 'animation' | 'transition' | 'animate';
  /** Sự kiện đã bắn: `start` (animationstart), `run` (transitionrun), `end` (transitionend), `goi` (mã gọi `element.animate`). */
  readonly su: 'start' | 'run' | 'end' | 'goi';
  /** Tên keyframe hay tên thuộc tính; `animate` thì danh sách thuộc tính của keyframe, nối bằng dấu phẩy. */
  readonly ten: string;
  /** `tagName` viết thường, rồi `#id`, `.lớp` của phần tử — để thông báo lỗi nói rõ phần tử nào. */
  readonly moTa: string;
  /** Thời lượng, độ trễ tính ra (ms); `null` khi hoạt cảnh đã hết trước lúc đọc. */
  readonly thoiLuong: number | null;
  readonly doTre: number | null;
  /** Kiểu tính ra ở một phần thời lượng của hoạt cảnh (chỉ `animation`, chỉ `start`). */
  readonly giua?: { readonly opacity: number; readonly transform: string };
  /** `true` khi phần tử (hay tổ tiên) mang `inert` lúc sự kiện bắn. */
  readonly inert: boolean;
  /** Mốc `performance.now()`. */
  readonly t: number;
  /** Hoạt cảnh lặp vô hạn (chỉ báo bận, nhịp skeleton) — ngoài trần thời lượng, ngoài luật "chỉ còn mờ" của giảm chuyển động. */
  readonly lap: boolean;
  /** `data-toast-id` của phần tử (hay tổ tiên gần nhất có thuộc tính đó); `null` khi không ở trong toast. */
  readonly toastId: string | null;
}

type BanGhiTrongTrang = BanGhi & { el: Element };

declare global {
  interface Window {
    __ghiChuyenDong?: { ds: BanGhiTrongTrang[] };
  }
}

/** Tỉ lệ thời lượng mà ảnh chụp đặt hoạt cảnh tới: gần đầu hoạt cảnh: đường cong nảy tới đích rất sớm nên 5% còn thấy rõ mờ, phóng, trượt. */
const TI_LE_ANH_CHUP = 0.05;

/** Cài bộ ghi. Gọi TRƯỚC `page.goto` — chuyển động của lần tải đầu cũng được ghi. */
export async function caiGhi(page: Page): Promise<void> {
  await page.addInitScript((tiLe) => {
    const kho: { ds: BanGhiTrongTrang[] } = { ds: [] };
    window.__ghiChuyenDong = kho;
    const moTa = (el: Element): string => {
      const lop =
        typeof el.className === 'string' ? el.className.trim().split(/\s+/).filter(Boolean) : [];
      return el.localName + (el.id ? `#${el.id}` : '') + lop.map((l) => `.${l}`).join('');
    };
    const ms = (v: unknown): number | null => (typeof v === 'number' ? v : null);
    const toastId = (el: Element): string | null =>
      el.closest('[data-toast-id]')?.getAttribute('data-toast-id') ?? null;
    document.addEventListener(
      'animationstart',
      (e) => {
        const el = e.target as Element;
        const a = el
          .getAnimations()
          .find((x) => x instanceof CSSAnimation && x.animationName === e.animationName);
        const tg = a?.effect?.getComputedTiming();
        let giua: { opacity: number; transform: string } | undefined;
        if (a && tg && typeof tg.duration === 'number' && tg.duration > 0) {
          const truoc = a.currentTime;
          const dangChay = a.playState === 'running';
          a.pause();
          a.currentTime = (tg.delay ?? 0) + tg.duration * tiLe;
          const kieu = getComputedStyle(el);
          giua = { opacity: parseFloat(kieu.opacity), transform: kieu.transform };
          a.currentTime = truoc;
          if (dangChay) a.play();
        }
        kho.ds.push({
          loai: 'animation',
          su: 'start',
          ten: e.animationName,
          moTa: moTa(el),
          thoiLuong: ms(tg?.duration),
          doTre: ms(tg?.delay),
          giua,
          inert: el.closest('[inert]') !== null,
          t: performance.now(),
          lap: tg?.iterations === Infinity,
          toastId: toastId(el),
          el,
        });
      },
      true,
    );
    const chuyenTiep = (su: 'run' | 'end') => (e: Event) => {
      const ev = e as TransitionEvent;
      const el = ev.target as Element;
      const a = el
        .getAnimations()
        .find((x) => x instanceof CSSTransition && x.transitionProperty === ev.propertyName);
      const tg = a?.effect?.getComputedTiming();
      kho.ds.push({
        loai: 'transition',
        su,
        ten: ev.propertyName,
        moTa: moTa(el),
        thoiLuong: ms(tg?.duration),
        doTre: ms(tg?.delay),
        inert: el.closest('[inert]') !== null,
        t: performance.now(),
        lap: false,
        toastId: toastId(el),
        el,
      });
    };
    document.addEventListener('transitionrun', chuyenTiep('run'), true);
    document.addEventListener('transitionend', chuyenTiep('end'), true);
    // Hoạt cảnh do MÃ chạy (`element.animate`, vd. FLIP dồn chỗ của toast) không bắn `animationstart`: bọc hàm để ghi lời gọi.
    const animateGoc = Element.prototype.animate;
    Element.prototype.animate = function (
      this: Element,
      kf: Keyframe[] | PropertyIndexedKeyframes | null,
      tuyChon?: number | KeyframeAnimationOptions,
    ): Animation {
      const mang = Array.isArray(kf) ? kf : [];
      const thuocTinh = [...new Set(mang.flatMap((k) => Object.keys(k)))].filter(
        (k) => k !== 'offset' && k !== 'easing' && k !== 'composite',
      );
      kho.ds.push({
        loai: 'animate',
        su: 'goi',
        ten: thuocTinh.join(','),
        moTa: moTa(this),
        thoiLuong: typeof tuyChon === 'number' ? tuyChon : ms(tuyChon?.duration),
        doTre: typeof tuyChon === 'object' ? ms(tuyChon?.delay) : 0,
        inert: this.closest('[inert]') !== null,
        t: performance.now(),
        lap: false,
        toastId: toastId(this),
        el: this,
      });
      return animateGoc.call(this, kf, tuyChon);
    };
  }, TI_LE_ANH_CHUP);
}

/**
 * Các bản ghi hiện có; `chon` là bộ chọn CSS — lấy bản ghi mà phần tử phát sự kiện (hay tổ tiên của nó) khớp.
 */
export async function ghi(page: Page, chon?: string): Promise<BanGhi[]> {
  return page.evaluate((c) => {
    const kho = window.__ghiChuyenDong;
    if (!kho) throw new Error('Bộ ghi chuyển động chưa cài — gọi caiGhi(page) trước page.goto');
    return kho.ds
      .filter((b) => (c ? b.el.closest(c) !== null : true))
      .map(({ el: _el, ...b }) => b);
  }, chon);
}

/** Xoá bản ghi — gọi ngay trước thao tác cần quan sát. */
export async function xoaGhi(page: Page): Promise<void> {
  await page.evaluate(() => {
    if (window.__ghiChuyenDong) window.__ghiChuyenDong.ds.length = 0;
  });
}

const khopTen = (b: BanGhi, ten: string | RegExp): boolean =>
  typeof ten === 'string' ? b.ten === ten : ten.test(b.ten);

/** Các bản ghi `animationstart` tên `ten` (trong vùng `chon`). */
export async function hoatCanh(page: Page, ten: string | RegExp, chon?: string): Promise<BanGhi[]> {
  return (await ghi(page, chon)).filter(
    (b) => b.loai === 'animation' && b.su === 'start' && khopTen(b, ten),
  );
}

/** Chờ tới khi có bản ghi `animationstart` tên `ten` (trong vùng `chon`); trả bản ghi đầu. */
export async function choHoatCanh(
  page: Page,
  ten: string | RegExp,
  chon?: string,
): Promise<BanGhi> {
  const han = Date.now() + 5000;
  for (;;) {
    const thay = (await hoatCanh(page, ten, chon))[0];
    if (thay) return thay;
    if (Date.now() > han)
      throw new Error(
        `hoạt cảnh ${String(ten)}${chon ? ` trong ${chon}` : ''} phải chạy — bản ghi đang có: ${tomTat(await ghi(page))}`,
      );
    await page.waitForTimeout(25);
  }
}

/**
 * Giá trị token thời lượng (ms), đọc từ `:root` — không chép số vào ca (D30). Đọc giá trị của chính thuộc tính tuỳ biến, KHÔNG
 * qua `transition-duration` của một phần tử dò: dưới giảm chuyển động khối F63 ép mọi phần tử (trừ phần tử mang dấu miễn) về
 * 0,01 ms nên phần tử dò luôn trả 0,01 ms, không phải giá trị token.
 */
export async function docMs(page: Page, token: string): Promise<number> {
  return page.evaluate((tk) => {
    const v = getComputedStyle(document.documentElement).getPropertyValue(tk).trim();
    const m = /^(-?[\d.]+)(ms|s)$/.exec(v);
    if (!m) throw new Error(`Token ${tk} không phải thời lượng trên :root (đọc được "${v}")`);
    return m[2] === 'ms' ? parseFloat(m[1]!) : parseFloat(m[1]!) * 1000;
  }, token);
}

/** Ma trận `transform` tính ra → toạ độ trượt và độ phóng; `none` là đơn vị. */
export function docMaTran(transform: string): {
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
} {
  if (transform === 'none') return { x: 0, y: 0, scaleX: 1, scaleY: 1 };
  const m = /^matrix\(([^)]+)\)$/.exec(transform);
  if (!m) throw new Error(`transform không phải ma trận 2D: ${transform}`);
  const [a, , , d, tx, ty] = m[1]!.split(',').map((s) => parseFloat(s));
  return { x: tx!, y: ty!, scaleX: a!, scaleY: d! };
}

/** `true` khi ma trận là đơn vị — không phóng, không trượt. */
export function laDonVi(transform: string): boolean {
  const m = docMaTran(transform);
  return (
    Math.abs(m.x) < 1e-3 &&
    Math.abs(m.y) < 1e-3 &&
    Math.abs(m.scaleX - 1) < 1e-3 &&
    Math.abs(m.scaleY - 1) < 1e-3
  );
}

/** Chốt chống rỗng của hạ tầng: tệp style của lưới vắng mặt và `prefers-reduced-motion` đúng chế độ. */
export async function chotHaTang(page: Page, cheDo: 'that' | 'giam'): Promise<void> {
  await expect(
    page.locator(`style#${ID_STYLE_TAT_CHUYEN_DONG}`),
    'tệp style tắt chuyển động của lưới KHÔNG được nạp ở ca chuyển động — thiếu test.use(CHAY_CHUYEN_DONG)',
  ).toHaveCount(0);
  const giam = await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  expect(
    giam,
    `prefers-reduced-motion phải ${cheDo === 'giam' ? 'bật' : 'tắt'} ở chế độ "${cheDo}"`,
  ).toBe(cheDo === 'giam');
}

/**
 * Mở `/trung-bay#<muc>` với bộ ghi, rồi CHỐT hạ tầng đúng: không tệp style của lưới, `reducedMotion` đúng chế độ mong đợi.
 */
export async function moTrangChuyenDong(
  page: Page,
  apiGia: ApiGia,
  muc: string,
  cheDo: 'that' | 'giam' = 'that',
  theme: ThemeLuoi = 'sang',
): Promise<void> {
  await caiGhi(page);
  await vaoTrungBay(page, apiGia, theme, muc);
  await chotHaTang(page, cheDo);
}

/** Thông điệp liệt kê bản ghi — gắn vào `expect` để lỗi nói rõ chuyển động nào đã chạy. */
export function tomTat(ds: readonly BanGhi[]): string {
  return ds.length === 0
    ? '(không bản ghi nào)'
    : ds
        .map(
          (b) =>
            `${b.loai}:${b.su}:${b.ten}@${b.moTa}${b.thoiLuong === null ? '' : ` ${b.thoiLuong}ms`}`,
        )
        .join(' | ');
}

/** Chờ mọi hoạt cảnh hữu hạn đang chạy kết thúc (vòng lặp vô hạn — chỉ báo bận, nhịp skeleton — bỏ qua). */
export async function choHoatCanhXong(page: Page): Promise<void> {
  await page.evaluate(async () => {
    await Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
        .map((a) => a.finished.catch(() => undefined)),
    );
  });
}

/**
 * Làm chậm MỌI hoạt cảnh của tài liệu `1 / heSo` lần (CDP `Animation.setPlaybackRate`), để cửa sổ chiều ra đủ dài mà ca đọc
 * trạng thái giữa chừng mà không chạy đua với đồng hồ. Chỉ đổi tốc độ phát — chuyển động vẫn là chuyển động thật của mã
 * sản phẩm, không bị tắt hay thay. Chọn `heSo` sao cho chiều ra dài nhất (≤ 350 ms) chia `heSo` vẫn dưới hạn chờ dự phòng
 * 1000 ms của mã giữ phần tử, nếu không chiều ra bị hạn chờ đó cắt, không phải do hoạt cảnh xong.
 */
export async function lamCham(page: Page, heSo = 0.25): Promise<void> {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Animation.enable');
  await cdp.send('Animation.setPlaybackRate', { playbackRate: heSo });
}

/** Phần tử (hay tổ tiên) có `inert` không. */
export async function laInert(l: Locator): Promise<boolean> {
  return l.evaluate((e) => e.closest('[inert]') !== null);
}
