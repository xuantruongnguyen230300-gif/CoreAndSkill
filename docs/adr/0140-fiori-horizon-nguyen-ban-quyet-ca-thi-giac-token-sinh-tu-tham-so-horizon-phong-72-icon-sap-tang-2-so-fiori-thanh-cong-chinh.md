---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0140 — Fiori Horizon nguyên bản quyết cả thị giác: token nền sinh từ tham số theme `sap_horizon`, `sap_horizon_dark` qua một bảng ánh xạ vai NXT → Horizon; mật độ Horizon Compact; phông 72 và 72 Mono; bộ icon SAP-icons thay Tabler, kéo theo hợp đồng icon menu; chỉnh theo Fiori theo ba bậc — ánh xạ token, lớp `core.fiori`, vá có mã; tầng 2 so số đo và chuyển động với bản chụp chuẩn Fiori thành cổng chính; tầng 1 so với bản build NXT được tiêm cùng lớp theme

> **Trạng thái:** Đã chấp nhận (2026-11-11) · Sửa một phần bởi [ADR-0141](0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md) (2026-11-11) · Tạm hoãn một phần bởi [ADR-0141](0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md) (2026-11-11) · Sửa một phần bởi [ADR-0143](0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) (2026-11-13) · Hết hoãn bởi [ADR-0144](0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) (2026-11-13) · Sửa một phần bởi [ADR-0144](0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) (2026-11-13) · Sửa một phần bởi [ADR-0156](0156-repo-core-chi-giu-script-dung-database-core-go-tep-bu-du-lieu-database-tu-seed-cu-dung-lai.md) (2026-11-17)

## Bối cảnh

### Người dùng trả lời ngày 2026-11-11, sau ADR-0139

[ADR-0139](0139-fiori-1-154-tren-nxt-chep-nguyen-ma-nxt-bang-cong-cu-tat-dinh-tep-sinh-cam-sua-tay-bo-do-hai-tang-so-nxt-va-fiori.md) đặt thứ bậc Fiori v1.154 → NXT → CoreAndSkill, lấy phạm vi mặc định *Fiori quyết hành vi và khuôn trang, thị giác theo NXT*, và để sáu câu hỏi cho người dùng. Người dùng trả lời ba câu, chọn đường làm, và chốt nguồn của token nền:

| Câu | Người dùng chốt |
| --- | --- |
| Câu 5 — Fiori quyết tới đâu | **Fiori quyết tất cả**: hành vi, khuôn trang **và thị giác**. *"Đúng design system Fiori v1.154"* nghĩa là **Fiori Horizon nguyên bản**: màu theme Horizon — sáng `sap_horizon`, tối `sap_horizon_dark`; phông **72**; bộ icon **SAP-icons**. Bỏ TK-D10 — màu cobalt của NXT. Bốn chỗ NXT cố ý khác Fiori: CoreAndSkill theo Fiori bằng ngoại lệ so với NXT, và báo NXT |
| Câu 6 — cỡ mật độ gọn | **Horizon Compact** — 26 px, không phải 28 px của NXT |
| Câu 1 — phông mono | **72 Mono** |
| Đường làm | **A:** chép mã NXT (Angular) bằng công cụ tất định, đổi theme sang Horizon, chỉnh theo số đo Fiori 1.154, bộ đo so với Fiori. **Không** dùng UI5 Web Components — người dùng đã cân nhắc và chọn A |
| Token nền | Sinh từ tham số theme Horizon qua một bảng ánh xạ vai NXT → tham số Horizon, bằng công cụ tất định; không từ màu của `nxt.css` |
| Bộ icon | SAP-icons thay Tabler, kéo theo hợp đồng icon menu, seed BE và một script bù dữ liệu mới. Script chạm database do người dùng tự chạy |
| Giấy phép | Người dùng đã kiểm: `@sap-theming/theming-base-content` — chứa phông 72 và SAP-icons — khai REUSE `Files: * → Apache-2.0` trong `.reuse/dep5` của repo SAP/theming-base-content |

Câu 2, 3, 4 của ADR-0139 người dùng chưa trả lời; chúng giữ ở chính ADR đó và vẫn chạy theo khuyến nghị.

### Cái gì của ADR-0139 không còn đứng

- **Tầng 1 không còn trùng điểm ảnh được.** ADR-0139 quyết định 9 so bản sinh với bản build NXT, ngưỡng 0. Khi CoreAndSkill mang màu, phông, icon, cỡ của Horizon còn bản build NXT mang của NXT, hai bên khác ở gần mọi điểm ảnh.
- **Nguồn giá trị token đổi.** B3, B4 của ADR-0139 quyết định 3 lấy giá trị từ `nxt.css`; giờ giá trị đến từ tham số Horizon.
- **Phạm vi mặc định của ADR-0139 quyết định 16 hết** — người dùng chọn rộng hơn.
- **Phông ở ADR-0139 quyết định 4** — Plus Jakarta Sans của bản build NXT — và **icon Tabler của [ADR-0132](0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md) quyết định 14** hết.
- **Duyệt từng ngoại lệ Fiori** (ADR-0139 quyết định 6, 17) thành gánh nặng: khi Fiori quyết cả thị giác, số chỗ phải chỉnh có thể lên hàng trăm.

