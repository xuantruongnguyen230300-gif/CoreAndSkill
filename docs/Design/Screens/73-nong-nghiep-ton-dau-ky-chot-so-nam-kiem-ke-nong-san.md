---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green — Tồn đầu kỳ, chốt sổ năm (kết chuyển) và Kiểm kê kho nông sản (Pha 5) — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28 cho Pha 5 của module `nong-nghiep`. Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; bảng dưới khai phần đã mở source ra so (2026-12-03), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). **Ngoài câu chữ (người dùng duyệt 2026-12-04), người dùng chưa duyệt gì trong tệp này**; lựa chọn là mặc định đơn giản nhất của `design-expert` theo lời giao "không dừng hỏi", chỗ cần nhìn lại ở *Cần chốt*. Chỉ dùng token ngữ nghĩa.

| Có thật hôm nay (đối chiếu 2026-12-03) | Sẽ thành / chưa khớp |
| --- | --- |
| Tồn đầu kỳ và kiểm kê nông sản dùng lại tuyến của kho vật tư: `src/FE/src/app/modules/nong-nghiep/produce-opening-stocks/produce-opening-stocks.routes.ts` — `openingStockRoutes(PRODUCE_OPENING_STOCKS_SCREEN)`; `src/FE/src/app/modules/nong-nghiep/produce-stocktakes/produce-stocktakes.routes.ts` — `stocktakeRoutes(PRODUCE_STOCKTAKE_SCREEN)` | Cột phân loại, mùa vụ, hộp Kết chuyển nông sản, câu chữ: chưa đối chiếu từng câu |
| Khối tệp theo bộ chung của thẻ [`document-attachments.md`](../../contracts/du-an/document-attachments.md) §1: `src/FE/src/app/modules/nong-nghiep/shared/models/document-attachment.model.ts` — `'produce-opening-stocks': of('nong-nghiep-produce-opening-stock'),`, `'produce-stocktakes': of('nong-nghiep-produce-stocktake'),` | Khớp phần khối tệp |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp; bảng trên chỉ phủ phần đã mở.

Ba nhóm màn của kho nông sản: **tồn đầu kỳ** (khai báo số tồn có sẵn một kho một năm), **kết chuyển năm** (chốt sổ năm tài chính, sinh phiếu xuất/nhập `Chốt sổ năm tài chính` và tồn đầu kỳ năm sau) và **kiểm kê** (đối chiếu tồn sổ và tồn thực tế, cân bằng). Mỗi màn **đi đúng bản vật tư của Pha 3** — tồn đầu kỳ và kết chuyển ở [63-nong-nghiep-ton-dau-ky-ket-chuyen-kho.md](./63-nong-nghiep-ton-dau-ky-ket-chuyen-kho.md), kiểm kê ở [64](./64-nong-nghiep-phieu-nhap-xuat-dieu-chuyen-kiem-ke-vat-tu.md) mục 4 — trên khuôn CT1–CT13 ([61](./61-nong-nghiep-pha3-khung-menu-khuon-chung-tu-kho.md)) cộng NS1–NS8 ([70](./70-nong-nghiep-pha5-khung-menu-kho-nong-san-cau-hinh-kho.md)); **tệp này chỉ nêu chỗ khác**. Nền: K1–K15 ([44](./44-nong-nghiep-khuon-man-danh-muc.md)), C1–C10 ([52](./52-nong-nghiep-pha2-khung-menu-khuon-chung.md)).

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); nhóm *Quản lý kho nông sản*, các mục *Tồn kho nông sản đầu kỳ*, *Kiểm kê kho nông sản*
> **Quyền:** mục *Quyền* của [`nong-san-ton-dau-ky`](../../../spec/nong-nghiep/nong-san-ton-dau-ky/business-rules.md) (Xem, Khai báo / Lưu nháp, Sửa, Xoá, **Chốt sổ** nếu `P5-Q12` có chốt, **Kết chuyển kho** theo giả định) và [`nong-san-kiem-ke`](../../../spec/nong-nghiep/nong-san-kiem-ke/business-rules.md) (Xem, Thêm, Sửa, Xoá, **Cân bằng** = `post`); ẩn nút theo `CH-BR-08`. Bảng *Phân quyền theo nút* cuối tệp

**Nguồn nghiệp vụ:** `NSTK-US-01…03`, `NSTK-AC-…`, `NSTK-BR-01…02`; `NSKK-US-01`, `NSKK-AC-…`, `NSKK-BR-01`, `NSKK-TB-01`; luật kho `KHO-BR-09`, `KHO-BR-18`, `KHO-BR-19`, `KHO-TB-01…08`; bản vật tư `VTTK-*`, `VTKK-*`. Giả định `P3-Q22…Q26`, `P5-Q02`, `P5-Q03`, `P5-Q11…Q13`. **Tên không gian dịch:** `nongNghiep.produceOpeningStocks.*`, `nongNghiep.produceStocktakes.*`; câu chung `nongNghiep.chung.chungTu.*`, `nongNghiep.chung.nongSan.*`.

---

## Danh sách tồn đầu kỳ nông sản (`/nong-nghiep/produce-opening-stocks`)

### Sơ đồ bố cục

Đúng [63](./63-nong-nghiep-ton-dau-ky-ket-chuyen-kho.md) mục *Danh sách tồn đầu kỳ* (định danh là **(kho, năm tài chính)**, không "số phiếu"). Khác:

