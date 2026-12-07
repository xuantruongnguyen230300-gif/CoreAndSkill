---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0153 — Nguồn hình thức của FE là Apple Human Interface Guidelines, phần Components, dịch sang web: HIG cấp nguyên tắc chứ không cấp giá trị; phần chung và mục macOS của mỗi trang là chuẩn, mục iOS, iPadOS, visionOS, watchOS, tvOS không là chuẩn; mỗi quy tắc dịch ghi trang HIG nguồn hoặc ghi *suy diễn*; danh sách luật web giữ trên HIG; không vật liệu kính; không tài sản Apple; dòng *Mốc nguồn* trỏ trang HIG kèm ngày đọc; bảng ngoại lệ giữ bốn mã

> **Trạng thái:** Đã chấp nhận (2026-11-16) · Tạm hoãn một phần bởi [ADR-0171](0171-nhanh-du-an-backdrop-filter-chi-o-core-card-tru-the-so-lieu-nen-dac-du-phong-do-cuon-tren-gpu-theo-adr-0146-va-thu-tay-khong-dat-thi-lui-cong-f79-chi-mien-card.md) (2026-11-23)

## Bối cảnh

### Người dùng chốt ngày 2026-11-16

Người dùng chốt lấy Apple Human Interface Guidelines (HIG), trang *Components*, làm chuẩn hình thức của repo, *"dành cho bản web"*, kèm lời: *"tôi cảm thấy HIG rất đẹp và muốn áp dụng cho repo này, tất nhiên vẫn phải giữ lại các quy tắc của web làm theo hướng tốt nhất cho tôi"*. Giữ nguyên: tự dựng trên token CSS ba tầng và Angular CDK, màu chủ đạo `#2563eb`, phông Inter, icon Lucide, không thêm thư viện UI.

**Danh sách luật web giữ trên HIG ở quyết định 6 do phiên chính lập từ câu trên, kiến trúc sư rà lại khi viết ADR này. Người dùng chốt nguyên tắc, chưa duyệt từng mục** — cột *Chốt từ trước* của bảng đó ghi mục nào người dùng đã chốt ở một quyết định cũ.

### Cái gì đổi so với ADR-0143

