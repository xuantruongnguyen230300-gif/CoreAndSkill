import { defineConfig, devices } from '@playwright/test';

import type { TuyChonLuoi } from './e2e/ha-tang/fixture';

// Bộ đo hiệu năng thời gian chạy của FE (ADR-0146 quyết định 2–5, 11; luật F82). KHÔNG phải lưới giao diện: cấu hình riêng,
// lệnh riêng `npm run e2e:hieu-nang`, chỉ Chromium — CDP (`Emulation.setCPUThrottlingRate`) và `browser.startTracing` không có
// ở WebKit. Chạy ở MÁY DEV, chưa ở CI: kết quả phụ thuộc máy, và ADR-0146 quyết định 11 đòi số đo nền trên runner trước khi
// lên CI (`05-gate.md` §6.5). Dựng trên `ng serve --configuration e2e` — bản có `optimization: true`, như lưới giao diện — và
// dữ liệu giả của lưới giao diện (`e2e/du-lieu-gia/`).
//
// Tệp đo mang đuôi `.hieu-nang.ts`, KHÔNG `.spec.ts`: cấu hình của lưới giao diện (`playwright.config.ts`) chỉ nhặt `*.spec.ts`,
// nên `npm run e2e` không chạy nhầm bộ đo này, và bộ đo không chạy nhầm spec của lưới.
//
// Một project, một worker: hai phép đo song song giành CPU của nhau là hai phép đo sai. Khung nhìn 1440×860 như số đo của
// ADR-0146 trên prototype; theme sáng; chuyển động giảm của lưới giao diện KHÔNG đặt — phép đo cuộn cần trình duyệt chạy bình thường.
// Phép đo cuộn của cổng dùng bánh xe chuột (`page.mouse.wheel`) trên trang chỉ có lưới; `scrollTop` trên cả trang trưng bày chỉ
// còn là số tham khảo trong ket-qua.json (người dùng chốt 2026-11-16). Ma trận cuộn: gate ở CPU 1× mọi cỡ trang và 4× chỉ cỡ 20;
// cỡ 50, 100 ở 4× là giới hạn đã biết: đo và ghi, không chặn. Ngưỡng và ma trận nằm ở `NGUONG` của tệp đo.
const CONG = 4300;

export default defineConfig<TuyChonLuoi>({
  testDir: './e2e/hieu-nang',
  testMatch: '**/*.hieu-nang.ts',
  forbidOnly: !!process.env['CI'],
  retries: 0,
  workers: 1,
  // Kết quả đo ở `test-results/hieu-nang/` (vết Chrome của từng lần, ket-qua.json); thư mục đã nằm trong .gitignore.
  outputDir: './test-results/hieu-nang',
  reporter: [['list']],
  // Mỗi phép đo chạy ba lần ở CPU 4× — quyết định 5 — nên một test có thể mất vài chục giây.
  timeout: 180_000,
  use: {
    baseURL: `http://localhost:${CONG}`,
    locale: 'vi-VN',
    timezoneId: 'Asia/Ho_Chi_Minh',
  },
  projects: [
    {
      name: 'hieu-nang',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 860 }, theme: 'sang' },
    },
  ],
  webServer: {
    command: 'npx ng serve --configuration e2e',
    url: `http://localhost:${CONG}`,
    reuseExistingServer: !process.env['CI'],
    timeout: 240_000,
  },
});
