// Bộ ca chung của hộp thoại có form "tạo" (Components/Dialog.md *Hành vi khi người dùng đóng*, *Hộp thoại có form*;
// ADR-0143): modal có tên là tiêu đề, KHÔNG nút ✕ ở đầu, chân dồn phải [Huỷ] rồi [nút chính] (Dialog.md §Chân hộp), nút chính nằm
// ngoài <form> gắn vào form qua `form=`; Escape hay Huỷ khi chưa gõ thì đóng ngay và trả focus về nút mở; đã gõ thì hỏi
// trước ("Ở lại" giữ hộp và dữ liệu, "Rời khỏi" đóng); bấm nền KHÔNG đóng và không hỏi; Enter trong một ô gửi form dù
// nút chính nằm ngoài <form>.
// Thay bộ ca Drawer cũ (Q2, 2026-11-11: form tạo ngắn → `Dialog` cỡ `md`); mỗi màn chỉ khai phần khác nhau (cách mở
// hộp, ô đầu, nút mở, khoá dịch).
import type { Locator, Page } from '@playwright/test';

import type { CaGia } from '../ha-tang/api-gia';
import { expect, test } from '../ha-tang/fixture';
import { choLopNoiDungYen } from './ca-lop-noi-neo';
import { t } from './dich';

export interface TuyChonDialogTao {
  /** Tên `test.describe`. */
  readonly ten: string;
  /** Ca giả khai trước mỗi test. */
  readonly ca: readonly CaGia[];
  /** Mở hộp từ trang rồi chờ ô đầu nhận focus. */
  readonly moHop: (page: Page) => Promise<void>;
  /** Ô nhập đầu tiên của form trong hộp. */
  readonly oDau: (page: Page) => Locator;
  /** Phần tử đã mở hộp — focus phải trả về đó khi hộp đóng. */
  readonly nutMo: (page: Page) => Locator;
  /** Cách gọi `nutMo` trong tên test, ví dụ `nút "Tạo đơn vị"`. */
  readonly moTaNutMo: string;
  /** Tiêu đề hộp (tên truy cập của hộp thoại), đã dịch. */
  readonly tieuDe: string;
  /** Chữ của nút chính (đã dịch). */
  readonly nhanNutChinh: string;
  /** `id` của `<form>` mà nút chính gắn vào qua thuộc tính `form`. */
  readonly idForm: string;
  /** Chữ gõ vào ô đầu để làm form "đã đổi". */
  readonly giaTriGo: string;
}

