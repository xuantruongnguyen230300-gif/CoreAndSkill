---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green — Phiếu yêu cầu cấp phát nguyên vật liệu (nông hộ tạo, cán bộ duyệt) và phần việc của tài khoản Nông hộ ở Pha 3 — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28, Pha 3 của module `nong-nghiep`. Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; bảng dưới khai phần đã mở source ra so (2026-12-03), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). **Ngoài câu chữ (người dùng duyệt 2026-12-04), người dùng chưa duyệt gì**; mặc định là của `design-expert` theo lời giao "không dừng hỏi" (mục *Cần chốt*). **Nông hộ tự đăng nhập trên web** (người dùng chốt 28/11/2026, `P3-Q27`): tài khoản loại *Nông hộ* **tạo** phiếu yêu cầu cấp phát và **xem trạng thái phiếu của mình**; **cán bộ** của đơn vị **duyệt** hoặc từ chối (`VTCP-BR-02`: quyền riêng `approve`, Nông hộ không có). Phiếu duyệt xong **tạo phiếu xuất ở `Khởi tạo`**, không tự trừ kho (`VTCP-BR-03`).

| Có thật hôm nay (đối chiếu 2026-12-03) | Sẽ thành / chưa khớp |
| --- | --- |
| Danh sách; hộp Thêm (`new`) và hộp xem (`:id`) là tuyến con của danh sách: `src/FE/src/app/modules/nong-nghiep/material-requisitions/material-requisitions.routes.ts` — `path: 'new',`, `path: ':id',`; `src/FE/src/app/modules/nong-nghiep/material-requisitions/components/requisition-form-dialog/requisition-form-dialog.component.ts` — `selector: 'app-requisition-form-dialog'`; `src/FE/src/app/modules/nong-nghiep/material-requisitions/components/requisition-view-dialog/requisition-view-dialog.component.ts` — `selector: 'app-requisition-view-dialog'` | Cột, ô hộp, Phê duyệt · Từ chối, chế độ tài khoản Nông hộ, câu chữ: chưa đối chiếu từng câu |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp; bảng trên chỉ phủ phần đã mở.

Màn này **không phải chứng từ kho** theo nghĩa Ghi sổ — nó là **phiếu yêu cầu có duyệt** (một đầu phiếu nhỏ, ba ô mỗi dòng, ba trạng thái). Nên dùng **khuôn Pha 2** ([52](./52-nong-nghiep-pha2-khung-menu-khuon-chung.md): C1 danh sách, C3 tông nhãn, C4 lọc ngày, C6 hộp xác nhận và hộp nhập lý do, C8 phạm vi nông hộ, C9 đồng thời) và khuôn kho ở [61](./61-nong-nghiep-pha3-khung-menu-khuon-chung-tu-kho.md) chỉ cho mã lỗi, câu chữ chung kho; hộp form theo K3, K5 của [44](./44-nong-nghiep-khuon-man-danh-muc.md).

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); nhóm *Quản lý kho vật tư*, mục *Phiếu yêu cầu cấp phát nguyên vật liệu*
> **Quyền:** mục *Quyền* của [`vat-tu-yeu-cau-cap-phat`](../../../spec/nong-nghiep/vat-tu-yeu-cau-cap-phat/business-rules.md): Xem (cán bộ: mọi phiếu; nông hộ: phiếu của mình), Lập phiếu (`create`), **Phê duyệt / Từ chối** (`approve`); ẩn nút theo `CH-BR-08`. **Phạm vi theo nông hộ không là khoá quyền** mà là luật dữ liệu theo loại tài khoản (`KHO-BR-15`)

**Nguồn nghiệp vụ:** `VTCP-US-01…03`, `VTCP-AC-01.1…12`, `02.1…5`, `03.1…9`, `VTCP-BR-01…05`, `VTCP-TB-01…04`; `KHO-BR-15`, `CH-BR-13`, `CH-BR-14`, `NKDB-AC-04.1…4` (tệp 58 gửi yêu cầu từ nhật ký). Giả định áp: `P3-Q13`, `Q15`, `Q27`…`Q30`.

---

## Danh sách phiếu yêu cầu cấp phát (`/nong-nghiep/material-requisitions`)

### Sơ đồ bố cục

Theo C1 ([52](./52-nong-nghiep-pha2-khung-menu-khuon-chung.md)): sáu vùng, một `DataGrid fill`, không dải tổng, không chế độ xem, không cột chọn. Khác C1:

