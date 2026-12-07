---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green (`nong-nghiep`) — khung menu Pha 5, khác biệt kho nông sản, cấu hình kho và danh sách kho nông sản — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28 cho Pha 5 (kho nông sản) của module `nong-nghiep` (nhánh `projects/manager-green/dev`, [ADR-0176](../../adr/0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md), [ADR-0180](../../adr/0180-nhanh-du-an-loi-chung-tu-kho-chung-vat-tu-nong-san-ghi-so-khoa-dong-chung-tu-roi-dong-kho-theo-id-bang-ton-va-so-bien-dong-bo-dem-so-chung-tu-cua-module.md)). Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; bảng dưới khai phần đã mở source ra so (2026-12-03), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). **Ngoài câu chữ (người dùng duyệt 2026-12-04), người dùng chưa duyệt gì trong tệp này**: lựa chọn là mặc định đơn giản nhất của `design-expert` theo lời giao "không dừng hỏi"; chỗ cần nhìn lại ở *Cần chốt*. Chỉ dùng token ngữ nghĩa.

| Có thật hôm nay (đối chiếu 2026-12-03) | Sẽ thành / chưa khớp |
| --- | --- |
| Cấu hình kho nông sản bốn thẻ: `src/FE/src/app/modules/nong-nghiep/produce-warehouse-config/pages/produce-config/produce-config.page.html` — `<core-object-page navigation="tabs">`, `<app-produce-config-classification-tab` | Ô từng thẻ, cây phân loại, câu chữ: chưa đối chiếu từng câu |
| Kho nông sản dùng lại tuyến kho vật tư: `src/FE/src/app/modules/nong-nghiep/produce-warehouses/produce-warehouses.routes.ts` — `warehouseRoutes(PRODUCE_WAREHOUSE_SCREEN)`; tuyến nhóm *Quản lý kho nông sản*: `src/FE/src/app/modules/nong-nghiep/nong-nghiep.routes.ts` — `path: 'produce-warehouse-config',` | Khác biệt NS1–NS8, cột, ô form: chưa đối chiếu từng câu |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp; bảng trên chỉ phủ phần đã mở.

**Kho nông sản đi theo khuôn "phiếu chứng từ kho" dùng chung của Pha 3** — mục CT1–CT13 ở [61-nong-nghiep-pha3-khung-menu-khuon-chung-tu-kho.md](./61-nong-nghiep-pha3-khung-menu-khuon-chung-tu-kho.md) (tên tệp khuôn theo CT13 của chính tệp đó; gọi tắt "CT<n>"), cấu hình và kho theo [62](./62-nong-nghiep-cau-hinh-kho-quan-ly-kho-vat-tu.md), tồn đầu kỳ và kết chuyển theo [63](./63-nong-nghiep-ton-dau-ky-ket-chuyen-kho.md), bốn phiếu theo [64](./64-nong-nghiep-phieu-nhap-xuat-dieu-chuyen-kiem-ke-vat-tu.md). **Tệp này và ba tệp 71–73 chỉ nêu chỗ khác** (phần *Khác biệt của kho nông sản* NS1–NS8 ngay dưới); khuôn danh mục Pha 1 ([44](./44-nong-nghiep-khuon-man-danh-muc.md), "K<n>") và Pha 2 ([52](./52-nong-nghiep-pha2-khung-menu-khuon-chung.md), "C<n>") vẫn là nền. Không sửa khuôn 61; điểm nào cần **đổi** (không chỉ thêm) ghi ở *Cần chốt* để người dùng quyết (CT13).

| Tệp | Gồm |
| --- | --- |
| Tệp này | Khung menu Pha 5 · khác biệt NS1–NS8 · Cấu hình kho nông sản · Danh sách kho nông sản |
| [71-nong-nghiep-phieu-nhap-xuat-nong-san.md](./71-nong-nghiep-phieu-nhap-xuat-nong-san.md) | Phiếu nhập (nguồn nhập, Chờ duyệt kho nhận: Duyệt, Từ chối) · Phiếu xuất (Xuất huỷ có lý do) |
| [72-nong-nghiep-dieu-chuyen-kho-nong-san.md](./72-nong-nghiep-dieu-chuyen-kho-nong-san.md) | Điều chuyển kho nông sản (chỉ khi có ≥ 2 kho vật lý đang hoạt động; hai bước, kho nhận duyệt) |
| [73-nong-nghiep-ton-dau-ky-chot-so-nam-kiem-ke-nong-san.md](./73-nong-nghiep-ton-dau-ky-chot-so-nam-kiem-ke-nong-san.md) | Tồn đầu kỳ nông sản · Kết chuyển (chốt sổ năm) · Kiểm kê |

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); mục menu của màn ở trạng thái đang chọn
> **Quyền:** mục *Quyền* của từng tệp menu `spec/nong-nghiep/<menu>/business-rules.md`; ẩn nút theo `CH-BR-08`. Một nút được vẽ khi **cả ba** đúng: có quyền, đúng trạng thái của chứng từ, đúng phạm vi (CT10). Bảng *Phân quyền theo nút* ở cuối tệp này và ở từng tệp 71–73

**Nguồn nghiệp vụ:** [`_chung-kho/business-rules.md`](../../../spec/nong-nghiep/_chung-kho/business-rules.md) (`KHO-BR-01…19`, `KHO-TB-01…08`) và `business-rules.md` của bảy menu Pha 5: [`nong-san-cau-hinh-kho`](../../../spec/nong-nghiep/nong-san-cau-hinh-kho/business-rules.md), [`nong-san-kho`](../../../spec/nong-nghiep/nong-san-kho/business-rules.md), [`nong-san-ton-dau-ky`](../../../spec/nong-nghiep/nong-san-ton-dau-ky/business-rules.md), [`nong-san-phieu-nhap`](../../../spec/nong-nghiep/nong-san-phieu-nhap/business-rules.md), [`nong-san-phieu-xuat`](../../../spec/nong-nghiep/nong-san-phieu-xuat/business-rules.md), [`nong-san-dieu-chuyen`](../../../spec/nong-nghiep/nong-san-dieu-chuyen/business-rules.md), [`nong-san-kiem-ke`](../../../spec/nong-nghiep/nong-san-kiem-ke/business-rules.md). Giả định `P5-Q02…Q13` và `P3-Q…` ở [`_chung-kho/gia-dinh-pha-3-5.md`](../../../spec/nong-nghiep/_chung-kho/gia-dinh-pha-3-5.md). Ảnh VNPT Green chỉ để tham khảo bố cục.

