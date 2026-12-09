---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green — Kế hoạch kiểm soát nội bộ và Thực hiện đánh giá — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28 cho Pha 6 của module `nong-nghiep`. Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; bảng dưới khai phần đã mở source ra so (2026-12-03), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). **Ngoài câu chữ (người dùng duyệt 2026-12-04), người dùng chưa duyệt gì trong tệp này**; lựa chọn là mặc định đơn giản nhất của `design-expert` theo lời giao "không dừng hỏi". **Thực hiện đánh giá không có màn ở nguồn VNPT Green** (`thuc-hien-danh-gia/business-rules.md` §Phạm vi): phần đó là **thiết kế đề xuất đơn giản nhất** — một trang biểu mẫu theo nông hộ — dựa trên giả định `P6-Q09`, chưa ai duyệt. Chỉ dùng token ngữ nghĩa.

| Có thật hôm nay (đối chiếu 2026-12-03) | Sẽ thành / chưa khớp |
| --- | --- |
| Kế hoạch kiểm soát: danh sách, form, chi tiết, phiếu đánh giá của một nông hộ: `src/FE/src/app/modules/nong-nghiep/control-plans/control-plans.routes.ts` — `path: ':planId/assessments/:id',`, `import('./pages/control-plan-detail/control-plan-detail.page')`; `src/FE/src/app/modules/nong-nghiep/control-assessments/pages/assessment-form/assessment-form.page.ts` — `selector: 'app-assessment-form'` | Cột, ô form, chấm điểm theo nhóm, câu chữ: chưa đối chiếu từng câu |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp; bảng trên chỉ phủ phần đã mở.

Luồng: lập **kế hoạch** (trang riêng, chọn bộ câu hỏi, tần suất, người phụ trách, thời gian, danh sách nông hộ) → **chốt** → mỗi nông hộ có một **phiếu đánh giá** → người phụ trách mở phiếu, trả lời, **hoàn thành** → xem điểm %, Đạt/Không đạt. Danh sách bám khuôn Pha 2 ([52](./52-nong-nghiep-pha2-khung-menu-khuon-chung.md), mục C1, C3, C4, C6, C9; gọi tắt "C<n>") trên nền khuôn danh mục Pha 1 ([44](./44-nong-nghiep-khuon-man-danh-muc.md), "K<n>"): **không** cột nguồn dữ liệu, lối vào chi tiết là **liên kết ở ô tên**, nút theo **trạng thái** của dòng. Menu: bảng *Khung menu Pha 6* ở [74](./74-nong-nghiep-nhom-cau-hoi-cau-hoi.md).

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); mục menu *Kế hoạch kiểm soát nội bộ* ở trạng thái đang chọn (phiếu đánh giá nằm dưới mục này)
> **Quyền:** mục *Quyền* của [`ke-hoach-kiem-soat`](../../../spec/nong-nghiep/ke-hoach-kiem-soat/business-rules.md) và [`thuc-hien-danh-gia`](../../../spec/nong-nghiep/thuc-hien-danh-gia/business-rules.md) — `CH-BR-08`. Nút được vẽ khi **cả ba** đúng: có quyền, đúng trạng thái, đúng phạm vi (C8 nói tương tự). Bảng *Phân quyền theo nút* cuối tệp

**Nguồn nghiệp vụ:** `KS-US-01…05`, `KS-BR-01…09`, `KS-TB-01…02`; `DG-US-01…03`, `DG-BR-01…07`, `DG-TB-01`; `BCH-BR-03…04` (điểm, ngưỡng); luật chung `CH-BR-01…13`, `CH-TB-01…17`; giả định `P6-Q03…Q05`, `P6-Q07…Q10`, `P1-Q07`. **Tên không gian dịch:** `nongNghiep.controlPlans.*`, `nongNghiep.controlAssessments.*`; câu chung Pha 2 ở `nongNghiep.chung.*`.

**Tông nhãn trạng thái (theo nguyên tắc C3, chưa duyệt bằng mắt):** Kế hoạch — Mới `info` · Chờ đánh giá `warning` · Đang đánh giá `success` · Hoàn thành `none` · Hủy `danger`. Phiếu — Chưa làm `info` · Đang làm `warning` · Đã hoàn thành `success`. Kết quả — Đạt `success` · Không đạt `danger`. Luôn có chữ, không chỉ màu.

---

## Danh sách kế hoạch kiểm soát (`/nong-nghiep/control-plans`)

### Sơ đồ bố cục

Khuôn C1 (sáu vùng, `core-data-grid fill`, không chế độ xem, không dải tổng). Riêng màn này:

```text
- PageHeader — tiêu đề "Kế hoạch kiểm soát nội bộ" + mô tả một dòng; KHÔNG đường dẫn, KHÔNG nút
- core-data-grid fill
  - Toolbar attached
    - nhóm trái: ô tìm "Mã hoặc tên kế hoạch" · nút "Bộ lọc" + chip
        panel lọc: Thời gian (một FormField chứa core-date-range-picker, C4; khoảng GIAO khoảng lọc — KS-AC-01.4) · Người phụ trách (Combobox, người dùng của đơn vị) · Trạng thái (Combobox chọn nhiều, năm giá trị)
    - nhóm phải: vạch ngăn · Button primary "Tạo mới kế hoạch" icon `add` → /new   (KHÔNG Nhập, KHÔNG Xuất — nguồn không có)
  - cột: Tên kế hoạch (liên kết sang chi tiết, ghim trái, sắp xếp được, grow; mã kế hoạch là chữ phụ dưới tên) · Tần suất · Thời gian bắt đầu (coreDate, sắp xếp được) · Thời gian kết thúc (coreDate, sắp xếp được) · Nông hộ (căn phải, số) · Người phụ trách (tên đầu + "+n", cả danh sách ở Tooltip uỷ quyền) · Trạng thái (core-tag, sắp xếp được) · hành động
  - hành động theo trạng thái (tối đa hai icon + `overflow`, mục không áp dụng thì KHÔNG vẽ, C1): `edit` "Sửa…" (Mới) · `overflow`: "Chốt kế hoạch…" (Mới) · "Hủy kế hoạch…" (Mới, Chờ đánh giá, Đang đánh giá) · "Xoá…" (Mới)
      — kế hoạch Hoàn thành, Hủy: KHÔNG cột hành động có nút (chỉ liên kết ở tên)
  - emptyTemplate (hai ca, K12) · errorTemplate — "Thử lại" · Pagination do DataGrid ghép
```

