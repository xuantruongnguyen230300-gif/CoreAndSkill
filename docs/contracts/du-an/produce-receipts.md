---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Phiếu nhập kho nông sản và **khuôn chứng từ kho nông sản** (module `nong-nghiep`, pha 5)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, lượt kho nông sản — pha 5, 2026-11-29). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Lõi chứng từ kho dùng chung hai loại hàng do pha 3 dựng — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/Stock/StockDocument.cs`, chuỗi `public sealed class StockDocument : BaseEntity` (cột `item_kind`, chiều `GradeId`, trạng thái `PENDING_RECEIPT`, `REJECTED`); ghi sổ — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Stock/StockPostingService.cs`, chuỗi `internal sealed class StockPostingService(` (đọc mã 2026-11-29). Pha 5 **chưa có** controller `produce-*`, chưa có bảng phân loại, chưa có luồng duyệt kho nhận | Controller `ProduceReceiptsController` ở `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/ProduceControllers.cs`; người dùng áp script `0026__nong-nghiep__seed-khoa-quyen-pha-5.sql` rồi `0027__nong-nghiep__them-bang-kho-nong-san.sql` (cần `0012`, `0022` trước) lên database dev, gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:`; hình dạng dưới đây không đổi |

Nghiệp vụ: [`../../../spec/nong-nghiep/nong-san-phieu-nhap/business-rules.md`](../../../spec/nong-nghiep/nong-san-phieu-nhap/business-rules.md), [`../../../spec/nong-nghiep/_chung-kho/business-rules.md`](../../../spec/nong-nghiep/_chung-kho/business-rules.md) (đặc biệt `KHO-BR-22`). Lõi: [ADR-0180](../../adr/0180-nhanh-du-an-loi-chung-tu-kho-chung-vat-tu-nong-san-ghi-so-khoa-dong-chung-tu-roi-dong-kho-theo-id-bang-ton-va-so-bien-dong-bo-dem-so-chung-tu-cua-module.md). **Card này giữ phần dùng chung của năm card chứng từ nông sản** ([`produce-issues.md`](produce-issues.md), [`produce-transfers.md`](produce-transfers.md), [`produce-opening-stocks.md`](produce-opening-stocks.md), [`produce-stocktakes.md`](produce-stocktakes.md) trỏ về đây); phần chung của lõi (hai pha, ghi sổ trọn phiếu, số phiếu, năm đã chốt, nhật ký) **giữ nguyên** ở [`material-receipts.md`](material-receipts.md) §0 — chỉ nêu chỗ **khác** vật tư.

Đường dẫn `/api/v1/nong-nghiep/produce-receipts`; quyền `nong-nghiep.produce-receipts.{read,create,update,delete,post,receive-approve}`. Như vật tư: **không xuất tệp ở bản đầu**. **Tệp đính kèm** của phiếu nhập, xuất, điều chuyển nông sản: [`document-attachments.md`](document-attachments.md).

## 0. Khác vật tư

- **`itemKind` = `PRODUCE`; mặt hàng là sản phẩm nông nghiệp**: `itemType` luôn `AGRI_PRODUCT` (vắng = mặc định), `itemId` là id *Sản phẩm nông nghiệp* **Hoạt động**; đơn vị tính = đơn vị gốc của sản phẩm (`unit` bỏ trống hoặc khác đơn vị gốc → `UNIT_NOT_CONVERTIBLE`, như vật tư).
- **Kho ở ĐẦU phiếu** (nguồn nông sản: một phiếu một kho). Thân request có `warehouseId` (và `counterWarehouseId` ở điều chuyển) làm **mặc định cho mọi dòng**; dòng nào tự gửi `warehouseId` thì dùng của dòng. Lõi vẫn lưu kho trên từng dòng; response giữ `lines[].warehouseId` và thêm `warehouseId/Code/Name` ở đầu phiếu (§1) — `null` khi các dòng khác kho (phiếu hệ thống sinh) hay không có dòng.
- **Chiều thứ tư của tồn — phân loại sản phẩm** (`gradeId`; `KHO-BR-22`): khi cấu hình `trackByGrade` **bật**, mọi dòng nhập/xuất/điều chuyển/kiểm kê/tồn đầu kỳ **bắt buộc** `gradeId` là một **mục lá, đang hoạt động** của cây [`produce-classifications.md`](produce-classifications.md); tắt thì bỏ qua giá trị gửi lên, lưu `null`. Tồn tách theo (kho, sản phẩm, lô, mùa vụ, phân loại). Bật mà cây chưa có mục lá hoạt động nào → lỗi riêng `CLASSIFICATION_EMPTY` (`NSCH-TB-05`).
- **Hạn sử dụng / hạn bảo quản** theo `trackExpiry`: phiếu nhập **bắt buộc** `expiryDate` khi bật (`NSNK-BR-05`); tồn đầu kỳ không bắt buộc; xuất, điều chuyển lấy từ lô.
- **Loại nghiệp vụ nhập** (`businessType`): `REINSTATE` Nhập lại, `OTHER_IN` Nhập khác — **tạo tay thuần**; `PURCHASE_IN` Nhập thu mua — **tạo tay có chứng từ nguồn** (§0.1); `FROM_GROUP` Nhập từ nhóm sản xuất, `HARVEST_IN` Nhập thu hoạch, `TRANSFER_IN` Nhập điều chuyển, `STOCKTAKE_IN` Nhập kiểm kê, `YEAR_CLOSE_IN`, `OPENING` — hệ thống sinh, gửi lên là `CORE.VALIDATION.FORMAT`. **Chưa có luồng nào sinh `FROM_GROUP`, `HARVEST_IN`** (pha 4 không sinh phiếu nhập; màn Thu hoạch chỉ xem) — hai giá trị có mặt để lọc, chưa có phiếu mang chúng.
- **Nguồn nhập / Đối tượng giao** `sourceParty`: `AGENT` Thu mua từ đại lý · `LINKED_HOUSEHOLD` Thu mua từ nông hộ liên kết · `EXTERNAL_SUPPLIER` Nhập mua từ nhà cung cấp / đối tác ngoài. **Bắt buộc** ở phiếu nhập tạo tay (`NSNK-AC-01.3`); phiếu `PURCHASE_IN` mặc định `LINKED_HOUSEHOLD` nếu vắng. Chỉ phiếu nhập có.
- **Ba trạng thái thêm của phiếu nhập**: `PENDING_RECEIPT` Chờ duyệt kho nhận (phiếu `TRANSFER_IN` do điều chuyển sinh, tồn kho nhận **chưa tăng**), `POSTED`, `REJECTED` Từ chối. Phiếu `PENDING_RECEIPT` không sửa, không xoá (`409 ALREADY_POSTED`, `NSNK-AC-03.6`).
- **Mã lỗi thêm** (ngoài catalog của [`material-receipts.md`](material-receipts.md) §4–§7), dùng chung năm card:

| Mã | `ErrorType` | HTTP / khoá | Khi nào |
| --- | --- | --- | --- |
| `NONGNGHIEP.STOCK_DOCUMENT.CLASSIFICATION_REQUIRED` | — | `fieldErrors` `Lines[n].GradeId` (400) | `trackByGrade` bật, dòng thiếu phân loại (`NSNK-AC-01.5`) |
| `NONGNGHIEP.STOCK_DOCUMENT.CLASSIFICATION_EMPTY` | — | `fieldErrors` `Lines[n].GradeId` (400) | `trackByGrade` bật mà cây chưa có mục lá hoạt động (`NSCH-TB-05`) |
| `NONGNGHIEP.STOCK.GRADE_NOT_FOUND` · `…GRADE_INACTIVE` · `…GRADE_NOT_LEAF` | — | `fieldErrors` `Lines[n].GradeId` (400) | Phân loại không có / ngừng hoạt động / có con (chỉ mục lá chọn được, `NSCH-AC-04.8`, `04.10`) |
| `NONGNGHIEP.STOCK_DOCUMENT.WASTE_REASON_REQUIRED` | — | `fieldErrors` `Lines[n].Reason` (400) | Phiếu xuất `DISPOSAL`, dòng thiếu lý do (`NSXK-TB-01`) |
| `NONGNGHIEP.STOCK_DOCUMENT.SOURCE_REQUIRED` · `…SOURCE_NOT_FOUND` · `…SOURCE_NOT_COMPLETED` | — | `fieldErrors` `OriginId` (400) | `PURCHASE_IN` thiếu / không có / chưa `COMPLETED` phiếu thu mua nguồn (`NSNK-AC-02.4`) |
| `NONGNGHIEP.STOCK_DOCUMENT.SOURCE_ITEM_MISMATCH` | — | `fieldErrors` `Lines[n].ItemId` (400) | Sản phẩm của dòng không phải sản phẩm chính hay phụ của phiếu thu mua |
| `NONGNGHIEP.STOCK_DOCUMENT.SOURCE_QUANTITY_EXCEEDED` | — | `fieldErrors` `Lines[n].Quantity` (400) | Cộng dồn vượt số lượng nguồn (`NSNK-TB-02`); `messageParams.Remaining`, `Requested` |
| `NONGNGHIEP.STOCK_DOCUMENT.RECEIVE_NOT_PENDING` | Conflict | 409 | Duyệt / từ chối phiếu không ở `PENDING_RECEIPT` (chưa ghi sổ → `…ALREADY_POSTED`) |
| `NONGNGHIEP.STOCK_DOCUMENT.RECEIVE_NOT_ASSIGNED` | Forbidden | 403 | Người duyệt không phải người phụ trách **hiện tại** của kho nhận và không phải quản trị đơn vị (`NSNK-BR-06`) |
| `NONGNGHIEP.STOCK_DOCUMENT.REJECT_REASON_REQUIRED` | — | `fieldErrors` `Reason` (400) | Từ chối thiếu lý do |
| `NONGNGHIEP.STOCK_DOCUMENT.TRANSFER_NOT_AVAILABLE` | BusinessRule | 422 | Điều chuyển khi không đủ điều kiện, [`produce-transfers.md`](produce-transfers.md) |
| `NONGNGHIEP.STOCK_DOCUMENT.WAREHOUSE_NOT_PHYSICAL` | — | `fieldErrors` `Lines[n].WarehouseId`/`CounterWarehouseId` | Điều chuyển có kho ảo |

### 0.1 Nhập thu mua — chọn phiếu thu mua làm chứng từ nguồn (`NSNK-US-02`)

Nguồn là **phiếu thu mua `COMPLETED`** của pha 4 ([`purchase-orders.md`](purchase-orders.md)); điểm nối là trạng thái `COMPLETED` và cột `completed_at`. Pha 4 **không** tự sinh phiếu nhập (P4-Q09) — pha 5 **không** tự sinh khi Hoàn thành mà để thủ kho chọn, đúng spec. Phiếu nhập gửi `businessType = PURCHASE_IN`, `originType = PURCHASE_ORDER`, `originId = <id phiếu thu mua>`; FE lấy dòng gợi ý từ §8.

- Mỗi dòng phải là sản phẩm **chính** hoặc một **sản phẩm phụ** của phiếu thu mua; cộng dồn số lượng đã lập (phiếu nhập `DRAFT` + `POSTED` + `PENDING_RECEIPT` có cùng nguồn, trừ phiếu đang sửa) **không vượt** số lượng nguồn của sản phẩm đó.
- Sửa (`PUT`) phiếu `DRAFT`: nguồn phiếu thu mua giữ nguyên; không đổi `businessType` giữa `PURCHASE_IN` và hai loại tạo tay thuần (gửi là `BusinessType` `CORE.VALIDATION.FORMAT`) — muốn đổi thì xoá nháp, lập lại.
- Phiếu thu mua của nông hộ khác phạm vi (tài khoản liên kết nông hộ) là "không có" (`SOURCE_NOT_FOUND`).

## 1. Hình dạng một chứng từ — `items[]` của §2 (không `lines`) và `data` của §3 (đủ `lines`)

Như [`material-receipts.md`](material-receipts.md) §1, đổi/thêm:

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `itemKind` | string | `PRODUCE` |
| `status` | string | `DRAFT` \| `PENDING_RECEIPT` \| `POSTED` \| `REJECTED` |
| `warehouseId`, `warehouseCode`, `warehouseName` | | Kho ở đầu phiếu (kho nhận / kho xuất); `null` khi các dòng khác kho. Phiếu điều chuyển: kho **xuất** |
| `warehouseResponsibleUserId`, `warehouseResponsibleUserName` | | Người phụ trách **hiện tại** của kho đầu phiếu (cột *Người phụ trách*) |
| `isReceiveResponsible` | bool | **Cờ "là người phụ trách kho nhận"** của người đang gọi: `true` khi phiếu nhập **ở `PENDING_RECEIPT`** và người gọi là người phụ trách hiện tại của kho nhận **hoặc** quản trị đơn vị (cờ bypass của Core). Mọi trường hợp khác `false`. FE vẽ [Duyệt…], [Từ chối…] khi có quyền `receive-approve` **và** `isReceiveResponsible` **và** `status = PENDING_RECEIPT` |
| `sourceParty` | string \| null | Chỉ phiếu nhập: `AGENT` \| `LINKED_HOUSEHOLD` \| `EXTERNAL_SUPPLIER` |
| `rejectReason` | string \| null | ≤ 500; khi `REJECTED` |
| `totalQuantity` | number | Tổng `baseQuantity` các dòng (cột *Tổng khối lượng*) |
| `totalUnit` | string \| null | Đơn vị gốc chung của các dòng; **`null` khi các dòng khác đơn vị** (FE hiện "Nhiều đơn vị") |
| `generatedDocuments` | object[] \| null | `{ id, docType, docNo, status }`. Phiếu điều chuyển: hai phiếu sinh kèm; phiếu nhập `REJECTED`: phiếu nhập hoàn hàng về kho xuất. Còn lại `null` |
| `lines[].gradeId`, `gradeName`, `gradeParentName` | | Phân loại (tên mục lá và tên mục cha để FE ghép "Loại 1 › Hạng A"); `null` khi công tắc tắt |
| `lines[].itemType` | string | `AGRI_PRODUCT` |

### 1.2 Dòng ghi — phần tử `lines` của thân request

Như [`material-receipts.md`](material-receipts.md) §1.2, thêm `gradeId` (✔ khi `trackByGrade`), `warehouseId` **không bắt buộc** (mặc định từ đầu phiếu), `itemType` không bắt buộc (mặc định `AGRI_PRODUCT`). `reason` ≤ 200 (form nguồn hiện 500 — chưa đổi cột).

## 2. `GET /api/v1/nong-nghiep/produce-receipts`

**Status:** DRAFT
**Quyền:** `nong-nghiep.produce-receipts.read`

Như [`material-receipts.md`](material-receipts.md) §2. `businessType` lọc trong **bảy loại của nguồn**: `REINSTATE`, `PURCHASE_IN`, `FROM_GROUP`, `TRANSFER_IN`, `STOCKTAKE_IN`, `OTHER_IN`, `HARVEST_IN` (kèm `YEAR_CLOSE_IN`, `OPENING` do hệ thống sinh). `status` lọc được cả `PENDING_RECEIPT`, `REJECTED`. `items[]` là §1 không có `lines`.

## 3. `GET /api/v1/nong-nghiep/produce-receipts/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.produce-receipts.read`

`data` là §1 đủ `lines`. `404 NONGNGHIEP.STOCK_DOCUMENT.NOT_FOUND` như vật tư.

## 4. `POST /api/v1/nong-nghiep/produce-receipts` — Lưu phiếu nhập

**Status:** DRAFT
**Quyền:** `nong-nghiep.produce-receipts.create`

```json
{
  "businessType": "OTHER_IN",
  "docDate": "2026-11-29",
  "sourceParty": "EXTERNAL_SUPPLIER",
  "note": "Nhập cải ngọt đợt 1",
  "warehouseId": "0193a4d0-2222-7a60-8c33-8b4a5f6e7d10",
  "lines": [
    { "itemId": "0193a4d0-3333-7a60-8c33-8b4a5f6e7d20", "lotNo": "L01", "expiryDate": "2026-12-20",
      "gradeId": "0193a4d0-4444-7a60-8c33-8b4a5f6e7d30", "quantity": 100, "unit": "kg" }
  ]
}
```

Nhập thu mua: thêm `"businessType": "PURCHASE_IN", "originType": "PURCHASE_ORDER", "originId": "…"` (bỏ `sourceParty` được).

**201** `{ "id": "…", "docNo": "PNK001" }` kèm `Location`; phiếu `DRAFT`, tồn **chưa đổi**. Lỗi `fieldErrors` (400): như [`material-receipts.md`](material-receipts.md) §4 (`BusinessType`, `DocDate`, `Lines`, `Lines[n].…`, `Note`), thêm `SourceParty` (`CORE.VALIDATION.REQUIRED` · `…FORMAT`), `Lines[n].GradeId`, `OriginId`, `Lines[n].Quantity` theo §0. `Lines[n].WarehouseId` vắng cả ở đầu phiếu lẫn dòng là `CORE.VALIDATION.REQUIRED`.

## 5. `PUT /api/v1/nong-nghiep/produce-receipts/{id}` · 6. `DELETE …/{id}` · 7. `POST …/{id}/post`

**Status:** DRAFT
**Quyền:** `…update` · `…delete` · `…post`

Như [`material-receipts.md`](material-receipts.md) §5–§7 (sửa/xoá phiếu `DRAFT` do người dùng lập; Ghi sổ trọn phiếu). Phiếu `PENDING_RECEIPT` ghi sổ tay: `409 ALREADY_POSTED`; phiếu hệ thống sinh: `403 SYSTEM_GENERATED`. Lỗi thêm ở Ghi sổ: `NONGNGHIEP.STOCK.WAREHOUSE_INACTIVE`, `…ITEM_INACTIVE` như cũ.

## 8. `GET /api/v1/nong-nghiep/produce-receipts/purchase-sources` — Phiếu thu mua có thể làm nguồn

**Status:** DRAFT
**Quyền:** `nong-nghiep.produce-receipts.read`

Tham số: `searchText` (khớp một phần mã hay tên phiếu, ≤ 100), `page` · `pageSize`. Trả phiếu thu mua **`COMPLETED`** còn số lượng chưa nhập, mới hoàn thành trước. `data` = `{ items, page, pageSize, totalCount }`:

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id`, `code`, `name`, `purchaseDate`, `completedAt` | | Của phiếu thu mua |
| `householdId`, `householdName` | | Nông hộ bán |
| `expiryDate` | string `yyyy-MM-dd` | Hạn sử dụng của phiếu thu mua — gợi ý ô `expiryDate` của dòng |
| `lines[]` | object[] | Sản phẩm chính đứng đầu rồi sản phẩm phụ: `{ agriProductId, itemCode, itemName, unit, quantity, receivedQuantity, remainingQuantity }`. `receivedQuantity` cộng phiếu nhập `DRAFT` + `PENDING_RECEIPT` + `POSTED` có cùng nguồn |

