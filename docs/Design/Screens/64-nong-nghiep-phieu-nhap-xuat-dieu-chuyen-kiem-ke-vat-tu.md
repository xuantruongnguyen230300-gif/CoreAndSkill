---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green — Phiếu nhập, phiếu xuất, phiếu điều chuyển và kiểm kê kho vật tư (Pha 3) — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28, Pha 3 của module `nong-nghiep`. Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; bảng dưới khai phần đã mở source ra so (2026-12-03), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). **Ngoài câu chữ (người dùng duyệt 2026-12-04), người dùng chưa duyệt gì**; mặc định là của `design-expert` theo lời giao "không dừng hỏi" (mục *Cần chốt* cuối mỗi màn).

| Có thật hôm nay (đối chiếu 2026-12-03) | Sẽ thành / chưa khớp |
| --- | --- |
| Phiếu nhập, xuất, điều chuyển dùng khuôn chứng từ kho chung: `src/FE/src/app/modules/nong-nghiep/material-receipts/material-receipts.routes.ts` — `stockDocRoutes(MATERIAL_RECEIPTS_SCREEN)`; `src/FE/src/app/modules/nong-nghiep/material-receipts/material-receipts.screen.ts` — `kind: 'receipt',`; `src/FE/src/app/modules/nong-nghiep/material-issues/material-issues.screen.ts` — `kind: 'issue',`; `src/FE/src/app/modules/nong-nghiep/material-transfers/material-transfers.screen.ts` — `kind: 'transfer',` | Cột, ô, câu riêng từng phiếu: chưa đối chiếu từng câu |
| Kiểm kê: bảng nhập là bảng thật, nút Lấy dữ liệu sổ sách: `src/FE/src/app/modules/nong-nghiep/material-stocktakes/components/stocktake-lines/stocktake-lines.component.html` — `<table coreTable>`, `form.action.loadBook` | Cột, lọc, đếm dòng chênh, phân trang cục bộ: chưa đối chiếu từng câu |
| Lỗi `LINE_NOT_IN_BOOK` của máy chủ (khoá `Lines[n]`) hiện ở chính dòng đó, không lên đầu trang; dòng đầu bị báo nhận focus, mỗi dòng bị báo đếm vào số dòng chưa hợp lệ (đối chiếu 2026-12-06): `src/FE/src/app/modules/nong-nghiep/material-stocktakes/state/stocktake-form.store.ts` — `/^Lines\[(\d+)\]$/`, `.filter(([, e]) => e.line !== null)`; `src/FE/src/app/modules/nong-nghiep/material-stocktakes/components/stocktake-lines/stocktake-lines.component.html` — `@if (e.line; as text) {`, `[attr.aria-describedby]="actualDescribedBy(i, e)"`; câu — `src/FE/public/i18n-app/vi.json` — `"LINE_NOT_IN_BOOK": "Dòng này không còn trong sổ sách của kho. Hãy lấy lại dữ liệu sổ sách."`; test — `src/FE/src/app/modules/nong-nghiep/material-stocktakes/state/stocktake-form.line-not-in-book.spec.ts` — `lỗi hiện ở chính dòng đó, đếm vào số dòng chưa hợp lệ, có trong thanh tin, và đưa focus về ô sai đầu tiên` | Khớp mục 4, bảng mã lỗi, hàng `LINE_NOT_IN_BOOK` |
| Khối tệp theo bộ chung của thẻ [`document-attachments.md`](../../contracts/du-an/document-attachments.md) §1: `src/FE/src/app/modules/nong-nghiep/shared/models/document-attachment.model.ts` — `'material-receipts': of('nong-nghiep-material-receipt'),`, `'material-stocktakes': of('nong-nghiep-material-stocktake'),`; `src/FE/src/app/modules/nong-nghiep/material-stocktakes/pages/stocktake-form/stocktake-form.page.html` — `<app-file-attachments` | Khớp phần khối tệp |
| Khi kiểm còn dòng lỗi: đầu phiếu hợp lệ thì bỏ lọc, sang trang cục bộ chứa dòng lỗi đầu rồi focus ô lỗi; đầu phiếu lỗi thì focus ô đầu phiếu, không đụng bộ lọc và trang (đối chiếu 2026-12-06): `src/FE/src/app/modules/nong-nghiep/material-stocktakes/state/stocktake-form.store.ts` — `private revealRow(index: number)`, `this.search.set('');`, `this.itemType.set(null);`, `Math.floor(position / this.pageSize())`, chuỗi `Đầu phiếu còn lỗi thì focus về ô đầu phiếu`; `src/FE/src/app/modules/nong-nghiep/material-stocktakes/pages/stocktake-form/stocktake-form.page.ts` — `focusOSaiKhiGuiSai(this.store.failedSubmits` | Khớp — người dùng chốt 2026-12-04 qua `frontend-expert`; tệp này không có mục *Lịch sử quyết định* nên ngày ghi ở hàng này. Phần còn lại của *kiểm tra dữ liệu* (tóm tắt "n dòng chưa hợp lệ", `aria-describedby`): chưa đối chiếu |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp; bảng trên chỉ phủ phần đã mở.

