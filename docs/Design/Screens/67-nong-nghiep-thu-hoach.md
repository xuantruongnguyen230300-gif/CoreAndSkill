---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green — Thu hoạch (bản đầu chỉ xem: hai chế độ, hộp xem) — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28, Pha 4 của module `nong-nghiep`. Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; bảng dưới khai phần đã mở source ra so (2026-12-03), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). **Ngoài câu chữ (người dùng duyệt 2026-12-04), người dùng chưa duyệt gì**; mặc định là của `design-expert` theo lời giao "không dừng hỏi". **Bản đầu chỉ xem**: nguồn VNPT Green **không có nút tạo và không có form ghi nhận** ở màn này, ai ghi sản lượng chưa rõ (`P4-Q07`, `TH-BR` "không điền thêm luật cho đủ khuôn"); màn là **danh sách tổng hợp** lần thu hoạch của mùa vụ để cán bộ thu mua biết còn bao nhiêu để thu, và để phiếu thu mua chọn *Lần thu hoạch* ([68](./68-nong-nghiep-phieu-thu-mua.md)). Spec **không bịa form**: khi `ba-analyst` chốt ai ghi, thêm màn ghi vào tệp này.

| Có thật hôm nay (đối chiếu 2026-12-03) | Sẽ thành / chưa khớp |
| --- | --- |
| Thu hoạch chỉ xem: một tuyến danh sách, hộp xem: `src/FE/src/app/modules/nong-nghiep/harvests/harvests.routes.ts` — `import('./pages/harvest-list/harvest-list.page')`; `src/FE/src/app/modules/nong-nghiep/harvests/components/harvest-view-dialog/harvest-view-dialog.component.ts` — `selector: 'app-harvest-view-dialog'` | Hai chế độ xem, cột, mục hộp xem, câu chữ: chưa đối chiếu từng câu |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp; bảng trên chỉ phủ phần đã mở.

Khuôn chung và khung menu ở [66-nong-nghiep-pha4-khung-menu-ke-hoach-thu-mua.md](./66-nong-nghiep-pha4-khung-menu-ke-hoach-thu-mua.md) (P1 hai chế độ xem, P2 tông nhãn, P3 phạm vi nhóm so với nông hộ); khuôn Pha 2 ở [52](./52-nong-nghiep-pha2-khung-menu-khuon-chung.md) (C1, C4, C8).

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); nhóm *Thu mua, thu hoạch*, mục *Thu hoạch*
> **Quyền:** mục *Quyền* của [`thu-hoach`](../../../spec/nong-nghiep/thu-hoach/business-rules.md): **Xem** là quyền duy nhất có tác dụng ở bản đầu; `create`, `update`, `delete` có trong danh sách quyền nhưng **chưa có giao diện** nào dùng; ẩn nút theo `CH-BR-08`

**Nguồn nghiệp vụ:** `TH-US-01`, `TH-US-02`, `TH-AC-01.1…6`, `TH-AC-02.1…3`, `TH-BR-01…05`. Giả định áp: `P4-Q07`, `Q08`, `Q09`.

---

## Danh sách thu hoạch (`/nong-nghiep/harvests`)

### Sơ đồ bố cục

Theo C1 (52) và P1 (66): `Segmented` hai chế độ **trên** khối danh sách rồi `DataGrid fill`. Không cột chọn, không dải tổng, không nút Thêm.

```text
- Khung ứng dụng
  - main — màn danh sách lấp đúng chiều cao nên main không cuộn
    - trang — [coreFill]; khe giữa các khối --core-space-section-sm
      - PageHeader — tiêu đề "Thu hoạch" + mô tả một dòng; KHÔNG đường dẫn, KHÔNG nút
      - dải chế độ xem — Segmented "Chế độ xem": "Thu hoạch theo kế hoạch" · "Thu hoạch khác" (không số đếm; nguồn không có)
      - khối danh sách = core-data-grid fill
        - Toolbar placement="attached"
          - nhóm trái: ô tìm (tên mùa vụ — TH-AC-01.1) · nút "Bộ lọc" + chip
              (+ chip chỉ đọc "Chỉ dữ liệu của nhóm sản xuất tôi" cho tài khoản Nông hộ — P3)
          - nhóm phải: KHÔNG nút (bản đầu chỉ xem)
        - cột (chế độ THEO KẾ HOẠCH): Lần thu hoạch (ghim trái, sắp xếp) · Mùa vụ · Ngày bắt đầu (sắp xếp, mặc định GIẢM DẦN) · Ngày kết thúc · Tổng nông hộ · Số lần thu hoạch · Sản lượng thu hoạch (kg) · Trạng thái · cột hành động
        - cột (chế độ KHÁC): Nhóm sản xuất (ghim trái; không vẽ với Nông hộ) · Mùa vụ · Ngày bắt đầu · Ngày kết thúc · Tổng nông hộ · Số lần thu hoạch · Sản lượng thu hoạch (kg) · Trạng thái · cột hành động
        - cột hành động — MỘT nút chỉ-icon `ghost` `show` "Xem chi tiết" (mở hộp xem)
        - Pagination — DataGrid ghép
```

