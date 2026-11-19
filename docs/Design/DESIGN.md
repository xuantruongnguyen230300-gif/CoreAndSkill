---
kind: luat
scope: core
verified: chua-doi-chieu
---

# DESIGN.md — hệ thống thiết kế nền của Core

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Nguồn nguyên tắc hình thức của Core là Apple Human Interface Guidelines, phần Components, dịch sang web — phần chung và mục macOS của mỗi trang; luật web giữ trên HIG và bảng dịch HIG → web ở §1 ([ADR-0153](../adr/0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md)). Hiện thực tự dựng bằng CSS thuần trên token ba tầng và Angular CDK; không thư viện UI; không vật liệu kính; Fiori và NXT không là nguồn ([ADR-0143](../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) phần còn hiệu lực, [ADR-0144](../adr/0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md), [ADR-0146](../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md)). HIG không cấp giá trị: giá trị khởi đầu lấy từ bản xem trước đã duyệt bằng mắt 2026-11-13, không lưu trong git. **Bảng token máy đọc ở §12 là nguồn giá trị duy nhất.** `verified:` giữ `chua-doi-chieu` — chưa ai đối chiếu trọn tệp này với mã.

| Khoản | Có thật hôm nay (neo bằng chuỗi trong tệp) | Sẽ thành | Ai |
| --- | --- | --- | --- |
| Bảng token §12 | ✅ Đối chiếu bằng script với tệp style.css của bản xem trước ngày 2026-11-13: mọi hàng `đã duyệt` khớp giá trị gốc | Bộ sinh CSS đọc bảng (ADR-0144 quyết định 2) — chưa viết | `frontend-expert` |
| Phông | 📐 Còn Plus Jakarta Sans: `src/FE/src/styles/_font.scss`, chuỗi `font-family: 'Plus Jakarta Sans Variable'` | Inter tự phục vụ, chữ nền 13px (§3) | `frontend-expert` |
| Theme | ✅ Hợp đồng giữ: `src/FE/src/index.html`, chuỗi `data-core-color` | — | — |
| Giảm chuyển động | ✅ `src/FE/src/styles/styles.scss`, chuỗi `data-core-loop` | — | — |
| Tương phản — §12.6 | ✅ Tính 2026-11-13, tính lại 2026-11-16 bằng bộ giải bí danh và nền chồng trên giá trị của §12, thêm cặp lớp nổi, ô chỉ đọc, nhãn trường 2026-11-17: mọi cặp có chữ ≥ 4.5; vòng focus ≥ 3 (theme tối chỉnh 2026-11-17); các cặp không phải chữ dưới 3 là ngoại lệ có chủ ý (§12.7) | — | — |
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
| LW4 | Giảm chuyển động theo `prefers-reduced-motion` — SC 2.3.3 | `motion`, `accessibility`: cùng đòi | §7 *Giảm chuyển động* | ADR-0139 quyết định 11, giữ ở ADR-0143 |
| LW5 | Theme sáng, tối chọn trong ứng dụng: `data-core-color` `light`, `dark`, `auto`, mặc định `light` | `dark-mode`: tránh bộ chọn giao diện riêng của ứng dụng | §8 — ứng dụng chạy trên trình duyệt, máy dùng chung | ADR-0018; ADR-0143 quyết định 3 |
| LW6 | Bố cục đáp ứng theo điểm ngắt có tên và truy vấn vùng chứa — F58 | `layout`: theo size class, không theo thiết bị | §6.3 | Người dùng 2026-11-13 |
| LW7 | Bố cục không dịch chuyển khi tương tác — CLS bằng 0 | Không nêu | §9.1 | ADR-0146 quyết định 6 |
| LW8 | Mật độ gọn thay vùng bấm 44 pt; vùng bấm tối thiểu theo §5.2 — SC 2.5.8 | `buttons`: 44×44 pt như luật chung; `accessibility`: dòng macOS nhỏ hơn | `--core-size-control-md`, `-sm`; `--core-size-row-md`; `--core-layout-header-height`; `--core-layout-sidebar-width`, `-collapsed`; `--core-typography-body-md-size` (§5.1) | ADR-0143 quyết định 5, 6 |
| LW9 | Phần tử HTML có ngữ nghĩa trước; control tự dựng mang vai, thuộc tính ARIA theo APG | HIG viết cho control của hệ thống | [`../wiki-core/fe/15-accessibility.md`](../wiki-core/fe/15-accessibility.md) | Chuẩn đang có của repo |
| LW10 | Chuỗi qua khoá dịch; tiếng Việt viết hoa chữ đầu câu, dài hơn bản tiếng Anh, có dấu chồng | `buttons`, `menus`, `tab-views`, `segmented-controls`, `lists-and-tables`: viết hoa kiểu tiêu đề tiếng Anh | Không viết hoa kiểu tiêu đề; nhãn không cắt chữ tiếng Việt | Khoá dịch: chuẩn của repo; vế viết hoa: ADR-0153 |
| LW11 | Ngân sách hiệu năng — ADR-0146, ADR-0151: không `backdrop-filter`, không `mix-blend-mode`, bóng tối đa hai lớp, chuyển động chỉ `transform`, `opacity` | `materials`: Liquid Glass, làm mờ, *vibrancy* | §5.1, §7, §9.2 — không vật liệu kính (ADR-0153 quyết định 7) | ADR-0146 quyết định 7–9 |
| LW12 | Tài sản có giấy phép dùng được trên web, tự phục vụ: Inter (OFL-1.1), Lucide (ISC) | `typography`, `buttons`, `sidebars`: phông SF, SF Symbols | §3, [`Icons.md`](./Icons.md) — không tài sản Apple (ADR-0153 quyết định 8) | ADR-0144 quyết định 6, 7 |
| LW13 | Màn danh sách theo quy ước web: ô tìm lọc đứng đầu thanh công cụ của lưới; phân trang ở đáy khung lưới; vào màn thì focus vào ô tìm | `search-fields` — macOS: ô tìm ở mép cuối thanh công cụ; `layout` — macOS: tránh control ở đáy cửa sổ; `focus-and-selection`: không đổi focus khi người dùng chưa thao tác | [`Templates/ListScreen.md`](./Templates/ListScreen.md) §2, §4 | Người dùng giữ cả ba điểm 2026-11-16 |
| LW14 | Tránh nhấp nháy khi tải nhanh: chỉ báo đang tải của lần tải đầu — khung giữ chỗ, vòng quay — chỉ hiện khi việc tải kéo dài quá một khoảng trễ, và đã hiện thì giữ tối thiểu một lúc; tải nhanh hơn thì không hiện gì | `loading` — Best practices: hiện thứ gì đó càng sớm càng tốt, nói rõ đang tải | Trễ hiện khoảng một giây, giữ tối thiểu nửa giây — `deferredLoading()`, giá trị và luật ở [`Components/Skeleton.md`](./Components/Skeleton.md) mục *Thời gian*; cùng luật cho [`Components/BusyIndicator.md`](./Components/BusyIndicator.md), hàng giữ chỗ của bảng, thẻ | Người dùng 2026-11-11 (`Skeleton.md` *Cần chốt* 1, 4); giữ 2026-11-16 |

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
| 16 | Vật liệu, nền lớp điều khiển · `AppShell`, `Toolbar`, `Dialog`, `Menu`, `Popover` | `materials` — Liquid Glass, Standard materials; `dark-mode` — macOS | Lớp điều khiển và điều hướng dùng Liquid Glass; vật liệu chuẩn làm mờ, *vibrancy*; nền component tự dựng cân nhắc chút trong suốt | Nền đặc; tách lớp bằng bóng tối đa hai lớp hay viền mảnh (§5.1); không `backdrop-filter`, không `mix-blend-mode` (§9.2) | luật web LW11 | 2026-11-16 |
| 17 | Bố cục đáp ứng · `AppShell`, `Toolbar`, `Pagination` | `layout` — Size classes | Bố cục theo không gian có thật, không theo loại thiết bị hay hướng màn | Điểm ngắt có tên `$bp-*` và truy vấn vùng chứa của component, theo bề rộng có thật (§6.3, LW6) | dịch | 2026-11-16 |
| 18 | Thứ bậc, căn thẳng · `DataGrid`, `AppShell` | `layout` — Visual hierarchy | Xếp theo mức quan trọng, đọc từ trên xuống, từ đầu dòng; căn thẳng để dễ quét; thụt lề báo cấp; nhóm phần liên quan | Mép chữ tiêu đề cột thẳng mép chữ ô thân (`DataGrid.md`); mục con của menu bên thụt `--core-sidenav-child-indent`; nhóm cách nhau `--core-space-section-*` | dịch | 2026-11-16 |
| 19 | Tiêu đề trang · `PageHeader` | `toolbars` — Titles | Mỗi cửa sổ một tiêu đề hữu ích, ngắn; không lấy tên ứng dụng làm tiêu đề | Tiêu đề trang nói trang chứa gì — màn danh sách nói danh sách của cái gì (`Templates/ListScreen.md` §2); không lấy tên ứng dụng | dịch | 2026-11-16 |
| 20 | Đáy khung · `AppShell`, `Toast` | `layout` — macOS; `sidebars` — macOS | Tránh đặt control hay thông tin quan trọng ở đáy cửa sổ, đáy dải bên — người dùng hay kéo cửa sổ lấp mép dưới | Chân menu bên chỉ mang thông tin phụ: bản quyền, phiên bản; `Toast` ở **góc phải dưới** khung nhìn (từ 2026-11-18, mang cả lỗi, cảnh báo thường) — chỗ khác nguyên tắc này, ngoại lệ `nghiep-vu` ở `Toast.md` (bảng *Ngoại lệ*, hàng 2). `ActionBar` dính đáy là điểm va chưa chốt — §10 câu 4 | dịch | 2026-11-16 |
| 21 | Phân trang · `Pagination`, `DataGrid` | `layout` — macOS | Tránh đặt control ở đáy cửa sổ | Giữ `Pagination` ở đáy khung `DataGrid`: người dùng tìm điều khiển trang sau các dòng; khung lưới lấp đúng chiều cao `main` nên đáy khung nằm trong khung nhìn (`Templates/ListScreen.md` §4). Người dùng giữ 2026-11-16 | luật web LW13 | 2026-11-16 |
| 22 | Ổn định bố cục · mọi component | — | Không nêu thành luật | Trạng thái không đổi cỡ hay vị trí của component liền kề — CLS bằng 0 (§9.1, LW7) | suy diễn | 2026-11-16 |
| 23 | Chuyển động · mọi component | `motion` — Best practices, Providing feedback | Chuyển động có mục đích, ngắn, chính xác; tránh chuyển động ở tương tác lặp thường xuyên; không bắt người dùng chờ hoạt cảnh xong | Rê chuột, đổi nền hàng: tức thì; chỉ `transform`, `opacity` trong `--core-motion-duration-fast`, `--core-motion-duration-normal`; lớp nổi neo bung, thu tức thì (§7) | dịch | 2026-11-16 |
| 24 | Giảm chuyển động · `BusyIndicator`, `Skeleton` | `motion` — Best practices; `accessibility` — Cognitive; `progress-indicators` — Best practices | Chuyển động là tuỳ chọn, không là kênh duy nhất; tôn trọng Reduce Motion; giữ chỉ báo tiến trình chuyển động để không trông như treo | `prefers-reduced-motion: reduce`: mọi thời lượng về 0, riêng chỉ báo bận chậm lại theo `--core-motion-loop-duration-reduced`, không đứng yên (§7, LW4) | dịch | 2026-11-16 |
| 25 | Đổi cỡ lớp nổi · `Popover`, `Filter` | `popovers` — Best practices | Popover đổi cỡ thì chuyển tiếp mượt | Không hoạt cảnh `width`, `height`; lớp nổi đổi cỡ tức thì (§7, §9.2) | luật web LW11 | 2026-11-16 |
| 26 | Rê chuột · mọi control bấm được | — | Mục macOS không nêu hiệu ứng rê cho control tự dựng; `pointing-devices` chỉ nêu dạng con trỏ chuẩn | Control bấm được đổi nền một bậc `-hover` khi rê, tức thì, bọc `@media (hover: hover)` (`COMPONENTS.md` §2.1) | suy diễn | 2026-11-16 |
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
<!-- hig-web:ket-thuc -->