```text
- core-data-grid fill
  - Toolbar attached
    - nhóm trái: ô tìm "Mã hoặc tên kho" · Bộ lọc + chip — trường: Năm tài chính (select; năm có bản ghi — NSTK-AC-03.1) · Trạng thái (Chưa chốt sổ · Đã chốt sổ)
    - nhóm phải: nút "…" mang liên kết phụ "Kết chuyển kho…" (config.links; chỉ khi có quyền Kết chuyển — K10) · vạch ngăn · Button primary "Khai báo" icon `add` → /new
  - cột (NSTK-AC-01.5): Kho (Mã kho + Tên kho; ghim trái, liên kết sang /:id; sắp xếp) · Năm tài chính (sắp xếp, mặc định GIẢM DẦN) · Trạng thái (core-tag) · cột hành động
      (KHÁC vật tư: KHÔNG cột Loại nghiệp vụ, Kỳ chốt, Số vật tư, Người phụ trách; KHÔNG lọc Loại nghiệp vụ, Người phụ trách)
  - cột hành động: `edit`, `delete` — CHỈ bản Chưa chốt sổ; bản Đã chốt sổ không nút
```

- **Tông trạng thái:** *Chưa chốt sổ* `info` · *Đã chốt sổ* `success` (CT9). Dòng do **kết chuyển** sinh (nếu có) mang thêm `core-tag` `none` "Hệ thống sinh" cạnh kho.
- **Lối vào "Kết chuyển kho…"** do BA chốt 2026-11-28 (giữ như vật tư): nguồn nông sản không có nút `Chuyển tự động`, spec đưa vào để đủ chốt sổ năm (`KHO-BR-19`, `NSTK-AC-02.5`).
- Hai ca rỗng, tải, lỗi, responsive: như 63, K12, K13; câu rỗng "chưa có" mời "Khai báo" (chỉ khi có quyền Thêm) và nút `secondary` "Kết chuyển kho…" (chỉ khi có quyền Kết chuyển) — như 63.

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề · mô tả màn | Tồn kho nông sản đầu kỳ · Khai báo số tồn nông sản có sẵn của từng kho theo năm tài chính. | `nongNghiep.produceOpeningStocks.title` · `.description` |
| Nút thêm · nhãn ô tìm · mục liên kết phụ | Khai báo · Mã hoặc tên kho · Kết chuyển kho… | `nongNghiep.produceOpeningStocks.create` · `.search` · `.carryForward.link` |
| Tiêu đề cột | Kho · Năm tài chính · Trạng thái | `nongNghiep.produceOpeningStocks.col.warehouse` · `.fiscalYear` · `.status` |
| Hai trạng thái | Chưa chốt sổ · Đã chốt sổ | `nongNghiep.chung.chungTu.trangThai.chuaChotSo` · `.daChotSo` |
| Rỗng — chưa có · không ra | Chưa có tồn đầu kỳ nào. Hãy khai báo tồn đầu kỳ cho kho đầu tiên. · Không có tồn đầu kỳ nào khớp. Hãy bỏ bớt từ khoá hoặc bộ lọc. | `nongNghiep.produceOpeningStocks.empty.firstUse` · `.noResults` |

### Trạng thái · Responsive · Icon · Ảnh màn hình

- **Trạng thái:** *mặc định · đang tải · lỗi* — K12; *rỗng — chưa có bản ghi* `first-use` (nút chỉ khi có quyền), *rỗng — lọc không ra* `no-results` + "Xoá tìm kiếm và bộ lọc", không mời thêm; *kiểm tra dữ liệu* không áp dụng ở danh sách; *không quyền* — thiếu Xem không thấy menu; thiếu Thêm không nút "Khai báo"; thiếu Kết chuyển không mục "Kết chuyển kho…" (mở tuyến bằng địa chỉ → đường chung 403).
- **Responsive:** K13 (không cột ẩn; "…" gộp theo bề rộng; "Khai báo" chỉ còn icon dưới `$bp-md`).
- **Icon:** `add`, `edit`, `delete`, `overflow`, `table-view` (menu) ([Icons.md](../Icons.md) §5.1). Không thêm icon.
- **Ảnh màn hình:** chưa có — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Chốt sổ năm và kết chuyển ở nông sản — đã chốt** (BA 2026-11-28): giữ **như vật tư** (hộp Kết chuyển, loại `Chốt sổ năm tài chính`, `KHO-BR-19`), dù nguồn nông sản không có nút `Chuyển tự động`. *Ai trả lời:* đã trả lời.

---

## Trang Khai báo / xem tồn đầu kỳ nông sản (`/new`, `/:id`, `/:id/edit`)

Theo [63](./63-nong-nghiep-ton-dau-ky-ket-chuyen-kho.md) mục *Trang Khai báo / xem tồn đầu kỳ* (biến thể của phiếu chứng từ kho: CT2, CT3, CT4; hai bước **Lưu nháp → Chốt sổ**, Chốt sổ **một chiều**, không "số phiếu"). Nguồn nông sản dùng **hộp** `Khai báo`; spec giữ **trang riêng** như vật tư vì bảng dòng nhiều ô (K4). Khác:

### Sơ đồ bố cục

