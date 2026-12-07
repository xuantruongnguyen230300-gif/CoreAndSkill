---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green — Quy trình sản xuất (danh sách, form với trình dựng cấu trúc, chi tiết, thư viện) — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28, Pha 2 của module `nong-nghiep`. Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; bảng dưới khai phần đã mở source ra so (2026-12-02), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). **Màn phức tạp nhất của Pha 2:** một quy trình là cây **giai đoạn → công đoạn → công việc** (1, 2 hoặc 3 cấp) mà người dùng dựng tay, có bản nháp, xuất bản, phiên bản và thư viện mẫu. Danh sách theo khuôn của [52-nong-nghiep-pha2-khung-menu-khuon-chung.md](./52-nong-nghiep-pha2-khung-menu-khuon-chung.md) (mục C1–C10) và [44-nong-nghiep-khuon-man-danh-muc.md](./44-nong-nghiep-khuon-man-danh-muc.md) (K1–K15, gọi tắt "K<n>"); form là **trang riêng** (K4) với một khối **trình dựng cấu trúc** viết riêng ở đây.

| Có thật hôm nay (đối chiếu 2026-12-02) | Sẽ thành / chưa khớp |
| --- | --- |
| Sáu tuyến: danh sách, `library`, `new`, chi tiết, bản đã xuất bản `:id/versions/:versionNo`, `:id/edit`: `src/FE/src/app/modules/nong-nghiep/production-processes/production-processes.routes.ts` — `path: 'library'`; `src/FE/src/app/modules/nong-nghiep/production-processes/production-processes.routes.ts` — `path: ':id/versions/:versionNo'` | Câu chữ, bảng nhập tệp, responsive, accessibility, trạng thái từng ca: chưa đối chiếu từng câu |
| Danh sách: chín cột, menu hàng Xuất bản và Nhân bản, thư viện mở bằng tuyến con: `src/FE/src/app/modules/nong-nghiep/production-processes/pages/production-process-list/production-process-list.page.ts` — `const MENU_PUBLISH = 'publish';`; `src/FE/src/app/modules/nong-nghiep/production-processes/pages/production-process-list/production-process-list.page.ts` — `const MENU_DUPLICATE = 'duplicate';`; `src/FE/src/app/modules/nong-nghiep/production-processes/pages/production-process-list/production-process-list.page.ts` — `const LINK_LIBRARY = 'library';` | — |
| Trình dựng cấu trúc: chọn số cấp, nhánh thu gọn không dựng DOM: `src/FE/src/app/modules/nong-nghiep/production-processes/components/process-structure/process-structure.component.html` — `'nongNghiep.productionProcesses.structure.levelsLabel'`; `src/FE/src/app/modules/nong-nghiep/production-processes/state/process-tree-view.ts` — `Nhánh thu gọn KHÔNG được dựng nên không có trong DOM` | Hành vi từng cấp (1/2/3), hộp công việc mẫu, lịch sử phiên bản, mã lỗi xuất bản thiếu: chưa đối chiếu |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp; bảng trên chỉ phủ phần đã mở.

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); mục menu *Quy trình sản xuất* ở nhóm *Quy trình, quy định* (tệp 52)
> **Quyền:** mục *Quyền* của [`quy-trinh-san-xuat/business-rules.md`](../../../spec/nong-nghiep/quy-trinh-san-xuat/business-rules.md) (Xem, Thêm kèm Lưu nháp và Xuất bản, Cập nhật kèm Dừng hoạt động, Xoá, Thư viện). **Xuất bản không có quyền riêng** (`QT-AC-03.5`). Bảng *Phân quyền theo nút* và bảng *Thao tác theo trạng thái* cuối tệp

**Nguồn nghiệp vụ:** `business-rules.md` của Quy trình sản xuất (QT-US-01…06, QT-BR-01…10, QT-TB-01…03). **Hợp đồng API:** card [`production-processes.md`](../../contracts/du-an/production-processes.md) (`Status: DRAFT`) — **bậc nguồn cao hơn spec màn** ([`../CLAUDE.md`](../CLAUDE.md) §5): tệp này theo card ở mô hình *bản đang soạn + phiên bản đã xuất bản*, mã lỗi, giới hạn cây, thư viện mẫu và **Nhân bản**; khi card đổi thì tệp này đổi theo. Giả định áp: `GĐ P2-Q09`, `Q19`, `Q20`, `Q21`, `Q31`, `Q34` (README §7.3). **Ngoài phạm vi bản đầu** (`P2-Q34`, `P2-Q19`): so sánh hai phiên bản, nhập/xuất Excel, **"Lặp lại theo chu kỳ"** của công việc mẫu (card chỉ lưu cờ `isRecurring`, không sinh việc lặp), chi phí thực tế. *Nhân bản* nghiệp vụ chưa làm (`P2-Q34`) nhưng card có (§11) và lời giao của người dùng nêu — spec **vẽ** mục *Nhân bản*, bỏ được mà không đổi gì khác (*Cần chốt* 3 của danh sách).

**Mô hình cần nắm trước khi đọc tiếp** (card §0): một quy trình có **một bản đang soạn** (nội dung mà form đọc và sửa) và 0..n **phiên bản đã xuất bản** (bản chụp không đổi). Trạng thái `DRAFT` (chưa từng xuất bản), `ACTIVE`, `INACTIVE` (Dừng hoạt động). Sửa quy trình `ACTIVE`/`INACTIVE` **không đổi trạng thái** mà bật cờ `hasUnpublishedChanges`; **Xuất bản** chụp bản đang soạn thành phiên bản kế tiếp, đặt `ACTIVE` (cách duy nhất bật lại quy trình `INACTIVE`). Mùa vụ chỉ chọn được quy trình `ACTIVE`.

---

## Danh sách quy trình (`/nong-nghiep/production-processes`)

Nguồn nghiệp vụ: QT-US-04, QT-US-05, QT-AC-04.1…06. Khuôn C1; lối vào chi tiết là **liên kết ở ô tên**.

### Sơ đồ bố cục

Khung K1 và C1. Riêng màn này:

```text
- PageHeader — tiêu đề "Quy trình sản xuất" + mô tả một dòng; KHÔNG đường dẫn, KHÔNG nút
- khối danh sách = core-data-grid fill
  - Toolbar
    - nhóm trái: ô tìm — tên quy trình (áp ngay khi gõ) · nút "Bộ lọc" + chip
        panel lọc: Loài cây trồng (Combobox) · Tiêu chuẩn (Combobox) · Khu vực (Combobox, một tỉnh/thành; quy trình khớp khi khu vực nằm trong số khu vực của nó — QT-AC-04.6)
                   · Trạng thái (select[coreInput] MỘT giá trị: "Tất cả" · Bản nháp · Hoạt động · Dừng hoạt động — card §2 nhận một `status`)
    - nhóm phải: nút "…" mang liên kết phụ "Thư viện quy trình mẫu…" (config.links; chỉ khi có quyền Thư viện) · vạch ngăn · Button primary "Thêm mới" icon `add` (đi tới /new)
  - cột (chín + hành động): name "Tên quy trình" (định danh, liên kết sang chi tiết, sắp xếp được, grow) · field "Lĩnh vực" · cropSpecies "Loài cây trồng" (sắp xếp được)
         · standard "Tiêu chuẩn" (sắp xếp được) · regions "Khu vực" (tên tỉnh đầu + "+n", cả danh sách ở Tooltip ủy quyền) · version "Phiên bản" (căn phải, sắp xếp được; số phiên bản đã xuất bản, "—" khi chưa xuất bản)
         · updatedAt "Cập nhật lần cuối" (coreDate { time: true }, sắp xếp được) · description "Mô tả" (cắt "…" kèm Tooltip)
         · status "Trạng thái" (tag, C3, sắp xếp được; thêm tag `warning` "Chưa xuất bản" khi quy trình Hoạt động hay Dừng hoạt động mà có thay đổi chưa xuất bản, Tooltip "Có thay đổi chưa xuất bản") · hành động (hai nút: edit · overflow)
  - hành động: `edit` "Sửa…" · `overflow` (Menu): "Xuất bản…" (Bản nháp, hay quy trình có thay đổi chưa xuất bản, hay Dừng hoạt động — xuất bản bật lại quy trình) · "Dừng hoạt động…" (Hoạt động) · "Nhân bản" (card §11; quyền Thêm) · "Xoá…" (mọi trạng thái; bị chặn khi mùa vụ đang dùng)
  - emptyTemplate — EmptyState cỡ md, hai ca (K12); ca *chưa có* thêm nút `secondary` "Thư viện quy trình mẫu…" (chỉ khi có quyền Thư viện)
  - errorTemplate — EmptyState error cỡ md, nút "Thử lại"
- lớp nổi (tầng 5) — Dialog thư viện (mục *Thư viện quy trình mẫu*), hộp xác nhận (C6), thông báo "đang được dùng" (K9), Toast
```

