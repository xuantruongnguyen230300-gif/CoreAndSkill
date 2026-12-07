import { devices, type Page } from '@playwright/test';

import { expect, test as testGoc } from '../ha-tang/fixture';

// Hạ tầng MỘT BROWSER, MỘT PAGE cho các phép đo chạy trên GPU thật (`the.do-kinh.ts`, `chuyen-dong.do-kinh.ts`; ADR-0171 quyết định 4,
// ADR-0173 quyết định 9). Người dùng yêu cầu 2026-11-26: phép đo không được hiện cửa sổ hay giành focus — cấu hình
// `playwright.do-kinh.config.ts` chạy Chrome thật không giao diện (`--headless=new`) có GPU. Mỗi ca mở context mới thì mỗi lần chạy
// dựng, bỏ hàng chục context; một page dùng chung giữ số đo ổn định và nhẹ máy.
//
// Cách làm: MỘT browser, MỘT context, MỘT page cấp WORKER (`scope: 'worker'`; cấu hình `playwright.do-kinh.config.ts` đã `workers: 1`,
// `fullyParallel: false`), mở một lần, mọi ca chạy nối tiếp trong page đó, đóng khi cả lượt xong. Fixture `page` của ca thành
// chính page đó — không dùng fixture `context` có sẵn của Playwright (mỗi ca một context = một cửa sổ).
//
// Giữa các ca đặt lại trạng thái KHÔNG tạo context mới — xem `datLaiTrangThai`:
//   - (theme sáng: fixture `datTheme` gốc đăng ký thêm một script `localStorage.theme` ở mỗi ca — vô hại, cùng giá trị)
//   - gỡ mọi `page.route` và bộ nghe `console`, `pageerror` của ca trước (`ApiGia` đăng ký lại ở mỗi ca);
//   - xoá dữ liệu của origin ứng dụng qua CDP (`localStorage` — nhớ thu gọn menu bên, theme —, `sessionStorage`, cookie, cache
//     storage): ca trước thu gọn menu bên thì ca sau không thấy menu thu gọn;
//   - giả lập CPU về 1×, phương tiện giả lập về mặc định (ca kính đặt `prefers-reduced-transparency`);
//   - điều hướng về `about:blank` — ca sau tải lại ứng dụng từ đầu, JavaScript của ứng dụng không dồn trạng thái qua các ca.
// Script chạy-trước-mọi-mã (`dangKyKhoiTaoMotLan`) đăng ký MỘT lần cho page: đăng ký lại ở mỗi ca thì bộ nghe sự kiện nhân đôi,
// số đếm sai.
//
// Hệ quả đã biết: Playwright huỷ worker sau một ca ĐỎ rồi dựng worker mới — nghĩa là một cửa sổ mới. Ca đo chỉ đỏ khi số đo vượt
// ngưỡng (kính) hay ca `tổng hợp`; lượt xanh thì cả lượt đúng một cửa sổ.

const GOC_UNG_DUNG = 'http://localhost:4300';

interface CuaSoChung {
  readonly trang: Page;
}

/** Số lần ca đo thấy browser có bao nhiêu context và page — bằng chứng "một cửa sổ", ghi cuối mỗi ca (xem `dem`). */
export function demCuaSo(page: Page): { context: number; page: number } {
  const browser = page.context().browser();
  const ctxs = browser?.contexts() ?? [];
  return { context: ctxs.length, page: ctxs.reduce((n, c) => n + c.pages().length, 0) };
}

const daDangKy = new WeakMap<Page, Set<string>>();
/** Đăng ký script chạy trước mọi mã của trang đúng một lần cho page (theo `khoa`). */
export async function dangKyKhoiTaoMotLan(
  page: Page,
  khoa: string,
  hamKhoiTao: () => void,
): Promise<void> {
  const da = daDangKy.get(page) ?? new Set<string>();
  daDangKy.set(page, da);
  if (da.has(khoa)) return;
  da.add(khoa);
  await page.addInitScript(hamKhoiTao);
}

async function datLaiTrangThai(page: Page): Promise<void> {
  await page.unrouteAll({ behavior: 'ignoreErrors' });
  page.removeAllListeners('console');
  page.removeAllListeners('pageerror');
  const cdp = await page.context().newCDPSession(page);
  try {
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    await cdp.send('Emulation.setEmulatedMedia', {
      media: '',
      features: [{ name: 'prefers-reduced-transparency', value: 'no-preference' }],
    });
    await cdp.send('Storage.clearDataForOrigin', {
      origin: GOC_UNG_DUNG,
      storageTypes: 'local_storage,session_storage,cookies,cache_storage,indexeddb',
    });
  } finally {
    await cdp.detach();
  }
  await page.goto('about:blank');
}

export const test = testGoc.extend<{ page: Page }, { cuaSoChung: CuaSoChung }>({
  cuaSoChung: [
    async ({ browser }, use) => {
      const context = await browser.newContext({
        ...devices['Desktop Chrome'],
        baseURL: GOC_UNG_DUNG,
        viewport: { width: 1440, height: 860 },
        locale: 'vi-VN',
        timezoneId: 'Asia/Ho_Chi_Minh',
      });
      const trang = await context.newPage();
      await use({ trang });
      await context.close();
    },
    { scope: 'worker' },
  ],
  page: async ({ cuaSoChung }, use) => {
    await datLaiTrangThai(cuaSoChung.trang);
    await use(cuaSoChung.trang);
  },
});

export { expect };