```text
- khối danh sách = core-data-grid fill
  - Toolbar placement="attached"
    - nhóm trái: ô tìm (số phiếu hoặc tên nông hộ) · nút "Bộ lọc" + chip
        (+ chip chỉ đọc "Chỉ dữ liệu của nông hộ tôi" khi tài khoản liên kết nông hộ — C8; không đếm vào nút Bộ lọc)
    - nhóm phải: vạch ngăn · Button primary "Thêm phiếu yêu cầu" icon `add` → /new (mở hộp trên danh sách)
  - cột: Số phiếu yêu cầu (ghim trái, liên kết → /:id mở hộp xem; sắp xếp) · Nông hộ (không vẽ với tài khoản liên kết) · Số dòng (căn phải)
         · Ngày yêu cầu (sắp xếp, mặc định GIẢM DẦN) · Trạng thái (core-tag, CT9 của 61) · cột hành động
  - cột hành động (C1: tối đa hai nút chỉ-icon ghost, chỉ khi có quyền Phê duyệt VÀ phiếu Chờ phê duyệt):
      `employee-approvals` "Phê duyệt…" · `employee-rejections` "Từ chối…"   — không vẽ cho phiếu đã xử lý; Nông hộ không có cột này
  - Pagination — DataGrid ghép
```

- **Bộ lọc** (`VTCP-AC-02.1…02.3`): **Ngày yêu cầu** (một `FormField` có `core-date-range-picker`, C4), **Nông hộ** (`Combobox` `searchMode="server"`, `clearable`; **không vẽ** với tài khoản liên kết — C8), **Trạng thái** (chọn nhiều: Chờ phê duyệt · Đã phê duyệt · Từ chối). Tìm khớp một phần số phiếu hay tên nông hộ, không phân biệt hoa thường và dấu.
- **Nông hộ chỉ thấy phiếu của hộ mình** (`VTCP-AC-01.7`): máy chủ lọc; giao diện thêm chip chỉ đọc, ẩn cột và ô lọc *Nông hộ*. Mở phiếu hộ khác theo địa chỉ: như không tồn tại (`VTCP-AC-01.8`, C8).
- **Cán bộ không là nông hộ** thấy phiếu mọi nông hộ của đơn vị (`VTCP-AC-02.5`).
- **Phiếu có gắn nhật ký dịch bệnh** hiện thêm trong hộp xem (không thêm cột).

### Câu chữ

Khoá `nongNghiep.materialRequisitions.*`.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề · mô tả · nhãn menu | Phiếu yêu cầu cấp phát nguyên vật liệu · Nông hộ gửi yêu cầu xin vật tư; cán bộ phê duyệt hoặc từ chối. | `nongNghiep.materialRequisitions.title` · `.description` · `menu.nong-nghiep-material-requisitions` |
| Nút chính · ô tìm | Thêm phiếu yêu cầu · Tìm theo số phiếu hoặc tên nông hộ | `nongNghiep.materialRequisitions.action.add` · `.search.label` |
| Cột | Số phiếu yêu cầu · Nông hộ · Số dòng · Ngày yêu cầu · Trạng thái | `nongNghiep.materialRequisitions.column.docNo` · `.household` · `.lineCount` · `.requestDate` · `.status` |
| Trường lọc | Ngày yêu cầu · Nông hộ · Trạng thái | `nongNghiep.materialRequisitions.filter.requestDate` · `.household` · `.status` |
| Ba trạng thái | Chờ phê duyệt · Đã phê duyệt · Từ chối | `nongNghiep.materialRequisitions.status.pending` · `.approved` · `.rejected` |
| `aria-label` · tooltip hai nút | Phê duyệt phiếu {{docNo}} · Từ chối phiếu {{docNo}} · Phê duyệt… · Từ chối… | `nongNghiep.materialRequisitions.row.approveLabel` · `.rejectLabel` · `.row.approve` · `.row.reject` |
| Rỗng — chưa có (cán bộ · nông hộ) | Chưa có phiếu yêu cầu cấp phát. · Bạn chưa gửi phiếu yêu cầu nào. Gửi yêu cầu khi cần thuốc, phân bón. | `nongNghiep.materialRequisitions.empty.title` · `.empty.householdTitle` · `.empty.householdDescription` |
| Rỗng — không có kết quả | Không có phiếu yêu cầu phù hợp. · Đổi từ khoá hoặc bộ lọc để xem lại danh sách. · Xoá tìm kiếm và bộ lọc | `nongNghiep.materialRequisitions.noResults.title` · `.noResults.description` · `.noResults.clear` |
| Lỗi tải danh sách | Không tải được danh sách phiếu yêu cầu | `nongNghiep.materialRequisitions.error.loadFailed` |
| Chip phạm vi · "không còn tồn tại" | dùng `nongNghiep.chung.phamVi.nongHoCuaToi` · `.khongTonTai` · `.veDanhSach` (51, 52, 60) | — |

