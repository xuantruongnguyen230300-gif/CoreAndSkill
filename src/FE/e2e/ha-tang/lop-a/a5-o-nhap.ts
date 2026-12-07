import { errors } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';

import { DUNG_SAI_PX, choTrangYen, docDo, docToken, phepDo } from './chung';

// A5 — khung ô nhập theo `docs/Design/Components/FormField.md` §Trạng thái và mixin `o-khung`
// (`shared/components/form-field/src/_form-field-khung.scss`). Ô là khung nền xám nhạt, viền 1px TRONG SUỐT bốn cạnh
// (luôn có chỗ nên đổi trạng thái không đổi cỡ), không bóng lúc nghỉ; hover chỉ đổi nền; focus là nền focus + viền
// `--core-color-border-input-focus` + quầng nhạt `--core-focus-halo-width` màu `--core-color-border-input-focus-halo`, KHÔNG `outline`;
// lỗi là viền màu trạng thái, không tô nền; vô hiệu là KHUNG ĐIỀU KHIỂN mờ (nhãn, hướng dẫn, lỗi giữ nguyên). Đo ở KHUNG Ô (`.core-form-field__control` của
// `core-form-field`), không ở `<input>` bên trong.
//
// Trang trả giá trị THÔ (computed style, hộp bao); phân tích chạy ở Node bằng CÙNG bộ tách dùng cho giá trị mong đợi —
// bóng đo được và màu mong đợi đi qua một đường, nên hai phía một định nghĩa.

/** Một đường: dày (px) và màu đã tính. */
interface Net {
  readonly day: number;
  readonly mau: string;
}

interface ThoKhung {
  readonly vien: readonly { canh: string; day: string; kieu: string; mau: string }[];
  readonly bong: string;
  readonly outline: { kieu: string; day: string };
  readonly doMo: number;
  readonly mauNen: string;
  readonly mauChu: string;
  readonly rong: number;
  readonly cao: number;
  readonly lechChu: number;
  readonly trungFocusVisible: boolean;
  /** Độ mờ hiệu lực (nhân opacity mọi tổ tiên) của nhãn, dòng hướng dẫn, dòng thông điệp/lỗi của field. */
  readonly doMoChu: readonly { ten: string; doMo: number }[];
}

/** Khung ô sau phân tích. */
interface DoKhung {
  /** Bốn cạnh viền, theo thứ tự trên-phải-dưới-trái. */
  readonly vien: readonly { readonly canh: string; readonly day: number; readonly kieu: string; readonly mau: string }[];
  /** Bóng trong (inset) bất kỳ — spec: ô không có viền mờ trong. */
  readonly bongTrong: string | null;
  /** Bóng ngoài KHÔNG phải khung focus (lệch, nhoè) — spec: bóng quanh ô chỉ là vòng loang đều, không nhoè, không lệch. */
  readonly bongLa: string | null;
  /** Vòng focus: bóng ngoài không lệch, không nhoè, loang > 0 (loang lớn nhất). */
  readonly vong: Net | null;
  /** `outline` có hiển thị — spec: không `outline`, vòng focus là bóng. */
  readonly outline: string | null;
  readonly nen: string;
  readonly doMo: number;
  readonly mauChu: string;
  readonly rong: number;
  readonly cao: number;
  readonly lechChu: number;
  readonly trungFocusVisible: boolean;
  readonly doMoChu: readonly { readonly ten: string; readonly doMo: number }[];
}

const px = (v: string): number => parseFloat(v) || 0;

/** Tách danh sách giá trị CSS theo dấu phẩy ở cấp ngoài cùng (dấu phẩy trong `rgb(…)`, `linear-gradient(…)` không tách). */
export function tachLop(v: string): string[] {
  const kq: string[] = [];
  let sau = 0;
  let dau = 0;
  for (let i = 0; i < v.length; i++) {
    const c = v[i];
    if (c === '(') sau++;
    else if (c === ')') sau--;
    else if (c === ',' && sau === 0) {
      kq.push(v.slice(dau, i).trim());
      dau = i + 1;
    }
  }
  kq.push(v.slice(dau).trim());
  return kq.filter((x) => x !== '');
}

interface Bong {
  readonly trong: boolean;
  readonly x: number;
  readonly y: number;
  readonly nhoe: number;
  readonly lan: number;
  readonly mau: string;
  readonly goc: string;
}

