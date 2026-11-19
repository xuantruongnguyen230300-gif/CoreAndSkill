---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0143 — Nguồn hình thức của FE là ngôn ngữ iOS đơn giản do CoreAndSkill tự dựng trên token CSS ba tầng và Angular CDK, giá trị khởi đầu lấy từ prototype đã duyệt; Fiori và NXT thôi là nguồn; hạ cờ tệp sinh và gỡ công cụ chép theo một thứ tự giữ mọi cổng xanh; bảng *Ngoại lệ so với nguồn hình thức* thay hai bảng Fiori, NXT; màu chủ đạo `#2563eb`; mật độ gọn và menu bên thu hẹp 56px; hộp xác nhận [Huỷ][Xác nhận]

> **Trạng thái:** Đã chấp nhận (2026-11-13) · Tạm hoãn một phần bởi [ADR-0149](0149-dot-nay-chi-component-dung-chung-datagrid-moi-chua-go-table-data-table-be-hang-loat-va-xuat-theo-id-tam-hoan-bo-cuc-prototype-da-duyet.md) (2026-11-13) · Sửa một phần bởi [ADR-0150](0150-datagrid-doi-co-cot-bang-tay-cam-o-tieu-de-go-lop-core-fiori-cuoi-dot-component.md) (2026-11-16) · Hết hoãn bởi [ADR-0152](0152-mo-luot-chuyen-man-ba-danh-sach-sang-datagrid-phan-trang-so-toolbar-chi-hanh-dong-co-be-go-data-table-roi-table-cuoi-luot.md) (2026-11-16) · Sửa một phần bởi [ADR-0153](0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md) (2026-11-16) · Sửa một phần bởi [ADR-0163](0163-toast-goc-phai-duoi-bon-tone-moi-toast-tu-tat-loi-thuong-ve-toast-loi-nang-giu-hop-thong-bao-hop-theo-tone-o-chua-luu-la-cham-tron.md) (2026-11-18)

## Bối cảnh

### Người dùng chốt ngày 2026-11-13

Sau đợt Fiori ([ADR-0139](0139-fiori-1-154-tren-nxt-chep-nguyen-ma-nxt-bang-cong-cu-tat-dinh-tep-sinh-cam-sua-tay-bo-do-hai-tang-so-nxt-va-fiori.md), [ADR-0140](0140-fiori-horizon-nguyen-ban-quyet-ca-thi-giac-token-sinh-tu-tham-so-horizon-phong-72-icon-sap-tang-2-so-fiori-thanh-cong-chinh.md), [ADR-0141](0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md)) — chưa commit — người dùng xem prototype tĩnh ở thư mục preview/spartan, ngoài git và chốt đổi nguồn hình thức. Trong ngày, người dùng cân nhắc dùng thư viện Spartan UI thật, cho chạy một lượt thử, rồi chốt hướng cuối:

| # | Người dùng chốt |
| --- | --- |
| 1 | **Không dùng thư viện UI.** Tự dựng giao diện theo **ngôn ngữ iOS đơn giản** — bo tròn, đổ bóng nhẹ — trên token CSS ba tầng và Angular CDK. Không thêm Tailwind, Spartan, thư viện ghép class hay thư viện icon chạy lúc chạy |
| 2 | **Giá trị hình thức lấy từ prototype đã duyệt** — tệp style.css và khối chú thích *Tab C* của index.html trong thư mục prototype preview/spartan ở gốc repo — thư mục bị .gitignore loại, không vào git; CSS thuần. Kiểu dáng ban đầu tham chiếu style *nova* của Spartan nhưng không phụ thuộc thư viện nào |
| 3 | **Màu chủ đạo `#2563eb`**, chữ trên nó `#ffffff`, thay màu đen mặc định của mẫu. Nền tối dùng `#3b82f6`, chữ `#0a0a0a` — **chưa xác minh tương phản** |
| 4 | **Icon Lucide** (ISC), tên icon ổn định ở tầng API, FE ánh xạ sang SVG, BE không đổi seed; **phông Inter** (OFL-1.1) tự phục vụ; chữ nền 13px — cơ chế ở [ADR-0144](0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) |
| 5 | **Mật độ gọn:** thanh trên 40–44px, chữ nền 13px, control 28px và 32px, hàng bảng 32px. **Menu bên thu hẹp khoảng 56px**, chỉ icon: chú giải, flyout cho nhóm cha, nhớ trạng thái, tự thu hẹp dưới khoảng 1100px, dùng được bằng bàn phím |
| 6 | **Một `DataGrid` tự dựng**, phân trang phía máy chủ — [ADR-0145](0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md) |
| 7 | **Hạ cờ sinh và gỡ `scripts/chep-nxt/`** theo thứ tự an toàn; NXT bản chụp không còn là nguồn mã |
| 8 | Component trung tính nghiệp vụ nghiệm thu theo checklist §6.1 của [`../wiki-core/fe/05-component-library.md`](../wiki-core/fe/05-component-library.md); sản phẩm khác phụ thuộc **API Core**, không phụ thuộc chi tiết hiện thực. Dự án hạ nguồn đổi theme bằng tệp ghi đè token ngoài vùng Core ([ADR-0016](0016-phan-phoi-core-bang-clone.md)) |