### Trạng thái

- **mặc định:** `DataGrid` có dữ liệu, Pagination "a–b / N".
- **đang tải:** C1/K12 — thân lưới trống cùng chiều cao, hàng giữ chỗ sau khung trễ LW14; chip phạm vi hiện ngay; không bao giờ hiện câu "chưa có" lúc này.
- **rỗng (chưa có):** `EmptyState` `first-use`; cán bộ — câu `empty.title`, nút `primary` "Thêm phiếu yêu cầu" nếu có quyền Thêm; **nông hộ** — câu riêng của hộ, nút `primary` "Thêm phiếu yêu cầu" (hộ có `create`; **không** vẽ nút khi hồ sơ hộ Ngừng hoạt động — mục *Chế độ Nông hộ*).
- **rỗng (lọc không ra):** `no-results`, nút `secondary` "Xoá tìm kiếm và bộ lọc" — **không** gỡ chip phạm vi; không mời thêm.
- **lỗi:** `errorTemplate` + "Thử lại"; 403 đường chung.
- **kiểm tra dữ liệu:** không áp dụng ở danh sách.

### Responsive

Như K13 và C1: cột *Số phiếu* ghim trái, hành động ghim phải, còn lại cuộn ngang; dưới `$bp-md` "Thêm phiếu yêu cầu" chỉ còn icon `add` giữ tên truy cập đầy đủ. Không cột nào ẩn.

### Icon

Bảng [Icons.md](../Icons.md) §5: `add`, `employee-approvals` (Phê duyệt), `employee-rejections` (Từ chối), `paper-plane` (mục menu). Không icon riêng.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Liên kết ở ô Số phiếu mở hộp xem** (không trang chi tiết): phiếu nhỏ (ba ô một dòng). *Ai trả lời:* người dùng.
2. **Phê duyệt và Từ chối làm được từ danh sách lẫn từ hộp xem.** Muốn chỉ làm trong hộp xem thì bỏ cột hành động. *Ai trả lời:* người dùng.
3. **Câu chữ:** đã duyệt (người dùng 2026-12-04).

---

## Hộp Thêm phiếu yêu cầu (`/nong-nghiep/material-requisitions/new`)

Tuyến con **mở hộp trên danh sách** (K10): chia sẻ được, Back của trình duyệt đóng hộp, đóng hộp thì về tuyến danh sách giữ trạng thái lưới. `?diary=<id>` do màn Nhật ký ([58](./58-nong-nghiep-nhat-ky-dich-benh.md)) gọi: điền sẵn nông hộ và **gắn nhật ký** (`NKDB-AC-04.1`). Nguồn: `VTCP-US-01`, `VTCP-AC-01.1…06`, `01.11`, `01.12`, `VTCP-BR-04`, `VTCP-BR-05`.

### Sơ đồ bố cục

```text
- Dialog lg — tiêu đề "Thêm phiếu yêu cầu cấp phát"; thân là <form> (K3), khe --core-space-gap-lg
  - Alert tone="info" (chỉ khi mở từ nhật ký, ?diary) — "Phiếu gắn với nhật ký {{ngay}} · vườn {{vuon}} · mùa vụ {{muaVu}}." (chữ chỉ đọc, không ô nhập)
  - Nông hộ* — nhân viên: Combobox (mọi nông hộ Hoạt động của đơn vị — VTCP-AC-01.11); tài khoản liên kết: FormField readonly (tên hộ mình, không đổi — VTCP-AC-01.1)
  - khối dòng lặp (K5, fieldset "Danh sách nguyên vật liệu") — mỗi dòng core-grid ba ô + nút `delete`:
      - Nguyên vật liệu* — Combobox searchMode="server"; chỉ mặt hàng Hoạt động thuộc BỐN danh mục trồng trọt (VTCP-AC-01.2); loại bỏ mặt hàng đã chọn ở dòng khác (mỗi NVL một dòng — VTCP-BR-05, K5)
      - Số lượng* — coreInput inputmode decimal, > 0
      - Đơn vị tính* — select[coreInput] đơn vị được phép của mặt hàng, chọn sẵn đơn vị gốc; disabled tới khi chọn mặt hàng
    dưới khối: Button secondary `add` "Thêm dòng" (focus vào ô đầu dòng mới); 0 dòng: chữ phụ "Chưa có dòng nào."
  - chân dồn phải: [Huỷ] (secondary) · [Gửi yêu cầu] (primary, ngoài cùng phải; type="submit")
```