**Tên không gian dịch.** `nongNghiep.<tài-nguyên>.*`, đoạn tài nguyên là camelCase của khoá quyền: `produceWarehouseConfig`, `produceWarehouses`, `produceOpeningStocks`, `produceReceipts`, `produceIssues`, `produceTransfers`, `produceStocktakes`. Câu giống hệt vật tư dùng **lại** `nongNghiep.chung.chungTu.*` của tệp 61 (số phiếu, ghi sổ, khoá, lỗi chung); câu **chỉ nông sản** ở `nongNghiep.chung.nongSan.*`.

---

## Khung menu Pha 5

Bảy mục vào **một nhóm mới** *Quản lý kho nông sản*, cạnh nhóm *Quản lý kho vật tư* của Pha 3 (cùng cách nguồn VNPT chia). Đường dẫn `/nong-nghiep/<khoá-tài-nguyên>`; khoá nhãn `menu.nong-nghiep-<khoá-tài-nguyên>`. Icon lấy từ [Icons.md](../Icons.md) §5, **không thêm icon**; vì nhóm vật tư dùng cùng hình cho cùng nghĩa, hai nhóm có icon trùng — *Cần chốt* 1. Thiếu quyền Xem của một tài nguyên thì không thấy mục và địa chỉ bị chặn; nhóm không còn con nhìn thấy thì không vẽ.

| Nhóm (khoá nhãn) | Mục menu | Đường dẫn | Icon | Khoá nhãn menu |
| --- | --- | --- | --- | --- |
| Quản lý kho nông sản (`menu.nong-nghiep-produce-warehouse`) | Cấu hình kho nông sản | `/nong-nghiep/produce-warehouse-config` | `settings` | `menu.nong-nghiep-produce-warehouse-config` |
| | Danh sách kho nông sản | `/nong-nghiep/produce-warehouses` | `building` | `menu.nong-nghiep-produce-warehouses` |
| | Tồn kho nông sản đầu kỳ | `/nong-nghiep/produce-opening-stocks` | `table-view` | `menu.nong-nghiep-produce-opening-stocks` |
| | Phiếu nhập kho nông sản | `/nong-nghiep/produce-receipts` | `receipt` | `menu.nong-nghiep-produce-receipts` |
| | Phiếu xuất kho nông sản | `/nong-nghiep/produce-issues` | `expense-report` | `menu.nong-nghiep-produce-issues` |
| | Điều chuyển kho nông sản | `/nong-nghiep/produce-transfers` | `compare` | `menu.nong-nghiep-produce-transfers` |
| | Kiểm kê kho nông sản | `/nong-nghiep/produce-stocktakes` | `status-completed` | `menu.nong-nghiep-produce-stocktakes` |

Tuyến con của phiếu theo CT1–CT3 (`/new`, `/:id`, `/:id/edit`); tuyến riêng ở từng tệp màn. Bản đầu **chỉ Trồng trọt** (`_chung-kho` mục 1): nông sản là sản phẩm của danh mục *Sản phẩm nông nghiệp* Pha 1.

---

## Khác biệt của kho nông sản so với khuôn CT

Mỗi mục thêm hoặc đổi **một điều** so với khuôn 61; điều không nêu thì làm đúng khuôn. Khoá tài nguyên và câu `nongNghiep.chung.chungTu.*` dùng chung; chỗ nào vật tư có "Mặt hàng" thì nông sản có **"Sản phẩm"** (nhãn đúng chữ nguồn).

### NS1. Mặt hàng của dòng là sản phẩm nông nghiệp

Ô **Sản phẩm** (thay *Mặt hàng*) là `Combobox` `searchMode="server"`, chỉ sản phẩm *Hoạt động* của danh mục *Sản phẩm nông nghiệp* ([45](./45-nong-nghiep-danh-muc-nuoi-trong.md)). **Không** hàng lọc *Danh mục · Loại vật tư* (CT4) — nông sản chỉ một danh mục. Ở phiếu xuất, điều chuyển, ô Sản phẩm `disabled` tới khi chọn Kho xuất (như CT4). Đơn vị tính theo đơn vị được phép của sản phẩm (gốc và bảng quy đổi), như CT4.

### NS2. Phân loại sản phẩm — nhiều cấp, khi công tắc bật

`Quản lý theo Phân loại sản phẩm` (màn cấu hình) **bật** → mọi dòng của **nhập, xuất, điều chuyển, kiểm kê** (và tồn đầu kỳ — *Cần chốt* 3) có ô **Phân loại sản phẩm** bắt buộc (`NSCH-AC-03.2`, `NSCH-BR-05`); **tắt** → ô **ẩn hẳn** (spec chọn ẩn, không hiện không bắt buộc — `NSCH-AC-03.3`; *Cần chốt* 3), tồn không tách theo phân loại. Bật thì **tồn tách theo (kho, sản phẩm, lô, phân loại)** (`P5-Q02`): cùng lô khác phân loại là hai dòng tồn (`NSNK-AC-01.5a`).

- **Hình dạng ô** (danh mục **nhiều cấp**, không có component cây nên **không component mới**): **một `Combobox`** có `clearable` khi không bắt buộc; mỗi mục là **một nút lá** của cây, **hiện đường dẫn đầy đủ** phân cách bằng chữ `›` ("Loại 1 › Hạng A"); gõ để lọc không phân biệt dấu trên cả đường dẫn; **chỉ nút lá chọn được**, nút cha chỉ là tiền tố của nhãn. Giá trị lưu là id nút lá. Chọn xong, ô hiện đường dẫn đủ, cắt "…" kèm Tooltip khi hẹp. Cây chỉ lấy nút *Hoạt động*.
- **Ô phụ thuộc:** không phụ thuộc Sản phẩm ở bản đầu (một danh mục phân loại chung cho mọi sản phẩm — *Cần chốt* 2). Ở phiếu **xuất, điều chuyển**, ô Phân loại là một phần của bộ chọn lô: chọn Sản phẩm → **Phân loại → Lô** (chỉ lô có tồn > 0 của phân loại đó — `NSXK-AC-01.6`); đổi ô cha thì xoá ô con và đọc lên `nongNghiep.chung.chon.daXoaCon` (K7).
- **Nguồn của danh mục phân loại (BA chốt 2026-11-28):** do **đơn vị tự khai ngay ở màn cấu hình kho nông sản**, tab **"Phân loại sản phẩm"** (mục *Cấu hình kho nông sản* bên dưới) — không có màn danh mục ở Pha 1. Các màn phiếu, tồn đầu kỳ, kiểm kê chỉ **tiêu thụ** cây đó.

