---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0141 — Phông 72 tạm hoãn vì giấy phép ghi trong chính tệp phông: giữ Plus Jakarta Sans và JetBrains Mono bằng một ngoại lệ pháp lý đổi ở một chỗ; SAP-icons vẽ bằng đường SVG bộ v5 của `@ui5/webcomponents-icons`, không bằng phông, không dùng BusinessSuiteInAppSymbols; giấy phép đọc trong từng tệp trước khi tài sản vào repo; tám lệch lớn Fiori ↔ NXT người dùng duyệt — bảng responsive tải thêm thay phân trang, màn Core không dùng ngăn kéo, thông báo kiểu MessageToast; thêm lớp lý do ngoại lệ pháp lý, trợ năng, chờ nguồn Fiori; nghiệp vụ hiện có đứng trên Fiori, ca test ghim nghiệp vụ không xoá

> **Trạng thái:** Đã chấp nhận (2026-11-11) · Sửa một phần bởi [ADR-0143](0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) (2026-11-13) · Sửa một phần bởi [ADR-0144](0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) (2026-11-13) · Sửa một phần bởi [ADR-0145](0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md) (2026-11-13) · Sửa một phần bởi [ADR-0156](0156-repo-core-chi-giu-script-dung-database-core-go-tep-bu-du-lieu-database-tu-seed-cu-dung-lai.md) (2026-11-17) · Sửa một phần bởi [ADR-0163](0163-toast-goc-phai-duoi-bon-tone-moi-toast-tu-tat-loi-thuong-ve-toast-loi-nang-giu-hop-thong-bao-hop-theo-tone-o-chua-luu-la-cham-tron.md) (2026-11-18)

## Bối cảnh

### Giấy phép trong chính tệp phông nói khác nhãn của gói

[ADR-0140](0140-fiori-horizon-nguyen-ban-quyet-ca-thi-giac-token-sinh-tu-tham-so-horizon-phong-72-icon-sap-tang-2-so-fiori-thanh-cong-chinh.md) quyết định 25 chép phông 72 và 72 Mono từ `@sap-theming/theming-base-content`, dựa vào nhãn Apache-2.0 của gói. Phiên chính đọc bảng `name` trong chính tệp phông và thấy nó nói khác. Kiến trúc sư đo lại ngày 2026-11-11 — lệnh 1. Đường dẫn tính từ `D:\Manager\CoreAndSkill-moc\openui5-1.154.0\`.

| Tệp, dưới `sap-theming-theming-base-content-11.36.5/content/Base/baseLib/baseTheme/fonts/` | Bản ghi giấy phép (`name` id 13) |
| --- | --- |
| `72-Regular.woff`, `72Mono-Regular.woff` | *"This font software is the property of Monotype Imaging Inc. … You may not copy or distribute this software."* — trái nhãn Apache-2.0 của gói |
| `SAP-icons.woff`, `SAP-icons-TNT.woff` | *"… created for Open UI5 and is therefore covered by the same licence information … Apache 2.0 license"* |
| `BusinessSuiteInAppSymbols.woff` | *"… created explicitly by and for the SAP company and products only and can in no way be used otherwise."* |

**Người dùng chốt ngày 2026-11-11:** chờ pháp lý xác nhận; tạm **giữ** Plus Jakarta Sans và JetBrains Mono làm ngoại lệ có tên, lý do giấy phép; khi được phép thì đổi một chỗ token phông và đo lại. Không chép phông 72 vào repo; không gỡ Plus Jakarta Sans, JetBrains Mono và hai tệp OFL. SAP-icons dùng được; vẽ bằng SVG thay vì phông. **Không dùng BusinessSuiteInAppSymbols.**

### Icon SAP-icons có sẵn dạng SVG

- OpenUI5 1.154.0 mang sẵn bộ SVG của UI5 Web Components Icons 2.27.2 — `openui5-sap.f-1.154.0/THIRDPARTY.txt`, chuỗi `Component: UI5 Web Components Icons, version: 2.27.2`, giấy phép Apache-2.0. Hai mô-đun dữ liệu dưới `openui5-sap.f-1.154.0/src/sap/f/thirdparty/_dynamics/`: `SAP-icons.js` — chuỗi `var collection = "SAP-icons-v5";` — và `SAP-icons-TNT.js` — chuỗi `var collection = "tnt-v3";`. Mỗi icon trong khối `var data = {…}` mang `path`, `viewBox` (`0 0 16 16` ở bộ v5), `ltr` nếu có.
- UI5 chọn hai bộ đó cho theme Horizon: `openui5-sap.f-1.154.0/src/sap/f/thirdparty/Icons.js`, chuỗi `sap_horizon:"SAP-icons-v5"` và `sap_horizon:"tnt-v3"`. Tên bộ trong URI icon của UI5: bộ chính không ghi, bộ phụ ghi `SAP-icons-TNT` — chuỗi `s["SAP-icons-TNT"]="tnt"` cùng tệp.
- `README.txt` của thư mục giờ ghim thêm ba gói UI5 Web Components 2.28.1 — `ui5-webcomponents-icons-2.28.1/` cũng có bộ v5, giấy phép Apache-2.0; sha256 của README là `44c6501ff6cf9b233d07feca593acfaba3860ffea2aeeec22b2338734a7956dc`.
- Người dùng duyệt ngày 2026-11-11, theo bảng ánh xạ icon của `design-expert` ở `D:\Manager\CoreAndSkill-moc\anh-xa\icon-tabler-sap.json`: vẽ từ hai mô-đun mà OpenUI5 1.154.0 mang theo; lưu tên dạng phần sau `sap-icon://`; mục menu không icon dùng `record`; bỏ khỏi bảng các icon Tabler không có tương đương và không ai dùng.
- Component `icon` của NXT đã vẽ bằng `<path [attr.d]>` — cùng cách, khác lưới: NXT `viewBox="0 0 24 24"`, nét viền; SAP-icons v5 lưới 16, tô nền.

