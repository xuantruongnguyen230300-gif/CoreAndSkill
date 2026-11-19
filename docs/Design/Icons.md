---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Icons.md — hệ icon của Core

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Bộ icon của Core là **Lucide** (ISC), vẽ bằng dữ liệu SVG nội tuyến trong component `CoreIcon`; **tên icon ở tầng API giữ ổn định**, FE ánh xạ tên đó sang hình Lucide; không thêm gói chạy lúc chạy, không `@ng-icons/*` ([ADR-0143](../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 4, [ADR-0144](../adr/0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) quyết định 6, 8; người dùng chốt 2026-11-13). Bảng ánh xạ ở §5.2 đối chiếu với tập tên hiện có trong mã và gói `lucide` 1.72.0 (đọc 2026-11-13); phần còn lại chưa ai mở source ra so.

| Có thật hôm nay | Sẽ thành |
| --- | --- |
| ✅ Hàm kiểm tên: `src/FE/src/app/shared/components/icon/icon-ten.ts`, chuỗi `export function toIconName(`; icon mặc định của mục menu `icon: null`: chuỗi `export const ICON_MENU_MAC_DINH: CoreIconName = 'record';` (đối chiếu 2026-11-13) | Giữ hợp đồng hai hàm; kiểu `CoreIconName` đổi nguồn sang bảng §5.2 |
| 📐 Dữ liệu vẽ còn là SAP-icons v5: `src/FE/src/app/shared/components/icon/sinh-du-lieu-icon.ts`, chuỗi `export type CoreIconName =` | Bảng dữ liệu icon Lucide khoá bằng tên ổn định (§1); SAP-icons v5 và giấy phép của nó rời repo cùng lượt — `frontend-expert` |
| ✅ Seed menu Core mang tên ổn định hiện có: `src/BE/Core/CoreAndSkill.Core.Infrastructure/Tenants/CoreTenantSeedSource.cs`, chuỗi `"menu.quan-tri-vai-tro", "role"` | **BE không đổi** seed, hợp đồng dây. Thẻ [`../contracts/meta-menu.md`](../contracts/meta-menu.md) §1.3 chỉ đổi chữ *tên SAP-icons bộ v5* → *tên icon ổn định của Core* — kiến trúc sư, W3 |
| 📐 Giấy phép Lucide chưa vào repo | Đặt dưới `src/FE/public/giay-phep/` (§1) |

> Cỡ và màu icon: [`DESIGN.md`](./DESIGN.md). File này quyết **chọn icon nào cho việc gì**, **tên icon đi qua API ra sao**, **icon hành xử ra sao với trình đọc màn hình**. Hình dạng và API của component vẽ icon: [`Components/Icon.md`](./Components/Icon.md).

---

## 1. Bộ icon: Lucide, vẽ bằng dữ liệu SVG

| Khoản | Quy định |
| --- | --- |
| Bộ chuẩn duy nhất | **Lucide**, giấy phép ISC. 🛑 Không trộn bộ khác: không Tabler, SAP-icons, Font Awesome, Material Icons, SVG lẻ chép từ mạng |
| Cách vẽ | `<svg viewBox="0 0 24 24">`, **nét** `currentColor`, **không tô**, đầu và nối nét tròn, độ dày nét là token `--core-size-icon-stroke` (đã duyệt bằng mắt: 1.75; khoảng cho phép 1.5–2). Chế độ tương phản cưỡng bức: nét `CanvasText` |
| Nguồn dữ liệu | Đường vẽ chép từ **một phiên bản Lucide ghim**, ghi ở đầu tệp dữ liệu. **Không gói npm** (không `lucide*`, không `@ng-icons/*`). Tra cứu hôm nay: gói `lucide` 1.72.0 |
| Bảng dữ liệu | Một bảng cạnh `CoreIcon`, **khoá bằng tên ổn định**; mỗi mục mang tên Lucide nguồn và đường vẽ. Ánh xạ *tên ổn định → Lucide* là một cột của chính bảng, không là bảng thứ hai. Thêm một icon là sửa đúng một chỗ |
| Kiểu hợp tên | Giữ: gõ sai tên trong template là lỗi biên dịch; tên từ máy chủ đi qua `toIconName` — tên lạ không vẽ, bản dev cảnh báo |
| Giấy phép | Văn bản giấy phép đặt dưới `src/FE/public/giay-phep/`, **gồm cả hai thông báo của tệp `LICENSE` của gói**: ISC của Lucide **và MIT** (Cole Bemis) cho các icon dẫn xuất từ Feather — nhiều icon ở §5.2 thuộc danh sách đó (người dùng chốt 2026-11-13). Trước khi tệp vào repo: kiến trúc sư đọc giấy phép trong gói và trong tệp SVG của đúng phiên bản ghim, ghi một dòng ở [`../adr/nhat-ky-quyet-dinh.md`](../adr/nhat-ky-quyet-dinh.md) (F77) |
| Ngoại lệ duy nhất | Logo và hình minh hoạ — không thuộc bộ icon |

**Tên Lucide trong tệp = tên tệp của gói.** Gói 1.72.0 gộp một số tên cũ thành bí danh không có tệp riêng — `trash-2` → `trash`, `triangle-alert` → `triangle-exclamation-point`, `circle-alert` → `circle-exclamation-point`, `circle-help` → `circle-question-mark`, `history` → `rotate-ccw-clock`; bản xem trước đã duyệt dùng tên bí danh. Bảng §5.2 ghi tên tệp. Liệt kê tên hợp lệ (gói không tin cậy: chỉ liệt kê tên tệp, không chạy mã trong đó):

```bash
# Trong một thư mục tạm mới, ngoài repo
npm pack lucide --ignore-scripts && tar -xzf lucide-*.tgz && ls package/dist/esm/icons/*.mjs | sed 's#.*/##; s#\.mjs$##'
```

**Cái giá, nói thẳng:** (1) tên API **không nói hình** — `group` vẽ `users`, `role` vẽ `shield`, `menu2` vẽ `panel-left`; người đọc seed phải tra §5.2; (2) Lucide sửa một glyph thì repo không nhận — nâng phiên bản là một lượt có chủ đích; (3) vài tên ổn định cùng vẽ một hình Lucide (§5.2, cột ghi chú).

---

## 2. Quy tắc chọn icon

Theo thứ tự; chỉ xuống bước sau khi bước trước không trả lời được.

1. **Việc này đã có trong bảng §5.1 chưa?** Có thì dùng đúng dòng đó — cùng một hành động có cùng một icon ở mọi màn.
2. **Có icon nào là quy ước ngành không?** Bút = sửa, thùng rác = xoá, kính lúp = tìm.
3. **Bỏ hết chữ đi, icon có tự giải thích không?** Không thì **thêm nhãn chữ**, đừng đổi icon.
4. **Vẫn cần icon mới?** Theo §6.

- 🛑 Một icon không mang hai nghĩa trong cùng ứng dụng. Ngoại lệ: icon **mục menu điều hướng** — luôn kèm nhãn chữ, là dữ liệu máy chủ trả — không tính trùng với icon hành động (người dùng chốt 2026-11-11).
- 🛑 Một nghĩa không có hai icon.
- 🛑 Icon không thay được chữ ở hành động phá huỷ: nút xác nhận của hộp xoá luôn có chữ.
- **Đi vào bản ghi từ danh sách không có icon:** lối vào chi tiết là `<a routerLink>` ở ô định danh của hàng ([`Components/Button.md`](./Components/Button.md)).

---

## 3. Kích thước

> 📖 Giá trị token cỡ icon: [`DESIGN.md`](./DESIGN.md) §6.2 — `--core-size-icon-xs`, `-sm`, `-md` (mặc định), `-lg`; độ dày nét `--core-size-icon-stroke`.

Bỏ trống `size` thì icon nhận cỡ từ token tầng component `--core-icon-size`, do component chứa nó đặt. Bốn luật hình học: icon là hình **vuông**; cỡ là **token**, không theo cỡ chữ; khe giữa icon và chữ là token `gap` của component chứa icon, không `margin` trên icon; căn giữa dọc bằng flex, không `vertical-align`.

---

## 4. Màu

**Mặc định: icon kế thừa màu chữ của phần tử chứa nó** — nét `currentColor`. Icon chỉ tự đặt màu khi màu là thông tin (icon vai trạng thái) hoặc khi phải lùi sau chữ; khi đó component đọc **token tầng component của chính nó**, trỏ về nhóm `--core-color-icon-*`.

- Icon mang nghĩa phải đạt ≥ 3:1 với nền của nó (WCAG 2.2 SC 1.4.11).
- Icon thuần trang trí không có ngưỡng nhưng phải **vô hình với trình đọc màn hình** (§7).
- 🛑 Không hardcode màu icon ([`../RULES-FE.md`](../RULES-FE.md) F71).

---

## 5. Tên icon và bảng ánh xạ

### 5.1 Hành động → tên icon (API)

Cổng của §2 bước 1. Cột *Tên* là **tên ổn định** (tên đang lưu ở API và gọi trong mã); hình Lucide tương ứng ở §5.2. Icon mới về sau lấy tên ổn định **bằng chính tên Lucide** (vd. `rows-3`, `rows-4` cho công tắc mật độ — chưa có tên cũ).

| Nhóm | Hành động → tên |
| --- | --- |
| Thao tác dữ liệu | Thêm `add` · Sửa `edit` · Xoá `delete` · Nhân bản bản ghi `duplicate` · Sao chép nội dung `copy` · Menu hành động của hàng `overflow` · Lưu `save` · Huỷ/đóng (**chỉ** nghĩa này) `decline` · Tải lại `refresh` |
| Tìm, lọc, sắp xếp | Tìm `search` · Mở bộ lọc `filter` · Xoá bộ lọc `clear-filter` · Lịch `calendar` · Sắp xếp `sort`, `sort-ascending`, `sort-descending` · Dời cột `arrow-top`, `arrow-bottom` · Cột hiển thị `table-column` · Cài đặt bảng `action-settings` · Khôi phục mặc định `reset` · Hộp chọn giá trị `value-help` · Mở danh sách `slim-arrow-down` |
| Điều hướng | Thu/mở menu bên `menu2` (**một** nút ở đầu thanh trên) · Quay lại `nav-back` · Mở/thu nhánh `navigation-right-arrow`, `navigation-down-arrow` · Mở xuống/thu lên `slim-arrow-down`, `slim-arrow-up` · Lùi/tiến `slim-arrow-left`, `slim-arrow-right` · Trang đầu/cuối `close-command-field`, `open-command-field` · Tab mới `popup-window` · Mục menu không icon (`icon: null`) `record` · Phân cách đường dẫn: **không icon**, chữ `/` |
| Trạng thái, phản hồi | Thành công `sys-enter-2` · Cảnh báo `alert` · Lỗi `error` · Thông tin `information` · Hỏi xác nhận `sys-help-2` · Đang xử lý: **không icon**, vẽ bằng CSS · Bước đã xong `accept` · chưa tới lượt `circle-task` · đang chờ `pending` · bỏ qua `media-forward` · Xu hướng `trend-up`, `trend-down`, `less` |
| Tài khoản, hệ thống | Người dùng `account` · Ảnh đại diện trống `person-placeholder` · Đăng xuất `log` · Mật khẩu, quyền `key` · Gán vai trò `group` · Hiện/ẩn mật khẩu `show`, `hide` · Khoá/mở khoá `locked`, `unlocked` · Ngưng/bật lại hoạt động `media-pause`, `media-play` · Đơn vị `building` · Ngôn ngữ `world` · Theme `light-mode`, `dark-mode`, `sys-monitor` (icon hiện giá trị **đang áp**) · Tải lên/xuống `upload`, `download` · Xuất bảng tính `excel-attachment` · Tệp `document` · Thân rỗng `inbox` · Quản lý, cấu hình `settings` · Đánh dấu `bookmark` · Ghim `pushpin-off`, `pushpin-on` · Thông báo `bell` · Trang chủ `home` · Vai trò `role` · Nhật ký hoạt động `history` |

Icon của **mục menu** là dữ liệu máy chủ trả ([`../contracts/meta-menu.md`](../contracts/meta-menu.md) §1.3). Trang trống, trang lỗi: xem [`Components/EmptyState.md`](./Components/EmptyState.md). Cần hành động chưa có → thêm dòng vào bảng này **trước**, rồi mới dùng.

### 5.2 Tên ổn định → Lucide

Cột *Khớp*: ✓ cùng nghĩa, hình Lucide quen thuộc · ~ gần — nghĩa đúng nhưng hình khác tên SAP cũ, cần mắt xem · ✗ chưa có tương đương — cần chốt. Cột *Lucide* là tên tệp của gói 1.72.0 (kiểm tồn tại bằng lệnh ở §1). **Chỉ tên có hình đã duyệt bằng mắt** là tên có trong bản xem trước: `house`, `settings-2`, `users`, `shield`, `key-round`, `search`, `funnel`, `download`, `upload`, `columns-3`, `plus`, `ellipsis`, `chevron-*`, `chevrons-*`, `sun`, `moon`, `panel-left`, `x`, `rows-3`, `rows-4`, `trash`, `lock`, `triangle-exclamation-point`, `check`, `pencil`; mọi hàng khác 📐 chưa duyệt bằng mắt.

<!-- icon:anh-xa:bat-dau -->
| Tên ổn định | Lucide | Khớp | Ghi chú |
| --- | --- | --- | --- |
| `accept` | `check` | ✓ |  |
| `accessibility` | `accessibility` | ✓ |  |
| `account` | `user` | ✓ |  |
| `action-settings` | `settings` | ✓ |  |
| `activate` | `wand` | ~ |  |
| `add` | `plus` | ✓ |  |
| `add-employee` | `user-plus` | ✓ |  |
| `address-book` | `book-user` | ~ |  |
| `ai` | `sparkles` | ✓ |  |
| `alert` | `triangle-exclamation-point` | ✓ | bí danh `triangle-alert` |
| `appointment` | `calendar-1` | ~ |  |
| `appointment-2` | `calendar-range` | ~ |  |
| `arrow-bottom` | `arrow-down` | ✓ |  |
| `arrow-right` | `arrow-right` | ✓ |  |
| `arrow-top` | `arrow-up` | ✓ |  |
| `attachment` | `paperclip` | ✓ |  |
| `back-to-top` | `arrow-up-to-line` | ✓ |  |
| `badge` | `medal` | ~ |  |
| `bar-chart` | `chart-column` | ✓ |  |
| `bar-code` | `barcode` | ✓ |  |
| `bbyd-dashboard` | `layout-dashboard` | ✓ |  |
| `bell` | `bell` | ✓ |  |
| `bell-2` | `bell-ring` | ✓ |  |
| `biometric-thumb` | `fingerprint-pattern` | ✓ |  |
| `bookmark` | `bookmark` | ✓ |  |
| `broken-link` | `unlink` | ✓ |  |
| `building` | `building` | ✓ |  |
| `bus-public-transport` | `bus` | ✓ |  |
| `business-card` | `id-card` | ✓ |  |
| `calendar` | `calendar` | ✓ |  |
| `call` | `phone` | ✓ |  |
| `car-rental` | `car` | ✓ |  |
| `chain-link` | `link` | ✓ |  |
| `chart-axis` | `chart-no-axes-combined` | ~ |  |
| `chart-table-view` | `file-chart-column` | ~ |  |
| `circle-task` | `circle` | ✓ |  |
| `clear-filter` | `funnel-x` | ✓ |  |
| `close-command-field` | `chevrons-left` | ✓ |  |
| `cloud` | `cloud` | ✓ |  |
| `comment` | `message-square` | ✓ |  |
| `compare` | `scale` | ~ |  |
| `competitor` | `trophy` | ~ |  |
| `copy` | `clipboard-copy` | ✓ |  |
| `course-book` | `book-open` | ✓ |  |
| `cursor-arrow` | `mouse-pointer` | ✓ |  |
| `customize` | `sliders-horizontal` | ✓ |  |
| `dark-mode` | `moon` | ✓ |  |
| `database` | `database` | ✓ |  |
| `date-time` | `calendar-clock` | ✓ |  |
| `decline` | `x` | ✓ |  |
| `delete` | `trash` | ✓ | bí danh `trash-2` |
| `dimension` | `layers` | ~ |  |
| `discussion` | `messages-square` | ✓ |  |
| `document` | `file` | ✓ |  |
| `document-text` | `file-text` | ✓ |  |
| `documents` | `files` | ✓ |  |
| `download` | `download` | ✓ |  |
| `duplicate` | `copy` | ✓ |  |
| `edit` | `pencil` | ✓ |  |
| `education` | `graduation-cap` | ✓ |  |
| `electrocardiogram` | `heart-pulse` | ~ |  |
| `email` | `mail` | ✓ |  |
| `employee-approvals` | `user-check` | ✓ |  |
| `employee-lookup` | `user-search` | ✓ |  |
| `employee-rejections` | `user-x` | ✓ |  |
| `error` | `circle-exclamation-point` | ✓ | bí danh `circle-alert` |
| `excel-attachment` | `file-spreadsheet` | ✓ |  |
| `exit-full-screen` | `minimize` | ✓ |  |
| `expense-report` | `receipt-text` | ~ |  |
| `explorer` | `compass` | ✓ |  |
| `favorite` | `star` | ✓ |  |
| `favorite-list` | `bookmark-plus` | ~ |  |
| `filter` | `funnel` | ✓ |  |
| `flag` | `flag` | ✓ |  |
| `flight` | `plane` | ✓ |  |
| `folder` | `folder` | ✓ |  |
| `form` | `layout-template` | ~ |  |
| `full-screen` | `maximize` | ✓ |  |
| `general-leave-request` | `tree-palm` | ~ |  |
| `goal` | `target` | ✓ |  |
| `grid` | `layout-grid` | ✓ |  |
| `group` | `users` | ✓ | mục menu — đã duyệt bằng mắt |
| `hide` | `eye-off` | ✓ |  |
| `history` | `rotate-ccw-clock` | ✓ | bí danh `history` |
| `home` | `house` | ✓ | mục menu — đã duyệt bằng mắt |
| `in-progress` | `circle-dashed` | ~ |  |
| `inbox` | `inbox` | ✓ |  |
| `information` | `info` | ✓ |  |
| `iphone` | `smartphone` | ✓ |  |
| `it-system` | `server` | ✓ |  |
| `journey-depart` | `plane-takeoff` | ✓ |  |
| `key` | `key-round` | ✓ | mục menu — đã duyệt bằng mắt |
| `keyboard-and-mouse` | `keyboard` | ~ |  |
| `lateness` | `hourglass` | ~ |  |
| `less` | `minus` | ✓ |  |
| `light-mode` | `sun` | ✓ |  |
| `lightbulb` | `lightbulb` | ✓ |  |
| `line-chart` | `chart-line` | ✓ |  |
| `list` | `list` | ✓ |  |
| `locked` | `lock` | ✓ |  |
| `log` | `log-out` | ✓ |  |
| `map-2` | `map` | ✓ |  |
| `map-fill` | `map-pin` | ✓ |  |
| `marketing-campaign` | `megaphone` | ✓ |  |
| `measure` | `ruler` | ✓ |  |
| `media-forward` | `skip-forward` | ✓ |  |
| `media-pause` | `pause` | ✓ |  |
| `media-play` | `play` | ✓ |  |
| `menu2` | `panel-left` | ✓ | nút thu/mở menu bên của bản xem trước đã duyệt |
| `money-bills` | `banknote` | ✓ |  |
| `multiselect-all` | `list-checks` | ✓ |  |
| `nav-back` | `arrow-left` | ✓ |  |
| `navigation-down-arrow` | `chevron-down` | ✓ | cùng hình với `slim-arrow-down` |
| `navigation-right-arrow` | `chevron-right` | ✓ | cùng hình với `slim-arrow-right` |
| `newspaper` | `newspaper` | ✓ |  |
| `notes` | `notepad-text` | ~ |  |
| `open-command-field` | `chevrons-right` | ✓ |  |
| `open-folder` | `folder-open` | ✓ |  |
| `org-chart` | `network` | ✓ |  |
| `overflow` | `ellipsis` | ✓ |  |
| `palette` | `palette` | ✓ |  |
| `pause` | `circle-pause` | ~ | trạng thái tạm dừng; không phải `media-pause` |
| `paper-plane` | `send` | ✓ |  |
| `pending` | `clock` | ✓ |  |
| `people-connected` | `users-round` | ~ |  |
| `person-placeholder` | `circle-user` | ✓ |  |
| `pie-chart` | `chart-pie` | ✓ |  |
| `popup-window` | `external-link` | ✓ |  |
| `print` | `printer` | ✓ |  |
| `product` | `package` | ✓ |  |
| `pushpin-off` | `pin` | ~ |  |
| `pushpin-on` | `pin-off` | ~ | §8 câu 4 |
| `puzzle` | `puzzle` | ✓ |  |
| `qr-code` | `qr-code` | ✓ |  |
| `receipt` | `receipt` | ✓ |  |
| `record` | `circle-dot` | ✓ | icon mặc định mục menu |
| `refresh` | `refresh-cw` | ✓ |  |
| `reset` | `rotate-ccw` | ✓ |  |
| `role` | `shield` | ✓ | mục menu — đã duyệt bằng mắt; cùng hình với `shield` |
| `save` | `save` | ✓ |  |
| `screen-split-one` | `panel-right` | ~ |  |
| `screen-split-two` | `columns-2` | ~ |  |
| `search` | `search` | ✓ |  |
| `select-appointments` | `calendar-check` | ✓ |  |
| `settings` | `settings-2` | ✓ | mục menu — đã duyệt bằng mắt |
| `share-2` | `share-2` | ✓ |  |
| `shield` | `shield` | ✓ | cùng hình với `role` |
| `show` | `eye` | ✓ |  |
| `signature` | `signature` | ✓ |  |
| `slim-arrow-down` | `chevron-down` | ✓ | cùng hình với `navigation-down-arrow` |
| `slim-arrow-left` | `chevron-left` | ✓ |  |
| `slim-arrow-right` | `chevron-right` | ✓ | cùng hình với `navigation-right-arrow` |
| `slim-arrow-up` | `chevron-up` | ✓ |  |
| `sort` | `arrow-up-down` | ✓ |  |
| `sort-ascending` | `arrow-up-narrow-wide` | ✓ |  |
| `sort-descending` | `arrow-down-wide-narrow` | ✓ |  |
| `source-code` | `code` | ✓ |  |
| `split` | `split` | ✓ |  |
| `status-completed` | `circle-check-big` | ~ |  |
| `stethoscope` | `stethoscope` | ✓ |  |
| `suitcase` | `briefcase` | ✓ |  |
| `sys-cancel` | `circle-x` | ✓ |  |
| `sys-enter-2` | `circle-check` | ✓ |  |
| `sys-help-2` | `circle-question-mark` | ✓ | bí danh `circle-help` |
| `sys-monitor` | `monitor` | ✓ |  |
| `table-column` | `columns-3` | ✓ |  |
| `table-view` | `table` | ✓ |  |
| `tag` | `tag` | ✓ |  |
| `tags` | `tags` | ✓ |  |
| `task` | `clipboard-check` | ✓ |  |
| `text-formatting` | `type` | ✓ |  |
| `time-off` | `calendar-off` | ~ |  |
| `translate` | `languages` | ✓ |  |
| `tree` | `list-tree` | ~ |  |
| `trend-down` | `trending-down` | ✓ |  |
| `trend-up` | `trending-up` | ✓ |  |
| `umbrella` | `umbrella` | ✓ |  |
| `undo` | `undo-2` | ✓ |  |
| `unfavorite` | `star-off` | ✓ |  |
| `unlocked` | `lock-open` | ✓ |  |
| `upload` | `upload` | ✓ |  |
| `upload-to-cloud` | `cloud-upload` | ✓ |  |
| `value-help` | `text-search` | ~ |  |
| `vertical-grip` | `grip-vertical` | ✓ |  |
| `wallet` | `wallet` | ✓ |  |
| `workflow-tasks` | `workflow` | ✓ |  |
| `world` | `globe` | ✓ |  |
| `wrench` | `wrench` | ✓ |  |
| `zoom-in` | `zoom-in` | ✓ |  |
<!-- icon:anh-xa:ket-thuc -->

### 5.3 Tên icon đi qua API

🛑 Mọi input nhận tên icon nhận **tên ổn định**, kiểu `CoreIconName` — không tiền tố, không lớp CSS, không tên Lucide trực tiếp (trừ icon mới thêm theo §6, có tên ổn định = tên Lucide). Tên đến từ máy chủ — menu — đi qua **`toMenuIconName`** (bọc `toIconName`): có trong bảng thì thành `CoreIconName`; lạ thì mục không có icon và bản dev cảnh báo; `icon: null` hay rỗng thì icon mặc định `ICON_MENU_MAC_DINH` = `record`. Nơi nhận tên **không phải menu** dùng `toIconName`. Không có bảng ánh xạ thứ hai ở FE. `core/` không import hàm này (F1).

---

## 6. Thêm một icon mới

Thủ tục duy nhất; [`../contracts/meta-menu.md`](../contracts/meta-menu.md) §1.3 và `CHANGELOG.md` trỏ về đây.

1. **Kiểm §5.1.** Trùng nghĩa với một dòng đã có thì dùng dòng đó.
2. **Kiểm tên Lucide** bằng lệnh ở §1, rồi **nhìn hình**.
3. **Thêm một mục vào bảng dữ liệu icon** cạnh `CoreIcon`: tên ổn định (= tên Lucide), đường vẽ chép từ phiên bản ghim. 🛑 Không dán đường SVG vào template của màn; không thêm gói npm; không bộ icon thứ hai.
4. **Lucide không có hình phù hợp:** dùng nút có chữ (§2 bước 3).
5. **Thêm một dòng vào §5.1** (và §5.2 nếu tên khác tên Lucide).

Dự án hạ nguồn cần tên mà tập của Core chưa có thì đi đúng các bước trên, không tự ánh xạ tên ở seed hay ở FE.

---

## 7. Accessibility — icon trang trí và icon mang nghĩa

Chỉ hai loại. Cách `CoreIcon` hiện thực: [`Components/Icon.md`](./Components/Icon.md).

**Loại 1 — trang trí:** icon đứng **cạnh chữ nói cùng một điều**. ✅ Không truyền `label`: `svg` mang `aria-hidden="true"`, không vai trò, không nhận focus. 🛑 Không `aria-label` cho icon (trình đọc đọc "Thêm Thêm người dùng").

```text
<button coreButton>
  <core-icon name="add" />
  Thêm người dùng
</button>
```

**Loại 2 — mang nghĩa:**

| Ca | Cách |
| --- | --- |
| Nút chỉ có icon | Nhãn trên **phần tử tương tác** — `aria-label` của nút, qua tầng i18n; icon bên trong vẫn trang trí. Nhãn nói **hành động và đối tượng** ("Sửa người dùng") |
| Icon không tương tác mà mang nghĩa | Truyền `label`: `svg` nhận `role="img"` và `aria-label`; nhãn nói **nghĩa**, không tả hình ("Cảnh báo") |

Mọi nhãn đi qua i18n ([`../RULES.md`](../RULES.md) §7 F8). **Phép thử:** tắt hết icon đi, nội dung còn hiểu được → trang trí; không → mang nghĩa.

- Icon không là kênh phân biệt duy nhất giữa hai trạng thái cùng hình, khác màu: đổi hình, đừng chỉ đổi màu.
- Vùng bấm của nút chỉ có icon theo [`COMPONENTS.md`](./COMPONENTS.md) §2.2, kể cả icon cỡ `sm`: nới bằng `padding`.
- Chỉ báo bận (CSS, không icon) khi giảm chuyển động **chậm lại, không đứng yên** — [`DESIGN.md`](./DESIGN.md) §7.

---

## 8. Cần chốt

| # | Câu hỏi | Đề xuất | Ai trả lời |
| --- | --- | --- | --- |
| 1 | Hàng **~** gần ở §5.2 — hình khác tên SAP cũ, cần mắt xem. Tên `donut-chart` đã bỏ (người dùng chốt 2026-11-16) | Xem hình khi có màn dùng | Người dùng |
| 2 | Tên cũ (`pi-*`, Tabler `users`, `shield-check`, `point`) có thể còn ở database dựng từ seed cũ — tên lạ không vẽ icon | Không thêm bí danh ở FE; dựng lại database theo [ADR-0156](../adr/0156-repo-core-chi-giu-script-dung-database-core-go-tep-bu-du-lieu-database-tu-seed-cu-dung-lai.md) quyết định 2 (repo không còn tệp bù dữ liệu) | Người dùng |
| 3 | Icon một nghĩa hai tên ổn định cùng một hình (`role`+`shield`, `slim-arrow-down`+`navigation-down-arrow`, `slim-arrow-right`+`navigation-right-arrow`) | Chấp nhận: hai tên API, một hình | Người dùng |
| 4 | `pushpin-on` → `pin-off` (đã ghim = hình gạch chéo) dễ đọc ngược nghĩa | Xem lại khi có màn dùng | `design-expert`, lúc có màn |
| 5 | Bản Lucide ghim (1.72.0 là bản tra cứu hôm nay) | Chốt khi chép đường vẽ | Kiến trúc sư |

---

## 9. Lịch sử quyết định

| Quyết định | Nội dung |
| --- | --- |
| Bộ icon của Core | PrimeIcons → Tabler → SAP-icons v5 → **Lucide** (2026-11-13, người dùng chốt; [ADR-0143](../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md), [ADR-0144](../adr/0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) quyết định 6). Vì sao: glyph đặc của SAP khác hẳn nét mảnh của ngôn ngữ iOS đơn giản |
| Tên icon ở API | Tên SAP-icons v5 không tiền tố **giữ nguyên**, BE không đổi seed (2026-11-13, người dùng chốt). Vì sao: tránh đổi seed lần thứ ba, script bù, dự án hạ nguồn đổi theo |
| Cách vẽ | Hình đặc `fill` trên lưới 16 → nét `stroke` `currentColor` trên lưới 24, nét 1.75 |
| Icon mặc định mục menu | `record` giữ tên; hình `circle-dot` |
| Bỏ hai tên bộ phụ `SAP-icons-TNT/github`, `SAP-icons-TNT/robot` | 2026-11-13, người dùng chốt. Vì sao: Lucide không có biểu tượng thương hiệu; chỉ một spec dùng chúng |
| Bỏ tên `donut-chart` | 2026-11-16, người dùng chốt. Vì sao: Lucide không có biểu đồ vành khuyên; không tên ổn định nào không có hình |
| Icon mục menu và icon hành động | Mục menu miễn luật *một icon một nghĩa* (2026-11-11, người dùng chốt); giữ |
