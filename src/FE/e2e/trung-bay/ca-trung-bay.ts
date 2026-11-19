// Hàm dùng chung của lưới trang trưng bày `/trung-bay` (ADR-0131 quyết định 15; luật F56 — ngoại lệ có tên:
// trang không phải màn, nên tệp nằm ở `e2e/trung-bay/`, không ở `e2e/man/`). Trang chỉ chạy ở `rong-sang`
// (`playwright.config.ts`: ba project còn lại chỉ nhận spec dưới `man/`); hai theme do spec tự đặt bằng
// `test.use({ theme })` thay vì hai project.
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';

import { baoLoiClient, meChuaDangNhap, tokenXsrf } from '../du-lieu-gia/khoi-dong';
import type { ApiGia } from '../ha-tang/api-gia';
import { THE_AXE, apDungNgoaiLe, dinhDangAxe } from '../ha-tang/axe';
import { expect } from '../ha-tang/fixture';
import type { ThemeLuoi } from '../ha-tang/fixture';
import { choTrangYen } from '../ha-tang/lop-a/chung';

export const MAN = 'trung-bay';

/**
 * Id của các `<section>` của trang — tên entry point, thứ tự như `NHOM_TRUNG_BAY`
 * (`src/FE/src/app/platform/trung-bay/models/trung-bay.model.ts`). Danh sách này CHỦ Ý chép lại ở phía lưới: ca
 * `trang có đúng các section này` đối chiếu nó với DOM và mục lục, nên thêm component mà quên thêm ca quét
 * thì đỏ — không âm thầm không được quét.
 */
export const MUC_TRUNG_BAY = [
  'button',
  'icon',
  'tag',
  'avatar',
  'alert',
  'progress',
  'skeleton',
  'tooltip',
  'form-field',
  'search',
  'checkbox',
  'radio-group',
  'switch',
  'combobox',
  'date-picker',
  'calendar',
  'segmented',
  'dialog',
  'toast',
  'menu',
  'popover',
  'table',
  'data-grid',
  'filter',
  'view-manager',
  'value-help',
  'card',
  'empty-state',
  'descriptions',
  'timeline',
  'layout',
  'page-header',
  'tabs',
  'action-bar',
  'object-page',
] as const;

export type MucId = (typeof MUC_TRUNG_BAY)[number];

/** Tên project dùng cho ngoại lệ axe: cùng khuôn `rong-sang` / `rong-toi` của `playwright.config.ts`. */
export const tenProject = (theme: ThemeLuoi): string => (theme === 'toi' ? 'rong-toi' : 'rong-sang');

/** Mở `/trung-bay` với dữ liệu giả của lần khởi động (token, `me` chưa đăng nhập) rồi chờ trang yên. */
export async function vaoTrungBay(
  page: Page,
  apiGia: ApiGia,
  theme: ThemeLuoi,
  mucTieu?: string,
): Promise<void> {
  apiGia.khaiBao(tokenXsrf, baoLoiClient, meChuaDangNhap);
  await page.goto(mucTieu ? `/trung-bay#${mucTieu}` : '/trung-bay');
  await expect(page.locator('h1')).toHaveCount(1);
  await page.waitForLoadState('networkidle');
  // Theme tối mà không áp thật thì mọi phép đo đọc token của theme sáng và xanh nhầm.
  await expect(page.locator('html')).toHaveAttribute('data-core-color', theme === 'toi' ? 'dark' : 'light');
}

/**
 * Quét axe một vùng của trang, TRẢ về văn bản lỗi (hoặc `null` nếu sạch) thay vì ném — ca lớp nổi gom lỗi của
 * nhiều biến thể rồi mới đỏ một lần. Cùng thẻ WCAG và cùng bộ lọc ngoại lệ với `quetAxe` của `ha-tang/axe.ts`.
 */
export async function quetVung(
  page: Page,
  vung: string,
  theme: ThemeLuoi,
  loaiTru?: string,
): Promise<string | null> {
  await choTrangYen(page);
  let b = new AxeBuilder({ page }).include(vung).withTags([...THE_AXE]);
  if (loaiTru) b = b.exclude(loaiTru);
  const kq = await b.analyze();
  const { conLai, moCoi } = apDungNgoaiLe(kq.violations, MAN, tenProject(theme));
  return conLai.length || moCoi.length ? dinhDangAxe(conLai, moCoi) : null;
}

/** Cấu hình một section có lớp nổi mở bằng nút thật. */
export interface LopNoi {
  readonly id: MucId;
  /** Nút mở, tìm trong từng `figure` của section (mỗi `figure` là một mẫu); `figure` không có nút thì không mở gì. */
  readonly nutMo: string;
  /** Dấu hiệu lớp nổi đang hiện. */
  readonly dauHieu: string;
  /** Vùng quét axe. */
  readonly vung: string;
  /** Mẫu (theo chữ `figcaption`) không phải điểm mở lớp nổi — ghi lý do ở nơi khai. */
  readonly boQua?: (nhan: string) => boolean;
  /** `true` ⇒ rê chuột lên lớp nổi trước khi quét để đồng hồ tự tắt dừng (toast). */
  readonly reChuot?: true;
}