/** Các bóng của một giá trị `box-shadow` đã tính (`rgba(…) 0px 0px 0px 3px`; quầng suy bằng `color-mix` tính ra `color(srgb …)`). */
export function tachBong(v: string): Bong[] {
  if (!v || v === 'none') return [];
  return tachLop(v).map((b) => {
    const mau = /(?:rgba?|color)\([^)]*\)/.exec(b)?.[0] ?? '';
    const [x = 0, y = 0, nhoe = 0, lan = 0] = (b.replace(mau, '').match(/-?[\d.]+px/g) ?? []).map(px);
    return { trong: /\binset\b/.test(b), x, y, nhoe, lan, mau, goc: b };
  });
}

const laVong = (b: Bong): boolean => !b.trong && b.x === 0 && b.y === 0 && b.nhoe === 0 && b.lan > 0;

export function phanTich(t: ThoKhung): DoKhung {
  const bong = tachBong(t.bong);
  const trong = bong.filter((b) => b.trong);
  const la = bong.filter((b) => !b.trong && !laVong(b));
  let vong: Net | null = null;
  for (const b of bong)
    if (laVong(b) && (!vong || b.lan > vong.day)) vong = { day: b.lan, mau: b.mau };
  const coOutline = t.outline.kieu !== 'none' && t.outline.kieu !== 'hidden' && px(t.outline.day) > 0;
  return {
    vien: t.vien.map((v) => ({
      canh: v.canh,
      day: v.kieu === 'none' || v.kieu === 'hidden' ? 0 : px(v.day),
      kieu: v.kieu,
      mau: v.mau,
    })),
    bongTrong: trong.length ? trong.map((b) => b.goc).join(', ') : null,
    bongLa: la.length ? la.map((b) => b.goc).join(', ') : null,
    vong,
    outline: coOutline ? `outline ${t.outline.day} ${t.outline.kieu}` : null,
    nen: t.mauNen,
    doMo: t.doMo,
    mauChu: t.mauChu,
    rong: t.rong,
    cao: t.cao,
    lechChu: t.lechChu,
    trungFocusVisible: t.trungFocusVisible,
    doMoChu: t.doMoChu,
  };
}

const docThoTrongTrang = (o: HTMLElement): ThoKhung => {
  const el = o.closest('.core-form-field__control') as HTMLElement | null;
  if (!el)
    throw new Error('ô nhập không nằm trong .core-form-field__control — không phải core-form-field');
  const s = getComputedStyle(el);
  const doMoHieuLuc = (e: Element): number => {
    let m = 1;
    for (let n: Element | null = e; n; n = n.parentElement) m *= parseFloat(getComputedStyle(n).opacity);
    return Math.round(m * 1000) / 1000;
  };
  const doMo = doMoHieuLuc(el);
  // Chữ của field (nhãn, hướng dẫn, thông điệp/lỗi): spec — vô hiệu thì chỉ khung mờ, các dòng này không mờ.
  const field = el.closest('.core-form-field');
  const doMoChu = field
    ? Array.from(
        field.querySelectorAll('.core-form-field__label, .core-form-field__hint, .core-form-field__message'),
      ).map((e) => ({
        ten: e.classList.contains('core-form-field__label')
          ? 'nhãn'
          : e.classList.contains('core-form-field__hint')
            ? 'dòng hướng dẫn'
            : 'dòng thông điệp/lỗi',
        doMo: doMoHieuLuc(e),
      }))
    : [];
  const r = el.getBoundingClientRect();
  return {
    vien: [
      { canh: 'trên', day: s.borderTopWidth, kieu: s.borderTopStyle, mau: s.borderTopColor },
      { canh: 'phải', day: s.borderRightWidth, kieu: s.borderRightStyle, mau: s.borderRightColor },
      { canh: 'dưới', day: s.borderBottomWidth, kieu: s.borderBottomStyle, mau: s.borderBottomColor },
      { canh: 'trái', day: s.borderLeftWidth, kieu: s.borderLeftStyle, mau: s.borderLeftColor },
    ],
    bong: s.boxShadow,
    outline: { kieu: s.outlineStyle, day: s.outlineWidth },
    doMo,
    mauNen: s.backgroundColor,
    mauChu: getComputedStyle(o).color,
    rong: r.width,
    cao: r.height,
    lechChu: o.getBoundingClientRect().left - r.left,
    trungFocusVisible: o.matches(':focus-visible'),
    doMoChu,
  };
};