- **Ngày yêu cầu** không là ô: tự là ngày gửi (`VTCP-AC-01.3`), hiện ở lưới và hộp xem.
- **Gửi** (`VTCP-AC-01.3`): kiểm đủ ô, **ít nhất một dòng** (`VTCP-AC-01.4`, `KHO-TB-01` — lỗi ở đầu khối dòng), số lượng > 0 (`VTCP-AC-01.5`, lỗi dưới ô **của dòng**). Phiếu ở **Chờ phê duyệt**; sau đó **chỉ xem**, không sửa, không xoá (`VTCP-AC-01.9`, `P3-Q30`) — hộp nói rõ ở chữ phụ dưới tiêu đề: "Gửi xong không sửa được; bị từ chối thì gửi phiếu mới."
- **Hai dòng cùng NVL** (`VTCP-AC-01.6`, `VTCP-TB-03`): giao diện ngăn bằng cách loại giá trị đã chọn; nếu máy chủ vẫn báo lỗi thì dưới ô NVL của dòng.
- **Đóng:** `Esc` và [Huỷ]; bấm nền không đóng; **đã nhập dở** thì hộp xác nhận bỏ thay đổi `chung.roiBieuMau.*` (`VTCP-AC-01.12`, `CH-TB-08`). Đang gửi: [Gửi yêu cầu] `loading`, [Huỷ] `disabled`, `loadingBlocksClose`; bấm lặp chỉ gửi một lần.
- **Gửi xong:** hộp đóng, toast `success` nêu số phiếu, danh sách tải lại về trang 1; từ nhật ký: về màn Nhật ký, trạng thái nhật ký thành **Chờ phê duyệt** (58). Focus về nút "Thêm phiếu yêu cầu".
- **Nông hộ Ngừng hoạt động** (`NH-AC-05.10`): không vẽ nút lẫn tuyến mở được; địa chỉ mở thẳng → đường 403 chung.
- **Đã có phiếu chờ duyệt gắn cùng nhật ký** (`NKDB-AC-04.4`): máy chủ từ chối; hộp thông báo `warning` (C6) "Nhật ký này đã có yêu cầu cấp phát chờ duyệt."

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề hộp · chữ phụ | Thêm phiếu yêu cầu cấp phát · Gửi xong không sửa được; bị từ chối thì gửi phiếu mới. | `nongNghiep.materialRequisitions.form.title` · `.form.hint.immutable` |
| Dải gắn nhật ký | Phiếu gắn với nhật ký {{date}} · vườn {{plot}} · mùa vụ {{season}}. | `nongNghiep.materialRequisitions.form.diaryNotice` |
| Nhãn ô | Nông hộ · Nguyên vật liệu · Số lượng · Đơn vị tính | `nongNghiep.materialRequisitions.form.field.household` · `.line.item` · `.line.quantity` · `.line.unit` |
| Tên khối dòng · nút thêm · chưa có dòng | Danh sách nguyên vật liệu · Thêm dòng · Chưa có dòng nào. | `nongNghiep.materialRequisitions.form.lines` · `nongNghiep.chung.dongLap.them` · `.trong` |
| Nút gửi | Gửi yêu cầu | `nongNghiep.materialRequisitions.form.submit` |
| Lỗi không có dòng · số lượng · trùng NVL | Phiếu cần ít nhất một nguyên vật liệu. · Số lượng phải lớn hơn 0. · Mỗi nguyên vật liệu chỉ một dòng; hãy gộp lại. | `nongNghiep.materialRequisitions.validation.noLines` · `.validation.quantity` · `.validation.duplicateItem` |
| Toast gửi xong | Đã gửi phiếu yêu cầu {{docNo}}. Phiếu đang chờ phê duyệt. | `nongNghiep.materialRequisitions.toast.created` |
| Hộp: nhật ký đã có yêu cầu chờ duyệt | Nhật ký này đã có yêu cầu cấp phát chờ duyệt. | `nongNghiep.materialRequisitions.error.requisitionPending` |
| Lỗi nông hộ không hợp lệ | Vui lòng chọn nông hộ của đơn vị. | `nongNghiep.materialRequisitions.validation.householdInvalid` |

### Trạng thái

- **mặc định:** hộp theo mục trên; dòng đầu trống; tài khoản liên kết: ô Nông hộ đã điền.
- **đang tải:** khi có `?diary`: hộp mở ngay, các ô điền sẵn giữ chỗ bằng `Skeleton` tới khi đọc xong nhật ký; [Gửi yêu cầu] `disabled`. Không `?diary`: không trạng thái tải.
- **rỗng:** không áp dụng (hộp form); khối dòng 0 dòng có chữ phụ riêng.
- **lỗi:** đọc nhật ký hỏng — `Alert` `danger` trong hộp kèm "Thử lại"; nhật ký của hộ khác hay đã xoá — hộp thay bằng `EmptyState` `error` "Bản ghi không còn tồn tại" (C8). Mất kết nối khi gửi — C9 (hộp ở lại, "Không xác nhận được kết quả", nút "Tải lại"; không tự gửi lại).
- **kiểm tra dữ liệu:** lỗi dưới ô (icon cộng chữ) khi rời và khi bấm Gửi; focus ô lỗi đầu; lỗi dòng chỉ dưới ô của dòng đó; lỗi máy chủ mất khi sửa ô đó.
- **đang gửi:** như trên.

