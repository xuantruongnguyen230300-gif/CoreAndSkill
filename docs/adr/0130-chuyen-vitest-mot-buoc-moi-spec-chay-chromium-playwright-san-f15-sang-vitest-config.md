---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0130 — Unit test FE chuyển một bước sang Vitest qua builder `@angular/build:unit-test`; mọi spec chạy trong Chromium của Playwright, không DOM giả; sàn F15 dời sang `vitest.config.ts` bằng ngưỡng theo glob tầng; spec Jasmine đổi theo bảng giữ nguyên độ chặt của khẳng định

> **Trạng thái:** Đã chấp nhận (2026-11-09)

## Bối cảnh

### Phần hoãn của ADR-0126 tới hạn

[ADR-0126](0126-hoan-chuyen-vitest-sang-pr-rieng-ngay-sau-pr-nang-angular-21-muon-nhat-truoc-angular-22.md) hoãn vế *chuyển sang Vitest cùng đợt nâng lên 21* của [ADR-0028](0028-toolchain-fe-va-ke-hoach-nang-cap.md) quyết định 5. Quyết định 2 của nó giao cho một ADR sau bốn điểm: chuyển một bước hay qua builder `unit-test` với `runner: "karma"`, nhà cung cấp browser mode, chỗ đặt sàn F15, hai bước CI `3` và `3b`.

Điều kiện của ADR-0126 đã thoả: bản Angular 21 vào `main` ở commit `740a00d`, sau đó `9fb1767`. Repo làm thẳng trên `main` — luật A25 tạm dừng vế pull request, dòng 2026-11-09 ở [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md) — nên *PR riêng* của ADR-0126 thành *đợt commit riêng*. Tính chất ADR-0126 cần giữ vẫn giữ được: diff của đợt chỉ là bộ chạy, cấu hình và spec.

Người dùng chốt ngày 2026-11-09: chuyển **ngay**, làm bước đầu của đợt thay PrimeNG bằng bộ component tự dựng theo NXT Design. NXT Design là design system riêng của người dùng, ở `D:\Manager\DesignSystem` trên máy dev, ngoài repo này. Đợt NXT sẽ chép code và test component từ NXT sang `src/FE`; test NXT viết bằng Vitest.

### Đo ngày 2026-11-09 — NXT Design (đọc, không sửa)

| Đo gì | Kết quả |
| --- | --- |
| Builder test | `angular.json` của NXT, project `ui`: `"builder": "@angular/build:unit-test"`, chỉ khai `tsConfig` — không `runner`, không `browsers`, nên chạy Vitest trên DOM giả |
| Gói | `package.json` của NXT: `vitest` bản lớn 4 và `jsdom`; không gói `@vitest/browser-*` nào |
| Kiểu toàn cục | `packages/ui/tsconfig.spec.json`: `"types": ["vitest/globals"]` |
| Cách viết spec | `vi.useFakeTimers()` không tham số, `vi.advanceTimersByTime`, `vi.spyOn`, `vi.fn`; không `fakeAsync`. Bố cục giả bằng `vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect')` vì DOM giả không tính bố cục — `packages/ui/tabs/src/tabs.spec.ts`, chuỗi `No layout engine in the test DOM` |
| Chạy trên Windows | `tools/test/unit.mjs` viết hoa chữ ổ đĩa của thư mục hiện hành rồi mới gọi `ng test`: Vitest báo `failed to find the runner` khi `d:\…` và `D:\…` lệch nhau |
| Alias đường dẫn | `packages/ui/tsconfig.spec.json` khai `paths` cho `@nxt/ui/*`. ADR-0028 quyết định 7 không dùng alias ở v1 — việc của đợt NXT, ADR này không xử lý |

### Đo ngày 2026-11-09 — builder `@angular/build` đã cài trong `src/FE`

Đường dẫn tệp tính từ gốc gói.

| Đo gì | Kết quả |
| --- | --- |
| Dải `vitest` builder nhận | `peerDependencies.vitest` của gói, đọc bằng `node -p "require('@angular/build/package.json').peerDependencies.vitest"` trong `src/FE` |
| Một lượt chạy, một môi trường | `src/builders/unit-test/runners/vitest/index.js`, chuỗi `DOM emulation is used when no browsers are specified`: khai `browsers` thì mọi spec chạy trình duyệt, không khai thì mọi spec chạy DOM giả. `test.projects` của tệp cấu hình Vitest bị bỏ — `plugins.js` cùng thư mục, chuỗi `The "test.projects" option in the Vitest configuration file is not supported`. Hai môi trường nghĩa là hai target |
| Ngữ cảnh chung | Builder chạy mọi tệp spec trong một ngữ cảnh — `plugins.js`, chuỗi `isolate: false` |
| Ngưỡng coverage | Tuỳ chọn `coverageThresholds` của builder chỉ nhận ngưỡng toàn cục hay từng tệp — `src/builders/unit-test/schema.json`, khoá `perFile`. Ngưỡng trong tệp cấu hình Vitest được gộp vào — `plugins.js`, chuỗi `thresholds: mergeCoverageObjects(`. Vitest nhận ngưỡng theo glob và tính trên tổng các tệp khớp; glob không khớp tệp nào cho tập rỗng, istanbul tính tập rỗng là 100% — ngưỡng xanh |
| Bản dựng test | Lấy tuỳ chọn từ target `build`, mặc định cấu hình `development` — `src/builders/unit-test/options.js`, chuỗi `::development`. Cấu hình đó thay `environment.ts` — `src/FE/angular.json`, chuỗi `"with": "src/environments/environment.development.ts"`. Target Karma không thay, và `src/FE/src/app/app.config.spec.ts` dựa vào điều đó — chuỗi `chỉ chạm được một nhánh` |
| Trình duyệt | Nhà cung cấp tìm theo thứ tự `playwright`, `webdriverio`, `preview`; có biến `CHROME_BIN` thì Playwright khởi chạy tệp đó thay Chromium của nó — `browser-provider.js`, chuỗi `process.env['CHROME_BIN']` |
| Coverage | Đo bằng V8 qua `@vitest/coverage-v8` — `index.js`, chuỗi `checker.check('@vitest/coverage-v8')`; builder Karma đo bằng istanbul |

### Đo ngày 2026-11-09 — `src/FE`

