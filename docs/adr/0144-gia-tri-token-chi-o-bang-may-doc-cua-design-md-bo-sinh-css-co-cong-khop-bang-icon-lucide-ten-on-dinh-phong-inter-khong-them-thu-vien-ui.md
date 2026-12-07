---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0144 — Giá trị token chỉ sống ở bảng máy đọc của `DESIGN.md`; một bộ sinh không phụ thuộc phát CSS tầng nguyên thuỷ và ngữ nghĩa, một cổng CI so CSS với bảng; tầng component về partial của component; dự án hạ nguồn ghi đè token công khai bằng tệp ngoài vùng Core; icon Lucide vẽ bằng dữ liệu SVG trong `CoreIcon`, khoá bằng tên ổn định đang lưu ở API; phông Inter tự phục vụ; không thêm thư viện UI nào

> **Trạng thái:** Đã chấp nhận (2026-11-13) · Sửa một phần bởi [ADR-0156](0156-repo-core-chi-giu-script-dung-database-core-go-tep-bu-du-lieu-database-tu-seed-cu-dung-lai.md) (2026-11-17) · Tạm hoãn một phần bởi [ADR-0165](0165-nhanh-du-an-dat-navy-dong-nen-vua-lam-mac-dinh-bang-token-core-them-token-nhan-va-phan-loai-cho-tag-badge-avatar-the-so-lieu-khong-gop-ve-main.md) (2026-11-19) · Bổ sung bởi [ADR-0174](0174-bieu-do-core-boc-echarts-nap-dong-chi-canvas.md) (2026-11-27)

## Bối cảnh

### Người dùng chốt ngày 2026-11-13

[ADR-0143](0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) ghi hướng người dùng chốt: không thư viện UI, tự dựng ngôn ngữ iOS đơn giản trên token CSS ba tầng và Angular CDK, giá trị từ prototype đã duyệt. Phần ADR này nhận:

| Người dùng chốt | Ghi ở |
| --- | --- |
| Bảng token máy đọc ở `DESIGN.md` là nguồn giá trị duy nhất, sinh ra CSS token Core; có cổng *CSS sinh khớp bảng* | Quyết định 1–4 |
| Icon Lucide (ISC); tên icon ổn định ở tầng API, FE ánh xạ sang SVG, **BE không đổi seed** | Quyết định 6 |
| Phông Inter (OFL-1.1) tự phục vụ, chữ nền 13px | Quyết định 7 |
| Không thêm Tailwind, Spartan brain hay helm, `@ng-icons/*`, `class-variance-authority`, `tailwind-merge` | Quyết định 8 |
| Dự án hạ nguồn đổi theme bằng tệp ghi đè token ngoài `Core/` ([ADR-0016](0016-phan-phoi-core-bang-clone.md)) | Quyết định 5 |

### Hiện trạng đọc ngày 2026-11-13

| Đo gì | Kết quả |
| --- | --- |
| Giá trị token sống ở đâu | Luật D30 ở [`../RULES-DOCS.md`](../RULES-DOCS.md) và `check-docs.sh` §20: giá trị chỉ ở `DESIGN.md`. Nhưng `DESIGN.md` hôm nay tự khai giá trị nằm ở bảng ánh xạ JSON dưới `scripts/chep-nxt/`, và [`../Design/CLAUDE.md`](../Design/CLAUDE.md) §8 nói theo bảng đó — hai chỗ nói khác nhau, cổng không đỏ vì nó chỉ cấm gán literal ngoài `DESIGN.md` |
| CSS token | Các tệp `src/FE/src/styles/sinh-*.css` do công cụ chép NXT phát — tầng tham số Horizon, nguyên thuỷ, ngữ nghĩa, chuyển động, câu khai lớp. ADR-0143 gỡ công cụ |
| Tầng component | Hai dạng cùng sống: mã riêng đọc qua partial `_token.scss` ([ADR-0138](0138-token-tang-component-doc-kem-mac-dinh-tu-partial-canh-component-core-khong-gan-o-root-hay-host-siet-ngan-sach-initial.md) quyết định 2, 3; F73); CSS từng sinh đọc `var(--core-<tên>-…, <bí danh>)` tại chỗ — phép B3 của ADR-0139 |
| Icon | `src/FE/src/app/shared/components/icon/sinh-du-lieu-icon.ts` (dữ liệu SAP-icons v5, từng sinh) và `icon-ten.ts` (chuỗi `export function toIconName(`); seed menu Core mang tên SAP-icons v5 — `home`, `settings`, `group`, `role`, `key`, `building` — theo [`../contracts/meta-menu.md`](../contracts/meta-menu.md) §1.3, icon mặc định `record` |
| Phông | `src/FE/src/styles/_font.scss` (chuỗi `Plus Jakarta Sans`), tệp `.woff2` và giấy phép OFL của Plus Jakarta Sans, JetBrains Mono dưới `src/FE/public/fonts/` |
| Ngân sách | `src/FE/angular.json`: `initial` cảnh báo 600 kB, lỗi 700 kB (chuỗi `"maximumWarning": "600kB"`) |
| Giấy phép tài sản | F77 — đọc giấy phép **trong chính tệp** trước khi tài sản vào repo, mỗi nguồn một dòng nhật ký ([ADR-0141](0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md) quyết định 38). Lucide và Inter **chưa** qua bước này |