Bốn màn này đều là **chứng từ kho**: **dùng nguyên khuôn CT1–CT13 của [61-nong-nghiep-pha3-khung-menu-khuon-chung-tu-kho.md](./61-nong-nghiep-pha3-khung-menu-khuon-chung-tu-kho.md)** (danh sách, trang tạo/sửa, trang xem, khối dòng hàng theo công tắc, số phiếu "Tự sinh khi lưu", Lưu nháp → Ghi sổ, khoá, mã lỗi, bảng tham số CT12). Tệp này **chỉ nêu khác biệt** của từng loại: các mục *Sơ đồ bố cục* chỉ ghi chỗ khác khuôn; câu chữ chung ở `nongNghiep.chung.chungTu.*`. Khuôn Pha 2 ở [52](./52-nong-nghiep-pha2-khung-menu-khuon-chung.md) (C1–C10).

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); nhóm *Quản lý kho vật tư*, bốn mục từ *Phiếu nhập* tới *Kiểm kê*
> **Quyền:** mục *Quyền* của từng tệp menu — [`vat-tu-phieu-nhap`](../../../spec/nong-nghiep/vat-tu-phieu-nhap/business-rules.md), [`vat-tu-phieu-xuat`](../../../spec/nong-nghiep/vat-tu-phieu-xuat/business-rules.md), [`vat-tu-dieu-chuyen`](../../../spec/nong-nghiep/vat-tu-dieu-chuyen/business-rules.md), [`vat-tu-kiem-ke`](../../../spec/nong-nghiep/vat-tu-kiem-ke/business-rules.md); Ghi sổ (`post`) là quyền riêng; ẩn nút theo `CH-BR-08`

**Nguồn nghiệp vụ:** `VTNK-US-01…02`, `VTNK-AC-…`, `VTNK-BR-01…05`; `VTXK-US-01…02`, `VTXK-BR-01…05`; `VTDC-US-01…02`, `VTDC-BR-01…04`; `VTKK-US-01…03`, `VTKK-BR-01…05`; `KHO-US-01…03`, `KHO-AC-01…03`, `KHO-BR-01…19`. Giả định áp: `P3-Q02`…`Q17`, `Q25`, `Q26`.

---

## 1. Phiếu nhập kho nguyên vật liệu (`/nong-nghiep/material-receipts`)

### Sơ đồ bố cục

**Theo CT1–CT4**; khoá `nongNghiep.materialReceipts.*`. Khác khuôn:

- **Danh sách:** cột Số phiếu · Loại nghiệp vụ · Số dòng · **Ngày nhập kho** · Trạng thái. Lọc: Thời gian (theo Ngày nhập kho), Loại nghiệp vụ (sáu loại), Trạng thái. Nút chính "Thêm phiếu nhập kho". Nguồn có thêm cột *Ngày chứng từ* mà form không có (`P3-Q12`): spec **dùng một ngày — Ngày nhập kho** làm ngày chứng từ — *Cần chốt* 1.
- **Trang phiếu:** ô *Loại nghiệp vụ* chỉ ba loại tạo tay — Nhập lại · **Nhập khác** (chọn sẵn) · Nhập từ Nhà Cung cấp (`VTNK-AC-01.1`); ô *Ngày nhập kho*; Ghi chú ≤ 1000. Tệp: theo [`document-attachments.md`](../../contracts/du-an/document-attachments.md) §1.
- **Khối dòng hàng** (CT4, cột nhập): Kho nhập* · Mặt hàng* · Số lô (khi bật lô, gõ tay) · Số lượng* · ĐVT nhập* · Hạn sử dụng (khi bật hạn, **bắt buộc**) · Mùa vụ (khi bật mùa vụ). Hạn sử dụng **không trước** Ngày nhập kho (`VTNK-AC-01.6`, `P3-Q10`): lỗi dưới ô Hạn (`VTNK-TB-01`). Hai dòng cùng (kho, mặt hàng, lô) cộng vào cùng một lô (`VTNK-AC-01.10`); cùng lô khác hạn: lỗi `KHO-TB-08` dưới ô Hạn.
- **Phiếu nhập do hệ thống sinh** (Nhập điều chuyển, Nhập từ Nhóm sản xuất, Nhập kiểm kê, Chốt sổ năm tài chính): mở được, không hành động (CT7, `VTNK-AC-02.5`).

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề · mô tả · nhãn menu | Phiếu nhập kho nguyên vật liệu · Ghi nhận vật tư nhập kho theo lô và hạn sử dụng; ghi sổ để tăng tồn. | `nongNghiep.materialReceipts.title` · `.description` · `menu.nong-nghiep-material-receipts` |
| Nút chính · ô tìm | Thêm phiếu nhập kho · Tìm theo số phiếu | `nongNghiep.materialReceipts.action.add` · `.search.label` |
| Cột | Số phiếu nhập · Loại nghiệp vụ · Số dòng · Ngày nhập kho · Trạng thái | `nongNghiep.materialReceipts.column.docNo` · `.businessType` · `.lineCount` · `.docDate` · `.status` |
| Trường lọc | Thời gian · Loại nghiệp vụ · Trạng thái | `nongNghiep.materialReceipts.filter.period` · `.businessType` · `.status` |
| Sáu loại nghiệp vụ | Nhập lại · Nhập khác · Nhập từ Nhà Cung cấp · Nhập điều chuyển · Nhập từ Nhóm sản xuất · Chốt sổ năm tài chính | `nongNghiep.materialReceipts.businessType.return` · `.other` · `.supplier` · `.transfer` · `.productionGroup` · `.fiscalClose` |
| Tiêu đề trang Thêm · Sửa · xem · đường dẫn | Thêm phiếu nhập kho · Sửa phiếu nhập kho · Phiếu nhập kho {{docNo}} · Phiếu nhập kho / {{docNo}} | `nongNghiep.materialReceipts.form.titleCreate` · `.titleEdit` · `.detail.title` · `.form.breadcrumb` |
| Nhãn ô đầu phiếu | Số phiếu nhập kho · Ngày nhập kho | `nongNghiep.materialReceipts.form.field.docNo` · `.docDate` |
| Cột dòng — kho · đơn vị | Kho nhập · Đơn vị tính nhập | `nongNghiep.materialReceipts.form.line.warehouse` · `.line.unit` |
| Rỗng — chưa có · không có kết quả | Chưa có phiếu nhập kho. · Không có phiếu nhập kho phù hợp. | `nongNghiep.materialReceipts.empty.title` · `.noResults.title` |
| Lỗi tải danh sách | Không tải được danh sách phiếu nhập kho | `nongNghiep.materialReceipts.error.loadFailed` |

Câu còn lại: CT (số phiếu, ghi sổ, khoá, lỗi) và K15, C1 với {{doiTuong}} = "phiếu nhập kho".