### NS3. Tồn khả dụng

Ở phiếu xuất, điều chuyển, chữ phụ chỉ đọc dưới ô Lô là **"Tồn khả dụng: {{ton}} {{donVi}}"** (thay "Tồn" của CT4; nguồn đặt tên cột `Tồn khả dụng`). Nghĩa là **tồn sổ của lô, không trừ chỗ** (`P3-Q06`, `NSXK-AC-01.5`) — chữ phụ không nói "đã trừ phiếu nháp". Đích `aria-describedby` của ô Số lượng, không `aria-live` (CT4).

### NS4. Hạn sử dụng / hạn bảo quản

Ô **Hạn sử dụng** hiện khi `Quản lý hạn sử dụng / Hạn bảo quản` **bật** (`NSCH-AC-03.5…03.6`). **Phiếu nhập:** bắt buộc khi hiện (`NSNK-AC-01.4a`; BA chốt 2026-11-28 — nguồn không đặt dấu `*`, spec theo BA); **tồn đầu kỳ:** không bắt buộc (nguồn không có cột); **xuất, điều chuyển:** tự điền từ lô, không sửa (như CT4). Dấu "Sắp hết hạn" / "Đã hết hạn" như CT4, ngưỡng cảnh báo lấy từ số ngày của cấu hình.

### NS5. Lý do hủy

Ô **Lý do hủy** của dòng phiếu xuất: hiện và **bắt buộc chỉ khi Loại nghiệp vụ là `Xuất hủy`**; loại khác **ẩn** và không bắt buộc (`NSXK-AC-01.2…01.3`, `NSXK-BR-02`, giả định `P5-Q09` — nguồn đánh dấu bắt buộc ở mọi dòng). `textarea` một–hai dòng, bộ đếm, `maxlength` khởi điểm 500 (độ dài chưa có — *Cần chốt* 5). Đổi Loại từ `Xuất hủy` sang loại khác thì giá trị lý do đã nhập **được giữ trong form nhưng ẩn**; Lưu **không gửi** lý do của dòng khi loại không phải `Xuất hủy`. Không bước duyệt xuất hủy (`NSXK-AC-01.8`: đề xuất không).

### NS6. "Chờ duyệt kho nhận"

Phiếu nhập loại **Nhập điều chuyển** và **Nhập từ Nhóm sản xuất** sinh ra ở trạng thái **Chờ duyệt kho nhận**, **giữa hai kho cùng đơn vị** (`NSNK-BR-04`, `KHO-BR-16`); tồn kho nhận **chưa tăng** cho tới khi duyệt (`NSNK-AC-03.2`).

- **Tông nhãn:** *Chờ duyệt kho nhận* `warning` · *Từ chối* `danger` (CT9 đã khai hai tông này cho Pha 5); *Đã ghi sổ* `success`; *Khởi tạo* `info`. Luôn có chữ.
- **Nút:** [Duyệt…] (primary) và [Từ chối…] (secondary) ở **thanh chân trang xem phiếu** (CT3) và ở menu `…` của hàng danh sách; chỉ vẽ khi **có quyền duyệt kho nhận** (`receive-approve`) **và là người phụ trách của kho nhận** (BA chốt 2026-11-28: quyền duyệt theo kho mình phụ trách; tài khoản toàn quyền thấy mọi kho) **và** phiếu đang Chờ duyệt kho nhận. Phiếu này **không sửa, không xoá** (`NSNK-AC-03.6`, `KHO-BR-11`), nên không `edit`, `delete`.
- **Duyệt…** = ghi sổ cả phiếu, không duyệt một phần (`NSNK-AC-03.1`): hộp xác nhận mức `warning` (C6): "Duyệt nhận phiếu {{soPhieu}}?" — "Tồn kho {{kho}} sẽ tăng theo {{n}} dòng. Phiếu được ghi sổ và bị khoá."; hai người cùng duyệt → người sau nhận hộp "Phiếu đã được ghi sổ rồi" rồi tải lại (`NSNK-AC-03.5`).
- **Từ chối…** (`NSNK-AC-03.4`, giả định `P5-Q07`): **hộp nhập lý do** `Dialog` `sm` (C6: một `textarea[coreInput]` bắt buộc, bộ đếm, `maxlength` khởi điểm 500); nút xác nhận là chính hành động "Từ chối nhận hàng", nút đóng hộp là **[Đóng]** (C6). Từ chối → phiếu nhập thành **Từ chối**; hàng **về lại kho xuất** bằng chứng từ ngược hệ thống sinh, **ghi lý do** (đề xuất); số phiếu ngược hiện ở trang xem.
- Phiếu **nhập** của kho mà người dùng **không phải người phụ trách** (cột *Người phụ trách* của kho nhận): ngoài phạm vi duyệt → **không vẽ** [Duyệt…], [Từ chối…] (BA chốt 2026-11-28). Máy chủ vẫn là nơi quyết; gọi thẳng thì `NONGNGHIEP.STOCK_DOCUMENT.RECEIVE_NOT_ASSIGNED` (403, đề xuất).

### NS7. Điều kiện lập điều chuyển

Điều chuyển nông sản chỉ lập khi đơn vị có **≥ 2 kho vật lý đang hoạt động** và Kho công ty cấu hình **vật lý** (`NSDC-BR-04`, `NSDC-AC-03.1…03.5`). Chi tiết ở [72](./72-nong-nghiep-dieu-chuyen-kho-nong-san.md).