### Người dùng duyệt tám lệch lớn Fiori ↔ NXT ngày 2026-11-11

Ba lượt đối chiếu Fiori ↔ NXT xong. Phiên chính gom thành một bảng làm việc ngoài repo: một danh sách *theo Fiori, áp luôn* — đã có lời chuẩn — và tám câu cần người dùng. Người dùng duyệt cả tám theo khuyến nghị:

| # | Người dùng duyệt |
| --- | --- |
| Q1 | Bảng responsive của Fiori: chữ xuống dòng, căn giữa dọc, tiêu đề cột xuống dòng, cột phụ dồn xuống dòng con khi hẹp, tải thêm *"More [20/57]"* thay phân trang số; BE giữ `skip`/`top` cộng tổng. Trả lời câu 7 của ADR-0140 |
| Q2 | Bỏ ngăn kéo: form ngắn vào hộp thoại, form dài thành trang riêng |
| Q3 | Thông báo theo MessageToast của Fiori: chỉ thành công, thông tin; 3 giây; nền tối; giữa đáy; không icon, không nút; mờ dần 1 giây. Lỗi, cảnh báo vào hộp thông điệp hay dải thông điệp trong trang. Đảo các quyết định trước về thông báo — bốn vai, lỗi không tự tắt |
| Q4 | *Đã khoá* tông Warning; *Ngưng hoạt động* tông None |
| Q5 | Trang 403 là Illustrated Message `ErrorScreen` |
| Q6 | Giữ sáu ngoại lệ trợ năng, i18n: avatar giữ chữ "Đ"; màu avatar cố định theo người; tiêu đề trang trống là heading thật; liên kết bỏ qua; chú giải tự dựng dùng được bằng bàn phím thay `title` gốc; giảm chuyển động theo cài đặt hệ điều hành |
| Q7 | Bộ lọc giữ tạm tới khi người dùng lưu trang hướng dẫn Fiori về thanh lọc — chưa có nguồn Fiori đọc được bằng máy |
| Q8 | Đăng nhập giữ template NXT — Fiori không có chuẩn trang đăng nhập; nội dung panel lấy từ cấu hình thương hiệu |

Cùng lượt: thanh đầu của khung lấy chuẩn từ `ui5-shellbar` của UI5 Web Components Fiori 2.28.1 — `ui5-webcomponents-fiori-2.28.1/dist/ShellBar.js` — thay `sap.f.ShellBar` của OpenUI5.

```bash
# 1. Chạy ở thư mục phông trên, với một tệp Node đọc bảng name của WOFF bản 1 (giải nén zlib từng bảng): in bản ghi id 0, 7, 13, 14
node ten-font.cjs 72-Regular.woff 72Mono-Regular.woff SAP-icons.woff SAP-icons-TNT.woff BusinessSuiteInAppSymbols.woff
```

