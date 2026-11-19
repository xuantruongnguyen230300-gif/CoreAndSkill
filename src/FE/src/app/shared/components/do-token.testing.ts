/**
 * Hàm dò token dùng chung của spec (ADR-0138 quyết định 9; `fe-ui-conventions.md` §3.7 hàng *Test đọc token theo
 * tên*). Spec không viết hàm dò riêng.
 */

/** Mọi thuộc tính CSS kiểu chuỗi của `CSSStyleDeclaration` — những thuộc tính đặt được `var(token)` vào. */
export type ThuocTinhDo = Extract<
  {
    [K in keyof CSSStyleDeclaration]: CSSStyleDeclaration[K] extends string ? K : never;
  }[keyof CSSStyleDeclaration],
  string
>;

/** Thuộc tính con của `font`: token `--core-typography-*` là cả bộ `font`, nên ghi vào `font` rồi đọc thuộc tính con. */
const THUOC_TINH_FONT: readonly string[] = [
  'fontFamily',
  'fontSize',
  'fontStretch',
  'fontStyle',
  'fontVariant',
  'fontWeight',
  'lineHeight',
];

const TIEN_TO_TOKEN = '--core-';
const TIEN_TO_TYPOGRAPHY = '--core-typography-';

/**
 * Giá trị đã tính của một token: đặt `var(token)` vào thuộc tính `prop` của một phần tử mẫu ở `<body>` rồi đọc
 * `getComputedStyle` — để so với giá trị tính ra của component mà không viết số cứng vào spec.
 *
 * Phần tử mẫu nằm ngoài mọi component nên chỉ giải được token có giá trị khai ở `:root`. Token tầng component
 * (`--core-button-primary-bg`…) không có giá trị khai: `var()` không giải được thì thuộc tính lặng lẽ nhận giá trị
 * như khi không đặt, và phép so sánh xanh giả. Vì vậy hàm **ném** khi tên không mở bằng `--core-`, hoặc khi token
 * không có giá trị khai trên chính phần tử mẫu.
 */
export function giaTriToken(prop: ThuocTinhDo, token: string): string {
  if (!token.startsWith(TIEN_TO_TOKEN)) {
    throw new Error(
      `giaTriToken: tên token "${token}" không mở bằng "${TIEN_TO_TOKEN}". Spec so với bí danh ngữ nghĩa ở DESIGN.md §12.5.`,
    );
  }
  const mau = document.createElement('div');
  document.body.appendChild(mau);
  try {
    if (getComputedStyle(mau).getPropertyValue(token).trim() === '') {
      throw new Error(
        `giaTriToken: token "${token}" không có giá trị khai trên phần tử dò — token tầng component đã chuyển sang ` +
          'partial `_token.scss`, hay tên sai. So với bí danh ngữ nghĩa của nó ở DESIGN.md §12.5.',
      );
    }
    const laCoLe = /-(size|weight|leading|tracking-[\w-]+)$/.test(token);
    const ghiVaoFont =
      token.startsWith(TIEN_TO_TYPOGRAPHY) && !laCoLe && THUOC_TINH_FONT.includes(prop);
    if (ghiVaoFont) {
      mau.style.font = `var(${token})`;
    } else {
      mau.style[prop] = `var(${token})`;
    }
    return getComputedStyle(mau)[prop];
  } finally {
    mau.remove();
  }
}