```text
- core-object-page navigation="anchors"
  - section "Thông tin chung" — core-grid hai cột:
      - Kho nông sản* — Combobox, kho Hoạt động; disabled khi Sửa (định danh)
      - Năm tài chính* — select năm; disabled khi Sửa
      - Loại nghiệp vụ — FormField readonly "Khai báo lần đầu" (tự điền)
      - Ngày ghi nhận — core-date-picker, chọn sẵn hôm nay
      - Ghi chú — textarea[coreInput] span cả hàng, bộ đếm n/500
  - section "Tệp đính kèm" — khối tệp K6; giới hạn và bộ kiểu theo [`document-attachments.md`](../../contracts/du-an/document-attachments.md) §1
  - section "Danh sách nông sản" — khối dòng CT4, KHÔNG hàng lọc, KHÔNG ô Kho; mỗi dòng:
      Sản phẩm* (NS1) · Số lô* (khi bật lô) · Phân loại sản phẩm (NS2; khi bật) · Mùa vụ (khi bật mùa vụ) · Hạn sử dụng (khi bật hạn; KHÔNG bắt buộc — NSTK nguồn không có cột, NS4) · Số lượng tồn* · Đơn vị tính*
  - [coreObjectPageFooter] — [Huỷ] · [Chốt sổ…] (secondary, icon `accept`; quyền Chốt sổ) · [Lưu nháp] (primary, ngoài cùng phải)
```

- **Khác 63:** dòng có **Phân loại** và **Hạn sử dụng/Mùa vụ theo công tắc** của cấu hình kho nông sản (đọc một lần khi mở — CT4): công tắc tắt thì cột **vắng hẳn** (`NSTK-AC-02.3`), không ô trống bắt buộc. Công tắc `Quản lý theo lô hàng` tắt: không bắt buộc Số lô, tồn theo (kho, sản phẩm) (`NSTK-AC-01.3`); bật mà dòng thiếu lô → lỗi đúng ô (`NSTK-AC-01.3a`). **Phân loại bắt buộc khi công tắc bật** (`NSTK-AC-01.1`, mở rộng của spec — *Cần chốt* 2 tệp 70 điểm 3).
- **[Lưu nháp] / [Chốt sổ…] / khoá sau chốt / một khai báo mỗi (kho, năm) / đóng khi còn đổi / trang xem:** đúng 63 (bản `Chưa chốt sổ` tồn chưa đổi; Chốt sổ xác nhận mức `warning`, một chiều; trùng (kho, năm) bị chặn `VTTK-TB-01`, `NSTK-AC-01.4`). Trang xem loại `Chốt sổ năm tài chính` có khối **"Chứng từ chốt sổ năm"** (hai liên kết tới phiếu xuất và phiếu nhập do kết chuyển sinh — `KHO-BR-19`), mở như phiếu hệ thống sinh (CT7).
- **Nhãn nút:** nguồn nông sản có đúng ba nút `Hủy`, `Lưu nháp`, `Chốt sổ` (`NSTK-AC-02.1`) — trùng 63.

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề trang khai báo · xem | Khai báo tồn đầu kỳ nông sản · Tồn đầu kỳ {{kho}} · {{nam}} | `nongNghiep.produceOpeningStocks.form.titleNew` · `.titleView` |
| Nhãn ô | Kho nông sản · Năm tài chính · Loại nghiệp vụ · Ngày ghi nhận · Ghi chú | `nongNghiep.produceOpeningStocks.form.field.warehouse` · `.fiscalYear` · `.type` · `.date` · `.note` |
| Giá trị loại nghiệp vụ | Khai báo lần đầu · Chốt sổ năm tài chính | `nongNghiep.produceOpeningStocks.type.first` · `.type.carry` |
| Tên khối dòng · nhãn ô dòng riêng | Danh sách nông sản · Số lượng tồn | `nongNghiep.produceOpeningStocks.form.section.lines` · `.form.line.quantity` |
| Nút chân trang | Lưu nháp · Chốt sổ… | `nongNghiep.chung.nongSan.luuNhap` · `nongNghiep.produceOpeningStocks.form.close` |
| Chốt sổ — tiêu đề · mô tả · nút | Chốt sổ tồn đầu kỳ {{kho}} · {{nam}}? · Số tồn có hiệu lực ngay và bản khai báo bị khoá, không mở lại được. · Chốt sổ | `nongNghiep.produceOpeningStocks.close.title` · `.close.message` · `.close.confirm` |
| Toast lưu nháp · chốt sổ | Đã lưu nháp tồn đầu kỳ. Tồn kho chưa đổi. · Đã chốt sổ tồn đầu kỳ {{kho}} · {{nam}}. | `nongNghiep.produceOpeningStocks.toast.savedDraft` · `.toast.closed` |
| Lỗi đã có khai báo (kho, năm) | Kho này đã có tồn đầu kỳ năm {{nam}}. | `nongNghiep.produceOpeningStocks.error.duplicate` |
| Khối chứng từ chốt sổ năm — tên · hai hàng | Chứng từ chốt sổ năm · Phiếu xuất chốt sổ · Phiếu nhập chốt sổ | `nongNghiep.produceOpeningStocks.view.carryDocs` · `.view.issueDoc` · `.view.receiptDoc` |

Câu còn lại (khoá, ghi sổ, lỗi dòng) dùng `nongNghiep.chung.chungTu.*` (tệp 61) và khoá của tệp 63 nếu đã khai chung.

### Trạng thái · Responsive · Icon · Ảnh màn hình

- **Trạng thái:** theo 63, CT2, CT3: *mặc định* Thêm trống (0 dòng — chữ mời), Sửa điền sẵn; *đang tải* khung chờ cùng chiều cao, cấu hình đọc một lần; *rỗng* chưa có dòng — chữ mời (không `EmptyState`), ô Kho chưa có kho hoạt động "Không có dữ liệu"; *lỗi* tải hỏng `EmptyState` `error`, bản ghi không còn "Bản ghi không còn tồn tại", Chốt sổ bị chặn → hộp `warning` nêu lý do (đã có khai báo `VTTK-TB-01`, kho đã có phát sinh `VTTK-TB-02`, kỳ đã chốt `KHO-TB-07`); *kiểm tra dữ liệu* lỗi dưới ô, bấm không hợp lệ không gửi, focus vào ô lỗi đầu; *không quyền* thiếu Chốt sổ → không [Chốt sổ…] (có Lưu nháp).
- **Responsive:** theo 63, K13; dòng hàng tối đa bảy ô xuống nhiều hàng khi hẹp; thanh chân giữ ba nút. Không gì ẩn.
- **Icon:** `add`, `delete`, `accept` (Chốt sổ), `document` (tệp) ([Icons.md](../Icons.md) §5.1).
- **Ảnh màn hình:** chưa có — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

