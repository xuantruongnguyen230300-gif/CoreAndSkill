---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0132 — Nền giao diện theo NXT cho lô gỡ PrimeNG: token ba tầng bằng custom property phẳng dưới `src/FE/src/styles/`, chỉ mật độ gọn, sáng tối qua `data-theme` sẵn có; giá trị chép từ bản sinh của commit NXT mốc; `@layer` khai một lần, gồm cả CSS toàn cục cũ; lớp nổi CDK ở top layer; Plus Jakarta Sans tự phục vụ; icon Tabler chép vào repo, gõ sai tên là lỗi biên dịch; một bộ dò giá trị viết cứng thay F6, F7

> **Trạng thái:** Đã chấp nhận (2026-11-10) · Sửa một phần bởi [ADR-0133](0133-css-component-doc-moi-token-ngu-nghia-khong-doc-nguyen-thuy-khong-doc-token-component-khac.md) (2026-11-10) · Sửa một phần bởi [ADR-0138](0138-token-tang-component-doc-kem-mac-dinh-tu-partial-canh-component-core-khong-gan-o-root-hay-host-siet-ngan-sach-initial.md) (2026-11-11) · Sửa một phần bởi [ADR-0139](0139-fiori-1-154-tren-nxt-chep-nguyen-ma-nxt-bang-cong-cu-tat-dinh-tep-sinh-cam-sua-tay-bo-do-hai-tang-so-nxt-va-fiori.md) (2026-11-11) · Sửa một phần bởi [ADR-0140](0140-fiori-horizon-nguyen-ban-quyet-ca-thi-giac-token-sinh-tu-tham-so-horizon-phong-72-icon-sap-tang-2-so-fiori-thanh-cong-chinh.md) (2026-11-11) · Sửa một phần bởi [ADR-0156](0156-repo-core-chi-giu-script-dung-database-core-go-tep-bu-du-lieu-database-tu-seed-cu-dung-lai.md) (2026-11-17)

## Bối cảnh

### Vì sao có ADR này

[ADR-0131](0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) gỡ PrimeNG trong một lô và giao phần nền — token, theme, font, icon — cho một ADR riêng, *bước 0.3*, phải được chấp nhận trước khi lô bắt đầu (quyết định 9, 16 của nó). Quyết định 16 đặt sáu ràng buộc: tiền tố token không trùng tên custom property nào dưới `src/FE/src/styles/`; không lớp bí danh từ token cũ sang thư viện; thứ tự `@layer` phải xử chiều ngược của quyết định 11; bộ icon thay mọi lớp `pi pi-*`; thang lớp chồng thay hằng của `prime-z-index.ts`; khối giảm chuyển động phủ component mới.

Bản thiết kế người dùng duyệt ngày 2026-11-09 (tệp ngoài repo) chốt hai điều cho phần này: **TK-D5** — sáng và tối, chỉ một mật độ gọn, người dùng tự phóng to trình duyệt; **TK-D10** — màu gốc là hạt giống cobalt và dải xám lạnh của NXT, bảng màu cũ bỏ. Mục 6 của bản thiết kế ghi các điểm còn lại là *đề xuất của người soạn, người dùng chưa xác nhận*: ba tầng, tiền tố riêng, chép giá trị đã sinh cộng một phép kiểm tương phản *nếu rẻ*, Plus Jakarta Sans, tập con Tabler, mặc định theme theo hệ điều hành. ADR này chốt những điểm không cần người dùng, và đưa bốn điểm là lựa chọn thật vào mục *Câu hỏi cho người dùng*.

### Người dùng chốt ngày 2026-11-10

ADR viết ngày 2026-11-09 ở trạng thái *Đề xuất*, kèm bốn câu hỏi. Người dùng trả lời và chấp nhận ADR ngày 2026-11-10:

| Câu hỏi | Người dùng chốt |
| --- | --- |
| 1. Tiền tố token | **`core`** — không chọn `cas` mà `architect` khuyên, sau khi đã được nêu rủi ro dễ lẫn với thư mục `core/` và hằng `CORE_*`. Cách giảm rủi ro: quyết định 1 |
| 2. Độ sâu khi chuyển token | **(a)** — chép giá trị đã sinh của NXT ở commit mốc rồi tự bảo trì; không thêm phép kiểm tương phản vào `scripts/fe-gate.sh` |
| 3. Token cũ trong lô | **(i)** — màu, bóng, vòng focus, họ chữ cũ thành bí danh tới token mới; token hình học giữ giá trị tới pha 6; bảng màu cũ và Be Vietnam Pro rời trong lô |
| 4. Tên icon trong hợp đồng menu | **(b1)** — hợp đồng và seed đổi sang tên Tabler không tiền tố; BE xanh trước khi FE dùng tên mới |

### Đo ngày 2026-11-09 — CoreAndSkill (đọc, không sửa)

| Đo gì | Kết quả |
| --- | --- |
| Tên custom property đang khai | Đoạn đầu của mọi tên dưới `src/FE/src/styles/` — lệnh 1 — gồm `color`, `sp`, `fs`, `fw`, `lh`, `ls`, `font`, `radius`, `shadow`, `border`, `z`, `dur`, `ease`, `layout`, `size`, `icon`, `chart`, cùng tầng 3 theo component và các biến `--p-*` của khối đè PrimeNG. Ba ứng viên tiền tố `cas`, `core`, `ds` không khớp tên nào dưới `src/FE/src` và `src/FE/e2e` — lệnh 2. **Đo lại cho `core` ngày 2026-11-10, sau khi người dùng chốt:** không custom property `--core-*` nào dưới `src/FE` ngoài `node_modules`, `dist`, `.angular`; không có trong gói `@angular/cdk` và `@angular/core` đã cài; dưới `docs/` chuỗi `--core-` chỉ khớp một mảnh neo markdown sinh từ tiêu đề ở `docs/wiki-core/be/01-core-components.md:11`, không phải custom property — lệnh 2b |
| Tệp giữ literal | `src/FE/src/styles/_tokens.scss`, chuỗi `NƠI DUY NHẤT trong src/ được phép có literal màu`. F6 loại trừ đúng tệp đó — `scripts/fe-gate.sh`, chuỗi `grep -v "^$FE/src/styles/_tokens\.scss:"`; F7 chỉ quét `src/app` — cùng tệp, chuỗi `grep -rnE 'rgba?\(' "$FE/src/app"`. Không section nào bắt `hsl(`, `oklch(`, `lab(`… hay màu trong chuỗi style của `.ts`, `.html` |
| Theme | Script trước paint: `src/FE/src/index.html`, chuỗi `localStorage.getItem('theme')`; hash CSP của nó ở `docs/wiki-core/fe/14-security.md:114`; `src/FE/src/app/core/theme/theme.service.ts`, chuỗi `KHOA_LUU_THEME = 'theme'`. Khối tối viết một lần trong mixin, `@include` hai lần: `_tokens.scss`, chuỗi `@mixin dark-tokens`. `color-scheme` khai một lần ở `:root`: chuỗi `color-scheme: light dark` |
| Font | `src/FE/src/styles/_typography.scss`, chuỗi `font-family: 'Be Vietnam Pro'` — font tĩnh, mỗi nét một tệp, hai dải `latin` và `vietnamese`; JetBrains Mono cho mono. Giấy phép đặt cạnh tệp font: `src/FE/public/fonts/OFL-BeVietnamPro.txt` |
| Ai đọc token cũ | Lệnh 3: component tự dựng dưới `shared/components/`, lớp bọc dưới `shared/ui/`, `core/`, và SCSS của trang dưới `platform/`. Trang dựng lại ở pha 6 của ADR-0131, nên token cũ có người đọc tới pha 6 nếu không ai trỏ lại chúng. `--chart-*` không ai đọc — lệnh 4 |
| CSS toàn cục | `src/FE/src/styles/styles.scss`, chuỗi `Reset tối thiểu`: reset, `body`, `:focus-visible`, lớp tiện ích không nằm trong lớp nào. Khối giảm chuyển động ép cả số lần lặp: chuỗi `animation-iteration-count: 1 !important` — chỉ báo chờ lặp đứng yên khi người dùng bật giảm chuyển động |
| Lớp nổi của CDK | `src/FE/package.json`, chuỗi `"@angular/cdk": "21.2.14"`. Đọc mã gói đã cài — lệnh 5: `createOverlayRef` đặt `usePopover` mặc định là `true` khi trình duyệt có `showPopover`; `Dialog` và `Menu` của CDK tạo lớp nổi qua đúng hàm đó. Lớp nổi do đó vào *top layer* của trình duyệt, nơi `z-index` không có tác dụng. CSS cấu trúc mà CDK chèn lúc chạy đặt `z-index` và chuyển tiếp của backdrop trong `@layer cdk-overlay`, còn `position`, `display`, `pointer-events` không lớp. **Chưa đo trên trình duyệt** |
| Thang lớp chồng | `_tokens.scss`, chuỗi `--z-toast: 700`; hằng phản chiếu cho PrimeNG: `src/FE/src/app/core/theme/prime-z-index.ts`, chuỗi `CORE_PRIME_Z_INDEX`; luật ở `docs/Design/DESIGN.md:593`; test thứ tự: `src/FE/src/app/platform/shell/lop-chong.spec.ts` |
| Giá trị viết cứng hôm nay | Chạy chỉ đọc bộ dò `check-hardcoded.mjs` của NXT trên `src/FE/src/app` và `src/FE/src/styles` — lệnh 6. Dưới `src/app`: không màu literal, không `z-index` số, không `font-family` trần, không `!important`, không `::ng-deep`; **có `px` literal ở nhiều component tự dựng, phần lớn cùng một giá trị lặp lại** — đúng chỗ thang token có sẵn một bậc. Dưới `src/styles`: chỉ ở tệp token, `@font-face` và khối giảm chuyển động |
| Icon trong hợp đồng BE | `docs/contracts/meta-menu.md:126` §1.3: trường `icon` là class CSS thật, FE dùng thẳng, **cố ý không** có bảng ánh xạ ở FE. Seed menu của Core: `src/BE/Core/CoreAndSkill.Core.Infrastructure/Tenants/CoreTenantSeedSource.cs`, chuỗi `"pi-home"`; script bù: `database/bu-du-lieu/0001__core__he-thong-don-vi-menu.sql`, chuỗi `'pi-building'`; test: `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Tenants/CoreTenantSeedMenuTests.cs`, chuỗi `"pi-home"`. FE cắt tiền tố: `src/FE/src/app/platform/shell/shell.component.ts`, chuỗi `export function tenIconTran`; dữ liệu giả của lưới: `src/FE/e2e/du-lieu-gia/phien.ts`, chuỗi `icon: 'pi-home'`. Tiêu chí của lô ở ADR-0131 quyết định 13 chỉ quét `src/FE` tìm `pi pi-`, nên không thấy những chỗ này |
| Kiểm kiểu template | `src/FE/tsconfig.json`, chuỗi `"strictTemplates": true` |
| Cỡ tệp | Bảng F22 ở `docs/quy-uoc/fe-architecture.md:716`: tệp `styles/*.scss` và tệp SCSS của component có ngưỡng cứng riêng |
| Giá trị token sống ở đâu | D30 — `docs/RULES-DOCS.md:43`: giá trị chỉ sống ở `docs/Design/DESIGN.md`; `docs/Design/DESIGN.md:30` |
| Điểm ngắt | `src/FE/src/styles/_spacing.scss`, chuỗi `$bp-md: 900px` — khác thang NXT. Không component nào trong lô dùng truy vấn bề rộng — lệnh 7 |