Sắp xếp mặc định **Tên tăng dần** (mặc định của card §2, `sortBy=name`), cỡ trang 20; cột sắp xếp được theo allowlist của card (tên, loài, tiêu chuẩn, phiên bản, cập nhật lần cuối, trạng thái). Ô tìm nhận tối đa 100 ký tự. Thư viện mở bằng tuyến con `/nong-nghiep/production-processes/library` (như K10): chia sẻ được, Back đóng hộp, đóng hộp về danh sách giữ trạng thái lưới. *Xuất bản…* ở menu hàng mở hộp xác nhận của C6 (không qua trang form).

### Câu chữ

Danh từ `{{doiTuong}}` = *quy trình sản xuất*. Câu mẫu K15 áp, trừ các dòng ghi đè.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề màn, mục menu | Quy trình sản xuất | `nongNghiep.productionProcesses.title` · `menu.nong-nghiep-production-processes` |
| Mô tả (ghi đè) | Bản canh tác chuẩn theo loài và tiêu chuẩn: soạn, xuất bản và theo dõi phiên bản. | `nongNghiep.productionProcesses.description` |
| Ô tìm (ghi đè) | Tìm theo tên quy trình | `nongNghiep.productionProcesses.search.label` |
| Tiêu đề cột | Tên quy trình · Lĩnh vực · Loài cây trồng · Tiêu chuẩn · Khu vực · Phiên bản · Cập nhật lần cuối · Mô tả | `nongNghiep.productionProcesses.column.name` · `.field` · `.cropSpecies` · `.standard` · `.regions` · `.version` · `.updatedAt` · `.description` |
| Nhãn trường lọc riêng · mục "tất cả" của ô Trạng thái | Loài cây trồng · Tiêu chuẩn · Khu vực · Tất cả | `nongNghiep.productionProcesses.filter.cropSpecies` · `.standard` · `.region` · `.statusAll` |
| Giá trị trạng thái | Bản nháp · Hoạt động · Dừng hoạt động | `nongNghiep.productionProcesses.status.draft` · `.active` · `.stopped` |
| Chữ phiên bản trong ô | Phiên bản {{n}} | `nongNghiep.productionProcesses.version.label` |
| Liên kết "…" · nút ở trạng thái rỗng | Thư viện quy trình mẫu… | `nongNghiep.productionProcesses.library.link` |
| Bốn mục menu `…` của hàng | Xuất bản… · Dừng hoạt động… · Nhân bản · Xoá… | `nongNghiep.productionProcesses.row.publish` · `.stop` · `.duplicate` · `.delete` |
| Tag chưa xuất bản · Tooltip | Chưa xuất bản · Có thay đổi chưa xuất bản | `nongNghiep.productionProcesses.unpublished.tag` · `.unpublished.tooltip` |
| Hộp xác nhận xuất bản — tiêu đề · mô tả · mô tả khi quy trình đang Dừng hoạt động · nút | Xuất bản quy trình {{name}}? · Xuất bản tạo một phiên bản mới; mùa vụ mới chọn dùng được, mùa vụ đang chạy giữ phiên bản đã chốt. · Quy trình sẽ hoạt động trở lại; mùa vụ mới chọn dùng được. · Xuất bản | `nongNghiep.productionProcesses.publish.confirmTitle` · `.confirmMessage` · `.confirmMessageReactivate` · `.confirmAction` |
| Toast nhân bản | Đã nhân bản thành bản nháp {{name}}. | `nongNghiep.productionProcesses.toast.duplicated` |
| Hộp xác nhận dừng — tiêu đề · mô tả · nút | Dừng hoạt động quy trình {{name}}? · Quy trình không còn hiện ở ô chọn của mùa vụ mới; mùa vụ đang chạy không đổi. · Dừng hoạt động | `nongNghiep.productionProcesses.stop.confirmTitle` · `.confirmMessage` · `.confirmAction` |
| Hộp "đang được dùng" — dòng nơi dùng · gợi ý (ghi đè `nongNghiep.chung.inUse.hint`) | Mùa vụ {{name}} · Còn {{count}} mùa vụ khác. · Hãy dùng Dừng hoạt động thay vì xoá. | `nongNghiep.productionProcesses.inUse.bySeason` · `.byMore` · `nongNghiep.productionProcesses.inUse.hint` |
| Toast xuất bản · dừng | Đã xuất bản quy trình {{name}}. · Đã dừng hoạt động quy trình {{name}}. | `nongNghiep.productionProcesses.toast.published` · `.stopped` |
| Rỗng — chưa có (mô tả ghi đè) | Chưa có quy trình nào. Hãy soạn quy trình mới hoặc lấy một mẫu từ thư viện. | `nongNghiep.productionProcesses.empty.description` |

### Trạng thái

Như K12. Riêng màn này: ca *chưa có* có thêm nút "Thư viện quy trình mẫu…" khi có quyền Thư viện; không quyền Thêm thì không nút nào. **Nơi dùng khi xoá** (`QT-AC-05.2`, `QT-TB-03`; card §10 `IN_USE` mang `SeasonNames` tối đa năm tên và `SeasonCount`): các mùa vụ đang dùng quy trình, mỗi mùa vụ một dòng, rồi "Còn n mùa vụ khác" khi `SeasonCount` lớn hơn số tên. **Nhân bản** (card §11): xong thì toast và **đi tới `/:id/edit` của bản nháp mới** (tên "<tên> (bản sao)"). Mã lỗi theo C10 (card §4–§11). *Dừng hoạt động* và *Xuất bản* không đổi cỡ khung hay vị trí khối liền kề: dòng đổi tag và mục menu, danh sách tải lại giữ trang.

### Responsive

Như K13. Chín cột nên từ 1440 trở xuống cuộn ngang trong vùng lưới; cột *Tên quy trình* ghim trái, cột hành động ghim phải; không cột nào ẩn. Dưới 980px liên kết "Thư viện…" vẫn ở menu `…`.

### Icon

Bảng [Icons.md](../Icons.md) §5: `add`, `search`, `filter`, `clear-filter`, `edit`, `delete`, `overflow`, `media-pause` (Dừng hoạt động), `duplicate` (Nhân bản), `upload-to-cloud` (Xuất bản). Menu: `workflow-tasks`, nhóm cha `folder`.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Sắp xếp mặc định theo Tên tăng dần** (mặc định của card §2; bản ghi không có mã). Muốn quy trình vừa sửa lên đầu thì đổi sang Cập nhật lần cuối giảm dần. *Ai trả lời:* người dùng.
2. **Cột *Mô tả* (tối đa 1000 ký tự) trong lưới:** theo nguồn (QT-AC-04.1); chữ cắt "…" nên ít giá trị đọc trên lưới — bỏ nếu thấy rộng. *Ai trả lời:* người dùng.
3. **Nhân bản:** `GĐ P2-Q34` nói chưa làm ở bản đầu, nguồn không có quyền riêng; card §11 có thao tác (quyền Thêm, bản nháp "(bản sao)") và ghi rõ bỏ khỏi FE được. Spec **vẽ** mục menu theo lời giao của người dùng. *Ai trả lời:* người dùng; `ba-analyst` thêm story nếu giữ.
4. **Tag "Chưa xuất bản"** cạnh tag trạng thái: spec nghiệp vụ không có khái niệm *có thay đổi chưa xuất bản*, nhưng card §0 có `hasUnpublishedChanges` và cần cho người dùng biết bản đang dùng khác bản đang soạn. *Ai trả lời:* `ba-analyst`.

---

## Form Thêm / Sửa quy trình và trình dựng cấu trúc (`/nong-nghiep/production-processes/new`, `/:id/edit`)

Nguồn nghiệp vụ: QT-US-01, QT-US-02, QT-US-03, QT-AC-05.3, QT-AC-05.4, QT-BR-01…09. Từ chín ô nhập trở lên và có cây nhiều tầng nên **trang riêng** (K4). Trang có hai khối: *Thông tin cơ bản* và *Cấu trúc quy trình*.

### Sơ đồ bố cục