### Hợp đồng chế độ xem không chạm

[`../contracts/list-views.md`](../contracts/list-views.md) §2: BE chỉ kiểm năm điều của `document` — đối tượng, độ dài, chuỗi thoát, số, độ sâu — *"Ngoài năm điều đó BE không kiểm gì bên trong"* (`docs/contracts/list-views.md:110`). `pageSize` chỉ xuất hiện trong ví dụ JSON (`docs/contracts/list-views.md:55`). Đổi nghĩa hay bỏ nó là việc của FE, không phải đổi hợp đồng BE.

## Quyết định

Người dùng chốt phông, icon, BusinessSuite, tám lệch lớn, nguồn thanh đầu (*Bối cảnh*). Kiến trúc sư chốt cơ chế. Đánh số tiếp nối ADR-0140: quyết định 34 trở đi.

### Phông

34. **Phông 72 và 72 Mono tạm hoãn** — ADR-0140 quyết định 25 hoãn trọn. Không tệp nào của họ 72 vào repo; không nạp từ CDN của SAP — đó cũng là dùng một phần mềm mà giấy phép trong tệp chưa cho.
35. **Ngoại lệ pháp lý `phong` — một chỗ đổi duy nhất.**
    - Dòng ánh xạ của các token họ phông NXT trỏ về ngăn xếp phông của NXT: Plus Jakarta Sans cho sans, JetBrains Mono cho mono. Cỡ, nét, khoảng dòng vẫn theo Horizon qua bảng ánh xạ.
    - Tham số `--sapFont…Family` không phát. Giá trị phát ra nào trỏ tới chúng thì công cụ dừng — mọi đường tới họ phông phải qua ngoại lệ này.
    - Plus Jakarta Sans theo hàng phông của [ADR-0139](0139-fiori-1-154-tren-nxt-chep-nguyen-ma-nxt-bang-cong-cu-tat-dinh-tep-sinh-cam-sua-tay-bo-do-hai-tang-so-nxt-va-fiori.md) quyết định 4 — tệp lấy từ bản build NXT. JetBrains Mono giữ tệp tự phục vụ đang có, là mã riêng. Hai tệp OFL ở lại.
    - **Tầng 2** bỏ qua theo mã `phong` thuộc tính họ phông và mọi số đo phụ thuộc bề rộng chữ — bề rộng hộp tự co theo chữ, vị trí nối tiếp sau chữ; báo cáo liệt kê các điểm bị bỏ qua.
    - **Tầng 1:** lớp tiêm vào bản build NXT (ADR-0140 quyết định 31) mang chính khối `@font-face` CoreAndSkill phát, nên hai bên cùng phông — gồm JetBrains Mono, thứ bản build NXT không nạp (câu 1 của ADR-0139).
    - **Hết hoãn:** người dùng ghi xác nhận pháp lý vào [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md); một ADR mới lật phần hoãn. Việc khi đó: dòng ánh xạ họ phông trỏ về tham số Horizon, công cụ chép tệp 72 kèm văn bản giấy phép đã xác nhận, tầng 2 chạy lại cả điểm đã bỏ qua, đo lại dấu chồng tiếng Việt.

### Icon

36. **SAP-icons vẽ bằng đường SVG, không bằng phông** — sửa cách vẽ ở ADR-0140 quyết định 26; phần còn lại của quyết định đó giữ.
    - **Nguồn — người dùng duyệt:** `SAP-icons.js` (bộ `SAP-icons-v5`) và `SAP-icons-TNT.js` (bộ `tnt-v3`) dưới `openui5-sap.f-1.154.0/src/sap/f/thirdparty/_dynamics/` — đúng hai bộ UI5 1.154 dùng với Horizon, cùng bản với nguồn Fiori của tầng 2. Công cụ đọc khối `var data = {…}` và các hằng `collection`, `packageName`, `version` theo đúng dạng trong tệp; gặp dạng khác thì dừng. Đầu ra: tệp dữ liệu tên → đường, `viewBox`, `ltr`, và kiểu hợp tên.
    - **Component `icon` riêng** (ADR-0140 quyết định 26) vẽ `<svg>` với `viewBox` của icon, mỗi đường tô `currentColor`, không nét viền; ở chế độ tương phản cưỡng bức tô `CanvasText`. Không tệp phông icon, không `SAP-icons.json`; tham số `--sapContent_IconFontFamily` không phát.
    - **Tên icon là phần sau `sap-icon://` trong URI icon của UI5:** bộ chính ghi tên trần — `home`, `group`; bộ phụ ghi tên bộ, gạch chéo, tên — `SAP-icons-TNT/<tên>`. Hai bộ có tên trùng nhau, nên tên trần chỉ thuộc bộ chính. Đó cũng là dạng lưu trong hợp đồng icon menu ([`../contracts/meta-menu.md`](../contracts/meta-menu.md) §1.3).
    - **Icon mặc định** khi mục menu không có icon (`null`): `record` — người dùng duyệt. Tên lạ vẫn không vẽ icon và bản dev cảnh báo, như hợp đồng đang có.
    - **Bảng tên Tabler → SAP-icons** (B7): bảng của `design-expert` ở `D:\Manager\CoreAndSkill-moc\anh-xa\icon-tabler-sap.json` thành đầu vào của công cụ sau khi kiến trúc sư soát; chỉ mục trỏ tên có trong hai bộ trên. Icon Tabler không có tương đương và không ai dùng thì bỏ khỏi bảng — người dùng duyệt.
    - Tầng 2 đo cỡ và màu icon, không so hình glyph; hình glyph lô 0a nhìn một lần.
