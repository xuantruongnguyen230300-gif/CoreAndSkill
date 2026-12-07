---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Kiểm kê kho nguyên vật liệu (module `nong-nghiep`, pha 3)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, lượt kho vật tư — pha 3, 2026-11-28). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Controller — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/StockControllers.cs`, chuỗi `public sealed class MaterialStocktakesController(`; thực thể — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/Stock/Stocktake.cs`, chuỗi `public sealed class Stocktake : BaseEntity`; xử lý — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Stock/StocktakeHandlers.cs`, chuỗi `internal sealed class CreateStocktakeCommandHandler(`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/StockLedgerDatabaseTests.cs`, chuỗi `AStocktake_BalancesWithTwoSystemDocuments_OnlyOneOpenPerWarehouse_AndAStaleBookIsRefused` (đọc mã 2026-11-28). Biên dịch và ArchTests xanh; ca test trên PostgreSQL thật chạy ở hàng *Cuối* của ADR-0176 §5 | Người dùng áp script `0011__nong-nghiep__seed-khoa-quyen-pha-3.sql` rồi `0012__nong-nghiep__them-bang-kho-vat-tu.sql` (**chưa áp**; cần `0006`, `0010` trước) lên database dev, gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:`; hình dạng dưới đây không đổi. **Chưa gọi thử trên database dev** |

Nghiệp vụ: [`../../../spec/nong-nghiep/vat-tu-kiem-ke/business-rules.md`](../../../spec/nong-nghiep/vat-tu-kiem-ke/business-rules.md), [`../../../spec/nong-nghiep/_chung-kho/business-rules.md`](../../../spec/nong-nghiep/_chung-kho/business-rules.md). Chứng từ sinh kèm: [`material-receipts.md`](material-receipts.md) §0.

Đường dẫn `/api/v1/nong-nghiep/material-stocktakes`; quyền `nong-nghiep.material-stocktakes.{read,create,update,delete,post}`. **Tệp đính kèm** — field `attachmentIds` ở §5, §6, `attachments` ở §3: [`document-attachments.md`](document-attachments.md).

## 0. Mô hình

- Một **đợt kiểm kê** thuộc **một kho**; trạng thái `IN_PROGRESS` (Đang kiểm kê — sửa, xoá được) → `BALANCED` (Đã cân bằng — khoá). **Mỗi kho một đợt `IN_PROGRESS`** (`VTKK-BR-04`, `P3-Q26`): đợt thứ hai là `NONGNGHIEP.STOCKTAKE.ACTIVE_EXISTS` (`VTKK-TB-03`). **Không khoá kho** trong lúc kiểm kê.
- **Lấy dữ liệu sổ sách** là `GET book-data`: trả tồn sổ hiện hành của kho (mọi dòng tồn khác 0). Mỗi dòng mang `itemType` (`CROP_VARIETY`, `PESTICIDE`, `FERTILIZER`, `EQUIPMENT`) và lọc được theo `itemType` (§4). FE đưa các dòng đó vào bảng, người dùng nhập `actualQuantity`. Lấy lại: FE giữ `actualQuantity` đã nhập cho dòng khớp (kho, mặt hàng, lô, mùa vụ) (`P3-Q26`).
- **Không thêm dòng ngoài sổ** (người dùng chốt 2026-12-02, theo [`../../Design/Screens/64-nong-nghiep-phieu-nhap-xuat-dieu-chuyen-kiem-ke-vat-tu.md`](../../Design/Screens/64-nong-nghiep-phieu-nhap-xuat-dieu-chuyen-kiem-ke-vat-tu.md):184 — *dòng hàng không do người dùng thêm* mà do *Lấy dữ liệu sổ sách* đổ vào). Lúc Lưu (`POST`, `PUT`), mỗi dòng phải khớp một dòng tồn **hiện hành khác 0** của kho đợt kiểm kê theo đúng chiều mà `book-data` trả: (mặt hàng, lô, mùa vụ; nông sản thêm phân loại). Dòng không khớp là `NONGNGHIEP.STOCKTAKE.LINE_NOT_IN_BOOK` ở `Lines[n]` (§5) — kể cả dòng đã lưu từ trước mà tồn của nó về 0 trong lúc chờ: người dùng lấy lại sổ sách. Tồn đổi mà vẫn khác 0 không chặn Lưu; lúc Cân bằng `STALE_BOOK` bắt (§7).

  | Có thật hôm nay | Sẽ thành |
  | --- | --- |
  | BE **từ chối** dòng ngoài sổ (đọc mã 2026-12-02): `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Stock/StocktakeHandlers.cs`, chuỗi `internal static class StocktakeLineResolver` — dòng đã qua mọi phép kiểm ô mới so với tồn qua `IStockLookup`, chuỗi `lookup.FindNonZeroBalanceDimensionsAsync(warehouseId`, không khớp thì `StocktakeErrors.LineNotInBook` ở `Lines[n]`; hiện thực — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Stock/StockSupportServices.cs`, chuỗi `public async Task<IReadOnlySet<StockDimension>> FindNonZeroBalanceDimensionsAsync(`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/StockLedgerDatabaseTests.cs`, chuỗi `AStocktake_BookDataCarriesTheItemTypeAndFiltersByIt_AndALineOutsideTheBookIsRefused`. Kết quả chạy test không đối chiếu ở lượt này | Gọi thử trên database dev như dòng đầu tệp |
- `difference = actualQuantity − bookQuantity` do server tính. `bookQuantity` là **số sổ lúc lấy** do FE gửi lại; server **không tin** mà so lại với tồn hiện hành lúc cân bằng (xem `post`).
- **Cân bằng** (`post`) sinh trong cùng giao dịch: phiếu **nhập kiểm kê** `STOCKTAKE_IN` cho dòng chênh dương và phiếu **xuất kiểm kê** `STOCKTAKE_OUT` cho dòng chênh âm, `POSTED`, `isSystemGenerated`, `originType = STOCKTAKE`, `originId` = đợt; không dòng chênh thì không sinh phiếu (`VTKK-AC-02.2`). Chênh ≠ 0 **bắt buộc `reason`** (`VTKK-BR-03`).
- Mã đợt `docNo` cấp lúc Lưu lần đầu theo loại `STOCKTAKE` (`PKK…`). `stocktakeAt` là thời gian kiểm kê (ISO); ngày chứng từ của phiếu sinh kèm lấy theo ngày đó giờ Việt Nam.

## 1. Hình dạng một đợt — `items[]` của §2 (không `lines`) và `data` của §3

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id`, `docNo` | | `docNo` = Mã kiểm kê |
| `name` | string | Tên đợt kiểm kê, ≤ 200 |
| `warehouseId`, `warehouseCode`, `warehouseName` | | |
| `stocktakeAt` | string (ISO) | |
| `note` | string \| null | ≤ 1000 |
| `status` | string | `IN_PROGRESS` \| `BALANCED` |
| `lineCount` | int | Cột *Số mã vật tư* |
| `balancedAt`, `balancedBy` | | Khi `BALANCED` |
| `createdAt`, `createdBy`, `updatedAt`, `updatedBy`, `version` | | `createdBy` là *Người tạo phiếu* |
| `lines` | object[] \| null | **Chỉ chi tiết:** `{ id, lineNo, itemType, itemId, itemCode, itemName, baseUnit, lotNo, expiryDate, seasonId, bookQuantity, actualQuantity, difference, reason }` |
| `generatedDocuments` | object[] \| null | **Chỉ chi tiết:** `[{ id, docType, docNo }]` — phiếu nhập/xuất kiểm kê khi `BALANCED` |

## 2. `GET /api/v1/nong-nghiep/material-stocktakes`

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-stocktakes.read`

`sortBy` allowlist `docNo`, `name`, `warehouseName`, `status`, `stocktakeAt`, `lineCount`, `createdAt` (mặc định `stocktakeAt`, `sortDescending=true`). `searchText`: mã hoặc tên đợt. Lọc `warehouseId` **lặp được** (chọn nhiều kho — `VTKK-AC-03.1`), `status` lặp được. `data` = `{ items, page, pageSize, totalCount }`.

## 3. `GET /api/v1/nong-nghiep/material-stocktakes/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-stocktakes.read`

Lỗi: `NONGNGHIEP.STOCKTAKE.NOT_FOUND` (404).

## 4. `GET /api/v1/nong-nghiep/material-stocktakes/book-data` — Lấy dữ liệu sổ sách

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-stocktakes.read`

Tham số `warehouseId` (bắt buộc — thiếu: `CORE.VALIDATION.REQUIRED` ở `WarehouseId`, `VTKK-TB-02`); lọc tuỳ chọn `itemType` — một giá trị, viết hoa đúng như mã: `CROP_VARIETY`, `PESTICIDE`, `FERTILIZER`, `EQUIPMENT`; giá trị lạ là `CORE.VALIDATION.FORMAT` (400) ở khoá `ItemType`. Phép kiểm so với toàn bộ miền mặt hàng của lõi kho, nên `AGRI_PRODUCT` gửi ở đường vật tư không bị validator chặn (`src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Stock/StocktakeHandlers.cs`, chuỗi `Must(t => StockItemTypes.All.Contains(t))`). **200** `data` là mảng `{ itemType, itemId, itemCode, itemName, baseUnit, lotNo, expiryDate, seasonId, bookQuantity }`; mỗi dòng mang `itemType` của mặt hàng. Lỗi: `NONGNGHIEP.WAREHOUSE.NOT_FOUND` (404).

## 5. `POST /api/v1/nong-nghiep/material-stocktakes` — Lưu đợt kiểm kê

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-stocktakes.create`

```json
{
  "warehouseId": "0193a4d0-2222-7a60-8c33-8b4a5f6e7d10", "name": "Kiểm kê cuối tháng 11", "stocktakeAt": "2026-11-30T09:00:00+07:00", "note": null,
  "lines": [ { "itemType": "FERTILIZER", "itemId": "0193a4d0-3333-7a60-8c33-8b4a5f6e7d20", "lotNo": "L01", "seasonId": null,
               "bookQuantity": 100, "actualQuantity": 95, "reason": "Hao hụt khi cân" } ]
}
```

**201** `{ "id": "…", "docNo": "PKK001" }`. Lỗi `fieldErrors`:

| Khoá | `code` | Khi nào |
| --- | --- | --- |
| `WarehouseId`, `Name`, `StocktakeAt`, `Lines` | `CORE.VALIDATION.REQUIRED` · `…MAX_LENGTH` | Vắng; không có dòng (`KHO-TB-01`) |
| `Lines[n].ActualQuantity` | `CORE.VALIDATION.REQUIRED` · `…FORMAT` | Thiếu số đếm (`VTKK-AC-01.4`); âm (`VTKK-AC-01.5`) |
| `Lines[n].Reason` | `NONGNGHIEP.STOCKTAKE.REASON_REQUIRED` | Dòng chênh ≠ 0 thiếu lý do (`VTKK-TB-01`) |
| `Lines[n]` | `NONGNGHIEP.STOCKTAKE.LINE_NOT_IN_BOOK` | Dòng không khớp dòng tồn hiện hành khác 0 nào của kho (§0 *Không thêm dòng ngoài sổ*). `ErrorType` `Validation`, không `messageParams`. Chỉ xét khi mọi ô của dòng đã hợp lệ |
| `Lines[n].…` | như dòng chứng từ | Mặt hàng, lô, mùa vụ theo cấu hình |
| `WarehouseId` | `NONGNGHIEP.STOCK.WAREHOUSE_NOT_FOUND` · `…WAREHOUSE_INACTIVE` | Kho không có / ngừng hoạt động (`VTKK-BR-05`) |

Lỗi ngoài `fieldErrors`: `NONGNGHIEP.STOCKTAKE.ACTIVE_EXISTS` (422; `messageParams.DocNo` — đợt dở của kho).

## 6. `PUT /api/v1/nong-nghiep/material-stocktakes/{id}` · `DELETE …/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-stocktakes.update` · `…delete`

`PUT` thân như §5 không `warehouseId`, thêm `version`; thay toàn bộ dòng. `DELETE` xoá mềm đợt `IN_PROGRESS`. Lỗi: `NOT_FOUND` (404); `NONGNGHIEP.STOCKTAKE.ALREADY_BALANCED` (409; `VTKK-AC-02.5`); `CORE.CONCURRENCY.CONFLICT` (409).

## 7. `POST /api/v1/nong-nghiep/material-stocktakes/{id}/post` — Cân bằng

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-stocktakes.post`

Thân rỗng. **200** `data: { id, status: "BALANCED", generatedDocuments: [{ id, docType, docNo }] }`. Lỗi: `NOT_FOUND` (404); `ALREADY_BALANCED` (409, người sau); `NONGNGHIEP.STOCKTAKE.STALE_BOOK` (422; `messageParams.ItemCode`, `LotNo`, `BookQuantity`, `CurrentQuantity` — tồn sổ đã đổi từ lúc lấy, phải lấy lại sổ sách; `VTKK-TB-04`); `NONGNGHIEP.STOCKTAKE.REASON_REQUIRED` (422); `NONGNGHIEP.STOCK.PERIOD_CLOSED`, `…WAREHOUSE_INACTIVE`, `…ITEM_INACTIVE` (422). Không đổi tồn nếu bất cứ bước nào hỏng.
