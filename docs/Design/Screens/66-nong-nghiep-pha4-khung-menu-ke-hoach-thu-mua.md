---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green (`nong-nghiep`) — khung menu Pha 4, khuôn chung thu mua – thu hoạch và Kế hoạch thu mua — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28 cho Pha 4 (thu mua và thu hoạch) của module `nong-nghiep` (nhánh `projects/manager-green/dev`, [ADR-0176](../../adr/0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md)). Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; bảng dưới khai phần đã mở source ra so (2026-12-03), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). **Ngoài câu chữ (người dùng duyệt 2026-12-04), người dùng chưa duyệt gì**: lựa chọn là mặc định đơn giản nhất của `design-expert` theo lời giao "không dừng hỏi"; chỗ cần nhìn lại ở mục *Cần chốt*. Tệp chỉ dùng token ngữ nghĩa, không nêu giá trị màu.

| Có thật hôm nay (đối chiếu 2026-12-03) | Sẽ thành / chưa khớp |
| --- | --- |
| Tuyến Pha 4 và Kế hoạch thu mua: danh sách, trang form `new` · `:id/edit`, trang xem `:id`: `src/FE/src/app/modules/nong-nghiep/nong-nghiep.routes.ts` — `path: 'procurement-plans',`; `src/FE/src/app/modules/nong-nghiep/procurement-plans/procurement-plans.routes.ts` — `import('./pages/procurement-plan-detail/procurement-plan-detail.page')`, `import('./pages/procurement-plan-form/procurement-plan-form.page')` | Khuôn P1–P3 (hai chế độ xem, tông nhãn, phạm vi), khối đợt, Chốt kế hoạch, câu chữ: chưa đối chiếu từng câu |
| Giá `0` là chưa có giá; dải thiếu đơn giá ở trang xem; Thêm rồi Chốt bị `PERIOD_PRICE_MISSING` thì sang tuyến sửa (đối chiếu 2026-12-06): `src/FE/src/app/modules/nong-nghiep/procurement-plans/state/procurement-plan-form.store.ts` — `parseDecimal(raw) === 0`; `src/FE/src/app/modules/nong-nghiep/procurement-plans/models/procurement-plan.model.ts` — `p.unitPrice === null || p.unitPrice === 0`; `src/FE/src/app/modules/nong-nghiep/procurement-plans/pages/procurement-plan-detail/procurement-plan-detail.page.html` — `showConfirm() && missingPriceCount() > 0`, `'nongNghiep.procurementPlans.form.batch.missingPrice'`; `src/FE/src/app/modules/nong-nghiep/procurement-plans/pages/procurement-plan-form/procurement-plan-form.page.ts` — `isPeriodPriceMissing(err)`, `this.toEditAfterCreate(createdId`, `{ replaceUrl: true, queryParamsHandling: 'preserve' }` | Khớp — người dùng chốt 2026-12-04, thay giả định cũ "`0` là đã có giá" (BA `P4-Q20`); tệp này không có mục *Lịch sử quyết định* nên ngày và lý do ghi ở hàng này |
| Dải thiếu đơn giá ở trang form (đối chiếu 2026-12-06): `src/FE/src/app/modules/nong-nghiep/procurement-plans/components/procurement-periods-fields/procurement-periods-fields.component.html` — `@if (!s.locked() && !s.closed() && s.missingPriceCount() > 0) {`; `src/FE/src/app/modules/nong-nghiep/procurement-plans/state/procurement-plan-form.store.ts` — `readonly locked = computed(() => this.editing()?.status === 'inProgress');` | Khớp — dải chỉ hiện khi kế hoạch Khởi tạo (form chưa khoá, chưa đóng), cho mọi người dùng, không xét quyền Chốt (khuyến nghị của phiên chính theo uỷ quyền người dùng, 2026-12-06) |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp; bảng trên chỉ phủ phần đã mở.

Tệp này là **chủ của** khung menu Pha 4 và **khuôn chung P1–P3** của bốn màn Pha 4 (hai chế độ xem, tông nhãn, phạm vi cấp nhóm so với cấp nông hộ), rồi viết màn **Kế hoạch thu mua**. Khuôn Pha 2 ([52](./52-nong-nghiep-pha2-khung-menu-khuon-chung.md), C1–C10) và khuôn danh mục Pha 1 ([44](./44-nong-nghiep-khuon-man-danh-muc.md), K1–K15) **vẫn là nền**; khuôn kho ở [61](./61-nong-nghiep-pha3-khung-menu-khuon-chung-tu-kho.md) chỉ dùng cho câu "Tự sinh khi lưu" và khối tệp.

| Tệp | Gồm |
| --- | --- |
| Tệp này | Khung menu Pha 4 · khuôn chung P1–P3 · Kế hoạch thu mua (danh sách, trang form có khối đợt, trang xem, Chốt kế hoạch) |
| [67-nong-nghiep-thu-hoach.md](./67-nong-nghiep-thu-hoach.md) | Thu hoạch (bản đầu **chỉ xem**): hai chế độ, hộp xem |
| [68-nong-nghiep-phieu-thu-mua.md](./68-nong-nghiep-phieu-thu-mua.md) | Phiếu thu mua: danh sách hai chế độ, trang form (còn nợ nhập tay, kiểm tra chất lượng, sản phẩm phụ), trang xem, Hoàn thành |
| [69-nong-nghiep-yeu-cau-ban-hang-man-nong-ho-pha4.md](./69-nong-nghiep-yeu-cau-ban-hang-man-nong-ho-pha4.md) | Phiếu yêu cầu bán hàng (nông hộ tạo, cán bộ xác nhận) · phần việc của tài khoản Nông hộ ở Pha 4 |

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); mục menu của màn ở trạng thái đang chọn
> **Quyền:** mục *Quyền* của từng tệp menu `spec/nong-nghiep/<menu>/business-rules.md` — cơ chế ẩn nút theo `CH-BR-08` ở [`README.md`](../../../spec/nong-nghiep/README.md) §4

**Nguồn nghiệp vụ của cả bộ:** [`README.md`](../../../spec/nong-nghiep/README.md) (bản đồ menu §3), [`_chung-kho/business-rules.md`](../../../spec/nong-nghiep/_chung-kho/business-rules.md) (`KHO-BR-15`: cấp nhóm so với cấp nông hộ), và `business-rules.md` của bốn menu Pha 4: [`ke-hoach-thu-mua`](../../../spec/nong-nghiep/ke-hoach-thu-mua/business-rules.md), [`thu-hoach`](../../../spec/nong-nghiep/thu-hoach/business-rules.md), [`phieu-thu-mua`](../../../spec/nong-nghiep/phieu-thu-mua/business-rules.md), [`yeu-cau-ban-hang`](../../../spec/nong-nghiep/yeu-cau-ban-hang/business-rules.md). Chưa menu nào có `ui-spec.md`. Phần lớn luật Pha 4 là **giả định `⏳ P4-Q…`** ([`gia-dinh-pha-3-5.md`](../../../spec/nong-nghiep/_chung-kho/gia-dinh-pha-3-5.md)). Ảnh màn hệ thống VNPT Green chỉ để tham khảo bố cục, không chép thương hiệu, tên màu hay hình vẽ.

