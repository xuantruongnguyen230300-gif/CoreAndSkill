---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green (`nong-nghiep`) — khung menu Pha 3 và khuôn "phiếu chứng từ kho" dùng chung — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28 cho Pha 3 (kho vật tư) của module `nong-nghiep` (nhánh `projects/manager-green/dev`, [ADR-0176](../../adr/0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md), [ADR-0180](../../adr/0180-nhanh-du-an-loi-chung-tu-kho-chung-vat-tu-nong-san-ghi-so-khoa-dong-chung-tu-roi-dong-kho-theo-id-bang-ton-va-so-bien-dong-bo-dem-so-chung-tu-cua-module.md)). Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; bảng dưới khai phần đã mở source ra so (2026-12-02), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). **Ngoài câu chữ (người dùng duyệt 2026-12-04), người dùng chưa duyệt gì trong tệp này**: lựa chọn là mặc định đơn giản nhất của `design-expert` theo lời giao "không dừng hỏi"; chỗ cần nhìn lại ở mục *Cần chốt chung*. Tệp chỉ dùng token ngữ nghĩa, không nêu giá trị màu.

| Có thật hôm nay (đối chiếu 2026-12-02) | Sẽ thành / chưa khớp |
| --- | --- |
| Tám tuyến *Quản lý kho vật tư*; ba trang chứng từ `new`, `:id`, `:id/edit` dùng chung khuôn: `src/FE/src/app/modules/nong-nghiep/nong-nghiep.routes.ts` — `path: 'material-requisitions'`; `src/FE/src/app/modules/nong-nghiep/shared/stock/stock-doc.routes.ts` — `path: ':id/edit'` | Câu chữ, bảng nhập tệp, responsive, accessibility, trạng thái từng ca: chưa đối chiếu từng câu |
| Khối tệp một bộ kiểu chung cho mọi loại phiếu (đọc lại 2026-12-03), dòng hàng là `core-grid` ô thật: `src/FE/src/app/modules/nong-nghiep/shared/models/document-attachment.model.ts` — `export const DOCUMENT_ATTACHMENT_FORMATS`; `src/FE/src/app/modules/nong-nghiep/shared/models/file-attachment.model.ts` — `export const ATTACHMENT_MAX_COUNT`; `src/FE/src/app/modules/nong-nghiep/shared/stock/components/stock-doc-lines.component.ts` — `Ngoại lệ có tên` | Khớp thẻ [`document-attachments.md`](../../contracts/du-an/document-attachments.md) §1 ([ADR-0184](../../adr/0184-nhanh-du-an-tep-dinh-kem-mot-bo-kieu-chung-cho-moi-chung-tu-ke-ca-dieu-chuyen-nong-san-toi-da-10-tep-moi-tep-50-mb-doc-chua-nhan.md)); dòng hàng `core-grid` ô thật đã khớp |
| **Lệch** — loại phiếu xuất do hệ thống sinh: `src/FE/src/app/modules/nong-nghiep/material-issues/material-issues.screen.ts` — `có mã trên dây trong card nên chưa khai` | CT12 liệt kê thêm *Xuất sử dụng*, *Xuất trả nhà cung cấp*, *Xuất khác*; code chưa khai ba loại vì card chưa có mã. Chờ `backend-expert` và người dùng |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp; bảng trên chỉ phủ phần đã mở.

Tệp này là **chủ của hai thứ**:

1. **Khung menu Pha 3** — tám mục của nhóm *Quản lý kho vật tư*.
2. **Khuôn "phiếu chứng từ kho" (mục CT1–CT13)** — một khuôn **viết một lần** cho danh sách phiếu, trang tạo/sửa phiếu, trang xem phiếu, bảng dòng hàng theo công tắc cấu hình, số phiếu "Tự sinh khi lưu", Lưu nháp → Ghi sổ, khoá sau ghi sổ, chứng từ hệ thống sinh, chốt sổ năm, mã lỗi kho. **Pha 3 dùng cho phiếu nhập, xuất, điều chuyển, kiểm kê vật tư; Pha 5 (kho nông sản, do designer khác viết) trỏ vào khuôn này** và chỉ khai chỗ khác (mục CT12, CT13).

Khuôn danh mục Pha 1 ([44](./44-nong-nghiep-khuon-man-danh-muc.md), mục K1–K15, gọi tắt "K<n>") và khuôn chung Pha 2 ([52](./52-nong-nghiep-pha2-khung-menu-khuon-chung.md), mục C1–C10, gọi tắt "C<n>") **vẫn là nền**; tệp này chỉ nêu chỗ khác. Các tệp theo màn chỉ nêu khác biệt so với tệp này.

| Tệp | Gồm |
| --- | --- |
| Tệp này | Khung menu Pha 3 · **khuôn phiếu chứng từ kho CT1–CT13** · mã lỗi kho · câu chữ chung kho |
| [62-nong-nghiep-cau-hinh-kho-quan-ly-kho-vat-tu.md](./62-nong-nghiep-cau-hinh-kho-quan-ly-kho-vat-tu.md) | Cấu hình kho nguyên vật liệu (ba thẻ: kiểu kho, sinh mã, nghiệp vụ) · Quản lý kho nguyên vật liệu (danh sách, trang form, hộp xem) |
| [63-nong-nghiep-ton-dau-ky-ket-chuyen-kho.md](./63-nong-nghiep-ton-dau-ky-ket-chuyen-kho.md) | Tồn kho vật tư đầu kỳ (hộp Khai báo, Lưu nháp, Chốt sổ) · hộp Kết chuyển kho |
| [64-nong-nghiep-phieu-nhap-xuat-dieu-chuyen-kiem-ke-vat-tu.md](./64-nong-nghiep-phieu-nhap-xuat-dieu-chuyen-kiem-ke-vat-tu.md) | Phiếu nhập · phiếu xuất · phiếu điều chuyển · kiểm kê của vật tư: tham số của khuôn CT và chỗ riêng |
| [65-nong-nghiep-yeu-cau-cap-phat-man-nong-ho-pha3.md](./65-nong-nghiep-yeu-cau-cap-phat-man-nong-ho-pha3.md) | Phiếu yêu cầu cấp phát (nông hộ tạo, cán bộ duyệt) · phần việc của tài khoản Nông hộ ở Pha 3 |

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); mục menu của màn ở trạng thái đang chọn
> **Quyền:** mục *Quyền* của từng tệp menu `spec/nong-nghiep/<menu>/business-rules.md`; cơ chế ẩn nút theo `CH-BR-08` ở [`README.md`](../../../spec/nong-nghiep/README.md) §4. Bảng *Phân quyền theo nút* ở cuối tệp này và ở từng tệp màn

**Nguồn nghiệp vụ:** [`spec/nong-nghiep/README.md`](../../../spec/nong-nghiep/README.md) (bản đồ menu §3, luật chung `CH-BR-01…14`), [`_chung-kho/business-rules.md`](../../../spec/nong-nghiep/_chung-kho/business-rules.md) (`KHO-US-01…03`, `KHO-AC-…`, `KHO-BR-01…19`, `KHO-TB-01…08`) và `business-rules.md` của tám menu Pha 3: [`vat-tu-cau-hinh-kho`](../../../spec/nong-nghiep/vat-tu-cau-hinh-kho/business-rules.md), [`vat-tu-kho`](../../../spec/nong-nghiep/vat-tu-kho/business-rules.md), [`vat-tu-ton-dau-ky`](../../../spec/nong-nghiep/vat-tu-ton-dau-ky/business-rules.md), [`vat-tu-phieu-nhap`](../../../spec/nong-nghiep/vat-tu-phieu-nhap/business-rules.md), [`vat-tu-phieu-xuat`](../../../spec/nong-nghiep/vat-tu-phieu-xuat/business-rules.md), [`vat-tu-dieu-chuyen`](../../../spec/nong-nghiep/vat-tu-dieu-chuyen/business-rules.md), [`vat-tu-kiem-ke`](../../../spec/nong-nghiep/vat-tu-kiem-ke/business-rules.md), [`vat-tu-yeu-cau-cap-phat`](../../../spec/nong-nghiep/vat-tu-yeu-cau-cap-phat/business-rules.md). Chưa menu nào có `ui-spec.md`. Phần lớn luật Pha 3 là **giả định `⏳ P3-Q…`** chưa duyệt ([`gia-dinh-pha-3-5.md`](../../../spec/nong-nghiep/_chung-kho/gia-dinh-pha-3-5.md)): spec màn đi theo giả định đó, người dùng đổi giả định thì sửa spec tương ứng. Ảnh màn hệ thống VNPT Green chỉ để tham khảo bố cục, không chép thương hiệu, tên màu hay hình vẽ.