### Responsive

Hộp `lg` hẹp hơn khung nhìn thì rộng bằng khung nhìn trừ hai lề `--core-layout-gutter-md`; dưới `$bp-md` ba ô của một dòng xếp dọc, chân giữ hai nút. **Nông hộ dùng điện thoại nhiều** (suy diễn, như [60](./60-nong-nghiep-man-nong-ho-pha2.md)): hộp là một cột, ô nhập đủ cỡ chạm, không dữ liệu nào ẩn.

### Icon

Bảng [Icons.md](../Icons.md) §5: `add`, `delete`. Không icon riêng.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Phiếu không có ô Vườn, Mùa vụ, Ghi chú** (nghiệp vụ `VTCP` chỉ nông hộ, ngày, dòng; nhật ký tuỳ chọn). Vườn và mùa vụ chỉ **hiện** khi gắn nhật ký. Muốn nông hộ ghi chú lý do xin thì thêm ô Ghi chú. *Ai trả lời:* `ba-analyst`.
2. **Sửa/xoá phiếu đã gửi: không** (`P3-Q30`). *Ai trả lời:* người dùng.
3. **Số phiếu yêu cầu chưa có tiền tố trong bốn loại của cấu hình kho** (`P3-Q15`): hộp không hiện số; số hiện sau khi gửi. *Ai trả lời:* `ba-analyst`.

---

## Hộp xem, Phê duyệt và Từ chối (`/nong-nghiep/material-requisitions/:id`)

Tuyến `:id` mở **hộp xem** trên danh sách (K8). Nguồn: `VTCP-US-02`, `VTCP-US-03`, `VTCP-AC-01.8…10`, `03.1…9`, `VTCP-BR-01…03`, `VTCP-TB-01`, `02`.

### Sơ đồ bố cục

```text
- Dialog lg — tiêu đề "Phiếu yêu cầu {{docNo}}"; initialFocus="container"
  - core-tag trạng thái (CT9) cạnh tiêu đề
  - Descriptions columns="2":
      Số phiếu · Nông hộ (không vẽ cho tài khoản liên kết — đã biết là hộ mình) · Ngày yêu cầu · Trạng thái (core-tag)
      · Nhật ký dịch bệnh liên kết (liên kết "Nhật ký {{ngay}}", chỉ khi có và người xem có quyền Xem nhật ký)
      · Người xử lý · Ngày xử lý (chỉ khi Đã phê duyệt / Từ chối)
      · Lý do từ chối (full, multiline; chỉ khi Từ chối — nông hộ thấy, VTCP-AC-01.10)
      · Phiếu xuất cấp phát (liên kết "Xem phiếu xuất {{docNo}}", chỉ khi Đã phê duyệt và người xem có quyền Xem phiếu xuất)
  - khối "Danh sách nguyên vật liệu" — <table> thật cùng lớp coreTable, <caption> ẩn: Nguyên vật liệu · Số lượng (căn phải) · Đơn vị tính
  - nhóm "Thông tin hệ thống" — Ngày tạo · Người tạo (K8)
  - chân dồn phải: [Đóng] (secondary) · [Từ chối…] (secondary, icon `employee-rejections`) · [Phê duyệt…] (primary, icon `employee-approvals`)
      — hai nút sau CHỈ khi có quyền Phê duyệt VÀ phiếu Chờ phê duyệt (VTCP-AC-03.1, 03.2, 03.6)
```