const LOP_CDK = '.cdk-overlay-container';
// Dấu hiệu là cái khung CDK dựng cho lớp nổi (`.cdk-overlay-pane`), không phải vai ARIA bên trong: popup của combobox
// đang tải hay không có kết quả có `role="listbox"` rỗng (cao 0, Playwright coi là ẩn) cạnh một dòng thông báo.
const DAU_HIEU_CDK = `${LOP_CDK} .cdk-overlay-pane`;
/**
 * Nút mở của lớp nổi neo: `aria-haspopup`, bỏ nút vô hiệu, ô chỉ đọc (không mở được theo spec) và nút đang ẩn
 * (`hidden`: chip "+N" của FilterChip chỉ hiện khi N > 0 — không bấm được thì không phải điểm mở).
 */
const NUT_NEO =
  '[aria-haspopup]:not([disabled]):not([aria-disabled="true"]):not([readonly]):not([hidden])';

export const LOP_NOI: readonly LopNoi[] = [
  { id: 'dialog', nutMo: 'button', dauHieu: DAU_HIEU_CDK, vung: LOP_CDK },
  { id: 'menu', nutMo: NUT_NEO, dauHieu: DAU_HIEU_CDK, vung: LOP_CDK },
  { id: 'popover', nutMo: NUT_NEO, dauHieu: DAU_HIEU_CDK, vung: LOP_CDK },
  { id: 'filter', nutMo: NUT_NEO, dauHieu: DAU_HIEU_CDK, vung: LOP_CDK },
  { id: 'view-manager', nutMo: NUT_NEO, dauHieu: DAU_HIEU_CDK, vung: LOP_CDK },
  { id: 'action-bar', nutMo: NUT_NEO, dauHieu: DAU_HIEU_CDK, vung: LOP_CDK },
  { id: 'combobox', nutMo: NUT_NEO, dauHieu: DAU_HIEU_CDK, vung: LOP_CDK },
  { id: 'date-picker', nutMo: NUT_NEO, dauHieu: DAU_HIEU_CDK, vung: LOP_CDK },
  {
    id: 'toast',
    nutMo: 'button',
    dauHieu: 'core-toast .toast',
    vung: 'core-toast',
    reChuot: true,
    // `clear()` là nút xoá hết toast, không hiện toast nào.
    boQua: (nhan) => nhan === 'clear()',
  },
];

export interface KetQuaLopNoi {
  readonly daMo: number;
  readonly loi: readonly string[];
}

/**
 * Mở lần lượt từng mẫu của section bằng NÚT THẬT, chờ lớp nổi hiện, quét axe vùng lớp nổi, rồi đóng (Escape; lớp
 * không đóng được bằng Escape — hộp khoá, hộp đang xử lý, toast — thì tải lại trang). Lớp nổi biến mất giữa lúc quét
 * (hộp đang xử lý tự đóng sau 2,5 giây) là lỗi của ca, không phải quét sạch.
 */
export async function quetLopNoi(
  page: Page,
  apiGia: ApiGia,
  cau: LopNoi,
  theme: ThemeLuoi,
): Promise<KetQuaLopNoi> {
  const soMau = await page.locator(`#${cau.id} figure`).count();
  const loi: string[] = [];
  let daMo = 0;
  for (let i = 0; i < soMau; i++) {
    const mau = page.locator(`#${cau.id} figure`).nth(i);
    const nhan = ((await mau.locator('figcaption').textContent()) ?? `#${i}`).trim();
    if (cau.boQua?.(nhan)) continue;
    const nut = mau.locator(cau.nutMo).first();
    if ((await nut.count()) === 0) continue;

    await nut.click();
    const lop = page.locator(cau.dauHieu).first();
    await expect(lop, `mẫu "${nhan}": bấm nút mà lớp nổi không hiện`).toBeVisible();
    if (cau.reChuot) await lop.hover();
    daMo++;
    const ketQua = await quetVung(page, cau.vung, theme);
    if (ketQua) loi.push(`mẫu "${nhan}" (lớp nổi đang mở):\n${ketQua}`);
    if ((await page.locator(cau.dauHieu).count()) === 0) {
      loi.push(`mẫu "${nhan}": lớp nổi biến mất giữa lúc quét — kết quả không còn đáng tin`);
    }
    await dongHoacTaiLai(page, apiGia, cau, theme);
  }
  return { daMo, loi };
}

async function dongHoacTaiLai(
  page: Page,
  apiGia: ApiGia,
  cau: LopNoi,
  theme: ThemeLuoi,
): Promise<void> {
  if (!cau.reChuot) {
    await page.keyboard.press('Escape');
    const daDong = await page
      .locator(cau.dauHieu)
      .first()
      .waitFor({ state: 'detached', timeout: 800 })
      .then(() => true)
      .catch(() => false);
    if (daDong) return;
  }
  // Không đóng được bằng Escape: tải lại cho sạch trạng thái (mỗi mẫu bắt đầu từ trang mới).
  await page.reload();
  await vaoTrungBay(page, apiGia, theme);
}