### Lượt thử Spartan thật — ngày 2026-11-13

Trước khi chốt, người dùng cho chạy một lượt thử Spartan UI trên một ứng dụng Angular riêng ngoài repo, ghim cùng `@angular/*` 21.2.26 và `@angular/cdk` 21.2.14 như repo; một máy Windows 8 nhân, số đo một lần chạy. Kết quả là cơ sở của phương án B, C dưới đây; báo cáo ở thư mục tạm của phiên, không vào repo.

## Quyết định

### Nguồn giá trị và bộ sinh

1. **Người dùng chốt: giá trị của mọi token tầng nguyên thuỷ và ngữ nghĩa chỉ sống ở bảng máy đọc trong [`../Design/DESIGN.md`](../Design/DESIGN.md).** D30 và `check-docs.sh` §20 giữ nguyên; câu *giá trị sống ở bảng ánh xạ máy đọc* của [`../Design/CLAUDE.md`](../Design/CLAUDE.md) §8 sửa theo, `design-expert` W1.
   - **Lựa chọn của kiến trúc sư — dạng bảng:** bảng Markdown thường nằm giữa hai dấu mốc chú thích HTML, mỗi tầng một bảng. Bảng nguyên thuỷ: tên token, giá trị, ghi chú. Bảng ngữ nghĩa: tên token, giá trị sáng, giá trị tối, vai. Giá trị ngữ nghĩa chỉ là tên một token nguyên thuỷ; literal chỉ ở bảng nguyên thuỷ. Người đọc thấy một bảng, bộ sinh thấy cùng bảng đó — không có bản thứ hai.
   - Tên token theo [ADR-0132](0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md) quyết định 1: tiền tố `--core-`, đoạn sau thuộc danh sách nhóm đóng của `DESIGN.md` §1.
   - Kích thước khai bằng `rem`, để phóng to trình duyệt có tác dụng — TK-D5 dựa vào điều đó; độ dày viền giữ `px`.
   - **Giá trị khởi đầu** chép từ khối `:root` và khối tối trong style.css của prototype, quy đổi sang tên `--core-*`; màu chủ đạo, mật độ gọn theo ADR-0143 quyết định 4, 5. `design-expert`, lượt Opus, W1.
2. **Một bộ sinh là script Node dưới `scripts/`, không gói npm nào; đọc `DESIGN.md`, phát CSS dưới `src/FE/src/styles/`.**
   - Phát: tầng nguyên thuỷ — tệp **duy nhất** trong `src/` mang literal màu; tầng ngữ nghĩa — giá trị sáng ở `:root`, giá trị tối ở `:root[data-core-color='dark']` và trong `@media (prefers-color-scheme: dark)` cho `:root[data-core-color='auto']` — đúng hợp đồng theme đang chạy (ADR-0143 quyết định 3).
   - **Tầng component không do bộ sinh phát.** Mặc định của mỗi token tầng component nằm ở partial `_token.scss` của chính component, theo ADR-0138 quyết định 2, 3 và F73. B3 của ADR-0139 hết cùng công cụ chép; CSS từng sinh chuyển sang partial ở lượt viết lại của chính component (W4).
   - **Tất định:** cùng bảng cho cùng từng byte, xuống dòng LF. Dòng đầu mỗi tệp phát ra nói tệp sinh từ `DESIGN.md` bằng script nào, sửa bảng rồi chạy lại.
   - **Dừng, không đoán:** không thấy dấu mốc; bảng 0 hàng; tên trùng; bí danh trỏ một tên không có; token màu thiếu giá trị tối; giá trị ngoài cú pháp cho phép.
   - Đường dẫn script và tệp đầu ra vào khối `core-paths`; tên do `frontend-expert` đặt.
   - **Đây không phải cờ *tệp sinh* của đợt NXT:** không danh sách đầu ra nào miễn luật. Tệp nguyên thuỷ được miễn F71 bằng tên tệp ở bảng miễn trừ của [`../wiki-core/fe/trien-khai/05-gate.md`](../wiki-core/fe/trien-khai/05-gate.md) §8, như mọi tệp token trước đợt NXT; tệp ngữ nghĩa không mang literal nên không cần miễn.