Sắp mặc định **Thời gian bắt đầu giảm dần** (kế hoạch mới nhất lên đầu — suy diễn, nguồn không nói; *Cần chốt* 1), cỡ trang 20. Tìm theo **Mã hoặc Tên** (`KS-AC-01.2`), không phân biệt dấu. Danh sách theo C1: không cột *Mã* riêng (mã tự sinh, hiện làm chữ phụ ở ô tên).

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề · mô tả màn | Kế hoạch kiểm soát nội bộ · Lập kế hoạch đánh giá nông hộ, giao người phụ trách và theo dõi kết quả. | `nongNghiep.controlPlans.title` · `.description` |
| Nhãn ô tìm · nút tạo | Mã hoặc tên kế hoạch · Tạo mới kế hoạch | `nongNghiep.controlPlans.search` · `.create` |
| Tiêu đề cột | Tên kế hoạch · Tần suất · Thời gian bắt đầu · Thời gian kết thúc · Nông hộ · Người phụ trách · Trạng thái | `nongNghiep.controlPlans.col.name` · `.frequency` · `.startDate` · `.endDate` · `.households` · `.assessors` · `.status` |
| Ba tần suất | Định kỳ · Đột xuất · Tái đánh giá | `nongNghiep.controlPlans.frequency.periodic` · `.adhoc` · `.reassess` |
| Năm trạng thái | Mới · Chờ đánh giá · Đang đánh giá · Hoàn thành · Hủy | `nongNghiep.controlPlans.status.new` · `.waiting` · `.inProgress` · `.done` · `.cancelled` |
| Nhãn lọc thời gian · lỗi lệch | `nongNghiep.chung.khoangNgay.nhan` · `.sai` (tệp 52, C10) | — |
| Rỗng — chưa có · không ra | Chưa có kế hoạch kiểm soát nào. Hãy tạo kế hoạch đầu tiên. · Không có kế hoạch nào khớp. Hãy bỏ bớt từ khoá hoặc bộ lọc. | `nongNghiep.controlPlans.empty.firstUse` · `.noResults` |
| Mục menu hành động | Sửa… · Chốt kế hoạch… · Hủy kế hoạch… · Xoá… | `nongNghiep.controlPlans.action.edit` · `.lock` · `.cancel` · `.delete` |
| Chốt — tiêu đề · mô tả · nút | Chốt kế hoạch "{{name}}"? · Sau khi chốt không sửa được bộ câu hỏi, tần suất, thời gian và danh sách nông hộ. Hệ thống tạo {{count}} phiếu đánh giá, mỗi nông hộ một phiếu. · Chốt kế hoạch | `nongNghiep.controlPlans.lock.title` · `.message` · `.confirm` |
| Chốt bị chặn — tiêu đề · thiếu nông hộ · bộ ngừng hoạt động · thiếu trường | Chưa thể chốt kế hoạch · Cần ít nhất một nông hộ. · Bộ câu hỏi không còn hoạt động. · Còn trường bắt buộc chưa điền. | `nongNghiep.controlPlans.lock.blocked` · `.noHousehold` · `.setInactive` · `.incomplete` |
| Hủy — tiêu đề · mô tả · nút đóng · nút xác nhận | Hủy kế hoạch "{{name}}"? · Không hoàn tác được. Phiếu đã hoàn thành giữ nguyên. · Đóng · Hủy kế hoạch | `nongNghiep.controlPlans.cancelAction.title` · `.message` · `chung.dong` · `.confirm` |
| Xoá — tiêu đề · mô tả | Xoá kế hoạch "{{name}}"? · Kế hoạch chưa chốt bị xoá. Không hoàn tác được. | `nongNghiep.controlPlans.delete.title` · `.message` |
| Không xoá được (đã chốt) — gợi ý | Kế hoạch đã chốt không xoá được. Hãy hủy kế hoạch thay vì xoá. | `nongNghiep.controlPlans.delete.locked` |
| Toast | Đã lưu nháp kế hoạch "{{name}}". · Đã chốt kế hoạch "{{name}}". · Đã hủy kế hoạch "{{name}}". · Đã xoá kế hoạch "{{name}}". | `nongNghiep.controlPlans.toast.saved` · `.locked` · `.cancelled` · `.deleted` |

*Hủy kế hoạch* ở nút xác nhận và tên nút đóng hộp là **[Đóng]**, không "Huỷ", để không lẫn (C6).

### Trạng thái

- **mặc định · đang tải · lỗi:** K12, C1.
- **rỗng — chưa có bản ghi:** `EmptyState` `first-use`, nút `primary` "Tạo mới kế hoạch" **chỉ khi có quyền Thêm**; **rỗng — lọc/tìm không ra:** `no-results`, nút "Xoá tìm kiếm và bộ lọc", không mời tạo.
- **kiểm tra dữ liệu:** không áp dụng ở danh sách; lệch khoảng ngày chặn ngay ở ô (C4).
- **không quyền:** không `read` → bị chặn; nút theo C1 (có quyền + đúng trạng thái).

### Responsive

K13. Không cột ẩn; Người phụ trách cuộn cùng cột khác, danh sách đủ ở Tooltip và ở trang chi tiết.

### Icon

`add`, `edit`, `overflow`, `calendar` ([Icons.md](../Icons.md) §5.1). Không thêm icon.

### Ảnh màn hình

chưa có — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Sắp mặc định:** nguồn không nói; chọn thời gian bắt đầu giảm dần, khác Pha 1 (Mã tăng dần). *Ai trả lời:* người dùng.

---

## Form Tạo / Sửa kế hoạch (`/nong-nghiep/control-plans/new`, `/:id/edit`)

Trang riêng K4 (`ObjectPage` `navigation="anchors"`, thanh chân `[coreObjectPageFooter]`, `unsavedChangesGuard`). Chỉ **Mới** sửa được mọi trường (`KS-AC-05.1`); **Chờ đánh giá** chỉ sửa Ghi chú và Người phụ trách (`KS-AC-04.3`, giả định); Đang đánh giá, Hoàn thành, Hủy: không vào được form Sửa.

### Sơ đồ bố cục