2. **Hạn sử dụng ở tồn đầu kỳ nông sản bắt buộc hay không khi công tắc bật** (`P5-Q11`): spec **không bắt buộc** (nguồn không có cột); phiếu nhập thì bắt buộc (tệp 70 NS4). *Ai trả lời:* `ba-analyst`.

---

## Hộp Kết chuyển kho nông sản (`/nong-nghiep/produce-opening-stocks/carry-forward`)

**BA chốt 2026-11-28** (giữ như vật tư; *Cần chốt* 1 đã đóng): làm **đúng hộp Kết chuyển kho** của [63](./63-nong-nghiep-ton-dau-ky-ket-chuyen-kho.md) mục *Hộp Kết chuyển kho* (tuyến con **mở hộp trên danh sách**; `Dialog` `md`; Từ năm → Đến năm tự điền; dòng "{{n}} kho đủ điều kiện · {{m}} chưa đủ điều kiện"; [Xác nhận]; bảng kết quả theo từng kho). Chỉ nêu khác:

### Sơ đồ bố cục

```text
- Dialog md — tiêu đề "Kết chuyển kho nông sản" — cấu trúc như 63 (chọn Từ năm, đếm kho, chữ hậu quả, Alert lỗi cả hộp, chân [Huỷ] · [Xác nhận])
  - kho "đủ điều kiện" = kho nông sản đã Chốt sổ tồn đầu kỳ năm nguồn (KHO-BR-19)
  - chữ hậu quả — "Mỗi kho đủ điều kiện sinh một phiếu xuất và một phiếu nhập Chốt sổ năm tài chính (tồn kho không đổi), cùng tồn đầu kỳ năm {{den}}."
  - Lý do "chưa kết chuyển được" của một kho (bảng kết quả): còn phiếu nhập/xuất ở Khởi tạo, phiếu **Chờ duyệt kho nhận** hay đợt kiểm kê **Đang kiểm kê** thuộc năm nguồn — nêu SỐ chứng từ còn dở (VTTK-TB-03; nông sản thêm "Chờ duyệt kho nhận" và "Đang kiểm kê" vì chúng là chứng từ chưa xong của kho nông sản)
```

- Năm tài chính theo **ngày bắt đầu năm tài chính** của cấu hình kho nông sản (dd/mm — màn cấu hình, tệp 70), như 63 với cấu hình vật tư. Mọi hành vi khác (một giao dịch mỗi kho, chạy lại không tạo bản trùng, người khác vừa kết chuyển, kết quả theo từng kho, mất quyền Kết chuyển) **đúng 63**.
- Hai phiếu sinh ra (loại `Chốt sổ năm tài chính` của phiếu nhập — [71](./71-nong-nghiep-phieu-nhap-xuat-nong-san.md) — và của phiếu xuất) là loại **hệ thống sinh**: xem được, không sửa, xoá (CT7).

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề hộp · mô tả | Kết chuyển kho nông sản · Hệ thống lấy tồn cuối kỳ của năm cũ để lập tồn đầu kỳ cho năm mới đối với các kho đủ điều kiện. | `nongNghiep.produceOpeningStocks.carryForward.title` · `.description` |
| Nhãn hai ô năm | Từ năm · Đến năm | `nongNghiep.produceOpeningStocks.carryForward.from` · `.to` |
| Dòng trạng thái dữ liệu | {{count}} kho đủ điều kiện (đã chốt sổ) · {{count}} kho chưa đủ điều kiện (chưa chốt sổ) · Đang tính… | `nongNghiep.produceOpeningStocks.carryForward.eligible` · `.notEligible` · `.counting` |
| Chữ hậu quả | Mỗi kho đủ điều kiện sinh một phiếu xuất cuối năm {{tu}} và một phiếu nhập đầu năm {{den}} (tồn kho không đổi), cùng tồn đầu kỳ năm {{den}}. | `nongNghiep.produceOpeningStocks.carryForward.consequence` |
| Không có kho đủ điều kiện | Không có kho nào đã chốt sổ năm {{tu}}. | `nongNghiep.produceOpeningStocks.carryForward.none` |
| Nút xác nhận · đóng | Xác nhận · Đóng | `nongNghiep.produceOpeningStocks.carryForward.confirm` · `chung.dong` |
| Kết quả — tiêu đề · cột · ba giá trị | Kết quả kết chuyển {{tu}} → {{den}} · Kho · Kết quả · Đã kết chuyển · Đã kết chuyển trước đó · Không kết chuyển được | `nongNghiep.produceOpeningStocks.carryForward.result.title` · `.result.warehouse` · `.result.status` · `.result.done` · `.result.doneBefore` · `.result.failed` |
| Lý do chưa xong — chứng từ dở | Còn {{count}} chứng từ chưa xong thuộc năm {{tu}}: {{soPhieu}} | `nongNghiep.produceOpeningStocks.carryForward.result.pending` |
| Toast | Đã kết chuyển {{count}} kho. | `nongNghiep.produceOpeningStocks.carryForward.toast.done` |

