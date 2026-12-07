---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Phiếu xuất kho nông sản (module `nong-nghiep`, pha 5)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, lượt kho nông sản — pha 5, 2026-11-29). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Lõi chứng từ kho — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Stock/StockDocumentHandlers.cs`, chuỗi `internal sealed class CreateStockDocumentCommandHandler(` (đọc mã 2026-11-29); pha 5 chưa có controller `produce-issues` | Controller `ProduceIssuesController` ở `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/ProduceControllers.cs`; người dùng áp script `0026`, `0027` của module lên database dev, gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:` |

Nghiệp vụ: [`../../../spec/nong-nghiep/nong-san-phieu-xuat/business-rules.md`](../../../spec/nong-nghiep/nong-san-phieu-xuat/business-rules.md), [`../../../spec/nong-nghiep/_chung-kho/business-rules.md`](../../../spec/nong-nghiep/_chung-kho/business-rules.md). **Khuôn chứng từ nông sản: [`produce-receipts.md`](produce-receipts.md) §0–§1 (khác vật tư); mô hình lõi: [`material-receipts.md`](material-receipts.md) §0** — card này chỉ ghi phần khác.

Đường dẫn `/api/v1/nong-nghiep/produce-issues`; quyền `nong-nghiep.produce-issues.{read,create,update,delete,post}`. Sáu endpoint cùng khuôn: `GET` danh sách (`docType = ISSUE`), `GET {id}`, `POST`, `PUT {id}`, `DELETE {id}`, `POST {id}/post`. **Tệp đính kèm:** [`document-attachments.md`](document-attachments.md).

## 0. Phần khác phiếu xuất vật tư

- **Loại nghiệp vụ tạo tay** (`NSXK-BR-03`): `DISPOSAL` Xuất hủy (mặc định của form), `USE_UP` Xuất sử dụng, `RETURN` Xuất trả, `OTHER_OUT` Xuất khác. **Không tạo tay** — gửi lên là `CORE.VALIDATION.FORMAT` ở `BusinessType`: `PURCHASE_OUT` Xuất thu mua, `TO_DNLK` Xuất cho DNLK, `TRANSFER_OUT` Xuất điều chuyển, `STOCKTAKE_OUT` Xuất kiểm kê, `YEAR_CLOSE_OUT`. Bộ lọc danh sách nhận cả chín mã. **Chưa có luồng nào sinh `PURCHASE_OUT`, `TO_DNLK`** (nguồn không có chức năng bán hàng đầu ra, `P5-Q10`; DNLK không là đơn vị khác, `NSXK-BR-04`) — hai giá trị có mặt để lọc, chưa có phiếu mang chúng.
- **Không có đối tượng nhận** (`recipientType`, `recipientId` bỏ qua, luôn `null`).
- **Lý do huỷ** `lines[].reason` (≤ 200): **bắt buộc chỉ khi `businessType = DISPOSAL`** (`NSXK-BR-02`) — thiếu là `fieldErrors` `Lines[n].Reason` `NONGNGHIEP.STOCK_DOCUMENT.WASTE_REASON_REQUIRED`; loại khác **bỏ qua** giá trị gửi lên, lưu `null`. Không có bước duyệt xuất huỷ (`NSXK-AC-01.8`).
- **Dòng xuất**: `expiryDate` không gửi (lấy từ lô); chi tiết phiếu `DRAFT` trả `available` — **tồn khả dụng = tồn sổ của (kho, sản phẩm, lô, mùa vụ, phân loại), không trừ chỗ** (`NSXK-AC-01.5`). Ô chọn lô lấy từ [`produce-warehouses.md`](produce-warehouses.md) §5 (`positiveOnly=true`, lọc `gradeId` — `NSXK-AC-01.6`).
- **Chống âm kho**: như vật tư nhưng công tắc theo mùa vụ **không có** ở nông sản — xuất âm được khi `allowNegativeStock` bật và (`allowNegativeByLot` bật nếu `trackByLot`) ([`produce-warehouse-config.md`](produce-warehouse-config.md) §0). Chiều phân loại cùng là một phần của bộ chiều khi `trackByGrade` bật.

## 1. `POST /api/v1/nong-nghiep/produce-issues` — Lưu phiếu xuất

**Status:** DRAFT
**Quyền:** `nong-nghiep.produce-issues.create`

```json
{
  "businessType": "DISPOSAL",
  "docDate": "2026-11-29",
  "note": "Hủy lô héo",
  "warehouseId": "0193a4d0-2222-7a60-8c33-8b4a5f6e7d10",
  "lines": [
    { "itemId": "0193a4d0-3333-7a60-8c33-8b4a5f6e7d20", "lotNo": "L01", "gradeId": "0193a4d0-4444-7a60-8c33-8b4a5f6e7d30", "quantity": 10, "reason": "Héo úa" }
  ]
}
```

**201** `{ "id": "…", "docNo": "PXK001" }`. `PUT` thêm `version`, thay toàn bộ dòng. `DELETE`, `post`: như [`material-receipts.md`](material-receipts.md) §6, §7. Lỗi `fieldErrors` như phiếu xuất vật tư ([`material-issues.md`](material-issues.md) §1, không có `RecipientId`) thêm `Lines[n].GradeId` và `Lines[n].Reason` theo [`produce-receipts.md`](produce-receipts.md) §0.