```text
- Khung ứng dụng
  - main — cuộn theo nội dung (không phải màn danh sách)
    - PageHeader — breadcrumb "Quy trình sản xuất / Thêm mới quy trình" · "Quy trình sản xuất / {tên}" (mục đầu quay về danh sách giữ nguyên bộ lọc); tiêu đề "Thêm mới quy trình" · "Sửa quy trình"
      - [corePageMeta] — core-tag trạng thái ("Bản nháp" khi thêm mới) + core-tag "Phiên bản {n}" (none; chỉ khi đã xuất bản) + core-tag `warning` "Chưa xuất bản" (chỉ khi có thay đổi chưa xuất bản)
    - Alert tone="info" (chỉ khi sửa quy trình Hoạt động hay Dừng hoạt động) — "Bạn đang sửa bản đang soạn: lưu không đổi phiên bản đang dùng; chỉ khi xuất bản mới có phiên bản mới." (QT-AC-05.3, card §5); đứng trên ObjectPage
    - Alert tone="warning" (chỉ khi xung đột đồng thời) — C9
    - core-object-page navigation="anchors"
      - section "Thông tin cơ bản" — core-grid columns="auto" minItem="md" (ba cột khi rộng, về một cột khi hẹp); FormField có nhãn thật:
          - Tên quy trình*  — coreInput (≤ 200, khởi điểm)
          - Lĩnh vực*  — select[coreInput], một mục "Trồng trọt" chọn sẵn (K7)
          - Loài cây trồng*  — Combobox
          - Giống cây trồng  — Combobox clearable; giống của loài đã chọn; disabled tới khi chọn loài (K7)
          - Tiêu chuẩn*  — Combobox, hai mươi hai giá trị cố định (nguồn ở 49)
          - Khu vực*  — Combobox multiple (tỉnh/thành, token + chip "+N") kèm Checkbox "Chọn tất cả khu vực" bên dưới; Checkbox hỗn hợp khi chọn một phần (QT-AC-01.5)
          - Sản lượng dự kiến — coreInput inputmode decimal, số ≥ 0; hướng dẫn nói "trên một đơn vị cơ sở" (card: năng suất trên một đơn vị cơ sở)
          - Đơn vị tính — select[coreInput], bốn giá trị cố định kg · tạ · tấn · yến (card §1); bắt buộc khi có Sản lượng dự kiến và vắng khi không có
          - Đơn vị cơ sở — FormField readonly (máy chủ lấy từ loài lúc lưu; "—" tới khi chọn loài; card §1 `baseUnit`)
          - Tổng số ngày — FormField readonly (do hệ thống điền; "—" tới khi lưu lần đầu)
          - Phiên bản — FormField readonly ("Bản nháp" hay "Phiên bản {n}")
          - Checkbox "Bắt buộc phê duyệt các công việc phát sinh của nông hộ" — span cả hàng; mặc định bỏ tick (QT-AC-01.7)
          - Mô tả — textarea[coreInput] span cả hàng, counter n/1000
      - section "Cấu trúc quy trình" — trình dựng (mục dưới)
      - [coreObjectPageFooter] — [Huỷ] (secondary) · [Lưu nháp] (secondary) · [Xuất bản] (primary, ngoài cùng phải, icon `upload-to-cloud`; không vẽ khi quy trình Hoạt động mà không có thay đổi chưa xuất bản — card §6 `NOTHING_TO_PUBLISH`)
```

Thêm mới: không [Lưu và tạo mới] (quy trình dựng lâu, không nhập hàng loạt). Hành vi các nút (khác K4 vì quy trình dựng dần):

- **[Lưu nháp]** (gửi `POST` khi thêm, `PUT` kèm `version` khi sửa) kiểm **năm ô `*`** (QT-AC-01.2), **không** đòi cấu trúc đủ (tên tầng, ngày công việc có thể còn trống — card §4). Lưu xong **ở lại trang**: tag trạng thái, *Tổng số ngày*, *Phiên bản*, số ngày từng giai đoạn cập nhật theo máy chủ; toast; thoát khỏi cảnh báo "chưa lưu". Thêm mới lần đầu thì địa chỉ đổi sang `/:id/edit` (`replaceUrl`).
- **[Xuất bản]** là **hai lời gọi** (card, *Ghi chú cho FE*): lưu bản đang soạn rồi mở hộp xác nhận xuất bản (C6, mức `ask`) và gọi `publish` kèm `version` mới nhất; máy chủ kiểm **toàn bộ** cây (≥ 1 công việc, mọi tầng có tên, không nhánh trống, mọi công việc có đủ hai ngày — QT-AC-02.9, QT-BR-08) rồi trả mọi chỗ thiếu một lượt; xong về **trang chi tiết** `/:id` kèm toast. Thiếu thì không xuất bản (bản đang soạn **đã được lưu**), `Alert` `danger` đầu khối cấu trúc liệt kê chỗ thiếu (mục dưới) và focus vào alert.
- **[Huỷ]** về danh sách; còn thay đổi chưa lưu thì hộp xác nhận `chung.roiBieuMau.*` (K3, `QT-AC-01.9`: không có bản ghi mới nếu chưa Lưu nháp). `unsavedChangesGuard` như K4.
- Không có thay đổi: [Lưu nháp] vẫn bấm được (lưu lại, kèm toast như thường). Quy trình **Dừng hoạt động** **sửa được** như quy trình Hoạt động (card §5: `PUT` nhận mọi trạng thái) và xuất bản lại thì hoạt động trở lại (*Cần chốt* 4 của mục này).

#### Trình dựng cấu trúc

Một **bố cục ghép của màn** từ component có sẵn, **không component mới**: `EditableGrid`, `TreeSelect`, `Stepper` đã rút khỏi danh sách component nên chưa có thành phần cây sửa tại chỗ. Khối là cây lồng nhau gồm danh sách `<ol>` thật và nút thu/mở (mẫu *disclosure*, **không** `role="tree"` vì nút con có ô nhập) — *Cần chốt chung* 3 ở tệp 52 hỏi có nên nâng thành component Core.

```text
- section "Cấu trúc quy trình"
  - hàng điều khiển — core-inline, xuống dòng khi hẹp
    - Segmented "Số cấp của cấu trúc" — "1 cấp" · "2 cấp" · "3 cấp" (mặc định 3 cấp; mỗi lần chỉ một mục)
    - chữ phụ role="status" — "{{count}} công việc" (đếm nút công việc trong cây)
    - Button secondary icon `add` — nhãn theo số cấp: "Thêm giai đoạn" (3 cấp) · "Thêm công đoạn" (2 cấp) · "Thêm công việc" (1 cấp); ngoài cùng phải
  - Alert tone="danger" (chỉ khi Xuất bản bị chặn) — tiêu đề "Chưa thể xuất bản", danh sách chỗ thiếu; mỗi mục là liên kết đưa focus vào ô tên hay nút Thêm của nút thiếu
  - danh sách cấu trúc — <ol> lồng nhau; mỗi bậc thụt vào bằng --core-space-inset-lg; khe giữa hai dòng cùng cấp --core-space-gap-md
    - <li> GIAI ĐOẠN (chỉ ở 3 cấp) — hàng đầu:
        nút thu/mở (IconButton `navigation-down-arrow` / `navigation-right-arrow`, aria-expanded, aria-controls)
        · số thứ tự "1" (chữ, nền --core-color-bg-subtle, bo --core-radius-pill)
        · FormField "Tên giai đoạn" (grow, ≤ 200)
        · core-tag none "{{n}} công đoạn" · core-tag none "{{n}} ngày" (số ngày do máy chủ tính, "—" tới khi lưu — P2-Q19)
        · IconButton `arrow-top` "Đưa lên" · `arrow-bottom` "Đưa xuống" · `delete` "Xoá giai đoạn {{số}}"
      - <ol> CÔNG ĐOẠN — <li>: nút thu/mở · số "1.1" · FormField "Tên công đoạn" (grow) · core-tag none "{{n}} công việc" · `arrow-top` · `arrow-bottom` · `delete`
          - <ol> CÔNG VIỆC — <li> (hàng gọn, KHÔNG ô nhập):
              số "1.1.1" · tên công việc (chữ, cắt "…" kèm Tooltip) · core-tag none cho từng cờ đang bật ("Bắt buộc" · "Cần kỹ thuật kiểm tra" · "Cần phê duyệt")
              · chữ "Ngày {{từ}} – {{đến}}" · IconButton `edit` "Sửa công việc {{số}}" (mở hộp công việc mẫu) · `arrow-top` · `arrow-bottom` · `delete`
          - Button secondary icon `add` "Thêm công việc" — cuối danh sách công việc của công đoạn
      - Button secondary icon `add` "Thêm công đoạn" — cuối danh sách công đoạn của giai đoạn
  - 0 nút ở cấp trên cùng: chữ phụ "Chưa có giai đoạn nào." · "Chưa có công đoạn nào." · "Chưa có công việc nào." (QT-AC-02.3), không EmptyState
```