### Trạng thái · Responsive · Icon · Ảnh màn hình

- **Trạng thái:** *mặc định* — chọn Từ năm; *đang tải* — dòng đếm "Đang tính…" (không số cũ), [Xác nhận] `disabled`; sau khi bấm, [Xác nhận] `loading`, hộp không đóng được; *rỗng* — 0 kho đủ điều kiện: [Xác nhận] `disabled` kèm câu `none`; *lỗi* — mất kết nối/không xác nhận được: `Alert` `danger` trong hộp "Tải lại" (C9); *kiểm tra dữ liệu* — thiếu Từ năm: lỗi dưới ô, [Xác nhận] `disabled`; *không quyền* — không lối vào, mở địa chỉ → đường chung 403.
- **Responsive:** hộp `md` hẹp hơn cỡ thì rộng bằng khung nhìn trừ hai gutter; lưới hai ô năm về một cột; bảng kết quả cuộn ngang. Không gì ẩn.
- **Icon:** `refresh`, `accept`, `error` ([Icons.md](../Icons.md) §5.1). Không thêm icon.
- **Ảnh màn hình:** chưa có — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

4. **Chứng từ dở chặn kết chuyển ở nông sản:** ngoài phiếu Khởi tạo như vật tư, spec coi phiếu **Chờ duyệt kho nhận** và đợt kiểm kê **Đang kiểm kê** của năm nguồn là chứng từ dở (suy diễn từ `VTTK-TB-03`). *Ai trả lời:* `ba-analyst`.

---

## Danh sách đợt kiểm kê nông sản (`/nong-nghiep/produce-stocktakes`)

### Sơ đồ bố cục

Theo [64](./64-nong-nghiep-phieu-nhap-xuat-dieu-chuyen-kiem-ke-vat-tu.md) mục 4 (danh sách theo CT1). Khác (`nong-san-kiem-ke` mục *Nguồn thấy*):

```text
- core-data-grid fill
  - Toolbar attached
    - nhóm trái: ô tìm "Mã hoặc tên đợt kiểm kê" · Bộ lọc + chip — trường: Kho kiểm kê (Combobox chọn nhiều) · Trạng thái (Đang kiểm kê · Đã cân bằng)
    - nhóm phải: vạch ngăn · Button primary "Thêm mới" icon `add` → /new      (nguồn nông sản `Thêm mới`; vật tư `Khai báo`)
  - cột: Mã kiểm kê (ghim trái, liên kết sang /:id) · Tên đợt kiểm kê (grow) · Kho kiểm kê · Số mã nông sản (căn phải) · Ngày tạo (coreDate, sắp xếp, mặc định GIẢM DẦN) · Người phụ trách · Trạng thái (core-tag) · hành động
  - hành động: `edit`, `delete` chỉ ở Đang kiểm kê; Đã cân bằng không nút (VTKK-AC-02.5)
```

- **Khác vật tư:** có cột **Ngày tạo** (`NSKK-AC-01.7`: ngày lập đợt, không sửa) và **Người phụ trách**; tìm theo mã hoặc tên đợt. **Người phụ trách** là người lập đợt, tự điền (form nguồn không có ô nhập người phụ trách) — *Cần chốt* 5. Tông: *Đang kiểm kê* `info` · *Đã cân bằng* `success` (CT9).
- Hai ca rỗng, tải, lỗi, responsive: như 64 (`first-use` có nút "Thêm mới" chỉ khi có quyền Thêm; `no-results` không mời thêm).

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề · mô tả · nút · nhãn ô tìm | Kiểm kê kho nông sản · Đối chiếu tồn sổ sách và tồn thực tế của kho nông sản, ghi chênh lệch rồi cân bằng. · Thêm mới · Mã hoặc tên đợt kiểm kê | `nongNghiep.produceStocktakes.title` · `.description` · `.create` · `.search` |
| Tiêu đề cột | Mã kiểm kê · Tên đợt kiểm kê · Kho kiểm kê · Số mã nông sản · Ngày tạo · Người phụ trách · Trạng thái | `nongNghiep.produceStocktakes.col.code` · `.name` · `.warehouse` · `.itemCount` · `.createdAt` · `.owner` · `.status` |
| Hai trạng thái | Đang kiểm kê · Đã cân bằng | `nongNghiep.chung.chungTu.trangThai.dangKiemKe` · `.daCanBang` |
| Rỗng — chưa có · không ra | Chưa có đợt kiểm kê nào. Hãy lập đợt đầu tiên. · Không có đợt kiểm kê nào khớp. Hãy bỏ bớt từ khoá hoặc bộ lọc. | `nongNghiep.produceStocktakes.empty.firstUse` · `.noResults` |

### Trạng thái · Responsive · Icon · Ảnh màn hình

- **Trạng thái:** *mặc định · đang tải · lỗi* K12, CT1; *rỗng* hai ca như trên; *kiểm tra dữ liệu* không áp dụng ở danh sách; *không quyền* — thiếu Xem không thấy menu; chỉ `read` xem được, không Lưu, không Cân bằng (`NSKK-AC-01.6`); thiếu Thêm không nút "Thêm mới".
- **Responsive:** K13, không cột ẩn; cuộn ngang, Mã ghim trái.
- **Icon:** `add`, `edit`, `delete`, `status-completed` (menu) ([Icons.md](../Icons.md) §5.1).
- **Ảnh màn hình:** chưa có — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

5. **"Người phụ trách" của đợt** (nguồn có cột, form không có ô): spec dùng người lập đợt, tự điền. *Ai trả lời:* `ba-analyst`.

---

## Trang đợt kiểm kê nông sản (`/new`, `/:id`, `/:id/edit`)