Các mục không có chữ *người dùng chốt* dưới đây là **lựa chọn của kiến trúc sư**, ghi rõ ở chỗ chúng xuất hiện.

### Cái gì của đợt Fiori không còn đứng

- **Thứ bậc nguồn.** ADR-0139 quyết định 16 và ADR-0141 quyết định 42 đặt *nghiệp vụ → Fiori → NXT → CoreAndSkill*. Fiori và NXT rời thứ bậc; chỉ còn vế *nghiệp vụ hiện có đứng đầu*.
- **Lý do của công cụ chép.** `scripts/chep-nxt/` tồn tại để chép trung thực mã NXT rồi phủ theme Horizon, và luật *cấm sửa tay* tồn tại để giữ sự trung thực đó (ADR-0139 quyết định 1–10). Khi nguồn không còn là NXT hay Fiori, mỗi thay đổi hình thức sẽ là một ngoại lệ mã — công cụ thành cái giá không mua gì.
- **Cờ sinh che nợ.** Luật nhường tệp sinh (ADR-0139 quyết định 8) miễn tệp sinh khỏi F71, F58, quy ước tên và ESLint. Bỏ cờ thì nợ đó lộ ra — đo dưới đây.

### Đo ngày 2026-11-13 — lượt kiểm kê chỉ đọc; kiến trúc sư đọc lại từng chuỗi neo

| Đo gì | Kết quả |
| --- | --- |
| Nguồn máy đọc duy nhất của cờ sinh | `scripts/chep-nxt/danh-sach-dau-ra.json`, khoá `tep` — đường dẫn mọi tệp sinh. Ba nơi đọc nó để miễn luật: `scripts/fe-gate.sh` (chuỗi `danh-sach-dau-ra.json`, phục vụ F71 và F58), `src/FE/eslint.config.js` (chuỗi `TEP_SINH`). Danh sách vắng thì F71, F58 đỏ còn ESLint **lặng lẽ** mất miễn trừ |
| Chặn sửa tay | Chỉ chế độ `--kiem` của `scripts/chep-nxt/chep-nxt.mjs`, chạy ở bước 0 của `npm run e2e:nxt` (chuỗi `"e2e:nxt"` ở `src/FE/package.json`), cần bản chụp ngoài repo; CI không chạy. Chế độ `--ghi` ghi đè cây làm việc |
| Dòng đầu tệp sinh | Hằng ở `scripts/chep-nxt/bien-doi.mjs`, chuỗi `TỆP SINH — KHÔNG SỬA TAY`; không cổng nào đọc dòng này |
| Nợ lộ ra khi bỏ cờ | F71 đỏ, toàn bộ vi phạm nằm ở các tệp token sinh dưới `src/FE/src/styles/`; ESLint đỏ ở một phần tệp `.ts` sinh, gồm luật trợ năng template; F58 vẫn xanh — lệnh 1, 2 |
| Tầng 2 Fiori | `src/FE/e2e/fiori/`, chạy trong `npm run e2e` qua chuỗi `SPEC_TANG_2` ở `src/FE/playwright.config.ts`; đọc thẳng tệp dưới `scripts/chep-nxt/` |
| Lớp `core.fiori` | Các tệp `src/FE/src/styles/sinh-fiori-*.css`, khai trong `src/FE/src/styles/styles.scss` (chuỗi `core.fiori`); lớp này đứng sau `core.components` nên thắng CSS của component, và một tệp chạm component của nhiều nhóm |
| Khung ứng dụng | Trạng thái thu hẹp đã có: `src/FE/src/app/platform/shell/thu-gon-dai.ts`, chuỗi `sidenav.collapsed`; độ rộng thu hẹp là token `--core-layout-sidebar-width-collapsed`, cao thanh trên là `--core-layout-header-height`, cùng ở `src/FE/src/styles/sinh-ngu-nghia.css` |
| Hộp xác nhận | Nút xác nhận đứng trước nút Huỷ, biến thể `primary` ở mọi mức — `src/FE/src/app/shared/components/dialog-host/dialog-confirm-body.component.html`, chuỗi `variant="primary"`; lý do là Fiori (`docs/Design/Components/Dialog.md` dòng *Hộp xác nhận xoá*) |
| Prototype | Thư mục preview bị .gitignore loại — không vào repo; không trở thành nguồn thứ hai cạnh `docs/Design/` (D19) |