**Tên không gian dịch.** Khoá màn là `nongNghiep.<tài-nguyên>.*`, đoạn tài nguyên là tiếng Anh camelCase trùng khoá tài nguyên của quyền: `materialWarehouseConfig`, `materialWarehouses`, `materialOpeningStocks`, `materialReceipts`, `materialIssues`, `materialTransfers`, `materialStocktakes`, `materialRequisitions`. Câu giống hệt ở nhiều màn chứng từ khai **một lần** ở `nongNghiep.chung.chungTu.*` (mục *Câu chữ chung kho*), cùng nhóm `nongNghiep.chung.*` với Pha 1, 2. Khoá `menu.<code>` mang đúng dạng backend gửi.

---

## Khung menu Pha 3

Tám mục đặt vào **một nhóm mới** *Quản lý kho vật tư* — đúng cách nguồn VNPT Green chia (đọc 27/11/2026). Đường dẫn `/nong-nghiep/<khoá-tài-nguyên>`; khoá nhãn `menu.nong-nghiep-<khoá-tài-nguyên>`. Icon lấy từ bảng icon Core ([Icons.md](../Icons.md) §5), **không thêm icon**; hình còn gượng ghi ở *Cần chốt chung* 1. Thiếu quyền Xem của một tài nguyên thì không thấy mục và địa chỉ màn bị chặn (`CH-BR-08`); nhóm không còn con nhìn thấy thì không vẽ. Thứ tự mục theo luồng làm việc: cấu hình → kho → tồn đầu kỳ → nhập → xuất → điều chuyển → kiểm kê → yêu cầu cấp phát.

| Nhóm (khoá nhãn) | Mục menu | Đường dẫn | Icon | Khoá nhãn menu |
| --- | --- | --- | --- | --- |
| Quản lý kho vật tư (`menu.nong-nghiep-material-warehouse`) | Cấu hình kho nguyên vật liệu | `/nong-nghiep/material-warehouse-config` | `settings` | `menu.nong-nghiep-material-warehouse-config` |
| | Quản lý kho nguyên vật liệu | `/nong-nghiep/material-warehouses` | `building` | `menu.nong-nghiep-material-warehouses` |
| | Tồn kho vật tư đầu kỳ | `/nong-nghiep/material-opening-stocks` | `table-view` | `menu.nong-nghiep-material-opening-stocks` |
| | Phiếu nhập kho nguyên vật liệu | `/nong-nghiep/material-receipts` | `receipt` | `menu.nong-nghiep-material-receipts` |
| | Phiếu xuất kho nguyên vật liệu | `/nong-nghiep/material-issues` | `expense-report` | `menu.nong-nghiep-material-issues` |
| | Phiếu điều chuyển kho | `/nong-nghiep/material-transfers` | `compare` | `menu.nong-nghiep-material-transfers` |
| | Kiểm kê kho | `/nong-nghiep/material-stocktakes` | `status-completed` | `menu.nong-nghiep-material-stocktakes` |
| | Phiếu yêu cầu cấp phát nguyên vật liệu | `/nong-nghiep/material-requisitions` | `paper-plane` | `menu.nong-nghiep-material-requisitions` |

Tuyến con và tham số trên URL khai ở từng tệp màn; tuyến của phiếu chứng từ theo mục CT1–CT3 (`/new`, `/:id`, `/:id/edit`). Bản đầu **chỉ Trồng trọt** (`_chung-kho` mục 1): ô chọn mặt hàng chỉ có bốn danh mục giống cây trồng, thuốc bảo vệ thực vật, phân bón, thiết bị – dụng cụ.

---

## Khuôn "phiếu chứng từ kho"

Một **chứng từ kho** là phiếu có đầu phiếu và nhiều dòng hàng, đi hai bước **Khởi tạo → Ghi sổ** (`KHO-BR-01`): chỉ Ghi sổ làm đổi tồn. Khuôn dưới đây đúng cho phiếu nhập, xuất, điều chuyển, kiểm kê của **cả vật tư và nông sản**; chỗ khác nhau giữa các loại phiếu nằm ở bảng tham số CT12.

### CT1. Danh sách chứng từ

Theo **C1** (khuôn danh sách Pha 2: không cột *Mã*, cột tên là liên kết ở ô định danh, sắp xếp mặc định theo ngày, không cột STT, cột hành động có ngữ cảnh) và [ListScreen.md](../Templates/ListScreen.md). Không dải tổng, không chế độ xem, không Cài đặt bảng, không cột chọn.

```text
- Khung ứng dụng — 00-khung-ung-dung.md
  - main — màn danh sách lấp đúng chiều cao nên main không cuộn
    - trang — [coreFill]; khe giữa các khối --core-space-section-sm
      - PageHeader — tiêu đề + mô tả một dòng; KHÔNG đường dẫn, KHÔNG nút (nút chính ở Toolbar)
      - khối danh sách = core-data-grid fill
        - Toolbar placement="attached"
          - nhóm trái: ô tìm (theo số phiếu) · nút "Bộ lọc" + chip
          - nhóm phải: Xuất (config.export, chỉ icon; chỉ khi có quyền Xuất, C-xuất ở mục Phân quyền) · vạch ngăn · Button primary "Thêm phiếu …" icon `add`
        - cột: Số phiếu (ghim trái, liên kết sang /:id, sắp xếp) · Loại nghiệp vụ · [cột riêng của phiếu, bảng CT12] · Ngày chứng từ (sắp xếp, mặc định GIẢM DẦN) · Số dòng (căn phải) · Trạng thái (core-tag, CT9) · cột hành động ghim phải
        - emptyTemplate / errorTemplate — EmptyState cỡ md, hai ca rỗng (K12)
        - Pagination — DataGrid ghép
```

- **Bộ lọc** (panel `core-filter`): **Thời gian** — một `FormField` chứa `core-date-range-picker`, lọc theo *ngày chứng từ* của phiếu (C4; nhãn riêng từng phiếu); **Loại nghiệp vụ** (chọn nhiều, mọi loại kể cả loại hệ thống sinh — bảng CT12); **Trạng thái** (chọn nhiều); trường riêng nếu bảng CT12 khai (Năm tài chính, Kho). Chip cho mọi điều kiện đang bật. Tìm khớp một phần số phiếu, không phân biệt hoa thường (`VTNK-AC-02.1`).
- **Cột hành động** (C1: tối đa hai nút chỉ-icon `ghost`, không vẽ nút không áp cho **trạng thái dòng** và nút thiếu quyền): `edit` — chỉ phiếu **Khởi tạo** do người dùng lập, có quyền Sửa; `delete` — chỉ phiếu **Khởi tạo**, có quyền Xoá. Phiếu **Đã ghi sổ** hay **do hệ thống sinh** không có nút nào (mở bằng liên kết số phiếu). Ghi sổ **không** làm từ danh sách: làm ở trang phiếu (CT6) để người dùng thấy các dòng trước khi ghi.
- **Số dòng** là số dòng hàng của phiếu (`P3-Q13` giả định "Số lượng NVL" là số dòng), không phải tổng số lượng.
- **Trạng thái rỗng:** *chưa có phiếu* — EmptyState `first-use`, nút `primary` "Thêm phiếu …" (chỉ khi có quyền Thêm); *lọc không ra* — EmptyState `no-results`, câu khác hẳn, nút `secondary` "Xoá tìm kiếm và bộ lọc", **không** mời thêm.