Điểm HIG va một quyết định đã chốt mà người dùng chưa trả lời riêng: §10 câu 4 tới câu 8 — mặc định theo đề xuất ghi ở từng hàng (ADR-0153 quyết định 9: người dùng chốt từng điểm va). Câu 3 người dùng trả lời 2026-11-17 (hàng 64).

### 1.3 Ba tầng token

| Tầng | Tên | Giá trị | Ai đọc |
| --- | --- | --- | --- |
| **Nguyên thuỷ** | `--core-<nhóm>-<bậc>` | Literal, §12.2 — chỉ tầng này mang literal | 🛑 Chỉ bộ sinh và tầng ngữ nghĩa |
| **Ngữ nghĩa** | `--core-<nhóm>-<vai>` | Tên một token nguyên thuỷ; riêng token màu có thể là bí danh hay `mix(…)` suy ra từ ba token công khai, §12.3 | ✅ Mọi CSS component |
| **Component** | `--core-<component>-<thuộc tính>` | Đọc kèm mặc định tại partial `_token.scss` của component; không do bộ sinh phát | ✅ Chỉ CSS của component đó |

- Cấm màu literal trong style của mã riêng ([`../RULES-FE.md`](../RULES-FE.md) F71). Dạng được tha: `rgb(var(--x) / a)` ([`../quy-uoc/fe-ui-conventions.md`](../quy-uoc/fe-ui-conventions.md) §3.2).
- CSS component đọc token ngữ nghĩa và token tầng component của chính nó; không đọc nguyên thuỷ, không đọc token tầng component của component khác ([ADR-0133](../adr/0133-css-component-doc-moi-token-ngu-nghia-khong-doc-nguyen-thuy-khong-doc-token-component-khac.md)). Component cha chỉ **gán** `--core-icon-size` trên phần tử của mình.
- Token tầng component không khai ở `:root` hay `:host`; mặc định nằm ở chỗ đọc ([ADR-0138](../adr/0138-token-tang-component-doc-kem-mac-dinh-tu-partial-canh-component-core-khong-gan-o-root-hay-host-siet-ngan-sach-initial.md) quyết định 1).
- Nhóm đứng ngay sau `--core-` là danh sách đóng — nguyên thuỷ: `color`, `space`, `size`, `radius`, `border-width`, `shadow`, `font-size`, `font-weight`, `font-stack`, `leading`, `tracking`, `stroke`, `opacity`, `scale`, `duration`, `ease`, `z`; ngữ nghĩa: `color`, `elevation`, `focus`, `space`, `size`, `radius`, `border-width`, `typography`, `font-family`, `motion`, `z`, `layout`, `opacity`. Nhóm mới thêm vào đây trước. Viết và tìm token kèm hai gạch đầu (`--core-…`).
- Dự án hạ nguồn ghi đè token **công khai** bằng tệp ngoài vùng Core ([ADR-0144](../adr/0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) quyết định 5); danh sách công khai ở cuối §12.3.

```bash
# Ở gốc repo — PASS: không in gì. Mã riêng đọc token nguyên thuỷ
grep -rnoE 'var\(--core-(color-(neutral|blue|red|green|amber|ink|graphite|palette)-|space-[0-9]|size-[0-9]|radius-(xs|sm|md|lg|xl|2xl|full)\b|border-width-[0-9]|shadow-|duration-|ease-|font-size-|font-weight-|font-stack-|opacity-[0-9]|z-[0-9]))' src/FE/src/app/shared/components
```

---

## 2. Màu

Giá trị ở §12.3; mục này giữ **vai** và **luật dùng**. Đổi màu chủ đạo là đổi đúng ba token vai — `--core-color-bg-primary`, `--core-color-text-on-primary`, `--core-focus-ring-color`; mọi màu liên quan **suy ra** từ `--core-color-bg-primary` bằng bí danh hay `mix(…)` (danh sách ở §12.3). Màu nguy hiểm là token riêng, không đi theo màu chủ đạo.

| Vai | Token | Ghi chú đã duyệt |
| --- | --- | --- |
| Nền trang · bề mặt · lớp nổi | `--core-color-bg-canvas` · `-bg-surface` · `-bg-surface-raised` | Thẻ nổi trắng trên nền xám; lớp nổi tách bằng bóng |
| Lớp thứ hai (nút xám, ô nhập, skeleton) | `--core-color-bg-subtle`, `-bg-subtle-hover` | Ô nhập không viền, nền xám nhạt |
| Control, ô nhập, khối giữ chỗ, mục rê **trên lớp nổi** (hộp thoại, popover, menu, danh sách thả, panel lịch) | `--core-color-bg-subtle-raised`, `-bg-subtle-raised-hover`, `-bg-input-raised`, `-bg-placeholder-raised`, `-bg-surface-raised-hover` | Theme tối: sáng hơn nền lớp nổi một bậc — nền lớp nổi đã sáng hơn bề mặt nên bậc thường trùng hay tối hơn nó; theme sáng: cùng giá trị bậc thường. Người dùng chốt 2026-11-17, chưa duyệt bằng mắt. Hai nền `-input-raised`, `-surface-raised-hover` không mang chữ liên kết |
| Ô chỉ đọc | `--core-color-bg-input-readonly` (trong suốt), `--core-color-border-input-readonly` | Viền `--core-border-width-default` **nét đứt** thay nền xám — khác hẳn ô sửa được. Kiểu nét `dashed` là từ khoá CSS ở component, như `solid`: bảng không có nhóm kiểu viền. Người dùng chốt 2026-11-17, chưa duyệt bằng mắt |
| Nhãn trường | `--core-color-text-label` | Một màu cho mọi nhãn trường, trỏ `-text-subtle` — mặc định theo đề xuất, §10 câu 9 |
| Hàng rê chuột · đang chọn | `--core-color-bg-surface-hover`, `-bg-selected` | Nền đặc, không alpha |
| Chữ chính · phụ · trên nền chủ đạo | `--core-color-text-default`, `-text-subtle`, `-text-on-primary` | Tiêu đề bảng không chữ hoa |
| Nền chủ đạo · nhạt xanh | `--core-color-bg-primary`, `-bg-primary-hover`, `-bg-primary-subtle` | Mục menu đang chọn dùng nền nhạt xanh + chữ `-text-on-primary-subtle` |
| Nguy hiểm | `--core-color-bg-danger` (đặc, nút xác nhận), `-bg-danger-subtle` (nút danger thường), `-text-danger` | |
| Trạng thái | `--core-color-bg-{success,warning,info}-subtle`, `-text-{success,warning,info}` | Nhãn viên thuốc nền nhạt; thêm chữ, không chỉ màu |
| Viền | `--core-color-border-default` (hairline 1px), `-border-input`, `-border-strong` | Bảng chỉ kẻ ngang, không kẻ dọc |
| Bề mặt đảo | `--core-color-bg-inverse`, `-text-inverse` | Chỉ tooltip (toast hết dùng từ 2026-11-18: nền nhạt theo tone trên `--core-color-bg-surface-raised`) |
| Lớp che hộp thoại | `--core-color-bg-overlay` | Nền đặc, **không** làm mờ |
| Focus | `--core-focus-ring-color`, `--core-focus-ring-width`; ô nhập: `-border-input-focus`, `-border-input-focus-halo`, `--core-focus-halo-width` | Kiểu macOS (người dùng chốt 2026-11-17): control bấm được — vòng đặc 2px quanh phần tử, **chỉ khi dùng bàn phím** (`:focus-visible`); ô nhập — viền 1px màu nhấn + quầng nhạt mỏng bên ngoài, khi focus bằng chuột hay phím, khung không đổi cỡ |

- **Mục tiêu:** chữ thường ≥ 4.5:1, chữ lớn ≥ 3:1, ranh giới control và vòng focus ≥ 3:1 (WCAG 2.2 SC 1.4.3, 1.4.11). Tỉ lệ từng cặp và các giá trị đã chỉnh để đạt: §12.6; các cặp không phải chữ giữ dưới 3:1 là ngoại lệ có chủ ý: §12.7.
- **Vô hiệu** = cả control mờ `--core-opacity-disabled` (0.45, kể cả nút trang), kèm `disabled` hay `aria-disabled` thật, con trỏ `not-allowed`.
- **Màu không là kênh thông tin duy nhất** (SC 1.4.1): nhãn trạng thái có chữ; trường lỗi có icon và dòng thông điệp; hàng nhấn mạnh có icon hay nhãn trong ô.
- **Màu dữ liệu** `--core-color-data-1` … `-8`: không có trong bản xem trước, **giữ giá trị cũ** (người dùng chốt 2026-11-13), chưa duyệt bằng mắt. Màu trạng thái không làm màu chuỗi dữ liệu.

---

## 3. Chữ

- **Họ chữ:** `--core-font-family-sans` = Inter; `--core-font-family-mono` = chồng chữ đơn cách của §12.2. Mọi phần tử hiển thị chữ dùng họ này, kể cả `button`, `input`, `select`, `textarea` (reset `font: inherit`). 📐 **Inter chưa vào repo và chưa được nạp trong bản xem trước** (hiển thị bằng Segoe UI): bản biến thiên trục `wght`, hai dải `latin` và `vietnamese`, `.woff2` ở `src/FE/public/fonts/`, `@font-face` ở `_font.scss`, OFL-1.1 cạnh tệp; trước khi vào repo kiến trúc sư đọc bảng `name` của tệp phông (F77, [ADR-0144](../adr/0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) quyết định 7). Không CDN ngoài.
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

Giá trị ở §12.3; nhãn nguồn: **duyệt** = đã duyệt bằng mắt 2026-11-13, **suy** = suy ra từ token đã duyệt.

| Yếu tố | Quy tắc | Token | Nguồn |
| --- | --- | --- | --- |
| Bo góc control (nút, ô nhập, select) | 10 | `--core-radius-control` | duyệt |
| Bo góc thẻ, khung bảng, panel | 14 | `--core-radius-container` | duyệt |
| Bo góc hộp thoại | 16 | `--core-radius-dialog` | duyệt |
| Bo góc menu, popover, flyout, toast | 12 | `--core-radius-overlay` | duyệt |
| Bo góc đường trượt segmented · núm và mục menu · ô tick · tooltip | 10 · 8 · 6 · 8 | `--core-radius-segment`, `-segment-thumb`, `-check`, `-tooltip` | duyệt |
| Nhãn, công tắc, chip | tròn tối đa | `--core-radius-pill` | duyệt |
| Bóng | **Tối đa 2 lớp** mỗi khai báo; thẻ `--core-elevation-card`, lớp nổi `--core-elevation-pop`, núm `--core-elevation-xs`; **không bóng trên từng hàng**; theme tối thay bóng bằng viền sáng mảnh | `--core-elevation-*` | duyệt |
| Viền | Hairline 1px `--core-color-border-default`; ô tick 1.5px | `--core-border-width-default`, `-control` | duyệt |
| Nền | Phẳng, đặc; không `backdrop-filter` | — | duyệt ([ADR-0146](../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md)) |
| Chiều cao control | 32 mặc định, 28 nhỏ | `--core-size-control-md`, `-sm` | duyệt |
| Hàng bảng · đầu bảng | 32 · 32 | `--core-size-row-md`, `-row-header` | duyệt |
| Thanh trên · thanh công cụ lưới | 42 · 44, cố định | `--core-layout-header-height`, `-toolbar-height` | duyệt |
| Menu bên mở · thu hẹp (chỉ icon) | 212 · 56 | `--core-layout-sidebar-width`, `-collapsed` | duyệt |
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
3. Thang chỉ quyết lớp trong luồng trang (`--core-z-sticky`: hàng tiêu đề, cột ghim) và quy tắc dự phòng.
4. Không component nào ghi `z-index` bằng số. Kiểm: `grep -rn 'z-index' src/FE/src/app --include=*.scss` — PASS khi mọi dòng không phải chú thích đều đọc `var(--core-z-`.

### 6.5 Token tầng 3 theo component — định nghĩa gốc

Token riêng của component là `--core-<component>-<thuộc tính>`; tên thư mục component dưới `src/FE/src/app/shared/components/` đọc bằng `ls`. Mặc định nằm ở partial `_token.scss` của component ([`../quy-uoc/fe-ui-conventions.md`](../quy-uoc/fe-ui-conventions.md) §3.7); giá trị là `var()` tới token ngữ nghĩa, trừ số đo cục bộ ở §12.4. Điểm gộp theo truy vấn vùng chứa (§6.3) là hằng của component.