### Trạng thái

Như CT1–CT3 và K12: đang tải lần đầu thân lưới giữ chỗ; hai ca rỗng; lỗi `errorTemplate`; trang phiếu — `Skeleton` các section khi mở `:id`; kiểm tra dữ liệu dưới ô, lỗi dòng dưới ô của dòng; Ghi sổ bị chặn → hộp CT6.

### Responsive

Như CT2 và K13: dưới `$bp-md` lưới một cột, ô của một dòng xếp dọc; thanh chân giữ ba nút, [Ghi sổ…] chỉ còn icon `accept` giữ tên truy cập đầy đủ; cột danh sách cuộn ngang, không cột nào ẩn.

### Icon

Bảng [Icons.md](../Icons.md) §5: `add`, `edit`, `delete`, `accept`, `document`, `receipt` (menu). Không icon riêng.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Một ngày chứng từ** (Ngày nhập kho) thay hai ngày của nguồn (`P3-Q12`). *Ai trả lời:* `ba-analyst`.
2. **Nghĩa "Nhập lại" và "Số lượng NVL" trong danh sách** (`P3-Q13`): spec hiện "Số dòng". *Ai trả lời:* `ba-analyst`.

---

## 2. Phiếu xuất kho nguyên vật liệu (`/nong-nghiep/material-issues`)

### Sơ đồ bố cục

**Theo CT1–CT4**; khoá `nongNghiep.materialIssues.*`. Khác khuôn:

- **Danh sách:** cột Số phiếu · Loại nghiệp vụ · **Kho xuất** · Số dòng · **Ngày xuất kho** · **Đối tượng nhận** · Trạng thái. Lọc: Thời gian, Loại nghiệp vụ (mười loại), Trạng thái, **Năm tài chính** (`select` năm — `VTXK-AC-02.1`, năm theo ngày bắt đầu ở cấu hình).
- **Trang phiếu:** *Loại nghiệp vụ* ba loại tạo tay — **Xuất cấp phát cho Nhóm sản xuất** · Xuất hủy · Xuất trả; ô **Đối tượng nhận** (`Combobox` nhóm sản xuất *Hoạt động*) **hiện và bắt buộc khi loại là *Xuất cấp phát cho Nhóm sản xuất*** (`VTXK-AC-01.6`, `P3-Q14`), ẩn ở loại khác; đổi loại thì ô ẩn/hiện, giá trị bị ẩn **bị xoá** và đọc lên `nongNghiep.chung.chon.daXoaCon`. Tệp: theo [`document-attachments.md`](../../contracts/du-an/document-attachments.md) §1.
- **Khối dòng hàng** (CT4, cột xuất): Kho xuất* → Mặt hàng* → **Số lô** (chọn lô còn tồn — `VTXK-AC-01.3`) → *Tồn kho* (chữ phụ) → Số lượng* → ĐVT xuất* → Hạn sử dụng (tự điền, readonly — `VTXK-AC-01.4`). Chọn lô quá hạn được kèm tag `danger` (CT4). Xuất hủy không bắt buộc lý do ở vật tư (`VTXK-AC-01.8`, `P3-Q13`).
- **Xuất vượt tồn** (`KHO-AC-02.3`, `02.4`): lỗi dưới ô Số lượng nêu mặt hàng, lô, tồn, số định xuất, ở **cả Lưu lẫn Ghi sổ** (CT6, CT11). Xuất âm khi công tắc bật: không cảnh báo (`P3-Q04`).
- **Phiếu "Xuất cấp phát cho Nông hộ" (từ yêu cầu cấp phát)** — ngoại lệ của CT7: sinh từ [65](./65-nong-nghiep-yeu-cau-cap-phat-man-nong-ho-pha3.md) ở `Khởi tạo`, **còn sửa được một phần**: *Loại nghiệp vụ*, *Đối tượng nhận* (hộ) và *Mặt hàng*, *ĐVT* của từng dòng là chữ chỉ đọc; thủ kho **chỉ** chọn **Kho xuất, Số lô, Số lượng** (`VTCP-BR-06`, `VTXK-AC-01.6b`; không thêm hay xoá dòng) rồi Ghi sổ; sau Ghi sổ khoá hẳn (`VTCP-AC-03.3b`). `Alert` `info` đầu trang "Phiếu sinh từ phiếu yêu cầu cấp phát {{docNo}}…" kèm liên kết sang phiếu gốc. Xoá được khi còn `Khởi tạo` (`VTCP-AC-03.9`). Các loại hệ thống sinh khác (Xuất điều chuyển, Xuất kiểm kê, Chốt sổ năm tài chính, …) khoá hẳn theo CT7.

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề · mô tả · nhãn menu | Phiếu xuất kho nguyên vật liệu · Ghi nhận vật tư xuất kho theo lô; ghi sổ để giảm tồn. | `nongNghiep.materialIssues.title` · `.description` · `menu.nong-nghiep-material-issues` |
| Nút chính · ô tìm | Thêm phiếu xuất kho · Tìm theo số phiếu | `nongNghiep.materialIssues.action.add` · `.search.label` |
| Cột | Số phiếu xuất · Loại nghiệp vụ · Kho xuất · Số dòng · Ngày xuất kho · Đối tượng nhận · Trạng thái | `nongNghiep.materialIssues.column.docNo` · `.businessType` · `.warehouse` · `.lineCount` · `.docDate` · `.recipient` · `.status` |
| Trường lọc | Thời gian · Loại nghiệp vụ · Trạng thái · Năm tài chính | `nongNghiep.materialIssues.filter.period` · `.businessType` · `.status` · `.fiscalYear` |
| Mười loại nghiệp vụ | Xuất cấp phát cho Nhóm sản xuất · Xuất cấp phát cho Nông hộ · Xuất hủy · Xuất trả · Xuất sử dụng · Xuất trả Nhà cung cấp · Xuất khác · Xuất điều chuyển · Xuất kiểm kê · Chốt sổ năm tài chính | `nongNghiep.materialIssues.businessType.toGroup` · `.toHousehold` · `.discard` · `.return` · `.use` · `.toSupplier` · `.other` · `.transfer` · `.stocktake` · `.fiscalClose` |
| Tiêu đề trang Thêm · Sửa · xem | Thêm phiếu xuất kho · Sửa phiếu xuất kho · Phiếu xuất kho {{docNo}} | `nongNghiep.materialIssues.form.titleCreate` · `.titleEdit` · `.detail.title` |
| Nhãn ô đầu phiếu | Số phiếu xuất kho · Ngày xuất kho · Đối tượng nhận | `nongNghiep.materialIssues.form.field.docNo` · `.docDate` · `.recipient` |
| Cột dòng — kho · đơn vị | Kho xuất · Đơn vị tính xuất | `nongNghiep.materialIssues.form.line.warehouse` · `.line.unit` |
| Dải phiếu sinh từ yêu cầu cấp phát | Phiếu sinh từ phiếu yêu cầu cấp phát {{docNo}}. Hãy chọn kho, lô rồi ghi sổ. | `nongNghiep.materialIssues.notice.fromRequisition` |
| Lỗi thiếu đối tượng nhận | Vui lòng chọn nhóm sản xuất nhận hàng. | `nongNghiep.materialIssues.validation.recipientRequired` |
| Rỗng — chưa có · không có kết quả | Chưa có phiếu xuất kho. · Không có phiếu xuất kho phù hợp. | `nongNghiep.materialIssues.empty.title` · `.noResults.title` |
| Lỗi tải danh sách | Không tải được danh sách phiếu xuất kho | `nongNghiep.materialIssues.error.loadFailed` |