37. **Không dùng BusinessSuiteInAppSymbols** — giấy phép trong tệp phông chỉ cho sản phẩm SAP. Không dùng cả bộ SVG tương ứng của UI5 Web Components, dù `THIRDPARTY.txt` ghi Apache-2.0 — hai nguồn nói khác nhau thì theo nguồn hẹp hơn. Tên ngoài hai bộ `SAP-icons-v5`, `tnt-v3` ở bất kỳ đầu vào nào thì công cụ dừng.

### Giấy phép của tài sản

38. **Tài sản bên thứ ba — phông, icon, hình minh hoạ, ảnh — chỉ vào repo sau khi đọc giấy phép trong chính tệp**, không chỉ nhãn của gói: bảng `name` của phông (bản ghi 0, 7, 13, 14); chú thích, siêu dữ liệu đầu tệp SVG hay mô-đun JS; cộng `LICENSE`, `THIRDPARTY` của gói. Hai nguồn nói khác nhau thì không chép, hỏi người dùng. Kiến trúc sư đọc và ghi một dòng nhật ký cho mỗi nguồn tài sản. Hình `ErrorScreen` và các hình Illustrated Message khác của Q5 qua bước này trước lô 3. Luật F77.

### Lý do ngoại lệ

39. **Lý do của một ngoại lệ** — mở rộng ADR-0139 quyết định 6 và ADR-0140 quyết định 29:

    | Lý do | Nghĩa | Ai duyệt |
    | --- | --- | --- |
    | `nghiep-vu` | Chạm hợp đồng BE, quyền, dữ liệu, phạm vi tính năng | Người dùng, từng mục |
    | `fiori` | NXT lệch Fiori, hai trích dẫn | Câu *Fiori quyết tất cả* — ADR-0140 quyết định 29 |
    | `phap-ly` | Giấy phép chưa cho dùng nguồn Fiori | Người dùng, từng mục — hôm nay một mục: `phong` |
    | `tro-nang` | Giữ khác Fiori để đạt mục tiêu trợ năng, i18n | Người dùng, từng mục — sáu mục của Q6 đã duyệt |
    | `cho-nguon` | Chưa có nguồn Fiori đọc được; giữ NXT tạm | Người dùng, từng mục — hôm nay một mục: bộ lọc (Q7). Hết khi người dùng lưu trang hướng dẫn tương ứng; lô 0a đối chiếu lại |

    Chỗ Fiori không định nghĩa mà NXT có — trang đăng nhập (Q8) — **không phải ngoại lệ**: thứ bậc của ADR-0139 quyết định 16 để NXT đứng.

### Tám lệch lớn — phần cơ chế