### CT2. Trang tạo / sửa phiếu

Một phiếu có từ chín ô nhập và bảng con nhiều cột nên **trang riêng** (K4): `ObjectPage` `navigation="anchors"` kèm thanh chân. Đường dẫn `/nong-nghiep/<tài-nguyên>/new` và `/:id/edit`. Mở `/:id/edit` của phiếu **không còn sửa được** (đã ghi sổ, hệ thống sinh) thì chuyển về `/:id` (`replaceUrl`) kèm `Alert` `info` của CT7.

```text
- Khung ứng dụng
  - main — cuộn theo nội dung
    - PageHeader — breadcrumb "<Phiếu> / Thêm mới" · "<Phiếu> / {số phiếu}"; tiêu đề "Thêm phiếu …" · "Sửa phiếu …"
      - [corePageMeta] — core-tag trạng thái (Khởi tạo khi thêm)
    - Alert tone="warning" (chỉ khi xung đột đồng thời) — C9
    - core-object-page navigation="anchors"
      - section "Thông tin chung" — core-grid hai cột (một cột khi hẹp); FormField có nhãn thật:
          - Số phiếu — FormField readonly (nét đứt); trước khi lưu hiện "Tự sinh khi lưu" (CT5)
          - Loại nghiệp vụ* — select[coreInput]; CHỈ loại tạo tay của phiếu (bảng CT12), chọn sẵn loại mặc định
          - Ngày chứng từ* — core-date-picker (nhãn theo phiếu: "Ngày nhập kho", "Ngày xuất kho"…), chọn sẵn hôm nay
          - [ô riêng của phiếu — bảng CT12: Đối tượng nhận, Kho kiểm kê, Mùa vụ…]
          - Ghi chú — textarea[coreInput] span cả hàng, bộ đếm n/1000
      - section "Tệp đính kèm" — khối tệp K6; giới hạn và bộ kiểu theo [`document-attachments.md`](../../contracts/du-an/document-attachments.md) §1
      - section "Danh sách hàng" — khối dòng hàng (CT4)
      - [coreObjectPageFooter] — [Huỷ] (secondary) · [Ghi sổ…] (secondary, icon `accept`; chỉ khi có quyền Ghi sổ) · [Lưu] (primary, ngoài cùng phải)
```

- **Chân trang** theo `ObjectPage` ("primary last"): [Huỷ] về danh sách giữ bộ lọc, còn thay đổi chưa lưu thì `unsavedChangesGuard` hỏi bỏ (`CH-TB-08`, chữ `chung.roiBieuMau.*`). [Lưu] kiểm **đủ ô như Ghi sổ** (`KHO-BR-01`) nhưng không đổi tồn (CT6). [Ghi sổ…] chỉ vẽ với tài khoản có quyền Ghi sổ (`KHO-AC-01.10`): có Lưu mà không có Ghi sổ là hợp lệ.
- **Lưu xong:** Thêm → đi tới **trang xem** `/:id` của phiếu vừa lưu, kèm toast `nongNghiep.chung.chungTu.toast.daLuuNhap` (số phiếu **thật** hiện từ đây — CT5); Sửa → về `/:id`. Không [Lưu và tạo mới] (người dùng thường ghi sổ tiếp ngay từ trang xem).
- **Bậc kiểm tra:** theo K4: bấm [Lưu] hay [Ghi sổ…] khi không hợp lệ thì không gửi, focus vào ô lỗi đầu theo thứ tự trang; lỗi dòng hiện dưới đúng ô **của dòng đó** (K5). Lỗi máy chủ gắn vào ô và biến mất khi sửa ô đó.
- **Đang lưu / đang ghi sổ:** nút đang chạy `loading`, hai nút còn lại `disabled`, bấm lặp chỉ gửi một lần; `ObjectPage` không điều hướng đi.

### CT3. Trang xem phiếu

`/nong-nghiep/<tài-nguyên>/:id` — cùng `ObjectPage` `navigation="anchors"`, **chỉ đọc**; không `FormField` mà `Descriptions` `columns="2"` (K8: nhãn đứng trên giá trị, chữ chọn được để chép).

```text
- PageHeader — breadcrumb "<Phiếu> / {số phiếu}"; tiêu đề "Phiếu … {số phiếu}"
  - [corePageMeta] — core-tag trạng thái (CT9); thêm core-tag tone="none" "Hệ thống sinh" khi phiếu do hệ thống sinh
- Alert tone="info" — phiếu Đã ghi sổ ("chỉ xem, lập chứng từ ngược nếu sai") hay do hệ thống sinh (CT7); đứng ngoài ObjectPage, trên nó
- core-object-page navigation="anchors"
  - section "Thông tin chung" — Descriptions: Số phiếu · Loại nghiệp vụ · Ngày chứng từ · [mục riêng] · Ghi chú (full, multiline) · Tệp đính kèm (liên kết, K6/K8)
  - section "Danh sách hàng" — <table> thật cùng lớp coreTable (Table.md), <caption> ẩn; cùng cột với khối dòng của trang sửa, CHỈ ĐỌC; số lượng căn phải, `coreUnit`
  - section "Thông tin hệ thống" — Ngày tạo · Người tạo · Ngày sửa cuối · Người sửa cuối (K8) · Người ghi sổ · Ngày ghi sổ (chỉ khi Đã ghi sổ)
  - [coreObjectPageFooter] — CHỈ khi phiếu Khởi tạo do người dùng lập: [Xoá] (secondary, icon `delete`; quyền Xoá) · [Sửa…] (secondary, icon `edit`; quyền Sửa) · [Ghi sổ…] (primary, ngoài cùng phải; quyền Ghi sổ)
```

Phiếu **Đã ghi sổ** hay **hệ thống sinh** không có thanh chân (không hành động nào). Mở `:id` của phiếu của hộ khác hay đã xoá: `EmptyState` `error` "Phiếu không còn tồn tại" kèm nút về danh sách (`CH-TB-11`, C8).

### CT4. Khối dòng hàng — ô nào hiện khi nào

Khối dòng lặp theo **K5** (mỗi dòng một `<li>` `role="group"` `aria-label` "Dòng hàng {{n}}", ô có **nhãn thật nhìn thấy** lặp ở mỗi dòng, nút `delete` cuối dòng, **Thêm dòng** đặt focus vào ô đầu dòng mới, thứ tự dòng là thứ tự thêm). Khác K5: khối **bắt buộc có ≥ 1 dòng** để Lưu và Ghi sổ (`KHO-TB-01`); 0 dòng hiện chữ phụ `nongNghiep.chung.dongLap.trong` kèm lỗi nếu đã bấm Lưu.