**Tên không gian dịch.** Khoá màn `nongNghiep.<tài-nguyên>.*`, đoạn tài nguyên trùng khoá quyền: `procurementPlans`, `harvests`, `purchaseOrders`, `saleRequests`. Câu giống hệt nhiều màn khai **một lần** ở `nongNghiep.chung.*` (mục *Câu chữ chung Pha 4*).

---

## Khung menu Pha 4

Bốn mục đặt vào **một nhóm mới** *Thu mua, thu hoạch* — đúng cách nguồn VNPT Green chia (đọc 27/11/2026). Đường dẫn `/nong-nghiep/<khoá-tài-nguyên>`; khoá nhãn `menu.nong-nghiep-<khoá-tài-nguyên>`. Icon từ bảng icon Core ([Icons.md](../Icons.md) §5), **không thêm icon**; hình còn gượng ghi ở *Cần chốt chung* 1. Thiếu quyền Xem thì không thấy mục, địa chỉ bị chặn (`CH-BR-08`); nhóm không còn con nhìn thấy thì không vẽ.

| Nhóm (khoá nhãn) | Mục menu | Đường dẫn | Icon | Khoá nhãn menu |
| --- | --- | --- | --- | --- |
| Thu mua, thu hoạch (`menu.nong-nghiep-procurement`) | Kế hoạch thu mua | `/nong-nghiep/procurement-plans` | `goal` | `menu.nong-nghiep-procurement-plans` |
| | Thu hoạch | `/nong-nghiep/harvests` | `product` | `menu.nong-nghiep-harvests` |
| | Phiếu thu mua | `/nong-nghiep/purchase-orders` | `money-bills` | `menu.nong-nghiep-purchase-orders` |
| | Phiếu yêu cầu bán hàng | `/nong-nghiep/sale-requests` | `tag` | `menu.nong-nghiep-sale-requests` |

Nguồn đặt **Kế hoạch thu mua ở hai menu** (*Quản lý kế hoạch* và *Thu mua thu hoạch*, cùng một màn); spec đặt **một mục** ở nhóm này (đơn giản nhất, một đường dẫn) và **không** thêm vào nhóm *Kế hoạch* của tệp 52 — *Cần chốt chung* 2.

---

## Khuôn chung Pha 4

### P1. Hai chế độ xem bằng `Segmented`

Thu hoạch ([67](./67-nong-nghiep-thu-hoach.md)) và Phiếu thu mua ([68](./68-nong-nghiep-phieu-thu-mua.md)) có hai nút nguồn **là hai chế độ xem của cùng danh sách** (đã bấm thử 27/11/2026), mỗi chế độ một bộ cột. `DataGrid` chưa có khe chế độ; theo tiền lệ **ngoại lệ 2 của tệp 52** (dải lọc nhanh Công việc) spec đặt **`Segmented` phía trên khối danh sách**:

```text
- dải chế độ xem — core-inline, đặt NGOÀI và TRÊN khối danh sách (ngoại lệ 1 ở cuối tệp)
  - Segmented label="Chế độ xem" — hai mục; mục đang chọn có số đếm khi menu khai (Phiếu thu mua: "Thu mua theo kế hoạch (n)" · "Thu mua khác (n)")
```

- **Mặc định** chế độ *theo kế hoạch*. Chế độ nằm trên URL (`mode=plan|other`); đổi chế độ về trang 1, **giữ** từ khoá và bộ lọc chung (mùa vụ, ngày, trạng thái), **bỏ** bộ lọc chỉ có ở chế độ kia (kế hoạch, đợt).
- **Số đếm** (`PTM-AC-03.5`): số phiếu **khớp bộ lọc và ô tìm hiện tại** của từng chế độ, do máy chủ tính; cập nhật khi đổi bộ lọc. Không `aria-live` (vùng báo kết quả của lưới đã đọc).
- `Segmented` là nhóm `radio` gốc ([Segmented.md](../Components/Segmented.md)); mũi tên đổi mục; tên truy cập là nhãn nhóm.
- Hai chế độ có **bộ cột khác nhau**: thân lưới đổi cột nhưng khung, Toolbar, Pagination giữ nguyên chiều cao.

### P2. Tông nhãn trạng thái — một chỗ cho cả Pha 4

Nguyên tắc như C3 (52); luôn có chữ. Mọi dòng là **mặc định chưa duyệt** — *Cần chốt chung* 3.

| Tài nguyên | Trạng thái → tông |
| --- | --- |
| Kế hoạch thu mua | Khởi tạo `info` · Đang tiến hành `success` · Hoàn thành `none` |
| Thu hoạch (lần thu hoạch) | Chưa diễn ra `info` · Đang tiến hành `success` · Hoàn thành `none` |
| Phiếu thu mua | Lưu nháp `info` · Hoàn thành `success` |
| Phiếu yêu cầu bán hàng | Chờ tiếp nhận `info` · Đã xác nhận `success` · Đã từ chối `danger` |

### P3. Phạm vi tài khoản Nông hộ ở Pha 4 — cấp nhóm so với cấp nông hộ

`KHO-BR-15`, [52](./52-nong-nghiep-pha2-khung-menu-khuon-chung.md) C8. Pha 4 là pha có **cả hai cấp**, nên chip và cột phạm vi khác nhau:

| Bản ghi | Cấp | Tài khoản Nông hộ thấy | Giao diện |
| --- | --- | --- | --- |
| Kế hoạch thu mua, đợt thu mua (kể cả đơn giá), lần thu hoạch | **Nhóm sản xuất** | Của **nhóm mình** nếu vai trò có `read`; nhóm khác không | Chip chỉ đọc **"Chỉ dữ liệu của nhóm sản xuất tôi"** (`nongNghiep.chung.phamVi.nhomCuaToi`); không vẽ cột và ô lọc *Nhóm sản xuất* (đã cố định); vẫn có cột *Mùa vụ* |
| Dòng sản lượng của từng nông hộ trong lần thu hoạch | **Nông hộ** | Chỉ **dòng của hộ mình** | Trong hộp xem Thu hoạch chỉ một dòng (67) |
| Phiếu thu mua, phiếu yêu cầu bán hàng | **Nông hộ** | Của **hộ mình**; phiếu thu mua chỉ **Hoàn thành** | Chip "Chỉ dữ liệu của nông hộ tôi" (`nongNghiep.chung.phamVi.nongHoCuaToi`, dùng lại ở 51); không vẽ cột và ô lọc *Nông hộ* |

Mở bản ghi của hộ khác hay nhóm khác theo địa chỉ: như **không tồn tại** (C8). Tài khoản **không liên kết** nông hộ (nhân viên) thấy theo vai trò. Phần việc của hộ ở Pha 4 gom ở [69](./69-nong-nghiep-yeu-cau-ban-hang-man-nong-ho-pha4.md).

