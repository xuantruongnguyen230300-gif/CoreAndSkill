---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0139 — Thứ bậc nguồn giao diện FE: SAP Fiori Design Web v1.154 trên NXT, NXT trên CoreAndSkill; mã NXT chép nguyên từ một bản chụp ghim bằng một công cụ tất định — chỉ đổi tiền tố `nxt` → `core` cộng bốn phép biến đổi có tên; tệp sinh cấm sửa tay, mọi khác biệt khác là ngoại lệ có mã, lý do nghiệp vụ hay Fiori, người dùng duyệt từng mục; bộ đo hai tầng — điểm ảnh và chuyển động so với bản build NXT, ca phù hợp so với Fiori — lệch là đỏ

> **Trạng thái:** Đã chấp nhận (2026-11-11) · Sửa một phần bởi [ADR-0140](0140-fiori-horizon-nguyen-ban-quyet-ca-thi-giac-token-sinh-tu-tham-so-horizon-phong-72-icon-sap-tang-2-so-fiori-thanh-cong-chinh.md) (2026-11-11) · Sửa một phần bởi [ADR-0141](0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md) (2026-11-11) · Sửa một phần bởi [ADR-0143](0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) (2026-11-13) · Sửa một phần bởi [ADR-0145](0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md) (2026-11-13)

## Bối cảnh

### Người dùng chốt ngày 2026-11-11

Sau khi chạy app thật, người dùng nhận xét giao diện *"thô, không giống NXT"* và yêu cầu *"design phải phù hợp 100% kể cả animation"*. Người dùng chốt bốn điều; ADR này không mở lại chúng:

| # | Người dùng chốt |
| --- | --- |
| 1 | **Chép nguyên mã NXT vào CoreAndSkill**, không dùng thư viện `@nxt/ui` — giữ TK-D2 của [ADR-0131](0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md): CoreAndSkill tự sở hữu mã, không phụ thuộc repo khác. Chỉ đổi tiền tố `nxt` → `core`. **Cấm chỉnh tay** phần chép; mọi khác biệt là ngoại lệ có tên, có lý do nghiệp vụ |
| 2 | **Bỏ mọi lệch có chủ đích không chạm nghiệp vụ** — duyệt chung, không duyệt từng điểm |
| 3 | **Nguồn chuẩn cố định:** bản chụp `nxt-2026-11-11` — quyết định 1 |
| 4 | **Bộ đo tự động làm cổng:** so điểm ảnh từng example NXT với bản của CoreAndSkill, so thông số chuyển động; lệch là đỏ |

Cùng ngày, sau ba lượt đối chiếu, người dùng chốt thêm:

- **Chỉ dùng mật độ gọn.** TK-D5 giữ; không bộ chọn mật độ; không chuyển mật độ theo thiết bị cảm ứng. Token mật độ của CoreAndSkill là khối mật độ gọn của NXT; bộ đo so với NXT ở mật độ gọn.
- **Xác nhận đảo hai chốt cùng ngày:** ô bảng về một dòng, tràn thì cắt bằng dấu ba chấm, như NXT; nền hover ở theme tối về bậc của NXT.
- **Muốn được hỏi khi có vấn đề**, thay vì phiên chính tự quyết. Chỗ cần người dùng nằm ở *Câu hỏi cho người dùng*, kèm phương án và khuyến nghị.

Sau cùng trong ngày, người dùng chốt **"Fiori là chuẩn cao nhất"**: NXT dựng dựa trên SAP Fiori Design Web v1.154, nên

1. Fiori v1.154 quyết;
2. NXT là bản chép mặc định — chép nguyên mã như điểm 1;
3. chỗ NXT lệch Fiori thì CoreAndSkill theo Fiori ngay, ghi ngoại lệ có tên so với NXT; bộ đo so NXT bỏ qua đúng những chỗ đó, và có một tầng kiểm thứ hai so với Fiori.

*Chỉ gọn* nghĩa là mật độ Compact của Fiori.

Kiến trúc sư chốt **cơ chế** trong phạm vi các điều trên.

### Fiori v1.154 — nguồn đọc được và chỗ NXT đứng (đo ngày 2026-11-11, đọc, không sửa)

Trang hướng dẫn Fiori trên `sap.com` chặn truy cập tự động — phiên chính nhận mã 403. Nguồn đọc được:

- **OpenUI5 1.154.0** — bản cài đặt của Fiori: theme Horizon, mật độ Compact và Cozy, CSS và hành vi từng control. Tải bằng `npm pack` về `D:\Manager\CoreAndSkill-moc\openui5-1.154.0\`: `sap.m`, `sap.f`, `sap.tnt`, `sap.ui.core`, `sap.ui.layout`, `sap.ui.table`, `themelib_sap_horizon`, cùng `@sap-theming/theming-base-content` 11.36.5. Tệp `README.txt` của thư mục ghi sha256 từng gói tải về; sha256 của chính README là `01a72314e9a35d8f0e81b249ea56f656a6cf26427dde2ddeae017d3205acf2e0`.
- **Trang hướng dẫn người dùng tự lưu** — PDF hay HTML — nếu có.

Đường dẫn dưới đây tính từ thư mục OpenUI5 trên, hay từ gốc bản chụp NXT.

| Đo gì | Kết quả |
| --- | --- |
| NXT tự đặt ranh giới với Fiori | Bản chụp NXT, `<NXT>/docs/adr/011-sap-fiori-behaviour.md` — `<NXT>` là gốc bản chụp, chuỗi `Hành vi và khuôn trang theo SAP Fiori, giao diện giữ của NXT`: lấy của Fiori khuôn trang, vị trí hành động, luồng xử lý đối tượng, kênh thông báo, trạng thái giá trị của trường, tuỳ biến bảng; **giữ giao diện của NXT**. Cùng tệp liệt kê chỗ NXT **cố ý** khác Fiori — chuỗi `Chỗ NXT cố ý khác Fiori`: nút chính ngoài cùng bên phải nhóm; thao tác hàng chỉ hiện khi hover hay focus; giữ lựa chọn hàng còn khớp khi lọc; thông báo tối đa một hành động; định dạng vi-VN |
| Phông | Horizon: `sap-theming-theming-base-content-11.36.5/content/Base/baseLib/sap_horizon/css_variables.css`, chuỗi `--sapFontFamily: "72"`. NXT: Plus Jakarta Sans — `packages/tokens/dist/css/nxt.css`, chuỗi `--nxt-font-family-sans: var(--nxt-font-family-plus-jakarta-sans)` |
| Cao control ở mật độ gọn | Horizon Compact: cùng tệp `css_variables.css`, chuỗi `--sapElement_Compact_Height: 1.625rem` — 26 px. NXT gọn: `nxt.css`, khối `[data-nxt-density="compact"]`, chuỗi `--nxt-size-control-md: var(--nxt-size-28)` — 28 px |
| Chữ trong ô | `openui5-sap.m-1.154.0/src/sap/m/Text.js`, chuỗi `wrapping: { type: "boolean", group: "Appearance", defaultValue: true }` — control chữ của bảng responsive xuống dòng theo mặc định. NXT: một dòng, cắt bằng dấu ba chấm. Fiori còn bảng lưới `sap.ui.table` — cắt một dòng; NXT `table` ứng với loại bảng nào của Fiori **chưa đối chiếu** |

Nghĩa là: phạm vi của *Fiori quyết* đổi hẳn khối lượng việc. Nếu Fiori quyết cả nhận diện thị giác — phông, kích thước control — thì gần như mọi điểm ảnh của CoreAndSkill khác NXT, và chép NXT mất phần lớn ý nghĩa. Nếu Fiori quyết hành vi và khuôn trang như NXT ADR-011 tự đặt, thì phần lệch nằm ở một danh sách đếm được. *Câu hỏi 5, 6*.

### Vì sao giao diện lệch — ba lượt đối chiếu ngày 2026-11-11

Ba lượt `design-expert` đối chiếu NXT với CoreAndSkill — nền tảng; khung và đăng nhập; danh sách, form, lớp phủ. Phiên chính gom kết quả thành một bảng làm việc ngoài repo: hai mươi bảy điểm *theo NXT*, một danh sách ngoại lệ chạm tính năng, một chỗ mã lệch spec.

Phát hiện quyết định cơ chế: **token và CSS component của CoreAndSkill đã gần như bản sao NXT; lệch nằm ở các quyết định spec có chủ đích và ở cách màn được ghép.** Giao diện không lệch vì chép sai, mà vì luật cho phép lệch. [ADR-0131](0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 7 — *chép một lần rồi tách* — cùng quyết định 2, 18 cho CoreAndSkill quyền đổi API, hành vi, giá trị. Mỗi chỗ đổi có lý do riêng; cộng lại thành *"không giống NXT"*. Không cổng nào đo độ giống — [ADR-0117](0117-luoi-giao-dien-playwright-do-dom-theo-spec-design-axe-aa-api-gia-anh-chi-tham-khao.md) QC4 cố ý để ảnh chỉ tham khảo, vì khi đó `docs/Design/` là nguồn và ảnh chuẩn sẽ là nguồn thứ hai.

Hai thứ đã đổi so với lúc ADR-0131 và ADR-0117 quyết: nguồn quyết hình dạng giờ là NXT, không phải spec viết tay; và có một bản chụp ghim bằng hash để làm chuẩn so, không cần lưu ảnh chuẩn nào.

### Đo ngày 2026-11-11 — bản chụp (đọc, không sửa)

Đường dẫn tính từ gốc bản chụp `D:\Manager\CoreAndSkill-moc\nxt-2026-11-11`.

| Đo gì | Kết quả |
| --- | --- |
| Danh tính | Tệp `nxt-2026-11-11.README.txt` cạnh thư mục: chụp lúc 2026-11-11 16:17:09 từ `D:\Manager\DesignSystem`; HEAD `refs/heads/main` `d7471a7e30171eb0c74ee953318c0479a0e9a45b`, **cộng** thay đổi chưa commit lúc chụp; bỏ `node_modules`, `.git`, `.angular`. Manifest `nxt-2026-11-11.manifest.sha256` ghi sha256 từng tệp; sha256 của chính manifest là `0ad357bdd782149be4686436d247f5dd11c0150494c5ffa3e9b138f369ac517d` — lệnh 1 |
| Token tầng component không đổi theo mode | `packages/tokens/dist/css/nxt.css`: mỗi khối mode — màu, mật độ — khai lại phần `/* component */`, và **mọi dòng khai lại giống hệt dòng cùng tên ở `:root`**; khác nhau chỉ ở phần `/* semantic */` — lệnh 2. Khai lại có mặt để `var()` giải lại khi mode đặt trên một cây con; bí danh của từng token tầng component không đổi theo mode |
| Mật độ | `:root` mang giá trị mật độ thoải mái; ba khối `[data-nxt-density=…]`, khối gọn chỉ đổi token nhóm `size-control`, `size-row`, `space-inset`, `space-gap`, `space-section`. App docs đặt mật độ thoải mái trên `<html>` — `apps/docs/src/index.html`, chuỗi `data-nxt-density="comfortable"`. Chuyển sang mật độ rộng khi cảm ứng là hướng dẫn cho sản phẩm tự làm — `apps/docs/src/content/foundations/spacing.md`, chuỗi `pointer: coarse` — không có trong CSS |
| Thuộc tính mode | `data-nxt-color` nhận `light`, `dark`, `auto`; `data-nxt-motion` vắng thì `@media (prefers-reduced-motion: reduce)` quyết — chuỗi `:root:not([data-nxt-motion])` trong `nxt.css` |
| CSS component đọc token | Mọi `var(--nxt-…)` dưới `packages/ui/*/src/*.css` trỏ một token có khai trong `nxt.css`; không chỗ đọc nào kèm mặc định; CSS component không gán token nào ngoài `--nxt-icon-size` cho icon con; không tệp `.ts` nào đọc `var(--nxt-` — lệnh 3 |
| Chuyển động | Chỉ bằng CSS, thời lượng và đường cong qua token `--nxt-motion-*`; mã component không import `@angular/animations`, không gọi `.animate(` — lệnh 4 |
| Example | `apps/docs/src/generated/examples.json` liệt kê id. Tuyến trần `apps/docs/src/app/app.routes.ts`, chuỗi `path: 'examples/:id'`, dựng một example trong phần tử mang `data-example-root`, báo xong bằng `data-ready`, nhận `?color=&density=` — `apps/docs/src/app/pages/example-page.ts`. Bản build có ở `dist/docs/browser`; máy chủ tĩnh `tools/docs/serve-static.mjs` |
| Template | Mã ở `apps/docs/src/examples/templates/`; `apps/docs/src/content/templates/*.md` là văn xuôi. Dữ liệu demo mang từ vựng HRM — `apps/docs/src/examples/templates/hrm-frame.ts`, chuỗi `HRM_NAV`. Tên lớp CSS của template chung chung — `.brand__headline`, `.bar__actions` |
| Chữ giao diện | Mã component mang chữ tiếng Việt viết cứng; chỉ `calendar` khai token DI cho nhãn, `format` khai token mặc định định dạng — lệnh 5; một phần nhãn là `input()` có mặc định |
| Phông | Bản build docs nạp Plus Jakarta Sans bốn dải `unicode-range` — `dist/docs/browser/media/`. **Không nạp JetBrains Mono:** `nxt.css`, chuỗi `--nxt-font-family-jetbrains-mono: "JetBrains Mono", "Cascadia Code"`, nên chữ mono của bản build rơi về phông có sẵn trên máy — lệnh 6 |
| Test | Spec component chạy bằng `@angular/build:unit-test`, runner Vitest — `angular.json`, chuỗi `"runner": "vitest"` — như CoreAndSkill; không `fakeAsync`, không `vitest/browser` — lệnh 7 |

```bash
# Chạy ở gốc bản chụp; M là thư mục chứa bản chụp
sha256sum "$M/nxt-2026-11-11.manifest.sha256"                                              # 1. PASS: 0ad357bd…
awk '/^:root \{/{r=1} r&&/^\}/{r=0} /\/\* (primitive|semantic|component) \*\//{s=$2} /^[ \t]+--nxt-/{l=$0; gsub(/^[ \t]+/,"",l); if(r) root[l]=1; else if(s=="component"){n++; if(!(l in root)) d++}} END{print n, d+0}' packages/tokens/dist/css/nxt.css   # 2. số thứ hai: dòng tầng component ở khối mode khác dòng ở :root — đo được 0
grep -rhoE 'var\(--nxt-[a-z0-9-]+,' --include='*.css' packages/ui; grep -rhE '^\s*--nxt-[a-z0-9-]+\s*:' --include='*.css' packages/ui | grep -v -- '--nxt-icon-size'; grep -rl 'var(--nxt-' --include='*.ts' packages/ui   # 3. đo được: không in gì
grep -rlE '@angular/animations|\.animate\(' --include='*.ts' packages/ui | grep -v '\.spec\.ts$'   # 4. đo được: không in gì
grep -rl 'InjectionToken<' --include='*.ts' packages/ui | grep -v '\.spec\.ts$'               # 5. đo được: calendar.ts, format-pipes.ts
grep -oE 'font-family:[^;}]{0,40}' dist/docs/browser/styles-*.css | sort -u; ls dist/docs/browser/media   # 6.
grep -rlE 'fakeAsync|vitest/browser' --include='*.spec.ts' packages/ui                       # 7. đo được: không in gì
```

### Đo ngày 2026-11-11 — CoreAndSkill (đọc, không sửa)

| Đo gì | Kết quả |
| --- | --- |
| Tên và selector | `src/FE/src/app/shared/components/button/button.component.ts`, chuỗi `selector: 'button[appButton]` — đổi tên theo ADR-0131 quyết định 7 |
| Token tầng component | Partial theo ADR-0138 — `src/FE/src/app/shared/components/button/_token.scss`, chuỗi `@use './token' as tp;` |
| Theme | `src/FE/src/app/core/theme/theme.service.ts`, chuỗi `'light' \| 'dark' \| 'system'`; script trước paint `src/FE/src/index.html`, chuỗi `setAttribute('data-theme'`; hash CSP của script ở `docs/wiki-core/fe/14-security.md:114` |
| Thứ tự lớp | `src/FE/src/styles/_lop.scss`, chuỗi `@layer cdk-overlay, core.reset` — NXT không có `cdk-overlay` trong câu khai |
| Giảm chuyển động | `src/FE/src/styles/styles.scss`, chuỗi `animation-iteration-count: 1 !important` — khối toàn cục của F63, NXT không có |
| Bảng dịch | Thư mục `src/FE/public/i18n/` chỉ có `vi.json` |
| Phông | `src/FE/public/fonts/` tự phục vụ JetBrains Mono và hai dải Plus Jakarta Sans |
| Trang trưng bày | `src/FE/src/app/platform/trung-bay/` — trang tự dựng, không dựng example NXT |

## Quyết định

Người dùng chốt bốn điều, ba điều bổ sung và thứ bậc Fiori ở *Bối cảnh*. Kiến trúc sư chốt các quyết định dưới đây, trong phạm vi đó.

### Nguồn

1. **Bản chụp ghim là nguồn duy nhất của phần chép.**
   - Ghim gồm tên bản chụp và sha256 của manifest. Giá trị ghim sống ở **đúng một chỗ**: tệp cấu hình của công cụ chép (quyết định 2). [`../Design/COMPONENTS.md`](../Design/COMPONENTS.md) mục *Mốc NXT* trỏ tới tệp đó, không chép hash ([`../../.claude/CLAUDE.md`](../../.claude/CLAUDE.md) §5). Giá trị ở *Bối cảnh* là bản ghi lúc quyết định.
   - Công cụ và bộ đo nhận vị trí bản chụp qua biến môi trường, kiểm sha256 của manifest trước khi đọc, và kiểm sha256 của từng tệp mình đọc với dòng của nó trong manifest. Lệch hay thiếu thì dừng — không dò tìm, không bỏ qua.
   - Repo gốc `D:\Manager\DesignSystem` không được đọc trong lúc chép hay đo.
   - Mã dưới `src/FE` không trỏ tới bản chụp; F69 giữ.

### Công cụ chép

2. **Một công cụ Node ở `scripts/chep-nxt/`, không thêm gói npm.**
   - Đầu vào: bản chụp ghim và bảng ngoại lệ (quyết định 6). Đầu ra: tệp ở các đích của quyết định 4, cùng một *danh sách đầu ra* — đường dẫn và sha256 của mọi tệp sinh — kèm *dấu vân tay* của lượt chạy: sha256 của mã công cụ, của bảng ngoại lệ, và giá trị ghim.
   - **Tất định:** cùng đầu vào cho cùng từng byte; xuống dòng LF.
   - **Gặp dạng không nhận ra thì dừng, không đoán:** chuỗi `nxt` còn sót sau B1 ở bất kỳ hoa thường nào; import ra ngoài bao đóng chép; khối `nxt.css` không theo khuôn đã biết; chỗ đọc token không có dòng khai.
   - Tên tệp trong thư mục công cụ do `frontend-expert` đặt.
3. **Danh sách đóng các phép biến đổi.** Ngoài năm phép dưới đây, mọi khác biệt với NXT là ngoại lệ (quyết định 6). Thêm một phép là một ADR mới.
   - **B1 — đổi tiền tố.** Bảng ánh xạ đóng, áp cho mọi tệp chép, kể cả chú thích: `nxt` → `core`, `Nxt` → `Core`, `NXT` → `CORE` ở mọi chỗ chuỗi đó đứng làm tiền tố — custom property `--nxt-`, lớp `.nxt-`, selector phần tử `nxt-` và thuộc tính `nxtX`, thuộc tính `data-nxt-`, tên lớp `@layer` `nxt.`, tên lớp TypeScript, hằng. Tên tệp, tên thư mục của NXT không mang tiền tố, giữ nguyên.
   - **B2 — đường dẫn.** Import `@nxt/ui/<x>` thành đường dẫn tương đối tới `public-api.ts` của thư mục sinh `<x>` — [ADR-0028](0028-toolchain-fe-va-ke-hoach-nang-cap.md) quyết định 7: không alias, `tsconfig*.json` không khai `paths`. `url()` tới tệp phông trỏ chỗ đặt mới.
   - **B3 — token tầng component, hoà giải với [ADR-0138](0138-token-tang-component-doc-kem-mac-dinh-tu-partial-canh-component-core-khong-gan-o-root-hay-host-siet-ngan-sach-initial.md).** Mỗi `var(--nxt-<token tầng component>)` ở bất kỳ tệp chép nào thành `var(--core-<token>, <bí danh>)`. Bí danh là vế phải của dòng khai token đó ở phần `/* component */` của khối `:root` trong `nxt.css`, đã qua B1; bí danh trỏ một token tầng component khác thì mở tiếp theo cùng cách. Phần `/* component */` của mọi khối trong `nxt.css` không vào CSS toàn cục.
   - **B4 — mật độ gọn (TK-D5).** Mỗi dòng ở phần `/* semantic */` của khối `[data-nxt-density="compact"]` thay giá trị cùng token ở `:root`. Khối mật độ thoải mái và rộng bỏ. Không thuộc tính mật độ nào trên `<html>`.
   - **B5 — dòng đầu tệp.** Mỗi tệp sinh mang được chú thích — TypeScript, CSS, SCSS, HTML — mở đầu bằng một dòng nêu: tệp do công cụ sinh, từ bản chụp nào, không sửa tay, sửa ở NXT rồi chụp lại hay khai ngoại lệ.

   **Vì sao B3 giữ đúng giao diện ở mọi mode:** lệnh 2 cho thấy bí danh của mỗi token tầng component không đổi theo mode. `var(--core-x, <bí danh>)` giải bí danh tại chính phần tử đọc, bằng token ngữ nghĩa phần tử đó kế thừa — đúng như NXT, kể cả khi mode đặt trên một cây con. Ghi đè ở `:root`, gán từ tổ tiên và gán `--core-icon-size` chạy như ADR-0138 quyết định 4, 5. NXT không gán token tầng component của chính component (lệnh 3), nên B3 không va vế *không gán* của F73.

   **Vì sao bỏ partial `_token.scss` của ADR-0138 quyết định 2:** partial có mặt để mỗi mặc định viết tay đúng một lần và khớp một dòng `DESIGN.md` §12.5. Khi công cụ sinh mặc định từ một nguồn duy nhất — `nxt.css` — không còn mặc định nào viết tay để nhân bản. Giữ partial buộc đổi CSS thuần của NXT sang SCSS, sửa `styleUrl` trong mã TypeScript, và nội suy `#{}` ở mỗi giá trị custom property — ba phép biến đổi thêm cho cùng kết quả hiển thị. Phương án E.
