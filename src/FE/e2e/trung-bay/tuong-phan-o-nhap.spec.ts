// Tương phản chữ ô nhập trên nền HIỆU LỰC của khung ô — phép đo tường minh bù chỗ cổng axe không chấm
// (docs/wiki-core/fe/15-accessibility.md bảng hiện trạng, hàng *Tương phản*; dòng 2026-11-12 ở
// docs/adr/nhat-ky-quyet-dinh.md: khung ô Horizon vẽ vạch đáy bằng `background-image` — NL-301 — nên axe trả
// `incomplete` lý do `bgGradient`, không trả vi phạm).
//
// Phủ: khung ô của form-field (input, textarea, select), combobox, search, date-picker — áp chung khung `InputBase`
// (docs/Design/DESIGN.md §2.6 *Ô nhập chữ*) — ở nghỉ, rê chuột, focus; trạng thái giá trị lỗi, cảnh báo, thông tin,
// thành công; chỉ đọc; vô hiệu; × hai theme.
//   - Chữ của ô: ≥ 4.5:1 (DESIGN.md §2 *Mục tiêu tương phản*, chữ thường — cỡ chữ ô 14px).
//   - Chữ gợi ý (placeholder): ≥ 4.5:1 — luật repo: chữ gợi ý trong ô là `--core-color-text-subtle`, cặp với nền ô
//     ngưỡng 4.5:1 (DESIGN.md §2 bảng vai chữ, hàng *Chữ phụ, nhãn trường, chữ gợi ý trong ô*; §12.6).
//   - Ô vô hiệu: WCAG 2.2 SC 1.4.3 miễn chữ của control vô hiệu (DESIGN.md §2 hàng *Chữ của control vô hiệu*: không
//     đặt ngưỡng, vẫn ghi số thật) — đo CÓ tính `opacity` vô hiệu của khung, ghi số, không khẳng định ngưỡng.
// Mỗi số đo ghi vào `test-results/tuong-phan-o-nhap/` (đọc lại khi cần số thật). Canary của phép đo:
// `e2e/ha-tang/canary-tuong-phan.spec.ts`.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import type { Locator, Page } from '@playwright/test';

import { expect, test } from '../ha-tang/fixture';
import type { ThemeLuoi } from '../ha-tang/fixture';
import { NGUONG_CHU_THUONG, docDuLieuChu, inMau, tinhTuongPhan } from '../ha-tang/tuong-phan';
import { vaoTrungBay } from './ca-trung-bay';

type TrangThai = 'nghi' | 're' | 'focus';
const BA: readonly TrangThai[] = ['nghi', 're', 'focus'];
const TEN_TRANG_THAI: Readonly<Record<TrangThai, string>> = { nghi: 'nghỉ', re: 'rê chuột', focus: 'focus' };

interface Mau {
  /** Section của trang trưng bày. */
  readonly muc: string;
  /** Chú thích ví dụ — khớp nguyên văn. */
  readonly mau: string;
  /** Thứ tự ví dụ khi chú thích trùng ở nhiều hàng (mặc định 0 — hàng đầu). */
  readonly thuTu?: number;
  /** Phần tử chữ trong ví dụ. */
  readonly sel: string;
  readonly trangThai: readonly TrangThai[];
  /** Đo cả chữ gợi ý (ví dụ có placeholder). */
  readonly goiY?: true;
  /** Đo chữ của ô (mặc định có) — tắt cho ví dụ chỉ có placeholder, ô rỗng. */
  readonly khongChu?: true;
  /** Lý do miễn ngưỡng (ô vô hiệu). */
  readonly mien?: string;
}

const MIEN_VO_HIEU = 'WCAG 2.2 SC 1.4.3 miễn chữ của control vô hiệu — DESIGN.md §2, chỉ ghi số';