---

## Danh sách kế hoạch thu mua (`/nong-nghiep/procurement-plans`)

Nguồn nghiệp vụ: `KHTM-US-03`, `KHTM-AC-03.1…3`, `KHTM-AC-01.11`, `01.14`, `01.15`. Khuôn **C1** (52): sáu vùng, một `DataGrid fill`, không dải tổng, không chế độ xem, không cột chọn; cột ghim trái là **cột tên**, lối vào chi tiết là liên kết ở ô tên.

### Sơ đồ bố cục

```text
- khối danh sách = core-data-grid fill
  - Toolbar placement="attached"
    - nhóm trái: ô tìm (tên kế hoạch, mùa vụ — KHTM-AC-03.2) · nút "Bộ lọc" + chip
        (+ chip chỉ đọc "Chỉ dữ liệu của nhóm sản xuất tôi" cho tài khoản Nông hộ — P3)
    - nhóm phải: Xuất (config.export, chỉ icon; chỉ khi có quyền Xuất) · vạch ngăn · Button primary "Thêm kế hoạch thu mua" icon `add` → /new
  - cột: Tên kế hoạch (ghim trái, liên kết → /:id; sắp xếp) · Nhóm sản xuất (không vẽ với Nông hộ) · Mùa vụ · Sản phẩm nông nghiệp · Ngày bắt đầu (sắp xếp, mặc định GIẢM DẦN) · Ngày kết thúc · Số đợt (căn phải) · Trạng thái (core-tag, P2) · cột hành động
  - cột hành động: `edit` (Khởi tạo hay Đang tiến hành — mục Trang form) · `delete` (Khởi tạo hay Đang tiến hành; Hoàn thành không vẽ); Nông hộ không có cột này
  - Pagination — DataGrid ghép
```

- **Bộ lọc** (`KHTM-AC-03.1`): **Thời gian** (khoảng ngày, C4 — kế hoạch khớp khi khoảng của nó **giao** khoảng lọc), **Nhóm sản xuất** (`Combobox`, không vẽ với Nông hộ), **Mùa vụ** (`Combobox` phụ thuộc Nhóm — C5; trước khi chọn nhóm liệt kê mọi mùa vụ), **Trạng thái** (chọn nhiều).
- **Số đợt** là cột thêm (đếm đợt của kế hoạch) để người xem thấy kế hoạch chưa có đợt; nguồn không có cột này — *Cần chốt* 2.
- **Xuất** `export` ở nhóm phải, chỉ khi có quyền; xuất đúng cái đang xem ([ListScreen.md](../Templates/ListScreen.md) §3 điều 5).
- **Nông hộ cùng nhóm** (`KHTM-AC-01.14`): thấy kế hoạch của nhóm mình, **kể cả đợt và đơn giá**; không có Thêm, Sửa, Chốt, `edit`, `delete`.

### Câu chữ

Khoá `nongNghiep.procurementPlans.*`.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề · mô tả · nhãn menu | Kế hoạch thu mua · Kế hoạch mua sản phẩm của mùa vụ theo từng đợt: sản lượng, đơn giá và người phụ trách. | `nongNghiep.procurementPlans.title` · `.description` · `menu.nong-nghiep-procurement-plans` |
| Nút chính · ô tìm | Thêm kế hoạch thu mua · Tìm theo tên kế hoạch hoặc mùa vụ | `nongNghiep.procurementPlans.action.add` · `.search.label` |
| Cột | Tên kế hoạch · Nhóm sản xuất · Mùa vụ · Sản phẩm nông nghiệp · Ngày bắt đầu · Ngày kết thúc · Số đợt · Trạng thái | `nongNghiep.procurementPlans.column.name` · `.group` · `.season` · `.product` · `.startDate` · `.endDate` · `.batchCount` · `.status` |
| Trường lọc | Thời gian · Nhóm sản xuất · Mùa vụ · Trạng thái | `nongNghiep.chung.khoangNgay.nhan` · `nongNghiep.procurementPlans.filter.group` · `.season` · `.status` |
| Ba trạng thái | Khởi tạo · Đang tiến hành · Hoàn thành | `nongNghiep.procurementPlans.status.draft` · `.status.inProgress` · `.status.done` |
| `aria-label` nút sửa · xoá | Sửa kế hoạch {{name}} · Xoá kế hoạch {{name}} | `nongNghiep.procurementPlans.row.editLabel` · `.row.deleteLabel` |
| Rỗng — chưa có · không có kết quả | Chưa có kế hoạch thu mua. · Không có kế hoạch thu mua phù hợp. | `nongNghiep.procurementPlans.empty.title` · `.noResults.title` |
| Rỗng — chưa có, riêng nông hộ | Nhóm của bạn chưa có kế hoạch thu mua. | `nongNghiep.procurementPlans.empty.householdTitle` |
| Lỗi tải danh sách | Không tải được danh sách kế hoạch thu mua | `nongNghiep.procurementPlans.error.loadFailed` |
| Chip phạm vi nhóm | Chỉ dữ liệu của nhóm sản xuất tôi | `nongNghiep.chung.phamVi.nhomCuaToi` |

Câu còn lại (nút xoá, toast, aria-label) theo K15 và C1 với {{doiTuong}} = "kế hoạch thu mua".

### Trạng thái

- **mặc định:** `DataGrid` có dữ liệu, Pagination "a–b / N".
- **đang tải:** K12 — thân lưới trống cùng chiều cao, hàng giữ chỗ sau khung trễ LW14; chip phạm vi hiện ngay.
- **rỗng (chưa có):** `EmptyState` `first-use`, nút `primary` "Thêm kế hoạch thu mua" (có quyền Thêm); nông hộ — câu riêng, không nút.
- **rỗng (lọc không ra):** `no-results`, "Xoá tìm kiếm và bộ lọc" — không gỡ chip phạm vi; không mời thêm.
- **lỗi:** `errorTemplate` + "Thử lại"; 403 đường chung.
- **kiểm tra dữ liệu:** không áp dụng ở danh sách.

### Responsive

Như K13 và C1: cột *Tên kế hoạch* ghim trái, hành động ghim phải, còn lại cuộn ngang; dưới `$bp-md` "Thêm kế hoạch thu mua" chỉ còn icon `add` giữ tên truy cập đầy đủ. Không cột nào ẩn.

### Icon

Bảng [Icons.md](../Icons.md) §5: `add`, `edit`, `delete`, `download` (Xuất), `goal` (menu). Không icon riêng.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Danh sách theo C1** (liên kết ở ô tên, không nút `show`), như phiếu Pha 3. *Ai trả lời:* người dùng, cùng điểm 8 của tệp 52.
2. **Cột "Số đợt"** thêm so với nguồn. *Ai trả lời:* người dùng.
3. **Câu chữ:** đã duyệt (người dùng 2026-12-04).