/**
 * Token của từng phần khung, theo dòng spec (`FormField.md` §Trạng thái, §Token dùng; `DESIGN.md` §12.3). Đổi spec thì đổi
 * bảng này — canary A5 (`canary-phep-do.spec.ts`) đỏ nếu bảng lệch app.
 */
const TOKEN_O_NHAP = {
  /** Viền nghỉ: trong suốt, dày `--core-border-width-default` (FormField.md hàng `default`). */
  dayVien: '--core-border-width-default',
  nenNghi: '--core-color-bg-input',
  /** Hàng `hover`: chỉ đổi nền. */
  nenHover: '--core-color-bg-input-hover',
  /** Hàng `focus-visible`: nền focus, viền focus, quầng `--core-focus-halo-width` màu `--core-color-border-input-focus-halo`. */
  nenFocus: '--core-color-bg-input-focus',
  mauVienFocus: '--core-color-border-input-focus',
  dayVong: '--core-focus-halo-width',
  mauVong: '--core-color-border-input-focus-halo',
  /** Hàng `error`: viền màu trạng thái, không tô nền. */
  mauLoi: '--core-color-border-danger',
  /** Hàng `disabled`: khung điều khiển mờ. */
  doMoVoHieu: '--core-opacity-disabled',
} as const;

interface MongTrangThai {
  /** Có thì đòi đúng; `undefined` = spec không nói, không đo. */
  readonly vien?: Net;
  /** Vòng focus: `Net` = đòi đúng; `null` = không được có vòng. */
  readonly vong?: Net | null;
  readonly nen?: string;
}

async function mongDoi(page: Page) {
  const w = (t: string) => docDo(page, `var(${t})`);
  const c = (t: string) => docToken(page, 'color', `var(${t})`);
  const T = TOKEN_O_NHAP;
  const day = await w(T.dayVien);
  const trongSuot = await docToken(page, 'color', 'transparent');
  const vongFocus = { day: await w(T.dayVong), mau: await c(T.mauVong) };
  const vienNghi = { day, mau: trongSuot };
  const vienFocus = { day, mau: await c(T.mauVienFocus) };
  const vienLoi = { day, mau: await c(T.mauLoi) };
  const nenNghi = await c(T.nenNghi);
  const nenFocus = await c(T.nenFocus);
  return {
    hopLeNghi: { vien: vienNghi, vong: null, nen: nenNghi } satisfies MongTrangThai,
    hopLeHover: { vien: vienNghi, vong: null, nen: await c(T.nenHover) } satisfies MongTrangThai,
    hopLeFocus: { vien: vienFocus, vong: vongFocus, nen: nenFocus } satisfies MongTrangThai,
    // Lỗi, không tô nền (FormField.md hàng `error`): nền như ô nghỉ.
    loiNghi: { vien: vienLoi, vong: null, nen: nenNghi } satisfies MongTrangThai,
    // Rê chuột ô lỗi: spec chỉ nói viền giữ màu trạng thái; nền lúc rê là luật chung của hàng `hover`, không đo riêng.
    loiHover: { vien: vienLoi, vong: null } satisfies MongTrangThai,
    // Ô lỗi có focus: viền giữ màu trạng thái (FormField.md Cần chốt 5), vòng focus và nền focus như mọi ô.
    loiFocus: { vien: vienLoi, vong: vongFocus, nen: nenFocus } satisfies MongTrangThai,
    doMoVoHieu: parseFloat(await docToken(page, 'opacity', `var(${T.doMoVoHieu})`)),
  };
}

type TrangThai = 'nghỉ' | 'hover' | 'focus' | 'focus+hover';

async function datTrangThai(page: Page, o: Locator, tt: TrangThai): Promise<void> {
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.mouse.move(0, 0);
  if (tt === 'focus' || tt === 'focus+hover') await o.focus();
  if (tt === 'hover' || tt === 'focus+hover') await o.hover();
}