- **Hai chế độ** có bộ cột khác nhau (`TH-AC-02.1a`, `TH-AC-02.1b`): *theo kế hoạch* có **Lần thu hoạch** thay cho **Nhóm sản xuất, Mùa vụ** — ở chế độ này vẫn hiện cột *Mùa vụ* để biết lần thuộc mùa vụ nào (nguồn gộp lần vào mùa vụ qua bộ lọc); spec giữ cột *Mùa vụ* ở cả hai chế độ vì thiếu nó dòng không định danh được — *Cần chốt* 1.
- **Số đo:** *Tổng nông hộ* là số nguyên; *Sản lượng thu hoạch* `coreUnit` kg, căn phải; ô trống "—".
- **Bộ lọc** (`TH-AC-01.1…03`): **Từ ngày – Đến ngày** (một `FormField` có `core-date-range-picker`, C4; khớp khi khoảng của dòng **giao** khoảng lọc — `P4-Q08`), **Mùa vụ** (`Combobox`), **Nhóm sản xuất** (`Combobox`, không vẽ với Nông hộ — P3), **Trạng thái** (chọn nhiều: Chưa diễn ra · Đang tiến hành · Hoàn thành). Ô tìm theo tên mùa vụ.
- **Nút `show`** (`Thao tác` của nguồn — nội dung hộp chưa thấy): mở **hộp xem** (mục dưới). Dòng không có nút sửa, xoá.
- **Nông hộ cùng nhóm** (`TH-BR-05`): thấy các lần thu hoạch **cấp nhóm** của nhóm mình (nếu vai trò có `read`); trong hộp xem chỉ **dòng của hộ mình**.
- Đổi chế độ: về trang 1, giữ từ khoá và bộ lọc chung (P1); chế độ trên URL `mode=plan|other`.

### Câu chữ

Khoá `nongNghiep.harvests.*`.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề · mô tả · nhãn menu | Thu hoạch · Các lần thu hoạch của mùa vụ: số nông hộ tham gia và sản lượng, làm căn cứ thu mua. | `nongNghiep.harvests.title` · `.description` · `menu.nong-nghiep-harvests` |
| Hai chế độ | Thu hoạch theo kế hoạch · Thu hoạch khác | `nongNghiep.harvests.mode.plan` · `.mode.other` |
| Ô tìm | Tìm theo tên mùa vụ | `nongNghiep.harvests.search.label` |
| Cột | Lần thu hoạch · Nhóm sản xuất · Mùa vụ · Ngày bắt đầu · Ngày kết thúc · Tổng nông hộ · Số lần thu hoạch · Sản lượng thu hoạch (kg) · Trạng thái | `nongNghiep.harvests.column.round` · `.group` · `.season` · `.startDate` · `.endDate` · `.householdCount` · `.roundCount` · `.yield` · `.status` |
| Trường lọc | Thời gian · Mùa vụ · Nhóm sản xuất · Trạng thái | `nongNghiep.chung.khoangNgay.nhan` · `nongNghiep.harvests.filter.season` · `.group` · `.status` |
| Ba trạng thái | Chưa diễn ra · Đang tiến hành · Hoàn thành | `nongNghiep.harvests.status.upcoming` · `.status.inProgress` · `.status.done` |
| `aria-label` nút xem | Xem chi tiết thu hoạch {{name}} | `nongNghiep.harvests.row.viewLabel` |
| Rỗng — chưa có | Chưa có lần thu hoạch nào. · Dữ liệu thu hoạch sẽ hiện ở đây khi được ghi nhận. | `nongNghiep.harvests.empty.title` · `.empty.description` |
| Rỗng — chưa có, riêng nông hộ | Nhóm của bạn chưa có lần thu hoạch nào. | `nongNghiep.harvests.empty.householdTitle` |
| Rỗng — không có kết quả | Không có lần thu hoạch phù hợp. · Đổi từ khoá hoặc bộ lọc để xem lại danh sách. · Xoá tìm kiếm và bộ lọc | `nongNghiep.harvests.noResults.title` · `.noResults.description` · `.noResults.clear` |
| Lỗi tải danh sách | Không tải được danh sách thu hoạch | `nongNghiep.harvests.error.loadFailed` |
| Nhãn nhóm `Segmented` · chip phạm vi | dùng `nongNghiep.chung.cheDoXem.nhom` · `.phamVi.nhomCuaToi` (66) | — |

