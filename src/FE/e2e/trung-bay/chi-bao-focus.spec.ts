import type { Locator, Page } from '@playwright/test';

import { expect, test } from '../ha-tang/fixture';
import type { ThemeLuoi } from '../ha-tang/fixture';
import { docDo, docToken } from '../ha-tang/lop-a/chung';
import { vaoTrungBay } from './ca-trung-bay';

// Chỉ báo focus kiểu macOS — luật LW1 và hàng 28, 29 của bảng dịch (docs/Design/DESIGN.md §1.2, §11 dòng *Focus kiểu macOS*,
// người dùng chốt 2026-11-17): control bấm được KHÔNG vẽ vòng khi bấm chuột, vẽ vòng đặc `--core-focus-ring-width` (2px) màu
// `--core-focus-ring-color` khi đi bằng bàn phím; ô nhập khi focus (chuột hay phím) đổi viền 1px sang `--core-color-border-input-focus`
// và thêm quầng `--core-focus-halo-width` màu `--core-color-border-input-focus-halo` thay vòng đặc, khung KHÔNG đổi cỡ. Đo trên
// trang trưng bày bằng Chromium thật: chuột thật (`click`), bàn phím thật (`Tab`). Giá trị mong đợi đọc từ token lúc chạy, không
// chép; riêng độ dày vòng bàn phím còn đòi đúng 2px — con số người dùng chốt, đổi thì đổi cả spec.

const DO_DAY_VONG_BAN_PHIM_PX = 2;

/** Biểu thức khớp nguyên văn chuỗi `s` (bóng đổ chứa màu `rgb(...)` — dấu ngoặc phải thoát). */
const chua = (s: string): RegExp => new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

/** Mọi phần tử trong `vung` đang vẽ vòng focus đặc: bóng `0 0 0 <dày>` hoặc `outline` hiển thị, màu vòng focus. */
async function vongTrongVung(page: Page, vung: Locator): Promise<string[]> {
  const mauVong = await docToken(page, 'color', 'var(--core-focus-ring-color)');
  const mauQuang = await docToken(page, 'color', 'var(--core-color-border-input-focus-halo)');
  return vung.evaluate(
    (goc, { mauVong, mauQuang }) => {
      const kq: string[] = [];
      for (const e of [goc, ...Array.from(goc.querySelectorAll('*'))]) {
        const cs = getComputedStyle(e);
        const tenE = `${e.tagName.toLowerCase()}.${(e.getAttribute('class') ?? '').split(' ')[0]}`;
        if (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0)
          kq.push(`${tenE}: outline ${cs.outlineWidth} ${cs.outlineColor}`);
        if (
          cs.boxShadow !== 'none' &&
          (cs.boxShadow.includes(mauVong) || cs.boxShadow.includes(mauQuang))
        )
          kq.push(`${tenE}: box-shadow ${cs.boxShadow}`);
      }
      return kq;
    },
    { mauVong, mauQuang },
  );
}

interface Control {
  readonly ten: string;
  readonly muc: string;
  /** Phần tử bấm chuột. */
  readonly bam: string;
  /** Phần tử nhận focus (dùng cho đường bàn phím). */
  readonly nhanFocus: string;
}

const CONTROL: readonly Control[] = [
  {
    ten: 'nút',
    muc: 'button',
    bam: '.core-button:not([aria-disabled=true])',
    nhanFocus: '.core-button:not([aria-disabled=true])',
  },
  { ten: 'ô tick', muc: 'checkbox', bam: '.core-checkbox', nhanFocus: '.core-checkbox__input' },
  {
    ten: 'công tắc',
    muc: 'switch',
    bam: '.core-switch__control:not([aria-disabled=true]):not([disabled])',
    nhanFocus: '.core-switch__control:not([aria-disabled=true]):not([disabled])',
  },
  {
    ten: 'nút chọn',
    muc: 'radio-group',
    bam: '.core-radio__input',
    nhanFocus: '.core-radio__input',
  },
  {
    ten: 'segmented',
    muc: 'segmented',
    bam: '.core-segmented__option',
    nhanFocus: '.core-segmented__option input',
  },
  { ten: 'tab', muc: 'tabs', bam: '.core-tabs__tab', nhanFocus: '.core-tabs__tab' },
];

