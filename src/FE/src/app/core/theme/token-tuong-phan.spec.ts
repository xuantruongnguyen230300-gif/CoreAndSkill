/**
 * Tương phản của bộ màu C xanh rêu — đo từ token lúc chạy, ở cả hai theme (DESIGN.md §12.6; ADR-0176). Tên token vẫn mang
 * tiền tố `pastel-` ở tầng nguyên thuỷ; đó là tên token, không phải tên bộ màu đang chạy.
 *
 * Cái đo: màu ĐÃ TÍNH của trình duyệt cho từng token (kể cả dạng `color(srgb …)` của `color-mix()`), chồng lớp theo thứ tự
 * từ dưới lên như trình duyệt vẽ, rồi tỉ lệ độ chói tương đối WCAG 2.x. Không chép giá trị màu của bảng: đổi bậc màu ở bảng
 * token thì ca đo theo. Ngưỡng là ngưỡng của §12.6 — chữ 4.5, đồ hoạ mang nghĩa và vòng focus 3 — không nới theo kết quả.
 *
 * Ba loại nền mới của §12.6: **trang trí** (từng điểm dừng `--core-color-bg-deco-*` chồng lên nền trang — thanh trên trong
 * suốt không còn nền riêng nên chữ trên nó đo trên nền trang + điểm dừng), **kính** và **thanh bên**. Giới hạn của phép
 * đo, nói ra để không ai đọc nhầm là đã phủ:
 *  - Kính (`bg-surface-translucent` trên phần sau đã qua `saturate()`) KHÔNG đo ở đây: `saturate` của `backdrop-filter`
 *    không dựng lại được bằng chồng lớp màu; số kính của §12.6 do bảng tính, không do ca này.
 *  - Thanh bên chỉ đo hai đầu của dải dọc (`-bg-sidebar`, `-bg-sidebar-end`), không lấy mẫu bốn quầng và vệt sáng.
 *  - Các cặp "KHÔNG đạt" của §12.6 chờ người dùng chốt, nên không được khẳng định ở đây: chữ mục thanh bên trên quầng và
 *    mũi tên mở nhóm (§10 câu 16), cặp đặt thẳng trên trang trí (§10 câu 15), màu đặc `cat-1` … `cat-5` ở theme sáng
 *    (§10 câu 14). Chốt xong thì thêm vào.
 */

import { giaTriToken } from './do-token.testing';

const GOC_TP = document.documentElement;

type Rgba = readonly [number, number, number, number];

/** Màu đã tính của một token (`color: var(token)` trên một phần tử mẫu) ở dạng số: r, g, b trong 0–255, a trong 0–1. */
function docMauToken(token: string): Rgba {
  // Hàm dò dùng chung ném khi token không có giá trị khai: không thì `color` kế thừa chữ mặc định và mọi ca xanh giả.
  return docMau(giaTriToken('color', token), token);
}

function docMau(s: string, token: string): Rgba {
  const so = '([+-]?(?:\\d+\\.?\\d*|\\.\\d+)(?:e[+-]?\\d+)?)';
  const a = (t: string | undefined): number =>
    t === undefined ? 1 : t.endsWith('%') ? Number(t.slice(0, -1)) / 100 : Number(t);
  const rgb = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(
    s,
  );
  if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3]), a(rgb[4])];
  const srgb = new RegExp(
    `^color\\(\\s*srgb\\s+${so}\\s+${so}\\s+${so}(?:\\s*/\\s*([\\d.]+%?))?\\s*\\)$`,
    'i',
  ).exec(s);
  if (srgb) {
    const k = (t: string | undefined): number => Math.min(255, Math.max(0, Number(t) * 255));
    return [k(srgb[1]), k(srgb[2]), k(srgb[3]), a(srgb[4])];
  }
  throw new Error(
    `token ${token}: màu "${s}" không ở dạng rgb()/rgba()/color(srgb …) — phép đo không đọc được`,
  );
}

/** Chồng `tren` lên `duoi` (source-over, màu không nhân trước). */
function chong(tren: Rgba, duoi: Rgba): Rgba {
  const al = tren[3] + duoi[3] * (1 - tren[3]);
  if (al === 0) return [0, 0, 0, 0];
  const k = (i: 0 | 1 | 2) => (tren[i] * tren[3] + duoi[i] * duoi[3] * (1 - tren[3])) / al;
  return [k(0), k(1), k(2), al];
}

const choi = (c: Rgba): number => {
  const kenh = (v: number) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * kenh(c[0]) + 0.7152 * kenh(c[1]) + 0.0722 * kenh(c[2]);
};