export function phuDialogTao(c: TuyChonDialogTao): void {
  const hop = (page: Page) => page.getByRole('dialog');
  const hopHoi = (page: Page) => page.getByRole('alertdialog');
  const nutHoi = (page: Page, khoa: 'chung.roiBieuMau.o' | 'chung.roiBieuMau.roi') =>
    hopHoi(page).getByRole('button', { name: t(khoa), exact: true });
  const nutHuy = (page: Page) =>
    hop(page).locator('.core-dialog__footer').getByRole('button', { name: t('chung.huy'), exact: true });

  test.describe(c.ten, () => {
    test.beforeEach(({ apiGia }) => apiGia.khaiBao(...c.ca));

    test('mở: hộp thoại modal có tên là tiêu đề, không nút ✕, nút chính ngoài <form> gắn vào form, chân Huỷ rồi nút chính', async ({
      page,
    }) => {
      await c.moHop(page);

      await expect(hop(page)).toHaveAttribute('aria-modal', 'true');
      await expect(hop(page)).toHaveAccessibleName(c.tieuDe);
      await expect(hop(page).locator('.core-dialog__header button')).toHaveCount(0);
      const nutChinh = hop(page).getByRole('button', { name: c.nhanNutChinh });
      await expect(nutChinh).toHaveAttribute('type', 'submit');
      await expect(nutChinh).toHaveAttribute('form', c.idForm);
      expect(await nutChinh.evaluate((n) => n.closest('form'))).toBeNull();
      const chan = hop(page).locator('.core-dialog__footer button');
      // Dialog.md §Chân hộp: Huỷ TRƯỚC, nút chính SAU, ngoài cùng phải.
      await expect(chan).toHaveText([t('chung.huy'), c.nhanNutChinh]);
    });

    test(`Escape khi chưa gõ gì: đóng ngay (không hộp hỏi) và trả focus về ${c.moTaNutMo}`, async ({
      page,
    }) => {
      await c.moHop(page);

      await page.keyboard.press('Escape');

      await expect(hop(page)).toHaveCount(0);
      await expect(hopHoi(page)).toHaveCount(0);
      await expect(c.nutMo(page)).toBeFocused();
    });

    test(`Huỷ khi chưa gõ gì: đóng ngay (không hộp hỏi) và trả focus về ${c.moTaNutMo}`, async ({
      page,
    }) => {
      await c.moHop(page);

      await nutHuy(page).click();

      await expect(hop(page)).toHaveCount(0);
      await expect(hopHoi(page)).toHaveCount(0);
      await expect(c.nutMo(page)).toBeFocused();
    });

    test('đã gõ rồi Escape: hộp hỏi hiện trên hộp tạo; "Ở lại" giữ hộp và dữ liệu; Huỷ + "Rời khỏi" đóng, trả focus về nút mở', async ({
      page,
    }) => {
      await c.moHop(page);
      // Gõ vào ĐÚNG ô đầu (đích của bàn phím được neo): ca đo luật đóng khi form đã đổi, không đo thời điểm đặt focus
      // lúc mở — ca đó có riêng ở màn ("ô đầu tự nhận focus").
      await c.oDau(page).pressSequentially(c.giaTriGo);
      await expect(c.oDau(page)).toHaveValue(c.giaTriGo);

      await page.keyboard.press('Escape');
      await expect(hopHoi(page)).toBeVisible();
      await expect(hop(page)).toBeVisible();

      await nutHoi(page, 'chung.roiBieuMau.o').click();
      await expect(hopHoi(page)).toHaveCount(0);
      await expect(hop(page)).toBeVisible();
      await expect(c.oDau(page)).toHaveValue(c.giaTriGo);

      await nutHuy(page).click();
      await expect(hopHoi(page)).toBeVisible();
      await nutHoi(page, 'chung.roiBieuMau.roi').click();
      await expect(hop(page)).toHaveCount(0);
      await expect(c.nutMo(page)).toBeFocused();
    });

    // Fiori `sap.m.Dialog` modal: nền chặn chỉ chặn, không là đường đóng (Dialog.md, Accessibility hàng *Bấm nền*).
    test('bấm nền: KHÔNG đóng, không mở hộp hỏi — kể cả khi đã gõ; dữ liệu còn nguyên', async ({ page }) => {
      await c.moHop(page);
      // Gõ vào ĐÚNG ô đầu (đích của bàn phím được neo): ca đo luật đóng khi form đã đổi, không đo thời điểm đặt focus
      // lúc mở — ca đó có riêng ở màn ("ô đầu tự nhận focus").
      await c.oDau(page).pressSequentially(c.giaTriGo);
      await expect(c.oDau(page)).toHaveValue(c.giaTriGo);

      await page.locator('.core-dialog-backdrop').last().click({ position: { x: 8, y: 8 } });

      await choLopNoiDungYen(page);
      await expect(hopHoi(page)).toHaveCount(0);
      await expect(hop(page).filter({ has: c.oDau(page) })).toBeVisible();
      await expect(c.oDau(page)).toHaveValue(c.giaTriGo);
    });

    test('Enter trong một ô gửi form dù nút chính nằm ngoài <form>: form trống thì ô đầu báo lỗi bắt buộc', async ({
      page,
    }) => {
      await c.moHop(page);

      await page.keyboard.press('Enter');

      await expect(c.oDau(page)).toHaveAttribute('aria-invalid', 'true');
      await expect(c.oDau(page)).toBeFocused();
      await expect(hop(page)).toBeVisible();
    });
  });
}