- **Đầu khối:** hàng lọc `core-inline` gồm hai `Combobox` **Danh mục** (bốn danh mục trồng trọt) và **Loại vật tư** (phụ thuộc Danh mục, K7 — `disabled` tới khi chọn Danh mục, hướng dẫn "Chọn danh mục trước.") — **chỉ để lọc ô *Mặt hàng*** của các dòng; không tự thêm dòng (`VTNK-AC-01.2`); không bắt buộc. Bên phải hàng: nút `secondary` "Thêm dòng" (`add`).
- **Ô của một dòng** — hiện hay không phụ thuộc **công tắc cấu hình kho** (`warehouse_config`, màn [62](./62-nong-nghiep-cau-hinh-kho-quan-ly-kho-vat-tu.md)). Trang đọc cấu hình **một lần khi mở**; nhờ đó cột vắng hẳn khi công tắc tắt, không để ô trống bắt buộc:

| Ô | Hiện khi | Bắt buộc | Cách chọn / ghi |
| --- | --- | --- | --- |
| **Kho** (nhập: Kho nhập; xuất: Kho xuất; điều chuyển: cả hai) | Luôn | Có | `Combobox` chỉ kho **Hoạt động** cùng loại hàng (`KHO-BR-08`, `KHO-AC-01.9`); kho Ngừng hoạt động không có trong danh sách |
| **Mặt hàng** | Luôn | Có | `Combobox` `searchMode="server"` (danh mục vài trăm mục); chỉ mặt hàng *Hoạt động* trong bộ lọc Danh mục/Loại. Ở phiếu **xuất, điều chuyển** `disabled` tới khi chọn Kho xuất (`VTXK-AC-01.2`) |
| **Số lô** | `Quản lý theo lô hàng` **bật** | Có (khi hiện) | Phiếu **nhập**: `coreInput` gõ tự do (lô mới). Phiếu **xuất, điều chuyển**: `Combobox` chỉ lô **có tồn > 0** tại kho xuất của mặt hàng đã chọn; mỗi mục hiện "số lô · tồn · hạn" (`nongNghiep.chung.chungTu.lo.tuyChon`) |
| **Hạn sử dụng** | `Quản lý hạn sử dụng` **bật** | Có ở **nhập**; **không** ở xuất, điều chuyển (tự điền) | **Nhập**: `core-date-picker` (`VTNK-BR-01`). **Xuất, điều chuyển**: **tự điền từ lô, không sửa** — `FormField readonly` (`VTXK-BR-05`) |
| **Mùa vụ** | `Theo dõi kho theo mùa vụ` **bật** | Có (khi hiện) | `Combobox` mùa vụ; giả định đơn giản — nguồn chưa thấy ô này ở vật tư (`P3-Q32`, *Cần chốt chung* 4) |
| **Phân loại** | **Chỉ nông sản** và công tắc phân loại bật | Có | Pha 5 khai (CT13); vật tư **không có** ô này |
| **Số lượng** | Luôn | Có, > 0 | `coreInput` `inputmode="decimal"`, căn phải; lỗi "Số lượng phải lớn hơn 0." (`KHO-BR-06`) |
| **Đơn vị tính** (nhập / xuất / nhập–xuất) | Luôn | Có | `select[coreInput]` chỉ đơn vị **được phép của mặt hàng** (đơn vị gốc và bảng quy đổi của danh mục); disabled tới khi chọn Mặt hàng (`VTNK-AC-01.3`) |
| **Tồn kho** | Phiếu xuất, điều chuyển | — | **Chữ phụ chỉ đọc** dưới ô Lô (không là `FormField`): "Tồn: {{ton}} {{donVi}}" theo **đơn vị gốc** (`P3-Q08` giả định), cập nhật khi chọn lô; là đích `aria-describedby` của ô Số lượng. Không `aria-live` |
| **Lý do** | Phiếu kiểm kê (dòng chênh) và, ở Pha 5, hủy | Theo phiếu | `textarea` một–hai dòng; bảng CT12 |

- **Dấu hạn dùng** (`KHO-AC-02.8`, `02.9`, giả định `P3-Q10`): ở mục của ô Lô (xuất, điều chuyển) và ở dòng, lô còn ≤ số ngày cảnh báo của cấu hình hiện `core-tag` `warning` "Sắp hết hạn"; lô quá hạn `core-tag` `danger` "Đã hết hạn". **Không chặn**: lô quá hạn vẫn chọn được. Luôn có chữ, không chỉ màu.
- **Ô phụ thuộc theo thứ tự** (K7): *Xuất, điều chuyển* — Kho xuất → Mặt hàng → Lô → (Hạn, Tồn tự điền) → Đơn vị tính; đổi ô cha thì xoá ô con và đọc lên `nongNghiep.chung.chon.daXoaCon`. *Nhập* — Kho nhập · Mặt hàng → Đơn vị tính; Lô, Hạn gõ tay.
- **Trùng dòng:** hai dòng cùng (kho, mặt hàng, lô) **được phép** ở phiếu nhập — cùng cộng vào một lô (`VTNK-AC-01.10`); ở phiếu xuất máy chủ so **tổng các dòng cùng lô** với tồn (`KHO-AC-02.4`), nên lỗi vượt tồn gắn vào **mọi** dòng liên quan. Phiếu yêu cầu cấp phát khác: mỗi mặt hàng một dòng ([65](./65-nong-nghiep-yeu-cau-cap-phat-man-nong-ho-pha3.md)).
- **Dòng có lỗi:** lỗi dưới ô sai của dòng đó (icon cộng chữ); bấm Lưu focus vào ô sai đầu theo thứ tự dòng (K5). Lỗi vượt tồn nêu **mặt hàng, lô, tồn hiện có, số định xuất** (`KHO-TB-02`) ở dưới ô Số lượng.
- **Bề rộng:** một dòng nhiều ô (xuất 8, điều chuyển 9 khi mọi công tắc bật) nên `core-grid` các ô theo bề rộng của chính dòng, xuống nhiều hàng khi hẹp; không bảng sửa tại chỗ (component đã rút, *Cần chốt chung* 2).

### CT5. Số phiếu "Tự sinh khi lưu"

`KHO-AC-03.1…03.6`, `KHO-BR-07`. Ô **Số phiếu** ở trang tạo là `FormField` `readonly` (nét đứt) hiện chữ `nongNghiep.chung.chungTu.soPhieu.tuSinh` — **không** hiện mã mẫu của cấu hình, vì số chỉ cấp **lúc Lưu lần đầu** và mở form không tiêu số (`KHO-AC-03.1y`). Sau Lưu, số thật hiện ở tiêu đề trang, `PageHeader`, toast, cột *Số phiếu* và mọi nơi nhắc phiếu; **không bao giờ sửa được** (kể cả khi đổi tiền tố, `KHO-AC-03.6`). Trang tạo không gợi ý "số dự kiến" (cột *Xem trước* của màn cấu hình là mẫu, không phải số sẽ cấp). Xoá nháp để lại lỗ số — chấp nhận (`KHO-AC-03.2`), giao diện không giải thích thêm.

### CT6. Lưu nháp → Ghi sổ

