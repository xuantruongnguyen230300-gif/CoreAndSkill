---
kind: luat
scope: core
verified: chua-doi-chieu
---

# DESIGN.md — hệ thống thiết kế nền của Core

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Nguồn nguyên tắc hình thức của Core là Apple Human Interface Guidelines, phần Components, dịch sang web — phần chung và mục macOS của mỗi trang; luật web giữ trên HIG và bảng dịch HIG → web ở §1 ([ADR-0153](../adr/0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md)). Hiện thực tự dựng bằng CSS thuần trên token ba tầng và Angular CDK; không thư viện UI; Fiori và NXT không là nguồn; bộ màu xanh rêu — bộ C của [ADR-0176](../adr/0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md) — trên cấu trúc hình của bộ Pastel: nền trang có khối trang trí và thanh bên tối (ADR-0170), nền trong mờ có làm mờ **chỉ** cho bề mặt thẻ, lùi về nền đặc theo từng bề mặt (ADR-0171) ([ADR-0143](../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) phần còn hiệu lực, [ADR-0144](../adr/0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md), [ADR-0146](../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md)). HIG không cấp giá trị: giá trị khởi đầu lấy từ bản xem trước đã duyệt bằng mắt 2026-11-13, giá trị màu và hình của bộ Pastel từ bản xem trước Pastel đã duyệt 2026-11-23 cùng ba chốt của người dùng cùng ngày; giá trị màu của bộ C từ bản xem trước Manager Green người dùng duyệt bằng mắt 2026-12-02, cộng bốn chỉnh tương phản cùng ngày (§12.6). **Bảng token máy đọc ở §12 là nguồn giá trị duy nhất.** `verified:` giữ `chua-doi-chieu` — chưa ai đối chiếu trọn tệp này với mã.

| Khoản | Có thật hôm nay (neo bằng chuỗi trong tệp) | Sẽ thành | Ai |
| --- | --- | --- | --- |
| Bảng token §12 | ✅ Đối chiếu bằng script với tệp style.css của bản xem trước ngày 2026-11-13: mọi hàng `đã duyệt` khớp giá trị gốc. Hàng mang ADR-0165 (bộ màu Navy + Đồng, nền mức Vừa): đối chiếu bằng script 2026-11-19 với script bộ màu của bản xem trước đã duyệt cùng ngày — nền, viền, thanh trên, chủ đạo, nhấn, sáu màu phân loại, vòng focus, cả hai theme: 0 lệch. Hàng của bộ Pastel (đổi 2026-11-23, ADR-0170, ADR-0171): chép tay từ tệp style.css của bản xem trước Pastel, **chưa** so bằng script; bộ sinh đọc được bảng mới (chạy vào thư mục nháp 2026-11-23, mã thoát 0) | Bộ sinh CSS đọc bảng (ADR-0144 quyết định 2) — **đã có**: `scripts/sinh-token.mjs`, chuỗi `bộ sinh CSS token của Core`; CSS sinh nằm ở `src/FE/src/styles/sinh-ngu-nghia.css`, chuỗi `TỆP SINH — KHÔNG SỬA TAY`; kiểm khớp bảng bằng `node scripts/sinh-token.mjs --kiem` | `frontend-expert` |
| Bộ màu Pastel, nền trang trí, thanh bên tối (ADR-0170); bề mặt thẻ trong mờ (ADR-0171); giá trị bộ C xanh rêu (ADR-0176) | 🚧 **Bảng mang giá trị bộ C từ 2026-12-02, CSS sinh đã sinh lại khớp bảng**: `node scripts/sinh-token.mjs --kiem` thoát 0 ngày 2026-12-02 (3 tệp khớp); `src/FE/src/styles/sinh-nguyen-thuy.css`, chuỗi `--core-color-pastel-primary-strong: #468212;`. Cấu trúc hình — **mã đã đổi** (đọc mã 2026-11-23); ca kiểm và phép đo kính chưa chạy xong. CSS sinh khớp bảng — `node scripts/sinh-token.mjs --kiem` thoát 0 ngày 2026-11-23, trước khi bảng thêm `--core-z-behind`: `src/FE/src/styles/sinh-ngu-nghia.css`, chuỗi `--core-color-bg-primary: var(--core-color-pastel-primary-strong);`, tệp không còn chuỗi `navy`. Nền trong mờ của thẻ: `src/FE/src/app/shared/components/card/src/_kinh.scss`, chuỗi `background: tp.$bg-translucent;`, chuỗi `backdrop-filter: blur(var(--core-surface-blur)) saturate(var(--core-surface-saturate));`. Trang đo kính chỉ có ở bản dev: `src/FE/src/app/trung-bay.routes.ts`, chuỗi `path: 'trung-bay/do-the',`. Từng component đã theo spec tới đâu: nhãn và bảng đầu của chính spec đó | Chạy lại bộ sinh, `--kiem` thoát 0 với giá trị bộ C; ca kiểm unit, e2e, axe theo bảng bộ C chạy xanh; phép đo trên `/trung-bay/do-the` đạt ngưỡng của ADR-0171 quyết định 4; CSS sinh mang `--core-z-behind` (chạy lại bộ sinh) | `frontend-expert`, `test-engineer` |
| Thẻ thanh đầu, thanh công cụ lưới 52 (người dùng duyệt bản xem trước 2026-11-23, chỉ trên nhánh dự án; §11) | 🚧 **Bảng đã đổi, mã chưa đổi** (đọc mã 2026-11-23). CSS sinh còn giá trị cũ: `src/FE/src/styles/sinh-ngu-nghia.css`, chuỗi `--core-layout-header-height: var(--core-size-42);`, chuỗi `--core-layout-toolbar-height: var(--core-size-44);`. Tiêu đề trang còn vẽ trong vùng nội dung: `src/FE/src/app/shared/components/page-header/src/page-header.scss`, chuỗi `main > :has(> .core-page-header) {`. Ca còn ghim số cũ: `src/FE/src/app/core/theme/token-core.spec.ts`, chuỗi `expect(giaTri('--core-layout-header-height')).toBe('2.625rem');`. Hình, hành vi: [`Components/AppShell.md`](./Components/AppShell.md) mục *Thẻ thanh đầu*, [`Components/PageHeader.md`](./Components/PageHeader.md), [`Components/Toolbar.md`](./Components/Toolbar.md) | Chạy lại bộ sinh, `--kiem` thoát 0; thẻ dựng theo spec, cơ chế đưa hàng chính của đầu trang lên thẻ theo [ADR-0172](../adr/0172-nhanh-du-an-dau-trang-cap-mot-trong-khung-len-the-thanh-dau-bang-cach-doi-mot-view-core-page-header-giu-api-man-khong-sua.md); ca ghim số đổi theo bảng; §12.6 tính lại cặp *chữ phụ thanh bên trên phần thanh trên* trên 68px trên cùng | `frontend-expert`, `architect`, `test-engineer` |
| Phông | ✅ Inter tự phục vụ, đối chiếu mã 2026-11-22: `src/FE/src/styles/_font.scss`, chuỗi `src: url('/fonts/inter/inter-latin-wght-normal.woff2') format('woff2-variations');`, chuỗi `inter-vietnamese-wght-normal.woff2`; chồng phông `src/FE/src/styles/sinh-nguyen-thuy.css`, chuỗi `--core-font-stack-sans: Inter, system-ui, "Segoe UI", sans-serif;`. Chữ nền 13px, họ Inter, không còn họ chữ cũ — ca xanh 2026-11-22: `src/FE/src/app/core/theme/token-core.spec.ts`, chuỗi `thân dùng cỡ body-md 13px, họ Inter`, chuỗi `font — Inter tự phục vụ (DESIGN.md §3)`. Giấy phép (F77): dòng 2026-11-16 *Giấy phép phông Inter* ở [`../adr/nhat-ky-quyet-dinh.md`](../adr/nhat-ky-quyet-dinh.md) | Đo dấu chồng tiếng Việt với Inter 13px (§3) | `test-engineer` |
| Theme | ✅ Hợp đồng giữ: `src/FE/src/index.html`, chuỗi `data-core-color` | — | — |
| Chuyển động mức Rõ, giảm chuyển động — §7, §12 ([ADR-0173](../adr/0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md), chỉ trên nhánh dự án) | 🚧 **Luật và bảng đã đổi 2026-11-26, mã chưa đổi** (đọc mã cùng ngày). Nút chỉ chuyển tiếp lúc nhấn: `src/FE/src/app/shared/components/button/src/button.scss`, chuỗi `transition-property: transform, opacity;`. ✅ Bộ sinh đã nhận `cubic-bezier` và quy tắc giảm theo loại của §12.1 (đọc mã 2026-11-26; neo ở §12.1); CSS sinh lệch bảng ở hai bóng rê đổi cùng ngày (`node scripts/sinh-token.mjs --kiem` báo `sinh-nguyen-thuy.css`, `sinh-ngu-nghia.css`) — chạy lại bộ sinh. Khối giảm chuyển động toàn cục đã có dấu miễn thứ hai cho nhánh mờ (đọc mã 2026-11-26, lượt thi công đang chạy): `src/FE/src/styles/styles.scss`, chuỗi `*:not([data-core-loop], [data-core-loop] *, [data-core-fade]),`. ✅ Vòng quay chậm lại khi giảm chuyển động: `src/FE/src/styles/sinh-chuyen-dong.css`, chuỗi `--core-motion-duration-loop: var(--core-duration-1200);` | Chạy lại bộ sinh, `--kiem` thoát 0; component theo §7 và spec của nó; khối toàn cục thêm dấu miễn cho phần tử có nhánh mờ (ADR-0173 qđ 6); phép đo chuyển động của ADR-0173 qđ 9 đạt, chỗ vượt giảm theo thang | `frontend-expert`, `test-engineer` |
| Tương phản — §12.6 | 🚧 **Tính lại toàn bảng 2026-12-02 trên bộ C xanh rêu** bằng script chạy bộ sinh lên chính §12.2–§12.3 vào thư mục nháp, sau bốn chỉnh tương phản cùng ngày: mọi cặp có chữ ở chỗ được dùng đạt ≥ 4.5, mọi cặp không phải chữ ≥ 3 trừ tám ngoại lệ §12.7; chưa đo trên bản build. Lượt trước: 2026-11-23 trên bộ Pastel. Ca đo trên bản build đã viết lại theo bảng Pastel (đọc mã 2026-11-23): `src/FE/src/app/core/theme/token-tuong-phan.spec.ts`, chuỗi `tương phản bộ màu Pastel (DESIGN.md §12.6, ADR-0170)`; kết quả chạy chưa ghi vào đây. Trước đó: ✅ Tính 2026-11-13, tính lại 2026-11-16 bằng bộ giải bí danh và nền chồng trên giá trị của §12, thêm cặp lớp nổi, ô chỉ đọc, nhãn trường 2026-11-17; tính lại toàn bảng 2026-11-19 trên bộ màu Navy + Đồng, nền mức Vừa (ADR-0165): mọi cặp có chữ ≥ 4.5 (chữ trạng thái nhích — câu 12 cũ của §10, hết hiệu lực cùng bộ Navy + Đồng); vòng focus, đồ hoạ phân loại ≥ 3; các cặp không phải chữ dưới 3 là ngoại lệ có chủ ý (§12.7). Đo 2026-11-22, xanh, cả hai theme: trên bản build — các cặp ADR-0165 đổi hay thêm, `src/FE/src/app/core/theme/token-tuong-phan.spec.ts`, chuỗi `tương phản bộ màu Navy + Đồng, nền Vừa` (ca đó đã thay bằng ca Pastel, chuỗi không còn trong tệp); axe WCAG A/AA trên trang trưng bày, section `tag`, `avatar`, `card` — `src/FE/e2e/trung-bay/trung-bay.spec.ts`, chuỗi `axe WCAG A/AA không vi phạm`; các section này bày mọi tông mới: `src/FE/src/app/platform/trung-bay/components/mau-tag/mau-tag.component.ts`, chuỗi `{ tone: 'cat-6', chu: 'Nhóm F' },`; `mau-avatar/mau-avatar.component.ts`, chuỗi `protected readonly sauTong = [`; `mau-card/mau-card.component.html`, chuỗi `[iconTone]="t"` | Ca đo trên bản build (`token-tuong-phan.spec.ts`) và axe trên trang trưng bày đo lại theo bảng bộ C, sau khi chạy lại bộ sinh | `test-engineer` |
| Bảng dịch HIG → web — §1.2 | 🚧 Viết 2026-11-16 từ trang HIG đọc cùng ngày; chưa spec component nào đổi theo một hàng `dịch`, và dòng *Mốc nguồn* của spec sống chưa trỏ trang HIG — lệnh P1 của ADR-0153 in từng tệp | Spec từng component theo hàng của nó, dòng *Mốc nguồn* trỏ trang HIG kèm ngày đọc ([`CLAUDE.md`](./CLAUDE.md) §6); mã theo spec | `design-expert`, rồi `frontend-expert` |

> Cơ chế hệ token: [`../wiki-core/fe/04-design-token-system.md`](../wiki-core/fe/04-design-token-system.md). Tệp này khai **giá trị và vai**; tệp kia giải thích **cách hoạt động**. Mọi tệp khác chỉ nhắc **tên token**.

---

## 1. Nguồn, luật web, bảng dịch HIG → web, ba tầng token

Thứ bậc ([ADR-0153](../adr/0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md) quyết định 9; bảng đủ ở [`CLAUDE.md`](./CLAUDE.md) §5): nghiệp vụ hiện có → `docs/Design/` → Apple HIG, trang Components, phần chung và mục macOS, theo ngày đọc → bản xem trước đã duyệt 2026-11-13 (đầu vào một lần, đã dùng xong). HIG cấp **nguyên tắc**, không cấp số: mọi giá trị ở §12. Một quyết định đã chốt trước khi HIG làm nguồn không tự lật vì HIG nói khác — điểm va thành một hàng `luật web` ở §1.2 hay một câu hỏi ở §10, người dùng chốt từng điểm.

### 1.1 Luật web giữ trên HIG — bản sống

Lý do, phương án đã loại: ADR-0153 quyết định 6. Luật trong bảng thắng HIG khi hai bên khác; chỗ khác ghi **một lần** ở bảng dịch §1.2, spec không lặp lại. Người dùng duyệt danh sách 2026-11-16. Thêm một luật là một hàng ở đây, một hàng `luật web` ở §1.2 và một dòng ở [`../adr/nhat-ky-quyet-dinh.md`](../adr/nhat-ky-quyet-dinh.md) (ADR-0153 mục *Rút lui nếu sai*), người dùng duyệt.

| Mã | Luật web | HIG nói gì — trang | CoreAndSkill | Chốt từ trước |
| --- | --- | --- | --- | --- |
| LW1 | Focus thấy được, dùng trọn bằng bàn phím — WCAG 2.2 SC 2.4.7, 2.1.1; mẫu tương tác WAI-ARIA APG | `focus-and-selection`, `accessibility`: cùng đòi; `alerts`: Huỷ không là nút mặc định | Vòng `--core-focus-ring-*` trên mọi control; hộp xác nhận đặt focus vào Huỷ lúc mở | ADR-0143 quyết định 7 |
| LW2 | Nội dung hiện khi rê chuột hay khi focus: đóng được, rê vào được, không tự tắt — SC 1.4.13 | `buttons`, `offering-help` — macOS: tooltip khi rê chuột | Tooltip hiện cả khi focus bằng phím ([`Components/Tooltip.md`](./Components/Tooltip.md)) | ADR-0143 quyết định 6 |
| LW3 | Tương phản WCAG 2.2 AA cho chữ, thành phần giao diện, vòng focus — SC 1.4.3, 1.4.11 | `accessibility`: ngưỡng WCAG, chỉ nêu bảng cho chữ | Tính ở §12.6, cả hai theme. Ngoại lệ có tên của chính luật này: các cặp không phải chữ ở §12.7; vòng focus không có ngoại lệ | Người dùng 2026-11-13, 2026-11-16, 2026-11-17 |
| LW4 | Giảm chuyển động theo `prefers-reduced-motion` — SC 2.3.3 | `motion`, `accessibility`: cùng đòi; `accessibility` (đọc 2026-11-25): thay dịch chuyển, phóng bằng mờ | §7 *Giảm chuyển động* — chỗ có chiều vào, ra chỉ còn mờ ngắn | ADR-0139 quyết định 11, giữ ở ADR-0143; vế *chỉ còn mờ*: người dùng 2026-11-26 (ADR-0173 câu A) |
| LW5 | Theme sáng, tối chọn trong ứng dụng: `data-core-color` `light`, `dark`, `auto`, mặc định `light` | `dark-mode`: tránh bộ chọn giao diện riêng của ứng dụng | §8 — ứng dụng chạy trên trình duyệt, máy dùng chung | ADR-0018; ADR-0143 quyết định 3 |
| LW6 | Bố cục đáp ứng theo điểm ngắt có tên và truy vấn vùng chứa — F58 | `layout`: theo size class, không theo thiết bị | §6.3 | Người dùng 2026-11-13 |
| LW7 | Bố cục không dịch chuyển khi tương tác — CLS bằng 0 | Không nêu | §9.1 | ADR-0146 quyết định 6 |
| LW8 | Mật độ gọn thay vùng bấm 44 pt; vùng bấm tối thiểu theo §5.2 — SC 2.5.8 | `buttons`: 44×44 pt như luật chung; `accessibility`: dòng macOS nhỏ hơn | `--core-size-control-md`, `-sm`; `--core-size-row-md`; `--core-layout-header-height`; `--core-layout-sidebar-width`, `-collapsed`; `--core-typography-body-md-size` (§5.1) | ADR-0143 quyết định 5, 6 |
| LW9 | Phần tử HTML có ngữ nghĩa trước; control tự dựng mang vai, thuộc tính ARIA theo APG | HIG viết cho control của hệ thống | [`../wiki-core/fe/15-accessibility.md`](../wiki-core/fe/15-accessibility.md) | Chuẩn đang có của repo |
| LW10 | Chuỗi qua khoá dịch; tiếng Việt viết hoa chữ đầu câu, dài hơn bản tiếng Anh, có dấu chồng | `buttons`, `menus`, `tab-views`, `segmented-controls`, `lists-and-tables`: viết hoa kiểu tiêu đề tiếng Anh | Không viết hoa kiểu tiêu đề; nhãn không cắt chữ tiếng Việt | Khoá dịch: chuẩn của repo; vế viết hoa: ADR-0153 |
| LW11 | Ngân sách hiệu năng — ADR-0146, ADR-0151: không `backdrop-filter` — trừ bề mặt thẻ trong mờ (ADR-0171), không `mix-blend-mode`, bóng tối đa hai lớp, chuyển động chỉ trên thuộc tính và trong trần của §7 — ngoài `transform`, `opacity` chỉ màu trên control, mục danh sách; ngoại lệ bố cục có tên hiện không chỗ nào chạy | `materials`: Liquid Glass, làm mờ, *vibrancy*; `popovers` (đọc 2026-11-25): hoạt cảnh khi đổi cỡ | §5.1, §7, §9.2 — nền trong mờ có làm mờ chỉ ở bề mặt thẻ, lùi về nền đặc theo từng bề mặt; ADR-0171 nới ADR-0153 quyết định 7 cho đúng chỗ đó; lớp nổi đổi cỡ tức thì | ADR-0146 quyết định 7–9; vế chuyển động: ADR-0173 quyết định 2 |
| LW12 | Tài sản có giấy phép dùng được trên web, tự phục vụ: Inter (OFL-1.1), Lucide (ISC) | `typography`, `buttons`, `sidebars`: phông SF, SF Symbols | §3, [`Icons.md`](./Icons.md) — không tài sản Apple (ADR-0153 quyết định 8) | ADR-0144 quyết định 6, 7 |
| LW13 | Màn danh sách theo quy ước web: ô tìm lọc đứng đầu thanh công cụ của lưới; phân trang ở đáy khung lưới; vào màn thì focus vào ô tìm | `search-fields` — macOS: ô tìm ở mép cuối thanh công cụ; `layout` — macOS: tránh control ở đáy cửa sổ; `focus-and-selection`: không đổi focus khi người dùng chưa thao tác | [`Templates/ListScreen.md`](./Templates/ListScreen.md) §2, §4 | Người dùng giữ cả ba điểm 2026-11-16 |
| LW14 | Tránh nhấp nháy khi tải nhanh: chỉ báo đang tải của lần tải đầu — khung giữ chỗ, vòng quay — chỉ hiện khi việc tải kéo dài quá một khoảng trễ, và đã hiện thì giữ tối thiểu một lúc; tải nhanh hơn thì không hiện gì | `loading` — Best practices: hiện thứ gì đó càng sớm càng tốt, nói rõ đang tải | Trễ hiện khoảng một giây, giữ tối thiểu nửa giây — `deferredLoading()`, giá trị và luật ở [`Components/Skeleton.md`](./Components/Skeleton.md) mục *Thời gian*; cùng luật cho [`Components/BusyIndicator.md`](./Components/BusyIndicator.md), hàng giữ chỗ của bảng, thẻ | Người dùng 2026-11-11 (`Skeleton.md` *Cần chốt* 1, 4); giữ 2026-11-16 |
| LW15 | Chuyển động ở tương tác lặp thường xuyên — rê nút, rê mục danh sách, núm `Segmented`, `Tabs` — theo mức người dùng chọn | `motion` (đọc 2026-11-25): không thêm chuyển động cho tương tác lặp lại thường xuyên | §7 — nút đổi màu, nổi lên khi rê; mục danh sách đổi nền mượt hai chiều; núm trượt. Hàng, ô lưới giữ tức thì; giảm chuyển động thì tức thì | Người dùng 2026-11-26, sau khi thử trên bản xem trước dựng từ component thật (ADR-0173 câu B) |

### 1.2 Bảng dịch HIG → web — định nghĩa gốc

Mỗi hàng là một nguyên tắc HIG diễn lại bằng tiếng Việt — không chép nguyên văn, không ảnh (ADR-0153 quyết định 4) — cùng quy tắc web CoreAndSkill áp. Cột *Trang HIG* là đoạn cuối URL `https://developer.apple.com/design/human-interface-guidelines/<trang>` kèm tên mục của trang; chỉ phần chung và mục macOS là chuẩn. Cột *Loại* mang đúng một trong ba giá trị: `dịch` — HIG nói, web theo sau khi đổi đơn vị hay cơ chế; `suy diễn` — HIG không nói, cột trang ghi `—`; `luật web LW<n>` — HIG nói khác, luật ở §1.1 thắng. Giá trị chỉ ở dạng tên token. Cột *Chủ đề* nêu component Core chịu hàng đó.

- Thứ tự cột cố định — lệnh dưới đọc theo vị trí. Số hàng không đánh lại; hàng mới thêm cuối bảng.
- Đọc lại HIG là một lượt có chủ đích của `design-expert`; hàng nào đã đối chiếu lại thì đổi cột *Ngày đọc* của hàng đó.
- Một hàng `dịch` khác spec đang có thì spec đổi theo ở lượt của component đó; mã đổi sau spec.

Kiểm (lệnh P2 của ADR-0153, ở gốc repo, chỉ đọc). PASS: lệnh đầu không in dòng nào, lệnh hai in số lớn hơn 0; lệnh ba đếm theo *Loại* — số `suy diễn` vượt số `dịch` là dấu hiệu ADR-0153 bắt đầu sai. Dấu mốc neo đầu dòng (`^`) để lệnh không bắt chính các dòng lệnh này; khối lệnh đứng **trên** bảng — đặt dưới thì bản không neo của ADR đọc tràn sang các bảng sau:

```bash
sed -n '/^<!-- hig-web:bat-dau -->/,/^<!-- hig-web:ket-thuc -->/p' docs/Design/DESIGN.md | grep '^| ' | tail -n +3 | LC_ALL=C awk -F'|' '$7 !~ /dịch|suy diễn|luật web LW[0-9]+/ || ($4 !~ /`[a-z][a-z0-9-]*`/ && $7 !~ /suy diễn/)'
sed -n '/^<!-- hig-web:bat-dau -->/,/^<!-- hig-web:ket-thuc -->/p' docs/Design/DESIGN.md | grep '^| ' | tail -n +3 | wc -l
sed -n '/^<!-- hig-web:bat-dau -->/,/^<!-- hig-web:ket-thuc -->/p' docs/Design/DESIGN.md | grep '^| ' | tail -n +3 | awk -F'|' '{ sub(/^ +/, "", $7); sub(/ +$/, "", $7); print $7 }' | sort | uniq -c
```

<!-- hig-web:bat-dau -->
| # | Chủ đề | Trang HIG — mục | HIG nói (diễn lại) | Quy tắc web của CoreAndSkill | Loại | Ngày đọc |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Đơn vị đo | — | Không nói gì về CSS; mọi cỡ tính bằng pt | Đọc 1 pt của HIG là 1px CSS ở độ phóng 100% — quy đổi chỉ dùng khi so một cỡ HIG với bảng token (ADR-0153 quyết định 2) | suy diễn | 2026-11-16 |
| 2 | Cỡ control · `Button`, `FormField`, `Search`, `Combobox`, `DatePicker`, `Segmented` | `accessibility` — Mobility | Bảng cỡ control theo nền tảng; dòng macOS: mặc định 28×28 pt, tối thiểu 20×20 pt | Hai cỡ `--core-size-control-md` (mặc định), `--core-size-control-sm` (mật độ cao), không cỡ nào dưới mức mặc định của dòng macOS; không cỡ thứ ba (`COMPONENTS.md` §2.2) | dịch | 2026-11-16 |
| 3 | Vùng bấm · mọi control, nút chỉ icon | `buttons` — Best practices | Vùng bấm tối thiểu 44×44 pt như luật chung, cho mọi cách nhập kể cả con trỏ | Không áp 44 pt — mật độ gọn theo dòng macOS của `accessibility`; vùng bấm tối thiểu theo §5.2, control thấp hơn nới bằng `padding` | luật web LW8 | 2026-11-16 |
| 4 | Khoảng giữa control · mọi component | `accessibility` — Mobility | Khoảng giữa control quan trọng như cỡ; gợi ý đệm rộng quanh phần tử có viền, rộng hơn nữa quanh phần tử không viền | Khe theo thang của mật độ gọn: cùng nhóm `--core-space-gap-*`, khác vùng `--core-space-section-*` (§4), không lấy đệm HIG gợi ý; vùng bấm của hai control không chồng nhau | luật web LW8 | 2026-11-16 |
| 5 | Chữ nền, chữ nhỏ nhất · mọi component | `typography` — Ensuring legibility; `accessibility` — Vision | Cỡ chữ mặc định, tối thiểu theo nền tảng; dòng macOS: 13 pt, 10 pt | Chữ nền `--core-typography-body-md-size`; bậc nhỏ nhất `--core-font-size-11` không dưới mức tối thiểu macOS; không cỡ ngoài thang (§3) | dịch | 2026-11-16 |
| 6 | Độ đậm · mọi component | `typography` — Ensuring legibility | Tránh độ đậm mảnh: Ultralight, Thin, Light | Chỉ `--core-font-weight-regular`, `-medium`, `-semibold` (§3) | dịch | 2026-11-16 |
| 7 | Họ chữ, thứ bậc chữ · mọi component | `typography` — Conveying hierarchy | Dùng ít kiểu chữ; thứ bậc bằng độ đậm, cỡ, màu | `--core-font-family-sans` cho giao diện, `--core-font-family-mono` cho mã; thứ bậc qua các vai `--core-typography-*` (§3) | dịch | 2026-11-16 |
| 8 | Phông, ký hiệu · `Icon` | `typography` — Using system fonts; `sidebars` — Best practices | Dựa trên phông hệ thống SF và bộ ký hiệu SF Symbols | Inter tự phục vụ (§3), icon Lucide (`Icons.md`); không tài sản Apple trong repo | luật web LW12 | 2026-11-16 |
| 9 | Tương phản chữ · mọi component | `accessibility` — Vision | Tương phản tối thiểu theo WCAG: 4.5:1 cho chữ tới 17 pt, 3:1 cho chữ từ 18 pt hay chữ đậm; kiểm cả giao diện sáng và tối | Mọi cặp có chữ đạt ngưỡng chữ thường của §12.6 ở cả hai theme, kể cả chữ lớn | dịch | 2026-11-16 |
| 10 | Tương phản không phải chữ · `FormField`, `Checkbox`, `Switch`, `Segmented`, `Tabs`, `Button` | `accessibility` — Vision | Bảng ngưỡng chỉ có cho chữ; câu dẫn nhắc chữ và icon trên nền | Ranh giới control và vòng focus theo ngưỡng không phải chữ của §12.6 (SC 1.4.11), số HIG không nêu. Ngoại lệ có tên của chính luật này: các cặp ở §12.7 — sáu cặp người dùng duyệt giữ 2026-11-16, vế lớp nổi và viền ô chỉ đọc thêm theo quyết định 2026-11-17 — kênh thứ hai ghi ở từng cặp | luật web LW3 | 2026-11-16 |
| 11 | Không chỉ bằng màu · `Tag`, `Checkbox`, `Switch`, `FormField` | `accessibility` — Vision; `color` — Inclusive color; `toggles` — Best practices | Truyền thông tin bằng hơn màu: hình, icon, chi tiết bên trong control | Trạng thái luôn có kênh thứ hai — chữ, icon, dấu tick, vị trí núm (§2, SC 1.4.1) | dịch | 2026-11-16 |
| 12 | Một màu một nghĩa · mọi component | `color` — Best practices | Tránh dùng một màu cho hai nghĩa khác nhau | Màu nguy hiểm, thành công, cảnh báo là nhóm token riêng, không đi theo màu chủ đạo (§2). Màu `info` suy ra từ màu chủ đạo là điểm va chưa chốt — §10 câu 5 | dịch | 2026-11-16 |
| 13 | Màu chữ theo mức quan trọng · mọi component | `labels` — Best practices; `dark-mode` — Text | Dùng màu nhãn của hệ thống để nói mức quan trọng | Chữ chính `--core-color-text-default`, phụ `--core-color-text-subtle`, vô hiệu `--core-color-text-disabled` | dịch | 2026-11-16 |
| 14 | Hai giao diện · mọi component | `dark-mode` — Best practices, Dark Mode colors | Trông tốt, đọc rõ ở cả hai giao diện; màu thích ứng theo giao diện; đủ tương phản ở mọi giao diện | Token màu, bóng có cột sáng và tối (§8, §12.3); đổi màu chỉ xong khi cả hai theme qua §12.6 | dịch | 2026-11-16 |
| 15 | Bộ chọn giao diện · `AppShell` | `dark-mode` — Best practices | Tránh bộ chọn giao diện sáng, tối riêng của ứng dụng — người dùng chọn ở cài đặt hệ thống | Giữ nút theme ở thanh trên và `data-core-color` `light`, `dark`, `auto`, mặc định `light` (§8): ứng dụng chạy trên trình duyệt, máy dùng chung. Người dùng giữ 2026-11-16 | luật web LW5 | 2026-11-16 |
| 16 | Vật liệu, nền lớp điều khiển · `AppShell`, `Toolbar`, `Dialog`, `Menu`, `Popover` | `materials` — Liquid Glass, Standard materials; `dark-mode` — macOS | Lớp điều khiển và điều hướng dùng Liquid Glass; vật liệu chuẩn làm mờ, *vibrancy*; nền component tự dựng cân nhắc chút trong suốt | Nền đặc, trừ bề mặt thẻ trong mờ có làm mờ (ADR-0171) — thanh trên, thanh công cụ, hộp thoại, menu, popover vẫn đặc; tách lớp bằng bóng tối đa hai lớp hay viền mảnh (§5.1); không `mix-blend-mode` (§9.2) | luật web LW11 | 2026-11-16 |
| 17 | Bố cục đáp ứng · `AppShell`, `Toolbar`, `Pagination` | `layout` — Size classes | Bố cục theo không gian có thật, không theo loại thiết bị hay hướng màn | Điểm ngắt có tên `$bp-*` và truy vấn vùng chứa của component, theo bề rộng có thật (§6.3, LW6) | dịch | 2026-11-16 |
| 18 | Thứ bậc, căn thẳng · `DataGrid`, `AppShell` | `layout` — Visual hierarchy | Xếp theo mức quan trọng, đọc từ trên xuống, từ đầu dòng; căn thẳng để dễ quét; thụt lề báo cấp; nhóm phần liên quan | Mép chữ tiêu đề cột thẳng mép chữ ô thân (`DataGrid.md`); mục con của menu bên thụt `--core-sidenav-child-indent`; nhóm cách nhau `--core-space-section-*` | dịch | 2026-11-16 |
| 19 | Tiêu đề trang · `PageHeader` | `toolbars` — Titles | Mỗi cửa sổ một tiêu đề hữu ích, ngắn; không lấy tên ứng dụng làm tiêu đề | Tiêu đề trang nói trang chứa gì — màn danh sách nói danh sách của cái gì (`Templates/ListScreen.md` §2); không lấy tên ứng dụng. Chỗ đặt: từ 600px trong thẻ của thanh trên, bên phải cột thanh bên, dưới 600px ở đầu vùng nội dung; thương hiệu ở cột thanh bên vẫn chỉ là tên ứng dụng, không làm tiêu đề (người dùng duyệt 2026-11-23, chỉ trên nhánh dự án — `Components/AppShell.md` mục *Thẻ thanh đầu*) | dịch | 2026-11-16 |
| 20 | Đáy khung · `AppShell`, `Toast` | `layout` — macOS; `sidebars` — macOS | Tránh đặt control hay thông tin quan trọng ở đáy cửa sổ, đáy dải bên — người dùng hay kéo cửa sổ lấp mép dưới | Chân menu bên chỉ mang thông tin phụ: bản quyền, phiên bản; `Toast` ở **góc phải dưới** khung nhìn (từ 2026-11-18, mang cả lỗi, cảnh báo thường) — chỗ khác nguyên tắc này, ngoại lệ `nghiep-vu` ở `Toast.md` (bảng *Ngoại lệ*, hàng 2). `ActionBar` dính đáy là điểm va chưa chốt — §10 câu 4 | dịch | 2026-11-16 |
| 21 | Phân trang · `Pagination`, `DataGrid` | `layout` — macOS | Tránh đặt control ở đáy cửa sổ | Giữ `Pagination` ở đáy khung `DataGrid`: người dùng tìm điều khiển trang sau các dòng; khung lưới lấp đúng chiều cao `main` nên đáy khung nằm trong khung nhìn (`Templates/ListScreen.md` §4). Người dùng giữ 2026-11-16 | luật web LW13 | 2026-11-16 |
| 22 | Ổn định bố cục · mọi component | — | Không nêu thành luật | Trạng thái không đổi cỡ hay vị trí của component liền kề — CLS bằng 0 (§9.1, LW7) | suy diễn | 2026-11-16 |
| 23 | Chuyển động · mọi component | `motion` — Best practices, Providing feedback | Chuyển động có mục đích, ngắn, chính xác; tránh chuyển động ở tương tác lặp thường xuyên; không bắt người dùng chờ hoạt cảnh xong | Mỗi chuyển động gắn một vai có token riêng; trần 350 ms một chuyển động, 700 ms một lần dựng màn; phần tử đang ra mang `inert`, focus trả ngay khi đóng, mở lại thì bản đang ra gỡ ngay; hàng, ô lưới đổi nền tức thì (§7). Rê nút, mục danh sách, núm có chuyển động — hàng 81, LW15 | dịch | 2026-11-25 |
| 24 | Giảm chuyển động · mọi component có chuyển động, `BusyIndicator`, `Skeleton` | `motion` — Best practices; `accessibility`; `progress-indicators` — Best practices | Chuyển động là tuỳ chọn, không là kênh duy nhất; tôn trọng Reduce Motion — thay dịch chuyển, phóng bằng mờ, tránh làm nhoè; giữ chỉ báo tiến trình chuyển động để không trông như treo | `prefers-reduced-motion: reduce`: chỗ có chiều vào, ra chỉ còn mờ theo token anh em `-duration-reduced` của vai; không phóng, trượt, nảy, trễ lần lượt; chỗ khác tức thì; chỉ báo bận chậm lại theo `--core-motion-loop-duration-reduced`, không đứng yên (§7, LW4) | dịch | 2026-11-25 |
| 25 | Đổi cỡ lớp nổi · `Popover`, `Filter` | `popovers` — Best practices | Popover đổi cỡ thì chuyển tiếp mượt | Không hoạt cảnh `width`, `height`; lớp nổi đổi cỡ tức thì (§7, §9.2) | luật web LW11 | 2026-11-25 |
| 26 | Rê chuột · mọi control bấm được | — | Mục macOS không nêu hiệu ứng rê cho control tự dựng; `pointing-devices` chỉ nêu dạng con trỏ chuẩn | Control bấm được đổi nền một bậc `-hover` khi rê, bọc `@media (hover: hover)` (`COMPONENTS.md` §2.1); nhịp đổi theo §7 — nút, nút trang, mục danh sách chuyển màu (LW15), hàng và ô lưới tức thì | suy diễn | 2026-11-16 |
| 27 | Trạng thái nhấn · `Button` | `buttons` — Best practices | Nút tự dựng luôn có trạng thái nhấn | `:active` thu `--core-motion-scale-pressed`, mờ `--core-opacity-pressed` trong `--core-motion-duration-fast` (§7) | dịch | 2026-11-16 |
| 28 | Focus, bàn phím · mọi control | `focus-and-selection` — Best practices; `accessibility` — Speech | Dùng hiệu ứng focus của hệ thống; dùng được trọn bằng bàn phím | Trình duyệt không có hiệu ứng focus chung đủ tương phản: vòng `--core-focus-ring-width` (2px) màu `--core-focus-ring-color` trên `:focus-visible` của mọi control **không phải ô nhập** — bấm bằng chuột không hiện vòng, đi bằng bàn phím hiện vòng rõ (giống macOS: control chỉ hiện focus khi dùng full keyboard access); mọi thao tác tới được bằng `Tab` và phím theo mẫu APG (LW1) | dịch | 2026-11-17 |
| 29 | Vòng focus hay tô sáng · `FormField`, `Search`, `DataGrid` | `focus-and-selection` — Best practices | Ô nhập, ô tìm dùng vòng focus; danh sách, bộ sưu tập tô sáng cả hàng | Ô nhập, ô tìm (cả `Combobox`, `DatePicker`, `ValueHelp`): khung đổi viền `--core-color-border-input-focus` 1px và nền `-bg-input-focus`, thêm quầng `--core-focus-halo-width` màu `--core-color-border-input-focus-halo` (nhạt, mỏng) khi focus bằng chuột hay phím, khung không đổi cỡ; nút và control còn lại: vòng 2px chỉ khi bàn phím; lưới không đưa focus vào hàng (ADR-0145 quyết định 14) — control trong ô mang chỉ báo focus của nó; hàng đang chọn tô `--core-color-bg-selected` | dịch | 2026-11-17 |
| 30 | Không tự đổi focus · mọi component | `focus-and-selection` — Best practices | Tránh đổi focus khi người dùng chưa thao tác | Component không tự lấy focus; hộp thoại, lớp nổi mở theo thao tác của người dùng thì đưa focus vào trong và trả về khi đóng (`Dialog.md`) | dịch | 2026-11-16 |
| 31 | Focus lúc vào màn danh sách · `Search`, `DataGrid` | `focus-and-selection` — Best practices; `search-fields` — iPadOS, macOS | Tránh đổi focus khi chưa thao tác; riêng ô tìm ở khu dành cho việc tìm thì cân nhắc focus ngay khi người dùng tới | Giữ: vào màn danh sách thì focus vào ô tìm; mở từ liên kết mang sẵn điều kiện thì focus vùng cuộn của lưới (`Templates/ListScreen.md` §4) — đổi tuyến trong ứng dụng một trang không tự đưa focus đi đâu, màn phải chọn điểm đến. Người dùng giữ 2026-11-16 | luật web LW13 | 2026-11-16 |
| 32 | Vị trí ô tìm · `Toolbar`, `Search` | `search-fields` — iPadOS, macOS | Ô tìm đặt ở mép cuối thanh công cụ cho phần lớn ca dùng | Giữ ô tìm đứng đầu thanh công cụ của lưới, không ẩn khi hẹp (`Templates/ListScreen.md` §2): nó lọc chính danh sách bên dưới. Người dùng giữ 2026-11-16 | luật web LW13 | 2026-11-16 |
| 33 | Ô tìm — hành vi · `Search` | `search-fields` — Best practices | Gợi ý trong ô nói tìm được gì; tìm ngay khi người dùng gõ | Gợi ý nói tìm theo trường nào, qua khoá dịch; kết quả cập nhật khi gõ, nhịp chờ ở tầng trạng thái danh sách (`Templates/ListScreen.md` §3) | dịch | 2026-11-16 |
| 34 | Hộp xác nhận — khi nào · `Dialog` | `alerts` — Best practices; `pull-down-buttons` — Best practices | Dùng hộp cảnh báo dè xẻn; không cho thao tác thường gặp hoàn tác được; không chỉ để báo tin; mục menu phá huỷ thì hỏi xác nhận | Hộp xác nhận chỉ cho thao tác không lấy lại được hay ảnh hưởng nhiều bản ghi; thao tác lấy lại được làm ngay rồi báo `Toast`; hộp thông báo chỉ cho lỗi nặng và tin phải đọc — lỗi, cảnh báo thường đi `Toast` (`Dialog.md`, `Toast.md`; ranh giới ở `docs/quy-uoc/fe-api-client.md` §2.2, đoạn *Kênh hiện lỗi*) | dịch | 2026-11-16 |
| 35 | Hộp xác nhận — thứ tự nút · `Dialog` | `alerts` — Buttons | Nút mặc định ở mép cuối hàng nút, Huỷ ở mép đầu; có thao tác phá huỷ thì luôn có Huỷ; phím Esc huỷ | Chân hộp dồn phải: Huỷ trước, nút xác nhận sau, ngoài cùng; luôn có Huỷ; `Esc` ra `cancel` (`Dialog.md`, ADR-0143 quyết định 7) | dịch | 2026-11-16 |
| 36 | Hộp xác nhận — focus lúc mở · `Dialog` | `alerts` — Buttons | Huỷ không là nút mặc định — nút mặc định là nút nhận Return | Focus lúc mở vào nút Huỷ theo mẫu hộp thoại cảnh báo của APG; trên web nút đang giữ focus nhận Enter, nên Enter lúc mở là Huỷ (`Dialog.md`) | luật web LW1 | 2026-11-16 |
| 37 | Hộp xác nhận — nút phá huỷ · `Dialog`, `Button` | `alerts` — Buttons; `buttons` — Role | Kiểu *destructive* chỉ cho thao tác phá huỷ người dùng không chủ ý chọn — thao tác vừa chủ ý chọn giữ kiểu thường để Return xác nhận nhanh; không giao vai chính cho nút phá huỷ | Giữ nút `danger` thay nút `primary` khi xác nhận thao tác phá huỷ không lấy lại được, kể cả khi người dùng vừa chủ ý chọn nó (`Dialog.md`): focus lúc mở ở Huỷ (hàng 36) nên lý do *Return xác nhận nhanh* không áp; màu đỏ là kênh thứ hai. Người dùng giữ 2026-11-16 | luật web LW1 | 2026-11-16 |
| 38 | Hộp xác nhận — câu chữ · `Dialog` | `alerts` — Content, Buttons | Tiêu đề nói rõ chuyện gì; nhãn nút ngắn, nói kết quả, ưu tiên động từ; tránh OK trừ hộp chỉ báo tin; nút huỷ luôn mang tên Huỷ | Nhãn nút xác nhận là động từ của thao tác, không "Đồng ý", "OK" (`Dialog.md`); câu chữ qua khoá dịch | dịch | 2026-11-16 |
| 39 | Nút nổi bật · `Button`, `Toolbar` | `buttons` — Style; `toolbars` — Actions | Kiểu nổi bật cho hành động khả năng cao nhất, một tới hai nút mỗi view; thanh công cụ chỉ một hành động chính, ở mép cuối | Tối đa một nút `primary` mỗi vùng; trên `Toolbar` nút chính đứng cuối ở đầu phải, sau vạch ngăn (`Templates/ListScreen.md` §2) | dịch | 2026-11-16 |
| 40 | Phân biệt bằng kiểu · `Button` | `buttons` — Style | Phân biệt lựa chọn ưu tiên bằng kiểu, không bằng cỡ | Nút cạnh nhau cùng một cỡ `--core-size-control-*`; ưu tiên nói bằng biến thể (`Button.md`) | dịch | 2026-11-16 |
| 41 | Vai của nút · `Button` | `buttons` — Role | Bốn vai: thường, chính, huỷ, phá huỷ; nút chính mang màu nhấn, nút phá huỷ mang đỏ | Biến thể theo vai (`COMPONENTS.md` §2.3): chính → `primary` nền `--core-color-bg-primary`; huỷ → `secondary`; phá huỷ → `danger` | dịch | 2026-11-16 |
| 42 | Nhãn mở thêm bước · `Button`, `Menu`, `Toolbar` | `buttons` — macOS; `menus` — Labels | Nút mở cửa sổ hay view khác thêm dấu ba chấm sau nhãn; mục menu cần thêm thông tin trước khi chạy cũng thêm ba chấm | Nhãn nút, mục menu mở hộp thoại hay cần người dùng nhập thêm trước khi thao tác chạy kết thúc bằng `…` ngay trong giá trị khoá dịch. Người dùng chốt 2026-11-16. **Ngoại lệ có tên (người dùng chốt 2026-11-17):** nút chính của thanh công cụ danh sách ở mọi màn mang nhãn "Thêm mới" — **không `…`** — một nhãn một nghĩa chung cho mọi màn, hộp thoại nó mở nói rõ đối tượng ở tiêu đề; các mục khác (Sửa…, Gán vai trò…, Nhập…) giữ `…` | dịch | 2026-11-16 |
| 43 | Nút chỉ icon, tooltip · `Button`, `Tooltip` | `buttons` — Content; `offering-help` — macOS, visionOS | Icon quen cho hành động quen; macOS hiện tooltip khi rê chuột lên nút; nút có chữ không cần tooltip; tooltip ngắn, tả hành động | Nút chỉ icon mang tên truy cập và `Tooltip`; tooltip hiện cả khi rê chuột lẫn khi focus bằng phím, đóng bằng `Esc`, rê vào được, không tự tắt (`Tooltip.md`) | luật web LW2 | 2026-11-16 |
| 44 | Thanh công cụ — chật · `Toolbar` | `toolbars` — Best practices | Chọn mục có chủ đích, tránh chật; định trước mục nào vào menu tràn khi thanh hẹp; menu More cho hành động phụ | Thanh hẹp: Nhập, Xuất, hàng loạt dồn vào menu `…` theo truy vấn vùng chứa; nút `…` giữ một chỗ ở mọi bề rộng (`Toolbar.md`, §6.3) | dịch | 2026-11-16 |
| 45 | Thanh công cụ — nhóm, nền · `Toolbar` | `toolbars` — Item groupings, Best practices | Nhóm theo chức năng, ít nhóm; tách nút chữ với nút icon; bớt nền riêng, bớt tô màu control trên thanh | Nhóm trái tìm, lọc; nhóm phải hành động; vạch ngăn trước nút chính; thanh nằm trên bề mặt khung `DataGrid`, không nền riêng; chỉ nút chính tô màu (`Toolbar.md`) | dịch | 2026-11-16 |
| 46 | Ô nhập · `FormField` | `text-fields` — Best practices | Gợi ý trong ô nói mục đích; cỡ ô theo lượng chữ dự kiến; các ô cách đều; Tab đi theo thứ tự người dùng chờ | Nhãn ngoài ô; placeholder `--core-color-text-subtle` không thay nhãn (`FormField.md`, `Templates/ListScreen.md` §3); bề rộng ô theo lượng chữ; thứ tự Tab theo thứ tự đọc | dịch | 2026-11-16 |
| 47 | Ô mật khẩu · `FormField` | `text-fields` — Best practices | Dữ liệu riêng tư nhập ở ô che chữ | Ô mật khẩu che chữ, nút hiện, ẩn ở khe hậu tố (`FormField.md`) | dịch | 2026-11-16 |
| 48 | Chữ bị cắt · `DataGrid`, `Tooltip` | `lists-and-tables` — Content; `text-fields` — Best practices | Giữ chữ đọc được khi bị cắt; tooltip mở rộng hiện bản đầy đủ của chữ bị cắt | Ô lưới một dòng, cắt bằng `…`; chữ đủ hiện ở một `Tooltip` dùng chung khi chữ thật sự bị cắt (`DataGrid.md`) | dịch | 2026-11-16 |
| 49 | Bảng — sắp xếp · `DataGrid` | `lists-and-tables` — macOS | Bấm tiêu đề cột để sắp xếp; bấm lại thì đảo chiều | Nút sắp xếp trong ô tiêu đề, `aria-sort` (`DataGrid.md`) | dịch | 2026-11-16 |
| 50 | Bảng — đổi cỡ cột · `DataGrid` | `lists-and-tables` — macOS | Cho người dùng đổi cỡ cột | Tay cầm ở mép ô tiêu đề, kéo hay phím, kẹp trong `--core-data-grid-col-min-width`, `--core-data-grid-col-max-width` (`DataGrid.md`, ADR-0150) | dịch | 2026-11-16 |
| 51 | Bảng — tiêu đề cột · `DataGrid` | `lists-and-tables` — Content | Tiêu đề cột là danh từ hay cụm danh từ ngắn, không dấu chấm cuối | Tiêu đề cột qua khoá dịch, danh từ ngắn, không dấu chấm cuối; không chữ hoa toàn bộ (§2) | dịch | 2026-11-16 |
| 52 | Bảng — phản hồi khi chọn · `DataGrid`, `Checkbox` | `lists-and-tables` — Best practices | Phản hồi rõ khi người dùng chọn một mục | Hàng chọn tô `--core-color-bg-selected` kèm ô tick đã chọn; lựa chọn giữ qua trang (`DataGrid.md`) | dịch | 2026-11-16 |
| 53 | Bật, tắt rõ · `Switch`, `Checkbox` | `toggles` — Best practices | Nói rõ thứ control bật tắt; khác biệt giữa hai trạng thái phải rõ, không chỉ bằng màu | Luôn có nhãn; `Switch` khác bằng nền và vị trí núm, `Checkbox` bằng dấu tick (`Switch.md`, `Checkbox.md`) | dịch | 2026-11-16 |
| 54 | Ô tick, nút chọn · `Checkbox`, `RadioGroup` | `toggles` — macOS | Không thay ô tick bằng công tắc; ô tick cho thiết lập phân cấp, có trạng thái hỗn hợp; nhiều phương án loại trừ thì dùng nút chọn, quá nhiều thì dùng ô chọn | `Checkbox` có trạng thái hỗn hợp ở ô cha; chọn một trong vài phương án thấy hết dùng `RadioGroup`; danh sách dài dùng `Combobox` (`Checkbox.md`, `RadioGroup.md`) | dịch | 2026-11-16 |
| 55 | Công tắc dùng khi nào · `Switch` | — | Mục macOS chỉ nói công tắc cho thiết lập muốn nhấn mạnh; không nói gì về lúc thiết lập có hiệu lực | `Switch` chỉ cho thiết lập có hiệu lực ngay, không chờ Lưu; lựa chọn trong form chờ Lưu dùng `Checkbox` (`Switch.md`) | suy diễn | 2026-11-16 |
| 56 | Segmented · `Segmented` | `segmented-controls` — Best practices, Content | Ít đoạn, cùng cỡ; chữ hoặc hình, không trộn; không trộn đoạn hành động với đoạn trạng thái; nhãn là danh từ | Hai tới năm lựa chọn loại trừ (`Segmented.md`); nhãn danh từ ngắn cùng loại; chỉ chữ hay chỉ icon trong một control | dịch | 2026-11-16 |
| 57 | Segmented hay Tabs · `Segmented`, `Tabs` | `segmented-controls` — macOS; `tab-views` — Best practices | macOS: chuyển view ở vùng chính dùng tab view, không dùng segmented; tab view trông như một hộp có segmented ở mép trên | Chuyển giữa các phần nội dung khác nhau dùng `Tabs` (`tablist`); đổi cách hiện cùng một khối dùng `Segmented`; `Tabs` vẽ đường trượt và núm như `Segmented` (§11, người dùng chốt 2026-11-16) | dịch | 2026-11-16 |
| 58 | Tabs · `Tabs` | `tab-views` — Best practices | Tab cho các vùng nội dung liên quan; control trong một ô chỉ tác động ô đó; nhãn tab là danh từ tả nội dung; không dùng nút bật danh sách để chuyển tab | Nhãn tab danh từ qua khoá dịch; mỗi panel tự đủ. Số tab tối đa là điểm va chưa chốt — §10 câu 6 | dịch | 2026-11-16 |
| 59 | Menu — mục không dùng được · `Menu` | `menus` — Labels | Cho thấy mục không dùng được — thường làm mờ, không ẩn | Mục khoá vì trạng thái vẫn hiện, mờ `--core-opacity-disabled`, vẫn nhận focus (`Menu.md`) | dịch | 2026-11-16 |
| 60 | Mục thiếu quyền · `Menu`, `Toolbar` | — | Không nói về quyền của người dùng | Mục người dùng không có quyền thì ẩn — nơi dùng tính quyền rồi truyền vào cấu hình (`Templates/ListScreen.md` §2) | suy diễn | 2026-11-16 |
| 61 | Menu — tổ chức · `Menu` | `menus` — Organization, Submenus, Icons; `pull-down-buttons` — Best practices | Mục quan trọng trước; nhóm mục liên quan bằng vạch; menu con dè xẻn, nông; icon dè xẻn, đồng nhất; báo rõ mục phá huỷ | Nhóm bằng vạch ngăn; mục phá huỷ dồn cuối sau vạch, chữ `--core-color-text-danger`; không menu nhiều cấp (`Menu.md`) | dịch | 2026-11-16 |
| 62 | Menu bên — cấu trúc · `AppShell` | `sidebars` — Best practices | Tối đa hai cấp; nhóm bằng control mở rộng; ký hiệu quen; cho người dùng ẩn dải | Mục cấp một và mục con; nhóm mở bằng mũi tên; icon Lucide; nút ☰ thu hẹp dải (`AppShell.md`) | dịch | 2026-11-16 |
| 63 | Menu bên — tự thu hẹp · `AppShell` | `sidebars` — macOS | Cân nhắc tự ẩn, hiện dải khi cửa sổ đổi cỡ | Menu bên tự thu hẹp dưới `$bp-nav`, không ghi vào lựa chọn đã lưu (§6.3) | dịch | 2026-11-16 |
| 64 | Menu bên — màu icon · `AppShell` | `sidebars` — Best practices; `color` — macOS | Mặc định icon dải bên mang màu nhấn của ứng dụng; màu cố định chỉ khi có mục đích rõ | Icon của mục đang chọn mang màu nhấn `--core-color-icon-primary` (người dùng chốt 2026-11-16); icon mục không chọn màu cố định xám `--core-color-icon-subtle` — mục đích rõ: màu nhấn chỉ nói *đang chọn*, một màu một nghĩa (hàng 12). Người dùng chốt 2026-11-17 | dịch | 2026-11-16 |
| 65 | Popover · `Popover`, `Filter` | `popovers` — Best practices | Ít nội dung; một popover một lúc, không chồng; không dùng để cảnh báo | Một lớp nổi neo mở một lúc, không lớp nổi cùng loại chồng nhau (`COMPONENTS.md` §2.4); cảnh báo đi `Dialog` hay `Alert` | dịch | 2026-11-16 |
| 66 | Hộp thoại · `Dialog` | `sheets` — Best practices, macOS | Một sheet một lúc; có lối thoát ngoài nút Xong; cỡ mặc định hợp lý; không trồi từ đáy cửa sổ; việc dài, phức tạp thì dùng cách khác | `Dialog` giữa màn, ba cỡ `--core-size-dialog-sm`, `-md`, `-lg`; `Esc` và Huỷ đóng; không hộp trong hộp trừ ca có tên; form dài sang trang riêng, không ngăn kéo (`Dialog.md`) | dịch | 2026-11-16 |
| 67 | Tin tạm thời · `Toast` | `accessibility` — Cognitive | Hạn chế phần tử tự biến mất theo giờ; ưu tiên đóng bằng thao tác rõ | `Toast` tự tắt mang thành công, thông tin, và từ 2026-11-18 cả lỗi, cảnh báo **thường** (4 s, 8 s, 10 s khi có nút; không nút đóng; dừng đếm khi rê hay focus) — chỗ khác nguyên tắc này, ngoại lệ `nghiep-vu` ở `Toast.md` (bảng *Ngoại lệ*, hàng 1); lỗi nặng đi hộp thông báo, tin ở lại đi `Alert` (`Toast.md`, `Dialog.md`) | dịch | 2026-11-16 |
| 68 | Lệnh không làm được · `Button`, `Toolbar` | `feedback` — Best practices | Cho thấy khi lệnh không làm được và vì sao | Hành động khoá vì trạng thái mang lý do người dùng đọc được, ví dụ *Chọn ít nhất một dòng* (`Templates/ListScreen.md` §2) | dịch | 2026-11-16 |
| 69 | Tiến trình · `Progress`, `BusyIndicator` | `progress-indicators` — Best practices, macOS | Ưu tiên chỉ báo xác định; vòng quay cho việc nền hay chỗ chật, không gắn nhãn thấy được | `Progress` khi biết tổng; `BusyIndicator` khi không biết: không gắn chữ thấy được, tên cho trình đọc màn hình qua `aria-label` (`BusyIndicator.md`) | dịch | 2026-11-16 |
| 70 | Tải · `Skeleton`, `DataGrid` | `loading` — Best practices | Hiện thứ gì đó càng sớm càng tốt; nói rõ đang tải | Lần tải đầu hiện `Skeleton` đúng hình nội dung; tải lại giữ dòng cũ mờ `--core-opacity-busy` (`DataGrid.md`, §7); trễ hiện chỉ báo: hàng 75 | dịch | 2026-11-16 |
| 71 | Chữ chọn được · mọi component hiện dữ liệu | `labels` — Best practices | Cho chọn chữ khi chữ hữu ích để chép | Chữ dữ liệu không đặt `user-select: none` | dịch | 2026-11-16 |
| 72 | Ô chọn · `Combobox`, `Pagination` | `pop-up-buttons` — Best practices; `combo-boxes` — Best practices | Danh sách phẳng phương án loại trừ, có mặc định hữu ích; đoán được phương án khi chưa mở; nhãn dẫn cho ô kết hợp | Ô chọn hiện giá trị đang chọn và một hình mũi tên mở chung cho mọi ô chọn, kể cả ô chọn cỡ trang của `Pagination`; có mặc định; có nhãn | dịch | 2026-11-16 |
| 73 | Viết hoa · `Button`, `Menu`, `Tabs`, `Segmented`, `DataGrid` | `buttons` — Content; `menus` — Labels; `tab-views` — Best practices; `segmented-controls` — Content; `lists-and-tables` — Content | Nhãn nút, mục menu, nhãn tab, đoạn segmented, tiêu đề cột viết hoa kiểu tiêu đề tiếng Anh; riêng `alerts` dùng kiểu câu cho nhãn nút | Viết hoa chữ đầu câu, không viết hoa kiểu tiêu đề; mọi chuỗi qua khoá dịch; nhãn không cắt chữ tiếng Việt | luật web LW10 | 2026-11-16 |
| 74 | Ngữ nghĩa cho công nghệ hỗ trợ · mọi component | `accessibility` — Vision | Mô tả giao diện và nội dung cho trình đọc màn hình | Phần tử HTML có ngữ nghĩa trước; control tự dựng mang vai, thuộc tính ARIA theo APG (`../wiki-core/fe/15-accessibility.md`, LW9) | dịch | 2026-11-16 |
| 75 | Trễ hiện chỉ báo tải · `Skeleton`, `BusyIndicator`, `DataGrid`, `Card` | `loading` — Best practices | Hiện thứ gì đó càng sớm càng tốt; nói rõ đang tải | Chỉ báo đang tải của lần tải đầu hiện sau một khoảng trễ khoảng một giây và, đã hiện, giữ tối thiểu một lúc; tải nhanh hơn thì không hiện gì, để không nhấp nháy: `deferredLoading()` (`Skeleton.md` mục *Thời gian*, `BusyIndicator.md`). Người dùng giữ 2026-11-16 | luật web LW14 | 2026-11-16 |
| 76 | Vị trí công tắc, ô tick, nút chọn · `Switch`, `Checkbox`, `RadioGroup`, `Toolbar` | `toggles` — macOS | Công tắc, ô tick, nút chọn đặt ở thân cửa sổ; không đặt trong thanh công cụ hay thanh trạng thái | Ba control này đặt ở thân trang, form, hộp thoại; không đặt trong `Toolbar` hay dải trạng thái — thanh công cụ dành cho nút lệnh, ô tìm, bộ lọc (`Switch.md`, `Checkbox.md`, `RadioGroup.md`) | dịch | 2026-11-16 |
| 77 | Màu hàng xen kẽ · `DataGrid` | `lists-and-tables` — macOS | Bảng nhiều cột thì cân nhắc tô hàng xen kẽ để dõi hàng | Không dùng: hàng cao `--core-size-row-md` đã có vạch ngang để dõi hàng, và hàng đang chọn `--core-color-bg-selected` dễ lẫn với dải xen kẽ. Đã xét; mặc định theo đề xuất, người dùng chưa duyệt riêng — §10 câu 8 | dịch | 2026-11-16 |
| 78 | Thanh menu của ứng dụng · `Toolbar` | — | Mục macOS của `toolbars` giả định thanh menu: người dùng có thể ẩn hay tuỳ biến thanh công cụ nên mọi mục của thanh có lệnh tương ứng ở thanh menu | Không áp trên web: trình duyệt không có thanh menu của ứng dụng, thanh công cụ của lưới không ẩn được; hành động không có bản thứ hai ở chỗ khác, tới được bằng `Tab`, và gộp vào menu `…` khi thanh hẹp (hàng 44) | suy diễn | 2026-11-16 |
| 79 | Chấm trang · `Pagination` | — | `page-controls` là dải chấm cho chuỗi trang tuần tự, không hỗ trợ macOS | Không là chuẩn (mục macOS không có); phân trang danh sách dùng thanh số trang `Pagination`, ô chọn cỡ trang theo hàng 72 | suy diễn | 2026-11-16 |
| 80 | Menu lẫn lựa chọn và lệnh · `ViewManager`, `Menu` | — | HIG tách ô chọn một giá trị (`pop-up-buttons`) khỏi menu lệnh (`pull-down-buttons`); không nêu chuẩn cho menu mang cả hai | Menu của `ViewManager` mang cả chế độ xem (phương án loại trừ) lẫn lệnh Lưu, Lưu thành…, Quản lý… — chế độ xem đứng trước, lệnh sau vạch ngăn (`ViewManager.md`); không có chuẩn HIG để đo, người dùng chưa duyệt riêng | suy diễn | 2026-11-16 |
| 81 | Chuyển động ở tương tác lặp thường xuyên · `Button`, `Pagination`, `Menu`, `Combobox`, `AppShell`, `ActionBar`, `ValueHelp`, `Segmented`, `Tabs` | `motion` — Best practices | Không thêm chuyển động cho tương tác lặp lại thường xuyên | Nút đổi màu, nổi lên khi rê, nảy về khi nhả; nút trang, mục menu, mục ô chọn, mục thanh bên, mục của `ActionBar`, hàng của `ValueHelp` đổi màu mượt hai chiều; núm `Segmented`, `Tabs` trượt (§7). Hàng, ô lưới tức thì; giảm chuyển động thì tức thì. Người dùng chọn 2026-11-26 | luật web LW15 | 2026-11-25 |
<!-- hig-web:ket-thuc -->

Điểm HIG va một quyết định đã chốt mà người dùng chưa trả lời riêng: §10 câu 4 tới câu 8 — mặc định theo đề xuất ghi ở từng hàng (ADR-0153 quyết định 9: người dùng chốt từng điểm va). Câu 3 người dùng trả lời 2026-11-17 (hàng 64).

### 1.3 Ba tầng token

| Tầng | Tên | Giá trị | Ai đọc |
| --- | --- | --- | --- |
| **Nguyên thuỷ** | `--core-<nhóm>-<bậc>` | Literal, §12.2 — chỉ tầng này mang literal | 🛑 Chỉ bộ sinh và tầng ngữ nghĩa |
| **Ngữ nghĩa** | `--core-<nhóm>-<vai>` | Tên một token nguyên thuỷ; riêng token màu có thể là bí danh hay `mix(…)` suy ra từ ba token công khai, từ màu gốc nền `--core-color-tint-base`, màu chủ đạo gốc `--core-color-primary-base`, màu nhấn hay màu phân loại, §12.3 | ✅ Mọi CSS component — trừ ba token nội bộ `--core-color-tint-base`, `-primary-base`, `-border-ink` (chỉ tầng ngữ nghĩa đọc) |
| **Component** | `--core-<component>-<thuộc tính>` | Đọc kèm mặc định tại partial `_token.scss` của component; không do bộ sinh phát | ✅ Chỉ CSS của component đó |

- Cấm màu literal trong style của mã riêng ([`../RULES-FE.md`](../RULES-FE.md) F71). Dạng được tha: `rgb(var(--x) / a)` ([`../quy-uoc/fe-ui-conventions.md`](../quy-uoc/fe-ui-conventions.md) §3.2).
- CSS component đọc token ngữ nghĩa và token tầng component của chính nó; không đọc nguyên thuỷ, không đọc token tầng component của component khác ([ADR-0133](../adr/0133-css-component-doc-moi-token-ngu-nghia-khong-doc-nguyen-thuy-khong-doc-token-component-khac.md)). Component cha đặt `--core-icon-size` trên phần tử của mình là **gán**, không phải đọc ([ADR-0133](../adr/0133-css-component-doc-moi-token-ngu-nghia-khong-doc-nguyen-thuy-khong-doc-token-component-khac.md) quyết định 1); gán được token nào, ở đâu: [`../quy-uoc/fe-ui-conventions.md`](../quy-uoc/fe-ui-conventions.md) §3.6, §3.7.
- Token tầng component không khai ở `:root` hay `:host`; mặc định nằm ở chỗ đọc ([ADR-0138](../adr/0138-token-tang-component-doc-kem-mac-dinh-tu-partial-canh-component-core-khong-gan-o-root-hay-host-siet-ngan-sach-initial.md) quyết định 1).
- Nhóm đứng ngay sau `--core-` là danh sách đóng — nguyên thuỷ: `color`, `space`, `size`, `radius`, `border-width`, `shadow`, `font-size`, `font-weight`, `font-stack`, `leading`, `tracking`, `stroke`, `opacity`, `scale`, `duration`, `ease`, `z`; ngữ nghĩa: `color`, `elevation`, `focus`, `surface` (ADR-0171), `space`, `size`, `radius`, `border-width`, `typography`, `font-family`, `motion`, `z`, `layout`, `opacity`. Nhóm mới thêm vào đây trước. Viết và tìm token kèm hai gạch đầu (`--core-…`).
- Dự án hạ nguồn ghi đè token **công khai** bằng tệp ngoài vùng Core ([ADR-0144](../adr/0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) quyết định 5); danh sách công khai ở cuối §12.3.

```bash
# Ở gốc repo — PASS: không in gì. Mã riêng đọc token nguyên thuỷ, hay token màu nội bộ của tầng ngữ nghĩa
grep -rnoE 'var\(--core-(color-(neutral|red|palette|pastel)[-)]|color-(tint-base|primary-base|border-ink)|space-[0-9]|size-[0-9]|radius-(xs|sm|md|lg|xl|2xl|full)\b|border-width-[0-9]|shadow-|duration-|ease-|font-size-|font-weight-|font-stack-|opacity-[0-9]|z-[0-9]|z-minus-[0-9]))' src/FE/src/app/shared/components
```

---

## 2. Màu

Giá trị ở §12.3; mục này giữ **vai** và **luật dùng**. 🚧 Trên nhánh này bộ màu là **bộ C xanh rêu** (ADR-0176, người dùng duyệt bằng mắt 2026-12-02), đặt vào **cấu trúc của bộ Pastel** (ADR-0170, thay bộ Navy + Đồng của ADR-0165): tám màu — Background, Surface, Primary, Blue, Green, Orange, Pink, Text — mỗi màu một giá trị sáng, một giá trị tối; bộ C thay Background, Surface, Primary, Green, Text, thanh bên, trang trí, ba tông thẻ số liệu, giữ Blue, Orange, Pink của Pastel; cách chia vai ở cuối §12.3. Bảng và CSS sinh đã khớp (bảng đầu tệp). Hai vai chủ đạo, người dùng chốt 2026-11-23: **nền mang chữ trắng** — nút chính, mục menu đang chọn, segmented đang chọn, trang hiện tại của phân trang — dùng `--core-color-bg-primary`; **vòng focus và đồ hoạ** dùng Primary qua `--core-focus-ring-color`. Ở bộ C hai vai gần như cùng màu ở theme sáng — Primary sáng hơn nền mang chữ một bậc để vòng focus trên bề mặt đảo đạt 3 (§12.6); hai token vẫn tách (ADR-0176 qđ 4.3). Màu chủ đạo xanh rêu và tông thành công lục ngọc lệch nhau khoảng 36° sắc OKLCH ở theme sáng, 41° ở theme tối — phân biệt được bằng màu nhưng gần; luật *màu không là kênh thông tin duy nhất* dưới đây giữ (ADR-0176 qđ 4.4). Nền nhạt chủ đạo, liên kết, hàng đang chọn, viền ô nhập khi focus, icon chủ đạo suy ra từ Primary qua token nội bộ `--core-color-primary-base`; ba token công khai vẫn là `--core-color-bg-primary`, `--core-color-text-on-primary`, `--core-focus-ring-color` (§12.3; người dùng chốt giữ cách này 2026-11-23). Màu nguy hiểm là token riêng, giữ đỏ hiện có — bảng màu khách không có đỏ.

**Thuật ngữ:** *màu nhấn* chỉ nhóm `--core-color-*-accent*` — từ ADR-0170 là Pink. HIG gọi màu chủ đạo của ứng dụng là *accent color*: bảng dịch §1.2 và các dòng lịch sử trước 2026-11-19 viết "màu nhấn" theo nghĩa đó — đọc là màu chủ đạo `--core-color-bg-primary`.

| Vai | Token | Ghi chú đã duyệt |
| --- | --- | --- |
| Nền trang | `--core-color-bg-canvas` | Màu Background của khách (người dùng chốt 2026-11-23). Khung ứng dụng vẽ thêm **khối trang trí** — khối tròn, quầng — chồng lên nền trang, đứng yên khi nội dung cuộn: `--core-color-bg-deco-*`, hình học ở §12.4. Trang trí không mang nghĩa, không có trên màn xác thực. 🛑 **Luật bố cục** (người dùng chốt 2026-11-23): khối trang trí chỉ nằm **sau bề mặt thẻ**, không nằm sau chữ hay điều khiển đặt thẳng trên nền trang — tiêu đề trang, mô tả, liên kết, nút, ô nhập, thanh trên. Lý do: trên điểm đậm nhất của khối, liên kết, nhãn, nút nhạt, vòng focus trượt ngưỡng (§12.6); trên nền trang trơn và trên bề mặt thẻ trong mờ thì đạt. Vị trí khối ở §12.4: dời xuống dưới vùng đầu trang, nằm sau dải thẻ; khi vùng nội dung cuộn, chữ đặt thẳng trên nền trang có thể đi qua vùng khối — chồng tạm, chấp nhận (người dùng chốt 2026-11-23). **Dải của khe `[coreShellBanner]`** (dải *Đang làm việc trong đơn vị* — bỏ 2026-11-27, khe để trống tới lời chốt `AppShell.md` *Cần chốt* 18): nền đặc `--core-color-bg-canvas` chạy hết bề ngang khung, nằm trên khối trang trí và nền thanh bên — cột tối dừng ở dải này, nối lại ở hàng dưới (người dùng chốt 2026-11-23) |
| Bề mặt · lớp nổi | `--core-color-bg-surface` · `-bg-surface-raised` | Surface của khách; theme tối lớp nổi sáng hơn bề mặt một nấc |
| Bề mặt thẻ trong mờ | `--core-color-bg-surface-translucent`; `--core-surface-blur`, `--core-surface-saturate` | **Chỉ** `core-card` thường (ADR-0171): nền trong mờ có làm mờ phía sau, viền sáng mảnh và bóng mềm `--core-elevation-card`. Thẻ số liệu không làm mờ. Khung lưới `DataGrid` nền **đặc** `-bg-surface` (người dùng chốt 2026-11-23). Lùi về nền đặc `-bg-surface` theo từng bề mặt (§5.1, §9.2). Thẻ bấm được (`clickable`) khi rê chuột: nền **đặc** `--core-color-bg-surface-hover`, đổi tức thì (người dùng chốt 2026-11-23) |
| Thẻ số liệu | `--core-color-bg-stat-<tông>(-end)`, `-bg-stat-icon-<tông>(-end)`, `--core-color-icon-on-tone` | Nền chuyển sắc theo tông `iconTone` — đặc, không làm mờ; ô icon tròn chuyển sắc đậm, icon sáng ở theme sáng, tối ở theme tối; icon trang trí ([`Components/Card.md`](./Components/Card.md)). Nhận ra thẻ số liệu bằng bộ chọn `:has()` trên `core-card` — thẻ không tiêu đề mà thân chỉ chứa một `core-stat` — không thêm input (người dùng chốt 2026-11-23). Năm tông không có số đo từ ảnh mẫu dựng đậm ngang bốn tông đo (§12.3). Cả chín tông một hướng dải 135°; ô icon **không** bóng màu (người dùng chốt 2026-11-23) |
| Nền thanh trên | `--core-color-bg-header` | Trong suốt: thanh trên nổi trên nền trang và khối trang trí; phần nằm trên cột thanh bên vẽ cùng nền thanh bên để cột tối liền từ đỉnh tới đáy ([`Components/AppShell.md`](./Components/AppShell.md)). ADR-0170. 🚧 Phần bên phải cột thanh bên mang **thẻ** nền đặc `--core-color-bg-surface` như khung lưới — nút giao diện, tài khoản và, từ 600px, hàng chính của đầu trang (tiêu đề, mô tả, hành động…) nằm trong thẻ; chỉ khe quanh thẻ còn trong suốt (người dùng duyệt bản xem trước 2026-11-23, chỉ trên nhánh dự án; mã chưa đổi) |
| Thanh bên | `--core-color-bg-sidebar`, `-bg-sidebar-end`, `-bg-sidebar-sheen`, `-bg-sidebar-glow-1`, `-bg-sidebar-glow-4`, `-bg-sidebar-hover`, `-bg-sidebar-footer`, `-bg-sidebar-selected(-end)`; chữ `--core-color-text-on-sidebar(-subtle)`, icon `-icon-on-sidebar`, vạch `-border-sidebar`, vòng focus `--core-focus-ring-color-sidebar` | **Tối ở cả hai theme**, chuyển sắc nhiều lớp (ADR-0170); mục rê trắng trong mờ; mục đang chọn nền chủ đạo kèm quầng `--core-elevation-sidebar-selected` (theme sáng: dải nền chủ đạo → `--core-color-pastel-sidebar-selected-end`, không sáng hơn ngưỡng chữ trắng — người dùng chốt 2026-11-23); vòng focus trong thanh bên trắng vì Primary không đạt 3 trên nền đó (§12.6). Không có quầng sáng ở mép phải: người dùng chốt 2026-11-23 bỏ hai quầng đó để chữ trắng đạt 4.5 cả khi rê. Flyout của dải icon nằm trên lớp nổi sáng: dùng lại vai bề mặt |
| Lớp thứ hai (nút xám, ô nhập, skeleton) | `--core-color-bg-subtle`, `-bg-subtle-hover` | Ô nhập không viền, nền nhạt ngả Primary (sáng), ngả Text (tối); không trong mờ |
| Control, ô nhập, khối giữ chỗ, mục rê **trên lớp nổi** (hộp thoại, popover, menu, danh sách thả, panel lịch) | `--core-color-bg-subtle-raised`, `-bg-subtle-raised-hover`, `-bg-input-raised`, `-bg-placeholder-raised`, `-bg-surface-raised-hover` | Theme tối: sáng hơn nền lớp nổi một bậc; theme sáng: cùng giá trị bậc thường. Người dùng chốt 2026-11-17; bậc tối của Pastel người dùng chấp nhận 2026-11-23. Hai nền `-input-raised`, `-surface-raised-hover` không mang chữ liên kết |
| Ô chỉ đọc | `--core-color-bg-input-readonly` (trong suốt), `--core-color-border-input-readonly` | Viền `--core-border-width-default` **nét đứt** thay nền — khác hẳn ô sửa được. Kiểu nét `dashed` là từ khoá CSS ở component, như `solid`: bảng không có nhóm kiểu viền. Người dùng chốt 2026-11-17, chưa duyệt bằng mắt |
| Nhãn trường | `--core-color-text-label` | Một màu cho mọi nhãn trường, trỏ `-text-subtle` — mặc định theo đề xuất, §10 câu 9 |
| Hàng rê chuột · đang chọn | `--core-color-bg-surface-hover`, `-bg-selected` | Nền đặc, không alpha — đặc cả trong bề mặt trong mờ |
| Chữ chính · phụ · trên nền chủ đạo | `--core-color-text-default`, `-text-subtle`, `-text-on-primary` | Text của khách; tiêu đề bảng không chữ hoa |
| Nền chủ đạo · nhạt chủ đạo | `--core-color-bg-primary`, `-bg-primary-hover`, `-bg-primary-subtle` | Nút chính, segmented đang chọn, trang hiện tại, công tắc bật, ô tick đã chọn, số đếm: nền chủ đạo + `-text-on-primary`. Ô logo thương hiệu: nền chủ đạo **đặc**, chữ `-text-on-primary` — bỏ dải Primary → Pink của bản xem trước (người dùng chốt 2026-11-23). Nền nhạt chủ đạo: nút neutral, avatar ở thanh trên, mục đang chọn của flyout |
| Nhấn | `--core-color-bg-accent`, `-bg-accent-subtle`, `-text-on-accent`, `-text-on-accent-subtle`, `-border-accent` | Pink. Điểm nhấn **nhỏ** cạnh màu chủ đạo: huy hiệu "Mới", số đếm nhấn (`core-badge` `accent`), nhãn nhấn (`core-tag` `accent`), thẻ số liệu tông `accent`. Không tô nền lớn; không thay màu chủ đạo ở nút chính, mục đang chọn, vòng focus. Chữ trên nền nhấn đặc là chữ tối |
| Phân loại | `--core-color-cat-1` … `-cat-6`, mỗi màu kèm `-subtle` (nền nhạt), `-text` (chữ, icon trên nền nhạt) | Sáu màu phân biệt **loại, nhóm, người**: `core-tag` `cat-<n>`, tông `Avatar` theo tên, tông thẻ số liệu. 1 Blue, 2 tạm trộn Blue với Green (chờ khách cung cấp màu thứ sáu), 3 Green, 4 Orange, 5 Pink, 6 Primary. `cat-2` tạm trộn, chờ khách cung cấp màu thứ sáu. 🛑 **Màu đặc `cat-1` … `cat-6` không đứng một mình làm đồ hoạ** (người dùng chốt 2026-11-23): luôn đi cùng chữ, nhãn hay giá trị mang cùng nghĩa — ở theme sáng `cat-1` … `cat-5` dưới 3:1 trên bề mặt (§12.6). Đồ hoạ biểu đồ không dùng màu đặc `cat-<n>` mà dùng `--core-color-chart-<n>` đạt 3:1 — dòng *Màu biểu đồ* bên dưới |
| Nguy hiểm | `--core-color-bg-danger` (đặc, nút xác nhận), `-bg-danger-subtle` (nút danger thường), `-text-danger` | Đỏ hiện có, không đổi theo bộ Pastel |
| Trạng thái | `--core-color-bg-{success,warning,info}-subtle`, `-text-{success,warning,info}` | Green, Orange, Blue — nhãn viên thuốc nền nhạt; thêm chữ, không chỉ màu. `info` không còn trùng màu chủ đạo |
| Viền | `--core-color-border-default` (hairline 1px), `-border-input`, `-border-strong` | Trộn mực Text với trong suốt. Bảng chỉ kẻ ngang, không kẻ dọc |
| Bề mặt đảo | `--core-color-bg-inverse`, `-text-inverse` | Text của khách; chỉ tooltip |
| Lớp che hộp thoại | `--core-color-bg-overlay` | **Không** làm mờ — kể cả từ ADR-0171 |
| Focus | `--core-focus-ring-color`, `--core-focus-ring-width`; ô nhập: `-border-input-focus`, `-border-input-focus-halo`, `--core-focus-halo-width`; trong thanh bên: `--core-focus-ring-color-sidebar` | Kiểu macOS (người dùng chốt 2026-11-17): control bấm được — vòng đặc 2px quanh phần tử, **chỉ khi dùng bàn phím** (`:focus-visible`); ô nhập — viền 1px màu Primary + quầng nhạt mỏng bên ngoài, khi focus bằng chuột hay phím, khung không đổi cỡ |

- **Mục tiêu:** chữ thường ≥ 4.5:1, chữ lớn ≥ 3:1, ranh giới control và vòng focus ≥ 3:1 (WCAG 2.2 SC 1.4.3, 1.4.11). Tỉ lệ từng cặp: §12.6; các cặp không phải chữ giữ dưới 3:1 là ngoại lệ có chủ ý: §12.7. Các cặp của bộ Pastel trượt ngưỡng đã được người dùng xử lý 2026-11-23 bằng chỉnh chữ hay luật dùng (§11), không thêm ngoại lệ.
- **Vô hiệu** = cả control mờ `--core-opacity-disabled` (0.45, kể cả nút trang), kèm `disabled` hay `aria-disabled` thật, con trỏ `not-allowed`.
- **Màu không là kênh thông tin duy nhất** (SC 1.4.1): nhãn trạng thái có chữ; trường lỗi có icon và dòng thông điệp; hàng nhấn mạnh có icon hay nhãn trong ô. Tag nhấn, tag phân loại luôn có chữ; avatar luôn đi cùng tên hay `label`; ô biểu tượng của thẻ số liệu đi cùng nhãn và giá trị.
- **Tông nhấn và tông phân loại không mang nghĩa trạng thái.** Tốt, xấu, cần chú ý, lỗi, đang xử lý chỉ nói bằng `success`, `warning`, `danger`, `info`. Một giá trị không có nghĩa tốt xấu — loại, nhóm, môn, vai trò — mới dùng tông phân loại; cùng một giá trị dùng cùng một tông ở mọi màn. Không dùng tông phân loại thay cho tông trạng thái chỉ vì màu "hợp" (ADR-0165 quyết định 4, giữ ở ADR-0170). Từ ADR-0170 Green, Orange, Blue vừa là màu trạng thái vừa là màu phân loại 3, 4, 1: nhãn trạng thái giữ tông trạng thái (người dùng chốt 2026-11-23).
- **Chọn `n` của `cat-<n>` cho một giá trị.** Cùng một giá trị mang cùng `cat-<n>` ở mọi màn. Người: tông `Avatar` băm từ tên (`coreAvatarTone`, [`Components/Avatar.md`](./Components/Avatar.md)); hai người trùng màu là chấp nhận được. Giá trị do người dùng tạo mà màn tô bằng `core-tag` `cat-<n>` — môn học, vai trò: 📐 **hướng đã chọn, đang tạm dừng** — tông lưu trên chính bản ghi, máy chủ cấp khi tạo, người dùng đổi được ở form của bản ghi đó (người dùng chọn 2026-11-23, rồi tạm dừng cùng ngày; chưa bỏ). Chưa có hợp đồng, chưa có ADR, chưa có mã; **trong lúc tạm dừng, nhãn môn học, nhãn vai trò dùng tông `none` (trung tính)** — người dùng chốt 2026-11-23. Lý do không băm: sáu màu cho vài giá trị chỉ khác nhau khi được **cấp** — băm tên bằng đúng phép của `coreAvatarTone` trên tên mẫu của bản xem trước cho Văn, Lý, Tin cùng `cat-6` (tính 2026-11-23).
- **Màu dữ liệu** `--core-color-data-1` … `-8`: không có trong bản xem trước, **giữ giá trị cũ** (người dùng chốt 2026-11-13), chưa duyệt bằng mắt. Màu trạng thái không làm màu chuỗi dữ liệu.
- **Màu biểu đồ** (người dùng chốt 2026-11-27 — [ADR-0174](../adr/0174-bieu-do-core-boc-echarts-nap-dong-chi-canvas.md) quyết định 14; bảng tông và tương phản ở [`Components/Chart.md`](./Components/Chart.md) mục *Bảng màu biểu đồ*): **không pastel nhạt** — tông đậm như bản xem trước, mỗi tông chuỗi **≥ 3:1** so với nền thẻ ở cả hai theme (WCAG 2.2 SC 1.4.11). Màu của `core-chart` là **tên tông** trong danh sách đóng: `series-1…6` ← `--core-color-chart-1…6` (§12.3, mỗi cái là một phép pha của `--core-color-cat-N` với đen hay trắng, không giá trị màu mới), `positive`, `warning`, `negative`, `info` ← `--core-color-text-{success,warning,danger,info}`, `neutral` ← `--core-color-text-subtle`. **Luật `cat-<n>` ở dòng *Phân loại* không đổi** — biểu đồ không dùng màu đặc `cat-<n>`. Dòng *Màu dữ liệu* ở trên (`--core-color-data-1…8`, giữ cũ, chưa duyệt, chưa có hàng ở §12.3) không còn nơi dùng: gỡ khi có người mở lại mục này.

---

## 3. Chữ

- **Họ chữ:** `--core-font-family-sans` = Inter; `--core-font-family-mono` = chồng chữ đơn cách của §12.2. Mọi phần tử hiển thị chữ dùng họ này, kể cả `button`, `input`, `select`, `textarea` (reset `font: inherit`). Inter tự phục vụ (hiện trạng, neo: hàng *Phông* của bảng đầu tệp): bản biến thiên trục `wght`, hai dải `latin` và `vietnamese`, `.woff2` ở `src/FE/public/fonts/`, `@font-face` ở `_font.scss`, OFL-1.1 cạnh tệp; bảng `name` của tệp phông đã đọc theo F77 ([ADR-0144](../adr/0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) quyết định 7). Không CDN ngoài.
- **Chữ nền 13px.** Thang cỡ chỉ gồm các bậc `--core-typography-<vai>-size` ở §12.3; 🛑 không cỡ ngoài thang. Mỗi vai là cặp `-size` + `-weight`; chiều cao dòng `--core-typography-leading`; tiêu đề trang thêm `--core-typography-tracking-title`. Dùng: `font: var(--core-typography-body-md-weight) var(--core-typography-body-md-size)/var(--core-typography-leading) var(--core-font-family-sans)`.
- **Độ đậm:** chỉ ba bậc 400, 500, 600 (`--core-font-weight-*` ở §12.2). Phông biến thiên hiện đúng số bất kỳ — cấm số ngoài bậc.
- Cột số: `font-variant-numeric: tabular-nums`. Cỡ theo `rem`: cài đặt cỡ chữ của trình duyệt có tác dụng.
- **Dấu chồng tiếng Việt với Inter 13px, mật độ gọn — chưa đo.** `test-engineer` đo một lần theo [ADR-0132](../adr/0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md) quyết định 13, ghi kết quả vào đây.

---

## 4. Khoảng cách

Ba vai: `--core-space-gap-*` (khe giữa phần tử cùng nhóm), `--core-space-inset-*` (đệm trong), `--core-space-section-*` (khe giữa hai vùng). Giá trị ở §12.3, nối từ lưới 4px của §12.2. 📐 Số đo có trong bản xem trước nhưng **cách gán bậc là suy ra**, chưa duyệt bằng mắt.

1. Mọi `margin`, `padding`, `gap` lấy từ token; cần giá trị ngoài thang gần như luôn là dấu hiệu bố cục sai. Số đo cục bộ của một component đi vào token tầng component (§12.4), không thêm bậc.
2. Cùng nhóm cách nhau bậc `gap`; khác nhóm cách nhau bậc `section` trở lên.
3. Ưu tiên `gap` của flex, grid hơn `margin`.

---

## 5. Hình khối: bo góc, bóng, viền

### 5.1 Bảng quy tắc hình khối

Giá trị ở §12.3; nhãn nguồn: **duyệt** = đã duyệt bằng mắt 2026-11-13, **duyệt Pastel** = bản xem trước Pastel cùng các chốt của người dùng 2026-11-23 (ADR-0170, ADR-0171), **duyệt thẻ đầu** = bản xem trước chụp từ màn thật, người dùng duyệt bằng mắt 2026-11-23 (thẻ thanh đầu, thanh công cụ lưới 52 — §11), **suy** = suy ra từ token đã duyệt. 🚧 Hàng *duyệt Pastel* đã vào bảng token, mã chưa đổi (bảng đầu tệp); hàng *duyệt thẻ đầu* cũng vậy.

| Yếu tố | Quy tắc | Token | Nguồn |
| --- | --- | --- | --- |
| Bo góc ô nhập, select và control khác đọc `--core-radius-control` (mục thanh bên qua `--core-sidenav-item-radius`, thông báo trong trang, ô lịch…) | 12 | `--core-radius-control` | duyệt Pastel |
| Bo góc nút, nút số trang, segmented (đường trượt và núm) | tròn tối đa — viên thuốc; nút số trang **tròn 28** khi dưới 100 trang; từ 100 trang mọi nút cùng một bề rộng theo số chữ số của tổng số trang, thành viên thuốc (người dùng chốt 2026-11-23; §9.1 luật 4); núm segmented **không viền** (người dùng chốt 2026-11-23) | `--core-radius-pill`, qua token tầng component của từng component; không qua `--core-radius-control`, `--core-radius-segment(-thumb)`. Segmented: `--core-segmented-radius` (đường trượt, tên đã có trong mã) và `--core-segmented-thumb-radius` (núm, tên mới), mặc định `--core-radius-pill` — người dùng chốt 2026-11-23 chỉ segmented thành viên thuốc; tab, mục menu, mục danh sách thả giữ bo cũ | duyệt Pastel |
| Bo góc thẻ, khung bảng, panel, thẻ thanh đầu | 16 | `--core-radius-container` | duyệt Pastel; thẻ thanh đầu: duyệt thẻ đầu |
| Bo góc hộp thoại | 16 | `--core-radius-dialog` | duyệt |
| Bo góc menu, popover, flyout, toast | 12 | `--core-radius-overlay` | duyệt |
| Bo góc đường trượt tab · núm tab, mục menu, mục danh sách thả · ô tick · tooltip | 10 · 8 · 6 · 8 | `--core-radius-segment`, `-segment-thumb`, `-check`, `-tooltip` | duyệt |
| Nhãn, công tắc, chip | tròn tối đa | `--core-radius-pill` | duyệt |
| Bóng | **Tối đa 2 lớp** mỗi khai báo, **tính cả viền vẽ bằng bóng** (ADR-0171); thẻ `--core-elevation-card` — viền sáng mảnh 1px cộng bóng mềm, đúng hai lớp, cả hai theme (bản xem trước vẽ viền bên trong mép bằng `inset`; bộ sinh không nhận `inset`, viền vẽ ngoài mép); lớp nổi `--core-elevation-pop` — bóng mềm ngả mực Text, theme tối thêm viền sáng mảnh; núm `--core-elevation-xs`; mục thanh bên đang chọn `--core-elevation-sidebar-selected` — một mục, không phải bóng trên từng hàng; nút, thẻ bấm được khi rê: bóng ở lớp giả `--core-elevation-button-hover`, `--core-elevation-card-hover`, hiện bằng `opacity` (§7, ADR-0173); **không bóng trên từng hàng** | `--core-elevation-*` | duyệt Pastel; bóng rê: Rõ 2026-11-26 |
| Viền | Hairline 1px `--core-color-border-default`; ô tick 1.5px | `--core-border-width-default`, `-control` | duyệt |
| Nền | **Nền trang**: màu đặc cộng khối trang trí của khung, đứng yên khi cuộn (ADR-0170). **Bề mặt thẻ** — `core-card` thường: trong mờ có làm mờ phía sau, lùi về nền đặc theo từng bề mặt (ADR-0171). **Khung lưới** `DataGrid`: đặc (người dùng chốt 2026-11-23). **Thẻ thanh đầu** — phần thanh trên bên phải cột thanh bên: đặc, cùng nền, bo, bóng với khung lưới, không làm mờ (duyệt thẻ đầu; [`Components/AppShell.md`](./Components/AppShell.md) mục *Thẻ thanh đầu*). **Thanh bên**: chuyển sắc nhiều lớp, tối ở cả hai theme; phần thanh trên nằm trên cột thanh bên vẽ cùng nền đó. **Thẻ số liệu**: chuyển sắc theo tông, một hướng 135°, đặc, không làm mờ, ô icon không bóng màu. **Thẻ bấm được khi rê chuột**: nền đặc. **Dải khe `[coreShellBanner]`**: nền đặc hết bề ngang, cột tối dừng ở đó. **Mọi bề mặt khác** — thanh trên ngoài thẻ (trong suốt, không làm mờ), thanh công cụ, hộp thoại, menu, popover, tooltip, ô nhập, nút, lớp che hộp thoại: đặc, không `backdrop-filter`. Chuyển sắc ghép ở CSS component từ token màu điểm dừng và hình học §12.4 (§12.1) | `--core-color-bg-canvas`, `-bg-deco-*`, `-bg-surface-translucent`, `--core-surface-blur`, `--core-surface-saturate`, `-bg-sidebar*`, `-bg-stat-*` | duyệt Pastel ([ADR-0146](../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md) nới cho bề mặt thẻ ở ADR-0171) |
| Chiều cao control | 32 mặc định, 28 nhỏ | `--core-size-control-md`, `-sm` | duyệt |
| Hàng bảng · đầu bảng | 32 · 32 | `--core-size-row-md`, `-row-header` | duyệt |
| Thanh trên · thanh công cụ lưới | 68 · 52, cố định. Thanh trên: khe trên 12 rồi thẻ cao 56, đáy thẻ là đáy thanh; thẻ cách hai mép ngang 16, thẳng mép khung lưới ([`Components/AppShell.md`](./Components/AppShell.md) mục *Thẻ thanh đầu*). Thanh công cụ: đệm dọc 10 + control 32 + đệm dọc 10, cả hai chế độ ([`Components/Toolbar.md`](./Components/Toolbar.md)). Trước 2026-11-23: 42 · 44, duyệt | `--core-layout-header-height`, `-toolbar-height`; đệm dọc `--core-toolbar-padding-block` (§12.4) | duyệt thẻ đầu |
| Menu bên mở · thu hẹp (chỉ icon) | 212 · 56 | `--core-layout-sidebar-width`, `-collapsed` | duyệt |
| Thương hiệu ở dải thu gọn 56px: đệm · nút ☰ · khe · ô logo · đệm | 2 · 28 · 4 · 20 · 2 — tổng đúng 56, ô logo thu nhỏ, nằm gọn trong cột tối, không vắt qua mép | `--core-space-gap-xs`, `--core-size-control-sm`, `--core-space-gap-sm`, `--core-size-icon-lg` qua token tầng component ở §12.4 | duyệt Pastel (người dùng chốt hình 2026-11-23, theo mã đã dựng) |
| Chữ nền | 13 | `--core-typography-body-md-size` | duyệt |
| Mật độ | **Một mật độ gọn.** Không bộ chọn mật độ; mật độ *thoải mái* (hàng 40) không vào Core ([ADR-0143](../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 5) | — | duyệt |

### 5.2 Vùng chạm

Vùng chạm tối thiểu 24×24px (WCAG 2.2 SC 2.5.8): control thấp hơn phải nới vùng bấm bằng `padding`, không bằng `margin`. Control nhỏ nhất của Core cao 28px.

---

## 6. Lưới, mật độ và điểm ngắt

### 6.1 Kích thước khung

Token `--core-layout-*` ở §12.3. `main` không có trần bề rộng; cuộn dọc nằm **trong thẻ** của bảng, không cuộn cả trang. Bố cục khung: [`Components/AppShell.md`](./Components/AppShell.md).

### 6.2 Cỡ icon — định nghĩa gốc

| Token | Vai |
| --- | --- |
| `--core-size-icon-xs` | Nút gỡ chip |
| `--core-size-icon-sm` | Icon phân trang, mũi tên select |
| `--core-size-icon-md` | **Mặc định** — icon trong nút, menu, ô tìm |
| `--core-size-icon-lg` | Icon mở đầu hộp thoại |
| `--core-size-icon-stroke` | Độ dày nét (hệ toạ độ `viewBox` 24) — **số không đơn vị**, đọc thẳng vào `stroke-width` của SVG. Component vẽ nét bằng viền CSS — dấu tick của `Checkbox`, ô chọn hàng của `DataGrid`, vòng `BusyIndicator` — đổi sang độ dài bằng `calc(1px * var(--core-size-icon-stroke))`; `var()` trần trong `border-*` là khai báo hỏng lúc tính, độ dày về 0. Không token thứ hai mang cùng số (§11) |

Chọn icon nào, tên icon đi qua API ra sao, accessibility của icon: [`Icons.md`](./Icons.md).

### 6.3 Điểm ngắt

- **Truy vấn vùng chứa** (hằng của component, không phải token) — thanh công cụ: ≤ 980px nhập/xuất/hàng loạt gộp vào menu `…`; ≤ 700px nút chính chỉ icon, ô tìm co lại; phân trang: ≤ 820px chỉ Trước/Sau và "Trang X", ≤ 520px bỏ cỡ trang. ✅ đã duyệt bằng mắt.
- **Menu bên tự thu hẹp** dưới 1100px, không ghi vào lựa chọn đã lưu ([ADR-0143](../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 6) — biến SCSS `$bp-nav` = 1100px ở `src/FE/src/styles/_spacing.scss` (F58).
- **Điểm ngắt viewport** `$bp-xs` … `$bp-xl` ở `src/FE/src/styles/_spacing.scss` (chuỗi `$bp-md: 768px`): **giữ giá trị đang có** (người dùng chốt 2026-11-13). Viết media query mobile-first.

### 6.4 Lớp xếp chồng

Giữ nguyên thang `--core-z-*` (hành vi, không phải hình; bản xem trước chỉ dùng số rời trong ngữ cảnh riêng của nó). Giá trị ở §12.3.

**Luật thang lớp chồng — định nghĩa gốc.**

1. Lớp nổi đi qua CDK, ở top layer khi trình duyệt hỗ trợ popover; trong top layer `z-index` không có tác dụng.
2. Thông báo nổi luôn trên cùng, kể cả trên hộp thoại mở sau nó — [`Components/Toast.md`](./Components/Toast.md).
3. Thang chỉ quyết lớp trong luồng trang (`--core-z-sticky`: hàng tiêu đề, cột ghim; `--core-z-behind`: lớp nền trang trí của khung, dưới nội dung) và quy tắc dự phòng.
4. Không component nào ghi `z-index` bằng số. Kiểm: `grep -rn 'z-index' src/FE/src/app --include=*.scss` — PASS khi mọi dòng không phải chú thích đều đọc `var(--core-z-`.

### 6.5 Token tầng 3 theo component — định nghĩa gốc

Token riêng của component là `--core-<component>-<thuộc tính>`; tên thư mục component dưới `src/FE/src/app/shared/components/` đọc bằng `ls`. Mặc định nằm ở partial `_token.scss` của component ([`../quy-uoc/fe-ui-conventions.md`](../quy-uoc/fe-ui-conventions.md) §3.7); giá trị là `var()` tới token ngữ nghĩa, trừ số đo cục bộ ở §12.4. Điểm gộp theo truy vấn vùng chứa (§6.3) là hằng của component.

---

## 7. Chuyển động

🚧 **Mức Rõ** ([ADR-0173](../adr/0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md), người dùng chốt 2026-11-26, chỉ trên nhánh `projects/trung-tam-day-them/dev` — `main` giữ luật trước đó). Luật và giá trị đã chốt, mã chưa theo — hàng *Chuyển động* ở bảng đầu tệp. HIG không cấp giá trị: `menus`, `popovers`, `sheets`, `segmented-controls`, `tab-views` không tả hoạt cảnh xuất hiện (đọc 2026-11-25), nên mọi nhịp dưới đây là *suy diễn*; giá trị lấy từ mức Rõ của bản xem trước chuyển động người dùng chọn — đầu vào một lần như bậc 4 ở [`CLAUDE.md`](./CLAUDE.md) §5. Mỗi chuyển động đọc token của **vai** nó ở §12.3: giảm một chỗ là sửa hàng của vai đó.

**Trần.** Một chuyển động tối đa 350 ms; vòng quay của chỉ báo bận và nhịp skeleton là vòng lặp, ngoài trần. Một chuỗi lần lượt tối đa mười phần tử, mỗi bước tối đa 40 ms; phần tử thứ mười một trở đi hiện cùng phần tử thứ mười. Mọi chuyển động của một lần dựng màn xong trong 700 ms; các chuỗi chạy song song, không nối đuôi nhau (ADR-0173 qđ 2).

**Thuộc tính được chạy:**

- `transform`, `opacity` — ở mọi chỗ của bảng dưới.
- `background-color`, `color`, `border-color` — khi rê, nhấn, chọn trên control tương tác và mục danh sách: nút, nút trang, mục menu, mục ô chọn, mục thanh bên, mục danh sách của `ActionBar`, hàng của `ValueHelp`, chữ của `Segmented`, `Tabs` (LW15).
- Ngoại lệ bố cục có tên: **hiện không chỗ nào chạy.** Hai ngoại lệ từng có — bề rộng menu bên; `grid-template-rows` của nhóm menu bên và vùng *Xem chi tiết* — đều đã giảm theo đo hiệu năng 2026-11-26 (ADR-0173 qđ 9): kích thước đổi tức thì. Bật lại một ngoại lệ là một quyết định mới, kèm ô đo riêng (§9.2).
- Bóng hiện, ẩn chỉ bằng `opacity` của một lớp giả mang bóng.

**Vẫn cấm:** `transition: all`; hoạt cảnh trên `box-shadow`, `filter`, `backdrop-filter`, `height`, `top`, `left`, `inset`, `margin`, `padding`, và trên bề rộng; viết `mix-blend-mode`, kể cả để đè mặc định của trình duyệt (F79). Chuyển trang không dùng View Transitions (hàng *Chuyển trang*).

**Không bắt người dùng chờ** (`motion`): phần tử đang ra mang `inert` — không nhận chuột, focus, ra khỏi cây trợ năng; focus trả về nút đã gọi ngay khi lệnh đóng chạy; hành động của mục menu chạy ngay khi bấm; mở lại khi bản cũ đang ra thì bản đang ra gỡ ngay — một lớp nổi neo một lúc; nội dung đang vào nhận tương tác ngay. Chuyển động vào gắn với lúc dựng — mở lớp nổi, kích hoạt tuyến, lần đầu dữ liệu về —, không với lúc một phần tử được chèn lại vào DOM. Đóng cưỡng bức — chủ bị huỷ, đóng hết khi điều hướng — gỡ ngay, không chiều ra.

**Đường cong.** Đường cong nảy (vượt 1 ở cuối — `--core-ease-overshoot` của mức Rõ cho lớp nổi neo, hộp thoại; `--core-ease-overshoot-soft` của mức Vừa cho toast, nút, núm) chỉ cho chiều vào, lúc nhả nút và núm `Segmented`, `Tabs` trượt tới mục chọn; chiều ra không nảy (ADR-0173 qđ 2; núm: người dùng chốt 2026-11-26). Vai có đường cong riêng mang token `--core-motion-ease-<vai>`; vai đi đường cong chuẩn đọc `--core-motion-ease-standard`.

**Kính (ADR-0171).** Trong lúc chạy, không đặt `opacity` nhỏ hơn 1, `filter`, hay `will-change` của hai thuộc tính đó lên **tổ tiên** của một `core-card` mang nền trong mờ: tổ tiên như vậy thành gốc phông nền, thẻ mất lớp trang trí phía sau suốt lúc chạy — *suy diễn* từ đặc tả Filter Effects cấp 2, chưa kiểm trên Chrome. Chuỗi khối lần lượt chạy trên chính thẻ. Không chuyển động nào chạy trên `backdrop-filter`.

| Chỗ | Chuyển động | Token (§12.3) | Nguồn |
| --- | --- | --- | --- |
| Lớp nổi neo | Mục *Lớp nổi neo* dưới bảng | `--core-motion-*-anchored-*` | Rõ 2026-11-26 |
| Hộp thoại | Vào: `opacity` 0 → 1; từ `scale` của vai, thấp hơn chỗ đích một khoảng trượt, trượt lên; gốc phóng ở tâm; đường cong nảy. Ra: `opacity` 1 → 0, thu về `scale` của pha ra, không trượt | `--core-motion-duration-dialog-enter`, `-dialog-exit`; `--core-motion-ease-dialog-enter`, `-dialog-exit`; `--core-motion-scale-dialog-enter`, `-dialog-exit`; `--core-motion-distance-dialog-enter` | Rõ 2026-11-26 |
| Nền che hộp thoại | `opacity`, vào và ra. Core đè `transition` riêng trong CSS cấu trúc của CDK — không để hai nhịp cùng lái một phần tử; cùng luật cho mọi CSS cấu trúc CDK mang thời lượng riêng (ADR-0173 qđ 11) | `--core-motion-duration-backdrop-enter`, `-backdrop-exit`; `--core-motion-ease-backdrop-enter`, `-backdrop-exit` | Rõ 2026-11-26 |
| Toast | Vào: `opacity` 0 → 1, từ bên phải một khoảng trượt về chỗ, đường cong nảy. Ra: `opacity` 1 → 0, trượt sang phải cùng khoảng. Toast còn lại dồn chỗ bằng FLIP trên `transform` | `--core-motion-duration-toast-enter`, `-toast-exit`, `-toast-shift`; `--core-motion-ease-toast-enter`, `-toast-exit`; dồn chỗ: `--core-motion-ease-standard`; `--core-motion-distance-toast` | Vừa — giảm theo đo 2026-11-26 |
| Nút — `coreButton`, `coreIconButton` | Rê: nổi lên một khoảng trượt bằng `transform`, bóng hiện bằng `opacity` của lớp giả, đổi nền, chữ, viền; nút vô hiệu không đổi. Nhấn: thu `--core-motion-scale-pressed`, mờ `--core-opacity-pressed` trong `--core-motion-duration-fast`; nhả: nảy về | `--core-motion-duration-button-hover`; `transform`: `--core-motion-ease-button-hover`; màu, bóng: `--core-motion-ease-standard`; `--core-motion-distance-button-hover`; bóng `--core-elevation-button-hover` | Vừa — giảm theo đo 2026-11-26 |
| Nút trang — `Pagination`; nút nằm trong khung ô nhập — nút lịch của `DatePicker`, nút hiện mật khẩu, nút xoá của ô tìm | Đổi nền, chữ như nút; không nổi, không bóng; nhấn như nút, cùng `--core-motion-scale-pressed` | `--core-motion-duration-button-hover`, `--core-motion-ease-standard` | Người dùng chốt 2026-11-26 |
| Nút trong hàng `DataGrid` | Rê: đổi nền, chữ **tức thì**; không nổi, không bóng, không chuyển tiếp màu; nhấn như nút (người dùng chốt 2026-11-26, đo trên màn thật 2026-11-26: cuộn lưới với con trỏ trên nút hàng vượt ngân sách) | `--core-motion-duration-instant` cho màu; nhấn: `--core-motion-scale-pressed`, `--core-motion-duration-fast` | Người dùng chốt 2026-11-26 |
| Thẻ bấm được | Rê: nổi lên một khoảng trượt, bóng hiện bằng `opacity` của lớp giả | `--core-motion-duration-card-hover`, `--core-motion-ease-card-hover`, `--core-motion-distance-card-hover`; bóng `--core-elevation-card-hover` | Vừa — giảm theo đo 2026-11-26 |
| Mục danh sách — mục menu, mục ô chọn, mục thanh bên, mục danh sách của `ActionBar`, hàng của `ValueHelp` | Đổi nền, chữ, hai chiều | `--core-motion-duration-item-hover`, `--core-motion-ease-standard` | Rõ 2026-11-26 |
| Núm `Segmented`, `Tabs` | Một núm chung trượt bằng `transform` tới mục chọn — `Tabs` thêm `scaleX` theo bề rộng tab; chữ đổi màu cùng nhịp; lần vẽ đầu đặt thẳng vào chỗ | `--core-motion-duration-thumb`, `--core-motion-ease-thumb` | Vừa — giảm theo đo 2026-11-26; đường cong nảy nhẹ: người dùng chốt 2026-11-26 |
| Mở rộng — nhóm menu bên, vùng *Xem chi tiết* của hộp thông báo | **Tắt chuyển động** (bậc 3 của thang giảm, người dùng chốt 2026-11-26): chiều cao, nội dung, mũi tên đổi tức thì. Hai chỗ dùng chung vai `expand`, `expand-content` — một vai một token, nên giảm một chỗ là giảm cả hai | `--core-motion-duration-expand`, `--core-motion-duration-expand-content` — cả hai tức thì | Người dùng chốt 2026-11-26 |
| Hàng lưới khi dữ liệu về lần đầu | Mờ vào, trượt lên một khoảng trượt, lần lượt, tối đa mười hàng | `--core-motion-duration-row-enter`, `--core-motion-ease-row-enter`, `--core-motion-distance-row-enter`, `--core-motion-stagger-row` | Vừa — giảm theo đo 2026-11-26 |
| Chuyển trang | **Phương án F của ADR-0173** (người dùng chốt 2026-11-26, sau khi đo: View Transitions nuốt cú bấm khoảng 250–450 ms sau đổi màn): không View Transitions, trang cũ biến mất tức thì, không mờ trang. Chỉ chiều vào bằng CSS lúc dựng màn: vùng nội dung trượt lên một khoảng trượt; khi chuyển trang, các khối của trang mới mờ vào lần lượt. Lần tải trang đầu (sau đăng nhập, F5): chỉ trượt, không khối lần lượt. Khối chèn vào sau (dữ liệu về, thông báo bật lên) không chạy lại. Điều hướng chỉ đổi query, fragment không chạy gì. Mã đọc 2026-11-26 đã theo: `src/FE/src/app/app.config.ts`, chuỗi `provideChuyenTrang(),`; `src/FE/src/app/core/navigation/chuyen-trang.ts`, chuỗi `export function provideChuyenTrang(): EnvironmentProviders {`, chuỗi `export function danhDauKhoiTrang(`; `src/FE/src/styles/_chuyen-trang.scss`, chuỗi `.core-app-shell__main [data-core-khoi-vao] {`. Lý do kiến trúc cho lần tải đầu và khối chèn sau: ADR mới của `architect` (đang ghi) | trượt, khối: `--core-motion-duration-page-enter`; trượt: `--core-motion-ease-standard`; khối: `--core-motion-ease-page-block`, `--core-motion-stagger-page-block`; `--core-motion-distance-page-enter` | Rõ 2026-11-26; phương án F: người dùng chốt 2026-11-26 |
| Menu bên thu, mở — chỉ khi bấm nút ☰ | Bề rộng đổi **một lần, không chuyển tiếp** — giảm theo đo hiệu năng 2026-11-26 (ADR-0173 qđ 9, bậc *vùng nội dung đổi bề rộng một lần*); một cây menu: cây cũ gỡ ngay, cây mới mờ vào; nội dung phần đầu thanh đổi tức thì | `--core-motion-duration-sidebar`, `--core-motion-ease-standard` | Người dùng chốt 2026-11-26 |
| Skeleton → nội dung | Mờ chéo: khung giữ chỗ mờ ra, nội dung mờ vào cùng lúc | `--core-motion-duration-skeleton-crossfade`, `--core-motion-ease-standard` | Rõ 2026-11-26 |
| Công tắc | `transform` của núm | `--core-motion-duration-normal` | duyệt |
| Tooltip | `opacity`, chờ `--core-motion-delay-tooltip` | `--core-motion-duration-fast` | duyệt |
| Thân bảng khi tải trang kế | `opacity` | `--core-opacity-busy`, `--core-motion-duration-normal` | duyệt |
| Vòng quay tải · skeleton | quay tuyến tính · nhịp `opacity` | `--core-motion-duration-loop`, `--core-motion-duration-pulse` | duyệt |
| Biểu đồ — `Chart` (🚧 ADR-0174 qđ 7; giá trị người dùng duyệt 2026-11-27) | Vai chuyển động **riêng**, hoạt cảnh canvas chạy bằng JavaScript của thư viện, không bằng CSS. Vào lần đầu khi dữ liệu về: cột mọc từ trục, đường vẽ dần, lát tròn quét, lần lượt theo nhóm, tối đa mười phần tử. Cập nhật khi giá trị đổi cùng cấu trúc: chuyển sang giá trị mới. Hơn 1.000 điểm: tắt hoạt cảnh. Giảm chuyển động: tắt hoạt cảnh của canvas, khung hiện bằng mờ 100 ms. Đổi theme: giải lại màu, không hoạt cảnh. Thoả trần ở đầu mục: thời lượng vào cộng trễ của phần tử thứ mười không quá 700 ms. [`Components/Chart.md`](./Components/Chart.md) mục *Chuyển động* | `--core-motion-duration-chart-enter`, `--core-motion-duration-chart-update`, `--core-motion-stagger-chart`, `--core-motion-ease-chart-enter`, anh em `--core-motion-chart-enter-duration-reduced` | Người dùng duyệt 2026-11-27 |
| Stepper, calendar, timeline… | Chưa có hàng — thêm hàng ở đây trước khi dựng chuyển động, theo luật trên | — | 📐 |

### Lớp nổi neo — định nghĩa gốc

Nhịp của mọi lớp nổi neo vào phần tử đã gọi nó — menu, flyout thanh bên, popover, panel bộ lọc, bảng của combobox, bảng chọn ngày — đặt **một chỗ ở đây**; spec component trỏ về, không đặt số riêng ([ADR-0127](../adr/0127-nhip-lop-noi-neo-mot-chu-o-design-spec-component-thoi-dat-so.md)). Tooltip theo hàng riêng ở bảng trên.

| Pha | Thuộc tính | Từ → tới | Token |
| --- | --- | --- | --- |
| Vào | `opacity`, `transform` | `opacity` 0 → 1; lệch một khoảng trượt về phía phần tử gọi cộng `scale` của vai → `none`: panel dưới phần tử gọi (`overlayY` `top`) trượt xuống, panel trên (`bottom`) trượt lên | `--core-motion-duration-anchored-enter`, `--core-motion-ease-anchored-enter` (nảy), `--core-motion-scale-anchored-enter`, `--core-motion-distance-anchored-enter` |
| Ra | `opacity`, `transform` | `opacity` 1 → 0; `none` → `scale` của pha ra; không trượt | `--core-motion-duration-anchored-exit`, `--core-motion-ease-anchored-exit`, `--core-motion-scale-anchored-exit` |

- Gốc phóng theo phía neo, kể cả khi lật, do CDK ghi theo vị trí đang áp: `withTransformOriginOn` của chiến lược định vị neo; menu CDK qua input `cdkMenuTriggerTransformOriginOn` (ADR-0173 qđ 3).
- Hoạt cảnh đặt trên panel bên trong pane, không trên `.cdk-overlay-pane` — CDK ghi style định vị lên pane.
- Chiều ra chạy đủ rồi phần tử mới rời DOM; cơ chế giữ chọn theo đường đóng của CDK — ADR-0173 qđ 4.
- 🚧 Hiện thực dùng chung (đọc mã 2026-11-26) — hai tệp ở gốc `src/FE/src/app/shared/components/`, không phải component nên không có spec riêng: `chuyen-dong-lop-noi.ts` giữ chiều ra theo đường đóng của CDK — chuỗi `export function chieuRaLopNoi(` cho lớp nổi đóng bằng `detach()`, chuỗi `export class ChieuRaHopThoai {` cho hộp thoại và bảng chọn ngày; `_lop-noi-neo.scss` giữ keyframe và hướng trượt, chuỗi `@mixin khung-chuyen-dong {`. 🛑 Keyframe lớp nổi neo có **ba bản**: mixin ở `_lop-noi-neo.scss` và hai bản chép tay ở `filter/src/filter.css`, `filter/src/filter-chips.css`, chuỗi `@keyframes core-lop-noi-vao {` — đổi hình chuyển động (thuộc tính, pha) thì sửa cả ba; đổi số chỉ sửa token ở §12.3.
- Không chạy khi: lớp nổi đổi vị trí hay lật lúc cuộn; panel đổi cỡ — tức thì, LW11; danh sách combobox đổi theo phím gõ.

### Khi nào KHÔNG animate

Tức thì (ADR-0173 qđ 2):

- nền của hàng và ô `DataGrid` khi rê, chọn; màu của nút trong hàng `DataGrid` khi rê; nội dung bảng đổi sau lọc, sắp xếp, đổi trang lưới;
- điều hướng chỉ đổi query hay fragment; lần điều hướng đầu;
- vòng focus;
- thông điệp lỗi xuất hiện; con số cập nhật liên tục; danh sách combobox đổi theo phím gõ;
- lớp nổi đổi vị trí, lật lúc cuộn, đổi cỡ;
- nhóm menu bên, vùng *Xem chi tiết* mở, đóng — chuyển động đã tắt theo đo (người dùng chốt 2026-11-26);
- menu bên tự thu hẹp, mở lại khi khung nhìn qua điểm ngắt — chỉ thu, mở bằng nút mới có chuyển tiếp (người dùng chốt 2026-11-26);
- tiêu đề trang lúc đang tải sang tiêu đề thật — không mờ chéo (người dùng chốt 2026-11-26);
- đầu trang thu gọn của `ObjectPage`; hàng chính của đầu trang dời chỗ qua 600px ([ADR-0172](../adr/0172-nhanh-du-an-dau-trang-cap-mot-trong-khung-len-the-thanh-dau-bang-cach-doi-mot-view-core-page-header-giu-api-man-khong-sua.md));
- đổi theme: chuyển tiếp màu tắt trong một khung lúc đổi `data-core-color` (ADR-0173 qđ 7) — đổi theo hệ điều hành ở chế độ `auto` không chặn được;
- mọi thứ lặp vô hạn ngoài chỉ báo bận.

Dải phủ thanh bên dưới 600px giữ hoạt cảnh có sẵn, không theo mức Rõ.

### Giảm chuyển động

Theo **cài đặt hệ điều hành** (`prefers-reduced-motion: reduce`, LW4); người dùng chốt 2026-11-26 (ADR-0173 câu A):

- Chỗ có chiều vào, ra — lớp nổi neo, hộp thoại, nền che, toast, chuyển trang, skeleton → nội dung, hàng lần lượt — **chỉ còn mờ**, thời lượng là token anh em `--core-motion-<vai>-duration-reduced` của vai.
- Không phóng, trượt, nảy, trễ lần lượt: bộ sinh đưa độ phóng về 1, khoảng trượt về 0, bước lần lượt về 0, đường cong nảy về `--core-motion-ease-standard` (§12.1).
- Thời lượng các vai còn lại về 0: núm nhảy thẳng; chiều cao nhóm đổi tức thì; cây menu mới hiện ngay; FLIP tắt; rê chuột đổi màu tức thì; nhấn không thu.
- Chỉ báo bận **chậm lại, không đứng yên**: `--core-motion-loop-duration-reduced`. ✅ Bộ sinh phát giá trị đó vào khối giảm chuyển động: `src/FE/src/styles/sinh-chuyen-dong.css`, chuỗi `--core-motion-duration-loop: var(--core-duration-1200);` — đo 2026-11-16, vòng quay chậm về khoảng 1,2s.
- Khối toàn cục (F63) giữ làm lưới an toàn cho mọi chuyển động không ai thiết kế nhánh giảm, kể cả CSS của CDK. Phần tử mang nhánh mờ thiết kế sẵn mang một dấu miễn riêng và ra khỏi khối — chỉ chính phần tử, con cháu vẫn trong khối; tên dấu do `frontend-expert` đặt. Chuyển trang khi giảm chuyển động: không trượt, các khối mờ vào cùng lúc theo anh em `-duration-reduced` của `page-enter` (ADR-0173 qđ 6 áp vào phương án F). 🚧 Đọc mã 2026-11-26, lượt thi công đang chạy: dấu miễn là `data-core-fade` — `src/FE/src/styles/styles.scss`, chuỗi `*:not([data-core-loop], [data-core-loop] *, [data-core-fade]),`; phần tử nào đã mang dấu: chưa đối chiếu.
- Chuyển động do mã tự chạy — JS ghi `style` theo khung hình, `element.animate()`, `<canvas>` — không được khối phủ: spec của component đó tự khai nhánh giảm chuyển động.
- Bộ chạy hoạt ảnh của Angular không được đặt (F64, [`../RULES-FE.md`](../RULES-FE.md)). `animate.leave` của `@angular/core` không phải bộ chạy đó: không gói `@angular/animations`, không provider; nó gắn lớp CSS rồi chờ sự kiện kết thúc của CSS, nên khối giảm chuyển động phủ được (ADR-0173 qđ 4).

---

## 8. Chế độ sáng và tối

Theme chọn bằng thuộc tính `data-core-color` trên `<html>`: `light`, `dark`, `auto` (theo hệ điều hành) ✅ hợp đồng đang chạy. Bản xem trước dùng `data-theme` chỉ vì nó là bản xem trước. 🛑 **Mặc định là `light`**, không theo hệ điều hành ([`../adr/0018-thang-trung-tinh-sang-va-theme-mac-dinh.md`](../adr/0018-thang-trung-tinh-sang-va-theme-mac-dinh.md)); lựa chọn lưu ở `localStorage`, áp trước khi trang vẽ lần đầu ([`../quy-uoc/fe-ui-conventions.md`](../quy-uoc/fe-ui-conventions.md) §3.5).

1. Mọi token có giá trị đầy đủ ở khối sáng (`:root`); khối tối ở `:root[data-core-color='dark']` và trong `@media (prefers-color-scheme: dark)` cho `[data-core-color='auto']` ([ADR-0144](../adr/0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) quyết định 2).
2. `color-scheme` đi theo theme đang áp.
3. **Chỉ token màu và bóng đổi theo theme** (cột *tối* ở §12.3); hình học giữ nguyên — kể cả hình học chuyển sắc ở §12.4 — nên đổi theme không làm bố cục nhảy.
4. 🚧 Theme tối (cấu trúc của bộ Pastel, ADR-0170; giá trị bộ C xanh rêu, ADR-0176; bảng và CSS sinh đã khớp, `node scripts/sinh-token.mjs --kiem` thoát 0 ngày 2026-12-02): nền trang là Background tối `--core-color-pastel-background-dark` — **không** còn đen thuần — cộng khối trang trí; thẻ và lớp nổi tách bằng **viền sáng mảnh** cộng bóng sâu (§5.1); bề mặt thẻ trong mờ như theme sáng (ADR-0171); thanh bên tối như theme sáng, chuyển sắc theo màu tối của khách; nút chủ đạo và mục đang chọn mang chữ tối (`--core-color-text-on-primary`), nền Primary tối `--core-color-pastel-primary-dark`.
5. Một thay đổi màu chỉ xong khi cả hai theme cùng qua §12.6 — tính, không đoán.

---

## 9. Ổn định bố cục và hiệu năng giao diện

### 9.1 Quy tắc ổn định bố cục (CLS = 0) — người dùng chốt

**Trạng thái của một component không được làm đổi kích thước hay vị trí của component lớn liền kề.** ([ADR-0146](../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md) quyết định 6; phép đo tất định ở lưới giao diện, chênh 0px, tổng điểm `layout-shift` 0.)

1. **Chiều cao cố định:** thanh công cụ của lưới cao `--core-layout-toolbar-height` ở **cả hai chế độ**; chế độ chọn chỉ đổi nội dung trong cùng khung. Thanh trên cao `--core-layout-header-height` ở mọi trang, kể cả thẻ của nó: tiêu đề, mô tả, hành động đổi theo trang hay đang tải chỉ đổi nội dung trong thẻ, không đổi chiều cao thẻ (🚧 người dùng duyệt 2026-11-23, mã chưa đổi; tiêu đề dài cắt `…` một dòng sau khi mô tả nhường chỗ — [`Components/PageHeader.md`](./Components/PageHeader.md) mục *Kích thước*, người dùng chốt 2026-11-23).
2. **Chỗ cho phần tử có điều kiện được giữ sẵn:** "Chọn tất cả N kết quả", chip "ở trang khác" và ghi chú nằm trong khung thanh công cụ; vùng cuộn của bảng giữ chỗ thanh cuộn (`scrollbar-gutter: stable`).
3. **Lớp nổi không chiếm chỗ:** menu, popover, flyout, hộp xác nhận, toast đều nổi (`absolute`/`fixed`/top layer).
4. **Bề rộng cố định ở chỗ hay đổi:** ô tìm rộng cố định (`--core-layout-toolbar-search-width`); mọi nút số trang **cùng một bề rộng, tính theo số chữ số của tổng số trang** — không theo trang đang xem, nên đổi trang không dịch gì; bề rộng chỉ đổi khi tổng số trang đổi (đổi lọc, tìm — nội dung đổi). Dưới 100 trang nút tròn 28 (`--core-pagination-item-size`); từ 100 trang mọi nút cùng giãn thành viên thuốc vừa số dài nhất (người dùng chốt 2026-11-23); cột `gian` là cột **duy nhất** co giãn theo khung.
5. **Đổi theme không đổi hình học** (§8).

### 9.2 Quy tắc hiệu năng giao diện ([ADR-0146](../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md))

| Quy tắc | Giá trị |
| --- | --- |
| `backdrop-filter` | 🛑 Cấm ở mọi nơi trong Core, **trừ** nền trong mờ của bề mặt `core-card` thường (không kể thẻ số liệu), giá trị `--core-surface-blur`, `--core-surface-saturate` (§12.3). Bề mặt: ADR-0171 quyết định 2. Nền đặc `--core-color-bg-surface` dự phòng khi trình duyệt không hỗ trợ và khi `prefers-reduced-transparency: reduce` — khuôn khai báo ở quyết định 3. Đo chấp nhận theo ngưỡng cuộn của ADR-0146, chạy trên một trang đo chỉ có ở bản dev, tuyến `/trung-bay/do-the` — quyết định 4. Khung lưới `DataGrid` đã về nền đặc (người dùng chốt 2026-11-23), không mang `backdrop-filter`. Bề mặt nào không đạt thì riêng bề mặt đó lùi về nền đặc — quyết định 5. Cổng F79 — quyết định 6 |
| Bóng | Tối đa 2 lớp mỗi `box-shadow`; không bóng trên từng hàng |
| Chuyển động | Thuộc tính và trần theo §7 (ADR-0173 qđ 2): `transform`, `opacity`; màu trên control và mục danh sách; ngoại lệ bố cục có tên hiện không chỗ nào chạy (đã giảm cả hai, 2026-11-26). Đo trên GPU ở CPU 4×, mỗi chỗ một ô, theo ngưỡng cuộn của ADR-0146 (ADR-0173 qđ 9). Ô vượt thì giảm đúng chỗ đó theo thang — về giá trị mức Vừa ghi ở cột *vai* §12.3, rồi bỏ phần đắt nhất, rồi tắt —; sửa hàng của vai ở §12.3 và hàng §7, một dòng nhật ký quyết định; không giảm chỗ khác |
| Cỡ trang lưới · DOM của lưới | Tối đa 100 · tối đa 3.000 phần tử |
| Bundle | Không thêm gói; ngân sách `initial` giữ như hôm nay |

---

## 10. Cần chốt

| # | Câu hỏi | Đề xuất | Ai trả lời |
| --- | --- | --- | --- |
| 1 | Inter: nguồn tải, phiên bản ghim, đọc bảng `name`, đo dấu chồng (§3) | Làm cùng bộ sinh | Kiến trúc sư, `test-engineer` |
| 4 | `ActionBar` dính đáy trang sửa, mang hành động kết thúc ([`Components/ActionBar.md`](./Components/ActionBar.md)); `windows` — macOS và `layout` — macOS: tránh hành động quan trọng ở thanh đáy, đáy cửa sổ | Giữ — trên web khung nhìn là cửa sổ, thanh dính luôn thấy; giữ thì thêm một hàng `luật web`. **Trạng thái 2026-11-16: mặc định theo đề xuất (giữ; chưa thêm hàng `luật web`), người dùng chưa duyệt riêng** — chưa là quyết định cuối. Cùng `Components/ObjectPage.md` *Cần chốt* 2 | Người dùng |
| 5 | Màu `info` suy ra từ màu chủ đạo (§12.3), nên ô nhập trạng thái `info` có viền trùng viền focus; `color`: tránh một màu cho hai nghĩa | Từ ADR-0170 `info` là Blue, không còn suy ra từ màu chủ đạo: viền `info` (`--core-color-border-info`, chữ thông tin) khác viền focus (Primary) — điều kiện của câu hỏi hết; còn lại chỉ là giữ hay bỏ viền màu `info`. Đề xuất cũ: bỏ viền màu ở trạng thái `info` của `FormField`. **Trạng thái 2026-11-16: mặc định theo đề xuất (bỏ viền màu `info`, giữ chữ và icon), người dùng chưa duyệt riêng** — chưa là quyết định cuối. Mã còn viền `info` cùng tông viền focus; ô vừa hôm nay vừa đã chọn của `Calendar` còn mở thật (`Calendar.md` *Cần chốt* 7) | Người dùng |
| 6 | Số tab: [`Components/Tabs.md`](./Components/Tabs.md) cho hai đến bảy phần; `tab-views`: tránh quá sáu tab | Theo HIG — `Tabs.md` hạ trần một bậc. **Trạng thái 2026-11-16: mặc định theo đề xuất (hạ trần xuống hai tới sáu phần), người dùng chưa duyệt riêng** — chưa là quyết định cuối. Mô tả ở `Tabs.md`, `ObjectPage.md` còn ghi hai tới bảy cho tới khi người dùng duyệt | Người dùng |
| 7 | Bề rộng hẹp nhất của phân trang bỏ ô chọn cỡ trang (§6.3); `layout`: giữ chức năng khi khung đổi cỡ | Giữ — ô chọn cỡ trang hiện lại khi khung rộng ra; giữ thì thêm một hàng `luật web`. **Trạng thái 2026-11-16: mặc định theo đề xuất (giữ; chưa thêm hàng `luật web`), người dùng chưa duyệt riêng** — chưa là quyết định cuối. | Người dùng |
| 8 | Màu hàng xen kẽ của lưới (bảng dịch hàng 77); `lists-and-tables` — macOS: cân nhắc | Không dùng — vạch ngang đủ dõi hàng, hàng chọn dễ lẫn với dải xen kẽ. **Trạng thái 2026-11-16: mặc định theo đề xuất (không dùng), người dùng chưa duyệt riêng** — chưa là quyết định cuối. Câu hỏi gốc ở `Components/DataGrid.md` *Cần chốt* 13 | Người dùng |
| 9 | Màu nhãn trường: nhãn `FormField` dùng `--core-color-text-subtle`, nhãn của `Switch`, legend `Checkbox`, `RadioGroup`, nhãn `Segmented`, `Search` dùng `--core-color-text-default` — cùng vai khác màu (bảng dịch hàng 7, 13) | Thống nhất `--core-color-text-subtle` qua token `--core-color-text-label` (§12.3) — khớp nhãn `FormField` đã duyệt, nơi dùng nhiều nhất. **Trạng thái 2026-11-17: mặc định theo đề xuất, người dùng chưa duyệt riêng** — chưa là quyết định cuối; đổi ý chỉ là đổi giá trị của `--core-color-text-label` | Người dùng |
| 11 | Token tối gần bằng nền lớp nổi: `--core-color-bg-track` (đường trượt `Segmented`, `Tabs`), `--core-color-bg-muted` (rãnh `Progress`, nhãn đếm) — đặt trong hộp thoại, popover theme tối thì rãnh gần như mất hình (bộ Pastel: 1.05 so nền lớp nổi); và `--core-color-bg-placeholder` gần bằng `--core-color-bg-canvas` ở theme sáng (1.03 — khối giữ chỗ đặt thẳng trên nền trang gần vô hình) | Thêm bậc `-raised` cho hai token đầu khi có nơi dùng thật trên lớp nổi, cùng cách của §12.3 2026-11-17; khối giữ chỗ sáng: chưa có đề xuất | Người dùng, `design-expert` |

---

## 11. Lịch sử quyết định

| Quyết định | Nội dung |
| --- | --- |
| Nguồn hình thức (2026-11-13, người dùng chốt; [ADR-0143](../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md)) | Fiori Horizon + NXT → ngôn ngữ iOS đơn giản tự dựng. Vì sao: người dùng xem bản xem trước và chốt; không thư viện UI |
| Nguồn giá trị token (2026-11-13; [ADR-0144](../adr/0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md)) | Bảng ánh xạ JSON của công cụ chép → bảng Markdown máy đọc ở §12. Vì sao: luật D30 — giá trị chỉ ở `DESIGN.md` |
| Màu chủ đạo (2026-11-13, người dùng chốt) | `#0070f2` (Horizon) → `#2563eb`, chữ `#ffffff`; tối `#3b82f6`, chữ `#0a0a0a` — tính tương phản ở §12.6 |
| Phông (2026-11-13, người dùng chốt) | Plus Jakarta Sans 14px → Inter 13px; ngoại lệ pháp lý `phong` hết |
| Mật độ (2026-11-13, người dùng chốt) | Horizon Compact → gọn: control 32/28, hàng 32, thanh trên 42, thanh công cụ 44, menu bên 212/56; không mật độ thoải mái |
| Cỡ icon (2026-11-13) | `sm` 16 · `md` 20 · `lg` 24 → 14 · 15 · 20, thêm `xs` 11 và nét 1.75. Vì sao: số đo trong bản xem trước |
| Giảm chuyển động, chỉ báo bận (2026-11-16, người dùng chốt) | Thêm `--core-motion-loop-duration-reduced` (`--core-duration-1200`, dùng lại bậc có sẵn): `-loop` 700ms → 1200ms khi giảm chuyển động. Vì sao: §7 đòi chậm lại, bảng chưa có giá trị; tên ngoài tiền tố `-duration-` để bộ sinh không đưa nó về 0 |
| Tính lại tương phản trên nền thật (2026-11-16) | axe đo nhãn thành công trên nền trang 4.28 trong khi bảng ghi 4.72: bảng chỉ tính trên bề mặt, e2e đặt trên nền trang, lớp nổi. Tính lại bằng bộ giải bí danh, `mix`, alpha chồng lớp; thêm cặp trên nền trang và lớp nổi; chỉnh `--core-color-red-700` `#d60015` → `#ba0012`, `red-400` `#ff6b6b` → `#ff9999`, `green-700` `#1f7a3a` → `#1e7638`, `amber-700` `#9a5b00` → `#955800`, `text-link` tối 90% → 87%. Không ngoại lệ mới cho cặp có chữ |
| Tab theo bản xem trước (2026-11-16, người dùng chốt) | Tab dùng đường trượt + núm như segmented; thêm cặp `bg-thumb` / `bg-track` ở §12.6 và ngoại lệ 6 ở §12.7 (không đạt 3, giữ như các cặp không-chữ đã có) |
| Nguồn nguyên tắc hình thức (2026-11-16, người dùng chốt; [ADR-0153](../adr/0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md)) | Ngôn ngữ iOS đơn giản tự dựng → Apple HIG phần Components, dịch sang web; thêm danh sách luật web §1.1 và bảng dịch §1.2. Vì sao: một chuẩn ngoài đọc được từng trang thay cho chuẩn tự đặt. Giá trị token không đổi |
| Luật web và điểm va HIG (2026-11-16, người dùng chốt) | Duyệt LW1–LW12; thêm LW13. Giữ: bộ chọn theme (LW5), ô tìm đầu thanh công cụ, phân trang ở đáy lưới, focus ô tìm lúc vào màn (LW13), nút `danger` ở hộp xác nhận (LW1). Theo HIG: icon mục đang chọn của menu bên màu nhấn, dấu `…` cuối nhãn mở hộp thoại hay cần nhập thêm. Vì sao: ADR-0153 quyết định 9 — người dùng chốt từng điểm va |
| Sáu ngoại lệ tương phản không phải chữ (2026-11-16, người dùng chốt) | Chưa mang mã lý do → ngoại lệ có tên của luật web LW3; §10 câu 2 đóng. Vì sao: ADR-0153 câu hỏi mở 2 — không thêm mã thứ năm cho bảng ngoại lệ |
| Ba ngoại lệ `nghiep-vu` và điểm va HIG còn lại (2026-11-16, người dùng chốt) | Duyệt giữ hành vi hiện tại: `Combobox` chỉ chọn từ danh sách, ô nhập `DatePicker` cố định `dd/mm/yyyy` mọi ngôn ngữ (hiển thị ngày ở chỗ khác theo `LOCALE_ID`), `Filter` bấm ngoài hay `Esc` bỏ bản nháp. Dấu `…` chỉ cho nút **có chữ** mở hộp nhập hay chọn, không cho nút chỉ-icon và hộp xác nhận (hàng 42); nút chỉ-icon do nơi dùng tự gắn `coreTooltip` (hàng 43). Khung lưới chỉ bóng như `Card`, tay cầm đổi cỡ cột chỉ hiện khi rê hay focus — ghi ở `DataGrid.md`. Chỗ giữ lỗi hộp xác nhận cao một dòng chữ. Các điểm còn lại mặc định theo đề xuất, người dùng chưa duyệt riêng (§10 câu 4 tới 8). Vì sao: người dùng chốt từng điểm va (ADR-0153 quyết định 9) |
| Luật web LW14 và năm hàng bảng dịch mới (2026-11-16, người dùng giữ trễ hiện một giây) | Thêm LW14 *tránh nhấp nháy khi tải nhanh* (§1.1) và hàng 75; thêm hàng 76 (vị trí công tắc, ô tick, nút chọn), 77 (màu hàng xen kẽ), 78 (thanh menu), 79 (chấm trang), 80 (menu lẫn lựa chọn và lệnh). Vì sao: trễ hiện một giây là điểm `loading` khác hiện trạng đã chốt 2026-11-11; năm hàng kia là điểm HIG mà spec nêu chưa có hàng. Một dòng ở `../adr/nhat-ky-quyet-dinh.md` cho LW14 là việc của kiến trúc sư, ngoài phạm vi `docs/Design/` |
| Lớp nổi theme tối — bậc `-raised` (2026-11-17, người dùng chốt) | Nút xám, ô nhập, khối giữ chỗ trên lớp nổi đọc `-bg-subtle`, `-bg-input`, `-bg-placeholder` (tối `--core-color-neutral-800`, trùng nền lớp nổi, 1.00) và mục rê đọc `-bg-surface-hover` (tối `--core-color-neutral-850`, tối hơn nền lớp nổi) → thêm `--core-color-bg-subtle-raised`, `-bg-subtle-raised-hover`, `-bg-input-raised`, `-bg-placeholder-raised`, `-bg-surface-raised-hover`: tối `--core-color-neutral-700` (rê nút `-600`), sáng cùng giá trị bậc thường. Màu lớp nổi không đổi. Vì sao: kiểm HIG 2026-11-16 (`dark-mode`) — nút Huỷ, ô nhập, vòng icon `ask`, skeleton mất hình trong hộp thoại, dải rê menu "lõm". Không thêm giá trị nguyên thuỷ. Vế lớp nổi của ngoại lệ 1, 5 ở §12.7 |
| Vòng focus theme tối (2026-11-17, theo luật người dùng chốt 2026-11-13 *sửa chữ và vòng focus, giữ nền và viền*) | `--core-focus-ring-color` tối `--core-color-blue-500-a80` (alpha 0.80) → `--core-color-blue-500` đặc; gỡ nguyên thuỷ `--core-color-blue-500-a80` không còn ai đọc. Theme sáng giữ. Vì sao: cặp vòng focus trên lớp nổi chưa từng tính — 2.92 trên nền lớp nổi, 2.47 trong mục rê của lớp nổi, 2.92 cạnh ô nhập, nút xám; sau chỉnh mọi nền tối ≥ 3.08 (§12.6). Vòng focus không có ngoại lệ (LW1, LW3) |
| Ô chỉ đọc (2026-11-17, người dùng chốt) | `--core-color-bg-input-readonly` cùng giá trị `-bg-input` → trong suốt, ranh giới viền nét đứt `--core-color-border-input-readonly`; kiểu nét là từ khoá CSS ở component. Vì sao: ô chỉ đọc trông y hệt ô sửa được (kiểm HIG F1). Ngoại lệ 7 ở §12.7 |
| Nút số trang (2026-11-17, người dùng chốt) | `--core-pagination-item-width` `2.5rem` → `2rem`, bằng `--core-size-control-md`. Vì sao: 40 lấy từ một khai báo bị đè của bản xem trước, nút trông rộng (kiểm HIG P3; `Components/Pagination.md` *Cần chốt* 4) |
| Icon mục menu bên không chọn (2026-11-17, người dùng chốt) | Điểm va chưa chốt (§10 câu 3) → xám `--core-color-icon-subtle`; mục đang chọn giữ `--core-color-icon-primary`. Không thêm token: mặc định `--core-sidenav-item-icon` của mã đã là `--core-color-icon-subtle`. Vì sao: màu nhấn chỉ nói *đang chọn* (bảng dịch hàng 12, 64) |
| Nhãn trường (2026-11-17, mặc định theo đề xuất) | Hai màu nhãn trong cùng form → thêm `--core-color-text-label` trỏ `--core-color-text-subtle`. Vì sao: kiểm HIG N1; người dùng chưa duyệt riêng — §10 câu 9 |
| Độ dày nét icon dùng làm viền CSS (2026-11-17, `design-expert` theo lời giao) | `--core-size-icon-stroke` (`1.75`, không đơn vị) đọc trần trong `border-*` của `Checkbox`, ô chọn `DataGrid` — khai báo hỏng, dấu tick không vẽ (kiểm HIG C1) → giữ token không đơn vị, nơi vẽ nét bằng viền dùng `calc(1px * var(--core-size-icon-stroke))` như `BusyIndicator` (§6.2). Vì sao không thêm token có đơn vị: hai token cùng một số sẽ trôi nhau; bộ sinh chỉ nhận `px` cho nhóm `border-width`; `Icon` đọc số không đơn vị vào `stroke-width` và ca kiểm của nó ghim dạng đó, đổi đơn vị là đổi cả `Icon` |
| Focus kiểu macOS (2026-11-17, người dùng chốt: *giống macOS — mỏng mờ khi click, rõ khi dùng phím*) | Vòng focus `--core-focus-ring-width` 3px → 2px, và bỏ `--core-border-width-3` (hết chỗ dùng), chỉ vẽ ở `:focus-visible` (bấm chuột không hiện vòng với nút, ô tick, công tắc, segmented, tab, mục menu, liên kết, hàng lưới); ô nhập (FormField, Search, Combobox, DatePicker, ValueHelp, ô số trang) khi focus bằng chuột hay phím: viền `--core-color-border-input-focus` 1px + quầng `--core-focus-halo-width` (2px) màu `--core-color-border-input-focus-halo` (nền chủ đạo 30% sáng / 35% tối, trong suốt phần còn lại) thay vòng đặc 3px; khung không đổi cỡ. Vì sao: người dùng phàn nàn viền xanh 3px quá dày khi click chọn ô tìm, ô nhập, nút; HIG `focus-and-selection` — macOS vẽ vòng quanh ô văn bản, ô tìm và chỉ vẽ cho control khi bật điều hướng bằng bàn phím (§1.2 hàng 28, 29). LW1 vẫn đúng: người dùng bàn phím thấy vòng 2px đặc ≥ 3:1 ở mọi control bấm được, và viền 1px ≥ 3:1 + nền sáng ở ô nhập (§12.6, §12.7 mục 8) |
| Nhãn nút chính "Thêm mới" (2026-11-17, người dùng chốt) | Nút chính của `Toolbar` ở ba màn danh sách: "Thêm người dùng…", "Thêm vai trò…", "Tạo đơn vị…" → "Thêm mới", không `…`; hàng 42 thêm một ngoại lệ có tên (loại giữ `dịch`, không thêm luật web). Vì sao: người dùng tự kiểm màn Người dùng — ba nhãn khác nhau cho cùng một việc; hộp thoại mở ra đã nêu đối tượng ở tiêu đề. Mục khác giữ `…` |
| Vòng focus trên bề mặt đảo (2026-11-17, người dùng chốt) | Chưa có vòng focus riêng cho bề mặt đảo → thêm `--core-focus-ring-color-inverse`, cả hai theme trỏ `--core-color-blue-500`, không thêm nguyên thuỷ. Vì sao: toast ở lại có nút trên `--core-color-bg-inverse`; `--core-focus-ring-color` sáng (`blue-600-a80`) chỉ đạt 2.55 trên nền đó, token mới đạt 4.62 sáng, 3.29 tối (§12.6). Phương án dùng `--core-color-text-inverse` làm vòng bị loại vì vòng sẽ khác màu mọi nơi khác ([`Components/Toast.md`](./Components/Toast.md) *Cần chốt* 6) |
| Toast bốn tone, góc phải dưới (2026-11-18, người dùng chốt) | Toast bề mặt đảo `--core-color-bg-inverse`, đáy giữa, chỉ thành công, thông tin → thẻ nền nhạt `--core-color-bg-<tone>-subtle` trên `--core-color-bg-surface-raised`, viền trái `--core-color-border-<tone>`, icon `--core-color-icon-<tone>`, bốn tone, góc phải dưới, không nút ×, mọi toast tự tắt; không thêm token ngữ nghĩa; `--core-dialog-icon-size` `2.5rem` → `2.75rem` (vòng icon của hộp xác nhận, hộp thông báo, theo bản xem trước PA 2). Vì sao: người dùng chốt sau bản xem trước 2026-11-18; `--core-focus-ring-color-inverse` hết nơi dùng ở toast — `Components/Toast.md` *Cần chốt* 9 |
| Bộ màu Navy + Đồng, nền mức Vừa (2026-11-19, người dùng chốt; [ADR-0165](../adr/0165-nhanh-du-an-dat-navy-dong-nen-vua-lam-mac-dinh-bang-token-core-them-token-nhan-va-phan-loai-cho-tag-badge-avatar-the-so-lieu-khong-gop-ve-main.md)) | Màu chủ đạo `#2563eb` / `#3b82f6` → navy `#1e3a8a` / `#93b4f5`, chữ trên nền chủ đạo giữ; vòng focus theo navy (sáng alpha 0.80, tối đặc), vòng trên bề mặt đảo `--core-color-navy-500`; nền trung tính, viền → trộn từ token nội bộ `--core-color-tint-base` (`#4a6fa5` / `#5a82c8`) theo mức Vừa; `-text-subtle`, `-text-link` nhích; thêm `--core-color-bg-header`, năm token nhấn đồng (`#92400e` / `#e0a050`), dải `--core-color-cat-1…6` kèm `-subtle`, `-text`; chữ trạng thái nhích (§10 câu 12); gỡ nguyên thuỷ xanh dương, mực viền có alpha (hết người đọc). Vì sao: người dùng duyệt bộ màu trên bản xem trước; nhánh dự án lệch `main` ở vùng Core, không gộp về. §12.6 tính lại toàn bảng |
| Chỗ dùng nhấn, phân loại trên màn thật (2026-11-23, người dùng chốt *tô màu như bản xem trước, nền giữ mức Vừa*) | Chưa màn nào dùng `cat-<n>`, `accent` (chỉ trang trưng bày) → các spec màn ghi chỗ dùng theo bản xem trước bộ màu: nhãn môn, nhãn vai trò `cat-<n>`, avatar cạnh tên giáo viên, một ô biểu tượng `accent` mỗi dải số liệu; trạng thái giữ tông trạng thái. Thêm luật *Chọn `n`* ở §2 và §10 câu 13 (chưa chốt). Vì sao: người dùng thấy giao diện chưa đổi màu vì không màn nào dùng tông mới |
| Chọn `n` cho giá trị do người dùng tạo (2026-11-23, người dùng chốt cùng ngày) | §10 câu 13 — ba đường, chưa chốt → **đường (b), tông lưu trên bản ghi** của môn học và vai trò, máy chủ cấp khi tạo, người dùng đổi được ở form; câu 13 gỡ khỏi §10. Cùng lượt người dùng chốt: nhãn dài trong ô lưới xuống dòng ([`Components/DataGrid.md`](./Components/DataGrid.md) cột `wrap`), dòng nhiều vai trò hiện nhãn đầu kèm "+n", trạng thái giữ tông trạng thái, ô nhấn của dải số liệu là "Đã thu". Vì sao: chỉ (b) cho hình của bản xem trước — mỗi giá trị một màu khác nhau |
| Tạm dừng hướng *tông lưu trên bản ghi* (2026-11-23, người dùng, qua phiên chính) | Đường (b) của hàng trên — đã chọn → **tạm dừng, chưa bỏ**; §10 câu 13 mở lại, hỏi tông của nhãn môn học, nhãn vai trò trong lúc tạm dừng. Giữ các câu cùng lượt: nhãn đầu kèm "+n", nhãn dài xuống dòng, trạng thái giữ tông trạng thái, ô "Đã thu" tông `accent`. Vì sao: lời giao không ghi lý do |
| Bộ màu Pastel (2026-11-23, người dùng chốt; ADR-0170) | Navy + Đồng (ADR-0165) → tám màu của khách, sáng và tối (§12.2 nhóm `pastel`); nền mang chữ trắng `#6E4EFB`, vòng focus và đồ hoạ Primary `#7770E8` (gốc nội bộ `--core-color-primary-base`); nền trang `#E9EDF8` thay màu đo từ ảnh mẫu, cộng khối trang trí; thanh trên trong suốt; thanh bên tối ở cả hai theme, chuyển sắc nhiều lớp; `info` → Blue, `success` → Green, `warning` → Orange, `accent` → Pink, `cat-1` … `cat-6` → Blue, Blue + Green (tạm), Green, Orange, Pink, Primary; nguy hiểm giữ đỏ; bo thẻ 14 → 16, ô nhập 10 → 12, nút, nút trang, segmented viên thuốc; thêm token thanh bên, trang trí, thẻ số liệu; gỡ `-border-ink-strong` và nguyên thuỷ hết người đọc (§12.5); §10 câu 12 hết hiệu lực — giá trị nó hỏi đã thay. §12.6 tính lại toàn bảng: cặp trượt chưa tự chỉnh, thành §10 câu 14 … 18. Vì sao: người dùng duyệt bản xem trước Pastel |
| Bề mặt thẻ trong mờ (2026-11-23, người dùng chốt; ADR-0171) | Không vật liệu kính, cấm `backdrop-filter` mọi nơi → nền trong mờ có làm mờ **chỉ** cho bề mặt thẻ: `Card` và khung `DataGrid` (lưới đo riêng); thẻ số liệu bỏ làm mờ, giữ nền chuyển sắc; lùi về nền đặc theo từng bề mặt. Tên token theo vai, không chứa `glass`, `liquid`, `material`, `vibrancy`: `--core-color-bg-surface-translucent(-strong)`, `--core-surface-blur`, `--core-surface-saturate`. Vì sao: người dùng duyệt bản xem trước Pastel, khối *thẻ kính* |
| Trả lời §10 câu 13 … 22 (2026-11-23, người dùng, qua phiên chính) | 13: trong lúc hướng *tông lưu trên bản ghi* tạm dừng, nhãn môn học, nhãn vai trò tông `none`. 14: `cat-2` tạm trộn Blue với Green, chờ khách cung cấp màu thứ sáu; luật màu đặc `cat-1` … `cat-6` không đứng một mình làm đồ hoạ. 15: luật bố cục — khối trang trí chỉ nằm sau bề mặt thẻ; `--core-color-text-subtle` 82% / 76% → 84% / 81% Text; vòng focus giữ Primary. 16: gỡ `--core-color-bg-sidebar-glow-2`, `-glow-3` và hai nguyên thuỷ của chúng. 17: `--core-color-text-on-primary-subtle` 56% / 80% → 51% / 61% Primary; `--core-color-cat-1-text` tối 72% → 69%. 18: mục thanh bên đang chọn, theme sáng — dải `#6E4EFB` → cuối dải không sáng hơn ngưỡng chữ trắng; người dùng chọn với số `#765CFA`, số đó làm tròn về hex chỉ đạt 4.48 nên bảng ghi `#765BFA` (4.51), chờ người dùng xác nhận. 19: giữ bộ sinh, chuyển sắc ghép ở CSS component, gốc nội bộ `--core-color-primary-base`. 20: chấp nhận các giá trị buộc phải đặt, trừ (h): chỉ segmented thành viên thuốc — `--core-radius-segment`, `-segment-thumb` về 10 · 8; segmented đọc token tầng component `--core-segmented-radius`, `--core-segmented-thumb-radius` → `--core-radius-pill`. 21: nhận ra thẻ số liệu bằng `:has()`, không thêm input. 22: năm tông thẻ số liệu `accent`, `cat-2`, `cat-5`, `cat-6`, `danger` dựng đậm ngang bốn tông đo — độ sáng, độ đậm OKLCH trung bình của bốn tông đo, sắc của tông; theme tối 24% → 10%. §12.6 tính lại; câu 23 phát sinh. Vì sao: người dùng trả lời từng câu theo đề xuất, trừ chỗ ghi |
| Trả lời §10 câu 23 và các chi tiết hình (2026-11-23, người dùng, qua phiên chính) | Câu 23 → (a): khối tròn, quầng `69.2% 8.8%` → `69.2% 28.5%`, khối sau `79.5% 17%` → `79.5% 36.7%` (§12.4), sau dải thẻ, chấp nhận chồng tạm khi cuộn; câu 23 gỡ. Cuối dải mục thanh bên đang chọn `#765BFA` — xác nhận. Ô logo: dải Primary → Pink → nền chủ đạo đặc, chữ trắng. Thẻ số liệu: một hướng 135° cho chín tông, không bóng màu dưới ô icon. Thẻ trong mờ bấm được: rê chuột thì nền đặc `--core-color-bg-surface-hover`. Nút số trang: 32 vuông bo → tròn 28, ba chữ số trở lên giãn thành viên thuốc (§10 câu 24 phát sinh); hàng `pagination-item-width` của §12.4 gỡ — mã đọc `--core-pagination-item-size` mặc định `--core-size-control-sm`, làm cỡ tối thiểu, không còn số đo cục bộ. Segmented: bỏ viền núm. Dải khe `[coreShellBanner]`: nền đặc hết bề ngang, cột tối dừng ở dải. Dải thu gọn 56px: ô logo 20, nằm gọn trong cột — ghi token tầng component đã có ở mã vào §12.4. Vì sao: người dùng chốt sau khi xem bản dựng |
| Trả lời §10 câu 24 (2026-11-23, người dùng, qua phiên chính) | Nút số trang giãn theo chính số của từng nút (va §9.1 luật 4) → **phương án (a)**: mọi nút số trang cùng một bề rộng, tính theo số chữ số của tổng số trang; dưới 100 trang nút tròn 28. §9.1 luật 4 viết lại: *nút số trang bề rộng cố định* → *cùng một bề rộng theo số chữ số của tổng số trang*, đổi trang không dịch, chỉ đổi khi tổng số trang đổi. Câu 24 gỡ khỏi §10. Vì sao: giữ luật ổn định bố cục (ADR-0146 quyết định 6) mà vẫn cho số dài giãn |
| Khung lưới về nền đặc (2026-11-23, người dùng, qua phiên chính) | Nền trong mờ ở `core-card` thường **và** khung `DataGrid` → chỉ `core-card` thường, trừ thẻ số liệu; khung lưới nền đặc `--core-color-bg-surface`, không `backdrop-filter`. Gỡ `--core-color-bg-surface-translucent-strong` (chỉ hàng tiêu đề dính, cột ghim của lưới trong mờ từng đọc). §12.6 bỏ nền *trong mờ đặc*; sửa luôn hàng *Chữ chính — thấp nhất*, lượt trước ghi nhầm 10.75 / 9.46, đúng là 10.61 / 8.18. Thêm hàng §12.4 `card-stat-icon-size` theo mã. Vì sao: người dùng chốt sau khi xem bản dựng |
| Thẻ thanh đầu, thanh công cụ lưới 52 (2026-11-23, người dùng duyệt bằng mắt bản xem trước chụp từ màn thật, qua phiên chính; chỉ trên nhánh dự án) | `--core-layout-header-height` `--core-size-42` (42) → `--core-size-68` (68); `--core-layout-toolbar-height` `--core-size-44` (44) → `--core-size-52` (52); thêm nguyên thuỷ `--core-size-52`, `--core-size-68`; §12.4 thêm `toolbar-padding-block` `0.625rem` (đệm dọc của thanh công cụ, bằng đệm ngang). Phần thanh trên bên phải cột thanh bên trong suốt, tiêu đề trang ở đầu vùng nội dung → một **thẻ** đặc cùng nền, bo, bóng với khung lưới, chứa nút giao diện, tài khoản và — từ 600px — hàng chính của đầu trang (nút quay lại, tiêu đề, thẻ trạng thái, mô tả, hành động); đường dẫn ở lại đầu vùng nội dung; dưới 600px đầu trang ở vùng nội dung như hôm nay; thẻ một chiều cao ở mọi màn; thương hiệu trên cột tối hạ xuống ngang hàng tiêu đề (§1.2 hàng 19, §5.1, §9.1 luật 1). Cơ chế: [ADR-0172](../adr/0172-nhanh-du-an-dau-trang-cap-mot-trong-khung-len-the-thanh-dau-bang-cach-doi-mot-view-core-page-header-giu-api-man-khong-sua.md). `--core-size-42` hết token ngữ nghĩa đọc — giữ ở §12.2, chưa gỡ. Vì sao: người dùng duyệt bản xem trước màn Người dùng 2026-11-23; số đo của thẻ, chỗ đặt nút, khổ điện thoại: [`Components/AppShell.md`](./Components/AppShell.md) mục *Thẻ thanh đầu*. Cặp tương phản dòng phụ thương hiệu chưa tính lại trên 68px (§12.6) |
| Chuyển động mức Rõ (2026-11-26, người dùng chốt; [ADR-0173](../adr/0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md); chỉ trên nhánh dự án) | Trần 120–150 ms, chỉ `transform`, `opacity`; rê chuột, menu bên, lớp nổi neo tức thì; giảm chuyển động mọi thời lượng về 0 → trần 350 ms một chuyển động, 700 ms một lần dựng màn; thêm màu trên control và mục danh sách, hai ngoại lệ bố cục có tên; lớp nổi neo, hộp thoại, nền che, toast, nút, thẻ bấm được, mục danh sách, núm, mở rộng, hàng lần lượt, chuyển trang, menu bên, skeleton → nội dung có chuyển động (§7); giảm chuyển động chỉ còn mờ ở chỗ có chiều vào, ra (câu A); thêm LW15 và hàng 81 (câu B). Token: thêm token theo vai ở §12.3, nguyên thuỷ thời lượng, ba đường cong `cubic-bezier`, độ phóng, khoảng trượt, hai bóng rê; `--core-motion-scale-pressed` `--core-scale-98` → `--core-scale-96`; cú pháp `cubic-bezier` và quy tắc giảm theo loại ở §12.1. Vì sao: người dùng thấy component cứng, bấm thử ba mức trên bản xem trước dựng từ component thật và chọn Rõ. Một dòng ở `../adr/nhat-ky-quyet-dinh.md` cho LW15 là việc của kiến trúc sư |
| Trả lời các câu phân vân của mức Rõ (2026-11-26, người dùng duyệt theo đề xuất; ADR-0173; chỉ trên nhánh dự án) | Bóng rê nút, thẻ đen cả hai theme (`0 6px 14px rgba(0, 0, 0, 0.24)`, `0 10px 22px rgba(0, 0, 0, 0.22)`) → theo bóng Pastel: sáng mực Text cùng hình và độ đậm (`rgba(32, 43, 80, 0.24)`, `0.22`), tối đen 50% như lớp bóng mềm của `--core-shadow-pop-dark` — thêm `--core-shadow-button-hover-dark`, `-card-hover-dark`; độ đậm tối là *suy ra*. Nút trong khung ô nhập và nút trang chỉ đổi màu, không nổi; nút trang nhấn cùng `--core-motion-scale-pressed`. Menu bên tự thu hẹp qua điểm ngắt đổi tức thì. Mục danh sách của `ActionBar`, hàng của `ValueHelp` đổi nền theo vai `item-hover`. Núm `Segmented`, `Tabs` giữ đường cong nảy — §10 câu 25 gỡ, ADR-0173 qđ 2 đã sửa. Vì sao: người dùng trả lời từng câu |
| Chốt sau lượt thi công mức Rõ (2026-11-26, người dùng; ADR-0173) | Menu bên: mờ chéo hai dải → một cây menu, cây mới mờ vào theo nhịp bề rộng, nội dung phần đầu thanh đổi tức thì. Chuyển trang: khối mờ vào lần lượt mỗi lần chèn → chỉ khi chuyển trang; lần tải trang đầu và trình duyệt không có View Transitions chỉ còn trượt của phần tử chủ màn. Tiêu đề trang lúc tải sang tiêu đề thật: tức thì. Toast: dồn chỗ ngay trong lúc toast kia mờ ra ([`Components/Toast.md`](./Components/Toast.md)). Hộp thoại đóng bằng `open = false` cũng có chiều ra ([`Components/Dialog.md`](./Components/Dialog.md)). §7 *Lớp nổi neo* ghi hai tệp hiện thực dùng chung và ba bản keyframe. Vì sao: người dùng chốt sau lượt thi công; lời giao không ghi lý do riêng |
| Giảm theo đo hiệu năng và lùi chuyển trang (2026-11-26, người dùng chốt; ADR-0173 qđ 9, phương án F) | Về mức Vừa: `thumb` 350 → 250ms, `button-hover` 210 → 150ms, `card-hover` 280 → 200ms, `expand`, `expand-content` 280 → 200ms, `toast-enter` 336 → 240ms, `toast-exit` 252 → 180ms, `toast-shift` 280 → 200ms; đường cong của toast vào, rê nút, núm `--core-ease-overshoot` → `--core-ease-overshoot-soft`. Menu bên: bề rộng chuyển tiếp → đổi một lần, chỉ cây mới mờ vào. Chuyển trang: View Transitions (trang cũ mờ ra, mới mờ vào) → phương án F, chỉ chiều vào bằng CSS lúc dựng màn; gỡ vai `page-exit`. Chỗ khác giữ mức Rõ. Vì sao: phép đo hiệu năng; View Transitions nuốt cú bấm khoảng 250–450 ms sau đổi màn. Một dòng nhật ký quyết định cho mỗi lần giảm là việc của kiến trúc sư |
| Giảm thêm sau đo trên màn thật (2026-11-26, người dùng chốt; ADR-0173 qđ 9) | `--core-motion-duration-expand` `--core-duration-200` → `--core-duration-0` (nhóm menu bên và vùng *Xem chi tiết* chỉ mờ nội dung, chiều cao đổi tức thì — bậc 2); `--core-motion-duration-row-enter` 280 → 200ms, `--core-motion-stagger-row` 40 → 25ms (bậc 1, thêm nguyên thuỷ `--core-duration-25`); nút trong hàng `DataGrid` rê chỉ đổi màu tức thì, không nổi, không bóng. §7: ngoại lệ bố cục có tên hiện không chỗ nào chạy. Vì sao: nhóm menu vượt ô ổn định (rơi 50 khung so với nền 4); lưới màn Học sinh trung vị 50,6 ms so với nền 16,8 ms; cuộn lưới với con trỏ trên nút hàng vượt; ở bậc đã chọn cả ba hết vượt. Chỗ khác giữ, chờ người dùng thử tay máy yếu |
| Tắt chuyển động phần mở rộng (2026-11-26, người dùng chốt; ADR-0173 qđ 9 bậc 3) | `--core-motion-duration-expand-content` `--core-duration-200` → `--core-duration-0`; gỡ anh em `--core-motion-expand-content-duration-reduced` (`--core-duration-100`) để giảm chuyển động không chạy nhiều hơn bình thường. Nhóm menu bên và vùng *Xem chi tiết* (cùng vai) đổi tức thì cả chiều cao lẫn nội dung; mũi tên xoay tức thì như trước. Vì sao: ô *mở, đóng nhóm menu bên* đo lại trên màn thật 2026-11-26, khung rơi rAF/kết hợp, bật so với nền tắt riêng: 18/25 so với 5/18; 20/29 so với 7/21; 15/22 so với 11/17 — vượt cả ba lần ở bậc 2 |
| Bóng, hiệu năng (2026-11-13; [ADR-0146](../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md)) | Bóng Horizon → hai lớp nhẹ; cấm `backdrop-filter`; chỉ `transform`/`opacity` |

| Biểu đồ vào Core (2026-11-27, người dùng chốt bọc ECharts; [ADR-0174](../adr/0174-bieu-do-core-boc-echarts-nap-dong-chi-canvas.md) quyết định 7, 14) | §7 bảng chuyển động chưa có hàng biểu đồ ("chart… chưa có hàng") → hàng *Biểu đồ — `Chart`* với vai chuyển động riêng; §12.3 thêm năm token `--core-motion-{duration-chart-enter, chart-enter-duration-reduced, duration-chart-update, stagger-chart, ease-chart-enter}` — giá trị theo `--core-duration-*`, `--core-ease-*` có sẵn, không nguyên thuỷ mới; §2 thêm dòng *Màu biểu đồ* (đề xuất, chờ duyệt, kèm đề nghị nới luật `cat-<n>` riêng cho đồ hoạ biểu đồ). Vì sao: ADR-0174 giao `design-expert` khai vai chuyển động, bảng màu; mọi giá trị là *suy ra*, người dùng duyệt ở `Components/Chart.md` *Cần chốt* 1, 2 |
| Biểu đồ — trả lời đề xuất (2026-11-27, người dùng chốt qua phiên chính) | Đề xuất sáu tông `cat-<n>` đặc kèm đề nghị nới luật `cat-<n>` ở §2 → **không pastel nhạt**: sáu token `--core-color-chart-1…6` (§12.3) pha từ `--core-color-cat-N` với đen (sáng 66%) hay trắng (tối 83%), mỗi tông ≥ 3:1 trên nền thẻ ở cả hai theme; **luật `cat-<n>` không nới**. Hàng §7, năm token chuyển động của vai biểu đồ: `suy ra, chờ duyệt` → **người dùng chốt** (vào 280 ms, nảy nhẹ, lần lượt 25 ms, cập nhật 200 ms, giảm chuyển động mờ 100 ms). §12.4 thêm `--core-chart-height` một cỡ `20.75rem`. Vì sao: công thức pha 45% của bản xem trước cho `cat-3` 2,99:1 ở theme sáng nên chỉnh phần pha; người dùng chọn một cỡ chiều cao gần bản xem trước |
| Bộ C xanh rêu (2026-12-02, người dùng duyệt bằng mắt bản xem trước Manager Green; [ADR-0176](../adr/0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md) quyết định 4; chỉ trên nhánh `projects/manager-green/dev`) | Giá trị Pastel → bộ C ở §12.2: Background `#e9edf8` / `#111827` → `#f0f7e0` / `#121c0b`; Surface `#f4f5fc` / `#1e293b` → `#fafdf0` / `#1d2a13`; Primary `#7770e8` / `#a69bff` → `#478413` / `#97da2e`; nền mang chữ trắng `#6e4efb` → `#468212`; Green `#8bd8c3` / `#4dd4ae` → `#6fe3bf` / `#3fe0b0`; Text `#202b50` / `#e8eaf5` → `#22300f` / `#eef6e0`; thanh bên, chín điểm trang trí, ba tông thẻ số liệu `brand`, `cat-3`, `cat-6`, màu trong bóng → giá trị bộ C. Blue, Orange, Pink, đỏ nguy hiểm, sáu tông thẻ số liệu còn lại giữ. §12.3: trang trí theme tối pha từ Primary tối và Green tối thay Blue tối, tỉ lệ pha mới; `--core-color-cat-1-text` tối 69% → 67%; `--core-color-bg-stat-brand-end` tối 26% → 23%. Bốn chỉnh khỏi bản xem trước — `-sidebar-glow-1`, `-glow-4` tối hơn một nấc, Primary sáng `#468212` → `#478413` — để mọi cặp đạt §12.6, giữ sắc và độ tươi (§12.6 *Đã chỉnh để đạt*). Tên nhóm nguyên thuỷ giữ `pastel-*`: ADR-0176 qđ 4.2, 4.3 chỉ đổi giá trị, giữ cấu trúc; đổi tên là thêm tên token mới và đổi mọi tham chiếu ở §12.3, ngoài quyết định — tên nguyên thuỷ không phải vai (§12.1). §12.6, §12.7 tính lại; bảng tông biểu đồ ở `Components/Chart.md` tính lại. Vì sao: người dùng chọn bộ C trong ba ứng viên xanh lá của bản xem trước |

---

## 12. Bảng token

### 12.1 Cách đọc bảng — khuôn cho bộ sinh

Hai bảng Markdown giữa các cặp dấu mốc HTML, mỗi tầng một bảng; dòng đầu là tiêu đề, dòng hai là phân cách, mỗi dòng sau là một token. Tên và giá trị trong dấu backtick. Bộ sinh **dừng** khi: không thấy dấu mốc; bảng 0 hàng; tên trùng; giá trị ngữ nghĩa trỏ tên không có hoặc bí danh quay vòng; token `color-*`, `elevation-*`, `focus-ring-color` thiếu giá trị tối; token khác có giá trị tối; khai báo bóng quá 2 lớp; giá trị ngoài cú pháp.

| Tầng | Dấu mốc | Cột | Cú pháp giá trị |
| --- | --- | --- | --- |
| Nguyên thuỷ | `<!-- token:nguyen-thuy:bat-dau -->` … `<!-- token:nguyen-thuy:ket-thuc -->` | tên · giá trị · ghi chú | `#rrggbb`, `rgba(r, g, b, a)`, `transparent`; `<số>rem`; `<số>px` — **ngoại lệ cú pháp** (người dùng chốt 2026-11-13) chỉ cho viền, bóng, vòng focus, nét icon, bán kính tròn tối đa; `<số>ms`; số không đơn vị; `ease` · `ease-in-out` · `linear`; `cubic-bezier(x1, y1, x2, y2)` — bốn số cách nhau bằng dấu phẩy và một dấu cách, `x1`, `x2` trong đoạn 0–1, `y1`, `y2` không giới hạn (ADR-0173 qđ 8); bóng 1–2 lớp; chồng chữ |
| Ngữ nghĩa | `<!-- token:ngu-nghia:bat-dau -->` … `<!-- token:ngu-nghia:ket-thuc -->` | tên · sáng · tối · vai | Tên một token nguyên thuỷ; riêng token màu còn được: **bí danh** — tên một token ngữ nghĩa khác (phát `var()`), hoặc `mix(<tên> N%, <tên nguyên thuỷ>)` (phát `color-mix(in srgb, var(<tên>) N%, var(<nguyên thuỷ>))`, phần còn lại `100 − N`%). Tối `—` khi không theo theme. Đuôi cột *vai*: `đã duyệt` (giá trị khớp bản xem trước, đã đối chiếu), `suy ra` (suy từ token đã duyệt, chưa duyệt bằng mắt), `điều chỉnh tương phản` (chỉnh khỏi bản xem trước để đạt §12.6; giá trị cũ ghi ở cột *vai* hay *ghi chú*), `giữ cũ` (bản xem trước không có; giữ giá trị bảng ánh xạ cũ), `người dùng chốt` (giá trị do người dùng chọn riêng, có thể khác bản xem trước). Hàng của bộ Pastel (ADR-0170): `đã duyệt` là khớp bản xem trước Pastel đã duyệt 2026-11-23 — chép từ tệp style.css của bản đó, **chưa** so bằng script. Hàng chuyển động của ADR-0173: `đã duyệt` là khớp mức Rõ của bản xem trước chuyển động người dùng chọn 2026-11-26 — tính từ khối số liệu mức Vừa, mức Rõ và khối nối biến của tệp CSS bản đó, **chưa** so bằng script |

Kích thước khai bằng `rem` = `px` của bản xem trước ÷ 16 (tên nguyên thuỷ `--core-size-N` mang số `px` tương ứng). Bậc `neutral` là nhãn thứ tự, không phải công thức. Nhóm `pastel` mang tên trong bảng màu của khách (`background`, `surface`, `primary`, `blue`…) hay tên chỗ đo trên ảnh mẫu (`sidebar-top`, `orb`, `stat-cat-1`…) — tên nguyên thuỷ, không phải vai: component vẫn chỉ đọc tầng ngữ nghĩa. Cặp `-light` / `-dark` (`palette`, `pastel`) là giá trị cho theme sáng, tối của cùng một màu; nguyên thuỷ chỉ dùng cho một theme ghi rõ ở cột *ghi chú*.

**Chuyển sắc, nhiều lớp — bộ sinh không nhận.** `scripts/sinh-token.mjs` chỉ nhận cú pháp ở bảng trên: không `linear-gradient`, `radial-gradient`; bóng chỉ `<độ dài> <màu>`, không `inset`, không hàm màu. Nền chuyển sắc của bộ Pastel — khối trang trí, thanh bên, mục thanh bên đang chọn, thẻ số liệu — chia ba chỗ:

| Phần | Ở đâu | Vì sao |
| --- | --- | --- |
| Màu của **từng điểm dừng** | Một token ngữ nghĩa mỗi điểm, cả hai theme, ở §12.3: `--core-color-bg-deco-*`, `-bg-sidebar`, `-bg-sidebar-end`, `-bg-sidebar-sheen`, `-bg-sidebar-glow-*`, `-bg-sidebar-selected(-end)`, `-bg-stat-*` | Màu là giá trị token — chỉ sống ở bảng này (ADR-0144 quyết định 1); bộ sinh phát được, cổng F78 canh được; đổi theme là đổi màu điểm dừng, không đổi hình |
| **Hình học** — hướng, vị trí tâm, bán kính, vị trí điểm dừng | Số đo cục bộ tầng component ở §12.4, mặc định ở partial `_token.scss` | Không theo theme, không có bậc ngữ nghĩa; F71 cấm `px` trong style nên khai `rem` hay `%` |
| **Cú pháp ghép** `linear-gradient(…)`, `radial-gradient(…)`, nhiều lớp | CSS của chính component, đọc hai phần trên bằng `var()` | Một khai báo `background` nhiều lớp là cấu trúc của component; F71 không bắt hàm chuyển sắc, chỉ bắt màu literal |

Bộ sinh giữ nguyên — người dùng chốt 2026-11-23 không mở rộng bộ sinh cho chuyển sắc.

**Chuyển động — loại theo tiền tố, giá trị khi giảm chuyển động** (ADR-0173 qđ 8). ✅ Bộ sinh làm đủ các loại dưới đây và nhận `cubic-bezier` (đọc mã 2026-11-26): `scripts/sinh-token.mjs`, chuỗi `const DICH_SCALE = "--core-scale-100";`, chuỗi `cubic-bezier chỉ cho nhóm --core-ease-*`; đầu ra `src/FE/src/styles/sinh-chuyen-dong.css`, chuỗi `--core-motion-stagger-row: var(--core-duration-0);`, chuỗi `--core-motion-ease-thumb: var(--core-motion-ease-standard);`. Mọi token `--core-motion-*` thuộc đúng một loại: anh em nhận ra bằng đuôi, loại khác bằng chữ ngay sau `--core-motion-`. Bộ sinh phát mọi token ở `:root` như thường, rồi phát khối `@media (prefers-reduced-motion: reduce)` vào `sinh-chuyen-dong.css` theo cột cuối — một nguồn, không giá trị nào trong CSS của component. Bộ sinh **dừng** khi một token `--core-motion-*` không thuộc loại nào, khi giá trị trỏ nguyên thuỷ khác nhóm của loại, hay khi anh em không ghép được với một token thời lượng có thật.

| Loại | Tên | Trỏ nguyên thuỷ | Khi giảm chuyển động |
| --- | --- | --- | --- |
| Anh em | `--core-motion-<x>-duration-reduced`, ghép với `--core-motion-duration-<x>` | `--core-duration-*` | Không phát trong khối; là giá trị của token ghép |
| Thời lượng | `--core-motion-duration-<vai>` | `--core-duration-*` | Giá trị của anh em nếu bảng có; không thì giá trị của `--core-motion-duration-instant` (chính token này không phát) |
| Bước lần lượt | `--core-motion-stagger-<vai>` | `--core-duration-*` | Giá trị của `--core-motion-duration-instant` |
| Độ phóng | `--core-motion-scale-<vai>` | `--core-scale-*` | `--core-scale-100` |
| Khoảng trượt | `--core-motion-distance-<vai>` | `--core-space-*` | `--core-space-0` |
| Đường cong | `--core-motion-ease-<vai>` | `--core-ease-*` | Đường cong nảy — `cubic-bezier` có `y1` hay `y2` ngoài đoạn 0–1 — lấy giá trị của `--core-motion-ease-standard`; đường cong khác không phát |
| Chờ | `--core-motion-delay-<vai>` | `--core-duration-*` | Không phát — chờ không phải chuyển động |

- Khoảng trượt là độ lớn, không dấu; chiều trượt do §7 nói, CSS component đặt dấu.
- Mỗi vai một giá trị cuối; không token hệ số, không `calc()` trong bảng. Giá trị mức Rõ bằng giá trị mức Vừa nhân 1,4 là cách tính lúc chép; cột *vai* ghi giá trị mức Vừa — bậc đầu của thang giảm ở §9.2 đọc từ đó.
- Thêm vai: thêm hàng thời lượng và các loại vai dùng; vai có chiều vào, ra thì thêm anh em `-duration-reduced` (§7 *Giảm chuyển động*).

Đối chiếu bản xem trước: script so từng hàng `đã duyệt` với giá trị gốc ở style.css (bản sửa 2026-11-13 15:48) — không sai lệch ([ADR-0143](../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md): bản xem trước chỉ còn là đầu vào một lần).

### 12.2 Nguyên thuỷ

<!-- token:nguyen-thuy:bat-dau -->
| tên | giá trị | ghi chú |
| --- | --- | --- |
| `--core-color-neutral-0` | `#ffffff` | trắng |
| `--core-color-neutral-1000` | `#000000` | đen |
| `--core-color-transparent` | `transparent` |  |
| `--core-color-pastel-background-light` | `#f0f7e0` | Background — sáng; nền trang; bộ C xanh rêu (ADR-0176, người dùng duyệt 2026-12-02) |
| `--core-color-pastel-background-dark` | `#121c0b` | Background — tối |
| `--core-color-pastel-surface-light` | `#fafdf0` | Surface — sáng |
| `--core-color-pastel-surface-dark` | `#1d2a13` | Surface — tối |
| `--core-color-pastel-primary-light` | `#478413` | Primary — sáng: vòng focus, đồ hoạ, gốc các nền nhạt chủ đạo; điều chỉnh tương phản 2026-12-02: bộ C `#468212` → `#478413` (vòng focus trên bề mặt đảo ≥ 3 ở theme sáng, §12.6) |
| `--core-color-pastel-primary-dark` | `#97da2e` | Primary — tối |
| `--core-color-pastel-primary-strong` | `#468212` | nền mang chữ trắng — chỉ theme sáng: nút chính, mục menu đang chọn, segmented đang chọn, trang hiện tại (vai tách, người dùng chốt 2026-11-23); bộ C: giá trị gốc của Primary, `primary-light` sáng hơn một bậc (ADR-0176 qđ 4.3) |
| `--core-color-pastel-blue-light` | `#8bb9f5` | Blue — sáng |
| `--core-color-pastel-blue-dark` | `#60a5fa` | Blue — tối |
| `--core-color-pastel-green-light` | `#6fe3bf` | Green — sáng; tông thành công lục ngọc, lệch sắc khỏi màu chủ đạo (ADR-0176 qđ 4.4) |
| `--core-color-pastel-green-dark` | `#3fe0b0` | Green — tối |
| `--core-color-pastel-orange-light` | `#f5be91` | Orange — sáng |
| `--core-color-pastel-orange-dark` | `#ffad70` | Orange — tối |
| `--core-color-pastel-pink-light` | `#e5a9d0` | Pink — sáng |
| `--core-color-pastel-pink-dark` | `#f09acd` | Pink — tối |
| `--core-color-pastel-text-light` | `#22300f` | Text — sáng |
| `--core-color-pastel-text-dark` | `#eef6e0` | Text — tối |
| `--core-color-pastel-night` | `#0a1105` | đầu dải dọc của thanh bên — tối |
| `--core-color-pastel-sidebar-top` | `#2e5410` | thanh bên, đầu dải dọc — sáng |
| `--core-color-pastel-sidebar-bottom` | `#3a6a12` | thanh bên, cuối dải dọc — sáng |
| `--core-color-pastel-sidebar-glow-1` | `#497824` | thanh bên, ánh sáng mép phải phần trên — sáng; điều chỉnh tương phản 2026-12-02: bộ C `#4d7e27` → `#497824` (chữ mục thanh bên khi rê ≥ 4.5, §12.6) |
| `--core-color-pastel-sidebar-glow-4` | `#437e16` | thanh bên, quầng giữa nửa dưới — sáng; điều chỉnh tương phản 2026-12-02: bộ C `#478418` → `#437e16` (chữ mục thanh bên khi rê ≥ 4.5, §12.6) |
| `--core-color-pastel-sidebar-text` | `#f7fcee` | chữ trên thanh bên — sáng |
| `--core-color-pastel-sidebar-icon` | `#dcf0b8` | icon trên thanh bên — sáng |
| `--core-color-pastel-sidebar-text-subtle` | `#c9e4a0` | chữ phụ trên thanh bên — sáng |
| `--core-color-pastel-sidebar-selected-end` | `#448010` | cuối dải ngang của mục thanh bên đang chọn — sáng; chữ trắng ≥ 4.5 trên cả dải (§12.6) |
| `--core-color-pastel-orb-center` | `#d0f0a8` | khối tròn trang trí, lõi — sáng |
| `--core-color-pastel-orb` | `#c0eb90` | khối tròn trang trí, thân — sáng |
| `--core-color-pastel-orb-rim` | `#dcf6bc` | khối tròn trang trí, mép — sáng |
| `--core-color-pastel-orb-halo` | `#c8ee9c` | quầng quanh khối tròn — sáng; độ trong ở tầng ngữ nghĩa |
| `--core-color-pastel-orb-back` | `#f0eca4` | khối sau khối tròn — sáng |
| `--core-color-pastel-corner` | `#bce896` | quầng góc phải dưới, lõi — sáng |
| `--core-color-pastel-corner-mid` | `#c8eaa8` | quầng góc phải dưới, giữa — sáng |
| `--core-color-pastel-corner-end` | `#cce8b4` | quầng góc phải dưới, mép — sáng |
| `--core-color-pastel-low` | `#d2f0b8` | quầng góc trái dưới — sáng |
| `--core-color-pastel-stat-brand` | `#f0f2d9` | thẻ số liệu tông `brand`, đầu dải nền — sáng |
| `--core-color-pastel-stat-brand-end` | `#e2e6bd` | thẻ số liệu tông `brand`, cuối dải nền — sáng |
| `--core-color-pastel-stat-icon-brand` | `#c3cc6c` | ô icon tông `brand`, đầu dải — sáng |
| `--core-color-pastel-stat-icon-brand-end` | `#97a53b` | ô icon tông `brand`, cuối dải — sáng |
| `--core-color-pastel-stat-cat-1` | `#bdd5fe` | thẻ số liệu tông `cat-1`, đầu dải nền — sáng; đo từ ảnh mẫu |
| `--core-color-pastel-stat-cat-1-end` | `#cde2fd` | thẻ số liệu tông `cat-1`, cuối dải nền — sáng; đo từ ảnh mẫu |
| `--core-color-pastel-stat-icon-cat-1` | `#98abfe` | ô icon tông `cat-1`, đầu dải — sáng; đo từ ảnh mẫu |
| `--core-color-pastel-stat-icon-cat-1-end` | `#59a3fe` | ô icon tông `cat-1`, cuối dải — sáng; đo từ ảnh mẫu |
| `--core-color-pastel-stat-cat-3` | `#d4f1e7` | thẻ số liệu tông `cat-3`, đầu dải nền — sáng; sắc Green của bộ C |
| `--core-color-pastel-stat-cat-3-end` | `#bfe8d9` | thẻ số liệu tông `cat-3`, cuối dải nền — sáng |
| `--core-color-pastel-stat-icon-cat-3` | `#6bd6b2` | ô icon tông `cat-3`, đầu dải — sáng |
| `--core-color-pastel-stat-icon-cat-3-end` | `#36bf90` | ô icon tông `cat-3`, cuối dải — sáng |
| `--core-color-pastel-stat-cat-4` | `#f3e2d3` | thẻ số liệu tông `cat-4`, đầu dải nền — sáng; đo từ ảnh mẫu |
| `--core-color-pastel-stat-cat-4-end` | `#f4cdc5` | thẻ số liệu tông `cat-4`, cuối dải nền — sáng; đo từ ảnh mẫu |
| `--core-color-pastel-stat-icon-cat-4` | `#fdcc90` | ô icon tông `cat-4`, đầu dải — sáng; đo từ ảnh mẫu |
| `--core-color-pastel-stat-icon-cat-4-end` | `#fca393` | ô icon tông `cat-4`, cuối dải — sáng; đo từ ảnh mẫu |
| `--core-color-pastel-stat-accent` | `#f6daeb` | thẻ số liệu tông `accent`, đầu dải nền — sáng; dựng 2026-11-23 cho đậm ngang bốn tông đo (người dùng chốt): độ sáng, độ đậm OKLCH trung bình của bốn tông đo ở cùng điểm dừng, sắc của tông (Pink; `cat-5` dùng chung bốn giá trị này) |
| `--core-color-pastel-stat-accent-end` | `#f3cce4` | thẻ số liệu tông `accent`, cuối dải nền — sáng |
| `--core-color-pastel-stat-icon-accent` | `#f19dd5` | ô icon tông `accent`, đầu dải — sáng |
| `--core-color-pastel-stat-icon-accent-end` | `#e684c7` | ô icon tông `accent`, cuối dải — sáng |
| `--core-color-pastel-stat-cat-2` | `#c8eaf5` | thẻ số liệu tông `cat-2`, đầu dải nền — sáng; dựng 2026-11-23 cho đậm ngang bốn tông đo (người dùng chốt): độ sáng, độ đậm OKLCH trung bình của bốn tông đo ở cùng điểm dừng, sắc của tông (sắc của Blue trộn Green) |
| `--core-color-pastel-stat-cat-2-end` | `#b2e2f2` | thẻ số liệu tông `cat-2`, cuối dải nền — sáng |
| `--core-color-pastel-stat-icon-cat-2` | `#4dcef2` | ô icon tông `cat-2`, đầu dải — sáng |
| `--core-color-pastel-stat-icon-cat-2-end` | `#05bee4` | ô icon tông `cat-2`, cuối dải — sáng |
| `--core-color-pastel-stat-cat-6` | `#eaf1dc` | thẻ số liệu tông `cat-6`, đầu dải nền — sáng; sắc Primary của bộ C |
| `--core-color-pastel-stat-cat-6-end` | `#d9e7c4` | thẻ số liệu tông `cat-6`, cuối dải nền — sáng |
| `--core-color-pastel-stat-icon-cat-6` | `#a9cb77` | ô icon tông `cat-6`, đầu dải — sáng |
| `--core-color-pastel-stat-icon-cat-6-end` | `#7ba444` | ô icon tông `cat-6`, cuối dải — sáng |
| `--core-color-pastel-stat-danger` | `#fcdad5` | thẻ số liệu tông `danger`, đầu dải nền — sáng; dựng 2026-11-23 cho đậm ngang bốn tông đo (người dùng chốt): độ sáng, độ đậm OKLCH trung bình của bốn tông đo ở cùng điểm dừng, sắc của tông (sắc đỏ nguy hiểm hiện có) |
| `--core-color-pastel-stat-danger-end` | `#fbccc6` | thẻ số liệu tông `danger`, cuối dải nền — sáng |
| `--core-color-pastel-stat-icon-danger` | `#ff9e93` | ô icon tông `danger`, đầu dải — sáng |
| `--core-color-pastel-stat-icon-danger-end` | `#f88478` | ô icon tông `danger`, cuối dải — sáng |
| `--core-color-red-400` | `#ff9999` | điều chỉnh tương phản — trước `#ff6b6b` (nút nguy hiểm nền nhạt trên lớp nổi tối); bảng màu khách không có đỏ, giữ đỏ hiện có (ADR-0170) |
| `--core-color-red-700` | `#ba0012` | điều chỉnh tương phản — bản xem trước #d70015, sau đó `#d60015` (nút nguy hiểm nền nhạt rê chuột trên nền trang) |
| `--core-color-red-400-a18` | `rgba(255, 107, 107, 0.18)` |  |
| `--core-color-red-400-a26` | `rgba(255, 107, 107, 0.26)` |  |
| `--core-color-red-700-a10` | `rgba(215, 0, 21, 0.10)` |  |
| `--core-color-red-700-a16` | `rgba(215, 0, 21, 0.16)` |  |
| `--core-color-neutral-1000-a55` | `rgba(0, 0, 0, 0.55)` |  |
| `--core-color-palette-1-light` | `#168eff` | giữ từ bảng ánh xạ cũ — chưa duyệt |
| `--core-color-palette-2-light` | `#c87b00` | giữ từ bảng ánh xạ cũ — chưa duyệt |
| `--core-color-palette-3-light` | `#75980b` | giữ từ bảng ánh xạ cũ — chưa duyệt |
| `--core-color-palette-4-light` | `#df1278` | giữ từ bảng ánh xạ cũ — chưa duyệt |
| `--core-color-palette-5-light` | `#8b47d7` | giữ từ bảng ánh xạ cũ — chưa duyệt |
| `--core-color-palette-6-light` | `#049f9a` | giữ từ bảng ánh xạ cũ — chưa duyệt |
| `--core-color-palette-7-light` | `#0070f2` | giữ từ bảng ánh xạ cũ — chưa duyệt |
| `--core-color-palette-8-light` | `#cc00dc` | giữ từ bảng ánh xạ cũ — chưa duyệt |
| `--core-color-palette-1-dark` | `#3278be` | giữ từ bảng ánh xạ cũ — chưa duyệt |
| `--core-color-palette-2-dark` | `#f2a634` | giữ từ bảng ánh xạ cũ — chưa duyệt |
| `--core-color-palette-3-dark` | `#b4ce35` | giữ từ bảng ánh xạ cũ — chưa duyệt |
| `--core-color-palette-4-dark` | `#fa4f96` | giữ từ bảng ánh xạ cũ — chưa duyệt |
| `--core-color-palette-5-dark` | `#8b47d7` | giữ từ bảng ánh xạ cũ — chưa duyệt |
| `--core-color-palette-6-dark` | `#049f9a` | giữ từ bảng ánh xạ cũ — chưa duyệt |
| `--core-color-palette-7-dark` | `#0070f2` | giữ từ bảng ánh xạ cũ — chưa duyệt |
| `--core-color-palette-8-dark` | `#f31ded` | giữ từ bảng ánh xạ cũ — chưa duyệt |
| `--core-shadow-xs` | `0 1px 2px rgba(34, 48, 15, 0.1)` | mực Text 10% (bản xem trước Pastel) |
| `--core-shadow-xs-dark` | `0 1px 2px rgba(0, 0, 0, 0.4)` |  |
| `--core-shadow-card` | `0 0 0 1px rgba(255, 255, 255, 0.7), 0 10px 30px rgba(79, 138, 30, 0.12)` | bề mặt thẻ trong mờ: viền sáng mảnh + bóng mềm (bản xem trước mục 14 vẽ viền bằng `inset`; bộ sinh không nhận `inset` — viền 1px vẽ ngoài mép) |
| `--core-shadow-card-dark` | `0 0 0 1px rgba(238, 246, 224, 0.09), 0 10px 30px rgba(0, 0, 0, 0.35)` | như trên — tối |
| `--core-shadow-pop` | `0 14px 36px rgba(34, 48, 15, 0.18), 0 2px 6px rgba(34, 48, 15, 0.08)` | lớp nổi: bóng mềm ngả mực Text (bản xem trước Pastel) |
| `--core-shadow-pop-dark` | `0 0 0 1px rgba(238, 246, 224, 0.12), 0 14px 36px rgba(0, 0, 0, 0.5)` |  |
| `--core-shadow-sidebar-selected` | `0 6px 16px rgba(70, 130, 18, 0.35)` | quầng dưới mục thanh bên đang chọn — sáng (bản xem trước mục 14) |
| `--core-shadow-sidebar-selected-dark` | `0 6px 16px rgba(151, 218, 46, 0.3)` | như trên — tối |
| `--core-shadow-button-hover` | `0 6px 14px rgba(34, 48, 15, 0.24)` | bóng lớp giả khi rê nút — sáng: hình và độ đậm của bản xem trước chuyển động, màu mực Text như bóng Pastel (người dùng chốt 2026-11-26, ADR-0173) |
| `--core-shadow-button-hover-dark` | `0 6px 14px rgba(0, 0, 0, 0.5)` | như trên — tối: đen, độ đậm như lớp bóng mềm của `--core-shadow-pop-dark` |
| `--core-shadow-card-hover` | `0 10px 22px rgba(34, 48, 15, 0.22)` | bóng lớp giả khi rê thẻ bấm được — sáng, cùng cách như trên |
| `--core-shadow-card-hover-dark` | `0 10px 22px rgba(0, 0, 0, 0.5)` | như trên — tối |
| `--core-radius-xs` | `0.375rem` | 6px |
| `--core-radius-sm` | `0.5rem` | 8px |
| `--core-radius-md` | `0.625rem` | 10px |
| `--core-radius-lg` | `0.75rem` | 12px |
| `--core-radius-xl` | `0.875rem` | 14px |
| `--core-radius-2xl` | `1rem` | 16px |
| `--core-radius-full` | `999px` | tròn tối đa — cờ, không phải kích thước |
| `--core-space-0` | `0rem` | khoảng trượt khi giảm chuyển động (§12.1, ADR-0173) |
| `--core-space-0-25` | `0.0625rem` | 1px — độ nổi của nút khi rê (ADR-0173) |
| `--core-space-0-5` | `0.125rem` | 2px |
| `--core-space-1` | `0.25rem` | 4px |
| `--core-space-1-5` | `0.375rem` | 6px |
| `--core-space-2` | `0.5rem` | 8px |
| `--core-space-2-5` | `0.625rem` | 10px |
| `--core-space-3` | `0.75rem` | 12px |
| `--core-space-4` | `1rem` | 16px |
| `--core-space-5` | `1.25rem` | 20px |
| `--core-space-6` | `1.5rem` | 24px |
| `--core-space-8` | `2rem` | 32px |
| `--core-size-11` | `0.6875rem` | 11px |
| `--core-size-14` | `0.875rem` | 14px |
| `--core-size-15` | `0.9375rem` | 15px |
| `--core-size-18` | `1.125rem` | 18px — bán kính làm mờ của bề mặt thẻ trong mờ (bản xem trước mục 14) |
| `--core-size-20` | `1.25rem` | 20px |
| `--core-size-28` | `1.75rem` | 28px |
| `--core-size-32` | `2rem` | 32px |
| `--core-size-42` | `2.625rem` | 42px |
| `--core-size-44` | `2.75rem` | 44px |
| `--core-size-52` | `3.25rem` | 52px — thanh công cụ của lưới (người dùng duyệt bản xem trước 2026-11-23) |
| `--core-size-56` | `3.5rem` | 56px |
| `--core-size-68` | `4.25rem` | 68px — thanh trên có thẻ (người dùng duyệt bản xem trước 2026-11-23) |
| `--core-size-160` | `10rem` | 160px |
| `--core-size-200` | `12.5rem` | 200px |
| `--core-size-212` | `13.25rem` | 212px |
| `--core-size-240` | `15rem` | 240px |
| `--core-size-260` | `16.25rem` | 260px |
| `--core-size-264` | `16.5rem` | 264px |
| `--core-size-320` | `20rem` | 320px |
| `--core-size-380` | `23.75rem` | 380px |
| `--core-size-400` | `25rem` | 400px |
| `--core-size-560` | `35rem` | 560px |
| `--core-size-720` | `45rem` | 720px |
| `--core-size-1280` | `80rem` | 1280px |
| `--core-font-size-11` | `0.6875rem` | 11px |
| `--core-font-size-11-5` | `0.71875rem` | 11.5px |
| `--core-font-size-12` | `0.75rem` | 12px |
| `--core-font-size-12-5` | `0.78125rem` | 12.5px |
| `--core-font-size-13` | `0.8125rem` | 13px |
| `--core-font-size-14` | `0.875rem` | 14px |
| `--core-font-size-16` | `1rem` | 16px |
| `--core-font-size-21` | `1.3125rem` | 21px |
| `--core-font-weight-regular` | `400` |  |
| `--core-font-weight-medium` | `500` |  |
| `--core-font-weight-semibold` | `600` |  |
| `--core-leading-normal` | `1.4` | không đơn vị |
| `--core-tracking-tight` | `-0.01em` |  |
| `--core-font-stack-sans` | `Inter, system-ui, "Segoe UI", sans-serif` |  |
| `--core-font-stack-mono` | `ui-monospace, "JetBrains Mono", Consolas, monospace` |  |
| `--core-border-width-1` | `1px` |  |
| `--core-border-width-1-5` | `1.5px` |  |
| `--core-border-width-2` | `2px` | vòng focus bàn phím (3px → 2px) và quầng mờ ô nhập (2026-11-17) |
| `--core-stroke-1-75` | `1.75` | độ dày nét icon, hệ toạ độ viewBox 24 |
| `--core-opacity-45` | `0.45` |  |
| `--core-opacity-50` | `0.5` |  |
| `--core-opacity-75` | `0.75` |  |
| `--core-opacity-85` | `0.85` |  |
| `--core-scale-85` | `0.85` | phóng khởi đầu của lớp nổi neo, hộp thoại — mức Rõ (ADR-0173) |
| `--core-scale-96` | `0.96` | thu khi nhấn, khi lớp nổi neo, hộp thoại ra (ADR-0173) |
| `--core-scale-98` | `0.98` | từ ADR-0173 không token ngữ nghĩa nào đọc — giữ cho đường lùi về mức Nhẹ |
| `--core-scale-100` | `1` | độ phóng khi giảm chuyển động (§12.1) |
| `--core-scale-140` | `1.4` | hệ số bão hoà phía sau bề mặt thẻ trong mờ (`saturate(140%)`, bản xem trước mục 14) |
| `--core-duration-0` | `0ms` |  |
| `--core-duration-25` | `25ms` | bước lần lượt của hàng lưới — mức Vừa (giảm 2026-11-26) |
| `--core-duration-40` | `40ms` | bước lần lượt — mức Rõ, không nhân 1,4 (ADR-0173) |
| `--core-duration-100` | `100ms` | mờ khi giảm chuyển động (ADR-0173 câu A) |
| `--core-duration-120` | `120ms` |  |
| `--core-duration-150` | `150ms` |  |
| `--core-duration-168` | `168ms` | 120 × 1,4 — mức Rõ (ADR-0173) |
| `--core-duration-180` | `180ms` | mức Vừa — toast ra (giảm 2026-11-26) |
| `--core-duration-200` | `200ms` | mức Vừa — dồn chỗ toast, rê thẻ, mở rộng (giảm 2026-11-26) |
| `--core-duration-210` | `210ms` | 150 × 1,4 |
| `--core-duration-240` | `240ms` | mức Vừa — toast vào (giảm 2026-11-26) |
| `--core-duration-250` | `250ms` | mức Vừa — núm (giảm 2026-11-26) |
| `--core-duration-252` | `252ms` | 180 × 1,4 |
| `--core-duration-280` | `280ms` | 200 × 1,4 |
| `--core-duration-308` | `308ms` | 220 × 1,4 |
| `--core-duration-336` | `336ms` | 240 × 1,4 — từ 2026-11-26 không token nào đọc (toast về mức Vừa); giữ cho đường lùi về mức Rõ |
| `--core-duration-350` | `350ms` | cũng là 250 × 1,4 của mức Rõ |
| `--core-duration-700` | `700ms` |  |
| `--core-duration-1200` | `1200ms` |  |
| `--core-ease-default` | `ease` |  |
| `--core-ease-in-out` | `ease-in-out` |  |
| `--core-ease-linear` | `linear` |  |
| `--core-ease-decelerate` | `cubic-bezier(0.2, 0, 0, 1)` | giảm tốc — nhanh đầu, êm cuối (ADR-0173) |
| `--core-ease-accelerate` | `cubic-bezier(0.4, 0, 1, 1)` | tăng tốc — chậm đầu, dứt cuối; chiều ra |
| `--core-ease-overshoot` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | nảy — vượt 1 ở cuối rồi về; mức Rõ |
| `--core-ease-overshoot-soft` | `cubic-bezier(0.34, 1.3, 0.64, 1)` | nảy nhẹ — mức Vừa (ADR-0173 qđ 9, giảm 2026-11-26) |
| `--core-z-minus-1` | `-1` | dưới nội dung — bậc âm duy nhất của thang |
| `--core-z-0` | `0` |  |
| `--core-z-100` | `100` |  |
| `--core-z-1000` | `1000` |  |
| `--core-z-1100` | `1100` |  |
| `--core-z-1200` | `1200` |  |
| `--core-z-1300` | `1300` |  |
| `--core-z-1400` | `1400` |  |
<!-- token:nguyen-thuy:ket-thuc -->

### 12.3 Ngữ nghĩa

<!-- token:ngu-nghia:bat-dau -->
| tên | sáng | tối | vai |
| --- | --- | --- | --- |
| `--core-color-tint-base` | `--core-color-pastel-primary-light` | `--core-color-pastel-text-dark` | Màu gốc nền — token **nội bộ**: nền lớp thứ hai (nút xám, ô nhập, đường trượt, khối giữ chỗ) trộn nó với Surface — sáng Primary, tối Text (ADR-0170). Component không đọc; không thuộc danh sách công khai · đã duyệt |
| `--core-color-primary-base` | `--core-focus-ring-color` | `--core-focus-ring-color` | Màu chủ đạo gốc — token **nội bộ**, bí danh của vòng focus: nền nhạt chủ đạo, hàng đang chọn, liên kết, viền ô nhập khi focus, icon chủ đạo trộn từ nó. Người dùng chốt 2026-11-23: đồ hoạ và vòng focus dùng Primary (`--core-color-pastel-primary-light` / `-dark`), nền mang chữ trắng dùng `--core-color-bg-primary`. Component không đọc · người dùng chốt |
| `--core-color-bg-canvas` | `--core-color-pastel-background-light` | `--core-color-pastel-background-dark` | Nền trang — màu Background của khách; khối trang trí của `AppShell` vẽ chồng lên (§2, §5.1). Người dùng chốt 2026-11-23 (sáng), bản xem trước đo từ ảnh mẫu bị thay · người dùng chốt |
| `--core-color-bg-surface` | `--core-color-pastel-surface-light` | `--core-color-pastel-surface-dark` | Bề mặt chính: khung bảng, hộp, ô nhập khi focus; nền đặc dự phòng của thẻ kính · đã duyệt |
| `--core-color-bg-surface-raised` | `--core-color-pastel-surface-light` | `mix(--core-color-tint-base 6%, --core-color-pastel-surface-dark)` | Lớp nổi: popover, menu, hộp thoại — sáng cùng Surface, tối sáng hơn bề mặt một nấc · đã duyệt |
| `--core-color-bg-surface-hover` | `mix(--core-color-primary-base 5%, --core-color-pastel-surface-light)` | `mix(--core-color-primary-base 6%, --core-color-pastel-surface-dark)` | Hàng, mục khi rê chuột · đã duyệt |
| `--core-color-bg-surface-raised-hover` | `mix(--core-color-primary-base 5%, --core-color-pastel-surface-light)` | `mix(--core-color-tint-base 14%, --core-color-pastel-surface-dark)` | Mục, hàng **trên lớp nổi** khi rê chuột hay đang tô bằng phím: mục menu, mục danh sách của combobox, ô lịch trong panel — tối sáng hơn nền lớp nổi, sáng cùng giá trị `-bg-surface-hover`; không mang chữ liên kết (§12.6). Người dùng chốt 2026-11-17 · suy ra |
| `--core-color-bg-surface-translucent` | `mix(--core-color-neutral-0 58%, --core-color-transparent)` | `mix(--core-color-pastel-surface-dark 72%, --core-color-transparent)` | Nền trong mờ của **bề mặt thẻ** — chỉ `core-card` thường; khung lưới `DataGrid` nền đặc `-bg-surface` (người dùng chốt 2026-11-23) — kèm `backdrop-filter` đọc `--core-surface-blur`, `--core-surface-saturate`. Thẻ số liệu **không** làm mờ — nền chuyển sắc đặc `-bg-stat-*`. Nền đặc `-bg-surface` dự phòng khi trình duyệt không có `backdrop-filter` hay người dùng xin giảm trong suốt (ADR-0171 quyết định 3); bề mặt không đạt ngân sách thì riêng bề mặt đó lùi về nền đặc (quyết định 5). Bề mặt: quyết định 2; §5.1, §9.2 · đã duyệt |
| `--core-color-bg-header` | `--core-color-transparent` | `--core-color-transparent` | Nền thanh trên — trong suốt, nổi trên nền trang và khối trang trí; phần nằm trên cột thanh bên vẽ cùng nền thanh bên ([`Components/AppShell.md`](./Components/AppShell.md)). ADR-0170 · đã duyệt |
| `--core-color-bg-selected` | `mix(--core-color-primary-base 12%, --core-color-pastel-surface-light)` | `mix(--core-color-primary-base 14%, --core-color-pastel-surface-dark)` | Hàng, thanh công cụ ở chế độ chọn — suy ra từ màu chủ đạo gốc · đã duyệt |
| `--core-color-bg-selected-hover` | `--core-color-bg-selected` | `--core-color-bg-selected` | Hàng đang chọn khi rê chuột — không đổi · suy ra |
| `--core-color-bg-subtle` | `mix(--core-color-tint-base 10%, --core-color-pastel-surface-light)` | `mix(--core-color-tint-base 8%, --core-color-pastel-surface-dark)` | Lớp thứ hai: nút xám, nút trang, vùng phụ trong bề mặt · đã duyệt |
| `--core-color-bg-subtle-hover` | `mix(--core-color-tint-base 16%, --core-color-pastel-surface-light)` | `mix(--core-color-tint-base 14%, --core-color-pastel-surface-dark)` | Lớp thứ hai khi rê chuột · đã duyệt |
| `--core-color-bg-subtle-raised` | `mix(--core-color-tint-base 10%, --core-color-pastel-surface-light)` | `mix(--core-color-tint-base 14%, --core-color-pastel-surface-dark)` | Lớp thứ hai **trên lớp nổi**: nút xám, vòng icon và vùng chi tiết của hộp thoại, vùng phụ trong popover — tối sáng hơn nền lớp nổi, sáng cùng giá trị `-bg-subtle`. Người dùng chốt 2026-11-17 · suy ra |
| `--core-color-bg-subtle-raised-hover` | `mix(--core-color-tint-base 16%, --core-color-pastel-surface-light)` | `mix(--core-color-tint-base 20%, --core-color-pastel-surface-dark)` | Lớp thứ hai trên lớp nổi khi rê chuột, nút bật — sáng cùng giá trị `-bg-subtle-hover` · suy ra |
| `--core-color-bg-muted` | `mix(--core-color-tint-base 10%, --core-color-pastel-surface-light)` | `mix(--core-color-tint-base 8%, --core-color-pastel-surface-dark)` | Nền trung tính — nhãn, đếm trung tính · suy ra |
| `--core-color-bg-placeholder` | `mix(--core-color-tint-base 10%, --core-color-pastel-surface-light)` | `mix(--core-color-tint-base 8%, --core-color-pastel-surface-dark)` | Khối giữ chỗ khi tải (skeleton) · đã duyệt |
| `--core-color-bg-placeholder-raised` | `mix(--core-color-tint-base 10%, --core-color-pastel-surface-light)` | `mix(--core-color-tint-base 14%, --core-color-pastel-surface-dark)` | Khối giữ chỗ khi tải **trên lớp nổi** — tối sáng hơn nền lớp nổi, sáng cùng giá trị `-bg-placeholder`. Người dùng chốt 2026-11-17 · suy ra |
| `--core-color-bg-track` | `mix(--core-color-tint-base 12%, --core-color-pastel-surface-light)` | `mix(--core-color-tint-base 8%, --core-color-pastel-surface-dark)` | Đường trượt của segmented, tab · đã duyệt |
| `--core-color-bg-thumb` | `--core-color-neutral-0` | `mix(--core-color-tint-base 20%, --core-color-pastel-surface-dark)` | Núm tab đang chọn. Segmented đang chọn đọc nền chủ đạo từ ADR-0170 ([`Components/Segmented.md`](./Components/Segmented.md)) · đã duyệt |
| `--core-color-bg-sidebar` | `--core-color-pastel-sidebar-top` | `mix(--core-color-pastel-primary-dark 3%, --core-color-pastel-night)` | Thanh bên — **tối ở cả hai theme** (ADR-0170): đầu dải dọc, cũng là nền đặc dự phòng khi không vẽ chuyển sắc · đã duyệt |
| `--core-color-bg-sidebar-end` | `--core-color-pastel-sidebar-bottom` | `mix(--core-color-pastel-primary-dark 10%, --core-color-pastel-background-dark)` | Thanh bên — cuối dải dọc · đã duyệt |
| `--core-color-bg-sidebar-sheen` | `mix(--core-color-neutral-0 5%, --core-color-transparent)` | `mix(--core-color-neutral-0 4%, --core-color-transparent)` | Thanh bên — vệt sáng chéo · đã duyệt |
| `--core-color-bg-sidebar-glow-1` | `mix(--core-color-pastel-sidebar-glow-1 85%, --core-color-transparent)` | `--core-color-transparent` | Thanh bên — ánh sáng mép phải phần trên; theme tối không có lớp này · đã duyệt |
| `--core-color-bg-sidebar-glow-4` | `mix(--core-color-pastel-sidebar-glow-4 60%, --core-color-transparent)` | `mix(--core-color-pastel-primary-dark 18%, --core-color-transparent)` | Thanh bên — quầng giữa nửa dưới · đã duyệt |
| `--core-color-bg-sidebar-hover` | `mix(--core-color-neutral-0 8%, --core-color-transparent)` | `mix(--core-color-neutral-0 6%, --core-color-transparent)` | Mục thanh bên khi rê chuột — trắng trong mờ trên nền tối · đã duyệt |
| `--core-color-bg-sidebar-footer` | `mix(--core-color-neutral-0 7%, --core-color-transparent)` | `mix(--core-color-neutral-0 7%, --core-color-transparent)` | Khối chân thanh bên (bản quyền, phiên bản) — trong mờ, không `backdrop-filter` · đã duyệt |
| `--core-color-bg-sidebar-selected` | `--core-color-bg-primary` | `mix(--core-color-pastel-primary-dark 82%, --core-color-pastel-primary-strong)` | Mục thanh bên đang chọn — đầu dải ngang; sáng là nền chủ đạo `--core-color-bg-primary`, tối theo bản xem trước (người dùng chốt 2026-11-23, phương án *dải không sáng hơn ngưỡng ở vùng chữ*) · người dùng chốt |
| `--core-color-bg-sidebar-selected-end` | `--core-color-pastel-sidebar-selected-end` | `mix(--core-color-pastel-primary-dark 80%, --core-color-neutral-0)` | Mục thanh bên đang chọn — cuối dải ngang; sáng `--core-color-pastel-sidebar-selected-end`, chữ trắng ≥ 4.5 trên cả dải (§12.6) · người dùng chốt |
| `--core-color-bg-input` | `mix(--core-color-tint-base 10%, --core-color-pastel-surface-light)` | `mix(--core-color-tint-base 8%, --core-color-pastel-surface-dark)` | Ô nhập, select — nghỉ; không kính · đã duyệt |
| `--core-color-bg-input-raised` | `mix(--core-color-tint-base 10%, --core-color-pastel-surface-light)` | `mix(--core-color-tint-base 14%, --core-color-pastel-surface-dark)` | Ô nhập, select **trên lớp nổi** — nghỉ và rê chuột; tối sáng hơn nền lớp nổi, sáng cùng giá trị `-bg-input`; focus vẫn `-bg-input-focus`; không mang chữ liên kết (§12.6). Người dùng chốt 2026-11-17 · suy ra |
| `--core-color-bg-input-hover` | `mix(--core-color-tint-base 10%, --core-color-pastel-surface-light)` | `mix(--core-color-tint-base 8%, --core-color-pastel-surface-dark)` | Ô nhập khi rê chuột — không đổi so với nghỉ · suy ra |
| `--core-color-bg-input-focus` | `--core-color-pastel-surface-light` | `--core-color-pastel-surface-dark` | Ô nhập khi focus — cùng giá trị `-bg-surface` · đã duyệt |
| `--core-color-bg-input-readonly` | `--core-color-transparent` | `--core-color-transparent` | Ô nhập chỉ đọc — trong suốt; ranh giới là viền nét đứt `--core-color-border-input-readonly` (§2). Người dùng chốt hình 2026-11-17 · suy ra |
| `--core-color-bg-primary` | `--core-color-pastel-primary-strong` | `--core-color-pastel-primary-dark` | Nền mang chữ trên màu chủ đạo: nút chính, trang hiện tại, segmented đang chọn, công tắc bật, ô tick đã chọn, số đếm. Sáng đọc `--core-color-pastel-primary-strong`, vai tách khỏi Primary để chữ trắng đạt 4.5 — người dùng chốt 2026-11-23; bộ C: hai vai gần như cùng màu (ADR-0176 qđ 4.3) · người dùng chốt |
| `--core-color-bg-primary-hover` | `mix(--core-color-bg-primary 88%, --core-color-pastel-text-light)` | `mix(--core-color-bg-primary 85%, --core-color-neutral-0)` | Nút chính khi rê chuột — sáng trộn Text, tối trộn trắng (tỉ lệ của bản xem trước) · suy ra |
| `--core-color-bg-primary-subtle` | `mix(--core-color-primary-base 14%, --core-color-transparent)` | `mix(--core-color-primary-base 20%, --core-color-transparent)` | Nền nhạt chủ đạo: nút neutral, avatar thanh trên, mục đang chọn trong flyout · đã duyệt |
| `--core-color-bg-primary-subtle-hover` | `mix(--core-color-primary-base 22%, --core-color-transparent)` | `mix(--core-color-primary-base 28%, --core-color-transparent)` | Nền nhạt chủ đạo khi rê chuột · đã duyệt |
| `--core-color-bg-accent` | `--core-color-pastel-pink-light` | `--core-color-pastel-pink-dark` | Màu nhấn — Pink (ADR-0170 thay đồng): huy hiệu "Mới", số đếm nhấn. Điểm nhấn nhỏ, không tô nền lớn, không mang nghĩa trạng thái (§2) · đã duyệt |
| `--core-color-bg-accent-subtle` | `mix(--core-color-bg-accent 32%, --core-color-transparent)` | `mix(--core-color-bg-accent 18%, --core-color-transparent)` | Nền nhạt nhấn: tag nhấn · đã duyệt |
| `--core-color-bg-danger` | `--core-color-red-700` | `--core-color-red-400` | Nút xác nhận hành động nguy hiểm — nền đặc; bảng màu khách không có đỏ, giữ đỏ hiện có (ADR-0170) · điều chỉnh tương phản |
| `--core-color-bg-danger-subtle` | `--core-color-red-700-a10` | `--core-color-red-400-a18` | Nền nhạt đỏ: nút danger thường · đã duyệt |
| `--core-color-bg-danger-subtle-hover` | `--core-color-red-700-a16` | `--core-color-red-400-a26` | Nền nhạt đỏ khi rê chuột · đã duyệt |
| `--core-color-bg-success-subtle` | `mix(--core-color-pastel-green-light 32%, --core-color-transparent)` | `mix(--core-color-pastel-green-dark 18%, --core-color-transparent)` | Nền nhãn thành công — Green · đã duyệt |
| `--core-color-bg-warning-subtle` | `mix(--core-color-pastel-orange-light 32%, --core-color-transparent)` | `mix(--core-color-pastel-orange-dark 18%, --core-color-transparent)` | Nền nhãn cảnh báo — Orange · đã duyệt |
| `--core-color-bg-info-subtle` | `mix(--core-color-pastel-blue-light 32%, --core-color-transparent)` | `mix(--core-color-pastel-blue-dark 18%, --core-color-transparent)` | Nền nhãn thông tin — Blue; không còn dùng lại nền nhạt chủ đạo (ADR-0170) · đã duyệt |
| `--core-color-bg-inverse` | `--core-color-pastel-text-light` | `--core-color-pastel-text-dark` | Bề mặt đảo: tooltip · đã duyệt |
| `--core-color-bg-overlay` | `mix(--core-color-pastel-text-light 40%, --core-color-transparent)` | `--core-color-neutral-1000-a55` | Lớp che sau hộp thoại — không làm mờ nền · đã duyệt |
| `--core-color-bg-switch-off` | `mix(--core-color-border-ink 24%, --core-color-transparent)` | `mix(--core-color-border-ink 28%, --core-color-transparent)` | Rãnh công tắc tắt · đã duyệt |
| `--core-color-bg-switch-thumb` | `--core-color-neutral-0` | `--core-color-neutral-0` | Núm công tắc · đã duyệt |
| `--core-color-bg-transparent` | `--core-color-transparent` | `--core-color-transparent` | Trong suốt · suy ra |
| `--core-color-bg-deco-orb-center` | `--core-color-pastel-orb-center` | `mix(--core-color-pastel-primary-dark 26%, --core-color-pastel-background-dark)` | Trang trí nền trang — khối tròn, lõi. Chỉ `AppShell` đọc; trang trí, không mang nghĩa (ADR-0170) · đã duyệt |
| `--core-color-bg-deco-orb` | `--core-color-pastel-orb` | `mix(--core-color-pastel-primary-dark 32%, --core-color-pastel-background-dark)` | Trang trí — khối tròn, thân · đã duyệt |
| `--core-color-bg-deco-orb-rim` | `--core-color-pastel-orb-rim` | `mix(--core-color-pastel-primary-dark 14%, --core-color-transparent)` | Trang trí — khối tròn, mép · đã duyệt |
| `--core-color-bg-deco-halo` | `mix(--core-color-pastel-orb-halo 50%, --core-color-transparent)` | `mix(--core-color-pastel-primary-dark 14%, --core-color-transparent)` | Trang trí — quầng quanh khối tròn, trong · đã duyệt |
| `--core-color-bg-deco-halo-end` | `mix(--core-color-pastel-orb-halo 22%, --core-color-transparent)` | `mix(--core-color-pastel-primary-dark 8%, --core-color-transparent)` | Trang trí — quầng quanh khối tròn, ngoài · đã duyệt |
| `--core-color-bg-deco-back` | `--core-color-pastel-orb-back` | `mix(--core-color-pastel-green-dark 26%, --core-color-pastel-background-dark)` | Trang trí — khối sau khối tròn, lõi · đã duyệt |
| `--core-color-bg-deco-back-end` | `mix(--core-color-pastel-orb-back 85%, --core-color-transparent)` | `mix(--core-color-pastel-green-dark 20%, --core-color-transparent)` | Trang trí — khối sau khối tròn, mép · đã duyệt |
| `--core-color-bg-deco-corner` | `--core-color-pastel-corner` | `mix(--core-color-pastel-green-dark 28%, --core-color-pastel-background-dark)` | Trang trí — quầng góc phải dưới, lõi · đã duyệt |
| `--core-color-bg-deco-corner-mid` | `--core-color-pastel-corner-mid` | `mix(--core-color-pastel-primary-dark 24%, --core-color-pastel-background-dark)` | Trang trí — quầng góc phải dưới, giữa · đã duyệt |
| `--core-color-bg-deco-corner-end` | `mix(--core-color-pastel-corner-end 60%, --core-color-transparent)` | `mix(--core-color-pastel-primary-dark 10%, --core-color-transparent)` | Trang trí — quầng góc phải dưới, mép · đã duyệt |
| `--core-color-bg-deco-low` | `mix(--core-color-pastel-low 90%, --core-color-transparent)` | `mix(--core-color-pastel-green-dark 10%, --core-color-transparent)` | Trang trí — quầng góc trái dưới của vùng nội dung · đã duyệt |
| `--core-color-bg-stat-brand` | `--core-color-pastel-stat-brand` | `mix(--core-color-primary-base 10%, --core-color-pastel-surface-dark)` | Thẻ số liệu tông `brand` — đầu dải nền ([`Components/Card.md`](./Components/Card.md)); ADR-0170 · đã duyệt |
| `--core-color-bg-stat-brand-end` | `--core-color-pastel-stat-brand-end` | `mix(--core-color-primary-base 23%, --core-color-pastel-surface-dark)` | Thẻ số liệu tông `brand` — cuối dải nền; tối 26% → 23% để chữ xu hướng xấu đạt 4.5 trên bộ C (2026-12-02) · điều chỉnh tương phản |
| `--core-color-bg-stat-icon-brand` | `--core-color-pastel-stat-icon-brand` | `mix(--core-color-primary-base 70%, --core-color-neutral-0)` | Ô icon tông `brand` — đầu dải · đã duyệt |
| `--core-color-bg-stat-icon-brand-end` | `--core-color-pastel-stat-icon-brand-end` | `--core-color-primary-base` | Ô icon tông `brand` — cuối dải · đã duyệt |
| `--core-color-bg-stat-accent` | `--core-color-pastel-stat-accent` | `mix(--core-color-bg-accent 24%, --core-color-pastel-surface-dark)` | Thẻ số liệu tông `accent` — đầu dải nền; đậm ngang bốn tông đo (người dùng chốt 2026-11-23); tối 24% → 10% như `cat-1` · người dùng chốt |
| `--core-color-bg-stat-accent-end` | `--core-color-pastel-stat-accent-end` | `mix(--core-color-bg-accent 10%, --core-color-pastel-surface-dark)` | Thẻ số liệu tông `accent` — cuối dải nền · người dùng chốt |
| `--core-color-bg-stat-icon-accent` | `--core-color-pastel-stat-icon-accent` | `mix(--core-color-bg-accent 70%, --core-color-neutral-0)` | Ô icon tông `accent` — đầu dải · người dùng chốt |
| `--core-color-bg-stat-icon-accent-end` | `--core-color-pastel-stat-icon-accent-end` | `--core-color-bg-accent` | Ô icon tông `accent` — cuối dải · người dùng chốt |
| `--core-color-bg-stat-cat-1` | `--core-color-pastel-stat-cat-1` | `mix(--core-color-cat-1 24%, --core-color-pastel-surface-dark)` | Thẻ số liệu tông `cat-1` — đầu dải nền · đã duyệt |
| `--core-color-bg-stat-cat-1-end` | `--core-color-pastel-stat-cat-1-end` | `mix(--core-color-cat-1 10%, --core-color-pastel-surface-dark)` | Thẻ số liệu tông `cat-1` — cuối dải nền · đã duyệt |
| `--core-color-bg-stat-icon-cat-1` | `--core-color-pastel-stat-icon-cat-1` | `mix(--core-color-cat-1 70%, --core-color-neutral-0)` | Ô icon tông `cat-1` — đầu dải · đã duyệt |
| `--core-color-bg-stat-icon-cat-1-end` | `--core-color-pastel-stat-icon-cat-1-end` | `--core-color-cat-1` | Ô icon tông `cat-1` — cuối dải · đã duyệt |
| `--core-color-bg-stat-cat-2` | `--core-color-pastel-stat-cat-2` | `mix(--core-color-cat-2 24%, --core-color-pastel-surface-dark)` | Thẻ số liệu tông `cat-2` — đầu dải nền; đậm ngang bốn tông đo (người dùng chốt 2026-11-23); tối 24% → 10% như `cat-1` · người dùng chốt |
| `--core-color-bg-stat-cat-2-end` | `--core-color-pastel-stat-cat-2-end` | `mix(--core-color-cat-2 10%, --core-color-pastel-surface-dark)` | Thẻ số liệu tông `cat-2` — cuối dải nền · người dùng chốt |
| `--core-color-bg-stat-icon-cat-2` | `--core-color-pastel-stat-icon-cat-2` | `mix(--core-color-cat-2 70%, --core-color-neutral-0)` | Ô icon tông `cat-2` — đầu dải · người dùng chốt |
| `--core-color-bg-stat-icon-cat-2-end` | `--core-color-pastel-stat-icon-cat-2-end` | `--core-color-cat-2` | Ô icon tông `cat-2` — cuối dải · người dùng chốt |
| `--core-color-bg-stat-cat-3` | `--core-color-pastel-stat-cat-3` | `mix(--core-color-cat-3 10%, --core-color-pastel-surface-dark)` | Thẻ số liệu tông `cat-3` — đầu dải nền · đã duyệt |
| `--core-color-bg-stat-cat-3-end` | `--core-color-pastel-stat-cat-3-end` | `mix(--core-color-cat-3 24%, --core-color-pastel-surface-dark)` | Thẻ số liệu tông `cat-3` — cuối dải nền · đã duyệt |
| `--core-color-bg-stat-icon-cat-3` | `--core-color-pastel-stat-icon-cat-3` | `mix(--core-color-cat-3 70%, --core-color-neutral-0)` | Ô icon tông `cat-3` — đầu dải · đã duyệt |
| `--core-color-bg-stat-icon-cat-3-end` | `--core-color-pastel-stat-icon-cat-3-end` | `--core-color-cat-3` | Ô icon tông `cat-3` — cuối dải · đã duyệt |
| `--core-color-bg-stat-cat-4` | `--core-color-pastel-stat-cat-4` | `mix(--core-color-cat-4 10%, --core-color-pastel-surface-dark)` | Thẻ số liệu tông `cat-4` — đầu dải nền · đã duyệt |
| `--core-color-bg-stat-cat-4-end` | `--core-color-pastel-stat-cat-4-end` | `mix(--core-color-cat-4 22%, --core-color-pastel-surface-dark)` | Thẻ số liệu tông `cat-4` — cuối dải nền · đã duyệt |
| `--core-color-bg-stat-icon-cat-4` | `--core-color-pastel-stat-icon-cat-4` | `mix(--core-color-cat-4 70%, --core-color-neutral-0)` | Ô icon tông `cat-4` — đầu dải · đã duyệt |
| `--core-color-bg-stat-icon-cat-4-end` | `--core-color-pastel-stat-icon-cat-4-end` | `--core-color-cat-4` | Ô icon tông `cat-4` — cuối dải · đã duyệt |
| `--core-color-bg-stat-cat-5` | `--core-color-pastel-stat-accent` | `mix(--core-color-cat-5 24%, --core-color-pastel-surface-dark)` | Thẻ số liệu tông `cat-5` — đầu dải nền; đậm ngang bốn tông đo (người dùng chốt 2026-11-23); tối 24% → 10% như `cat-1` · người dùng chốt |
| `--core-color-bg-stat-cat-5-end` | `--core-color-pastel-stat-accent-end` | `mix(--core-color-cat-5 10%, --core-color-pastel-surface-dark)` | Thẻ số liệu tông `cat-5` — cuối dải nền · người dùng chốt |
| `--core-color-bg-stat-icon-cat-5` | `--core-color-pastel-stat-icon-accent` | `mix(--core-color-cat-5 70%, --core-color-neutral-0)` | Ô icon tông `cat-5` — đầu dải · người dùng chốt |
| `--core-color-bg-stat-icon-cat-5-end` | `--core-color-pastel-stat-icon-accent-end` | `--core-color-cat-5` | Ô icon tông `cat-5` — cuối dải · người dùng chốt |
| `--core-color-bg-stat-cat-6` | `--core-color-pastel-stat-cat-6` | `mix(--core-color-cat-6 24%, --core-color-pastel-surface-dark)` | Thẻ số liệu tông `cat-6` — đầu dải nền; đậm ngang bốn tông đo (người dùng chốt 2026-11-23); tối 24% → 10% như `cat-1` · người dùng chốt |
| `--core-color-bg-stat-cat-6-end` | `--core-color-pastel-stat-cat-6-end` | `mix(--core-color-cat-6 10%, --core-color-pastel-surface-dark)` | Thẻ số liệu tông `cat-6` — cuối dải nền · người dùng chốt |
| `--core-color-bg-stat-icon-cat-6` | `--core-color-pastel-stat-icon-cat-6` | `mix(--core-color-cat-6 70%, --core-color-neutral-0)` | Ô icon tông `cat-6` — đầu dải · người dùng chốt |
| `--core-color-bg-stat-icon-cat-6-end` | `--core-color-pastel-stat-icon-cat-6-end` | `--core-color-cat-6` | Ô icon tông `cat-6` — cuối dải · người dùng chốt |
| `--core-color-bg-stat-danger` | `--core-color-pastel-stat-danger` | `mix(--core-color-bg-danger 24%, --core-color-pastel-surface-dark)` | Thẻ số liệu tông `danger` — đầu dải nền; đậm ngang bốn tông đo (người dùng chốt 2026-11-23); tối 24% → 10% như `cat-1` · người dùng chốt |
| `--core-color-bg-stat-danger-end` | `--core-color-pastel-stat-danger-end` | `mix(--core-color-bg-danger 10%, --core-color-pastel-surface-dark)` | Thẻ số liệu tông `danger` — cuối dải nền · người dùng chốt |
| `--core-color-bg-stat-icon-danger` | `--core-color-pastel-stat-icon-danger` | `mix(--core-color-bg-danger 70%, --core-color-neutral-0)` | Ô icon tông `danger` — đầu dải · người dùng chốt |
| `--core-color-bg-stat-icon-danger-end` | `--core-color-pastel-stat-icon-danger-end` | `--core-color-bg-danger` | Ô icon tông `danger` — cuối dải · người dùng chốt |
| `--core-color-text-default` | `--core-color-pastel-text-light` | `--core-color-pastel-text-dark` | Chữ chính — màu Text của khách · đã duyệt |
| `--core-color-text-strong` | `--core-color-pastel-text-light` | `--core-color-pastel-text-dark` | Tiêu đề — cùng giá trị chữ chính · suy ra |
| `--core-color-text-subtle` | `mix(--core-color-pastel-text-light 84%, --core-color-pastel-surface-light)` | `mix(--core-color-pastel-text-dark 81%, --core-color-pastel-surface-dark)` | Chữ phụ: tiêu đề cột, mô tả, placeholder — bản xem trước 82% / 76% Text, nhích lên 84% / 81% (người dùng chốt 2026-11-23, luật *sửa chữ, giữ nền*) · điều chỉnh tương phản |
| `--core-color-text-disabled` | `mix(--core-color-pastel-text-light 60%, --core-color-pastel-surface-light)` | `mix(--core-color-pastel-text-dark 60%, --core-color-pastel-surface-dark)` | Chữ vô hiệu đứng riêng (ô lịch ngoài khoảng) — control vô hiệu dùng độ mờ; nhạt hơn chữ phụ, không có ngưỡng (SC 1.4.3 miễn) · suy ra |
| `--core-color-text-label` | `--core-color-text-subtle` | `--core-color-text-subtle` | Nhãn trường — một màu cho mọi nhãn trường: `FormField`, `Switch`, legend của `Checkbox`, `RadioGroup`, nhãn của `Segmented`, `Search`. Mặc định theo đề xuất 2026-11-17, người dùng chưa chốt — §10 câu 9 · suy ra |
| `--core-color-text-link` | `mix(--core-color-primary-base 68%, --core-color-pastel-text-light)` | `--core-color-primary-base` | Liên kết — suy ra từ màu chủ đạo gốc; sáng trộn Text để đạt 4.5 · đã duyệt |
| `--core-color-text-link-hover` | `--core-color-text-link` | `--core-color-text-link` | Liên kết khi rê chuột — gạch chân, không đổi màu · suy ra |
| `--core-color-text-on-primary` | `--core-color-neutral-0` | `--core-color-pastel-background-dark` | Chữ trên nền chủ đạo — sáng trắng, tối chữ tối · đã duyệt |
| `--core-color-text-on-primary-subtle` | `mix(--core-color-primary-base 51%, --core-color-pastel-text-light)` | `mix(--core-color-primary-base 61%, --core-color-neutral-0)` | Chữ chủ đạo trên nền nhạt chủ đạo — bản xem trước 56% / 80% Primary, nhích xuống 51% / 61% để đạt 4.5 cả khi rê và trên bề mặt trong mờ (người dùng chốt 2026-11-23) · điều chỉnh tương phản |
| `--core-color-text-on-accent` | `--core-color-pastel-text-light` | `--core-color-pastel-background-dark` | Chữ trên nền nhấn đặc — chữ tối trên Pink ở cả hai theme (bản xem trước) · đã duyệt |
| `--core-color-text-on-accent-subtle` | `mix(--core-color-bg-accent 49%, --core-color-neutral-1000)` | `mix(--core-color-bg-accent 85%, --core-color-neutral-0)` | Chữ, icon nhấn trên nền nhạt nhấn · đã duyệt |
| `--core-color-text-on-danger` | `--core-color-neutral-0` | `--core-color-pastel-background-dark` | Chữ trên nền nguy hiểm đặc; tối dùng chữ tối như nút chủ đạo · điều chỉnh tương phản |
| `--core-color-text-danger` | `mix(--core-color-red-700 89%, --core-color-neutral-1000)` | `mix(--core-color-red-400 86%, --core-color-neutral-0)` | Chữ nguy hiểm, lỗi — giữ công thức trước ADR-0170 (bản xem trước Pastel dùng cùng công thức) · điều chỉnh tương phản |
| `--core-color-text-success` | `mix(--core-color-pastel-green-light 40%, --core-color-neutral-1000)` | `mix(--core-color-pastel-green-dark 85%, --core-color-neutral-0)` | Chữ thành công — Green trộn đen (sáng), trắng (tối) · đã duyệt |
| `--core-color-text-warning` | `mix(--core-color-pastel-orange-light 46%, --core-color-neutral-1000)` | `mix(--core-color-pastel-orange-dark 85%, --core-color-neutral-0)` | Chữ cảnh báo — Orange · đã duyệt |
| `--core-color-text-info` | `mix(--core-color-pastel-blue-light 50%, --core-color-neutral-1000)` | `mix(--core-color-pastel-blue-dark 72%, --core-color-neutral-0)` | Chữ thông tin — Blue; không còn trùng chữ chủ đạo (ADR-0170) · đã duyệt |
| `--core-color-text-required` | `--core-color-red-700` | `--core-color-red-400` | Dấu bắt buộc · suy ra |
| `--core-color-text-inverse` | `--core-color-neutral-0` | `--core-color-pastel-background-dark` | Chữ trên bề mặt đảo · đã duyệt |
| `--core-color-text-on-sidebar` | `--core-color-pastel-sidebar-text` | `--core-color-pastel-text-dark` | Chữ mục thanh bên, thương hiệu trên phần thanh trên nằm trên cột thanh bên (ADR-0170) · đã duyệt |
| `--core-color-text-on-sidebar-subtle` | `--core-color-pastel-sidebar-text-subtle` | `mix(--core-color-pastel-text-dark 64%, --core-color-pastel-background-dark)` | Chữ phụ trên thanh bên: dòng phụ tên đơn vị của thương hiệu, mũi tên mở nhóm. Khối chân dùng `-text-on-sidebar` (chữ phụ chỉ 2.6 trên khối chân — bản xem trước) · đã duyệt |
| `--core-color-border-ink` | `--core-color-pastel-text-light` | `--core-color-pastel-text-dark` | Mực viền — token **nội bộ**: các viền trung tính dưới đây trộn nó với trong suốt; component không đọc · đã duyệt |
| `--core-color-border-default` | `mix(--core-color-border-ink 12%, --core-color-transparent)` | `mix(--core-color-border-ink 12%, --core-color-transparent)` | Vạch hairline: phân cách, khung · đã duyệt |
| `--core-color-border-subtle` | `mix(--core-color-border-ink 12%, --core-color-transparent)` | `mix(--core-color-border-ink 12%, --core-color-transparent)` | Vạch giữa hàng bảng — cùng giá trị vạch hairline · đã duyệt |
| `--core-color-border-input` | `mix(--core-color-border-ink 22%, --core-color-transparent)` | `mix(--core-color-border-ink 24%, --core-color-transparent)` | Viền ô nhập khi cần viền · đã duyệt |
| `--core-color-border-input-hover` | `mix(--core-color-border-ink 22%, --core-color-transparent)` | `mix(--core-color-border-ink 24%, --core-color-transparent)` | Viền ô nhập khi rê chuột — không đổi · suy ra |
| `--core-color-border-input-readonly` | `mix(--core-color-border-ink 22%, --core-color-transparent)` | `mix(--core-color-border-ink 24%, --core-color-transparent)` | Viền ô nhập chỉ đọc — vẽ **nét đứt**, dày `--core-border-width-default` (§2) · suy ra |
| `--core-color-border-input-focus` | `--core-color-primary-base` | `--core-color-primary-base` | Viền ô nhập khi focus — Primary (đồ hoạ, người dùng chốt 2026-11-23) · người dùng chốt |
| `--core-color-border-input-focus-halo` | `mix(--core-color-primary-base 30%, --core-color-transparent)` | `mix(--core-color-primary-base 35%, --core-color-transparent)` | Quầng mờ quanh ô nhập khi focus — chỉ phụ trợ: chỉ báo focus đạt 1.4.11 là viền `-border-input-focus` ≥ 3:1 (§12.6, §12.7 mục 8). Người dùng chốt 2026-11-17 · suy ra |
| `--core-color-border-strong` | `mix(--core-color-border-ink 36%, --core-color-transparent)` | `mix(--core-color-border-ink 40%, --core-color-transparent)` | Viền ô tick và control cần thấy rõ · đã duyệt |
| `--core-color-border-selected` | `--core-color-primary-base` | `--core-color-primary-base` | Viền mục đang chọn · suy ra |
| `--core-color-border-accent` | `mix(--core-color-bg-accent 40%, --core-color-transparent)` | `mix(--core-color-bg-accent 40%, --core-color-transparent)` | Viền nhấn nhạt — chưa component nào đọc · suy ra |
| `--core-color-border-success` | `--core-color-text-success` | `--core-color-text-success` | Viền trạng thái thành công — cùng màu chữ trạng thái: Green đặc dưới 3:1 trên bề mặt (§12.6) · suy ra |
| `--core-color-border-warning` | `--core-color-text-warning` | `--core-color-text-warning` | Viền trạng thái cảnh báo — như trên · suy ra |
| `--core-color-border-danger` | `--core-color-red-700` | `--core-color-red-400` | Viền trạng thái lỗi · suy ra |
| `--core-color-border-info` | `--core-color-text-info` | `--core-color-text-info` | Viền trạng thái thông tin — Blue; khác viền focus (ADR-0170) · suy ra |
| `--core-color-border-sidebar` | `mix(--core-color-neutral-0 12%, --core-color-transparent)` | `mix(--core-color-pastel-text-dark 10%, --core-color-transparent)` | Vạch trên thanh bên: viền khối chân, vạch nhóm con · đã duyệt |
| `--core-color-icon-default` | `--core-color-text-default` | `--core-color-text-default` | Icon theo chữ chính · suy ra |
| `--core-color-icon-subtle` | `--core-color-text-subtle` | `--core-color-text-subtle` | Icon phụ — cùng màu chữ phụ · suy ra |
| `--core-color-icon-primary` | `--core-color-primary-base` | `--core-color-primary-base` | Icon nhấn mạnh — Primary · suy ra |
| `--core-color-icon-info` | `--core-color-text-info` | `--core-color-text-info` | Icon thông tin · suy ra |
| `--core-color-icon-success` | `--core-color-text-success` | `--core-color-text-success` | Icon thành công · suy ra |
| `--core-color-icon-warning` | `--core-color-text-warning` | `--core-color-text-warning` | Icon cảnh báo · suy ra |
| `--core-color-icon-danger` | `--core-color-red-700` | `--core-color-red-400` | Icon lỗi · suy ra |
| `--core-color-icon-inverse` | `--core-color-text-inverse` | `--core-color-text-inverse` | Icon trên bề mặt đảo · suy ra |
| `--core-color-icon-on-sidebar` | `--core-color-pastel-sidebar-icon` | `mix(--core-color-pastel-text-dark 80%, --core-color-pastel-background-dark)` | Icon mục thanh bên không chọn · đã duyệt |
| `--core-color-icon-on-tone` | `--core-color-neutral-0` | `--core-color-pastel-background-dark` | Icon trên ô màu đặc theo tông — ô icon của thẻ số liệu; icon trang trí (§12.6) · đã duyệt |
| `--core-color-data-1` | `--core-color-palette-1-light` | `--core-color-palette-1-dark` | Màu dữ liệu thứ 1 · giữ cũ |
| `--core-color-data-2` | `--core-color-palette-2-light` | `--core-color-palette-2-dark` | Màu dữ liệu thứ 2 · giữ cũ |
| `--core-color-data-3` | `--core-color-palette-3-light` | `--core-color-palette-3-dark` | Màu dữ liệu thứ 3 · giữ cũ |
| `--core-color-data-4` | `--core-color-palette-4-light` | `--core-color-palette-4-dark` | Màu dữ liệu thứ 4 · giữ cũ |
| `--core-color-data-5` | `--core-color-palette-5-light` | `--core-color-palette-5-dark` | Màu dữ liệu thứ 5 · giữ cũ |
| `--core-color-data-6` | `--core-color-palette-6-light` | `--core-color-palette-6-dark` | Màu dữ liệu thứ 6 · giữ cũ |
| `--core-color-data-7` | `--core-color-palette-7-light` | `--core-color-palette-7-dark` | Màu dữ liệu thứ 7 · giữ cũ |
| `--core-color-data-8` | `--core-color-palette-8-light` | `--core-color-palette-8-dark` | Màu dữ liệu thứ 8 · giữ cũ |
| `--core-color-cat-1` | `--core-color-pastel-blue-light` | `--core-color-pastel-blue-dark` | Phân loại 1 — Blue. Màu đặc **không đứng một mình làm đồ hoạ** (§2; theme sáng dưới 3:1, §12.6). Phân biệt loại, nhóm, người; **không** mang nghĩa trạng thái (§2) · đã duyệt |
| `--core-color-cat-1-subtle` | `mix(--core-color-cat-1 32%, --core-color-transparent)` | `mix(--core-color-cat-1 18%, --core-color-transparent)` | Nền nhạt phân loại 1: tag, avatar · đã duyệt |
| `--core-color-cat-1-text` | `mix(--core-color-cat-1 47%, --core-color-neutral-1000)` | `mix(--core-color-cat-1 67%, --core-color-neutral-0)` | Chữ, icon trên nền nhạt phân loại 1 — tối 69% → 67% để đạt 4.5 trên hàng đang chọn của bộ C (2026-12-02; trước đó 72% → 69%, người dùng chốt 2026-11-23) · điều chỉnh tương phản |
| `--core-color-cat-2` | `mix(--core-color-pastel-blue-light 50%, --core-color-pastel-green-light)` | `mix(--core-color-pastel-blue-dark 50%, --core-color-pastel-green-dark)` | Phân loại 2 — **tạm** trộn Blue với Green, **chờ khách cung cấp màu thứ sáu** (người dùng chốt 2026-11-23) · đã duyệt |
| `--core-color-cat-2-subtle` | `mix(--core-color-cat-2 32%, --core-color-transparent)` | `mix(--core-color-cat-2 18%, --core-color-transparent)` | Nền nhạt phân loại 2 · đã duyệt |
| `--core-color-cat-2-text` | `mix(--core-color-cat-2 47%, --core-color-neutral-1000)` | `mix(--core-color-cat-2 72%, --core-color-neutral-0)` | Chữ, icon trên nền nhạt phân loại 2 · đã duyệt |
| `--core-color-cat-3` | `--core-color-pastel-green-light` | `--core-color-pastel-green-dark` | Phân loại 3 — Green; như `-cat-1` · đã duyệt |
| `--core-color-cat-3-subtle` | `mix(--core-color-cat-3 32%, --core-color-transparent)` | `mix(--core-color-cat-3 18%, --core-color-transparent)` | Nền nhạt phân loại 3 · đã duyệt |
| `--core-color-cat-3-text` | `mix(--core-color-cat-3 47%, --core-color-neutral-1000)` | `mix(--core-color-cat-3 72%, --core-color-neutral-0)` | Chữ, icon trên nền nhạt phân loại 3 · đã duyệt |
| `--core-color-cat-4` | `--core-color-pastel-orange-light` | `--core-color-pastel-orange-dark` | Phân loại 4 — Orange; như `-cat-1` · đã duyệt |
| `--core-color-cat-4-subtle` | `mix(--core-color-cat-4 32%, --core-color-transparent)` | `mix(--core-color-cat-4 18%, --core-color-transparent)` | Nền nhạt phân loại 4 · đã duyệt |
| `--core-color-cat-4-text` | `mix(--core-color-cat-4 47%, --core-color-neutral-1000)` | `mix(--core-color-cat-4 72%, --core-color-neutral-0)` | Chữ, icon trên nền nhạt phân loại 4 · đã duyệt |
| `--core-color-cat-5` | `--core-color-pastel-pink-light` | `--core-color-pastel-pink-dark` | Phân loại 5 — Pink; như `-cat-1` · đã duyệt |
| `--core-color-cat-5-subtle` | `mix(--core-color-cat-5 32%, --core-color-transparent)` | `mix(--core-color-cat-5 18%, --core-color-transparent)` | Nền nhạt phân loại 5 · đã duyệt |
| `--core-color-cat-5-text` | `mix(--core-color-cat-5 47%, --core-color-neutral-1000)` | `mix(--core-color-cat-5 72%, --core-color-neutral-0)` | Chữ, icon trên nền nhạt phân loại 5 · đã duyệt |
| `--core-color-cat-6` | `--core-color-pastel-primary-light` | `--core-color-pastel-primary-dark` | Phân loại 6 — Primary; như `-cat-1` · đã duyệt |
| `--core-color-cat-6-subtle` | `mix(--core-color-cat-6 32%, --core-color-transparent)` | `mix(--core-color-cat-6 18%, --core-color-transparent)` | Nền nhạt phân loại 6 · đã duyệt |
| `--core-color-cat-6-text` | `mix(--core-color-cat-6 47%, --core-color-neutral-1000)` | `mix(--core-color-cat-6 72%, --core-color-neutral-0)` | Chữ, icon trên nền nhạt phân loại 6 · đã duyệt |
| `--core-color-chart-1` | `mix(--core-color-cat-1 66%, --core-color-neutral-1000)` | `mix(--core-color-cat-1 83%, --core-color-neutral-0)` | Màu chuỗi biểu đồ tông `series-1` — đậm hơn `-cat-1`, đạt 3:1 trên nền thẻ ở cả hai theme (số ở `Components/Chart.md` mục *Bảng màu biểu đồ*); không giá trị màu mới, chỉ pha token có sẵn · người dùng chốt 2026-11-27 |
| `--core-color-chart-2` | `mix(--core-color-cat-2 66%, --core-color-neutral-1000)` | `mix(--core-color-cat-2 83%, --core-color-neutral-0)` | Màu chuỗi biểu đồ tông `series-2` — đậm hơn `-cat-2`, đạt 3:1 trên nền thẻ ở cả hai theme (số ở `Components/Chart.md` mục *Bảng màu biểu đồ*); không giá trị màu mới, chỉ pha token có sẵn · người dùng chốt 2026-11-27 |
| `--core-color-chart-3` | `mix(--core-color-cat-3 66%, --core-color-neutral-1000)` | `mix(--core-color-cat-3 83%, --core-color-neutral-0)` | Màu chuỗi biểu đồ tông `series-3` — đậm hơn `-cat-3`, đạt 3:1 trên nền thẻ ở cả hai theme (số ở `Components/Chart.md` mục *Bảng màu biểu đồ*); không giá trị màu mới, chỉ pha token có sẵn · người dùng chốt 2026-11-27 |
| `--core-color-chart-4` | `mix(--core-color-cat-4 66%, --core-color-neutral-1000)` | `mix(--core-color-cat-4 83%, --core-color-neutral-0)` | Màu chuỗi biểu đồ tông `series-4` — đậm hơn `-cat-4`, đạt 3:1 trên nền thẻ ở cả hai theme (số ở `Components/Chart.md` mục *Bảng màu biểu đồ*); không giá trị màu mới, chỉ pha token có sẵn · người dùng chốt 2026-11-27 |
| `--core-color-chart-5` | `mix(--core-color-cat-5 66%, --core-color-neutral-1000)` | `mix(--core-color-cat-5 83%, --core-color-neutral-0)` | Màu chuỗi biểu đồ tông `series-5` — đậm hơn `-cat-5`, đạt 3:1 trên nền thẻ ở cả hai theme (số ở `Components/Chart.md` mục *Bảng màu biểu đồ*); không giá trị màu mới, chỉ pha token có sẵn · người dùng chốt 2026-11-27 |
| `--core-color-chart-6` | `mix(--core-color-cat-6 66%, --core-color-neutral-1000)` | `mix(--core-color-cat-6 83%, --core-color-neutral-0)` | Màu chuỗi biểu đồ tông `series-6` — đậm hơn `-cat-6`, đạt 3:1 trên nền thẻ ở cả hai theme (số ở `Components/Chart.md` mục *Bảng màu biểu đồ*); không giá trị màu mới, chỉ pha token có sẵn · người dùng chốt 2026-11-27 |
| `--core-focus-ring-color` | `--core-color-pastel-primary-light` | `--core-color-pastel-primary-dark` | Vòng focus bàn phím (bóng 2px quanh phần tử, chỉ `:focus-visible`), ≥ 3:1 với nền liền kề — Primary đặc; cũng là gốc của `--core-color-primary-base` (người dùng chốt 2026-11-23) · người dùng chốt |
| `--core-focus-ring-color-inverse` | `--core-color-pastel-primary-light` | — | Vòng focus bàn phím trên bề mặt đảo `--core-color-bg-inverse` — chưa có nơi dùng (`Components/Toast.md` *Cần chốt* 9); một giá trị cho hai theme, ≥ 3:1 với nền đảo ở cả hai (§12.6). Người dùng chốt token 2026-11-17 · suy ra |
| `--core-focus-ring-color-sidebar` | `--core-color-neutral-0` | — | Vòng focus bàn phím **trong thanh bên** và trên phần thanh trên nằm trên cột thanh bên — trắng, ≥ 3:1 trên mọi điểm của thanh bên ở cả hai theme (§12.6). Bản xem trước tối dùng Primary; một giá trị cho hai theme vì bộ sinh chỉ nhận giá trị tối cho `--core-color-*`, `--core-elevation-*`, `--core-focus-ring-color` (§12.1) · đã duyệt |
| `--core-focus-ring-width` | `--core-border-width-2` | — | Độ dày vòng focus bàn phím — 3px → 2px, người dùng chốt 2026-11-17 (§11) · người dùng chốt |
| `--core-focus-halo-width` | `--core-border-width-2` | — | Độ dày quầng mờ quanh ô nhập khi focus (chuột hay phím); không dịch bố cục — người dùng chốt 2026-11-17 (§11) · người dùng chốt |
| `--core-elevation-xs` | `--core-shadow-xs` | `--core-shadow-xs-dark` | Núm segmented, núm tab, núm công tắc · đã duyệt |
| `--core-elevation-card` | `--core-shadow-card` | `--core-shadow-card-dark` | Thẻ, khung bảng: viền sáng mảnh + bóng mềm của bề mặt trong mờ, giữ cả khi lùi về nền đặc (ADR-0171) · đã duyệt |
| `--core-elevation-pop` | `--core-shadow-pop` | `--core-shadow-pop-dark` | Menu, popover, hộp thoại, toast · đã duyệt |
| `--core-elevation-sidebar-selected` | `--core-shadow-sidebar-selected` | `--core-shadow-sidebar-selected-dark` | Quầng dưới mục thanh bên đang chọn — một mục, không phải bóng trên từng hàng (§5.1) · đã duyệt |
| `--core-elevation-button-hover` | `--core-shadow-button-hover` | `--core-shadow-button-hover-dark` | Bóng lớp giả khi rê nút, hiện bằng `opacity` (§7); màu theo bóng Pastel (người dùng chốt 2026-11-26), độ đậm tối suy từ `--core-shadow-pop-dark` · suy ra |
| `--core-elevation-card-hover` | `--core-shadow-card-hover` | `--core-shadow-card-hover-dark` | Bóng lớp giả khi rê thẻ bấm được, hiện bằng `opacity` (§7); như trên · suy ra |
| `--core-surface-blur` | `--core-size-18` | — | Bán kính làm mờ phía sau thẻ trong mờ: `backdrop-filter: blur(…)` — chỉ bề mặt `core-card` **trừ thẻ số liệu** (nhận ra bằng `:has()`, §2); khung `core-data-grid` không — nền đặc (ADR-0171; người dùng chốt 2026-11-23) · đã duyệt |
| `--core-surface-saturate` | `--core-scale-140` | — | Hệ số bão hoà phía sau thẻ trong mờ: `saturate(…)` cùng khai báo `backdrop-filter` (ADR-0171) · đã duyệt |
| `--core-radius-control` | `--core-radius-lg` | — | Ô nhập, select và control khác đọc nó — 12, trước 10 (người dùng chốt 2026-11-23; ADR-0170). Nút, nút trang, segmented là viên thuốc qua token tầng component của chúng, không qua token này · người dùng chốt |
| `--core-radius-container` | `--core-radius-2xl` | — | Thẻ, khung bảng, panel — 16, trước 14 (người dùng chốt 2026-11-23; ADR-0170) · người dùng chốt |
| `--core-radius-dialog` | `--core-radius-2xl` | — | Hộp thoại · đã duyệt |
| `--core-radius-overlay` | `--core-radius-lg` | — | Menu, popover, flyout, toast · đã duyệt |
| `--core-radius-segment` | `--core-radius-md` | — | Đường trượt tab · đã duyệt. Segmented viên thuốc đọc token tầng component riêng `--core-segmented-radius` → `--core-radius-pill` (người dùng chốt 2026-11-23; §5.1) |
| `--core-radius-segment-thumb` | `--core-radius-sm` | — | Núm tab, mục menu, mục danh sách thả · đã duyệt. Núm segmented đọc token tầng component riêng `--core-segmented-thumb-radius` → `--core-radius-pill` (người dùng chốt 2026-11-23; §5.1) |
| `--core-radius-check` | `--core-radius-xs` | — | Ô tick · đã duyệt |
| `--core-radius-tooltip` | `--core-radius-sm` | — | Tooltip · đã duyệt |
| `--core-radius-pill` | `--core-radius-full` | — | Nhãn, công tắc, chip · đã duyệt |
| `--core-border-width-default` | `--core-border-width-1` | — | Vạch hairline · đã duyệt |
| `--core-border-width-control` | `--core-border-width-1-5` | — | Viền ô tick · đã duyệt |
| `--core-font-family-sans` | `--core-font-stack-sans` | — | Họ chữ chính · đã duyệt |
| `--core-font-family-mono` | `--core-font-stack-mono` | — | Họ chữ đơn cách · đã duyệt |
| `--core-typography-heading-lg-size` | `--core-font-size-21` | — | Tiêu đề trang — cỡ · đã duyệt |
| `--core-typography-heading-lg-weight` | `--core-font-weight-semibold` | — | Tiêu đề trang — độ đậm · đã duyệt |
| `--core-typography-heading-md-size` | `--core-font-size-16` | — | Tiêu đề hộp thoại — cỡ · đã duyệt |
| `--core-typography-heading-md-weight` | `--core-font-weight-semibold` | — | Tiêu đề hộp thoại — độ đậm · đã duyệt |
| `--core-typography-heading-sm-size` | `--core-font-size-14` | — | Tiêu đề trạng thái rỗng, tiêu đề nhóm — cỡ · đã duyệt |
| `--core-typography-heading-sm-weight` | `--core-font-weight-semibold` | — | Tiêu đề trạng thái rỗng, tiêu đề nhóm — độ đậm · đã duyệt |
| `--core-typography-heading-xs-size` | `--core-font-size-13` | — | Tiêu đề panel, popover — cỡ · đã duyệt |
| `--core-typography-heading-xs-weight` | `--core-font-weight-semibold` | — | Tiêu đề panel, popover — độ đậm · đã duyệt |
| `--core-typography-body-md-size` | `--core-font-size-13` | — | Chữ thân — chữ nền của ứng dụng — cỡ · đã duyệt |
| `--core-typography-body-md-weight` | `--core-font-weight-regular` | — | Chữ thân — chữ nền của ứng dụng — độ đậm · đã duyệt |
| `--core-typography-body-sm-size` | `--core-font-size-12-5` | — | Chữ thân nhỏ: mô tả trong thanh phân trang, trạng thái rỗng — cỡ · đã duyệt |
| `--core-typography-body-sm-weight` | `--core-font-weight-regular` | — | Chữ thân nhỏ: mô tả trong thanh phân trang, trạng thái rỗng — độ đậm · đã duyệt |
| `--core-typography-caption-size` | `--core-font-size-12` | — | Chú thích, dải chọn — cỡ · đã duyệt |
| `--core-typography-caption-weight` | `--core-font-weight-regular` | — | Chú thích, dải chọn — độ đậm · đã duyệt |
| `--core-typography-caption-sm-size` | `--core-font-size-11` | — | Chú thích nhỏ: chân lưới, ghi chú dưới hàng cài đặt — cỡ · đã duyệt |
| `--core-typography-caption-sm-weight` | `--core-font-weight-regular` | — | Chú thích nhỏ: chân lưới, ghi chú dưới hàng cài đặt — độ đậm · đã duyệt |
| `--core-typography-label-md-size` | `--core-font-size-13` | — | Nhãn nút, mục menu — cỡ · đã duyệt |
| `--core-typography-label-md-weight` | `--core-font-weight-medium` | — | Nhãn nút, mục menu — độ đậm · đã duyệt |
| `--core-typography-label-sm-size` | `--core-font-size-12-5` | — | Nhãn nút nhỏ, tab, tiêu đề cột, nút trang — cỡ · đã duyệt |
| `--core-typography-label-sm-weight` | `--core-font-weight-medium` | — | Nhãn nút nhỏ, tab, tiêu đề cột, nút trang — độ đậm · đã duyệt |
| `--core-typography-label-xs-size` | `--core-font-size-12` | — | Nhãn trường, nhãn trạng thái, chip — cỡ · đã duyệt |
| `--core-typography-label-xs-weight` | `--core-font-weight-medium` | — | Nhãn trường, nhãn trạng thái, chip — độ đậm · đã duyệt |
| `--core-typography-code-size` | `--core-font-size-11-5` | — | Chữ đơn cách — cỡ · đã duyệt |
| `--core-typography-code-weight` | `--core-font-weight-regular` | — | Chữ đơn cách — độ đậm · đã duyệt |
| `--core-typography-leading` | `--core-leading-normal` | — | Chiều cao dòng của mọi vai chữ · đã duyệt |
| `--core-typography-tracking-title` | `--core-tracking-tight` | — | Giãn chữ của tiêu đề trang · đã duyệt |
| `--core-space-gap-xs` | `--core-space-0-5` | — | Khe giữa phần tử cùng nhóm — nhỏ nhất · suy ra |
| `--core-space-gap-sm` | `--core-space-1` | — | Khe giữa phần tử cùng nhóm · suy ra |
| `--core-space-gap-md` | `--core-space-1-5` | — | Khe mặc định giữa phần tử cùng nhóm (nút, chip) · suy ra |
| `--core-space-gap-lg` | `--core-space-2` | — | Khe giữa phần tử cùng nhóm — rộng · suy ra |
| `--core-space-gap-xl` | `--core-space-3` | — | Khe giữa phần tử cùng nhóm — rộng nhất · suy ra |
| `--core-space-inset-xs` | `--core-space-1` | — | Đệm trong — nhỏ nhất · suy ra |
| `--core-space-inset-sm` | `--core-space-1-5` | — | Đệm trong menu · suy ra |
| `--core-space-inset-md` | `--core-space-2` | — | Đệm trong mặc định · suy ra |
| `--core-space-inset-lg` | `--core-space-3` | — | Đệm trong popover, ô bảng, nút · suy ra |
| `--core-space-inset-xl` | `--core-space-4` | — | Đệm trong rộng · suy ra |
| `--core-space-section-sm` | `--core-space-2-5` | — | Khe giữa hai vùng — nhỏ · suy ra |
| `--core-space-section-md` | `--core-space-3` | — | Khe giữa hai vùng · suy ra |
| `--core-space-section-lg` | `--core-space-4` | — | Khe giữa hai vùng — lớn · suy ra |
| `--core-space-section-xl` | `--core-space-5` | — | Khe giữa hai vùng — lớn nhất, đệm hộp thoại · suy ra |
| `--core-size-control-md` | `--core-size-32` | — | Chiều cao nút, ô nhập, select — mặc định · đã duyệt |
| `--core-size-control-sm` | `--core-size-28` | — | Chiều cao control nhỏ · đã duyệt |
| `--core-size-icon-xs` | `--core-size-11` | — | Icon nhỏ nhất (nút gỡ chip) · đã duyệt |
| `--core-size-icon-sm` | `--core-size-14` | — | Icon phân trang, mũi tên select · đã duyệt |
| `--core-size-icon-md` | `--core-size-15` | — | Icon mặc định trong nút, menu, ô tìm · đã duyệt |
| `--core-size-icon-lg` | `--core-size-20` | — | Icon mở đầu hộp thoại · đã duyệt |
| `--core-size-icon-stroke` | `--core-stroke-1-75` | — | Độ dày nét icon · đã duyệt |
| `--core-size-row-md` | `--core-size-32` | — | Chiều cao hàng bảng · đã duyệt |
| `--core-size-row-header` | `--core-size-32` | — | Chiều cao hàng tiêu đề bảng · đã duyệt |
| `--core-size-dialog-sm` | `--core-size-380` | — | Rộng hộp thoại xác nhận · đã duyệt |
| `--core-size-dialog-md` | `--core-size-560` | — | Rộng hộp thoại cỡ vừa · giữ cũ |
| `--core-size-dialog-lg` | `--core-size-720` | — | Rộng hộp thoại cỡ lớn · giữ cũ |
| `--core-size-popover-sm` | `--core-size-264` | — | Rộng popover bộ lọc · đã duyệt |
| `--core-size-popover-md` | `--core-size-400` | — | Rộng popover cỡ vừa · giữ cũ |
| `--core-size-menu-md` | `--core-size-200` | — | Rộng menu thả xuống · đã duyệt |
| `--core-layout-header-height` | `--core-size-68` | — | Cao thanh trên — gồm khe trên và thẻ của thanh ([`Components/AppShell.md`](./Components/AppShell.md) mục *Thẻ thanh đầu*); trước 42 (`--core-size-42`) · người dùng chốt (duyệt bản xem trước 2026-11-23) |
| `--core-layout-sidebar-width` | `--core-size-212` | — | Rộng menu bên khi mở · đã duyệt |
| `--core-layout-sidebar-width-collapsed` | `--core-size-56` | — | Rộng menu bên khi thu hẹp (chỉ icon) · đã duyệt |
| `--core-layout-toolbar-height` | `--core-size-52` | — | Cao thanh công cụ của lưới — cố định ở cả hai chế độ; trước 44 (`--core-size-44`) · người dùng chốt (duyệt bản xem trước 2026-11-23) |
| `--core-layout-toolbar-search-width` | `--core-size-260` | — | Rộng ô tìm trên thanh công cụ (cố định; hẹp thì co theo container query) · đã duyệt |
| `--core-layout-page-padding-inline` | `--core-space-4` | — | Đệm ngang của vùng nội dung · đã duyệt |
| `--core-layout-content-default` | `--core-size-1280` | — | Trần bề rộng nội dung đọc · giữ cũ |
| `--core-layout-content-narrow` | `--core-size-720` | — | Trần bề rộng nội dung hẹp · giữ cũ |
| `--core-layout-gutter-sm` | `--core-space-4` | — | Lề lưới nhỏ · giữ cũ |
| `--core-layout-gutter-md` | `--core-space-6` | — | Lề lưới vừa · giữ cũ |
| `--core-layout-gutter-lg` | `--core-space-8` | — | Lề lưới lớn · giữ cũ |
| `--core-layout-header-search-width` | `--core-size-560` | — | Rộng ô tìm trên thanh trên · giữ cũ |
| `--core-layout-item-min-sm` | `--core-size-160` | — | Bề rộng tối thiểu ô lưới nhỏ · giữ cũ |
| `--core-layout-item-min-md` | `--core-size-240` | — | Bề rộng tối thiểu ô lưới vừa · giữ cũ |
| `--core-layout-item-min-lg` | `--core-size-320` | — | Bề rộng tối thiểu ô lưới lớn · giữ cũ |
| `--core-layout-scroll-region-min` | `--core-size-240` | — | Chiều cao tối thiểu vùng cuộn · giữ cũ |
| `--core-layout-column-min` | `--core-size-56` | — | Bề rộng nhỏ nhất của một cột lưới khi đổi cỡ · suy ra (ADR-0150 quyết định 2) |
| `--core-layout-column-max` | `--core-size-320` | — | Bề rộng lớn nhất của một cột lưới khi đổi cỡ · suy ra (ADR-0150 quyết định 2) |
| `--core-layout-column-step` | `--core-space-4` | — | Bước phím khi đổi cỡ cột lưới · suy ra (ADR-0150 quyết định 2) |
| `--core-motion-duration-instant` | `--core-duration-0` | — | Không chuyển động (giảm chuyển động) · suy ra |
| `--core-motion-duration-fast` | `--core-duration-120` | — | Nhấn nút, nút trang; tooltip. Hộp thoại, mũi tên mở nhóm chuyển sang vai riêng (ADR-0173) · đã duyệt |
| `--core-motion-duration-normal` | `--core-duration-150` | — | Công tắc, mờ thân bảng khi tải. Toast chuyển sang vai riêng (ADR-0173) · đã duyệt |
| `--core-motion-duration-loop` | `--core-duration-700` | — | Vòng quay chỉ báo tải · đã duyệt |
| `--core-motion-loop-duration-reduced` | `--core-duration-1200` | — | Thời lượng một vòng quay của chỉ báo tải khi giảm chuyển động — chậm hơn `-loop`, không đứng yên (§7) · suy ra |
| `--core-motion-duration-pulse` | `--core-duration-1200` | — | Nhịp skeleton · đã duyệt |
| `--core-motion-delay-tooltip` | `--core-duration-350` | — | Chờ trước khi hiện tooltip · đã duyệt |
| `--core-motion-ease-standard` | `--core-ease-default` | — | Đường cong mặc định · đã duyệt |
| `--core-motion-ease-in-out` | `--core-ease-in-out` | — | Nhịp skeleton · đã duyệt |
| `--core-motion-ease-linear` | `--core-ease-linear` | — | Vòng quay · đã duyệt |
| `--core-motion-scale-pressed` | `--core-scale-96` | — | Tỉ lệ thu nhỏ khi nhấn nút, nút trang; trước ADR-0173 `--core-scale-98` · đã duyệt |
| `--core-motion-duration-anchored-enter` | `--core-duration-252` | — | Lớp nổi neo — vào: mờ, phóng, trượt theo phía neo (§7); mức Vừa 180ms · đã duyệt |
| `--core-motion-anchored-enter-duration-reduced` | `--core-duration-100` | — | Lớp nổi neo — vào khi giảm chuyển động, chỉ mờ · đã duyệt |
| `--core-motion-duration-anchored-exit` | `--core-duration-168` | — | Lớp nổi neo — ra: mờ, thu; mức Vừa 120ms · đã duyệt |
| `--core-motion-anchored-exit-duration-reduced` | `--core-duration-100` | — | Lớp nổi neo — ra khi giảm chuyển động · đã duyệt |
| `--core-motion-ease-anchored-enter` | `--core-ease-overshoot` | — | Lớp nổi neo — vào, nảy · đã duyệt |
| `--core-motion-ease-anchored-exit` | `--core-ease-accelerate` | — | Lớp nổi neo — ra · đã duyệt |
| `--core-motion-scale-anchored-enter` | `--core-scale-85` | — | Lớp nổi neo — độ phóng khởi đầu; mức Vừa 0.92 · đã duyệt |
| `--core-motion-scale-anchored-exit` | `--core-scale-96` | — | Lớp nổi neo — độ thu khi ra · đã duyệt |
| `--core-motion-distance-anchored-enter` | `--core-space-1` | — | Lớp nổi neo — khoảng trượt theo phía neo khi vào · đã duyệt |
| `--core-motion-duration-dialog-enter` | `--core-duration-308` | — | Hộp thoại — vào: mờ, phóng từ tâm, trượt lên; mức Vừa 220ms · đã duyệt |
| `--core-motion-dialog-enter-duration-reduced` | `--core-duration-100` | — | Hộp thoại — vào khi giảm chuyển động, chỉ mờ · đã duyệt |
| `--core-motion-duration-dialog-exit` | `--core-duration-210` | — | Hộp thoại — ra: mờ, thu; mức Vừa 150ms · đã duyệt |
| `--core-motion-dialog-exit-duration-reduced` | `--core-duration-100` | — | Hộp thoại — ra khi giảm chuyển động · đã duyệt |
| `--core-motion-ease-dialog-enter` | `--core-ease-overshoot` | — | Hộp thoại — vào, nảy · đã duyệt |
| `--core-motion-ease-dialog-exit` | `--core-ease-accelerate` | — | Hộp thoại — ra · đã duyệt |
| `--core-motion-scale-dialog-enter` | `--core-scale-85` | — | Hộp thoại — độ phóng khởi đầu; mức Vừa 0.9 · đã duyệt |
| `--core-motion-scale-dialog-exit` | `--core-scale-96` | — | Hộp thoại — độ thu khi ra · đã duyệt |
| `--core-motion-distance-dialog-enter` | `--core-space-3` | — | Hộp thoại — khoảng trượt lên khi vào · đã duyệt |
| `--core-motion-duration-backdrop-enter` | `--core-duration-280` | — | Nền che hộp thoại — vào; mức Vừa 200ms · đã duyệt |
| `--core-motion-backdrop-enter-duration-reduced` | `--core-duration-100` | — | Nền che — vào khi giảm chuyển động · đã duyệt |
| `--core-motion-duration-backdrop-exit` | `--core-duration-210` | — | Nền che — ra, cùng nhịp chiều ra của hộp thoại; mức Vừa 150ms · đã duyệt |
| `--core-motion-backdrop-exit-duration-reduced` | `--core-duration-100` | — | Nền che — ra khi giảm chuyển động · đã duyệt |
| `--core-motion-ease-backdrop-enter` | `--core-ease-decelerate` | — | Nền che — vào · đã duyệt |
| `--core-motion-ease-backdrop-exit` | `--core-ease-accelerate` | — | Nền che — ra · đã duyệt |
| `--core-motion-duration-toast-enter` | `--core-duration-240` | — | Toast — vào: mờ, trượt ngang từ phải; giảm về mức Vừa theo đo hiệu năng 2026-11-26 (Rõ 336ms) · người dùng chốt |
| `--core-motion-toast-enter-duration-reduced` | `--core-duration-100` | — | Toast — vào khi giảm chuyển động, chỉ mờ · đã duyệt |
| `--core-motion-duration-toast-exit` | `--core-duration-180` | — | Toast — ra: mờ, trượt sang phải; giảm về mức Vừa theo đo hiệu năng 2026-11-26 (Rõ 252ms) · người dùng chốt |
| `--core-motion-toast-exit-duration-reduced` | `--core-duration-100` | — | Toast — ra khi giảm chuyển động · đã duyệt |
| `--core-motion-duration-toast-shift` | `--core-duration-200` | — | Toast còn lại dồn chỗ (FLIP); giảm về mức Vừa theo đo hiệu năng 2026-11-26 (Rõ 280ms) · người dùng chốt |
| `--core-motion-ease-toast-enter` | `--core-ease-overshoot-soft` | — | Toast — vào, nảy nhẹ của mức Vừa (Rõ `--core-ease-overshoot`) · người dùng chốt |
| `--core-motion-ease-toast-exit` | `--core-ease-accelerate` | — | Toast — ra · đã duyệt |
| `--core-motion-distance-toast` | `--core-space-6` | — | Toast — khoảng trượt ngang khi vào và ra · đã duyệt |
| `--core-motion-duration-button-hover` | `--core-duration-150` | — | Rê nút: nổi lên, nảy về khi nhả, đổi màu, bóng hiện; nút trang, nút trong khung ô nhập chỉ đổi màu; giảm về mức Vừa theo đo hiệu năng 2026-11-26 (Rõ 210ms) · người dùng chốt |
| `--core-motion-ease-button-hover` | `--core-ease-overshoot-soft` | — | Rê nút — `transform` khi nổi lên và khi nhả, nảy nhẹ của mức Vừa (Rõ `--core-ease-overshoot`); màu, bóng đọc `--core-motion-ease-standard` · người dùng chốt |
| `--core-motion-distance-button-hover` | `--core-space-0-25` | — | Rê nút — độ nổi · đã duyệt |
| `--core-motion-duration-card-hover` | `--core-duration-200` | — | Rê thẻ bấm được: nổi lên, bóng hiện; giảm về mức Vừa theo đo hiệu năng 2026-11-26 (Rõ 280ms) · người dùng chốt |
| `--core-motion-ease-card-hover` | `--core-ease-decelerate` | — | Rê thẻ bấm được · đã duyệt |
| `--core-motion-distance-card-hover` | `--core-space-0-5` | — | Rê thẻ bấm được — độ nổi · đã duyệt |
| `--core-motion-duration-item-hover` | `--core-duration-168` | — | Rê mục danh sách — mục menu, mục ô chọn, mục thanh bên — đổi nền, chữ hai chiều; mức Vừa 120ms · đã duyệt |
| `--core-motion-duration-thumb` | `--core-duration-250` | — | Núm `Segmented`, `Tabs` trượt, chữ đổi màu cùng nhịp; giảm về mức Vừa theo đo hiệu năng 2026-11-26 (Rõ 350ms) · người dùng chốt |
| `--core-motion-ease-thumb` | `--core-ease-overshoot-soft` | — | Núm `Segmented`, `Tabs` — nảy nhẹ của mức Vừa (Rõ `--core-ease-overshoot`; người dùng chốt giữ nảy 2026-11-26, ADR-0173 qđ 2) · người dùng chốt |
| `--core-motion-duration-expand` | `--core-duration-0` | — | Mở rộng — `grid-template-rows` của nhóm menu bên **và** vùng *Xem chi tiết* của hộp thoại (một vai, hai chỗ); mũi tên xoay: tức thì — bậc 2 của thang giảm, đo trên màn thật 2026-11-26 (trước: Vừa 200ms, Rõ 280ms) · người dùng chốt |
| `--core-motion-duration-expand-content` | `--core-duration-0` | — | Mở rộng — nội dung của nhóm menu bên **và** vùng *Xem chi tiết* (một vai, hai chỗ): tức thì — bậc 3 *tắt chuyển động*, đo lại trên màn thật 2026-11-26, khung rơi rAF/kết hợp, bật so với nền tắt riêng: 18/25 so với 5/18; 20/29 so với 7/21; 15/22 so với 11/17 — vượt cả ba lần ở bậc 2 (trước: 200ms, Rõ 280ms) · người dùng chốt |
| `--core-motion-ease-expand-content` | `--core-ease-decelerate` | — | Mở rộng — nội dung; không tác dụng khi thời lượng vai là 0, giữ cho đường lùi · đã duyệt |
| `--core-motion-distance-expand-content` | `--core-space-1` | — | Mở rộng — khoảng trượt của nội dung; như trên · đã duyệt |
| `--core-motion-duration-row-enter` | `--core-duration-200` | — | Hàng lưới khi dữ liệu về lần đầu — mờ, trượt lên; giảm về mức Vừa, đo trên màn thật 2026-11-26 (Rõ 280ms) · người dùng chốt |
| `--core-motion-row-enter-duration-reduced` | `--core-duration-100` | — | Hàng lưới — khi giảm chuyển động, chỉ mờ · đã duyệt |
| `--core-motion-ease-row-enter` | `--core-ease-decelerate` | — | Hàng lưới · đã duyệt |
| `--core-motion-distance-row-enter` | `--core-space-1-5` | — | Hàng lưới — khoảng trượt · đã duyệt |
| `--core-motion-stagger-row` | `--core-duration-25` | — | Hàng lưới — bước giữa hai hàng, tối đa mười hàng (§7); giảm về mức Vừa, đo trên màn thật 2026-11-26 (Rõ 40ms) · người dùng chốt |
| `--core-motion-duration-page-enter` | `--core-duration-308` | — | Chuyển trang — chiều vào lúc dựng màn: vùng nội dung trượt, mỗi khối mờ vào; không còn mờ trang (phương án F của ADR-0173, 2026-11-26); mức Vừa 220ms · đã duyệt |
| `--core-motion-page-enter-duration-reduced` | `--core-duration-100` | — | Chuyển trang — khi giảm chuyển động: khối chỉ còn mờ, cùng lúc · đã duyệt |
| `--core-motion-ease-page-block` | `--core-ease-decelerate` | — | Chuyển trang — khối của trang mới · đã duyệt |
| `--core-motion-distance-page-enter` | `--core-space-2` | — | Chuyển trang — khoảng trượt lên của vùng nội dung · đã duyệt |
| `--core-motion-stagger-page-block` | `--core-duration-40` | — | Chuyển trang — bước giữa hai khối, tối đa mười khối (§7); mức Vừa cùng 40ms · đã duyệt |
| `--core-motion-duration-sidebar` | `--core-duration-350` | — | Menu bên thu, mở bằng nút ☰ — chỉ cây menu mới mờ vào; bề rộng đổi một lần, không chuyển tiếp (giảm theo đo hiệu năng 2026-11-26, ADR-0173 qđ 9) · người dùng chốt |
| `--core-motion-duration-skeleton-crossfade` | `--core-duration-280` | — | Skeleton → nội dung, mờ chéo; chỉ mức Rõ có, mức Vừa tức thì · đã duyệt |
| `--core-motion-skeleton-crossfade-duration-reduced` | `--core-duration-100` | — | Skeleton → nội dung khi giảm chuyển động · đã duyệt |
| `--core-motion-duration-chart-enter` | `--core-duration-280` | — | Biểu đồ — vào lần đầu khi dữ liệu về (cột mọc, đường vẽ, lát quét); 280ms ≤ trần 350ms (§7); mức Rõ · người dùng chốt 2026-11-27 |
| `--core-motion-chart-enter-duration-reduced` | `--core-duration-100` | — | Biểu đồ — khi giảm chuyển động, khung chỉ mờ 100ms, canvas không hoạt cảnh · người dùng chốt 2026-11-27 |
| `--core-motion-duration-chart-update` | `--core-duration-200` | — | Biểu đồ — cập nhật khi giá trị đổi cùng cấu trúc (đổi tháng); mức Vừa · người dùng chốt 2026-11-27 |
| `--core-motion-stagger-chart` | `--core-duration-25` | — | Biểu đồ — bước giữa hai nhóm, tối đa mười nhóm (§7): 9 × 25 + 280 = 505ms ≤ 700ms · người dùng chốt 2026-11-27 |
| `--core-motion-ease-chart-enter` | `--core-ease-overshoot-soft` | — | Biểu đồ — đường cong vào, nảy nhẹ như thẻ, toast; thư viện nhận hàm thì nảy đúng token, không thì `backOut` (ADR-0174 qđ 7) · người dùng chốt 2026-11-27 |
| `--core-opacity-disabled` | `--core-opacity-45` | — | Control vô hiệu — cả control mờ · đã duyệt |
| `--core-opacity-pressed` | `--core-opacity-85` | — | Control đang nhấn · đã duyệt |
| `--core-opacity-busy` | `--core-opacity-50` | — | Thân bảng khi đang tải trang kế · đã duyệt |
| `--core-opacity-loading` | `--core-opacity-75` | — | Nút đang tải · đã duyệt |
| `--core-opacity-pulse` | `--core-opacity-45` | — | Đáy nhịp skeleton · đã duyệt |
| `--core-z-behind` | `--core-z-minus-1` | — | Lớp xếp chồng — dưới nội dung: lớp nền trang trí của khung, đặt trong ngữ cảnh xếp chồng riêng của `core-app-shell` nên nằm trên nền đặc của khung, dưới mọi nội dung (core-review FE 2026-11-23, F-05) · suy ra |
| `--core-z-base` | `--core-z-0` | — | Lớp xếp chồng — base · giữ cũ |
| `--core-z-sticky` | `--core-z-100` | — | Lớp xếp chồng — sticky · giữ cũ |
| `--core-z-dropdown` | `--core-z-1000` | — | Lớp xếp chồng — dropdown · giữ cũ |
| `--core-z-overlay` | `--core-z-1100` | — | Lớp xếp chồng — overlay · giữ cũ |
| `--core-z-modal` | `--core-z-1200` | — | Lớp xếp chồng — modal · giữ cũ |
| `--core-z-toast` | `--core-z-1300` | — | Lớp xếp chồng — toast · giữ cũ |
| `--core-z-tooltip` | `--core-z-1400` | — | Lớp xếp chồng — tooltip · giữ cũ |
<!-- token:ngu-nghia:ket-thuc -->

**Công khai cho dự án** (ghi đè bằng tệp ngoài vùng Core — [ADR-0144](../adr/0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) quyết định 5): đúng ba token màu `--core-color-bg-primary`, `--core-color-text-on-primary`, `--core-focus-ring-color` (người dùng chốt 2026-11-13); thang bán kính `--core-radius-*` ngữ nghĩa; `--core-font-family-sans`, `--core-font-family-mono`. Token khác là chi tiết nội bộ — kể cả `--core-color-tint-base`, `--core-color-primary-base`, `--core-color-border-ink`, token nhấn, dải phân loại, trang trí, thanh bên, thẻ số liệu, nền trong mờ. Với bảng Pastel, ghi đè đủ ba token màu công khai thì đổi hết màu chủ đạo; chỉ ghi đè `--core-color-bg-primary` thì chỉ đổi nền mang chữ — nền nhạt, liên kết, viền focus ô nhập, icon chủ đạo đi theo `--core-focus-ring-color` (đoạn dưới; người dùng chốt giữ cách này 2026-11-23).

**Suy ra từ `--core-color-primary-base`** — bí danh nội bộ của `--core-focus-ring-color`, tức Primary `--core-color-pastel-primary-light` / `-dark` (người dùng chốt 2026-11-23: vòng focus và đồ hoạ dùng Primary): `-bg-primary-subtle(-hover)` (trộn với trong suốt), `-text-on-primary-subtle`, `-text-link` (sáng trộn Text, tối bằng chính nó), `-text-link-hover`, `-bg-surface-hover`, `-bg-selected(-hover)`, `-border-input-focus`, `-border-input-focus-halo`, `-border-selected`, `-icon-primary`, thẻ số liệu tông `brand` ở theme tối. **Suy ra từ `--core-color-bg-primary`** (nền mang chữ, `--core-color-pastel-primary-strong` / `-primary-dark`): `-bg-primary-hover` (sáng trộn Text, tối trộn trắng), mục thanh bên đang chọn ở theme sáng. Thông tin không còn suy ra từ màu chủ đạo: `-bg-info-subtle`, `-text-info`, `-border-info`, `-icon-info` là Blue. Phần trăm trộn nằm ở bảng.

**Suy ra từ `--core-color-tint-base`** (sáng Primary, tối Text — ADR-0170): nền lớp thứ hai trộn màu gốc với Surface — `-bg-subtle(-raised)(-hover)`, `-bg-muted`, `-bg-placeholder(-raised)`, `-bg-track`, `-bg-input(-raised)(-hover)`; ở theme tối thêm `-bg-surface-raised`, `-bg-surface-raised-hover`, `-bg-thumb`. Nền trang, bề mặt, ô nhập khi focus là chính Background, Surface của khách. Mọi viền trung tính trộn mực `--core-color-border-ink` (Text) với trong suốt. Không theo màu gốc: `-bg-switch-thumb`, `-bg-inverse` (Text), `-bg-overlay`, các nền trạng thái, thanh bên, trang trí. Token nền lớp thứ hai mới thêm vào bảng thì trộn từ token gốc ngay khi thêm.

**Suy ra từ `--core-color-bg-accent`, `--core-color-bg-danger`** và từ `--core-color-cat-<n>`: nền nhạt (`-subtle`, trộn với trong suốt), chữ trên nền nhạt (`-text-on-accent-subtle`, `-cat-<n>-text`: sáng trộn đen, tối trộn trắng), `-border-accent`; thẻ số liệu tông `accent`, `cat-2`, `cat-5`, `cat-6`, `danger` ở theme tối (nền: tông 24% → 10% trên Surface; ô icon: tông 70% trộn trắng → tông). Thẻ số liệu theme sáng: bốn tông `brand`, `cat-1`, `cat-3`, `cat-4` là số đo từ ảnh mẫu; năm tông còn lại dựng **đậm ngang** bốn tông đo (người dùng chốt 2026-11-23) — mỗi điểm dừng lấy độ sáng, độ đậm OKLCH trung bình của bốn tông đo ở cùng điểm dừng và sắc của chính tông (Pink cho `accent`, `cat-5`; Blue trộn Green cho `cat-2`; Primary cho `cat-6`; đỏ nguy hiểm cho `danger`) — ghi thành nguyên thuỷ `--core-color-pastel-stat-*`. Bộ C xanh rêu (ADR-0176, 2026-12-02) thay giá trị sáng của ba tông `brand`, `cat-3`, `cat-6` theo sắc của bộ; sáu tông còn lại giữ giá trị trên.

**Tám màu của khách → vai** (ADR-0170; bộ C xanh rêu của ADR-0176 giữ cách chia vai, thay giá trị Background, Surface, Primary, Green, Text, thanh bên, trang trí — Blue, Orange, Pink giữ giá trị Pastel): Background → `-bg-canvas`; Surface → `-bg-surface`; Primary → vòng focus, `--core-color-primary-base`, `-cat-6`, gốc nền lớp thứ hai ở sáng; `--core-color-pastel-primary-strong` → `-bg-primary` sáng; Blue → `info`, `-cat-1`; Green → `success`, `-cat-3`; Orange → `warning`, `-cat-4`; Pink → `accent`, `-cat-5`; `-cat-2` tạm trộn Blue với Green; Text → `-text-default`, mực viền, `-bg-inverse`, gốc nền lớp thứ hai ở tối. Nguy hiểm giữ đỏ hiện có.

### 12.4 Tầng component

Quy ước ở §6.5. Số đo cục bộ đọc từ bản xem trước, chưa có bậc ngữ nghĩa — **đầu vào một lần** cho spec component và partial `_token.scss`; sau khi spec của component viết xong, spec là chủ. Các giá trị còn lại của component là `var()` tới §12.3.

| Component | Token (`--core-…`) | Giá trị |
| --- | --- | --- |
| toolbar | `toolbar-padding-inline` · `-padding-block` | `0.625rem` · `0.625rem` — đệm dọc thêm 2026-11-23 (người dùng duyệt bản xem trước): khung `--core-layout-toolbar-height` = đệm + `--core-size-control-md` + đệm; `Components/Toolbar.md` mục *Kích thước* |
| pagination | `pagination-height` | `2.625rem` (tối thiểu) |
| pagination | `pagination-jump-width` | `2.75rem` (bề rộng ô *Tới trang* — riêng, không dùng chung cỡ nút số trang; `Components/Pagination.md` mục *Kích thước*). Nguồn: số đo cục bộ của mã đang chạy — `pagination/_token.scss`, chuỗi `$jump-width: var(--core-pagination-jump-width, 2.75rem);` — không có trong bản xem trước, chưa duyệt bằng mắt; partial giữ số cục bộ dù thang `--core-size-*` có bậc `--core-size-44` cùng giá trị (ghi 2026-11-17) |
| chart | `chart-height` | `20.75rem` (số đo cục bộ từ bản xem trước biểu đồ người dùng đã xem 2026-11-27 — 332px; **một cỡ**, người dùng chốt 2026-11-27 *gần bản xem trước*; `Components/Chart.md` mục *Kích thước*). Các token tầng component khác của `chart` là `var()` tới §12.3, mặc định ở `chart/_token.scss` (§6.5) nên không có hàng ở đây |
| chart | `chart-pie-inner-radius` · `-pie-outer-radius` | `58%` · `86%` (tỉ lệ bán kính trong, ngoài của vòng `pie`; lấy từ mã `src/chart-option.ts`, hằng `PIE_RADIUS`, 2026-11-27; `Components/Chart.md` mục *Token dùng*). Hình học, không theo theme — cùng loại *Hình học* ở §12.1 |
| chart | `chart-area-opacity` | `0.16` (độ trong của vùng dưới đường khi `area`; lấy từ hằng `AREA_OPACITY` ở `src/chart-option.ts`, 2026-11-27; `Components/Chart.md` mục *Token dùng*). Không có bậc `--core-opacity-*` ngữ nghĩa tương ứng |
| toolbar (chip) | `toolbar-chip-height` | `1.5rem` (chip *ở trang khác*) |
| toolbar | `toolbar-search-min-width` | `6.25rem` (sàn bề rộng ô tìm khi thanh hẹp — ô tìm co từ `--core-layout-toolbar-search-width` tới sàn này, không dưới; `Components/Toolbar.md` *Responsive*). Nguồn: số đo cục bộ của mã đang chạy — `toolbar/_token.scss`, chuỗi `$search-min-width: var(--core-toolbar-search-min-width, 6.25rem);` — không có trong bản xem trước, chưa duyệt bằng mắt; thang `--core-size-*` không có bậc 100px nên giữ số cục bộ (ghi 2026-11-17) |
| data-grid | `data-grid-pin-offset` | `2.5rem` (cột ghim thứ hai) |
| data-grid | `data-grid-actions-width` | `4.75rem` (cột hành động) |
| button | `button-padding-inline-sm` | `0.625rem` |
| tag | `tag-height` | `1.25rem` |
| tag (badge) | `badge-dot-size` | `0.5rem` (đường kính chấm khi `dot`; `Components/Tag.md` mục *Kích thước*). Nguồn: số đo cục bộ của mã đang chạy, giữ nguyên giá trị — mặc định của partial trước đó mượn thang đệm (`--core-space-2`, rồi `--core-space-inset-md`, cùng `0.5rem`); thang `--core-size-*` không có bậc 8px nên giữ số cục bộ, không đọc token đệm vì đường kính chấm không phải khoảng đệm (ghi 2026-11-22) |
| filter (chip) | `filter-chip-height` | `1.5rem` |
| switch | `switch-width` · `-height` · `-knob-size` · `-knob-offset` · `-knob-travel` | `2.125rem` · `1.25rem` · `1rem` · `0.125rem` · `0.875rem` |
| checkbox | `checkbox-size` | `1.125rem` |
| radio-group | `radio-group-size` | `1.125rem` (cỡ nút chọn) |
| segmented | `segmented-item-width` · `-padding` | `2.125rem` · `0.125rem` |
| sidenav | `sidenav-item-height` · `-item-height-child` · `-collapsed-item-width` · `-collapsed-item-height` · `-flyout-min-width` · `-child-indent` | `2rem` · `1.875rem` · `2.25rem` · `2.125rem` · `11.875rem` · `1rem` |
| sidenav | `sidenav-badge-dot-size` | `0.5rem` (đường kính chấm thay số đếm khi dải thu hẹp; `Components/AppShell.md` mục *Token dùng*). Nguồn: số đo cục bộ của mã đang chạy, giữ nguyên giá trị — mặc định của partial trước đó mượn token đệm `--core-space-inset-md` (cùng `0.5rem`); cùng lý do với `badge-dot-size` của `tag`: thang `--core-size-*` không có bậc 8px, đường kính chấm không phải khoảng đệm (ghi 2026-11-22) |
| app-shell (dải thu gọn 56px) | `app-shell-brand-mark-size-rail` | → `--core-size-icon-lg` (20px) — ô logo ở dải icon. Nguồn: mã đang chạy, `app-shell/_token.scss`, chuỗi `$brand-mark-size-rail: var(--core-app-shell-brand-mark-size-rail, var(--core-size-icon-lg));`; người dùng chốt hình 2026-11-23 |
| topbar (dải thu gọn 56px) | `topbar-rail-action-size` · `-rail-padding-inline` · `-rail-gap` | → `--core-size-control-sm` (28) · `--core-space-gap-xs` (2) · `--core-space-gap-sm` (4). Cộng ô logo 20: 2 + 28 + 4 + 20 + 2 = 56, đúng `--core-layout-sidebar-width-collapsed`, không dư — liên kết thương hiệu không có đệm ngang ở dải icon, khung sản phẩm đặt bằng `:has()`, không qua token: `src/FE/src/app/platform/shell/shell.component.scss`, chuỗi `.thuong-hieu:has(core-brand[data-compact]) {`. Nguồn: `app-shell/_token.scss`, chuỗi `$topbar-rail-action-size: var(--core-topbar-rail-action-size, var(--core-size-control-sm));` |
| card (thẻ số liệu) | `card-stat-icon-size` | `2.75rem` (44px) — ô icon tròn của thẻ số liệu Pastel; bản xem trước ghi `--core-size-44`, component không đọc nguyên thuỷ, thang ngữ nghĩa chưa có bậc 44 cho vai này. Nguồn: mã đang chạy, `card/_token.scss`, chuỗi `$stat-icon-size: var(--core-card-stat-icon-size, 2.75rem);` |
| menu | `menu-item-height` | `1.875rem` |
| dialog | `dialog-gap` · `-icon-size` | `1.125rem` · `2.75rem` |
| tooltip | `tooltip-padding-block` · `-padding-inline` · `-offset` | `0.3125rem` · `0.625rem` · `0.375rem` |
| skeleton | `skeleton-height` · `-radius` | `0.625rem` · `0.3125rem` |

**Hình học chuyển sắc của bộ Pastel** (ADR-0170, ADR-0171) — số đo của bản xem trước Pastel mục 14, đầu vào một lần cho [`Components/AppShell.md`](./Components/AppShell.md), [`Components/Card.md`](./Components/Card.md): spec quyết số nào thành token tầng component, số nào là hằng của component (như điểm gộp ở §6.3). Màu mỗi điểm dừng là token §12.3; `px` của bản xem trước ÷ 16 = `rem`; phần trăm tính theo hộp vẽ. Lớp ghi từ trên xuống.

| Chỗ | Lớp | Hình | Điểm dừng — token màu @ vị trí |
| --- | --- | --- | --- |
| Nền trang trí của khung — vẽ trên `core-app-shell`, sau thanh trên và vùng nội dung, đứng yên khi nội dung cuộn | 1 khối tròn | `circle at 69.2% 28.5%` | `-bg-deco-orb-center` 0 · `-bg-deco-orb` 2.75rem · `-bg-deco-orb` 5rem · `-bg-deco-orb-rim` 5.375rem · trong suốt 5.875rem |
| | 2 quầng quanh khối tròn | `circle at 69.2% 28.5%` | `-bg-deco-halo` 0 · `-bg-deco-halo-end` 6.875rem · trong suốt 10rem |
| | 3 khối sau | `ellipse 8.25rem 7.5rem at 79.5% 36.7%` | `-bg-deco-back` 0 · `-bg-deco-back-end` 5rem · trong suốt 100% |
| | 4 góc phải dưới | `circle at 98% 103%` | `-bg-deco-corner` 0 · `-bg-deco-corner-mid` 6.875rem · `-bg-deco-corner-end` 10.625rem · trong suốt 15.625rem |
| | 5 góc trái dưới | `circle at 17% 92%` | `-bg-deco-low` 0 · trong suốt 8.75rem |
| | 6 nền | màu đặc | `--core-color-bg-canvas` |
| Thanh bên và phần thanh trên nằm trên cột thanh bên — **một** nền gắn khung nhìn (`background-attachment: fixed`), hộp vẽ cao 100vh, rộng `--core-layout-sidebar-width` (bản xem trước: phần thanh trên ở dải icon vẽ hộp rộng `--core-layout-sidebar-width-collapsed`) | 1 vệt sáng | `linear-gradient(205deg, …)` | trong suốt 22% · `-bg-sidebar-sheen` 32% · trong suốt 46% |
| | 2 ánh mép phải trên | `ellipse 70% 16% at 100% 22%` | `-bg-sidebar-glow-1` 0 · trong suốt 100% |
| | 3 quầng giữa nửa dưới | `ellipse 70% 14% at 64% 66%` | `-bg-sidebar-glow-4` 0 · trong suốt 100% |
| | 4 dải dọc | `linear-gradient(180deg, …)` | `-bg-sidebar` 0% · `-bg-sidebar-end` 100% |
| Mục thanh bên đang chọn | 1 | `linear-gradient(90deg, …)`; bóng `--core-elevation-sidebar-selected` | `-bg-sidebar-selected` 0% · `-bg-sidebar-selected-end` 100% |
| Khối chân thanh bên | 1 | màu đặc trong mờ; viền `--core-border-width-default` màu `-border-sidebar`; bo 0.75rem | `-bg-sidebar-footer` |
| Thẻ số liệu — nền | 1 | `linear-gradient(135deg, …)`; không làm mờ (ADR-0171) | `-bg-stat-<tông>` 0% · `-bg-stat-<tông>-end` 100% |
| Thẻ số liệu — ô icon | 1 | tròn, `--core-card-stat-icon-size` 2.75rem (bảng trên); `linear-gradient(135deg, …)`; icon `--core-color-icon-on-tone` cỡ `--core-size-icon-lg` | `-bg-stat-icon-<tông>` 0% · `-bg-stat-icon-<tông>-end` 100% |
| Bề mặt thẻ trong mờ — `core-card` thường | — | `backdrop-filter: blur(--core-surface-blur) saturate(--core-surface-saturate)`; viền sáng mảnh và bóng ở `--core-elevation-card` | nền `--core-color-bg-surface-translucent` |

Khác bản xem trước, người dùng chấp nhận 2026-11-23: bỏ hai quầng mép phải của thanh bên (bản xem trước: `ellipse 95% 22% at 100% 42%`, `ellipse 75% 44% at 100% 76%`) để chữ trắng đạt; bỏ vệt sáng góc phải trên của nền trang (`#e6eefb`, gần trùng nền trang mới) và dải dọc nền gốc (thay bằng `--core-color-bg-canvas`, chốt 2); theme tối bỏ dải dọc nâng giữa trang và dùng hình học của theme sáng cho khối tròn (bản xem trước tối: thân tới 4.75rem, mờ hết ở 6.125rem); dải dọc thanh bên sáng giữ hai đầu trong tám điểm đo, tối giữ hai đầu trong ba; nền thẻ số liệu giữ hai đầu trong ba điểm đo và một hướng 135deg (bản xem trước: `cat-1` 45deg, `cat-4` 90deg); năm tông không có số đo dựng đậm ngang bốn tông đo (§12.3); một hướng 135° và bỏ bóng màu dưới ô icon — người dùng chốt riêng 2026-11-23; ô icon thẻ số liệu bỏ bóng màu theo tông (`0 6px 14px`, tông 35%) — bộ sinh chỉ phát bóng literal, mỗi tông một token; thẻ số liệu nền đặc thay lớp phủ đục 0.9 / 0.88 trên kính (ADR-0171: thẻ số liệu bỏ làm mờ).

**Vị trí khối trang trí** (người dùng chốt 2026-11-23, luật bố cục §2): khối tròn, quầng, khối sau dời xuống dưới vùng đầu trang, nằm sau dải thẻ; góc phải dưới, góc trái dưới giữ vị trí bản xem trước. Đo ở khổ 1440 × 900, hộp vẽ là cả khung: vùng đầu trang — thanh trên 42px, đệm trên 12px, `PageHeader` 32px — kết thúc ở 86px, dải thẻ bắt đầu khoảng 96px. Quầng bán kính 10rem (160px) nên tâm khối tròn ở 28.5% (256.5px), mép trên quầng 96.5px; khối sau giữ khoảng cách cũ với khối tròn (148px ngang, 74px dọc), tâm 36.7% (330px), mép trên 210px. Bản xem trước: khối tròn và quầng `69.2% 8.8%`, khối sau `79.5% 17%`. Khi vùng nội dung cuộn, chữ đặt thẳng trên nền trang đi qua vùng khối — chồng tạm, người dùng chấp nhận. Khi có dải làm việc (khe `[coreShellBanner]`) vùng đầu trang dịch xuống chừng một hàng: mép quầng (độ trong dưới 0.2) nằm sau tiêu đề — chữ phụ 6.85, liên kết 4.69, nhãn phân loại 4.71, vòng focus 3.20 (sáng), vẫn đạt. 🚧 Các số đo vùng đầu trang trên là của bố cục trước thẻ thanh đầu. Từ 2026-11-23 (§11), từ 600px, tiêu đề trang nằm trong thẻ của thanh trên: vùng đầu trang là chính thanh trên, đáy thẻ ở 68px, khối đầu của trang — hay hàng đường dẫn của màn chi tiết — bắt đầu khoảng 80px (đệm trên `--core-space-section-md` của vùng nội dung — [`Components/AppShell.md`](./Components/AppShell.md) mục *Kích thước*). Mép trên quầng 96.5px vẫn nằm dưới mép trên khối đầu, nên toạ độ khối giữ, không tính lại. Hàng đường dẫn của màn chi tiết là chữ đặt thẳng trên nền trang ở ngay chỗ đó, nhưng đứng sát mép trái vùng nội dung, còn quầng ôm tâm khối ở 69.2% bề ngang khung — chưa đo trên bản dựng xem đường dẫn dài có chạm quầng không. Có dải làm việc thì mép quầng nằm sau dải (nền đặc) hay sau khối đầu của trang; câu *nằm sau tiêu đề* và bốn số đo của nó thôi áp dụng — chưa đo lại trên bản dựng.

### 12.5 Tên token cũ → tên token mới

Tầng tham số Horizon, lớp `core.fiori` và tầng component do công cụ chép sinh **gỡ**; component viết lại theo spec của nó (token tầng component mới ở §12.4 và spec). Tầng ngữ nghĩa: mọi tên có mặt ở §12.3 **giữ tên** — giá trị đổi theo §12.3, kể cả `--core-size-control-md` (36 → 32), `-control-sm` (24 → 28), `--core-size-icon-*`, `--core-layout-sidebar-width`, `--core-radius-*`, `--core-space-*` (đổi giá trị cùng tên), `--core-opacity-disabled`, `--core-motion-duration-*`. Tên đổi hay gỡ:

| Cũ | Mới |
| --- | --- |
| `--core-typography-<vai>` (cả chuỗi `font`) | `--core-typography-<vai>-size` + `-weight` + `--core-typography-leading`; `body-lg`, `display` gỡ |
| `--core-elevation-raised` · `-overlay`, `-modal` · `-input` | `--core-elevation-card` · `--core-elevation-pop` · gỡ |
| `--core-color-bg-primary-pressed`, `-bg-danger-pressed`, `-bg-danger-hover` | gỡ — nhấn = `scale` + `opacity` (§7); nút đặc nguy hiểm khi rê giảm `opacity` ở component |
| `--core-color-bg-busy` | `--core-opacity-busy` |
| `--core-color-border-transparent` | gỡ — dùng `--core-color-bg-transparent` hoặc từ khoá `transparent` |
| `--core-color-indication-*`, `--core-color-illustration-*` | **bỏ** (người dùng chốt 2026-11-13; avatar dùng nền nhạt xanh, trạng thái rỗng không minh hoạ) |
| `--core-focus-ring-offset`, `--core-focus-ring-color-contrast` | gỡ — vòng focus là bóng quanh phần tử |
| `--core-border-width-strong` | gỡ; thêm `--core-border-width-control` |
| `--core-motion-duration-slow`, `--core-motion-ease-enter`, `-ease-exit` | gỡ |
| `--core-size-control-lg`, `--core-size-row-sm`, `--core-size-row-lg` | gỡ (mật độ thoải mái không vào Core) |
| `--core-size-drawer-sm`, `-md`, `-lg` | gỡ (không ngăn kéo — [ADR-0143](../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 13) |
| Nguyên thuỷ NXT cũ | Thay bằng §12.2; tên trùng (`--core-space-1`, `--core-space-2`, `--core-space-0-5`, `--core-duration-0`, `--core-duration-700`) giữ nghĩa, còn lại gỡ |
| `--core-color-border-ink-strong` | gỡ (ADR-0170) — `-border-strong` trộn thẳng `-border-ink` |
| Nguyên thuỷ `--core-color-navy-*`, `-bronze-*`, `-category-*`, `-ink`, `-ink-dark`, `-graphite-*`, `-green-*`, `-amber-*`, `-neutral-50` … `-neutral-975`, `-neutral-1000-a30` | gỡ (ADR-0170) — hết token ngữ nghĩa đọc; giá trị mới ở nhóm `--core-color-pastel-*` |
| (mới, 2026-11-23) | `--core-z-behind`, nguyên thuỷ `--core-z-minus-1` (core-review FE, F-05) |
| (mới, 2026-11-23 — thẻ thanh đầu) | Nguyên thuỷ `--core-size-52`, `--core-size-68`; tên ngữ nghĩa không đổi — `--core-layout-header-height`, `-toolbar-height` chỉ đổi giá trị (§11) |
| (mới, ADR-0170) | `--core-color-primary-base`; `--core-color-bg-sidebar-end`, `-bg-sidebar-sheen`, `-bg-sidebar-glow-1`, `-glow-4` (`-glow-2`, `-glow-3` thêm rồi gỡ cùng ngày), `-bg-sidebar-footer`, `-bg-sidebar-selected(-end)`, `-text-on-sidebar(-subtle)`, `-icon-on-sidebar`, `-border-sidebar`; `--core-focus-ring-color-sidebar`; `--core-elevation-sidebar-selected`; `--core-color-bg-deco-*`; `--core-color-bg-stat-<tông>(-end)`, `-bg-stat-icon-<tông>(-end)`, `-icon-on-tone`; nguyên thuỷ `--core-color-pastel-*`, kể cả `-pastel-sidebar-selected-end` và `-pastel-stat-{accent,cat-2,cat-6,danger}(-end)`, `-pastel-stat-icon-…(-end)` thêm sau trả lời §10 câu 22, 2026-11-23 |
| (gỡ, 2026-11-26) | `--core-motion-expand-content-duration-reduced` — vai `expand-content` tắt chuyển động, không còn nhánh mờ khi giảm chuyển động |
| (gỡ, 2026-11-26) | `--core-motion-duration-page-exit`, `--core-motion-page-exit-duration-reduced` — chuyển trang lùi về phương án F của ADR-0173, không còn mờ trang cũ |
| (mới, ADR-0173, giảm 2026-11-26) | Nguyên thuỷ mức Vừa `--core-duration-25`, `-180`, `-200`, `-240`, `-250`, `--core-ease-overshoot-soft` |
| (mới, ADR-0173) | Token chuyển động theo vai — `--core-motion-{duration,ease,scale,distance,stagger}-<vai>` cùng anh em `--core-motion-<vai>-duration-reduced` cho vai `anchored-*`, `dialog-*`, `backdrop-*`, `toast-*`, `button-hover`, `card-hover`, `item-hover`, `thumb`, `expand(-content)`, `row-*`, `page-*`, `sidebar`, `skeleton-crossfade` (danh sách đủ: §12.3); `--core-elevation-button-hover`, `-card-hover`; nguyên thuỷ `--core-duration-40`, `-100`, `-168`, `-210`, `-252`, `-280`, `-308`, `-336`, `--core-ease-decelerate`, `-accelerate`, `-overshoot`, `--core-scale-85`, `-96`, `-100`, `--core-space-0`, `-0-25`, `--core-shadow-button-hover`, `-card-hover`. Không dùng lại `--core-motion-ease-enter`, `-ease-exit` đã gỡ ở trên: đường cong đặt theo vai |
| (mới, ADR-0171) | `--core-color-bg-surface-translucent` (`-translucent-strong` thêm rồi gỡ cùng ngày, khi khung lưới về nền đặc); nhóm ngữ nghĩa `surface`: `--core-surface-blur`, `--core-surface-saturate`; nguyên thuỷ `--core-size-18`, `--core-scale-140` |
| (mới) | `--core-color-bg-subtle-hover`, `-bg-track`, `-bg-thumb`, `-bg-sidebar`, `-bg-sidebar-hover`, `-bg-primary-subtle(-hover)`, `-bg-danger-subtle-hover`, `-bg-switch-off`, `-bg-switch-thumb`, `-text-on-primary-subtle`; `--core-elevation-xs`; `--core-radius-dialog`, `-segment`, `-segment-thumb`, `-check`, `-tooltip`; `--core-border-width-control`; `--core-size-icon-xs`, `-icon-stroke`, `-row-header`, `-popover-sm`, `-menu-md`; `--core-layout-toolbar-height`; `--core-motion-duration-pulse`, `-delay-tooltip`, `-ease-in-out`, `-scale-pressed`; `--core-opacity-pressed`, `-busy`, `-loading`, `-pulse`; `--core-typography-leading`, `-tracking-title` |

### 12.6 Tương phản

**Tính lại toàn bảng 2026-12-02 trên bộ C xanh rêu** (ADR-0176), bằng script chạy bộ sinh thật lên chính §12.2–§12.3 vào thư mục nháp rồi giải CSS sinh ra — chưa đo trên trình duyệt; bốn chỉnh tương phản cùng ngày ở bảng *Đã chỉnh để đạt* dưới đây. Lượt trước: 2026-11-23 trên bộ màu Pastel (ADR-0170). Cách tính giữ từ các lượt trước (2026-11-13, 2026-11-16, 2026-11-17, 2026-11-19, 2026-11-23): giải bí danh, `mix` và alpha chồng lớp từ chính §12.2–§12.3, theo tỉ lệ độ chói tương đối WCAG 2.2; `mix()` trộn trong sRGB, nhân alpha trước khi nội suy như `color-mix(in srgb, …)` của trình duyệt; màu có alpha trộn trên nền theo lớp (nền ghi từ dưới lên); số làm tròn **xuống** hai chữ số. Ngưỡng: chữ ≥ 4.5, ranh giới control, vòng focus và đồ hoạ mang nghĩa ≥ 3. Các chốt của người dùng 2026-11-23 trên bộ Pastel về cách tính và luật dùng (chữ phụ, chữ chủ đạo trên nền nhạt, thanh bên bỏ hai quầng mép phải, dải mục đang chọn, luật bố cục trang trí — §11) còn hiệu lực. Ba loại nền mới:

- **Trang trí** — mỗi điểm dừng của khối trang trí (`--core-color-bg-deco-*`) chồng lên `--core-color-bg-canvas`. Luật bố cục của §2 không cho chữ, điều khiển đặt thẳng trên khối trang trí; các dòng *trên trang trí* dưới đây ghi để thấy vì sao có luật đó, không phải cặp được dùng.
- **Trong mờ** — `--core-color-bg-surface-translucent` chồng lên phần phía sau đã qua `saturate(140%)` (`--core-surface-saturate`), phía sau là nền trang hay từng điểm dừng trang trí; làm mờ không làm tối điểm đặc rộng hơn bán kính mờ nên lấy chính màu điểm dừng. Chỉ `core-card` thường mang nền trong mờ; khung lưới `DataGrid` nền đặc, các cặp của nó tính trên `surface`.
- **Màu chuỗi biểu đồ** — sáu token `--core-color-chart-1…6` và bốn tông trạng thái, một trung tính trên bề mặt đặc và trên thẻ trong mờ; bảng số ở [`Components/Chart.md`](./Components/Chart.md) mục *Bảng màu biểu đồ* (một nguồn, không chép lại ở đây): mọi tông ≥ 3:1, thấp nhất 3,39 (`chart-3`, theme sáng, thẻ trong mờ). Tính bằng script 2026-12-02 trên bộ C, chưa đo trên trình duyệt.
- **Thanh bên** — dải dọc `--core-color-bg-sidebar` → `-bg-sidebar-end` cộng hai quầng `-bg-sidebar-glow-1`, `-glow-4` và vệt sáng, lấy mẫu từng 2px ngang × 6px dọc trên hộp 212 × 900 theo hình học §12.4; vùng chữ là 40 … 194px tính từ mép trái, cột icon 14 … 34px, mũi tên mở nhóm 150 … 200px.

Tỉ lệ một cặp màu đặc:

```bash
node -e "const L=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};const[a,b]=process.argv.slice(1).map(L);console.log((Math.floor((Math.max(a,b)+.05)/(Math.min(a,b)+.05)*100)/100).toFixed(2))" '#ffffff' '#468212'
```

| Cặp | Token (chữ-hay-viền / nền) | Ngưỡng | Sáng | Tối |
| --- | --- | --- | --- | --- |
| Chữ chính trên bề mặt | `text-default` / `surface` | chữ ≥ 4.5 | 13.60 — đạt | 13.56 — đạt |
| Chữ chính trên nền trang | `text-default` / `canvas` | chữ ≥ 4.5 | 12.74 — đạt | 15.78 — đạt |
| Chữ chính trên hàng đang chọn | `text-default` / `selected` | chữ ≥ 4.5 | 11.72 — đạt | 9.82 — đạt |
| Chữ chính — thấp nhất trên `canvas`, `surface`, `surface-raised`, `surface-hover`, `subtle`, `subtle-hover`, `selected`, `track`, trong mờ | `text-default` / … | chữ ≥ 4.5 | 11.14 — đạt (`subtle-hover`) | 8.93 — đạt (`subtle-hover`) |
| Chữ phụ trên bề mặt · nền trang · ô nhập | `text-subtle` / `surface` · `canvas` · `input` | chữ ≥ 4.5 | 8.25 · 7.73 · 7.29 — đạt | 9.37 · 10.91 · 7.45 — đạt |
| Chữ phụ trên nút ghost rê · hàng rê · đường trượt | `text-subtle` / `subtle-hover` · `surface-hover` · `track` | chữ ≥ 4.5 | 6.76 · 7.76 · 7.11 — đạt | 6.17 · 8.22 · 7.45 — đạt |
| Chữ phụ trên trong mờ — thấp nhất | `text-subtle` / trong mờ | chữ ≥ 4.5 | 7.43 — đạt | 7.90 — đạt |
| Liên kết — thấp nhất trên `surface`, `canvas`, `selected`, `surface-raised`, trong mờ | `text-link` / … | chữ ≥ 4.5 | 5.45 — đạt (`selected`) | 6.43 — đạt (`selected`) |
| Chữ trên nút chính, ô logo thương hiệu · nút chính khi rê | `text-on-primary` / `primary` · `primary-hover` | chữ ≥ 4.5 | 4.70 · 5.34 — đạt | 10.34 · 11.16 — đạt |
| Chữ trên mục thanh bên đang chọn — thấp nhất trên dải | `text-on-primary` / `sidebar-selected` → `-end` | chữ ≥ 4.5 | 4.70 — đạt | 8.81 — đạt |
| Chữ chủ đạo trên nền nhạt chủ đạo · khi rê — thấp nhất trên `surface`, `canvas`, trong mờ | `text-on-primary-subtle` / `… + primary-subtle` · `… + primary-subtle-hover` | chữ ≥ 4.5 | 5.88 · 5.34 — đạt | 5.79 · 4.81 — đạt |
| Chữ đỏ trên bề mặt, nút xám | `text-danger` / `surface`, `subtle` | chữ ≥ 4.5 | 6.87 — đạt | 6.48 — đạt |
| Chữ đỏ trên nền nhạt đỏ — thấp nhất trên `surface`, `surface-raised`, `canvas`, trong mờ · khi rê | `text-danger` / `… + danger-subtle` · `… + danger-subtle-hover` | chữ ≥ 4.5 | 5.85 · 5.23 — đạt | 5.39 · 4.76 — đạt |
| Chữ trên nút xác nhận nguy hiểm đặc | `text-on-danger` / `danger` | chữ ≥ 4.5 | 6.78 — đạt | 8.58 — đạt |
| Nhãn thành công · cảnh báo · thông tin — thấp nhất trên `surface`, `surface-raised`, `canvas`, trong mờ | `text-{success,warning,info}` / `… + {success,warning,info}-subtle` | chữ ≥ 4.5 | 6.10 · 5.15 · 4.97 — đạt | 5.39 · 5.22 · 4.91 — đạt |
| Chữ trên tooltip | `text-inverse` / `inverse` | chữ ≥ 4.5 | 14.02 — đạt | 15.78 — đạt |
| Chữ trên nền nhấn đặc — badge `accent` | `text-on-accent` / `accent` | chữ ≥ 4.5 | 7.28 — đạt | 8.53 — đạt |
| Chữ nhấn trên nền nhạt nhấn — tag `accent`; thấp nhất trên `canvas`, `surface`, `surface-raised`, trong mờ | `text-on-accent-subtle` / `… + accent-subtle` | chữ ≥ 4.5 | 4.99 — đạt | 4.92 — đạt |
| Chữ phân loại trên nền nhạt — tag `cat-<n>`, avatar; thấp nhất trong sáu màu, trên `canvas`, `surface`, `surface-raised`, `surface-hover`, `selected`, trong mờ | `cat-<n>-text` / `… + cat-<n>-subtle` | chữ ≥ 4.5 | 4.71 — đạt (`cat-3` trên `selected`) | 4.55 — đạt (`cat-1` trên `selected`) |
| Chữ chính trên nút xám · nút xám rê, đặt trên lớp nổi | `text-default` / `surface-raised + subtle-raised` · `+ subtle-raised-hover` | chữ ≥ 4.5 | 12.02 · 11.14 — đạt | 8.93 · 7.37 — đạt |
| Chữ phụ trên ô nhập · chữ đỏ trên nút xám, đặt trên lớp nổi | `text-subtle` / `surface-raised + input-raised` · `text-danger` / `surface-raised + subtle-raised` | chữ ≥ 4.5 | 7.29 · 6.87 — đạt | 6.17 · 5.37 — đạt |
| Chữ chính · phụ · đỏ trên mục rê của lớp nổi | `text-default`, `-subtle`, `-danger` / `surface-raised + surface-raised-hover` | chữ ≥ 4.5 | 12.80 · 7.76 · 7.32 — đạt | 8.93 · 6.17 · 5.37 — đạt |
| Chữ trong ô chỉ đọc (nền trong suốt) — thấp nhất trên `surface`, `surface-raised`, `canvas` | `text-default` / `… + input-readonly` | chữ ≥ 4.5 | 12.74 — đạt | 11.45 — đạt |
| Nhãn trường — thấp nhất trên `surface`, `surface-raised`, `canvas` | `text-label` / … | chữ ≥ 4.5 | 7.73 — đạt | 7.92 — đạt |
| Chữ chính trên núm tab | `text-default` / `thumb` | chữ ≥ 4.5 | 14.02 — đạt | 7.37 — đạt |
| Chữ mục thanh bên — thấp nhất trong vùng chữ · khi rê | `text-on-sidebar` / thanh bên · `+ sidebar-hover` | chữ ≥ 4.5 | 5.50 · 4.64 — đạt | 9.33 · 7.83 — đạt |
| Chữ khối chân thanh bên | `text-on-sidebar` / thanh bên đáy `+ sidebar-footer` | chữ ≥ 4.5 | 5.27 — đạt | 10.38 — đạt |
| Chữ phụ thanh bên trên phần thanh trên — dòng phụ tên đơn vị | `text-on-sidebar-subtle` / thanh bên, 68px trên cùng | chữ ≥ 4.5 | 5.97 — đạt | 7.28 — đạt |
| Chữ phụ thanh bên trong thân thanh bên | `text-on-sidebar-subtle` / thanh bên | chữ ≥ 4.5 | 4.12 — **KHÔNG đạt** | 4.17 — **KHÔNG đạt** — vai ở §12.3 không cho chữ ở đây: khối chân dùng `text-on-sidebar` |
| Thẻ số liệu — chữ chính · chữ phụ · chữ xu hướng tốt · xấu; thấp nhất trong chín tông, hai đầu dải nền | `text-strong`, `-subtle`, `-success`, `-danger` / `stat-<tông>`, `stat-<tông>-end` | chữ ≥ 4.5 | 9.42 · 5.71 · 5.21 · 5.38 — đạt | 7.64 · 5.28 · 5.40 · 4.59 — đạt |
| *Trên trang trí (luật bố cục không cho dùng)* — chữ chính · chữ phụ · liên kết · nhãn phân loại · chữ chủ đạo trên nút neutral rê; thấp nhất | … / trang trí | chữ ≥ 4.5 | 10.09 · 6.12 · 4.69 · 4.27 · 4.54 | 7.18 · 4.96 · 4.70 · 3.54 · 3.48 |
| Vòng focus trên bề mặt · nền trang · lớp nổi · trong mờ | `focus-ring-color` / `surface` · `canvas` · `surface-raised` · trong mờ | không phải chữ ≥ 3 | 4.45 · 4.16 · 4.45 · 4.00 — đạt | 8.89 · 10.34 · 7.51 · 7.49 — đạt |
| Vòng focus — thấp nhất trên mọi nền control (`surface`, `canvas`, `surface-raised`, `surface-hover`, `selected`, `input`, `subtle`, `track`, `input-raised`, `subtle-raised`, mục rê lớp nổi, trong mờ) | `focus-ring-color` / … | không phải chữ ≥ 3 | 3.83 — đạt (`selected`) | 5.85 — đạt (`input-raised`) |
| Viền ô nhập khi focus — thấp nhất trên cùng các nền, thêm `input-focus` | `border-input-focus` / … | không phải chữ ≥ 3 | 3.83 — đạt | 5.85 — đạt |
| *Vòng focus trên trang trí (luật bố cục không cho dùng)* | `focus-ring-color` / trang trí | không phải chữ ≥ 3 | 3.30 | 4.70 |
| Vòng focus trong thanh bên — mọi điểm của thanh bên | `focus-ring-color-sidebar` / thanh bên | không phải chữ ≥ 3 | 5.60 — đạt | 10.31 — đạt |
| Vòng focus chủ đạo nếu đặt trong thanh bên (vì sao có token riêng) | `focus-ring-color` / thanh bên | không phải chữ ≥ 3 | 1.22 | 6.08 |
| Vòng focus trên bề mặt đảo (chưa nơi dùng) | `focus-ring-color-inverse` / `inverse` | không phải chữ ≥ 3 | 3.05 — đạt | 4.12 — đạt |
| Công tắc bật, ô tick đã chọn trên bề mặt, trong mờ | `bg-primary` / `surface`, trong mờ | không phải chữ ≥ 3 | 4.11 — đạt | 7.49 — đạt |
| Segmented đang chọn trên đường trượt | `bg-primary` / `track` | không phải chữ ≥ 3 | 3.93 — đạt | 7.07 — đạt |
| Icon dấu ✓ · icon phụ trên mục rê của lớp nổi | `icon-primary` · `icon-subtle` / `surface-raised + surface-raised-hover` | không phải chữ ≥ 3 | 4.18 · 7.76 — đạt | 5.85 · 6.17 — đạt |
| Icon mục thanh bên — cột icon · mũi tên mở nhóm, mọi điểm | `icon-on-sidebar` / thanh bên | không phải chữ ≥ 3 | 5.29 · 4.73 — đạt | 8.23 · 6.38 — đạt |
| Mũi tên mở nhóm nếu vẽ bằng chữ phụ thanh bên | `text-on-sidebar-subtle` / thanh bên | không phải chữ ≥ 3 | 4.15 — đạt | 4.33 — đạt |
| Viền trạng thái thành công · cảnh báo · thông tin · lỗi trên bề mặt | `border-{success,warning,info,danger}` / `surface` | không phải chữ ≥ 3 | 7.53 · 6.45 · 6.59 · 6.57 — đạt | 9.58 · 9.01 · 7.82 · 7.37 — đạt |
| Màu đặc phân loại `cat-1` … `cat-5` — thấp nhất trên `canvas`, `surface`, `surface-raised`, trong mờ | `cat-<n>` / … | không áp dụng — luật §2: màu đặc không đứng một mình làm đồ hoạ | 1.36 … 1.77 | ≥ 4.99 |
| Màu đặc phân loại `cat-6` — như trên | `cat-6` / … | như trên | 4.00 | 7.49 |
| Icon trên ô icon thẻ số liệu — thấp nhất trong chín tông, hai đầu dải | `icon-on-tone` / `stat-icon-<tông>`, `-end` | không áp dụng — icon trang trí, `aria-hidden`; nhãn và giá trị mang nghĩa | 1.47 (`cat-4`) | 6.90 |

Ngoài bảng, không có ngưỡng: chữ vô hiệu `text-disabled` trên bề mặt 3.91 / 5.82 (SC 1.4.3 miễn control vô hiệu); độ thấy của bậc `-raised` so nền lớp nổi — mục rê, khối giữ chỗ, nút xám — sáng 1.06 · 1.13 · 1.13, tối 1.28 · 1.28 · 1.28; khối giữ chỗ trên nền trang sáng 1.05, tối 1.46. Ô logo thương hiệu nền chủ đạo đặc (người dùng chốt 2026-11-23): cùng cặp với nút chính, 4.70 / 10.34.

**Đã chỉnh để đạt** (luật người dùng chốt 2026-11-13: sửa chữ và vòng focus, giữ nền và viền đã duyệt), còn hiệu lực trên Pastel: `--core-color-red-700` `#ba0012`, `--core-color-red-400` `#ff9999`, công thức `--core-color-text-danger`, `--core-color-text-on-danger` tối là chữ tối (lịch sử: §11 hàng 2026-11-16, 2026-11-19). Lượt 2026-12-02 trên bộ C xanh rêu (ADR-0176), `design-expert` chỉnh theo lời giao *mọi cặp đạt §12.6, giữ sắc và độ tươi* — bản xem trước bộ C → mới:

| Token | Bản xem trước bộ C → mới | Cặp bị trượt | Tỉ lệ thấp nhất trước → sau |
| --- | --- | --- | --- |
| `--core-color-pastel-sidebar-glow-1`, `-glow-4` (sáng) | `#4d7e27` → `#497824`, `#478418` → `#437e16` | Chữ mục thanh bên khi rê, chỗ quầng sáng nhất | 4.45 → 4.64 |
| `--core-color-pastel-primary-light` (sáng) | `#468212` → `#478413`; nền mang chữ `primary-strong` giữ `#468212` | Vòng focus trên bề mặt đảo (chưa nơi dùng) | 2.97 → 3.05 |
| `--core-color-cat-1-text` (tối) | 69% → 67% | Tag `cat-1` trên hàng đang chọn | 4.46 → 4.55 |
| `--core-color-bg-stat-brand-end` (tối) | 26% → 23% | Chữ xu hướng xấu trên đuôi thẻ số liệu tông `brand` | 4.36 → 4.59 (thấp nhất chuyển sang tông `cat-6`) |

Lượt 2026-11-23 trên bộ Pastel, người dùng chốt từng chỗ — bản xem trước → mới, sáng / tối; công thức ở ba hàng đầu còn hiệu lực (`cat-1-text` tối đã chỉnh tiếp ở bảng trên), giá trị hàng `sidebar-selected-end` đã thay bằng bộ C:

| Token | Bản xem trước → mới | Cặp bị trượt | Tỉ lệ thấp nhất trước → sau |
| --- | --- | --- | --- |
| `--core-color-text-subtle` | 82% / 76% Text → 84% / 81% | Chữ phụ — ở bản xem trước trượt trên khối trang trí; luật bố cục đã bỏ ca đó, chỉnh giữ thêm biên | trên trang trí 4.33 / 4.09 → 4.61 / 4.54; trên bề mặt 7.37 / 7.68 → 7.84 / 8.51 |
| `--core-color-text-on-primary-subtle` | 56% / 80% Primary → 51% / 61% | Chữ chủ đạo trên nền nhạt chủ đạo khi rê, trên bề mặt trong mờ; tối cả trên bề mặt | sáng 4.25 → 4.53; tối 3.80 → 4.53 |
| `--core-color-cat-1-text` (tối) | 72% → 69% | Tag `cat-1` trên bề mặt trong mờ | 4.40 → 4.53 |
| `--core-color-bg-sidebar-selected-end` (sáng) | ảnh mẫu `#948ff5` → `#765bfa` | Chữ trắng trên dải mục đang chọn | 2.79 → 4.51 |
| Thanh bên — bỏ `-glow-2`, `-glow-3` | hai quầng mép phải → không có | Chữ trắng mục thanh bên, khi rê; mũi tên | 3.30 · 2.92 · 2.42 → 5.63 · 4.68 · 4.15 |

**Còn dưới ngưỡng** — các cặp không phải chữ giữ có chủ ý, ghi ở §12.7: nền ô nhập, viền `-border-input`, viền ô tick, rãnh công tắc tắt, nền nút xám, núm tab trên đường trượt; nền nút xám, ô nhập trên lớp nổi (gộp vào ngoại lệ 1, 5); viền nét đứt ô chỉ đọc (ngoại lệ 7). Không cặp có chữ nào dưới 4.5 ở chỗ được dùng; các dòng *trên trang trí* và chữ phụ trong thân thanh bên là chỗ luật không cho dùng.

### 12.7 Ngoại lệ so với nguồn

Ngoại lệ **có chủ ý** về tương phản không phải chữ — người dùng chốt 2026-11-13 giữ nền và viền đã duyệt bằng mắt (ngoại lệ 6 thêm 2026-11-16; vế lớp nổi của ngoại lệ 1, 5 và ngoại lệ 7 thêm 2026-11-17 theo quyết định lớp nổi tối và hình ô chỉ đọc của người dùng — cùng nguyên tắc, chưa duyệt bằng mắt). Đây là ngoại lệ có tên của luật web LW3 (§1.1; bảng dịch §1.2 hàng 10), người dùng chốt giữ 2026-11-16 theo [ADR-0153](../adr/0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md) câu hỏi mở 2 — không mang mã nào trong bốn mã của bảng ngoại lệ spec ([ADR-0143](../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 11); spec component trỏ về đây, không lặp lại. Tỉ lệ tính lại 2026-12-02 trên bộ C xanh rêu (ADR-0176; lượt trước 2026-11-23 trên bộ Pastel, ADR-0170) — nền và viền theo bản xem trước đã duyệt; cùng tám chỗ, không thêm chỗ mới. Màu đặc phân loại và khối trang trí không vào bảng này: người dùng chốt xử lý bằng luật dùng ở §2.

| # | Chỗ | Tỉ lệ sáng / tối (cần ≥ 3) | Vì sao |
| --- | --- | --- | --- |
| 1 | Nền ô nhập `--core-color-bg-input` trên `--core-color-bg-surface` — ô không viền; trên lớp nổi: `--core-color-bg-input-raised` trên `--core-color-bg-surface-raised` | 1.13 / 1.25; lớp nổi 1.13 / 1.28 | Thiết kế đã duyệt: ô nền nhạt không viền; focus có viền `--core-color-border-input-focus` ≥ 3 và nền ô đổi sang `-bg-input-focus` |
| 2 | Viền `--core-color-border-input` | 1.53 / 2.09 | Mặc định không vẽ (ô không viền) |
| 3 | Viền ô tick `--core-color-border-strong` | 2.09 / 3.40 (tối đạt) | Ô đã chọn đổi nền chủ đạo ≥ 3; hình tick là kênh thứ hai |
| 4 | Rãnh công tắc tắt `--core-color-bg-switch-off` | 1.60 / 2.37 | Núm trắng nổi bóng; trạng thái còn có `aria-checked` và nhãn chữ bên cạnh |
| 5 | Nền nút xám `--core-color-bg-subtle` trên bề mặt; trên lớp nổi: `--core-color-bg-subtle-raised` trên `--core-color-bg-surface-raised` | 1.13 / 1.25; lớp nổi 1.13 / 1.28 | Nút có nhãn chữ (≥ 4.5) hoặc icon kèm `aria-label` |
| 6 | Núm tab đang chọn `--core-color-bg-thumb` trên `--core-color-bg-track` | 1.19 / 1.46 | Núm nổi bóng `--core-elevation-xs`; chữ trên núm ≥ 4.5; trạng thái chọn còn có `aria-selected`. Từ ADR-0170 segmented đang chọn là nền chủ đạo trên đường trượt (3.93 / 7.07, đạt) — ngoại lệ chỉ còn cho tab |
| 7 | Viền nét đứt ô chỉ đọc `--core-color-border-input-readonly` trên `--core-color-bg-surface`, `-bg-surface-raised`, `-bg-canvas` | 1.52 / 2.03 (thấp nhất trong ba nền) | Hình chỉ đọc người dùng chốt 2026-11-17: ô trong suốt khác hẳn ô sửa được nền nhạt — hình dạng là kênh thứ hai; chữ trong ô ≥ 4.5; `readonly` thật; ô vẫn nhận focus, vòng focus ≥ 3 trên bề mặt |
| 8 | Quầng mờ quanh ô nhập khi focus `--core-color-border-input-focus-halo` trên `--core-color-bg-surface` | 1.47 / 2.33 | Người dùng chốt 2026-11-17 (*mỏng mờ khi click*): quầng là phần phụ trợ, không phải chỉ báo focus. Chỉ báo đạt SC 1.4.11 là viền `--core-color-border-input-focus` 1px ≥ 3:1 với nền liền kề cùng nền ô đổi sang `-bg-input-focus` (dòng *Viền ô nhập khi focus* ở §12.6); vòng bàn phím ở control khác vẫn ≥ 3:1, không ngoại lệ |
