import { defineConfig, devices } from '@playwright/test';

import type { TuyChonLuoi } from './e2e/ha-tang/fixture';

// Phép đo trên GPU thật cho kính mờ ở `core-card` (ADR-0171 quyết định 4) và chuyển động mức Rõ trên màn thật (ADR-0173 quyết định
// 9). Cấu hình RIÊNG, không dùng chung với bộ đo lưới (`playwright.hieu-nang.config.ts`): chạy trên GPU, còn F82 của bộ đo lưới giữ
// cách chạy của nó. Lệnh: `npx playwright test -c playwright.do-kinh.config.ts`.
//
// CHẠY ẨN, VẪN GPU THẬT (người dùng yêu cầu 2026-11-26: cửa sổ trình duyệt hiện lên, dù một cửa sổ, làm họ không dùng được máy):
// Chrome thật (`channel: 'chrome'`) ở chế độ không giao diện MỚI (`--headless=new`, cùng trình vẽ với Chrome có cửa sổ — khác
// `chrome-headless-shell` cũ vốn dùng trình vẽ phần mềm), ép ANGLE/D3D11 và bật GPU. Không cửa sổ nào hiện, không giành focus.
// Mỗi lượt ghi trạng thái GPU thật của phiên (`SystemInfo.getInfo`: `gpu_compositing`, `rasterization`, bộ vẽ GL), không tin vào cờ.
//
// Chế độ kết xuất qua biến môi trường `DO_KINH_RENDER`:
//   `gpu` (mặc định)  Chrome thật, không giao diện, GPU thật qua ANGLE/D3D11 — số QUYẾT ĐẠT/KHÔNG ĐẠT.
//   `phan-mem`        `--use-angle=swiftshader` — chỉ ghi để tham khảo, không quyết đạt (ADR-0171 quyết định 4).
//
// Một worker, một project, MỘT browser và MỘT page cấp worker (`e2e/hieu-nang/mot-cua-so.ts`): hai phép đo song song giành CPU/GPU
// của nhau là hai phép đo sai. Chạy khi máy rảnh.
const CONG = 4300;
const CHE_DO = process.env['DO_KINH_RENDER'] === 'phan-mem' ? 'phan-mem' : 'gpu';

export default defineConfig<TuyChonLuoi>({
  testDir: './e2e/hieu-nang',
  testMatch: '**/*.do-kinh.ts',
  forbidOnly: !!process.env['CI'],
  retries: 0,
  workers: 1,
  fullyParallel: false,
  outputDir: `./test-results/do-kinh-${CHE_DO}`,
  reporter: [['list']],
  timeout: 300_000,
  use: {
    baseURL: `http://localhost:${CONG}`,
    locale: 'vi-VN',
    timezoneId: 'Asia/Ho_Chi_Minh',
  },
  projects: [
    {
      name: `do-kinh-${CHE_DO}`,
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chrome',
        viewport: { width: 1440, height: 860 },
        theme: 'sang',
        headless: true,
        launchOptions: {
          args: [
            CHE_DO === 'gpu' ? '--use-angle=d3d11' : '--use-angle=swiftshader',
            ...(CHE_DO === 'gpu' ? ['--enable-gpu', '--ignore-gpu-blocklist'] : []),
            // Không cửa sổ nên không có che khuất hay thu nhỏ; vẫn tắt các cơ chế hạ nhịp nền để số đo là số của trình vẽ.
            '--disable-backgrounding-occluded-windows',
            '--disable-renderer-backgrounding',
            '--disable-background-timer-throttling',
          ],
        },
      },
    },
  ],
  webServer: {
    command: 'npx ng serve --configuration e2e',
    url: `http://localhost:${CONG}`,
    reuseExistingServer: !process.env['CI'],
    timeout: 240_000,
  },
});