---

## 7. Chuyển động

**Chỉ animate `transform` và `opacity`, 120–150ms** — ngoại lệ có tên duy nhất: `color`, `background-color`, `border-color` tối đa 150ms trên **một** control tương tác ngoài hàng và ô của lưới ([ADR-0146](../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md) quyết định 9); hôm nay bản xem trước không dùng ngoại lệ này. Không `transition: all`; không animate `width`, `height`, `top`, `left`; hàng và ô lưới đổi nền **không** chuyển tiếp. Bản xem trước không mang `backdrop-filter`.

| Chỗ | Chuyển động | Token | Nguồn |
| --- | --- | --- | --- |
| Nhấn nút, nút trang | `scale` + `opacity` | `--core-motion-scale-pressed`, `--core-opacity-pressed`, `--core-motion-duration-fast` | duyệt |
| Rê chuột nút, hàng, mục menu | **Tức thì** (đổi nền, không chuyển tiếp) | — | duyệt |
| Công tắc | `transform` của núm | `--core-motion-duration-normal` | duyệt |
| Nền che hộp thoại | `opacity` | `--core-motion-duration-fast` | duyệt |
| Tooltip | `opacity`, chờ `--core-motion-delay-tooltip` | `--core-motion-duration-fast` | duyệt |
| Toast | `opacity` | `--core-motion-duration-normal` | duyệt |
| Mũi tên mở nhóm menu | `transform` | `--core-motion-duration-fast` | duyệt |
| Thân bảng khi tải trang kế | `opacity` | `--core-opacity-busy`, `--core-motion-duration-normal` | duyệt |
| Vòng quay tải · skeleton | quay tuyến tính · nhịp `opacity` | `--core-motion-duration-loop`, `--core-motion-duration-pulse` | duyệt |
| Menu bên thu hẹp, đổi bề rộng | **Tức thì** — không hoạt cảnh | — | duyệt |
| Hộp thoại, tab, stepper, calendar, timeline, chart… | Theo cùng quy tắc: chỉ `transform`/`opacity` ≤ 150ms | — | 📐 chưa duyệt bằng mắt, suy ra từ token đã duyệt |

### Lớp nổi neo — định nghĩa gốc

Nhịp bung và thu của mọi lớp nổi neo vào phần tử đã gọi nó — `menu`, popover bộ lọc, flyout, bảng của combobox, bảng chọn ngày — **một chỗ ở đây**, spec component trỏ về, không đặt số riêng ([ADR-0127](../adr/0127-nhip-lop-noi-neo-mot-chu-o-design-spec-component-thoi-dat-so.md)): **bung tức thì, thu tức thì** (bản xem trước đổi `display`, không chuyển động) ✅ duyệt. Tooltip theo hàng riêng ở bảng trên.

### Khi nào KHÔNG animate

`prefers-reduced-motion: reduce` (bắt buộc, SC 2.3.3); nội dung bảng đổi sau lọc, sắp xếp; thông điệp lỗi xuất hiện; con số cập nhật liên tục; mọi thứ lặp vô hạn ngoài chỉ báo bận.

### Giảm chuyển động

Theo **cài đặt hệ điều hành**. Mọi bậc thời lượng về 0, riêng chỉ báo bận (`--core-motion-duration-loop`) **chậm lại, không đứng yên**: giá trị chậm là `--core-motion-loop-duration-reduced` (§12.3). ✅ Bộ sinh phát giá trị đó vào khối giảm chuyển động: `src/FE/src/styles/sinh-chuyen-dong.css`, chuỗi `--core-motion-duration-loop: var(--core-duration-1200);` — đo 2026-11-16, vòng quay chậm về khoảng 1,2s, không đứng yên. ✅ Khối toàn cục hôm nay: `src/FE/src/styles/styles.scss`, chuỗi `data-core-loop`. Chuyển động do mã tự chạy (JS ghi `style` theo khung hình, `element.animate()`, `<canvas>`) không được khối này phủ: spec của component đó tự khai nhánh giảm chuyển động. Bộ chạy hoạt ảnh của Angular không được đặt (F64, [`../RULES-FE.md`](../RULES-FE.md)).

---

## 8. Chế độ sáng và tối

Theme chọn bằng thuộc tính `data-core-color` trên `<html>`: `light`, `dark`, `auto` (theo hệ điều hành) ✅ hợp đồng đang chạy. Bản xem trước dùng `data-theme` chỉ vì nó là bản xem trước. 🛑 **Mặc định là `light`**, không theo hệ điều hành ([`../adr/0018-thang-trung-tinh-sang-va-theme-mac-dinh.md`](../adr/0018-thang-trung-tinh-sang-va-theme-mac-dinh.md)); lựa chọn lưu ở `localStorage`, áp trước khi trang vẽ lần đầu ([`../quy-uoc/fe-ui-conventions.md`](../quy-uoc/fe-ui-conventions.md) §3.5).

1. Mọi token có giá trị đầy đủ ở khối sáng (`:root`); khối tối ở `:root[data-core-color='dark']` và trong `@media (prefers-color-scheme: dark)` cho `[data-core-color='auto']` ([ADR-0144](../adr/0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) quyết định 2).
2. `color-scheme` đi theo theme đang áp.
3. **Chỉ token màu và bóng đổi theo theme** (cột *tối* ở §12.3); hình học giữ nguyên, nên đổi theme không làm bố cục nhảy.
4. Theme tối: lớp nổi và thẻ tách bằng **viền sáng mảnh** thay bóng; nền trang đen thuần; nút chủ đạo giữ chữ tối (`--core-color-text-on-primary`).
5. Một thay đổi màu chỉ xong khi cả hai theme cùng qua §12.6 — tính, không đoán.

---

## 9. Ổn định bố cục và hiệu năng giao diện

### 9.1 Quy tắc ổn định bố cục (CLS = 0) — người dùng chốt

**Trạng thái của một component không được làm đổi kích thước hay vị trí của component lớn liền kề.** ([ADR-0146](../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md) quyết định 6; phép đo tất định ở lưới giao diện, chênh 0px, tổng điểm `layout-shift` 0.)

1. **Chiều cao cố định:** thanh công cụ của lưới cao `--core-layout-toolbar-height` ở **cả hai chế độ**; chế độ chọn chỉ đổi nội dung trong cùng khung.
2. **Chỗ cho phần tử có điều kiện được giữ sẵn:** "Chọn tất cả N kết quả", chip "ở trang khác" và ghi chú nằm trong khung thanh công cụ; vùng cuộn của bảng giữ chỗ thanh cuộn (`scrollbar-gutter: stable`).
3. **Lớp nổi không chiếm chỗ:** menu, popover, flyout, hộp xác nhận, toast đều nổi (`absolute`/`fixed`/top layer).
4. **Bề rộng cố định ở chỗ hay đổi:** ô tìm rộng cố định (`--core-layout-toolbar-search-width`); nút số trang bề rộng cố định; cột `gian` là cột **duy nhất** co giãn theo khung.
5. **Đổi theme không đổi hình học** (§8).

### 9.2 Quy tắc hiệu năng giao diện ([ADR-0146](../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md))

| Quy tắc | Giá trị |
| --- | --- |
| `backdrop-filter` | 🛑 Cấm ở mọi nơi trong Core |
| Bóng | Tối đa 2 lớp mỗi `box-shadow`; không bóng trên từng hàng |
| Chuyển động | Chỉ `transform`, `opacity` (§7) |
| Cỡ trang lưới · DOM của lưới | Tối đa 100 · tối đa 3.000 phần tử |
| Bundle | Không thêm gói; ngân sách `initial` giữ như hôm nay |

---

## 10. Cần chốt

| # | Câu hỏi | Đề xuất | Ai trả lời |
| --- | --- | --- | --- |
| 1 | Inter: nguồn tải, phiên bản ghim, đọc bảng `name`, đo dấu chồng (§3) | Làm cùng bộ sinh | Kiến trúc sư, `test-engineer` |
| 4 | `ActionBar` dính đáy trang sửa, mang hành động kết thúc ([`Components/ActionBar.md`](./Components/ActionBar.md)); `windows` — macOS và `layout` — macOS: tránh hành động quan trọng ở thanh đáy, đáy cửa sổ | Giữ — trên web khung nhìn là cửa sổ, thanh dính luôn thấy; giữ thì thêm một hàng `luật web`. **Trạng thái 2026-11-16: mặc định theo đề xuất (giữ; chưa thêm hàng `luật web`), người dùng chưa duyệt riêng** — chưa là quyết định cuối. Cùng `Components/ObjectPage.md` *Cần chốt* 2 | Người dùng |
| 5 | Màu `info` suy ra từ màu chủ đạo (§12.3), nên ô nhập trạng thái `info` có viền trùng viền focus; `color`: tránh một màu cho hai nghĩa | Bỏ viền màu ở trạng thái `info` của `FormField`, giữ cách suy ra màu. **Trạng thái 2026-11-16: mặc định theo đề xuất (bỏ viền màu `info`, giữ chữ và icon), người dùng chưa duyệt riêng** — chưa là quyết định cuối. Mã còn viền `info` cùng tông viền focus; ô vừa hôm nay vừa đã chọn của `Calendar` còn mở thật (`Calendar.md` *Cần chốt* 7) | Người dùng |
| 6 | Số tab: [`Components/Tabs.md`](./Components/Tabs.md) cho hai đến bảy phần; `tab-views`: tránh quá sáu tab | Theo HIG — `Tabs.md` hạ trần một bậc. **Trạng thái 2026-11-16: mặc định theo đề xuất (hạ trần xuống hai tới sáu phần), người dùng chưa duyệt riêng** — chưa là quyết định cuối. Mô tả ở `Tabs.md`, `ObjectPage.md` còn ghi hai tới bảy cho tới khi người dùng duyệt | Người dùng |
| 7 | Bề rộng hẹp nhất của phân trang bỏ ô chọn cỡ trang (§6.3); `layout`: giữ chức năng khi khung đổi cỡ | Giữ — ô chọn cỡ trang hiện lại khi khung rộng ra; giữ thì thêm một hàng `luật web`. **Trạng thái 2026-11-16: mặc định theo đề xuất (giữ; chưa thêm hàng `luật web`), người dùng chưa duyệt riêng** — chưa là quyết định cuối. | Người dùng |
| 8 | Màu hàng xen kẽ của lưới (bảng dịch hàng 77); `lists-and-tables` — macOS: cân nhắc | Không dùng — vạch ngang đủ dõi hàng, hàng chọn dễ lẫn với dải xen kẽ. **Trạng thái 2026-11-16: mặc định theo đề xuất (không dùng), người dùng chưa duyệt riêng** — chưa là quyết định cuối. Câu hỏi gốc ở `Components/DataGrid.md` *Cần chốt* 13 | Người dùng |
| 9 | Màu nhãn trường: nhãn `FormField` dùng `--core-color-text-subtle`, nhãn của `Switch`, legend `Checkbox`, `RadioGroup`, nhãn `Segmented`, `Search` dùng `--core-color-text-default` — cùng vai khác màu (bảng dịch hàng 7, 13) | Thống nhất `--core-color-text-subtle` qua token `--core-color-text-label` (§12.3) — khớp nhãn `FormField` đã duyệt, nơi dùng nhiều nhất. **Trạng thái 2026-11-17: mặc định theo đề xuất, người dùng chưa duyệt riêng** — chưa là quyết định cuối; đổi ý chỉ là đổi giá trị của `--core-color-text-label` | Người dùng |
| 11 | Token tối khác bằng đúng nền lớp nổi (`--core-color-neutral-800`): `--core-color-bg-track` (đường trượt `Segmented`, `Tabs`), `--core-color-bg-muted` (rãnh `Progress`, nhãn đếm) — đặt trong hộp thoại, popover theme tối thì rãnh mất hình; và `--core-color-bg-placeholder` sáng bằng `--core-color-bg-canvas` (khối giữ chỗ đặt thẳng trên nền trang vô hình) | Thêm bậc `-raised` cho hai token đầu khi có nơi dùng thật trên lớp nổi, cùng cách của §12.3 2026-11-17; khối giữ chỗ sáng: chưa có đề xuất | Người dùng, `design-expert` |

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
| Bóng, hiệu năng (2026-11-13; [ADR-0146](../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md)) | Bóng Horizon → hai lớp nhẹ; cấm `backdrop-filter`; chỉ `transform`/`opacity` |