```text
- main — cuộn theo nội dung
  - PageHeader — đường dẫn "Kế hoạch kiểm soát nội bộ / Tạo mới" hay "/ <Tên>"; tiêu đề "Tạo mới kế hoạch" · "Sửa kế hoạch"
  - Alert tone="warning" (chỉ khi Chờ đánh giá) — "Kế hoạch đã chốt: chỉ sửa được Ghi chú và Người phụ trách."
  - core-object-page navigation="anchors"
    - section "Thông tin chung" — core-grid hai cột (một cột khi hẹp)
      - FormField "Mã kế hoạch" — input readonly, hint "Tự động sinh khi tạo mới thành công." (sau khi lưu: hiện mã, không sửa)
      - FormField "Tên kế hoạch" (≤ 200, bắt buộc)
      - FormField "Bộ câu hỏi áp dụng" — Combobox, chỉ bộ *Hoạt động*, bắt buộc
      - FormField "Tần suất" — select[coreInput] ba giá trị, bắt buộc (chỉ là nhãn — KS-BR-04)
      - FormField "Nhân viên phụ trách" — Combobox chọn nhiều, người dùng *Hoạt động* của đơn vị, bắt buộc ≥ 1; giá trị đã chọn hiện là chip trong ô
      - FormField "Thời gian bắt đầu" · FormField "Thời gian kết thúc" — DatePicker mỗi ô, luôn dd/MM/yyyy, bắt buộc; kết thúc ≥ bắt đầu
      - FormField "Ghi chú" — textarea[coreInput], span cả hàng, bộ đếm n/1000
    - section "Danh sách nông hộ cần kiểm tra" (mục dưới)
    - [coreObjectPageFooter] — [Huỷ] (secondary; "Quay lại" của nguồn) · [Lưu nháp] (primary, ngoài cùng phải) · [Chốt kế hoạch…] (secondary, đứng trước [Lưu nháp]; CHỈ khi có quyền Chốt và kế hoạch Mới đã lưu hay đang soạn)
```

- **[Lưu nháp]** (`KS-AC-02.2`): lưu, giữ `Mới`, về danh sách, toast. Không đòi có nông hộ (`KS-AC-02.7`). **[Chốt kế hoạch…]** từ form: nếu form còn thay đổi chưa lưu thì **lưu rồi chốt** trong cùng thao tác sau hộp xác nhận (C6, mức `warning`; câu ở bảng danh sách ở trên); lưu hỏng thì không chốt. Hai nút cùng `type="button"`, nút nào đang chạy `loading` thì nút kia `disabled`.
- Ô khoá khi Chờ đánh giá: Tên, Bộ, Tần suất, hai ngày, khối nông hộ → `readonly` (chữ chọn được), kèm hint `nongNghiep.controlPlans.form.locked`; Ghi chú, Người phụ trách sửa được.
- **Ô chọn phụ thuộc:** không có (theo K7: ô Bộ, Người phụ trách chỉ liệt kê bản ghi *Hoạt động*; kế hoạch Sửa trỏ tới bộ đã ngừng thì hiện giá trị cũ kèm tag "Ngừng hoạt động", `KS-AC-04.4` chặn lúc chốt).
- **Khối nông hộ** là bảng **tại chỗ** (danh sách nằm trong form chưa lưu): `<table>` gốc cùng lớp `coreTable` ([Table.md](../Components/Table.md)) có `<caption>` ẩn, **phân trang phía trình duyệt** bằng `Pagination` ([Pagination.md](../Components/Pagination.md)) do màn ghép — không dùng `DataGrid` vì `DataGrid` là lưới phía máy chủ (COMPONENTS.md).

```text
- section "Danh sách nông hộ cần kiểm tra"
  - hàng điều khiển (core-inline, xuống dòng khi hẹp): chữ phụ role="status" "{{n}} nông hộ" · Button secondary icon `add` "Thêm nông hộ…" (ngoài cùng phải; mở hộp chọn)
  - <table coreTable> — cột: Mã NH (ghim trái) · Nông hộ · Nhóm SX · Số điện thoại · Địa chỉ (cắt "…" kèm Tooltip) · Ngày thực hiện dự kiến · cột thao tác
      - ô Ngày thực hiện dự kiến: chữ ngày (coreDate) hay "—"; IconButton `calendar` "Đặt ngày thực hiện cho {{nông hộ}}" mở Popover chứa Calendar (chọn một ngày) kèm [Bỏ ngày] · [Xong]
      - cột thao tác: IconButton `delete` "Gỡ {{nông hộ}} khỏi kế hoạch" (gỡ ngay, KHÔNG hỏi — chưa lưu, không mất dữ liệu nào; focus sang hàng kế)
  - Pagination (client) — chỉ vẽ khi > 20 dòng
  - 0 dòng: chữ phụ "Chưa có nông hộ nào. Hãy thêm nông hộ cần kiểm tra." (không EmptyState)
```