40. - **Bảng (Q1):** NXT `table` không có tải thêm và dòng con khi hẹp.
      - Nút tải thêm — chữ *"More [n/N]"* — là **mã riêng** ghép với bảng sinh, đặt ngoài thư mục đích; BE giữ `skip`/`top` và tổng, không đổi hợp đồng.
      - Dòng con khi hẹp, xuống dòng, căn giữa dọc theo ba bậc của ADR-0140 quyết định 28, hoặc theo quyết định 41.
      - **`pageSize` rời trạng thái chế độ xem.** Fiori không cho người dùng tuỳ biến số dòng mỗi lần tải; ngưỡng tải thêm là hằng của màn, mặc định 20 như *"More [20/57]"*. FE đọc tài liệu cũ thì bỏ qua `pageSize`. Không đổi hợp đồng BE — *Bối cảnh*. Ví dụ JSON ở `list-views.md` sửa cùng lượt FE đổi trạng thái chế độ xem.
    - **Ngăn kéo (Q2):** màn của Core không dùng `drawer`. Entry point đó còn chép hay không — *Câu hỏi 8*.
    - **Thông báo (Q3):** hành vi và hình MessageToast vào `toast` qua ba bậc hay quyết định 41. Lỗi, cảnh báo đi hộp thông điệp — `dialog` — hay dải thông điệp — `alert`.
    - **Q4, Q5:** `design-expert` ghi vào spec; không đổi cơ chế.
    - **Thanh đầu:** dữ liệu chuẩn tầng 2 cho thanh đầu chụp từ `ui5-shellbar` của UI5 Web Components Fiori 2.28.1, ghim cùng README. Chỉ là chuẩn để đo, không phụ thuộc lúc chạy.
41. **Thay một entry point bằng mã riêng.** Khi lớp `core.fiori` và vá có mã của một entry point sẽ đổi phần lớn hành vi hay markup của nó — `icon` đã thế; `table` khi có dòng con, `toast` khi thành MessageToast có thể thế — kiến trúc sư quyết lúc soát lô 0a: giữ chép kèm vá, hay không chép và viết mã riêng. Thay thì đó là một ngoại lệ có tên, ghi một dòng nhật ký, và mã riêng giữ đúng hợp đồng mà mã sinh gọi tới. Mã riêng đó vẫn chịu tầng 2.

### Nghiệp vụ hiện có đứng trên Fiori

42. **Người dùng chốt ngày 2026-11-11:** *"đảm bảo giữ nguyên nghiệp vụ hiện tại đăng nhập, quản lý user, quản lý phân quyền theo màn hình; miễn đảm bảo nghiệp vụ và tham khảo design system của SAP"*. Thứ bậc của ADR-0139 quyết định 16 thành **nghiệp vụ hiện có → Fiori → NXT → CoreAndSkill**:
    - **Fiori quyết hình thức và tương tác.** Mọi chức năng, luật nghiệp vụ, điều kiện quyền, thông điệp nghiệp vụ và hợp đồng API của các màn hiện có giữ nguyên. Ngoại lệ duy nhất đã duyệt: tên icon trong hợp đồng menu.
    - **Mẫu Fiori nào làm mất một chức năng đang có thì giữ chức năng** — ngoại lệ lý do `nghiep-vu`. Ngoại lệ giữ chức năng đang có được duyệt bằng chính câu trên, không hỏi từng mục; ngoại lệ **thêm** chức năng mới vẫn duyệt từng mục, và danh sách tính năng không làm ở ADR-0139 quyết định 13 giữ.
    - **Đổi kênh hiển thị không phải mất chức năng.** Thông điệp lỗi chuyển từ thông báo nổi sang hộp hay dải thông điệp (Q3), form chuyển từ ngăn kéo sang hộp thoại hay trang (Q2) vẫn giữ đủ nội dung, điều kiện, hành động. Bỏ phân trang số và chọn số dòng mỗi trang (Q1) là chỗ người dùng đã duyệt bỏ.
    - **Ca test ghim hành vi nghiệp vụ không xoá** — unit test dưới `src/FE/src/app/platform/`, lưới giao diện dưới `src/FE/e2e/`. Chỉ đổi bộ chọn và phép đo hình thức; không xoá ca, không đổi giá trị mong đợi của khẳng định nghiệp vụ, không giảm số khẳng định. Đây là ADR-0131 quyết định 17 và luật F67, áp cho mọi lượt của đợt Fiori.
    - **Kiểm:** lô 0a xét mỗi điểm *theo Fiori* với danh sách hành vi ngang chức năng của component hay màn đó; điểm làm mất một mục *giữ* thì thành ngoại lệ `nghiep-vu`. `core-reviewer` chạy lệnh đếm ca và khẳng định của ADR-0131 quyết định 17 mỗi lượt.

### Lô