```bash
# Chạy ở gốc CoreAndSkill
grep -rhoE '^\s*--[a-z0-9]+' src/FE/src/styles | sort -u                                  # 1. đoạn đầu tên custom property
for p in cas core ds; do echo "$p: $(grep -rhoE -e "--$p-[a-z0-9-]+" src/FE/src src/FE/e2e | wc -l)"; done   # 2. PASS: mỗi dòng in 0
grep -rnE -e '--core-[a-z]' src/FE --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=.angular; grep -rnE -e '--core-[a-z]' docs | grep -v '^docs/adr/'   # 2b. Kết quả 2026-11-10, trước khi tài liệu nào dùng token mới: nửa đầu không in gì; nửa sau chỉ in mảnh neo markdown
grep -rlE 'var\(--(color|shadow|font|sp|fs|fw|lh|radius|border-w|z|dur|ease|layout|size|icon)\b' src/FE/src/app   # 3. nơi đọc token cũ
grep -rlE 'var\(--chart' src/FE/src                                                       # 4. PASS hôm nay: không in gì
grep -n 'usePopover ?? true' src/FE/node_modules/@angular/cdk/fesm2022/_overlay-module-chunk.mjs; grep -c 'createOverlayRef(this._injector' src/FE/node_modules/@angular/cdk/fesm2022/dialog.mjs src/FE/node_modules/@angular/cdk/fesm2022/menu.mjs; grep -c '@layer cdk-overlay' src/FE/node_modules/@angular/cdk/fesm2022/_overlay-module-chunk.mjs   # 5. lớp nổi CDK
node <NXT>/tools/lint/check-hardcoded.mjs src/FE/src/app src/FE/src/styles               # 6. đọc, không sửa; <NXT> là gốc repo NXT
grep -rnE '@media \((min|max)-width' <NXT>/packages/ui/{table,dialog,drawer,menu,toast,tooltip,pagination,checkbox,radio-group,combobox,icon,button,form-field,search}/src   # 7. PASS hôm nay: không in gì
```

### Đo ngày 2026-11-09 — NXT Design (đọc, không sửa)

Commit `d7471a7e30171eb0c74ee953318c0479a0e9a45b`, cộng cây làm việc chưa commit; đường dẫn tính từ gốc repo NXT.

| Đo gì | Kết quả |
| --- | --- |
| Kiến trúc token | Tài liệu *token-architecture* trong thư mục thiết kế của NXT: nguồn W3C DTCG ba tầng `primitive` → `semantic` → `component`; tên CSS là tiền tố cộng đường dẫn bỏ tầng; component không trỏ thẳng primitive; ba trục mode độc lập — `color` (sáng, tối), `density` (ba mật độ), `motion` (đầy đủ, giảm); giảm chuyển động đưa thời lượng về 0 nhưng **làm chậm** `loop` chứ không dừng nó, vì chỉ báo đang chờ vẫn phải thấy được |
| Bộ sinh | `tools/tokens/build.mjs` cùng thư viện ở `tools/lib/` — cỡ một nghìn dòng JS. CSS sinh ra có một khối cho mỗi mode, mỗi khối khai lại bao đóng phụ thuộc của token nó đổi, để mode đặt trên một cây con vẫn đúng. Thư mục `packages/tokens/dist` bị bỏ qua — `.gitignore`, chuỗi `/packages/tokens/dist`: giá trị đã sinh chỉ có sau khi chạy bộ sinh |
| Kiểm tương phản | `tools/tokens/validate.mjs` tính mọi cặp trong `packages/tokens/tokens.config.json`, khoá `contrastPairs`, ở mọi tổ hợp mode; cặp gồm cả tương phản không phải chữ — viền ô nhập, vòng focus |
| Dò giá trị viết cứng | `tools/lint/check-hardcoded.mjs`: màu literal là lỗi; `px`, `z-index` số, `font-family` trần, `!important`, `::ng-deep` là cảnh báo; miễn từng dòng bằng chú thích `nxt-allow:`. Chạy trên `packages/ui`: sạch, một chỗ miễn ở reset |
| CSS toàn cục | `packages/ui/styles/nxt.css`, chuỗi `@layer nxt.reset, nxt.base, nxt.components, nxt.patterns, nxt.utilities;`; CSS của app cố ý không lớp — chuỗi `App CSS outside these layers` |
| Lớp chồng | Thang `z` ở tầng semantic; chỉ khung ứng dụng và phần tử ghim đọc nó. Không entry point nào cấp `usePopover` — lớp nổi chạy theo mặc định của CDK |
| Font | NXT ADR-010 (**tệp chưa từng commit**): Plus Jakarta Sans thay Inter, qua gói `@fontsource-variable/plus-jakarta-sans` — giấy phép OFL-1.1, không tên dành riêng; bản biến thiên trục `wght`; có dải `vietnamese`; có chữ số cùng độ rộng, thứ Be Vietnam Pro thiếu. Mono vẫn JetBrains Mono |
| Icon | NXT ADR-003: Tabler outline (MIT), danh sách chọn lọc `packages/ui/icon/icons.json`; `tools/icons/build.mjs` đọc devDependency `@tabler/icons` và sinh `packages/ui/icon/src/icons.generated.ts` — path data cộng kiểu tên `keyof typeof`. Component vẽ `<path [attr.d]>`, không `innerHTML`; input `name` nhận kiểu hợp tên, không nhận chuỗi lúc chạy |
| Chưa commit | Lệnh 8: `packages/tokens/src` có tệp sửa và tệp tầng component chưa từng commit; `icons.json`, `icons.generated.ts` có sửa; ADR-010 chưa từng commit |
| Điểm ngắt | `packages/tokens/dist/scss/_breakpoints.scss` (bản sinh trên máy dev) — thang khác `$bp-*` của CoreAndSkill |

```bash
# Chạy ở gốc repo NXT
git status --short -- packages/tokens packages/ui/icon docs/adr tools                     # 8. có dòng = chưa commit; dòng ?? = chưa từng commit
```

## Quyết định

`architect` đề xuất cách thi hành; bốn lựa chọn của người dùng ghi ở *Người dùng chốt ngày 2026-11-10* và mang chữ *người dùng chốt* ở chỗ chúng quyết.

### Cấu trúc token

1. **Ba tầng như NXT, chỉ là CSS custom property.** Tên `--core-<đường dẫn bỏ tầng>`, theo khuôn tên của NXT. Tiền tố `core` — người dùng chốt — dùng chung cho custom property, tên `@layer` và lớp tiện ích toàn cục chép từ NXT.
   - **Giảm chỗ dễ lẫn với thư mục `core/` và hằng `CORE_*`:**
     - Đoạn ngay sau tiền tố thuộc một danh sách đóng: tên nhóm token của NXT — `color`, `space`, `size`, `radius`, `font-family`, `typography`, `elevation`, `motion`, `z`, `focus`, `border-width`, `layout` và các nhóm primitive — hoặc, ở tầng component, tên thư mục của component dưới `shared/components/`. `DESIGN.md` §1 giữ danh sách nhóm; nhóm mới thêm ở đó trước.
     - Tài liệu và lời giao luôn viết token kèm hai gạch đầu (`--core-…`), tên lớp kèm dấu chấm (`core.reset`), không viết `core` trơn cho nghĩa token. Tìm token bằng mẫu `--core-`, không bằng `core`.
     - Hằng TypeScript phản chiếu một token — như hằng điểm ngắt ở `core/theme/` — không mang tiền tố `CORE_`, để `CORE_*` vẫn chỉ là hằng cấu hình của tầng `core/`.
   - Luật của NXT giữ nguyên:
     - CSS của component không đọc tầng primitive;
     - CSS của component chỉ đọc token tầng component của chính nó và vài token semantic toàn cục — vòng focus, chuyển động;
     - component mới chỉ đọc token mang tiền tố mới (ADR-0131 quyết định 16).
2. **Tệp — phẳng dưới `src/FE/src/styles/`**, để dòng `styles/*.scss` của bảng F22 phủ chúng như các tệp đang có:

   | Tệp | Giữ gì |
   | --- | --- |
   | `_lop.scss` | Đúng một câu khai thứ tự `@layer` — quyết định 10. `@use` đầu tiên của `styles.scss` |
   | `_nguyen-thuy.scss` | Tầng primitive. **Tệp duy nhất trong `src/` mang literal màu**, thay vai của `_tokens.scss` |
   | `_ngu-nghia-mau.scss` | Semantic đổi theo theme — màu, bóng. Giá trị sáng ở `:root`; giá trị tối trong một mixin `@include` hai lần, ở `:root[data-theme='dark']` và trong `@media (prefers-color-scheme: dark)` ở `:root:not([data-theme='light'])` — khuôn đang có |
   | `_ngu-nghia.scss` | Semantic không đổi theo theme — khoảng cách, cỡ, bo góc, chữ, lớp chồng, chuyển động. Giá trị mật độ gọn nằm thẳng ở `:root`. Khối `@media (prefers-reduced-motion: reduce)` đổi token thời lượng theo mode giảm của NXT |
   | `_tp-<tên>.scss` | Tầng component, một tệp cho mỗi component, chỉ khai ở `:root`, chỉ bí danh `var()` tới semantic hay tới token component của chính nó |
   | `_font.scss` | `@font-face` |

   - Token không nằm trong `@layer` nào.
   - Tệp vượt ngưỡng F22 thì tách theo nhóm trong cùng tầng.
   - Tầng component khai ở `:root` chứ không trên phần tử chủ của component vì ba lẽ. Lớp nổi của CDK vẽ ngoài phần tử chủ. Dự án ghi đè ở `:root` như [`../Design/DESIGN.md`](../Design/DESIGN.md) §1 đã khai. Mỗi lượt thay tạo tệp `_tp-` của riêng nó, nên các agent song song không sửa chung một tệp — chỉ `styles.scss` nhận một dòng `@use`, và tệp đó đã có một chủ trong lô (ADR-0131 quyết định 9).