### Trạng thái

Như CT1–CT3. Thêm: ô Số lô disabled tới khi chọn Kho xuất và Mặt hàng; hướng dẫn `nongNghiep.chung.chon.chonTruoc`. Lô không còn tồn khi người khác vừa xuất hết: máy chủ báo vượt tồn lúc Ghi sổ (CT6).

### Responsive

Như CT2/K13. Dòng xuất có tới tám ô: dưới `$bp-md` xếp một cột; ô *Tồn kho* là chữ phụ nằm ngay dưới ô Lô, không mất.

### Icon

Bảng [Icons.md](../Icons.md) §5: `add`, `edit`, `delete`, `accept`, `expense-report` (menu). Không icon riêng.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Ô Đối tượng nhận** (`P3-Q14`): nguồn có cột trên danh sách nhưng không có ô ở form; spec thêm ô, chỉ nhóm sản xuất ở loại tạo tay. *Ai trả lời:* `ba-analyst`.
2. **Phiếu cấp phát nông hộ sửa được một phần** (mục trên): BA đã chốt ngoại lệ có tên ở `KHO-BR-11`, `VTCP-BR-06` — chỉ kho, lô, số lượng; hộ và mặt hàng cố định. *Ai trả lời:* đã chốt.
3. **Cột "Thời gian cập nhật" của nguồn** không rõ nghĩa — spec bỏ (thay bằng "Ngày sửa cuối" ở nhóm Thông tin hệ thống). *Ai trả lời:* `ba-analyst`.

---

## 3. Phiếu điều chuyển kho (`/nong-nghiep/material-transfers`)

Menu tên "Phiếu điều chuyển kho" (nguồn đặt tên menu "Phiếu yêu cầu điều chuyển kho" — **không có bước duyệt**, `VTDC-BR-03`, `P3-Q17`).

### Sơ đồ bố cục

**Theo CT1–CT4**; khoá `nongNghiep.materialTransfers.*`. Khác khuôn:

- **Danh sách:** cột Số phiếu điều chuyển · Số dòng · Ngày điều chuyển · Trạng thái (**Khởi tạo** `info` · **Đã điều chuyển** `success`). Không cột Loại nghiệp vụ (một loại). Lọc: Thời gian, Trạng thái.
- **Trang phiếu:** không ô *Loại nghiệp vụ*; *Ngày điều chuyển*; Ghi chú ≤ 1000; tệp theo [`document-attachments.md`](../../contracts/du-an/document-attachments.md) §1. **Nút chân [Điều chuyển…]** thay [Ghi sổ…] (cùng quyền Ghi sổ, `P3-Q17` tên nút do spec đặt); hộp xác nhận `warning`: "Thực hiện điều chuyển phiếu {{docNo}}? Hàng trừ khỏi kho xuất và cộng vào kho nhập; phiếu bị khoá." Thành công: trạng thái **Đã điều chuyển**, toast `…toast.transferred`; hệ thống sinh **một phiếu xuất điều chuyển và một phiếu nhập điều chuyển** (CT7, `KHO-BR-11`) — trang xem có khối **"Chứng từ sinh ra"** với hai liên kết.
- **Khối dòng hàng** (CT4, điều chuyển): Kho xuất* → Mặt hàng* → Số lô → *Hạn sử dụng* (tự điền) · *Tồn kho* (chữ phụ) → Số lượng* → ĐVT xuất* → **Kho nhập*** → ĐVT nhập*. Ô *Kho nhập* **loại bỏ kho đã chọn ở Kho xuất của chính dòng đó** khỏi danh sách (K5; `VTDC-AC-01.4`, `VTDC-TB-01`); mỗi dòng có cặp kho riêng (một phiếu chuyển nhiều cặp kho). Lô sang kho nhập giữ **số lô và hạn** của lô nguồn; cùng lô đã có ở kho nhập thì cộng dồn (`VTDC-AC-01.10`) — giao diện không có ô nhập lô cho kho nhập.
- **Quy đổi đơn vị** (`VTDC-AC-01.6`): ĐVT nhập khác ĐVT xuất → máy chủ quy đổi theo bảng danh mục; không quy đổi được → lỗi dưới ô ĐVT nhập của dòng (`KHO-TB-06`).
- **Xuất vượt tồn** (`VTDC-AC-01.3`): lỗi `KHO-TB-02` ở Lưu (kiểm sớm) và Điều chuyển; không kho nào đổi.

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề · mô tả · nhãn menu | Phiếu điều chuyển kho · Chuyển vật tư giữa các kho của đơn vị; thực hiện điều chuyển để đổi tồn hai kho. | `nongNghiep.materialTransfers.title` · `.description` · `menu.nong-nghiep-material-transfers` |
| Nút chính · ô tìm | Thêm phiếu điều chuyển · Tìm theo số phiếu | `nongNghiep.materialTransfers.action.add` · `.search.label` |
| Cột | Số phiếu điều chuyển · Số dòng · Ngày điều chuyển · Trạng thái | `nongNghiep.materialTransfers.column.docNo` · `.lineCount` · `.docDate` · `.status` |
| Trường lọc | Thời gian · Trạng thái | `nongNghiep.materialTransfers.filter.period` · `.status` |
| Hai trạng thái | Khởi tạo · Đã điều chuyển | `nongNghiep.chung.chungTu.trangThai.khoiTao` · `nongNghiep.materialTransfers.status.transferred` |
| Tiêu đề trang Thêm · Sửa · xem | Thêm phiếu điều chuyển · Sửa phiếu điều chuyển · Phiếu điều chuyển {{docNo}} | `nongNghiep.materialTransfers.form.titleCreate` · `.titleEdit` · `.detail.title` |
| Nhãn ô đầu phiếu | Số phiếu điều chuyển · Ngày điều chuyển | `nongNghiep.materialTransfers.form.field.docNo` · `.docDate` |
| Cột dòng — kho xuất · kho nhập · đơn vị xuất · đơn vị nhập | Kho xuất · Kho nhập · Đơn vị tính xuất · Đơn vị tính nhập | `nongNghiep.materialTransfers.form.line.fromWarehouse` · `.line.toWarehouse` · `.line.fromUnit` · `.line.toUnit` |
| Nút điều chuyển · hộp — tiêu đề · mô tả · nút | Điều chuyển… · Thực hiện điều chuyển phiếu {{docNo}}? · Hàng trừ khỏi kho xuất và cộng vào kho nhập; phiếu bị khoá, không sửa và không xoá. · Điều chuyển | `nongNghiep.materialTransfers.action.execute` · `.execute.title` · `.execute.message` · `.execute.confirm` |
| Toast điều chuyển xong | Đã điều chuyển phiếu {{docNo}}, {{count}} dòng. | `nongNghiep.materialTransfers.toast.transferred` |
| Khối chứng từ sinh ra | Chứng từ sinh ra | `nongNghiep.materialTransfers.detail.generated` |
| Rỗng — chưa có · không có kết quả | Chưa có phiếu điều chuyển. · Không có phiếu điều chuyển phù hợp. | `nongNghiep.materialTransfers.empty.title` · `.noResults.title` |
| Lỗi tải danh sách | Không tải được danh sách phiếu điều chuyển | `nongNghiep.materialTransfers.error.loadFailed` |

### Trạng thái

Như CT1–CT3, kèm: ô *Kho nhập* `disabled` tới khi chọn *Kho xuất* của dòng.

### Responsive

Như CT2/K13. Dòng chín ô khi mọi công tắc bật: dưới `$bp-md` xếp một cột, hai cụm *xuất* và *nhập* nối tiếp theo thứ tự đọc.

### Icon

Bảng [Icons.md](../Icons.md) §5: `add`, `edit`, `delete`, `accept` ([Điều chuyển…]), `compare` (menu). Không icon riêng.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Tên nút "Điều chuyển…"** (`VTDC-AC-01.2`: nguồn chỉ có `Lưu`, không biết nút thực hiện tên gì). *Ai trả lời:* `ba-analyst`.
2. **Tên menu là "yêu cầu" mà không có bước duyệt** (`P3-Q17`) — spec đặt tiêu đề màn "Phiếu điều chuyển kho". *Ai trả lời:* người dùng.
3. **Hao hụt khi chuyển không ghi** (`VTDC-BR-04`). *Ai trả lời:* `ba-analyst`.

---

## 4. Kiểm kê kho (`/nong-nghiep/material-stocktakes`)

Khác ba phiếu trên ở chỗ **dòng hàng không do người dùng thêm** mà do **"Lấy dữ liệu sổ sách"** đổ vào; người dùng chỉ nhập **tồn thực tế** và **lý do**. Chốt bằng **[Cân bằng…]** (nút nguồn `Chốt sổ`, coi là bước cân bằng — `P3-Q25`). Trạng thái **Đang kiểm kê** `info` → **Đã cân bằng** `success`.

### Sơ đồ bố cục

**Danh sách theo CT1**; khoá `nongNghiep.materialStocktakes.*`. Khác:

- **Cột:** Mã kiểm kê (ghim trái, liên kết) · Đợt kiểm kê · Kho kiểm kê · Số mã vật tư · Người tạo phiếu · Trạng thái. Lọc: **Kho** (`Combobox` chọn nhiều — `VTKK-AC-03.1`), Trạng thái; ô tìm theo Mã kiểm kê. Nút chính "Lập đợt kiểm kê". Hành động `edit`, `delete` chỉ ở **Đang kiểm kê**; **Đã cân bằng** không nút (`VTKK-AC-02.5`).

**Trang đợt kiểm kê** (`/new`, `/:id`, `/:id/edit`) — theo CT2, CT3 nhưng khối dòng là **bảng nhập**:

```text
- core-object-page navigation="anchors"
  - section "Thông tin chung" — core-grid hai cột:
      - Mã kiểm kê — FormField readonly "Tự sinh khi lưu" (CT5)
      - Kho kiểm kê* — Combobox; kho Hoạt động; disabled khi Sửa và khi đã có dòng sổ sách (đổi kho phải lấy lại sổ)
      - Tên đợt kiểm kê* — coreInput · Thời gian kiểm kê* — core-date-picker · Ghi chú — textarea (≤ 1000)
  - section "Tệp đính kèm" — khối tệp K6: theo [`document-attachments.md`](../../contracts/du-an/document-attachments.md) §1
  - section "Danh sách nguyên vật liệu"
      - hàng công cụ (core-inline): Button secondary icon `refresh` "Lấy dữ liệu sổ sách" (disabled tới khi chọn Kho kiểm kê, hướng dẫn "Chọn kho trước."; VTKK-TB-02) · ô tìm cục bộ (Search) · Combobox "Loại vật tư" clearable
      - bảng nhập — <table> thật cùng lớp coreTable, <caption> ẩn:
          cột chỉ đọc: Mặt hàng · Số lô (khi bật lô) · Hạn sử dụng (khi bật hạn) · Đơn vị tính · Tồn sổ sách
          cột nhập: Tồn thực tế* (coreInput decimal, ≥ 0) · Lý do (textarea một dòng; bắt buộc khi chênh ≠ 0)
          cột tính: Chênh lệch (= thực tế − sổ sách, có dấu +/−, kèm chữ "Thừa"/"Thiếu"; không chỉ màu)
      - chân bảng — chữ phụ "{{n}} dòng chênh lệch" (không aria-live)
  - [coreObjectPageFooter] — [Huỷ] · [Cân bằng…] (secondary, icon `accept`; quyền Ghi sổ) · [Lưu] (primary, ngoài cùng phải)
```