const tiLe = (a: Rgba, b: Rgba): number => {
  const [s, t] = [choi(a), choi(b)].sort((x, y) => y - x) as [number, number];
  return (s + 0.05) / (t + 0.05);
};

/** Nền = các token xếp từ dưới lên; phải ra màu đục. */
function nenCua(lop: readonly string[]): Rgba {
  let nen: Rgba = [0, 0, 0, 0];
  for (const t of lop) nen = chong(docMauToken(t), nen);
  if (nen[3] < 0.999)
    throw new Error(`nền ${lop.join(' + ')} không đục (alpha ${nen[3].toFixed(3)})`);
  return nen;
}

/** Tương phản của token `trước` (chữ, icon, viền) trên nền `lop`. Màu có alpha được chồng lên nền trước khi đo. */
function tuongPhan(truoc: string, lop: readonly string[]): number {
  const nen = nenCua(lop);
  return tiLe(chong(docMauToken(truoc), nen), nen);
}

const CHU = 4.5;
const DO_HOA = 3;

const TRANG = '--core-color-bg-canvas';
const BE_MAT = '--core-color-bg-surface';
const NOI = '--core-color-bg-surface-raised';
/** Điểm dừng của khối trang trí — thứ nằm DƯỚI thanh trên trong suốt, `PageHeader` và control không nằm trong thẻ. */
const TRANG_TRI = [
  'orb-center',
  'orb',
  'orb-rim',
  'halo',
  'halo-end',
  'back',
  'back-end',
  'corner',
  'corner-mid',
  'corner-end',
  'low',
].map((d) => `--core-color-bg-deco-${d}`);
const TREN_TRANG_TRI: readonly (readonly string[])[] = TRANG_TRI.map((d) => [TRANG, d]);
const SB = '--core-color-bg-sidebar';
const SB_END = '--core-color-bg-sidebar-end';
const SB_SEL = '--core-color-bg-sidebar-selected';
const SB_SEL_END = '--core-color-bg-sidebar-selected-end';
const RE_HANG = '--core-color-bg-surface-hover';
const CHON = '--core-color-bg-selected';

/** Mọi nền mà §12.6 đo chữ phân loại, chữ nhấn trên đó (đặt thẳng trên trang trí trượt ngưỡng — §10 câu 15). */
const NEN_NHAN = [TRANG, BE_MAT, NOI, RE_HANG] as const;

/** Tông của thẻ số liệu (§12.3 `-bg-stat-<tông>`). */
const TONG_SO_LIEU = [
  'brand',
  'accent',
  'cat-1',
  'cat-2',
  'cat-3',
  'cat-4',
  'cat-5',
  'cat-6',
  'danger',
] as const;

interface Cap {
  readonly nhan: string;
  readonly truoc: string;
  readonly nen: readonly string[];
  readonly nguong: number;
  /** Chỉ đo ở một theme: cặp còn trượt ở theme kia, chờ người dùng chốt (§12.6). */
  readonly theme?: 'light' | 'dark';
}

