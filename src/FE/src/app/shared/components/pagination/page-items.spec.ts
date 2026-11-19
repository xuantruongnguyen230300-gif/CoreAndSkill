import { CORE_DEFAULT_PAGE_SIZE, CORE_PAGE_SIZES, corePageCount, pageItems } from './page-items';

/** Design/Components/Pagination.md — đoạn *Dãy số* dưới bảng *Trạng thái*; ADR-0145 quyết định 3. */
describe('pageItems — dãy số trang', () => {
  it('≤ 7 trang: hiện đủ mọi trang, không khoảng lược', () => {
    expect(pageItems(1, 1)).toEqual([1]);
    expect(pageItems(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('từ 8 trang: luôn đúng bảy ô ở mọi trang hiện hành', () => {
    for (const n of [8, 9, 10, 37, 500]) {
      for (let p = 1; p <= n; p++) expect(pageItems(p, n).length).toBe(7);
    }
  });

  it('có trang đầu, trang cuối, trang hiện hành và hai trang kề', () => {
    for (const n of [8, 12, 100]) {
      for (let p = 1; p <= n; p++) {
        const o = pageItems(p, n);
        expect(o[0]).toBe(1);
        expect(o[o.length - 1]).toBe(n);
        for (const k of [p - 1, p, p + 1]) if (k >= 1 && k <= n) expect(o).toContain(k);
      }
    }
  });

  it('khoảng lược không bao giờ che đúng một trang', () => {
    for (const n of [8, 9, 10, 15, 60]) {
      for (let p = 1; p <= n; p++) {
        const o = pageItems(p, n);
        o.forEach((x, i) => {
          if (x !== '…') return;
          const truoc = o[i - 1] as number;
          const sau = o[i + 1] as number;
          expect(sau - truoc - 1).toBeGreaterThanOrEqual(2);
        });
      }
    }
  });

  it('ba dạng của dãy dài: đầu, giữa, cuối', () => {
    expect(pageItems(1, 10)).toEqual([1, 2, 3, 4, 5, '…', 10]);
    expect(pageItems(4, 10)).toEqual([1, 2, 3, 4, 5, '…', 10]);
    expect(pageItems(5, 10)).toEqual([1, '…', 4, 5, 6, '…', 10]);
    expect(pageItems(7, 10)).toEqual([1, '…', 6, 7, 8, 9, 10]);
    expect(pageItems(10, 10)).toEqual([1, '…', 6, 7, 8, 9, 10]);
  });

  it('kẹp trang ngoài 1…count', () => {
    expect(pageItems(0, 3)).toEqual([1, 2, 3]);
    expect(pageItems(99, 10)).toEqual([1, '…', 6, 7, 8, 9, 10]);
    expect(pageItems(1, 0)).toEqual([1]);
  });
});

describe('corePageCount — số trang FE tự tính', () => {
  it('làm tròn lên; tổng 0 hay cỡ trang không hợp lệ thì một trang', () => {
    expect(corePageCount(0, 20)).toBe(1);
    expect(corePageCount(20, 20)).toBe(1);
    expect(corePageCount(21, 20)).toBe(2);
    expect(corePageCount(1000, 100)).toBe(10);
    expect(corePageCount(5, 0)).toBe(1);
  });
});

describe('cỡ trang', () => {
  it('chỉ 20, 50, 100; mặc định 20; tối đa 100 (ADR-0146)', () => {
    expect([...CORE_PAGE_SIZES]).toEqual([20, 50, 100]);
    expect(CORE_DEFAULT_PAGE_SIZE).toBe(20);
    expect(Math.max(...CORE_PAGE_SIZES)).toBe(100);
  });
});