- **Phê duyệt…** → hộp xác nhận `DialogService.confirm` mức `ask` (C6): tiêu đề "Phê duyệt phiếu {{docNo}} của {{household}}?", mô tả "Hệ thống tạo phiếu xuất cấp phát ở trạng thái Khởi tạo; kho chưa bị trừ cho tới khi thủ kho ghi sổ phiếu xuất." (`VTCP-AC-03.3`, `VTCP-BR-03`). Thành công: hộp đóng, toast nêu số phiếu xuất vừa sinh, danh sách tải lại, hộp xem mở lại ở **Đã phê duyệt** với liên kết tới phiếu xuất; focus về tiêu đề hộp. **Không đổi số lượng khi duyệt** (`VTCP-AC-03.8`, `P3-Q30`): muốn đổi thì từ chối để hộ gửi phiếu mới.
- **Từ chối…** → **hộp nhập lý do** (C6): `Dialog` `sm`, `<form>`, `textarea[coreInput]` **bắt buộc** `maxlength` 500 (khởi điểm, `P2` *Cần chốt chung* 7) kèm bộ đếm; chân [Huỷ] rồi [Từ chối] (`type="submit"`; **tên nút là chính hành động**); lỗi trống `nongNghiep.chung.validation.required` (`VTCP-TB-01`, `VTCP-AC-03.4`). Thành công: phiếu **Từ chối**, **không** sinh phiếu xuất (`VTCP-AC-03.5`), lý do hiện ở hộp xem.
- **Phiếu đã xử lý bởi người khác / hai người cùng duyệt** (`VTCP-AC-03.7`, `VTCP-TB-02`): máy chủ trả mã `ALREADY_PROCESSED`; hộp thông báo `warning` nêu trạng thái và người xử lý, hộp xem tải lại và **mất** hai nút (C6, C9).
- **Phiếu đã phê duyệt mà phiếu xuất bị xoá** (`VTCP-AC-03.9`): phiếu yêu cầu **giữ Đã phê duyệt**; liên kết "Xem phiếu xuất" không còn; không tự mở lại.
- **Nông hộ xem phiếu của mình** (`VTCP-AC-01.9`, `01.10`): chỉ đọc; chân chỉ [Đóng]; thấy trạng thái, và lý do nếu từ chối.
- **Accessibility:** như K8 — `role="dialog"`, tên là tiêu đề, focus vào chính hộp; Tab: liên kết nhật ký → liên kết phiếu xuất → [Đóng] → [Từ chối…] → [Phê duyệt…]; `Esc` và [Đóng] đóng; bấm nền không đóng; focus về liên kết số phiếu đã mở.

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề hộp xem | Phiếu yêu cầu {{docNo}} | `nongNghiep.materialRequisitions.detail.title` |
| Nhãn mục | Số phiếu · Nông hộ · Ngày yêu cầu · Trạng thái · Nhật ký dịch bệnh · Người xử lý · Ngày xử lý · Lý do từ chối · Phiếu xuất cấp phát | `nongNghiep.materialRequisitions.detail.docNo` · `.household` · `.requestDate` · `.status` · `.diary` · `.handledBy` · `.handledAt` · `.rejectReason` · `.issueDoc` |
| Liên kết nhật ký · phiếu xuất | Nhật ký {{date}} · Xem phiếu xuất {{docNo}} | `nongNghiep.materialRequisitions.detail.diaryLink` · `.detail.issueLink` |
| Tiêu đề bảng dòng · cột | Danh sách nguyên vật liệu · Nguyên vật liệu · Số lượng · Đơn vị tính | `nongNghiep.materialRequisitions.detail.lines` · `.line.item` · `.line.quantity` · `.line.unit` |
| Hộp phê duyệt — tiêu đề · mô tả · nút | Phê duyệt phiếu {{docNo}} của {{household}}? · Hệ thống tạo phiếu xuất cấp phát ở trạng thái Khởi tạo; kho chưa bị trừ cho tới khi thủ kho ghi sổ phiếu xuất. · Phê duyệt | `nongNghiep.materialRequisitions.approve.title` · `.approve.message` · `.approve.confirm` |
| Hộp từ chối — tiêu đề · nhãn · nút | Từ chối phiếu {{docNo}} · Lý do từ chối · Từ chối | `nongNghiep.materialRequisitions.reject.title` · `.reject.reason` · `.reject.confirm` |
| Nút chân | Phê duyệt… · Từ chối… | `nongNghiep.materialRequisitions.detail.action.approve` · `.action.reject` |
| Toast phê duyệt · từ chối | Đã phê duyệt phiếu {{docNo}}; đã tạo phiếu xuất {{issueNo}}. · Đã từ chối phiếu {{docNo}}. | `nongNghiep.materialRequisitions.toast.approved` · `.toast.rejected` |
| Hộp phiếu đã xử lý | Phiếu này đã được {{user}} xử lý: {{status}}. | `nongNghiep.materialRequisitions.error.alreadyProcessed` |
| Phiếu không còn tồn tại | dùng `nongNghiep.chung.phamVi.khongTonTai` · `.veDanhSach` | — |

### Trạng thái