- **[Lưu]** — phiếu ở **Khởi tạo**, tồn **chưa đổi**. Toast nói rõ điều đó (`toast.daLuuNhap`) để người dùng không tưởng kho đã tăng.
- **[Ghi sổ…]** — kiểm form như [Lưu] rồi mở **hộp xác nhận** (`DialogService.confirm`, C6) mức `warning`: tiêu đề "Ghi sổ phiếu {{soPhieu}}?" (phiếu chưa có số thì "Ghi sổ phiếu này?"), mô tả nêu **hậu quả cụ thể**: tồn kho đổi theo {{soDong}} dòng, phiếu bị **khoá** (không sửa, không xoá), sai thì lập chứng từ ngược. Chân [Huỷ] rồi [Ghi sổ] (`primary`); focus lúc mở vào [Huỷ]; `Esc` = Huỷ; bấm nền không đóng; đang gửi [Ghi sổ] `loading`, [Huỷ] `disabled`. Form đã đổi hay chưa lưu thì **một lệnh "lưu và ghi sổ"** gửi cùng lúc — máy chủ làm **trọn phiếu hoặc không gì** (`KHO-BR-10`); nếu hợp đồng backend tách hai lệnh thì FE gọi lưu rồi ghi sổ tuần tự và **không** báo thành công cho tới khi cả hai xong (*Cần chốt chung* 5).
- **Thành công:** hộp đóng, toast `success` `toast.daGhiSo` (nêu số dòng — `VTNK-TB-03`), trang đi tới `/:id` ở **Đã ghi sổ**, focus vào tiêu đề trang.
- **Bị chặn** (không ghi gì): **hộp thông báo** `warning` (`DialogService.notify`, C6) nêu **điều còn thiếu**, một nút "Đã hiểu", **cộng** lỗi gắn ô ở các dòng liên quan khi biết dòng (vượt tồn, cùng lô khác hạn, đơn vị không quy đổi). Mỗi lý do: tồn không đủ (`KHO-TB-02`), kỳ đã chốt (`KHO-TB-07`, nêu ngày chốt), cùng lô khác hạn dùng (`KHO-TB-08`, nêu hạn hiện có), phiếu không có dòng (`KHO-TB-01`, lỗi ở đầu khối dòng, không cần hộp).
- **Người khác vừa ghi sổ** (`KHO-AC-01.7`, `KHO-TB-04`): hộp thông báo `warning` "Phiếu đã được ghi sổ rồi."; khi đóng hộp, trang tải lại về `/:id` Đã ghi sổ; tồn **chỉ tăng một lần** do máy chủ bảo đảm. Mất kết nối giữa lúc ghi sổ: **C9** (hộp ở lại, "Không xác nhận được kết quả", nút "Tải lại"; không tự gửi lại).
- **Kiểm tra sớm lúc Lưu** (`KHO-AC-02.3`): phiếu xuất vượt tồn bị chặn **cả lúc Lưu** — lỗi gắn dưới ô Số lượng, **không** hộp (Lưu không giữ chỗ; tồn có thể đổi tới lúc Ghi sổ, nên Ghi sổ vẫn có thể bị chặn bởi hộp ở trên). Xuất âm khi công tắc bật: **không cảnh báo** (giả định `P3-Q04`).

### CT7. Khoá: đã ghi sổ, hệ thống sinh, chốt sổ năm

- **Đã ghi sổ** (`KHO-BR-05`): trang xem, **không** Sửa, Xoá, Ghi sổ lại; `Alert` `info` `nongNghiep.chung.chungTu.khoa.thongBao` ("đã ghi sổ, chỉ xem; nếu sai hãy lập chứng từ ngược").
- **Do hệ thống sinh** (`KHO-BR-11`: nhập/xuất điều chuyển, nhập/xuất kiểm kê, xuất cấp phát cho nông hộ, hai phiếu chốt sổ năm): xem được, không hành động; `Alert` `info` nêu **chứng từ gốc** kèm liên kết "Xem chứng từ gốc" (`heThongSinh.thongBao`, `.xemGoc`); `core-tag` `none` "Hệ thống sinh" cạnh trạng thái. **Một ngoại lệ:** phiếu *Xuất cấp phát cho Nông hộ* sinh từ yêu cầu cấp phát còn `Khởi tạo` được **sửa một phần** (chọn kho, lô, số lượng) — [64](./64-nong-nghiep-phieu-nhap-xuat-dieu-chuyen-kiem-ke-vat-tu.md) mục 2.
- **Chốt sổ năm tài chính** (`KHO-BR-19`): hai phiếu loại *Chốt sổ năm tài chính* là loại hệ thống sinh ở trên; ngày chứng từ rơi vào **kỳ đã chốt** thì Ghi sổ bị chặn bằng hộp `KHO-TB-07` ở CT6. Danh sách lọc được theo loại này.
- **Kho Ngừng hoạt động** (`KHO-BR-08`): không có trong ô chọn của phiếu **mới**; phiếu cũ trỏ kho đó hiện chữ kèm `core-tag` "Ngừng hoạt động" (K7) và vẫn xem được.

### CT8. Xoá phiếu nháp

Hộp xác nhận mức `danger` (K9): tiêu đề "Xoá phiếu {{soPhieu}}?", mô tả "Phiếu và các dòng sẽ bị xoá. Số phiếu đã cấp không được dùng lại." (`KHO-AC-03.2`). Chỉ **Khởi tạo**. Phiếu không có "đang được dùng" (không hộp `IN_USE`); máy chủ từ chối xoá phiếu đã ghi sổ bằng `KHO-TB-03` — giao diện không vẽ nút nên chỉ xảy ra khi gọi thẳng hay khi người khác vừa ghi sổ: hộp thông báo `warning` rồi tải lại.

### CT9. Tông nhãn trạng thái — một chỗ cho cả kho

Cùng tông ở danh sách, bộ lọc, trang xem, luôn có chữ. Nguyên tắc như C3.

| Chứng từ | Trạng thái → tông |
| --- | --- |
| Phiếu nhập, xuất | Khởi tạo `info` · Đã ghi sổ `success` |
| Phiếu điều chuyển (vật tư) | Khởi tạo `info` · Đã điều chuyển `success` |
| Kiểm kê | Đang kiểm kê `info` · Đã cân bằng `success` |
| Tồn đầu kỳ | Chưa chốt sổ `info` · Đã chốt sổ `success` |
| Yêu cầu cấp phát ([65](./65-nong-nghiep-yeu-cau-cap-phat-man-nong-ho-pha3.md)) | Chờ phê duyệt `info` · Đã phê duyệt `success` · Từ chối `danger` |
| **Pha 5** (nông sản có kho nhận duyệt) | Chờ duyệt kho nhận `warning` · Từ chối `danger` — designer Pha 5 khai thêm, cùng nguyên tắc |

Mọi dòng là **mặc định chưa duyệt** (*Cần chốt chung* 3). Dấu hạn dùng ở CT4 dùng tông `warning`/`danger` của `core-tag` giống nhau.

### CT10. Phạm vi tài khoản Nông hộ ở các màn kho

`KHO-BR-15`, `C8` ([52](./52-nong-nghiep-pha2-khung-menu-khuon-chung.md)). Màn kho **thường** (cấu hình, kho, tồn đầu kỳ, phiếu nhập, xuất, điều chuyển, kiểm kê): không dữ liệu cấp nông hộ, đọc theo quyền vai trò; vai trò gợi ý *Nông hộ* **không** có Xem các mục này nên không thấy mục menu. Màn **cấp nông hộ** ([65](./65-nong-nghiep-yeu-cau-cap-phat-man-nong-ho-pha3.md), [66](./66-nong-nghiep-pha4-khung-menu-ke-hoach-thu-mua.md)–[69](./69-nong-nghiep-yeu-cau-ban-hang-man-nong-ho-pha4.md)) dùng chip chỉ đọc "Chỉ dữ liệu của nông hộ tôi", ẩn cột và ô lọc *Nông hộ*, mở bản ghi hộ khác như **không tồn tại**.

### CT11. Mã lỗi → chỗ hiện (kho)

Màn gọi API nên có bảng này ([Screen.md](../Templates/Screen.md) §4). **Chưa có card hợp đồng kho** (`docs/contracts/du-an/` chưa có tệp cho các tài nguyên Pha 3): mã dưới đây là **đề xuất dạng** cho `backend-expert`, theo quy ước `NONGNGHIEP.<TÀI_NGUYÊN>.<ĐIỀU_KIỆN>` với `<TÀI_NGUYÊN>` viết hoa **số ít** (`STOCK_DOCUMENT`, `WAREHOUSE`, `WAREHOUSE_CONFIG`, `OPENING_STOCK`, `STOCKTAKE`, `MATERIAL_REQUISITION`); khoá dịch `loi.<mã>`. Cột *Cờ* = request mang `MAN_TU_HIEN_LOI` ([`../../quy-uoc/fe-api-client.md`](../../quy-uoc/fe-api-client.md) §1). Mã dùng chung của Pha 1 (K14) và Pha 2 (C10: `CORE.VALIDATION.FAILED`, `NOT_FOUND`, 403, 409, 429) giữ nguyên.