```bash
# Chạy ở gốc repo, chỉ đọc. 1: F71 khi không miễn tệp sinh — chạy bộ dò của F71 với danh sách sinh trỏ vào tệp rỗng giả.
# 2: ESLint khi không miễn — chạy ESLint với bản sao cấu hình trong thư mục tạm, khối TEP_SINH trỏ danh sách rỗng.
grep -c '"duongDan"' scripts/chep-nxt/danh-sach-dau-ra.json           # số tệp đang mang cờ sinh
grep -rln 'scripts/chep-nxt' docs .claude --include='*.md' | grep -v '^docs/adr/'   # tài liệu phải sửa cùng đợt gỡ công cụ
```

## Quyết định

### Nguồn và thứ bậc

1. **Người dùng chốt: nguồn hình thức của FE là ngôn ngữ iOS đơn giản do CoreAndSkill tự dựng.** Bo tròn theo thang bán kính, bóng nhẹ — mỗi bóng tối đa hai lớp ([ADR-0146](0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md)) —, nền phẳng, bảng màu trung tính cộng một màu chủ đạo. Hiện thực trên token CSS ba tầng ([ADR-0132](0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md) quyết định 1, 2 — tầng, tiền tố `core`) và Angular CDK; không gói UI nào ngoài `@angular/cdk`.
2. **Thứ bậc mới, thay bảng bậc ở [`../Design/CLAUDE.md`](../Design/CLAUDE.md) §5:**

   | Bậc | Nguồn | Quyết gì |
   | --- | --- | --- |
   | 1 | Nghiệp vụ hiện có — spec màn đã duyệt, hợp đồng dưới `docs/contracts/` | Chức năng, luật nghiệp vụ, quyền, câu thông điệp nghiệp vụ, hợp đồng API — ADR-0141 quyết định 42 vế đầu, giữ |
   | 2 | `docs/Design/` | Mọi quyết định hình thức và tương tác: bảng token của [`../Design/DESIGN.md`](../Design/DESIGN.md), spec component và spec màn |
   | 3 | Prototype đã duyệt ngày 2026-11-13 | **Đầu vào một lần.** Giá trị chuyển vào bảng token và spec ở W1, W2; từ đó `docs/Design/` thắng prototype khi hai bên khác. Prototype ở ngoài repo, không ai trích nó làm nguồn sau W2 |

   Fiori Horizon, OpenUI5, UI5 Web Components, bản chụp NXT và bảng ánh xạ token Horizon không còn là nguồn; spec sống gỡ trích dẫn chúng ở lượt viết lại của mình. Câu *Fiori quyết, NXT là nguồn mã* ở [`../../.claude/CLAUDE.md`](../../.claude/CLAUDE.md) §7 sửa theo thứ bậc này trong cùng đợt tài liệu (W2).
3. **Theme giữ hợp đồng đang chạy** — thuộc tính `data-core-color` (`light`, `dark`, `auto`), script trước khung hình đầu, mặc định `light` (ADR-0139 quyết định 11 vế theme). Prototype dùng `data-theme` chỉ vì nó là prototype; không đổi script và hash CSP.

### Màu, mật độ, khung

4. **Người dùng chốt: màu chủ đạo `#2563eb`, chữ trên nó `#ffffff`; vòng focus theo màu chủ đạo.** Đổi màu chủ đạo là đổi đúng ba token vai — nền chủ đạo, chữ trên nền chủ đạo, vòng focus —; tên token do `DESIGN.md` đặt trong không gian `--core-color-*`, không dùng tên biến kiểu `--primary`. Màu nguy hiểm là token riêng, không đi theo màu chủ đạo.
   - **Theme tối:** `#3b82f6` với chữ `#0a0a0a` theo người dùng chốt, **chưa xác minh tương phản**. `design-expert` tính tỉ lệ ở bảng tương phản của `DESIGN.md` §12.6 ngay khi giá trị vào bảng (W1). Dưới AA thì `design-expert` đề xuất giá trị khác và **hỏi người dùng** — không tự chọn.
5. **Người dùng chốt: một mật độ gọn** — TK-D5 giữ, không bộ chọn mật độ. Giá trị khởi đầu theo khối `:root` của prototype: thanh trên 42px, chữ nền 13px, control mặc định 32px và nhỏ 28px, hàng và đầu bảng 32px, thanh công cụ của lưới 44px. Giá trị chính thức là token ở `DESIGN.md` (ADR-0144). **Lựa chọn của kiến trúc sư:** công tắc mật độ *thoải mái* của prototype (`data-density="comfy"`) **không** vào Core — hai mật độ nhân đôi phép đo của lưới giao diện mà không màn nào cần.
6. **Người dùng chốt: menu bên mở 212px, thu hẹp 56px chỉ icon.** Dựng tiếp trên trạng thái thu hẹp đã có của `app-shell` — không viết khung mới:
   - Thu hẹp: mỗi mục chỉ icon; chú giải tên mục khi hover **và** khi focus bằng phím.
   - Nhóm cha ở dạng thu hẹp mở flyout chứa mục con; Enter, Space mở; Esc đóng và trả focus về mục cha; phím mũi tên đi giữa mục như hôm nay.
   - Nhớ lựa chọn theo máy ở khoá `localStorage` đang có.
   - **Tự thu hẹp dưới một điểm ngắt có tên** — giá trị khởi đầu 1100px theo người dùng chốt, khai ở `_spacing.scss` theo F58. **Lựa chọn của kiến trúc sư:** tự thu hẹp **không ghi** vào lựa chọn đã lưu; rộng trở lại thì áp lại lựa chọn đã lưu. Dưới điểm ngắt màn hẹp đang có, khung giữ chế độ phủ.
   - Spec [`../Design/Components/AppShell.md`](../Design/Components/AppShell.md) sửa bảng *Kích thước*, *Biến thể*, *Hành vi* — `design-expert`, W2.