3. **Cổng *CSS sinh khớp bảng*** — một section mới của `scripts/fe-gate.sh` chạy bộ sinh ở chế độ kiểm: sinh vào bộ nhớ, so từng byte với tệp đã commit; khác là đỏ. Cả hai đầu vào nằm trong repo, nên cổng **chạy ở CI**, ở job FE đang có.
   - Canary theo T6, T12: một ca xanh; một ca sửa một byte của CSS phát ra thì đỏ; một ca bảng rỗng thì đỏ; một ca bí danh trỏ tên lạ thì đỏ.
   - Cổng này thay chỗ chặn sửa tay mà chế độ `--kiem` của công cụ chép từng giữ — chỉ chạy ở máy có bản chụp — nên nó không phải loại cổng mới mà [ADR-0114](0114-bo-so-no-luat-ve-rules-viec-ton-sang-issues-review-khong-sinh-viec-stop-chan-review-mot-lan-go-nhanh-chua-co-src.md) cấm dựng khi chưa có vi phạm. Mã luật cấp lúc viết dòng ở [`../RULES-FE.md`](../RULES-FE.md).
4. **Đổi một giá trị:** sửa bảng ở `DESIGN.md`, ghi dòng *Lịch sử quyết định* của tệp đó, chạy bộ sinh, commit cả bảng lẫn CSS. Đổi màu thì `design-expert` tính lại tỉ lệ ở `DESIGN.md` §12.6 cùng lượt — ADR-0132 quyết định 9 giữ: không phép kiểm tương phản bằng máy.

### Dự án hạ nguồn

5. **Dự án đổi theme bằng một tệp CSS ghi đè đặt ngoài mọi đường dẫn của khối `core-paths`, nạp sau CSS của Core, không nằm trong lớp nào.** Tệp chỉ gán token mà `DESIGN.md` đánh dấu *công khai cho dự án* — ba token màu chủ đạo, thang bán kính, họ phông. Gán token khác là dựa vào chi tiết nội bộ, không được giữ qua tag. Đây là cơ chế mà [ADR-0125](0125-ca-thu-muc-styles-fe-vao-core-paths-bang-mau-du-an-cho-co-che-rieng.md) quyết định 3 để ngỏ. Thư mục và cách nạp do `frontend-expert` đặt, ghi ở [`../quy-uoc/repo-artifact.md`](../quy-uoc/repo-artifact.md) mục vùng sở hữu tệp.

### Icon