- **Ngày thực hiện dự kiến** (`KS-AC-03.3…03.4`): Calendar giới hạn trong [bắt đầu, kết thúc] của kế hoạch — ngày ngoài khoảng `aria-disabled`; chưa nhập khoảng kế hoạch thì ô `calendar` kèm hint "Hãy chọn thời gian của kế hoạch trước." Đổi khoảng kế hoạch làm ngày dự kiến nay nằm ngoài khoảng: ô hiện lỗi dưới hàng (icon cộng chữ `nongNghiep.controlPlans.error.dateOutOfRange`), **không tự xoá**; [Lưu nháp] bị chặn bởi lỗi (và máy chủ chặn, `KS-TB-02`).
- **Tải 25 hay 44 hàng** (cả đơn vị): bảng tại chỗ hiện đủ qua phân trang; ngân sách DOM ADR-0146 không đáng lo ở trang 20 dòng.
- **Hộp chọn nông hộ** (`KS-AC-03.1…03.2`, `KS-AC-03.7`): `Dialog` `lg` theo K10 (`ValueHelp multiple searchMode="local"`): hàng lọc phía trên — Combobox *Nhóm sản xuất* · *Tỉnh/Thành phố* · *Phường/Xã* (xã phụ thuộc tỉnh, K7) `clearable`; bảng cột Mã NH · Nông hộ · Nhóm SX · Địa chỉ; **mọi nhóm của đơn vị**; chỉ nông hộ *Hoạt động*; **nông hộ đã có trong kế hoạch lọc ra ở nguồn**; dòng "Đã chọn n"; chân [Huỷ] · [Thêm vào danh sách] (primary, vô hiệu khi chọn 0). [Thêm vào danh sách] **đưa vào form của màn**, không gọi máy chủ. Hết nông hộ để thêm: `EmptyState` cỡ gọn "Đã chọn hết nông hộ của đơn vị." (không nút); đơn vị chưa có nông hộ: "Chưa có nông hộ nào để chọn." Tài khoản liên kết nông hộ không có quyền ghi kế hoạch nên không gặp hộp này.

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề trang tạo · sửa | Tạo mới kế hoạch · Sửa kế hoạch | `nongNghiep.controlPlans.form.titleNew` · `.titleEdit` |
| Tên khối | Thông tin chung · Danh sách nông hộ cần kiểm tra | `nongNghiep.controlPlans.form.section.general` · `.households` |
| Nhãn ô | Mã kế hoạch · Tên kế hoạch · Bộ câu hỏi áp dụng · Tần suất · Nhân viên phụ trách · Thời gian bắt đầu · Thời gian kết thúc · Ghi chú | `nongNghiep.controlPlans.form.field.code` · `.name` · `.questionSet` · `.frequency` · `.assessors` · `.startDate` · `.endDate` · `.note` |
| Hướng dẫn ô mã | Tự động sinh khi tạo mới thành công. | `nongNghiep.controlPlans.form.codeHint` |
| Cột bảng nông hộ | Mã NH · Nông hộ · Nhóm SX · Số điện thoại · Địa chỉ · Ngày thực hiện dự kiến | `nongNghiep.controlPlans.form.col.code` · `.household` · `.group` · `.phone` · `.address` · `.plannedDate` |
| Nút thêm · đếm · dòng trống | Thêm nông hộ… · {{count}} nông hộ · Chưa có nông hộ nào. Hãy thêm nông hộ cần kiểm tra. | `nongNghiep.controlPlans.form.addHouseholds` · `.householdCount` · `.householdsEmpty` |
| Tên truy cập nút ngày · gỡ · nút trong Popover | Đặt ngày thực hiện cho {{name}} · Gỡ {{name}} khỏi kế hoạch · Bỏ ngày · Xong | `nongNghiep.controlPlans.form.setDate` · `.removeHousehold` · `.clearDate` · `.dateDone` |
| Hộp chọn nông hộ — tiêu đề · nhãn lọc · nút · đếm | Chọn nông hộ đưa vào kế hoạch · Nhóm sản xuất · Tỉnh/Thành phố · Phường/Xã · Thêm vào danh sách · Đã chọn {{count}} nông hộ | `nongNghiep.controlPlans.pick.title` · `.group` · `.province` · `.ward` · `.confirm` · `.selected` |
| Hộp chọn rỗng | Đã chọn hết nông hộ của đơn vị. · Chưa có nông hộ nào để chọn. | `nongNghiep.controlPlans.pick.exhausted` · `.none` |
| Khoá khi đã chốt | Kế hoạch đã chốt nên chỉ sửa được Ghi chú và Người phụ trách. | `nongNghiep.controlPlans.form.locked` |
| Lỗi ngày | Thời gian kết thúc phải từ ngày bắt đầu trở đi. · Ngày thực hiện phải nằm trong thời gian của kế hoạch. · Hãy chọn thời gian của kế hoạch trước. | `nongNghiep.controlPlans.error.endBeforeStart` · `.dateOutOfRange` · `.pickRangeFirst` |
| Nút chân trang | Lưu nháp · Chốt kế hoạch… | `nongNghiep.controlPlans.form.saveDraft` · `.lockAction` |

### Trạng thái

- **mặc định:** Thêm — form trống, bảng nông hộ 0 dòng kèm chữ mời; Sửa — điền sẵn.
- **đang tải:** trang Sửa lần đầu — `ObjectPage` khung chờ cùng chiều cao, `aria-busy`, chưa có nút Lưu; danh sách Bộ, Người phụ trách, hộp chọn nông hộ tải khi mở (`ValueHelp` chờ, `Combobox` chờ).
- **rỗng:** bảng nông hộ 0 dòng là chữ mời; ô Bộ chưa có bộ *Hoạt động* nào: "Không có dữ liệu" (`chung.khongCoDuLieu`) kèm hint "Hãy lập bộ câu hỏi trước." kèm liên kết (chỉ khi có quyền Xem bộ). Không có ca "tìm không ra" ở form.
- **lỗi:** tải bản ghi hỏng → `EmptyState` `error` + "Thử lại"; không còn/ngoài phạm vi → "Bản ghi không còn tồn tại" + nút về danh sách (K12); 409 → `Alert` `warning` đầu trang (K4, C9); mất kết nối giữa lúc lưu/chốt → hộp "Không xác nhận được kết quả" (C9).
- **kiểm tra dữ liệu:** lỗi dưới ô (icon cộng chữ) khi rời ô và khi bấm; bấm [Lưu nháp] không hợp lệ thì không gửi, focus vào ô lỗi đầu. Bắt buộc: Tên, Bộ, Tần suất, Người phụ trách, hai ngày (`KS-AC-02.3`); kết thúc ≥ bắt đầu (`KS-AC-02.4`); ngày thực hiện trong khoảng (`KS-AC-03.4`). Chốt đòi thêm ≥ 1 nông hộ (`KS-AC-04.2`) và bộ còn hoạt động (`KS-AC-04.4`) — chặn bằng **hộp thông báo `warning`** nêu từng điều còn thiếu (C6), không toast.
- **không quyền:** thiếu Thêm/Sửa → không vào được `/new`, `/:id/edit` (đường chung 403); thiếu Chốt → không vẽ [Chốt kế hoạch…] và mục "Chốt kế hoạch…" (`KS-AC-04.6`).

### Responsive

K13. Dưới `$bp-md`: lưới một cột; bảng nông hộ cuộn ngang trong khung, cột Mã NH ghim trái, cột thao tác ghim phải; thanh chân giữ ba nút (xuống hai hàng, nút chính ở hàng dưới). **Không ẩn cột:** thông tin cuộn ngang cùng bảng.

### Icon

`add`, `calendar`, `delete`, `edit` ([Icons.md](../Icons.md) §5.1). Không thêm icon.

### Ảnh màn hình

chưa có — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

2. **Phân trang — đã chốt** (BA 2026-11-28, `KS-AC-03.6`): cỡ trang 20 · 50 · 100 của Core, không có 10; bảng nông hộ tại chỗ dùng `Pagination` đúng cỡ đó. *Ai trả lời:* đã trả lời.
3. **Sửa Ghi chú, Người phụ trách khi Chờ đánh giá** là giả định `⏳ P6-Q07` đã ghi ở `KS-AC-04.3`; đổi người phụ trách giữa chừng chưa rõ ảnh hưởng phiếu đang làm. *Ai trả lời:* `ba-analyst`.
4. **[Chốt kế hoạch…] đặt cả ở chân form lẫn menu hàng** là đề xuất (nguồn có hai nút *Lưu nháp*, *Chốt kế hoạch* ở form). *Ai trả lời:* người dùng.

---

## Chi tiết kế hoạch và danh sách phiếu đánh giá (`/nong-nghiep/control-plans/:id`)

