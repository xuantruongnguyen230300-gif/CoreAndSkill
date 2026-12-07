---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Điều chuyển kho nông sản (module `nong-nghiep`, pha 5)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, lượt kho nông sản — pha 5, 2026-11-29). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Điều chuyển **một bước** của vật tư — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Stock/StockPostingService.cs`, chuỗi `Điều chuyển một bước (P3-Q17)` (đọc mã 2026-11-29); pha 5 chưa có điều chuyển hai bước, chưa có điều kiện lập | Controller `ProduceTransfersController` ở `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/ProduceControllers.cs`; người dùng áp script `0026`, `0027` lên database dev, gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:` |

Nghiệp vụ: [`../../../spec/nong-nghiep/nong-san-dieu-chuyen/business-rules.md`](../../../spec/nong-nghiep/nong-san-dieu-chuyen/business-rules.md). **Khuôn: [`produce-receipts.md`](produce-receipts.md) §0–§1; điều chuyển vật tư: [`material-transfers.md`](material-transfers.md)** — card này chỉ ghi phần khác.

Đường dẫn `/api/v1/nong-nghiep/produce-transfers`; quyền `nong-nghiep.produce-transfers.{read,create,update,delete,post}`; duyệt kho nhận ở [`produce-receipts.md`](produce-receipts.md) §9–§10 (`produce-receipts.receive-approve`). Bảy endpoint: `GET` danh sách (`docType = TRANSFER`, `businessType = TRANSFER`), `GET {id}`, `POST`, `PUT {id}`, `DELETE {id}`, `POST {id}/post` (**Điều chuyển**), và `GET availability`. **Tệp đính kèm** — field `attachmentIds` ở `POST`/`PUT`, `attachments` ở `GET {id}`: [`document-attachments.md`](document-attachments.md).

## 0. Hai bước và điều kiện lập

- **Hai bước** (`NSDC-BR-02`): `POST {id}/post` (nút *Điều chuyển*) một giao dịch: **trừ ngay kho xuất** bằng phiếu xuất `TRANSFER_OUT` đã ghi sổ; **kho nhận chưa tăng** — sinh phiếu nhập `TRANSFER_IN` ở `PENDING_RECEIPT`. Phiếu điều chuyển thành `POSTED` (*Đã điều chuyển*). Số lượng "đang chuyển" không thuộc kho nào. Kho nhận **duyệt** thì tồn tăng; **từ chối** thì hàng về lại kho xuất ([`produce-receipts.md`](produce-receipts.md) §9, §10). `POST {id}/post` trả `generatedDocuments[]` có `status` (`POSTED` cho phiếu xuất, `PENDING_RECEIPT` cho phiếu nhập).
- **Chỉ giữa các kho vật lý, cần ≥ 2 kho vật lý đang hoạt động, kho công ty cấu hình vật lý** (`NSDC-BR-04`, `NSDC-AC-03.1…03.5`): kiểm ở **Lưu và Điều chuyển**; không đủ → `422` `NONGNGHIEP.STOCK_DOCUMENT.TRANSFER_NOT_AVAILABLE`, `messageParams.CompanyWarehouseType`, `ActivePhysicalCount`, `MinRequired`. Dòng có kho ảo → `fieldErrors` `Lines[n].WarehouseId` hoặc `Lines[n].CounterWarehouseId` `NONGNGHIEP.STOCK_DOCUMENT.WAREHOUSE_NOT_PHYSICAL`. Phiếu `DRAFT` đã có khi điều kiện mất vẫn xem, sửa, xoá được nhưng Điều chuyển bị `TRANSFER_NOT_AVAILABLE`.
- **Phạm vi đơn vị**: hai kho cùng đơn vị (`KHO-BR-16`) — đã bảo đảm vì mọi truy vấn lọc theo đơn vị.
- **Dòng**: kho xuất ≠ kho nhận (`SAME_WAREHOUSE`, `VTDC-TB-01`); `warehouseId` / `counterWarehouseId` ở đầu phiếu là mặc định cho dòng; có `lotNo`, `seasonId`, `gradeId` theo cấu hình. Chống âm kho như phiếu xuất (`KHO-AC-02.3`).
- **Chưa có lệnh "lưu rồi điều chuyển" gộp** (`KHO-BR-20`): Lưu và Điều chuyển là hai lệnh riêng; FE gọi tuần tự (`POST` rồi `POST {id}/post`).

## 1. `GET /api/v1/nong-nghiep/produce-transfers/availability` — Điều kiện lập điều chuyển

**Status:** DRAFT
**Quyền:** `nong-nghiep.produce-transfers.read`

**200** `data`:

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `companyWarehouseType` | string | `PHYSICAL` \| `VIRTUAL` — từ [`produce-warehouse-config.md`](produce-warehouse-config.md) |
| `activePhysicalWarehouseCount` | int | Số kho nông sản **vật lý, hoạt động** (cấp công ty và cấp nhóm) |
| `minRequiredWarehouses` | int | Luôn `2` |
| `available` | bool | `companyWarehouseType = PHYSICAL` **và** đếm ≥ 2 |

FE: `available = false` → dải "Không khả dụng chức năng lập điều chuyển", không vẽ nút lập; `companyWarehouseType = VIRTUAL` → câu "chỉ khả dụng khi cấu hình kho vật lý" (`NSDC-AC-03.4`).

## 2. `POST /api/v1/nong-nghiep/produce-transfers` — Lưu phiếu điều chuyển

**Status:** DRAFT
**Quyền:** `nong-nghiep.produce-transfers.create`

```json
{
  "docDate": "2026-11-29",
  "note": "Chuyển cải ngọt sang kho B",
  "warehouseId": "0193a4d0-2222-7a60-8c33-8b4a5f6e7d10",
  "counterWarehouseId": "0193a4d0-2222-7a60-8c33-8b4a5f6e7d11",
  "lines": [
    { "itemId": "0193a4d0-3333-7a60-8c33-8b4a5f6e7d20", "lotNo": "L01", "gradeId": "0193a4d0-4444-7a60-8c33-8b4a5f6e7d30", "quantity": 30 }
  ]
}
```

**201** `{ "id": "…", "docNo": "PDCK001" }`. `PUT` thêm `version`; `DELETE` như [`material-receipts.md`](material-receipts.md) §6. Chi tiết (`GET {id}`) có `lines[].available` cho phiếu `DRAFT`; danh sách có `lineCount` (cột *Số lượng nông sản*) và `note`.

## 3. `POST /api/v1/nong-nghiep/produce-transfers/{id}/post` — Điều chuyển

**Status:** DRAFT
**Quyền:** `nong-nghiep.produce-transfers.post`

Thân rỗng. **200** `data: { id, docNo, lineCount, postedAt, generatedDocuments: [ { id, docType: "ISSUE", docNo, status: "POSTED" }, { id, docType: "RECEIPT", docNo, status: "PENDING_RECEIPT" } ] }`.

| Mã | `ErrorType` | HTTP | Khi nào |
| --- | --- | --- | --- |
| `NONGNGHIEP.STOCK_DOCUMENT.NOT_FOUND` · `…ALREADY_POSTED` | | 404 · 409 | Như Ghi sổ |
| `NONGNGHIEP.STOCK_DOCUMENT.TRANSFER_NOT_AVAILABLE` | BusinessRule | 422 | §0 |
| `NONGNGHIEP.STOCK.INSUFFICIENT` · `…PERIOD_CLOSED` · `…WAREHOUSE_INACTIVE` · `…ITEM_INACTIVE` | BusinessRule | 422 | Như phiếu xuất (kiểm ở kho xuất) |
