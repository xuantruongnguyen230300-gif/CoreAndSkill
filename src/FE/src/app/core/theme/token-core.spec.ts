/**
 * Nền token `--core-*` và thứ tự `@layer` của stylesheet toàn cục. Đo bằng trình duyệt thật: stylesheet toàn cục
 * `src/styles/styles.scss` nạp qua `architect.test.options` của build `test`. CSS token do `scripts/sinh-token.mjs` sinh
 * từ bảng `docs/Design/DESIGN.md` §12 (ADR-0144); ở đây đo cái trình duyệt áp, không chép giá trị của bảng.
 *
 * Sáng/tối chọn bằng `data-core-color` trên `<html>` — đường tường minh của DESIGN.md §8.
 */

import { giaTriToken } from './do-token.testing';

const GOC = document.documentElement;

/**
 * Giải một token màu ra `rgb(...)` qua hàm dò dùng chung: ném lỗi khi token không có giá trị khai (xanh giả: `var()` không
 * giải được thì `color` kế thừa màu của `:root`).
 */
const mau = (token: string): string => giaTriToken('color', token);

function giaTri(token: string): string {
  return getComputedStyle(GOC).getPropertyValue(token).trim();
}

/** Màu của `token` khi gán tạm `ten` = `giaTriTam` trên `:root` (style nội tuyến thắng khai báo của tệp sinh). */
function mauKhiGan(token: string, ten: string, giaTriTam: string): string {
  GOC.style.setProperty(ten, giaTriTam);
  try {
    return mau(token);
  } finally {
    GOC.style.removeProperty(ten);
  }
}