| Đo gì | Kết quả |
| --- | --- |
| Bộ chạy | `src/FE/angular.json`, chuỗi `"builder": "@angular/build:karma"`; `src/FE/karma.conf.js`, chuỗi `frameworks: ['jasmine']` |
| Thứ tự chạy | Jasmine chạy ngẫu nhiên khi không khai `random` — gói `jasmine-core`, tệp `lib/jasmine-core/jasmine.js`, chuỗi `options.random : true`; `grep -c random src/FE/karma.conf.js` in `0`. Karma nạp mọi spec vào một bundle, nên thứ tự ngẫu nhiên trộn cả giữa các tệp |
| Spec cần trình duyệt thật ngoài nhóm đo bố cục | Spec tải tệp tĩnh qua máy chủ test — `src/FE/src/app/shared/forms/khoa-dich-validator.spec.ts`, chuỗi `fetch('/i18n/vi.json')`. Mã sản phẩm gọi API mà DOM giả không có hay không bắn: `src/FE/src/app/shared/components/topbar/topbar.component.ts`, chuỗi `window.matchMedia(truyVan)`; `src/FE/src/app/shared/ui/data-table/data-table.component.ts`, chuỗi `window.matchMedia(TRUY_VAN_DUOI_BP_XS)`; `src/FE/src/app/shared/ui/drawer/drawer.component.ts` gỡ lớp phủ khi `animationend` bắn. Đếm bằng lệnh dưới bảng |
| Zone | App chạy zoneless — `src/FE/src/app/app.config.ts`, chuỗi `provideZonelessChangeDetection()`; `src/FE/package.json` không có `zone.js`. `fakeAsync` chỉ còn trong chú thích |
| Bộ lập lịch zoneless | Đua `setTimeout` với `requestAnimationFrame` — gói `@angular/core` đã cài, chuỗi `function scheduleCallbackWithRafRace` |
| Sàn F15 | `src/FE/karma.conf.js`, chuỗi `const SAN_NHANH`; reporter đỏ khi một tầng đo ra 0 nhánh — chuỗi `không phải xanh rỗng` |
| Cổng script | `scripts/fe-gate.sh` và `scripts/tests/` không nhắc Karma, Jasmine hay cờ trình duyệt — lệnh dưới bảng. F12 đối chiếu theo tên `*.spec.ts` — chuỗi `section "F12 - ` |

```bash
# Chạy trong src/FE
grep -rlE 'getBoundingClientRect|getComputedStyle' src --include='*.spec.ts' | wc -l     # spec đo bố cục
grep -rlE 'fetch\(|matchMedia|ResizeObserver|offsetWidth|scrollTop|activeElement' src --include='*.spec.ts' | wc -l   # spec dựa vào hành vi trình duyệt khác
grep -rlE 'jasmine\.|(^|[^.])spyOn\(|createSpyObj' src --include='*.spec.ts' | wc -l      # spec dùng API riêng của Jasmine
# Chạy ở gốc repo — không in gì nghĩa là hai chỗ đó không phải sửa
grep -rniE 'karma|jasmine|ChromeHeadless' scripts/fe-gate.sh scripts/tests/
```

### Tám chỗ cùng tên mà khác nghĩa giữa Jasmine và Vitest

Đọc mã `jasmine-core` đã cài trong `src/FE` và `vitest` bản lớn 4 đã cài trong NXT. Đổi bằng tìm-thay ở các chỗ này thì phần lớn spec vẫn xanh, nhưng kiểm ít hơn:

| Jasmine | Vitest cùng tên | Hỏng ra sao |
| --- | --- | --- |
| `spyOn(o, 'm')` chặn hàm thật, trả `undefined` | `vi.spyOn(o, 'm')` **gọi** hàm thật | Spec tưởng đã chặn một lời gọi mạng, một lần điều hướng hay một lần ghi bộ nhớ, nhưng lời gọi chạy thật |
| Spy của `spyOn` tự gỡ sau mỗi ca | Spy của `vi.spyOn` sống tới khi `mockRestore` | Builder chạy mọi tệp chung một ngữ cảnh, nên spy của tệp trước rò sang tệp sau |
| `toEqual` đếm cả khoá mang `undefined` và so hàm dựng | `toEqual` bỏ qua cả hai; `toStrictEqual` mới so | Object thừa một khoá `undefined`, hay object thường thế chỗ thực thể của lớp, vẫn xanh. `toHaveBeenCalledWith` so đối số theo cách của `toEqual`, không có bản nghiêm |
| `toContain` trên mảng so sâu | `toContain` so `===`; `toContainEqual` mới so sâu | Không yếu đi — đỏ ngay; nêu để người chuyển khỏi nhầm |
| `jasmine.clock().install()` giả `setTimeout`, `setInterval` | `vi.useFakeTimers()` không tham số giả mọi bộ hẹn giờ trừ `nextTick` và `queueMicrotask` — gồm `requestAnimationFrame`, `Date`, `performance`; gói `vitest`, chuỗi `timer !== "nextTick"` | Giả cả hai vế của cuộc đua zoneless thì phát hiện thay đổi đứng tới khi đẩy đồng hồ — spec đổi hành vi |
| `it('…', (done) => …)` | Không nhận — gói `@vitest/runner`, chuỗi `done() callback is deprecated, use promise instead` | Đỏ ngay |
| `fail(…)` trong callback của `subscribe` | Không có `fail` toàn cục; `throw` trong `next` bị RxJS đẩy ra thành lỗi chưa bắt, không gắn vào ca | Ca có thể xanh trong khi lỗi chỉ hiện ở cuối lượt |
| Thứ tự ngẫu nhiên mặc định | Thứ tự khai báo mặc định | Mất lưới bắt phụ thuộc thứ tự giữa các ca và giữa các tệp |

## Quyết định

**Người dùng chốt ngày 2026-11-09: chuyển ngay.** Kiến trúc sư đề xuất cách chuyển; người dùng chấp nhận cùng ngày, và chốt riêng ba điểm kiến trúc sư không tự chốt được: môi trường DOM (quyết định 2 — Chromium cho mọi spec, phương án kiến trúc sư đề xuất), sàn khi số đo V8 dưới sàn (quyết định 10), và đưa tệp sàn vào `core-paths` (quyết định 11).

1. **Một bước.** Target `test` của `src/FE/angular.json` đổi sang builder `@angular/build:unit-test` với `runner: "vitest"`, không qua builder đó với `runner: "karma"`. Thứ tự ở mục *Việc thi công* tách lỗi môi trường khỏi lỗi đổi API, thay cho bước trung gian.
2. **Mọi spec chạy trong Chromium headless do Playwright cài**, qua nhà cung cấp `@vitest/browser-playwright`. Một target, không DOM giả, không tách tệp spec: spec đo bố cục, spec cần máy chủ tệp tĩnh và spec còn lại chạy chung một môi trường, như dưới Karma.
3. **Sàn F15 dời sang `src/FE/vitest.config.ts`.** Hằng `SAN_NHANH` giữ tên và giá trị, sinh ngưỡng `branches` cho ba glob `src/app/core/**`, `src/app/shared/**`, `src/app/platform/**`; `src/FE/karma.conf.js` xoá cùng lượt. Giá trị sàn vẫn khai ở đúng một chỗ. Glob khớp rỗng thì xanh, nên canary sàn 100 ở *Quyết định con 3* thay cho nhánh *tầng 0 nhánh là đỏ* của reporter Karma.
4. **CI:** thêm bước `2b` cài Chromium của Playwright trước bước `3`; bước `3` chạy `npx ng test --watch=false`; bước `3b` chạy `npx ng test --watch=false --coverage`; hai bước đặt `CHROME_BIN` rỗng. `scripts/fe-gate.sh` và `scripts/tests/` không sửa.
5. **Gói:** thêm `vitest`, `@vitest/browser-playwright`, `@vitest/coverage-v8`; gỡ `karma`, `karma-chrome-launcher`, `karma-coverage`, `karma-jasmine`, `karma-jasmine-html-reporter`, `jasmine-core`, `@types/jasmine`. Ghim theo *Quyết định con 2*.
6. **Spec đổi theo bảng ở *Quyết định con 4* và năm luật giữ độ chặt ngay dưới bảng**: không xoá, gộp, tách hay bỏ qua ca; không đổi giá trị mong đợi; không sửa mã sản phẩm cho spec xanh.
7. **Không `fakeAsync`, `tick`, `waitForAsync` của `@angular/core/testing`:** chúng cần `zone.js`, mà app không có. Đồng hồ giả dùng `vi.useFakeTimers` khai `toFake` tường minh.
8. **Spec không import `vitest/browser`** (`page`, `userEvent`, `commands`). Spec giữ chạy được trên DOM giả, nên phương án B còn mở mà không phải viết lại spec.
9. **Đợt Vitest đóng — mọi lệnh ở *Tiêu chí xong* PASS — trước khi tệp đầu tiên của NXT vào `src/FE`.** Một spec đỏ trong đợt NXT khi đó không quy về bộ chạy — cùng nguyên tắc ADR-0126 dùng để tách khỏi đợt nâng 21.
10. **Người dùng chốt: số đo V8 dưới sàn thì đặt lại sàn theo số đo mới.** Khi lệnh 2, 3, 4 của *Tiêu chí xong* đều PASS — không ca nào mất, không khẳng định nào yếu đi — mà một tầng đo ra dưới sàn, `test-engineer` ở bước 3 đặt lại sàn của **riêng tầng đó** theo phép của [`06-testing-strategy.md`](../wiki-core/fe/06-testing-strategy.md) §4: số đo nhánh của tầng, làm tròn xuống tới số nguyên, trừ 1 điểm phần trăm. Giá trị chỉ ghi ở hằng `SAN_NHANH`. Lý do: sàn nghĩa là *không tụt so với lúc bật cổng*, và công cụ đo đã đổi. Lệnh 2–4 chưa PASS thì không đặt lại — sửa phần đổi spec trước. Tầng đo ra trên sàn thì sàn giữ nguyên; sàn không tự nâng.
11. **Người dùng chốt: `src/FE/vitest.config.ts` vào khối `core-paths`** của [`kien-truc-core-module.md`](../kien-truc-core-module.md) §10. Hạ `SAN_NHANH` là nới luật F15 của Core, cùng lý lẽ với ngưỡng T3 phía BE nằm trong `src/BE/Tests/`; `src/FE/karma.conf.js` hôm nay nằm ngoài khối, nên hạ sàn ở đó không đòi một lượt `core-reviewer`.