- [ADR-0143](0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 1 đặt nguồn là *ngôn ngữ iOS đơn giản do CoreAndSkill tự dựng*. Ngôn ngữ đó không có văn bản nào ngoài prototype — thôi được đọc sau W2 — và chính `docs/Design/DESIGN.md`. Bảng *Ngoại lệ so với nguồn hình thức* (quyết định 11) đo chỗ khác *ngôn ngữ iOS đơn giản của `DESIGN.md`*, tức đo `DESIGN.md` với chính nó. ADR-0143 đã ghi cái giá đó: *mất chuẩn đo bên ngoài*.
- HIG trả lại một chuẩn bên ngoài, thành chữ, mỗi component một trang. Nhưng nó viết cho ứng dụng gốc trên nền tảng Apple — đơn vị pt, control của hệ thống, vật liệu kính, cài đặt hệ điều hành — không viết cho trình duyệt.

### Đọc HIG ngày 2026-11-16 — kiến trúc sư, chỉ đọc

Mỗi trang đọc được ở dạng Markdown bằng cách thêm đuôi `.md` vào URL:

```bash
# Chỉ đọc. <trang> là đoạn cuối URL — components (mục lục), buttons, alerts, accessibility…
curl -sL https://developer.apple.com/design/human-interface-guidelines/<trang>.md
```

Trang *Components* chia tám nhóm: content, layout-and-organization, menus-and-actions, navigation-and-search, presentation, selection-and-input, status, system-experiences. Đọc trọn: `buttons`, `alerts`, phần đầu `materials`, hai bảng cỡ và bảng tương phản của `accessibility`. Đọc tiêu đề và câu in đậm: `toggles`, `segmented-controls`, `tab-views`, `text-fields`, `lists-and-tables`, `sheets`, `menus`, `popovers`, `sidebars`, `toolbars`, `pickers`, `progress-indicators`, `search-fields`, `focus-and-selection`, `keyboards`, `motion`, `dark-mode`, `layout`, `color`, `offering-help`, `pointing-devices`.

| Trang HIG — mục | HIG nói (diễn lại) | So với `docs/Design/` hôm nay |
| --- | --- | --- |
| `accessibility` — Mobility | Cỡ control mặc định / tối thiểu: iOS, iPadOS 44×44 / 28×28 pt; **macOS 28×28 / 20×20 pt** | Control 32 và 28 (`docs/Design/DESIGN.md:108`) nằm trong dòng macOS |
| `accessibility` — Vision | Cỡ chữ mặc định / tối thiểu: **macOS 13 / 10 pt**, iOS 17 / 11 pt. Tương phản theo WCAG mức AA: 4.5:1 tới 17 pt, 3:1 từ 18 pt hay chữ đậm | Chữ nền 13 (`docs/Design/DESIGN.md:112`); mục tiêu tương phản cùng ngưỡng (`docs/Design/DESIGN.md:64`) |
| `buttons` — Best practices | Vùng bấm tối thiểu 44×44 pt *như luật chung*, cho mọi cách nhập kể cả con trỏ; visionOS 60×60 | **Khác** dòng macOS của `accessibility` — hai trang HIG nói khác nhau |
| `buttons` — Style, Role | Kiểu nổi bật cho hành động khả năng cao nhất, một tới hai nút mỗi view; phân biệt bằng kiểu, không bằng cỡ; bốn vai *normal*, *primary*, *cancel*, *destructive*; không giao vai *primary* cho hành động phá huỷ; nút tự dựng phải có trạng thái nhấn | Cùng hướng với hiệu ứng nhấn ở `docs/Design/DESIGN.md:168` — chưa đối chiếu từng dòng `Button.md` |
| `buttons` — macOS | Tooltip hiện khi rê chuột lên nút; nút mở cửa sổ hay view khác thêm dấu `…` sau nhãn | Rê chuột và tooltip có trong HIG — ở mục macOS |
| `alerts` — Buttons | Nút mặc định cuối hàng, Huỷ đầu hàng; Esc huỷ; Huỷ không là nút mặc định; **kiểu *destructive* chỉ cho thao tác phá huỷ người dùng không chủ ý chọn** | Thứ tự [Huỷ][Xác nhận] của ADR-0143 quyết định 7 khớp; nút `danger` khi xác nhận thao tác người dùng vừa chủ ý chọn (`docs/Design/Components/Dialog.md:85`) **khác** |
| `materials` | Liquid Glass cho lớp điều khiển và điều hướng nổi trên nội dung; biến thể *regular* làm mờ nội dung bên dưới; vật liệu chuẩn dùng làm mờ và *vibrancy* | Trái [ADR-0146](0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md) quyết định 7 |
| `dark-mode` — Best practices | Tránh bộ chọn giao diện sáng, tối riêng của ứng dụng | Core có `data-core-color` với `light`, `dark`, `auto`, mặc định `light` ([ADR-0018](0018-thang-trung-tinh-sang-va-theme-mac-dinh.md)) |
| `segmented-controls`, `tab-views` — macOS | Chuyển view ở vùng chính dùng tab view; tab view trông như một hộp kèm segmented control ở mép trên; tối đa sáu tab | Tab dạng đường trượt và núm (người dùng chốt 2026-11-16, `docs/Design/DESIGN.md:251`) khớp hình tab view của macOS khi giữ vai `tablist` |
| `sidebars` — macOS | Cân nhắc tự ẩn, hiện thanh bên khi cửa sổ đổi cỡ | Khớp menu bên tự thu hẹp dưới 1100px (ADR-0143 quyết định 6) |
| `lists-and-tables` — macOS | Bấm tiêu đề cột để sắp xếp; cho đổi cỡ cột; cân nhắc màu hàng xen kẽ | Đổi cỡ cột khớp [ADR-0150](0150-datagrid-doi-co-cot-bang-tay-cam-o-tieu-de-go-lop-core-fiori-cuoi-dot-component.md); màu hàng xen kẽ chưa xét |
| `buttons`, `alerts`, `menus`, `tab-views` | Viết hoa kiểu tiêu đề (*title-style capitalization*) | Quy tắc chính tả tiếng Anh |
| Mọi trang | Bảng *Change log* theo ngày; không số phiên bản. `buttons` sửa gần nhất ngày 2025-12-16, cho Liquid Glass. Chân trang ghi bản quyền Apple | Mốc của HIG chỉ có thể là ngày đọc |

**Chưa đọc:** văn bản giấy phép Apple Design Resources — đường dẫn thử trong lượt này trả trang không tồn tại. Quyết định 8 không dùng tài sản Apple nào, nên không dựa vào văn bản đó.

## Quyết định

### Nguồn và cách đọc

1. **Người dùng chốt: nguồn hình thức của FE là Apple HIG, phần Components, dịch sang web — thay *ngôn ngữ iOS đơn giản* ở ADR-0143 quyết định 1.** Phần hiện thực của quyết định 1 giữ: token CSS ba tầng, Angular CDK, không gói UI ngoài `@angular/cdk`, bo tròn theo thang, mỗi bóng tối đa hai lớp, nền phẳng. Màu chủ đạo (ADR-0143 quyết định 4), icon Lucide, phông Inter, không thêm gói ([ADR-0144](0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) quyết định 6, 7, 8) giữ nguyên.
2. **HIG là nguồn nguyên tắc, không là nguồn giá trị.** HIG quyết: thứ bậc nhấn mạnh, vai của nút, phản hồi khi tương tác, nhãn và câu chữ, cách hiện trạng thái — kể cả trạng thái không dùng được —, độ rõ. Mọi giá trị — màu, bo, cỡ, khoảng cách, thời lượng — chỉ ở bảng token của `docs/Design/DESIGN.md` (ADR-0144 quyết định 1); HIG không cấp số nào thẳng vào bảng. Một số HIG nêu muốn thành token thì qua `design-expert`, ghi *Lịch sử quyết định* như mọi lần đổi giá trị.
   - **Lựa chọn của kiến trúc sư:** đọc 1 pt của HIG là 1px CSS là **suy diễn** — ở độ phóng 100%, cả hai là một điểm logic của màn; HIG không nói gì về CSS.
3. **Mỗi trang đọc hai phần: phần chung (không gắn nền tảng) và mục macOS là chuẩn; mục iOS, iPadOS, visionOS, watchOS, tvOS không là chuẩn.** macOS là nền tảng gần web desktop nhất: con trỏ, rê chuột, tooltip, bàn phím đầy đủ, cửa sổ đổi cỡ. Mục nền tảng khác chỉ được trích làm tham khảo — chẳng hạn hành vi màn hẹp — và hàng trích ghi *suy diễn*.
   - Trang nền tảng thiết kế (`accessibility`, `color`, `dark-mode`, `materials`, `motion`, `layout`, `typography`…) đọc kèm khi một trang Components trỏ tới, hoặc khi nó quyết một luật ở quyết định 6.
   - **Lựa chọn của kiến trúc sư:** phần chung và mục hay dòng macOS nói khác nhau thì **dòng macOS thắng** — cụ thể hơn. Ví dụ: `buttons` nói 44×44 pt như luật chung, `accessibility` cho macOS 28×28 pt; Core theo dòng macOS (LW8).
4. **Mỗi quy tắc dịch sang web ghi trang HIG nguồn; điều HIG không nói mà CoreAndSkill suy ra thì ghi đúng chữ *suy diễn*.** Không câu nào trong `docs/` viết *HIG quy định* cho điều HIG không viết. Không chép nguyên văn hay ảnh của HIG vào repo — chân trang ghi bản quyền Apple —; diễn lại bằng tiếng Việt, kèm đoạn cuối URL của trang trong dấu backtick (ví dụ `buttons`).
5. **Mốc của HIG là ngày đọc.** Mỗi hàng của bảng dịch (quyết định 10) và mỗi dòng *Mốc nguồn* (quyết định 11) ghi ngày đọc. HIG đổi không tự kéo `docs/Design/` đổi: đọc lại là một lượt có chủ đích của `design-expert`, như nâng phiên bản Lucide (ADR-0144 quyết định 6).

### Luật web giữ trên HIG

6. **Người dùng chốt nguyên tắc *giữ quy tắc web*: các luật dưới đây thắng HIG khi hai bên khác.** Chỗ CoreAndSkill khác HIG vì một luật trong bảng ghi **một lần** ở bảng dịch của `DESIGN.md`, không lặp ở từng spec. Mã `LW<n>` chỉ dùng trong ADR này và bảng dịch; chữ `W1`…`W6` của ADR-0143 là tên đợt, không liên quan.

   | Mã | Luật web | HIG nói gì — trang | CoreAndSkill | Chốt từ trước |
   | --- | --- | --- | --- | --- |
   | LW1 | Focus thấy được, dùng trọn bằng bàn phím — WCAG 2.2 SC 2.4.7, 2.1.1; mẫu tương tác của WAI-ARIA APG | `focus-and-selection`, `keyboards`: dùng hiệu ứng focus của hệ thống, hỗ trợ Full Keyboard Access. `alerts`: Huỷ không là nút mặc định | Vòng focus theo token `--core-focus-ring-*` trên mọi control. Hộp xác nhận đặt focus vào nút Huỷ lúc mở theo APG — trên web, nút có focus nhận Enter | Focus Huỷ: ADR-0143 quyết định 7 |
   | LW2 | Nội dung hiện khi rê chuột **hoặc** khi focus đóng được, rê vào được, không tự tắt — WCAG 2.2 SC 1.4.13 | `buttons`, `offering-help` — macOS: tooltip khi rê chuột | Tooltip hiện cả khi focus bằng phím | Menu bên thu hẹp: ADR-0143 quyết định 6 (người dùng) |
   | LW3 | Tương phản WCAG 2.2 AA: chữ 4.5:1, chữ lớn 3:1; thành phần giao diện và vòng focus 3:1 — SC 1.4.3, 1.4.11 | `accessibility`: dùng ngưỡng WCAG AA cho chữ | Tính ở `DESIGN.md` §12.6, cả hai theme. Sáu cặp không phải chữ dưới 3:1 ở `DESIGN.md` §12.7 là ngoại lệ người dùng đã duyệt; ADR này không mở lại — *Câu hỏi còn mở* 2 | Người dùng 2026-11-13, 2026-11-16 |
   | LW4 | Giảm chuyển động theo `prefers-reduced-motion` — SC 2.3.3 | `motion`, `accessibility`: tôn trọng Reduce Motion | Khối giảm chuyển động toàn cục, `DESIGN.md` §7 | ADR-0139 quyết định 11, giữ ở ADR-0143 |
   | LW5 | Theme sáng, tối chọn trong ứng dụng: `data-core-color` với `light`, `dark`, `auto`, mặc định `light` | `dark-mode`: tránh bộ chọn giao diện riêng của ứng dụng | Giữ bộ chọn và mặc định `light` — ứng dụng chạy trong trình duyệt, trên máy dùng chung | ADR-0018; ADR-0143 quyết định 3 |
   | LW6 | Bố cục đáp ứng theo điểm ngắt có tên và truy vấn vùng chứa — F58 | `layout`: theo size class, không theo thiết bị | Điểm ngắt `$bp-*` ở `_spacing.scss`; menu bên tự thu hẹp dưới `$bp-nav` | Người dùng 2026-11-13 (`DESIGN.md` §6.3) |
   | LW7 | Bố cục không dịch chuyển khi tương tác — CLS bằng 0 | Không nêu thành luật — *suy diễn* | `DESIGN.md` §9.1 | Người dùng, ADR-0146 quyết định 6 |
   | LW8 | Mật độ gọn đã duyệt thay vùng bấm 44 pt: control 32 và 28px, hàng bảng 32px, thanh trên 42px, menu bên 212 và 56px, chữ nền 13px. Vùng bấm tối thiểu 24×24px — WCAG 2.2 SC 2.5.8 | `buttons`: 44×44 pt như luật chung. `accessibility` dòng macOS: control mặc định 28×28, tối thiểu 20×20 pt; chữ mặc định 13 pt | Theo dòng macOS và SC 2.5.8; 44 pt không áp | Người dùng 2026-11-13 (ADR-0143 quyết định 5, 6) |
   | LW9 | Phần tử HTML có ngữ nghĩa trước; control tự dựng mang vai, thuộc tính ARIA theo APG | HIG nói về control của hệ thống — không có tương đương web | Chuẩn chung ở [`../wiki-core/fe/15-accessibility.md`](../wiki-core/fe/15-accessibility.md) | Chuẩn đang có của repo, chưa ADR nào chốt riêng |
   | LW10 | i18n: chuỗi qua khoá dịch; tiếng Việt có dấu chồng, chữ dài hơn bản tiếng Anh; viết hoa chữ đầu câu | `buttons`, `alerts`, `menus`, `tab-views`: viết hoa kiểu tiêu đề tiếng Anh | Không viết hoa kiểu tiêu đề; nhãn không cắt chữ tiếng Việt | Khoá dịch: chuẩn đang có của repo. Vế viết hoa: **lựa chọn của kiến trúc sư** |
   | LW11 | Ngân sách hiệu năng — ADR-0146, [ADR-0151](0151-nguong-doi-trang-datagrid-700-ms-o-co-100-cpu-4x-do-cuon-co-cong-bang-banh-xe-tren-trang-chi-co-luoi.md): không `backdrop-filter`, bóng tối đa hai lớp, chuyển động chỉ `transform`, `opacity` | `materials`: Liquid Glass, vật liệu chuẩn, làm mờ, *vibrancy* | Quyết định 7 | ADR-0146 quyết định 7–9 — kiến trúc sư; người dùng duyệt cổng hiệu năng |
   | LW12 | Tài sản có giấy phép dùng được trên web, tự phục vụ: phông Inter (OFL-1.1), icon Lucide (ISC) | `buttons`, `dark-mode`, `menus`: dùng SF Symbols; HIG dựa trên phông hệ thống SF | Quyết định 8 | Người dùng 2026-11-13 (ADR-0144 quyết định 6, 7) |

7. **Không vật liệu kính.** Liquid Glass, vật liệu chuẩn, làm mờ và *vibrancy* của `materials` không làm. Trên web, làm mờ là `backdrop-filter` — đã cấm ở ADR-0146 quyết định 7 — và *vibrancy* là trộn màu với nền bên dưới bằng `mix-blend-mode`; Core không dùng cả hai, lý do thuộc nhóm `hieu-nang`. Lớp điều khiển và điều hướng — thanh trên, menu bên, thanh công cụ, lớp nổi — dùng nền đặc, tách lớp bằng bóng tối đa hai lớp hay viền mảnh, như `DESIGN.md` §5.1. Đây là hàng LW11 của bảng dịch; spec không lặp lại.
8. **Không tài sản Apple.** Không đưa vào repo phông SF (SF Pro, SF Compact, SF Mono, New York), ký hiệu SF Symbols, logo Apple, ảnh hay video của trang HIG, mẫu Figma hay Sketch của Apple Design Resources. Không đặt tên token, component, lớp CSS theo tên thương hiệu hay tên vật liệu của Apple. Inter thay họ SF, Lucide thay SF Symbols (ADR-0144 quyết định 6, 7).
   - Chồng phông dự phòng có `system-ui` (`src/FE/src/styles/sinh-nguyen-thuy.css`, chuỗi `--core-font-stack-sans: Inter, system-ui`) giữ: nó nhờ hệ điều hành vẽ bằng phông của máy, repo không phát tán tệp phông nào.
   - Muốn dùng một tài sản Apple về sau thì qua F77 — đọc giấy phép trong chính tệp — và người dùng duyệt từng mục, mã `phap-ly`.
   - **Kiểu dáng thương mại (trade dress) chưa kiểm.** Một giao diện cố ý trông giống ứng dụng Apple có thể chạm quyền về kiểu dáng; kiến trúc sư không thẩm định được điều đó. Đây là rủi ro cần luật sư xem trước khi thương mại hoá một sản phẩm dựng trên Core.

### Thứ bậc, bảng dịch, spec

9. **Thứ bậc mới, thay bảng ở ADR-0143 quyết định 2:**

   | Bậc | Nguồn | Quyết gì |
   | --- | --- | --- |
   | 1 | Nghiệp vụ hiện có — spec màn đã duyệt, hợp đồng dưới `docs/contracts/` | Như ADR-0143 quyết định 2 — giữ |
   | 2 | `docs/Design/` | Mọi quyết định hình thức và tương tác: bảng token, danh sách luật web và bảng dịch HIG → web ở `DESIGN.md` §1, spec component, spec màn |
   | 3 | Apple HIG — phần chung và mục macOS của các trang Components, cùng trang nền tảng thiết kế chúng trỏ tới; theo ngày đọc | Nguồn nguyên tắc: `docs/Design/` viết theo nó; chỗ `docs/Design/` khác nó là một hàng `luật web LW<n>` của bảng dịch, hoặc một hàng ngoại lệ có mã ở spec |
   | 4 | Prototype đã duyệt ngày 2026-11-13 | Đầu vào một lần, đã dùng xong: giá trị đã vào bảng token giữ, không tính lại theo HIG |

   - **Quyết định đã chốt trước ADR này — của người dùng hay của kiến trúc sư trong một ADR — không tự lật vì HIG nói khác.** Bảng dịch ghi điểm va kèm trang HIG; người dùng chốt từng điểm. Giữ thì thành một hàng `luật web` mới hay một ngoại lệ có mã; theo HIG thì sửa spec như mọi lần đổi giá trị. Cho tới lúc người dùng chốt, hiện trạng giữ.
10. **Bảng dịch HIG → web nằm ở `DESIGN.md` §1, giữa hai dấu mốc `<!-- hig-web:bat-dau -->` và `<!-- hig-web:ket-thuc -->`.**
    - Cột, thứ tự cố định vì lệnh P2 đọc theo vị trí: `# · Chủ đề · Trang HIG — mục · HIG nói (diễn lại) · Quy tắc web của CoreAndSkill · Loại · Ngày đọc`.
    - *Loại* là đúng một trong `dịch` (HIG nói, web theo sau khi đổi đơn vị hay cơ chế), `suy diễn` (HIG không nói), `luật web LW<n>` (HIG nói khác, luật web thắng). *Trang HIG* là đoạn cuối URL trong dấu backtick, hoặc `—` khi *Loại* là `suy diễn`.
    - Danh sách luật web của quyết định 6 chép vào `DESIGN.md` §1 làm bản sống, trỏ ADR này làm lý do — như `DESIGN.md` §9.2 với ADR-0146.
    - **Lựa chọn của kiến trúc sư:** bảng ở `DESIGN.md`, không ở `docs/Design/CLAUDE.md` — tệp sau là bộ luật luôn đọc của `design-expert` và có ngưỡng cỡ (§23 của `.claude/check-docs.sh`); `DESIGN.md` mở theo chủ đề. Không tệp mới.
    - `design-expert` viết, lượt Opus; mốc *định nghĩa gốc* đặt ở đầu bảng và một dòng ở `docs/OWNERSHIP.md` §3 thêm cùng lượt.
11. **Dòng *Mốc nguồn* đổi nghĩa: nó nói component theo trang HIG nào, đọc ngày nào; giá trị lấy từ khối nào của prototype thì ghi tiếp sau, như hôm nay.** Khác ADR-0143 quyết định 10 và `docs/Design/CLAUDE.md` §6, dòng mới **là** chuẩn đối chiếu nguyên tắc: bảng ngoại lệ của spec đo theo trang HIG nó nêu. Spec vẫn đứng trên HIG theo quyết định 9 — đo là để thấy chỗ khác, không để HIG thắng.
    - Giữ: mở đầu `**Mốc nguồn:**`, đúng một dòng mỗi spec sống, đặt dưới dòng **Nền**, miễn spec `📐` và `kind: lich-su`. Mục §29 của `.claude/check-docs.sh` (F81) đếm đúng điều đó và không đổi.
    - Dòng mới phải có: chữ `HIG`; đoạn cuối URL của ít nhất một trang trong dấu backtick, hoặc cụm *không có trang tương ứng* kèm *suy diễn*; ngày đọc. Khuôn chính thức do `design-expert` viết ở `docs/Design/CLAUDE.md` §6. Ví dụ:

      ```text
      **Mốc nguồn:** HIG `buttons` (đọc 2026-11-16); giá trị: bản xem trước đã duyệt 2026-11-13, khối "NÚT"; token: nhóm `--core-button-*`.
      **Mốc nguồn:** HIG không có trang tương ứng — suy diễn từ `lists-and-tables` (đọc 2026-11-16); giá trị: tự dựng.
      ```

    - Spec sống chưa tới lượt giữ dạng cũ tới lượt của nó; §29 vẫn xanh vì nó chỉ đếm.
12. **Bảng *Ngoại lệ so với nguồn hình thức* giữ tên, khuôn cột và bốn mã của ADR-0143 quyết định 11 — `nghiep-vu`, `tro-nang`, `hieu-nang`, `phap-ly` —, cùng người duyệt của từng mã. Chuẩn đo đổi:** một hàng là chỗ component khác **trang HIG ở dòng *Mốc nguồn* của nó, đã dịch theo bảng dịch** — không còn *khác ngôn ngữ iOS đơn giản* hay *khác bản xem trước*.
    - Chỗ khác đã có hàng `luật web LW<n>` ở bảng dịch thì spec không lặp lại.
    - Hàng hiện có đo theo bản xem trước được xét lại ở lượt viết dòng *Mốc nguồn* mới của chính spec đó.
13. **Thứ tự nút [Huỷ][Xác nhận] của ADR-0143 quyết định 7 giữ — nay có nguồn ngoài là `alerts`.** Nút `danger` khi xác nhận một thao tác người dùng vừa chủ ý chọn khác `alerts`: đó là điểm va thứ nhất của bảng dịch, hiện trạng giữ tới khi người dùng chốt — *Câu hỏi còn mở* 1.

## Phép thử — lệnh, không là cổng mới

[ADR-0114](0114-bo-so-no-luat-ve-rules-viec-ton-sang-issues-review-khong-sinh-viec-stop-chan-review-mot-lan-go-nhanh-chua-co-src.md): chưa có vi phạm thật nào, nên không dựng cổng. Điều không kiểm được bằng máy — một hàng *dịch* có diễn đúng ý trang HIG không, một câu có gán cho HIG điều HIG không viết không — là việc của người đọc trang và `core-reviewer`.

```bash
# Chạy ở gốc repo, chỉ đọc.
# P1 — spec sống còn dòng Mốc nguồn chưa trỏ HIG (quyết định 11).
#      Hôm nay in mọi spec sống; PASS sau lượt của design-expert: không in dòng nào.
for f in $(grep -L '^kind: lich-su' docs/Design/Components/*.md); do LC_ALL=C grep -m1 -qE '^(🚧|✅) ' "$f" && grep -m1 '^\*\*Mốc nguồn:\*\*' "$f" | grep -qv 'HIG' && echo "$f"; done
# P2 — hàng bảng dịch có Loại (cột 6) ngoài ba giá trị, hoặc không trang HIG (cột 3) mà không ghi suy diễn (quyết định 4, 10).
#      PASS: lệnh đầu không in dòng nào VÀ lệnh sau in số lớn hơn 0. Hôm nay bảng chưa có.
sed -n '/<!-- hig-web:bat-dau -->/,/<!-- hig-web:ket-thuc -->/p' docs/Design/DESIGN.md | grep '^| ' | tail -n +3 | LC_ALL=C awk -F'|' '$7 !~ /dịch|suy diễn|luật web LW[0-9]+/ || ($4 !~ /`[a-z][a-z0-9-]*`/ && $7 !~ /suy diễn/)'
sed -n '/<!-- hig-web:bat-dau -->/,/<!-- hig-web:ket-thuc -->/p' docs/Design/DESIGN.md | grep '^| ' | tail -n +3 | wc -l
# P3 — tài sản Apple trong mã (quyết định 8). PASS: không in dòng nào — đúng hôm nay.
grep -rliE 'SF Pro|SF Compact|SF Mono|SF Symbols' src/FE/src src/FE/public
# P4 — vật liệu kính ở dạng khai báo CSS (quyết định 7). PASS: không in dòng nào — đúng hôm nay.
grep -rnE '(backdrop-filter|mix-blend-mode)[[:space:]]*:' src/FE/src --include=*.scss --include=*.css
```

### Luật sinh ra — dòng ở `RULES-*.md` viết khi bảng dịch và khuôn *Mốc nguồn* mới về, mã cấp lúc đó

| Luật | Tệp | Mức | Ép bằng gì | Trạng thái |
| --- | --- | --- | --- | --- |
| Mỗi hàng bảng dịch ghi trang HIG hoặc `suy diễn` | `RULES-DOCS.md` | MUST | Lệnh P2 — `design-expert` chạy cuối lượt sửa bảng; `core-reviewer` đọc khi soát | `🕳️` — kích hoạt cổng khi một hàng thiếu tới được commit |
| Dòng *Mốc nguồn* của spec sống trỏ trang HIG kèm ngày đọc | `RULES-FE.md`, cạnh F81 | MUST | §29 đếm dòng (F81, giữ); vế *trỏ HIG*: lệnh P1, `design-expert` | `🕳️` — kích hoạt: thêm điều kiện vào §29 khi một dòng thiếu tới được commit sau lượt chuyển |
| Không tài sản Apple trong repo | `RULES-FE.md`, cạnh F77 | MUST NOT | F77 — đọc giấy phép trước khi tài sản vào repo; lệnh P3; review | `🕳️` |
| Không `mix-blend-mode` trong Core FE | `RULES-FE.md`, gộp vào dòng `backdrop-filter` của ADR-0146 | MUST NOT | Review; bộ đo máy dev của ADR-0146; lệnh P4 | `🕳️` — kích hoạt như ADR-0146 quyết định 13 |

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Giữ ADR-0143, ghi một dòng *lấy cảm hứng từ HIG* ở `DESIGN.md` §1; không bảng dịch, không trỏ trang

Đây là phương án đơn giản nhất.

**Được:** không lượt tài liệu nào; không spec nào đổi dòng mốc.

**Mất:**
- *Theo HIG* thành câu không kiểm được: không trang nào được nêu, nên người sau trích HIG cho điều HIG không viết, hoặc trích mục iOS — 44 pt, công tắc chỉ trong hàng danh sách — để đòi đổi mật độ đã chốt.
- Bảng ngoại lệ vẫn đo `DESIGN.md` với chính nó; cái giá *mất chuẩn đo bên ngoài* của ADR-0143 còn nguyên.

**Vì sao loại:** người dùng chọn HIG làm chuẩn, không làm cảm hứng; một chuẩn không trích được trang là chuẩn không đo được.

### Phương án B — HIG thay mọi thứ, kể cả vùng bấm 44 pt, vật liệu kính, giao diện theo hệ thống, viết hoa kiểu tiêu đề

**Được:** trung thành tối đa; mọi câu hỏi hình thức có câu trả lời trong HIG; hình gần ảnh minh hoạ của HIG nhất.

**Mất:**
- Control và hàng bảng từ 32px lên 44px: lưới 100 dòng dài thêm 1.200px, trái mật độ người dùng chốt (ADR-0143 quyết định 5); chính HIG cho macOS control 28 pt.
- Làm mờ dưới thanh dính và lớp phủ tốn mỗi khung, đúng chỗ prototype đã bỏ vì hiệu năng; trái ADR-0146 quyết định 7.
- Bỏ bộ chọn theme là phá hợp đồng `data-core-color` và ADR-0018.
- Viết hoa kiểu tiêu đề không có nghĩa trong tiếng Việt.

**Vì sao loại:** người dùng nói rõ giữ quy tắc web; và con số 44 pt là của iOS, không phải của macOS.

### Phương án C — Spartan làm chuẩn hình thức

**Được:** gần kiểu dáng ban đầu của prototype — style *nova* của Spartan.

**Mất:** Spartan là thư viện, chuẩn của nó là mã; [ADR-0144](0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) đã loại dùng nó, và một chuẩn không dùng được mã của chính nó chỉ còn là ảnh chụp.

**Vì sao loại:** người dùng đã đổi sang HIG.

### Phương án D — Chép nguyên tinh thần iOS, không dịch: đọc mục iOS làm chuẩn

**Được:** đúng chữ *iOS* của ADR-0143; ít chỗ phải đổi tên.

**Mất:** web desktop có con trỏ, phím, cửa sổ đổi cỡ — mục iOS không viết cho chúng. Sheet trượt từ đáy, thanh tab đáy, action sheet là mẫu cảm ứng, trái khung menu bên và hộp thoại giữa màn đang chạy.

**Vì sao loại:** mục macOS của chính HIG đã viết cho đúng hoàn cảnh đó.

### Phương án E — Bảng dịch ở một tệp mới dưới `docs/Design/`

**Được:** `DESIGN.md` không dài thêm.

**Mất:** thêm một tệp phải trỏ, phải khai chủ, phải giữ nhãn; `DESIGN.md` §1 đã là chỗ khai nguồn và thứ bậc.

**Vì sao loại:** không mua thêm gì so với một mục trong tệp đã có.

## Hệ quả

### Tích cực

- Có lại chuẩn đo bên ngoài: mỗi spec nêu một trang đọc được, bảng ngoại lệ đo theo trang đó.
- Phần lớn hình thức đã duyệt — mật độ, chữ 13, thứ tự nút hộp xác nhận, menu bên tự thu hẹp, đổi cỡ cột — khớp mục macOS của HIG; đổi nguồn không kéo theo đổi giá trị token.
- Ranh giới HIG ↔ web viết thành danh sách có mã; điểm va không quyết ngầm.
- Không thêm phụ thuộc, không thêm cổng, không đổi API công khai của component.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Một phần vẻ đẹp người dùng thấy ở HIG không mang sang được** | Ảnh minh hoạ của HIG hôm nay dựa vào Liquid Glass, phông SF, SF Symbols — cả ba ADR này không làm. Thứ mang sang là nguyên tắc; người dùng có thể thấy kết quả *không giống HIG*. Phần nào của vẻ đẹp đó người dùng muốn — chưa hỏi |
| **Chuẩn ngoài đổi không báo** | HIG không có phiên bản; Apple sửa trang theo hệ điều hành mới. Mỗi lần đọc lại là một lượt việc; không đọc lại thì mốc cũ dần |
| **Dạng `.md` không có cam kết** | Đường đọc Markdown không được Apple công bố như một giao diện ổn định; mất nó thì đọc HTML |
| **Đúng HIG không đo được bằng máy** | Lệnh P1, P2 chỉ kiểm có trỏ trang, không kiểm diễn đúng ý; một hàng *dịch* sai đi qua mọi lệnh |
| **Thêm một lượt viết lại tài liệu** | Mọi spec sống đổi dòng *Mốc nguồn* và xét lại bảng ngoại lệ — lần đổi nguồn thứ ba trong một tuần sau Fiori và ngôn ngữ iOS đơn giản; component có thể đổi theo các hàng *dịch*, số chỗ chưa đo |
| **Điểm va chờ người dùng** | Mỗi điểm HIG khác một quyết định đã chốt là một câu hỏi; tới lúc trả lời, spec mang hai chuẩn cùng lúc |
| **Rủi ro kiểu dáng thương mại chưa kiểm** | Không ai trong repo thẩm định được; chỉ thấy khi thương mại hoá |

### Dấu hiệu quyết định này bắt đầu sai

- Hàng `suy diễn` của bảng dịch nhiều hơn hàng `dịch` — HIG không nói đủ cho web, chuẩn ngoài lại thành chuẩn tự đặt.
- Hàng `luật web` mới mọc thêm sau mỗi lượt component — HIG va web liên tục, *theo HIG* chỉ còn là tên gọi.
- Người dùng chê *không giống HIG* ở mốc duyệt, và nguyên nhân là một luật LW — mật độ, không kính.
- Một lượt đọc lại HIG đòi sửa nhiều spec cùng lúc.
- Luật sư nêu vấn đề kiểu dáng thương mại.

### Rút lui nếu sai

1. **Một quy tắc HIG không hợp web:** thêm một hàng `luật web` ở bảng dịch kèm một dòng [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md); người dùng duyệt. Không cần ADR mới.
2. **Bỏ HIG làm nguồn:** ADR mới; bảng dịch ở `DESIGN.md` thành lịch sử; dòng *Mốc nguồn* đổi lại một lượt theo lệnh P1. Giá trị token không phụ thuộc HIG nên không đổi. Component đã sửa theo một hàng *dịch* giữ hay đảo từng cái bằng lịch sử git — cái giá tăng theo số component đã sửa.
3. **Kiểu dáng thương mại có vấn đề:** đổi phần hình dễ nhận diện nhất — bo, bóng, núm trượt — bằng giá trị ở bảng token (ADR-0144 quyết định 4); màn không đổi.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | Người dùng chọn HIG làm chuẩn. Đã đo: đọc HIG ngày 2026-11-16 — chỗ khớp, chỗ va ở *Bối cảnh*; lệnh P3, P4 không in dòng nào hôm nay. **Chưa đo:** bao nhiêu spec và component đổi theo các hàng *dịch*; giấy phép Apple Design Resources; kiểu dáng thương mại |
| 2 | Phương án đơn giản hơn, vì sao không đủ | A — một dòng *cảm hứng HIG* — không trích được trang, nên không đo được và mở cửa cho trích sai |
| 3 | Chi phí vận hành thêm | Bảng dịch phải giữ; đọc lại HIG theo lượt; mỗi điểm va là một câu hỏi cho người dùng. Không gói, không cổng, không chi phí lúc chạy |
| 4 | Ai bảo trì | `design-expert`: bảng dịch, danh sách LW bản sống, dòng *Mốc nguồn*, bảng ngoại lệ. Kiến trúc sư: danh sách LW, mã `hieu-nang`, dòng luật. `frontend-expert`: component. `test-engineer`: ca lưới giao diện theo spec. Người dùng: điểm va, kiểu dáng thương mại |
| 5 | Rút lui thế nào | Mục *Rút lui nếu sai* — một hàng `luật web`; hay ADR mới, dòng mốc đổi lại theo lệnh P1, token và API không đổi |
| 6 | Có buộc Core biết nghiệp vụ không | Không — nguồn hình thức là hạ tầng giao diện, trung tính nghiệp vụ |

## Câu hỏi còn mở — trả lời ghi ở bảng dịch của `DESIGN.md`, không sửa ADR này

1. **Nút `danger` trên hộp xác nhận một thao tác người dùng vừa chủ ý chọn** (`docs/Design/Components/Dialog.md:85`; ADR-0143 quyết định 7 — lựa chọn của kiến trúc sư). `alerts` khuyên không dùng kiểu *destructive* khi người dùng đã chủ ý chọn thao tác phá huỷ, để Return xác nhận nhanh. **Đề xuất của kiến trúc sư: giữ `danger`** — trên web focus lúc mở ở nút Huỷ (LW1), nên lý do *Return xác nhận nhanh* không áp, và màu đỏ là kênh thứ hai cho một thao tác không hoàn tác được.
2. **Sáu cặp tương phản không phải chữ dưới 3:1** (`docs/Design/DESIGN.md:742`) và câu 2 ở `docs/Design/DESIGN.md:235`. LW3 giữ WCAG 2.2 AA trên HIG; sáu cặp là ngoại lệ người dùng đã duyệt. **Đề xuất của kiến trúc sư:** giữ, ghi chúng là ngoại lệ của LW3 ở bảng dịch — đóng câu hỏi mã lý do mà không thêm mã thứ năm.
3. **Danh sách LW1–LW12** — người dùng chốt nguyên tắc, chưa duyệt từng mục. **Đề xuất:** duyệt nguyên danh sách. Mọi mục trừ LW9, LW10 đã có người dùng hay một ADR chốt từ trước; LW9 và vế khoá dịch của LW10 là chuẩn đang có của repo; vế viết hoa của LW10 là lựa chọn của kiến trúc sư, mới ở ADR này.

## ADR cũ — phần nào còn hiệu lực

| ADR | Quan hệ | Hết | Còn |
| --- | --- | --- | --- |
| [0143](0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) | Sửa một phần | Quyết định 1 vế *nguồn là ngôn ngữ iOS đơn giản*; quyết định 2 bảng bậc — thay bằng quyết định 9 ở đây; quyết định 10 vế *dòng nói component lấy hình từ khối nào của prototype*; quyết định 11 vế *chuẩn đo: khác prototype hay khác ngôn ngữ iOS đơn giản* | Quyết định 1 vế hiện thực — token ba tầng, CDK, không gói UI, bo, bóng tối đa hai lớp, nền phẳng; quyết định 2 bậc nghiệp vụ và vế *Fiori, NXT không là nguồn*; quyết định 3–9; 10 vế *một dòng mỗi spec sống, miễn `📐` và `kind: lich-su`*; 11 bốn mã và người duyệt; 12; 13 |

ADR-0144 và ADR-0146 không đổi trạng thái: quyết định 1, 7, 8 ở đây dựa trên chúng, không sửa chúng.

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Quyết định đã chốt; chưa tệp nào dưới `docs/Design/` và chưa mã nào đổi theo.

**Lượt viết ADR này sửa:** tệp này, [`muc-luc.md`](muc-luc.md), dòng trạng thái của ADR-0143.

| Có thật hôm nay | Sẽ thành | Khi nào | Ai |
| --- | --- | --- | --- |
| `docs/Design/CLAUDE.md:23` — §1: nguồn là ngôn ngữ iOS đơn giản | Nguồn là HIG phần Components, dịch sang web, trỏ ADR này | Lượt Design kế | `design-expert` |
| `docs/Design/CLAUDE.md:161` — §5: bảng ba bậc | Bốn bậc của quyết định 9 | Cùng lượt | `design-expert` |
| `docs/Design/CLAUDE.md:218`, `docs/Design/Templates/Components.md:72`, `docs/Design/Templates/ListScreen.md:205` — bảng ngoại lệ đo *khác bản xem trước hay khác ngôn ngữ iOS đơn giản* | Đo theo trang HIG ở dòng *Mốc nguồn*, đã dịch — quyết định 12 | Cùng lượt | `design-expert` |
| `docs/Design/CLAUDE.md:230`, `docs/Design/Templates/Components.md:62` — khuôn dòng *Mốc nguồn* hai dạng theo bản xem trước | Khuôn theo quyết định 11 | Cùng lượt | `design-expert` |
| `docs/Design/DESIGN.md:9` — dải nhãn đầu tệp; `docs/Design/DESIGN.md:25` — §1 thứ bậc | Nguồn HIG; danh sách LW bản sống; bảng dịch giữa dấu mốc `hig-web` | Cùng lượt, Opus | `design-expert` |
| `docs/Design/COMPONENTS.md:9` — dải nhãn: nguồn là ngôn ngữ iOS đơn giản | Nguồn HIG | Cùng lượt | `design-expert` |
| Dòng `**Mốc nguồn:**` của spec sống — lệnh P1 in từng tệp | P1 không in dòng nào; bảng ngoại lệ từng spec xét lại | Từng spec | `design-expert` |
| `docs/Design/Components/Dialog.md:85` — thứ tự nút ghi là *của iOS*, `danger` cho thao tác nguy hiểm | Nguồn `alerts`; `danger` theo câu trả lời câu hỏi 1 | Sau khi người dùng chốt | `design-expert` |
| `docs/Design/DESIGN.md:235`, `docs/Design/DESIGN.md:742` — câu hỏi mã lý do, sáu cặp tương phản | Theo câu trả lời câu hỏi 2 | Sau khi người dùng chốt | `design-expert` |
| `docs/OWNERSHIP.md` §3 không có dòng cho bảng dịch | Một dòng, chủ là `DESIGN.md` | Cùng lượt bảng dịch | Kiến trúc sư — `design-expert` không ghi ngoài `docs/Design/` |
| `docs/RULES-DOCS.md`, `docs/RULES-FE.md` không có dòng cho bốn luật ở *Luật sinh ra* | Bốn dòng mang `🕳️`, mã cấp lúc viết | Khi bảng dịch và khuôn mốc mới về | Kiến trúc sư |
| Component dưới `src/FE/src/app/shared/components/` theo hình hôm nay | Sửa theo hàng *dịch* có đổi của bảng dịch; API công khai giữ (ADR-0143 quyết định 12) | Sau bảng dịch | `frontend-expert`; `test-engineer` sửa ca lưới giao diện theo spec |
| `.claude/CLAUDE.md:82`, `README.md:29` — trỏ ADR-0143 cho nguồn hình thức | Thêm đường dẫn ADR này | Lượt kế | Phiên chính |

## Liên quan

- [ADR-0143](0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) — nguồn hình thức trước, thứ bậc, bốn mã ngoại lệ.
- [ADR-0144](0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) — bảng token là nguồn giá trị duy nhất; Lucide, Inter; không thư viện UI.
- [ADR-0146](0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md), [ADR-0151](0151-nguong-doi-trang-datagrid-700-ms-o-co-100-cpu-4x-do-cuon-co-cong-bang-banh-xe-tren-trang-chi-co-luoi.md) — ngân sách hiệu năng, cấm `backdrop-filter`.
- [ADR-0018](0018-thang-trung-tinh-sang-va-theme-mac-dinh.md) — theme mặc định `light`.
- [`../RULES-FE.md`](../RULES-FE.md) F77, F81; [`../wiki-core/fe/15-accessibility.md`](../wiki-core/fe/15-accessibility.md).