---

## Trang form Thêm / Sửa kế hoạch thu mua (`/new`, `/:id/edit`)

Nguồn nghiệp vụ: `KHTM-US-01`, `KHTM-AC-01.1…13`, `KHTM-BR-01…07`, `KHTM-TB-01…02`. Nguồn dùng hộp lớn; spec dùng **trang riêng** (K4): có khối đợt nhiều ô. `ObjectPage` `navigation="anchors"` kèm thanh chân.

### Sơ đồ bố cục

```text
- Khung ứng dụng
  - main — cuộn theo nội dung
    - PageHeader — breadcrumb "Kế hoạch thu mua / Thêm mới" · "… / {tên}"; tiêu đề "Thêm kế hoạch thu mua" · "Sửa kế hoạch thu mua"
      - [corePageMeta] — core-tag trạng thái (Khởi tạo khi thêm)
    - Alert tone="info" (chỉ khi Đang tiến hành) — "Kế hoạch đã chốt: chỉ sửa được Ghi chú." (KHTM-AC-02.1)
    - Alert tone="warning" (chỉ khi xung đột đồng thời) — C9
    - core-object-page navigation="anchors"
      - section "Thông tin chung" — core-grid hai cột; FormField có nhãn thật:
          - Nhóm sản xuất* — Combobox (nhóm Hoạt động); đổi nhóm thì xoá Mùa vụ (K7, đọc lên)
          - Mùa vụ*        — Combobox; chỉ mùa vụ của nhóm (KHTM-AC-01.1); disabled tới khi chọn nhóm
          - Tên kế hoạch thu mua* — FormField readonly "Hệ thống tự cập nhật", điền khi chọn mùa vụ (KHTM-AC-01.2, P4-Q04)
          - Căn cứ kỳ dự báo — FormField readonly, tự điền; trống thì "—"
          - Sản phẩm nông nghiệp* — FormField readonly, tự điền theo mùa vụ
          - Ngày bắt đầu* · Ngày kết thúc* — core-date-picker; kết thúc min = bắt đầu (KHTM-AC-01.4)
          - Thời gian trễ thu mua (ngày) — coreInput số nguyên ≥ 0, tuỳ chọn; hướng dẫn "Số ngày trễ cho phép của kế hoạch." (nghĩa chưa rõ, P4-Q05)
          - Ghi chú — textarea[coreInput] span cả hàng, bộ đếm n/1000 (khởi điểm)
      - section "Các đợt thu mua" — khối dòng K5 (bảng dưới)
      - [coreObjectPageFooter] — [Huỷ] (secondary) · [Chốt kế hoạch…] (secondary, icon `accept`; chỉ Khởi tạo và có quyền Chốt; `aria-disabled` kèm lý do khi còn đợt chưa có đơn giá — mục dưới) · [Lưu] (primary, ngoài cùng phải)
```

**Khối "Các đợt thu mua"** — K5, dòng lặp, **không bắt buộc có dòng** để Lưu (`KHTM-AC-01.3`: lưu `Khởi tạo` được không đợt; Chốt thì cần ≥ 1 đợt):

```text
- section "Các đợt thu mua"
  - Alert tone="info" (chỉ khi form chưa khoá — kế hoạch Khởi tạo — và ≥ 1 đợt chưa có đơn giá, để trống hay `0`; không chặn lưu nhưng chưa chốt được — KHTM-AC-01.12, KHTM-BR-07)
      "{{n}} đợt chưa có đơn giá nên chưa chốt được kế hoạch. Nông hộ sẽ thấy giá ngay khi bạn điền."
  - danh sách dòng — mỗi dòng core-grid các FormField có nhãn thật + nút `delete` cuối dòng:
      - Tên đợt thu mua — coreInput (≤ 200)
      - Ngày bắt đầu · Ngày kết thúc — core-date-picker; nằm trong khoảng kế hoạch (KHTM-AC-01.5); đợt được CHỒNG nhau (KHTM-AC-01.6)
      - Sản lượng dự báo (kg) — coreInput số ≥ 0, NHẬP TAY, không bắt buộc (KHTM-AC-01.16; chưa có nguồn nào điền tự động)
      - Kế hoạch thu mua (kg) — coreInput số ≥ 0, nhập tay, không bắt buộc (sản lượng kế hoạch của đợt; P4-Q02)
      - Đơn giá kế hoạch (vnđ/kg) — coreInput số nguyên ≥ 0, không lẻ đồng (KHTM-AC-01.8); tuỳ chọn; **để trống hay `0` đều là chưa có đơn giá** (KHTM-BR-07)
      - Người phụ trách* — Combobox searchMode="server" người dùng của đơn vị
  - Button secondary icon `add` "Thêm đợt thu mua" (focus vào ô đầu dòng mới)
```