4. **Đích — câu (d).**

   | Nguồn trong bản chụp | Đích | Ghi chú |
   | --- | --- | --- |
   | `packages/ui/<entry>/` — mọi tệp trừ `SPEC.md`, `ng-package.json`, `package.json` | `src/FE/src/app/shared/components/<entry>/`, giữ cấu trúc con: `public-api.ts`, `src/…` | Gồm `*.spec.ts` và tệp icon đã sinh. Mọi entry point của bản chụp — TK-D9 giữ |
   | `packages/ui/styles/nxt.css` | Một tệp sinh dưới `src/FE/src/styles/` | Câu khai lớp, reset, base, tiện ích của NXT. Thay `_lop.scss` và phần trùng vai trong `styles.scss` |
   | `packages/tokens/dist/css/nxt.css` | Tệp sinh dưới `src/FE/src/styles/`, tách theo khối của chính `nxt.css` | B3, B4. Nội dung từng khối giữ nguyên; chỉ chỗ cắt tệp là của công cụ. Một tệp duy nhất mang literal màu: tệp tầng nguyên thuỷ |
   | `packages/tokens/dist/scss/_breakpoints.scss` | `src/FE/src/styles/` | Thang điểm ngắt của NXT |
   | Tệp `.woff2` dưới `dist/docs/browser/media/` và các khối `@font-face` của stylesheet bản build | `src/FE/public/fonts/` và một tệp sinh `@font-face` | Đủ các dải `unicode-range` như bản build. Không thêm gói `@fontsource-variable/*`. Phông mono: *Câu hỏi 1* |
   | `apps/docs/src/examples/**`, `apps/docs/src/generated/examples.ts`, `apps/docs/src/app/pages/example-page.ts`, bao đóng import của chúng trong `apps/docs/src`, và `apps/docs/src/styles.css` | `src/FE/src/app/platform/trung-bay/vi-du/`, giữ cấu trúc tương đối với `apps/docs/src` | Chỉ bản dev (F68). Stylesheet của app docs chỉ gắn khi trang example đang mở, không vào CSS toàn cục của app |

   **Không chép:** `packages/tokens/src` (nguồn DTCG); `packages/tokens/dist/js`, `packages/tokens/dist/json`; `packages/tokens/dist/css/brands/` — `sample` là dữ liệu demo, còn cơ chế ghi đè màu thương hiệu đã nằm sẵn trong token, [ADR-0125](0125-ca-thu-muc-styles-fe-vao-core-paths-bang-mau-du-an-cho-co-che-rieng.md) quyết định 3 giữ; mọi thứ dưới `tools/`; phần app docs ngoài bao đóng example — trang tài liệu, `content/*.md`, điều hướng, trang chủ; `apps/docs/e2e`; `dist/ui`; thư mục `docs/` và `.claude/` của NXT; `SPEC.md` — văn xuôi, [`../Design/`](../Design/) đọc và nêu nguồn bằng chữ.
5. **Thư mục đích chỉ chứa tệp sinh, trừ tệp chỉ dùng cho test.**
   - Được đặt cạnh tệp sinh: spec, harness, tệp trợ giúp `*.testing.ts` của CoreAndSkill — không mã sản phẩm nào import chúng.
   - Mọi hành vi riêng của sản phẩm — nối form với lỗi BE ở `shared/forms/`, i18n của màn, store, HTTP — nằm ngoài thư mục đích và **ghép** component sinh, như mọi nơi dùng.
   - Component riêng không có entry point NXT — sáu spec TK-D8 khi trở lại, chọn ngôn ngữ — là mã riêng, theo mọi luật của mã riêng, ngoài phạm vi bộ đo.

### Ngoại lệ — câu (e)

6. **Hai loại ngoại lệ, mỗi mục có mã, có lý do — nghiệp vụ hay Fiori (quyết định 18) — người dùng duyệt từng mục.**
   - **Ngoại lệ mã** — một chỗ phần sinh phải khác NXT. Một mục ở bảng ngoại lệ của công cụ: mã `NL-<n>`; tệp; chuỗi tìm nguyên văn và số lần khớp; chuỗi thay; lý do; dòng ở [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md) ghi người dùng duyệt; và, nếu chỗ đổi làm khác điểm ảnh hay chuyển động, chỗ tầng 1 bỏ qua — id example kèm bộ chọn hay tên thông số. Chuỗi tìm khớp khác số lần đã khai thì công cụ dừng: mục mồ côi hay NXT đã đổi chỗ đó.
   - **Ngoại lệ màn** — một màn thật bỏ hay đổi một phần template NXT vì phạm vi tính năng, hay vì Fiori theo quyết định 17. Ghi ở spec màn dưới [`../Design/Screens/`](../Design/Screens/), mục *Ngoại lệ so với template NXT*; mỗi hàng mang nhãn *Chờ duyệt:* theo [`../Design/CLAUDE.md`](../Design/CLAUDE.md) §8 tới khi người dùng duyệt.
   - **Ai đề xuất:** kiến trúc sư cho ngoại lệ mã; `design-expert` cho ngoại lệ màn. **Ai duyệt:** người dùng, từng mục. Mục chưa có dòng duyệt không vào bảng — `core-reviewer` canh.
   - **Lý do nghiệp vụ** nghĩa là chạm hợp đồng BE, quyền, dữ liệu, hay phạm vi tính năng sản phẩm. **Lý do Fiori** nghĩa là NXT lệch Fiori v1.154 trong phạm vi Fiori quyết, có trích dẫn hai phía — quyết định 17. Luật kỹ thuật của repo — cỡ tệp, đóng gói style, giá trị viết cứng, quy ước tên — không phải lý do; chúng nhường tệp sinh (quyết định 8).
   - **Lỗi của NXT** — tương phản thấp, thiếu phông — sửa ở NXT rồi chụp lại. Ngoại lệ chỉ là cầu tạm khi người dùng chọn, và gỡ ở lượt chụp lại sửa xong.
   - **Tầng 1 bỏ qua ngoại lệ chỉ theo mã của nó**, ở cả hai bên: che một vùng, bỏ một thông số chuyển động, hay loại một example — mức hẹp nhất đủ dùng, quyết định 18. Chỗ bỏ qua không khớp gì là đỏ. Ngoại lệ không khai chỗ bỏ qua thì phần đó phải giống từng điểm ảnh.
7. **Chữ giao diện của component sinh giữ nguyên văn.** Hôm nay bảng dịch chỉ có `vi.json` và chữ trong mã NXT là tiếng Việt: dịch chúng qua `ngx-translate` không có lý do nghiệp vụ nào. F8 không áp tệp sinh. Nhãn là `input()` thì nơi dùng truyền chuỗi đã dịch như mọi mã riêng. Ngày một sản phẩm cần ngôn ngữ thứ hai, đó là lý do nghiệp vụ: đề nghị NXT thêm token DI cho nhãn rồi chụp lại, hoặc ngoại lệ mã.

### Luật nhường tệp sinh

8. **Luật nào chỉ thoả được bằng cách sửa mã chép thì không áp tệp sinh.**
   - Tệp sinh không theo: tên tệp, lớp, tiền tố selector ở [`../quy-uoc/fe-ui-conventions.md`](../quy-uoc/fe-ui-conventions.md) §1.5 và rule ESLint `@angular-eslint/component-selector`; F8, F22, F55, F70, F71; luật spec F66, F72 và [ADR-0130](0130-chuyen-vitest-mot-buoc-moi-spec-chay-chromium-playwright-san-f15-sang-vitest-config.md) quyết định 6–8; luật 2 của [`../Design/DESIGN.md`](../Design/DESIGN.md) §1 và [ADR-0133](0133-css-component-doc-moi-token-ngu-nghia-khong-doc-nguyen-thuy-khong-doc-token-component-khac.md) quyết định 2 — NXT đọc vài token nguyên thuỷ và `pagination` đọc token của `form-field`, chép nguyên.
   - Tệp sinh vẫn theo F1, F2, F11, F64, F69 — thoả bằng cấu tạo. Vi phạm thì công cụ dừng hay build đỏ; không sửa tay.
   - Mọi cổng cần biết tệp nào là tệp sinh đọc đúng một nguồn: danh sách đầu ra của công cụ. Không chép danh sách sang cấu hình nào khác.
   - Spec của NXT không chạy được trong bộ chạy của CoreAndSkill thì loại khỏi chép bằng một ngoại lệ mã, lý do *môi trường test*; không sửa spec.
   - API NXT đánh dấu `@deprecated` chép theo; mã riêng không gọi nó — review canh.
   - Mã riêng vẫn theo mọi luật.

### Bộ đo — câu (f)

9. **Tầng 1 của bộ đo — so với bản build NXT, cùng một Chromium, không lưu ảnh chuẩn nào trong repo.** Tầng 2 — so với Fiori — ở quyết định 19.
   - **Chỗ đặt:** `src/FE/e2e/nxt/`, cấu hình riêng `src/FE/playwright.nxt.config.ts`, script npm `e2e:nxt` trong `src/FE`. Không là project của `playwright.config.ts`: lưới giao diện chạy ở CI, bộ đo cần bản chụp.
   - **Hai máy chủ:** CoreAndSkill qua `ng serve --configuration e2e` như lưới; NXT là `dist/docs/browser` của bản chụp, phục vụ bằng `tools/docs/serve-static.mjs` của chính bản chụp sau khi qua kiểm manifest, ở một cổng riêng.
   - **Phía NXT chụp trong cùng lượt, hoặc đọc từ một bộ ảnh và thông số đã chụp trước** từ bản chụp, lưu ngoài repo, kèm manifest ghi sha256 manifest bản chụp, phiên bản Chromium, khung nhìn. Manifest không khớp lượt đang chạy thì chụp lại phía NXT — một bộ ảnh cũ không bao giờ thành chuẩn im lặng.
   - **Bước 0:** công cụ chép chạy chế độ kiểm — quyết định 10.
   - **Phủ:** mọi id trong `apps/docs/src/generated/examples.json` của bản chụp. Id thiếu trên trang trưng bày là đỏ, trừ example bị loại bằng ngoại lệ mã.
   - **Ma trận:** mỗi example × sáng, tối × các khung nhìn của lưới ([ADR-0117](0117-luoi-giao-dien-playwright-do-dom-theo-spec-design-axe-aa-api-gia-anh-chi-tham-khao.md) QC3). Phía NXT nhận `?color=<…>&density=compact`; phía CoreAndSkill đặt `data-core-color`, mật độ đã gọn theo B4.
   - **Bất định khử ở cả hai bên như nhau:** đồng hồ cố định; `Math.random` gieo cùng hạt; con trỏ nháy ẩn; chờ `data-ready`, `document.fonts.ready` và mọi hoạt ảnh hữu hạn kết thúc; hoạt ảnh lặp dừng ở thời điểm 0.
   - **Điểm ảnh:** chụp phần tử gốc của example ở hai bên. Khác kích thước là đỏ. **Ngưỡng: 0 điểm ảnh khác.** So và dựng ảnh khác biệt bằng canvas trong trình duyệt, không thêm gói. Nới ngưỡng chỉ khi một lượt chạy chứng minh bất định không khử được, ghi một dòng nhật ký kèm ảnh; không nới để che một khác biệt thật.
   - **Chuyển động:** (1) lúc nghỉ, `transition-*` và `animation-*` đã tính của mọi phần tử trong gốc example; (2) sau mỗi bước kịch bản, danh sách `document.getAnimations()` — loại, tên, thuộc tính, thời lượng, trễ, đường cong, số lần lặp, chiều, `fill`, khung hình qua `getKeyframes()`; (3) chạy thêm một tổ hợp sáng với `reducedMotion: 'reduce'`. Tên đã chuẩn hoá tiền tố trước khi so; khác là đỏ. Đọc thông số từ trình duyệt thay vì chụp khung hình giữa chừng: không phụ thuộc thời điểm chụp.
   - **Kịch bản tương tác:** example có phần tử mở lớp nổi — hộp thoại, ngăn kéo, menu, ô chọn, chú giải, thông báo, chọn ngày, popover — có ít nhất một kịch bản mở nó; control form có một kịch bản focus bằng bàn phím. Kịch bản tìm phần tử theo vai, nên chạy y hệt ở hai bên. Example không cần kịch bản khai *tĩnh* trong danh sách kịch bản; id mới không có trong danh sách là đỏ.
   - **Chỗ bỏ qua:** chỉ theo mã ngoại lệ (quyết định 6, 18).
   - **Ảnh và báo cáo** vào thư mục kết quả mà `.gitignore` của FE loại; không commit.
   - **Không chạy ở CI** — CI không có bản chụp; *Câu hỏi 2*.
   - **Phạm vi:** example và template trong trang trưng bày. Màn thật là mã riêng ghép từ component sinh; chúng do lưới giao diện và mốc duyệt bằng mắt canh — *Câu hỏi 3*.
   - **ADR-0117 QC4 giữ cho lưới giao diện.** Lý do QC4 bác ảnh chuẩn — ảnh lưu trong repo thành nguồn giao diện thứ hai cạnh `docs/Design/`, và render khác nhau giữa Windows và Linux — không chạm bộ đo này: chuẩn là bản chụp NXT người dùng đã chọn làm nguồn, chụp trên cùng máy và cùng Chromium với phía CoreAndSkill, không vào repo.