### Quyết định con 1 — Cấu hình

| Tệp | Nội dung |
| --- | --- |
| `src/FE/angular.json`, target `test` | `builder` `@angular/build:unit-test`. `options`: `runner` `vitest`; `buildTarget` `fe:build:test`; `tsConfig` `tsconfig.spec.json`; `runnerConfig` `vitest.config.ts`; `browsers` `["ChromiumHeadless"]` — builder chuẩn hoá thành `chromium` chạy headless (`browser-provider.js`, chuỗi `normalizeBrowserName`); `browserViewport` bằng khung nhìn đo dưới Karma ở bước 1a. Bỏ `karmaConfig`, `styles`, `assets`, `stylePreprocessorOptions`, `inlineStyleLanguage` khỏi target — builder lấy các khoá đó từ target `build`, cùng giá trị |
| `src/FE/angular.json`, `build.configurations` | Thêm cấu hình `test` **không có `fileReplacements`**, để spec tiếp tục thấy `environment.ts` như dưới Karma. Builder tự tắt tối ưu, tự bật source map |
| `src/FE/tsconfig.spec.json` | `types` `["vitest/globals"]`, như NXT |
| `src/FE/vitest.config.ts` | `test.restoreMocks: true` — gỡ spy trước mỗi ca, thay cho việc Jasmine gỡ sau mỗi ca. `test.sequence.shuffle: true` — giữ thứ tự ngẫu nhiên Jasmine đang chạy. `test.coverage.reporter` `html` và `text-summary`, như `karma.conf.js`. Ngưỡng F15: *Quyết định con 3*. **Không khai gì khác** — không `include`, `exclude`, `environment`, `setupFiles`, `projects`; không đổi `include`, `exclude` của coverage |
| `src/FE/package.json`, script `test` | Giữ `ng test`. Bước 1f gặp `failed to find the runner` thì thêm `src/FE/tools/chay-test.mjs` theo cách của `tools/test/unit.mjs` bên NXT, script `test` gọi tệp đó; CI vẫn gọi `npx ng test` |

Không `setupFiles`, không `providersFile`: cần một stub hay polyfill dùng chung thì đó là trạng thái ẩn dùng chung — dừng, chuyển `architect`.

### Quyết định con 2 — Gói và phiên bản

- Ba gói thêm vào `devDependencies`, ghim chính xác, không `^` hay `~` (ADR-0028 quyết định 4), **cùng một số phiên bản**. Số đó nằm trong dải `peerDependencies.vitest` của `@angular/build` đang ghim và cùng bản lớn với `vitest` của NXT; lấy bản mới nhất thoả hai điều kiện lúc cài, như [ADR-0117](0117-luoi-giao-dien-playwright-do-dom-theo-spec-design-axe-aa-api-gia-anh-chi-tham-khao.md) QC1. Tài liệu không chép số; đọc bằng `npm ls`.
- Không thêm `jsdom`, `happy-dom` — không dùng DOM giả. Không thêm `@vitest/browser` — gói nhà cung cấp kéo theo, cùng số. Không thêm `playwright` — `@playwright/test` đã kéo theo với số ghim chính xác, nên unit test và lưới giao diện dùng chung một bản Chromium.
- Gỡ bảy gói ở quyết định 5.

### Quyết định con 3 — Sàn F15 và canary

- `src/FE/vitest.config.ts` khai `const SAN_NHANH` với đúng các khoá và giá trị của hằng cùng tên trong `src/FE/karma.conf.js` ở commit gốc của đợt. Ngưỡng là `branches` cho glob `src/app/<tầng>/**`, không `perFile` — tổng tệp mỗi tầng, như [`06-testing-strategy.md`](../wiki-core/fe/06-testing-strategy.md) §4. Không ngưỡng toàn cục.
- **Canary**, chạy lúc dời sàn và sau mỗi lần nâng `@angular/build` hay `vitest`: lần lượt đặt sàn của từng tầng bằng `100`, chạy `npx ng test --watch=false --coverage`. PASS khi lệnh thoát khác 0 **và** log có dòng chứa `"src/app/<tầng>/**" threshold`. Glob khớp rỗng tính ra 100% nên vẫn xanh ở sàn 100 — canary bắt đúng ca đó. Hoàn nguyên sau mỗi lần. Chạy trên máy dev Windows; glob khớp trên một hệ điều hành mà không khớp trên hệ kia thì dừng, báo.
- Chạy đủ bộ mà một tầng dưới sàn: không đổi `include`, `exclude` của coverage. Lệnh 2–4 của *Tiêu chí xong* PASS thì đặt lại sàn của tầng đó theo quyết định 10, ghi số đo, phép tính và tầng vào báo cáo; chưa PASS thì dừng, báo.

### Quyết định con 4 — Bảng đổi API

