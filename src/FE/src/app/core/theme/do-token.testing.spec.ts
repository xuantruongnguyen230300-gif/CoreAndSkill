import { giaTriToken } from './do-token.testing';

/**
 * Hàm dò token dùng chung (ADR-0138 quyết định 9): ném khi tên không mở bằng `--core-` hay token không có giá trị khai
 * trên phần tử dò — để phép so với token tầng component đã chuyển sang partial đỏ ngay, không xanh giả.
 */
describe('giaTriToken', () => {
  const dang: HTMLStyleElement[] = [];

  /** CSS thử khai ở `:root`, dọn sau mỗi ca. */
  function khaiORoot(css: string): void {
    const el = document.createElement('style');
    el.textContent = `:root { ${css} }`;
    document.head.appendChild(el);
    dang.push(el);
  }

  afterEach(() => {
    for (const el of dang.splice(0)) el.remove();
  });

  describe('token có giá trị khai ở :root', () => {
    it('token ngữ nghĩa của Core ra giá trị màu đã tính, không rỗng', () => {
      expect(giaTriToken('color', '--core-color-text-default')).toMatch(
        /^(rgb|color|oklch|lab|lch)/,
      );
    });

    it('token do CSS thử khai ở :root được nhận, trả đúng giá trị đã tính', () => {
      khaiORoot('--core-thu-nghiem-mau: rgb(1, 2, 3);');
      expect(giaTriToken('color', '--core-thu-nghiem-mau')).toBe('rgb(1, 2, 3)');
    });

    it('token khai ở :root nhưng đổi giá trị: lần dò sau thấy giá trị mới (không nhớ lần trước)', () => {
      khaiORoot('--core-thu-nghiem-mau: rgb(1, 2, 3);');
      expect(giaTriToken('color', '--core-thu-nghiem-mau')).toBe('rgb(1, 2, 3)');
      khaiORoot('--core-thu-nghiem-mau: rgb(4, 5, 6);');
      expect(giaTriToken('color', '--core-thu-nghiem-mau')).toBe('rgb(4, 5, 6)');
    });

    it('thuộc tính không phải màu: token cỡ ra giá trị px đã tính', () => {
      khaiORoot('--core-thu-nghiem-cao: 37px;');
      expect(giaTriToken('minHeight', '--core-thu-nghiem-cao')).toBe('37px');
    });

    it('token typography (cả bộ `font`) đọc ra thuộc tính con fontWeight', () => {
      khaiORoot('--core-typography-thu-nghiem: 700 14px/20px sans-serif;');
      expect(giaTriToken('fontWeight', '--core-typography-thu-nghiem')).toBe('700');
    });

    it('token typography đọc ra thuộc tính con fontSize khi đọc cùng một bộ `font`', () => {
      khaiORoot('--core-typography-thu-nghiem: 700 14px/20px sans-serif;');
      expect(giaTriToken('fontSize', '--core-typography-thu-nghiem')).toBe('14px');
    });

    it('token typography thật của Core (độ đậm đọc riêng lẻ): fontWeight là số, không rỗng', () => {
      expect(giaTriToken('fontWeight', '--core-typography-label-md-weight')).toMatch(/^\d+$/);
    });

    it('token dài một giá trị ghép (đổ bóng) ra chuỗi box-shadow đã tính', () => {
      khaiORoot('--core-thu-nghiem-bong: 0 1px 2px rgb(0, 0, 0);');
      expect(giaTriToken('boxShadow', '--core-thu-nghiem-bong')).toContain('0px 1px 2px');
    });

    it('giá trị khai có khoảng trắng đầu và cuối vẫn được nhận (so sau trim)', () => {
      khaiORoot('--core-thu-nghiem-mau:    rgb(7, 8, 9)   ;');
      expect(giaTriToken('color', '--core-thu-nghiem-mau')).toBe('rgb(7, 8, 9)');
    });
  });

  describe('ném lỗi', () => {
    it('token tầng component đã chuyển sang partial (--core-button-primary-bg) ném, nêu tên token và DESIGN.md §12.5', () => {
      expect(() => giaTriToken('backgroundColor', '--core-button-primary-bg')).toThrowError(
        /--core-button-primary-bg[\s\S]*DESIGN\.md §12\.5/,
      );
    });

    it('token mở bằng --core- nhưng không ai khai ném', () => {
      expect(() => giaTriToken('color', '--core-khong-ton-tai')).toThrowError(
        /--core-khong-ton-tai/,
      );
    });

    it('tên không mở bằng --core- ném, nêu tên token và DESIGN.md §12.5', () => {
      expect(() => giaTriToken('color', '--color-bg-surface')).toThrowError(
        /--color-bg-surface[\s\S]*DESIGN\.md §12\.5/,
      );
    });

    it('token cũ không mở bằng --core- ném dù ĐANG có giá trị khai ở :root, nêu rõ tên không mở bằng --core-', () => {
      khaiORoot('--color-thu-nghiem: rgb(1, 2, 3);');
      expect(() => giaTriToken('color', '--color-thu-nghiem')).toThrowError(
        /"--color-thu-nghiem" không mở bằng "--core-"/,
      );
    });

    it('tên mở bằng --core- khác tên sai: tên bỏ gạch đầu `core-color-text-default` ném', () => {
      expect(() => giaTriToken('color', 'core-color-text-default')).toThrowError(
        /core-color-text-default/,
      );
    });

    it('bọc var() quanh tên ném — hàm nhận tên token, không nhận biểu thức', () => {
      expect(() => giaTriToken('color', 'var(--core-color-text-default)')).toThrowError(
        /var\(--core-color-text-default\)/,
      );
    });

    it('tên rỗng ném', () => {
      expect(() => giaTriToken('color', '')).toThrowError(/DESIGN\.md §12\.5/);
    });

    it('tên chỉ là tiền tố --core- ném', () => {
      expect(() => giaTriToken('color', '--core-')).toThrowError(/--core-/);
    });

    it('token khai giá trị rỗng ở :root coi như không có giá trị khai', () => {
      khaiORoot('--core-thu-nghiem-rong: ;');
      expect(() => giaTriToken('color', '--core-thu-nghiem-rong')).toThrowError(
        /--core-thu-nghiem-rong/,
      );
    });

    it('token chỉ khai ở một phần tử con, không ở :root, ném — phần tử dò đặt ngoài component không thấy', () => {
      const chu = document.createElement('div');
      chu.style.setProperty('--core-thu-nghiem-cuc-bo', 'rgb(1, 2, 3)');
      document.body.appendChild(chu);
      try {
        expect(() => giaTriToken('color', '--core-thu-nghiem-cuc-bo')).toThrowError(
          /--core-thu-nghiem-cuc-bo/,
        );
      } finally {
        chu.remove();
      }
    });
  });

  describe('dọn phần tử dò', () => {
    it('trả giá trị xong thì không để lại phần tử dò trong body', () => {
      const truoc = document.body.childElementCount;
      giaTriToken('color', '--core-color-text-default');
      expect(document.body.childElementCount).toBe(truoc);
    });

    it('ném lỗi xong thì cũng không để lại phần tử dò trong body', () => {
      const truoc = document.body.childElementCount;
      expect(() => giaTriToken('color', '--core-button-primary-bg')).toThrow();
      expect(document.body.childElementCount).toBe(truoc);
    });
  });
});