### Cấm sửa tay và cập nhật khi NXT đổi — câu (g)

10. **Cấm sửa tay ép bằng chế độ kiểm của công cụ.**
    - Chế độ kiểm sinh lại toàn bộ từ bản chụp vào thư mục tạm, rồi so từng byte với cây làm việc: tệp sinh, danh sách đầu ra, dấu vân tay. Khác là đỏ — một tệp sinh bị sửa, công cụ hay bảng ngoại lệ đổi mà chưa sinh lại, hay một tệp sinh bị xoá.
    - Chạy ở bước 0 của `e2e:nxt`, nên mọi lượt chạy bộ đo cũng kiểm sửa tay.
    - **Ai chạy:** `frontend-expert` cuối mỗi lượt chạm thư mục đích, `src/FE/src/styles/`, trang trưng bày, theme hay `index.html`; `core-reviewer` đọc kết quả trong báo cáo lượt; người dùng trước khi commit.
    - **Phần ở CI** — so sha256 của tệp sinh với danh sách đầu ra, không cần bản chụp — **chưa dựng**, theo [ADR-0114](0114-bo-so-no-luat-ve-rules-viec-ton-sang-issues-review-khong-sinh-viec-stop-chan-review-mot-lan-go-nhanh-chua-co-src.md); `kích hoạt: lần đầu một sửa tay vào tệp sinh tới được commit`.
    - **Chép lại khi NXT đổi:**
      1. Người dùng chụp bản mới ngoài repo: thư mục, manifest, README.
      2. Kiến trúc sư ghi một dòng nhật ký đổi mốc; `frontend-expert` đổi giá trị ghim ở cấu hình công cụ.
      3. Chạy công cụ. Ngoại lệ mồ côi làm công cụ dừng: kiến trúc sư đề xuất gỡ hay sửa mục, người dùng duyệt.
      4. Diff của tệp sinh là diff của NXT; mã riêng — nơi dùng, màn — sửa theo khi build hay test đỏ.
      5. Mọi cổng xanh, gồm `e2e:nxt`.
      6. `design-expert` sửa [`../Design/`](../Design/): mốc, entry point mới hay mất. API công khai đổi phá vỡ thì kiến trúc sư ghi mục *dự án phải làm gì* ở `CHANGELOG.md` theo [`../quy-uoc/repo-artifact.md`](../quy-uoc/repo-artifact.md) §15.2.
      7. Người dùng commit.

### Theme và mật độ — câu (c)

11. - **Mật độ:** chỉ gọn, bằng B4 — người dùng chốt. Không bộ chọn, không chuyển theo cảm ứng, không thuộc tính mật độ.
    - **Theme theo hợp đồng thuộc tính của NXT sau B1:** `data-core-color` nhận `light`, `dark`, `auto` trên `<html>`. `ThemeService`, script trước paint và hash CSP của nó đổi theo; giá trị đã lưu `system` đọc thành `auto`. Mặc định `light` giữ — [`../Design/DESIGN.md`](../Design/DESIGN.md) §8, ADR-0132 quyết định 4; app docs của NXT mặc định `auto`, đó là lựa chọn của app docs, không phải của `packages/ui`. Giữ `data-theme` buộc công cụ đổi bộ chọn của khối màu — phương án G.
    - **Giảm chuyển động theo NXT:** vắng `data-core-motion` thì `@media (prefers-reduced-motion: reduce)` quyết; không nút ép chuyển động.

### Quyết định cũ bị đảo

12. Điểm 2 của người dùng đảo các quyết định dưới đây. Hai mươi bảy điểm của bảng đối chiếu áp vào [`../Design/`](../Design/) theo lượt của `design-expert` (*Việc thi công*), mỗi spec ghi dòng lịch sử của chính nó; bảng này chỉ giữ chỗ một quyết định đã ghi bị lật.

    | Quyết định cũ | Nội dung | Thành |
    | --- | --- | --- |
    | ADR-0131 quyết định 7 | Chép một lần rồi tách; đổi tên tệp, lớp, selector theo §1.5, tiền tố `app`; F55, F8, F22, luật spec ADR-0130 áp lúc chép | Chép lại bằng công cụ mỗi lần đổi mốc; chỉ B1–B5; các luật đó nhường tệp sinh |
    | ADR-0131 quyết định 8 | Chỉ chép từ commit đã đẩy; chép lại bằng diff tay; không chép API deprecated | Bản chụp ghim; công cụ; API deprecated chép theo |
    | ADR-0131 quyết định 2 vế *CoreAndSkill quyết API*, quyết định 18 vế *CoreAndSkill thêm điểm mở rộng và ghi độ lệch* | API do CoreAndSkill chỉnh | API của component sinh là API NXT; điểm mở rộng thêm ở NXT, hoặc ngoại lệ mã |
    | ADR-0131 quyết định 4 (TK-D12) | Màn ghép từ pattern | Màn có template NXT dựng theo template; ghép từ pattern chỉ còn cho màn không có template |
    | ADR-0131 quyết định 12 | `AuthCard`, `Footer` là component riêng | Bỏ; khung xác thực theo template đăng nhập của NXT, nội dung câu giới thiệu là khe của dự án |
    | ADR-0132 quyết định 3 vế *không chép `data-nxt-*`*, quyết định 4 vế `data-theme` | Theme qua `data-theme` | `data-core-color` — quyết định 11 |
    | ADR-0132 quyết định 3 vế *không chép khối khai lại bao đóng* | | Phần ngữ nghĩa của khối màu chép nguyên; phần tầng component bỏ theo B3 |
    | ADR-0132 quyết định 5, 6 | Chép giá trị một lần rồi tự bảo trì; giá trị sống ở `DESIGN.md` | Công cụ sinh; `DESIGN.md` không chép giá trị — D30 viết lại ở lô 1 |
    | ADR-0132 quyết định 10 | `cdk-overlay` đứng đầu câu khai lớp | Câu khai lớp của tệp sinh từ `packages/ui/styles/nxt.css` |
    | ADR-0132 quyết định 12, F63 | Khối toàn cục ép `0.01ms !important` | Chế độ chuyển động của NXT; F63 *Hết áp dụng* khi CSS toàn cục là tệp sinh |
    | ADR-0132 quyết định 13 | Hai dải phông sans | Đủ các dải như bản build NXT; phông mono — *Câu hỏi 1* |
    | ADR-0132 quyết định 14, đường 2 | Thêm tay một icon vào tệp dữ liệu | Thêm ở NXT rồi chụp lại, hoặc ngoại lệ mã |
    | ADR-0133 quyết định 2 | Lượt chép đổi chỗ đọc nguyên thuỷ, đọc token component khác, ghi *Độ lệch* | Chép nguyên văn; bảng *Độ lệch* bỏ khỏi spec |
    | ADR-0138 quyết định 2, 3 | Partial `_token.scss`, `@use` partial ở chỗ đọc chéo | Mặc định sinh tại chỗ đọc — B3; partial xoá. Quyết định 1, 4–8 giữ |
    | Luật focus ô nhập 2026-10-05 và chốt 2026-11-11 | Viền màu chữ trong ô | Vòng focus của NXT |
    | Chốt 2026-11-11, ô bảng | Xuống dòng, bề rộng tối đa | Một dòng, cắt bằng dấu ba chấm — người dùng xác nhận. **Chờ đối chiếu Fiori trước khi thi công** — quyết định 20: bảng responsive của Fiori cho chữ xuống dòng; nếu NXT `table` ứng với nó thì điểm này đảo lại thành ngoại lệ Fiori |
    | Chốt 2026-11-11, hover theme tối | Bậc riêng của CoreAndSkill | Bậc của NXT; nếu hover khó thấy thì báo NXT sửa ở nguồn — người dùng xác nhận |
    | Các hành vi *giữ kiểu CoreAndSkill* — thông báo, hộp xác nhận | | Hành vi và chuyển động NXT nguyên văn |

    **Không đảo:** TK-D5 — người dùng chốt lại; TK-D9 phủ đủ; F68 trang trưng bày chỉ bản dev; F69; ADR-0138 quyết định 8 về ngân sách.

    **Ngang chức năng khi thay component hiện có bằng component sinh** (ADR-0131 quyết định 17, F67): hành vi bản hiện có làm mà NXT không làm thì *bỏ có chủ đích* — người dùng đã duyệt chung ở điểm 2 — trừ hành vi chạm nghiệp vụ; hành vi đó thành ngoại lệ mã, hay câu hỏi cho người dùng.
13. **Ngoại lệ màn ban đầu** — tính năng có trong template NXT mà CoreAndSkill không làm, vì ngoài phạm vi TK-D6: ghi nhớ đăng nhập; quên mật khẩu; đăng nhập một lần; nút trợ giúp; chuông thông báo; tab có số đếm; cột chọn và thao tác hàng loạt; nhập Excel; ngăn kéo chi tiết có nút trước, sau; tô sáng dòng mới kèm hoàn tác; sửa tại chỗ ở trang chi tiết; tiêu đề nhóm và số đếm trong dải điều hướng — cần đổi hợp đồng meta-menu; dòng phiên bản ở chân. Câu giới thiệu và các điểm nổi bật ở panel đăng nhập là **khe của dự án**: Core không viết nội dung. `design-expert` ghi từng mục vào spec màn theo quyết định 6, mang *Chờ duyệt:*.

### Thứ tự lô