- **Đợt ngoài khoảng kế hoạch** (`KHTM-AC-01.5`, `KHTM-TB-02`): lỗi dưới ô ngày của dòng đó, nêu khoảng cho phép; đổi ngày kế hoạch làm đợt ra ngoài thì ô đợt **hiện lỗi** (không tự xoá giá trị). **Ngày kết thúc trước bắt đầu** (`KHTM-TB-01`): lỗi dưới ô.
- **Đơn giá** (`KHTM-BR-04`): giá công bố cho nông hộ; **không** có ô "hạn cập nhật" vì nghĩa "trước ngày …" của nguồn chưa rõ (`P4-Q03`) — nhắc chỉ nêu số đợt thiếu giá. **Giá `0` là chưa có giá, giống ô trống** (`KHTM-BR-07`, `P4-Q20`; người dùng chốt 2026-12-04, thay giả định cũ "`0` là đã có giá"): ô vẫn nhận `0` (không báo lỗi `validation.unitPrice`) và lưu được, nhưng đợt đó đếm vào số đợt thiếu giá và khoá nút Chốt.
- **Kế hoạch đã chốt (Đang tiến hành)**: mọi ô `readonly` (nét đứt) **trừ Ghi chú**; khối đợt chỉ đọc, không "Thêm đợt thu mua", không `delete` dòng; không [Chốt kế hoạch…] (`KHTM-AC-02.1`, `KHTM-BR-05`); **không dải "chưa có đơn giá"** (khối đợt đã khoá, không còn điền giá được). Mở `:id/edit` của kế hoạch **Hoàn thành** thì chuyển về `/:id` kèm `Alert` `info` "Kế hoạch đã hoàn thành, chỉ xem."
- **[Lưu]:** kiểm đủ ô (`KHTM-BR-01`); xong → đi tới `/:id` kèm toast (để Chốt tiếp từ trang xem). **[Chốt kế hoạch…]:** kiểm như Lưu, **lưu trước**, rồi mở hộp xác nhận mức `warning` (C6): tiêu đề "Chốt kế hoạch {{name}}?", mô tả "Kế hoạch và các đợt không sửa được nữa (trừ ghi chú); phiếu thu mua chỉ chọn được kế hoạch đã chốt." Chốt khi chưa có đợt: hộp thông báo `warning` "Cần ít nhất một đợt thu mua." (`KHTM-AC-02.2`, `KHTM-TB-03`). Hai người cùng chốt: hộp `warning` "Kế hoạch đã được chốt." (`KHTM-AC-02.7`, `KHTM-TB-04`), trang tải lại. FE chỉ ghi thật khi người dùng bấm [Chốt] trong hộp, một lượt máy chủ (như 55). **Form Thêm:** [Chốt kế hoạch…] lưu rồi chốt; nếu lưu xong mà chốt bị `PERIOD_PRICE_MISSING` (422) thì kế hoạch đã được tạo, nên trang **không đứng lại ở `/new`** (bấm [Lưu] lần nữa sẽ tạo bản thứ hai) mà chuyển sang `/:id/edit` của bản vừa tạo bằng `replaceUrl` (nút Lùi không về form trống; giữ truy vấn danh sách; form về trạng thái đã lưu nên `unsavedChangesGuard` không hỏi), **rồi** hiện hộp thông báo `warning` của lệnh Chốt (mục *Mã lỗi → chỗ hiện*).
- **Chốt khi còn đợt chưa có đơn giá** (`KHTM-BR-07`, `KHTM-TB-06`; người dùng chốt 2026-12-02): nút [Chốt kế hoạch…] **khoá** (`aria-disabled`, vẫn nhận focus — [Button.md](../Components/Button.md) mục *Accessibility*) và **hiện lý do** ngay cạnh nút hay trong `Tooltip` ([Tooltip.md](../Components/Tooltip.md)): "còn {{count}} đợt chưa có giá". Số đếm tính trên **các đợt đang có trên form** (không chờ lưu): điền đủ giá thì nút mở lại. Bấm nút khoá không làm gì. Máy chủ vẫn là lớp cuối: nếu trả `NONGNGHIEP.PROCUREMENT_PLAN.PERIOD_PRICE_MISSING` (422) thì hộp thông báo `warning` nêu số đợt và tên đợt lấy từ `messageParams` (mục *Mã lỗi → chỗ hiện*). FE nhận biết đợt nào thiếu giá từ `periods[].unitPrice` là `null` hay `0` (`P4-Q20`), không phân tích `messageParams.Periods` ([`procurement-plans.md`](../../contracts/du-an/procurement-plans.md) §7). Kế hoạch **không có đợt nào** thì không có đợt thiếu giá: nút không khoá, hộp chặn "Cần ít nhất một đợt thu mua." ở trên vẫn là chỗ hiện.
- **Nhiều kế hoạch cho một mùa vụ** (`KHTM-AC-01.10`, `P4-Q04`): được; giao diện không chặn.
- **Đóng trang khi còn đổi:** `unsavedChangesGuard`, hỏi bỏ (`KHTM-AC-01.9`, `CH-TB-08`).

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề trang · đường dẫn | Thêm kế hoạch thu mua · Sửa kế hoạch thu mua · Kế hoạch thu mua / {{name}} | `nongNghiep.procurementPlans.form.titleCreate` · `.titleEdit` · `.breadcrumb` |
| Dải đã chốt · dải hoàn thành | Kế hoạch đã chốt: chỉ sửa được Ghi chú. · Kế hoạch đã hoàn thành, chỉ xem. | `nongNghiep.procurementPlans.form.confirmedNotice` · `.doneNotice` |
| Hai khối | Thông tin chung · Các đợt thu mua | `nongNghiep.procurementPlans.form.section.general` · `.section.batches` |
| Nhãn ô chung | Nhóm sản xuất · Mùa vụ · Tên kế hoạch thu mua · Căn cứ kỳ dự báo · Sản phẩm nông nghiệp · Ngày bắt đầu · Ngày kết thúc · Thời gian trễ thu mua (ngày) · Ghi chú | `nongNghiep.procurementPlans.form.field.group` · `.season` · `.name` · `.forecastBasis` · `.product` · `.startDate` · `.endDate` · `.delayDays` · `.note` |
| Chữ ô tự điền · hướng dẫn trễ | Hệ thống tự cập nhật · Số ngày trễ cho phép của kế hoạch. | `nongNghiep.procurementPlans.form.hint.auto` · `.hint.delayDays` |
| Nhãn ô đợt | Tên đợt thu mua · Ngày bắt đầu · Ngày kết thúc · Sản lượng dự báo (kg) · Kế hoạch thu mua (kg) · Đơn giá kế hoạch (vnđ/kg) · Người phụ trách | `nongNghiep.procurementPlans.form.batch.name` · `.batch.startDate` · `.batch.endDate` · `.batch.forecast` · `.batch.plannedQty` · `.batch.unitPrice` · `.batch.owner` |
| Nút thêm đợt · chưa có đợt · nhãn dòng | Thêm đợt thu mua · Chưa có đợt thu mua. · Đợt thu mua {{n}} | `nongNghiep.procurementPlans.form.batch.add` · `.batch.empty` · `.batch.rowLabel` |
| Dải thiếu đơn giá (trang form và trang xem) | {{count}} đợt chưa có đơn giá nên chưa chốt được kế hoạch. Nông hộ sẽ thấy giá ngay khi bạn điền. | `nongNghiep.procurementPlans.form.batch.missingPrice` |
| Lý do khoá nút Chốt (cạnh nút hay trong `Tooltip`; cùng câu ở trang xem) | Còn {{count}} đợt chưa có giá. | `nongNghiep.procurementPlans.confirm.blockedPriceMissing` |
| Nút chốt · hộp — tiêu đề · mô tả · nút | Chốt kế hoạch… · Chốt kế hoạch {{name}}? · Kế hoạch và các đợt không sửa được nữa (trừ ghi chú); phiếu thu mua chỉ chọn được kế hoạch đã chốt. · Chốt kế hoạch | `nongNghiep.procurementPlans.form.action.confirm` · `.confirm.title` · `.confirm.message` · `.confirm.confirm` |
| Hộp chặn chốt — không có đợt · đã chốt | Cần ít nhất một đợt thu mua để chốt kế hoạch. · Kế hoạch đã được người khác chốt. | `nongNghiep.procurementPlans.error.noBatches` · `.error.alreadyConfirmed` |
| Hộp chặn chốt — thiếu đơn giá (lớp cuối của máy chủ; tham số `{{Count}}`, `{{Periods}}`) | Còn {{Count}} đợt chưa có đơn giá: {{Periods}}. Hãy điền đơn giá rồi chốt lại. | `loi.NONGNGHIEP.PROCUREMENT_PLAN.PERIOD_PRICE_MISSING` |
| Lỗi ngày kết thúc · đợt ngoài khoảng · đơn giá | Ngày kết thúc phải sau hoặc bằng ngày bắt đầu. · Đợt phải nằm trong khoảng từ {{from}} đến {{to}}. · Đơn giá phải là số nguyên không âm. | `nongNghiep.procurementPlans.validation.endBeforeStart` · `.validation.batchOutOfRange` · `.validation.unitPrice` |
| Toast thêm · sửa · chốt · xoá | Đã thêm kế hoạch thu mua {{name}}. · Đã lưu thay đổi của kế hoạch {{name}}. · Đã chốt kế hoạch {{name}}. · Đã xoá kế hoạch {{name}}. | `nongNghiep.procurementPlans.toast.created` · `.updated` · `.confirmed` · `.deleted` |
| Hộp "đang được dùng" — dòng nơi dùng | {{count}} phiếu thu mua | `nongNghiep.procurementPlans.inUse.byPurchaseOrders` |