### NS8. Mã lỗi riêng của kho nông sản

Cùng engine kho với vật tư (ADR-0180 gộp lõi), nên **dùng lại bảng CT11** và mã `NONGNGHIEP.STOCK_DOCUMENT.*`; mã **chỉ nông sản** (đề xuất cho `backend-expert`, chưa có card hợp đồng):

| Tình huống | Mã | Chỗ hiện | Cờ |
| --- | --- | --- | --- |
| Công tắc phân loại bật, dòng thiếu phân loại (`NSNK-AC-01.5`) | `CORE.VALIDATION.FAILED` với `fieldErrors` `NONGNGHIEP.STOCK_DOCUMENT.CLASSIFICATION_REQUIRED` (khoá có chỉ số dòng) | Dưới ô Phân loại **của dòng** | Có — Lưu, Ghi sổ |
| `Xuất hủy` thiếu lý do (`NSXK-TB-01`) | `NONGNGHIEP.STOCK_DOCUMENT.WASTE_REASON_REQUIRED` (khoá có chỉ số dòng) | Dưới ô Lý do hủy **của dòng** | Có — Lưu, Ghi sổ |
| Nhập vượt hay đã đủ số lượng của chứng từ nguồn (`NSNK-TB-02`; kèm số còn nhập được) | `NONGNGHIEP.STOCK_DOCUMENT.SOURCE_QUANTITY_EXCEEDED` | Dưới ô Số lượng của dòng (Lưu); hộp thông báo `warning` (Ghi sổ) | Có — Lưu, Ghi sổ |
| Duyệt phiếu không còn Chờ duyệt kho nhận / người khác vừa duyệt (`KHO-TB-04`) | `NONGNGHIEP.STOCK_DOCUMENT.ALREADY_POSTED` · `.RECEIVE_NOT_PENDING` | Hộp thông báo `warning`, trang tải lại | Có — Duyệt, Từ chối |
| Từ chối thiếu lý do | `CORE.VALIDATION.FAILED` với `fieldErrors` `NONGNGHIEP.STOCK_DOCUMENT.REJECT_REASON_REQUIRED` | Dưới ô lý do của hộp | Có — Từ chối |
| Không đủ kho vật lý để điều chuyển (`NSDC-TB-02`; kèm số kho đang có) | `NONGNGHIEP.STOCK_DOCUMENT.TRANSFER_NOT_AVAILABLE` | Hộp thông báo `warning` (khi gọi thẳng); giao diện chặn bằng dải ở màn (NS7) | Có — Lập, Điều chuyển |
| Đổi công tắc nền khi đã có chứng từ (`NSCH-TB-01`) | `NONGNGHIEP.PRODUCE_WAREHOUSE_CONFIG.LOCKED` (kèm nơi đang dùng) | `Alert` `danger` đầu trang cấu hình + lỗi dưới ô | Có — Lưu cấu hình |
| Trùng tiền tố phiếu (`NSCH-TB-02`; kèm loại trùng) | `NONGNGHIEP.PRODUCE_WAREHOUSE_CONFIG.PREFIX_DUPLICATE` | Dưới ô Tiền tố của hai dòng trùng | Có — Lưu cấu hình |
| Phân loại: tên trống, trùng cùng cấp, quá số cấp, xoá khi đang dùng | `CORE.VALIDATION.FAILED` với `fieldErrors` `NONGNGHIEP.PRODUCE_WAREHOUSE_CONFIG.CLASSIFICATION_NAME_REQUIRED` · `.CLASSIFICATION_NAME_DUPLICATE` · `.CLASSIFICATION_TOO_DEEP` (khoá có chỉ số nút); xoá: `NONGNGHIEP.PRODUCE_WAREHOUSE_CONFIG.CLASSIFICATION_IN_USE` | Dưới ô tên của nút; xoá đang dùng: hộp thông báo `warning` | Có — Lưu cấu hình |
| Duyệt kho nhận khi không phải người phụ trách kho nhận (BA 2026-11-28) | `NONGNGHIEP.STOCK_DOCUMENT.RECEIVE_NOT_ASSIGNED` (403, đề xuất) | Đường chung 403 — giao diện không vẽ nút nên chỉ xảy ra khi gọi thẳng | Không |
| Kho nhóm sản xuất chưa bật trong cấu hình (`NSKH-TB-01`) | `NONGNGHIEP.WAREHOUSE.GROUP_WAREHOUSE_DISABLED` | Dưới ô Nhóm sản xuất của form kho | Có — Thêm, Sửa kho |

---

## Cấu hình kho nông sản (`/nong-nghiep/produce-warehouse-config`)

Một trang cài đặt, **mỗi đơn vị một bộ**, **độc lập** với bộ kho vật tư (`NSCH-BR-01`). Đúng hình dạng màn cấu hình vật tư ([62](./62-nong-nghiep-cau-hinh-kho-quan-ly-kho-vat-tu.md) mục *Cấu hình kho nguyên vật liệu*): `ObjectPage` `navigation="tabs"` bốn tab, một [Lưu] chung, `Alert` mặc định, khoá khi đã có dữ liệu, `unsavedChangesGuard`, không quyền Sửa thì chỉ đọc kèm tag "Chỉ xem". Chỉ nêu khác:

### Sơ đồ bố cục