Ba lượt đối chiếu Fiori ↔ NXT — nền tảng và chuyển động; khung; bảng, form, lớp phủ — đang chạy; kết quả là đầu vào của lô 0a.

### Đo ngày 2026-11-11 (đọc, không sửa)

Đường dẫn tính từ `D:\Manager\CoreAndSkill-moc\openui5-1.154.0\sap-theming-theming-base-content-11.36.5\`, gọi tắt `<TBC>`, trừ chỗ ghi khác.

| Đo gì | Kết quả |
| --- | --- |
| Tham số theme | `<TBC>/content/Base/baseLib/sap_horizon/css_variables.css` và `<TBC>/content/Base/baseLib/sap_horizon_dark/css_variables.css` — tham số dạng `--sap…`, khai phẳng |
| Compact | Cùng tệp sáng, chuỗi `--sapElement_Compact_Height: 1.625rem` và `--sapElement_Compact_LineHeight: 2rem`; Cozy: `--sapElement_Height: 2.25rem`. Số đo Compact riêng từng control — đệm, cao hàng bảng — nằm trong CSS thư viện `themelib_sap_horizon`, không trong tệp tham số |
| Phông | `<TBC>/content/Base/baseLib/baseTheme/fonts/`: họ 72 nhiều nét, mỗi nét hai bản — thường và `-full`; 72 Mono `Regular`, `Bold`. Tham số sáng, chuỗi `--sapFontFamily: "72", "72full", Arial` — bản `full` là phông dự phòng theo từng ký tự |
| Icon | Cùng thư mục: `SAP-icons.woff2` là **phông icon**; `SAP-icons.json` ánh xạ mã ký tự → `names`, `groups`, `tags`, `rtl`. Tham số sáng, chuỗi `--sapContent_IconFontFamily: "SAP-icons"`. Có thêm hai bộ `SAP-icons-TNT`, `BusinessSuiteInAppSymbols` |
| Icon của NXT | Bản chụp NXT, `<NXT>/packages/ui/icon/src/icon.ts`: component vẽ `<path [attr.d]>` từ dữ liệu SVG đã sinh, selector chuỗi `selector: 'nxt-icon'` — khác hẳn cách vẽ bằng phông của Fiori |
| Giấy phép | `<TBC>/LICENSE.txt` là văn bản Apache License 2.0. Tệp `.reuse/dep5` không có trong gói npm; người dùng đã đọc nó trên repo nguồn |
| Hợp đồng icon menu | `docs/contracts/meta-menu.md:78` — trường `icon` mang *tên Tabler, không tiền tố*; §1.3 ở `docs/contracts/meta-menu.md:126`. Seed: `src/BE/Core/CoreAndSkill.Core.Infrastructure/Tenants/CoreTenantSeedSource.cs`, chuỗi `"shield-check"`; script bù đã có `database/bu-du-lieu/0002__core__doi-icon-menu-sang-tabler.sql` |
| Bản chụp chuẩn Fiori | `D:\Manager\CoreAndSkill-moc\fiori-1.154-chuan\` đang dựng: trang UI5 riêng cho từng control, kịch bản `chup.mjs` chụp theme `sap_horizon`, `sap_horizon_dark` ở hai khung nhìn, `reducedMotion: "reduce"`, `animationMode=none`. Runtime OpenUI5 1.154 nạp từ CDN `sdk.openui5.org/1.154.0`. **Chưa có manifest** |

## Quyết định

Người dùng chốt phạm vi, mật độ, phông mono, đường làm, nguồn token nền, bộ icon (*Bối cảnh*). Kiến trúc sư chốt cơ chế dưới đây. Đánh số tiếp nối ADR-0139 để trích dẫn không lẫn: quyết định 21 trở đi.

### Phạm vi và nguồn

21. **Fiori v1.154 quyết tất cả — hành vi, khuôn trang, thị giác.** Thứ bậc của ADR-0139 quyết định 16 giữ: Fiori → NXT → CoreAndSkill. NXT còn là **nguồn mã**; chỗ Fiori không định nghĩa thì NXT đứng. Bốn chỗ NXT cố ý khác Fiori theo Fiori ngay, bằng ngoại lệ so với NXT; người dùng báo NXT.
22. **Nguồn Fiori ghim, ba phần:**
    - `@sap-theming/theming-base-content` 11.36.5 và các gói OpenUI5 1.154.0 đã tải, ghim bằng `README.txt` của thư mục (ADR-0139 *Bối cảnh*);
    - **bản chụp chuẩn Fiori** — quyết định 27 — chỉ thành chuẩn khi có manifest;
    - trang hướng dẫn người dùng lưu thêm, nếu có.

    Giá trị ghim sống ở cấu hình công cụ chép, cạnh ghim NXT. Bản Fiori khác 1.154, hay theme khác Horizon, là một quyết định mới của người dùng.

### Token nền, mật độ, phông

23. **Token nền sinh từ tham số Horizon.** Phép biến đổi **B6**, thay vai nguồn giá trị của `nxt.css`:
    - **Tầng tham số Horizon.** Công cụ đọc `css_variables.css` của `sap_horizon` và `sap_horizon_dark`, phát bao đóng các tham số được dùng tới, **giữ nguyên tên `--sap…`**: sáng ở `:root`; tối ở `[data-core-color="dark"]` và ở `[data-core-color="auto"]` trong `@media (prefers-color-scheme: dark)` — đúng khuôn thuộc tính theme của ADR-0139 quyết định 11. Tầng này thay tầng nguyên thuỷ của NXT: dải màu cobalt và xám của NXT không phát ra. TK-D10 hết.
    - **Bảng ánh xạ vai** — một tệp đầu vào của công cụ dưới `scripts/chep-nxt/`. Mỗi token NXT mà CSS sinh đọc tới — nguyên thuỷ, ngữ nghĩa hay tầng component — có đúng một dòng, thuộc một trong ba loại:
      - (a) một tham số Horizon;
      - (b) một giá trị đo từ bản chụp chuẩn Fiori, kèm trích dẫn: control, trạng thái, phần tử, thuộc tính;
      - (c) *giữ của NXT — Fiori không định nghĩa*, kèm một câu lý do.
    - **Công cụ phát** `--core-<token NXT>: <đích>`. Token được đọc mà không có dòng, hay dòng trỏ một tham số không có, thì công cụ dừng.
    - **B3 của ADR-0139 giữ:** token tầng component đọc kèm mặc định tại chỗ đọc. Token tầng component có dòng ánh xạ thì mặc định là đích của dòng đó; không có thì là bí danh của NXT.
    - **Ai viết bảng:** `design-expert` dựng nháp ở lô 0a, kiến trúc sư soát. Dòng loại (c) liệt kê trong báo cáo lô cho người dùng xem, không duyệt từng dòng. Người dùng được hỏi khi hai nguồn Fiori nói khác nhau, hay một dòng đổi nghĩa nghiệp vụ.
24. **Mật độ Horizon Compact.** Token NXT phụ thuộc mật độ — cao control, cao hàng, đệm, khoảng cách — ánh xạ sang tham số Compact hay số đo Compact của bản chụp chuẩn Fiori. Phần *gộp khối gọn của NXT* trong B4 của ADR-0139 hết: không giá trị mật độ nào lấy từ NXT. Phần *một mật độ, không thuộc tính mật độ* giữ.
25. **Phông 72 và 72 Mono.**
    - Công cụ chép từ `<TBC>/content/Base/baseLib/baseTheme/fonts/` đúng các tệp `.woff2` mà bao đóng tham số `--sapFont…` đã phát gọi tên, cả bản thường lẫn bản `-full`.
    - Khối `@font-face` mang đúng tên họ mà tham số Horizon dùng.
    - Văn bản Apache-2.0 đặt cạnh tệp phông.
    - Plus Jakarta Sans, JetBrains Mono và hai tệp OFL rời repo.
    - Kiểm dấu chồng tiếng Việt của ADR-0132 quyết định 13 đo lại một lần với 72.

### Icon

26. **SAP-icons thay Tabler.**
    - **Entry point `icon` của NXT không chép** — ngoại lệ mã, lý do Fiori: Fiori vẽ icon bằng phông SAP-icons, NXT vẽ bằng đường SVG. Thư mục `shared/components/icon/` thành **mã riêng**, là ngoại lệ có tên của ADR-0139 quyết định 5. Component riêng giữ đúng hợp đồng mà mã sinh dùng — selector sau B1, input, `--core-icon-size` — để mọi tệp sinh gọi icon biên dịch không đổi. Nó vẽ ký tự từ `SAP-icons.woff2`; kiểu tên do công cụ sinh từ khoá `names` của `SAP-icons.json`, không nhận `string`.
    - **Bảng tên icon Tabler → SAP-icons** — tệp đầu vào thứ hai của công cụ. Mọi tên icon viết sẵn trong mã NXT chép về — trong component, example, template — đổi qua bảng này: phép biến đổi **B7**. Tên không có dòng thì công cụ dừng. Nháp do `design-expert` dựng ở lô 0a, trích icon mà control UI5 tương ứng dùng; kiến trúc sư soát.
    - **Hợp đồng icon menu:** trường `icon` mang tên SAP-icons. Nguyên tắc của `meta-menu.md` §1.3 giữ: BE trả thẳng tên trong bộ icon của Core, FE không có bảng ánh xạ. Đổi hợp đồng và dữ liệu đã seed đi theo đúng thứ tự của ADR-0132 quyết định 14:
      1. kiến trúc sư viết thẻ hợp đồng;
      2. `backend-expert` sửa seed và test BE;
      3. `backend-expert` viết **script bù mới** và script đảo dưới `database/bu-du-lieu/` — script đã có không sửa;
      4. BE xanh;
      5. FE dùng tên mới;
      6. người dùng chạy script bù trên mọi database đã seed;
      7. kiến trúc sư ghi `CHANGELOG.md` mục *dự án phải làm gì*.
    - Chỉ bộ `SAP-icons`. `SAP-icons-TNT`, `BusinessSuiteInAppSymbols` thêm khi một màn cần.
    - Giấy phép Tabler rời repo.

### Chỉnh theo Fiori

27. **Bản chụp chuẩn Fiori** là chuẩn của tầng 2 và của dòng ánh xạ loại (b).
    - Gồm: ảnh tham khảo, **dữ liệu số đo** và **thông số chuyển động** cho từng control UI5 ↔ trạng thái, sáng và tối, Compact, các khung nhìn của lưới giao diện.
    - Số đo: hộp, đệm, viền, bo góc, màu, phông, khoảng dòng, vòng focus, mã ký tự và cỡ icon.
    - Chuyển động: `document.getAnimations()` sau mỗi bước tương tác, **chụp riêng khi bật chuyển động** — lượt chụp ảnh đang tắt chuyển động.
    - **Manifest bắt buộc:** sha256 mọi tệp đầu ra, và sha256 mọi tài nguyên UI5 mà trang nạp. Runtime nạp từ CDN thì băm tài nguyên lúc chụp; tài nguyên khác lần sau là bản chụp khác. Chưa có manifest thì chưa có chuẩn.
    - Ảnh nằm ngoài repo, chỉ để người đọc tham khảo.
    - **Dữ liệu số đo và chuyển động vào repo** dưới `src/FE/e2e/fiori/chuan/` dạng tệp sinh: dòng đầu tệp nêu manifest nguồn; cấm sửa tay theo cùng cơ chế F74 — chế độ kiểm sinh lại từ bản chụp chuẩn trên máy có nó. Nhờ đó tầng 2 chạy ở CI.
28. **Chỉnh theo Fiori đi theo ba bậc, bậc rẻ trước:**
    1. **Bảng ánh xạ token** — quyết định 23. Phủ phần lớn: màu, cỡ, chữ, bo góc, bóng, nhịp chuyển động.
    2. **Lớp `core.fiori`** — CSS riêng của CoreAndSkill dưới `src/FE/src/styles/`, một tệp cho mỗi component. Lớp khai sau câu khai lớp sinh từ NXT nên đứng cuối và thắng CSS sinh mà không cần `!important`. Mỗi quy tắc mang mã ngoại lệ và trích dẫn Fiori. Dùng cho chỗ token không với tới: cấu tạo viền, nền hàng, chỉ báo chọn.
    3. **Vá có mã** — ngoại lệ mã của ADR-0139 quyết định 6, cho hành vi và markup: bốn chỗ NXT cố ý khác Fiori, cách xuống dòng, thứ tự nút.

    Bậc 2 và 3 mỗi mục là một ngoại lệ lý do `fiori`, hai trích dẫn như ADR-0139 quyết định 17, và ít nhất một dòng ở danh mục tầng 2.
29. **Duyệt ngoại lệ Fiori.** Ngoại lệ lý do `fiori` có trích dẫn hợp lệ và có dòng tầng 2 xanh được duyệt bằng chính câu người dùng chốt — *Fiori quyết tất cả, theo Fiori ngay* — **không duyệt từng mục**. Kiến trúc sư soát trích dẫn, báo cáo lô liệt kê mọi mục mới. Người dùng được hỏi khi:
    - Fiori không định nghĩa chỗ đó, hay nói mơ hồ;
    - hai nguồn Fiori nói khác nhau;
    - chỗ đổi chạm nghiệp vụ hay hợp đồng BE.

    Ngoại lệ lý do nghiệp vụ vẫn duyệt từng mục như ADR-0139 quyết định 6.

### Bộ đo

30. **Tầng 2 là cổng chính.**
    - **Danh mục:** mỗi dòng ghép một điểm của bản chụp chuẩn Fiori — control, trạng thái, phần tử, thuộc tính — với một điểm trên CoreAndSkill: example ở trang trưng bày, hay màn và trạng thái của lưới giao diện, qua bộ chọn. Danh mục dựng từ kết quả lô 0a.
    - **So:** giá trị CSS đã tính so khớp đúng; hộp bố cục dung sai nửa điểm ảnh CSS, như phép đo của lưới ([ADR-0117](0117-luoi-giao-dien-playwright-do-dom-theo-spec-design-axe-aa-api-gia-anh-chi-tham-khao.md) QC4); thông số chuyển động khớp đúng.
    - **Đỏ khi:** lệch; bộ chọn không khớp phần tử; dòng trỏ một điểm không có trong dữ liệu chuẩn; ngoại lệ Fiori không có dòng nào.
    - **Chạy trong `npm run e2e`, có ở CI.**
    - **Giới hạn, nói thẳng:** tầng 2 chỉ canh điểm có trong danh mục. Chỗ *Fiori quyết* mà không ai đưa vào danh mục thì lệch mà không cổng nào đỏ.
    - **Không so điểm ảnh với trang UI5:** DOM và nội dung hai bên khác nhau.
31. **Tầng 1 thành phép kiểm độ trung thực của bản chép.**
    - Phía NXT là bản build docs của bản chụp NXT, **được tiêm cùng một lớp theme**: tầng tham số Horizon, bảng ánh xạ phát với tiền tố `nxt`, khối `@font-face` 72, và lớp `core.fiori` đổi lớp CSS về tiền tố `nxt`.
    - Công cụ sinh lớp tiêm đó từ đúng các đầu vào của bản sinh CoreAndSkill, vào thư mục kết quả lúc chạy; không commit.
    - Ngưỡng 0 điểm ảnh và so chuyển động như ADR-0139 quyết định 9.
    - **Che:** mọi phần tử icon — bản build NXT mang đường SVG Tabler biên dịch sẵn — bằng một mặt nạ có tên gắn quyết định 26; vùng của vá có mã theo mã ngoại lệ.
    - Ý nghĩa: CoreAndSkill phải bằng đúng *mã NXT + lớp theme + lớp `core.fiori`* — bắt sửa tay, CSS toàn cục rò, lỗi của công cụ. Đúng Fiori hay không là việc của tầng 2.
    - Vẫn chỉ chạy trên máy có bản chụp — câu 2 của ADR-0139 còn mở.

### Thứ tự lô

32. 1. **Lô 0a — `design-expert`, chạy Opus.** Từ ba lượt đối chiếu đang chạy: nháp bảng ánh xạ vai, bảng tên icon, danh sách ngoại lệ Fiori theo bậc 2, 3, danh mục tầng 2, kèm trích dẫn. Kiến trúc sư soát. Câu 7 dưới đây trả lời trước khi chốt phần bảng.
    2. **Lô 0b — `design-expert`.** `docs/Design/` theo thứ bậc Fiori → NXT → CoreAndSkill: `DESIGN.md` tả vai và trỏ bảng ánh xạ, không chép giá trị; `Icons.md` về SAP-icons; mốc NXT và mốc Fiori ở `COMPONENTS.md`.
    3. **Lô 0c — BE, song song với 0b.** Kiến trúc sư viết thẻ `meta-menu.md`; `backend-expert` làm seed, test, script bù và script đảo; BE xanh; người dùng chạy script.
    4. **Lô 0d.** Hoàn tất bản chụp chuẩn Fiori theo quyết định 27 — manifest, lượt chụp chuyển động. `test-engineer` dựng công cụ sinh dữ liệu chuẩn vào repo.
    5. **Lô 1 — `frontend-expert`, công cụ phần nền.** B6, mật độ, phông, phông SAP-icons và kiểu tên, theme `data-core-color`, chế độ kiểm.
    6. **Lô 2 — `frontend-expert`, phần component và example.** Không chép `icon`; B7; component `icon` riêng; lớp `core.fiori`; vá có mã; chuyển nơi dùng. Song song, `test-engineer` dựng tầng 1 có lớp tiêm và tầng 2 theo danh mục.
    7. **Lô 3 — màn** theo khuôn trang Fiori và template NXT.

    FE dùng tên icon SAP-icons với BE thật chỉ sau khi lô 0c xanh và người dùng đã chạy script; dữ liệu giả của lưới đổi trong lô 2.

### Luật

33. F74 thêm hai tệp đầu vào — bảng ánh xạ vai, bảng tên icon — vào dấu vân tay, và phủ dữ liệu chuẩn tầng 2. F75 viết lại theo quyết định 31; F76 viết lại theo quyết định 30. Cả ba vẫn `📐`.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Giữ nhận diện thị giác của NXT, Fiori chỉ quyết hành vi

Phạm vi mặc định của ADR-0139 — đơn giản hơn nhiều: tầng 1 so thẳng bản build NXT, không bảng ánh xạ, không đổi icon, không đổi hợp đồng.

**Vì sao loại:** người dùng chọn Fiori quyết cả thị giác.

### Phương án B — Dùng UI5 Web Components, hay chép OpenUI5

**Được:** chính bản cài đặt của Fiori; không bảng ánh xạ, không lớp `core.fiori`.

**Mất:** một phụ thuộc ngoài lớn; mọi component và màn viết lại.

**Vì sao loại:** người dùng đã cân nhắc và chọn đường A.

### Phương án C — Đổi tên tham số `--sap…` thành `--core-sap-…`

**Được:** một không gian tên custom property duy nhất, đúng ADR-0132 quyết định 1.

**Mất:** một phép biến đổi thêm; tra một giá trị về tệp tham số Horizon phải dịch tên ngược.

**Vì sao loại:** giữ tên gốc cho đối chiếu thẳng với OpenUI5. Cái giá ghi ở *Tiêu cực*.

### Phương án D — Viết thẳng giá trị Horizon vào token NXT, không giữ tầng tham số

**Được:** ít custom property hơn.

**Mất:** mỗi giá trị chép một lần cho sáng và một lần cho tối, tách khỏi tên tham số đã sinh ra nó; đổi bản Horizon thì phải đối chiếu từng dòng.

**Vì sao loại:** `var(--sap…)` giữ mỗi giá trị đúng một nguồn — tệp tham số.

### Phương án E — Mọi chỉnh theo Fiori bằng vá có mã

**Được:** một cơ chế duy nhất.

**Mất:** hàng trăm phép thay chuỗi trên CSS sinh; mỗi lần chép lại NXT đổi một bộ chọn là một loạt vá mồ côi.

**Vì sao loại:** CSS cộng thêm trong một lớp sau cùng sống qua lần chép lại tốt hơn chuỗi vá; vá giữ cho hành vi và markup — chỗ CSS không làm được.

### Phương án F — Đổi phông SAP-icons sang đường SVG để giữ nguyên component `icon` của NXT

**Được:** `icon` chép được như mọi entry point.

**Mất:** cần đọc glyph của phông — thêm gói phân tích phông, hay tự viết; nét vẽ lệch khỏi cách Fiori vẽ bằng phông.

**Vì sao loại:** thêm phụ thuộc để lệch khỏi chính chuẩn mình theo.

### Phương án G — Bỏ tầng 1, chỉ còn tầng 2

**Được:** bớt một bộ đo chỉ chạy trên máy có bản chụp.

**Mất:** tầng 2 chỉ thấy điểm trong danh mục; sửa tay, CSS toàn cục rò, lỗi công cụ ngoài danh mục không ai bắt.

**Vì sao loại:** tầng 1 có lớp tiêm là phép kiểm rộng và rẻ cho đúng loại lỗi tầng 2 bỏ sót.

### Phương án H — Tầng 1 so CoreAndSkill với ảnh của chính nó ở lần trước

**Được:** không cần tiêm gì vào bản build NXT.

**Mất:** ảnh chuẩn của chính mình là phương án B mà ADR-0117 đã bác; mỗi thay đổi có chủ đích là một vòng duyệt ảnh.

**Vì sao loại:** lớp tiêm cho cùng phép kiểm mà chuẩn vẫn là NXT.

### Phương án I — Người dùng duyệt từng ngoại lệ Fiori

**Được:** người dùng thấy từng chỗ.

**Mất:** có thể hàng trăm lần hỏi cho những chỗ người dùng đã trả lời chung một lần.

**Vì sao loại:** câu *Fiori quyết tất cả* là lời duyệt; tầng 2 là bằng chứng của từng mục.

## Hệ quả

### Tích cực

- *Đúng Fiori* có thước đo máy chạy ở CI — tầng 2 — trên mọi điểm trong danh mục.
- Giá trị thị giác có một nguồn: tham số Horizon cộng bảng ánh xạ; đổi bản Horizon là chạy lại công cụ.
- Tầng 1 vẫn bắt sửa tay và CSS rò dù hai giao diện khác nhau.
- Phần lớn chỉnh theo Fiori đi bằng dữ liệu, không bằng mã.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Nhận diện của NXT mất ở CoreAndSkill** | Màu, phông, icon NXT đã chọn không dùng; sản phẩm dựng trên Core mang dáng SAP |
| **Bảng ánh xạ là một quyết định thiết kế lớn, viết tay** | Một dòng ánh xạ sai cho màu hay cỡ sai ở mọi nơi dùng token đó; chỉ tầng 2 bắt, và chỉ ở điểm có trong danh mục |
| **Hai không gian tên** | `--sap…` và `--core-…` cùng sống; người đọc CSS phải biết tầng tham số là tầng nguyên thuỷ mới |
| **Khoảng cách với NXT lớn** | Lớp `core.fiori` và vá có mã dài dần; mỗi lần chép lại NXT có thể làm mồ côi một loạt quy tắc |
| **Tầng 1 che mọi icon** | Icon sai chỗ hay sai cỡ chỉ tầng 2 thấy |
| **Hợp đồng icon menu đổi lần hai trong hai ngày** | Thêm một script bù cho mọi database đã seed; dự án hạ nguồn đã seed tên Tabler phải đổi lần nữa |
| **Icon bằng phông** | Glyph phông dễ mất ở chế độ tương phản cưỡng bức của hệ điều hành và phải ẩn khỏi trình đọc màn hình đúng cách; component `icon` riêng gánh việc đó |
| **Phông 72 nặng hơn** | Nhiều nét, cộng bản `-full` cho ký tự ngoài bộ thường; byte phông tăng — chưa đo |
| **Bản chụp chuẩn Fiori dựng từ CDN** | Tài nguyên phải băm lúc chụp; công cụ chụp nằm ngoài repo, trên một máy |
| **Thương hiệu** | Apache-2.0 cho tệp phông và icon, không cấp quyền dùng tên hay logo SAP |
| **Lô 0 dài thêm** | Lô 0a, 0c, 0d phải xong trước khi công cụ có đủ đầu vào |

### Dấu hiệu quyết định này bắt đầu sai

- Dòng ánh xạ loại (c) — *Fiori không định nghĩa* — chiếm phần lớn bảng: Horizon không đủ làm nguồn thị giác cho mã NXT.
- Lớp `core.fiori` vượt kích cỡ CSS sinh của chính component nó chỉnh: đang viết lại NXT qua cửa ngoại lệ — xét phương án B.
- Người dùng chê một chỗ trong khi tầng 2 xanh: danh mục thiếu.
- Lần chép lại NXT nào cũng làm mồ côi quy tắc của lớp `core.fiori`.

### Rút lui nếu sai

1. **Trước commit lô 1:** ADR này thành `Đã loại bỏ`; ba dòng trạng thái bỏ đoạn của nó; ADR-0139 chạy lại theo phạm vi mặc định.
2. **Về thị giác NXT sau lô 1:** công cụ sinh token nền từ `nxt.css` như ADR-0139; bảng ánh xạ bỏ; lớp `core.fiori` giữ phần hành vi; phông về Plus Jakarta Sans.
3. **Icon về Tabler:** đắt nhất — hợp đồng đổi lại, script đảo của lô 0c chạy trên mọi database, `icon` của NXT chép lại.
4. **Từng ngoại lệ Fiori:** gỡ mục khỏi lớp `core.fiori` hay bảng vá cùng dòng tầng 2 của nó.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | **Đã đo:** người dùng chốt phạm vi; NXT khác Horizon ở phông, cỡ Compact, cách vẽ icon; tham số Horizon, phông, icon, giấy phép có trong gói đã tải. **Chưa đo:** số dòng bảng ánh xạ, tỉ lệ loại (c), số ngoại lệ bậc 2, 3, byte phông, thời gian tầng 2 |
| 2 | Phương án đơn giản hơn, vì sao không đủ | A đơn giản hơn nhiều nhưng người dùng chọn Fiori quyết cả thị giác. E là một cơ chế nhưng vỡ ở mỗi lần chép lại |
| 3 | Chi phí vận hành thêm | Bảng ánh xạ, bảng tên icon, lớp `core.fiori`, danh mục tầng 2, bản chụp chuẩn Fiori — mỗi thứ phải giữ đúng qua mỗi lần chép lại NXT hay đổi bản Fiori. Hợp đồng icon thêm một lần đổi dữ liệu |
| 4 | Ai bảo trì | `design-expert`: bảng ánh xạ, bảng tên icon, danh mục, `docs/Design/`. `frontend-expert`: công cụ, `icon` riêng, lớp `core.fiori`, vá. `test-engineer`: bản chụp chuẩn, dữ liệu chuẩn, hai tầng. `backend-expert`: seed, script. Kiến trúc sư: soát trích dẫn, thẻ hợp đồng, luật. Người dùng: chạy script database, báo NXT, câu hỏi còn mở |
| 5 | Rút lui thế nào | *Rút lui nếu sai* — thị giác về NXT rẻ vì token là dữ liệu sinh; icon là phần đắt |
| 6 | Có buộc Core biết nghiệp vụ không | Không — theme, phông, icon là hình thức. Tên icon trong seed menu là dữ liệu của Core, không phải nghiệp vụ module |

## ADR cũ — phần nào còn hiệu lực

| ADR | Quan hệ | Còn hiệu lực |
| --- | --- | --- |
| [0139](0139-fiori-1-154-tren-nxt-chep-nguyen-ma-nxt-bang-cong-cu-tat-dinh-tep-sinh-cam-sua-tay-bo-do-hai-tang-so-nxt-va-fiori.md) | Sửa một phần (2026-11-11) | Hết: phạm vi mặc định của quyết định 16; nguồn giá trị `nxt.css` và phần gộp khối gọn của B4 ở quyết định 3; hàng phông của quyết định 4; vai tầng 1 ở quyết định 9 thay bằng quyết định 31; quyết định 19 thay bằng quyết định 30; duyệt từng mục cho ngoại lệ Fiori ở quyết định 6, 17 thay bằng quyết định 29; câu 1, 5, 6. Còn: mọi phần khác, gồm công cụ, B1–B3, B5, cấm sửa tay, theme `data-core-color`, câu 2, 3, 4 |
| [0132](0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md) | Sửa một phần (2026-11-11) | Hết: TK-D10; quyết định 13 — phông; quyết định 14 — Tabler, giữ nguyên tắc tên trong bộ icon của Core và thứ tự đổi hợp đồng; vế *tầng nguyên thuỷ mang tiền tố `--core-`* của quyết định 1. Còn: phần ADR-0133, 0138, 0139 chưa chạm |
| [0131](0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) | Sửa một phần (2026-11-11) | Hết thêm: vế *NXT cấp token và giá trị, trạng thái, bản đồ phím, pattern* của quyết định 2 — Fiori cấp, NXT cấp mã. Còn: như ADR-0139 đã ghi |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

Neo vào `docs/` bằng `file:dòng`, vào `src/` bằng đường dẫn kèm chuỗi tìm được. **Lượt viết ADR này chỉ sửa:** tệp này, [`muc-luc.md`](muc-luc.md), dòng trạng thái của ba ADR ở mục trên, F74–F76 ở [`../RULES-FE.md`](../RULES-FE.md), một dòng [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md).

| Có thật hôm nay | Sẽ thành | Khi nào | Ai |
| --- | --- | --- | --- |
| Hợp đồng icon menu — `docs/contracts/meta-menu.md:78`, `:126` | Tên SAP-icons; khối 🚧 kèm bảng chuyển tiếp mới | Lô 0c, trước mã | Kiến trúc sư |
| Seed — `src/BE/Core/CoreAndSkill.Core.Infrastructure/Tenants/CoreTenantSeedSource.cs`, chuỗi `"shield-check"`; script bù mới nhất `database/bu-du-lieu/0003__core__hoan-icon-menu-ve-primeicons.sql` | Seed tên SAP-icons; script bù và script đảo mới, số kế tiếp | Lô 0c | `backend-expert`; người dùng chạy script |
| Phông — `docs/Design/DESIGN.md:388`; tệp ở `src/FE/public/fonts/` | 72 và 72 Mono, giấy phép Apache-2.0 | Lô 0b · lô 1 | `design-expert`; `frontend-expert` |
| Bộ icon — `docs/Design/Icons.md:21`; giấy phép `src/FE/public/giay-phep/tabler-icons.txt` | SAP-icons; giấy phép Tabler gỡ | Lô 0b · lô 2 | `design-expert`; `frontend-expert` |
| FE nhận tên icon từ BE — `src/FE/src/app/platform/shell/shell.component.ts`, chuỗi `icon: toIconName(muc.icon) ?? undefined,` | Hàm kiểm tên trên kiểu tên SAP-icons | Lô 2, sau lô 0c | `frontend-expert` |
| Chưa có bảng ánh xạ, bảng tên icon, danh mục tầng 2 | Nháp kèm trích dẫn | Lô 0a | `design-expert`; kiến trúc sư soát |
| Bản chụp chuẩn Fiori chưa có manifest | Manifest; lượt chụp chuyển động; dữ liệu chuẩn vào `src/FE/e2e/fiori/chuan/` | Lô 0d | `test-engineer` |
| F74–F76 trỏ quyết định của ADR-0139 | Trỏ thêm quyết định 23, 26, 27, 30, 31 | Xong trong lượt này | Kiến trúc sư |

## Câu hỏi cho người dùng

Câu 2, 3, 4 của ADR-0139 còn mở, giữ ở đó. Một câu mới:

**7. Bảng của NXT ứng với loại bảng nào của Fiori.** Fiori có bảng responsive (`sap.m.Table`) — chữ trong ô xuống dòng theo mặc định, `openui5-sap.m-1.154.0/src/sap/m/Text.js`, chuỗi `wrapping: { type: "boolean", group: "Appearance", defaultValue: true }` — và bảng lưới (`sap.ui.table.Table`) — mỗi ô một dòng, cắt chữ. Câu trả lời quyết ô bảng của mọi màn danh sách, và đảo hay giữ điểm người dùng đã xác nhận sáng 2026-11-11 (một dòng, cắt dấu ba chấm).
- (a) Bảng responsive cho màn danh sách, hàng đợi việc — chữ xuống dòng.
- (b) Bảng lưới — giữ một dòng, cắt chữ.
- (c) Cả hai, chọn theo màn như hướng dẫn Fiori.
- **Khuyến nghị (a):** màn danh sách của Core ít cột, dữ liệu vừa; lô 0a vẫn đối chiếu hướng dẫn Fiori về chọn loại bảng và báo nếu nó nói khác.

## Việc thi công

Như quyết định 32. Mỗi lượt 30–40 phút ([`../../.claude/CLAUDE.md`](../../.claude/CLAUDE.md) §11); lượt chạm `core-paths` kết thúc bằng `CẦN CORE-REVIEW: FE` hay `BE`; mỗi lô kết thúc xanh, người dùng commit một lần. Lô 0a, 0b, 0d chỉ tài liệu và dữ liệu ngoài repo; lô 0c chạm BE và database.

## Liên quan

- [ADR-0139](0139-fiori-1-154-tren-nxt-chep-nguyen-ma-nxt-bang-cong-cu-tat-dinh-tep-sinh-cam-sua-tay-bo-do-hai-tang-so-nxt-va-fiori.md) — thứ bậc nguồn, công cụ chép, cấm sửa tay, hai tầng.
- [ADR-0132](0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md) quyết định 14 — thứ tự đổi hợp đồng icon và dữ liệu đã seed.
- [`../contracts/meta-menu.md`](../contracts/meta-menu.md) §1.3 — trường `icon`.
- [`../database/script-runbook.md`](../database/script-runbook.md) §11 — script bù và script đảo.
- [`../RULES-FE.md`](../RULES-FE.md) — F74, F75, F76.