- **Số cấp (QT-AC-02.1…02.3):** ba cấp là `Giai đoạn › Công đoạn › Công việc`, hai cấp bỏ giai đoạn (công đoạn là tầng trên cùng, số `1`, công việc `1.1`), một cấp chỉ có công việc (số `1`, `2`). Số thứ tự là **chữ do màn tính** (`1`, `1.1`, `1.1.1`), đánh lại sau mỗi lần thêm, xoá, đổi chỗ (QT-AC-02.5); nó nằm trong tên truy cập của nút ("Công đoạn 1.2: {{tên}}").
- **Đổi số cấp khi cây đã có nội dung** (QT-AC-02.4, QT-TB-02): `Segmented` **chưa đổi** giá trị; mở hộp xác nhận `danger` (C6): tiêu đề "Đổi sang {{n}} cấp?", mô tả nêu **phần sẽ mất** ("{{giaiDoan}} giai đoạn, {{congDoan}} công đoạn và {{congViec}} công việc đã nhập sẽ bị xoá; cấu trúc mới bắt đầu với một nhánh trống."), chân [Giữ nguyên cấu trúc] (secondary, focus lúc mở) · [Đổi cấp và xoá] (`danger` nền đặc). Xác nhận thì cây được dựng lại trống; huỷ thì `Segmented` ở nguyên, focus về `Segmented`. Cây trống (chưa nhập gì) thì đổi ngay, không hỏi. *Khác nguồn:* VNPT Green đổi không hỏi.
- **Thêm:** nút đầu khối thêm nút ở tầng trên cùng; nút cuối từng danh sách thêm nút con. Nút mới **mở sẵn**, focus vào ô tên (giai đoạn, công đoạn) hay mở hộp công việc mẫu (công việc); đọc lên "Đã thêm giai đoạn 2" qua `aria-live="polite"`.
- **Đổi thứ tự:** hai nút `arrow-top`, `arrow-bottom` đổi chỗ với nút **cùng cha** liền kề (không chuyển sang cha khác); nút đầu danh sách có `arrow-top` `aria-disabled`, nút cuối có `arrow-bottom` `aria-disabled`. Đổi chỗ thì **focus ở lại nút bấm** (đi theo nút đã dời) và đọc lên "Đã đưa {{tên}} lên vị trí {{n}}"; số thứ tự cả nhánh con đánh lại (QT-AC-02.5). **Không kéo thả ở bản đầu** (K5 điều thứ tự; kéo thả của CDK không có phím) — nguồn có biểu tượng kéo, *Cần chốt* 2.
- **Xoá:** nút rỗng (không nhánh con) xoá ngay; nút có nhánh con mở hộp xác nhận `danger` (QT-AC-02.6) "Xoá {{loại}} {{số}}?" — "{{n}} công đoạn và {{m}} công việc bên trong cũng bị xoá." Xoá xong focus vào nút kế (không còn thì nút "Thêm" cuối danh sách), đọc lên "Đã xoá {{loại}} {{số}}".
- **Thu/mở:** nút thu/mở đổi `aria-expanded`; nhánh thu gọn **không có trong DOM** (ngân sách ADR-0146, tối đa 3.000 phần tử). Mở trang `:id/edit` thì chỉ giai đoạn đầu mở, các giai đoạn khác thu gọn; thêm mới thì mở sẵn. Giai đoạn thu gọn vẫn hiện tag "n công đoạn", "n ngày".
- **Kiểm tra khi Xuất bản** (`P2-TB-02`, QT-AC-02.9; card §6): máy chủ trả **mọi chỗ thiếu một lượt** trong `fieldErrors` với khoá có chỉ số (`Stages[0].Steps[1].Tasks[2].Name`…) và bốn mã `NO_TASKS`, `EMPTY_BRANCH`, `NODE_NAME_REQUIRED`, `TASK_DAYS_REQUIRED`; màn ánh xạ khoá về **nút tương ứng trong cây**: mỗi nút thiếu tên, nhánh trống hay công việc thiếu ngày có **lỗi dưới chính nút** (icon cộng chữ: "Giai đoạn 2 chưa có tên", "Công đoạn 1.2 chưa có công việc", "Công việc 1.1.3 thiếu ngày bắt đầu hoặc ngày kết thúc"); ô tên lỗi có `aria-invalid` và `aria-describedby`; `Alert` đầu khối liệt kê toàn bộ. Nhánh chứa lỗi mà đang thu gọn thì tự mở.
- **Lưu nháp với tên tầng hay ngày trống:** cho phép (card §4); tên trống lưu rỗng và nhãn thay bằng chữ phụ "(chưa đặt tên)" ở hàng thu gọn; hàng công việc chưa có ngày hiện "Ngày — – —".
- **Giới hạn cây** (card §4, `MAX_ITEMS`): tối đa 50 giai đoạn, 200 công đoạn, 500 công việc trong **một** quy trình, 50 nguyên vật liệu trong một công việc. Đạt giới hạn thì nút *Thêm* tương ứng `aria-disabled` kèm hướng dẫn "Đã đủ số lượng tối đa." (không ẩn, để vị trí không đổi); máy chủ vẫn là nơi quyết.

##### Hộp công việc mẫu

Mở từ nút `edit` của hàng công việc hay nút *Thêm công việc*; **không** gọi máy chủ khi [Xong] — chỉ đưa vào cây của form, lưu cùng [Lưu nháp]. `Dialog` cỡ `lg`, thân là `<form>` chứa `Tabs` `panels` bật (hai tab; tab có lỗi mang số lỗi ở `count`):

```text
- Dialog lg — tiêu đề "Thêm công việc" · "Sửa công việc {{số}}"; thân bọc <form>
  - Tabs "Thông tin công việc" · "Danh sách nguyên vật liệu"
    - tab "Thông tin công việc" — core-grid hai cột (một cột khi hộp hẹp)
      - FormField "Tên công việc" — coreInput (≤ 200), span cả hàng; hint "Cần có khi xuất bản."
      - FormField "Hướng dẫn thực hiện" — textarea[coreInput] span cả hàng, counter n/1000 (QT-BR-02)
      - nhóm "Phân loại công việc" — ba Checkbox, mỗi cái có hint: "Bắt buộc" · "Cần kỹ thuật kiểm tra" · "Cần phê duyệt" (mặc định bỏ tick; ý nghĩa GĐ P2-Q13)
      - nhóm "Thời điểm thực hiện" — FormField "Ngày bắt đầu thực hiện" (số nguyên 1–3650, tiền tố "Ngày thứ") · FormField "Ngày kết thúc" (số nguyên 1–3650, ≥ ngày bắt đầu khi có cả hai); hint "Ngày thứ 1 là ngày bắt đầu mùa vụ. Cần có khi xuất bản."
      - nhóm "Chi phí nhân công" — FormField "Loại chi phí nhân công" (coreInput **chữ tự do** ≤ 100 — card §1) · FormField "Định mức (giờ/{{đơn vị cơ sở}})" (số ≥ 0) · FormField readonly "Đơn vị cơ sở" (theo loài của quy trình, `baseUnit`)
    - tab "Danh sách nguyên vật liệu" — khối dòng lặp K5, tối đa 50 dòng, không lặp cặp (nhóm vật tư, vật tư); mỗi dòng: Combobox "Nguyên vật liệu" (vật tư Hoạt động của năm nhóm Pha 1: thuốc bảo vệ thực vật · phân bón · thiết bị – dụng cụ · hoạt chất · giống cây trồng; danh sách **chia nhóm có tiêu đề nhóm**, gõ để lọc) · FormField "Định mức (trên {{đơn vị cơ sở}})" (số ≥ 0) · FormField readonly "Đơn vị tính" (theo vật tư; "—" khi vật tư không có, như hoạt chất) · FormField readonly "Đơn vị cơ sở" · nút `delete` "Xoá dòng {{n}}"; nút "Thêm nguyên vật liệu"; 0 dòng "Chưa có dòng nào."
  - chân dồn phải: [Huỷ] (secondary) · [Xong] (primary)
```

