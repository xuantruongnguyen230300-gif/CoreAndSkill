import type { Page } from '@playwright/test';

import { DUNG_SAI_PX, choTrangYen, docDo, docToken, phepDo } from './chung';

/**
 * Hai bề rộng thử — tham số của phép đo, không phải token (cùng cách ba khung nhìn của ADR-0117 QC3): 390 nằm dưới
 * `$bp-xs`, 700 nằm giữa `$bp-xs` và `$bp-md` (DESIGN.md §6.3 — điểm ngắt là biến Sass, không đọc được lúc chạy).
 * Cả hai đều dưới `$bp-md` nên khung là MỘT cột. Đổi điểm ngắt ở DESIGN.md thì người đổi kiểm hai số này còn nằm
 * đúng dải. Chiều cao đủ lớn để căn giữa dọc và căn trên phân biệt được. Từ 2026-11-16 khung không còn hai cột nên hai số này chỉ là hai bề rộng mẫu.
 */
export const KHUNG_DUOI_XS = { width: 390, height: 1000 } as const;
export const KHUNG_XS_DEN_MD = { width: 700, height: 1000 } as const;

interface DoKhung {
  readonly trai: number;
  readonly phai: number;
  readonly cao: number;
  /** Mép trên của vùng ĐẦU TIÊN có hộp trong `main` (dòng thương hiệu khi hiện, không thì khối form). */
  readonly dauNoiDung: number;
  readonly cuoiNoiDung: number;
  readonly cotTrai: number;
  readonly cotPhai: number;
  /** Bề rộng nội dung của cột form (trừ đệm ngang). */
  readonly cotRongTrong: number;
  readonly cotDem: readonly number[]; // trên, phải, dưới, trái
  readonly mainTren: number;
  readonly mainCao: number;
  /** Hai phần tử có thể mang viền/bo góc/bóng: host `core-auth-card` và `.auth-card` bên trong. */
  readonly phang: readonly {
    readonly ten: string;
    readonly vien: readonly number[]; // trên, phải, dưới, trái
    readonly boGoc: readonly string[]; // bốn góc, theo computed style
    readonly bong: string;
    readonly nen: string;
    /** `true` với `.auth-card` — thẻ nổi; `false` với host `core-auth-card` — chỉ chứa, không hình thức. */
    readonly laThe: boolean;
  }[];
}

const doKhungTrongTrang = (): DoKhung | null => {
  const main = document.querySelector('main');
  const khung = main?.querySelector(':scope > core-auth-card') as HTMLElement | null;
  const cot = main?.parentElement as HTMLElement | null;
  if (!main || !khung || !cot) return null;
  const px = (v: string) => parseFloat(v) || 0;
  const r = khung.getBoundingClientRect();
  const m = main.getBoundingClientRect();
  const c = cot.getBoundingClientRect();
  const sc = getComputedStyle(cot);
  const vung = Array.from(main.children).filter(
    (e) =>
      (e as HTMLElement).checkVisibility({ checkVisibilityCSS: true }) &&
      e.getBoundingClientRect().height > 0,
  );
  const phang = [khung, khung.querySelector('.auth-card')]
    .filter((e): e is HTMLElement => e instanceof HTMLElement)
    .map((e) => {
      const s = getComputedStyle(e);
      return {
        ten: `<${e.tagName.toLowerCase()}${e.className ? '.' + e.className.trim().split(/\s+/)[0] : ''}>`,
        vien: [s.borderTopWidth, s.borderRightWidth, s.borderBottomWidth, s.borderLeftWidth].map(
          px,
        ),
        boGoc: [
          s.borderTopLeftRadius,
          s.borderTopRightRadius,
          s.borderBottomRightRadius,
          s.borderBottomLeftRadius,
        ],
        bong: s.boxShadow,
        nen: s.backgroundColor,
        laThe: e !== khung,
      };
    });
  const dem = [sc.paddingTop, sc.paddingRight, sc.paddingBottom, sc.paddingLeft].map(px);
  return {
    trai: r.left,
    phai: r.right,
    cao: r.height,
    dauNoiDung: vung[0]?.getBoundingClientRect().top ?? r.top,
    cuoiNoiDung: r.bottom,
    cotTrai: c.left,
    cotPhai: c.right,
    cotRongTrong: c.width - dem[1]! - dem[3]!,
    cotDem: dem,
    mainTren: m.top,
    mainCao: m.height,
    phang,
  };
};