| Jasmine | Vitest | Ghi chú |
| --- | --- | --- |
| `spyOn(o, 'm')` không kèm `.and` | `vi.spyOn(o, 'm').mockReturnValue(undefined as never)` | Giữ hành vi chặn của Jasmine; `as never` chỉ để qua kiểu |
| `spyOn(o, 'm').and.callThrough()` | `vi.spyOn(o, 'm')` | Chỉ ở hàng này `vi.spyOn` đứng trơn |
| `.and.returnValue(v)` | `.mockReturnValue(v)` | |
| `.and.returnValues(a, b)` | `.mockReturnValueOnce(a).mockReturnValueOnce(b)` | Trên spy từ `vi.spyOn`, nối sau `.mockReturnValue(undefined as never)`: hết giá trị thì Jasmine trả `undefined`, còn `vi.spyOn` quay về hàm thật |
| `.and.callFake(f)` | `.mockImplementation(f)` | |
| `.and.resolveTo(v)` | `.mockResolvedValue(v)` | |
| `.and.throwError('x')` · `.and.throwError(e)` | `.mockImplementation(() => { throw new Error('x'); })` · `.mockImplementation(() => { throw e; })` | Jasmine bọc chuỗi thành `Error` |
| `.and.stub()` | `.mockReturnValue(undefined as never)` | |
| `spyOnProperty(o, 'p')` | `vi.spyOn(o, 'p', 'get')` | Kèm `.mockReturnValue` theo các hàng trên |
| `jasmine.createSpy()` | `vi.fn()` | Kèm `.and.…` thì đổi theo các hàng trên |
| `jasmine.createSpyObj('T', ['a', 'b'])` | `{ a: vi.fn(), b: vi.fn() }` | Dạng `{ a: v }` thành `{ a: vi.fn().mockReturnValue(v) }`; tham số thứ ba thành thuộc tính thường |
| Kiểu `jasmine.Spy`, `jasmine.SpyObj<T>` | `Mock`, `MockInstance`, `Mocked<Pick<T, 'a' \| 'b'>>` — `import type` từ `vitest` | Lỗi kiểu sửa bằng tham số kiểu của `vi.fn<…>()` hay một lần ép `as unknown as T` ở chỗ tiêm; không dùng `any` |
| `spy.calls.count()` | `spy.mock.calls.length` | |
| `spy.calls.argsFor(i)` · `spy.calls.first().args` | `spy.mock.calls[i]` · `spy.mock.calls[0]` | |
| `spy.calls.allArgs()` | `spy.mock.calls` | |
| `spy.calls.mostRecent().args` | `spy.mock.lastCall` | `.returnValue` thành `spy.mock.results.at(-1)?.value` |
| `spy.calls.reset()` | `spy.mockClear()` | Xoá lịch sử, giữ hiện thực — như Jasmine |
| `toBeTrue()` · `toBeFalse()` | `toBe(true)` · `toBe(false)` | 🛑 Không `toBeTruthy`, `toBeFalsy` |
| `toEqual(x)` | `toStrictEqual(x)` | Hai chỗ đã biết `toStrictEqual` chặt hơn Jasmine: mảng thưa và object không prototype. Đỏ vì một trong hai thì dùng `toEqual` ở khẳng định đó, kèm chú thích `// toEqual: <lý do>` ngay trên câu lệnh; đỏ vì lý do khác thì theo luật 4 dưới bảng |
| `toContain(x)`, `x` là object hay mảng | `toContainEqual(x)` | Chuỗi, số, phần tử DOM, `classList`: giữ `toContain` |
| `toHaveBeenCalledOnceWith(…)` | `toHaveBeenCalledExactlyOnceWith(…)` | 🛑 Không thay bằng `toHaveBeenCalledWith` — mất vế *đúng một lần* |
| `toHaveBeenCalledWith`, `toHaveBeenCalledTimes`, `toBe`, `toBeNull`, `toBeCloseTo`, … | Giữ tên | `toBeCloseTo` của Vitest chặt hơn ở đúng biên; đỏ ở biên thì báo, không bớt số chữ số |
| `toThrowError(/re/)` | `toThrow(/re/)` | |
| `toThrowMatching(f)` | Bắt lỗi bằng `try`/`catch` vào một biến, `expect(loi).toBeDefined()`, rồi khẳng định đúng từng điều `f` kiểm | 🛑 Không truyền hàm vào `toThrow` — Vitest hiểu hàm là lớp lỗi và so `instanceof` |
| `expect(x).withContext(m).toBe(y)` | `expect(x, m).toBe(y)` | |
| `await expectAsync(p).toBeRejectedWithError(E, /re/)` | `await expect(p).rejects.toBeInstanceOf(E)` rồi `await expect(p).rejects.toThrow(/re/)` | Giữ cả hai vế; `p` gán một lần vào hằng |
| `jasmine.any(T)`, `jasmine.objectContaining(o)`, `jasmine.anything()`, … | `expect.any(T)`, `expect.objectContaining(o)`, `expect.anything()`, … | |
| `jasmine.clock().install()` | `vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] })` | 🛑 Không gọi `vi.useFakeTimers()` không tham số |
| `jasmine.clock().mockDate(d)` | Thêm `'Date'` vào `toFake` ở hàng trên, rồi `vi.setSystemTime(d)` | |
| `jasmine.clock().tick(ms)` | `vi.advanceTimersByTime(ms)` | |
| `jasmine.clock().uninstall()` | `vi.useRealTimers()` | Giữ ở `afterEach` |
| `it('…', (done) => …)` | `it('…', async () => …)` với `firstValueFrom`, `lastValueFrom` | Tạo promise trước, gọi `flush` của `HttpTestingController` sau, rồi mới `await` |
| `fail('…')` trong callback | Ghi kết quả vào biến trong callback, khẳng định sau khi luồng xong; hoặc `await expect(promise).rejects…`, `.resolves…` | 🛑 Không `throw` trong `next`, `error` của `subscribe` |
| `pending('…')` | Ca nhận tham số ngữ cảnh: `ctx.skip('…')`, giữ nguyên điều kiện | Chỉ thay cho `pending` đã có |

**Năm luật giữ độ chặt** — áp cho mọi tệp đổi trong đợt:

1. Mỗi `it(` giữ là một `it(`, giữ nguyên tên ca và tệp chứa nó. Không `it.each`, không tách, không gộp.
2. Mỗi khẳng định giữ, cùng giá trị mong đợi. Số `expect(` của một tệp sau khi đổi không ít hơn số `expect(` cộng `expectAsync(` trước khi đổi.
3. Không `it.skip`, `it.only`, `it.todo`, `it.fails`, `describe.skip`, `describe.only`, `fit`, `xit`, `fdescribe`, `xdescribe`. Không `vi.mock` — builder chặn nó với import tương đối; thay phụ thuộc qua `TestBed`.
4. Không sửa mã sản phẩm, cấu hình, hay tệp ngoài phạm vi được giao. Spec đỏ sau khi đổi mà bảng không giải thích được thì dừng, báo phiên chính tên ca và thông báo lỗi; không đoán cách sửa.
5. Cần một stub, polyfill hay tệp `setupFiles` dùng chung thì dừng, chuyển `architect`.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Qua bước trung gian: builder `unit-test` với `runner: "karma"`, rồi mới đổi runner

Đây là phương án ADR-0126 nêu tên.

**Được:** đổi builder — bản dựng, tệp môi trường, style toàn cục, tệp tĩnh — tách khỏi đổi bộ chạy và API. Mỗi lần đỏ quy về một nhóm.

**Mất:** một lượt cấu hình viết cho Karma rồi bỏ. Reporter `coverage-floor` phải chạy dưới runner Karma của builder mới — chưa thử, và cách builder đó nạp `karmaConfig` chưa đọc. Cả đợt chạy thêm một vòng đủ bộ trên một bộ chạy đã deprecated.