describe('token --core-* — ngữ nghĩa theo theme (DESIGN.md §12.3, §8)', () => {
  const truoc = GOC.getAttribute('data-core-color');

  afterEach(() => {
    if (truoc === null) GOC.removeAttribute('data-core-color');
    else GOC.setAttribute('data-core-color', truoc);
  });

  it('đối chứng: token không có giá trị khai làm phép dò ném lỗi, không trả màu kế thừa', () => {
    expect(() => mau('--core-color-khong-co')).toThrow(/không có giá trị khai/);
  });

  // Bộ màu Pastel (ADR-0170): nền trang và chữ mặc định là hai màu của bảng màu khách, trỏ thẳng bậc nguyên thuỷ
  // `pastel` của từng theme (DESIGN.md §12.3 hàng `-bg-canvas`, `-text-default`). Đo đúng điều đó, không chép mã màu.
  it('sáng: nền canvas và chữ mặc định trỏ màu Background, Text của bộ Pastel; color-scheme light', () => {
    GOC.setAttribute('data-core-color', 'light');
    expect(mau('--core-color-bg-canvas')).toBe(mau('--core-color-pastel-background-light'));
    expect(mau('--core-color-text-default')).toBe(mau('--core-color-pastel-text-light'));
    expect(getComputedStyle(GOC).colorScheme).toBe('light');
  });

  it('tối: nền canvas và chữ mặc định trỏ màu Background, Text tối của bộ Pastel; color-scheme dark', () => {
    GOC.setAttribute('data-core-color', 'dark');
    expect(mau('--core-color-bg-canvas')).toBe(mau('--core-color-pastel-background-dark'));
    expect(mau('--core-color-text-default')).toBe(mau('--core-color-pastel-text-dark'));
    expect(getComputedStyle(GOC).colorScheme).toBe('dark');
  });

  // Thanh trên trong suốt (ADR-0170): nổi trên nền trang và khối trang trí, ở cả hai theme.
  it('thanh trên trong suốt ở cả hai theme: bg-header có alpha 0', () => {
    for (const theme of ['light', 'dark'] as const) {
      GOC.setAttribute('data-core-color', theme);
      expect(mau('--core-color-bg-header'), theme).toMatch(/^rgba\(0, 0, 0, 0\)$/);
    }
  });

  // Màu gốc nền (`--core-color-tint-base`) vẫn là đầu vào của nền lớp thứ hai (nút xám, ô nhập, đường trượt): đổi nó thì
  // nền lớp thứ hai đổi theo, còn nền trang thì không (nền trang trỏ thẳng bậc `pastel`).
  it('nền lớp thứ hai trộn từ màu gốc nền; nền trang không phụ thuộc nó', () => {
    GOC.setAttribute('data-core-color', 'light');
    const canvas = mau('--core-color-bg-canvas');
    const subtle = mau('--core-color-bg-subtle');
    expect(
      mauKhiGan('--core-color-bg-subtle', '--core-color-tint-base', 'rgb(255, 0, 0)'),
    ).not.toBe(subtle);
    expect(mauKhiGan('--core-color-bg-canvas', '--core-color-tint-base', 'rgb(255, 0, 0)')).toBe(
      canvas,
    );
  });

  it('token màu, vòng focus và bóng đổi theo theme', () => {
    GOC.setAttribute('data-core-color', 'light');
    const sang = [
      mau('--core-color-bg-surface'),
      mau('--core-focus-ring-color'),
      giaTri('--core-elevation-pop'),
    ];
    GOC.setAttribute('data-core-color', 'dark');
    const toi = [
      mau('--core-color-bg-surface'),
      mau('--core-focus-ring-color'),
      giaTri('--core-elevation-pop'),
    ];
    sang.forEach((v, i) => expect(toi[i]).not.toBe(v));
  });

  it('màu suy ra bằng mix() và bí danh giải ra màu thật, theo nền chủ đạo', () => {
    GOC.setAttribute('data-core-color', 'light');
    const hover = mau('--core-color-bg-primary-hover');
    expect(hover).toMatch(/^(rgb|color)\(/);
    expect(hover).not.toBe(mau('--core-color-bg-primary'));
    // Liên kết trộn từ màu chủ đạo gốc (`--core-color-primary-base`) với màu Text để giữ 4.5 (ADR-0170): khác nền chủ
    // đạo đặc, và đi theo màu chủ đạo gốc.
    const link = mau('--core-color-text-link');
    expect(link).toMatch(/^(rgb|color)\(/);
    expect(link).not.toBe(mau('--core-color-bg-primary'));
    expect(
      mauKhiGan('--core-color-text-link', '--core-color-primary-base', 'rgb(255, 0, 0)'),
    ).not.toBe(link);
    expect(mau('--core-color-bg-selected-hover')).toBe(mau('--core-color-bg-selected'));
  });

  it('mật độ gọn: control 32 · nhỏ 28, hàng 32, thanh trên 68 (khe trên 12 + thẻ 56), thanh công cụ lưới 52, menu thu hẹp 56, chữ nền 13 (DESIGN.md §5.1)', () => {
    expect(giaTri('--core-size-control-md')).toBe('2rem');
    expect(giaTri('--core-size-control-sm')).toBe('1.75rem');
    expect(giaTri('--core-size-row-md')).toBe('2rem');
    expect(giaTri('--core-layout-header-height')).toBe('4.25rem');
    expect(giaTri('--core-layout-toolbar-height')).toBe('3.25rem');
    expect(giaTri('--core-layout-sidebar-width-collapsed')).toBe('3.5rem');
    expect(giaTri('--core-typography-body-md-size')).toBe('0.8125rem');
  });
});

describe('cỡ chữ gốc và thân (DESIGN.md §3)', () => {
  it('gốc giữ 16px để rem của token không co; thân dùng cỡ body-md 13px, họ Inter', () => {
    expect(getComputedStyle(document.documentElement).fontSize).toBe('16px');
    const kieu = getComputedStyle(document.body);
    expect(kieu.fontSize).toBe('13px');
    expect(kieu.fontFamily).toMatch(/^"?Inter"?,/);
  });
});

describe('font — Inter tự phục vụ (DESIGN.md §3)', () => {
  it('document.fonts có Inter và JetBrains Mono, không còn họ chữ cũ', () => {
    const ho = Array.from(document.fonts).map((f) => f.family.replace(/["']/g, ''));
    expect(ho).toContain('Inter');
    expect(ho).toContain('JetBrains Mono');
    expect(ho.filter((h) => /^(Be\s+Vietnam|Plus\s+Jakarta)/.test(h))).toEqual([]);
  });
});

describe('@layer — thứ tự khai một lần ở stylesheet toàn cục (ADR-0132 quyết định 10)', () => {
  let style: HTMLStyleElement;
  let p: HTMLElement;

  beforeEach(() => {
    style = document.createElement('style');
    p = document.createElement('div');
    p.className = 'thu-lop';
    document.body.appendChild(p);
  });

  afterEach(() => {
    style.remove();
    p.remove();
  });

  function mauTinh(css: string): string {
    style.textContent = css;
    document.head.appendChild(style);
    return getComputedStyle(p).color;
  }

  it('quy tắc không lớp thắng quy tắc trong core.base dù độ ưu tiên chọn lọc thấp hơn', () => {
    expect(
      mauTinh(`
        .thu-lop { color: rgb(1, 2, 3); }
        @layer core.base { div.thu-lop { color: rgb(4, 5, 6); } }
      `),
    ).toBe('rgb(1, 2, 3)');
  });

  it('lớp khai sau thắng lớp khai trước, bất kể thứ tự viết: core.utilities > core.base > core.reset', () => {
    expect(
      mauTinh(`
        @layer core.utilities { .thu-lop { color: rgb(1, 1, 1); } }
        @layer core.base { .thu-lop { color: rgb(2, 2, 2); } }
        @layer core.reset { .thu-lop { color: rgb(3, 3, 3); } }
      `),
    ).toBe('rgb(1, 1, 1)');
  });

  it('cdk-overlay đứng đầu: core.reset thắng quy tắc cdk-overlay khai sau nó', () => {
    expect(
      mauTinh(`
        @layer core.reset { .thu-lop { color: rgb(1, 1, 1); } }
        @layer cdk-overlay { .thu-lop { color: rgb(2, 2, 2); } }
      `),
    ).toBe('rgb(1, 1, 1)');
  });

  it('CSS toàn cục đã vào lớp: body lấy màu chữ từ core.base, .sr-only từ core.utilities', () => {
    expect(getComputedStyle(document.body).color).toBe(mau('--core-color-text-default'));
    const s = document.createElement('span');
    s.className = 'sr-only';
    document.body.appendChild(s);
    const kieu = getComputedStyle(s);
    expect([kieu.position, kieu.width, kieu.height]).toEqual(['absolute', '1px', '1px']);
    s.remove();
  });
});