```text
- core-object-page navigation="tabs" — bốn tab: Kiểu kho · Sinh mã tự động · Nghiệp vụ · Phân loại sản phẩm (như 62 cho ba tab đầu)
  - tab "Kiểu kho"
      - core-card "Kho công ty" — RadioGroup "Kho vật lý" · "Kho ảo" (như 62)
      - core-card "Kho nhóm sản xuất" — Checkbox "Sử dụng kho nhóm sản xuất" (CÔNG TẮC bật/tắt, NSCH-AC-01.2; KHÁC vật tư: ở vật tư là RadioGroup một giá trị "Kho ảo")
      - core-card "Kho nông hộ" — RadioGroup MỘT giá trị "Kho ảo", chọn sẵn, disabled (NSCH-BR-02)
  - tab "Sinh mã tự động" — như 62 với bốn khác biệt (NSCH-US-02):
      - "Mã kho": KHÔNG ô "Độ dài tối đa"; "Số chữ số*" chỉ ba giá trị 3 · 4 · 5
      - "Mã phiếu": "Số chữ số*" chỉ ba giá trị 3 · 4 · 5; KHÔNG ô "Độ dài tối đa"
      - khối bốn dòng cố định: Phiếu nhập kho (`PNK001`) · Phiếu xuất kho (`PXK001`) · Phiếu điều chuyển kho (`PDCK001`) · Phiếu kiểm kê (`PKK001`); mỗi dòng Tên (chữ chỉ đọc) · Tiền tố* · Xem trước (readonly)
      - khối "Chu kỳ reset" khi bật reset: nguồn nông sản CHƯA MỞ XEM ô chu kỳ (NSCH-US-02) — spec dùng đúng khuôn 62 (Tháng · Năm, định dạng yyyy · yy) — Cần chốt 7
  - tab "Nghiệp vụ" — năm core-card xếp dọc, ô là Checkbox (K3, không Switch):
      - "Ngày bắt đầu năm tài chính" — select Ngày · Tháng (dạng dd/mm; nguồn nông sản có ô chọn dd/mm; mặc định hiển thị khi chưa lưu: 01/01 — NSCH-BR-06)
      - "Quản lý kho" — Checkbox "Cho phép xuất âm tồn kho"
      - "Quản lý kho theo mùa vụ" — Checkbox "Theo dõi kho theo mùa vụ"   (KHÔNG "Cho phép xuất âm tồn kho theo mùa vụ" — nông sản không có công tắc này)
      - "Quản lý lô và hạn sử dụng" — Checkbox "Quản lý theo lô hàng" · Checkbox "Quản lý hạn sử dụng / hạn bảo quản nông sản" (nếu có ngưỡng cảnh báo thì FormField số ngày như 62 — nguồn nông sản chưa đọc được ô ngày, Cần chốt 7) · Checkbox "Cho phép xuất âm tồn kho theo lô (batch)"
      - "Phân loại sản phẩm" (MỤC RIÊNG NÔNG SẢN) — Checkbox "Quản lý theo Phân loại sản phẩm" + hint "Bắt buộc ghi nhận phân loại sản phẩm theo cấp khi nhập, xuất, điều chuyển, kiểm kê."
  - tab "Phân loại sản phẩm" (BA chốt 2026-11-28; đơn vị khai cây phân loại ở đây) — dùng LẠI mẫu cây của trình dựng cấu trúc ([53](./53-nong-nghiep-quy-trinh-san-xuat.md) mục *Trình dựng cấu trúc*: `<ol>` lồng nhau, nút thu/mở kiểu disclosure, nút lên/xuống, không kéo thả, không `role="tree"`), nhưng nhẹ hơn:
      - hàng điều khiển: chữ phụ role="status" "{{n}} phân loại" · Button secondary icon `add` "Thêm phân loại gốc" (ngoài cùng phải)
      - <ol> lồng nhau, **đúng hai cấp** (BA chốt, `NSCH-BR-07`, `NSCH-AC-04.5`: cấp 2 không có đường thêm cấp 3); mỗi <li>: nút thu/mở (khi có con) · số "1", "1.1" · FormField "Tên phân loại" (≤ 200, bắt buộc, duy nhất cùng cấp) · Checkbox "Hoạt động" (tick sẵn) · IconButton `add` "Thêm phân loại con" (CHỈ ở cấp 1, KHÔNG vẽ ở cấp 2) · `arrow-top` · `arrow-bottom` · `delete` "Xoá phân loại {{số}}"
      - 0 nút: chữ phụ "Chưa có phân loại nào." (không EmptyState)
  - Cây là DỮ LIỆU của cấu hình, lưu cùng [Lưu] chung (một trạng thái "đã đổi", một lần lưu, `unsavedChangesGuard`); tab hiện luôn, kể cả khi công tắc `Quản lý theo Phân loại sản phẩm` tắt (đơn vị khai trước khi bật). Công tắc tắt thì chữ phụ đầu tab "Chưa bật quản lý theo phân loại; các màn phiếu chưa hiện ô này." (`nongNghiep.produceWarehouseConfig.classification.offHint`)
  - Xoá nút: nút rỗng (không con, chưa dùng) xoá ngay; nút có con mở hộp xác nhận `danger` (C6); nút **đã được dùng** ở tồn, chứng từ thì máy chủ từ chối `CLASSIFICATION_IN_USE` → hộp thông báo `warning`, gợi ý bỏ tick "Hoạt động". Nút ngừng hoạt động không có trong ô chọn của phiếu mới (như `CH-BR-02`); phiếu cũ vẫn hiện tên. Đổi thứ tự, đổi tên khi đã dùng: cho phép (tồn gắn id, không gắn tên)
  - Quyền: cùng quyền Sửa cấu hình; thiếu thì cả tab chỉ đọc (không nút thêm, xoá, lên/xuống; ô tên `readonly`)
```

- **Luật ô phụ thuộc và khoá** đúng 62: "Cho phép xuất âm tồn kho theo lô" `disabled` kèm hướng dẫn khi `Quản lý theo lô hàng` tắt (`KHO-AC-02.4b`). **Khoá khi đã có chứng từ `Đã ghi sổ`:** `Quản lý theo lô hàng`, `Theo dõi kho theo mùa vụ` **và** `Quản lý theo Phân loại sản phẩm` `disabled` kèm hướng dẫn "Đã có phiếu ghi sổ nên không đổi được." (`NSCH-AC-03.8` — khác vật tư: thêm công tắc phân loại vào nhóm khoá); khi đã có kho hay chứng từ thì RadioGroup *Kho công ty* và Checkbox *Sử dụng kho nhóm sản xuất* (đã có kho nhóm có chứng từ) `disabled` (`NSCH-AC-01.3`, `01.4`). **Xuất âm, hạn sử dụng, khuôn số phiếu** đổi được bất cứ lúc nào (`NSCH-AC-03.8a`).
- **Kho công ty = Kho ảo:** mục "Mã kho" ghi dành cho kho vật lý — spec **vô hiệu** (`disabled` kèm hướng dẫn "Chỉ áp dụng cho kho vật lý.") thay vì ẩn (`NSCH-AC-02.7`, giả định `P5-Q04`; chọn vô hiệu để người dùng thấy vì sao).
- **Đơn vị chưa lưu cấu hình:** `Alert` `info` đầu trang "Đơn vị chưa lưu cấu hình: đang hiện giá trị mặc định, mọi công tắc tắt." — `KHO-BR-18`, `NSCH-AC-03.10`: mặc định tiền tố `PNK`, `PXK`, `PDCK`, `PKK`, không reset, ba chữ số. Giá trị đang thấy ở hệ thống nguồn (lô bật) **chỉ là tham khảo**, không là mặc định.