Lối vào từ liên kết ở ô tên. Chỉ đọc; từ đây người phụ trách vào từng phiếu (`DG-AC-01.1`).

### Sơ đồ bố cục

```text
- main — cuộn theo nội dung
  - PageHeader — đường dẫn "Kế hoạch kiểm soát nội bộ / <Tên>"; tiêu đề = tên kế hoạch; mô tả = mã kế hoạch
    - [corePageMeta] — core-tag Trạng thái
    - [corePageActions] — theo trạng thái và quyền: Button secondary "Sửa…" (Mới; Chờ đánh giá khi sửa được Ghi chú) · "Chốt kế hoạch…" (Mới) · Menu `…`: "Hủy kế hoạch…" · "Xoá…" (Mới)
  - trang — cột, khe --core-space-section-sm
    - Descriptions columns="2" — Bộ câu hỏi (liên kết sang hộp xem bộ, chỉ khi có quyền Xem bộ) · Tần suất · Thời gian · Người phụ trách (danh sách đủ) · Ghi chú (full) · Ngưỡng đạt (lấy từ bộ)
    - dải tổng (C2) — core-card role="group" aria-label "Tiến độ đánh giá" · core-grid columns="auto" minItem="md": core-stat "Đã hoàn thành" ({{a}}/{{n}}) · "Đạt" · "Không đạt"; iconTone `brand` cho thẻ đầu, `cat-2` cho "Đạt", `danger` cho "Không đạt" — CHỈ khi kế hoạch đã chốt; "-" khi chưa có phiếu hoàn thành
    - khối phiếu đánh giá — CHỈ khi kế hoạch đã chốt và người xem là người phụ trách hay có quyền Xem kết quả (DG-AC-01.2); kế hoạch Mới: KHÔNG vẽ khối, một dòng chữ phụ "Chưa có phiếu. Chốt kế hoạch để tạo phiếu." (DG-AC-01.4)
      - core-data-grid — toolbarConfig = null (không Toolbar, không ô tìm, không lọc; như bảng nợ ở trang chủ doanh thu của module `trung-tam` đã gỡ, `ea5f502:docs/Design/Screens/43-trung-tam-trang-chu-doanh-thu.md` — gọi *tệp 43* ở dưới), hai mươi dòng một trang
        cột: Nông hộ (liên kết sang phiếu, ghim trái, grow) · Nhóm SX · Ngày thực hiện dự kiến (coreDate) · Trạng thái phiếu (tag) · Điểm (%) · Kết quả (tag Đạt/Không đạt; "—" khi chưa hoàn thành) · hành động: Button ghost "Thực hiện" (phiếu Chưa làm, Đang làm; có quyền Thực hiện và là người phụ trách; kế hoạch chưa Hủy) hay "Xem" (còn lại)
```

Dải tổng đặt **ngoài, phía trên** khối phiếu như ngoại lệ 1 của tệp 52 (DataGrid chưa có khe dải tổng); số do máy chủ tính trên toàn bộ phiếu của kế hoạch, không cộng từ trang đang xem (C2). Không `aria-live` ở dải; không điểm dừng bàn phím.

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Nhãn Descriptions | Bộ câu hỏi · Tần suất · Thời gian · Người phụ trách · Ghi chú · Ngưỡng đạt | `nongNghiep.controlPlans.detail.questionSet` · `.frequency` · `.period` · `.assessors` · `.note` · `.passThreshold` |
| Thời gian | {{start}} – {{end}} | `nongNghiep.controlPlans.detail.periodValue` |
| Nhãn dải tổng · ba thẻ | Tiến độ đánh giá · Đã hoàn thành · Đạt · Không đạt | `nongNghiep.controlPlans.detail.progress` · `.statDone` · `.statPassed` · `.statFailed` |
| Tiêu đề khối phiếu | Phiếu đánh giá theo nông hộ | `nongNghiep.controlAssessments.listTitle` |
| Cột phiếu | Nông hộ · Nhóm SX · Ngày thực hiện dự kiến · Trạng thái · Điểm (%) · Kết quả | `nongNghiep.controlAssessments.col.household` · `.group` · `.plannedDate` · `.status` · `.score` · `.result` |
| Ba trạng thái phiếu · hai kết quả | Chưa làm · Đang làm · Đã hoàn thành · Đạt · Không đạt | `nongNghiep.controlAssessments.status.todo` · `.doing` · `.done` · `nongNghiep.controlAssessments.result.passed` · `.failed` |
| Hai nút ở hàng | Thực hiện · Xem | `nongNghiep.controlAssessments.action.perform` · `.view` |
| Chưa có phiếu (kế hoạch Mới) | Chưa có phiếu. Hãy chốt kế hoạch để tạo phiếu. | `nongNghiep.controlAssessments.emptyNew` |
| Rỗng — kế hoạch đã chốt nhưng không phiếu nào hiển thị cho người xem | Không có phiếu đánh giá nào. | `nongNghiep.controlAssessments.empty` |

### Trạng thái

- **mặc định:** Mới — chỉ Descriptions và dòng chữ phụ; Đã chốt trở đi — thêm dải tổng và khối phiếu.
- **đang tải:** `Descriptions` và dải tổng `Card` `state="loading"` cùng chiều cao; `DataGrid` theo K12; khối nào tải xong trước thì hiện trước, không dời khối khác.
- **rỗng:** khối phiếu 0 dòng (người xem chỉ thấy phần của mình và không có) → `EmptyState` cỡ gọn `empty`, không nút; **không có ca "tìm không ra"** (không ô tìm, không lọc).
- **lỗi:** theo từng khối (`Card`/`DataGrid` `state="error"` + "Thử lại"); không còn/ngoài phạm vi → "Bản ghi không còn tồn tại" (K12); `CORE.CONCURRENCY.CONFLICT` khi vừa chuyển trạng thái → toast + tải lại (C9).
- **kiểm tra dữ liệu:** không áp dụng — trang chỉ đọc.
- **không quyền:** thiếu Xem kết quả và không là người phụ trách → **không vẽ** khối phiếu và dải tổng (không `Alert`, không khối trống — như tệp 43); thiếu Chốt/Sửa/Hủy/Xoá → không vẽ nút tương ứng.

### Responsive

K13 cho `PageHeader` (hành động gộp vào `…` dưới ngưỡng của `PageHeader`). Dải tổng `minItem="md"`: ba thẻ → hai → một cột. Bảng phiếu cuộn ngang, Nông hộ ghim trái; không ẩn cột.

### Icon

`edit`, `overflow`, `accept` (kết quả Đạt), `error` (Không đạt) ([Icons.md](../Icons.md) §5.1). Không thêm icon.

