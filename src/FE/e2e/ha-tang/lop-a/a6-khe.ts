import type { Page } from '@playwright/test';

import { DUNG_SAI_PX, choTrangYen, docDo, phepDo } from './chung';

interface Hop {
  readonly tren: number;
  readonly duoi: number;
}

/** Khe dọc đo được giữa hai phần tử liền kề, và hai đầu của khe — để thông điệp đỏ nói rõ đo từ đâu tới đâu. */
interface Khe {
  readonly ten: string;
  readonly do: number;
  /** Chỉ khe giữa các vùng: một đầu của khe là khu lỗi (`.auth-card__cho-loi`) — khe đó thuộc form, không thuộc cột. */
  readonly khuLoi?: boolean;
}

/**
 * Đo trong trang: mọi khe dọc của form xác thực và của các vùng trong khối form.
 * DOM của `core-form-field`: nhãn → khung ô (`.core-form-field__control`, đã gồm viền) → chân field (`.core-form-field__footer`,
 * dòng giữ chỗ cố định). Khe đo giữa các HỘP đó, không đo từ `<input>` trần: viền 1px của khung ô
 * nằm giữa `<input>` và phần tử kế, đo từ `<input>` sẽ cộng viền vào khe.
 * Khe nhãn → ô do FormField hiện thực bằng đệm dưới của nhãn (`padding-block-end`): khe NHÌN THẤY là khoảng từ mép dưới
 * hộp nhãn trừ đệm đó tới khung ô, nên phép đo trừ đệm. Khe ô → chân cũng là đệm trên của chân (`padding-block-start`):
 * phép đo cộng đệm đó vào khoảng giữa hai hộp (`FormField.md` §Kích thước, hàng *Khe ô → dòng chân*).
 */
const doKheTrongTrang = () => {
  const h = (e: Element): Hop => {
    const r = e.getBoundingClientRect();
    return { tren: r.top, duoi: r.bottom };
  };
  const hien = (e: Element | null): e is HTMLElement =>
    !!e &&
    (e as HTMLElement).checkVisibility({ checkVisibilityCSS: true }) &&
    e.getBoundingClientRect().height > 0;
  const ten = (e: Element) =>
    `<${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}${
      !e.id && typeof e.className === 'string' && e.className
        ? '.' + e.className.trim().split(/\s+/)[0]
        : ''
    }>`;
  const h1 = document.querySelector('main h1');
  const form = document.querySelector('main form');
  const kq = {
    nhanDenO: [] as Khe[],
    oDenLoi: [] as Khe[],
    giuaTruong: [] as Khe[],
    truongCuoiDenNut: null as Khe | null,
    tieuDeDenMoTa: null as Khe | null,
    giuaVung: [] as Khe[],
  };
  if (form) {
    const truong = Array.from(form.querySelectorAll('core-form-field')).filter(hien);
    const chiTiet = truong.map((t) => {
      const o = t.querySelector('input:not([type=hidden]), select, textarea');
      const khungO = t.querySelector('.core-form-field__control');
      const nhan = t.querySelector('label.core-form-field__label');
      const chan = t.querySelector('.core-form-field__footer');
      return { o, khungO, nhan, chan: hien(chan) ? chan : null };
    });
    chiTiet.forEach((c, i) => {
      if (!c.o || !c.khungO) return;
      const id = c.o.id;
      if (c.nhan) {
        const dem = parseFloat(getComputedStyle(c.nhan).paddingBottom) || 0;
        kq.nhanDenO.push({ ten: `nhãn → ô #${id}`, do: h(c.khungO).tren - (h(c.nhan).duoi - dem) });
      }
      const cuoi = c.chan ?? c.khungO;
      if (c.chan) {
        const dem = parseFloat(getComputedStyle(c.chan).paddingTop) || 0;
        kq.oDenLoi.push({
          ten: `ô #${id} → ${ten(c.chan)}`,
          do: h(c.chan).tren + dem - h(c.khungO).duoi,
        });
      }
      const ke = chiTiet[i + 1];
      if (ke?.nhan) {
        kq.giuaTruong.push({
          ten: `${ten(cuoi)} (cuối trường #${id}) → nhãn trường #${ke.o?.id ?? '?'}`,
          do: h(ke.nhan).tren - h(cuoi).duoi,
        });
      } else if (!ke) {
        // Nút chính = nút gửi; khi tải danh sách hỏng, nút Thử lại (type=button) đứng ĐÚNG chỗ của nó — con trực tiếp cuối của form (Screens/01-dang-nhap.md, sơ đồ bố cục).
        const nut =
          form.querySelector('button[type=submit]') ??
          Array.from(form.children)
            .filter((c) => c.tagName === 'BUTTON')
            .pop() ??
          null;
        if (hien(nut))
          kq.truongCuoiDenNut = {
            ten: `${ten(cuoi)} (cuối trường #${id}) → nút chính`,
            do: h(nut).tren - h(cuoi).duoi,
          };
      }
    });
  }
  if (h1) {
    // Khối tiêu đề (`h1` + mô tả) là MỘT vùng của khối form; khe tiêu đề → mô tả đo trong nó.
    const dau = Array.from(h1.parentElement?.children ?? []).filter(hien);
    const vt = dau.indexOf(h1 as HTMLElement);
    const moTa = dau[vt + 1]?.tagName === 'P' ? dau[vt + 1]! : null;
    if (moTa) kq.tieuDeDenMoTa = { ten: 'tiêu đề <h1> → mô tả', do: h(moTa).tren - h(h1).duoi };
    // Khe giữa các vùng: các con CÓ hộp của khối form (vùng đọc-lên rỗng không có hộp nên không tính).
    const khoiForm = h1.closest('.auth-card');
    const vung = Array.from(khoiForm?.children ?? []).filter(hien);
    for (let i = 0; i < vung.length - 1; i++) {
      kq.giuaVung.push({
        ten: `${ten(vung[i]!)} → ${ten(vung[i + 1]!)}`,
        do: h(vung[i + 1]!).tren - h(vung[i]!).duoi,
        khuLoi:
          vung[i]!.classList.contains('auth-card__cho-loi') ||
          vung[i + 1]!.classList.contains('auth-card__cho-loi'),
      });
    }
  }
  return kq;
};