### Câu chữ

Câu cấu hình dùng khoá `nongNghiep.produceWarehouseConfig.*`; câu **trùng chữ với tệp 62** (tên tab, nhãn kiểu kho, hộp "Chỉ xem", xem trước, lỗi) khai một lần ở `nongNghiep.chung.khoCauHinh.*` nếu tệp 62 đã khai — `frontend-expert` gom khi dựng; bảng dưới chỉ câu **riêng nông sản**:

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề · mô tả màn | Cấu hình kho nông sản · Kiểu kho, cách sinh mã và các luật nghiệp vụ của kho nông sản, tách riêng với kho vật tư. | `nongNghiep.produceWarehouseConfig.title` · `.description` |
| Công tắc kho nhóm sản xuất — nhãn · hướng dẫn | Sử dụng kho nhóm sản xuất · Bật để thêm được kho thuộc nhóm sản xuất. Đã có kho nhóm có chứng từ thì không tắt được. | `nongNghiep.produceWarehouseConfig.groupWarehouse.label` · `.groupWarehouse.hint` |
| Mục phân loại — tên thẻ · nhãn công tắc · hướng dẫn | Phân loại sản phẩm · Quản lý theo phân loại sản phẩm · Bắt buộc ghi nhận phân loại sản phẩm theo cấp khi nhập, xuất, điều chuyển, kiểm kê. | `nongNghiep.produceWarehouseConfig.classification.title` · `.classification.label` · `.classification.hint` |
| Hạn bảo quản — nhãn công tắc | Quản lý hạn sử dụng / hạn bảo quản nông sản | `nongNghiep.produceWarehouseConfig.expiry.label` |
| Hướng dẫn "mã kho chỉ cho kho vật lý" | Chỉ áp dụng cho kho vật lý. | `nongNghiep.produceWarehouseConfig.codeOnlyPhysical` |
| Tab phân loại — tên tab · tiêu đề khối · mô tả | Phân loại sản phẩm · Cây phân loại sản phẩm · Đơn vị tự khai các cấp phân loại (ví dụ Loại 1 › Hạng A). Các màn nhập, xuất, điều chuyển, kiểm kê chọn phân loại từ cây này. | `nongNghiep.produceWarehouseConfig.tab.classification` · `.classification.tree.title` · `.classification.tree.description` |
| Tab phân loại — nút thêm · nhãn ô tên · nhãn Hoạt động | Thêm phân loại gốc · Thêm phân loại con · Tên phân loại · Hoạt động | `nongNghiep.produceWarehouseConfig.classification.addRoot` · `.classification.addChild` · `.classification.name` · `.classification.active` |
| Tab phân loại — dòng trống · đủ cấp · xoá · đang dùng | Chưa có phân loại nào. · Phân loại chỉ có hai cấp. · Xoá phân loại "{{name}}" và các phân loại con? · Không xoá được phân loại "{{name}}" vì đang được dùng. Hãy chuyển sang Ngừng hoạt động. | `nongNghiep.produceWarehouseConfig.classification.empty` · `.classification.maxDepth` · `.classification.delete.title` · `.classification.inUse` |
| Tab phân loại — lỗi tên trống · trùng cùng cấp | Hãy nhập tên phân loại. · Tên này đã có ở cùng cấp. | `nongNghiep.produceWarehouseConfig.classification.error.nameRequired` · `.classification.error.nameDuplicate` |
| Hướng dẫn khoá khi đã có phiếu ghi sổ | dùng khoá tệp 62 `….hint.locked` ("Đã có phiếu ghi sổ nên không đổi được.") | — |
| Chỉ xem · Alert chưa lưu cấu hình · toast lưu | dùng câu của tệp 62 (`nongNghiep.chung.khoCauHinh.*`) | — |

### Trạng thái

Như 62: *mặc định* giá trị đã lưu (hay giá trị mặc định kèm `Alert` `info`); *đang tải* — `ObjectPage` khung chờ cùng chiều cao, `aria-busy`, chưa có nút Lưu; *rỗng* — không áp dụng (không danh sách; đơn vị chưa lưu cấu hình là ca `Alert` ở trên); *lỗi* — tải hỏng thì `EmptyState` `error` + "Thử lại", lưu hỏng gắn vào ô hay `Alert` `danger` đầu trang; *kiểm tra dữ liệu* — bỏ trống tiền tố, dấu phân cách, số chữ số, ngày bắt đầu: lỗi dưới ô, tab có lỗi mang chấm kèm chữ phụ, bấm [Lưu] không hợp lệ chuyển sang tab lỗi đầu (`NSCH-AC-02.6`, `03.9`); trùng tiền tố 4 loại phiếu: lỗi dưới hai ô trùng (`NSCH-AC-02.4`); *không quyền* — thiếu Sửa thì mọi ô chỉ đọc, không chân, tag "Chỉ xem" (`NSCH-AC-01.6`); thiếu Xem thì không thấy menu.

### Responsive

Như 62: bốn tab cuộn ngang khi hẹp; lưới ô hai cột về một cột dưới `$bp-md`; khối bốn loại phiếu: ba ô của dòng xếp một cột. Không gì ẩn.

### Icon

`settings` (menu), `accept`, `information` cho hướng dẫn ([Icons.md](../Icons.md) §5.1). Không thêm icon.

### Ảnh màn hình

