import type { Locator, Page } from '@playwright/test';

import { expect, test } from '../ha-tang/fixture';
import type { ThemeLuoi } from '../ha-tang/fixture';
import { docToken } from '../ha-tang/lop-a/chung';
import { LOP_NOI, vaoTrungBay } from './ca-trung-bay';

// Hình thức khi RÊ CHUỘT của component dùng chung, đo trên trang trưng bày bằng chuột thật (`hover`) của Chromium. Các ca này
// từng là spec đơn vị dùng `userEvent.hover` của `vitest/browser`; luật F66 cấm spec dưới `src/FE/src` import gói đó, và sự kiện
// tự phát không bật được `:hover` — nên phép đo về đây, giữ cùng token, cùng phép so. Phần không cần rê (nền nghỉ, bậc token
// khác nhau) vẫn ở spec đơn vị cạnh component: `*.hinh-thuc.spec.ts`. Chỉ chạy ở `rong-sang` (ba project kia chỉ nhận
// spec dưới `e2e/man/`), hai theme do spec tự đặt.
//
// Ca "trong lớp nổi": lớp nổi của CDK là vùng chứa `.cdk-overlay-container`, control đọc bậc `-raised` khi đứng trong vùng
// đó (DESIGN.md §2 hàng *Control … trên lớp nổi*). Mẫu inline của trang được bọc vào một vùng chứa như vậy — đúng cách ca đơn
// vị cũ làm (`lop-noi.testing.ts`); riêng mục của Combobox mở danh sách thật nên đo luôn trên lớp nổi thật.
// Giá trị mong đợi đọc từ token lúc chạy (`docToken`), không chép.

/** Mẫu (theo chữ `figcaption`, khớp nguyên văn) của một section; `thuTu` khi chú thích trùng ở nhiều hàng. */
function viDu(page: Page, muc: string, mau: string | RegExp, thuTu = 0): Locator {
  const khop =
    typeof mau === 'string'
      ? new RegExp(`^\\s*${mau.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`)
      : mau;
  return page
    .locator(`#${muc} figure.mau`)
    .filter({ has: page.locator('figcaption', { hasText: khop }) })
    .nth(thuTu);
}

/** Bọc `goc` vào một vùng chứa lớp nổi giả: đủ lớp CSS để control nhận ra, không `position: fixed` của CDK. */
async function datVaoLopNoi(goc: Locator): Promise<void> {
  await goc.evaluate((e) => {
    const vung = document.createElement('div');
    vung.className = 'cdk-overlay-container';
    vung.style.cssText = 'position: static; pointer-events: auto; width: auto; height: auto;';
    e.parentElement!.insertBefore(vung, e);
    vung.appendChild(e);
  });
}

const nenToken = (page: Page, token: string): Promise<string> =>
  docToken(page, 'color', `var(${token})`);

const CAC_THEME: readonly ThemeLuoi[] = ['sang', 'toi'];