### Trạng thái

- **mặc định:** form theo mục trên; thêm mới — ô trống, ô tự điền hiện "Hệ thống tự cập nhật", Mùa vụ `disabled` kèm "Chọn nhóm sản xuất trước."; dải thiếu đơn giá chỉ có ở kế hoạch Khởi tạo — Đang tiến hành (trang Sửa ghi chú, khối đợt đã khoá) không có dải
- **đang tải** (mở `:id`, `:id/edit`): `PageHeader` `loading`, section giữ chỗ bằng `Skeleton`; nút chân `disabled` tới khi có dữ liệu.
- **rỗng:** không áp dụng cho trang form; khối đợt 0 dòng hiện chữ phụ "Chưa có đợt thu mua." (không `EmptyState`).
- **lỗi:** tải hỏng — `EmptyState` `error` cỡ md, "Thử lại"; kế hoạch không còn — "Kế hoạch không còn tồn tại" nút về danh sách (`CH-TB-11`); xung đột — `Alert` `warning`, tải lại (C9).
- **kiểm tra dữ liệu:** lỗi dưới ô khi rời và khi bấm Lưu (icon cộng chữ), focus ô lỗi đầu; lỗi đợt chỉ dưới ô của dòng đợt đó (`KHTM-AC-01.7`); lỗi máy chủ mất khi sửa ô đó.
- **đang lưu / đang chốt:** nút đang chạy `loading`, nút khác `disabled`.

### Responsive

Như K13: dưới `$bp-md` lưới hai cột về một cột, các ô của một dòng đợt xếp dọc, thanh neo cuộn ngang, thanh chân giữ ba nút — [Chốt kế hoạch…] chỉ còn icon `accept` giữ tên truy cập đầy đủ. Không dữ liệu nào bị ẩn.

### Icon

Bảng [Icons.md](../Icons.md) §5: `add`, `delete`, `accept` (Chốt), `alert`, `information`, `calendar` (ô ngày, do `DatePicker`). Không icon riêng.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Trang riêng thay hộp lớn** (K4). *Ai trả lời:* người dùng.
2. **Hai ô sản lượng của đợt nhập tay, ≥ 0, không bắt buộc** (BA đã chốt `KHTM-AC-01.16`); "Thời gian trễ thu mua" chỉ là thông tin, không chặn gì (`P4-Q05`); "Kế hoạch thu mua" của dòng đợt là **sản lượng kế hoạch** (`P4-Q02`). *Ai trả lời:* đã chốt; người dùng xem lại khi thử tay.
3. **Không có "hạn cập nhật đơn giá"** (`P4-Q03`): nhắc chỉ đếm số đợt thiếu giá. *Ai trả lời:* `ba-analyst`.
4. **Khối đợt K5 bảy ô mỗi dòng:** dày; cùng *Cần chốt chung* 2 của [61](./61-nong-nghiep-pha3-khung-menu-khuon-chung-tu-kho.md) (component lưới sửa tại chỗ). *Ai trả lời:* người dùng.

---

## Trang xem kế hoạch thu mua, Hoàn thành và Xoá (`/:id`)

Nguồn nghiệp vụ: `KHTM-US-02`, `KHTM-AC-02.1…7`, `KHTM-AC-01.14`, `01.15`, `KHTM-BR-05`, `KHTM-TB-03…05`.

### Sơ đồ bố cục

```text
- PageHeader — breadcrumb "Kế hoạch thu mua / {tên}"; tiêu đề "Kế hoạch thu mua {tên}"
  - [corePageMeta] — core-tag trạng thái (P2)
- core-object-page navigation="anchors" — CHỈ ĐỌC
  - section "Thông tin chung" — Descriptions columns="2": Nhóm sản xuất (không vẽ với Nông hộ) · Mùa vụ · Tên kế hoạch · Căn cứ kỳ dự báo · Sản phẩm · Ngày bắt đầu · Ngày kết thúc · Thời gian trễ · Ghi chú (full)
  - section "Các đợt thu mua" — <table> thật cùng lớp coreTable, <caption> ẩn: Tên đợt · Ngày bắt đầu · Ngày kết thúc · Sản lượng dự báo (kg) · Kế hoạch thu mua (kg) · Đơn giá kế hoạch (vnđ/kg) · Người phụ trách
      số căn phải (coreUnit, coreMoney); đơn giá trống "—"
      đầu phần, trên bảng: Alert tone="info" — CHỈ khi nút [Chốt kế hoạch…] có mặt (Khởi tạo, có quyền Chốt) và còn ≥ 1 đợt chưa có đơn giá (trống hay `0`); cùng câu, cùng khoá với dải ở trang form
  - section "Thông tin hệ thống" — Ngày tạo · Người tạo · Ngày sửa cuối · Người sửa cuối (K8)
  - [coreObjectPageFooter] — theo trạng thái (mục dưới); Nông hộ và kế hoạch Hoàn thành: KHÔNG thanh chân
```

