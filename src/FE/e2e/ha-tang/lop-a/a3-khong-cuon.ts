import type { Page } from '@playwright/test';

import { DUNG_SAI_PX, choTrangYen, phepDo } from './chung';

/**
 * A3 — trang xác thực không có thanh cuộn dọc khi khung nhìn cao hơn nội dung, và `Footer` sát đáy cột.
 * Điều kiện "đủ chỗ" tính đúng công thức của spec: đệm dọc trên + (dòng thương hiệu nếu hiện + khối form) + khe
 * `--core-auth-page-panel-gap` + chiều cao `Footer` + đệm dọc dưới của cột form. Khung nhìn thấp hơn tổng đó thì
 * trang PHẢI cuộn — phép đo không có gì để kết luận và nói rõ qua `ghiChu`.
 * "Sát đáy" nghĩa là mép dưới `Footer` cộng đệm dọc dưới của cột bằng đáy khung nhìn: đệm dưới là một phần của
 * tổng ở trên, nên `Footer` không dính sát mép màn.
 * Hình dạng đo: `main` (landmark) chứa các vùng, vùng CUỐI là khối form; cột là cha của `main`; `Footer` là
 * `<footer>` đứng ngoài `main`.
 */
export const a3KhongCuon = phepDo(
  {
    ma: 'A3',
    ten: 'trang xác thực không cuộn dọc khi đủ chỗ, Footer sát đáy cột',
    nguon: [
      'docs/Design/Components/AuthCard.md:112 (§Responsive — Đủ chỗ: Footer sát đáy khung nhìn, không có thanh cuộn)',
      'docs/Design/Components/AuthCard.md:115 (§Responsive — ngưỡng cuộn là tổng đệm dọc + dòng thương hiệu + khối form + --core-auth-page-panel-gap + Footer)',
    ],
  },
  async (page: Page) => {
    await choTrangYen(page);
    const d = await page.evaluate(() => {
      const main = document.querySelector('main');
      const cot = main?.parentElement ?? null;
      const khung = main?.lastElementChild as HTMLElement | null;
      const footer = document.querySelector('footer');
      const goc = document.scrollingElement as HTMLElement;
      if (!main || !cot || !khung || !footer) return null;
      const px = (v: string) => parseFloat(v) || 0;
      const hien = (e: Element) =>
        (e as HTMLElement).checkVisibility({ checkVisibilityCSS: true }) &&
        e.getBoundingClientRect().height > 0;
      const vung = Array.from(main.children).filter(hien);
      const sc = getComputedStyle(cot);
      const sm = getComputedStyle(main);
      const dauNoiDung = vung[0]?.getBoundingClientRect().top ?? khung.getBoundingClientRect().top;
      return {
        cao: window.innerHeight,
        cuonTong: goc.scrollHeight,
        noiDung: khung.getBoundingClientRect().bottom - dauNoiDung,
        dem: px(sc.paddingTop) + px(sc.paddingBottom) + px(sm.paddingTop) + px(sm.paddingBottom),
        demDuoi: px(sc.paddingBottom),
        khePanel: px(sc.rowGap),
        footer: footer.getBoundingClientRect().height,
        mepDuoiFooter: footer.getBoundingClientRect().bottom,
      };
    });
    if (!d)
      return {
        viPham: [
          'không tìm thấy <main> có khối form hoặc <footer> — trang không dựng khung xác thực',
        ],
      };
    const can = d.dem + d.noiDung + d.khePanel + d.footer;
    if (d.cao + DUNG_SAI_PX < can) {
      return {
        viPham: [],
        ghiChu: `khung nhìn ${d.cao}px thấp hơn nội dung ${can.toFixed(1)}px — trang phải cuộn, không đo`,
      };
    }
    const viPham: string[] = [];
    if (d.cuonTong > d.cao + DUNG_SAI_PX) {
      viPham.push(
        `trang cuộn dọc: chiều cao tài liệu ${d.cuonTong}px > khung nhìn ${d.cao}px, trong khi nội dung chỉ cần ${can.toFixed(1)}px`,
      );
    }
    if (Math.abs(d.mepDuoiFooter + d.demDuoi - d.cao) > DUNG_SAI_PX) {
      viPham.push(
        `Footer không sát đáy cột: mép dưới ở ${d.mepDuoiFooter.toFixed(1)}px cộng đệm dưới ${d.demDuoi}px, đáy khung nhìn ${d.cao}px`,
      );
    }
    return { viPham };
  },
);