const CAC_CAP: readonly Cap[] = [
  // Chữ trạng thái đã nhích để đạt 4.5 — trên nền trang và lớp nổi, nơi nhãn thật sự đặt.
  ...[BE_MAT, TRANG].flatMap((g): Cap[] => [
    {
      nhan: `chữ thành công trên ${g} + success-subtle`,
      truoc: '--core-color-text-success',
      nen: [g, '--core-color-bg-success-subtle'],
      nguong: CHU,
    },
    {
      nhan: `chữ cảnh báo trên ${g} + warning-subtle`,
      truoc: '--core-color-text-warning',
      nen: [g, '--core-color-bg-warning-subtle'],
      nguong: CHU,
    },
    {
      nhan: `chữ đỏ trên ${g} + danger-subtle`,
      truoc: '--core-color-text-danger',
      nen: [g, '--core-color-bg-danger-subtle'],
      nguong: CHU,
    },
  ]),
  {
    nhan: 'chữ đỏ trên lớp nổi + danger-subtle',
    truoc: '--core-color-text-danger',
    nen: [NOI, '--core-color-bg-danger-subtle'],
    nguong: CHU,
  },
  {
    nhan: 'chữ đỏ trên lớp nổi + danger-subtle-hover',
    truoc: '--core-color-text-danger',
    nen: [NOI, '--core-color-bg-danger-subtle-hover'],
    nguong: CHU,
  },
  {
    nhan: 'chữ đỏ trên nền trang + danger-subtle-hover',
    truoc: '--core-color-text-danger',
    nen: [TRANG, '--core-color-bg-danger-subtle-hover'],
    nguong: CHU,
  },
  // Chữ mặc định, chữ phụ, liên kết trên nền mới ngả sắc.
  ...[TRANG, BE_MAT, NOI, RE_HANG, CHON].map((g): Cap => ({
    nhan: `chữ chính trên ${g}`,
    truoc: '--core-color-text-default',
    nen: [g],
    nguong: CHU,
  })),
  ...TREN_TRANG_TRI.map((nen): Cap => ({
    nhan: `chữ chính trên nền trang + ${nen[1]}`,
    truoc: '--core-color-text-default',
    nen,
    nguong: CHU,
  })),
  ...[TRANG, BE_MAT, NOI, RE_HANG].map((g): Cap => ({
    nhan: `chữ phụ trên ${g}`,
    truoc: '--core-color-text-subtle',
    nen: [g],
    nguong: CHU,
  })),
  {
    nhan: 'chữ phụ trên nút xám khi rê chuột (subtle-hover)',
    truoc: '--core-color-text-subtle',
    nen: ['--core-color-bg-subtle-hover'],
    nguong: CHU,
  },
  { nhan: 'liên kết trên bề mặt', truoc: '--core-color-text-link', nen: [BE_MAT], nguong: CHU },
  { nhan: 'liên kết trên nền trang', truoc: '--core-color-text-link', nen: [TRANG], nguong: CHU },
  {
    nhan: 'liên kết trên hàng đang chọn',
    truoc: '--core-color-text-link',
    nen: [CHON],
    nguong: CHU,
  },
  {
    nhan: 'chữ trên nút chính / ô logo',
    truoc: '--core-color-text-on-primary',
    nen: ['--core-color-bg-primary'],
    nguong: CHU,
  },
  {
    nhan: 'chữ trên nút chính khi rê',
    truoc: '--core-color-text-on-primary',
    nen: ['--core-color-bg-primary-hover'],
    nguong: CHU,
  },
  // Thanh trên trong suốt: thứ đặt trên nó nằm trên nền trang + từng điểm dừng trang trí.
  ...TREN_TRANG_TRI.map((nen): Cap => ({
    nhan: `icon phụ trên thanh trên (nền trang + ${nen[1]})`,
    truoc: '--core-color-icon-subtle',
    nen,
    nguong: DO_HOA,
  })),
  // Thanh bên tối ở cả hai theme: hai đầu dải dọc (quầng, vệt sáng không lấy mẫu — xem đầu tệp).
  ...[SB, SB_END].flatMap((g): Cap[] => [
    {
      nhan: `chữ mục thanh bên trên ${g}`,
      truoc: '--core-color-text-on-sidebar',
      nen: [g],
      nguong: CHU,
    },
    {
      nhan: `icon mục thanh bên trên ${g}`,
      truoc: '--core-color-icon-on-sidebar',
      nen: [g],
      nguong: DO_HOA,
    },
    {
      nhan: `vòng focus trong thanh bên trên ${g}`,
      truoc: '--core-focus-ring-color-sidebar',
      nen: [g],
      nguong: DO_HOA,
    },
  ]),
  {
    nhan: 'chữ phụ thanh bên trên phần thanh trên nằm trên cột thanh bên (đầu dải dọc)',
    truoc: '--core-color-text-on-sidebar-subtle',
    nen: [SB],
    nguong: CHU,
  },
  {
    nhan: 'chữ khối chân thanh bên trên đáy thanh bên + sidebar-footer',
    truoc: '--core-color-text-on-sidebar',
    nen: [SB_END, '--core-color-bg-sidebar-footer'],
    nguong: CHU,
  },
  ...[SB_SEL, SB_SEL_END].map((g): Cap => ({
    nhan: `chữ trên mục thanh bên đang chọn (${g})`,
    truoc: '--core-color-text-on-primary',
    nen: [g],
    nguong: CHU,
  })),
  {
    nhan: 'vòng focus trên nền trang',
    truoc: '--core-focus-ring-color',
    nen: [TRANG],
    nguong: DO_HOA,
  },
  {
    nhan: 'vòng focus trên bề mặt',
    truoc: '--core-focus-ring-color',
    nen: [BE_MAT],
    nguong: DO_HOA,
  },
  { nhan: 'vòng focus trên lớp nổi', truoc: '--core-focus-ring-color', nen: [NOI], nguong: DO_HOA },
  // Nhấn đồng.
  {
    nhan: 'badge accent: chữ trên nền nhấn đặc',
    truoc: '--core-color-text-on-accent',
    nen: ['--core-color-bg-accent'],
    nguong: CHU,
  },
  ...NEN_NHAN.map((g): Cap => ({
    nhan: `tag accent: chữ nhấn trên ${g} + accent-subtle`,
    truoc: '--core-color-text-on-accent-subtle',
    nen: [g, '--core-color-bg-accent-subtle'],
    nguong: CHU,
  })),
  // Sáu màu phân loại: chữ trên nền nhạt (tag, avatar) và màu đặc (đồ hoạ).
  ...[1, 2, 3, 4, 5, 6].flatMap((n) => [
    ...[...NEN_NHAN, CHON].map((g): Cap => ({
      nhan: `cat-${n}: chữ trên ${g} + cat-${n}-subtle`,
      truoc: `--core-color-cat-${n}-text`,
      nen: [g, `--core-color-cat-${n}-subtle`],
      nguong: CHU,
    })),
    // Màu đặc `cat-1` … `cat-5` ở theme sáng dưới 3 trên nền sáng (§12.6, §10 câu 14): chờ người dùng — chỉ đo ở theme tối.
    ...[TRANG, BE_MAT, NOI].map((g): Cap => ({
      nhan: `cat-${n}: màu đặc trên ${g}`,
      truoc: `--core-color-cat-${n}`,
      nen: [g],
      nguong: DO_HOA,
      ...(n === 6 ? {} : { theme: 'dark' as const }),
    })),
  ]),
  // Thẻ số liệu: chữ trên hai đầu dải nền của từng tông (nền đặc, ADR-0171). Icon trên ô icon (`icon-on-tone`) không có
  // ngưỡng — icon trang trí, `aria-hidden` (§12.6).
  ...TONG_SO_LIEU.flatMap((t) =>
    [`--core-color-bg-stat-${t}`, `--core-color-bg-stat-${t}-end`].flatMap((g): Cap[] =>
      ['text-strong', 'text-subtle', 'text-success', 'text-danger'].map((c): Cap => ({
        nhan: `thẻ số liệu ${t}: ${c} trên ${g}`,
        truoc: `--core-color-${c}`,
        nen: [g],
        nguong: CHU,
      })),
    ),
  ),
];