7. **Lựa chọn của kiến trúc sư: hộp xác nhận theo thứ tự [Huỷ][Xác nhận], dồn phải, hành động chính ngoài cùng phải; xác nhận một thao tác nguy hiểm dùng nút biến thể `danger`.**
   - Thứ tự *xác nhận trước* và *không nút đỏ* chỉ có lý do Fiori (ngoại lệ NL-304, NL-309 của đợt Fiori). Không còn Fiori thì giữ chúng là giữ một ngoại lệ không có nguồn.
   - [Huỷ][Xác nhận] là thứ tự của hộp cảnh báo hai nút trên iOS — đúng ngôn ngữ người dùng chọn — và là thứ tự của prototype đã duyệt.
   - Nút `danger` khớp biến thể `danger | neutral` của hành động hàng loạt mà người dùng chốt (ADR-0145).
   - **Giữ:** focus lúc mở vào nút Huỷ — lý do trợ năng, không phải Fiori (`docs/Design/Components/Dialog.md`, hàng *Focus lúc mở — hộp xác nhận*); bấm nền không đóng; Escape là Huỷ.

### Hạ cờ sinh và gỡ công cụ chép

8. **Mọi tệp từng do `scripts/chep-nxt/` sinh thành mã của CoreAndSkill, chịu mọi luật như mã viết tay.** ADR-0139 quyết định 8 (luật nhường tệp sinh) hết; F74, F75, F76 thành *Hết áp dụng*. Không có cờ *tệp sinh* chung nào nữa: tệp do bộ sinh token mới phát (ADR-0144) được miễn F71 **theo tên tệp** ở bảng miễn trừ của [`../wiki-core/fe/trien-khai/05-gate.md`](../wiki-core/fe/trien-khai/05-gate.md) §8, như mọi tệp token, không theo một danh sách đầu ra.
   - Nợ lộ ra sửa trong lượt của nhóm sở hữu: F71 ở tệp token — tệp đó do bộ sinh mới thay; ESLint ở tệp `.ts` sinh — lượt dọn lint; luật đọc token của [ADR-0133](0133-css-component-doc-moi-token-ngu-nghia-khong-doc-nguyen-thuy-khong-doc-token-component-khac.md) quyết định 2 và F73 — lượt viết lại hình thức của từng component (W4).
   - **Lớp `core.fiori` gỡ ở lượt nền (W3)**, cùng lượt đổi token: nó mang hình thức Fiori và thắng CSS component theo thứ tự lớp, nên giữ nó qua W4 là để mỗi lượt component tranh với một tệp chung. Giữa W3 và W4 component mất phần chỉnh Fiori — chấp nhận, vì W4 viết lại hình thức từng component và người dùng commit một lần sau W6.