### Ảnh màn hình

chưa có — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

5. **Ai thấy khối phiếu:** `DG-AC-01.2` — người không phải người phụ trách và không có quyền xem kết quả thì không thấy. Spec dùng: người phụ trách **hoặc** có quyền Xem của `control-assessments`. *Ai trả lời:* `ba-analyst`.
6. **Kết quả theo nông hộ** (`DG-AC-03.2`): cần một khối "Các lần đánh giá" ở chi tiết nông hộ ([50](./50-nong-nghiep-nong-ho-vuon.md)); tệp 50 **chưa có** khối đó — việc của lượt sửa tệp 50, không sửa trong lượt này. Hình dạng đề xuất: `DataGrid` không Toolbar, cột Kế hoạch (liên kết) · Ngày hoàn thành · Điểm (%) · Kết quả. *Ai trả lời:* `design-expert` (lượt sau), người dùng.

---

## Phiếu đánh giá của một nông hộ (`/nong-nghiep/control-plans/:planId/assessments/:id`)

**Màn đề xuất, không có ở nguồn.** Một trang biểu mẫu: người phụ trách trả lời bộ câu hỏi cho một nông hộ (`DG-US-02`). Trang dùng `ObjectPage` `navigation="anchors"` — mỗi **nhóm câu hỏi** là một `core-object-page-section`, thanh neo đi tới từng nhóm.

### Sơ đồ bố cục

```text
- main — cuộn theo nội dung
  - Alert tone="warning" (kế hoạch Hủy: "Kế hoạch đã hủy, không làm được phiếu." — DG-AC-02.13) — trên ObjectPage
  - PageHeader — đường dẫn "Kế hoạch kiểm soát nội bộ / <Kế hoạch> / <Nông hộ>"; tiêu đề "Phiếu đánh giá"; mô tả = tên nông hộ · nhóm sản xuất
    - [corePageMeta] — core-tag Trạng thái phiếu (+ core-tag Kết quả khi đã hoàn thành)
  - core-object-page navigation="anchors"
    - [coreObjectPageHeader] — cặp nhãn–giá trị: Kế hoạch · Bộ câu hỏi · Ngưỡng đạt · Tiến độ "Đã trả lời {{a}}/{{n}} câu" (role="status", cập nhật khi đổi đáp án, KHÔNG aria-live nhắc từng lần)
    - section "<Tên nhóm>" (mỗi nhóm của bộ, theo thứ tự) — cột, khe --core-space-gap-lg
      - mỗi câu — <fieldset> có <legend> "{{số}}. {{nội dung}}" kèm dấu bắt buộc; hướng dẫn chấm (nếu có) là hint dưới legend:
          Chọn 1 đáp án → RadioGroup dọc · Chọn nhiều đáp án → nhóm Checkbox dọc · Văn bản tự do → textarea[coreInput] (không đếm) · Thang điểm → RadioGroup NGANG 1–10 (nhãn số)
          + Checkbox "Không áp dụng" (chỉ câu chấm điểm — P6-Q03): bật thì khoá câu trả lời của câu đó và câu không tính vào điểm
    - section "Nhận xét chung" — FormField "Ghi chú phiếu" textarea[coreInput], bộ đếm n/1000
    - section "Kết quả" — CHỈ khi phiếu Đã hoàn thành (mục dưới)
    - [coreObjectPageFooter] — [Quay lại] (secondary, về chi tiết kế hoạch; hỏi bỏ thay đổi nếu dirty) · [Lưu nháp] (secondary) · [Hoàn thành…] (primary, ngoài cùng phải); KHÔNG chân khi phiếu Đã hoàn thành (chỉ đọc)
```