14. 1. **Lô 0 — chỉ tài liệu, song song với lô 1.** `design-expert` đối chiếu Fiori theo quyết định 17, 20 trước, rồi áp bảng đối chiếu vào `docs/Design/` — điểm nào Fiori nói khác thì theo Fiori, thành đề xuất ngoại lệ chờ người dùng duyệt; kiến trúc sư sửa quy ước, sổ chủ quyền theo *Bảng chuyển tiếp*.
    2. **Lô 1 — công cụ, phần nền:** token theo B3, B4, CSS toàn cục, điểm ngắt, phông; theme theo quyết định 11; chế độ kiểm.
    3. **Lô 2 — công cụ, phần component và example:** chép mọi entry point và example; xoá component hiện có; chuyển mọi nơi dùng sang tên lớp và selector sinh; trang trưng bày dựng example. `test-engineer` dựng bộ đo song song, theo hợp đồng tuyến example của quyết định 9. Lô xong khi `e2e:nxt` xanh.
    4. **Lô 3 — màn thật dựng lại theo template**, với ngoại lệ màn của quyết định 13.

    Phiên chính đề xuất dựng màn trước công cụ chép component, vì lệch nằm nhiều ở màn. Không chọn thứ tự đó vì hai lẽ. Template NXT gọi component bằng selector của NXT: dựng màn sau lô 2 thì markup màn theo template chỉ khác tiền tố; dựng trước thì màn viết trên component hiện có rồi viết lại ở lô 2, người dùng duyệt hai lần. Và bộ đo — thước đo duy nhất của *giống 100%* — chỉ có sau lô 2.

### Luật

15. Sinh ba luật ở [`../RULES-FE.md`](../RULES-FE.md): **F74** — phần chép là đầu ra của công cụ, không sửa tay; **F75** — tầng 1, example và template dựng bằng mã sinh giống bản build của bản chụp tới điểm ảnh và thông số chuyển động; **F76** — tầng 2, mỗi ngoại lệ Fiori có ca phù hợp Fiori neo trích dẫn. Cả ba `📐` tới khi công cụ và bộ đo chạy. Luật cũ đổi phạm vi hay hết áp dụng ở lô mà mã của chúng đổi — *Bảng chuyển tiếp*.

### Fiori v1.154 trên NXT

16. **Thứ bậc nguồn: Fiori v1.154 → NXT → CoreAndSkill.**
    - Trong phạm vi Fiori quyết, Fiori thắng NXT; ngoài phạm vi đó, NXT là nguồn. CoreAndSkill chỉ khác hai nguồn trên bằng ngoại lệ có mã.
    - **Phạm vi Fiori quyết — mặc định tới khi người dùng trả lời *Câu hỏi 5*:** hành vi, khuôn trang, vị trí hành động, luồng xử lý đối tượng, quy tắc nội dung — xuống dòng, cắt chữ, trạng thái giá trị, trạng thái rỗng — bản đồ phím, focus. Nhận diện thị giác — phông, bảng màu, bo góc, bóng, bộ icon, kích thước control — theo NXT. Đây là ranh giới NXT ADR-011 tự đặt, nên phần NXT đã làm theo Fiori không phải đối chiếu lại từ đầu.
    - **Trong Fiori, thứ bậc nguồn:** trang hướng dẫn người dùng đã lưu thắng mã OpenUI5 1.154.0; không có trang hướng dẫn cho chỗ đó thì hành vi mặc định của control OpenUI5 là chuẩn; hai nguồn Fiori nói khác nhau thì hỏi người dùng.
    - **Ghim nguồn Fiori:** thư mục OpenUI5 cùng `README.txt` ghi sha256 từng gói, sha256 của README ở *Bối cảnh*; trang hướng dẫn người dùng lưu thêm vào cùng chỗ ngoài repo, kèm một dòng sha256. Bản Fiori khác 1.154 là một quyết định mới của người dùng.
17. **Phán NXT lệch Fiori — ai, bằng gì.**
    - **Đề xuất:** `design-expert`, khi đối chiếu một component hay một màn. Mỗi đề xuất có **hai trích dẫn**: phía Fiori — trang hướng dẫn đã lưu cùng mục, hay tệp OpenUI5 kèm chuỗi tìm được; phía NXT — tệp trong bản chụp kèm chuỗi. Không có trích dẫn Fiori thì không phải lệch, chỉ là ý kiến.
    - **Soát:** kiến trúc sư — trích dẫn có thật, chỗ đó nằm trong phạm vi Fiori quyết, và chỗ đó không phải chỗ NXT cố ý khác Fiori mà người dùng đã giữ.
    - **Duyệt:** người dùng, từng mục, như mọi ngoại lệ. Đúng câu người dùng chốt, mục được duyệt áp **ngay** bằng ngoại lệ, không chờ NXT.
    - **Báo NXT cùng lúc.** Khi bản chụp sau đã theo Fiori, chuỗi tìm của ngoại lệ không còn khớp, công cụ dừng vì mục mồ côi, và mục được gỡ — ngoại lệ Fiori tự hết hạn.
    - Chỗ lệch chạm nhiều component cùng lúc — thứ tự nút trong mọi nhóm hành động, kích thước control — thì sửa ở NXT rồi chụp lại rẻ hơn một chuỗi ngoại lệ; kiến trúc sư nêu điều đó khi soát, người dùng chọn đường.
18. **Ghi ngoại lệ Fiori.** Cùng bảng ngoại lệ của công cụ (quyết định 6), lý do `fiori`, thêm ba trường: trích dẫn Fiori, trích dẫn NXT, mã ca phù hợp Fiori (quyết định 19). Ở tầng 1, mục chỉ ra chỗ bộ đo bỏ qua, theo mức hẹp nhất đủ dùng:
    - một vùng mặt nạ trên một example;
    - một thông số chuyển động trên một phần tử;
    - loại trọn một example khỏi tầng 1 — khi chỗ đổi lan khắp example, như cách xuống dòng của mọi ô bảng.
    Mỗi chỗ bỏ qua mang mã ngoại lệ; không khớp gì là đỏ. Báo cáo tầng 1 in danh sách example bị loại và vùng bị che theo mã, để thấy tầng 1 đang phủ hẹp đi bao nhiêu.
19. **Tầng 2 — ca phù hợp Fiori.**
    - **Chỗ:** `src/FE/e2e/fiori/`, chạy trong `npm run e2e` cùng lưới giao diện — **có ở CI**.
    - **Một ca:** một trích dẫn Fiori; một phép kiểm trên CoreAndSkill — DOM, ARIA, phím, focus, cách xuống dòng, giá trị đã tính; giá trị mong đợi ghi trong ca, cạnh trích dẫn, để CI chạy không cần thư mục OpenUI5; và một trong hai nhãn — mã ngoại lệ Fiori mà ca chứng minh, hoặc *NXT đã phù hợp*.
    - **Ca *NXT đã phù hợp*** canh lần chụp lại: bản chụp mới làm đỏ một ca như vậy thì NXT vừa lệch Fiori — phát hiện bằng máy, không chờ một lượt đối chiếu.
    - **Không so điểm ảnh với trang OpenUI5:** trong phạm vi mặc định, nhận diện thị giác của NXT khác Horizon ở mọi điểm ảnh — phương án L.
    - Ngoại lệ Fiori không có ca nào là đỏ; ca trỏ mã ngoại lệ không còn là đỏ.
20. **Điểm chờ đối chiếu Fiori trước khi thi công** — `design-expert` đối chiếu ở lô 0, kiến trúc sư soát, người dùng duyệt:
    - Ô bảng xuống dòng hay cắt một dòng — NXT `table` ứng với bảng responsive hay bảng lưới của Fiori.
    - Phân trang của NXT so với cách Fiori nạp thêm dòng cho bảng.
    - Mọi điểm còn lại của bảng đối chiếu ngày 2026-11-11 có quy tắc Fiori tương ứng.
    - Bốn chỗ NXT cố ý khác Fiori ở NXT ADR-011 — *Câu hỏi 5*.
    - Kích thước mật độ Compact — *Câu hỏi 6*.

    Điểm nào chưa có kết quả đối chiếu thì chưa thi công.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Sửa tay hai mươi bảy điểm, giữ *chép một lần rồi tách*

Phương án đơn giản nhất.

**Được:** không công cụ, không bộ đo; mỗi điểm một lượt nhỏ; không đổi tên lớp, selector nào.

**Mất:** cơ chế sinh ra lệch vẫn còn — mỗi lượt sau lại có quyền đổi có lý do. Không gì đo được đã giống chưa; lần chép lại từ NXT vẫn là diff tay trên các tệp đã đổi tên.

**Vì sao loại:** trái điểm 1 của người dùng; và không chạm nguyên nhân đã đo — lệch đến từ quyết định, không từ chép sai.

### Phương án B — Chỉ bộ đo, không công cụ: chép tay rồi sửa tới khi bộ đo xanh

**Được:** không viết công cụ; bộ đo vẫn bắt mọi khác biệt nhìn thấy được.

**Mất:** khác biệt không nhìn thấy — logic, bản đồ phím, ARIA, nhánh lỗi — không ai bắt. Mỗi lần NXT đổi lại là một lượt chép tay. *Cấm sửa tay* không có định nghĩa máy kiểm được.

**Vì sao loại:** điểm 1 cần một ranh giới kiểm được giữa *chép* và *sửa*; chỉ đầu ra của một công cụ tất định cho ranh giới đó.

### Phương án C — Phụ thuộc gói `@nxt/ui`

**Được:** không chép; NXT sửa thì CoreAndSkill nhận ngay.

**Mất:** như ADR-0131 phương án B: NXT chưa phát hành gói; bản clone theo [ADR-0016](0016-phan-phoi-core-bang-clone.md) không tự build được.

**Vì sao loại:** người dùng loại ở điểm 1.

### Phương án D — Token tầng component theo đúng cơ chế NXT: khai toàn cục ở `:root` và khai lại trong khối mode

**Được:** CSS component chỉ qua B1, không B3; diff với NXT sạch nhất; `getPropertyValue` và DevTools thấy giá trị token.

**Mất:** lật lựa chọn người dùng chốt sáng 2026-11-11 ở ADR-0138 — token đi cùng component, CSS toàn cục chỉ giữ nền. CSS toàn cục mang lại phần khai tầng component, gần một nửa số byte thô của stylesheet toàn cục theo số đo của ADR-0138, ở mọi màn kể cả đăng nhập.

**Vì sao loại:** B3 cho cùng giá trị nhìn thấy ở mọi mode (lệnh 2), nên không có điểm ảnh nào buộc lật một lựa chọn của người dùng. Người dùng muốn theo đúng cơ chế NXT thì chọn ở *Câu hỏi 4*.

### Phương án E — Giữ partial `_token.scss` của ADR-0138: công cụ đổi `.css` thành `.scss`, sinh partial, đọc `tp.$x`

**Được:** giữ nguyên ADR-0138 quyết định 2; một tệp liệt kê token tầng component của mỗi component.

**Mất:** ba phép biến đổi thêm cho cùng kết quả — đổi đuôi tệp, sửa `styleUrl` trong mã TypeScript, nội suy `#{}` ở giá trị custom property, bẫy im lặng ADR-0138 đã nêu. Lẽ của partial — một chỗ viết tay mỗi mặc định — mất khi không còn mặc định nào viết tay.

**Vì sao loại:** danh sách phép biến đổi phải ngắn nhất có thể; mỗi phép thêm là một chỗ công cụ có thể làm sai mà bộ đo điểm ảnh không bắt.

### Phương án F — Chép nguyên cả ba khối mật độ, đặt `data-core-density="compact"` cố định trên `<html>`