- **mặc định:** hộp theo sơ đồ; hai nút duyệt chỉ khi có quyền và Chờ phê duyệt.
- **đang tải:** nút của dòng (liên kết số phiếu) `loading` trước khi hộp mở (K8); không trạng thái tải trong hộp.
- **rỗng:** một giá trị trống là "—"; bảng dòng 0 dòng (không xảy ra với phiếu hợp lệ) hiện "Không có dữ liệu".
- **lỗi:** phiếu đã xoá hay của hộ khác — hộp **không mở**, `EmptyState` `error` "Bản ghi không còn tồn tại" kèm "Về danh sách" (C8); lỗi duyệt — hộp thông báo `warning`; mất kết nối khi duyệt — C9.
- **kiểm tra dữ liệu:** chỉ ở hộp lý do từ chối (trống → lỗi dưới ô, focus lại ô).
- **đang gửi:** nút hành động `loading`, [Huỷ] `disabled`.

### Responsive

Như K8, K13: hộp `lg` hẹp thì rộng bằng khung nhìn trừ hai lề `--core-layout-gutter-md`; `Descriptions` về một cột; bảng dòng cuộn ngang trong khung; chân giữ ba nút, [Từ chối…] và [Phê duyệt…] chỉ còn icon khi quá hẹp (giữ tên truy cập đầy đủ).

### Icon

Bảng [Icons.md](../Icons.md) §5: `employee-approvals`, `employee-rejections`, `document` (liên kết phụ). Không icon riêng.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Tên nút "Từ chối…" và "Phê duyệt…"** là chữ nguồn (`VTCP-AC-03.1`); dùng "…" vì mở hộp xin thêm. *Ai trả lời:* người dùng.
2. **Hộp lý do từ chối 500 ký tự** (khởi điểm); `ba-analyst` chốt độ dài (cùng điểm 7 của tệp 52). *Ai trả lời:* `ba-analyst`.
3. **Ai được duyệt** (`P3-Q28`): quyền riêng `approve`; có buộc người duyệt ≠ người lập hay không — không vẽ khác đi. *Ai trả lời:* người dùng.

---

## Chế độ tài khoản Nông hộ ở Pha 3

**Không dựng màn mới.** Tài khoản liên kết một hồ sơ nông hộ ([51](./51-nong-nghiep-ho-so-nong-ho-cua-toi.md), [60](./60-nong-nghiep-man-nong-ho-pha2.md); `CH-BR-13`) ở Pha 3 có **một việc**: **gửi và theo dõi phiếu yêu cầu cấp phát của mình**. Đây là **chế độ** của ba hộp ở trên cộng phạm vi dữ liệu hẹp (C8); phần còn lại của Pha 3 (cấu hình, kho, tồn đầu kỳ, nhập, xuất, điều chuyển, kiểm kê) là **việc của cán bộ kho**, vai trò gợi ý *Nông hộ* không có Xem nên **không thấy mục menu** ([61](./61-nong-nghiep-pha3-khung-menu-khuon-chung-tu-kho.md) CT10).

| Mục menu | Tài khoản Nông hộ | Phạm vi |
| --- | --- | --- |
| Cấu hình kho, Quản lý kho, Tồn kho đầu kỳ, Phiếu nhập, Phiếu xuất, Điều chuyển, Kiểm kê | **Không thấy** (vai trò gợi ý không cho Xem) — địa chỉ bị chặn (`CH-BR-08`) | — |
| Phiếu yêu cầu cấp phát nguyên vật liệu | **Xem, Thêm phiếu** | Chỉ phiếu **của hộ mình** (`VTCP-AC-01.7`, `KHO-BR-15`) |

Nhóm *Quản lý kho vật tư* với một mục duy nhất: nhãn nhóm vẫn là tên đó — *Cần chốt* 1.

**Ô nào sửa được:**

| Màn · hộp | Sửa được | Cố định | Không vẽ |
| --- | --- | --- | --- |
| Hộp **Thêm phiếu yêu cầu** | Dòng NVL: Nguyên vật liệu · Số lượng · Đơn vị tính | **Nông hộ** (hộ mình, `readonly`); nhật ký gắn (chữ, khi mở từ nhật ký) | — |
| Hộp **xem phiếu** | Không có ô nhập | Mọi mục (chữ) | [Phê duyệt…], [Từ chối…] (không có quyền `approve`); mục *Nông hộ* |
| **Danh sách** | Ô tìm, bộ lọc Ngày yêu cầu, Trạng thái | Chip "Chỉ dữ liệu của nông hộ tôi" | Cột và ô lọc *Nông hộ*; cột hành động |