- **Vào phiếu:** người phụ trách có quyền Thực hiện mở phiếu `Chưa làm` → màn gửi lệnh bắt đầu rồi vẽ biểu mẫu; phiếu thành `Đang làm`, kế hoạch thành `Đang đánh giá` nếu là phiếu đầu tiên (`DG-AC-02.1`, BA chốt 2026-11-28; vào từ nút "Thực hiện" ở chi tiết kế hoạch). Lệnh bắt đầu hỏng thì **không vẽ biểu mẫu**, báo lỗi kèm "Thử lại", phiếu giữ `Chưa làm` (`DG-AC-02.1c`). Người có quyền Xem nhưng **không là người phụ trách** mở phiếu `Chưa làm`: chỉ đọc, **không gọi lệnh bắt đầu**, phiếu vẫn `Chưa làm`, không nút "Thực hiện" (`DG-AC-02.1b`).
- **Câu trả lời:** chưa chọn gì là "chưa trả lời" (không đáp án mặc định). *Chọn 1* chọn lại được nhưng không bỏ chọn được (radio gốc) — muốn bỏ thì bật "Không áp dụng"; *Chọn nhiều* chọn ≥ 1. Câu **không bật đáp án đúng** vẫn trả lời bình thường nhưng không tính điểm (`CQ-BR-03`); biểu mẫu **không hiện đáp án đúng** trong lúc làm.
- **Lưu nháp** (`DG-AC-02.6`): lưu mọi câu đã trả lời, giữ `Đang làm`, ở lại trang, toast `success`; hiện "Đã lưu lúc {{time}}" `role="status"` cạnh nút. Không tự lưu định kỳ ở bản đầu (*Cần chốt* 8). Rời trang khi còn thay đổi chưa lưu: `unsavedChangesGuard` (K4).
- **Hoàn thành…** (`DG-AC-02.7…02.10`): hộp xác nhận mức `warning` (C6): "Hoàn thành phiếu đánh giá?" — "Sau khi hoàn thành không sửa được. Hệ thống tính điểm và kết luận Đạt hay Không đạt." Chỉ mở khi **mọi câu đã trả lời** (hay đánh dấu Không áp dụng); thiếu thì **không mở hộp**, mà `Alert` `danger` đầu trang liệt kê các câu còn thiếu, mỗi mục là liên kết đưa focus vào câu đó, nhóm chứa câu thiếu tự cuộn tới (`DG-TB-01`). Xác nhận: nút `loading`; xong thì trang đổi sang chế độ chỉ đọc kèm khối **Kết quả**; toast `success`; focus vào khối Kết quả.
- **Khối Kết quả** (phiếu đã hoàn thành, `DG-AC-02.8…02.11`): `Card` — `core-stat` "Điểm" (`{{n}}%`, làm tròn hai chữ số thập phân — `BCH-BR-04`), core-tag Đạt/Không đạt kèm chữ "Ngưỡng đạt {{n}}%"; khi bộ tính theo nhóm có thêm `<table coreTable>` "Điểm theo nhóm" (`<caption>` là tên bảng; cột Nhóm · Trọng số · Tỷ lệ đạt). Cột Trọng số hiện `weight` kèm đơn vị `%` (`{{n}}%`) vì trọng số là số nguyên 0–100 và các nhóm cộng lại bằng 100 (`docs/contracts/du-an/question-sets.md:28`); cột Tỷ lệ đạt hiện `scorePercent` kèm `%`. `weight` hay `scorePercent` là `null` thì ô đó hiện "—". Bên dưới, **mỗi câu hiện câu trả lời đã chọn và mark đúng/sai** (icon `accept` "Đúng" · `error` "Sai" kèm chữ, không chỉ màu; câu không chấm hay Không áp dụng không mark) — **chỉ sau khi hoàn thành**. Hiện **nội dung và đáp án lúc làm** (bản chụp, `DG-AC-02.15`).
- **Phiếu Đã hoàn thành:** chỉ đọc, không Sửa, không làm lại (`DG-AC-02.11`); mọi điều khiển `readonly`/`disabled` kiểu chỉ đọc (chọn được chữ).

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề trang | Phiếu đánh giá | `nongNghiep.controlAssessments.form.title` |
| Nhãn đầu trang | Kế hoạch · Bộ câu hỏi · Ngưỡng đạt · Tiến độ | `nongNghiep.controlAssessments.form.plan` · `.questionSet` · `.passThreshold` · `.progress` |
| Tiến độ | Đã trả lời {{answered}}/{{total}} câu | `nongNghiep.controlAssessments.form.progressValue` |
| Dấu bắt buộc · "Không áp dụng" | Bắt buộc · Không áp dụng | `nongNghiep.controlAssessments.form.required` · `.notApplicable` |
| Hướng dẫn thang điểm · văn bản tự do | Chọn điểm từ 1 đến 10. · Nhập nhận xét bằng chữ; câu này không tính điểm. | `nongNghiep.controlAssessments.form.scaleHint` · `.freeTextHint` |
| Nhận xét chung — tên khối · nhãn ô | Nhận xét chung · Ghi chú phiếu | `nongNghiep.controlAssessments.form.section.note` · `.note` |
| Nút chân trang | Quay lại · Lưu nháp · Hoàn thành… | `chung.quayLai` · `nongNghiep.controlAssessments.form.saveDraft` · `.complete` |
| Đã lưu lúc | Đã lưu lúc {{time}} | `nongNghiep.controlAssessments.form.savedAt` |
| Hoàn thành — tiêu đề · mô tả · nút | Hoàn thành phiếu đánh giá? · Sau khi hoàn thành không sửa được. Hệ thống tính điểm và kết luận Đạt hay Không đạt. · Hoàn thành | `nongNghiep.controlAssessments.complete.title` · `.message` · `.confirm` |
| Thiếu câu — tiêu đề · dòng từng câu | Còn câu chưa trả lời · Câu {{n}} chưa có câu trả lời. | `nongNghiep.controlAssessments.error.missingTitle` · `.missingItem` |
| Kế hoạch đã hủy | Kế hoạch đã hủy, không làm được phiếu này. | `nongNghiep.controlAssessments.form.planCancelled` |
| Khối kết quả — tên · điểm · ngưỡng · đúng · sai | Kết quả · Điểm · Ngưỡng đạt {{n}}% · Đúng · Sai | `nongNghiep.controlAssessments.result.title` · `.score` · `.threshold` · `.correct` · `.wrong` |
| Điểm theo nhóm — tên bảng (`<caption>`) | Điểm theo nhóm | `nongNghiep.controlAssessments.result.groupScores` |
| Điểm theo nhóm — cột | Nhóm · Trọng số · Tỷ lệ đạt | `nongNghiep.controlAssessments.result.col.group` · `.weight` · `.rate` |
| Toast lưu nháp · hoàn thành | Đã lưu nháp phiếu đánh giá. · Đã hoàn thành phiếu đánh giá. | `nongNghiep.controlAssessments.toast.saved` · `.completed` |

### Trạng thái

- **mặc định:** biểu mẫu đủ nhóm, câu; phiếu `Đang làm` mở lại thấy câu trả lời đã lưu (`DG-AC-02.6`).
- **đang tải:** lần đầu — `ObjectPage` khung chờ cùng chiều cao, `aria-busy`, chưa có chân; không hiện biểu mẫu trống rồi điền sau (tránh nhập lên trang chưa tải).
- **rỗng:** bộ không còn câu nào (không xảy ra vì bộ ≥ 1 câu — `BCH-BR-02`) → không áp dụng; **không có ca tìm/lọc**.
- **lỗi:** tải phiếu hỏng → `EmptyState` `error` + "Thử lại"; phiếu không còn/ngoài phạm vi → "Bản ghi không còn tồn tại" + nút về chi tiết kế hoạch (K12); lưu hỏng → toast lỗi/hộp lỗi theo đường chung, **giữ nguyên câu trả lời đã nhập**; mất kết nối giữa lúc Hoàn thành → hộp "Không xác nhận được kết quả" kèm "Tải lại" (C9); hai người cùng làm (`CORE.CONCURRENCY.CONFLICT`) → toast `warning`, tải lại phiếu.
- **kiểm tra dữ liệu:** ô Ghi chú quá 1.000 ký tự → lỗi dưới ô (`maxlength`); thiếu câu khi Hoàn thành → `Alert` đầu trang như trên; bản nháp **không đòi** đủ câu.
- **không quyền:** có `read` nhưng không Thực hiện → mở được ở chế độ chỉ đọc (không chân, không điều khiển) (`DG-AC-01.3`); không là người phụ trách nhưng có quyền Xem → mở được ở chế độ chỉ đọc, phiếu giữ nguyên trạng thái, không nút "Thực hiện" (`DG-AC-02.1b`, `DG-BR-02`); không có quyền Xem → như bản ghi không tồn tại (đường chung 404); kế hoạch Hủy → `Alert` + chỉ đọc.

### Responsive

K13. Điều khiển thang điểm 1–10 ngang xuống hai hàng khi hẹp (không cuộn ngang, không cắt); mọi nhóm câu một cột; thanh neo cuộn ngang; thanh chân giữ ba nút (xuống hai hàng, nút chính ở hàng dưới). Không ẩn gì.

### Icon

`accept`, `error` ([Icons.md](../Icons.md) §5.1) cho đúng/sai kèm chữ. Không thêm icon.

### Ảnh màn hình

chưa có — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