| Tình huống (nguồn) | Mã | Chỗ hiện | Cờ |
| --- | --- | --- | --- |
| Ô bắt buộc trống, sai kiểu, số lượng ≤ 0 (`CH-TB-04`, `KHO-BR-06`) | `CORE.VALIDATION.FAILED` kèm `fieldErrors` (khoá có **chỉ số dòng**) | Dưới ô tương ứng của đầu phiếu hay **của dòng** | Có — lệnh Lưu, Ghi sổ |
| Phiếu không có dòng (`KHO-TB-01`) | `NONGNGHIEP.STOCK_DOCUMENT.NO_LINES` | Lỗi ở đầu khối dòng; focus vào "Thêm dòng" | Có — Lưu, Ghi sổ |
| Xuất vượt tồn (`KHO-TB-02`; kèm mặt hàng, lô, tồn hiện có, số định xuất, theo dòng) | `NONGNGHIEP.STOCK_DOCUMENT.INSUFFICIENT_STOCK` | Lúc **Lưu**: dưới ô Số lượng của các dòng liên quan. Lúc **Ghi sổ**: hộp thông báo `warning` **cộng** lỗi dòng | Có — Lưu, Ghi sổ |
| Sửa/xoá phiếu đã ghi sổ hay hệ thống sinh (`KHO-TB-03`) | `NONGNGHIEP.STOCK_DOCUMENT.LOCKED` | Hộp thông báo `warning` nêu cách đúng (lập chứng từ ngược), trang tải lại | Có — Sửa, Xoá |
| Ghi sổ lần hai, người khác vừa ghi (`KHO-TB-04`) | `NONGNGHIEP.STOCK_DOCUMENT.ALREADY_POSTED` | Hộp thông báo `warning`, trang tải lại về `/:id` | Có — Ghi sổ |
| Mã trùng (`KHO-TB-05`: mã kho tự khai) | `NONGNGHIEP.WAREHOUSE.CODE_DUPLICATE` | Dưới ô Mã kho ([62](./62-nong-nghiep-cau-hinh-kho-quan-ly-kho-vat-tu.md)) | Có — Thêm, Sửa kho |
| Đơn vị tính không quy đổi (`KHO-TB-06`) | `NONGNGHIEP.STOCK_DOCUMENT.UNIT_NOT_CONVERTIBLE` | Dưới ô Đơn vị tính **của dòng**, nêu đơn vị đã chọn và đơn vị gốc | Có — Lưu, Ghi sổ |
| Ngày thuộc kỳ đã chốt sổ (`KHO-TB-07`; kèm ngày chốt) | `NONGNGHIEP.STOCK_DOCUMENT.PERIOD_CLOSED` | Hộp thông báo `warning` nêu ngày chốt | Có — Ghi sổ |
| Cùng lô khác hạn dùng (`KHO-TB-08`; kèm hạn hiện có) | `NONGNGHIEP.STOCK_DOCUMENT.LOT_EXPIRY_CONFLICT` | Dưới ô Hạn sử dụng của dòng; thêm vào hộp khi chặn lúc Ghi sổ | Có — Lưu, Ghi sổ |
| Hạn sử dụng trước ngày nhập (`VTNK-TB-01`) | `NONGNGHIEP.STOCK_DOCUMENT.EXPIRY_BEFORE_DATE` | Dưới ô Hạn sử dụng của dòng | Có — Lưu |
| Kho nguồn = kho nhập ở một dòng (`VTDC-TB-01`) | `NONGNGHIEP.STOCK_DOCUMENT.SAME_WAREHOUSE` | Dưới ô Kho nhập của dòng | Có — Lưu |
| Mặt hàng hay kho đã ngừng hoạt động, đã xoá | `NONGNGHIEP.STOCK_DOCUMENT.ITEM_INACTIVE` · `.WAREHOUSE_INACTIVE` | Dưới ô Mặt hàng / Kho của dòng | Có — Lưu |
| Mở phiếu đã xoá hay ngoài phạm vi (`CH-TB-11`) | `NONGNGHIEP.STOCK_DOCUMENT.NOT_FOUND` | `EmptyState` `error` + nút về danh sách; danh sách tải lại | Không — lệnh đọc |
| 409 `CORE.CONCURRENCY.CONFLICT` (hai người sửa đè) | như Core | Toast cảnh báo interceptor + tải lại; `Alert` `warning` đầu trang (C9) | Không |

Lỗi từng màn đặc thù (cấu hình, tồn đầu kỳ, kiểm kê, yêu cầu cấp phát) ở bảng của tệp màn đó.

### CT12. Biến thể theo loại phiếu — bảng tham số

Cột *Vật tư* do tệp này và [64](./64-nong-nghiep-phieu-nhap-xuat-dieu-chuyen-kiem-ke-vat-tu.md) điền. Cột *Nông sản (Pha 5)* để designer Pha 5 điền khi trỏ vào khuôn; ô nào Pha 5 thêm (kho nhận duyệt, phân loại, lý do hủy, tồn khả dụng) thì ghi ở bảng của họ, **không sửa khuôn** — thêm thì thêm hàng ở CT13.

| Tham số | Nhập | Xuất | Điều chuyển | Kiểm kê |
| --- | --- | --- | --- | --- |
| Khoá tài nguyên (vật tư) | `materialReceipts` | `materialIssues` | `materialTransfers` | `materialStocktakes` |
| Nhãn số phiếu · nhãn ngày | Số phiếu nhập kho · Ngày nhập kho | Số phiếu xuất kho · Ngày xuất kho | Số phiếu điều chuyển · Ngày điều chuyển | Mã kiểm kê · Thời gian kiểm kê |
| Loại nghiệp vụ **tạo tay** (mặc định) | Nhập lại · **Nhập khác** · Nhập từ Nhà Cung cấp | Xuất cấp phát cho Nhóm sản xuất · Xuất hủy · Xuất trả | Không có ô loại (một loại) | Không có ô loại |
| Loại **hệ thống sinh** (xem được, không sửa) | Nhập điều chuyển · Nhập từ Nhóm sản xuất · Nhập kiểm kê · Chốt sổ năm tài chính | Xuất điều chuyển · Xuất kiểm kê · Xuất cấp phát cho Nông hộ · Xuất sử dụng · Xuất trả nhà cung cấp · Xuất khác · Chốt sổ năm tài chính | — | — |
| Ô riêng đầu phiếu | — | **Đối tượng nhận** (bắt buộc khi loại *Xuất cấp phát cho Nhóm sản xuất*, `P3-Q14`) | — | Kho kiểm kê*, Tên đợt kiểm kê* |
| Nút chân (khác [Ghi sổ…]) | [Ghi sổ…] | [Ghi sổ…] | **[Điều chuyển…]** (thay Ghi sổ; trạng thái "Đã điều chuyển") | **[Cân bằng…]** (thay Ghi sổ; "Đã cân bằng"); thêm **[Lấy dữ liệu sổ sách]** ở khối dòng |
| Khối tệp đính kèm | Một bộ chung cho mọi loại phiếu: [`document-attachments.md`](../../contracts/du-an/document-attachments.md) §1 (số tệp, cỡ tệp, bộ kiểu đọc ở thẻ) | Như Nhập | Như Nhập | Như Nhập |
| Cột danh sách riêng | Ngày nhập kho (đủ) | Kho xuất · Đối tượng nhận | — | Đợt kiểm kê · Kho kiểm kê · Số mã vật tư · Người tạo phiếu |
| Lọc riêng | — | Năm tài chính | — | Kho (chọn nhiều) |
| Cột dòng hàng | Kho nhập · Mặt hàng · Số lô · Số lượng · ĐVT nhập · Hạn sử dụng | Kho xuất · Mặt hàng · Số lô · Tồn kho · Số lượng · ĐVT xuất · Hạn sử dụng (tự điền) | Kho xuất · Mặt hàng · Số lô · Hạn (tự điền) · Số lượng · ĐVT xuất · Kho nhập · ĐVT nhập | Mặt hàng · Số lô · Hạn sử dụng · ĐVT · Tồn sổ sách · Tồn thực tế · Chênh lệch · Lý do |
| **Nông sản (Pha 5)** | *designer Pha 5 điền* | *…* | *… (có Chờ duyệt kho nhận)* | *…* |