6. **Người dùng chốt: icon Lucide, vẽ bằng dữ liệu SVG trong component `CoreIcon` đang có.**
   - **Một bảng dữ liệu icon, khoá bằng tên ổn định.** Tên ổn định là tên đang lưu ở API và đang gọi trong mã — tên của hợp đồng menu (`home`, `settings`, `group`, `role`, `key`, `building`, mặc định `record`) và mọi tên mã FE dùng hôm nay. Mỗi mục mang tên Lucide nguồn và dữ liệu đường vẽ. **Lựa chọn của kiến trúc sư:** ánh xạ *tên cũ → Lucide* là một cột của chính bảng dữ liệu, không là bảng thứ hai — lý lẽ *một nguồn của tên* ở [`../contracts/meta-menu.md`](../contracts/meta-menu.md) §1.3 giữ: thêm một icon là sửa đúng một chỗ.
   - **Icon mới về sau** lấy tên ổn định bằng chính tên Lucide.
   - **BE không đổi:** seed, script bù, hợp đồng dây giữ nguyên. Thẻ `meta-menu.md` §1.3 chỉ đổi chữ — *tên SAP-icons bộ v5* thành *tên icon ổn định của Core* — kiến trúc sư sửa ở W3.
   - **Vẽ:** `<svg viewBox="0 0 24 24">`, nét `currentColor`, không tô, đầu và nối nét tròn, độ dày nét là token; chế độ tương phản cưỡng bức tô `CanvasText`. Kiểu hợp tên giữ — gõ sai tên trong template là lỗi biên dịch; `toIconName` giữ cho tên đến từ BE, tên lạ không vẽ và bản dev cảnh báo.
   - **Không gói npm:** đường vẽ chép từ một phiên bản Lucide ghim; phiên bản ghi ở đầu tệp dữ liệu; văn bản giấy phép ISC đặt dưới `src/FE/public/giay-phep/`. Tệp dữ liệu SAP-icons v5 và giấy phép của nó rời repo cùng lượt.
   - **Điều kiện trước khi tệp vào repo (F77):** kiến trúc sư đọc giấy phép trong gói và trong tệp SVG của đúng phiên bản ghim, ghi một dòng ở [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md). Hai nguồn nói khác nhau thì không chép, hỏi người dùng.
   - [`../Design/Icons.md`](../Design/Icons.md) viết lại: bộ Lucide, bảng tên ổn định ↔ Lucide, cách thêm icon — `design-expert`, W1.

### Phông

7. **Người dùng chốt: Inter tự phục vụ cho họ sans, chữ nền 13px.**
   - Bản biến thiên trục `wght`, kiểu đứng, hai dải `latin` và `vietnamese`, như cách đang làm với Plus Jakarta Sans; tệp `.woff2` ở `src/FE/public/fonts/`, `@font-face` ở `_font.scss`, văn bản OFL-1.1 cạnh tệp. Nguồn tải và phiên bản ghi ở `DESIGN.md` §3.
   - **F77 trước khi tệp vào repo:** kiến trúc sư đọc bảng `name` của tệp phông — bản ghi 0, 7, 13, 14 —, như lượt đọc phông 72 của ADR-0141, ghi một dòng nhật ký.
   - Plus Jakarta Sans và tệp OFL của nó rời repo. **Lựa chọn của kiến trúc sư:** JetBrains Mono giữ cho chữ mono — người dùng không chốt khác, và tệp đang tự phục vụ.
   - Ngoại lệ pháp lý `phong` của ADR-0141 quyết định 35 hết: không còn phông nào chờ pháp lý.
   - Đo dấu chồng tiếng Việt ở mật độ gọn một lần với Inter 13px, theo phép đo của ADR-0132 quyết định 13; ghi kết quả ở `DESIGN.md` §3.

### Phụ thuộc

8. **Người dùng chốt: đợt này không thêm gói nào vào `src/FE/package.json`** — không Tailwind, PostCSS plugin, `@spartan-ng/*`, `class-variance-authority`, `clsx`, `tailwind-merge`, `tw-animate-css`, `@ng-icons/*`, `lucide*`, `@fontsource*`. Component dựng trên `@angular/cdk` đã có. Một component khó cần thư viện về sau thì theo luật thư viện chuyên dụng của [`../wiki-core/fe/05-component-library.md`](../wiki-core/fe/05-component-library.md) §2 — mỗi ca một ADR.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — HeroUI

**Được:** bộ component hoàn chỉnh, hình bo tròn, bóng nhẹ gần ngôn ngữ đã chọn.

**Mất:** HeroUI là thư viện React; không có bản Angular. Dùng nó là nhúng React vào ứng dụng Angular, hoặc viết lại theo nó — tức tự dựng.

**Vì sao loại:** không dùng được trên nền tảng của repo.

### Phương án B — Spartan UI thật: `@spartan-ng/brain` từ npm, lớp `helm` do CLI chép vào repo, Tailwind v4

Số đo của lượt thử ngày 2026-11-13 — *Bối cảnh*:

**Được:**
- Hành vi có sẵn đã đo bằng Playwright: Esc đóng, bẫy focus, trả focus của hộp thoại; tooltip khi hover và khi focus; phím mũi tên, Home, End của tabs; lọc của combobox; gõ để nhảy mục của select.
- Brain 1.9.0 khai peer `@angular/* >=21 <23`, không xung đột với CDK 21.2.14.
- Nối `--radius`, màu chủ đạo, họ phông ở một chỗ thì mọi component đổi theo.