Hộp **không chặn [Xong]** vì tên hay ngày còn trống: bản nháp cho để trống (card §4), máy chủ đòi khi **Xuất bản**; [Xong] chỉ chặn ngày ngoài miền 1–3650, ngày kết thúc nhỏ hơn ngày bắt đầu, số âm. Đóng hộp khi đã sửa: `Esc` và [Huỷ] hỏi bỏ thay đổi (K3); bấm nền không đóng. Mở hộp chỉ đọc (từ trang chi tiết) thì không có ô nhập mà là `Descriptions` và bảng chỉ đọc, chân chỉ [Đóng]. **"Lặp lại theo chu kỳ" không có ô ở bản đầu** (`GĐ P2-Q19`; card chỉ lưu cờ `isRecurring`, không sinh việc lặp); chỗ để ở dưới *Ngày kết thúc* nếu người dùng đổi ý (*Cần chốt* 5).

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề trang · đường dẫn | Thêm mới quy trình · Sửa quy trình · Quy trình sản xuất / {{name}} | `nongNghiep.productionProcesses.form.titleCreate` · `.titleEdit` · `.breadcrumb` |
| Dải thông tin sửa quy trình đã xuất bản | Bạn đang sửa bản đang soạn: lưu không đổi phiên bản đang dùng; chỉ khi xuất bản mới có phiên bản mới. | `nongNghiep.productionProcesses.form.editActiveNotice` |
| Tiêu đề hai khối · tag phiên bản | Thông tin cơ bản · Cấu trúc quy trình · Bản nháp | `nongNghiep.productionProcesses.form.section.basic` · `.section.structure` · `nongNghiep.productionProcesses.status.draft` |
| Nhãn ô | Tên quy trình · Lĩnh vực · Loài cây trồng · Giống cây trồng · Tiêu chuẩn · Khu vực · Sản lượng dự kiến · Đơn vị tính · Đơn vị cơ sở · Tổng số ngày · Phiên bản · Bắt buộc phê duyệt các công việc phát sinh của nông hộ · Mô tả | `nongNghiep.productionProcesses.form.field.name` · `.field` · `.cropSpecies` · `.variety` · `.standard` · `.regions` · `.expectedYield` · `.yieldUnit` · `.baseUnit` · `.totalDays` · `.version` · `.requireExtraApproval` · `.description` |
| Bốn giá trị đơn vị tính sản lượng | kg · tạ · tấn · yến | `nongNghiep.productionProcesses.yieldUnit.kg` · `.ta` · `.tan` · `.yen` |
| Hướng dẫn ô Sản lượng dự kiến · ô Đơn vị cơ sở · ô Tổng số ngày | Sản lượng trên một đơn vị cơ sở. · Lấy theo loài cây trồng. · Hệ thống tính từ các công việc, không nhập tay. | `nongNghiep.productionProcesses.form.hint.expectedYield` · `.hint.baseUnit` · `.hint.totalDays` |
| Chọn tất cả khu vực · chữ phụ khi chọn một phần | Chọn tất cả khu vực · Đã chọn {{count}} khu vực | `nongNghiep.productionProcesses.form.allRegions` · `.regionsSelected` |
| Ba nút chân | Lưu nháp · Xuất bản | `nongNghiep.productionProcesses.form.action.saveDraft` · `.publish` (nút Huỷ là `chung.huy`) |
| Toast lưu nháp · xuất bản | Đã lưu bản nháp quy trình {{name}}. · Đã xuất bản quy trình {{name}}. | `nongNghiep.productionProcesses.toast.draftSaved` · `.toast.published` |
| Lỗi ô trống bắt buộc (nhập · chọn) | dùng `nongNghiep.chung.validation.required` · `.requiredSelect` (K15) | — |
| Lỗi trùng tên | Đã có quy trình tên {{name}} trong đơn vị. | `nongNghiep.productionProcesses.validation.nameDuplicate` |
| Lỗi chọn đơn vị tính thiếu | Vui lòng chọn đơn vị tính cho sản lượng dự kiến. | `nongNghiep.productionProcesses.validation.yieldUnitRequired` |
| Tên khối · nhãn `Segmented` số cấp · ba mục | Cấu trúc quy trình · Số cấp của cấu trúc · 1 cấp · 2 cấp · 3 cấp | `nongNghiep.productionProcesses.structure.title` · `.levelsLabel` · `.level1` · `.level2` · `.level3` |
| Ba nút thêm theo cấp | Thêm giai đoạn · Thêm công đoạn · Thêm công việc | `nongNghiep.productionProcesses.structure.addStage` · `.addPhase` · `.addTask` |
| Chữ phụ khi chưa có nút | Chưa có giai đoạn nào. · Chưa có công đoạn nào. · Chưa có công việc nào. | `nongNghiep.productionProcesses.structure.emptyStage` · `.emptyPhase` · `.emptyTask` |
| Đếm và ngày | {{count}} công việc · {{count}} công đoạn · {{count}} ngày · Ngày {{from}} – {{to}} | `nongNghiep.productionProcesses.structure.taskCount` · `.phaseCount` · `.dayCount` · `.dayRange` |
| Nhãn nút theo loại | Giai đoạn · Công đoạn · Công việc | `nongNghiep.productionProcesses.structure.kind.stage` · `.phase` · `.task` |
| Tên nút cho trình đọc màn hình | {{kind}} {{number}}: {{name}} · (chưa đặt tên) | `nongNghiep.productionProcesses.structure.nodeLabel` · `.unnamed` |
| Ô tên nút | Tên giai đoạn · Tên công đoạn | `nongNghiep.productionProcesses.structure.stageName` · `.phaseName` |
| Nút đổi chỗ · xoá · sửa công việc · thu/mở | Đưa lên · Đưa xuống · Xoá {{kind}} {{number}} · Sửa công việc {{number}} · Thu gọn · Mở rộng | `nongNghiep.productionProcesses.structure.moveUp` · `.moveDown` · `.remove` · `.editTask` · `.collapse` · `.expand` |
| Đọc lên khi thêm · đổi chỗ · xoá | Đã thêm {{kind}} {{number}} · Đã đưa {{name}} lên vị trí {{position}} · Đã đưa {{name}} xuống vị trí {{position}} · Đã xoá {{kind}} {{number}} | `nongNghiep.productionProcesses.structure.announceAdded` · `.announceMovedUp` · `.announceMovedDown` · `.announceRemoved` |
| Hộp xoá nút có nhánh con — tiêu đề · mô tả · nút | Xoá {{kind}} {{number}}? · {{phases}} công đoạn và {{tasks}} công việc bên trong cũng bị xoá. · Xoá | `nongNghiep.productionProcesses.structure.removeTitle` · `.removeMessage` · `.removeAction` |
| Hộp đổi số cấp — tiêu đề · mô tả · hai nút | Đổi sang {{levels}} cấp? · {{stages}} giai đoạn, {{phases}} công đoạn và {{tasks}} công việc đã nhập sẽ bị xoá; cấu trúc mới bắt đầu với một nhánh trống. · Giữ nguyên cấu trúc · Đổi cấp và xoá | `nongNghiep.productionProcesses.structure.levelChangeTitle` · `.levelChangeMessage` · `.levelChangeKeep` · `.levelChangeConfirm` |
| Alert chưa thể xuất bản · dòng lỗi | Chưa thể xuất bản · Còn thiếu: {{items}}. · {{kind}} {{number}} chưa có tên. · {{kind}} {{number}} chưa có nội dung bên trong. · Công việc {{number}} thiếu ngày bắt đầu hoặc ngày kết thúc. · Quy trình chưa có công việc nào. · Đã đủ số lượng tối đa. | `nongNghiep.productionProcesses.structure.publishBlockedTitle` · `.publishBlockedMessage` · `.errNodeName` · `.errEmptyBranch` · `.errTaskDays` · `.errNoTask` · `.limitReached` |
| Hộp công việc mẫu — tiêu đề · hai tab | Thêm công việc · Sửa công việc {{number}} · Thông tin công việc · Danh sách nguyên vật liệu | `nongNghiep.productionProcesses.task.titleCreate` · `.titleEdit` · `.tab.info` · `.tab.materials` |
| Nhãn ô công việc mẫu | Tên công việc · Hướng dẫn thực hiện · Bắt buộc · Cần kỹ thuật kiểm tra · Cần phê duyệt · Ngày bắt đầu thực hiện · Ngày kết thúc · Loại chi phí nhân công · Định mức (giờ/{{unit}}) · Đơn vị cơ sở | `nongNghiep.productionProcesses.task.field.name` · `.instructions` · `.required` · `.techCheck` · `.needApproval` · `.dayStart` · `.dayEnd` · `.laborType` · `.laborNorm` · `.baseUnit` |
| Tên hai nhóm ô · tiền tố ngày | Thời điểm thực hiện · Chi phí nhân công · Phân loại công việc · Ngày thứ | `nongNghiep.productionProcesses.task.group.timing` · `.group.labor` · `.group.flags` · `.dayPrefix` |
| Hướng dẫn ngày · hướng dẫn cần có khi xuất bản · ba hướng dẫn cờ | Ngày thứ 1 là ngày bắt đầu mùa vụ. · Cần có khi xuất bản. · Mùa vụ chỉ hoàn thành khi việc này xong. · Nhắc kiểm tra thực địa; không chặn việc nào. · Báo xong thì chờ người có quyền duyệt. | `nongNghiep.productionProcesses.task.hint.day` · `.hint.requiredOnPublish` · `.hint.required` · `.hint.techCheck` · `.hint.needApproval` |
| Dòng nguyên vật liệu — nhãn ô · năm tiêu đề nhóm vật tư · nút thêm | Nguyên vật liệu · Định mức (trên {{unit}}) · Đơn vị tính · Đơn vị cơ sở · Thêm nguyên vật liệu · Thuốc bảo vệ thực vật · Phân bón · Thiết bị – dụng cụ · Hoạt chất · Giống cây trồng | `nongNghiep.productionProcesses.task.material.item` · `.norm` · `.unit` · `.baseUnit` · `.add` · `.group.pesticide` · `.group.fertilizer` · `.group.equipment` · `.group.activeIngredient` · `.group.cropVariety` |
| Lỗi ngày kết thúc trước ngày bắt đầu · ngày ngoài miền 1–3650 | Ngày kết thúc phải sau hoặc bằng ngày bắt đầu. · Ngày thứ phải là số nguyên từ 1 đến 3650. | `nongNghiep.productionProcesses.task.validation.dayOrder` · `.validation.dayInvalid` |
| Nút chân hộp công việc mẫu | Xong | `nongNghiep.productionProcesses.task.done` |

### Trạng thái

- **mặc định:** form ở trạng thái đã nhập; trình dựng có dữ liệu. *Thêm mới:* các ô trống, `Segmented` ở "3 cấp", khối cấu trúc hiện chữ "Chưa có giai đoạn nào." và nút *Thêm giai đoạn*.
- **đang tải** (mở `:id/edit`): `PageHeader` `loading`; hai section giữ chỗ (`Skeleton` đúng hình các ô và các hàng nút); [Lưu nháp], [Xuất bản] `disabled` tới khi có dữ liệu. Chiều cao trang không đổi khi dữ liệu về (mỗi ô giữ chỗ cố định).
- **rỗng:** không áp dụng cho trang form; ca khối cấu trúc chưa có nút ở mặc định (chữ phụ, không `EmptyState`).
- **lỗi:** tải quy trình hỏng — `EmptyState` `error` cỡ md nút "Thử lại" thay phần dưới `PageHeader`; quy trình đã xoá hay không còn — `EmptyState` `error` "Quy trình không còn tồn tại" kèm nút về danh sách (`CH-TB-11`). Lỗi cả form khi lưu (xung đột đồng thời `CORE.CONCURRENCY.CONFLICT` do `version` lệch, `QT-AC-05.4`) — `Alert` `warning` đầu trang và tải lại (C9); nội dung người dùng vừa nhập **không bị ghi đè** cho tới khi họ chọn tải lại.
- **kiểm tra dữ liệu:** ô bắt buộc trống ở **Lưu nháp** hay **Xuất bản** — lỗi dưới ô (icon cộng chữ) khi rời ô đã chạm và khi bấm nút, bấm không hợp lệ thì không gửi và focus vào ô lỗi đầu; trùng tên (`QT-AC-01.8`) gắn dưới ô Tên; lỗi của cấu trúc ở *Trình dựng cấu trúc* (kiểm khi **Xuất bản**, không kiểm khi Lưu nháp). Lỗi máy chủ gắn vào ô và mất khi sửa ô.
- **đang lưu / đang xuất bản:** nút bấm `loading`, hai nút còn lại `disabled`, mọi ô `readonly` tạm thời; bấm lặp chỉ gửi một lần.
- **Thao tác theo trạng thái quy trình:** bảng ở cuối tệp.