**Được:** công cụ không cần B4; CSS token giống NXT từng khối.

**Mất:** thêm một thuộc tính mật độ mà ADR-0132 quyết định 3 đã loại; hai khối không dùng đi theo bundle; một dự án hạ nguồn đổi được mật độ bằng một thuộc tính mà người dùng đã chốt là không có.

**Vì sao loại:** người dùng chốt chỉ gọn và giữ nguyên ADR-0132 quyết định 3 về mật độ; B4 là một phép gộp khối, cùng cách công cụ đã đọc khối cho B3.

### Phương án G — Giữ `data-theme`: công cụ đổi bộ chọn của khối màu

**Được:** `ThemeService`, script trước paint, hash CSP không đổi.

**Mất:** một phép biến đổi thường trực ngoài tiền tố, phụ thuộc hình dạng bộ chọn của NXT; giá trị `auto` của NXT không có tương ứng một-một với *không thuộc tính* của CoreAndSkill.

**Vì sao loại:** đổi mã riêng một lần rẻ hơn một phép biến đổi phải đúng ở mọi lần chụp lại.

### Phương án H — Ảnh chuẩn hay bản chụp vào repo để CI chạy bộ đo

**Được:** bộ đo chạy ở mọi PR, không phụ thuộc máy dev.

**Mất:** ảnh chuẩn trong repo là đúng phương án B mà ADR-0117 đã bác — render khác giữa Windows và Linux, image Docker. Đưa bản build và mã nguồn NXT vào repo thì mỗi lần chụp lại thêm vài MB vào lịch sử vĩnh viễn, và mọi bản clone theo ADR-0016 mang theo. Không đảo được: lịch sử git không gỡ được.

**Vì sao loại:** chi phí không đảo được thuộc người dùng quyết — *Câu hỏi 2*. Mặc định là cách đảo được.

### Phương án I — Ngưỡng điểm ảnh có dung sai từ đầu

**Được:** không đỏ vì khử răng cưa.

**Mất:** dung sai che đúng loại lệch người dùng chê — một điểm ảnh viền, một bậc màu hover.

**Vì sao loại:** hai bên render trong cùng trình duyệt, cùng máy, cùng phông, cùng lượt; bố cục giống nhau thì điểm ảnh giống nhau. Chưa có bằng chứng về bất định.

### Phương án J — So chuyển động bằng chụp khung hình giữa chừng

**Được:** thấy đúng thứ người nhìn thấy.

**Mất:** khung hình phụ thuộc thời điểm chụp; hai trang khởi động lệch nhau vài mili giây là đỏ giả.

**Vì sao loại:** `document.getAnimations()` cho đúng thông số NXT khai, không phụ thuộc thời điểm.

### Phương án K — Bộ đo là một section của `scripts/fe-gate.sh`, bỏ qua khi thiếu bản chụp

**Được:** một lệnh cổng duy nhất.

**Mất:** ở CI section luôn *bỏ qua* — một cổng xanh rỗng.

**Vì sao loại:** cổng không chạy phải nhìn thấy là không chạy; cột trạng thái của F75 nói thẳng.

### Phương án L — Tầng 2 so điểm ảnh với một trang OpenUI5 dựng cùng nội dung

**Được:** một phép so tự động cho mọi thứ Fiori quyết, không phải viết từng ca.

**Mất:** trong phạm vi mặc định, phông, màu, bo góc của NXT khác Horizon ở mọi điểm ảnh, nên phép so đỏ khắp nơi và không chỉ ra được chỗ lệch hành vi. Phải dựng và vận hành một trang UI5 chạy từ gói đã tải — một hạ tầng thứ hai. DOM của hai bên khác hẳn, nên không kịch bản nào chạy y hệt.

**Vì sao loại:** so điểm ảnh chỉ có nghĩa khi hai bên cùng nhận diện thị giác. Nếu người dùng chọn Fiori quyết cả thị giác (*Câu hỏi 5*, phương án c) thì xét lại cùng phương án M.

### Phương án M — Chép OpenUI5 hay UI5 Web Components thay vì NXT

**Được:** nguồn chép chính là bản cài đặt của Fiori; không có tầng lệch NXT ↔ Fiori.

**Mất:** thêm một phụ thuộc ngoài lớn hay một khối mã ngoài lớn; nhận diện thị giác của NXT mất; mọi việc NXT đã làm cho CoreAndSkill bỏ đi.

**Vì sao loại:** người dùng chốt chép NXT (điểm 1, điểm 2 của lần chốt Fiori). Chỉ xét lại nếu người dùng chọn Fiori quyết cả thị giác.

## Hệ quả

### Tích cực

- *Giống NXT* có định nghĩa máy kiểm được: cùng điểm ảnh, cùng thông số chuyển động, trên mọi example của bản chụp.
- Lệch có chủ đích không còn đường vào im lặng: mỗi khác biệt là một mục có mã, có lý do, có dòng duyệt, và bộ đo đỏ khi mục mồ côi.
- Chép lại khi NXT đổi là chạy một lệnh; diff của tệp sinh là diff của NXT.
- Lỗi giao diện sửa một lần ở NXT, chảy sang CoreAndSkill ở lần chụp sau.
- Token tầng component vẫn đi cùng component; lựa chọn người dùng chốt ở ADR-0138 giữ nguyên.
- Spec của NXT chép theo thành ca ghim hành vi miễn phí.
- Không gói npm nào thêm.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **CoreAndSkill mất quyền tự chỉnh component** | Mọi cải tiến — API, hành vi, nhãn — đi qua NXT rồi một lần chụp lại, hoặc một ngoại lệ người dùng duyệt. Sửa một lỗi gấp là việc trên hai repo |
| **Lỗi của NXT sang nguyên văn** | Mã NXT đang `beta`. Một lỗi chưa ai thấy bên NXT vào CoreAndSkill qua công cụ, và bộ đo xanh vì hai bên giống nhau |
| **Bộ đo và phép kiểm sửa tay chỉ chạy trên máy có bản chụp** | CI không bắt sửa tay hay lệch giao diện. Chặn dựa vào `frontend-expert` chạy cuối lượt, `core-reviewer` đọc kết quả, người dùng chạy trước commit |
| **Bản chụp nằm trên một máy** | Mất thư mục là mất chuẩn. Manifest chỉ xác nhận một bản dựng lại có trùng byte hay không, không dựng lại được |
| **Một lượt đổi lớn, một lần** | Mọi nơi dùng đổi tên lớp và selector — `appButton` thành `coreButton`; harness, spec riêng, neo lưới viết lại; partial `_token.scss` vừa thi công theo ADR-0138 bị xoá |
| **Luật kỹ thuật không còn với tới phần lớn mã component** | F22, F55, F71, F8 và luật spec không áp tệp sinh: tệp vượt ngưỡng cỡ, `px` viết cứng, chữ tiếng Việt viết cứng vào Core hợp lệ. Chất lượng phần đó là của NXT; review của CoreAndSkill mất đòn bẩy |
| **Ngôn ngữ thứ hai đắt** | Chữ giao diện của component chỉ có tiếng Việt. Sản phẩm cần ngôn ngữ khác phải đợi NXT thêm token nhãn, hoặc khai ngoại lệ ở mọi chỗ chữ viết cứng |
| **`docs/Design/` mất quyền quyết giá trị** | Hướng *Design quyết, code đuổi theo* thành *NXT quyết, công cụ sinh, Design ghi mốc và ngoại lệ*. `DESIGN.md` không còn giữ giá trị token; D30 viết lại |
| **"100%" chỉ được máy bảo đảm ở example và template** | Màn thật ghép từ component sinh nhưng là mã riêng; chỗ màn lệch template chỉ lưới giao diện và mắt người duyệt thấy |
| **Dữ liệu demo HRM nằm trong cây Core** | Example và template chép sang trang trưng bày mang từ vựng HRM. Chỉ bản dev, không mã Core nào đọc — nhưng mọi bản clone mang theo |
| **Chạy bộ đo tốn thời gian mỗi lượt** | Mọi example × hai theme × các khung nhìn, cộng kịch bản tương tác — chưa đo |
| **Ngưỡng 0 có thể đỏ vì bất định chưa biết** | Chưa đo. Mỗi lần nới là một dòng nhật ký có bằng chứng |
| **Ngân sách có thể vỡ** | Nếu bản sinh đẩy `initial` qua 700 kB của ADR-0138 quyết định 8 thì lượt dừng, người dùng chọn |
| **Hai chuẩn, một phải phán bằng người** | NXT so được bằng máy; Fiori chỉ đọc được qua mã OpenUI5 và trang người dùng lưu. Mỗi chỗ lệch Fiori cần một lượt đối chiếu, một lượt soát, một lần người dùng duyệt. Chỗ không ai đối chiếu thì lệch mà không ai biết — ca *NXT đã phù hợp* chỉ canh chỗ đã từng được đối chiếu |
| **Tầng 1 phủ hẹp dần theo ngoại lệ Fiori** | Mỗi ngoại lệ Fiori che một vùng hay loại một example khỏi phép so với NXT. Ở chỗ đó, chỉ ca tầng 2 canh — và ca tầng 2 kiểm một quy tắc, không kiểm điểm ảnh |
| **CoreAndSkill khác NXT tới khi NXT sửa** | Áp ngay bằng ngoại lệ nghĩa là có khoảng thời gian hai bên khác nhau có chủ đích; NXT không sửa thì khoảng đó không đóng |
| **Nguồn Fiori không trọn** | Trang hướng dẫn chặn truy cập tự động; OpenUI5 là một cách cài đặt, không phải lời hướng dẫn. Chỗ hướng dẫn và mã khác nhau mà không ai lưu trang thì phán theo mã — có thể sai ý Fiori |
| **Thứ tự lô chậm lại** | Lô 0 phải đối chiếu Fiori trước khi áp bảng đối chiếu; điểm chưa đối chiếu không thi công |

### Dấu hiệu quyết định này bắt đầu sai

- Bảng ngoại lệ mã dài dần qua mỗi lần chụp lại — CoreAndSkill đang tách khỏi NXT qua cửa ngoại lệ.
- Ngưỡng điểm ảnh phải nới lần thứ hai.
- Một sửa tay vào tệp sinh tới được commit — dựng phần CI của F74.
- Một lệch giao diện tới được `main` vì không ai chạy `e2e:nxt` — xét *Câu hỏi 2*.
- Người dùng chê một màn thật trong khi bộ đo xanh — xét *Câu hỏi 3*.
- NXT không còn được phát triển, hay người dùng muốn CoreAndSkill tự chỉnh component — lật về *chép rồi tách*.
- Ngoại lệ Fiori không hết hạn qua hai lần chụp lại — NXT không theo Fiori, thứ bậc nguồn đang tách CoreAndSkill khỏi NXT; xét phương án M, hay đổi ranh giới phạm vi.
- Phần lớn example bị loại khỏi tầng 1 — tầng 1 không còn là thước đo chính.

### Rút lui nếu sai