9. **Thứ tự hạ cờ — mỗi bước để mọi cổng xanh; không bước nào xoá thứ mà một cổng còn đọc:**
   1. **Tách nguồn miễn khỏi công cụ.** Miễn F71 của các tệp token sinh chuyển sang bảng miễn theo tên ở `05-gate.md` §8, hoặc tệp được bộ sinh mới thay ngay; hai canary F71, F58 thôi chép danh sách thật.
   2. **Gỡ phần đọc danh sách** ở hai section F71, F58 của `scripts/fe-gate.sh` cùng các ca tệp sinh của hai canary; sửa câu *tệp sinh không theo F71, F58* ở [`../RULES-FE.md`](../RULES-FE.md).
   3. **Khoá đường ghi đè.** Gỡ script `e2e:nxt`, `src/FE/playwright.nxt.config.ts`, `src/FE/e2e/nxt/`, mục tương ứng ở `src/FE/e2e/tsconfig.json` và dòng trong khối `core-paths`. **Từ bước này không ai chạy công cụ chép ở bất kỳ chế độ nào** — `--ghi` xoá sửa tay.
   4. **Dọn lint rồi gỡ miễn trừ, trong cùng lượt:** sửa lỗi ESLint ở tệp `.ts` sinh — lỗi trợ năng template là đổi markup, nên chạy lại spec của component chạm — rồi gỡ khối `TEP_SINH` khỏi `src/FE/eslint.config.js`. Gỡ trước khi sửa thì `ng lint` đỏ.
   5. **Bỏ dòng đầu `TỆP SINH — KHÔNG SỬA TAY`** và mọi chú thích trong `src/` trỏ `scripts/chep-nxt`.
   6. **Gỡ tầng 2 Fiori** — `src/FE/e2e/fiori/`, thẻ `@t2-*`, khối `SPEC_TANG_2` của `playwright.config.ts`. **Lựa chọn của kiến trúc sư:** gỡ, không viết lại theo chuẩn mới — chuẩn mới là `docs/Design/`, và lưới giao diện ([ADR-0117](0117-luoi-giao-dien-playwright-do-dom-theo-spec-design-axe-aa-api-gia-anh-chi-tham-khao.md)) đã đo DOM theo spec. Ca *giữ hành vi* dưới `e2e/giu-hanh-vi/` không thuộc tầng 2 và giữ.
   7. **Gỡ công cụ trong một đợt:** `scripts/chep-nxt/`, `scripts/tests/chep-nxt.test.sh` và thư mục canary của nó, **cùng** mọi tài liệu trỏ tới — lệnh thứ hai ở *Bối cảnh* —, khối `core-paths`, các dòng F74–F76, `05-gate.md`, [`../OWNERSHIP.md`](../OWNERSHIP.md), `.claude/CLAUDE.md` §7, `docs/Design/CLAUDE.md`. Lệch một tệp thì `check-docs.sh` §4 đỏ.
   8. **Cổng đồng bộ mới bật sau bước 7**, để chúng thấy trạng thái thật — trừ cổng *CSS sinh khớp bảng* của ADR-0144, được phép bật sớm hơn nếu tệp token mới về trước.

### Spec và ngoại lệ

10. **Mỗi spec component sống mang một dòng *Mốc nguồn* thay hai dòng *Nguồn gốc* (NXT) và *Mốc Fiori*.** Dòng nói component lấy hình từ khối nào của prototype đã duyệt, hay *tự dựng — prototype không có mẫu*. Khuôn dòng do `design-expert` viết ở [`../Design/CLAUDE.md`](../Design/CLAUDE.md) §6, W1.
    - **Lựa chọn của kiến trúc sư:** spec mang `📐` cấp tệp và spec `kind: lich-su` miễn dòng mốc theo nhãn; spec sống thiếu dòng mốc viết mốc mới ở lượt W2 của nó.
11. **Một bảng *Ngoại lệ so với nguồn hình thức* thay bảng *Ngoại lệ so với Fiori* và *Ngoại lệ so với NXT*.** Mỗi hàng là một chỗ CoreAndSkill khác prototype đã duyệt hay khác ngôn ngữ iOS đơn giản, kèm đúng một mã lý do:

    | Mã | Nghĩa | Ai duyệt |
    | --- | --- | --- |
    | `nghiep-vu` | Chạm hợp đồng BE, quyền, dữ liệu, phạm vi tính năng | Người dùng, từng mục; giữ chức năng đang có thì đã duyệt bằng ADR-0141 quyết định 42 |
    | `tro-nang` | Khác để đạt mục tiêu trợ năng, i18n | Người dùng, từng mục — sáu mục Q6 của ADR-0141 đã duyệt, giữ |
    | `hieu-nang` | Khác để giữ ngân sách của ADR-0146 — chẳng hạn bỏ làm mờ nền của prototype | Kiến trúc sư, đối chiếu ADR-0146 |
    | `phap-ly` | Giấy phép chưa cho dùng một tài sản của nguồn | Người dùng, từng mục |

    Mã `fiori` và `cho-nguon` của ADR-0141 quyết định 39 hết cùng nguồn của chúng.