- **Hộ Ngừng hoạt động** (`NH-AC-05.10`): `Alert` `warning` đầu màn (dùng lại `nongNghiep.households.mine.inactiveNotice` của tệp 51); **không vẽ** "Thêm phiếu yêu cầu"; danh sách, hộp xem vẫn đọc được.
- **Phiếu của hộ khác theo địa chỉ** (`VTCP-AC-01.8`): `EmptyState` `error` "Bản ghi không còn tồn tại" + "Về danh sách"; không nói "không có quyền".
- **Nông hộ không duyệt được phiếu của mình** (`VTCP-AC-03.2`): hai nút không vẽ.

## Mã lỗi → chỗ hiện (yêu cầu cấp phát)

Đề xuất dạng theo [61](./61-nong-nghiep-pha3-khung-menu-khuon-chung-tu-kho.md) CT11; `<TÀI_NGUYÊN>` = `MATERIAL_REQUISITION`.

| Tình huống | Mã | Chỗ hiện | Cờ |
| --- | --- | --- | --- |
| Ô trống, số lượng ≤ 0 (`CH-TB-04`) | `CORE.VALIDATION.FAILED` kèm `fieldErrors` | Dưới ô; ô của dòng gắn dòng | Có — Gửi |
| Phiếu không có dòng (`KHO-TB-01`) | `NONGNGHIEP.MATERIAL_REQUISITION.NO_LINES` | Đầu khối dòng | Có — Gửi |
| Hai dòng cùng NVL (`VTCP-TB-03`) | `NONGNGHIEP.MATERIAL_REQUISITION.DUPLICATE_ITEM` | Dưới ô NVL của dòng | Có — Gửi |
| Nông hộ không hợp lệ (`VTCP-TB-04`) | `NONGNGHIEP.MATERIAL_REQUISITION.HOUSEHOLD_INVALID` | Dưới ô Nông hộ | Có — Gửi |
| Từ chối thiếu lý do (`VTCP-TB-01`) | `CORE.VALIDATION.FAILED` trên `Reason` | Dưới ô Lý do của hộp từ chối | Có — Từ chối |
| Phiếu đã xử lý (`VTCP-TB-02`) | `NONGNGHIEP.MATERIAL_REQUISITION.ALREADY_PROCESSED` | Hộp thông báo `warning`, hộp xem tải lại | Có — Phê duyệt, Từ chối |
| Nhật ký đã có yêu cầu chờ duyệt (`NKDB-AC-04.4`) | `NONGNGHIEP.DISEASE_DIARY.REQUISITION_PENDING` (C10 của 52) | Hộp thông báo `warning` | Có — Gửi |
| Mở phiếu hộ khác, đã xoá | `NONGNGHIEP.MATERIAL_REQUISITION.NOT_FOUND` | `EmptyState` `error` + nút về danh sách | Không — lệnh đọc |
| 403, 409 | như Core | Đường chung; 409 — toast + tải lại (C9) | Không |

## Phân quyền theo nút

Đúng quyền, đúng trạng thái, đúng phạm vi ([52](./52-nong-nghiep-pha2-khung-menu-khuon-chung.md) *Phân quyền theo nút — nguyên tắc*); khoá ở mục *Quyền* của tệp menu, không chép sang đây ([`../../OWNERSHIP.md`](../../OWNERSHIP.md) §7).

| Phần tử | Hành động | Điều kiện |
| --- | --- | --- |
| Mục menu, danh sách, hộp xem | Xem | Nông hộ: chỉ phiếu của hộ mình |
| "Thêm phiếu yêu cầu", tuyến `new` | Thêm (`create`) | Hộ liên kết: hộ phải Hoạt động |
| Cột hành động, [Phê duyệt…], [Từ chối…] | **Phê duyệt** (`approve`, quyền riêng) | Phiếu **Chờ phê duyệt**; Nông hộ không có |
| Sửa, Xoá phiếu | **Không ai có** | Phiếu đã gửi chỉ xem (`P3-Q30`) |

## Ngoại lệ so với khuôn danh sách của Core

Không thêm component và không đổi khuôn sáu vùng. Hộp form và hộp xem theo K3, K8. **Không có ngoại lệ có tên.**

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: màn Module, không có seam `CORE_SCREEN_EXT`.

## Cần chốt chung của tệp

1. **Nhóm menu hiện một mục** với tài khoản Nông hộ ("Quản lý kho vật tư" chỉ có "Phiếu yêu cầu cấp phát…"): có thể gây khó hiểu. Đề xuất: giữ nguyên (nhóm theo nguồn). *Ai trả lời:* người dùng.
2. **Tuyến `new` và `:id` mở hộp** thay vì trang: hai tuyến con trên danh sách (như K10). *Ai trả lời:* `frontend-expert` báo khi dựng.
3. **Câu chữ:** đã duyệt (người dùng 2026-12-04).