**Vì sao loại:** cái được của A lấy được rẻ hơn bằng bước 1 của *Việc thi công*. Bước đó đổi builder rồi chạy năm spec mẫu — mỗi spec phủ một rủi ro môi trường — trước khi ba lượt song song đổi API.

### Phương án B — DOM giả cho phần lớn spec, Chromium chỉ cho spec đo bố cục

Đây là phương án gần NXT nhất.

**Được:** spec NXT chạy đúng môi trường nó được viết. DOM giả khởi động nhanh hơn trình duyệt — chưa đo trên bộ spec này. Spec không đo bố cục không phụ thuộc Playwright.

**Mất:**

- Builder không trộn hai môi trường trong một lượt, nên phải hai target: hai lệnh ở máy dev và ở CI.
- Sàn F15 tính trên tổng tầng, mà coverage sinh ra hai lần, mỗi lần một phần spec. Hoặc gộp hai báo cáo bằng một script riêng, hoặc chỉ tính trên lượt DOM giả — tầng mất phần coverage của spec đo bố cục, trong khi giá trị sàn đặt theo số đo gồm cả phần đó.
- Tệp trộn ca đo bố cục với ca thường phải tách đôi; mỗi lần tách là một chỗ ca có thể rơi.
- Spec dựa vào trình duyệt thật ngoài nhóm đo bố cục — bảng *Đo* — cần stub `matchMedia` và một cách phục vụ tệp tĩnh. Drawer gỡ lớp phủ bằng `animationend`, mà DOM giả không bắn. Stub toàn cục là trạng thái ẩn dùng chung, và là thứ khẳng định thay cho trình duyệt.

**Vì sao loại:** nó đổi môi trường của bộ spec đang có để giữ môi trường của bộ spec chưa tới. Quyết định 8 giữ đường sang B: spec không dùng API riêng của browser mode, nên tách target về sau không phải viết lại spec. Xem *Điều kiện xét lại* 1, 2.

### Phương án C — Mọi spec chạy DOM giả, spec đo bố cục viết lại bằng giá trị giả

**Được:** một target, unit test không phụ thuộc Playwright, gần NXT nhất.

**Mất:** spec theo [ADR-0123](0123-chuyen-dong-component-primeng-di-bang-token-qua-css-go-hang-ms-f37-het-ap-dung.md) quyết định 5 đọc giá trị CSS đã tính để bắt thời lượng viết cứng. Giả giá trị thì spec khẳng định lại chính giá trị nó giả — loại test §5 của [`06-testing-strategy.md`](../wiki-core/fe/06-testing-strategy.md) cấm.

**Vì sao loại:** làm yếu khẳng định, trái quyết định 6.

### Phương án D — Sàn F15 bằng script Node đọc báo cáo coverage sau lượt chạy

**Được:** giữ nhánh *tầng 0 nhánh là đỏ* bằng mã; không phụ thuộc cách builder gộp tệp cấu hình Vitest; dùng được cho cả hai lượt của phương án B.

**Mất:** một tệp mã tự viết, và một lệnh thứ hai sau `ng test --coverage`. Dev chạy `ng test --coverage` mà quên lệnh thứ hai thì không thấy sàn.

**Vì sao loại:** Vitest có sẵn ngưỡng theo glob, và builder gộp ngưỡng từ tệp cấu hình; canary sàn 100 thay cho nhánh 0 nhánh. D là phương án dự phòng khi canary đỏ sau một lần nâng, hay khi chọn B.

### Phương án E — Sàn F15 bằng `coverageThresholds` của builder trong `angular.json`

**Được:** không cần tệp cấu hình Vitest.

**Vì sao loại:** builder chỉ nhận ngưỡng toàn cục hay từng tệp; F15 là ngưỡng theo tầng.

### Phương án F — Giữ Karma tới khi đợt NXT chạm tới, đổi test NXT sang Jasmine lúc chép

**Được:** hôm nay không đổi gì.

**Mất:** mỗi component NXT chép sang kéo theo một lần dịch ngược Vitest sang Jasmine, gặp tám chỗ khác nghĩa ở chiều ngược lại. Spec NXT sống hai bản. Bộ chạy deprecated sống lâu thêm.

**Vì sao loại:** người dùng đã chốt chuyển ngay; F biến một lần chuyển thành một việc lặp theo từng component.

### Phương án G — Đổi bằng tìm-thay: `spyOn` thành `vi.spyOn`, `toEqual` giữ tên, `jasmine.clock()` thành `vi.useFakeTimers()`

Đây là phương án đơn giản nhất cho người chuyển.

**Được:** nhanh; ba lượt song song gần như không phải đọc từng ca.

**Mất:** đúng tám chỗ ở bảng *cùng tên mà khác nghĩa* — spy gọi hàm thật, `toEqual` bỏ qua khoá `undefined`, đồng hồ giả chặn bộ lập lịch zoneless. Phần lớn vẫn xanh, và đó là chỗ nguy: khẳng định yếu đi mà không ai thấy.

**Vì sao loại:** trái quyết định 6.

### Phương án H — Nhà cung cấp `webdriverio` hoặc `preview`

**Vì sao loại:** `webdriverio` là một chồng phụ thuộc mới với trình điều khiển trình duyệt riêng, trong khi repo đã ghim Playwright cho lưới giao diện. `preview` chỉ chạy có cửa sổ — `browser-provider.js`, chuỗi `Preview mode only supports headed execution` — nên không chạy được ở CI.

### Phương án I — Chạy Vitest trực tiếp hay qua plugin bên thứ ba, không qua builder

**Vì sao loại:** builder là đường Angular hỗ trợ, và là đường NXT dùng. Chạy ngoài builder là một cấu hình test tự chế — đúng lý do §7 của [`06-testing-strategy.md`](../wiki-core/fe/06-testing-strategy.md) đưa ra để chọn bộ chạy đi kèm framework.

## Hệ quả

### Tích cực