for (const theme of CAC_THEME) {
  test.describe(`hình thức khi rê chuột · theme ${theme}`, () => {
    test.use({ theme });

    if (theme === 'sang') {
      // Cũ: button.hinh-thuc.spec.ts · «ghost: nghỉ chữ text-subtle, rê thì nền lên và chữ lên text-default» (phần rê).
      test('Button ghost: rê thì chữ text-default, nền bg-subtle (Button.md bảng Biến thể)', async ({ page, apiGia }) => {
        await vaoTrungBay(page, apiGia, theme, 'button');
        const g = viDu(page, 'button', 'ghost').locator('button');
        await page.mouse.move(0, 0);
        await expect(g).toHaveCSS('color', await nenToken(page, '--core-color-text-subtle'));
        await g.hover();
        await expect(g).toHaveCSS('color', await nenToken(page, '--core-color-text-default'));
        await expect(g).toHaveCSS('background-color', await nenToken(page, '--core-color-bg-subtle'));
      });

      // Cũ: search.hinh-thuc.spec.ts · «nút xoá: nghỉ nền trong suốt, rê thì nền bg-subtle-hover, icon lên text-default» (phần rê).
      test('Search: nút xoá rê thì nền bg-subtle-hover, icon lên text-default', async ({ page, apiGia }) => {
        await vaoTrungBay(page, apiGia, theme, 'search');
        const nut = viDu(page, 'search', 'Có chữ, hiện nút xoá').locator('.core-search__clear');
        await page.mouse.move(0, 0);
        await expect(nut).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
        await nut.hover();
        await expect(nut).toHaveCSS('background-color', await nenToken(page, '--core-color-bg-subtle-hover'));
        await expect(nut).toHaveCSS('color', await nenToken(page, '--core-color-text-default'));
      });
    }

    if (theme === 'toi') {
      // Cũ: calendar.hinh-thuc.spec.ts · «ngoài lớp nổi, theme tối: ô rê đọc bg-surface-hover».
      test('Calendar ngoài lớp nổi: ô rê đọc bg-surface-hover', async ({ page, apiGia }) => {
        await vaoTrungBay(page, apiGia, theme, 'calendar');
        const o = viDu(page, 'calendar', 'Chưa chọn').locator(
          '.core-calendar__cell:not([data-selected]):not([aria-disabled="true"]) .core-calendar__day',
        ).first();
        await o.hover();
        await expect(o).toHaveCSS('background-color', await nenToken(page, '--core-color-bg-surface-hover'));
      });

      // Cũ: calendar.hinh-thuc.spec.ts · «trong lớp nổi, theme tối: ô rê đọc bg-surface-raised-hover».
      test('Calendar trong lớp nổi: ô rê đọc bg-surface-raised-hover', async ({ page, apiGia }) => {
        await vaoTrungBay(page, apiGia, theme, 'calendar');
        const lich = viDu(page, 'calendar', 'Chưa chọn').locator('core-calendar');
        await datVaoLopNoi(lich);
        const o = lich
          .locator('.core-calendar__cell:not([data-selected]):not([aria-disabled="true"]) .core-calendar__day')
          .first();
        await o.hover();
        await expect(o).toHaveCSS('background-color', await nenToken(page, '--core-color-bg-surface-raised-hover'));
      });

      // Cũ: button.hinh-thuc.spec.ts · «trong lớp nổi, theme tối: secondary dùng bg-subtle-raised, rê dùng bg-subtle-raised-hover» (phần rê).
      test('Button secondary trong lớp nổi: rê dùng bg-subtle-raised-hover', async ({ page, apiGia }) => {
        await vaoTrungBay(page, apiGia, theme, 'button');
        const nut = viDu(page, 'button', 'secondary').locator('button');
        await datVaoLopNoi(nut);
        await page.mouse.move(0, 0);
        await expect(nut).toHaveCSS('background-color', await nenToken(page, '--core-color-bg-subtle-raised'));
        await nut.hover();
        await expect(nut).toHaveCSS('background-color', await nenToken(page, '--core-color-bg-subtle-raised-hover'));
      });

      // Cũ: button.hinh-thuc.spec.ts · «trong lớp nổi, theme tối: ghost rê và nút bật dùng bậc raised; primary không đổi» (phần rê).
      test('Button ghost trong lớp nổi: rê dùng bg-subtle-raised', async ({ page, apiGia }) => {
        await vaoTrungBay(page, apiGia, theme, 'button');
        const nut = viDu(page, 'button', 'ghost').locator('button');
        await datVaoLopNoi(nut);
        await nut.hover();
        await expect(nut).toHaveCSS('background-color', await nenToken(page, '--core-color-bg-subtle-raised'));
      });

      // Cũ: combobox.hinh-thuc.spec.ts · «trên lớp nổi, theme tối: ô đứng một mình đọc bg-input-raised, mục khi rê đọc bg-surface-raised-hover» (phần rê mục).
      test('Combobox: mục của danh sách đang mở khi rê đọc bg-surface-raised-hover', async ({ page, apiGia }) => {
        await vaoTrungBay(page, apiGia, theme, 'combobox');
        const cau = LOP_NOI.find((l) => l.id === 'combobox')!;
        await viDu(page, 'combobox', 'Một giá trị').locator(cau.nutMo).first().click();
        await expect(page.locator(cau.dauHieu).first()).toBeVisible();
        const muc = page.locator('.core-combobox__option:not([data-active])').first();
        await muc.hover();
        await expect(muc).toHaveCSS('background-color', await nenToken(page, '--core-color-bg-surface-raised-hover'));
      });

      // Cũ: form-field.hinh-thuc.spec.ts · «trong lớp nổi, theme tối: nền ô nghỉ và rê đọc bg-input-raised» (phần rê).
      test('FormField trong lớp nổi: rê khung ô vẫn đọc bg-input-raised', async ({ page, apiGia }) => {
        await vaoTrungBay(page, apiGia, theme, 'form-field');
        const field = viDu(page, 'form-field', 'input').locator('core-form-field');
        await datVaoLopNoi(field);
        const khung = field.locator('.core-form-field__control');
        const raised = await nenToken(page, '--core-color-bg-input-raised');
        await page.mouse.move(0, 0);
        await expect(khung).toHaveCSS('background-color', raised);
        await khung.hover();
        await expect(khung).toHaveCSS('background-color', raised);
      });

      // Cũ: search.hinh-thuc.spec.ts · «trong lớp nổi, theme tối: nút xoá rê đọc bg-subtle-raised-hover (khác nền ô để thấy được)».
      test('Search trong lớp nổi: nút xoá rê đọc bg-subtle-raised-hover, khác nền ô', async ({ page, apiGia }) => {
        await vaoTrungBay(page, apiGia, theme, 'search');
        const o = viDu(page, 'search', 'Có chữ, hiện nút xoá').locator('core-search');
        await datVaoLopNoi(o);
        const nut = o.locator('.core-search__clear');
        await nut.hover();
        const raisedHover = await nenToken(page, '--core-color-bg-subtle-raised-hover');
        await expect(nut).toHaveCSS('background-color', raisedHover);
        const nenO = await o.locator('.core-search__control').evaluate((e) => getComputedStyle(e).backgroundColor);
        expect(nenO, 'nền ô phải khác nền nút xoá khi rê, để nút nhìn thấy được').not.toBe(raisedHover);
      });

      // Cũ: value-help.hinh-thuc.spec.ts · «trong hộp thoại, theme tối: hàng rê đọc bg-surface-raised-hover; hàng hiện tại vẫn bg-selected» (phần rê hàng).
      test('ValueHelp trong lớp nổi: hàng rê đọc bg-surface-raised-hover, hàng hiện tại vẫn bg-selected', async ({ page, apiGia }) => {
        await vaoTrungBay(page, apiGia, theme, 'value-help');
        const vh = viDu(page, 'value-help', /^\s*Có giá trị hiện tại/).locator('core-value-help');
        await datVaoLopNoi(vh);
        const hang = vh.locator('tbody tr[data-row]:not([aria-current="true"])').first();
        await hang.hover();
        await expect(hang).toHaveCSS('background-color', await nenToken(page, '--core-color-bg-surface-raised-hover'));
        await expect(vh.locator('tbody tr[aria-current="true"]')).toHaveCSS(
          'background-color',
          await nenToken(page, '--core-color-bg-selected'),
        );
      });
    }
  });
}