/**
 * A5 — khung ô nhập chữ theo `FormField.md`, ở mọi trạng thái: viền 1px bốn cạnh luôn có chỗ (nghỉ và rê chuột trong suốt),
 * không viền mờ trong, không `outline`; nghỉ không bóng; rê chuột (ô hợp lệ không focus) chỉ đổi nền; focus là nền focus,
 * viền màu focus và quầng bóng `--core-focus-halo-width` loang đều; lỗi là viền màu lỗi không tô nền, focus giữ màu lỗi
 * ở viền; vô hiệu là khung điều khiển mờ `--core-opacity-disabled`, nền, chữ, viền giữ như lúc nghỉ và rê chuột không đổi gì.
 * Kích thước ô và vị trí chữ không đổi giữa các trạng thái.
 * Lái chính form: điền hợp lệ → đo; khoá ô (thuộc tính `disabled` của `<input>`) → đo; xoá rỗng + bấm gửi → đo ô lỗi.
 * `nutGui` là nút submit của form (không gọi API vì ô rỗng bị chặn ở FE).
 */
export const a5ONhap = phepDo(
  {
    ma: 'A5',
    ten: 'ô nhập chữ: viền 1px trong suốt giữ chỗ, hover đổi nền, focus viền + vòng bóng (không outline), lỗi viền màu lỗi, vô hiệu mờ cả ô',
    nguon: [
      'docs/Design/Components/FormField.md:106 (§Trạng thái hàng default — nền, viền trong suốt --core-border-width-default)',
      'docs/Design/Components/FormField.md:107 (§Trạng thái hàng hover — chỉ đổi nền, chỉ ô không focus, không readonly, không disabled)',
      'docs/Design/Components/FormField.md:108 (§Trạng thái hàng focus-visible — nền focus, viền focus, quầng --core-focus-halo-width màu --core-color-border-input-focus-halo, không outline)',
      'docs/Design/Components/FormField.md:110 (§Trạng thái hàng disabled — mờ --core-opacity-disabled; phạm vi mờ: chỉ khung điều khiển, nhãn/hướng dẫn/lỗi giữ nguyên — người dùng chốt 2026-11-16, mã `form-field.scss`)',
      'docs/Design/Components/FormField.md:112 (§Trạng thái hàng error — viền màu lỗi, không tô nền)',
      'docs/Design/Components/FormField.md:337 (§Cần chốt 5, viền màu trạng thái giữ cả khi focus)',
      'docs/Design/DESIGN.md:253 (§5.1 Viền: hairline --core-border-width-default)',
    ],
  },
  async (page: Page, nutGui: Locator, vung = 'main form', boChonO?: string) => {
    await choTrangYen(page);
    // `boChonO` thu hẹp tập ô cần đo khi form có ô không sửa được (readonly) hoặc ô tuỳ chọn không bao giờ báo lỗi.
    const o = page.locator(
      boChonO ?? `${vung} input:not([type=hidden]):not([type=checkbox]):not([type=radio])`,
    );
    const n = await o.count();
    if (n === 0)
      return { viPham: [`không có ô nhập nào trong "${vung}" — phép đo không có gì để đo`] };
    const mong = await mongDoi(page);
    const viPham: string[] = [];
    // Đo SAU khi mọi transition của khung, của ô bên trong VÀ của chính field (độ mờ vô hiệu nằm ở `.core-form-field`,
    // tổ tiên của khung) đã xong — đo ngay sau focus, sau khi khoá ô, có thể đọc giữa chừng (chữ của `<input>` chuyển
    // màu: thiếu `subtree` thì lúc "vô hiệu · nghỉ" đọc màu cũ, gặp 2026-11-12; độ mờ của field: gặp 2026-11-16).
    const doO = async (i: number): Promise<DoKhung> => {
      await o
        .nth(i)
        .evaluate((e) =>
          Promise.all(
            (e.closest('.core-form-field') ?? e.closest('.core-form-field__control') ?? e)
              .getAnimations({ subtree: true })
              .map((a) => a.finished.catch(() => undefined)),
          ),
        );
      return phanTich(await o.nth(i).evaluate(docThoTrongTrang));
    };
    const idO = (i: number) =>
      o.nth(i).evaluate((e) => e.id || e.getAttribute('name') || e.tagName);

    const bao = (id: string, ten: string, cau: string) => viPham.push(`ô #${id} · ${ten}: ${cau}`);
    const kiemNet = (id: string, ten: string, phan: string, d: Net | null, m: Net) => {
      if (!d) {
        bao(id, ten, `không có ${phan}, spec đòi ${m.day}px ${m.mau}`);
        return;
      }
      if (Math.abs(d.day - m.day) > DUNG_SAI_PX) bao(id, ten, `${phan} dày ${d.day}px, spec đòi ${m.day}px`);
      if (d.mau !== m.mau) bao(id, ten, `${phan} màu ${d.mau}, spec đòi ${m.mau}`);
    };
    /** Luật chung mọi trạng thái + hình theo `m` + kích thước, vị trí chữ so với lúc nghỉ `goc`. */
    const kiem = (ten: string, id: string, d: DoKhung, m: MongTrangThai, goc: DoKhung) => {
      if (d.bongTrong) bao(id, ten, `có viền mờ trong (box-shadow trong "${d.bongTrong}"), spec đòi ô không có bóng trong`);
      if (d.bongLa) bao(id, ten, `có bóng lệch hay nhoè ("${d.bongLa}"), spec đòi vòng bóng loang đều`);
      if (d.outline) bao(id, ten, `có ${d.outline}, spec đòi không outline — vòng focus là bóng`);
      if (m.vien)
        for (const v of d.vien) {
          if (v.kieu !== 'solid' && v.kieu !== 'none')
            bao(id, ten, `viền ${v.canh} kiểu ${v.kieu}, spec đòi solid`);
          if (Math.abs(v.day - m.vien.day) > DUNG_SAI_PX)
            bao(id, ten, `viền ${v.canh} dày ${v.day}px, spec đòi ${m.vien.day}px`);
          if (v.mau !== m.vien.mau) bao(id, ten, `viền ${v.canh} màu ${v.mau}, spec đòi ${m.vien.mau}`);
        }
      if (m.vong === null && d.vong)
        bao(id, ten, `có vòng focus (${d.vong.day}px ${d.vong.mau}) khi ô không có focus`);
      if (m.vong) kiemNet(id, ten, 'vòng focus', d.vong, m.vong);
      if (m.nen !== undefined && d.nen !== m.nen) bao(id, ten, `nền ${d.nen}, spec đòi ${m.nen}`);
      if (Math.abs(d.rong - goc.rong) > DUNG_SAI_PX || Math.abs(d.cao - goc.cao) > DUNG_SAI_PX)
        bao(id, ten, `kích thước ${d.rong}×${d.cao} khác lúc nghỉ ${goc.rong}×${goc.cao}`);
      if (Math.abs(d.lechChu - goc.lechChu) > DUNG_SAI_PX)
        bao(id, ten, `chữ lệch ${d.lechChu}px từ mép ô, lúc nghỉ ${goc.lechChu}px — chữ bị đẩy khi đổi trạng thái`);
    };
    const vienChuoi = (x: DoKhung) => x.vien.map((v) => `${v.canh} ${v.day}px ${v.kieu} ${v.mau}`).join(', ');
    /** Vô hiệu: khung mờ đúng token, nhãn/hướng dẫn/lỗi không mờ; nền, chữ, viền như lúc nghỉ; không vòng focus. */
    const kiemVoHieu = (ten: string, id: string, d: DoKhung, goc: DoKhung) => {
      kiem(ten, id, d, { vong: null, nen: goc.nen }, goc);
      if (Math.abs(d.doMo - mong.doMoVoHieu) > 0.005)
        bao(id, ten, `độ mờ hiệu lực của khung ${d.doMo}, spec đòi ${mong.doMoVoHieu} (khung ô mờ)`);
      for (const c of d.doMoChu)
        if (Math.abs(c.doMo - 1) > 0.005)
          bao(id, ten, `độ mờ hiệu lực của ${c.ten} ${c.doMo}, spec đòi 1 (nhãn, hướng dẫn, lỗi không mờ)`);
      if (d.mauChu !== goc.mauChu) bao(id, ten, `chữ màu ${d.mauChu}, lúc nghỉ ${goc.mauChu} — spec đòi giữ màu`);
      if (vienChuoi(d) !== vienChuoi(goc))
        bao(id, ten, `viền ${vienChuoi(d)}, lúc nghỉ ${vienChuoi(goc)} — spec đòi giữ như lúc nghỉ`);
    };

    // --- Hợp lệ: điền giá trị cho mọi ô ---
    for (let i = 0; i < n; i++) await o.nth(i).fill('gia-tri-hop-le');
    const gocHopLe: DoKhung[] = [];
    for (let i = 0; i < n; i++) {
      const id = await idO(i);
      await datTrangThai(page, o.nth(i), 'nghỉ');
      const nghi = await doO(i);
      gocHopLe.push(nghi);
      kiem('hợp lệ · nghỉ', id, nghi, mong.hopLeNghi, nghi);
      await datTrangThai(page, o.nth(i), 'hover');
      kiem('hợp lệ · hover (không focus)', id, await doO(i), mong.hopLeHover, nghi);
      await datTrangThai(page, o.nth(i), 'focus');
      const f = await doO(i);
      if (!f.trungFocusVisible)
        viPham.push(
          `ô #${id}: nhận focus nhưng không khớp :focus-visible — không đo được dấu hiệu focus`,
        );
      kiem('hợp lệ · focus', id, f, mong.hopLeFocus, nghi);
      await datTrangThai(page, o.nth(i), 'focus+hover');
      kiem('hợp lệ · focus+hover', id, await doO(i), mong.hopLeFocus, nghi);

      // --- Vô hiệu: khoá chính <input> (`:disabled` là thứ CSS khung đọc), đo, rồi mở lại ---
      await datTrangThai(page, o.nth(i), 'nghỉ');
      await o.nth(i).evaluate((e) => ((e as HTMLInputElement).disabled = true));
      try {
        kiemVoHieu('vô hiệu · nghỉ', id, await doO(i), nghi);
        await page.mouse.move(0, 0);
        await o.nth(i).hover({ force: true });
        kiemVoHieu('vô hiệu · hover', id, await doO(i), nghi);
      } finally {
        await page.mouse.move(0, 0);
        await o.nth(i).evaluate((e) => ((e as HTMLInputElement).disabled = false));
      }
    }

    // --- Lỗi: xoá rỗng rồi bấm gửi → mọi ô bắt buộc báo lỗi ---
    for (let i = 0; i < n; i++) await o.nth(i).fill('');
    await nutGui.click();
    await page.waitForLoadState('networkidle');
    // Ứng dụng đưa focus về ô lỗi đầu SAU lần render kế tiếp (`afterNextRender`). Đo sớm hơn thì focus ấy rơi vào giữa
    // phép đo và ô "nghỉ" bị đọc ở trạng thái focus (đã gặp một lần trong lượt chạy đầy đủ 2026-10-06) — chờ tới khi focus nằm ở một ô lỗi.
    // Không chờ được (ứng dụng không chuyển focus) không phải lỗi của phép đo này — A12 canh việc đó.
    await page
      .waitForFunction(
        () => document.activeElement?.getAttribute('aria-invalid') === 'true',
        undefined,
        { timeout: 1000 },
      )
      .catch((e: unknown) => {
        if (!(e instanceof errors.TimeoutError)) throw e;
      });
    for (let i = 0; i < n; i++) {
      const id = await idO(i);
      const coLoi = (await o.nth(i).getAttribute('aria-invalid')) === 'true';
      if (!coLoi) {
        viPham.push(
          `ô #${id}: bỏ trống rồi bấm gửi mà không có aria-invalid="true" — không dựng được trạng thái lỗi để đo`,
        );
        continue;
      }
      await datTrangThai(page, o.nth(i), 'nghỉ');
      kiem('lỗi · nghỉ', id, await doO(i), mong.loiNghi, gocHopLe[i]!);
      await datTrangThai(page, o.nth(i), 'hover');
      kiem('lỗi · hover (không focus)', id, await doO(i), mong.loiHover, gocHopLe[i]!);
      await datTrangThai(page, o.nth(i), 'focus');
      kiem('lỗi · focus', id, await doO(i), mong.loiFocus, gocHopLe[i]!);
      await datTrangThai(page, o.nth(i), 'focus+hover');
      kiem('lỗi · focus+hover', id, await doO(i), mong.loiFocus, gocHopLe[i]!);
    }
    return { viPham };
  },
);