- **Thanh chân theo trạng thái:** **Khởi tạo** — [Xoá] · [Sửa…] · [Chốt kế hoạch…] (primary; `aria-disabled` kèm lý do `nongNghiep.procurementPlans.confirm.blockedPriceMissing` khi `missingPriceCount` > 0 — đếm đợt `unitPrice` trống hay `0` của chi tiết, như trang form; `Tooltip` không mở được trên màn cảm ứng nên lý do còn hiện ở dải đầu phần *Các đợt thu mua*); **Đang tiến hành** — [Xoá] · [Sửa ghi chú…] (secondary; mở `:id/edit` chỉ sửa Ghi chú) · [Hoàn thành kế hoạch…] (primary, icon `accept`); **Hoàn thành** — không thanh chân. Mỗi nút theo quyền (mục *Phân quyền theo nút*).
- **Hoàn thành kế hoạch…** (`KHTM-AC-02.4`): hộp xác nhận mức `warning`: "Hoàn thành kế hoạch {{name}}? Kế hoạch không nhận phiếu thu mua mới." (`P4-Q01`: nghiệp vụ nói bấm Hoàn thành *hoặc* tự qua ngày kết thúc — spec có nút; việc tự chuyển do máy chủ, giao diện chỉ đọc lại trạng thái).
- **Xoá** (`KHTM-AC-02.5`, `02.6`): hộp xác nhận mức `danger` (K9); kế hoạch **đã có phiếu thu mua** → máy chủ từ chối, **hộp "đang được dùng"** `warning` (K9) nêu "{{count}} phiếu thu mua" kèm gợi ý "Hãy hoàn thành kế hoạch thay vì xoá."
- **Nông hộ cùng nhóm** (`KHTM-AC-01.14`): đọc đủ, kể cả đơn giá; không thanh chân; kế hoạch nhóm khác theo địa chỉ như không tồn tại (`KHTM-AC-01.15`).
- **Sửa/xoá kế hoạch đã chốt hay đã dùng** gọi thẳng (`KHTM-TB-05`): hộp thông báo `warning` nêu lý do, trang tải lại.

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề trang xem | Kế hoạch thu mua {{name}} | `nongNghiep.procurementPlans.detail.title` |
| Tiêu đề bảng đợt · cột | Các đợt thu mua · Tên đợt · Ngày bắt đầu · Ngày kết thúc · Sản lượng dự báo (kg) · Kế hoạch thu mua (kg) · Đơn giá kế hoạch (vnđ/kg) · Người phụ trách | `nongNghiep.procurementPlans.detail.batches` · dùng `.form.batch.*` (không khoá nhãn thứ hai) |
| Nút chân khác | Sửa ghi chú… · Hoàn thành kế hoạch… | `nongNghiep.procurementPlans.detail.action.editNote` · `.action.complete` |
| Hộp hoàn thành — tiêu đề · mô tả · nút | Hoàn thành kế hoạch {{name}}? · Kế hoạch không nhận phiếu thu mua mới. · Hoàn thành | `nongNghiep.procurementPlans.complete.title` · `.complete.message` · `.complete.confirm` |
| Toast hoàn thành | Đã hoàn thành kế hoạch {{name}}. | `nongNghiep.procurementPlans.toast.completed` |
| Hộp xoá — tiêu đề · mô tả · gợi ý khi đang dùng | Xoá kế hoạch {{name}}? · Kế hoạch và các đợt sẽ bị xoá. Không thể hoàn tác. · Hãy hoàn thành kế hoạch thay vì xoá. | `nongNghiep.procurementPlans.delete.confirmTitle` · `.delete.confirmMessage` · `.inUse.hint` |
| Kế hoạch không còn tồn tại | Kế hoạch không còn tồn tại | `nongNghiep.procurementPlans.notFound.title` |

### Trạng thái

- **mặc định:** theo sơ đồ.
- **đang tải:** `PageHeader` `loading`, section giữ chỗ bằng `Skeleton`; không thanh chân tới khi có dữ liệu.
- **rỗng:** bảng đợt 0 dòng — chữ phụ "Chưa có đợt thu mua."
- **lỗi:** tải hỏng — `EmptyState` `error` + "Thử lại"; kế hoạch không còn / của nhóm khác — "Kế hoạch không còn tồn tại" + "Về danh sách" (`CH-TB-11`, C8); lỗi chốt, hoàn thành, xoá — hộp thông báo `warning` (C6); mất kết nối khi chốt/hoàn thành — C9.
- **kiểm tra dữ liệu:** không áp dụng (trang chỉ đọc).
- **đang gửi:** nút hành động `loading`, [Huỷ] của hộp `disabled`.

### Responsive

Như K13/K8: dưới `$bp-md` `Descriptions` về một cột; bảng đợt cuộn ngang trong khung, cột *Tên đợt* ghim trái; thanh chân giữ ba nút, hẹp quá thì nút phụ chỉ còn icon.

### Icon

Bảng [Icons.md](../Icons.md) §5: `edit`, `delete`, `accept`. Không icon riêng.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Ai làm "Hoàn thành kế hoạch"** (`P4-Q01`): spec có nút (quyền Chốt), nghiệp vụ còn nói tự chuyển khi qua ngày kết thúc. *Ai trả lời:* `ba-analyst`.
2. **Xoá kế hoạch Đang tiến hành chưa có phiếu** được (theo `KHTM-BR-05`: chỉ cấm khi đã có phiếu). *Ai trả lời:* người dùng.

---

## Mã lỗi → chỗ hiện (Pha 4)

Màn gọi API nên có bảng này ([Screen.md](../Templates/Screen.md) §4). Mã của **Kế hoạch thu mua** lấy từ card [`procurement-plans.md`](../../contracts/du-an/procurement-plans.md) §4–§9 (nguồn của mã; cột *Chỗ hiện* là của spec này). Các màn Pha 4 khác (67–69) chưa đối chiếu với card của chúng. Mã dùng chung (`CORE.VALIDATION.FAILED`, `NOT_FOUND`, 403, 409, 429) giữ nguyên (K14, C10). Câu của mã máy chủ đọc ở khoá `loi.<mã>` (ví dụ `loi.NONGNGHIEP.PROCUREMENT_PLAN.PERIOD_PRICE_MISSING`), tham số theo `messageParams` của card.

| Tình huống | Mã | Chỗ hiện | Cờ |
| --- | --- | --- | --- |
| Ô bắt buộc trống, sai kiểu, đơn giá âm / lẻ (`CH-TB-04`, `07`) | `CORE.VALIDATION.FAILED` kèm `fieldErrors` (khoá có chỉ số đợt) | Dưới ô tương ứng; ô của đợt gắn đợt | Có — Lưu, Chốt |
| Ngày kết thúc trước bắt đầu (`KHTM-TB-01`) | `NONGNGHIEP.PROCUREMENT_PLAN.END_BEFORE_START` (`fieldErrors` `EndDate`, `Periods[i].EndDate`) | Dưới ô Ngày kết thúc | Có — Lưu |
| Đợt ngoài khoảng kế hoạch (`KHTM-TB-02`) | `NONGNGHIEP.PROCUREMENT_PLAN.PERIOD_OUT_OF_PLAN` (`fieldErrors` `Periods[i].StartDate`; `messageParams` `Name`, `From`, `To`) | Dưới ô ngày của đợt, nêu khoảng cho phép | Có — Lưu |
| Chốt khi chưa có đợt (`KHTM-TB-03`) | `NONGNGHIEP.PROCUREMENT_PLAN.NO_PERIODS` (422) | Hộp thông báo `warning` | Có — Chốt |
| **Chốt khi còn đợt chưa có đơn giá** (`KHTM-TB-06`, `KHTM-BR-07`; người dùng chốt 2026-12-02) | `NONGNGHIEP.PROCUREMENT_PLAN.PERIOD_PRICE_MISSING` (422; `messageParams` `Count`, `Periods` — tối đa 5 tên đợt đầu, nối bằng dấu phẩy) | **Lớp cuối**: hộp thông báo `warning` nêu số đợt và tên đợt, trang giữ nguyên để điền giá; **form Thêm:** kế hoạch đã tạo trước khi chốt bị từ chối, nên trang chuyển sang `/:id/edit` của bản vừa tạo (`replaceUrl`) rồi mới hiện hộp, không đứng ở `/new` (mục *Trang form*). **Lớp đầu** là nút [Chốt kế hoạch…] khoá kèm lý do (mục *Trang form*), nên người dùng bình thường không chạm tới mã này | Có — Chốt |
| Kế hoạch đã chốt bởi người khác (`KHTM-TB-04`, `KHTM-AC-02.7`) | `CORE.CONCURRENCY.CONFLICT` (409, người chốt sau) hay `NONGNGHIEP.PROCUREMENT_PLAN.INVALID_STATUS` (422; `messageParams` `Status`) — card §7 | Hộp thông báo `warning`, trang tải lại | Có — Chốt |
| Sửa kế hoạch đã chốt hay đã hoàn thành (`KHTM-TB-05`) | `NONGNGHIEP.PROCUREMENT_PLAN.INVALID_STATUS` (422; `messageParams` `Status`) — card §5 | Hộp thông báo `warning` nêu lý do, trang tải lại | Có — Sửa |
| Xoá khi đã có phiếu thu mua (`CH-TB-06`; kèm số phiếu) | `NONGNGHIEP.PROCUREMENT_PLAN.IN_USE` | Hộp thông báo `warning` (K9) | Có — Xoá |
| Mở kế hoạch đã xoá hay nhóm khác (`KHTM-AC-01.15`) | `NONGNGHIEP.PROCUREMENT_PLAN.NOT_FOUND` | `EmptyState` `error` + nút về danh sách | Không — lệnh đọc |
| 409 `CORE.CONCURRENCY.CONFLICT` | như Core | Toast cảnh báo + tải lại; `Alert` `warning` đầu trang (C9) | Không |

