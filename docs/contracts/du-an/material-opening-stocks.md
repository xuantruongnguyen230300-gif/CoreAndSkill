---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Tồn kho vật tư đầu kỳ và kết chuyển năm (module `nong-nghiep`, pha 3)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, lượt kho vật tư — pha 3, 2026-11-28). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Controller — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/StockControllers.cs`, chuỗi `public sealed class MaterialOpeningStocksController(`; thực thể — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/Stock/OpeningBalance.cs`, chuỗi `public sealed class OpeningBalance : BaseEntity`; xử lý — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Stock/OpeningStockHandlers.cs`, chuỗi `internal sealed class CarryForwardCommandHandler(`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/StockLedgerDatabaseTests.cs`, chuỗi `CaseD_CarryingForwardTwice_LeavesOneYearCloseAndOneOpeningBalance_AndStockUntouched` (đọc mã 2026-11-28). Biên dịch và ArchTests xanh; ca test trên PostgreSQL thật chạy ở hàng *Cuối* của ADR-0176 §5 | Người dùng áp script `0011__nong-nghiep__seed-khoa-quyen-pha-3.sql` rồi `0012__nong-nghiep__them-bang-kho-vat-tu.sql` (**chưa áp**; cần `0006`, `0010` trước) lên database dev, gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:`; hình dạng dưới đây không đổi. **Chưa gọi thử trên database dev** |

Nghiệp vụ: [`../../../spec/nong-nghiep/vat-tu-ton-dau-ky/business-rules.md`](../../../spec/nong-nghiep/vat-tu-ton-dau-ky/business-rules.md), [`../../../spec/nong-nghiep/_chung-kho/business-rules.md`](../../../spec/nong-nghiep/_chung-kho/business-rules.md) `KHO-BR-19`. Lõi: [ADR-0180](../../adr/0180-nhanh-du-an-loi-chung-tu-kho-chung-vat-tu-nong-san-ghi-so-khoa-dong-chung-tu-roi-dong-kho-theo-id-bang-ton-va-so-bien-dong-bo-dem-so-chung-tu-cua-module.md) quyết định 6. Dòng, đơn vị, chiều tồn: [`material-receipts.md`](material-receipts.md) §0, §1.1, §1.2.

Đường dẫn `/api/v1/nong-nghiep/material-opening-stocks`; quyền `nong-nghiep.material-opening-stocks.{read,create,update,delete,close,carry-forward}`. **Tồn liên tục, không chia theo năm** — bảng tồn là tồn hiện hành; bản tồn đầu kỳ là hồ sơ khai báo và dấu mốc năm. **Tệp đính kèm** của bản khai báo lần đầu: [`document-attachments.md`](document-attachments.md).

## 0. Mô hình

- Mỗi (kho, năm tài chính) có **tối đa một bản** tồn đầu kỳ (`VTTK-BR-01`). `origin` = `INITIAL` (Khai báo lần đầu) hay `CARRY_FORWARD` (Chốt sổ năm tài chính, do kết chuyển sinh). `status` = `DRAFT` (Chưa chốt sổ — sửa, xoá được, **tồn chưa đổi**) hay `CLOSED` (Đã chốt sổ — không sửa, không xoá).
- **Chốt sổ** bản `INITIAL` làm tồn có hiệu lực: server sinh một **phiếu nhập hệ thống** `businessType = OPENING`, `POSTED`, ghi sổ trong cùng giao dịch (`originType = OPENING_BALANCE`). Chỉ khai báo được cho kho **chưa có chứng từ đã ghi sổ** (`VTTK-AC-01.10`).
- **Năm tài chính** tính theo ngày bắt đầu ở cấu hình (mặc định 01/01–31/12). Bản `INITIAL` năm Y ghi sổ với ngày chứng từ = ngày đầu năm Y.
- **Kết chuyển một kho, năm N → N+1** là một giao dịch riêng cho từng kho: khoá kho; kho **đã chốt năm N** thì không làm gì và trả kết quả cũ (`ALREADY_DONE`, `VTTK-AC-02.7`); còn chứng từ `DRAFT` ngày thuộc năm N → từ chối; còn lại: sinh **hai chứng từ `YEAR_CLOSE_OUT` (ngày cuối năm N) và `YEAR_CLOSE_IN` (ngày đầu năm N+1)**, `POSTED`, hệ thống sinh, tổng biến động bằng không (tồn **không đổi**, `VTTK-AC-02.11`), đánh dấu kho đã chốt năm N, tạo bản `CARRY_FORWARD` `CLOSED` của năm N+1 chụp từ tồn hiện hành (các dòng tồn > 0). Chạy lại không tạo bản trùng. Sau đó chứng từ ngày thuộc năm N không ghi sổ được (`PERIOD_CLOSED`). Nhiều kho: kho này hỏng không quay lại kho đã xong (`VTTK-AC-02.15`).
- Mã bản `docNo`: bộ đếm riêng, khuôn mặc định `TDK-<năm>-<số 4 chữ số>` (ví dụ `TDK-2026-0001`), reset theo năm.

## 1. Hình dạng một bản — `items[]` của §2 (không `lines`) và `data` của §3

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | string (uuid) | |
| `docNo` | string | |
| `warehouseId`, `warehouseCode`, `warehouseName` | | |
| `responsibleUserId`, `responsibleUserName` | string \| null | Người phụ trách của kho |
| `fiscalYear` | int | Năm tài chính |
| `origin` | string | `INITIAL` \| `CARRY_FORWARD` |
| `status` | string | `DRAFT` \| `CLOSED` |
| `declaredAt` | string (ISO) | Thời gian khai báo |
| `closedAt`, `closedBy` | | Khi `CLOSED` |
| `note` | string \| null | ≤ 500 |
| `lineCount` | int | Cột *Số vật tư* |
| `stockDocumentId` | string \| null | Phiếu nhập hệ thống sinh khi chốt |
| `createdAt`, `createdBy`, `updatedAt`, `updatedBy`, `version` | | Như [`catalog.md`](catalog.md) §0 |
| `lines` | object[] \| null | **Chỉ chi tiết:** `{ id, lineNo, itemType, itemId, itemCode, itemName, baseUnit, unit, quantity, lotNo, expiryDate, seasonId }` |

## 2. `GET /api/v1/nong-nghiep/material-opening-stocks`

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-opening-stocks.read`

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `page` · `pageSize` · `sortDescending` | `1` · `20` · `true` | |
| `sortBy` | `fiscalYear` | Allowlist: `fiscalYear`, `warehouseCode`, `warehouseName`, `origin`, `status`, `declaredAt`, `lineCount` |
| `searchText` | — | Mã hoặc tên kho, không phân biệt hoa thường và dấu |
| `fiscalYear`, `origin`, `status`, `warehouseId`, `responsibleUserId` | — | `origin`, `status` lặp được; ngoài miền là `CORE.VALIDATION.FORMAT` |

## 3. `GET /api/v1/nong-nghiep/material-opening-stocks/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-opening-stocks.read`

Lỗi: `NONGNGHIEP.OPENING_STOCK.NOT_FOUND` (404).

## 4. `POST /api/v1/nong-nghiep/material-opening-stocks` — Khai báo, Lưu nháp

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-opening-stocks.create`

```json
{
  "warehouseId": "0193a4d0-2222-7a60-8c33-8b4a5f6e7d10",
  "fiscalYear": 2026,
  "note": "Tồn đầu năm",
  "lines": [ { "itemType": "FERTILIZER", "itemId": "0193a4d0-3333-7a60-8c33-8b4a5f6e7d20", "lotNo": "L01", "expiryDate": null, "quantity": 100, "unit": "kg" } ]
}
```

**201** `{ "id": "…", "docNo": "TDK-2026-0001" }`; bản `INITIAL` `DRAFT`, **tồn chưa đổi** (`VTTK-AC-01.2`). Lỗi `fieldErrors`: như dòng chứng từ ở `material-receipts.md` §4 (số lô, mùa vụ bắt buộc theo cấu hình, số lượng > 0, đơn vị, mặt hàng), cộng:

| Khoá | `code` | Khi nào |
| --- | --- | --- |
| `WarehouseId`, `FiscalYear`, `Lines` | `CORE.VALIDATION.REQUIRED` · `…FORMAT` | Vắng; năm ngoài 2000–2100; không có dòng (`KHO-TB-01`) |
| `WarehouseId` | `NONGNGHIEP.STOCK.WAREHOUSE_NOT_FOUND` · `…WAREHOUSE_INACTIVE` | Kho không có / ngừng hoạt động (`VTTK-AC-01.11`) |
| `Lines[n].…` | như dòng chứng từ | |

Lỗi ngoài `fieldErrors`: `NONGNGHIEP.OPENING_STOCK.ALREADY_DECLARED` (422; `VTTK-TB-01`, kho này năm này đã khai báo); `NONGNGHIEP.OPENING_STOCK.WAREHOUSE_HAS_ACTIVITY` (422; `VTTK-TB-02`, kho đã có chứng từ ghi sổ).

## 5. `PUT /api/v1/nong-nghiep/material-opening-stocks/{id}` · `DELETE …/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-opening-stocks.update` · `…delete`

`PUT` thân như §4 **không** `warehouseId`, `fiscalYear` (khoá sau khi tạo), thêm `version`; thay toàn bộ dòng. `DELETE` xoá mềm bản `DRAFT`. Lỗi: `NONGNGHIEP.OPENING_STOCK.NOT_FOUND` (404); `NONGNGHIEP.OPENING_STOCK.ALREADY_CLOSED` (409; `VTTK-AC-01.5`, `VTTK-TB-04`) — bản đã chốt, và bản `CARRY_FORWARD`; `CORE.CONCURRENCY.CONFLICT` (409).

## 6. `POST /api/v1/nong-nghiep/material-opening-stocks/{id}/close` — Chốt sổ

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-opening-stocks.close`

Thân rỗng. Một giao dịch: khoá bản, khoá kho, kiểm kho chưa có chứng từ ghi sổ, sinh và ghi sổ phiếu nhập `OPENING`, đặt `CLOSED`. **200** `data: { id, status: "CLOSED", stockDocumentId, lineCount }`. Lỗi: `NOT_FOUND` (404); `ALREADY_CLOSED` (409, người sau — `VTTK-AC-01.5`); `WAREHOUSE_HAS_ACTIVITY` (422); `NONGNGHIEP.STOCK_DOCUMENT.NO_LINES` (422, `VTTK-AC-01.7`); `NONGNGHIEP.STOCK.WAREHOUSE_INACTIVE`, `…ITEM_INACTIVE`, `…PERIOD_CLOSED`, `…LOT_EXPIRY_MISMATCH` (422).

## 7. `GET /api/v1/nong-nghiep/material-opening-stocks/carry-forward/preview` — Khối *Trạng thái dữ liệu*

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-opening-stocks.carry-forward`

Tham số `fromYear`, `toYear` (bắt buộc; `toYear = fromYear + 1` — `VTTK-AC-02.6`, sai là `NONGNGHIEP.OPENING_STOCK.YEAR_RANGE_INVALID`, 422 `VTTK-TB-06`). **200** `data: { eligible: [{ warehouseId, warehouseCode, warehouseName }], ineligibleCount, alreadyClosedCount }` — *đủ điều kiện* = kho có bản tồn đầu kỳ **đã chốt** của `fromYear` và chưa kết chuyển; *chưa đủ* = kho có bản `DRAFT` của `fromYear` (`VTTK-AC-02.2`).

## 8. `POST /api/v1/nong-nghiep/material-opening-stocks/carry-forward` — Kết chuyển kho

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-opening-stocks.carry-forward`

Thân `{ "fromYear": 2026, "toYear": 2027, "warehouseIds": null }` — `warehouseIds` vắng/`null` = mọi kho đủ điều kiện của §7; có thì chỉ các kho đó. **200** (kể cả khi vài kho hỏng):

```json
{ "doneCount": 1, "alreadyDoneCount": 0, "failedCount": 1,
  "results": [ { "warehouseId": "…", "warehouseCode": "K01", "outcome": "DONE", "issueDocumentId": "…", "receiptDocumentId": "…", "openingStockId": "…", "errorCode": null, "messageParams": null },
               { "warehouseId": "…", "warehouseCode": "K02", "outcome": "FAILED", "errorCode": "NONGNGHIEP.OPENING_STOCK.PENDING_DOCUMENTS", "messageParams": { "Count": 2 } } ] }
```

`outcome` ∈ `DONE`, `ALREADY_DONE` (kết quả của lần trước, không sinh gì mới — `VTTK-AC-02.7`), `FAILED`. Mã lỗi của từng kho: `NONGNGHIEP.OPENING_STOCK.PENDING_DOCUMENTS` (còn phiếu `DRAFT` ngày thuộc `fromYear`; `messageParams.Count` — `VTTK-TB-03`), `NONGNGHIEP.OPENING_STOCK.TARGET_EXISTS` (kho đã có bản tồn đầu kỳ `toYear`), `NONGNGHIEP.OPENING_STOCK.NOT_ELIGIBLE` (kho chưa chốt tồn đầu kỳ `fromYear`). Mỗi kho một giao dịch theo `id` tăng dần; kho đã xong giữ nguyên khi kho sau hỏng. Lỗi cả lệnh (400/422): `YEAR_RANGE_INVALID`, `NONGNGHIEP.OPENING_STOCK.NO_ELIGIBLE_WAREHOUSE` (`VTTK-TB-07`, không kho nào đủ điều kiện).