Theo [64](./64-nong-nghiep-phieu-nhap-xuat-dieu-chuyen-kiem-ke-vat-tu.md) mục 4 mục *Trang đợt kiểm kê* (dòng **không do người dùng thêm** mà do **"Lấy dữ liệu sổ sách"** đổ vào; người dùng nhập **tồn thực tế** và **lý do**; **[Cân bằng…]** chốt; một kho **một đợt đang kiểm kê**; bảng nhập là ngoại lệ có tên của 64). Khác:

### Sơ đồ bố cục

```text
- core-object-page navigation="anchors"
  - section "Thông tin chung" — core-grid hai cột:
      - Mã kiểm kê — FormField readonly "Tự sinh khi lưu" (CT5)
      - Kho kiểm kê* — Combobox; kho Hoạt động; disabled khi Sửa và khi đã có dòng sổ sách (đổi kho phải lấy lại sổ)
      - Tên đợt kiểm kê* — coreInput (VD "Đợt kiểm kê tháng 3") · Thời gian kiểm kê* — core-date-picker · Ghi chú — textarea (≤ 500)
  - section "Tệp đính kèm" — khối tệp K6; giới hạn và bộ kiểu theo [`document-attachments.md`](../../contracts/du-an/document-attachments.md) §1
  - section "Danh sách nông sản"
      - hàng công cụ: Button secondary icon `refresh` "Lấy dữ liệu sổ sách" (disabled tới khi chọn kho; hướng dẫn "Chọn kho trước.") · ô tìm cục bộ (Search)
      - bảng nhập — <table> thật cùng lớp coreTable, <caption> ẩn:
          cột chỉ đọc: Sản phẩm · Số lô (khi bật lô) · Phân loại sản phẩm (khi bật phân loại — NSKK-AC-01.4, đếm riêng từng phân loại) · Mùa vụ (khi theo dõi mùa vụ) · Hạn sử dụng (khi bật hạn) · Đơn vị tính · Tồn sổ sách
          cột nhập: Tồn thực tế* (decimal, ≥ 0) · Lý do chênh lệch (textarea một dòng; BẮT BUỘC khi chênh ≠ 0, kể cả hao hụt tự nhiên — NSKK-BR-01)
          cột tính: Chênh lệch (= thực tế − sổ sách, có dấu +/−, kèm chữ "Thừa"/"Thiếu"; không chỉ màu)
      - chân bảng — chữ phụ "{{n}} dòng chênh lệch"
  - [coreObjectPageFooter] — [Huỷ] · [Cân bằng…] (secondary, icon `accept`; quyền Cân bằng) · [Lưu nháp] (primary, ngoài cùng phải)
```

- **Khác 64:** (1) nhãn nút chính là **[Lưu nháp]** (nguồn nông sản); (2) nút **[Cân bằng…]** là bước cân bằng (nguồn nông sản không thấy nút cân bằng — `P3-Q25`, giả định như vật tư); (3) bảng có **Phân loại** và **Mùa vụ** chỉ đọc theo công tắc, dòng sổ sách tách theo (sản phẩm, lô, phân loại, mùa vụ) (`NSKK-AC-01.1`, `01.4`); (4) lý do chênh bắt buộc đúng cho cả **hao hụt tự nhiên** của nông sản tươi (`NSKK-AC-01.2`).
- **[Cân bằng…]:** hộp xác nhận mức `warning` (C6): "Cân bằng kho {{kho}}? Tồn trong sổ sẽ bằng số thực tế. Hệ thống sinh phiếu xuất kiểm kê ({{x}} dòng thiếu) và phiếu nhập kiểm kê ({{y}} dòng thừa), đã ghi sổ; đợt bị khoá." Thành công → trang `/:id` ở **Đã cân bằng**; hai phiếu sinh ra là loại hệ thống sinh ([71](./71-nong-nghiep-phieu-nhap-xuat-nong-san.md)): trang xem có khối **"Chứng từ sinh ra"** (liên kết tới hai phiếu, như điều chuyển — [72](./72-nong-nghiep-dieu-chuyen-kho-nong-san.md)), ví dụ lô thiếu 10 sinh `Xuất kiểm kê` 10 (`NSKK-AC-01.3`).
- **Lấy dữ liệu sổ sách:** đổ mọi dòng tồn của kho theo (sản phẩm, lô, phân loại, mùa vụ) với Tồn thực tế **trống** (`NSKK-AC-01.1`); bấm lần hai khi đã nhập thực tế: hộp xác nhận `warning` "Lấy lại sổ sách sẽ xoá số tồn thực tế đã nhập." (như 64).
- **Một kho một đợt đang kiểm kê** (`NSKK-AC-01.5`, `VTKK-TB-03`): lập đợt thứ hai cho cùng kho bị chặn bằng hộp `warning` nêu mã đợt đang dở.
- Mã kiểm kê tự sinh theo tiền tố `PKK` (khuôn mã phiếu, `KHO-BR-18`).

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề trang thêm · sửa · xem | Lập đợt kiểm kê · Sửa đợt kiểm kê · Đợt kiểm kê {{ma}} | `nongNghiep.produceStocktakes.form.titleNew` · `.titleEdit` · `.titleView` |
| Nhãn ô | Mã kiểm kê · Kho kiểm kê · Tên đợt kiểm kê · Thời gian kiểm kê · Ghi chú | `nongNghiep.produceStocktakes.form.field.code` · `.warehouse` · `.name` · `.date` · `.note` |
| Tên khối dòng · nút lấy sổ · hướng dẫn | Danh sách nông sản · Lấy dữ liệu sổ sách · Chọn kho trước. | `nongNghiep.produceStocktakes.form.section.lines` · `.form.loadBook` · `.form.chooseWarehouse` |
| Cột bảng | Sản phẩm · Số lô · Phân loại sản phẩm · Mùa vụ · Hạn sử dụng · Đơn vị tính · Tồn sổ sách · Tồn thực tế · Chênh lệch · Lý do chênh lệch | `nongNghiep.produceStocktakes.form.col.product` · `.lot` · `.classification` · `.season` · `.expiry` · `.unit` · `.book` · `.actual` · `.diff` · `.reason` |
| Thừa · Thiếu · đếm dòng chênh | Thừa · Thiếu · {{count}} dòng chênh lệch | `nongNghiep.produceStocktakes.form.over` · `.under` · `.diffCount` |
| Lấy lại sổ — tiêu đề · mô tả · nút | Lấy lại dữ liệu sổ sách? · Số tồn thực tế đã nhập sẽ bị xoá. · Lấy lại | `nongNghiep.produceStocktakes.reload.title` · `.reload.message` · `.reload.confirm` |
| Nút chân trang | Lưu nháp · Cân bằng… | `nongNghiep.chung.nongSan.luuNhap` · `nongNghiep.produceStocktakes.form.balance` |
| Cân bằng — tiêu đề · mô tả · nút | Cân bằng kho {{kho}}? · Tồn trong sổ sẽ bằng số thực tế. Hệ thống sinh phiếu xuất kiểm kê ({{thieu}} dòng thiếu) và phiếu nhập kiểm kê ({{thua}} dòng thừa), đã ghi sổ; đợt bị khoá. · Cân bằng | `nongNghiep.produceStocktakes.balance.title` · `.balance.message` · `.balance.confirm` |
| Lỗi thiếu lý do chênh (`NSKK-TB-01`) | Dòng chênh lệch phải có lý do. | `nongNghiep.produceStocktakes.error.reasonRequired` |
| Lỗi thiếu tồn thực tế · âm | Hãy nhập tồn thực tế. · Tồn thực tế không được âm. | `nongNghiep.produceStocktakes.error.actualRequired` · `.error.actualNegative` |
| Đã có đợt đang kiểm kê (`VTKK-TB-03`) | Kho này đang có đợt kiểm kê {{ma}} chưa cân bằng. | `nongNghiep.produceStocktakes.error.openExists` |
| Toast lưu nháp · cân bằng | Đã lưu nháp đợt kiểm kê {{ma}}. · Đã cân bằng kho {{kho}}. | `nongNghiep.produceStocktakes.toast.saved` · `.toast.balanced` |
| Khối chứng từ sinh ra | Chứng từ sinh ra · Phiếu xuất kiểm kê · Phiếu nhập kiểm kê | `nongNghiep.produceStocktakes.view.generated` · `.view.issueDoc` · `.view.receiptDoc` |