- Bộ chạy không còn là bản deprecated; mốc *trước Angular 22* của ADR-0126 xong sớm.
- Spec NXT chạy cùng builder, cùng bộ chạy, cùng kiểu toàn cục, cùng API `vi`; chỉ khác môi trường DOM.
- Bộ spec hiện có chạy cùng loại môi trường như dưới Karma — Chromium thật, style toàn cục, tệp tĩnh, thứ tự ngẫu nhiên. Một ca đỏ trong đợt quy về cách đổi API, không về môi trường.
- Một target, một lệnh; sàn F15 giữ nghĩa *tổng nhánh mỗi tầng trên toàn bộ spec*.
- Unit test và lưới giao diện dùng chung một bản Chromium ghim.
- Bớt mã cấu hình test tự viết: reporter Karma bỏ, thay bằng tuỳ chọn có sẵn của Vitest.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Unit test phụ thuộc Playwright** | `ng test` cần Chromium của Playwright đã cài, trên máy dev và CI. Nâng `@playwright/test` là đổi trình duyệt của cả unit test lẫn lưới. CI thêm một bước cài, thời gian chưa đo |
| **Có thể chậm hơn DOM giả — chưa đo** | Không có số nào so với Karma hay với DOM giả. Bước 1a và bước 3 ghi thời gian chạy vào báo cáo |
| **Spec NXT chạy ở môi trường khác chỗ nó được viết** | Chưa chạy spec NXT nào trong Chromium. Spec dựa vào việc DOM giả *không* có bố cục — kích thước 0 ở chỗ không giả `getBoundingClientRect` — có thể đổi kết quả |
| **Nhánh *tầng 0 nhánh là đỏ* rời khỏi mã** | Glob khớp rỗng thì xanh. Canary sàn 100 bắt ca đó lúc dời và sau mỗi lần nâng, nhưng là bước chạy tay, không cổng: một lần sửa glob giữa hai lần chạy canary lọt qua |
| **Số đo V8 khác số đo istanbul** | Giá trị sàn đặt theo số Karma đo. Cùng một bộ ca, một tầng có thể đo ra dưới sàn mà không ca nào yếu đi; quyết định 10 hạ sàn tầng đó theo số đo mới mà không có lượt xét riêng của người dùng. Phép đối chiếu từng tệp chỉ đếm `it(` và `expect(`, nên một khẳng định bị nới mà vẫn giữ số lời gọi lọt qua nó — và lọt luôn vào sàn mới |
| **`vitest.config.ts` trong `core-paths`** | Mọi lần sửa tệp — cả `restoreMocks`, reporter, không riêng sàn — đòi một lượt `core-reviewer` |
| **Tệp cấu hình Vitest nằm ngoài phần Angular cam kết** | Builder đã bỏ `test.projects`, `test.include` của tệp này; một bản sau có thể đổi cách gộp ngưỡng. Canary F15 phải chạy lại sau mỗi lần nâng `@angular/build` |
| **Hai cách so sánh sống cạnh nhau** | Spec đổi từ Jasmine dùng `toStrictEqual`, spec NXT dùng `toEqual`. Đối số của `toHaveBeenCalledWith` so lỏng như `toEqual` — một khoá `undefined` thừa không còn bị bắt ở đó |
| **`restoreMocks` và `sequence.shuffle` áp cả cho spec NXT** | NXT chạy không có hai tuỳ chọn này. Spec NXT tạo spy ngoài hook, hay phụ thuộc thứ tự, sẽ đỏ bên này |
| **Ba lượt song song chung một cây** | Hai lượt chạy `ng test` cùng lúc có thể giành cổng của máy chủ Vitest hay bộ đệm `.angular` — chưa đo |
| **`main` đỏ nếu commit giữa đợt** | Từ bước 1 tới hết bước 2, `ng test` đủ bộ đỏ |
| **Rút lui hết rẻ khi spec NXT đầu tiên vào** | Sau mốc đó, quay về Karma là dịch ngược spec NXT |

### Rút lui nếu sai

**Dấu hiệu sai:**

- `ng test` đủ bộ chậm hơn hẳn Karma trên cùng máy — số ghi ở bước 1a và bước 3.
- Spec NXT đầu tiên chép sang phải sửa vì khác biệt giữa Chromium và DOM giả.
- Canary F15 xanh ở sàn 100.
- Ca đỏ ngắt quãng, chạy lại thì xanh.

**Quy trình:**

1. **Trước khi người dùng commit đợt:** người dùng bỏ thay đổi trong cây làm việc. Không dữ liệu nào sinh ra, không migration.
2. **Sau khi commit, trước khi tệp NXT đầu tiên vào:** người dùng hoàn các commit của đợt — gói Karma, `karma.conf.js`, spec Jasmine về nguyên trạng. Builder Karma còn trong `@angular/build` bản 21 (thư mục `src/builders/karma/` của gói). Viết ADR mới sửa một phần ADR này.
3. **Bộ chạy đúng, môi trường DOM sai:** thêm target DOM giả cho tập spec không đo bố cục — phương án B. Spec không phải viết lại nhờ quyết định 8; sàn F15 chuyển sang phương án D. ADR mới sửa một phần quyết định 2 và 3.
4. **Canary F15 xanh ở sàn 100:** sửa glob cho khớp; không sửa được thì phương án D.
5. **Thứ tự ngẫu nhiên làm ca đỏ ngắt quãng:** sửa sự phụ thuộc giữa các ca — lỗi đó thuộc spec. Không tắt `shuffle`.

### Điều kiện xét lại

1. **Thời gian chạy `ng test` thành vấn đề người dùng nêu ra** → xét phương án B.
2. **Spec NXT phải sửa vì môi trường** → xét một target DOM giả riêng cho nhóm spec gốc NXT.
3. **Canary F15 đỏ sau một lần nâng** → phương án D.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | Karma đã deprecated (ADR-0126 đo); test NXT viết bằng Vitest và đợt NXT chép chúng sang; ADR-0126 đặt mốc trước Angular 22. Đã đo: cấu hình NXT, cách builder chia môi trường và gộp ngưỡng, tám chỗ khác nghĩa. **Chưa đo:** thời gian chạy browser mode trên bộ spec này; spec NXT có chạy nguyên văn trong Chromium không; số đo coverage V8 so với sàn |
| 2 | Phương án đơn giản hơn, vì sao không đủ | G (tìm-thay) làm yếu khẳng định mà không ai thấy. F (giữ Karma) biến một lần chuyển thành việc lặp. A (bước trung gian) lấy được cái được của nó rẻ hơn bằng bước 1 |
| 3 | Chi phí vận hành thêm | Ba gói Vitest nâng cùng số, trong dải của `@angular/build`; Chromium của Playwright thành điều kiện chạy unit test; canary F15 sau mỗi lần nâng; một tệp cấu hình mà Angular không cam kết nội dung |
| 4 | Ai bảo trì | `frontend-expert`: builder, gói, `vitest.config.ts` trừ ngưỡng. `test-engineer`: ngưỡng F15, canary, bước CI. Người nâng Angular: dải `vitest` và canary F15 |
| 5 | Rút lui thế nào | Mục *Rút lui nếu sai*, năm trường hợp; rẻ tới khi spec NXT đầu tiên vào `src/FE` |
| 6 | Có buộc Core biết nghiệp vụ không | Không. Đây là toolchain; spec đổi cú pháp, giữ nội dung |

## ADR cũ — phần nào còn hiệu lực

| ADR | Quan hệ | Còn hiệu lực |
| --- | --- | --- |
| [0028](0028-toolchain-fe-va-ke-hoach-nang-cap.md) | Hết hoãn | Quyết định 1–4, 6–8 nguyên vẹn. Quyết định 5: vế *chuyển sang Vitest* áp dụng trở lại, ở đợt riêng sau đợt nâng 21 như ADR-0126 đã ghi; vế *Karma + Jasmine, ChromeHeadless* là bộ chạy tới khi đợt này đạt *Tiêu chí xong* |
| [0126](0126-hoan-chuyen-vitest-sang-pr-rieng-ngay-sau-pr-nang-angular-21-muon-nhat-truoc-angular-22.md) | Bổ sung | Nguyên vẹn. ADR này chốt bốn điểm quyết định 2 của ADR-0126 giao lại. *PR riêng* thành *đợt commit riêng trên `main`* vì A25 tạm dừng vế pull request, không vì ADR này |
| [0123](0123-chuyen-dong-component-primeng-di-bang-token-qua-css-go-hang-ms-f37-het-ap-dung.md) quyết định 5 · [0124](0124-go-nua-provider-hoat-anh-giam-chuyen-dong-dua-vao-css-toan-cuc-va-safe-f39-het-ap-dung.md) quyết định 3 | Không đổi | Spec đọc giá trị CSS đã tính chạy trong Chromium, `styles.scss` nạp qua target `build`. TestBed do builder dựng không cấp provider hoạt ảnh nào, nên phép thử động của ADR-0124 giữ nghĩa |
| [0117](0117-luoi-giao-dien-playwright-do-dom-theo-spec-design-axe-aa-api-gia-anh-chi-tham-khao.md) | Không đổi | Lưới giao diện vẫn chạy Playwright riêng; hai bên chỉ dùng chung bản Chromium |