7. **Lệnh "bắt đầu phiếu" — đã chốt** (BA 2026-11-28, `DG-AC-02.1`, `02.1b`, `02.1c`): màn gửi lệnh riêng khi người phụ trách mở phiếu `Chưa làm`; lỗi thì giữ `Chưa làm`. Card hợp đồng do `backend-expert`. *Ai trả lời:* đã trả lời.
8. **Tự lưu nháp định kỳ** không có ở bản đầu; phiếu dài (nhiều nhóm) dễ mất dữ liệu khi mất mạng. *Ai trả lời:* người dùng.
9. **Màn là đề xuất của design-expert** (nguồn không có, `P6-Q09`): có thể bỏ khi người dùng chọn làm trên ứng dụng di động. *Ai trả lời:* người dùng.
10. **"Không áp dụng" từng câu — đã chốt** (BA 2026-11-28: câu đánh dấu *Không áp dụng* không vào tử lẫn mẫu, `BCH-AC-03.9b`). *Ai trả lời:* đã trả lời.
11. **Câu chữ:** đã duyệt (người dùng 2026-12-04).

---

## Mã lỗi → chỗ hiện

Theo K14, C10 và C6 tệp 52; `<TÀI_NGUYÊN>` = `CONTROL_PLAN`, `CONTROL_ASSESSMENT`. Card hợp đồng **chưa có** — mã là đề xuất cho `backend-expert`.

| Tình huống | Mã | Chỗ hiện | Cờ |
| --- | --- | --- | --- |
| Ô bắt buộc trống, kết thúc < bắt đầu (`KS-AC-02.3…02.4`), quá độ dài | `CORE.VALIDATION.FAILED` + `fieldErrors` | Dưới ô | Có — Lưu nháp, Sửa |
| Ngày thực hiện ngoài khoảng (`KS-TB-02`) | `CORE.VALIDATION.FAILED` với `fieldErrors` `NONGNGHIEP.CONTROL_PLAN.DATE_OUT_OF_RANGE` (khoá có chỉ số hàng) | Dưới hàng nông hộ trong bảng | Có — Lưu nháp, Sửa |
| Chốt thiếu điều kiện (`KS-TB-01`): không nông hộ, bộ ngừng hoạt động, thiếu trường | `NONGNGHIEP.CONTROL_PLAN.LOCK_NOT_READY` (kèm danh sách điều kiện) | Hộp thông báo `warning` nêu từng điều kiện (C6) | Có — Chốt |
| Thao tác không hợp trạng thái (sửa kế hoạch đã chốt ngoài Ghi chú/Người phụ trách, hủy kế hoạch đã Hoàn thành…) | `NONGNGHIEP.CONTROL_PLAN.INVALID_STATE` | Hộp thông báo `warning`, màn tải lại | Có — Sửa, Chốt, Hủy |
| Bộ được chọn không còn hoạt động / không tồn tại | `NONGNGHIEP.CONTROL_PLAN.QUESTION_SET_INACTIVE` | Dưới ô Bộ | Có — Lưu nháp, Sửa |
| Nông hộ trùng / không hoạt động trong danh sách | `NONGNGHIEP.CONTROL_PLAN.HOUSEHOLD_INVALID` (kèm mã nông hộ) | `Alert` `danger` đầu khối nông hộ | Có — Lưu nháp, Sửa |
| Xoá kế hoạch đã chốt (`KS-AC-05.5`, `CH-TB-06`) | `NONGNGHIEP.CONTROL_PLAN.IN_USE` | Hộp thông báo `warning` gợi ý Hủy (K9) | Có — Xoá |
| Hoàn thành phiếu còn câu chưa trả lời (`DG-TB-01`) | `CORE.VALIDATION.FAILED` với `fieldErrors` `NONGNGHIEP.CONTROL_ASSESSMENT.ANSWER_REQUIRED` (khoá có chỉ số câu) — FE cũng kiểm trước | `Alert` `danger` đầu trang + lỗi dưới câu | Có — Hoàn thành |
| Sửa phiếu đã hoàn thành / kế hoạch Hủy | `NONGNGHIEP.CONTROL_ASSESSMENT.INVALID_STATE` | Hộp thông báo `warning`, trang tải lại ở chế độ chỉ đọc | Có — Lưu nháp, Hoàn thành |
| Không phải người phụ trách làm phiếu | `NONGNGHIEP.CONTROL_ASSESSMENT.NOT_ASSESSOR` (403, đề xuất) | Đường chung 403 (giao diện không vẽ nút nên chỉ xảy ra khi gọi thẳng) | Không |
| Mở bản ghi đã xoá / ngoài phạm vi | `NONGNGHIEP.<TÀI_NGUYÊN>.NOT_FOUND` | K12 | Không |
| 409 `CORE.CONCURRENCY.CONFLICT`, 429, 403 | như Core | Toast cảnh báo + tải lại (C9); đường chung | Không |

---

## Phân quyền theo nút — Kế hoạch kiểm soát, Thực hiện đánh giá

Tên hành động ở mục *Quyền* của hai tệp nghiệp vụ; không chép khoá ([`../../OWNERSHIP.md`](../../OWNERSHIP.md) §7). Nút được vẽ khi **có quyền, đúng trạng thái, đúng phạm vi**.

| Phần tử | Cần | Trạng thái | Phạm vi |
| --- | --- | --- | --- |
| Menu, danh sách, chi tiết | Xem kế hoạch | — | — |
| "Tạo mới kế hoạch", vào `/new` | Thêm kế hoạch | — | — |
| `edit` "Sửa…", [Lưu nháp] ở trang Sửa | Sửa kế hoạch | Mới (mọi trường); Chờ đánh giá (Ghi chú, Người phụ trách) | — |
| "Chốt kế hoạch…" | Chốt kế hoạch | Mới | — |
| "Hủy kế hoạch…" | Hủy kế hoạch | Mới, Chờ đánh giá, Đang đánh giá | — |
| "Xoá…" | Xoá kế hoạch | Mới | — |
| Khối phiếu, "Xem" phiếu | Xem kế hoạch **và** (Xem kết quả hay là người phụ trách) | Kế hoạch đã chốt | Tài khoản liên kết nông hộ chỉ thấy phiếu của hộ mình (CH-BR-13) |
| "Thực hiện", [Lưu nháp], [Hoàn thành…] ở phiếu | Thực hiện đánh giá | Phiếu Chưa làm, Đang làm; kế hoạch chưa Hủy | Là người phụ trách của kế hoạch |

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: màn Module do dự án sở hữu, không có seam `CORE_SCREEN_EXT`.