async function mong(page: Page) {
  return {
    // FormField.md §Kích thước, hàng *Khe nhãn → ô*.
    nhanDenO: await docDo(page, 'var(--core-space-gap-md)'),
    // FormField.md §Kích thước, hàng *Khe ô → dòng chân*.
    oDenChan: await docDo(page, 'var(--core-space-gap-xs)'),
    // Bí danh ngữ nghĩa của token `auth-card` (DESIGN.md §12.5): token tầng component không có giá trị khai (ADR-0138).
    form: await docDo(page, 'var(--core-space-gap-md)'), // --core-auth-card-form-gap
    vung: await docDo(page, 'var(--core-space-gap-lg)'), // --core-auth-card-gap
    tieuDe: await docDo(page, 'var(--core-space-gap-xs)'), // --core-auth-card-head-gap
  };
}

function soSanh(khe: readonly Khe[], dung: number, tenBac: string, viPham: string[]) {
  for (const k of khe) {
    if (Math.abs(k.do - dung) > DUNG_SAI_PX)
      viPham.push(`${k.ten}: khe ${k.do.toFixed(1)}px, spec đòi ${dung}px (${tenBac})`);
  }
}

/**
 * A6a — khe dọc TRONG form xác thực. Phần tử liền kề không chồng nhau (khe âm hay bằng 0 là vi phạm) và khe
 * bằng bậc spec khai: nhãn → khung ô bậc `--core-space-gap-md`, khung ô → chân field bậc `--core-space-gap-xs` (`FormField.md` §Kích thước); trường → trường và trường cuối → nút chính cùng `--core-auth-card-form-gap` (đo từ phần tử cuối
 * của trường trên: chân field nếu đang hiện, không thì khung ô).
 */