---

## 12. Bảng token

### 12.1 Cách đọc bảng — khuôn cho bộ sinh

Hai bảng Markdown giữa các cặp dấu mốc HTML, mỗi tầng một bảng; dòng đầu là tiêu đề, dòng hai là phân cách, mỗi dòng sau là một token. Tên và giá trị trong dấu backtick. Bộ sinh **dừng** khi: không thấy dấu mốc; bảng 0 hàng; tên trùng; giá trị ngữ nghĩa trỏ tên không có hoặc bí danh quay vòng; token `color-*`, `elevation-*`, `focus-ring-color` thiếu giá trị tối; token khác có giá trị tối; khai báo bóng quá 2 lớp; giá trị ngoài cú pháp.

| Tầng | Dấu mốc | Cột | Cú pháp giá trị |
| --- | --- | --- | --- |
| Nguyên thuỷ | `<!-- token:nguyen-thuy:bat-dau -->` … `<!-- token:nguyen-thuy:ket-thuc -->` | tên · giá trị · ghi chú | `#rrggbb`, `rgba(r, g, b, a)`, `transparent`; `<số>rem`; `<số>px` — **ngoại lệ cú pháp** (người dùng chốt 2026-11-13) chỉ cho viền, bóng, vòng focus, nét icon, bán kính tròn tối đa; `<số>ms`; số không đơn vị; `ease` · `ease-in-out` · `linear`; bóng 1–2 lớp; chồng chữ |
| Ngữ nghĩa | `<!-- token:ngu-nghia:bat-dau -->` … `<!-- token:ngu-nghia:ket-thuc -->` | tên · sáng · tối · vai | Tên một token nguyên thuỷ; riêng token màu còn được: **bí danh** — tên một token ngữ nghĩa khác (phát `var()`), hoặc `mix(<tên> N%, <tên nguyên thuỷ>)` (phát `color-mix(in srgb, var(<tên>) N%, var(<nguyên thuỷ>))`, phần còn lại `100 − N`%). Tối `—` khi không theo theme. Đuôi cột *vai*: `đã duyệt` (giá trị khớp bản xem trước, đã đối chiếu), `suy ra` (suy từ token đã duyệt, chưa duyệt bằng mắt), `điều chỉnh tương phản` (chỉnh khỏi bản xem trước để đạt §12.6; giá trị cũ ghi ở cột *vai* hay *ghi chú*), `giữ cũ` (bản xem trước không có; giữ giá trị bảng ánh xạ cũ) |

Kích thước khai bằng `rem` = `px` của bản xem trước ÷ 16 (tên nguyên thuỷ `--core-size-N` mang số `px` tương ứng). Bậc `neutral`, `blue`… là nhãn thứ tự, không phải công thức.

Đối chiếu bản xem trước: script so từng hàng `đã duyệt` với giá trị gốc ở style.css (bản sửa 2026-11-13 15:48) — không sai lệch ([ADR-0143](../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md): bản xem trước chỉ còn là đầu vào một lần).

### 12.2 Nguyên thuỷ