**Mất:**
- **Phụ thuộc kéo theo:** brain bắt buộc Tailwind v4, `tw-animate-css`, `clsx`; helm cần `class-variance-authority` (Apache-2.0), `tailwind-merge`, và `@ng-icons/*` — bản 35 trở lên đòi Angular 22, CLI 1.9.0 chỉ nhận dưới 34. Gói brain và CLI không mang tệp giấy phép; giấy phép của repo gốc chưa đọc.
- **Bundle:** ứng dụng thử với 16 component cộng router — `initial` 735 kB thô, khoảng 152 kB truyền, vượt trần lỗi 700 kB của repo. JS thêm khoảng 458 kB thô so với nền có router: brain khoảng 122, helm khoảng 104, CDK khoảng 103, `tailwind-merge` khoảng 28. CSS khoảng 89 kB khi có 21 thư mục helm — CSS tăng theo **số thư mục chép vào repo**, không theo số component dùng.
- **Cascade:** preflight của Tailwind chồng lên reset của repo; utility theo công thức tài liệu nằm ngoài mọi lớp nên thắng mọi `core.*`; khai `spartan.utilities` tạo một lớp cha đứng trước `core` nên utility lại thua reset — phải là lớp con của `core`. `provideSpartanHlm()` đặt `usePopover: false` cho **mọi** lớp nổi CDK, đè lên lớp nổi top layer của ADR-0132 quyết định 11.
- **Sở hữu:** khoảng 21 thư mục helm, khoảng 209 KB mã nguồn, vào repo; chạy lại CLI với `--force` xoá sửa tay — đúng bài học tệp sinh của đợt NXT. Chiều cao control viết cứng trong class, nên mật độ gọn bền chỉ bằng cách sửa helm.
- **Phủ:** brain không có badge, card, table, pagination, sidebar; menu thả của helm dùng thẳng `@angular/cdk/menu`. Lưới, khung, thẻ, nhãn — phần lớn giao diện quản trị — vẫn tự dựng.

**Vì sao loại:** người dùng chốt không thư viện sau khi xem số đo. Ngân sách vượt trần lỗi, hai hệ cascade chồng nhau, và repo lại sở hữu một khối mã mà một công cụ ghi đè được.

### Phương án C — Spartan chỉ cho component có hành vi trong brain

**Được:** giữ hành vi có sẵn cho khoảng mười component khó — button, input, tabs, dialog, tooltip, popover, checkbox, switch, select, combobox; bundle nhỏ hơn B.

**Mất:** vẫn kéo Tailwind, preset toàn cục, `usePopover: false` toàn cục; hai hệ style song song — token Core cho phần tự dựng, utility cho phần Spartan — mà mọi thay đổi hình phải khớp cả hai.

**Vì sao loại:** giữ gần như mọi cái giá của B, mua ít hơn.

### Phương án D — Viết tay CSS token, không bộ sinh, review canh

Đây là phương án đơn giản nhất.

**Được:** không script, không cổng mới.

**Mất:** mỗi giá trị nằm hai chỗ — bảng ở `DESIGN.md` và CSS —; khối tối chép tay hai lần, cho `dark` và cho `auto` trong truy vấn hệ điều hành; lệch giữa hai chỗ không ai bắt.

**Vì sao loại:** bộ sinh nhỏ, và nó cho một cổng chạy ở CI thay chỗ chặn sửa tay vừa gỡ.

### Phương án E — Giữ giá trị ở một tệp JSON ngoài `DESIGN.md`, như bảng ánh xạ của đợt Fiori

**Được:** máy đọc dễ hơn bảng Markdown.

**Mất:** hoặc giá trị nằm hai chỗ, hoặc `DESIGN.md` chỉ trỏ — trái D30; `design-expert` viết hai tệp cho một quyết định.

**Vì sao loại:** D30, và chính chỗ lệch chữ đang có giữa D30 và `Design/CLAUDE.md` §8.

### Phương án F — Giữ dữ liệu icon SAP-icons v5

**Được:** không lượt nào cho icon.

**Mất:** glyph tô đặc trên lưới 16 khác hẳn nét mảnh của ngôn ngữ đã chọn.