- **Lấy dữ liệu sổ sách** (`VTKK-AC-01.1`): đổ **mọi dòng tồn** của kho (theo lô) với Tồn thực tế **trống**; chưa chọn kho: bảng hiện "Không tìm thấy nguyên vật liệu nào" (nguồn `VTKK-AC-01.10`). Bấm lần hai khi đã nhập thực tế (`VTKK-AC-01.9`, `P3-Q26`): hộp xác nhận mức `warning` "Lấy lại sổ sách sẽ xoá số tồn thực tế đã nhập. Tiếp tục?" — làm mới và xoá số đã nhập.
- **Không có nút "Thêm dòng" và không thêm dòng ngoài sổ** (`VTKK-AC-01.15`, `VTKK-BR-06`; người dùng chốt 2026-12-02): thanh công cụ của bảng chỉ có [Lấy dữ liệu sổ sách], ô tìm và lọc *Loại vật tư*; dòng chỉ đến từ lần lấy sổ. Lúc [Lưu], dòng nào không khớp một dòng tồn hiện hành khác 0 của kho (kể cả dòng đã lưu mà tồn về 0 trong lúc chờ — `VTKK-AC-01.17`) bị máy chủ từ chối: lỗi hiện ở chính dòng đó, người dùng bấm [Lấy dữ liệu sổ sách] để lấy lại (mục *Mã lỗi → chỗ hiện* dưới).
- **Bảng nhập không là khối K5:** hàng trăm dòng theo lô, nên là **bảng với ô nhập mỗi dòng** (ngoại lệ có tên, mục dưới). Mỗi ô nhập có `aria-label` "Tồn thực tế, {{matHang}}, lô {{soLo}}" (không nhãn nhìn thấy lặp); ô lỗi hiện chữ lỗi dưới ô (icon cộng chữ) và `aria-describedby`. Lọc và tìm cục bộ chỉ ẩn dòng, **không xoá** số đã nhập (khi kiểm thấy dòng lỗi bị ẩn thì lọc bị bỏ — mục *Trạng thái*). Từ 100 dòng trở lên bảng **phân trang cục bộ** (`Pagination`, cỡ 50 · 100); số chênh lệch và lỗi đếm toàn bộ dòng, không chỉ trang đang xem. Ngân sách DOM chưa đo ([ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md)).
- **[Lưu]** (`VTKK-AC-01.8`): đợt **Đang kiểm kê**; kiểm đủ ô như Cân bằng — mọi dòng có Tồn thực tế (`VTKK-AC-01.4`), không âm (`01.5`), dòng chênh ≠ 0 có Lý do (`VTKK-AC-01.3`, `P3-Q25`). Một kho **một đợt đang kiểm kê** (`VTKK-BR-04`, `P3-Q26`): đợt thứ hai bị chặn `VTKK-TB-03` bằng hộp `warning` nêu mã đợt đang dở.
- **[Cân bằng…]** (`VTKK-AC-02.1`): hộp xác nhận `warning`: "Cân bằng kho {{kho}}? Tồn trong sổ sẽ bằng số thực tế. Hệ thống sinh phiếu xuất kiểm kê ({{x}} dòng thiếu) và phiếu nhập kiểm kê ({{y}} dòng thừa), đã ghi sổ; đợt bị khoá." Đợt không có dòng chênh vẫn cân bằng được, **không** sinh phiếu (`VTKK-AC-02.2`). Chênh lệch tính trên **số sổ sách lúc lấy**; tồn đã đổi từ lúc lấy → từ chối `VTKK-TB-04` bằng hộp `warning` "Tồn sổ đã đổi từ lúc lấy. Hãy lấy lại dữ liệu sổ sách.", sau khi đóng focus về nút *Lấy dữ liệu sổ sách* (`VTKK-AC-02.3`). Thành công: `/:id` ở **Đã cân bằng**, toast, khối **"Chứng từ sinh ra"** có liên kết tới phiếu xuất/nhập kiểm kê (hệ thống sinh, CT7; `VTKK-AC-02.4`).
- **Trang xem** (CT3): `Descriptions` + bảng dòng chỉ đọc (cột chênh, lý do); đợt **Đã cân bằng** không thanh chân (`VTKK-AC-02.5`).

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề · mô tả · nhãn menu | Kiểm kê kho · Đối chiếu số tồn trong sổ với số đếm thực tế và cân bằng kho. | `nongNghiep.materialStocktakes.title` · `.description` · `menu.nong-nghiep-material-stocktakes` |
| Nút chính · ô tìm | Lập đợt kiểm kê · Tìm theo mã kiểm kê | `nongNghiep.materialStocktakes.action.add` · `.search.label` |
| Cột | Mã kiểm kê · Đợt kiểm kê · Kho kiểm kê · Số mã vật tư · Người tạo phiếu · Trạng thái | `nongNghiep.materialStocktakes.column.docNo` · `.name` · `.warehouse` · `.itemCount` · `.createdBy` · `.status` |
| Trường lọc | Kho kiểm kê · Trạng thái | `nongNghiep.materialStocktakes.filter.warehouse` · `.status` |
| Hai trạng thái | Đang kiểm kê · Đã cân bằng | `nongNghiep.materialStocktakes.status.counting` · `.status.balanced` |
| Tiêu đề trang Thêm · Sửa · xem | Lập đợt kiểm kê · Sửa đợt kiểm kê · Đợt kiểm kê {{docNo}} | `nongNghiep.materialStocktakes.form.titleCreate` · `.titleEdit` · `.detail.title` |
| Nhãn ô đầu phiếu | Mã kiểm kê · Kho kiểm kê · Tên đợt kiểm kê · Thời gian kiểm kê | `nongNghiep.materialStocktakes.form.field.docNo` · `.warehouse` · `.name` · `.takenAt` |
| Khối dòng — nút lấy sổ · ô tìm · lọc | Lấy dữ liệu sổ sách · Tìm nguyên vật liệu · Loại vật tư | `nongNghiep.materialStocktakes.form.action.loadBook` · `.search.label` · `.filter.itemType` |
| Cột bảng nhập | Tên nguyên vật liệu · Số lô · Hạn sử dụng · Đơn vị tính · Tồn sổ sách · Tồn thực tế · Chênh lệch · Lý do | `nongNghiep.materialStocktakes.form.line.item` · `.line.lot` · `.line.expiry` · `.line.unit` · `.line.book` · `.line.actual` · `.line.diff` · `.line.reason` |
| Chênh lệch — thừa · thiếu | Thừa {{n}} · Thiếu {{n}} | `nongNghiep.materialStocktakes.form.diff.over` · `.diff.under` |
| `aria-label` ô nhập thực tế · lý do | Tồn thực tế, {{item}}, lô {{lot}} · Lý do chênh lệch, {{item}}, lô {{lot}} | `nongNghiep.materialStocktakes.form.line.actualLabel` · `.line.reasonLabel` |
| Chữ phụ số dòng chênh | {{count}} dòng chênh lệch | `nongNghiep.materialStocktakes.form.diffCount` |
| Chưa chọn kho · bảng trống | Chọn kho trước. · Không tìm thấy nguyên vật liệu nào. | `nongNghiep.materialStocktakes.form.hint.pickWarehouse` · `.table.empty` |
| Hộp lấy lại sổ sách — tiêu đề · mô tả | Lấy lại dữ liệu sổ sách? · Số tồn thực tế đã nhập sẽ bị xoá. | `nongNghiep.materialStocktakes.reload.title` · `.reload.message` |
| Nút cân bằng · hộp — tiêu đề · mô tả · nút | Cân bằng… · Cân bằng kho {{kho}}? · Tồn trong sổ sẽ bằng số thực tế. Hệ thống sinh phiếu xuất kiểm kê ({{under}} dòng thiếu) và phiếu nhập kiểm kê ({{over}} dòng thừa); đợt bị khoá. · Cân bằng | `nongNghiep.materialStocktakes.action.balance` · `.balance.title` · `.balance.message` · `.balance.confirm` |
| Toast lưu · cân bằng | Đã lưu đợt kiểm kê {{docNo}}. · Đã cân bằng kho theo đợt {{docNo}}. | `nongNghiep.materialStocktakes.toast.saved` · `.toast.balanced` |
| Lỗi thiếu số thực tế · âm · thiếu lý do | Vui lòng nhập tồn thực tế. · Tồn thực tế không được âm. · Dòng chênh lệch phải có lý do. | `nongNghiep.materialStocktakes.validation.actualRequired` · `.validation.actualNegative` · `.validation.reasonRequired` |
| Hộp: kho đang có đợt dở · tồn sổ đã đổi | Kho đang có đợt kiểm kê {{docNo}} chưa cân bằng. · Tồn sổ đã đổi từ lúc lấy dữ liệu. Hãy lấy lại dữ liệu sổ sách. | `nongNghiep.materialStocktakes.error.openStocktake` · `.error.bookChanged` |
| Khối chứng từ sinh ra | Chứng từ sinh ra | `nongNghiep.materialStocktakes.detail.generated` |
| Rỗng — chưa có · không có kết quả | Chưa có đợt kiểm kê. · Không có đợt kiểm kê phù hợp. | `nongNghiep.materialStocktakes.empty.title` · `.noResults.title` |
| Lỗi tải danh sách | Không tải được danh sách kiểm kê | `nongNghiep.materialStocktakes.error.loadFailed` |

### Trạng thái

Như CT1–CT3. Riêng bảng nhập: **mặc định** — dòng đã lấy; **đang tải** — nút *Lấy dữ liệu sổ sách* `loading`, bảng giữ nguyên (lần lấy đầu: vùng bảng `Skeleton` sau khung trễ LW14); **rỗng** — chưa chọn kho / kho chưa có tồn: câu "Không tìm thấy nguyên vật liệu nào." (không `EmptyState`, không nút); **lỗi lấy sổ** — `Alert` `danger` trên bảng kèm "Thử lại"; **kiểm tra dữ liệu** — lỗi ô theo dòng, tóm tắt "n dòng chưa hợp lệ" ở đầu khối (không `aria-live`), khi kiểm (bấm [Lưu] hay [Cân bằng…], trước khi gửi) còn dòng lỗi **và đầu phiếu đã hợp lệ** thì đưa dòng lỗi đầu tiên vào trang đang xem — **bỏ ô tìm và lọc *Loại vật tư*** nếu chúng đang ẩn dòng đó (số đã nhập không mất), rồi sang **trang cục bộ** chứa nó — và focus vào ô lỗi của dòng; đầu phiếu còn lỗi thì focus vào ô đầu phiếu lỗi đầu tiên và **không đụng** tới lọc, trang của bảng.