## Câu chữ chung Pha 4

Khoá `chung.*` (không tiền tố) là câu của Core. Câu **dùng chung nhiều màn Pha 4** ở `nongNghiep.chung.*`.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Nhãn nhóm menu | Thu mua, thu hoạch | `menu.nong-nghiep-procurement` |
| Nhãn nhóm `Segmented` chế độ xem | Chế độ xem | `nongNghiep.chung.cheDoXem.nhom` |
| Chip phạm vi cấp nhóm | Chỉ dữ liệu của nhóm sản xuất tôi | `nongNghiep.chung.phamVi.nhomCuaToi` |
| Chip phạm vi cấp nông hộ · bản ghi không còn · nút về danh sách | dùng `nongNghiep.chung.phamVi.nongHoCuaToi` · `.khongTonTai` · `.veDanhSach` (51, 52, 60) | — |
| Hộp không xác nhận được kết quả · xung đột | dùng `nongNghiep.chung.ketQua.*` · `nongNghiep.chung.xungDot.thongBao` (52) | — |

## Phân quyền theo nút — Kế hoạch thu mua

Một nút được vẽ khi **cả ba** đúng: có quyền, đúng **trạng thái của kế hoạch**, đúng **phạm vi** (P3). Khoá ở mục *Quyền* của [`ke-hoach-thu-mua`](../../../spec/nong-nghiep/ke-hoach-thu-mua/business-rules.md), không chép sang đây ([`../../OWNERSHIP.md`](../../OWNERSHIP.md) §7).

| Phần tử | Hành động | Điều kiện trạng thái |
| --- | --- | --- |
| Mục menu, danh sách, trang xem | Xem | Nông hộ: kế hoạch của nhóm mình |
| "Thêm kế hoạch thu mua", tuyến `new` | Thêm | — |
| `edit`, [Sửa…], [Sửa ghi chú…], tuyến `:id/edit` | Sửa | Khởi tạo (mọi ô) · Đang tiến hành (chỉ Ghi chú) |
| `delete`, [Xoá] | Xoá | Khởi tạo, Đang tiến hành |
| [Chốt kế hoạch…] | **Chốt** (quyền riêng) | Khởi tạo; vẽ khi có quyền, **khoá kèm lý do** khi còn đợt chưa có đơn giá — trống hay `0` (không ẩn) |
| [Hoàn thành kế hoạch…] | **Chốt** (suy diễn — *Cần chốt* ở trang xem) | Đang tiến hành |
| Nút Xuất | Xuất | — |
| Mọi nút ghi | **Không vẽ** với tài khoản Nông hộ | — |

## Ngoại lệ so với khuôn danh sách của Core

Không thêm component và không đổi khuôn sáu vùng. **Một ngoại lệ có tên** (mã lý do theo [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 11; người dùng duyệt theo mã):

| # | Chỗ | Khuôn danh sách của Core | Pha 4 | Lý do | Vì sao |
| --- | --- | --- | --- | --- | --- |
| 1 | Dải chế độ xem | Không có vùng nào giữa `PageHeader` và khối danh sách ngoài `Alert` | `Segmented` hai chế độ **trên** khối danh sách ở Thu hoạch và Phiếu thu mua (P1) | `nghiep-vu` | Nguồn có hai nút là hai chế độ xem với **bộ cột khác nhau** và số đếm theo bộ lọc (`PTM-AC-03.5`, `TH-AC-02.1`); số đếm không gộp vào panel lọc. Cùng tiền lệ ngoại lệ 2 của tệp 52 |

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: các màn là màn Module do dự án sở hữu, không có seam `CORE_SCREEN_EXT`.

## Cần chốt chung

Người dùng **chưa duyệt** điểm nào; mặc định của `design-expert` dùng được để dựng, đổi thì sửa tệp tương ứng. Nhìn lại trước, theo thứ tự: 2, 4, 5, 3, 1.

1. **Nhóm và icon menu Pha 4:** `goal`, `product`, `money-bills`, `tag` mượn có sẵn; Lucide có `shopping-basket`, `wheat`, `handshake`, `calendar-range`. Thêm theo [Icons.md](../Icons.md) §6 rồi đổi bảng menu. *Ai trả lời:* người dùng.
2. **Kế hoạch thu mua ở một menu**, không lặp ở nhóm *Kế hoạch*. *Ai trả lời:* người dùng.
3. **Tông nhãn trạng thái (P2):** chưa duyệt bằng mắt; đáng xem là *Đã từ chối* (`danger`) và *Hoàn thành* (`none`). *Ai trả lời:* người dùng.
4. **Hai chế độ xem là `Segmented` ngoài lưới** (P1): đề xuất cho `DataGrid` khe chế độ xem nếu thêm màn dùng. *Ai trả lời:* người dùng.
5. **Hai tệp chưa có định nghĩa `P4-TB-…`:** spec đọc thông báo theo ngữ cảnh từng tệp menu; nếu có luật chung `P4-` thì `ba-analyst` thêm vào README. *Ai trả lời:* `ba-analyst`.
6. **Câu chữ:** đã duyệt (người dùng 2026-12-04).
7. **Bộ màu:** chờ người dùng duyệt `DESIGN.md` §2, §12 (ADR-0176); mọi màn dùng token ngữ nghĩa.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).