**Vì sao loại:** người dùng chốt Lucide.

### Phương án G — Đổi tên icon ở API sang tên Lucide

**Được:** khoá bảng icon trùng tên Lucide; không cột tên nguồn.

**Mất:** seed menu đổi lần thứ ba trong một tuần, thêm cặp script bù và script đảo, dự án hạ nguồn đổi seed của mình.

**Vì sao loại:** người dùng chốt BE không đổi seed.

### Phương án H — Icon bằng gói chạy lúc chạy (`lucide-angular`, `@ng-icons/lucide`)

**Được:** không chép đường vẽ tay.

**Mất:** một phụ thuộc mới, ràng phiên bản Angular, đăng ký icon lúc chạy — cho vài chục icon.

**Vì sao loại:** cái giá vận hành lớn hơn phần việc nó thay.

## Hệ quả

### Tích cực

- Một nguồn giá trị, đọc được bởi người và máy; cổng của nó chạy ở CI.
- Dự án hạ nguồn có cơ chế đổi theme mà không sửa tệp nào của Core.
- Không phụ thuộc mới; ngân sách bundle không bị thư viện kéo lên.
- Hợp đồng menu, seed, script của BE không đổi.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Bộ sinh là mã phải giữ** | Một script đọc bảng Markdown: đổi khuôn bảng là đổi script; một lỗi phân tích bảng cho ra CSS sai mà bảng vẫn đúng — canary chỉ bắt các ca đã nghĩ tới |
| **`DESIGN.md` lớn hơn và nhạy hơn** | Sửa văn xuôi gần dấu mốc có thể làm bộ sinh dừng; người sửa phải chạy bộ sinh |
| **Tên icon ở API không còn là tên của bộ icon** | `group` vẽ hình `users` của Lucide; người đọc seed phải tra bảng để biết hình |
| **Chép đường vẽ tay** | Lucide sửa một glyph thì repo không nhận; nâng phiên bản là một lượt có chủ đích |
| **Không kiểm tương phản bằng máy** | Như ADR-0132 quyết định 9: đổi màu ngoài lượt tính tay thì không ai bắt; tương phản không phải chữ không ai đo |
| **Mất hành vi có sẵn của thư viện** | Hộp thoại, combobox, select, tooltip tự giữ; phần thử Spartan đã đo được làm sẵn giờ là việc của repo |

### Dấu hiệu quyết định này bắt đầu sai

- Bộ sinh dừng vì bảng hơn một lần mỗi đợt mà không do lỗi giá trị — khuôn bảng quá dễ vỡ.
- Dự án hạ nguồn đầu tiên cần ghi đè token ngoài danh sách công khai.
- Số icon vượt mức chép tay vài chục mục — xét bộ sinh icon.

### Rút lui nếu sai

1. **Bộ sinh hỏng hay quá nặng:** giữ CSS đã phát làm mã viết tay, gỡ section cổng — phương án D; giá trị vẫn ở `DESIGN.md`.
2. **Cần thư viện cho một component:** ADR thay thế cho component đó theo luật thư viện chuyên dụng; token Core vẫn là nguồn hình.
3. **Đổi tên icon sang tên Lucide về sau:** đổi seed, viết script bù và script đảo, ghi `CHANGELOG.md` — đường của ADR-0132 quyết định 14.
4. **Phông:** đổi một dòng họ phông ở bảng và tệp `@font-face`.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | Đã đo: chỗ lệch D30 ↔ `Design/CLAUDE.md` §8; hai dạng tầng component; số đo lượt thử Spartan. **Chưa đo:** cỡ bundle sau đợt; giấy phép trong tệp của Lucide, Inter |
| 2 | Phương án đơn giản hơn, vì sao không đủ | D — CSS viết tay — không giữ được một nguồn và không có cổng CI |
| 3 | Chi phí vận hành thêm | Một script và một section cổng kèm canary; tệp dữ liệu icon giữ tay; mỗi lần nâng Lucide, Inter là một lượt đọc giấy phép |
| 4 | Ai bảo trì | `design-expert`: bảng token, `Icons.md`. `frontend-expert`: bộ sinh, `CoreIcon`, phông. `test-engineer`: canary. Kiến trúc sư: dòng giấy phép F77, danh sách token công khai |
| 5 | Rút lui thế nào | Mục *Rút lui nếu sai* — mọi bước đổi được trong repo, không đụng BE |
| 6 | Có buộc Core biết nghiệp vụ không | Không — token, icon, phông là hạ tầng giao diện. Tên icon trong seed là dữ liệu của Core, không đổi |