describe('token --core-* — tương phản bộ màu C xanh rêu (DESIGN.md §12.6, ADR-0176)', () => {
  const truoc = GOC_TP.getAttribute('data-core-color');
  afterEach(() => {
    if (truoc === null) GOC_TP.removeAttribute('data-core-color');
    else GOC_TP.setAttribute('data-core-color', truoc);
  });

  for (const theme of ['light', 'dark'] as const) {
    for (const cap of CAC_CAP) {
      if (cap.theme !== undefined && cap.theme !== theme) continue;
      it(`${theme}: ${cap.nhan} ≥ ${cap.nguong}`, () => {
        GOC_TP.setAttribute('data-core-color', theme);
        expect(tuongPhan(cap.truoc, cap.nen)).toBeGreaterThanOrEqual(cap.nguong);
      });
    }
  }

  // Đối chứng: phép đo phải KẾT LUẬN được "không đạt". Nền ô nhập trên bề mặt là cặp dưới ngưỡng có chủ ý (§12.7 ngoại lệ 1);
  // nếu phép đo trả ≥ 3 cho cặp này thì nó không đo gì.
  for (const theme of ['light', 'dark'] as const) {
    it(`${theme}: đối chứng — nền ô nhập trên bề mặt dưới 3 (cặp KHÔNG đạt có chủ ý, phép đo phải thấy)`, () => {
      GOC_TP.setAttribute('data-core-color', theme);
      expect(tuongPhan('--core-color-bg-input', [BE_MAT])).toBeLessThan(DO_HOA);
    });
  }

  it('đối chứng: trắng trên đen 21:1, màu giống nhau 1:1 — hàm tỉ lệ đúng ở hai đầu', () => {
    expect(tiLe([255, 255, 255, 1], [0, 0, 0, 1])).toBeCloseTo(21, 5);
    expect(tiLe([10, 20, 30, 1], [10, 20, 30, 1])).toBeCloseTo(1, 10);
  });

  it('đối chứng: token không có giá trị khai làm phép đo ném lỗi, không đo nhầm màu chữ kế thừa', () => {
    expect(() => docMauToken('--core-color-khong-co')).toThrow(/không có giá trị khai/);
  });

  it('đọc được màu color(srgb …) có alpha và chồng đúng lên nền (nền trung tính ngả sắc đều ở dạng này)', () => {
    expect(docMau('color(srgb 0.5 0.25 0.75 / 0.4)', 't')).toEqual([127.5, 63.75, 191.25, 0.4]);
    expect(chong([0, 0, 0, 0.5], [255, 255, 255, 1])).toEqual([127.5, 127.5, 127.5, 1]);
    expect(() => docMau('oklch(0.6 0.1 250)', 't')).toThrow(/không đọc được/);
  });
});