export const a6KheTrongForm = phepDo(
  {
    ma: 'A6a',
    ten: 'khe dọc trong form: nhãn→ô, ô→dòng chân, trường→trường, trường cuối→nút chính',
    nguon: [
      'docs/Design/Components/AuthCard.md:75 (§Kích thước — giữa hai trường liền nhau, và trường cuối → nút gửi chính: --core-auth-card-form-gap)',
      'docs/Design/Components/AuthCard.md:79 (khe trong form là của khung — một màn quên khai không được làm khe về 0)',
      'docs/Design/Components/FormField.md:98 (§Kích thước — khe nhãn → ô: --core-space-gap-md)',
      'docs/Design/Components/FormField.md:99 (§Kích thước — khe ô → dòng chân: --core-space-gap-xs)',
      'docs/Design/Components/FormField.md:296 (hàng 26 — hai khe riêng; phép "phần tử liền kề không chồng nhau" giữ)',
    ],
  },
  async (page: Page) => {
    await choTrangYen(page);
    const d = await page.evaluate(doKheTrongTrang);
    const m = await mong(page);
    const viPham: string[] = [];
    if (d.nhanDenO.length === 0)
      return {
        viPham: [
          'không tìm thấy <core-form-field> có nhãn <label> và khung ô trong form — phép đo không có gì để đo',
        ],
      };
    soSanh(d.nhanDenO, m.nhanDenO, '--core-space-gap-md', viPham);
    soSanh(d.oDenLoi, m.oDenChan, '--core-space-gap-xs', viPham);
    soSanh(d.giuaTruong, m.form, '--core-auth-card-form-gap', viPham);
    if (d.truongCuoiDenNut)
      soSanh([d.truongCuoiDenNut], m.form, '--core-auth-card-form-gap', viPham);
    else
      viPham.push(
        'không tìm thấy nút chính (type=submit, hoặc nút Thử lại con trực tiếp của form) trong form — không đo được khe trường cuối → nút',
      );
    return { viPham };
  },
);

/**
 * A6b — khe giữa các vùng của khối form (khối tiêu đề · khu lỗi · form · liên kết phụ). Khe giữa các vùng bằng
 * `--core-auth-card-gap`; riêng hai phía của khu lỗi là khe trong form `--core-auth-card-form-gap` (AuthCard.md,
 * mục *Kích thước*, đoạn *Khu lỗi gọn khi trống*) — phép đo tách hai nhóm, không nới ngưỡng của nhóm nào.
 */
export const a6KheGiuaVung = phepDo(
  {
    ma: 'A6b',
    ten: 'khe giữa các vùng trong khung xác thực',
    nguon: [
      'docs/Design/Components/AuthCard.md:72 (§Kích thước — giữa các vùng: khối tiêu đề → form, form → liên kết phụ: --core-auth-card-gap)',
      'docs/Design/Components/AuthCard.md:73 (§Kích thước — hai phía của khu lỗi: khối tiêu đề → khu lỗi, khu lỗi → trường đầu: --core-auth-card-form-gap)',
    ],
  },
  async (page: Page) => {
    await choTrangYen(page);
    const d = await page.evaluate(doKheTrongTrang);
    const m = await mong(page);
    const viPham: string[] = [];
    if (d.giuaVung.length === 0)
      return {
        viPham: ['không tìm thấy hai vùng liền kề nào trong khối form — phép đo không có gì để đo'],
      };
    soSanh(
      d.giuaVung.filter((k) => !k.khuLoi),
      m.vung,
      '--core-auth-card-gap',
      viPham,
    );
    soSanh(
      d.giuaVung.filter((k) => k.khuLoi),
      m.form,
      '--core-auth-card-form-gap',
      viPham,
    );
    return { viPham };
  },
);

/**
 * A6c — khe tiêu đề → mô tả bằng `--core-auth-card-head-gap`. Chỉ áp cho màn CÓ mô tả (đăng nhập chế độ vận hành,
 * đổi mật khẩu bắt buộc); màn không có mô tả thì phép đo báo vi phạm "không có mô tả" — người gọi chỉ gọi khi
 * spec màn có.
 */
export const a6KheTieuDeMoTa = phepDo(
  {
    ma: 'A6c',
    ten: 'khe tiêu đề → mô tả',
    nguon: [
      'docs/Design/Components/AuthCard.md:74 (§Kích thước — tiêu đề → mô tả --core-auth-card-head-gap)',
    ],
  },
  async (page: Page) => {
    await choTrangYen(page);
    const d = await page.evaluate(doKheTrongTrang);
    const m = await mong(page);
    if (!d.tieuDeDenMoTa)
      return {
        viPham: ['màn này phải có mô tả ngay dưới <h1> nhưng không tìm thấy — không đo được khe'],
      };
    const viPham: string[] = [];
    soSanh([d.tieuDeDenMoTa], m.tieuDe, '--core-auth-card-head-gap', viPham);
    return { viPham };
  },
);