for (const theme of ['sang', 'toi'] as const satisfies readonly ThemeLuoi[]) {
  test.describe(`chỉ báo focus kiểu macOS · theme ${theme}`, () => {
    test.use({ theme });

    for (const c of CONTROL) {
      test(`${c.ten}: bấm chuột không hiện vòng focus`, async ({ page, apiGia }) => {
        await vaoTrungBay(page, apiGia, theme, c.muc);
        const vung = page.locator(`#${c.muc}`);
        const nut = vung.locator(c.bam).first();
        await nut.scrollIntoViewIfNeeded();
        await nut.click({ force: true });
        await page.waitForTimeout(150);
        expect(
          await vongTrongVung(page, vung),
          `vòng còn thấy trong #${c.muc} sau khi bấm chuột`,
        ).toEqual([]);
      });

      test(`${c.ten}: đi bằng Tab hiện vòng ${DO_DAY_VONG_BAN_PHIM_PX}px màu --core-focus-ring-color`, async ({
        page,
        apiGia,
      }) => {
        await vaoTrungBay(page, apiGia, theme, c.muc);
        const vung = page.locator(`#${c.muc}`);
        const dich = vung.locator(c.nhanFocus).first();
        await dich.scrollIntoViewIfNeeded();
        // Bàn phím thật: một lần Tab đặt chế độ bàn phím, rồi focus bằng mã vào đúng phần tử đang đo.
        await page.keyboard.press('Tab');
        await dich.focus();
        await page.waitForTimeout(150);
        expect(
          await dich.evaluate((e) => e.matches(':focus-visible')),
          'focus-visible khớp khi đi bằng bàn phím',
        ).toBe(true);
        const day = await docDo(page, 'var(--core-focus-ring-width)');
        expect(day, 'token --core-focus-ring-width').toBe(DO_DAY_VONG_BAN_PHIM_PX);
        const mau = await docToken(page, 'color', 'var(--core-focus-ring-color)');
        const vong = await vongTrongVung(page, vung);
        expect(
          vong.length,
          `vòng trong #${c.muc} khi Tab: ${JSON.stringify(vong)}`,
        ).toBeGreaterThan(0);
        for (const d of vong) {
          expect(d, 'màu vòng').toContain(mau);
          expect(d, 'độ dày vòng').toMatch(
            new RegExp(`(?:0px 0px 0px |outline )${DO_DAY_VONG_BAN_PHIM_PX}px`),
          );
        }
      });
    }

    // MỘT chỉ báo focus một lúc (DatePicker.md mục *Trạng thái*, dòng `focus-visible`): focus ở ô gõ thì khung vẽ quầng; Tab sang
    // nút lịch thì khung về hình nghỉ, chỉ nút vẽ vòng. Cũ: date-picker.hinh-thuc.spec.ts — hai ca `userEvent.keyboard('{Tab}')`
    // (luật F66 cấm spec đơn vị dùng bàn phím thật; sự kiện tự phát không bật `:focus-visible` của nút).
    test('DatePicker trong FormField: focus ở ô gõ thì khung vẽ quầng; Tab sang nút lịch thì khung về nghỉ, chỉ nút vẽ vòng', async ({
      page,
      apiGia,
    }) => {
      await vaoTrungBay(page, apiGia, theme, 'date-picker');
      const vd = page.locator('#date-picker figure.mau').first();
      const khung = vd.locator('.core-form-field__control');
      const o = vd.locator('input');
      const nut = vd.locator('.core-date-picker__trigger');
      await o.scrollIntoViewIfNeeded();
      await o.focus();
      const quang = await docToken(page, 'color', 'var(--core-color-border-input-focus-halo)');
      const vong = await docToken(page, 'color', 'var(--core-focus-ring-color)');
      await expect(khung, 'khung vẽ quầng khi focus ở ô gõ').toHaveCSS(
        'box-shadow',
        chua(quang),
      );
      await page.keyboard.press('Tab');
      await expect(nut).toBeFocused();
      await expect(nut, 'nút lịch vẽ vòng focus').toHaveCSS('box-shadow', chua(vong));
      await expect(khung, 'khung về hình nghỉ — không bóng').toHaveCSS('box-shadow', 'none');
      await expect(khung, 'khung về hình nghỉ — viền trong suốt').toHaveCSS('border-top-color', 'rgba(0, 0, 0, 0)');
    });

    test('DatePicker đứng riêng: focus ở ô gõ thì khung vẽ quầng; Tab sang nút lịch thì khung về nghỉ', async ({
      page,
      apiGia,
    }) => {
      await vaoTrungBay(page, apiGia, theme, 'date-picker');
      const rieng = page
        .locator('#date-picker figure.mau')
        .filter({ has: page.locator('figcaption', { hasText: /^\s*Đứng một mình \(label\)\s*$/ }) })
        .locator('core-date-picker');
      const o = rieng.locator('input');
      const quang = await docToken(page, 'color', 'var(--core-color-border-input-focus-halo)');
      await o.scrollIntoViewIfNeeded();
      await o.focus();
      await expect(rieng, 'khung vẽ quầng khi focus ở ô gõ').toHaveCSS(
        'box-shadow',
        chua(quang),
      );
      await page.keyboard.press('Tab');
      await expect(rieng.locator('.core-date-picker__trigger')).toBeFocused();
      await expect(rieng, 'khung về hình nghỉ — không bóng').toHaveCSS('box-shadow', 'none');
    });

    // Switch.md — công tắc chỉ đọc vẫn nhận focus và có vòng focus (bóng --core-focus-ring-color trên rãnh), rãnh vẫn nét đứt.
    // Cũ: switch.hinh-thuc.spec.ts · «chỉ đọc vẫn nhận focus và có vòng focus» (`userEvent.keyboard('{Tab}')`).
    test('Switch chỉ đọc: nhận focus bàn phím, :focus-visible khớp, rãnh vẽ vòng focus mà viền vẫn nét đứt', async ({
      page,
      apiGia,
    }) => {
      await vaoTrungBay(page, apiGia, theme, 'switch');
      const cs = page
        .locator('#switch figure.mau')
        .filter({ has: page.locator('figcaption', { hasText: /^\s*readonly\s*$/ }) })
        .locator('core-switch');
      const nut = cs.locator('button');
      const rang = cs.locator('.core-switch__track');
      await nut.scrollIntoViewIfNeeded();
      // Bàn phím thật: bấm vào nền của mẫu (không phải control) để đặt điểm xuất phát của thứ tự Tab, rồi Tab một lần —
      // chỉ công tắc nằm trong thứ tự Tab mới nhận được focus ở đây.
      await cs.locator('xpath=ancestor::figure').click({ position: { x: 2, y: 2 } });
      await page.keyboard.press('Tab');
      await expect(nut, 'Tab một lần từ nền mẫu phải rơi vào công tắc chỉ đọc').toBeFocused();
      expect(await nut.evaluate((e) => e.matches(':focus-visible')), 'focus-visible khớp').toBe(true);
      const vong = await docToken(page, 'color', 'var(--core-focus-ring-color)');
      await expect(rang, 'rãnh vẽ vòng focus').toHaveCSS('box-shadow', chua(vong));
      await expect(rang, 'viền rãnh vẫn nét đứt').toHaveCSS('border-top-style', 'dashed');
    });

    const O_NHAP: readonly { ten: string; muc: string; khung: string; o: string }[] = [
      { ten: 'ô tìm', muc: 'search', khung: '.core-search__control', o: 'input' },
      {
        ten: 'ô nhập của FormField',
        muc: 'form-field',
        khung: '.core-form-field__control',
        o: 'input:not([readonly]):not([disabled])',
      },
    ];

    for (const k of O_NHAP) {
      for (const cach of ['chuột', 'bàn phím'] as const) {
        test(`${k.ten}: focus bằng ${cach} — viền focus 1px + quầng nhạt, khung không đổi cỡ, không outline`, async ({
          page,
          apiGia,
        }) => {
          await vaoTrungBay(page, apiGia, theme, k.muc);
          const o = page.locator(`#${k.muc} ${k.khung}`).first().locator(k.o).first();
          const khung = o.locator(
            `xpath=ancestor::*[contains(concat(' ', normalize-space(@class), ' '), ' ${k.khung.slice(1)} ')][1]`,
          );
          await o.scrollIntoViewIfNeeded();
          await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
          const truoc = await khung.boundingBox();
          if (cach === 'chuột') await o.click();
          else {
            await page.keyboard.press('Tab');
            await o.focus();
          }
          await page.waitForTimeout(200);
          const sau = await khung.boundingBox();
          expect(sau, 'khung không đổi cỡ khi focus').toEqual(truoc);
          const kieu = await khung.evaluate((e) => {
            const cs = getComputedStyle(e);
            return {
              bong: cs.boxShadow,
              outlineStyle: cs.outlineStyle,
              outlineWidth: cs.outlineWidth,
              vien: cs.borderTopWidth,
              mauVien: cs.borderTopColor,
            };
          });
          const dayQuang = await docDo(page, 'var(--core-focus-halo-width)');
          const mauQuang = await docToken(
            page,
            'color',
            'var(--core-color-border-input-focus-halo)',
          );
          const mauVien = await docToken(page, 'color', 'var(--core-color-border-input-focus)');
          const dayVien = await docDo(page, 'var(--core-border-width-default)');
          expect(kieu.bong, 'quầng nhạt').toBe(`${mauQuang} 0px 0px 0px ${dayQuang}px`);
          expect(kieu.mauVien, 'màu viền focus').toBe(mauVien);
          expect(parseFloat(kieu.vien), 'viền 1px').toBe(dayVien);
          expect(
            kieu.outlineStyle === 'none' || parseFloat(kieu.outlineWidth) === 0,
            'không outline',
          ).toBe(true);
          expect(dayQuang, 'quầng mỏng hơn vòng đặc cũ 3px').toBeLessThan(3);
        });
      }
    }
  });
}