### Trạng thái

- **mặc định:** `DataGrid` có dữ liệu theo chế độ đang chọn, Pagination "a–b / N".
- **đang tải:** K12 — thân lưới trống cùng chiều cao, hàng giữ chỗ sau khung trễ LW14; đổi chế độ thì giữ khung, thân lưới đang tải; `Segmented` vẫn dùng được.
- **rỗng (chưa có):** `EmptyState` `first-use` **không nút** (không có thao tác tạo ở bản đầu) — câu giải thích chỗ dữ liệu sẽ đến từ đâu; nông hộ — câu riêng.
- **rỗng (lọc không ra):** `no-results`, nút `secondary` "Xoá tìm kiếm và bộ lọc" (`TH-AC-01.4`) — không gỡ chip phạm vi.
- **lỗi:** `errorTemplate` + "Thử lại"; 403 đường chung (`TH-AC-01.6`: không có `read` thì địa chỉ bị chặn).
- **kiểm tra dữ liệu:** không áp dụng — màn không có form (`TH-AC-02.2`, `02.3` chưa có giao diện để áp).

### Responsive

Như K13 và C1: Toolbar tự gộp; `Segmented` hai mục giữ một hàng ở mọi khổ (dưới `$bp-md` nhãn xuống dòng trong mục, không cắt); cột *Lần thu hoạch*/*Nhóm sản xuất* ghim trái, hành động ghim phải, còn lại cuộn ngang — không cột nào ẩn.

### Icon

Bảng [Icons.md](../Icons.md) §5: `show`, `search`, `filter`, `clear-filter`, `product` (menu). Không icon riêng.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Cột *Mùa vụ* ở cả hai chế độ** (nguồn chế độ *theo kế hoạch* thay Nhóm, Mùa vụ bằng Lần thu hoạch). *Ai trả lời:* `ba-analyst`.
2. **Bản đầu chỉ xem** (`P4-Q07`): ai ghi sản lượng, nhập theo hộ hay theo vườn, web hay ứng dụng — chưa biết, nên **không form**. *Ai trả lời:* `ba-analyst`, người dùng.
3. **Câu chữ:** đã duyệt (người dùng 2026-12-04).

---

## Hộp xem lần thu hoạch

Mở từ nút `show` (K8). Màn đọc **một** bản ghi bằng endpoint chi tiết (card hợp đồng của `backend-expert`); trong lúc chờ, nút `show` của dòng `loading`; bản ghi đã xoá hay ngoài phạm vi thì **không mở**, lỗi đi đường chung và danh sách tải lại (`CH-TB-11`). Nội dung hộp **suy diễn** từ cột của danh sách và `TH-BR` (nguồn chưa cho thấy hộp — *Cần chốt* 1).

### Sơ đồ bố cục

```text
- Dialog lg — tiêu đề "Chi tiết thu hoạch"; initialFocus="container"
  - Descriptions columns="2":
      Lần thu hoạch (chỉ chế độ theo kế hoạch) · Nhóm sản xuất (không vẽ với Nông hộ) · Mùa vụ · Loại (Theo kế hoạch · Khác)
      · Ngày bắt đầu · Ngày kết thúc · Tổng nông hộ · Số lần thu hoạch · Sản lượng thu hoạch (kg) · Trạng thái (core-tag, P2)
  - khối "Sản lượng theo nông hộ" — <table> thật cùng lớp coreTable, <caption> ẩn: Nông hộ · Sản lượng (kg, căn phải)
      · tài khoản liên kết nông hộ: CHỈ MỘT DÒNG — của hộ mình (TH-BR-05)
      · 0 dòng: "Không có dữ liệu"
  - chân dồn phải: [Đóng] (secondary, chung.dong) — KHÔNG [Sửa…] (bản đầu không có Sửa)
```

- Giá trị trống là "—", không `null`, `0` trần (K8); sản lượng thật bằng 0 hiện 0.
- **Accessibility:** `role="dialog"`, tên là tiêu đề, focus vào chính hộp (`tabindex="-1"`), Tab: bảng nông hộ (nếu cuộn được) → [Đóng]; `Esc` và [Đóng] đóng, bấm nền không đóng; focus về nút `show` của dòng.

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề hộp | Chi tiết thu hoạch | `nongNghiep.harvests.detail.title` |
| Nhãn mục thêm | Loại thu hoạch · Theo kế hoạch · Khác | `nongNghiep.harvests.detail.kind` · `.kind.plan` · `.kind.other` |
| Khối theo nông hộ — tiêu đề · cột | Sản lượng theo nông hộ · Nông hộ · Sản lượng (kg) | `nongNghiep.harvests.detail.byHousehold` · `.byHousehold.household` · `.byHousehold.yield` |
| Các nhãn mục còn lại | dùng `nongNghiep.harvests.column.*` (không khoá nhãn thứ hai) | — |

### Trạng thái

- **mặc định:** hộp theo sơ đồ.
- **đang tải:** nằm ở nút `show` (K8); không trạng thái tải trong hộp.
- **rỗng:** giá trị trống "—"; bảng nông hộ 0 dòng "Không có dữ liệu".
- **lỗi:** bản ghi không còn — hộp **không mở**; mất kết nối — toast lỗi interceptor.
- **kiểm tra dữ liệu:** không áp dụng (không ô nhập).

### Responsive

Như K8/K13: hộp `lg` hẹp thì rộng bằng khung nhìn trừ hai lề `--core-layout-gutter-md`; `Descriptions` về một cột; bảng nông hộ cuộn ngang trong khung.

### Icon

Không icon riêng — chỉ `show` của nút mở hộp ([Icons.md](../Icons.md) §5).

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Nội dung hộp là suy diễn** (nguồn không cho thấy hộp `Thao tác`); đối chiếu khi `ba-analyst` có dữ liệu thật. *Ai trả lời:* `ba-analyst`.
2. **Hộ thấy tổng sản lượng cấp nhóm** (cột *Sản lượng thu hoạch*, *Tổng nông hộ*) nhưng chỉ thấy dòng của mình trong bảng nông hộ (`TH-BR-05`). Có che số cấp nhóm với hộ không? *Ai trả lời:* người dùng.

---

## Mã lỗi → chỗ hiện

Chỉ lệnh **đọc**; bản đầu không có lệnh ghi. Mã đề xuất `NONGNGHIEP.HARVEST.NOT_FOUND` (mở bản ghi đã xoá hay ngoài phạm vi — hộp không mở, danh sách tải lại; **không** cờ `MAN_TU_HIEN_LOI`); 403 `CORE.AUTH.FORBIDDEN` đường chung; lỗi tải danh sách `errorTemplate`. Mã lỗi khi có form ghi sẽ thêm cùng form.

## Phân quyền theo nút

Chỉ **Xem**: mục menu, danh sách, nút `show`, hộp xem. Không nút Thêm, Sửa, Xoá nào được vẽ dù vai trò có khoá `create`/`update`/`delete` (chưa có giao diện — *Cần chốt* 2 mục danh sách). Khoá ở mục *Quyền* của [`thu-hoach`](../../../spec/nong-nghiep/thu-hoach/business-rules.md), không chép sang đây ([`../../OWNERSHIP.md`](../../OWNERSHIP.md) §7).

## Ngoại lệ so với khuôn danh sách của Core

Một ngoại lệ có tên — dải chế độ xem `Segmented` (ngoại lệ 1 ở [66](./66-nong-nghiep-pha4-khung-menu-ke-hoach-thu-mua.md) cuối tệp), lý do `nghiep-vu`. Không ngoại lệ khác.

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: màn Module, không có seam `CORE_SCREEN_EXT`.
