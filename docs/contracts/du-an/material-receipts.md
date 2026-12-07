---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Phiếu nhập kho nguyên vật liệu và **khuôn chứng từ kho** (module `nong-nghiep`, pha 3)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, lượt kho vật tư — pha 3, 2026-11-28). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Controller — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/StockControllers.cs`, chuỗi `public sealed class MaterialReceiptsController(`; thực thể — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/Stock/StockDocument.cs`, chuỗi `public sealed class StockDocument : BaseEntity`; xử lý — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Stock/StockPostingService.cs`, chuỗi `internal sealed class StockPostingService(`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/StockLedgerDatabaseTests.cs`, chuỗi `CaseA_TwoSimultanousPostsOfOneDocument_ExactlyOneWins_TheLedgerIsWrittenOnce` (đọc mã 2026-11-28). Biên dịch và ArchTests xanh; ca test trên PostgreSQL thật chạy ở hàng *Cuối* của ADR-0176 §5 | Người dùng áp script `0011__nong-nghiep__seed-khoa-quyen-pha-3.sql` rồi `0012__nong-nghiep__them-bang-kho-vat-tu.sql` (**chưa áp**; cần `0006`, `0010` trước) lên database dev, gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:`; hình dạng dưới đây không đổi. **Chưa gọi thử trên database dev** |

Nghiệp vụ: [`../../../spec/nong-nghiep/vat-tu-phieu-nhap/business-rules.md`](../../../spec/nong-nghiep/vat-tu-phieu-nhap/business-rules.md), [`../../../spec/nong-nghiep/_chung-kho/business-rules.md`](../../../spec/nong-nghiep/_chung-kho/business-rules.md). Lõi: [ADR-0180](../../adr/0180-nhanh-du-an-loi-chung-tu-kho-chung-vat-tu-nong-san-ghi-so-khoa-dong-chung-tu-roi-dong-kho-theo-id-bang-ton-va-so-bien-dong-bo-dem-so-chung-tu-cua-module.md). **Card này giữ phần dùng chung của ba card chứng từ** — [`material-issues.md`](material-issues.md), [`material-transfers.md`](material-transfers.md) trỏ về §0, §1, §3, §4, §5; pha 5 (`produce-*`) dùng lại cùng khuôn.

Đường dẫn `/api/v1/nong-nghiep/material-receipts`; quyền `nong-nghiep.material-receipts.{read,create,update,delete,post}`. Tách `post` khỏi `create`: người có `create` mà không có `post` thấy **Lưu**, không thấy **Ghi sổ** (`KHO-AC-01.10`); không buộc người ghi sổ khác người lập (`P3-Q16`). **Không có xuất tệp ở bản đầu** (spec ghi `export` "chưa thấy trong nguồn") — khi cần thêm `export`, card đổi trước mã. **Tệp đính kèm** của ba card chứng từ — field `attachmentIds` ở §4, §5, field `attachments` ở §3, purpose, giới hạn, quyền tải về: [`document-attachments.md`](document-attachments.md).

## 0. Mô hình chứng từ kho (dùng chung)

- **Hai pha:** `DRAFT` (Khởi tạo — lưu, sửa, xoá được) và `POSTED` (Đã ghi sổ). `PENDING_RECEIPT`, `REJECTED` dành cho pha 5 (chờ duyệt kho nhận), vật tư không dùng. **Chỉ Ghi sổ mới đổi tồn**; **Lưu** kiểm đủ ô bắt buộc như Ghi sổ (`KHO-BR-01`, `P3-Q05`). Phiếu `POSTED` không sửa, không xoá (`KHO-BR-05`); sai thì lập chứng từ ngược.
- **Ghi sổ trọn phiếu hoặc không gì cả** (`KHO-BR-10`): một dòng không hợp lệ thì không dòng nào đổi tồn, phiếu giữ `DRAFT`. Hai lượt ghi sổ cùng phiếu: đúng một lượt thành công, lượt kia `NONGNGHIEP.STOCK_DOCUMENT.ALREADY_POSTED` (409, `KHO-TB-04`).
- **Số phiếu** `docNo`: BE cấp **lúc Lưu lần đầu** theo cấu hình ([`material-warehouse-config.md`](material-warehouse-config.md)); trước khi Lưu form hiện *Tự sinh khi lưu*, FE **không gửi** `docNo`. Số đã cấp không cấp lại kể cả khi xoá nháp; số không đổi khi sửa.
- **Chiều của tồn** (theo cấu hình): kho + mặt hàng, thêm `lotNo` khi `trackByLot`, thêm `seasonId` khi `trackBySeason`. Chiều nào cấu hình tắt thì dòng **không nhận** giá trị đó (server bỏ qua, lưu `null`). `expiryDate` chỉ nhận khi `trackExpiry` bật; nhập cùng (kho, mặt hàng, lô, mùa vụ) mà hạn khác hạn đang có → `NONGNGHIEP.STOCK.LOT_EXPIRY_MISMATCH` (`KHO-BR-17`, `KHO-AC-01.4d`); cùng lô cùng hạn thì cộng dồn.
- **Đơn vị tính:** tồn lưu theo **đơn vị gốc** của mặt hàng; danh mục chưa khai bảng quy đổi nên dòng chỉ chọn được đơn vị gốc (`unit` bỏ trống = đơn vị gốc; khác đơn vị gốc → `NONGNGHIEP.STOCK.UNIT_NOT_CONVERTIBLE`, `KHO-TB-06`, `P3-Q08`).
- **Mặt hàng đa hình** `itemType` + `itemId`, không khoá ngoại: vật tư gồm `CROP_VARIETY` (giống), `PESTICIDE` (thuốc BVTV), `FERTILIZER` (phân bón), `EQUIPMENT` (thiết bị – dụng cụ). Mặt hàng phải **có** và **Hoạt động** lúc Lưu; dòng chụp mã, tên, đơn vị gốc nên đổi danh mục sau không đổi chứng từ cũ.
- **Kho trên từng dòng** (không trên đầu phiếu): kho phải **Hoạt động**, đúng loại hàng (`KHO-BR-08`).
- **Chứng từ do hệ thống sinh** (`isSystemGenerated = true`: nhập/xuất điều chuyển, nhập/xuất kiểm kê, chốt sổ năm, khai báo tồn đầu kỳ) chỉ xem; sửa, xoá, ghi sổ tay là `NONGNGHIEP.STOCK_DOCUMENT.SYSTEM_GENERATED` (403, `KHO-TB-03`). `sourceDocumentId`/`originType`/`originId` trỏ về chứng từ gốc.
- **Năm đã chốt:** ngày chứng từ thuộc năm tài chính đã kết chuyển của kho thì không Ghi sổ → `NONGNGHIEP.STOCK.PERIOD_CLOSED` (`KHO-TB-07`).
- **Nhật ký hoạt động:** mỗi Lưu, Sửa, Xoá, Ghi sổ ghi một dòng; Ghi sổ ghi mã `nong-nghiep.stock-document.posted` (`KHO-BR-13`).

## 1. Hình dạng một chứng từ — `items[]` của §2 (không `lines`) và `data` của §3 (đủ `lines`)

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | string (uuid) | |
| `itemKind` | string | `MATERIAL` |
| `docType` | string | `RECEIPT` \| `ISSUE` \| `TRANSFER` |
| `businessType` | string | Loại nghiệp vụ, §4 của từng card |
| `status` | string | `DRAFT` \| `POSTED` |
| `docNo` | string | Số phiếu |
| `docDate` | string `yyyy-MM-dd` | Ngày nhập kho / xuất kho / điều chuyển |
| `note` | string \| null | ≤ 1000 |
| `isSystemGenerated` | bool | |
| `sourceDocumentId`, `sourceDocNo` | string \| null | Chứng từ kho gốc (phiếu điều chuyển → phiếu nhập/xuất sinh kèm) |
| `originType`, `originId` | string \| null | Nguồn ngoài kho: `STOCKTAKE`, `REQUISITION`, `OPENING_BALANCE`, `YEAR_CLOSE` |
| `recipientType`, `recipientId`, `recipientName` | string \| null | Đối tượng nhận của phiếu xuất: `PRODUCTION_GROUP` \| `HOUSEHOLD` |
| `lineCount` | int | Số dòng (cột *Số lượng NVL* của danh sách — `P3-Q13`) |
| `postedAt`, `postedBy` | | Khi `POSTED` |
| `createdAt`, `createdBy`, `updatedAt`, `updatedBy`, `version` | | Như [`catalog.md`](catalog.md) §0 |
| `lines` | object[] \| null | **Chỉ chi tiết** |

### 1.1 Dòng chứng từ — phần tử của `lines`

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id`, `lineNo` | | `lineNo` từ 1 |
| `warehouseId`, `warehouseCode`, `warehouseName` | | Kho nhập (phiếu nhập) / kho xuất (phiếu xuất, điều chuyển). `null` chỉ ở phiếu xuất sinh từ yêu cầu cấp phát chưa chọn kho |
| `counterWarehouseId`, `counterWarehouseCode`, `counterWarehouseName` | | Kho nhập — chỉ phiếu điều chuyển |
| `itemType`, `itemId`, `itemCode`, `itemName`, `baseUnit` | | |
| `unit` | string | Đơn vị đã nhập (= `baseUnit`) |
| `quantity` | number | > 0, ≤ 4 chữ số thập phân |
| `baseQuantity` | number | Số lượng theo đơn vị gốc (= `quantity`) |
| `lotNo`, `expiryDate`, `seasonId` | | Chiều tồn; `null` khi công tắc tắt |
| `reason` | string \| null | ≤ 200 — dùng ở dòng kiểm kê sinh kèm |
| `available` | number \| null | **Chỉ chi tiết phiếu xuất/điều chuyển `DRAFT`**: tồn hiện có của (kho, mặt hàng, lô, mùa vụ) — cột *Tồn kho* |

### 1.2 Dòng ghi — phần tử `lines` của thân request

| Field | Bắt buộc | Ghi chú |
| --- | :---: | --- |
| `warehouseId` | ✔ | |
| `counterWarehouseId` | ✔ chỉ điều chuyển | |
| `itemType`, `itemId` | ✔ | |
| `lotNo` | ✔ khi `trackByLot` | ≤ 50 |
| `expiryDate` | ✔ khi `trackExpiry` (phiếu nhập) | Phiếu xuất: bỏ — lấy từ lô |
| `seasonId` | ✔ khi `trackBySeason` | Mùa vụ **có** |
| `quantity` | ✔ | > 0 |
| `unit` | | Bỏ trống = đơn vị gốc |
| `reason` | | ≤ 200 |

## 2. `GET /api/v1/nong-nghiep/material-receipts`

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-receipts.read`

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `page` · `pageSize` · `sortDescending` | `1` · `20` · `true` | Theo [`../README.md`](../README.md) §8 |
| `sortBy` | `docDate` | Allowlist: `docNo`, `docDate`, `businessType`, `status`, `lineCount`, `createdAt` |
| `searchText` | — | Khớp một phần **số phiếu**, không phân biệt hoa thường, ≤ 100 (`VTNK-AC-02.1`) |
| `businessType`, `status` | — | Lặp được, HOẶC; ngoài miền là `CORE.VALIDATION.FORMAT` |
| `docDateFrom` · `docDateTo` | — | `yyyy-MM-dd`, có thể một đầu, gồm cả hai biên (`VTNK-AC-02.2`). Đảo: `CORE.VALIDATION.DATE_RANGE_INVALID` ở `DocDateTo` |
| `isSystemGenerated` | — | Lọc phiếu do hệ thống sinh |
| `warehouseId` | — | Phiếu có ít nhất một dòng ở kho đó |

`data` = `{ items, page, pageSize, totalCount }`; `items[]` là §1 **không** có `lines`. Danh sách chỉ trả phiếu `docType = RECEIPT` (kể cả phiếu nhập do hệ thống sinh).

## 3. `GET /api/v1/nong-nghiep/material-receipts/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-receipts.read`

`data` là §1 đủ `lines`. Lỗi: `NONGNGHIEP.STOCK_DOCUMENT.NOT_FOUND` (404) — không có, sai loại phiếu (id của phiếu xuất gọi ở đường nhập), hay của đơn vị khác.

## 4. `POST /api/v1/nong-nghiep/material-receipts` — Lưu phiếu nhập

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-receipts.create`

```json
{
  "businessType": "OTHER_IN",
  "docDate": "2026-11-28",
  "note": "Nhập phân đợt 1",
  "lines": [
    { "warehouseId": "0193a4d0-2222-7a60-8c33-8b4a5f6e7d10", "itemType": "FERTILIZER", "itemId": "0193a4d0-3333-7a60-8c33-8b4a5f6e7d20",
      "lotNo": "L01", "expiryDate": "2027-12-31", "quantity": 100, "unit": "kg" }
  ]
}
```

`businessType` tạo tay: `REINSTATE` Nhập lại, `OTHER_IN` Nhập khác (mặc định của form), `FROM_SUPPLIER` Nhập từ nhà cung cấp (`VTNK-BR-02`). Các loại còn lại (`TRANSFER_IN`, `FROM_GROUP`, `STOCKTAKE_IN`, `YEAR_CLOSE_IN`, `OPENING`) do hệ thống sinh — gửi lên là `CORE.VALIDATION.FORMAT`.

**201** `{ "id": "…", "docNo": "PNK001" }` kèm `Location`; phiếu `DRAFT`, tồn **chưa đổi** (`KHO-AC-01.1`). Lỗi trong `fieldErrors` (400):

| Khoá | `code` | Khi nào |
| --- | --- | --- |
| `BusinessType`, `DocDate`, `Lines` | `CORE.VALIDATION.REQUIRED` · `…FORMAT` | Vắng; ngoài miền; không có dòng (`KHO-TB-01` thể hiện ở `Lines` với `CORE.VALIDATION.REQUIRED`) |
| `Note` | `CORE.VALIDATION.MAX_LENGTH` | Quá 1000 |
| `Lines[n].WarehouseId` … `Quantity` | `CORE.VALIDATION.REQUIRED` · `…FORMAT` · `…MAX_LENGTH` | Dòng thiếu ô bắt buộc theo cấu hình (số lô, hạn, mùa vụ); số lượng ≤ 0 (`KHO-AC-01.6`) |
| `Lines[n].WarehouseId` | `NONGNGHIEP.STOCK.WAREHOUSE_NOT_FOUND` · `…WAREHOUSE_INACTIVE` | Kho không có / ngừng hoạt động (`KHO-AC-01.9`) |
| `Lines[n].ItemId` | `NONGNGHIEP.STOCK.ITEM_NOT_FOUND` · `…ITEM_INACTIVE` | Mặt hàng không có / ngừng hoạt động |
| `Lines[n].Unit` | `NONGNGHIEP.STOCK.UNIT_NOT_CONVERTIBLE` | Đơn vị khác đơn vị gốc; `messageParams.ItemCode`, `Unit`, `BaseUnit` |
| `Lines[n].SeasonId` | `NONGNGHIEP.STOCK.SEASON_NOT_FOUND` | Mùa vụ không có |
| `Lines[n].ExpiryDate` | `NONGNGHIEP.STOCK_DOCUMENT.EXPIRY_BEFORE_DATE` | Hạn trước ngày nhập kho (`VTNK-AC-01.6`, `P3-Q10`) |

Lỗi ngoài `fieldErrors`: `NONGNGHIEP.STOCK.LOT_EXPIRY_MISMATCH` (422, kiểm lại ở Ghi sổ), `CORE.AUTH.*`.

## 5. `PUT /api/v1/nong-nghiep/material-receipts/{id}` — Sửa phiếu `DRAFT`

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-receipts.update`

Thân như §4 (`businessType` đổi được trong ba loại tạo tay) kèm `version`; `lines` **thay thế toàn bộ** dòng cũ. **200** `data: null`; số phiếu không đổi. Lỗi như §4, thêm:

| Mã | `ErrorType` | HTTP | Khi nào |
| --- | --- | --- | --- |
| `NONGNGHIEP.STOCK_DOCUMENT.NOT_FOUND` | NotFound | 404 | |
| `NONGNGHIEP.STOCK_DOCUMENT.ALREADY_POSTED` | Conflict | 409 | Phiếu đã `POSTED` (`KHO-TB-03/04`, `KHO-AC-01.8`) |
| `NONGNGHIEP.STOCK_DOCUMENT.SYSTEM_GENERATED` | Forbidden | 403 | Phiếu do hệ thống sinh |
| `CORE.CONCURRENCY.CONFLICT` | Conflict | 409 | `version` lệch |

## 6. `DELETE /api/v1/nong-nghiep/material-receipts/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-receipts.delete`

Xoá mềm phiếu `DRAFT`; **200** `data: null`. Số đã cấp **không** quay lại bộ đếm. Lỗi: `NOT_FOUND` (404), `ALREADY_POSTED` (409), `SYSTEM_GENERATED` (403) như §5.

## 7. `POST /api/v1/nong-nghiep/material-receipts/{id}/post` — Ghi sổ

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-receipts.post`

Thân rỗng `{}`. Một giao dịch: khoá dòng phiếu, khoá dòng mọi kho chạm tới theo `id` tăng dần, kiểm năm đã chốt, gộp dòng theo bộ chiều tồn, đổi bảng tồn, ghi sổ biến động, đổi trạng thái (ADR-0180 quyết định 3). **200** `data: { "id": "…", "docNo": "PNK001", "lineCount": 1, "postedAt": "…" }` (`VTNK-TB-03`).

| Mã | `ErrorType` | HTTP | Khi nào |
| --- | --- | --- | --- |
| `NONGNGHIEP.STOCK_DOCUMENT.NOT_FOUND` | NotFound | 404 | |
| `NONGNGHIEP.STOCK_DOCUMENT.ALREADY_POSTED` | Conflict | 409 | Đã ghi sổ rồi / người khác vừa ghi (`KHO-TB-04`) |
| `NONGNGHIEP.STOCK_DOCUMENT.SYSTEM_GENERATED` | Forbidden | 403 | Phiếu do hệ thống sinh |
| `NONGNGHIEP.STOCK_DOCUMENT.NO_LINES` | BusinessRule | 422 | Không có dòng (`KHO-TB-01`) |
| `NONGNGHIEP.STOCK.PERIOD_CLOSED` | BusinessRule | 422 | Ngày thuộc năm đã chốt; `messageParams.DocDate`, `ClosedYear` (`KHO-TB-07`) |
| `NONGNGHIEP.STOCK.LOT_EXPIRY_MISMATCH` | BusinessRule | 422 | Cùng lô khác hạn; `messageParams.ItemCode`, `LotNo`, `ExpiryDate` (`KHO-TB-08`) |
| `NONGNGHIEP.STOCK.WAREHOUSE_INACTIVE` · `…ITEM_INACTIVE` | BusinessRule | 422 | Kho, mặt hàng đã ngừng hoạt động từ lúc Lưu |
| `NONGNGHIEP.STOCK.INSUFFICIENT` | BusinessRule | 422 | Chỉ ở phiếu xuất/điều chuyển — `messageParams.ItemCode`, `LotNo`, `Available`, `Requested` (`KHO-TB-02`) |

Hết thời hạn chờ khoá kho (5 giây) là `500` `CORE.SYSTEM.UNEXPECTED`, không thử lại — báo người dùng thử lại sau.
