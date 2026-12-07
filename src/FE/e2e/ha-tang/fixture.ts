// Fixture dùng chung của lưới giao diện (ADR-0117): spec import `test` và `expect` từ đây, không từ
// `@playwright/test`. Fixture `apiGia` tự chạy ở mọi test — API đóng mặc định không phải thứ người
// viết spec phải nhớ bật; cuối test, mọi vi phạm H1/H2 thành đỏ.
// Fixture tự chạy thứ hai: theme (đặt vào `localStorage` TRƯỚC khi trang tải, đúng cơ chế script nội tuyến của
// `index.html`). Đồng hồ cố định (ADR-0117 QC1, `page.clock`) CHƯA bật — đo 2026-10-06: `page.clock.setFixedTime`
// cài `ClockController` bọc mọi callback timer, nên ngoại lệ ném trong `setTimeout` thành `console.error` thay vì
// `pageerror` (canary `DO ngoại lệ trang` ở canary-api-gia.spec.ts đỏ). Phép đo lớp A của đợt 1 không phụ thuộc ngày giờ.
//
// Fixture tự chạy thứ ba: `tatChuyenDong` (ADR-0173 quyết định 10) — nạp `tat-chuyen-dong.css`, tệp style CHỈ có trong mã test,
// đưa thời lượng và độ trễ chuyển động về ~0 (chừa `data-core-loop`), để phép đo lớp A không bắt giữa lúc mờ 100 ms của nhánh
// giảm chuyển động. Mặc định bật. Ca chuyển động riêng (e2e/chuyen-dong/) đặt `test.use({ tatChuyenDong: false })`.
import { readFileSync } from 'node:fs';

import { expect, test as goc } from '@playwright/test';

import { ApiGia } from './api-gia';

export type ThemeLuoi = 'sang' | 'toi';

/** Tuỳ chọn của lưới, đặt ở `use` của từng project trong `playwright.config.ts` (hay `test.use` của spec). */
export interface TuyChonLuoi {
  readonly theme: ThemeLuoi;
  /** `true` (mặc định): nạp tệp style tắt chuyển động của lưới. `false`: chạy chuyển động thật — chỉ ca chuyển động riêng. */
  readonly tatChuyenDong: boolean;
}

/** Đường dẫn tương đối `src/FE` — cùng cách `man/dich.ts` đọc `public/i18n/vi.json`. */
const TEP_TAT_CHUYEN_DONG = 'e2e/ha-tang/tat-chuyen-dong.css';
export const ID_STYLE_TAT_CHUYEN_DONG = 'e2e-tat-chuyen-dong';

export const test = goc.extend<{ apiGia: ApiGia; datTheme: void; nap: void } & TuyChonLuoi>({
  theme: ['sang', { option: true }],
  tatChuyenDong: [true, { option: true }],
  nap: [
    async ({ page, tatChuyenDong }, use) => {
      if (tatChuyenDong) {
        const css = readFileSync(TEP_TAT_CHUYEN_DONG, 'utf-8');
        // Script chạy trước mọi script của trang: `documentElement` có thể chưa có, nên chờ nó rồi mới gắn thẻ style.
        await page.addInitScript(
          ([noiDung, id]) => {
            const gan = (): void => {
              const s = document.createElement('style');
              s.id = id!;
              s.textContent = noiDung!;
              (document.head ?? document.documentElement).appendChild(s);
            };
            if (document.documentElement) gan();
            else {
              const quan = new MutationObserver(() => {
                if (!document.documentElement) return;
                quan.disconnect();
                gan();
              });
              quan.observe(document, { childList: true });
            }
          },
          [css, ID_STYLE_TAT_CHUYEN_DONG],
        );
      }
      await use();
    },
    { auto: true },
  ],
  datTheme: [
    async ({ page, theme }, use) => {
      await page.addInitScript(
        (t: string) => {
          try {
            localStorage.setItem('theme', t);
          } catch {
            // Trang about:blank không có localStorage — không phải lỗi.
          }
        },
        theme === 'toi' ? 'dark' : 'light',
      );
      await use();
    },
    { auto: true },
  ],
  apiGia: [
    async ({ page, baseURL }, use) => {
      if (!baseURL) throw new Error('playwright.config.ts thiếu use.baseURL');
      const api = await ApiGia.dung(page, baseURL);
      await use(api);
      api.kiemTraCuoiTest();
    },
    { auto: true },
  ],
});

export { expect };
