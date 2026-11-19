// Cấu hình Vitest của FE, nạp qua `runnerConfig` của target `test` (builder `@angular/build:unit-test`).
// Hai tuỳ chọn hành vi, reporter coverage và sàn coverage nhánh theo tầng (luật F15,
// docs/wiki-core/fe/06-testing-strategy.md §4; ADR-0130 quyết định 3).
//
// Sàn khai ở đúng một chỗ — hằng SAN_NHANH dưới đây — và không chép vào tài liệu nào. Hạ sàn là
// việc người dùng quyết. Sàn chỉ có hiệu lực khi chạy `ng test --coverage`; tính trên TỔNG nhánh
// của mọi tệp khớp glob của tầng, không trên từng tệp. Glob khớp rỗng thì Vitest tính 100% nên
// xanh: sau mỗi lần nâng `@angular/build` hay `vitest`, chạy canary sàn 100 (ADR-0130 quyết định con 3).
// Không khai `include`, `exclude`, `environment`, `setupFiles`, `projects`: builder nắm các khoá đó.
import { defineConfig } from 'vitest/config';

const SAN_NHANH = { core: 87, shared: 75, platform: 75 };

const nguongTheoTang = Object.fromEntries(
  Object.entries(SAN_NHANH).map(([tang, san]) => [`src/app/${tang}/**`, { branches: san }]),
);

export default defineConfig({
  test: {
    // Gỡ spy trước mỗi ca — thay cho việc Jasmine gỡ spy sau mỗi ca.
    restoreMocks: true,
    // Giữ thứ tự ngẫu nhiên mà Jasmine đang chạy.
    sequence: { shuffle: true },
    coverage: { reporter: ['html', 'text-summary'], thresholds: nguongTheoTang },
  },
});