## Việc thi công

**Bước 0 — `architect`, đã làm cùng lượt viết ADR này:** dòng trạng thái của ADR-0028 và ADR-0126; §7 và hàng *Vitest* ở §10 của [`06-testing-strategy.md`](../wiki-core/fe/06-testing-strategy.md); dòng ở [`muc-luc.md`](muc-luc.md); `src/FE/vitest.config.ts` vào khối `core-paths` cùng hàng nguồn ở [`kien-truc-core-module.md`](../kien-truc-core-module.md) §10 (quyết định 11).

**Bước 1 — `frontend-expert`, một lượt, chạy một mình:**

- **1a. Ghi gốc**, trên cây chưa sửa — `git status --short src/FE` phải rỗng. Ghi `git rev-parse HEAD` làm commit gốc `GOC`. Chạy `npx ng test --watch=false --browsers=ChromeHeadless`; ghi tổng ca, số ca bỏ qua và thời gian Karma báo. Đo khung nhìn mà spec thấy dưới Karma bằng một spec tạm in `innerWidth` và `innerHeight`, rồi xoá spec tạm. Các số chỉ vào báo cáo, không vào `docs/` ([`CLAUDE.md`](../../.claude/CLAUDE.md) §6).
- **1b. Gói** theo *Quyết định con 2*, rồi `npm install`.
- **1c. Cấu hình** theo *Quyết định con 1*, chưa có ngưỡng F15. Không xoá `karma.conf.js` — bước 3 cần đọc `SAN_NHANH` trong đó.
- **1d. Đổi năm spec mẫu** theo *Quyết định con 4*. Mỗi spec chạy `npx ng test --watch=false --include=<đường dẫn tính từ src/FE>` phải xanh:

  | Spec mẫu | Phủ rủi ro môi trường nào |
  | --- | --- |
  | `src/FE/src/app/app.config.spec.ts` | Tệp môi trường — cấu hình `build:test` |
  | `src/FE/src/app/core/theme/prime-z-index.spec.ts` | Style toàn cục nạp qua target `build` |
  | `src/FE/src/app/shared/forms/khoa-dich-validator.spec.ts` | Tệp tĩnh dưới `public/` phục vụ qua máy chủ test |
  | `src/FE/src/app/core/observability/client-error-reporter.spec.ts` | `jasmine.clock` có `mockDate` đổi sang `vi.useFakeTimers` khai `toFake` |
  | `src/FE/src/app/shared/ui/dialog/dialog.component.spec.ts` | Giá trị CSS đã tính theo ADR-0123; `pending` đổi sang `ctx.skip` |

- **1e.** Log có dòng `Running tests with seed` — thứ tự ngẫu nhiên đang bật.
- **1f.** Chạy lệnh ở 1d từ thư mục mang chữ ổ đĩa thường (`d:\…`). Gặp `failed to find the runner` thì thêm `src/FE/tools/chay-test.mjs` theo *Quyết định con 1*.
- **1g.** `bash scripts/dev-config-check.sh`, ở gốc repo, xanh — script đó đọc khối `serve` của `angular.json`.

**Bước 2 — ba `frontend-expert` chạy song song, sau bước 1:**

| Lượt | Phạm vi |
| --- | --- |
| `shared` | Mọi `*.spec.ts` dưới `src/FE/src/app/shared/`, trừ hai spec mẫu ở đó |
| `core` | Mọi `*.spec.ts` dưới `src/FE/src/app/core/`, trừ hai spec mẫu ở đó |
| `platform` | Mọi `*.spec.ts` dưới `src/FE/src/app/platform/`, cùng `src/FE/src/app/app.routes.spec.ts` và `src/FE/src/app/app.spec.ts` |

Mỗi lượt: đổi theo *Quyết định con 4* và năm luật giữ độ chặt; `npx ng test --watch=false --include=src/app/<thư mục>` xanh; lệnh 2, 3, 4 của *Tiêu chí xong* PASS trên phạm vi của mình. Chỉ sửa tệp trong phạm vi. Lỗi khởi động không thuộc spec — cổng bận, khoá tệp bộ đệm — thì chạy lại sau; không sửa cấu hình để né.

**Bước 3 — `test-engineer`, sau khi ba lượt bước 2 xong và `npx ng test --watch=false` đủ bộ xanh:**

- Dời sàn theo *Quyết định con 3*, xoá `src/FE/karma.conf.js`, chạy canary. Tầng nào đo ra dưới sàn thì đặt lại theo quyết định 10, chỉ trong `SAN_NHANH`; báo cáo ghi tầng, số đo V8, phép tính — `test-engineer` không ghi `docs/`.
- `npx ng test --watch=false --coverage` xanh; ghi thời gian chạy vào báo cáo.
- `.github/workflows/docs-gate.yml`, job `frontend-gate`: thêm bước `2b. Chromium của Playwright cho ng test` chạy `npx playwright install --with-deps chromium`, đặt giữa bước `2. ng lint` và bước `3`. Bước `3` chạy `npx ng test --watch=false`. Bước `3b` đổi tên thành `3b. ng test --coverage — sàn coverage nhánh theo tầng`, chạy `npx ng test --watch=false --coverage`. Hai bước `3`, `3b` khai `env` với `CHROME_BIN` rỗng — ảnh máy chạy của GitHub có thể khai biến này (chưa đối chiếu), và khai rỗng thì đúng trong cả hai trường hợp. Chú thích trên bước `3b` trỏ `src/FE/vitest.config.ts`, hằng `SAN_NHANH`.
- Không sửa `scripts/fe-gate.sh`, `scripts/tests/`.

**Bước 4 — `architect`, sau bước 3:** tài liệu theo code mới — [`06-testing-strategy.md`](../wiki-core/fe/06-testing-strategy.md) §4, §7, §10; [`05-gate.md`](../wiki-core/fe/trien-khai/05-gate.md) §5 (bước `2b`, `3`, `3b`; bước `5b` gộp vào `2b`); dòng F15 ở [`RULES-FE.md`](../RULES-FE.md) — ô *Ép bằng gì* và ô trạng thái — cùng các dòng còn nhắc Karma; một dòng luật mới ở cùng tệp cho quyết định 8 — spec không import `vitest/browser` — ô *Ép bằng gì* ghi `core-reviewer` canh, chưa có cổng ([ADR-0114](0114-bo-so-no-luat-ve-rules-viec-ton-sang-issues-review-khong-sinh-viec-stop-chan-review-mot-lan-go-nhanh-chua-co-src.md)); mọi tệp lệnh 9 của *Tiêu chí xong* in ra. Bước 3 có đặt lại sàn thì thêm một dòng ở [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md), lấy từ báo cáo bước 3: tầng nào, phép §4 trên số đo V8, căn cứ quyết định 10 — không chép giá trị, trỏ hằng `SAN_NHANH`. Tệp dưới `docs/Design/` thuộc `design-expert`.