### Trạng thái

Theo 64 mục 4, CT2, CT3, CT7:

- **mặc định:** Thêm — chưa chọn kho, bảng nhập hiện "Không tìm thấy nông sản nào" (`chung.khongCoDuLieu`) tới khi lấy sổ; Sửa/xem — điền sẵn (xem: bảng chỉ đọc, đợt Đã cân bằng không thanh chân).
- **đang tải:** trang Sửa/xem lần đầu — khung chờ cùng chiều cao, `aria-busy`; **Lấy dữ liệu sổ sách** đang chạy — nút `loading`, bảng giữ nội dung cũ, làm mờ `--core-opacity-busy`, khoá nhập; hàng giữ chỗ chỉ sau khoảng trễ LW14.
- **rỗng:** kho **không có tồn nào** khi Lấy sổ → bảng "Kho này chưa có tồn nông sản nào." (`nongNghiep.produceStocktakes.form.noStock`), vẫn Lưu nháp, Cân bằng được nếu không dòng — không dòng thì Cân bằng chỉ đổi trạng thái (như 64, `VTKK-AC-02.2`); **không có ca tìm/lọc** ở trang phiếu (ô tìm cục bộ chỉ ẩn dòng).
- **lỗi:** tải hỏng `EmptyState` `error` + "Thử lại"; bản ghi không còn "Bản ghi không còn tồn tại" (CT3); Cân bằng bị chặn (tồn đã đổi từ lúc lấy sổ `VTKK-TB-04`, đã cân bằng rồi, kỳ chốt `KHO-TB-07`) → hộp `warning` nêu lý do; mất kết nối giữa Cân bằng → "Không xác nhận được kết quả" (C9).
- **kiểm tra dữ liệu:** lỗi dưới ô nhập của dòng (icon cộng chữ) khi rời ô và khi bấm; bấm [Lưu nháp]/[Cân bằng…] không hợp lệ thì không gửi, focus vào ô lỗi đầu theo thứ tự dòng. Bắt buộc: Kho, Tên đợt, Thời gian; mọi dòng có **Tồn thực tế** ≥ 0; dòng chênh ≠ 0 có **Lý do**.
- **không quyền:** thiếu `update` → mọi ô chỉ đọc, không chân; chỉ `read` → xem được, không Lưu, không Cân bằng; có Lưu không có Cân bằng → không [Cân bằng…].

### Responsive

Theo 64: bảng nhập cuộn ngang trong khung, cột Sản phẩm ghim trái; ô nhập mỗi dòng có `aria-label` "Tồn thực tế, {{sản phẩm}}, lô {{số lô}}"; từ 100 dòng bảng phân trang cục bộ (`Pagination`). Lưới "Thông tin chung" một cột dưới `$bp-md`; thanh chân giữ ba nút. Không gì ẩn: cột phân loại, mùa vụ cuộn ngang cùng bảng.

