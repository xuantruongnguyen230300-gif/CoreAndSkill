---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Phiếu điều chuyển kho nguyên vật liệu (module `nong-nghiep`, pha 3)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, lượt kho vật tư — pha 3, 2026-11-28). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Controller — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/StockControllers.cs`, chuỗi `public sealed class MaterialTransfersController(`; thực thể — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Stock/StockDocumentHandlers.cs`, chuỗi `internal sealed class PostStockDocumentCommandHandler(`; xử lý — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Stock/StockPostingService.cs`, chuỗi `internal sealed class StockPostingService(`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/StockLedgerDatabaseTests.cs`, chuỗi `CaseF_ATransferWhoseDestinationPartFails_WritesNothingAtTheSourceEither` (đọc mã 2026-11-28). Biên dịch và ArchTests xanh; ca test trên PostgreSQL thật chạy ở hàng *Cuối* của ADR-0176 §5 | Người dùng áp script `0011__nong-nghiep__seed-khoa-quyen-pha-3.sql` rồi `0012__nong-nghiep__them-bang-kho-vat-tu.sql` (**chưa áp**; cần `0006`, `0010` trước) lên database dev, gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:`; hình dạng dưới đây không đổi. **Chưa gọi thử trên database dev** |

Nghiệp vụ: [`../../../spec/nong-nghiep/vat-tu-dieu-chuyen/business-rules.md`](../../../spec/nong-nghiep/vat-tu-dieu-chuyen/business-rules.md). **Khuôn chứng từ: [`material-receipts.md`](material-receipts.md) §0–§1, §5–§7.** Chống âm kho, chọn lô: [`material-issues.md`](material-issues.md) §0.

Đường dẫn `/api/v1/nong-nghiep/material-transfers`; quyền `nong-nghiep.material-transfers.{read,create,update,delete,post}`; sáu endpoint cùng khuôn (`GET` danh sách `docType = TRANSFER`, `GET {id}`, `POST`, `PUT {id}`, `DELETE {id}`, `POST {id}/post`). Menu của nguồn tên *Phiếu yêu cầu điều chuyển kho*, màn tên *Phiếu điều chuyển kho* — trạng thái chỉ `DRAFT` (Khởi tạo) → `POSTED` (Đã điều chuyển), **không có bước duyệt** (`VTDC-BR-03`, `P3-Q17`).

## 0. Phần khác

- **`businessType` luôn `TRANSFER`** — không gửi. Mỗi **dòng** có `warehouseId` (kho xuất) **và** `counterWarehouseId` (kho nhập) riêng; một phiếu chuyển được nhiều cặp kho. Kho xuất ≠ kho nhập ở mỗi dòng → `NONGNGHIEP.STOCK_DOCUMENT.SAME_WAREHOUSE` (`VTDC-AC-01.4`, `VTDC-TB-01`; `messageParams.LineNo`). Cả hai kho phải Hoạt động.
- **Lưu không đổi tồn**; **`post` (Thực hiện điều chuyển)** là một giao dịch: trừ kho xuất, cộng kho nhập, cùng số lô và hạn sử dụng (nhập vào lô sẵn có thì cộng dồn — `VTDC-AC-01.10`; hạn khác hạn của lô đang có ở kho nhập → `LOT_EXPIRY_MISMATCH`). Phiếu điều chuyển **sinh kèm hai chứng từ** trong **cùng giao dịch**: một **phiếu xuất** `TRANSFER_OUT` (kho đi) và một **phiếu nhập** `TRANSFER_IN` (kho đến), cả hai `POSTED`, `isSystemGenerated = true`, `sourceDocumentId` = phiếu điều chuyển, số theo cấu hình loại `ISSUE`/`RECEIPT`. Phần nhập ở kho đến hỏng thì phần xuất cũng không ghi (`ADR-0180` ca f). Không ghi hao hụt: số nhập = số xuất (`VTDC-BR-04`).
- Chi tiết phiếu điều chuyển trả thêm `generatedDocuments`: `[{ id, docType, docNo }]` — hai chứng từ sinh kèm (rỗng khi `DRAFT`); FE mở bằng `GET` của `material-receipts` hay `material-issues`.
- **Dòng:** như `material-receipts.md` §1.2 kèm `counterWarehouseId` bắt buộc; `expiryDate` không gửi (lấy từ lô kho xuất); `quantity` theo đơn vị gốc.

## 1. `POST /api/v1/nong-nghiep/material-transfers`

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-transfers.create`

```json
{
  "docDate": "2026-11-28",
  "note": "Chuyển phân về kho nhóm",
  "lines": [
    { "warehouseId": "0193a4d0-2222-7a60-8c33-8b4a5f6e7d10", "counterWarehouseId": "0193a4d0-2222-7a60-8c33-8b4a5f6e7d11",
      "itemType": "FERTILIZER", "itemId": "0193a4d0-3333-7a60-8c33-8b4a5f6e7d20", "lotNo": "L01", "quantity": 30 }
  ]
}
```

**201** `{ "id": "…", "docNo": "PDCK001" }`. Lỗi như `material-receipts.md` §4 và `material-issues.md` §1, thêm:

| Khoá | `code` | Khi nào |
| --- | --- | --- |
| `Lines[n].CounterWarehouseId` | `CORE.VALIDATION.REQUIRED` | Vắng |
| `Lines[n].CounterWarehouseId` | `NONGNGHIEP.STOCK.WAREHOUSE_NOT_FOUND` · `…WAREHOUSE_INACTIVE` | Kho nhập không có / ngừng hoạt động (`VTDC-AC-01.5`) |
| `Lines[n].CounterWarehouseId` | `NONGNGHIEP.STOCK_DOCUMENT.SAME_WAREHOUSE` | Kho nhập trùng kho xuất |

`PUT`, `DELETE`, `post`: như `material-receipts.md` §5–§7. `post` thành công trả `data: { id, docNo, lineCount, postedAt, generatedDocuments: [...] }`; `NONGNGHIEP.STOCK.INSUFFICIENT` khi kho xuất không đủ (`VTDC-AC-01.3`) — **không kho nào đổi**.