43. - **Lô 0c bắt đầu trong lượt viết ADR này:** thẻ [`../contracts/meta-menu.md`](../contracts/meta-menu.md) đã viết lại sang tên SAP-icons, kèm bảng đổi tên sáu mục Core, dạng lưu tên, icon mặc định `record`, script bù `0004`, script đảo `0005`, và thứ tự hoàn `0005` trước `0003`. Tiếp: `backend-expert` — seed, test, hai script, mục runbook của chúng; BE xanh; script bù chạy trên database dev và mọi bản cài đã seed, bởi người dùng hay người được người dùng cho phép.
    - **Lô 0a** nhận thêm đầu vào: danh sách *theo Fiori, áp luôn* và tám lệch đã duyệt; sản phẩm của nó thêm danh sách ngoại lệ theo năm lý do ở quyết định 39 và các ca thay entry point của quyết định 41.
    - **Lô 1** không chép phông 72; phông theo quyết định 35.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Chép phông 72 theo nhãn Apache-2.0 của gói

**Được:** đúng Fiori nguyên bản ngay; tầng 2 đo cả bề rộng chữ.

**Mất:** phân phối một tệp mà chính nó ghi *"You may not copy or distribute"*. Mọi bản clone của Core theo [ADR-0016](0016-phan-phoi-core-bang-clone.md) mang tệp đó sang dự án khác — rủi ro pháp lý nhân theo số dự án, và không rút lại được khỏi lịch sử git.

**Vì sao loại:** không đảo được; người dùng chọn chờ pháp lý.

### Phương án B — Nạp phông 72 từ CDN của SAP lúc chạy

**Được:** không tệp nào trong repo.

**Mất:** vẫn là dùng phần mềm mà giấy phép trong tệp chưa cho; thêm một phụ thuộc mạng lúc chạy và nới CSP cho một miền ngoài.

**Vì sao loại:** không gỡ rủi ro pháp lý, thêm rủi ro vận hành.

### Phương án C — Thay 72 bằng một phông tự do có số đo gần nhất

**Được:** gần Fiori hơn Plus Jakarta Sans về bề rộng.

**Mất:** một lựa chọn thiết kế mới, chưa ai duyệt, có thể phải bỏ lại khi pháp lý cho phép.

**Vì sao loại:** người dùng chọn giữ phông đang có cho tới khi có xác nhận.

### Phương án D — Vẽ SAP-icons bằng phông như ADR-0140

**Được:** đúng cách OpenUI5 1.154 vẽ; một tệp phông thay hàng trăm đường.

**Mất:** phông icon dễ mất ở chế độ tương phản cưỡng bức; cần ẩn ký tự khỏi trình đọc màn hình đúng cách; nạp một tệp phông cho vài icon.

**Vì sao loại:** SVG v5 cùng bộ, cùng giấy phép Apache-2.0, giữ cách vẽ mà NXT đã dùng.

### Phương án E — Vá component `icon` của NXT để nhận SVG v5

**Được:** chép được entry point `icon` như mọi entry point khác.

**Mất:** vá `viewBox`, cách tô, nét viền, khối tương phản cưỡng bức, kiểu dữ liệu — gần như cả component.

**Vì sao loại:** quyết định 41 — vá lớn hơn phần giữ thì viết mã riêng.

### Phương án F — Giữ `pageSize` và đổi nghĩa thành ngưỡng tải thêm

**Được:** tài liệu đã lưu vẫn mang giá trị có nghĩa.

**Mất:** người dùng tuỳ biến một thứ Fiori không cho tuỳ biến; một khoá có tên cũ, nghĩa mới.

**Vì sao loại:** Fiori quyết tất cả; tài liệu cũ chỉ mất một khoá FE bỏ qua.

## Hệ quả

### Tích cực