Spec dưới `core/`, `shared/`, `platform/` nằm trong khối `core-paths` của [`kien-truc-core-module.md`](../kien-truc-core-module.md) §10, nên mỗi lượt bước 1–3 kết thúc báo cáo bằng dòng `CẦN CORE-REVIEW: FE` ([`CLAUDE.md`](../../.claude/CLAUDE.md) §8).

**Commit** là việc người dùng, chốt ngày 2026-11-09: commit sau bước 3, khi `ng test` đủ bộ xanh. Từ bước 1 tới hết bước 2 không commit — `ng test` đủ bộ đỏ, và CI trên `main` sẽ đỏ theo.

## Tiêu chí xong

Lệnh chạy trong `src/FE` trừ khi ghi khác; `GOC` là commit ghi ở bước 1a.

**1.** `npx ng test --watch=false` thoát 0. Tổng ca Vitest báo — đã qua cộng bỏ qua — bằng tổng ca Karma ghi ở bước 1a. Log có `Running tests with seed`.

**2.** Không tệp spec nào mất ca hay mất khẳng định. Chạy ở gốc repo; PASS khi không in dòng nào:

```bash
dem_it()     { grep -oE '(^|[^A-Za-z0-9_.$])(it|fit|xit)\(' | wc -l; }
dem_expect() { grep -oE '(^|[^A-Za-z0-9_.$])expect(Async)?\(' | wc -l; }
git ls-tree -r --name-only "$GOC" -- src/FE/src | grep '\.spec\.ts$' | while read -r f; do
  if [ ! -f "$f" ]; then echo "$f: mất tệp"; continue; fi
  a=$(git show "$GOC:$f" | dem_it);     b=$(dem_it < "$f")
  [ "$a" -eq "$b" ] || echo "$f: it( trước $a, sau $b"
  a=$(git show "$GOC:$f" | dem_expect); b=$(dem_expect < "$f")
  [ "$b" -ge "$a" ] || echo "$f: expect( trước $a, sau $b"
done
# Tệp spec mới sinh ra trong đợt — phải rỗng, vì không tách tệp
comm -13 <(git ls-tree -r --name-only "$GOC" -- src/FE/src | grep '\.spec\.ts$' | sort) \
         <(find src/FE/src -name '*.spec.ts' | sort)
```

**3.** Không còn API Jasmine, không ca bị bỏ qua hay chạy riêng, không đồng hồ giả trơn, không API browser mode. PASS khi không in dòng nào:

```bash
grep -rnE 'jasmine\.|(^|[^A-Za-z0-9_.])(spyOn|spyOnProperty|expectAsync|pending|fail|fit|xit|fdescribe|xdescribe|fakeAsync|waitForAsync)\(|\.withContext\(|\.toBe(True|False)\(|\.toHaveBeenCalledOnceWith\(|\.toThrowMatching\(|\.toBeRejectedWith(Error)?\(|\.and\.[A-Za-z]+\(|\.calls\.(count|argsFor|allArgs|mostRecent|first|reset|any|all)\(|\(done\) *=>|\b(it|describe|test)\.(skip|only|todo|fails)\(|\bvi\.useFakeTimers\(\)|\bvi\.mock\(|from .vitest/browser.' src --include='*.spec.ts'
```

**4.** Mỗi `toEqual` còn lại mang lý do. PASS khi hai số bằng nhau:

```bash
grep -ro '\.toEqual(' src --include='*.spec.ts' | wc -l
grep -ro '// toEqual:' src --include='*.spec.ts' | wc -l
```

**5.** Gói và cấu hình:

```bash
npm ls vitest @vitest/browser @vitest/browser-playwright @vitest/coverage-v8   # PASS: một số phiên bản duy nhất cho cả bốn
npm ls playwright @playwright/test                                            # PASS: một số duy nhất
npm ls karma jasmine-core @types/jasmine                                      # PASS: (empty)
grep -nE '"(vitest|@vitest/[a-z-]+)": "[~^]' package.json                     # PASS: không in gì
grep -n jasmine tsconfig.spec.json                                            # PASS: không in gì
test ! -e karma.conf.js && echo PASS
```

**6.** `npx ng test --watch=false --coverage` thoát 0; canary ở *Quyết định con 3* PASS với cả ba tầng.

**7.** `npx ng lint` thoát 0. Ở gốc repo: `bash scripts/fe-gate.sh` thoát 0; `bash scripts/dev-config-check.sh` thoát 0. Bước `4b` ở [`05-gate.md`](../wiki-core/fe/trien-khai/05-gate.md) §5 thoát 0.

**8.** CI, ở gốc repo: `grep -nE 'browsers=ChromeHeadless|code-coverage|karma' .github/workflows/docs-gate.yml` không in gì; `grep -n 'playwright install' .github/workflows/docs-gate.yml` in dòng của bước `2b`. Lượt CI đầu tiên sau commit: bước `2b`, `3`, `3b` xanh.

**9.** Tài liệu, ở gốc repo: `grep -rliE 'karma|jasmine|ChromeHeadless' docs .claude --include='*.md' | grep -vE '^docs/(adr|audit)/'`. Mỗi tệp in ra được đối chiếu ở bước 4; câu còn nhắc Karma chỉ được kể một sự kiện đã qua, kèm ngày.

## Liên quan

- [`0028-toolchain-fe-va-ke-hoach-nang-cap.md`](0028-toolchain-fe-va-ke-hoach-nang-cap.md) quyết định 5 — phần hoãn ADR này lật.
- [`0126-hoan-chuyen-vitest-sang-pr-rieng-ngay-sau-pr-nang-angular-21-muon-nhat-truoc-angular-22.md`](0126-hoan-chuyen-vitest-sang-pr-rieng-ngay-sau-pr-nang-angular-21-muon-nhat-truoc-angular-22.md) — ADR hoãn; quyết định 2 giao bốn điểm ADR này chốt.
- [`0117-luoi-giao-dien-playwright-do-dom-theo-spec-design-axe-aa-api-gia-anh-chi-tham-khao.md`](0117-luoi-giao-dien-playwright-do-dom-theo-spec-design-axe-aa-api-gia-anh-chi-tham-khao.md) QC1 — cách ghim gói, Chromium do Playwright cài.
- [`0123-chuyen-dong-component-primeng-di-bang-token-qua-css-go-hang-ms-f37-het-ap-dung.md`](0123-chuyen-dong-component-primeng-di-bang-token-qua-css-go-hang-ms-f37-het-ap-dung.md) quyết định 5 · [`0124-go-nua-provider-hoat-anh-giam-chuyen-dong-dua-vao-css-toan-cuc-va-safe-f39-het-ap-dung.md`](0124-go-nua-provider-hoat-anh-giam-chuyen-dong-dua-vao-css-toan-cuc-va-safe-f39-het-ap-dung.md) quyết định 3 — hai phép đo dựa vào `ng test`.
- [`../wiki-core/fe/06-testing-strategy.md`](../wiki-core/fe/06-testing-strategy.md) §4, §7, §10 — sàn coverage, bộ chạy test.
- [`../wiki-core/fe/trien-khai/05-gate.md`](../wiki-core/fe/trien-khai/05-gate.md) §5 — lệnh cổng FE.
- [`../RULES-FE.md`](../RULES-FE.md) — dòng F15.