## 9. `POST /api/v1/nong-nghiep/produce-receipts/{id}/approve` — Duyệt kho nhận

**Status:** DRAFT
**Quyền:** `nong-nghiep.produce-receipts.receive-approve`

Thân rỗng `{}`. Một giao dịch: khoá phiếu, khoá kho nhận theo `id`, kiểm người phụ trách, kiểm năm đã chốt, **cộng tồn kho nhận**, ghi sổ biến động, đặt `POSTED`. **200** `data: { id, docNo, lineCount, postedAt, generatedDocuments: [] }`. Duyệt cả phiếu, không duyệt một phần (`NSNK-AC-03.1`).

| Mã | `ErrorType` | HTTP | Khi nào |
| --- | --- | --- | --- |
| `NONGNGHIEP.STOCK_DOCUMENT.NOT_FOUND` | NotFound | 404 | |
| `NONGNGHIEP.STOCK_DOCUMENT.ALREADY_POSTED` | Conflict | 409 | Người khác vừa duyệt (`NSNK-AC-03.5`, `KHO-TB-04`) |
| `NONGNGHIEP.STOCK_DOCUMENT.RECEIVE_NOT_PENDING` | Conflict | 409 | Phiếu `DRAFT` hay `REJECTED` |
| `NONGNGHIEP.STOCK_DOCUMENT.RECEIVE_NOT_ASSIGNED` | Forbidden | 403 | Không phải người phụ trách hiện tại của kho nhận / không phải quản trị đơn vị (`NSNK-AC-03.7`, `03.9`) |
| `NONGNGHIEP.STOCK.PERIOD_CLOSED` · `…WAREHOUSE_INACTIVE` · `…LOT_EXPIRY_MISMATCH` | BusinessRule | 422 | Như Ghi sổ |