const BON_CANH = ['trên', 'phải', 'dưới', 'trái'] as const;

async function doO(
  page: Page,
  kichThuoc: { width: number; height: number },
): Promise<DoKhung | null> {
  await page.setViewportSize(kichThuoc);
  await choTrangYen(page);
  return page.evaluate(doKhungTrongTrang);
}

/**
 * A9 — khối form xác thực đổi theo bề rộng (AuthCard.md §Responsive, §Trạng thái default): ở mọi bề rộng khối form
 * là thẻ NỔI (nền `--core-color-bg-surface`, bo `--core-radius-container`, bóng `--core-elevation-card`, không viền;
 * host `core-auth-card` không mang hình thức nào); bề rộng là `--core-auth-card-width` hoặc hẹp hơn nếu cột form hẹp
 * hơn, căn giữa ngang; cột giữ đệm `--core-auth-page-panel-padding-*`; khối form căn giữa DỌC (từ 2026-11-16, thay
 * căn trên). Phép đo tự đổi khung nhìn rồi trả về khung cũ, nên chạy được ở project nào cũng cho cùng kết quả.
 */
export const a9AuthCardResponsive = phepDo(
  {
    ma: 'A9',
    ten: 'khối form xác thực theo bề rộng: thẻ nổi, bề rộng cố định hoặc hẹp hơn cột, đệm cột đúng token, căn giữa dọc',
    nguon: [
      'docs/Design/Components/AuthCard.md:120 (§Responsive — mọi bề rộng: một cột, thẻ căn giữa ngang và dọc)',
      'docs/Design/Components/AuthCard.md:85 (§Trạng thái default — khối form là thẻ nổi: nền --core-color-bg-surface, bo --core-radius-container, bóng --core-elevation-card)',
      'docs/Design/Components/Card.md:11 (hình đích — thẻ không viền)',
      'docs/Design/Components/AuthCard.md:116 (§Responsive — đệm dọc trên/dưới của cột form là một phần của tổng chiều cao)',
    ],
  },
  async (page: Page) => {
    const goc = page.viewportSize();
    const viPham: string[] = [];
    let ghiChu: string | undefined;
    try {
      // Bí danh ngữ nghĩa (DESIGN.md §12.5): token tầng component không có giá trị khai (ADR-0138).
      const rongThe = await docDo(page, 'var(--core-size-dialog-sm)'); // --core-auth-card-width
      const demKhoi = await docDo(page, 'var(--core-space-section-md)'); // --core-auth-page-panel-padding-block
      const demNgang = await docDo(page, 'var(--core-space-inset-lg)'); // --core-auth-page-panel-padding-inline
      const khe = await docDo(page, 'var(--core-space-gap-lg)');
      const boGocThe = await docDo(page, 'var(--core-radius-container)');
      const bongThe = await docToken(page, 'box-shadow', 'var(--core-elevation-card)');
      const nenThe = await docToken(page, 'color', 'var(--core-color-bg-surface)');

      const kiemChung = (d: DoKhung, tenKhung: string) => {
        for (const p of d.phang) {
          p.vien.forEach((v, i) => {
            if (v > DUNG_SAI_PX)
              viPham.push(
                `${tenKhung}: ${p.ten} còn viền ${BON_CANH[i]} dày ${v}px, spec đòi không viền`,
              );
          });
          const mongGoc = p.laThe ? boGocThe : 0;
          p.boGoc.forEach((b, i) => {
            if (Math.abs(parseFloat(b) - mongGoc) > DUNG_SAI_PX)
              viPham.push(
                `${tenKhung}: ${p.ten} bo góc ${b} (góc thứ ${i + 1}), spec đòi ${mongGoc}px${p.laThe ? ' (--core-radius-container)' : ' — host không mang hình thức'}`,
              );
          });
          const mongBong = p.laThe ? bongThe : 'none';
          if (p.bong !== mongBong)
            viPham.push(
              `${tenKhung}: ${p.ten} bóng "${p.bong}", spec đòi "${mongBong}"${p.laThe ? ' (--core-elevation-card)' : ''}`,
            );
          if (p.laThe && p.nen !== nenThe)
            viPham.push(
              `${tenKhung}: ${p.ten} nền ${p.nen}, spec đòi ${nenThe} (--core-color-bg-surface)`,
            );
        }
        const rongMong = Math.min(rongThe, d.cotRongTrong);
        if (Math.abs(d.phai - d.trai - rongMong) > DUNG_SAI_PX) {
          viPham.push(
            `${tenKhung}: khối form rộng ${(d.phai - d.trai).toFixed(1)}px, spec đòi ${rongMong}px (min của --core-auth-card-width ${rongThe}px và bề rộng nội dung cột form ${d.cotRongTrong}px)`,
          );
        }
        const lechTrai = d.trai - (d.cotTrai + d.cotDem[3]!);
        const lechPhai = d.cotPhai - d.cotDem[1]! - d.phai;
        if (Math.abs(lechTrai - lechPhai) > DUNG_SAI_PX) {
          viPham.push(
            `${tenKhung}: khối form không căn giữa ngang — cách mép trái nội dung cột ${lechTrai.toFixed(1)}px, mép phải ${lechPhai.toFixed(1)}px`,
          );
        }
        const dem = d.cotDem;
        const mong = [demKhoi, demNgang, demKhoi, demNgang];
        const tenToken = [
          '--core-auth-page-panel-padding-block',
          '--core-auth-page-panel-padding-inline',
          '--core-auth-page-panel-padding-block',
          '--core-auth-page-panel-padding-inline',
        ];
        dem.forEach((v, i) => {
          if (Math.abs(v - mong[i]!) > DUNG_SAI_PX)
            viPham.push(
              `${tenKhung}: đệm ${BON_CANH[i]} của cột form ${v}px, spec đòi ${mong[i]}px (${tenToken[i]})`,
            );
        });
      };

      const nho = await doO(page, KHUNG_DUOI_XS);
      if (!nho)
        return {
          viPham: [
            'không tìm thấy <main> có khung xác thực (core-auth-card) — trang không dựng khung',
          ],
        };
      const dw = `${KHUNG_DUOI_XS.width}px`;
      kiemChung(nho, dw);
      const duCho = nho.mainCao - (nho.cuoiNoiDung - nho.dauNoiDung) > 2 * khe + DUNG_SAI_PX;
      if (!duCho)
        ghiChu = `${dw}: nội dung cao gần bằng vùng main — không phân biệt được căn trên với căn giữa, không đo "căn giữa dọc"`;
      else {
        const tren = nho.dauNoiDung - nho.mainTren;
        const duoi = nho.mainTren + nho.mainCao - nho.cuoiNoiDung;
        if (Math.abs(tren - duoi) > DUNG_SAI_PX) {
          viPham.push(
            `${dw}: nội dung cách đỉnh vùng main ${tren.toFixed(1)}px, cách đáy ${duoi.toFixed(1)}px — không căn giữa dọc; spec đòi căn giữa dọc`,
          );
        }
      }

      const vua = await doO(page, KHUNG_XS_DEN_MD);
      if (!vua)
        return {
          viPham: [
            'không tìm thấy <main> có khung xác thực (core-auth-card) ở bề rộng giữa $bp-xs và $bp-md',
          ],
        };
      kiemChung(vua, `${KHUNG_XS_DEN_MD.width}px`);
    } finally {
      if (goc) await page.setViewportSize(goc);
    }
    return ghiChu ? { viPham, ghiChu } : { viPham };
  },
);