1. **Trước commit của lô 1:** ADR này đổi trạng thái thành `Đã loại bỏ`; năm dòng trạng thái ADR cũ bỏ đoạn của ADR này; F74, F75 gỡ. Không mã nào phải hoàn.
2. **Sau lô 1, 2 — về *chép rồi tách*:** chiều này rẻ. Xoá dòng đầu tệp, danh sách đầu ra, công cụ; tệp sinh thành mã riêng, sửa tay được từ đó. F74, F75 *Hết áp dụng*; luật của quyết định 8 áp lại cho phần đó — mỗi vi phạm là một lượt sửa. Viết ADR mới.
3. **Hoàn trọn lô:** người dùng `git revert` commit của lô — mỗi lô một commit xanh.
4. **Chỉ bộ đo sai** — bất định không khử được: hạ về ảnh tham khảo như ADR-0117 QC4 bằng ADR mới; công cụ và F74 giữ.
5. **Chỉ B3 sai** — một token tầng component có bí danh đổi theo mode ở một bản chụp sau: công cụ dừng vì lệnh 2 không còn in 0; chọn phương án D cho token đó bằng ngoại lệ, hay cho cả hệ bằng ADR mới.
6. **Chỉ thứ bậc Fiori quá đắt** — ngoại lệ Fiori không hết hạn, tầng 1 phủ hẹp dần: người dùng thu hẹp phạm vi Fiori quyết ở *Câu hỏi 5*, hay đưa việc theo Fiori về hẳn bên NXT. Ngoại lệ Fiori gỡ từng mục khỏi bảng, ca tầng 2 của mục đó gỡ cùng; công cụ sinh lại, tầng 1 phủ lại phần đã loại. Không dữ liệu nào phải chuyển.

