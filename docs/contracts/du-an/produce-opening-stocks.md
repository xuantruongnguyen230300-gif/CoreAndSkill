---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Tồn kho nông sản đầu kỳ và chốt sổ năm (module `nong-nghiep`, pha 5)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, lượt kho nông sản — pha 5, 2026-11-29). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Tồn đầu kỳ và kết chuyển năm dùng chung hai loại hàng — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Stock/OpeningStockHandlers.cs`, chuỗi `internal sealed class CarryForwardCommandHandler(` (đọc mã 2026-11-29) | Controller `ProduceOpeningStocksController` ở `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/ProduceControllers.cs`; người dùng áp script `0026`, `0027` lên database dev, gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:` |

Nghiệp vụ: [`../../../spec/nong-nghiep/nong-san-ton-dau-ky/business-rules.md`](../../../spec/nong-nghiep/nong-san-ton-dau-ky/business-rules.md), [`../../../spec/nong-nghiep/_chung-kho/business-rules.md`](../../../spec/nong-nghiep/_chung-kho/business-rules.md) `KHO-BR-19`. **Khuôn và mô hình: [`material-opening-stocks.md`](material-opening-stocks.md); khuôn dòng nông sản: [`produce-receipts.md`](produce-receipts.md) §0** — card này chỉ ghi phần khác.

Đường dẫn `/api/v1/nong-nghiep/produce-opening-stocks`; quyền `nong-nghiep.produce-opening-stocks.{read,create,update,delete,close,carry-forward}`. Tám endpoint như vật tư: `GET` danh sách, `GET {id}`, `POST`, `PUT {id}`, `DELETE {id}`, `POST {id}/close` (*Chốt sổ*), `GET carry-forward/preview`, `POST carry-forward` (**chốt sổ năm** — `NSTK-AC-02.5`: kết chuyển năm của nông sản làm như vật tư, sinh phiếu xuất `YEAR_CLOSE_OUT` và phiếu nhập `YEAR_CLOSE_IN` cùng giao dịch, tồn không đổi, chạy lại không trùng). **Tệp đính kèm:** [`document-attachments.md`](document-attachments.md).

## 0. Khác vật tư

- Dòng có `gradeId` (bắt buộc khi `trackByGrade` bật, **kể cả tồn đầu kỳ** — `NSTK-AC-01.1`), `seasonId` (khi `trackBySeason`), `lotNo` (khi `trackByLot`), `expiryDate` (khi `trackExpiry`, **không bắt buộc**). Không `itemType` thì mặc định `AGRI_PRODUCT`. `lines[]` của chi tiết thêm `gradeId`, `gradeName`, `gradeParentName`.
- Danh sách nguồn nông sản chỉ có cột Mã kho, Tên kho, Năm tài chính, Trạng thái; response vẫn trả đủ field như vật tư, FE chọn cột.
- Lỗi lõi như vật tư (`OpeningStockErrors`): `ALREADY_DECLARED`, `WAREHOUSE_HAS_ACTIVITY`, `YEAR_RANGE_INVALID`, `NO_ELIGIBLE_WAREHOUSE`, `PENDING_DOCUMENTS`, `TARGET_EXISTS`, `NOT_ELIGIBLE`; thêm các lỗi dòng của [`produce-receipts.md`](produce-receipts.md) §0 ở `Lines[n].GradeId`.
- Chứng từ chờ duyệt kho nhận (`PENDING_RECEIPT`) tính là **chưa ghi sổ**: kết chuyển năm bị chặn bởi `PENDING_DOCUMENTS` khi còn phiếu như vậy dated trong năm nguồn.