Chi tiết từng cột ở bảng tương ứng của [64](./64-nong-nghiep-phieu-nhap-xuat-dieu-chuyen-kiem-ke-vat-tu.md).

### CT13. Điểm Pha 5 trỏ vào — tên tệp khuôn

**Tên tệp khuôn: `61-nong-nghiep-pha3-khung-menu-khuon-chung-tu-kho.md`** (tệp này). Pha 5 viết "theo khuôn CT1–CT11 của [61](./61-nong-nghiep-pha3-khung-menu-khuon-chung-tu-kho.md)", đặt khoá dịch riêng `nongNghiep.<produceXxx>.*` và `nongNghiep.chung.chungTu.*` cho phần giống. Chỗ Pha 5 được khai thêm mà **không đổi khuôn**:

| Mục khuôn | Pha 5 thêm |
| --- | --- |
| CT4 — ô dòng | **Phân loại** (khi công tắc phân loại bật), **Tồn khả dụng** (nghĩa `P3-Q06`), **Lý do hủy** từng dòng |
| CT6 — Ghi sổ | Luồng **Chờ duyệt kho nhận** của điều chuyển (nút Duyệt, Từ chối — dùng hộp lý do C6) |
| CT9 — trạng thái | Chờ duyệt kho nhận, Từ chối |
| CT12 — tham số | Loại nghiệp vụ nông sản; *Lưu nháp* thay *Lưu* nếu nguồn đặt nhãn đó |

Nếu Pha 5 cần **đổi** một điều đã nêu ở CT1–CT11 (không chỉ thêm), báo về người dùng, không sửa tệp này lặng lẽ.

---

## Câu chữ chung kho

Khoá `chung.*` (không tiền tố) là câu của Core, màn không khai lại. Câu của **tệp này** ở `nongNghiep.chung.chungTu.*`. Câu dòng lặp, tệp, ô chọn phụ thuộc, hộp lý do dùng của K15, C6 (`nongNghiep.chung.dongLap.*`, `.tep.*`, `.chon.*`, `.lyDo.*`).

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Nhãn nhóm menu | Quản lý kho vật tư | `menu.nong-nghiep-material-warehouse` |
| Số phiếu — nhãn · chữ trước khi lưu | Số phiếu · Tự sinh khi lưu | `nongNghiep.chung.chungTu.soPhieu.nhan` · `.soPhieu.tuSinh` |
| Nhãn ô chung — Loại nghiệp vụ · Ghi chú · Tệp đính kèm | Loại nghiệp vụ · Ghi chú · Tệp đính kèm | `nongNghiep.chung.chungTu.field.loaiNghiepVu` · `.ghiChu` · `.tep` |
| Tên ba khối của trang | Thông tin chung · Tệp đính kèm · Danh sách hàng | `nongNghiep.chung.chungTu.section.chung` · `.section.tep` · `.section.dong` |
| Bộ lọc ô mặt hàng — hai nhãn · hướng dẫn | Danh mục · Loại vật tư · Chỉ để lọc ô Mặt hàng của các dòng. | `nongNghiep.chung.chungTu.loc.danhMuc` · `.loc.loai` · `.loc.huongDan` |
| Nhãn ô dòng hàng | Kho · Mặt hàng · Số lô · Hạn sử dụng · Mùa vụ · Số lượng · Đơn vị tính · Tồn kho · Lý do | `nongNghiep.chung.chungTu.dong.kho` · `.matHang` · `.soLo` · `.hanDung` · `.mauVu` · `.soLuong` · `.donViTinh` · `.tonKho` · `.lyDo` |
| Nhãn dòng (cho `aria-label`) | Dòng hàng {{n}} | `nongNghiep.chung.chungTu.dong.nhan` |
| Chữ phụ tồn kho | Tồn: {{ton}} {{donVi}} | `nongNghiep.chung.chungTu.dong.tonChuThich` |
| Mục chọn lô | {{soLo}} · tồn {{ton}} {{donVi}} · hạn {{han}} | `nongNghiep.chung.chungTu.lo.tuyChon` |
| Dấu hạn dùng | Sắp hết hạn · Đã hết hạn | `nongNghiep.chung.chungTu.hanDung.sapHet` · `.daHet` |
| Trạng thái chung | Khởi tạo · Đã ghi sổ | `nongNghiep.chung.chungTu.trangThai.khoiTao` · `.daGhiSo` |
| Nút ghi sổ · hộp xác nhận — tiêu đề · mô tả | Ghi sổ… · Ghi sổ phiếu {{soPhieu}}? · Tồn kho sẽ đổi theo {{soDong}} dòng. Sau khi ghi sổ phiếu bị khoá, không sửa và không xoá; nếu sai hãy lập chứng từ ngược. | `nongNghiep.chung.chungTu.ghiSo.nut` · `.ghiSo.tieuDe` · `.ghiSo.moTa` |
| Nút xác nhận trong hộp ghi sổ | Ghi sổ | `nongNghiep.chung.chungTu.ghiSo.xacNhan` |
| Hộp bị chặn — tiêu đề | Chưa ghi sổ được phiếu {{soPhieu}} | `nongNghiep.chung.chungTu.ghiSo.biChan` |
| Toast lưu nháp · ghi sổ | Đã lưu phiếu {{soPhieu}} ở trạng thái Khởi tạo. Tồn kho chưa đổi. · Đã ghi sổ phiếu {{soPhieu}}, {{soDong}} dòng. | `nongNghiep.chung.chungTu.toast.daLuuNhap` · `.toast.daGhiSo` |
| Dải phiếu đã ghi sổ | Phiếu đã ghi sổ nên chỉ xem. Nếu sai, hãy lập chứng từ ngược (nhập, xuất hoặc kiểm kê). | `nongNghiep.chung.chungTu.khoa.thongBao` |
| Dải phiếu hệ thống sinh · liên kết · nhãn tag | Phiếu do hệ thống sinh từ {{nguon}}. Muốn đổi, hãy đổi ở chứng từ gốc. · Xem chứng từ gốc · Hệ thống sinh | `nongNghiep.chung.chungTu.heThongSinh.thongBao` · `.heThongSinh.xemGoc` · `.heThongSinh.tag` |
| Mục thông tin hệ thống thêm | Người ghi sổ · Ngày ghi sổ | `nongNghiep.chung.chungTu.heThong.nguoiGhiSo` · `.heThong.ngayGhiSo` |
| Hộp xoá nháp — tiêu đề · mô tả | Xoá phiếu {{soPhieu}}? · Phiếu và các dòng sẽ bị xoá. Số phiếu đã cấp không được dùng lại. | `nongNghiep.chung.chungTu.xoa.tieuDe` · `.xoa.moTa` |
| Phiếu không còn tồn tại · nút | Phiếu không còn tồn tại · Về danh sách | `nongNghiep.chung.chungTu.khongTonTai.tieuDe` · dùng `nongNghiep.chung.phamVi.veDanhSach` |
| Lỗi không có dòng | Phiếu cần ít nhất một dòng hàng. | `nongNghiep.chung.chungTu.loi.khongCoDong` |
| Lỗi số lượng | Số lượng phải lớn hơn 0. | `nongNghiep.chung.chungTu.loi.soLuong` |
| Lỗi vượt tồn | {{matHang}}, lô {{soLo}}: tồn hiện có {{ton}} {{donVi}}, đang xuất {{soLuong}} {{donVi}}. | `nongNghiep.chung.chungTu.loi.vuotTon` |
| Hộp: đã ghi sổ rồi · kỳ đã chốt | Phiếu này đã được ghi sổ rồi. · Ngày chứng từ thuộc kỳ đã chốt sổ (đến {{ngayChot}}), không ghi sổ được. | `nongNghiep.chung.chungTu.loi.daGhiSo` · `.loi.kyDaChot` |
| Hộp: phiếu đã khoá | Phiếu đã khoá, không sửa hay xoá được. Hãy lập chứng từ ngược. | `nongNghiep.chung.chungTu.loi.daKhoa` |
| Lỗi cùng lô khác hạn | Lô {{soLo}} đã có hạn sử dụng {{hanHienCo}}; một lô chỉ có một hạn dùng. | `nongNghiep.chung.chungTu.loi.khacHanDung` |
| Lỗi đơn vị không quy đổi | Không quy đổi được từ {{donViChon}} sang {{donViGoc}}. | `nongNghiep.chung.chungTu.loi.khongQuyDoi` |
| Lỗi hạn trước ngày nhập | Hạn sử dụng không được trước ngày nhập kho. | `nongNghiep.chung.chungTu.loi.hanTruocNgay` |
| Lỗi kho nguồn trùng kho nhập | Kho xuất và kho nhập phải khác nhau. | `nongNghiep.chung.chungTu.loi.khoTrung` |
| Lỗi tải danh sách chứng từ | dùng khoá của từng màn (`nongNghiep.<tn>.error.loadFailed`) | — |