### Icon

`refresh` (Lấy dữ liệu sổ sách), `accept` (Cân bằng), `add`, `edit`, `delete`, `document` ([Icons.md](../Icons.md) §5.1). Không thêm icon.

### Ảnh màn hình

chưa có — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

6. **Nút cân bằng** (`P3-Q25`): nguồn nông sản chỉ thấy `Lưu nháp`, không thấy nút cân bằng; spec dùng **[Cân bằng…]** như vật tư. *Ai trả lời:* người dùng.
7. **Dòng sổ sách có phân loại, mùa vụ** khi công tắc bật (`NSKK-AC-01.4`: nguồn nông sản không hiện cột này): spec hiện để đếm riêng từng phân loại. *Ai trả lời:* `ba-analyst`.
8. **Câu chữ:** đã duyệt (người dùng 2026-12-04).

---

## Mã lỗi → chỗ hiện

Dùng bảng của [63](./63-nong-nghiep-ton-dau-ky-ket-chuyen-kho.md) (tồn đầu kỳ, kết chuyển), [64](./64-nong-nghiep-phieu-nhap-xuat-dieu-chuyen-kiem-ke-vat-tu.md) (kiểm kê), **CT11** và **NS8**; `<TÀI_NGUYÊN>` `OPENING_STOCK`, `STOCKTAKE`, `STOCK_DOCUMENT`. Card hợp đồng chưa có — mã là đề xuất cho `backend-expert`. Riêng nông sản:

| Tình huống | Mã | Chỗ hiện | Cờ |
| --- | --- | --- | --- |
| Công tắc phân loại bật, dòng thiếu phân loại (tồn đầu kỳ, kiểm kê — `NSTK-AC-01.1`) | `CORE.VALIDATION.FAILED` với `fieldErrors` `NONGNGHIEP.STOCK_DOCUMENT.CLASSIFICATION_REQUIRED` (khoá có chỉ số dòng) | Dưới ô Phân loại của dòng | Có — Lưu nháp, Chốt sổ, Cân bằng |
| Lô, mùa vụ thiếu theo công tắc (`NSTK-AC-01.3a`) | `CORE.VALIDATION.FAILED` + `fieldErrors` `REQUIRED` | Dưới ô của dòng | Có |
| Đã có tồn đầu kỳ (kho, năm) (`VTTK-TB-01`) | `NONGNGHIEP.OPENING_STOCK.DUPLICATE` | Dưới ô Kho/Năm | Có — Lưu nháp, Chốt sổ |
| Chốt sổ khi kho đã có phát sinh (`VTTK-TB-02`) | `NONGNGHIEP.OPENING_STOCK.HAS_ACTIVITY` | Hộp thông báo `warning` | Có — Chốt sổ |
| Kết chuyển: còn chứng từ dở (`VTTK-TB-03`), người khác vừa kết chuyển (`VTTK-TB-08`) | `NONGNGHIEP.OPENING_STOCK.CARRY_PENDING_DOCS` · `.CARRY_ALREADY_RUN` | Bảng kết quả theo kho; hộp `warning` | Có — Xác nhận kết chuyển |
| Thiếu lý do chênh lệch (`NSKK-TB-01`) | `CORE.VALIDATION.FAILED` với `fieldErrors` `NONGNGHIEP.STOCKTAKE.REASON_REQUIRED` (khoá có chỉ số dòng) | Dưới ô Lý do của dòng | Có — Lưu nháp, Cân bằng |
| Đã có đợt kiểm kê đang dở cho kho (`VTKK-TB-03`) | `NONGNGHIEP.STOCKTAKE.OPEN_EXISTS` (kèm mã đợt) | Hộp thông báo `warning` | Có — Lưu nháp |
| Cân bằng khi tồn đã đổi từ lúc lấy sổ (`VTKK-TB-04`) | `NONGNGHIEP.STOCKTAKE.BOOK_CHANGED` | Hộp thông báo `warning` nêu cần lấy lại sổ | Có — Cân bằng |
| 403, 409, 429, không tìm thấy | như Core, CT11 | Đường chung; K12 | Không |

---

## Phân quyền theo nút — Tồn đầu kỳ, Kiểm kê kho nông sản

Thiếu quyền thì **không vẽ** (`CH-BR-08`); tên hành động ở mục *Quyền* của `nong-san-ton-dau-ky`, `nong-san-kiem-ke`; không chép khoá ([`../../OWNERSHIP.md`](../../OWNERSHIP.md) §7). Nút được vẽ khi **cả ba** đúng: có quyền, đúng trạng thái, đúng phạm vi.

| Phần tử | Cần | Trạng thái |
| --- | --- | --- |
| Menu, danh sách, trang xem (cả hai màn) | Xem | Mọi trạng thái |
| "Khai báo" · "Thêm mới", `/new` | Thêm | — |
| `edit`, `/:id/edit`, [Lưu nháp] | Sửa | Chưa chốt sổ · Đang kiểm kê |
| `delete` | Xoá | Chưa chốt sổ · Đang kiểm kê |
| [Chốt sổ…] (tồn đầu kỳ) | Chốt sổ (`close`, nếu `P5-Q12` có chốt) | Chưa chốt sổ |
| "Kết chuyển kho…" | Kết chuyển kho | — |
| [Cân bằng…] (kiểm kê) | Cân bằng (`post`) | Đang kiểm kê |

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: màn Module do dự án sở hữu, không có seam `CORE_SCREEN_EXT`.