### Mã lỗi → chỗ hiện (kiểm kê)

Mã lấy từ card [`material-stocktakes.md`](../../contracts/du-an/material-stocktakes.md) §5–§7; cột *Chỗ hiện* là của spec này. Mã dùng chung và các mã `STOCK_DOCUMENT` ở CT11 ([61](./61-nong-nghiep-pha3-khung-menu-khuon-chung-tu-kho.md)) giữ nguyên. Câu của mã máy chủ đọc ở khoá `loi.<mã>`.

| Tình huống (nguồn) | Mã | Chỗ hiện | Cờ |
| --- | --- | --- | --- |
| Dòng chênh ≠ 0 thiếu lý do (`VTKK-TB-01`) | `NONGNGHIEP.STOCKTAKE.REASON_REQUIRED` (`fieldErrors` `Lines[n].Reason`) | Dưới ô *Lý do* của dòng | Có — Lưu, Cân bằng |
| **Dòng không có trong sổ sách của kho** (`VTKK-TB-05`, `VTKK-BR-06`; người dùng chốt 2026-12-02) | `NONGNGHIEP.STOCKTAKE.LINE_NOT_IN_BOOK` (`fieldErrors` `Lines[n]`; không `messageParams`) | **Ở dòng đó** của bảng nhập: chữ lỗi mức dòng (icon cộng chữ, `aria-describedby` trên ô *Tồn thực tế* của dòng) kèm lời chỉ lối "Hãy lấy lại dữ liệu sổ sách."; dòng đầu tiên bị báo nhận focus (như *Kiểm tra dữ liệu* ở mục *Trạng thái*); mỗi dòng bị báo đếm vào "n dòng chưa hợp lệ" | Có — Lưu |
| Kho đã có đợt kiểm kê dở (`VTKK-TB-03`) | `NONGNGHIEP.STOCKTAKE.ACTIVE_EXISTS` (422; `messageParams` `DocNo`) | Hộp thông báo `warning` nêu mã đợt đang dở | Có — Lưu |
| Tồn sổ đã đổi từ lúc lấy (`VTKK-TB-04`) | `NONGNGHIEP.STOCKTAKE.STALE_BOOK` (422; `messageParams` `ItemCode`, `LotNo`, `BookQuantity`, `CurrentQuantity`) | Hộp thông báo `warning`; focus về nút [Lấy dữ liệu sổ sách] sau khi đóng | Có — Cân bằng |
| Sửa hay xoá đợt đã cân bằng (`VTKK-AC-02.5`) | `NONGNGHIEP.STOCKTAKE.ALREADY_BALANCED` (409) | Hộp thông báo `warning`, trang tải lại | Có — Sửa, Xoá |

Câu: `loi.NONGNGHIEP.STOCKTAKE.LINE_NOT_IN_BOOK` — Dòng này không còn trong sổ sách của kho. Hãy lấy lại dữ liệu sổ sách.

### Responsive

Như CT2/K13. Bảng nhập **cuộn ngang** trong khung, cột *Tên nguyên vật liệu* ghim trái; hàng công cụ xuống dòng. Không cột nào ẩn.

### Icon

Bảng [Icons.md](../Icons.md) §5: `add`, `edit`, `delete`, `refresh` (Lấy dữ liệu sổ sách), `accept` ([Cân bằng…]), `status-completed` (menu). Không icon riêng.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Bảng nhập thay khối K5** (hàng trăm dòng theo lô): ghép `Table` + ô nhập, chưa là component Core — cùng *Cần chốt chung* 2 của [61](./61-nong-nghiep-pha3-khung-menu-khuon-chung-tu-kho.md). Ngoại lệ `nghiep-vu` (nhập số trên bảng dài). *Ai trả lời:* người dùng.
2. **"Chốt sổ" của nguồn là bước Cân bằng** (`P3-Q25`): spec đặt tên nút [Cân bằng…], trạng thái *Đã cân bằng*. *Ai trả lời:* `ba-analyst`.
3. **Lấy lại sổ sách xoá số thực tế đã nhập** (`P3-Q26`). *Ai trả lời:* `ba-analyst`.
4. **Lý do bắt buộc khi chênh ≠ 0** (`P3-Q25`) và **kho một đợt dở** (`P3-Q26`) là giả định. *Ai trả lời:* `ba-analyst`.
5. **Câu chữ:** đã duyệt (người dùng 2026-12-04).

---

## Ngoại lệ so với khuôn danh sách của Core

| # | Chỗ | Khuôn | Màn này | Lý do | Vì sao |
| --- | --- | --- | --- | --- | --- |
| 1 | Bảng nhập tồn thực tế của kiểm kê | K5: khối dòng lặp, ô nhãn nhìn thấy lặp ở mỗi dòng | `<table>` có ô nhập mỗi dòng, `aria-label` thay nhãn lặp, phân trang cục bộ từ 100 dòng | `nghiep-vu` | Kho có hàng trăm dòng theo lô; nhãn lặp mỗi dòng không đọc được. Chưa có component lưới sửa tại chỗ |

## Phân quyền theo nút

Theo [61](./61-nong-nghiep-pha3-khung-menu-khuon-chung-tu-kho.md) (đúng quyền, đúng trạng thái, đúng phạm vi); khoá ở mục *Quyền* của từng tệp menu. Riêng: **[Điều chuyển…]** và **[Cân bằng…]** dùng quyền Ghi sổ (`post`) của menu tương ứng (`VTKK-AC-02.6`: có `update` mà không có `post` thì không có nút Cân bằng).

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: màn Module, không có seam `CORE_SCREEN_EXT`.