- Không tệp nào có giấy phép mâu thuẫn vào repo; một bước đọc giấy phép chặn lần sau.
- Đổi phông khi được phép là đổi một ngoại lệ, chạy lại công cụ, đo lại.
- Icon cùng cách vẽ với NXT, an toàn ở chế độ tương phản cưỡng bức, không nạp phông.
- Hợp đồng chế độ xem không đổi.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Chưa đúng Fiori nguyên bản ở chữ** | Bề rộng chữ khác 72; nút, nhãn, cột co theo chữ khác Fiori; tầng 2 bỏ qua đúng những số đo đó tới khi hết hoãn |
| **Một khoảng mù kéo dài không hạn** | Không ai hẹn ngày pháp lý trả lời; điểm bị bỏ qua có thể sống mãi |
| **Hai bản UI5 Web Components trong nguồn Fiori** | Icon theo bản 2.27.2 mà OpenUI5 1.154 mang, thanh đầu đo theo bản 2.28.1; hình glyph không có cổng |
| **Thêm mã riêng** | Component `icon`, nút tải thêm, có thể cả `table`, `toast` — CoreAndSkill giữ chúng mãi, NXT không sửa giúp |
| **Năm lớp lý do ngoại lệ** | Người viết và người soát phải phân loại đúng; phân loại sai thì một ngoại lệ cần người dùng duyệt đi qua mà không ai hỏi |
| **Bước đọc giấy phép chỉ review canh** | Quên đọc một tệp thì không cổng nào đỏ |
| **Đảo quyết định thông báo** | Lỗi không còn hiện ở thông báo nổi; mọi màn đang gọi thông báo lỗi phải đổi sang hộp hay dải thông điệp |

### Dấu hiệu quyết định này bắt đầu sai

- Pháp lý không trả lời sau nhiều tuần mà người dùng vẫn chê chữ — xét phương án C.
- Số ngoại lệ `tro-nang`, `cho-nguon` tăng mà không mục nào hết.
- Quyết định 41 thay hơn một nửa số entry point bằng mã riêng — chép NXT đang mất ý nghĩa.

### Rút lui nếu sai

1. **Phông:** ngoại lệ `phong` là một dòng; lật nó là quyết định 35, mục *Hết hoãn*. Về thẳng 72 mà không chờ pháp lý là phương án A — người dùng quyết.
2. **Icon về phông:** component `icon` riêng đổi cách vẽ, dữ liệu sinh lại từ `SAP-icons.json`; tên không đổi nên hợp đồng không chạm.
3. **`pageSize`:** thêm lại khoá vào trạng thái chế độ xem phía FE; BE không đổi.
4. **Một entry point đã thay bằng mã riêng:** gỡ ngoại lệ, công cụ chép lại entry point, vá theo ba bậc.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | **Đã đo:** bản ghi giấy phép trong năm tệp phông (lệnh 1); giấy phép và dạng dữ liệu của bộ SVG v5; UI5 dùng v5 với Horizon; BE không đọc trong `document`. **Chưa đo:** khoảng lệch bề rộng chữ giữa Plus Jakarta Sans và 72; số entry point quyết định 41 sẽ thay |
| 2 | Phương án đơn giản hơn, vì sao không đủ | A — chép 72 theo nhãn gói — đơn giản nhất, nhưng không đảo được về pháp lý. D — giữ phông icon — đơn giản hơn về dữ liệu nhưng kém ở tương phản cưỡng bức |
| 3 | Chi phí vận hành thêm | Một ngoại lệ phải nhớ gỡ; bước đọc giấy phép mỗi nguồn tài sản; mã riêng của `icon` và nút tải thêm |
| 4 | Ai bảo trì | Kiến trúc sư: ngoại lệ `phong`, bước đọc giấy phép, phân loại lý do, quyết định 41. `frontend-expert`: `icon`, nút tải thêm, công cụ. `test-engineer`: điểm tầng 2 bỏ qua theo mã. `design-expert`: spec theo tám lệch. Người dùng: xác nhận pháp lý |
| 5 | Rút lui thế nào | Mục *Rút lui nếu sai* — mọi bước đổi dữ liệu hay một ngoại lệ, trừ chép 72 sớm |
| 6 | Có buộc Core biết nghiệp vụ không | Không — phông, icon, bảng, thông báo là hình thức. Tên icon trong seed là dữ liệu của Core |

## ADR cũ — phần nào còn hiệu lực

| ADR | Quan hệ | Còn hiệu lực |
| --- | --- | --- |
| [0139](0139-fiori-1-154-tren-nxt-chep-nguyen-ma-nxt-bang-cong-cu-tat-dinh-tep-sinh-cam-sua-tay-bo-do-hai-tang-so-nxt-va-fiori.md) | Sửa một phần (2026-11-11) | **Hết:** thứ bậc ba bậc của quyết định 16 — thành bốn bậc, nghiệp vụ hiện có đứng đầu (quyết định 42); duyệt từng mục cho ngoại lệ `nghiep-vu` giữ chức năng đang có. **Còn:** mọi phần khác |
| [0140](0140-fiori-horizon-nguyen-ban-quyet-ca-thi-giac-token-sinh-tu-tham-so-horizon-phong-72-icon-sap-tang-2-so-fiori-thanh-cong-chinh.md) | Sửa một phần (2026-11-11) · Tạm hoãn một phần (2026-11-11) | **Hết:** cách vẽ bằng phông ở quyết định 26 — thành SVG v5; câu 7 — đã trả lời; vế *Fiori quyết tất cả* của quyết định 21 — Fiori quyết hình thức và tương tác, nghiệp vụ hiện có đứng trên (quyết định 42). **Hoãn:** quyết định 25 — phông 72, 72 Mono; trong lúc hoãn, phông theo quyết định 35 ở đây. **Còn:** mọi phần khác, gồm entry point `icon` không chép, bảng tên icon, thứ tự đổi hợp đồng icon menu |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