## ADR cũ — phần nào còn hiệu lực

| ADR | Quan hệ | Hết | Còn |
| --- | --- | --- | --- |
| [0140](0140-fiori-horizon-nguyen-ban-quyet-ca-thi-giac-token-sinh-tu-tham-so-horizon-phong-72-icon-sap-tang-2-so-fiori-thanh-cong-chinh.md) | Hết hoãn, rồi sửa một phần | Quyết định 25 — phông 72, 72 Mono: hết hẳn, không còn hoãn; quyết định 26 vế *SAP-icons là bộ hình của Core* | Quyết định 26 vế *entry point `icon` là mã riêng, kiểu tên đóng*; tên đang lưu ở hợp đồng menu, nay là tên ổn định |
| [0141](0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md) | Sửa một phần | Quyết định 34, 35 (phông 72 hoãn, ngoại lệ `phong`); 36 vế *nguồn đường vẽ SAP-icons v5, tô đặc* | Quyết định 36 vế *dạng lưu tên, icon mặc định `record`*; 37 (không dùng BusinessSuiteInAppSymbols — vô hại); 38 (F77) |
| [0125](0125-ca-thu-muc-styles-fe-vao-core-paths-bang-mau-du-an-cho-co-che-rieng.md) | Bổ sung | — | Toàn bộ; quyết định 5 ở đây là *cơ chế riêng* mà quyết định 3 của nó chờ |

Không đổi trạng thái nhưng **áp lại** khi ADR-0143 làm hết ADR-0139 quyết định 3, 12: [ADR-0138](0138-token-tang-component-doc-kem-mac-dinh-tu-partial-canh-component-core-khong-gan-o-root-hay-host-siet-ngan-sach-initial.md) quyết định 2, 3 (partial tầng component); ADR-0132 quyết định 6 vế *giá trị sống ở `DESIGN.md`*.

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

**Lượt viết ADR này sửa:** tệp này, [`muc-luc.md`](muc-luc.md), dòng trạng thái của ADR-0125, 0140, 0141.

| Có thật hôm nay | Sẽ thành | Khi nào | Ai |
| --- | --- | --- | --- |
| `DESIGN.md` trỏ giá trị về bảng ánh xạ JSON dưới `scripts/chep-nxt/` | Bảng máy đọc trong `DESIGN.md`, giá trị khởi đầu từ prototype | W1 | `design-expert` (Opus) |
| CSS token `src/FE/src/styles/sinh-*.css` do công cụ chép phát | CSS do bộ sinh mới phát; tầng tham số Horizon và lớp `core.fiori` rời repo | W3 | `frontend-expert` (Opus) |
| Không cổng CI nào so CSS token với nguồn | Section *CSS sinh khớp bảng* của `scripts/fe-gate.sh` kèm canary; dòng luật ở `RULES-FE.md` | W3 hoặc W5 | `frontend-expert`, `test-engineer`; kiến trúc sư viết dòng luật |
| Dữ liệu SAP-icons v5 ở `src/FE/src/app/shared/components/icon/sinh-du-lieu-icon.ts` | Bảng dữ liệu Lucide khoá bằng tên ổn định | W3, sau dòng nhật ký F77 | `frontend-expert`; kiến trúc sư đọc giấy phép |
| Phông Plus Jakarta Sans ở `src/FE/src/styles/_font.scss` | Inter, sau dòng nhật ký F77 | W3 | `frontend-expert`; kiến trúc sư đọc giấy phép |
| `meta-menu.md` §1.3 nói *tên SAP-icons bộ v5* | *Tên icon ổn định của Core*; dây không đổi | W3 | Kiến trúc sư |

## Liên quan

- [ADR-0143](0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) — nguồn hình thức, hạ cờ sinh.
- [ADR-0146](0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md) — ngân sách bundle.
- [`../contracts/meta-menu.md`](../contracts/meta-menu.md) §1.3; [`../RULES-DOCS.md`](../RULES-DOCS.md) D30; [`../RULES-FE.md`](../RULES-FE.md) F71, F73, F77.