12. **API công khai giữ qua lượt viết lại hình thức.** Component viết lại giữ selector, `input`, `output`, slot, harness; ngang chức năng theo [ADR-0131](0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17 (F67); mục API theo checklist §6.1 (F70). Tiền tố selector `core`, tên lớp `Core<Tên>` giữ như nhật ký ngày 2026-11-11, 2026-11-12. Đổi phá vỡ thì ghi mục *Dự án phải làm gì* ở `CHANGELOG.md`.
13. **Tám lệch lớn của ADR-0141 quyết định 40:**
    - **Giữ chức năng, hình thức theo nguồn mới:** Q2 — không ngăn kéo, form ngắn vào hộp thoại; Q3 — toast chỉ thành công và thông tin, lỗi và cảnh báo vào hộp hay dải thông điệp ([ADR-0142](0142-loi-tu-tang-core-fe-hien-bang-hop-thong-bao-khong-bang-toast-co-bo-qua-toast-loi-doi-ten-man-tu-hien-loi.md) giữ nguyên); Q6 — sáu ngoại lệ trợ năng thành mục `tro-nang`.
    - **Viết lại theo nguồn mới ở spec, W2:** Q4 tông nhãn trạng thái; Q5 trang 403; Q8 khung đăng nhập; thanh đầu theo `ui5-shellbar`.
    - **Hết:** Q7 — bộ lọc chờ nguồn Fiori; Q1 — thay bởi ADR-0145.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Giữ công cụ chép, chỉ thay bảng ánh xạ token bằng giá trị của prototype

Đây là phương án rẻ nhất: một tệp đầu vào đổi, công cụ sinh lại, không lượt hạ cờ nào.

**Được:** không đụng hàng trăm tệp; giữ chặn sửa tay; không lộ nợ lint, F71.

**Mất:**
- Cấu tạo, markup và hành vi của component vẫn là của NXT; mọi chỗ ngôn ngữ mới khác cấu tạo — lưới có toolbar và chọn qua trang, menu bên thu hẹp, hộp [Huỷ][Xác nhận] — là một ngoại lệ mã có chuỗi tìm, chuỗi thay.
- Cổng chặn sửa tay chỉ chạy ở máy có bản chụp, không ở CI.
- Lý do tồn tại của công cụ — chép trung thực một nguồn — không còn.

**Vì sao loại:** trả nguyên chi phí của công cụ để chép một nguồn không còn là nguồn.

### Phương án B — Giữ Fiori Horizon của đợt 2026-11-11

**Được:** gần xong, đã có tầng 2 đo theo Fiori.

**Mất:** người dùng đã xem cả hai và chọn ngôn ngữ khác.

**Vì sao loại:** người dùng chốt.

### Phương án C — Dùng một thư viện UI — Spartan, HeroUI

**Vì sao loại:** người dùng chốt không thư viện, sau một lượt thử Spartan thật. Số đo và lý do từng phương án: [ADR-0144](0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md), mục *Phương án đã cân nhắc*.

### Phương án D — Hạ cờ trong một bước: xoá công cụ và danh sách đầu ra trước

**Được:** một lượt, không trạng thái trung gian.

**Mất:** danh sách vắng làm F71, F58 đỏ và hai canary lỗi khi chép tệp; ESLint mất miễn trừ mà không báo, nên `ng lint` đỏ cùng lúc; tầng 2 đọc thẳng tệp dưới `scripts/chep-nxt/` nên `npm run e2e` đỏ; tài liệu trỏ công cụ làm `check-docs.sh` §4 đỏ.

**Vì sao loại:** đỏ dây chuyền ở bốn cổng cùng lúc, không biết bước nào hỏng gì.

### Phương án E — Hạ cờ nhưng giữ công cụ để chép lại khi cần

**Được:** đường quay về NXT còn mở.

**Mất:** một lần chạy `--ghi` xoá mọi sửa tay; hai cách đổi một tệp cùng tồn tại.

**Vì sao loại:** đường quay về đã có trong lịch sử git; giữ công cụ chạy được là giữ một cái bẫy.

### Phương án F — Giữ thứ tự nút Fiori ở hộp xác nhận

**Được:** không đảo lại các hộp dưới `platform/` vừa đảo ngày 2026-11-11.

**Mất:** một ngoại lệ không còn nguồn; hộp xác nhận khác thứ tự prototype và khác ngôn ngữ iOS.

**Vì sao loại:** lý do duy nhất của thứ tự đó là Fiori.

## Hệ quả

### Tích cực

- Một nguồn hình thức nằm trong repo — bảng token và spec — thay ba tầng nguồn ngoài repo; không thư mục ngoài nào phải có để build, đo hay chép lại.
- Mọi luật áp cho mọi tệp: không còn vùng mã được miễn lint, F71, quy ước tên.
- Không thêm phụ thuộc chạy lúc chạy; ngân sách bundle không bị một thư viện kéo lên.
- Khung ứng dụng, theme, hộp thoại, lớp chồng giữ cơ chế đang chạy; đổi là đổi số và hình.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Mất chuẩn đo bên ngoài** | Không còn tầng 1, tầng 2 so với một nguồn khách quan; *đúng hình* chỉ còn là đúng spec, đo bằng lưới giao diện, và mắt người dùng ở mốc duyệt |
| **Nợ lộ ra phải trả trong đợt** | Lỗi lint ở tệp sinh — có lỗi trợ năng phải đổi markup —, F71 ở tệp token, F73 và ADR-0133 ở CSS component sinh. Không trả thì lô không xanh |
| **Mọi component do CoreAndSkill tự giữ mãi** | Không nguồn ngoài nào sửa lỗi hộ; hành vi khó — combobox, lịch, lớp nổi — là mã của repo |
| **Hai lần đổi nguồn trong một tuần** | Spec, neo, lưới đo của đợt Fiori viết lại gần hết; công sức đợt Fiori chỉ còn lại ở hành vi và ca ghim nghiệp vụ |
| **Giữa W3 và W4 giao diện lai** | Gỡ `core.fiori` ở W3 làm component chưa tới lượt mất phần chỉnh; không commit nào mang trạng thái đó |
| **Prototype là ảnh chụp một lần** | Sau W2 nó không còn được đọc; ai mở lại nó và thấy khác `DESIGN.md` phải tin `DESIGN.md` |
| **Đảo thứ tự nút lần thứ hai** | Các hộp dưới `platform/` và ca kiểm thứ tự nút sửa lại |

### Dấu hiệu quyết định này bắt đầu sai

- Lượt viết lại một component khó — combobox, date-picker, lịch — vượt hai lượt 30–40 phút mà chưa giữ được ngang chức năng.
- Bảng *Ngoại lệ so với nguồn hình thức* của nhiều spec có mã `hieu-nang` — ngôn ngữ đã chọn đang va ngân sách.
- Người dùng chê hình ở mốc duyệt sau W4 mà nguyên nhân là thiếu một hành vi thư viện thường có.

### Rút lui nếu sai

1. **Đổi giá trị hình thức:** sửa bảng token ở `DESIGN.md`, chạy bộ sinh (ADR-0144); màn không đổi.
2. **Cần một thư viện cho một component khó:** viết ADR thay thế cho component đó theo luật thư viện chuyên dụng ([`../wiki-core/fe/05-component-library.md`](../wiki-core/fe/05-component-library.md) §2); API Core che hiện thực nên màn không đổi.
3. **Quay về Fiori, NXT:** công cụ và tệp sinh còn trong lịch sử git ở commit trước đợt gỡ. Quay về là chạy lại công cụ từ lịch sử và mất mọi sửa tay sau đợt gỡ — cái giá đó tăng theo mỗi lượt W4; người dùng quyết.
4. **Thứ tự nút:** một dòng ở spec `Dialog`, một lượt sửa các hộp dưới `platform/`.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | Người dùng chọn ngôn ngữ hình thức khác sau khi xem cả hai. Đã đo: nơi đọc cờ sinh, nợ lộ ra khi bỏ cờ, tầng 2 đọc tệp của công cụ. **Chưa đo:** tác động lên lưới giao diện khi gỡ `core.fiori` |
| 2 | Phương án đơn giản hơn, vì sao không đủ | A — giữ công cụ, đổi bảng ánh xạ — đơn giản nhất; không đủ vì cấu tạo NXT không phải cấu tạo của ngôn ngữ mới và mỗi khác biệt thành một ngoại lệ mã |
| 3 | Chi phí vận hành thêm | Bớt: công cụ chép, bản chụp ngoài repo, tầng 1, tầng 2. Thêm: bộ sinh token và cổng của nó (ADR-0144); tự giữ mọi component |
| 4 | Ai bảo trì | `design-expert`: bảng token, spec, bảng ngoại lệ. `frontend-expert`: component, khung. Kiến trúc sư: mã `hieu-nang`, thứ bậc nguồn. `core-reviewer`: ngang chức năng mỗi lượt |
| 5 | Rút lui thế nào | Mục *Rút lui nếu sai* — đổi giá trị ở một bảng; thư viện cho từng component bằng ADR riêng; quay về Fiori bằng lịch sử git, mất sửa tay |
| 6 | Có buộc Core biết nghiệp vụ không | Không — hình thức, khung, hộp thoại là hạ tầng giao diện. Menu bên đọc dữ liệu menu như hôm nay |

## ADR cũ — phần nào còn hiệu lực

| ADR | Quan hệ | Hết | Còn |
| --- | --- | --- | --- |
| [0131](0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) | Sửa một phần | Quyết định 2 vế *NXT là nguồn thiết kế, NXT cấp token, cấu tạo, trạng thái, pattern*; 3 (phủ đủ entry point NXT); 4; 5 vế *chờ thiết kế bên NXT*; 7, 8 (chép từ NXT); 12 vế *vẽ theo khung NXT, dòng nguồn gốc NXT*; 18 vế *giao diện và hành vi theo NXT, API chép từ NXT là điểm xuất phát* | Quyết định 1 (không PrimeNG); 2 vế *không phụ thuộc NXT* (F69); 6 (thư viện chuyên dụng, mỗi ca một ADR); 9–11 (lô gỡ PrimeNG — đã qua); 10 (lượt thay tại chỗ); 13–15 (tiêu chí, trang trưng bày); 16; 17 (ngang chức năng, F67); 18 checklist API (F70) |
| [0139](0139-fiori-1-154-tren-nxt-chep-nguyen-ma-nxt-bang-cong-cu-tat-dinh-tep-sinh-cam-sua-tay-bo-do-hai-tang-so-nxt-va-fiori.md) | Sửa một phần | Quyết định 1–10 (bản chụp, công cụ, B1–B5, đích, ngoại lệ mã, chữ của tệp sinh, luật nhường tệp sinh, tầng 1, cấm sửa tay); 11 vế *mật độ bằng B4*; 12 (bảng đảo quyết định — các quyết định cũ nó đảo **không** tự sống lại, chỉ sống lại phần ADR-0143, ADR-0144 nêu); 14–20 (lô, F74–F76, thứ bậc Fiori, tầng 2) | Quyết định 11 vế theme `data-core-color` và giảm chuyển động theo hệ điều hành; 13 trừ mục ADR-0145 mở lại; danh sách *Không đảo* — TK-D5, F68, F69 |
| [0140](0140-fiori-horizon-nguyen-ban-quyet-ca-thi-giac-token-sinh-tu-tham-so-horizon-phong-72-icon-sap-tang-2-so-fiori-thanh-cong-chinh.md) | Sửa một phần | Quyết định 21–24 (Fiori quyết thị giác, nguồn Fiori, B6, Compact); 27–33 (bản chụp chuẩn, ba bậc chỉnh, lớp `core.fiori`, tầng 2, tầng 1, lô, luật). Quyết định 25, 26 — ADR-0144 | Không phần nào ngoài những gì ADR-0144 giữ ở quyết định 26 |
| [0141](0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md) | Sửa một phần | Quyết định 39 (năm mã lý do — thay bằng bảng ở quyết định 11); 40 vế Q4, Q5, Q7, Q8, thanh đầu `ui5-shellbar`; 41; 42 vế *Fiori → NXT* của thứ bậc; 43. Quyết định 34–37 — ADR-0144; Q1 — ADR-0145 | Quyết định 38 (đọc giấy phép trong tệp, F77); 40 vế Q2, Q3, Q6 phần chức năng; 42 vế *nghiệp vụ hiện có đứng đầu*, ca test ghim nghiệp vụ không xoá |

Hai ADR không đổi trạng thái nhưng **áp lại trọn** khi luật nhường tệp sinh hết: [ADR-0133](0133-css-component-doc-moi-token-ngu-nghia-khong-doc-nguyen-thuy-khong-doc-token-component-khac.md) quyết định 2 và F73 áp cho mọi CSS component, kể cả CSS từng sinh.

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

**Lượt viết ADR này sửa:** tệp này, [`muc-luc.md`](muc-luc.md), dòng trạng thái của ADR-0131, 0139, 0140, 0141.

| Có thật hôm nay | Sẽ thành | Khi nào | Ai |
| --- | --- | --- | --- |
| Thứ bậc *Fiori quyết, NXT là nguồn mã* ở `docs/Design/CLAUDE.md` §5, `.claude/CLAUDE.md` §7 | Thứ bậc ở quyết định 2 | W1 (`Design/CLAUDE.md`), W2 (`.claude/`) | `design-expert`; phiên chính |
| Dòng *Nguồn gốc*, *Mốc Fiori*, bảng *Ngoại lệ so với Fiori*, *Ngoại lệ so với NXT* trong spec | Dòng *Mốc nguồn*, bảng *Ngoại lệ so với nguồn hình thức* | W1 khuôn, W2 từng spec | `design-expert` |
| Cờ sinh đọc từ `scripts/chep-nxt/danh-sach-dau-ra.json` ở `scripts/fe-gate.sh`, `src/FE/eslint.config.js` | Không cờ; miễn F71 theo tên tệp | W1, W3 theo quyết định 9 | `frontend-expert` |
| `src/FE/e2e/nxt/`, `src/FE/e2e/fiori/`, `scripts/chep-nxt/` | Gỡ | Quyết định 9 bước 3, 6, 7 | `frontend-expert`, `test-engineer` |
| `src/FE/src/styles/sinh-fiori-*.css`, lớp `core.fiori` ở `src/FE/src/styles/styles.scss` | Gỡ | W3 | `frontend-expert` |
| Thanh trên `--core-layout-header-height`, menu thu hẹp `--core-layout-sidebar-width-collapsed` ở `src/FE/src/styles/sinh-ngu-nghia.css` | Token theo mật độ gọn ở bảng của `DESIGN.md` | W3 | `frontend-expert` theo `DESIGN.md` |
| Hộp xác nhận: chuỗi `variant="primary"` ở `src/FE/src/app/shared/components/dialog-host/dialog-confirm-body.component.html`, nút xác nhận trước | [Huỷ][Xác nhận], `danger` cho thao tác nguy hiểm | W2 spec, W4 mã | `design-expert`, `frontend-expert` |
| F74, F75, F76 ở `docs/RULES-FE.md` | *Hết áp dụng* | Quyết định 9 bước 7 | Kiến trúc sư |

## Liên quan

- [ADR-0144](0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) — giá trị token, bộ sinh, icon, phông, phương án thư viện đã loại.
- [ADR-0145](0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md) — `DataGrid`, toolbar, phân trang.
- [ADR-0146](0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md) — ngân sách hiệu năng.
- [ADR-0147](0147-hanh-dong-hang-loat-mot-request-ket-qua-tung-muc-khoa-mo-khoa-nguoi-dung-xoa-vai-tro-nhap-dung-khuon-co-san.md) — BE cho hành động hàng loạt và nhập.