3. **Không chép từ NXT:**
   - trục `density` — chỉ gọn (TK-D5), không thuộc tính đổi mật độ;
   - các thuộc tính `data-nxt-*` — theme đi `data-theme`, giảm chuyển động đi media query, Core không có nút ép chuyển động;
   - brand slot — quyết định 3 của [ADR-0125](0125-ca-thu-muc-styles-fe-vao-core-paths-bang-mau-du-an-cho-co-che-rieng.md) giữ nguyên;
   - khối khai lại bao đóng phụ thuộc — chỉ cần khi mode đặt trên một cây con, còn CoreAndSkill đặt theme duy nhất trên `<html>`;
   - bản sinh JS, JSON.
4. **Sáng và tối giữ cơ chế đang chạy.** Script trước paint, khoá `theme`, ba giá trị, mặc định `light` của [`../Design/DESIGN.md`](../Design/DESIGN.md) §8 giữ nguyên, nên script và hash CSP không đổi; `ThemeService` không đổi.
   - **Một chỗ đổi — `color-scheme` theo NXT:** `light` ở `:root`, `dark` trong khối tối. `light dark` trên `:root` để trình duyệt tô control mặc định theo hệ điều hành kể cả khi người dùng đã chọn tường minh. Kết luận này đọc từ đặc tả CSS, chưa đo trên trình duyệt.
   - Bản thiết kế đề xuất mặc định *theo hệ điều hành*. Người dùng chưa xác nhận đề xuất đó; đổi mặc định là đổi script và hash, và ngược lý do đã ghi ở DESIGN.md §8. ADR này giữ `light`.
5. **Giá trị chép từ bản sinh của NXT, rồi CoreAndSkill tự bảo trì** — người dùng chốt phương án (a).
   - Chạy bộ sinh của NXT ở commit mốc, trên cây sạch. Lấy khối `:root`, khối tối, khối mật độ gọn, khối giảm chuyển động. Đổi tiền tố, xếp vào tệp ở quyết định 2.
   - Chỉ chép từ commit đã đẩy lên remote mà `packages/tokens`, `packages/ui/icon` và `tools/tokens` không có thay đổi chưa commit — luật của ADR-0131 quyết định 8 mở sang phần token. Hôm nay chưa đạt — lệnh 8.
   - **Dòng nguồn gốc** đứng đầu mục token của `DESIGN.md`, dạng chữ: remote NXT, hash commit mốc, ngày chép, lệnh sinh đã chạy, và kết quả bộ kiểm token của NXT ở commit đó — PASS hay không. Đầu mỗi tệp token SCSS chỉ trỏ về dòng đó, không chép hash.
   - Chép lại là việc có chủ đích: chạy bộ sinh ở hash mới, so khác biệt với bản đang có, sửa `DESIGN.md` trước rồi SCSS.
6. **Giá trị token sống ở `DESIGN.md` (D30).** `design-expert` viết, theo ba bước:
   - **(a) Bước 2.0c — trước lô, sau commit mốc của NXT.** Mục token mới — primitive, semantic, tầng component của các component trong lô, lớp chồng, chuyển động, font, cỡ icon — mang `📐`, kèm dòng nguồn gốc. Chỉ sửa tài liệu, nên xanh và người dùng commit riêng được, bớt một khối lớn khỏi cây làm việc dở của lô.
   - **(b) Đầu lô, trước tệp token SCSS đầu tiên.** Bảng token cũ theo quyết định 7; §6.4 lớp chồng theo quyết định 11; §7 chuyển động theo quyết định 12; §8 `color-scheme`; §3 font; [`../Design/Icons.md`](../Design/Icons.md); spec `Icon` mới.
   - **(c) Cuối lô.** Lật nhãn theo mã đã về.
   - Lượt sửa `DESIGN.md` chạy Opus ([`../../.claude/CLAUDE.md`](../../.claude/CLAUDE.md) §11). Lượt thay của pha 3 thêm token tầng component của component mình vào `DESIGN.md` trong cùng lượt, trước mã.

### Token cũ

7. **Trong lô, token cũ về màu, bóng, vòng focus và họ chữ thành bí danh `var()` tới token mới theo vai** — người dùng chốt phương án (i).
   - Literal của bảng màu cũ rời `src/` trong lô: TK-D10 xong ở lô. Khối tối của token cũ bỏ, vì bí danh tự theo theme của token mới.
   - Token hình học — khoảng cách, cỡ chữ, bo góc, cỡ control, khung, lớp chồng, thời lượng — giữ giá trị tới khi người đọc cuối của chúng được thay.
   - `--chart-*` gỡ trong lô: không ai đọc (lệnh 4), và spec `Chart` rút theo TK-D8.
   - Be Vietnam Pro — tệp, giấy phép, `@font-face` — rời trong lô, vì `--font-sans` trỏ về họ chữ mới (quyết định 13).
   - Bảng *token cũ → token mới* do `design-expert` lập ở `DESIGN.md`, bước 6(b). Cột tỉ lệ tương phản của bảng cũ bỏ: tương phản tính trên token mới.
   - Token cũ xoá khi lệnh 3 không còn in gì — muộn nhất ở pha 6, khi trang cuối dưới `platform/` được dựng lại. Cùng lượt đó, phần còn lại của `_tokens.scss`, `_typography.scss`, `_spacing.scss` rút gọn hay xoá.

### Dò giá trị viết cứng