Neo vào `docs/` bằng `file:dòng`, vào `src/` bằng đường dẫn kèm chuỗi tìm được. **Lượt viết ADR này sửa:** tệp này, [`muc-luc.md`](muc-luc.md), dòng trạng thái của ADR-0140, F76 và F77 ở [`../RULES-FE.md`](../RULES-FE.md), một dòng [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md), và thẻ [`../contracts/meta-menu.md`](../contracts/meta-menu.md).

| Có thật hôm nay | Sẽ thành | Khi nào | Ai |
| --- | --- | --- | --- |
| Hợp đồng icon menu mang tên Tabler | Tên SAP-icons v5, bảng đổi tên sáu mục — đã viết trong lượt này, thẻ mang 🚧 tới khi seed và FE về | Xong | Kiến trúc sư |
| Seed — `src/BE/Core/CoreAndSkill.Core.Infrastructure/Tenants/CoreTenantSeedSource.cs`, chuỗi `"shield-check"`; script bù mới nhất `database/bu-du-lieu/0003__core__hoan-icon-menu-ve-primeicons.sql` | Seed theo bảng đổi tên của thẻ; script bù và script đảo mới, số kế tiếp | Lô 0c | `backend-expert`; người dùng chạy script |
| Phông — `src/FE/public/fonts/`, `docs/Design/DESIGN.md:388` | Không đổi trong lúc hoãn; `DESIGN.md` §3 ghi ngoại lệ `phong` | Lô 0b | `design-expert` |
| Ví dụ `pageSize` — `docs/contracts/list-views.md:55` | Bỏ khỏi ví dụ | Cùng lượt FE bỏ khoá khỏi trạng thái chế độ xem | Kiến trúc sư |
| Spec bảng, phân trang, ngăn kéo, thông báo, nhãn trạng thái, trang 403 dưới `docs/Design/` | Theo tám lệch đã duyệt và danh sách *theo Fiori, áp luôn* | Lô 0b | `design-expert` |

## Câu hỏi cho người dùng

Câu 2, 3, 4 của ADR-0139 vẫn mở. Một câu mới:

**8. Entry point NXT mà Core không dùng vì Fiori không có — `drawer`, và `pagination` sau khi bảng chuyển sang tải thêm.**
- (a) Loại khỏi chép bằng ngoại lệ `fiori` — Core không mang mã không ai được phép dùng; thêm lại là gỡ một ngoại lệ.
- (b) Giữ chép theo TK-D9 — phủ đủ mọi entry point — nhưng màn Core không dùng.
- **Khuyến nghị (a):** *Fiori quyết tất cả* áp cho mọi sản phẩm dựng trên Core, nên một component trái khuôn Fiori là mã chết phải giữ test, trợ năng, nâng cấp mãi — đúng loại phình Core mà [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §4 chặn.

## Liên quan

- [ADR-0140](0140-fiori-horizon-nguyen-ban-quyet-ca-thi-giac-token-sinh-tu-tham-so-horizon-phong-72-icon-sap-tang-2-so-fiori-thanh-cong-chinh.md) — quyết định 25, 26, 28, 29, 31.
- [ADR-0139](0139-fiori-1-154-tren-nxt-chep-nguyen-ma-nxt-bang-cong-cu-tat-dinh-tep-sinh-cam-sua-tay-bo-do-hai-tang-so-nxt-va-fiori.md) — quyết định 4, 6, 16.
- [`../contracts/meta-menu.md`](../contracts/meta-menu.md) §1.3; [`../contracts/list-views.md`](../contracts/list-views.md) §2.
- [`../RULES-FE.md`](../RULES-FE.md) — F76, F77.