const MAU: readonly Mau[] = [
  // form-field
  { muc: 'form-field', mau: 'input', sel: 'input', trangThai: BA },
  { muc: 'form-field', mau: 'textarea', sel: 'textarea', trangThai: BA },
  { muc: 'form-field', mau: 'select', sel: 'select', trangThai: BA },
  { muc: 'form-field', mau: 'error', sel: 'input', trangThai: BA },
  { muc: 'form-field', mau: 'warning', sel: 'input', trangThai: BA },
  { muc: 'form-field', mau: 'info', sel: 'input', trangThai: BA },
  { muc: 'form-field', mau: 'success', sel: 'input', trangThai: BA },
  { muc: 'form-field', mau: 'readonly', sel: 'input', trangThai: BA },
  { muc: 'form-field', mau: 'hideLabel', sel: 'input', trangThai: BA, goiY: true, khongChu: true },
  { muc: 'form-field', mau: 'disabled', sel: 'input', trangThai: ['nghi'], mien: MIEN_VO_HIEU },
  // combobox — khung trong form-field và khung riêng (`data-framed`)
  { muc: 'combobox', mau: 'Một giá trị', sel: 'input', trangThai: BA, goiY: true, khongChu: true },
  { muc: 'combobox', mau: 'clearable', sel: 'input', trangThai: BA },
  { muc: 'combobox', mau: 'Đứng một mình (label)', sel: 'input', trangThai: BA },
  { muc: 'combobox', mau: 'error · required', sel: 'input', trangThai: BA },
  { muc: 'combobox', mau: 'readonly', sel: 'input', trangThai: BA },
  { muc: 'combobox', mau: 'disabled', sel: 'input', trangThai: ['nghi'], mien: MIEN_VO_HIEU },
  // search
  { muc: 'search', mau: 'Mặc định', sel: 'input', trangThai: BA, goiY: true, khongChu: true },
  { muc: 'search', mau: 'Có chữ, hiện nút xoá', sel: 'input', trangThai: BA },
  // date-picker — hàng "Một ngày" và "Trạng thái" đứng trước hàng khoảng ngày (chú thích trùng, lấy ví dụ đầu)
  { muc: 'date-picker', mau: 'Có giá trị', sel: 'input', trangThai: BA },
  { muc: 'date-picker', mau: 'Mặc định', sel: 'input', trangThai: BA, goiY: true, khongChu: true },
  { muc: 'date-picker', mau: 'Đứng một mình (label)', sel: 'input', trangThai: BA, goiY: true, khongChu: true },
  { muc: 'date-picker', mau: 'error', sel: 'input', trangThai: BA, goiY: true, khongChu: true },
  { muc: 'date-picker', mau: 'readonly', sel: 'input', trangThai: BA },
  { muc: 'date-picker', mau: 'disabled', sel: 'input', trangThai: ['nghi'], mien: MIEN_VO_HIEU },
];

const THU_MUC = join(__dirname, '..', '..', 'test-results', 'tuong-phan-o-nhap');

function viDu(page: Page, m: Mau): Locator {
  const thoat = m.mau.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return page
    .locator(`#${m.muc} figure.mau`)
    .filter({ has: page.locator('figcaption', { hasText: new RegExp(`^\\s*${thoat}\\s*$`) }) })
    .nth(m.thuTu ?? 0);
}

async function datTrangThai(page: Page, o: Locator, t: TrangThai): Promise<void> {
  // Về nghỉ: chuột ra góc, bỏ focus, đóng lớp nổi lỡ mở.
  await page.mouse.move(0, 0);
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur?.());
  await page.keyboard.press('Escape');
  if (t === 're') await o.hover({ force: true });
  if (t === 'focus') {
    // Focus như bàn phím — một lần nhấn phím trước làm :focus-visible khớp khi focus bằng mã.
    await page.keyboard.press('Shift');
    await o.focus();
  }
  await page.waitForTimeout(100);
}

const CAC_THEME: readonly ThemeLuoi[] = ['sang', 'toi'];

for (const theme of CAC_THEME) {
  test.describe(`tương phản chữ ô nhập · theme ${theme}`, () => {
    test.use({ theme });

    for (const m of MAU) {
      const ten = `${m.muc} · «${m.mau}»${m.mien ? ' (vô hiệu — miễn, ghi số)' : ''} · chữ${m.goiY ? ' gợi ý' : ''} ≥ ${NGUONG_CHU_THUONG}:1`;
      test(ten, async ({ page, apiGia }) => {
        await vaoTrungBay(page, apiGia, theme, m.muc);
        const vd = viDu(page, m);
        await expect(vd, `ví dụ «${m.mau}» của #${m.muc}`).toHaveCount(1);
        const o = vd.locator(m.sel).first();
        await expect(o, `phần tử chữ "${m.sel}" trong ví dụ «${m.mau}»`).toBeVisible();
        const soDo: Record<string, unknown>[] = [];
        for (const t of m.trangThai) {
          await datTrangThai(page, o, t);
          const d = await docDuLieuChu(o);
          const loai: ('chu' | 'goi-y')[] = [...(m.khongChu ? [] : ['chu' as const]), ...(m.goiY ? ['goi-y' as const] : [])];
          for (const l of loai) {
            const kq = tinhTuongPhan(d, l);
            const nhan = `${m.muc} «${m.mau}» ${TEN_TRANG_THAI[t]} · ${l === 'chu' ? 'chữ' : 'chữ gợi ý'} [${theme}]`;
            soDo.push({ trangThai: t, loai: l, tiLe: Number(kq.tiLe.toFixed(2)), chu: inMau(kq.chu), nen: inMau(kq.nen), mien: m.mien ?? null });
            if (m.mien) continue;
            expect
              .soft(kq.tiLe, `${nhan}: chữ ${inMau(kq.chu)} trên nền ${inMau(kq.nen)} = ${kq.tiLe.toFixed(2)}:1 < ${NGUONG_CHU_THUONG}:1`)
              .toBeGreaterThanOrEqual(NGUONG_CHU_THUONG);
          }
        }
        mkdirSync(THU_MUC, { recursive: true });
        writeFileSync(
          join(THU_MUC, `${theme}--${`${m.muc}-${m.mau}`.replace(/[^a-zA-Z0-9-]+/g, '-')}.json`),
          JSON.stringify({ theme, muc: m.muc, mau: m.mau, soDo }, null, 1),
        );
      });
    }
  });
}