8. **Một luật, một bộ dò, thay F6 và F7.** Bộ dò chép từ `check-hardcoded.mjs` của NXT, rồi CoreAndSkill sở hữu.
   - **Phạm vi:** mọi `*.scss`, `*.css` dưới `src/FE/src/`, kể cả `styles/`; chuỗi style trong `*.ts`, `*.html` dưới `src/FE/src/app/` theo cách của NXT; trừ `*.spec.ts`.
   - **FAIL:** màu literal — hex và mọi hàm màu CSS; `px` khác `0` và `1` ngoài dòng `@media`, `@container`.
   - **Giữ miễn trừ theo cú pháp của F7:** dạng `rgb(var(--x) / a)` gỡ khỏi dòng trước khi hỏi lại phần còn lại ([`../quy-uoc/fe-ui-conventions.md`](../quy-uoc/fe-ui-conventions.md) §3.2) — bản NXT bắt mọi `rgb(` nên phải sửa lúc chép.
   - **Không chép lối miễn từng dòng `nxt-allow:`.** Miễn trừ chỉ theo tệp nêu tên, ở một bảng chủ trong [`../wiki-core/fe/trien-khai/05-gate.md`](../wiki-core/fe/trien-khai/05-gate.md) §8. Section đọc bảng lúc chạy; bảng rỗng thì đỏ (T6).
     - `_nguyen-thuy.scss` miễn màu và `px`.
     - Các tệp token khác, `_font.scss`, và `_spacing.scss`, `_typography.scss` khi còn sống, chỉ miễn `px`.
     - Tệp khác cần một literal thì đó là câu hỏi cho `DESIGN.md` — một token mới — không phải một dòng miễn mới.
   - **Không chép bốn loại còn lại.** `z-index` số và `font-family` trần không có vi phạm thật nào hôm nay (lệnh 6). Chúng vào câu luật như phần review canh, kèm `kích hoạt: vi phạm thật thứ hai` ([ADR-0114](0114-bo-so-no-luat-ve-rules-viec-ton-sang-issues-review-khong-sinh-viec-stop-chan-review-mot-lan-go-nhanh-chua-co-src.md)). `!important` và `::ng-deep` đã là luật 1, 2 của [`../quy-uoc/fe-ui-conventions.md`](../quy-uoc/fe-ui-conventions.md) §4.2, review canh, giữ nguyên.
   - **Hiện thực:**
     - Bộ dò là một tệp `.mjs` dưới `scripts/`, tên do `test-engineer` đặt; một section của `scripts/fe-gate.sh` gọi nó.
     - Đường dẫn tệp vào khối `core-paths` ở [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §10 cùng lượt: nới mẫu dò là tắt một luật Core.
   - **Canary (T6, T12),** mỗi cặp một ca xanh, một ca đỏ, cùng section, cùng thư mục đầu vào:
     - một cặp cho mỗi loại: hex trong SCSS, hàm màu trong SCSS, màu trong chuỗi style của `.ts` hay `.html`, `px`;
     - một cặp miễn trừ: literal trong tệp được miễn thì xanh, cùng literal ở tệp khác thì đỏ;
     - một cặp cú pháp: `rgb(var(--x) / a)` thì xanh, literal trần đứng cùng dòng với nó thì đỏ;
     - một ca bảng miễn trừ rỗng thì đỏ.
   - Trong lô, `px` còn trong component tự dựng chưa tới lượt (lệnh 6) đổi sang token.
   - F6, F7 thành *Hết áp dụng*, trỏ sang mã mới.

### Kiểm tương phản

9. **Không thêm phép kiểm tương phản vào `scripts/fe-gate.sh`** — đi cùng phương án (a) người dùng chốt.
   - Giá trị đến từ commit mốc, nơi bộ kiểm của NXT đã chạy mọi cặp ở mọi tổ hợp mode; dòng nguồn gốc ghi kết quả đó.
   - Tương phản của chữ trên màn và trang trưng bày đã có cổng: quét axe của lưới, có canary — `src/FE/e2e/ha-tang/canary-phep-do.spec.ts`, chuỗi `color-contrast`.
   - Repo chưa có sự cố tương phản nào ở `docs/audit/`. Dựng cổng khi chưa có vi phạm thật lặp lại trái ADR-0114.
   - Đổi một giá trị màu ngoài lượt chép lại thì `design-expert` tính và ghi tỉ lệ ở `DESIGN.md`, như hôm nay.
   - **Chỗ hở, nói thẳng:** tương phản không phải chữ — viền ô nhập, vòng focus, icon mang nghĩa — không máy nào đo sau lượt chép, vì axe chỉ đo chữ.
   - `kích hoạt:` lần thứ hai một giá trị màu đổi ngoài lượt chép lại, hay lần thứ hai một lỗi tương phản lọt tới review hay lưới. Khi đó cổng có dạng: một section tính các cặp tương phản trên tệp token đã chép, canary một ca xanh, một ca đổi một token chữ xuống dưới ngưỡng thì đỏ, một ca tệp rỗng thì đỏ.

### `@layer`

10. **Thứ tự khai một lần, gồm cả CSS toàn cục cũ:**

    ```text
    @layer cdk-overlay, core.reset, core.base, core.components, core.patterns, core.utilities;
    ```

    - Câu khai là câu CSS đầu tiên mà stylesheet toàn cục phát ra, trước mọi khối `@layer`: tệp `_lop.scss` là `@use` đầu tiên của `styles.scss`.
    - **`cdk-overlay` đứng đầu.** CDK chèn lúc chạy `z-index` và chuyển tiếp backdrop trong lớp này (lệnh 5). Không khai trước thì lớp đó sinh ra sau mọi lớp của Core và thắng chúng.
    - **CSS toàn cục cũ vào lớp ngay trong lô** — đây là cách xử chiều ngược của ADR-0131 quyết định 11. Reset cũ gộp với reset của NXT vào `core.reset`, không giữ hai reset. `body`, `:focus-visible`, chọn vùng, liên kết vào `core.base`. `.sr-only`, `.form-grid`, `.u-hide-print` vào `core.utilities`.
    - Lớp tiện ích NXT trùng vai với lớp đang có — `.nxt-visually-hidden` với `.sr-only` — không chép; mã chép dùng lớp đang có.
    - Style của component mới bọc trong `@layer core.components`; style của pattern trong `@layer core.patterns`.
    - **Không lớp:** token; style của component cũ tới khi được thay; CSS của dự án hạ nguồn — nó thắng Core mà không cần `!important`.
    - **Khối giảm chuyển động ở `core.reset`, giữ `!important`.** Với khai báo `!important`, lớp khai sớm thắng lớp khai sau và thắng CSS không lớp, nên khối thắng mọi `!important` ở component.
    - **Chưa đo:** bản Angular đang cài có giữ khối `@layer` trong style đóng gói `Emulated` không. Bước đầu lô đo bằng một component. Không giữ thì style component mới để không lớp như hôm nay; CSS toàn cục vẫn vào lớp, nên chiều ngược vẫn xử được.

### Lớp chồng và lớp nổi

11. - **Thang mới `--core-z-*` theo nhóm `z` semantic của NXT.** Giá trị ở `DESIGN.md` §6.4, viết lại ở bước 6(b). Không component nào ghi `z-index` bằng số — phần review canh của luật ở quyết định 8.
    - **Lớp nổi đi qua CDK và giữ mặc định của bản đang cài: top layer khi trình duyệt hỗ trợ popover.** Không chỗ nào cấp `usePopover`.
    - **Trong top layer `z-index` không có tác dụng:** lớp nổi mở sau nằm trên lớp mở trước. Thang `--core-z-*` chỉ quyết:
      - lớp trong luồng trang — phần tử ghim, khung ứng dụng, lớp phủ sidenav ở màn hẹp;
      - một quy tắc dự phòng ở `core.base` cho `.cdk-overlay-container` khi trình duyệt không có popover.
    - **`Toast` luôn trên cùng** — luật thứ tự ở `docs/Design/DESIGN.md:593` — không đạt được bằng `z-index` nữa. Spec `Toast` chốt cách, chẳng hạn vùng toast tự lên đầu top layer mỗi khi hiện một thông báo. `test-engineer` viết lại ca thứ tự của `lop-chong.spec.ts` trong lô; ca *toast trên hộp thoại đang mở* phải xanh.
    - `prime-z-index.ts` gỡ theo ADR-0131. `--z-*` cũ là token hình học, sống theo quyết định 7.
    - Bước đầu lô đo trong Chromium: phần tử chủ của lớp nổi `Dialog` mang thuộc tính `popover`.

### Chuyển động

12. - **Token chuyển động của NXT:** thời lượng theo vai, đường cong theo hướng. Mode giảm nằm trong `_ngu-nghia.scss` dưới `@media (prefers-reduced-motion: reduce)`: thời lượng về 0, riêng `loop` chậm lại.
    - **Hai nguyên tắc giữ, áp lên thang mới:** chọn bậc theo thứ đang đổi ([ADR-0075](0075-ba-component-lop-noi-vao-nhom-b-va-bac-thang-chon-theo-vai.md)); nhịp lớp nổi neo có một chủ ở `DESIGN.md` §7 ([ADR-0127](0127-nhip-lop-noi-neo-mot-chu-o-design-spec-component-thoi-dat-so.md)).
    - **F63 viết lại** — ADR-0131 đã bỏ vế `safe`:
      - khối toàn cục giữ `0.01ms` và `!important`, nằm ở `core.reset`;
      - khối loại trừ phần tử chỉ báo chờ lặp mang một dấu chung, tên do [`../quy-uoc/fe-ui-conventions.md`](../quy-uoc/fe-ui-conventions.md) chốt. Chỉ báo đó chạy theo `--core-motion-duration-loop`, nên chậm lại thay vì đứng yên — hành vi của NXT (TK-D2). Icon quay của nút đang tải dùng dấu này.
    - Token thời lượng về 0 ở mode giảm, nhưng khối toàn cục vẫn ép CSS về `0.01ms`, nên `transitionend` và `animationend` vẫn bắn.
    - Loại 2 vẫn cấm (F64); loại 3 vẫn tự khai nhánh riêng — `DESIGN.md` §7.

### Font

13. - **Plus Jakarta Sans thay Be Vietnam Pro cho họ sans; JetBrains Mono giữ cho mono** — NXT cũng chọn JetBrains Mono.
    - **Bản biến thiên trục `wght`, kiểu đứng, hai dải `latin` và `vietnamese`** như cách đang làm. Không `latin-ext`, không nghiêng.
    - **Chép tệp `.woff2` vào `src/FE/public/fonts/`, không thêm gói npm.** Nguồn là gói `@fontsource-variable/plus-jakarta-sans` ở phiên bản NXT dùng tại commit mốc. Tên gói và phiên bản ghi ở dòng nguồn gốc của `DESIGN.md` §3.1.
    - **Giấy phép** OFL-1.1, không tên dành riêng: `src/FE/public/fonts/OFL-PlusJakartaSans.txt`, cạnh tệp font như hai tệp OFL đang có.
    - **`@font-face` ở `_font.scss`.** Quy tắc *chỉ nạp bốn nét* của `DESIGN.md` §3.1 viết lại: một tệp biến thiên cho mỗi dải, thang cân nặng của token quyết nét được dùng.
    - **Be Vietnam Pro** — tệp, giấy phép, `@font-face` — gỡ trong lô (quyết định 7).
    - **Kiểm dấu chồng tiếng Việt ở mật độ gọn:**
      - Trang trưng bày có một dòng chữ mẫu `Ặ Ỗ Ữ Ỷ ặ ỗ` trong mọi component mang chữ.
      - Trong lô, `test-engineer` đo một lần trên trình duyệt. Với mỗi phần tử cắt tràn (`overflow` khác `visible`) chứa chữ mẫu: khoảng phía trên đường cơ sở — nửa khoảng dòng cộng đệm trên — không được nhỏ hơn độ cao nét của chữ mẫu, đo bằng `measureText` của canvas với cùng font và cỡ.
      - Kết quả và ngày đo ghi ở `DESIGN.md` §3. Người dùng nhìn lại ở mốc 1, cả khi phóng to trình duyệt (TK-D5).
      - Không thành ca lưới thường trực khi chưa có lần cắt dấu thật (ADR-0114) — *Điều kiện xét lại* 3.

### Icon

14. - **Tabler outline (MIT), danh sách chọn lọc của NXT ở commit mốc.** Component `icon` chép theo ADR-0131 quyết định 7.
    - **Chép tệp dữ liệu icon đã sinh của NXT** — path data và kiểu tên — vào thư mục component, đổi tên kiểu theo quy ước. Không thêm `@tabler/icons`, không chép bộ sinh. Đầu tệp ghi phiên bản Tabler, trỏ spec `Icon` (dòng nguồn gốc) và tệp giấy phép.
    - **Giấy phép MIT của Tabler:** `src/FE/public/giay-phep/tabler-icons.txt`. Path data nằm trong bundle JS, nên không có tệp tài sản nào để giấy phép đứng cạnh. Chú thích trong mã nguồn còn lại trong bản build hay không thì chưa đo.
    - **Tên gõ sai là lỗi biên dịch.** Input `name` nhận kiểu hợp các khoá của bảng icon, không nhận `string`; `strictTemplates` bật nên gõ sai trong template tĩnh là lỗi biên dịch.
    - **Tên đến lúc chạy** — menu từ BE — đi qua một hàm kiểm khai cạnh bảng icon. Hàm thu hẹp `string` về kiểu tên.
      - Nơi nhận dữ liệu BE gọi hàm này: hôm nay là `platform/shell`, chỗ `tenIconTran` đang đứng. `core/` không import nó (F1).
      - Tên lạ thì không vẽ icon, và bản dev cảnh báo.
      - Không có bảng ánh xạ: khoá của bảng icon là nguồn duy nhất, nên lý lẽ của `meta-menu.md` §1.3 giữ nguyên.
    - **Thêm icon về sau**, theo thứ tự ưu tiên:
      1. Thêm ở NXT rồi chép lại có chủ đích — NXT là nơi chọn bộ icon.
      2. NXT chưa có mà cần ngay: thêm tay một mục vào tệp dữ liệu, path data lấy từ Tabler đúng phiên bản ghi ở đầu tệp, ghi độ lệch ở spec `Icon`.

      Không sinh lại cả tệp trong CoreAndSkill.
    - Tên icon trong mã hôm nay đổi sang tên Tabler một lần, trong lô. Tên không có trong danh sách NXT thì đi đường 2.
    - **Hợp đồng menu — người dùng chốt phương án (b1):** trường `icon` mang tên icon trong bộ của Core — tên Tabler, không tiền tố. Lý lẽ *không bảng ánh xạ* của [`../contracts/meta-menu.md`](../contracts/meta-menu.md) §1.3 giữ nguyên: BE trả thẳng tên của bộ icon, như hôm nay trả tên class. Đây là đổi hợp đồng API và dữ liệu đã seed, nên đi trong lô gỡ PrimeNG theo thứ tự sau:
      1. **`architect` — thẻ hợp đồng**, trước mã: `meta-menu.md` hàng `icon` và §1.3 nói *tên icon trong bộ icon của Core*, không còn *class CSS*; ví dụ JSON đổi tên.
      2. **`backend-expert` — seed và test BE:** mục menu ở `CoreTenantSeedSource.cs` và danh sách riêng của đơn vị hệ thống đổi sang tên Tabler; test seed menu và test giữ khớp seed với script bù sửa cùng lượt.
      3. **`backend-expert` — script bù và script đảo** dưới `database/bu-du-lieu/`, theo [`../database/script-runbook.md`](../database/script-runbook.md) §11: script bù đổi tên PrimeIcons sang tên Tabler trên mục menu của Core ở bản cài đã seed, chạy hai lần không đổi gì thêm; script đảo đưa về tên cũ, dùng khi lô bị hoàn. Script đã chạy ở bản cài nào thì không sửa nội dung — đổi bằng script mới. Lượt này kết thúc bằng `CẦN CORE-REVIEW: BE`.
      4. **BE xanh trước khi FE dùng tên mới:** build và test BE — gồm nhóm cần Docker của test script bù — xanh trước lượt FE sửa `platform/shell` và dữ liệu giả của lưới. Không lượt FE nào trong lô giả định tên mới khi phần BE chưa xanh.
      5. **Người dùng chạy script bù** trên mọi database đã seed — máy dev và mọi bản cài — trước khi chạy FE mới với BE đó; giữ script đảo. Agent không chạy lệnh nào chạm database.
      6. **`architect` — `CHANGELOG.md`**, mục *dự án phải làm gì* theo [`../quy-uoc/repo-artifact.md`](../quy-uoc/repo-artifact.md) §15.2: dự án hạ nguồn đã seed menu bằng tên PrimeIcons thì đổi seed của nó và chạy script bù tương tự cho mục menu của nó.
      7. **`frontend-expert`, `test-engineer`** — `platform/shell` gọi hàm kiểm tên thay cho chỗ cắt tiền tố; dữ liệu giả của lưới dùng tên mới.

### Nối với ADR-0131

15. - Bước *1. Token, theme, font, `icon`* trong thứ tự dựng của ADR-0131 quyết định 9 là quyết định 2–14 ở đây. Bước 2.0c mới — quyết định 6(a) — chen giữa bước 2.0b và lô.
    - Lượt chép token đầu tiên chọn commit mốc, như ADR-0131 điều kiện trước pha 2 số 3.
    - **Tiêu chí của lô gỡ PrimeNG** thêm các lệnh dưới đây, cùng lệnh dò của luật mới ở quyết định 8.
    - **Điểm ngắt:** giữ `$bp-*` và F58 trong lô. Thang của NXT xét ở lượt thay khung ứng dụng (pha 4) — component đầu tiên cần nó.

    ```bash
    # Ở gốc repo — PASS: không in gì. Tên PrimeIcons ngoài src/FE (quyết định 14, hợp đồng menu).
    # database/bu-du-lieu/ không quét: script bù đổi tên phải nhắc tên cũ, và script đã chạy không sửa.
    grep -rnE "[\"']pi-[a-z]" src/BE database/scripts src/FE/src src/FE/e2e docs/contracts
    # Ở gốc repo — PASS: không in gì. Không --chart-*, không literal bảng màu cũ (quyết định 7)
    grep -rnE -- '--chart-|#1a56b8' src/FE/src
    # Ở gốc repo — PASS: in đúng một tệp, _nguyen-thuy.scss (quyết định 7)
    grep -rlE '#[0-9a-fA-F]{3,8}\b|oklch\(' src/FE/src/styles
    ```

### Luật sinh ra và luật đổi — dòng ở `RULES-FE.md` viết ở bước 2.0, mã cấp lúc đó

Mã của luật mới là số kế tiếp sau mã F lớn nhất có ở `RULES-FE.md` lúc viết dòng, tra bằng lệnh. F66 đã cấp cho luật spec không import `vitest/browser` của đợt Vitest, nên mã này không thấp hơn F67. Bốn luật của ADR-0131 cũng nhận mã ở bước 2.0; mỗi luật một số, không số nào cấp hai lần.

```bash
grep -oE '^\| F[0-9]+' docs/RULES-FE.md | sort -t F -k2 -n | tail -1   # mã F lớn nhất đang có
```

| Luật | Mức | Ép bằng gì | Trạng thái |
| --- | --- | --- | --- |
| **Style của component và màn không mang giá trị viết cứng** — màu literal, `px` khác `0`, `1`, `z-index` số, `font-family` trần; chỉ đọc token. Miễn trừ theo tệp nêu tên ở bảng chủ của `05-gate.md` §8 | MUST NOT | Màu và `px`: section mới của `scripts/fe-gate.sh` gọi bộ dò ở quyết định 8, canary theo quyết định 8. `z-index`, `font-family`: Review (`core-reviewer`) — chưa có cổng, `kích hoạt: vi phạm thật thứ hai` | `📐` tới khi section chạy, rồi `✅ một phần` |
| F6, F7 | — | Thay bởi luật trên | *Hết áp dụng* trong lô |
| F63 | MUST | Viết lại theo quyết định 12; phần ép giữ như ô hiện tại | Giữ ký hiệu đang có |

Không luật nào khác sinh ra. Gõ sai tên icon do `ng build` bắt, không cần dòng luật. Thứ tự `@layer` và chỗ đặt token là quy ước — [`../quy-uoc/fe-ui-conventions.md`](../quy-uoc/fe-ui-conventions.md) §3, §4 viết ở lô — không phải luật có cổng.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Một tệp token phẳng, không tầng, như `_tokens.scss` hôm nay

Đây là phương án đơn giản nhất.

**Được:** ít tệp; không luật tầng nào phải canh.

**Mất:**
- Mã chép từ NXT đọc token tầng component; bỏ tầng là sửa từng chỗ đọc lúc chép.
- *Tuỳ biến bằng token tầng component* là một mục trong checklist API của ADR-0131 quyết định 18, và mục đó không còn chỗ đặt.
- Đổi theme ở tầng semantic không còn đúng một chỗ.

**Vì sao loại:** trái quyết định 18 của ADR-0131 và làm mỗi lượt chép dài thêm.

### Phương án B — Chép nguồn DTCG và bộ sinh của NXT vào repo

Phương án (b) của câu hỏi 2.

**Được:**
- Kiểm tương phản đi kèm, gồm cả tương phản không phải chữ.
- Chép lại từ NXT là so khác biệt hai bộ JSON.
- Đổi tiền tố là một dòng cấu hình.

**Mất:**
- Cỡ một nghìn dòng JS cùng cả cây nguồn JSON thành mã CoreAndSkill phải giữ mãi.
- Thêm một section so bản sinh với bản commit.
- Phần lớn bộ sinh phục vụ thứ ADR này bỏ — ba mật độ, brand, bao đóng cho mode lồng.
- `DESIGN.md` vẫn giữ giá trị (D30), nên vẫn có hai bộ giá trị viết tay: `DESIGN.md` và nguồn JSON, đúng như phương án chọn có `DESIGN.md` và SCSS.

**Vì sao loại:** lựa chọn giữa đơn giản và tự động — câu hỏi 2; người dùng chọn (a) ngày 2026-11-10.

### Phương án C — Giữ F6, F7 và chạy thêm bộ dò của NXT bên cạnh

**Được:** không gỡ canary nào.

**Mất:** hai bộ dò cho một luật, miễn trừ lệch nhau. F7 tha `rgb(var(--x) / a)`, bản NXT bắt mọi `rgb(`. Một chỗ vừa xanh vừa đỏ tuỳ cổng nào chạy.

**Vì sao loại:** [`../../.claude/CLAUDE.md`](../../.claude/CLAUDE.md) §5 — sửa bằng cách gỡ một bản.

### Phương án D — Mở rộng F6, F7 bằng `grep` thêm mẫu

**Được:** không thêm tệp `.mjs`, không sửa khối `core-paths`.

**Mất:**
- `grep` theo dòng không bỏ chú thích, không phân biệt ngữ cảnh `.ts` với `.html`.
- Viết lại bằng `grep` thứ NXT đã có và đã chạy sạch trên chính mã sẽ chép.

**Vì sao loại:** viết lại một bộ dò có sẵn bằng công cụ kém hơn.

### Phương án E — Chép trọn sáu loại của bộ dò NXT

**Được:** đúng bộ dò NXT dùng, không sửa lúc chép.

**Mất:** bốn loại không có vi phạm thật hôm nay (lệnh 6), mỗi loại thêm canary phải giữ.

**Vì sao loại:** ADR-0114. Hai loại vào câu luật dạng review canh, kèm điều kiện kích hoạt.

### Phương án F — Không dùng `@layer`, giữ CSS phẳng như hôm nay

**Được:** cascade quen thuộc; không phải đo Angular có giữ `@layer` trong style đóng gói không.

**Mất:**
- Bỏ khối lớp của mọi tệp chép.
- Lớp tiện ích và style component tranh nhau bằng độ ưu tiên chọn lọc.
- Dự án hạ nguồn phải đè Core bằng độ ưu tiên hay `!important`.

**Vì sao loại:** NXT dựng quanh thứ tự lớp; bỏ nó là thêm một chỗ lệch ở mọi component.

### Phương án G — `@layer` chỉ cho CSS mới, CSS toàn cục cũ để không lớp

**Được:** lô không chạm reset cũ.

**Mất:** reset cũ thắng style component mới bất kể độ ưu tiên — chiều ngược của ADR-0131 quyết định 11. Chẳng hạn quy tắc `font-family` trên `button` của reset cũ đè lên style chữ của nút mới.

**Vì sao loại:** để nguyên đúng lỗi ADR-0131 giao cho ADR này xử.

### Phương án H — Tắt popover, cho thang `z-index` quyết mọi lớp nổi

**Được:**
- `Toast` trên cùng bằng một giá trị token, như hôm nay.
- Ca của `lop-chong.spec.ts` giữ nguyên khuôn.

**Mất:**
- Mã chép chạy ở chế độ NXT chưa thử: test a11y của NXT chạy ở top layer.
- Lớp nổi lại tranh `z-index` với lớp trong luồng.
- Mặc định của CDK có thể đổi ở bản sau, nên phải thêm một cấu hình toàn cục để giữ.

**Vì sao loại:** đổi một chỗ khó (toast) lấy lệch khỏi thứ NXT đã kiểm cho mọi lớp nổi.

### Phương án I — Token tầng component khai trên phần tử chủ của component

**Được:** token đi cùng component, không tệp `_tp-` toàn cục.

**Mất:**
- Lớp nổi của CDK vẽ ngoài phần tử chủ nên không nhận token.
- Tệp SCSS của component vốn đã sát ngưỡng F22 khi chép.
- Dự án ghi đè phải nhắm đúng selector của component.

**Vì sao loại:** hỏng ở chính các component lô gỡ cần — `dialog`, `drawer`, `menu`, `toast`, `tooltip`, `combobox`.

### Phương án J — Thêm gói `@fontsource-variable/plus-jakarta-sans`

**Được:** nâng font là nâng gói.

**Mất:** một phụ thuộc ngoài cho hai tệp tĩnh; khác cách Be Vietnam Pro đang được phục vụ.

**Vì sao loại:** không có nhu cầu đo được.

### Phương án K — `@tabler/icons` làm devDependency kèm bộ sinh

**Được:** thêm icon là thêm tên rồi chạy lệnh; bộ sinh báo tên sai.

**Mất:**
- Thêm phụ thuộc ngoài — dấu hiệu ADR ở [`README.md`](README.md) §2.
- Gói lớn phải cài trên mọi máy dev và CI.
- Thêm việc giữ bản sinh khớp danh sách.

**Vì sao loại:** việc thêm icon chưa đo được là thường xuyên. *Điều kiện xét lại* 2.

### Phương án L — Component icon nhận `string`

**Được:** menu từ BE truyền thẳng.

**Mất:** gõ sai tên trong template tĩnh không còn lỗi lúc build.

**Vì sao loại:** mất đúng tính chất ADR-003 của NXT chọn Tabler để có.

### Phương án M — Đăng ký icon qua DI kiểu `MatIconRegistry`

**Được:** nhận tên động, bí danh tên cũ, tải icon theo nhu cầu.

**Mất:** thêm một mặt API công khai phải giữ ổn định, cho nhu cầu hôm nay chỉ có ở một nơi.

**Vì sao loại:** ADR-0131 quyết định 18 — thêm khi một nơi dùng cần.

### Phương án N — Ca lưới thường trực cho dấu chồng tiếng Việt

**Được:** phát hiện ngay khi một token khoảng dòng hay cỡ control đổi.

**Mất:** một ca và canary phải giữ, cho lỗi chưa xảy ra lần nào ở CoreAndSkill.

**Vì sao loại:** ADR-0114. Đo một lần và nhìn ở mốc 1; *Điều kiện xét lại* 3.

### Phương án O — Mặc định theme theo hệ điều hành

**Được:** người dùng máy tối nhận tối ngay.

**Mất:** đổi script trước paint và hash CSP; ngược lý do đã ghi ở `DESIGN.md` §8.

**Vì sao loại:** đề xuất của người soạn bản thiết kế, người dùng chưa xác nhận; cơ chế đang chạy giữ được nguyên vẹn.

## Hệ quả

### Tích cực

- Thay preset và PrimeIcons bằng nền cùng nguồn với mã chép; không lớp bí danh sang thư viện nào.
- Script trước paint, hash CSP và `ThemeService` không đổi.
- Một bộ dò thay hai, bịt chỗ hở `hsl(`, `oklch(` và chuỗi style trong `.ts`, `.html` — đúng lúc giá trị mới đến từ một hệ viết hạt giống bằng `oklch`.
- Thứ tự `@layer` khai một lần, gồm cả `cdk-overlay`, nên CSS cũ, CSS của CDK và CSS mới có thứ tự định trước thay vì tình cờ.
- Không thêm phụ thuộc ngoài nào: font và icon là tệp chép, bộ dò là mã của repo.
- Token cũ trỏ lại theo vai (quyết định 7), nên mốc 1 thấy một bảng màu và một họ chữ trên mọi màn.
- Hai tệp font biến thiên thay tám tệp tĩnh, và có chữ số cùng độ rộng cho cột số.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Giá trị viết tay hai chỗ, nhiều gấp mấy lần hôm nay** | `DESIGN.md` và SCSS cùng giữ primitive, semantic và tầng component của mọi component — không cổng nào so hai bên. `DESIGN.md` vốn lớn sẽ lớn thêm đáng kể, và agent nào mở nó tốn thêm ngữ cảnh. Cỡ sau lô chưa đo |
| **Chép lại token cần NXT trên đĩa và chạy bộ sinh của NXT** | Người không có repo NXT không chép lại được; việc chép phụ thuộc cây NXT sạch ở hash mới |
| **Tương phản không phải chữ không máy nào đo** | Một giá trị viền hay focus sửa tay sai thì chỉ review hay mắt người bắt |
| **Lô lớn thêm** | Ngoài phần ADR-0131 đã kê: đưa reset cũ vào lớp, trỏ lại token cũ, sửa `px` trong component cũ, bộ dò mới và canary, hợp đồng menu cùng phần BE và script bù |
| **Trỏ lại token cũ đổi hình component cũ trong lô** (quyết định 7) | Màu và chữ của mọi màn đổi cùng lúc; phép đo lưới đọc token theo tên nên vẫn khớp, nhưng quét axe có thể lộ cặp màu mới hỏng ở component cũ — phải sửa trong lô |
| **Hình lai về hình học** | Component cũ giữ khoảng cách, cỡ control của thang cũ cạnh component gọn mới, tới khi được thay |
| **Top layer bỏ một luật thứ tự đã có test** | `Toast` trên cùng phải dựng lại bằng cơ chế khác; ca thứ tự của `lop-chong.spec.ts` viết lại |
| **Giảm chuyển động có một ngoại lệ** | Một dấu chung tắt khối toàn cục trên phần tử mang nó; gắn dấu nhầm chỗ là một chuyển động không tắt, và chỉ review bắt |
| **Thêm icon không có lệnh** | Đường 2 chép path data bằng tay; sai một nét thì icon méo mà không gì báo |
| **Hợp đồng menu đổi** (quyết định 14) | Database đã seed phải chạy script bù; dự án hạ nguồn đã seed menu phải làm theo `CHANGELOG.md`; BE biết tên một bộ icon — như hôm nay nó biết tên class |
| **Bộ dò là mã CoreAndSkill giữ mãi** | Tệp `.mjs` và canary phải đi theo mỗi lần CSS có cú pháp mới |
| **Tiền tố gần như không đổi được** | Sau lô, đổi tiền tố là sửa mọi tệp token và mọi tệp style của component mới |
| **Tiền tố `core` dễ lẫn** (người dùng chốt, đã được nêu rủi ro) | Chữ `core` đã là tên thư mục `src/FE/src/app/core/`, tên tầng trong khối `core-paths`, tiền tố hằng `CORE_*`, và tên lớp CSS `core.*` mới. Tìm `core` trơn ra lẫn cả bốn. Token tầng component mang tên component, nên vài tên đọc như đường dẫn thư mục — token của component `menu` mở đầu `--core-menu-`, trong khi `core/menu/` là thư mục cấu hình menu của tầng `core/`. Giảm bằng ba quy ước ở quyết định 1: đoạn sau tiền tố thuộc danh sách đóng, luôn viết và tìm token kèm `--`, hằng TypeScript phản chiếu token không mang `CORE_`. Phần còn lại — người đọc phải biết đoạn sau `--core-` là nhóm token hay tên component — không cơ chế nào gỡ được |
| **Hai luật chỉ review canh** | `z-index` số, `font-family` trần lọt tới lượt review kế |

### Rút lui nếu sai

**Dấu hiệu sai:**
- `DESIGN.md` và SCSS lệch nhau ở lượt review thứ hai.
- Một lượt chép lại token tốn công hơn chép mã component.
- Bước đầu lô cho thấy Angular không giữ `@layer` trong style đóng gói và lỗi thứ tự còn lộ sau phương án dự phòng.
- `Toast` không giữ được trên cùng trong top layer.
- Dấu chồng bị cắt ở mốc 1.
- Bộ dò báo sai lặp lại.

**Quy trình:**
1. **Trước lô:** đổi trạng thái thành `Đã loại bỏ`. Bước 2.0c chỉ là tài liệu; bỏ mục token mới hay giữ làm 📐.
2. **Trong lô, chưa commit:** bỏ thay đổi trong cây làm việc — ADR-0131 *Rút lui* 2.
3. **Sau commit lô:** `git revert` commit lô, do người dùng chạy — ADR-0131 *Rút lui* 3. Script bù của quyết định 14 đã chạy thì người dùng chạy script đảo — `backend-expert` viết cùng lượt với script bù, người dùng giữ.
4. **Sửa một phần sau khi lô sau dựng lên:**
   - **Thứ tự lớp sai:** sửa một câu khai ở `_lop.scss`, hay gỡ khối `@layer` của component.
   - **Top layer sai:** cấp `usePopover: false` ở một chỗ cấu hình — phương án H — rồi viết lại §6.4.
   - **Bộ dò sai:** sửa bộ dò và canary. Không nới luật.
   - **Giá trị chép sai:** chép lại từ NXT.
   - **Tiền tố sai:** thay chuỗi trên `src/FE/src/styles/` và style component mới — đắt, nên người dùng chốt tiền tố trước lô.
5. **Phương án (a) không đủ:** viết ADR mới chọn (b). Giá trị đã có giữ nguyên làm điểm xuất phát của nguồn JSON.

### Điều kiện xét lại

1. Điều kiện *kích hoạt* của quyết định 9 hay của hai luật review canh ở quyết định 8 xảy ra → dựng cổng tương ứng.
2. Thêm icon bằng tay sai path hai lần, hay thêm icon thành việc mỗi lượt thay → xét phương án K.
3. Một lần dấu chồng bị cắt thật → ca lưới thường trực, phương án N.
4. Dự án hạ nguồn đầu tiên cần màu khác → cơ chế của ADR-0125 quyết định 3; brand slot của NXT là điểm xuất phát.
5. `DESIGN.md` quá cỡ để một agent đọc trong một lượt → tách giá trị tầng component ra tệp riêng dưới `docs/Design/`, sửa D30 và §20 của `check-docs.sh` cùng lượt — một ADR mới.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | **Đã đo:** ADR-0131 cần nền này trước lô; tên token cũ và ứng viên tiền tố; cách NXT sinh token; CDK đang cài mặc định top layer và đặt `z-index` của nó trong `@layer cdk-overlay` — đọc mã; giá trị viết cứng hôm nay; tên PrimeIcons trong hợp đồng BE. **Chưa đo:** cỡ `DESIGN.md` sau lô; cỡ bundle của dữ liệu icon so với PrimeIcons gỡ đi; Angular có giữ `@layer` trong style đóng gói không; top layer trên trình duyệt; dấu chồng ở mật độ gọn; `color-scheme` trên trình duyệt |
| 2 | Phương án đơn giản hơn, vì sao không đủ | A (tệp phẳng) mất tầng component mà ADR-0131 cần. D (mở rộng `grep`) viết lại một bộ dò có sẵn. F (không lớp) bỏ khuôn NXT ở mọi tệp chép. H (tắt popover) đơn giản hơn cho toast nhưng chạy chế độ NXT chưa thử. Phương án (a) của câu hỏi 2 chính là phương án đơn giản của (b) |
| 3 | Chi phí vận hành thêm | Giữ hai bộ giá trị viết tay lớn hơn hôm nay; chép lại token bằng bộ sinh của NXT; một bộ dò `.mjs` và canary; tệp dữ liệu icon và đường thêm icon bằng tay; một thứ tự lớp phải giữ khi thêm CSS toàn cục. Bớt: preset, khối đè thư viện, hằng `z-index` phản chiếu, tám tệp font |
| 4 | Ai bảo trì | `design-expert`: `DESIGN.md`, `Icons.md`, spec `Icon`, `Toast`, bảng token cũ → mới. `frontend-expert`: tệp token, `_lop.scss`, font, component icon, hàm kiểm tên, đưa CSS cũ vào lớp, trỏ lại token cũ. `test-engineer`: bộ dò, section, canary, ca lớp chồng, phép đo dấu chồng. `backend-expert`: seed, test, script bù và script đảo của câu hỏi 4. `architect`: luật, quy ước, thẻ hợp đồng, sổ chủ quyền, dòng khối `core-paths`. Người dùng: commit NXT, chạy script bù, mốc 1 |
| 5 | Rút lui thế nào | Mục *Rút lui nếu sai*: rẻ tới trước lô sau; sửa một phần có quy trình riêng cho từng quyết định. Đắt nhất là đổi tiền tố, nên người dùng chốt nó trước lô |
| 6 | Có buộc Core biết nghiệp vụ không | Không: token, font, icon không mang nghiệp vụ. **Phải canh:** màu chỉ thị `color.indication.*` của NXT có nghĩa *do sản phẩm gán*. `DESIGN.md` khai token, không khai nghĩa nghiệp vụ nào cho chúng; gán nghĩa thuộc spec màn hay module. Danh sách icon có tên gợi khái niệm nhân sự — chúng là hình, không là luật |

## ADR cũ — phần nào còn hiệu lực

Cột *Khi chấp nhận* đã ghi vào dòng trạng thái ngày 2026-11-10, cùng lượt chấp nhận ADR này. Cột *Ở lô* ghi trong lô gỡ PrimeNG, theo cách ADR-0131 đã làm: tới lúc đó các ADR kia còn điều khiển mã đang chạy. Ngày trong ngoặc là ngày chấp nhận ADR này ([`README.md`](README.md) §5.1).

| ADR | Khi chấp nhận | Ở lô | Còn hiệu lực |
| --- | --- | --- | --- |
| [0131](0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) | Bổ sung | — | Nguyên vẹn; ADR này lấp chỗ quyết định 16 để trống, thêm bước 2.0c và vài lệnh vào tiêu chí của lô |
| [0061](0061-primeicons-la-phu-thuoc-tuong-minh-ghim-chinh-xac-nap-mot-lan.md) | — | Đã thay thế | Nguyên vẹn tới lô; bộ icon theo quyết định 14 |
| [0018](0018-thang-trung-tinh-sang-va-theme-mac-dinh.md) | — | Sửa một phần | Nguyên vẹn tới lô. Ở lô, thang trung tính sáng của nó hết hiệu lực cùng bảng màu cũ (quyết định 7, TK-D10); mặc định theme `light` còn hiệu lực — quyết định 4 giữ nó |
| [0075](0075-ba-component-lop-noi-vao-nhom-b-va-bac-thang-chon-theo-vai.md), [0127](0127-nhip-lop-noi-neo-mot-chu-o-design-spec-component-thoi-dat-so.md) | — | — | Hai nguyên tắc ADR-0131 giữ lại áp lên thang chuyển động mới — quyết định 12 |
| [0124](0124-go-nua-provider-hoat-anh-giam-chuyen-dong-dua-vao-css-toan-cuc-va-safe-f39-het-ap-dung.md) | — | — | Như ADR-0131 đã ghi. Khối toàn cục vẫn là lớp chính; ngoại lệ chỉ báo chờ lặp là sửa F63 và `DESIGN.md` §7, không chạm quyết định nào của 0124 |
| [0125](0125-ca-thu-muc-styles-fe-vao-core-paths-bang-mau-du-an-cho-co-che-rieng.md) | — | — | Nguyên vẹn: thư mục `styles/` vẫn trong khối, tệp mới tự thuộc khối; bảng màu dự án vẫn chờ cơ chế riêng |
| [0117](0117-luoi-giao-dien-playwright-do-dom-theo-spec-design-axe-aa-api-gia-anh-chi-tham-khao.md), [0130](0130-chuyen-vitest-mot-buoc-moi-spec-chay-chromium-playwright-san-f15-sang-vitest-config.md), [0016](0016-phan-phoi-core-bang-clone.md) | — | — | Nguyên vẹn |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

Neo vào `docs/` bằng `file:dòng`, vào `src/`, `scripts/`, `database/` bằng đường dẫn kèm chuỗi tìm được. **Lượt viết ADR này không sửa tệp nào trong bảng.** Hàng nào ADR-0131 đã kê thì ở đây chỉ ghi phần thêm.

| Có thật hôm nay | Sẽ thành | Khi nào | Ai |
| --- | --- | --- | --- |
| Tệp literal duy nhất — `src/FE/src/styles/_tokens.scss`, chuỗi `NƠI DUY NHẤT trong src/ được phép có literal màu`; `docs/quy-uoc/fe-ui-conventions.md:239`; bốn nhóm bốn tệp — `docs/quy-uoc/fe-ui-conventions.md:305` | Vai tệp literal sang `_nguyen-thuy.scss`; bảng tệp theo quyết định 2, 10; `_tokens.scss` theo quyết định 7 | Lô | `frontend-expert` mã; `architect` §3.3, §4.1 |
| Ba tầng — `docs/Design/DESIGN.md:36`, luật cứng `docs/Design/DESIGN.md:44`; giá trị token cũ ở §2–§8 | Mục token mới mang `📐`, kèm dòng nguồn gốc | Bước 2.0c | `design-expert` |
| Bảng token cũ; §6.4 `docs/Design/DESIGN.md:578`; §7 giảm chuyển động `docs/Design/DESIGN.md:688`; §8 `color-scheme` `docs/Design/DESIGN.md:765`; §3.1 `docs/Design/DESIGN.md:362` | Theo quyết định 6(b), 7, 11, 12, 13 | Đầu lô | `design-expert` |
| Font — `src/FE/src/styles/_typography.scss`, chuỗi `font-family: 'Be Vietnam Pro'`; `src/FE/public/fonts/OFL-BeVietnamPro.txt`; hàng *Font* `docs/quy-uoc/fe-ui-conventions.md:285` | Plus Jakarta Sans theo quyết định 13 | Lô | `frontend-expert`; `architect` §3.5 |
| Theme — `src/FE/src/styles/_tokens.scss`, chuỗi `color-scheme: light dark` | `color-scheme` theo quyết định 4; script, hash, `ThemeService` giữ | Lô | `frontend-expert` |
| CSS toàn cục không lớp — `src/FE/src/styles/styles.scss`, chuỗi `Reset tối thiểu`; lớp PrimeNG — `src/FE/src/app/app.config.ts`, chuỗi `cssLayer: true` | Thứ tự lớp theo quyết định 10 | Lô | `frontend-expert`; `architect` §4 của `fe-ui-conventions.md` |
| Giảm chuyển động — `src/FE/src/styles/styles.scss`, chuỗi `animation-iteration-count: 1 !important`; F63 `docs/RULES-FE.md:75` | Quyết định 12 | Lô | `frontend-expert`; `architect` F63; `design-expert` §7 |
| Lớp chồng — `src/FE/src/app/platform/shell/lop-chong.spec.ts`; luật thứ tự `docs/Design/DESIGN.md:593` | Quyết định 11; ca *toast trên hộp thoại đang mở* | Lô | `design-expert` §6.4, spec `Toast`; `test-engineer` |
| F6, F7 — `docs/RULES-FE.md:22`, `:23`; `scripts/fe-gate.sh`, chuỗi `section "F6 - không hex color literal` và `section "F7 - không rgb()`; `scripts/tests/fe-gate-f6.test.sh`, `scripts/tests/fe-gate-f7.test.sh`; `docs/wiki-core/fe/trien-khai/05-gate.md:64`, `:65`, `:372`, `:385`; `docs/quy-uoc/fe-ui-conventions.md:203`; `docs/wiki-core/fe/04-design-token-system.md:131`, `:145` | *Hết áp dụng*; luật mới; section, canary, bảng miễn trừ ở §8; dòng bộ dò trong khối `core-paths` `docs/kien-truc-core-module.md:219` | Dòng luật ở bước 2.0; còn lại trong lô | `architect` luật, quy ước, khối; `test-engineer` bộ dò, section, canary |
| `px` literal trong component tự dựng — lệnh 6 | Token | Lô | `frontend-expert` |
| PrimeIcons — `docs/Design/Icons.md:24`; `src/FE/src/styles/styles.scss`, chuỗi `primeicons/primeicons.css` | Tabler theo quyết định 14; spec `Icon` mới | Lô | `design-expert`; `frontend-expert` |
| Hợp đồng icon menu — `docs/contracts/meta-menu.md:78`, `:126`; `src/BE/Core/CoreAndSkill.Core.Infrastructure/Tenants/CoreTenantSeedSource.cs`, chuỗi `"pi-home"`; `database/bu-du-lieu/0001__core__he-thong-don-vi-menu.sql`, chuỗi `'pi-building'`; `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Tenants/CoreTenantSeedMenuTests.cs`, chuỗi `"pi-home"`; `src/FE/src/app/platform/shell/shell.component.ts`, chuỗi `export function tenIconTran`; `src/FE/e2e/du-lieu-gia/phien.ts`, chuỗi `icon: 'pi-home'` | Theo quyết định 14, bảy bước của hợp đồng menu; BE xanh trước lượt FE dùng tên mới | Thẻ hợp đồng ở bước 2.0; còn lại trong lô | `architect` thẻ hợp đồng, `CHANGELOG.md`; `backend-expert` seed, test, script bù, script đảo; người dùng chạy script; `frontend-expert` `platform/shell`; `test-engineer` dữ liệu giả |
| Sổ chủ quyền — `docs/OWNERSHIP.md:117`, `:143`, `:153` | Giữ chủ; thêm dòng cho bảng miễn trừ của luật mới | Lô | `architect` |
| Cơ chế token — `docs/wiki-core/fe/04-design-token-system.md:66`, `:86` | Viết theo ba tầng NXT, thứ tự lớp, top layer | Lô | `architect` |
| Canary phạm vi của §20 — `.claude/check-docs.sh`, chuỗi `grep -rlq -- '--color-bg' docs` | Đổi sang một token mới trước khi `--color-bg` rời `docs/` | Lượt xoá token cũ | phiên chính |
| Điểm ngắt — `src/FE/src/styles/_spacing.scss`, chuỗi `$bp-md: 900px`; F58 `docs/RULES-FE.md:70` | Giữ; xét thang NXT | Pha 4 | `architect` |
| Dòng trạng thái ADR-0131 — đã ghi 2026-11-10; ADR-0061, ADR-0018 | Theo mục *ADR cũ* | Lô | `architect` |

## Câu hỏi cho người dùng

Mục này giữ nguyên câu hỏi và lời khuyên như lúc đề xuất ngày 2026-11-09. Câu trả lời của người dùng ngày 2026-11-10 nằm ở *Bối cảnh*, mục *Người dùng chốt ngày 2026-11-10*: câu 1 chọn `core`, khác lời khuyên; câu 2, 3, 4 theo lời khuyên.

1. **Tiền tố token.** Dùng cho custom property, tên `@layer`, lớp tiện ích toàn cục. Không `nxt` (ADR-0131), không trùng tên đang có — lệnh 2.
   - **`cas` — khuyên dùng.** Riêng của Core nên không đụng thư viện nào. Ba ký tự như `nxt`, nên dòng chép không đổi độ dài. `grep -- '--cas-'` tách sạch khỏi mọi thứ khác. Cái giá: tên sản phẩm đi vào CSS của mọi dự án hạ nguồn.
   - **`core`** — nói đúng tầng sở hữu, nhưng chữ `core` đã có mặt khắp nơi (`core/`, `CORE_*`), tìm kiếm lẫn.
   - **`ds`** — ngắn và trung tính, nhưng các hệ thiết kế khác hay dùng nên dễ đụng thư viện về sau, và không nói của ai.

2. **Độ sâu khi chuyển token.**
   - **(a) — khuyên dùng.** Chép giá trị đã sinh cho sáng, tối, gọn vào SCSS rồi tự bảo trì; không thêm phép kiểm tương phản vào cổng (quyết định 9). Ít mã nhất. Chép lại cần NXT trên đĩa. Tương phản không phải chữ không máy nào đo.
   - **(b)** — chép nguồn DTCG và bộ sinh của NXT vào repo, cổng kiểm tương phản cộng cổng so bản sinh. Tự động hơn, nhưng thêm cỡ một nghìn dòng JS cùng cây JSON phải giữ mãi, và vẫn có hai bộ giá trị viết tay vì D30.

   Khuyên (a) vì giá trị đến từ NXT đã qua bộ kiểm ở commit mốc, và CoreAndSkill hiếm khi tự đổi giá trị (TK-D2). Đây là đánh đổi giữa đơn giản và tự động, nên người dùng chọn.

3. **Token cũ trong lô.**
   - **(i) — khuyên dùng.** Trỏ lại theo vai về token mới cho màu, bóng, vòng focus, họ chữ; giữ hình học. Bảng màu cũ và Be Vietnam Pro rời trong lô. Mốc 1 thấy một bảng màu, một họ chữ trên mọi màn. Lô lớn thêm, và axe có thể lộ cặp màu mới hỏng ở component cũ.
   - **(ii)** — để nguyên tới khi người đọc cuối được thay. Lô nhỏ nhất, nhưng hai bảng màu và hai họ chữ cùng sống trên một màn tới pha 6, và TK-D10 xong ở pha 6.
   - **(iii)** — trỏ lại cả hình học. Ít hình lai nhất, nhưng mọi màn cũ đổi bố cục, rủi ro lớn nhất.

   Khuyên (i) vì họ chữ và màu là thứ mắt thấy hình lai rõ nhất, còn hình học đổi thì dễ vỡ bố cục nhất.

4. **Tên icon trong hợp đồng menu và seed** — `docs/contracts/meta-menu.md` §1.3. Component icon nhận kiểu tên chặt; tên từ BE đi qua hàm kiểm (quyết định 14) ở mọi phương án.
   - **(b1) — khuyên dùng.** Đổi hợp đồng và seed sang tên Tabler, không tiền tố. Lý lẽ *không bảng ánh xạ* của §1.3 giữ nguyên: BE trả thẳng tên của bộ icon như hôm nay trả tên class. Phần việc: seed, script bù, test BE, thẻ hợp đồng, dữ liệu giả của lưới, mục `CHANGELOG.md`. Người dùng chạy script bù trên database đã seed.
   - **(a)** — FE giữ bảng ánh xạ tên PrimeIcons → Tabler, hợp đồng không đổi. Không chạm BE, nhưng dựng lại đúng bảng ánh xạ §1.3 đã gỡ ở dự án tiền nhiệm, và tên của một thư viện đã gỡ sống mãi trong hợp đồng và database.
   - **(b2)** — đổi sang khoá trung lập, FE ánh xạ khoá → icon. BE độc lập với bộ icon, nhưng vẫn cần bảng ánh xạ và vẫn chạm BE.

   Khuyên (b1). Đây là đổi hợp đồng API và dữ liệu đã seed, nên người dùng chốt.

## Việc thi công

Người dùng chấp nhận ADR này và trả lời bốn câu hỏi ngày 2026-11-10. Điều kiện trước pha 2 của ADR-0131 vẫn áp; riêng số 3 — commit, đẩy NXT — phải gồm `packages/tokens`, `packages/ui/icon`, `tools/tokens` và ADR-010 của NXT.

1. **Bước 2.0 — `architect`.** Dòng luật ở *Luật sinh ra*; quy ước §3, §4 của `fe-ui-conventions.md` viết theo quyết định 2, 8, 10, 12, 14; thẻ hợp đồng menu — quyết định 14, bước 1; dòng nhật ký chia tệp cho các agent song song — tệp token, `_lop.scss`, `styles.scss` mỗi tệp một chủ.
2. **Bước 2.0c — `design-expert`, Opus.** Quyết định 6(a). Người dùng commit riêng.
3. **Lô, bước dựng 1:**
   - `design-expert` — quyết định 6(b);
   - `frontend-expert` — đo hai điểm chưa đo ở quyết định 10, 11, rồi dựng tệp token, `_lop.scss`, font, component icon, hàm kiểm tên, đưa CSS cũ vào lớp, trỏ lại token cũ;
   - `test-engineer` — bộ dò, section, canary;
   - `backend-expert` — seed, test BE, script bù và script đảo của quyết định 14, bước 2–3, theo runbook DB; build và test BE xanh trước lượt FE nào dùng tên icon mới; người dùng chạy script bù.
4. **Cuối lô:** phép đo dấu chồng; ca lớp chồng; lệnh của quyết định 15 PASS cùng tiêu chí của ADR-0131; `design-expert` lật nhãn — quyết định 6(c).

Mỗi lượt chạm `core-paths` kết thúc bằng `CẦN CORE-REVIEW: FE`; lượt BE bằng `CẦN CORE-REVIEW: BE`.

## Liên quan

- [`0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md`](0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) — quyết định 9, 11, 16; thứ tự dựng và tiêu chí của lô.
- [`0114-bo-so-no-luat-ve-rules-viec-ton-sang-issues-review-khong-sinh-viec-stop-chan-review-mot-lan-go-nhanh-chua-co-src.md`](0114-bo-so-no-luat-ve-rules-viec-ton-sang-issues-review-khong-sinh-viec-stop-chan-review-mot-lan-go-nhanh-chua-co-src.md) — không dựng cổng khi chưa có vi phạm thật lặp lại.
- [`../Design/DESIGN.md`](../Design/DESIGN.md) — nơi duy nhất giữ giá trị token (D30, [`../RULES-DOCS.md`](../RULES-DOCS.md)).
- [`../quy-uoc/fe-ui-conventions.md`](../quy-uoc/fe-ui-conventions.md) §3, §4 — token, theme, font, tổ chức tệp style.
- [`../contracts/meta-menu.md`](../contracts/meta-menu.md) §1.3 — trường `icon`.
- [`../wiki-core/fe/trien-khai/05-gate.md`](../wiki-core/fe/trien-khai/05-gate.md) §8 — bảng chủ của cổng FE.
- [`../RULES-CHUNG.md`](../RULES-CHUNG.md) — T6, T12 cho canary.
- [`../RULES-FE.md`](../RULES-FE.md) — F6, F7, F58, F63, F64.