Chiều ngược — từ mã riêng về mã sinh — là chiều đắt; đó là việc ADR này đang làm.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | **Đã đo:** người dùng chạy app và chê; ba lượt đối chiếu cho hai mươi bảy điểm lệch, phần lớn do quyết định có chủ đích; bí danh tầng component không đổi theo mode (lệnh 2); NXT không đọc token kèm mặc định, không gán token tầng component (lệnh 3); chuyển động chỉ bằng CSS (lệnh 4); NXT tự đặt ranh giới với Fiori và khác Horizon ở phông, cỡ control gọn, cách xuống dòng trong ô. **Chưa đo:** công viết công cụ, thời gian chạy bộ đo, bất định ở ngưỡng 0, `initial` sau lô 2, số chỗ NXT lệch Fiori trong phạm vi mặc định |
| 2 | Phương án đơn giản hơn, vì sao không đủ | A sửa hai mươi bảy điểm nhưng giữ cơ chế sinh ra lệch. B đo được thứ nhìn thấy nhưng không định nghĩa được *sửa tay*. D đơn giản hơn ở CSS nhưng lật lựa chọn của người dùng mà không đổi điểm ảnh nào |
| 3 | Chi phí vận hành thêm | Công cụ và bảng ngoại lệ phải giữ đúng mãi; bộ đo chạy vài phút mỗi lượt — chưa đo; bản chụp phải được giữ an toàn; mỗi cải tiến component đi qua NXT; mỗi lần chụp lại là một lượt có diff lớn. Bớt: phần lớn spec Design của component, bảng *Độ lệch*, luật áp lên mã chép |
| 4 | Ai bảo trì | `frontend-expert`: công cụ, ghim, theme, nơi dùng. `test-engineer`: bộ đo hai tầng, kịch bản, mặt nạ, ca Fiori. `design-expert`: `docs/Design/` — mốc, ngoại lệ màn, đề xuất lệch Fiori kèm trích dẫn. Kiến trúc sư: đề xuất ngoại lệ mã, soát trích dẫn Fiori, luật, quy ước. `core-reviewer`: đọc kết quả chế độ kiểm và bộ đo mỗi lượt. Người dùng: chụp và giữ bản chụp, duyệt ngoại lệ, sửa NXT, commit |
| 5 | Rút lui thế nào | *Rút lui nếu sai*: về *chép rồi tách* bất cứ lúc nào bằng cách bỏ dòng đầu tệp và công cụ; hoàn lô bằng `git revert` |
| 6 | Có buộc Core biết nghiệp vụ không | Component: không — hình thức thuần. **Phải canh:** dữ liệu demo HRM của example, template chép vào trang trưng bày — chỉ bản dev, không mã Core nào đọc, nhưng nằm trong cây Core. Màn thật lấy khung từ template, nội dung từ hợp đồng BE của Core; điều hướng HRM của `hrm-frame.ts` chỉ ở trang trưng bày, khung thật dùng menu từ BE. Example là đồ đo, như test — ngưỡng hai module của [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §4.2 không áp |

## ADR cũ — phần nào còn hiệu lực

Ngày trong ngoặc là ngày chấp nhận ADR này ([`README.md`](README.md) §5.1).

| ADR | Quan hệ | Còn hiệu lực |
| --- | --- | --- |
| [0131](0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) | Sửa một phần (2026-11-11) | Hết: quyết định 7, 8, 12; vế *CoreAndSkill quyết API* của quyết định 2; quyết định 4 cho màn có template NXT; vế *thêm điểm mở rộng, ghi độ lệch* của quyết định 18. Còn: quyết định 1, 3 (TK-D9), 5, 6, 10, 11, 15 (trang trưng bày, F68), 16, 17 (ngang chức năng, kèm cách đọc ở quyết định 12 ở đây); phần lô gỡ PrimeNG đã xong |
| [0132](0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md) | Sửa một phần (2026-11-11) | Hết: quyết định 3 trừ hai vế *trục mật độ* và *brand*; vế `data-theme` của quyết định 4; quyết định 5, 6; quyết định 10 vế `cdk-overlay`; quyết định 12; quyết định 13 vế *hai dải*; quyết định 14 đường 2; bảng tệp của quyết định 2 khi tệp sinh thay. Còn: ba tầng và tiền tố `--core-` của quyết định 1; mật độ chỉ gọn; brand không chép; mặc định `light`; lớp nổi CDK ở top layer (quyết định 11); quyết định 8 cho mã riêng; quyết định 9 |
| [0133](0133-css-component-doc-moi-token-ngu-nghia-khong-doc-nguyen-thuy-khong-doc-token-component-khac.md) | Sửa một phần (2026-11-11) | Hết: quyết định 2 với tệp sinh. Còn: quyết định 1, 3, 4; quyết định 2 cho mã riêng |
| [0138](0138-token-tang-component-doc-kem-mac-dinh-tu-partial-canh-component-core-khong-gan-o-root-hay-host-siet-ngan-sach-initial.md) | Sửa một phần (2026-11-11) | Hết: quyết định 2, 3 — partial và `@use` partial ở chỗ đọc chéo; quyết định 10 vế partial. Còn: quyết định 1 — thực hiện bằng B3; 4–8, 9 với lệnh tự rà viết lại |
| [0117](0117-luoi-giao-dien-playwright-do-dom-theo-spec-design-axe-aa-api-gia-anh-chi-tham-khao.md) | Bổ sung (2026-11-11) | Nguyên vẹn, gồm QC4 cho ảnh của lưới. Bộ đo ở quyết định 9 là lớp thêm, không lưu ảnh chuẩn |
| [0028](0028-toolchain-fe-va-ke-hoach-nang-cap.md), [0125](0125-ca-thu-muc-styles-fe-vao-core-paths-bang-mau-du-an-cho-co-che-rieng.md), [0130](0130-chuyen-vitest-mot-buoc-moi-spec-chay-chromium-playwright-san-f15-sang-vitest-config.md), [0016](0016-phan-phoi-core-bang-clone.md), [0114](0114-bo-so-no-luat-ve-rules-viec-ton-sang-issues-review-khong-sinh-viec-stop-chan-review-mot-lan-go-nhanh-chua-co-src.md) | — | Nguyên vẹn. ADR-0130 quyết định 6–8 không áp spec sinh (quyết định 8 ở đây) |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

Neo vào `docs/` bằng `file:dòng`, vào `src/` bằng đường dẫn kèm chuỗi tìm được. **Lượt viết ADR này chỉ sửa:** tệp này, [`muc-luc.md`](muc-luc.md), dòng trạng thái của năm ADR ở mục trên, F74, F75, F76 ở [`../RULES-FE.md`](../RULES-FE.md), khối `core-paths` ở [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §10, một dòng [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md).

| Có thật hôm nay | Sẽ thành | Khi nào | Ai |
| --- | --- | --- | --- |
| Chưa có thứ bậc Fiori trong `docs/Design/`; chưa có danh sách chỗ NXT lệch Fiori | Thứ bậc nguồn của quyết định 16 ở [`../Design/CLAUDE.md`](../Design/CLAUDE.md); kết quả đối chiếu Fiori của quyết định 20, mỗi chỗ lệch kèm hai trích dẫn, chờ người dùng duyệt | Lô 0, trước mọi việc khác của lô | `design-expert`; kiến trúc sư soát |
| Mốc `nxt-2026-11-10` — `docs/Design/COMPONENTS.md:21` | Mốc `nxt-2026-11-11`, trỏ cấu hình công cụ cho giá trị ghim; mốc Fiori — thư mục OpenUI5 1.154.0 và README của nó | Lô 0 | `design-expert` |
| Bảng *Độ lệch so với NXT* trong spec — `docs/Design/CLAUDE.md:202`, `:225` | Bỏ; spec ghi nguồn bản chụp và mã ngoại lệ chạm component; spec màn có mục *Ngoại lệ so với template NXT* | Lô 0 | `design-expert` |
| *Design quyết, code đuổi theo* — `docs/Design/CLAUDE.md:157` | NXT quyết qua bản chụp; công cụ sinh; Design ghi mốc, ngoại lệ, quyết định của màn | Lô 0 | `design-expert`; câu ở [`../../.claude/CLAUDE.md`](../../.claude/CLAUDE.md) §7 — phiên chính xét |
| Hai mươi bảy điểm của bảng đối chiếu, các spec component và màn | Viết theo NXT; ngoại lệ màn của quyết định 13 mang *Chờ duyệt:* | Lô 0 | `design-expert` |
| Theme `data-theme` — `docs/Design/DESIGN.md:770`; `src/FE/src/app/core/theme/theme.service.ts`, chuỗi `'light' \| 'dark' \| 'system'`; `src/FE/src/index.html`, chuỗi `setAttribute('data-theme'`; hash — `docs/wiki-core/fe/14-security.md:114` | `data-core-color` theo quyết định 11; hash mới | Lô 1 | `frontend-expert`; `design-expert` §8; kiến trúc sư hash |
| D30 — `docs/RULES-DOCS.md:43`; token tầng component ở `docs/Design/DESIGN.md:1244` | Giá trị token sống ở tệp sinh; `DESIGN.md` nêu vai và lệnh tra, không chép giá trị | Lô 1 | Kiến trúc sư; `design-expert` |
| F63 — `docs/RULES-FE.md:75`; `src/FE/src/styles/styles.scss`, chuỗi `animation-iteration-count: 1 !important` | *Hết áp dụng*; khối gỡ | Lô 1 | Kiến trúc sư; `frontend-expert` |
| Câu khai lớp — `src/FE/src/styles/_lop.scss`, chuỗi `@layer cdk-overlay, core.reset` | Tệp sinh từ `packages/ui/styles/nxt.css` | Lô 1 | `frontend-expert` |
| Thủ tục chép và lượt thay — `docs/wiki-core/fe/05-component-library.md:237` | Thủ tục chạy công cụ, chép lại, khai ngoại lệ; lượt thay theo quyết định 12; một dòng ở [`../OWNERSHIP.md`](../OWNERSHIP.md) | Lô 1 | Kiến trúc sư |
| §3.7 partial — `docs/quy-uoc/fe-ui-conventions.md:311`; F73 — `docs/RULES-FE.md:85` | Mặc định sinh tại chỗ đọc theo B3; lệnh tự rà viết lại | Lô 2 | Kiến trúc sư |
| Partial — `src/FE/src/app/shared/components/button/_token.scss`, chuỗi `@use './token' as tp;` | Xoá; CSS sinh theo B3 | Lô 2 | `frontend-expert` |
| §1.5 — `docs/quy-uoc/fe-ui-conventions.md:152`; selector — `src/FE/src/app/shared/components/button/button.component.ts`, chuỗi `selector: 'button[appButton]` | Tên và selector của NXT sau B1 cho tệp sinh; §1.5 chỉ cho mã riêng; rule ESLint bỏ qua tệp sinh theo danh sách đầu ra | Lô 2 | Kiến trúc sư; `frontend-expert` |
| F8 — `docs/RULES-FE.md:24`; F22 — `:40`; F55 — `:67`; F70 — `:82`; F71 — `:83`; F67 — `:79` | Phạm vi trừ tệp sinh theo quyết định 8; F67 đọc theo quyết định 12 | Lô 2 | Kiến trúc sư |
| Cổng §27 của `.claude/check-docs.sh` ghép spec với `<tên>/<tên>.component.ts` | Ghép theo tên thư mục entry point của tệp sinh | Lô 2 | Phiên chính |
| Trang trưng bày tự dựng — `src/FE/src/app/platform/trung-bay/` | Dựng example sinh theo tuyến một id một trang; trang tự dựng cũ và ca lưới của nó chuyển sang example | Lô 2 | `frontend-expert`; `test-engineer` |
| Chưa có bộ đo | Tầng 1: `src/FE/e2e/nxt/`, `src/FE/playwright.nxt.config.ts`, `npm run e2e:nxt`. Tầng 2: `src/FE/e2e/fiori/` trong `npm run e2e`. F74, F75, F76 lật trạng thái khi chạy xanh | Lô 2 | `test-engineer`; kiến trúc sư lật trạng thái |
| Spec màn dưới `docs/Design/Screens/` và màn dưới `src/FE/src/app/platform/` | Theo template NXT, trừ ngoại lệ màn đã duyệt | Lô 3 | `design-expert`; `frontend-expert`; `test-engineer` lưới |

## Câu hỏi cho người dùng

Mỗi câu một lựa chọn; ADR chạy theo khuyến nghị cho tới khi người dùng trả lời.

**1. Phông mono.** Bản build docs của NXT không nạp JetBrains Mono, nên chữ mono của NXT là phông có sẵn trên máy; CoreAndSkill hôm nay tự phục vụ JetBrains Mono.
- (a) Theo đúng bản build: CoreAndSkill bỏ phông mono tự phục vụ. Chữ mono đổi theo máy người dùng.
- (b) Giữ tự phục vụ bằng một ngoại lệ mã; bộ đo nạp cùng tệp phông cho cả hai bên, khai là một bước chuẩn hoá có tên.
- (c) Sửa ở NXT — app docs nạp JetBrains Mono — rồi chụp bản mới; tới lúc đó dùng (b).
- **Khuyến nghị (c):** token của NXT đã chọn JetBrains Mono, thiếu phông là lỗi của app docs, sửa ở nguồn thì không còn ngoại lệ.

**2. Tầng 1 ở CI.** CI không có bản chụp, nên tầng 1 và phép kiểm sửa tay chỉ chạy trên máy dev; tầng 2 chạy ở CI.
- (a) Chỉ máy dev — mặc định của ADR này; đảo được.
- (b) Đưa phần bản chụp cần dùng vào repo — mỗi lần chụp lại vài MB vào lịch sử vĩnh viễn, mọi bản clone mang theo; không đảo được.
- (c) Lưu bản chụp ở kho tạo tác riêng mà CI tải về — thêm một hạ tầng ngoài phải vận hành.
- **Khuyến nghị (a)**, xét lại khi một sửa tay hay một lệch giao diện tới được `main`.

**3. So điểm ảnh màn thật với template.** Bộ đo chỉ so example và template trong trang trưng bày.
- (a) Không — màn thật do lưới giao diện và mốc duyệt canh.
- (b) Thêm ca so màn đăng nhập và khung ứng dụng với template, che vùng khe dự án, dữ liệu và ngoại lệ màn.
- **Khuyến nghị (a)** tới khi lô 3 xong: vùng phải che có thể phủ gần hết màn; đo diện tích che rồi mới chọn.

**4. Cơ chế token tầng component.** ADR này giữ lựa chọn của người dùng ở ADR-0138 — token đi cùng component — bằng B3.
- (a) Giữ B3.
- (b) Theo đúng cơ chế NXT — phương án D: chép nguyên khai toàn cục, CSS component chỉ đổi tiền tố, lật ADR-0138 quyết định 1.
- **Khuyến nghị (a):** cùng điểm ảnh ở mọi mode (lệnh 2), không trả lại phần byte toàn cục người dùng đã chọn bỏ.

**5. Fiori quyết tới đâu.** NXT ADR-011 lấy của Fiori hành vi và khuôn trang, giữ giao diện của NXT, và cố ý khác Fiori ở bốn chỗ: nút chính ngoài cùng bên phải nhóm; thao tác hàng chỉ hiện khi hover hay focus; giữ lựa chọn hàng còn khớp khi lọc; thông báo tối đa một hành động. Định dạng vi-VN không phải chỗ lệch — Fiori định dạng theo ngôn ngữ người dùng.
- (a) Fiori quyết hành vi và khuôn trang — ranh giới NXT tự đặt; thị giác theo NXT; **bốn chỗ cố ý khác cũng theo Fiori**, đúng câu *chỗ NXT lệch Fiori thì theo Fiori*.
- (b) Như (a) nhưng **giữ bốn chỗ** — người dùng đã chọn chúng khi làm NXT.
- (c) Fiori quyết **cả thị giác** — phông "72", màu Horizon, cỡ control Compact, bộ icon SAP. Gần như mọi điểm ảnh khác NXT; tầng 1 mất nghĩa; nên xét lại việc chép NXT (phương án M).
- **Khuyến nghị (a)**, với bốn chỗ cố ý khác **sửa ở NXT rồi chụp lại**, không làm ngoại lệ trong CoreAndSkill: thứ tự nút và thanh thao tác hàng chạm mọi hộp thoại, ngăn kéo, bảng, nên một chuỗi ngoại lệ sẽ loại phần lớn example khỏi tầng 1. Người dùng có lưu trang hướng dẫn Fiori thì đặt cạnh thư mục OpenUI5, kèm sha256.

**6. Cỡ của mật độ gọn.** *Chỉ gọn = Fiori Compact*, nhưng Horizon Compact cao 26 px còn khối gọn của NXT cao 28 px (*Bối cảnh*).
- (a) Mật độ gọn là khối gọn của NXT — Fiori quyết *có* mật độ gọn, NXT quyết số đo, như mọi kích thước khác ở phạm vi mặc định của câu 5.
- (b) Đúng số đo Horizon Compact — mọi control đổi cỡ so với NXT.
- **Khuyến nghị (a).** Nếu chọn (b) thì sửa thang mật độ gọn ở NXT rồi chụp lại, không làm ngoại lệ: một ngoại lệ đổi cỡ mọi control loại gần hết example khỏi tầng 1.

## Việc thi công

Mỗi lượt 30–40 phút ([`../../.claude/CLAUDE.md`](../../.claude/CLAUDE.md) §11). Lượt chạm `core-paths` kết thúc bằng `CẦN CORE-REVIEW: FE`. Mỗi lô kết thúc xanh và người dùng commit một lần.

| Lô | Ai | Việc |
| --- | --- | --- |
| 0a | `design-expert` | Đối chiếu Fiori — quyết định 17, 20 — trên thư mục OpenUI5 1.154.0, chỉ đọc; mỗi chỗ lệch hai trích dẫn. Kiến trúc sư soát; người dùng duyệt. Chạy Opus |
| 0b | `design-expert` | `docs/Design/` theo bảng đối chiếu và quyết định 12, 13, 16, kèm kết quả 0a đã duyệt; mốc NXT và Fiori; bỏ *Độ lệch*; hướng cập nhật. Chạy Opus khi sửa `DESIGN.md`, `COMPONENTS.md` |
| 1a | `frontend-expert` | Công cụ, phần nền: ghim, kiểm manifest, B1–B5 cho token, CSS toàn cục, điểm ngắt, phông; danh sách đầu ra; chế độ kiểm |
| 1b | `frontend-expert` | Theme theo quyết định 11; gỡ khối F63, `_lop.scss` và phần CSS toàn cục bị tệp sinh thay; lưới và `ng test` xanh |
| 1c | Kiến trúc sư | D30, F63, hash CSP, thủ tục ở `05-component-library.md`, sổ chủ quyền |
| 2a | `frontend-expert` | Công cụ, phần component và example; chép; xoá component hiện có và partial |
| 2b | `frontend-expert` | Chuyển nơi dùng dưới `src/FE/src/app/`, `src/FE/e2e/` sang tên sinh — chia theo khu như ADR-0131 quyết định 9 |
| 2c | `test-engineer` | Bộ đo: cấu hình, hai máy chủ, phủ id, điểm ảnh, chuyển động, kịch bản, mặt nạ — song song với 2a khi tuyến example đã có |
| 2d | Kiến trúc sư | F8, F22, F55, F67, F70, F71, F73, §1.5, §3.7 theo quyết định 8; đề xuất ngoại lệ mã nếu bộ đo đỏ vì lý do nghiệp vụ; ghi ngoại lệ Fiori đã duyệt ở 0a vào bảng ngoại lệ |
| 2e | `test-engineer` | Tầng 2: ca phù hợp Fiori cho mỗi ngoại lệ Fiori và cho mỗi chỗ 0a xác nhận NXT đã phù hợp |
| 3 | `design-expert` → `frontend-expert` → `test-engineer` | Mỗi màn: spec theo template, ngoại lệ màn duyệt, dựng, lưới |

## Liên quan

- [ADR-0131](0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) — TK-D1…TK-D12; phương án K của nó là chép nguyên văn, bị loại khi `docs/Design/` còn là nguồn.
- [ADR-0132](0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md), [ADR-0133](0133-css-component-doc-moi-token-ngu-nghia-khong-doc-nguyen-thuy-khong-doc-token-component-khac.md), [ADR-0138](0138-token-tang-component-doc-kem-mac-dinh-tu-partial-canh-component-core-khong-gan-o-root-hay-host-siet-ngan-sach-initial.md) — nền token, chỗ đọc, mặc định tại chỗ đọc.
- [ADR-0117](0117-luoi-giao-dien-playwright-do-dom-theo-spec-design-axe-aa-api-gia-anh-chi-tham-khao.md) — lưới giao diện, QC3 khung nhìn, QC4 ảnh tham khảo.
- [ADR-0114](0114-bo-so-no-luat-ve-rules-viec-ton-sang-issues-review-khong-sinh-viec-stop-chan-review-mot-lan-go-nhanh-chua-co-src.md) — vì sao phần CI của F74 chưa dựng.
- [`../RULES-FE.md`](../RULES-FE.md) — F74, F75, F76.
- NXT ADR-011, `<NXT>/docs/adr/011-sap-fiori-behaviour.md` — ranh giới NXT tự đặt với Fiori; chỗ NXT cố ý khác Fiori.
- [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §10 — khối `core-paths`, thêm thư mục công cụ và cấu hình bộ đo.