### Responsive

Theo K13. Khối *Thông tin cơ bản* về hai rồi một cột theo bề rộng của chính nó. **Trình dựng:** từ 1440 xuống 1024 giữ hàng nút một dòng; dưới `$bp-md` (749) hàng đầu mỗi nút **xuống hai dòng** — dòng một: nút thu/mở, số, ô tên; dòng hai: tag và nút; ba nút `arrow-top`, `arrow-bottom`, `delete` gộp vào một nút `overflow` "Thao tác khác" (Menu); độ thụt mỗi bậc giữ `--core-space-inset-lg` nên cây ba cấp vẫn đọc được ở 390 (chữ tên công việc cắt "…" kèm Tooltip; không dữ liệu nào bị ẩn vì hộp công việc mẫu giữ đủ chữ). `Segmented` giữ ba mục (đủ rộng). Hộp công việc mẫu rộng bằng khung nhìn trừ hai lề `--core-layout-gutter-md`, hai cột về một. Thanh chân giữ ba nút; hẹp quá thì [Lưu nháp] và [Huỷ] xuống hàng trên, [Xuất bản] đứng riêng.

### Icon

Bảng [Icons.md](../Icons.md) §5: `add`, `edit`, `delete`, `arrow-top`, `arrow-bottom`, `navigation-down-arrow`, `navigation-right-arrow`, `overflow`, `upload-to-cloud`, `alert`, `error`. Không icon riêng của màn.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Trình dựng là bố cục ghép, chưa là component Core** (tệp 52, *Cần chốt chung* 3). Đề xuất nâng thành `StructureBuilder` (cây có thứ tự tối đa ba tầng, thêm/xoá/đổi chỗ, đọc lên theo K5) nếu người dùng duyệt; trước khi dựng màn đầu tiên. *Ai trả lời:* người dùng; `frontend-expert`.
2. **Kéo thả:** nguồn có biểu tượng kéo; spec chỉ dùng hai nút `arrow-top`, `arrow-bottom` vì kéo thả không có phím. Thêm kéo thả là phần **bổ sung** (không thay nút). *Ai trả lời:* người dùng.
3. **Số ngày của giai đoạn và Tổng số ngày:** hiện "—" tới khi Lưu nháp lần đầu, rồi lấy **số do máy chủ trả** (card §1: tính khi lưu, chỉ đọc; không tự tính ở FE vì công thức `GĐ P2-Q19` là luật nghiệp vụ). Muốn số cập nhật ngay khi gõ thì cần `ba-analyst` chốt công thức rồi FE có hàm thuần. *Ai trả lời:* người dùng; `ba-analyst`.
4. **Quy trình *Dừng hoạt động*:** nghiệp vụ không nói sửa hay kích hoạt lại; card (§0, §5) cho sửa bản đang soạn và **xuất bản lại thì thành Hoạt động** (cách duy nhất bật lại, giả định `P2-Q20`). Spec theo card: *Sửa…* và *Xuất bản…* có ở quy trình Dừng hoạt động. *Ai trả lời:* `ba-analyst`.
5. **"Lặp lại theo chu kỳ" và vật tư của công việc:** bản đầu không có ô lặp chu kỳ (`GĐ P2-Q19`). *Loại chi phí nhân công* là **chữ tự do ≤ 100** theo card (nguồn nghiệp vụ chưa rõ lấy từ danh mục nào — `GĐ P2-Q24`). *Nguyên vật liệu* chọn trong **năm nhóm vật tư** của Ngân hàng giá (thuốc bảo vệ thực vật, phân bón, thiết bị – dụng cụ, hoạt chất, giống cây trồng — card §1, *Ghi chú cho FE*); nghiệp vụ chưa nêu nhóm nào được chọn. *Ai trả lời:* `ba-analyst`.
6. **Khu vực "Chọn tất cả":** `Combobox` không có mục chọn tất cả; spec đặt một `Checkbox` hỗn hợp dưới ô. *Ai trả lời:* người dùng.
7. **[Lưu nháp] ở lại trang** (khác K4 về danh sách) vì quy trình dựng nhiều lần; [Xuất bản] về chi tiết. *Ai trả lời:* người dùng.
8. **Ngân sách DOM:** card cho tối đa 500 công việc trong một quy trình; ở mức đó cây mở hết vượt ngân sách 3.000 phần tử của ADR-0146. Nhánh thu gọn không có trong DOM, hàng công việc ở dạng gọn, mở trang sửa chỉ mở giai đoạn đầu; nếu vẫn vượt thì thêm phân trang hay ảo hoá danh sách công việc của một công đoạn. Cần đo khi dựng với một quy trình thật (ba giai đoạn × năm công đoạn × mười công việc, rồi mức tối đa). *Ai trả lời:* `test-engineer`.
9. **Câu chữ:** đã duyệt (người dùng 2026-12-04).

---

## Chi tiết quy trình và lịch sử phiên bản (`/nong-nghiep/production-processes/:id`)

Nguồn nghiệp vụ: QT-US-03, QT-US-05, QT-BR-05, QT-BR-06; quyền *Lịch sử phiên bản* (`GĐ P2-Q20`, `P2-Q34`). Trang **đọc** để xem cả cây, xuất bản, dừng, xoá.

### Sơ đồ bố cục

```text
- Khung ứng dụng
  - main — cuộn theo nội dung; khe giữa các khối --core-space-section-sm
    - PageHeader — breadcrumb "Quy trình sản xuất / {tên}"; tiêu đề = tên quy trình
      - [corePageMeta] — core-tag trạng thái (C3) · core-tag none "Phiên bản {n}" (chỉ khi đã xuất bản) · core-tag `warning` "Chưa xuất bản" (chỉ khi có thay đổi chưa xuất bản)
      - [corePageActions] — Button primary icon `upload-to-cloud` "Xuất bản…" (khi quy trình chưa Hoạt động hay có thay đổi chưa xuất bản; quyền Thêm; mở hộp C6 mức `ask`)
                            · Button secondary icon `edit` "Sửa…" (đi tới /:id/edit; quyền Cập nhật)
                            · Button chỉ icon `overflow` mở Menu: "Dừng hoạt động…" (Hoạt động; quyền Cập nhật) · "Nhân bản" (quyền Thêm) · "Xoá…" (mọi trạng thái; quyền Xoá)
    - Alert tone="info" (chỉ khi có thay đổi chưa xuất bản) — "Có thay đổi chưa xuất bản. Phiên bản đang dùng vẫn là {{n}}."
    - core-object-page navigation="anchors"
      - section "Thông tin cơ bản" — dl[coreDescriptions] columns="auto": Tên quy trình · Lĩnh vực · Loài cây trồng · Giống cây trồng · Tiêu chuẩn · Khu vực (một chuỗi) · Sản lượng dự kiến (coreUnit) · Đơn vị cơ sở · Số cấp ("1 cấp" · "2 cấp" · "3 cấp") · Tổng số ngày · Phiên bản đang dùng · Bắt buộc phê duyệt các công việc phát sinh của nông hộ (chữ "Có"/"Không") · Mô tả (full) · nhóm "Thông tin hệ thống" (ngày tạo, người tạo, ngày sửa, người sửa); giá trị trống "—"
      - section "Cấu trúc quy trình" — cây CHỈ ĐỌC của **bản đang soạn**: cùng <ol> và nút thu/mở như trình dựng nhưng chữ thay ô nhập, không nút đổi chỗ/xoá/thêm; hàng công việc bấm vào mở hộp công việc mẫu chỉ đọc; nút "Mở rộng tất cả" · "Thu gọn tất cả"
      - section "Lịch sử phiên bản" — core-timeline, mới nhất trước (card §8): mỗi phiên bản một mục (số phiên bản, ngày xuất bản coreDate time, người xuất bản, chữ phụ "{{n}} công việc · {{n}} ngày"); phiên bản đang dùng có core-tag success "Đang dùng" (khi quy trình Hoạt động); mỗi mục có liên kết "Xem" tới `/nong-nghiep/production-processes/:id/versions/:versionNo` (mục dưới)
```

