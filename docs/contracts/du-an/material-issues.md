---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Phiếu xuất kho nguyên vật liệu (module `nong-nghiep`, pha 3)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, lượt kho vật tư — pha 3, 2026-11-28). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Controller — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/StockControllers.cs`, chuỗi `public sealed class MaterialIssuesController(`; thực thể — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Stock/StockDocumentHandlers.cs`, chuỗi `internal sealed class CreateStockDocumentCommandHandler(`; xử lý — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Stock/StockPostingService.cs`, chuỗi `internal sealed class StockPostingService(`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/StockLedgerDatabaseTests.cs`, chuỗi `CaseB_TwoIssuesOnTheSameLot_ThatTogetherExceedTheStock_ExactlyOneSucceeds_StockNeverGoesNegative` (đọc mã 2026-11-28). Biên dịch và ArchTests xanh; ca test trên PostgreSQL thật chạy ở hàng *Cuối* của ADR-0176 §5 | Người dùng áp script `0011__nong-nghiep__seed-khoa-quyen-pha-3.sql` rồi `0012__nong-nghiep__them-bang-kho-vat-tu.sql` (**chưa áp**; cần `0006`, `0010` trước) lên database dev, gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:`; hình dạng dưới đây không đổi. **Chưa gọi thử trên database dev** |

Nghiệp vụ: [`../../../spec/nong-nghiep/vat-tu-phieu-xuat/business-rules.md`](../../../spec/nong-nghiep/vat-tu-phieu-xuat/business-rules.md), [`../../../spec/nong-nghiep/_chung-kho/business-rules.md`](../../../spec/nong-nghiep/_chung-kho/business-rules.md). **Khuôn chứng từ (mô hình, hình dạng §1, dòng, mã lỗi chung, ghi sổ): [`material-receipts.md`](material-receipts.md) §0–§1, §5–§7** — card này chỉ ghi phần khác.

Đường dẫn `/api/v1/nong-nghiep/material-issues`; quyền `nong-nghiep.material-issues.{read,create,update,delete,post}`. Năm endpoint cùng khuôn nhập: `GET` danh sách (`docType = ISSUE`), `GET {id}`, `POST`, `PUT {id}`, `DELETE {id}`, `POST {id}/post`.

## 0. Phần khác phiếu nhập

- **Loại nghiệp vụ tạo tay** (`VTXK-BR-02`): `TO_GROUP` Xuất cấp phát cho nhóm sản xuất, `DISPOSAL` Xuất hủy, `RETURN` Xuất trả. Do hệ thống sinh (xem, không sửa): `TO_HOUSEHOLD` Xuất cấp phát cho nông hộ (từ phiếu yêu cầu cấp phát), `TRANSFER_OUT`, `STOCKTAKE_OUT`, `YEAR_CLOSE_OUT`. Bộ lọc danh sách nhận cả mười hai mã.
- **Đối tượng nhận** (`P3-Q14`): loại `TO_GROUP` **bắt buộc** `recipientType = PRODUCTION_GROUP` và `recipientId` = nhóm sản xuất **có**; loại khác không gửi (server bỏ qua). Phiếu `TO_HOUSEHOLD` sinh từ yêu cầu cấp phát mang `recipientType = HOUSEHOLD`. Bản đầu chỉ ghi nhận xuất, không tạo tồn ở kho của bên nhận.
- **Dòng xuất:** `expiryDate` **không gửi** — lấy từ lô trong kho xuất (`VTXK-BR-05`); chi tiết trả `available` (tồn hiện có của bộ chiều) cho cột *Tồn kho* ở phiếu `DRAFT`. Ô chọn lô lấy từ [`material-warehouses.md`](material-warehouses.md) §7 (`positiveOnly=true`). Người dùng **chọn lô từng dòng**, hệ thống không tự chia lô (`KHO-BR-04`).
- **Chống âm kho** (`KHO-BR-03`): tổng `baseQuantity` các dòng **cùng bộ chiều** (kho, mặt hàng, lô, mùa vụ) không vượt tồn, trừ khi **mọi** công tắc âm áp cho bộ chiều đều bật ([`material-warehouse-config.md`](material-warehouse-config.md) §0). Kiểm ở **cả Lưu và Ghi sổ**: Lưu kiểm sớm — đọc tồn, **không giữ chỗ**; Ghi sổ kiểm có hiệu lực dưới khoá kho (`P3-Q04`, `P3-Q06`). Lô hết hạn vẫn chọn, vẫn xuất được (`P3-Q10`, `KHO-AC-02.8`).
- **Phiếu xuất sinh từ yêu cầu cấp phát** ([`material-requisitions.md`](material-requisitions.md) §5) là phiếu **tạo tay được hoàn thiện**: `isSystemGenerated = false`, `originType = REQUISITION`, dòng có `warehouseId = null`, thủ kho `PUT` chọn kho, lô rồi `post`. Không đổi `recipientId`, `businessType` của phiếu này. **Chỉ sửa kho, lô, số lượng** (`VTCP-BR-06`, `KHO-BR-11`): `PUT` phải giữ **đúng số dòng** và **mặt hàng của từng dòng theo thứ tự** — thêm, xoá dòng là `fieldErrors` `Lines` `NONGNGHIEP.STOCK_DOCUMENT.REQUISITION_LINES_FIXED` (400); đổi `itemType`/`itemId` của một dòng là `Lines[n].ItemId` `NONGNGHIEP.STOCK_DOCUMENT.REQUISITION_ITEM_FIXED` (400). Nông hộ nhận cố định (`recipientId`), `businessType` cố định như trên. `seasonId` (khi cấu hình theo dõi mùa vụ — một phần của bộ chiều lô) và `docDate`, `note` vẫn sửa được vì thiếu thì phiếu không ghi sổ được. Xoá được khi còn `DRAFT`; sau Ghi sổ khoá hẳn (`ALREADY_POSTED`).

## 1. `POST /api/v1/nong-nghiep/material-issues` — Lưu phiếu xuất

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-issues.create`

```json
{
  "businessType": "TO_GROUP",
  "docDate": "2026-11-28",
  "recipientType": "PRODUCTION_GROUP",
  "recipientId": "0193a4d0-4444-7a60-8c33-8b4a5f6e7d10",
  "note": "Cấp phân cho nhóm A",
  "lines": [
    { "warehouseId": "0193a4d0-2222-7a60-8c33-8b4a5f6e7d10", "itemType": "FERTILIZER", "itemId": "0193a4d0-3333-7a60-8c33-8b4a5f6e7d20", "lotNo": "L01", "quantity": 40 }
  ]
}
```

**201** `{ "id": "…", "docNo": "PXK001" }`. `PUT` thêm `version`, thay toàn bộ dòng; `PUT` không đổi được phiếu `TO_HOUSEHOLD`: `businessType`, `recipient*` giữ nguyên, chỉ dòng và `note`, `docDate` đổi.

Lỗi `fieldErrors` riêng (ngoài bảng ở `material-receipts.md` §4):

| Khoá | `code` | Khi nào |
| --- | --- | --- |
| `RecipientId` | `CORE.VALIDATION.REQUIRED` | `TO_GROUP` thiếu đối tượng nhận (`VTXK-BR-03`, `VTXK-TB-02`) |
| `RecipientId` | `NONGNGHIEP.STOCK_DOCUMENT.RECIPIENT_NOT_FOUND` | Nhóm không có |
| `Lines[n].Quantity` | `NONGNGHIEP.STOCK.INSUFFICIENT` | Tổng xuất vượt tồn khi âm kho không được phép; `messageParams.ItemCode`, `LotNo`, `Available`, `Requested`. Không dòng nào được lưu (`KHO-AC-02.3`) |

`DELETE`, `post`: như `material-receipts.md` §6, §7; Ghi sổ thành công trừ đúng lô đã chọn (`KHO-AC-02.2`); tồn về 0 vẫn thành công (`KHO-AC-02.6`).