chưa có — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Icon menu trùng nhóm vật tư** (cùng hình cho cùng nghĩa) và gượng (`building` là "Đơn vị"; `table-view`; `expense-report`; `status-completed`). Lucide có `warehouse`, `package-plus`, `package-minus`, `arrow-left-right`, `clipboard-check`; thêm theo [Icons.md](../Icons.md) §6 và đổi cả hai nhóm một lượt — cùng điểm 1 của tệp 61. *Ai trả lời:* người dùng.
2. **Phân loại sản phẩm — đã chốt nguồn** (BA 2026-11-28): đơn vị khai ở tab "Phân loại sản phẩm" của màn cấu hình. Số cấp **đã chốt hai cấp** (`NSCH-BR-07`); còn mở: cây dùng chung mọi sản phẩm (không theo sản phẩm). *Ai trả lời:* `ba-analyst`.
3. **Phân loại ở tồn đầu kỳ, và khi công tắc tắt có ẩn ô không:** nghiệp vụ nói bắt buộc ở nhập, xuất, điều chuyển, kiểm kê (`NSCH-BR-05`); tồn đầu kỳ nằm ngoài câu của nguồn (`NSTK-AC-01.1`, `P5-Q02`). Spec **bắt buộc cả ở tồn đầu kỳ** để tồn khớp chiều (ADR-0180) và **ẩn ô khi công tắc tắt**. *Ai trả lời:* `ba-analyst`.
4. **Hạn sử dụng bắt buộc ở phiếu nhập khi công tắc bật — đã chốt** (BA 2026-11-28), dù nguồn nông sản không đặt dấu `*`. Tồn đầu kỳ vẫn không bắt buộc (tệp 73). *Ai trả lời:* đã trả lời.
5. **Độ dài ô chữ chưa có:** lý do hủy, lý do từ chối nhận, lý do chênh lệch — khởi điểm 500. *Ai trả lời:* `ba-analyst`.
6. **Phạm vi quyền duyệt kho nhận — đã chốt** (BA 2026-11-28): theo **kho mình phụ trách** (người phụ trách kho nhận duyệt được phiếu nhập về kho đó). Cách máy chủ ràng quyền theo kho do `backend-expert` thi công; giao diện chỉ vẽ nút khi người dùng có quyền và là người phụ trách. *Ai trả lời:* đã trả lời.
7. **Ô chu kỳ reset và ngưỡng ngày hạn bảo quản của cấu hình nông sản** chưa đọc được từ nguồn; spec dùng khuôn vật tư. *Ai trả lời:* `ba-analyst`.
8. **Câu chữ:** đã duyệt (người dùng 2026-12-04).

---

## Danh sách kho nông sản (`/nong-nghiep/produce-warehouses`)

Đúng [62](./62-nong-nghiep-cau-hinh-kho-quan-ly-kho-vat-tu.md) mục *Quản lý kho nguyên vật liệu — danh sách* (K1, không Nhập, không Xuất, không *Thêm từ hệ thống*), cùng bảng kho với kho vật tư, cột `loại hàng` = nông sản (`NSKH` mục *Dữ liệu*). Khác:

### Sơ đồ bố cục

```text
- core-data-grid fill
  - Toolbar attached
    - nhóm trái: ô tìm "Mã hoặc tên kho" · Bộ lọc + chip — trường: Trạng thái · Người phụ trách (Combobox; giả định CÓ như vật tư — NSKH-AC-01.6)
    - nhóm phải: vạch ngăn · Button primary "Thêm mới" icon `add` → /new
  - cột: Mã kho (ghim trái, sắp xếp, mặc định TĂNG) · Tên kho (grow, sắp xếp) · Loại kho (Tag: Kho vật lý `none` · Kho ảo `info`) · Cấp kho (chữ: Công ty · Nhóm sản xuất — CHỈ khi "Sử dụng kho nhóm sản xuất" bật) · Địa chỉ (cắt "…" kèm Tooltip) · Người phụ trách · Diện tích (m²) · Sức chứa (tấn) · Trạng thái (Tag) · cột hành động (show · edit · delete)
```

- Cột *Mã kho* luôn hiện; kho dựng bằng cấu hình mã **tự động** thì mã do hệ thống sinh nên lúc tạo ô mã không nhập được (mục form).
- Hai ca rỗng, tải, lỗi, xoá "đang được dùng" (nơi dùng *phiếu chứng từ*, *dòng tồn*), responsive: **đúng 62** (K12, K9, K13).

### Câu chữ

Khoá `nongNghiep.produceWarehouses.*`; câu **trùng chữ** với tệp 62 dùng chung khoá nếu 62 đã khai. Riêng nông sản:

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề · mô tả màn | Danh sách kho nông sản · Các kho chứa nông sản của đơn vị. | `nongNghiep.produceWarehouses.title` · `.description` |
| Cột Cấp kho · hai giá trị | Cấp kho · Công ty · Nhóm sản xuất | `nongNghiep.produceWarehouses.col.level` · `.level.company` · `.level.group` |
| Rỗng — chưa có · không ra | Chưa có kho nông sản nào. Hãy thêm kho đầu tiên. · Không có kho nào khớp. Hãy bỏ bớt từ khoá hoặc bộ lọc. | `nongNghiep.produceWarehouses.empty.firstUse` · `.noResults` |
| Xoá — mô tả · "đang được dùng" | Kho bị xoá khỏi danh sách. Không hoàn tác được. · Không xoá được kho "{{name}}" vì đã có chứng từ hoặc tồn. Hãy chuyển sang Ngừng hoạt động. | `nongNghiep.produceWarehouses.delete.message` · `.inUse.message` |

### Trạng thái

Đúng 62: *mặc định · đang tải · lỗi* K12; *rỗng chưa có* `first-use` + nút "Thêm mới" **chỉ khi có quyền Thêm** (`VTKH-AC-01.8` tương ứng); *rỗng lọc không ra* `no-results` + "Xoá tìm kiếm và bộ lọc", không mời thêm; *kiểm tra dữ liệu* ở form; *không quyền* — thiếu Xem không thấy menu, thiếu Thêm/Sửa/Xoá không vẽ nút (K2).

### Responsive · Icon · Ảnh màn hình

