import type { Page } from '@playwright/test';

import { expect, test } from '../ha-tang/fixture';
import { vaoTrungBay } from './ca-trung-bay';

// Menu.md, mục liên kết: `coreMenuItem` trên `<a routerLink>` — `Enter` THẬT điều hướng và đóng menu. Ca này từng là một phần
// của `menu.spec.ts` (spec đơn vị); luật F66 cấm spec đơn vị dùng browser mode của Vitest, mà `Enter` tự phát (`isTrusted = false`)
// không khiến trình duyệt tự bấm liên kết — CDK rẽ sang nhánh tự `trigger()` và không điều hướng. Việc trình duyệt tự bấm
// `<a>` chỉ đo được bằng phím thật của Chromium, nên nó nằm ở đây; `menu.spec.ts` giữ phần mã của app (không chặn Enter, đóng
// menu, trả focus, `triggered` đúng một lần). Mẫu: `mau-menu.component.html`, mẫu «Mục liên kết · a[routerLink]» — mục liên kết
// đích `/trung-bay#button`, mục kế bên là nút thường.
//
// Cặp xanh–đỏ (T12, docs/RULES-CHUNG.md): cùng một mẫu, cùng luồng bàn phím, khác đúng một mục được trỏ tới — mục liên kết
// thì URL đổi, mục nút thì URL đứng yên. Ca đỏ chứng tỏ khẳng định URL của ca xanh phân biệt được «Enter có bấm liên kết» với
// «URL đổi vì lý do khác»; ca xanh chứng tỏ ca đỏ không đứng yên vì Enter không tới được mục.
// Chỉ chạy ở `rong-sang` (ba project kia chỉ nhận spec dưới `e2e/man/`).

const DICH_LIEN_KET = /\/trung-bay#button$/;
const LOP_MENU = '.cdk-overlay-container [role="menu"]';

/** Mở menu của mẫu bằng bàn phím: focus nút gọi rồi `Enter`; chờ focus rơi vào mục đầu như CDK làm khi mở bằng phím. */
async function moBangBanPhim(page: Page): Promise<void> {
  const nutGoi = page
    .locator('#menu figure.mau')
    .filter({ has: page.locator('figcaption', { hasText: 'Mục liên kết' }) })
    .locator('button[aria-haspopup]');
  await nutGoi.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator(LOP_MENU)).toBeVisible();
  await expect(page.locator(`${LOP_MENU} [role="menuitem"]`).first()).toBeFocused();
}

test.describe('Menu — mục liên kết, Enter thật', () => {
  test('Enter trên mục <a routerLink>: URL đổi sang đích, menu đóng, focus về nút gọi', async ({
    page,
    apiGia,
    theme,
  }) => {
    await vaoTrungBay(page, apiGia, theme, 'menu');
    await moBangBanPhim(page);
    const muc = page.locator(`${LOP_MENU} a[role="menuitem"]`);
    await expect(muc).toBeFocused();

    await page.keyboard.press('Enter');

    await expect(page).toHaveURL(DICH_LIEN_KET);
    await expect(page.locator(LOP_MENU)).toHaveCount(0);
    await expect(page.locator('#menu figure.mau button[aria-haspopup]:focus')).toHaveCount(1);
  });

  // Ca ĐỎ cùng cơ chế dò (T12): mục kế bên là nút, không có `href` — Enter vẫn kích hoạt nó và đóng menu, nhưng URL không đổi.
  test('Enter trên mục nút cùng menu: URL đứng yên, menu vẫn đóng (ca đỏ của cặp xanh–đỏ)', async ({
    page,
    apiGia,
    theme,
  }) => {
    await vaoTrungBay(page, apiGia, theme, 'menu');
    const truoc = page.url();
    await moBangBanPhim(page);
    await page.keyboard.press('ArrowDown');
    const muc = page.locator(`${LOP_MENU} button[role="menuitem"]`);
    await expect(muc).toBeFocused();

    await page.keyboard.press('Enter');

    await expect(page.locator(LOP_MENU)).toHaveCount(0);
    expect(page.url()).toBe(truoc);
    expect(page.url()).not.toMatch(DICH_LIEN_KET);
  });
});