- Bản nháp chưa từng xuất bản: section *Lịch sử phiên bản* hiện chữ phụ "Chưa xuất bản." thay Timeline.
- Tài khoản chỉ có Xem: không `[corePageActions]`.
- **Quy trình đang được mùa vụ dùng** (`QT-BR-06`): `Alert` `info` đầu trang "Mùa vụ đang chạy giữ phiên bản đã chốt lúc khởi chạy." chỉ khi quy trình Hoạt động.
- **Xem một phiên bản đã xuất bản** (`/:id/versions/:versionNo`, card §9): cùng bố cục trang chi tiết, **chỉ đọc**, nội dung là bản chụp của phiên bản (loài, tiêu chuẩn, khu vực, cấu trúc… ở thời điểm xuất bản; tên và trạng thái là của quy trình hiện hành). Khác trang chi tiết: `PageHeader` có breadcrumb "Quy trình sản xuất / {tên} / Phiên bản {n}", `Alert` `info` "Bạn đang xem phiên bản {{n}} đã xuất bản. Phiên bản này không sửa được.", **không** `[corePageActions]` ngoài nút "Về bản hiện hành" (liên kết `secondary`), **không** section *Lịch sử phiên bản*; phiên bản không tồn tại (`VERSION_NOT_FOUND`) — `EmptyState` `error` "Phiên bản không còn tồn tại" kèm nút về chi tiết quy trình.

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Đường dẫn · tiêu đề trang chi tiết | Quy trình sản xuất / {{name}} | `nongNghiep.productionProcesses.detail.breadcrumb` |
| Nút · menu `…` · tên nút `…` | Xuất bản… · Sửa… · Dừng hoạt động… · Nhân bản · Xoá… · Thao tác khác | `nongNghiep.productionProcesses.detail.action.publish` · `.edit` · `.stop` · `.duplicate` · `.delete` · `.more` |
| Tên ba section | Thông tin cơ bản · Cấu trúc quy trình · Lịch sử phiên bản | `nongNghiep.productionProcesses.form.section.basic` · `.section.structure` · `nongNghiep.productionProcesses.detail.versions` |
| Giá trị cờ duyệt phát sinh | Có · Không | `nongNghiep.productionProcesses.detail.yes` · `.no` |
| Mở rộng tất cả · thu gọn tất cả | Mở rộng tất cả · Thu gọn tất cả | `nongNghiep.productionProcesses.structure.expandAll` · `.collapseAll` |
| Mục lịch sử — tiêu đề · chữ phụ · liên kết · nhãn đang dùng · chưa xuất bản | Phiên bản {{version}} · {{tasks}} công việc · {{days}} ngày · Xem · Đang dùng · Chưa xuất bản. | `nongNghiep.productionProcesses.detail.versionItem` · `.versionStats` · `.versionView` · `.currentTag` · `.noVersion` |
| Dải thông tin mùa vụ giữ phiên bản · dải có thay đổi chưa xuất bản | Mùa vụ đang chạy giữ phiên bản đã chốt lúc khởi chạy. · Có thay đổi chưa xuất bản. Phiên bản đang dùng vẫn là {{version}}. | `nongNghiep.productionProcesses.detail.pinNotice` · `.unpublishedNotice` |
| Số cấp — ba giá trị | 1 cấp · 2 cấp · 3 cấp | dùng `nongNghiep.productionProcesses.structure.level1` · `.level2` · `.level3` |
| Nhãn mục thêm của Descriptions | Số cấp · Phiên bản đang dùng | `nongNghiep.productionProcesses.detail.field.levels` · `.field.currentVersion` |
| Xem phiên bản đã xuất bản — breadcrumb · dải · liên kết · không còn tồn tại | Quy trình sản xuất / {{name}} / Phiên bản {{version}} · Bạn đang xem phiên bản {{version}} đã xuất bản. Phiên bản này không sửa được. · Về bản hiện hành · Phiên bản không còn tồn tại. | `nongNghiep.productionProcesses.versionView.breadcrumb` · `.notice` · `.backToCurrent` · `.notFound` |
| Không còn tồn tại | Quy trình không còn tồn tại. | `nongNghiep.productionProcesses.detail.notFound` |

Hộp xem công việc mẫu dùng khoá `nongNghiep.productionProcesses.task.*` ở trên. Nhãn mục Descriptions dùng lại `form.field.*` (không khoá nhãn thứ hai).

### Trạng thái

- **mặc định:** ba section có dữ liệu.
- **đang tải:** `PageHeader` `loading`; ba section giữ chỗ bằng `Skeleton`; nút ở `[corePageActions]` chưa vẽ tới khi có trạng thái quy trình (tránh nút nhảy).
- **rỗng:** cấu trúc trống (bản nháp chưa có nút) — chữ phụ theo số cấp; section không `EmptyState`.
- **lỗi:** `EmptyState` `error` cỡ md nút "Thử lại" thay phần dưới `PageHeader`; quy trình không còn — `EmptyState` "Quy trình không còn tồn tại" kèm nút về danh sách.
- **kiểm tra dữ liệu:** không áp dụng ở trang đọc; xuất bản bị chặn do thiếu nội dung (bản đang soạn lưu từ trước) — hộp thông báo `warning` nêu chỗ thiếu (các mã `NO_TASKS`, `EMPTY_BRANCH`, `NODE_NAME_REQUIRED`, `TASK_DAYS_REQUIRED`, C10) và nút "Sửa…"; xuất bản khi không có thay đổi (`NOTHING_TO_PUBLISH`, quy trình đã đổi ở nơi khác) — toast cảnh báo và tải lại. Xuất bản, dừng, xoá, nhân bản: hộp xác nhận (C6, K9) hay chạy ngay (nhân bản không hỏi, toast rồi đi tới bản nháp mới).

### Responsive

Như K13 và chi tiết nhóm sản xuất ([49](./49-nong-nghiep-nhom-san-xuat.md)): `Descriptions` tự chia cột; `[corePageActions]` dưới 600px về đầu vùng nội dung; thanh neo của `ObjectPage` cuộn ngang; cây chỉ đọc giữ độ thụt `--core-space-inset-lg`, hàng công việc xuống hai dòng dưới 749px. Không dữ liệu nào bị ẩn.

### Icon

Bảng [Icons.md](../Icons.md) §5: `upload-to-cloud`, `edit`, `delete`, `overflow`, `media-pause`, `duplicate`, `navigation-down-arrow`, `navigation-right-arrow`, `history` (nhãn section lịch sử, trang trí).

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Xem lại cấu trúc phiên bản cũ:** nghiệp vụ chỉ có "Lịch sử phiên bản" (`GĐ P2-Q20`, quyền gộp vào Xem) và ghi *KHÔNG* so sánh hai phiên bản; card §8, §9 cho đọc từng phiên bản kèm cây nên spec có liên kết "Xem" ở mỗi mục (trang chỉ đọc), không so sánh. Bỏ liên kết nếu người dùng thấy thừa. *Ai trả lời:* người dùng; `ba-analyst`.
2. **Câu chữ:** như mục trên.

---

## Thư viện quy trình mẫu (`/nong-nghiep/production-processes/library`)

Nguồn nghiệp vụ: QT-US-06, QT-AC-06.1…05, QT-BR-10; `GĐ P2-Q21`. Thư viện là kho mẫu **của hệ thống** nằm trong mã module, không thuộc đơn vị, chỉ đọc; đơn vị **sao chép** một mẫu thành bản nháp của mình.

### Sơ đồ bố cục

```text
- tuyến con mở hộp trên danh sách; đóng hộp về tuyến danh sách giữ nguyên trạng thái lưới
- Dialog lg — tiêu đề "Thư viện quy trình mẫu"; thân là cột, khe --core-space-gap-lg
  - ValueHelp (một giá trị) searchMode="local" — ô tìm theo mọi cột; cột Tên · Loài cây trồng · Tiêu chuẩn · Số cấp · Số công việc; chọn một hàng thì tô hàng và hiện cấu trúc ở dưới (không đóng hộp)
  - khối "Xem trước cấu trúc" — dl[coreDescriptions] (Loài, Tiêu chuẩn, Khu vực, Mô tả) rồi cây CHỈ ĐỌC như trang chi tiết (thu/mở), cao tối đa theo cỡ hộp và cuộn trong; chưa chọn mẫu: chữ phụ "Chọn một mẫu để xem cấu trúc."
  - chân dồn phải: [Đóng] (secondary) · [Sao chép về đơn vị] (primary, icon `duplicate`, vô hiệu khi chưa chọn mẫu)
```