Responsive: K13 (không cột ẩn, cuộn ngang, cột Mã ghim trái, hành động ghim phải). Icon: `add`, `show`, `edit`, `delete`, `building` ([Icons.md](../Icons.md) §5.1). Ảnh màn hình: chưa có — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

9. **Lọc *Người phụ trách*** ở danh sách nông sản: nguồn nông sản không có, vật tư có (`NSKH-AC-01.6`); spec **có**. *Ai trả lời:* `ba-analyst`.

---

## Form Thêm / Sửa kho nông sản và hộp xem (`/nong-nghiep/produce-warehouses/new`, `/:id/edit`)

Trang riêng K4 đúng [62](./62-nong-nghiep-cau-hinh-kho-quan-ly-kho-vat-tu.md) mục *Form Thêm / Sửa kho*. Khác (`NSKH-US-01`):

- **Ô Mã kho:** cấu hình mã kho **tự động** → `FormField` readonly "Tự sinh khi lưu", **không bắt buộc nhập** (nguồn: không dấu `*`, `NSKH-AC-01.1`); cấu hình **tự khai** → ô nhập bắt buộc, trùng thì lỗi dưới ô `KHO-TB-05` (`NSKH-AC-01.2`, giả định bắt buộc ở chế độ này).
- **Ô chọn nhóm sản xuất** (`NSKH-AC-01.3…01.4`, giả định `P5-Q04`): `Combobox` **Nhóm sản xuất** (nhóm *Hoạt động*) **chỉ vẽ khi công tắc `Sử dụng kho nhóm sản xuất` bật**, `clearable` (để trống = kho cấp công ty); bật công tắc mà chưa có ô này ở form nguồn nên đặt ngay dưới *Loại kho*. Công tắc tắt: ô không vẽ (không `disabled` — nhãn không có nghĩa). Kho đã có chứng từ: ô `disabled` kèm hướng dẫn "Đã có chứng từ nên không đổi nhóm." (suy diễn — *Cần chốt* 10).
- Trường còn lại như vật tư: Tên kho*, Loại kho (readonly theo cấu hình), Người phụ trách*, **Diện tích kho\* (m²)**, **Sức chứa kho\* (tấn)** (chữ phụ "Chỉ để tham khảo, không chặn nhập vượt."), Mô tả (≤ 500), Hoạt động (Checkbox, tick sẵn); khối địa chỉ Tỉnh → Xã + chi tiết bắt buộc với kho vật lý, **không bắt buộc với kho ảo** (như 62).
- **Hộp xem** (K8): như 62 + hai mục *Cấp kho*, *Nhóm sản xuất* (khi có). Chân [Đóng] · [Sửa…].

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề trang thêm · sửa | Thêm kho nông sản · Sửa kho nông sản | `nongNghiep.produceWarehouses.form.titleNew` · `.titleEdit` |
| Nhãn ô riêng nông sản | Nhóm sản xuất · Diện tích kho (m²) · Sức chứa kho (tấn) | `nongNghiep.produceWarehouses.form.field.group` · `.area` · `.capacity` |
| Hướng dẫn ô nhóm khi đã có chứng từ | Kho đã có chứng từ nên không đổi nhóm sản xuất. | `nongNghiep.produceWarehouses.form.groupLocked` |
| Lỗi kho nhóm chưa bật (`NSKH-TB-01`) | Kho nhóm sản xuất chưa được bật trong cấu hình kho nông sản. | `nongNghiep.produceWarehouses.error.groupDisabled` |

Mã kho tự sinh "Tự sinh khi lưu": `nongNghiep.chung.chungTu.soPhieu.tuSinh` không dùng cho kho; dùng khoá tệp 62 cho ô Mã kho.

### Trạng thái

Đúng 62 (K4): *mặc định* Thêm trống, Hoạt động tick sẵn; *đang tải* trang Sửa — khung chờ cùng chiều cao, `aria-busy`; *rỗng* — ô Nhóm sản xuất không có nhóm hoạt động nào: "Không có dữ liệu" (`chung.khongCoDuLieu`); *lỗi* tải hỏng `EmptyState` `error` + "Thử lại", bản ghi không còn "Bản ghi không còn tồn tại" (K12), 409 `Alert` `warning` (K4); *kiểm tra dữ liệu* lỗi dưới ô khi rời ô và khi bấm [Lưu], bấm không hợp lệ focus vào ô lỗi đầu; mã trùng dưới ô Mã kho; *không quyền* — thiếu Sửa/Thêm không vào được `/new`, `/:id/edit` (đường chung 403), chỉ hộp xem.

### Responsive · Icon · Ảnh màn hình

Responsive: K13/K4 — lưới một cột dưới `$bp-md`, thanh chân giữ ba nút. Icon: như 62, không thêm. Ảnh màn hình: chưa có — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

10. **Ô nhóm sản xuất của form kho** không thấy ở form nguồn (`NSKH-AC-01.4`, `P5-Q04`); spec đặt `Combobox` ở form khi công tắc bật; khoá khi đã có chứng từ là suy diễn. *Ai trả lời:* `ba-analyst`.

---

## Phân quyền theo nút — cấu hình kho, danh sách kho nông sản

Thiếu quyền thì **không vẽ** (`CH-BR-08`); tên hành động ở mục *Quyền* của `nong-san-cau-hinh-kho` và `nong-san-kho`; không chép khoá ([`../../OWNERSHIP.md`](../../OWNERSHIP.md) §7).

| Phần tử | Cần |
| --- | --- |
| Menu, trang cấu hình, danh sách kho, hộp xem | Xem |
| [Lưu] ở trang cấu hình (cả bốn tab) | Sửa cấu hình |
| "Thêm mới", [Lưu và tạo mới] | Thêm kho |
| `edit`, [Sửa…] ở hộp xem | Sửa kho |
| `delete` | Xoá kho |

## Ngoại lệ so với khuôn danh sách của Core

Không thêm component. Bảng dòng hàng kho nhiều ô theo ngoại lệ 1 của tệp 61 (mã `nghiep-vu`), không thêm ngoại lệ ở Pha 5. **Điều chuyển** thêm một ngoại lệ có tên (dải `Alert` trên khối danh sách) ở tệp 72.

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: màn Module do dự án sở hữu, không có seam `CORE_SCREEN_EXT`.