## 10. `POST /api/v1/nong-nghiep/produce-receipts/{id}/reject` — Từ chối nhận

**Status:** DRAFT
**Quyền:** `nong-nghiep.produce-receipts.receive-approve`

Thân `{ "reason": "…" }`, `reason` bắt buộc ≤ 500. Một giao dịch: phiếu nhập → `REJECTED` kèm `rejectReason`; **hàng về lại kho xuất** bằng **một phiếu nhập hoàn hàng** hệ thống sinh (`RECEIPT`, `TRANSFER_IN`, `POSTED`, `sourceDocumentId` = phiếu bị từ chối, ghi chú = lý do, cùng lô/mùa vụ/phân loại/hạn) — kho xuất tăng lại. Phiếu chờ duyệt không có phiếu điều chuyển nguồn (loại `FROM_GROUP`) thì chỉ đổi `REJECTED`, không sinh phiếu hoàn (`NSNK-AC-03.4`, giả định `P5-Q07`). **200** `data: { id, docNo, lineCount, postedAt, generatedDocuments: [ { id, docType: "RECEIPT", docNo, status: "POSTED" } ] }`. Lỗi như §9, thêm `400` `fieldErrors` `Reason` `NONGNGHIEP.STOCK_DOCUMENT.REJECT_REASON_REQUIRED`.