<!-- token:nguyen-thuy:bat-dau -->
| tên | giá trị | ghi chú |
| --- | --- | --- |
| `--core-color-neutral-0` | `#ffffff` | trắng |
| `--core-color-neutral-50` | `#f7f7f9` |  |
| `--core-color-neutral-100` | `#f5f5f7` |  |
| `--core-color-neutral-150` | `#f2f2f7` |  |
| `--core-color-neutral-200` | `#eeeef0` |  |
| `--core-color-neutral-250` | `#e8e8ed` |  |
| `--core-color-neutral-300` | `#a3a3aa` | điều chỉnh tương phản — chữ phụ tối; bản xem trước #98989f |
| `--core-color-neutral-600` | `#636366` |  |
| `--core-color-neutral-700` | `#3a3a3c` |  |
| `--core-color-neutral-800` | `#2c2c2e` |  |
| `--core-color-neutral-850` | `#242426` |  |
| `--core-color-neutral-900` | `#1c1c1e` |  |
| `--core-color-neutral-925` | `#141416` |  |
| `--core-color-neutral-950` | `#111113` |  |
| `--core-color-neutral-975` | `#0a0a0a` |  |
| `--core-color-neutral-1000` | `#000000` | đen |
| `--core-color-transparent` | `transparent` |  |
| `--core-color-blue-500` | `#3b82f6` |  |
| `--core-color-blue-600` | `#2563eb` | màu chủ đạo — theme sáng |
| `--core-color-blue-600-a80` | `rgba(37, 99, 235, 0.80)` | vòng focus sáng — bản xem trước alpha 0.35 |
| `--core-color-red-400` | `#ff9999` | điều chỉnh tương phản — trước `#ff6b6b` (nút nguy hiểm nền nhạt trên lớp nổi tối) |
| `--core-color-red-700` | `#ba0012` | điều chỉnh tương phản — bản xem trước #d70015, sau đó `#d60015` (nút nguy hiểm nền nhạt rê chuột trên nền trang) |
| `--core-color-red-400-a18` | `rgba(255, 107, 107, 0.18)` |  |
| `--core-color-red-400-a26` | `rgba(255, 107, 107, 0.26)` |  |
| `--core-color-red-700-a10` | `rgba(215, 0, 21, 0.10)` |  |
| `--core-color-red-700-a16` | `rgba(215, 0, 21, 0.16)` |  |
| `--core-color-green-300` | `#63e68a` |  |
| `--core-color-green-700` | `#1e7638` | điều chỉnh tương phản — trước `#1f7a3a` (nhãn thành công trên nền trang) |
| `--core-color-green-400-a20` | `rgba(48, 209, 88, 0.20)` |  |
| `--core-color-green-500-a16` | `rgba(52, 199, 89, 0.16)` |  |
| `--core-color-amber-300` | `#ffb340` |  |
| `--core-color-amber-700` | `#955800` | điều chỉnh tương phản — trước `#9a5b00` (nhãn cảnh báo trên nền trang) |
| `--core-color-amber-500-a18` | `rgba(255, 159, 10, 0.18)` |  |
| `--core-color-amber-500-a22` | `rgba(255, 159, 10, 0.22)` |  |
| `--core-color-ink-a14` | `rgba(60, 60, 67, 0.14)` | đường kẻ hairline — sáng |
| `--core-color-ink-a22` | `rgba(60, 60, 67, 0.22)` |  |
| `--core-color-ink-a32` | `rgba(60, 60, 67, 0.32)` |  |
| `--core-color-ink-dark-a45` | `rgba(84, 84, 88, 0.45)` | đường kẻ hairline — tối |
| `--core-color-ink-dark-a65` | `rgba(84, 84, 88, 0.65)` |  |
| `--core-color-neutral-400-a60` | `rgba(152, 152, 159, 0.6)` |  |
| `--core-color-graphite-a32` | `rgba(120, 120, 128, 0.32)` |  |
| `--core-color-graphite-a50` | `rgba(120, 120, 128, 0.5)` |  |
| `--core-color-neutral-1000-a30` | `rgba(0, 0, 0, 0.30)` |  |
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
| `--core-shadow-xs` | `0 1px 2px rgba(0, 0, 0, 0.05)` |  |
| `--core-shadow-xs-dark` | `0 1px 2px rgba(0, 0, 0, 0.4)` |  |
| `--core-shadow-card` | `0 1px 2px rgba(0, 0, 0, 0.04), 0 2px 8px rgba(0, 0, 0, 0.06)` |  |
| `--core-shadow-card-dark` | `0 0 0 1px rgba(255, 255, 255, 0.08)` |  |
| `--core-shadow-pop` | `0 8px 24px rgba(0, 0, 0, 0.12), 0 2px 6px rgba(0, 0, 0, 0.06)` |  |
| `--core-shadow-pop-dark` | `0 0 0 1px rgba(255, 255, 255, 0.12), 0 8px 24px rgba(0, 0, 0, 0.5)` |  |
| `--core-radius-xs` | `0.375rem` | 6px |
| `--core-radius-sm` | `0.5rem` | 8px |
| `--core-radius-md` | `0.625rem` | 10px |
| `--core-radius-lg` | `0.75rem` | 12px |
| `--core-radius-xl` | `0.875rem` | 14px |
| `--core-radius-2xl` | `1rem` | 16px |
| `--core-radius-full` | `999px` | tròn tối đa — cờ, không phải kích thước |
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
| `--core-size-20` | `1.25rem` | 20px |
| `--core-size-28` | `1.75rem` | 28px |
| `--core-size-32` | `2rem` | 32px |
| `--core-size-42` | `2.625rem` | 42px |
| `--core-size-44` | `2.75rem` | 44px |
| `--core-size-56` | `3.5rem` | 56px |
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
| `--core-scale-98` | `0.98` |  |
| `--core-duration-0` | `0ms` |  |
| `--core-duration-120` | `120ms` |  |
| `--core-duration-150` | `150ms` |  |
| `--core-duration-350` | `350ms` |  |
| `--core-duration-700` | `700ms` |  |
| `--core-duration-1200` | `1200ms` |  |
| `--core-ease-default` | `ease` |  |
| `--core-ease-in-out` | `ease-in-out` |  |
| `--core-ease-linear` | `linear` |  |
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
| `--core-color-bg-canvas` | `--core-color-neutral-150` | `--core-color-neutral-1000` | Nền trang · đã duyệt |
| `--core-color-bg-surface` | `--core-color-neutral-0` | `--core-color-neutral-900` | Thẻ, khung bảng, hộp — bề mặt chính · đã duyệt |
| `--core-color-bg-surface-raised` | `--core-color-neutral-0` | `--core-color-neutral-800` | Lớp nổi: popover, menu, hộp thoại · đã duyệt |
| `--core-color-bg-surface-hover` | `--core-color-neutral-50` | `--core-color-neutral-850` | Hàng, mục khi rê chuột · đã duyệt |
| `--core-color-bg-surface-raised-hover` | `--core-color-neutral-50` | `--core-color-neutral-700` | Mục, hàng **trên lớp nổi** khi rê chuột hay đang tô bằng phím: mục menu, mục danh sách của combobox, ô lịch trong panel — tối sáng hơn nền lớp nổi, sáng cùng giá trị `-bg-surface-hover`; không mang chữ liên kết (§12.6). Người dùng chốt 2026-11-17 · suy ra |
| `--core-color-bg-selected` | `mix(--core-color-bg-primary 9%, --core-color-neutral-0)` | `mix(--core-color-bg-primary 25%, --core-color-neutral-1000)` | Hàng, thanh công cụ ở chế độ chọn — suy ra từ nền chủ đạo (bản xem trước #eaf1fe / #17253f) · suy ra |
| `--core-color-bg-selected-hover` | `--core-color-bg-selected` | `--core-color-bg-selected` | Hàng đang chọn khi rê chuột — không đổi · suy ra |
| `--core-color-bg-subtle` | `--core-color-neutral-150` | `--core-color-neutral-800` | Lớp thứ hai: nút xám, vùng phụ trong bề mặt · đã duyệt |
| `--core-color-bg-subtle-hover` | `--core-color-neutral-250` | `--core-color-neutral-700` | Lớp thứ hai khi rê chuột · đã duyệt |
| `--core-color-bg-subtle-raised` | `--core-color-neutral-150` | `--core-color-neutral-700` | Lớp thứ hai **trên lớp nổi**: nút xám, vòng icon và vùng chi tiết của hộp thoại, vùng phụ trong popover — tối sáng hơn nền lớp nổi, sáng cùng giá trị `-bg-subtle`. Người dùng chốt 2026-11-17 · suy ra |
| `--core-color-bg-subtle-raised-hover` | `--core-color-neutral-250` | `--core-color-neutral-600` | Lớp thứ hai trên lớp nổi khi rê chuột, nút bật — sáng cùng giá trị `-bg-subtle-hover` · suy ra |
| `--core-color-bg-muted` | `--core-color-neutral-150` | `--core-color-neutral-800` | Nền trung tính — nhãn, đếm trung tính · suy ra |
| `--core-color-bg-placeholder` | `--core-color-neutral-150` | `--core-color-neutral-800` | Khối giữ chỗ khi tải (skeleton) · đã duyệt |
| `--core-color-bg-placeholder-raised` | `--core-color-neutral-150` | `--core-color-neutral-700` | Khối giữ chỗ khi tải **trên lớp nổi** (menu đang tải) — tối sáng hơn nền lớp nổi, sáng cùng giá trị `-bg-placeholder`. Người dùng chốt 2026-11-17 · suy ra |
| `--core-color-bg-track` | `--core-color-neutral-200` | `--core-color-neutral-800` | Đường trượt của segmented · đã duyệt |
| `--core-color-bg-thumb` | `--core-color-neutral-0` | `--core-color-neutral-600` | Núm segmented đang chọn · đã duyệt |
| `--core-color-bg-sidebar` | `--core-color-neutral-150` | `--core-color-neutral-925` | Nền menu bên (đặc, không mờ) · đã duyệt |
| `--core-color-bg-sidebar-hover` | `--core-color-neutral-250` | `--core-color-neutral-800` | Mục menu bên khi rê chuột · đã duyệt |
| `--core-color-bg-input` | `--core-color-neutral-150` | `--core-color-neutral-800` | Ô nhập, select — nghỉ · đã duyệt |
| `--core-color-bg-input-raised` | `--core-color-neutral-150` | `--core-color-neutral-700` | Ô nhập, select **trên lớp nổi** — nghỉ và rê chuột; tối sáng hơn nền lớp nổi, sáng cùng giá trị `-bg-input`; focus vẫn `-bg-input-focus`; không mang chữ liên kết (§12.6). Người dùng chốt 2026-11-17 · suy ra |
| `--core-color-bg-input-hover` | `--core-color-neutral-150` | `--core-color-neutral-800` | Ô nhập khi rê chuột — không đổi so với nghỉ · suy ra |
| `--core-color-bg-input-focus` | `--core-color-neutral-0` | `--core-color-neutral-900` | Ô nhập khi focus · đã duyệt |
| `--core-color-bg-input-readonly` | `--core-color-transparent` | `--core-color-transparent` | Ô nhập chỉ đọc — trong suốt; ranh giới là viền nét đứt `--core-color-border-input-readonly` (§2). Người dùng chốt hình 2026-11-17; trước cùng giá trị `-bg-input` · suy ra |
| `--core-color-bg-primary` | `--core-color-blue-600` | `--core-color-blue-500` | Nút chính, trang hiện tại, công tắc bật — màu chủ đạo · đã duyệt |
| `--core-color-bg-primary-hover` | `mix(--core-color-bg-primary 92%, --core-color-neutral-1000)` | `mix(--core-color-bg-primary 80%, --core-color-neutral-0)` | Nút chính khi rê chuột — suy ra từ nền chủ đạo (bản xem trước #1d4ed8 / #60a5fa) · suy ra |
| `--core-color-bg-primary-subtle` | `mix(--core-color-bg-primary 10%, --core-color-transparent)` | `mix(--core-color-bg-primary 18%, --core-color-transparent)` | Nền nhạt xanh: mục menu đang chọn, nút neutral, avatar — suy ra từ nền chủ đạo · đã duyệt |
| `--core-color-bg-primary-subtle-hover` | `mix(--core-color-bg-primary 16%, --core-color-transparent)` | `mix(--core-color-bg-primary 26%, --core-color-transparent)` | Nền nhạt xanh khi rê chuột — suy ra từ nền chủ đạo · đã duyệt |
| `--core-color-bg-danger` | `--core-color-red-700` | `--core-color-red-400` | Nút xác nhận hành động nguy hiểm — nền đặc (sáng: bản xem trước #d70015) · điều chỉnh tương phản |
| `--core-color-bg-danger-subtle` | `--core-color-red-700-a10` | `--core-color-red-400-a18` | Nền nhạt đỏ: nút danger thường · đã duyệt |
| `--core-color-bg-danger-subtle-hover` | `--core-color-red-700-a16` | `--core-color-red-400-a26` | Nền nhạt đỏ khi rê chuột · đã duyệt |
| `--core-color-bg-success-subtle` | `--core-color-green-500-a16` | `--core-color-green-400-a20` | Nền nhãn thành công · đã duyệt |
| `--core-color-bg-warning-subtle` | `--core-color-amber-500-a18` | `--core-color-amber-500-a22` | Nền nhãn cảnh báo · đã duyệt |
| `--core-color-bg-info-subtle` | `--core-color-bg-primary-subtle` | `--core-color-bg-primary-subtle` | Nền nhãn thông tin — dùng lại nền nhạt xanh · suy ra |
| `--core-color-bg-inverse` | `--core-color-neutral-900` | `--core-color-neutral-150` | Bề mặt đảo: tooltip (toast hết dùng từ 2026-11-18) · đã duyệt |
| `--core-color-bg-overlay` | `--core-color-neutral-1000-a30` | `--core-color-neutral-1000-a55` | Lớp che sau hộp thoại — đặc, không làm mờ nền · đã duyệt |
| `--core-color-bg-switch-off` | `--core-color-graphite-a32` | `--core-color-graphite-a50` | Rãnh công tắc tắt · đã duyệt |
| `--core-color-bg-switch-thumb` | `--core-color-neutral-0` | `--core-color-neutral-0` | Núm công tắc · đã duyệt |
| `--core-color-bg-transparent` | `--core-color-transparent` | `--core-color-transparent` | Trong suốt · suy ra |
| `--core-color-text-default` | `--core-color-neutral-950` | `--core-color-neutral-100` | Chữ chính · đã duyệt |
| `--core-color-text-strong` | `--core-color-neutral-950` | `--core-color-neutral-100` | Tiêu đề — cùng giá trị chữ chính · suy ra |
| `--core-color-text-subtle` | `--core-color-neutral-600` | `--core-color-neutral-300` | Chữ phụ: tiêu đề cột, mô tả, placeholder (bản xem trước #6e6e73 / #98989f) · điều chỉnh tương phản |
| `--core-color-text-disabled` | `--core-color-neutral-600` | `--core-color-neutral-300` | Chữ vô hiệu đứng riêng — control vô hiệu dùng độ mờ · suy ra |
| `--core-color-text-label` | `--core-color-text-subtle` | `--core-color-text-subtle` | Nhãn trường — một màu cho mọi nhãn trường: `FormField`, `Switch`, legend của `Checkbox`, `RadioGroup`, nhãn của `Segmented`, `Search`. Mặc định theo đề xuất 2026-11-17, người dùng chưa chốt — §10 câu 9 · suy ra |
| `--core-color-text-link` | `--core-color-bg-primary` | `mix(--core-color-bg-primary 87%, --core-color-neutral-0)` | Liên kết — suy ra từ nền chủ đạo; tối nhạt hơn để đạt 4.5 trên hàng đang chọn và trên lớp nổi, ô nhập (bản xem trước #3b82f6) · điều chỉnh tương phản |
| `--core-color-text-link-hover` | `--core-color-text-link` | `--core-color-text-link` | Liên kết khi rê chuột — gạch chân, không đổi màu · suy ra |
| `--core-color-text-on-primary` | `--core-color-neutral-0` | `--core-color-neutral-975` | Chữ trên nền chủ đạo · đã duyệt |
| `--core-color-text-on-primary-subtle` | `mix(--core-color-bg-primary 75%, --core-color-neutral-1000)` | `mix(--core-color-bg-primary 50%, --core-color-neutral-0)` | Chữ xanh trên nền nhạt xanh — suy ra từ nền chủ đạo (bản xem trước #1e40af / #93c5fd) · suy ra |
| `--core-color-text-on-danger` | `--core-color-neutral-0` | `--core-color-neutral-975` | Chữ trên nền nguy hiểm đặc; tối dùng chữ tối như nút chủ đạo (bản xem trước #ffffff ở cả hai theme) · điều chỉnh tương phản |
| `--core-color-text-danger` | `--core-color-red-700` | `--core-color-red-400` | Chữ nguy hiểm, lỗi (sáng: bản xem trước #d70015) · điều chỉnh tương phản |
| `--core-color-text-success` | `--core-color-green-700` | `--core-color-green-300` | Chữ thành công · đã duyệt |
| `--core-color-text-warning` | `--core-color-amber-700` | `--core-color-amber-300` | Chữ cảnh báo · đã duyệt |
| `--core-color-text-info` | `--core-color-text-on-primary-subtle` | `--core-color-text-on-primary-subtle` | Chữ thông tin · suy ra |
| `--core-color-text-required` | `--core-color-red-700` | `--core-color-red-400` | Dấu bắt buộc · suy ra |
| `--core-color-text-inverse` | `--core-color-neutral-0` | `--core-color-neutral-975` | Chữ trên bề mặt đảo · đã duyệt |
| `--core-color-border-default` | `--core-color-ink-a14` | `--core-color-ink-dark-a45` | Vạch hairline: phân cách, khung · đã duyệt |
| `--core-color-border-subtle` | `--core-color-ink-a14` | `--core-color-ink-dark-a45` | Vạch giữa hàng bảng — cùng giá trị vạch hairline · đã duyệt |
| `--core-color-border-input` | `--core-color-ink-a22` | `--core-color-ink-dark-a65` | Viền ô nhập khi cần viền · đã duyệt |
| `--core-color-border-input-hover` | `--core-color-ink-a22` | `--core-color-ink-dark-a65` | Viền ô nhập khi rê chuột — không đổi · suy ra |
| `--core-color-border-input-readonly` | `--core-color-ink-a22` | `--core-color-ink-dark-a65` | Viền ô nhập chỉ đọc — vẽ **nét đứt**, dày `--core-border-width-default` (§2) · suy ra |
| `--core-color-border-input-focus` | `--core-color-bg-primary` | `--core-color-bg-primary` | Viền ô nhập khi focus · đã duyệt |
| `--core-color-border-input-focus-halo` | `mix(--core-color-bg-primary 30%, --core-color-transparent)` | `mix(--core-color-bg-primary 35%, --core-color-transparent)` | Quầng mờ quanh ô nhập khi focus — màu nhấn nhạt, chỉ phụ trợ: chỉ báo focus đạt 1.4.11 là viền `-border-input-focus` ≥ 3:1 (§12.6, §12.7 mục 8) — suy ra từ nền chủ đạo; người dùng chốt 2026-11-17 · suy ra |
| `--core-color-border-strong` | `--core-color-ink-a32` | `--core-color-neutral-400-a60` | Viền ô tick và control cần thấy rõ · đã duyệt |
| `--core-color-border-selected` | `--core-color-bg-primary` | `--core-color-bg-primary` | Viền mục đang chọn · suy ra |
| `--core-color-border-success` | `--core-color-green-700` | `--core-color-green-300` | Viền trạng thái thành công · suy ra |
| `--core-color-border-warning` | `--core-color-amber-700` | `--core-color-amber-300` | Viền trạng thái cảnh báo · suy ra |
| `--core-color-border-danger` | `--core-color-red-700` | `--core-color-red-400` | Viền trạng thái lỗi · suy ra |
| `--core-color-border-info` | `--core-color-bg-primary` | `--core-color-bg-primary` | Viền trạng thái thông tin · suy ra |
| `--core-color-icon-default` | `--core-color-neutral-950` | `--core-color-neutral-100` | Icon theo chữ chính · suy ra |
| `--core-color-icon-subtle` | `--core-color-neutral-600` | `--core-color-neutral-300` | Icon phụ — lùi sau chữ · suy ra |
| `--core-color-icon-primary` | `--core-color-bg-primary` | `--core-color-bg-primary` | Icon nhấn mạnh · suy ra |
| `--core-color-icon-info` | `--core-color-bg-primary` | `--core-color-bg-primary` | Icon thông tin · suy ra |
| `--core-color-icon-success` | `--core-color-green-700` | `--core-color-green-300` | Icon thành công · suy ra |
| `--core-color-icon-warning` | `--core-color-amber-700` | `--core-color-amber-300` | Icon cảnh báo · suy ra |
| `--core-color-icon-danger` | `--core-color-red-700` | `--core-color-red-400` | Icon lỗi · suy ra |
| `--core-color-icon-inverse` | `--core-color-neutral-0` | `--core-color-neutral-975` | Icon trên bề mặt đảo · suy ra |
| `--core-color-data-1` | `--core-color-palette-1-light` | `--core-color-palette-1-dark` | Màu dữ liệu thứ 1 · giữ cũ |
| `--core-color-data-2` | `--core-color-palette-2-light` | `--core-color-palette-2-dark` | Màu dữ liệu thứ 2 · giữ cũ |
| `--core-color-data-3` | `--core-color-palette-3-light` | `--core-color-palette-3-dark` | Màu dữ liệu thứ 3 · giữ cũ |
| `--core-color-data-4` | `--core-color-palette-4-light` | `--core-color-palette-4-dark` | Màu dữ liệu thứ 4 · giữ cũ |
| `--core-color-data-5` | `--core-color-palette-5-light` | `--core-color-palette-5-dark` | Màu dữ liệu thứ 5 · giữ cũ |
| `--core-color-data-6` | `--core-color-palette-6-light` | `--core-color-palette-6-dark` | Màu dữ liệu thứ 6 · giữ cũ |
| `--core-color-data-7` | `--core-color-palette-7-light` | `--core-color-palette-7-dark` | Màu dữ liệu thứ 7 · giữ cũ |
| `--core-color-data-8` | `--core-color-palette-8-light` | `--core-color-palette-8-dark` | Màu dữ liệu thứ 8 · giữ cũ |
| `--core-focus-ring-color` | `--core-color-blue-600-a80` | `--core-color-blue-500` | Vòng focus bàn phím (bóng 2px quanh phần tử, chỉ `:focus-visible`), ≥ 3:1 với nền liền kề (bản xem trước alpha 0.35 / 0.40; tối alpha 0.80 tới 2026-11-17, nay đặc để đạt trên lớp nổi) · điều chỉnh tương phản |
| `--core-focus-ring-color-inverse` | `--core-color-blue-500` | — | Vòng focus bàn phím trên bề mặt đảo `--core-color-bg-inverse` — từng cho nút của toast ở lại; từ 2026-11-18 toast không còn nền đảo nên token chưa có nơi dùng (`Components/Toast.md` *Cần chốt* 9); cùng một giá trị ở cả hai theme nên ô tối là `—` (bộ sinh chỉ nhận giá trị tối cho nhóm theo theme, §12.1); ≥ 3:1 với nền đảo ở cả hai theme (§12.6). `--core-focus-ring-color` sáng chỉ đạt 2.55 trên nền đảo. Người dùng chốt 2026-11-17 · người dùng chốt |
| `--core-focus-ring-width` | `--core-border-width-2` | — | Độ dày vòng focus bàn phím — 3px → 2px, người dùng chốt 2026-11-17 (§11) · người dùng chốt |
| `--core-focus-halo-width` | `--core-border-width-2` | — | Độ dày quầng mờ quanh ô nhập khi focus (chuột hay phím); không dịch bố cục — người dùng chốt 2026-11-17 (§11) · người dùng chốt |
| `--core-elevation-xs` | `--core-shadow-xs` | `--core-shadow-xs-dark` | Núm segmented, núm công tắc · đã duyệt |
| `--core-elevation-card` | `--core-shadow-card` | `--core-shadow-card-dark` | Thẻ, khung bảng · đã duyệt |
| `--core-elevation-pop` | `--core-shadow-pop` | `--core-shadow-pop-dark` | Menu, popover, hộp thoại, toast · đã duyệt |
| `--core-radius-control` | `--core-radius-md` | — | Nút, ô nhập, select · đã duyệt |
| `--core-radius-container` | `--core-radius-xl` | — | Thẻ, khung bảng, panel · đã duyệt |
| `--core-radius-dialog` | `--core-radius-2xl` | — | Hộp thoại · đã duyệt |
| `--core-radius-overlay` | `--core-radius-lg` | — | Menu, popover, flyout, toast · đã duyệt |
| `--core-radius-segment` | `--core-radius-md` | — | Đường trượt segmented · đã duyệt |
| `--core-radius-segment-thumb` | `--core-radius-sm` | — | Núm segmented, mục menu · đã duyệt |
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
| `--core-layout-header-height` | `--core-size-42` | — | Cao thanh trên · đã duyệt |
| `--core-layout-sidebar-width` | `--core-size-212` | — | Rộng menu bên khi mở · đã duyệt |
| `--core-layout-sidebar-width-collapsed` | `--core-size-56` | — | Rộng menu bên khi thu hẹp (chỉ icon) · đã duyệt |
| `--core-layout-toolbar-height` | `--core-size-44` | — | Cao thanh công cụ của lưới — cố định ở cả hai chế độ · đã duyệt |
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
| `--core-motion-duration-fast` | `--core-duration-120` | — | Nhấn nút, tooltip, hộp thoại, mũi tên mở nhóm · đã duyệt |
| `--core-motion-duration-normal` | `--core-duration-150` | — | Công tắc, toast, mờ thân bảng khi tải · đã duyệt |
| `--core-motion-duration-loop` | `--core-duration-700` | — | Vòng quay chỉ báo tải · đã duyệt |
| `--core-motion-loop-duration-reduced` | `--core-duration-1200` | — | Thời lượng một vòng quay của chỉ báo tải khi giảm chuyển động — chậm hơn `-loop`, không đứng yên (§7) · suy ra |
| `--core-motion-duration-pulse` | `--core-duration-1200` | — | Nhịp skeleton · đã duyệt |
| `--core-motion-delay-tooltip` | `--core-duration-350` | — | Chờ trước khi hiện tooltip · đã duyệt |
| `--core-motion-ease-standard` | `--core-ease-default` | — | Đường cong mặc định · đã duyệt |
| `--core-motion-ease-in-out` | `--core-ease-in-out` | — | Nhịp skeleton · đã duyệt |
| `--core-motion-ease-linear` | `--core-ease-linear` | — | Vòng quay · đã duyệt |
| `--core-motion-scale-pressed` | `--core-scale-98` | — | Tỉ lệ thu nhỏ khi nhấn · đã duyệt |
| `--core-opacity-disabled` | `--core-opacity-45` | — | Control vô hiệu — cả control mờ · đã duyệt |
| `--core-opacity-pressed` | `--core-opacity-85` | — | Control đang nhấn · đã duyệt |
| `--core-opacity-busy` | `--core-opacity-50` | — | Thân bảng khi đang tải trang kế · đã duyệt |
| `--core-opacity-loading` | `--core-opacity-75` | — | Nút đang tải · đã duyệt |
| `--core-opacity-pulse` | `--core-opacity-45` | — | Đáy nhịp skeleton · đã duyệt |
| `--core-z-base` | `--core-z-0` | — | Lớp xếp chồng — base · giữ cũ |
| `--core-z-sticky` | `--core-z-100` | — | Lớp xếp chồng — sticky · giữ cũ |
| `--core-z-dropdown` | `--core-z-1000` | — | Lớp xếp chồng — dropdown · giữ cũ |
| `--core-z-overlay` | `--core-z-1100` | — | Lớp xếp chồng — overlay · giữ cũ |
| `--core-z-modal` | `--core-z-1200` | — | Lớp xếp chồng — modal · giữ cũ |
| `--core-z-toast` | `--core-z-1300` | — | Lớp xếp chồng — toast · giữ cũ |
| `--core-z-tooltip` | `--core-z-1400` | — | Lớp xếp chồng — tooltip · giữ cũ |
<!-- token:ngu-nghia:ket-thuc -->

**Công khai cho dự án** (ghi đè bằng tệp ngoài vùng Core — [ADR-0144](../adr/0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) quyết định 5): đúng ba token màu `--core-color-bg-primary`, `--core-color-text-on-primary`, `--core-focus-ring-color` (người dùng chốt 2026-11-13); thang bán kính `--core-radius-*` ngữ nghĩa; `--core-font-family-sans`, `--core-font-family-mono`. Token khác là chi tiết nội bộ.

**Suy ra từ `--core-color-bg-primary`** (đổi nền chủ đạo là đổi hết): `-bg-primary-hover` (trộn đen ở sáng, trắng ở tối), `-bg-primary-subtle(-hover)` (trộn với trong suốt), `-text-on-primary-subtle`, `-text-link` (sáng: bí danh; tối: trộn trắng), `-text-link-hover`, `-bg-selected(-hover)`, `-bg-info-subtle`, `-text-info`, `-border-input-focus`, `-border-selected`, `-border-info`, `-icon-primary`, `-icon-info`. Phần trăm trộn nằm ở bảng. Giá trị suy ra lệch bản xem trước vài bậc ở: `-bg-primary-hover` (`#1d4ed8` / `#60a5fa` → `#225bd8` / `#629bf8`), `-text-on-primary-subtle` (`#1e40af` / `#93c5fd` → `#1c4ab0` / `#9dc1fb`), `-bg-selected` (`#eaf1fe` / `#17253f` → `#ebf1fd` / `#0f213e`); các nền nhạt xanh khớp đúng.

### 12.4 Tầng component

Quy ước ở §6.5. Số đo cục bộ đọc từ bản xem trước, chưa có bậc ngữ nghĩa — **đầu vào một lần** cho spec component và partial `_token.scss`; sau khi spec của component viết xong, spec là chủ. Các giá trị còn lại của component là `var()` tới §12.3.

| Component | Token (`--core-…`) | Giá trị |
| --- | --- | --- |
| toolbar | `toolbar-padding-inline` | `0.625rem` |
| pagination | `pagination-height` | `2.625rem` (tối thiểu) |
| pagination | `pagination-item-width` | `2rem` (nút số trang) — bằng `--core-size-control-md`, partial đọc token đó làm mặc định; người dùng chốt 32px 2026-11-17, trước `2.5rem` |
| pagination | `pagination-jump-width` | `2.75rem` (bề rộng ô *Tới trang* — riêng, không dùng chung `--core-pagination-item-width`; `Components/Pagination.md` mục *Kích thước*). Nguồn: số đo cục bộ của mã đang chạy — `pagination/_token.scss`, chuỗi `$jump-width: var(--core-pagination-jump-width, 2.75rem);` — không có trong bản xem trước, chưa duyệt bằng mắt; partial giữ số cục bộ dù thang `--core-size-*` có bậc `--core-size-44` cùng giá trị (ghi 2026-11-17) |
| toolbar (chip) | `toolbar-chip-height` | `1.5rem` (chip *ở trang khác*) |
| toolbar | `toolbar-search-min-width` | `6.25rem` (sàn bề rộng ô tìm khi thanh hẹp — ô tìm co từ `--core-layout-toolbar-search-width` tới sàn này, không dưới; `Components/Toolbar.md` *Responsive*). Nguồn: số đo cục bộ của mã đang chạy — `toolbar/_token.scss`, chuỗi `$search-min-width: var(--core-toolbar-search-min-width, 6.25rem);` — không có trong bản xem trước, chưa duyệt bằng mắt; thang `--core-size-*` không có bậc 100px nên giữ số cục bộ (ghi 2026-11-17) |
| data-grid | `data-grid-pin-offset` | `2.5rem` (cột ghim thứ hai) |
| data-grid | `data-grid-actions-width` | `4.75rem` (cột hành động) |
| button | `button-padding-inline-sm` | `0.625rem` |
| tag | `tag-height` | `1.25rem` |
| filter (chip) | `filter-chip-height` | `1.5rem` |
| switch | `switch-width` · `-height` · `-knob-size` · `-knob-offset` · `-knob-travel` | `2.125rem` · `1.25rem` · `1rem` · `0.125rem` · `0.875rem` |
| checkbox | `checkbox-size` | `1.125rem` |
| radio-group | `radio-group-size` | `1.125rem` (cỡ nút chọn) |
| segmented | `segmented-item-width` · `-padding` | `2.125rem` · `0.125rem` |
| sidenav | `sidenav-item-height` · `-item-height-child` · `-collapsed-item-width` · `-collapsed-item-height` · `-flyout-min-width` · `-child-indent` | `2rem` · `1.875rem` · `2.25rem` · `2.125rem` · `11.875rem` · `1rem` |
| menu | `menu-item-height` | `1.875rem` |
| dialog | `dialog-gap` · `-icon-size` | `1.125rem` · `2.75rem` |
| tooltip | `tooltip-padding-block` · `-padding-inline` · `-offset` | `0.3125rem` · `0.625rem` · `0.375rem` |
| skeleton | `skeleton-height` · `-radius` | `0.625rem` · `0.3125rem` |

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
| (mới) | `--core-color-bg-subtle-hover`, `-bg-track`, `-bg-thumb`, `-bg-sidebar`, `-bg-sidebar-hover`, `-bg-primary-subtle(-hover)`, `-bg-danger-subtle-hover`, `-bg-switch-off`, `-bg-switch-thumb`, `-text-on-primary-subtle`; `--core-elevation-xs`; `--core-radius-dialog`, `-segment`, `-segment-thumb`, `-check`, `-tooltip`; `--core-border-width-control`; `--core-size-icon-xs`, `-icon-stroke`, `-row-header`, `-popover-sm`, `-menu-md`; `--core-layout-toolbar-height`; `--core-motion-duration-pulse`, `-delay-tooltip`, `-ease-in-out`, `-scale-pressed`; `--core-opacity-pressed`, `-busy`, `-loading`, `-pulse`; `--core-typography-leading`, `-tracking-title` |

### 12.6 Tương phản

Tính 2026-11-13, tính lại toàn bảng 2026-11-16 (giải bí danh, `mix` và alpha chồng lớp từ chính §12.2–§12.3; thêm cặp trên nền trang và lớp nổi — nơi nhãn, nút nhạt thật sự đặt); 2026-11-17 thêm cặp của bậc `-raised`, ô chỉ đọc, nhãn trường, icon menu bên và vòng focus trên lớp nổi, cùng cách tính, trên giá trị của §12.3, theo tỉ lệ độ chói tương đối WCAG 2.2; màu có alpha trộn trên nền theo lớp (nền ghi từ dưới lên) trong không gian sRGB như trình duyệt; số làm tròn **xuống** hai chữ số. Ngưỡng: chữ ≥ 4.5, ranh giới control và vòng focus ≥ 3. Tỉ lệ một cặp màu đặc:

```bash
node -e "const L=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};const[a,b]=process.argv.slice(1).map(L);console.log((Math.floor((Math.max(a,b)+.05)/(Math.min(a,b)+.05)*100)/100).toFixed(2))" '#0a0a0a' '#3b82f6'
```

| Cặp | Token (chữ-hay-viền / nền) | Ngưỡng | Sáng | Tối |
| --- | --- | --- | --- | --- |
| Chữ chính trên bề mặt | `text-default` / `surface` | chữ ≥ 4.5 | 18.86 — đạt | 15.62 — đạt |  |
| Chữ chính trên nền trang | `text-default` / `canvas` | chữ ≥ 4.5 | 16.90 — đạt | 19.28 — đạt |  |
| Chữ chính trên hàng đang chọn | `text-default` / `selected` | chữ ≥ 4.5 | 16.65 — đạt | 14.83 — đạt |  |
| Chữ phụ trên bề mặt (tiêu đề cột, mô tả) | `text-subtle` / `surface` | chữ ≥ 4.5 | 5.98 — đạt | 6.78 — đạt |  |
| Chữ phụ trên nền trang (mô tả tiêu đề trang) | `text-subtle` / `canvas` | chữ ≥ 4.5 | 5.36 — đạt | 8.37 — đạt |  |
| Chữ phụ / placeholder trên nền ô nhập | `text-subtle` / `input` | chữ ≥ 4.5 | 5.36 — đạt | 5.55 — đạt |  |
| Chữ phụ trên nút ghost khi rê chuột | `text-subtle` / `subtle-hover` | chữ ≥ 4.5 | 4.90 — đạt | 4.52 — đạt |  |
| Chữ phụ trên hàng rê chuột | `text-subtle` / `surface-hover` | chữ ≥ 4.5 | 5.59 — đạt | 6.18 — đạt |  |
| Chữ phụ trên đường trượt segmented | `text-subtle` / `track` | chữ ≥ 4.5 | 5.16 — đạt | 5.55 — đạt |  |
| Chữ phụ trên nền menu bên (chân menu) | `text-subtle` / `sidebar` | chữ ≥ 4.5 | 5.36 — đạt | 7.33 — đạt |  |
| Chữ chính trên nền menu bên | `text-default` / `sidebar` | chữ ≥ 4.5 | 16.90 — đạt | 16.89 — đạt |  |
| Chữ chính trên núm segmented đang chọn | `text-default` / `thumb` | chữ ≥ 4.5 | 18.86 — đạt | 5.49 — đạt |  |
| Chữ trên nút chính | `text-on-primary` / `primary` | chữ ≥ 4.5 | 5.16 — đạt | 5.38 — đạt |  |
| Chữ trên nút chính khi rê chuột | `text-on-primary` / `primary-hover` | chữ ≥ 4.5 | 5.89 — đạt | 7.13 — đạt |  |
| Chữ xanh trên nền nhạt xanh (đặt trên bề mặt) | `text-on-primary-subtle` / `surface + primary-subtle` | chữ ≥ 4.5 | 6.86 — đạt | 7.36 — đạt |  |
| Chữ xanh trên nền nhạt xanh khi rê (trên bề mặt) | `text-on-primary-subtle` / `surface + primary-subtle-hover` | chữ ≥ 4.5 | 6.29 — đạt | 6.52 — đạt |  |
| Chữ xanh của mục menu đang chọn (trên nền menu bên) | `text-on-primary-subtle` / `sidebar + primary-subtle` | chữ ≥ 4.5 | 6.18 — đạt | 8.04 — đạt |  |
| Chữ đỏ trên bề mặt | `text-danger` / `surface` | chữ ≥ 4.5 | 6.78 — đạt | 8.31 — đạt |  |
| Chữ đỏ trên nền nhạt đỏ (trên bề mặt) | `text-danger` / `surface + danger-subtle` | chữ ≥ 4.5 | 5.65 — đạt | 6.32 — đạt |  |
| Chữ đỏ trên nền nút xám (nút danger viền) | `text-danger` / `subtle` | chữ ≥ 4.5 | 6.07 — đạt | 6.81 — đạt |  |
| Chữ trên nút xác nhận nguy hiểm đặc | `text-on-danger` / `danger` | chữ ≥ 4.5 | 6.78 — đạt | 9.68 — đạt |  |
| Chữ nhãn thành công trên nền nhạt (trên bề mặt) | `text-success` / `surface + success-subtle` | chữ ≥ 4.5 | 4.97 — đạt | 7.21 — đạt |  |
| Chữ nhãn cảnh báo trên nền nhạt (trên bề mặt) | `text-warning` / `surface + warning-subtle` | chữ ≥ 4.5 | 5.00 — đạt | 6.13 — đạt |  |
| Liên kết trên bề mặt | `text-link` / `surface` | chữ ≥ 4.5 | 5.16 — đạt | 5.55 — đạt |  |
| Liên kết trên hàng đang chọn | `text-link` / `selected` | chữ ≥ 4.5 | 4.56 — đạt | 5.27 — đạt |  |
| Chữ trên tooltip (và toast trước 2026-11-18) | `text-inverse` / `inverse` | chữ ≥ 4.5 | 17.01 — đạt | 17.74 — đạt |  |
| Vòng focus trên bề mặt đảo (nút của toast ở lại trước 2026-11-18; chưa nơi dùng hôm nay) | `focus-ring-color-inverse` / `inverse` | không phải chữ ≥ 3 | 4.62 — đạt | 3.29 — đạt |  |
| Vòng focus trên bề mặt | `focus-ring-color` / `surface` | không phải chữ ≥ 3 | 3.62 — đạt | 4.62 — đạt |  |
| Vòng focus trên nền trang | `focus-ring-color` / `canvas` | không phải chữ ≥ 3 | 3.34 — đạt | 5.70 — đạt |  |
| Vòng focus trên nền menu bên | `focus-ring-color` / `sidebar` | không phải chữ ≥ 3 | 3.34 — đạt | 5.00 — đạt |  |
| Vòng focus trên hàng rê chuột | `focus-ring-color` / `surface-hover` | không phải chữ ≥ 3 | 3.45 — đạt | 4.21 — đạt |  |
| Viền ô nhập khi focus trên bề mặt | `border-input-focus` / `surface` | không phải chữ ≥ 3 | 5.16 — đạt | 4.62 — đạt |  |
| Viền ô nhập khi focus — thấp nhất trong mọi nền liền kề (nền sidebar rê, ô nhập, lớp nổi, nền ô focus; cặp thêm 2026-11-17) | `border-input-focus` / `sidebar-hover`, `input-raised`, `bg-input-focus` … | không phải chữ ≥ 3 | 4.23 — đạt | 3.08 — đạt |  |
| Quầng mờ ô nhập khi focus trên bề mặt (phụ trợ, cặp thêm 2026-11-17) | `border-input-focus-halo` / `surface` | không áp dụng — chỉ báo là viền, dòng trên | 1.54 | 1.63 | quầng không là chỉ báo duy nhất — §12.7 mục 8 |
| Nền ô nhập (nghỉ, không viền) trên bề mặt — ranh giới control | `bg-input` / `surface` | không phải chữ ≥ 3 | 1.11 — **KHÔNG đạt** | 1.22 — **KHÔNG đạt** |  |
| Viền ô nhập `color-border-input` trên bề mặt (nếu bật viền) | `border-input` / `surface` | không phải chữ ≥ 3 | 1.47 — **KHÔNG đạt** | 1.65 — **KHÔNG đạt** |  |
| Viền ô tick trên bề mặt | `border-strong` / `surface` | không phải chữ ≥ 3 | 1.80 — **KHÔNG đạt** | 2.99 — **KHÔNG đạt** |  |
| Rãnh công tắc tắt trên bề mặt | `bg-switch-off` / `surface` | không phải chữ ≥ 3 | 1.48 — **KHÔNG đạt** | 1.93 — **KHÔNG đạt** |  |
| Công tắc bật / ô tick đã chọn trên bề mặt | `bg-primary` / `surface` | không phải chữ ≥ 3 | 5.16 — đạt | 4.62 — đạt |  |
| Nền nút xám `color-bg-subtle` trên bề mặt — ranh giới nút | `bg-subtle` / `surface` | không phải chữ ≥ 3 | 1.11 — **KHÔNG đạt** | 1.22 — **KHÔNG đạt** |  |
| Núm tab, núm segmented đang chọn trên đường trượt — ranh giới núm | `bg-thumb` / `track` | không phải chữ ≥ 3 | 1.15 — **KHÔNG đạt** | 2.32 — **KHÔNG đạt** |  |
| Chữ nhãn thành công trên nền nhạt (trên nền trang) | `text-success` / `canvas + success-subtle` | chữ ≥ 4.5 | 4.51 — đạt | 9.79 — đạt |
| Chữ nhãn cảnh báo trên nền nhạt (trên nền trang) | `text-warning` / `canvas + warning-subtle` | chữ ≥ 4.5 | 4.55 — đạt | 8.35 — đạt |
| Chữ đỏ trên nền nhạt đỏ (trên lớp nổi) | `text-danger` / `surface-raised + danger-subtle` | chữ ≥ 4.5 | 5.65 — đạt | 5.21 — đạt |
| Chữ đỏ trên nền nhạt đỏ khi rê chuột (trên lớp nổi) | `text-danger` / `surface-raised + danger-subtle-hover` | chữ ≥ 4.5 | 5.05 — đạt | 4.55 — đạt |
| Chữ đỏ trên nền nhạt đỏ khi rê chuột (trên nền trang) | `text-danger` / `canvas + danger-subtle-hover` | chữ ≥ 4.5 | 4.56 — đạt | 7.25 — đạt |
| Liên kết trên lớp nổi, ô nhập | `text-link` / `surface-raised` | chữ ≥ 4.5 | 5.16 — đạt | 4.54 — đạt |
| Chữ chính trên nút xám, ô nhập đặt trên lớp nổi (2026-11-17) | `text-default` / `surface-raised + subtle-raised` (cùng giá trị `input-raised`) | chữ ≥ 4.5 | 16.90 — đạt | 10.42 — đạt |
| Chữ chính trên nút xám rê chuột, nút bật trên lớp nổi | `text-default` / `surface-raised + subtle-raised-hover` | chữ ≥ 4.5 | 15.44 — đạt | 5.49 — đạt |
| Chữ phụ, placeholder trên nút xám, ô nhập đặt trên lớp nổi | `text-subtle` / `surface-raised + input-raised` | chữ ≥ 4.5 | 5.36 — đạt | 4.52 — đạt |
| Chữ đỏ trên nút xám đặt trên lớp nổi | `text-danger` / `surface-raised + subtle-raised` | chữ ≥ 4.5 | 6.07 — đạt | 5.54 — đạt |
| Chữ chính trên mục rê của lớp nổi (menu, danh sách thả) | `text-default` / `surface-raised + surface-raised-hover` | chữ ≥ 4.5 | 17.62 — đạt | 10.42 — đạt |
| Chữ phụ trên mục rê của lớp nổi | `text-subtle` / `surface-raised + surface-raised-hover` | chữ ≥ 4.5 | 5.59 — đạt | 4.52 — đạt |
| Chữ đỏ trên mục rê của lớp nổi (mục `danger`) | `text-danger` / `surface-raised + surface-raised-hover` | chữ ≥ 4.5 | 6.33 — đạt | 5.54 — đạt |
| Chữ trong ô chỉ đọc (nền trong suốt) — thấp nhất trên `surface`, `surface-raised`, `canvas` | `text-default` / `… + input-readonly` | chữ ≥ 4.5 | 16.90 — đạt | 12.79 — đạt |
| Nhãn trường — thấp nhất trên `surface`, `surface-raised`, `canvas` | `text-label` / … | chữ ≥ 4.5 | 5.36 — đạt | 5.55 — đạt |
| Icon dấu ✓ trên mục rê của lớp nổi | `icon-primary` / `surface-raised + surface-raised-hover` | không phải chữ ≥ 3 | 4.83 — đạt | 3.08 — đạt |
| Icon phụ trên mục rê của lớp nổi | `icon-subtle` / `surface-raised + surface-raised-hover` | không phải chữ ≥ 3 | 5.59 — đạt | 4.52 — đạt |
| Icon mục menu bên không chọn · khi rê | `icon-subtle` / `sidebar` · `sidebar + sidebar-hover` | không phải chữ ≥ 3 | 5.36 · 4.90 — đạt | 7.33 · 5.55 — đạt |
| Nền nút xám, ô nhập trên lớp nổi — ranh giới control | `subtle-raised`, `input-raised` / `surface-raised` | không phải chữ ≥ 3 | 1.11 — **KHÔNG đạt** | 1.22 — **KHÔNG đạt** |
| Viền nét đứt ô chỉ đọc — thấp nhất trên `surface`, `surface-raised`, `canvas` | `border-input-readonly` / … | không phải chữ ≥ 3 | 1.46 — **KHÔNG đạt** | 1.48 — **KHÔNG đạt** |
| Vòng focus trên lớp nổi (cặp thêm 2026-11-17) | `focus-ring-color` / `surface-raised` | không phải chữ ≥ 3 | 3.62 — đạt | 3.78 — đạt |
| Vòng focus `inset` trong mục rê của lớp nổi — mục menu, combobox tô bằng phím | `focus-ring-color` / `surface-raised + surface-raised-hover` | không phải chữ ≥ 3 | 3.45 — đạt | 3.08 — đạt |
| Vòng focus cạnh nền ô nhập, nút xám — thấp nhất trong `input`, `input-raised`, `subtle`, `subtle-raised` | `focus-ring-color` / … | không phải chữ ≥ 3 | 3.34 — đạt | 3.08 — đạt |
| Vòng focus trên mục menu bên rê chuột · hàng đang chọn | `focus-ring-color` / `sidebar + sidebar-hover` · `selected` | không phải chữ ≥ 3 | 3.14 · 3.30 — đạt | 3.78 · 4.39 — đạt |

Độ thấy của bậc `-raised`, không có ngưỡng (rê chuột, khối giữ chỗ không phải ranh giới control): nền mục rê, khối giữ chỗ, nút xám so nền lớp nổi — sáng 1.06 · 1.11 · 1.11, tối 1.22 cả ba; nút xám rê so nút xám nghỉ trên lớp nổi — sáng 1.09, tối 1.89. Liên kết `text-link` tối trên `input-raised`, `surface-raised-hover` chỉ đạt 3.70 — không là cặp dùng: hai nền này không mang chữ liên kết (vai ở §12.3).

**Đã chỉnh để đạt** (người dùng chốt 2026-11-13: sửa chữ và vòng focus, giữ nền và viền đã duyệt; giá trị gần nhất bản xem trước) — tỉ lệ *trước → sau*, sáng / tối:

| Token | Bản xem trước → mới | Cặp bị trượt | Tỉ lệ |
| --- | --- | --- | --- |
| `--core-color-text-on-danger` (tối) | `#ffffff` → `#0a0a0a`, như nút chủ đạo tối | Chữ trên nút xác nhận nguy hiểm đặc | tối 2.77 → 7.13 |
| `--core-color-text-link` (tối) | `#3b82f6` → `#4f8ff7` → `#5492f7` (87% nền chủ đạo + 13% trắng; `#4f8ff7` ở 90% + 10%) | Liên kết trên hàng đang chọn; trên lớp nổi và ô nhập (2026-11-16) | tối 4.15 → 5.05 (hàng chọn); 4.36 → 4.54 (lớp nổi, ô nhập) |
| `--core-color-text-subtle` | sáng `#6e6e73` → `#636366`; tối `#98989f` → `#a3a3aa` | Chữ phụ trên nút ghost rê chuột; trên đường trượt segmented | ghost 4.15 / 3.95 → 4.90 / 4.52; segmented 4.37 → 5.16 (sáng) |
| `--core-color-text-danger`, `--core-color-bg-danger` (sáng) | `#d70015` → `#d60015` → `#ba0012` (`--core-color-red-700`, 2026-11-16) | Chữ đỏ trên nền nhạt đỏ; rê chuột, trên nền trang, hàng rê chuột | sáng 4.49 → 4.52; rê chuột trên nền trang 3.65 → 4.56 |
| `--core-color-text-danger`, `--core-color-bg-danger` (tối) | `#ff6b6b` → `#ff9999` (`--core-color-red-400`, 2026-11-16) | Chữ đỏ trên nền nhạt đỏ, trên lớp nổi, kể cả rê chuột — nút nguy hiểm trong hộp thoại, popover | tối 3.84 → 5.21 (lớp nổi); rê chuột 3.35 → 4.55 |
| `--core-color-text-success` (sáng) | `#1f7a3a` → `#1e7638` (`--core-color-green-700`, 2026-11-16) | Chữ nhãn thành công trên nền nhạt, đặt trên nền trang | sáng 4.28 → 4.51 |
| `--core-color-text-warning` (sáng) | `#9a5b00` → `#955800` (`--core-color-amber-700`, 2026-11-16) | Chữ nhãn cảnh báo trên nền nhạt, đặt trên nền trang | sáng 4.32 → 4.55 |
| `--core-focus-ring-color` | alpha 0.35 / 0.40 → 0.80; tối 0.80 → đặc `--core-color-blue-500` (2026-11-17) | Vòng focus trên bề mặt; tối: trên lớp nổi, trong mục rê của lớp nổi, cạnh ô nhập, nút xám | 1.67 / 1.77 → 3.62 / 3.42; tối 2026-11-17: lớp nổi 2.92 → 3.78, mục rê lớp nổi 2.47 → 3.08 (thấp nhất sáng / tối sau chỉnh: 3.14 / 3.08) |

**Còn dưới ngưỡng** — các cặp không phải chữ giữ có chủ ý, ghi ở §12.7: nền ô nhập, viền `-border-input`, viền ô tick, rãnh công tắc tắt, nền nút xám, núm trên đường trượt; nền nút xám, ô nhập trên lớp nổi (2026-11-17, gộp vào ngoại lệ 1, 5); viền nét đứt ô chỉ đọc (ngoại lệ 7). Vòng focus không có ngoại lệ: mọi cặp vòng focus đạt sau khi chỉnh theme tối 2026-11-17. Chữ trên nút chủ đạo tối `#0a0a0a` / `#3b82f6` — người dùng ghi *chưa xác minh* — đạt 5.38.

### 12.7 Ngoại lệ so với nguồn

Ngoại lệ **có chủ ý** về tương phản không phải chữ — người dùng chốt 2026-11-13 giữ nền và viền đã duyệt bằng mắt (ngoại lệ 6 thêm 2026-11-16; vế lớp nổi của ngoại lệ 1, 5 và ngoại lệ 7 thêm 2026-11-17 theo quyết định lớp nổi tối và hình ô chỉ đọc của người dùng — cùng nguyên tắc, chưa duyệt bằng mắt). Vòng focus không có ngoại lệ. Đây là ngoại lệ có tên của luật web LW3 (§1.1; bảng dịch §1.2 hàng 10), người dùng chốt giữ 2026-11-16 theo [ADR-0153](../adr/0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md) câu hỏi mở 2 — không mang mã nào trong bốn mã của bảng ngoại lệ spec ([ADR-0143](../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 11); spec component trỏ về đây, không lặp lại.

| # | Chỗ | Tỉ lệ sáng / tối (cần ≥ 3) | Vì sao |
| --- | --- | --- | --- |
| 1 | Nền ô nhập `--core-color-bg-input` trên `--core-color-bg-surface` — ô không viền; trên lớp nổi: `--core-color-bg-input-raised` trên `--core-color-bg-surface-raised` | 1.11 / 1.22; lớp nổi 1.11 / 1.22 | Thiết kế đã duyệt 2026-11-13: ô nền xám nhạt không viền; focus có viền `--core-color-border-input-focus` ≥ 3 và vòng focus ≥ 3 |
| 2 | Viền `--core-color-border-input` | 1.47 / 1.65 | Mặc định không vẽ (ô không viền) |
| 3 | Viền ô tick `--core-color-border-strong` | 1.80 / 2.99 | Ô đã chọn đổi nền chủ đạo ≥ 3; hình tick là kênh thứ hai |
| 4 | Rãnh công tắc tắt `--core-color-bg-switch-off` | 1.48 / 1.93 | Núm trắng nổi bóng; trạng thái còn có `aria-checked` và nhãn chữ bên cạnh |
| 5 | Nền nút xám `--core-color-bg-subtle` trên bề mặt; trên lớp nổi: `--core-color-bg-subtle-raised` trên `--core-color-bg-surface-raised` | 1.11 / 1.22; lớp nổi 1.11 / 1.22 | Nút có nhãn chữ (≥ 4.5) hoặc icon kèm `aria-label` |
| 6 | Núm tab, núm segmented đang chọn `--core-color-bg-thumb` trên `--core-color-bg-track` | 1.15 / 2.32 | Núm nổi bóng `--core-elevation-xs`; chữ trên núm ≥ 4.5; trạng thái chọn còn có `aria-selected` / `aria-checked`; núm segmented còn viền `--core-segmented-selected-border` (`Components/Segmented.md`) |
| 7 | Viền nét đứt ô chỉ đọc `--core-color-border-input-readonly` trên `--core-color-bg-surface`, `-bg-surface-raised`, `-bg-canvas` | 1.46 / 1.48 (thấp nhất trong ba nền) | Hình chỉ đọc người dùng chốt 2026-11-17: ô trong suốt khác hẳn ô sửa được nền xám — hình dạng là kênh thứ hai; chữ trong ô ≥ 4.5; `readonly` thật; ô vẫn nhận focus, vòng focus ≥ 3 trên bề mặt |
| 8 | Quầng mờ quanh ô nhập khi focus `--core-color-border-input-focus-halo` trên `--core-color-bg-surface` (và các nền khác của ô) | 1.54 / 1.63 (sáng thấp nhất 1.48 trên menu bên rê; tối thấp nhất 1.47 trên lớp nổi) | Người dùng chốt 2026-11-17 (*mỏng mờ khi click*): quầng là phần phụ trợ, không phải chỉ báo focus. Chỉ báo đạt SC 1.4.11 là viền `--core-color-border-input-focus` 1px ≥ 3:1 với nền liền kề cùng nền ô đổi sang `-bg-input-focus` (hai dòng *Viền ô nhập khi focus* ở §12.6); vòng bàn phím ở control khác vẫn ≥ 3:1, không ngoại lệ |