---

## Phân quyền theo nút — nguyên tắc cho chứng từ kho

Thiếu quyền thì **không vẽ** phần tử ([ListScreen.md](../Templates/ListScreen.md) §2, `CH-BR-08`). Hành động gọi đúng tên ở mục *Quyền* của từng tệp menu; khoá không chép sang đây ([`../../OWNERSHIP.md`](../../OWNERSHIP.md) §7). Một nút được vẽ khi **cả ba** đúng: có quyền, đúng **trạng thái của phiếu**, đúng **phạm vi** (CT10).

| Phần tử | Hành động | Điều kiện trạng thái |
| --- | --- | --- |
| Mục menu, tuyến danh sách, trang xem | Xem | Mọi trạng thái |
| "Thêm phiếu …", tuyến `new` | Thêm | — |
| `edit` ở danh sách, [Sửa…] ở trang xem, tuyến `:id/edit` | Sửa | Khởi tạo, **không** do hệ thống sinh |
| `delete`, [Xoá] | Xoá | Khởi tạo, không do hệ thống sinh |
| [Ghi sổ…] (cũng [Điều chuyển…], [Cân bằng…]) | Ghi sổ (`post`) — **tách khỏi Thêm/Sửa**; có việc buộc người lập khác người ghi sổ hay không: `P3-Q16`, không vẽ khác đi | Khởi tạo |
| Nút Xuất ở Toolbar | Xuất (nếu menu có khoá `export`) | — |

## Ngoại lệ so với khuôn danh sách của Core

Không thêm component. Danh sách theo khuôn sáu vùng. **Một ngoại lệ có tên** (mã lý do theo [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 11; người dùng duyệt theo mã):

| # | Chỗ | Khuôn danh sách / K5 của Core | Kho | Lý do | Vì sao |
| --- | --- | --- | --- | --- | --- |
| 1 | Bảng dòng hàng của phiếu | K5: khối dòng lặp 2–4 ô mỗi dòng, ô nhãn lặp | Khối K5 với **tới chín ô mỗi dòng** theo công tắc cấu hình (CT4) | `nghiep-vu` | Nhập, xuất, điều chuyển cần nhiều ô mỗi dòng; không có component lưới sửa tại chỗ (`EditableGrid` đã rút). Ghép bằng `core-grid` các `FormField` để giữ nhãn thật; đo thực tế khi dựng, nếu quá dày thì chốt component lưới sửa tại chỗ (*Cần chốt chung* 2) |

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: các màn là màn Module do dự án sở hữu, không là màn Core, nên không có seam `CORE_SCREEN_EXT`. Điểm cho **Pha 5** ở CT13.

## Cần chốt chung

Người dùng **chưa duyệt** điểm nào; mặc định của `design-expert` dùng được để dựng, đổi thì sửa tệp này. Nhìn lại trước, theo thứ tự quan trọng: 2, 5, 4, 3, 1.

1. **Nhóm và icon menu Pha 3:** nhóm theo VNPT; icon mượn có sẵn (`building` là "Đơn vị", `table-view` cho tồn đầu kỳ, `expense-report` cho xuất, `status-completed` cho kiểm kê). Lucide có `warehouse`, `package-plus`, `package-minus`, `arrow-left-right`, `clipboard-check`, `boxes`; thêm theo [Icons.md](../Icons.md) §6 rồi đổi bảng menu — cùng điểm 1 của tệp 52. *Ai trả lời:* người dùng.
2. **Bảng dòng hàng là khối K5 nhiều ô:** chín ô mỗi dòng khi mọi công tắc bật là dày và lặp nhãn. Nếu thử tay thấy khó dùng, nâng thành component Core **lưới sửa tại chỗ** (đã từng có `EditableGrid`, đã rút) — việc của `design-expert` (spec component) rồi `frontend-expert`. Spec **chưa** viết component nào và **chưa** thêm hàng vào [COMPONENTS.md](../COMPONENTS.md). *Ai trả lời:* người dùng; `frontend-expert` báo khi dựng.
3. **Tông nhãn trạng thái (CT9):** mặc định theo nguyên tắc C3, chưa duyệt bằng mắt. *Ai trả lời:* người dùng.
4. **Ô Mùa vụ ở dòng vật tư** (`P3-Q32`): nguồn bật công tắc mùa vụ nhưng form vật tư không có ô mùa vụ; spec **hiện** ô khi công tắc bật để tồn có đủ chiều (ADR-0180). *Ai trả lời:* người dùng; `ba-analyst`.
5. **Một lệnh "lưu và ghi sổ" hay hai lệnh:** CT6 mô tả một lượt trọn; hợp đồng do `backend-expert` chốt. *Ai trả lời:* `backend-expert`.
6. **Lô quá hạn vẫn chọn được, chỉ gắn dấu** (`KHO-AC-02.8`, `P3-Q10`); dấu hiện ở ô chọn lô và dòng. *Ai trả lời:* người dùng.
7. **Kiểm tra sớm vượt tồn lúc Lưu** hiện lỗi dưới ô, không hộp; Ghi sổ mới có hộp (`KHO-AC-02.3`). *Ai trả lời:* người dùng.
8. **Câu chữ:** đã duyệt (người dùng 2026-12-04).
9. **Bộ màu:** chờ người dùng duyệt `DESIGN.md` §2, §12 (ADR-0176); mọi màn dùng token ngữ nghĩa, nên đổi bảng màu không sửa tệp nào ở đây.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).