- **Dữ liệu** (card §12, §13): danh sách mẫu là một mảng không phân trang (`key`, tên, loài, tiêu chuẩn, số cấp, số công việc…) nên `ValueHelp` lọc `searchMode="local"`; **cấu trúc của mẫu được đọc khi chọn** (một lời gọi theo `key`), nên khối xem trước có `loading` riêng (`Skeleton` đúng hình cây) và không chặn danh sách.
- **Sao chép** (QT-AC-06.2, QT-AC-06.5; card §14): máy chủ tạo **một bản nháp** trong đơn vị (mẫu không đổi, bản nháp độc lập); làm trọn hoặc không gì. Bản nháp lấy **loài của đơn vị** mang cùng khoá thư viện với loài của mẫu, **khu vực = mọi tỉnh**, tên = tên mẫu bỏ hậu tố " (mẫu)" (trùng tên thì thêm " (2)", " (3)"…), cấu trúc, công việc, ngày như mẫu; **mẫu không mang vật tư**. Đang gửi: nút `loading`, hộp không đóng được. Xong: hộp đóng, toast `success`, **đi tới `/:id/edit` của bản nháp mới** để sửa tiếp.
- **Đơn vị chưa có loài của mẫu** (`SAMPLE_SPECIES_MISSING`) hay loài đó **đang Ngừng hoạt động** (`SAMPLE_SPECIES_INACTIVE`): hộp ở lại, `Alert` `danger` nêu tên loài và việc cần làm ("Đơn vị chưa có loài {{species}}. Hãy thêm loài từ hệ thống ở danh mục Loài cây trồng rồi sao chép lại." / "Loài {{species}} đang Ngừng hoạt động. Hãy bật lại loài rồi sao chép lại."), kèm liên kết tới danh mục Loài cây trồng khi người dùng có quyền Xem; **không** có bản nháp nửa vời.
- **Thư viện rỗng** (QT-AC-06.4, `GĐ P2-Q21` bản đầu có thể rỗng): `EmptyState` cỡ gọn "Chưa có mẫu." thay vùng chọn, không nút, [Sao chép] vô hiệu; không lỗi.
- **Không có quyền Thư viện:** không vẽ liên kết "Thư viện quy trình mẫu…" lẫn nút ở trạng thái rỗng (QT-AC-06.3); mở địa chỉ trực tiếp thì chặn như tuyến thiếu quyền. Có Thư viện mà **thiếu quyền Thêm** thì xem được mẫu nhưng **không vẽ** [Sao chép về đơn vị] (card §14 cần **cả hai** quyền).
- **Accessibility:** theo `ValueHelp` và `Dialog`; focus lúc mở vào ô tìm; chọn mẫu đọc lên "Đã chọn mẫu {{tên}}"; cây xem trước là danh sách chỉ đọc có nút thu/mở; `Esc` và [Đóng] đóng hộp, không hỏi; focus về mục "…" đã mở (hay nút ở trạng thái rỗng).

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề hộp · nhãn ô tìm | Thư viện quy trình mẫu · Tìm mẫu | `nongNghiep.productionProcesses.library.title` · `.search` |
| Tiêu đề cột | Tên quy trình · Loài cây trồng · Tiêu chuẩn · Số cấp · Số công việc | `nongNghiep.productionProcesses.library.column.name` · `.cropSpecies` · `.standard` · `.levels` · `.taskCount` |
| Khối xem trước — tiêu đề · chưa chọn | Xem trước cấu trúc · Chọn một mẫu để xem cấu trúc. | `nongNghiep.productionProcesses.library.preview` · `.pick` |
| Nút chân | Sao chép về đơn vị | `nongNghiep.productionProcesses.library.copy` |
| Thư viện rỗng | Chưa có mẫu. | `nongNghiep.productionProcesses.library.empty` |
| Đọc lên khi chọn | Đã chọn mẫu {{name}} | `nongNghiep.productionProcesses.library.announceSelected` |
| Toast sao chép | Đã sao chép mẫu {{name}} thành bản nháp. | `nongNghiep.productionProcesses.library.toast.copied` |
| Lỗi sao chép | Không sao chép được mẫu. Chưa có bản nháp nào được tạo. | `nongNghiep.productionProcesses.library.copyFailed` |
| Lỗi đơn vị chưa có loài của mẫu · loài đang ngừng hoạt động · liên kết | Đơn vị chưa có loài {{species}}. Hãy thêm loài từ hệ thống ở danh mục Loài cây trồng rồi sao chép lại. · Loài {{species}} đang Ngừng hoạt động. Hãy bật lại loài rồi sao chép lại. · Mở danh mục Loài cây trồng | `nongNghiep.productionProcesses.library.speciesMissing` · `.speciesInactive` · `.openSpecies` |
| Mẫu — tải cấu trúc lỗi | Không tải được cấu trúc của mẫu. | `nongNghiep.productionProcesses.library.previewFailed` |

### Trạng thái

- **mặc định:** danh sách mẫu, chưa chọn; [Sao chép] vô hiệu.
- **đang tải:** `ValueHelp` ở `loading` (hàng giữ chỗ sau khoảng trễ LW14); hộp mở ngay, không đổi cỡ.
- **rỗng:** hai ca: thư viện rỗng (trên); ô tìm không ra — chữ "Không có mẫu phù hợp." theo `ValueHelp`.
- **lỗi:** tải thư viện hỏng — `Alert` `danger` trong hộp kèm nút "Thử lại"; sao chép hỏng giữa chừng (QT-AC-06.5) — `Alert` `danger` trong hộp "Không sao chép được mẫu. Chưa có bản nháp nào được tạo.", hộp ở lại.
- **kiểm tra dữ liệu:** không áp dụng (không ô nhập ngoài ô tìm).

### Responsive

Như hộp *Thêm từ hệ thống* (K10, K13): hộp hẹp hơn cỡ thì rộng bằng khung nhìn trừ hai lề `--core-layout-gutter-md`; khối xem trước xếp **dưới** danh sách ở mọi bề rộng (không xếp ngang) nên không đổi bố cục theo khung nhìn; cây xem trước cuộn trong khối của nó.

### Icon

Bảng [Icons.md](../Icons.md) §5: `duplicate`, `search`, `navigation-down-arrow`, `navigation-right-arrow`, `overflow`.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Sao chép cần loài của đơn vị:** card §14 từ chối khi đơn vị chưa có loài của mẫu — người dùng phải *Thêm từ hệ thống* ở danh mục Loài cây trồng trước (Pha 1). Spec chỉ báo và dẫn liên kết; muốn máy chủ tự sao kèm loài thì đó là đổi hợp đồng. *Ai trả lời:* người dùng; `backend-expert`.
2. **Nội dung mẫu:** chưa có (`GĐ P2-Q21`); cột *Số cấp* và *Số công việc* lấy từ dữ liệu mẫu khi có. *Ai trả lời:* người dùng cung cấp mẫu.
3. **Mẫu không mang vật tư** (card §14): công việc sao chép chưa có nguyên vật liệu, người dùng thêm sau ở form. *Ai trả lời:* người dùng.

---

## Thao tác theo trạng thái — Quy trình sản xuất

Mỗi nút còn cần **quyền** (bảng *Phân quyền theo nút* dưới). `—` = không vẽ.

| Trạng thái | Sửa… | Xuất bản… | Dừng hoạt động… | Nhân bản | Xoá… |
| --- | --- | --- | --- | --- | --- |
| Bản nháp (`DRAFT`) | Có — sửa bản đang soạn | Có | — | Có | Có (xoá mềm) |
| Hoạt động, không có thay đổi chưa xuất bản (`ACTIVE`) | Có — sửa bản đang soạn, phiên bản đang dùng giữ nguyên (QT-AC-05.3, card §5) | — (không có gì để xuất bản) | Có | Có | Có nhưng bị chặn khi mùa vụ đang dùng (`IN_USE`, `QT-AC-05.2`) |
| Hoạt động, có thay đổi chưa xuất bản | Có | Có — tạo phiên bản kế tiếp | Có | Có | Như trên |
| Dừng hoạt động (`INACTIVE`) | Có | Có — xuất bản bật lại thành Hoạt động | — | Có | Có nhưng bị chặn khi mùa vụ đang dùng |

## Phân quyền theo nút — Quy trình sản xuất

| Phần tử | Hành động (mục *Quyền*) |
| --- | --- |
| Mục menu, tuyến danh sách, trang chi tiết, hộp công việc mẫu chỉ đọc | Xem |
| Nút "Thêm mới", tuyến `new`, nút [Lưu nháp] khi thêm | Thêm (Lưu nháp đi cùng Thêm) |
| Nút [Xuất bản] ở form, `[corePageActions]` và menu hàng | Thêm (Xuất bản không có quyền riêng — `QT-AC-03.5`; card §6 cần quyền Thêm) |
| Nút `edit`, nút "Sửa…", tuyến `:id/edit`, [Lưu nháp] khi sửa | Cập nhật |
| Mục "Dừng hoạt động…" | Cập nhật |
| Mục "Nhân bản" | Thêm (card §11; nghiệp vụ chưa có — *Cần chốt* 3 ở danh sách) |
| Mục "Xoá…" | Xoá |
| Liên kết "Thư viện quy trình mẫu…", nút ở trạng thái rỗng, tuyến `library`, xem mẫu | Thư viện |
| [Sao chép về đơn vị] — cần **cả hai** | Thư viện **và** Thêm (card §14) |
| Liên kết "Xem" ở lịch sử phiên bản, tuyến `versions/:versionNo` | Xem |

Người chỉ có Xem thấy lưới, trang chi tiết và hộp công việc chỉ đọc, không nút nào khác. Tài khoản Nông hộ: nghiệp vụ gợi ý vai trò *Nông hộ* không có quyền xem quy trình; nếu có thì chỉ đọc, dữ liệu chung của đơn vị (không lọc theo hộ).

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: màn Module, không có seam `CORE_SCREEN_EXT`.
