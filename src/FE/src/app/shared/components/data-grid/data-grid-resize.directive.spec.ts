import { beRongTheoPhim, doiRaPx, kepBeRong } from './data-grid-resize.directive';

/** DataGrid.md mục *Đổi cỡ cột*; ADR-0150 quyết định 2 — kẹp trong min…max, bước phím, `Home`, `End`. */
describe('data-grid-resize — hàm thuần', () => {
  const G = { min: 56, max: 320, step: 16 };

  it('kepBeRong: kẹp và làm tròn; giới hạn không đọc được thì không kẹp phía đó', () => {
    expect(kepBeRong(10, G)).toBe(56);
    expect(kepBeRong(999, G)).toBe(320);
    expect(kepBeRong(100.4, G)).toBe(100);
    expect(kepBeRong(999, { min: Number.NaN, max: Number.NaN, step: 0 })).toBe(999);
  });

  it('beRongTheoPhim: mũi tên một bước, Home về nhỏ nhất, End về lớn nhất, phím khác null', () => {
    expect(beRongTheoPhim('ArrowRight', 100, G)).toBe(116);
    expect(beRongTheoPhim('ArrowLeft', 100, G)).toBe(84);
    expect(beRongTheoPhim('ArrowLeft', 60, G)).toBe(56);
    expect(beRongTheoPhim('ArrowRight', 310, G)).toBe(320);
    expect(beRongTheoPhim('Home', 200, G)).toBe(56);
    expect(beRongTheoPhim('End', 200, G)).toBe(320);
    expect(beRongTheoPhim('Enter', 200, G)).toBeNull();
  });

  it('doiRaPx: px, rem theo cỡ chữ gốc; đơn vị khác NaN', () => {
    expect(doiRaPx('56px', 16)).toBe(56);
    expect(doiRaPx(' 3.5rem', 16)).toBe(56);
    expect(doiRaPx('20rem', 10)).toBe(200);
    expect(doiRaPx('calc(1rem + 2px)', 16)).toBeNaN();
    expect(doiRaPx('', 16)).toBeNaN();
  });
});
