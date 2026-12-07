---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Kiểm kê kho nông sản (module `nong-nghiep`, pha 5)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, lượt kho nông sản — pha 5, 2026-11-29). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Kiểm kê dùng chung hai loại hàng — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Stock/StocktakeHandlers.cs`, chuỗi `internal static class StocktakeLineResolver` (đọc mã 2026-11-29) | Controller `ProduceStocktakesController` ở `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/ProduceControllers.cs`; người dùng áp script `0026`, `0027` lên database dev, gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:` |

Nghiệp vụ: [`../../../spec/nong-nghiep/nong-san-kiem-ke/business-rules.md`](../../../spec/nong-nghiep/nong-san-kiem-ke/business-rules.md). **Khuôn và mô hình: [`material-stocktakes.md`](material-stocktakes.md); khuôn dòng nông sản: [`produce-receipts.md`](produce-receipts.md) §0** — card này chỉ ghi phần khác.

Đường dẫn `/api/v1/nong-nghiep/produce-stocktakes`; quyền `nong-nghiep.produce-stocktakes.{read,create,update,delete,post}`. Bảy endpoint như vật tư: `GET` danh sách, `GET book-data`, `GET {id}`, `POST`, `PUT {id}`, `DELETE {id}`, `POST {id}/post` (*Cân bằng*). **Tệp đính kèm:** [`document-attachments.md`](document-attachments.md).

## 0. Khác vật tư

- **Dòng đếm theo (sản phẩm, lô, mùa vụ, phân loại)** — mỗi bộ chiều một dòng, **đếm riêng** theo phân loại (`NSKK-AC-01.4`, `KHO-BR-22`). `book-data` trả thêm `gradeId`, `gradeName`, `gradeParentName`; dòng ghi có `gradeId` (bắt buộc khi `trackByGrade`). Cân bằng sinh phiếu nhập/xuất kiểm kê **mang đúng `gradeId`** của dòng. `itemType` mặc định `AGRI_PRODUCT`; `book-data` nhận `itemType=AGRI_PRODUCT`, mỗi dòng trả mang `itemType = AGRI_PRODUCT`; giá trị ngoài miền mặt hàng của lõi kho là `CORE.VALIDATION.FORMAT` (400) ở `ItemType` như vật tư. **Không thêm dòng ngoài sổ** như vật tư ([`material-stocktakes.md`](material-stocktakes.md) §0, §5 — `NONGNGHIEP.STOCKTAKE.LINE_NOT_IN_BOOK`); chiều so khớp thêm `gradeId`.
- **Chênh ≠ 0 bắt buộc lý do**, kể cả hao hụt tự nhiên (`NSKK-BR-01`) — đã là luật của lõi (`reason` thiếu → `NONGNGHIEP.STOCKTAKE.REASON_REQUIRED` ở `Lines[n].Reason`).
- Danh sách và chi tiết thêm `responsibleUserId`, `responsibleUserName` = **người phụ trách hiện tại của kho kiểm kê** (cột *Người phụ trách* của nguồn nông sản); cột *Ngày tạo* là `createdAt` có sẵn. Loại phiếu sinh kèm: `STOCKTAKE_IN` Nhập kiểm kê / `STOCKTAKE_OUT` Xuất kiểm kê của loại hàng nông sản.
- Chỉ kho nông sản chọn được (`WarehouseId` kho loại khác là `NONGNGHIEP.STOCK.WAREHOUSE_NOT_FOUND`).
