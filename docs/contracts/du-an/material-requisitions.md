---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Phiếu yêu cầu cấp phát nguyên vật liệu (module `nong-nghiep`, pha 3)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, lượt kho vật tư — pha 3, 2026-11-28). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Controller — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/StockControllers.cs`, chuỗi `public sealed class MaterialRequisitionsController(`; thực thể — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/Stock/MaterialRequisition.cs`, chuỗi `public sealed class MaterialRequisition : BaseEntity`; xử lý — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Stock/RequisitionHandlers.cs`, chuỗi `internal sealed class ApproveRequisitionCommandHandler(`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/StockLedgerDatabaseTests.cs`, chuỗi `ALinkedHousehold_CreatesAndSeesOnlyItsOwnRequisitions_AndOpeningAnotherGets404` (đọc mã 2026-11-28). Biên dịch và ArchTests xanh; ca test trên PostgreSQL thật chạy ở hàng *Cuối* của ADR-0176 §5 | Người dùng áp script `0011__nong-nghiep__seed-khoa-quyen-pha-3.sql` rồi `0012__nong-nghiep__them-bang-kho-vat-tu.sql` (**chưa áp**; cần `0006`, `0010` trước) lên database dev, gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:`; hình dạng dưới đây không đổi. **Chưa gọi thử trên database dev** |

Nghiệp vụ: [`../../../spec/nong-nghiep/vat-tu-yeu-cau-cap-phat/business-rules.md`](../../../spec/nong-nghiep/vat-tu-yeu-cau-cap-phat/business-rules.md), [`../../../spec/nong-nghiep/_chung-kho/business-rules.md`](../../../spec/nong-nghiep/_chung-kho/business-rules.md) `KHO-BR-15`. Phạm vi nông hộ: [ADR-0179](../../adr/0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md).

Đường dẫn `/api/v1/nong-nghiep/material-requisitions`; quyền `nong-nghiep.material-requisitions.{read,create,approve}`. **Không có sửa, không có xoá** (`VTCP-AC-01.9`: muốn đổi thì gửi phiếu mới sau khi bị từ chối). Nông hộ **không** có quyền `approve` (vai trò của đơn vị quyết định, không seed).

## 0. Mô hình

- **Bản ghi cấp nông hộ** (`KHO-BR-15`): phiếu mang `householdId` bất biến. Tài khoản **liên kết** một nông hộ chỉ **thấy và tạo** phiếu của hộ mình; `householdId` trong thân bỏ trống hoặc bằng hộ mình, **hộ khác** là `NONGNGHIEP.MATERIAL_REQUISITION.HOUSEHOLD_NOT_FOUND`; mở phiếu hộ khác là `NOT_FOUND`. Tài khoản **không liên kết** (cán bộ) thấy phiếu mọi hộ và **chọn** `householdId` khi nhập hộ (`VTCP-AC-01.11`).
- Ba trạng thái: `PENDING` (Chờ phê duyệt) → `APPROVED` (Đã phê duyệt) hoặc `REJECTED` (Từ chối); đã duyệt/từ chối **không đổi lại** (`VTCP-BR-01`). Phiếu có ≥ 1 dòng, số lượng > 0, **mỗi mặt hàng tối đa một dòng** (`VTCP-BR-05`); mặt hàng thuộc bốn danh mục trồng trọt, **Hoạt động**.
- Số phiếu `docNo` tự sinh lúc gửi, khuôn mặc định `YCCP-<năm>-<số 4 chữ số>` reset theo năm (bộ đếm riêng, `P3-Q15`); `requestDate` = ngày gửi theo giờ Việt Nam.
- **Duyệt** không trừ kho (`VTCP-BR-03`): server tạo **phiếu xuất** `TO_HOUSEHOLD` ở `DRAFT` (loại hàng `MATERIAL`, `recipientType = HOUSEHOLD`, `recipientId` = hộ, `originType = REQUISITION`, `originId` = phiếu yêu cầu, dòng cùng mặt hàng và số lượng, **chưa chọn kho**); thủ kho mở phiếu xuất ([`material-issues.md`](material-issues.md) §0) chọn kho, lô rồi Ghi sổ. Xoá phiếu xuất nháp không mở lại phiếu yêu cầu (`VTCP-AC-03.9`).
- **Liên kết nhật ký dịch bệnh** (tuỳ chọn, `diseaseDiaryId`): nhật ký phải thuộc phạm vi người gọi; trạng thái yêu cầu cấp phát của nhật ký — `NONE`/`REJECTED` → `PENDING` lúc gửi; đã `PENDING` (người dùng bấm *Yêu cầu cấp phát* trước đó) thì giữ; `APPROVED` thì từ chối `NONGNGHIEP.MATERIAL_REQUISITION.DIARY_ALREADY_APPROVED`. Duyệt/từ chối phiếu cập nhật trạng thái nhật ký tương ứng.
- **Hộ ngừng hoạt động** không gửi phiếu mới: `NONGNGHIEP.MATERIAL_REQUISITION.HOUSEHOLD_INACTIVE`.
- Thông báo ngoài ứng dụng không có (ngoài phạm vi); thông báo trong ứng dụng thuộc pha thông báo.

## 1. Hình dạng một phiếu — `items[]` của §2 (không `lines`) và `data` của §3

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id`, `docNo` | | |
| `householdId`, `householdCode`, `householdName` | | |
| `requestDate` | string `yyyy-MM-dd` | Ngày yêu cầu |
| `status` | string | `PENDING` \| `APPROVED` \| `REJECTED` |
| `note` | string \| null | ≤ 500 |
| `diseaseDiaryId` | string \| null | |
| `lineCount` | int | Cột *Số lượng NVL* (số dòng — `P3-Q13`) |
| `approvedBy`, `approvedAt` | string \| null | Người, lúc duyệt hay từ chối |
| `rejectReason` | string \| null | Khi `REJECTED` |
| `issueDocumentId`, `issueDocNo` | string \| null | Phiếu xuất sinh khi duyệt |
| `createdAt`, `createdBy`, `updatedAt`, `updatedBy` | | Không có `version` — không sửa |
| `lines` | object[] \| null | **Chỉ chi tiết:** `{ id, lineNo, itemType, itemId, itemCode, itemName, unit, quantity }` |

## 2. `GET /api/v1/nong-nghiep/material-requisitions`

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-requisitions.read`

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `page` · `pageSize` · `sortDescending` | `1` · `20` · `true` | |
| `sortBy` | `requestDate` | Allowlist: `docNo`, `requestDate`, `householdName`, `status`, `lineCount`, `createdAt` |
| `searchText` | — | Số phiếu hoặc tên nông hộ, không phân biệt hoa thường và dấu |
| `status` | — | Lặp được, HOẶC |
| `householdId` | — | Lọc theo hộ (`VTCP-AC-02.2`); tài khoản liên kết bị giới hạn sẵn |
| `requestDateFrom` · `requestDateTo` | — | `yyyy-MM-dd`, gồm cả hai biên; đảo là `CORE.VALIDATION.DATE_RANGE_INVALID` |

## 3. `GET /api/v1/nong-nghiep/material-requisitions/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-requisitions.read`

Lỗi: `NONGNGHIEP.MATERIAL_REQUISITION.NOT_FOUND` (404) — không có, đơn vị khác, hay hộ khác (tài khoản liên kết).

## 4. `POST /api/v1/nong-nghiep/material-requisitions` — Gửi phiếu

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-requisitions.create`

```json
{
  "householdId": null,
  "diseaseDiaryId": "0193a4d0-5555-7a60-8c33-8b4a5f6e7d10",
  "note": "Xin thuốc trị đạo ôn",
  "lines": [ { "itemType": "PESTICIDE", "itemId": "0193a4d0-3333-7a60-8c33-8b4a5f6e7d21", "quantity": 5 } ]
}
```

`itemType` ∈ `CROP_VARIETY`, `PESTICIDE`, `FERTILIZER`, `EQUIPMENT`. **201** `{ "id": "…", "docNo": "YCCP-2026-0001" }` kèm `Location`; `status = PENDING`. Lỗi `fieldErrors` (400):

| Khoá | `code` | Khi nào |
| --- | --- | --- |
| `HouseholdId` | `CORE.VALIDATION.REQUIRED` | Cán bộ không chọn hộ (tài khoản liên kết thì không bắt buộc) |
| `HouseholdId` | `NONGNGHIEP.MATERIAL_REQUISITION.HOUSEHOLD_NOT_FOUND` | Hộ không có; hay hộ khác với tài khoản liên kết (`VTCP-TB-04`) |
| `Lines` | `CORE.VALIDATION.REQUIRED` | Không có dòng (`KHO-TB-01`) |
| `Lines[n].ItemId` | `NONGNGHIEP.STOCK.ITEM_NOT_FOUND` · `…ITEM_INACTIVE` | Mặt hàng không có / ngừng hoạt động |
| `Lines[n].ItemId` | `NONGNGHIEP.MATERIAL_REQUISITION.DUPLICATE_ITEM` | Hai dòng cùng mặt hàng (`VTCP-TB-03`) |
| `Lines[n].Quantity` | `CORE.VALIDATION.REQUIRED` · `…FORMAT` | ≤ 0 (`VTCP-AC-01.5`) |
| `DiseaseDiaryId` | `NONGNGHIEP.MATERIAL_REQUISITION.DIARY_NOT_FOUND` · `…DIARY_ALREADY_APPROVED` | Nhật ký không có / ngoài phạm vi; nhật ký đã được duyệt cấp phát |

Lỗi ngoài `fieldErrors`: `NONGNGHIEP.MATERIAL_REQUISITION.HOUSEHOLD_INACTIVE` (422).

## 5. `POST /api/v1/nong-nghiep/material-requisitions/{id}/approve` — Phê duyệt

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-requisitions.approve`

Thân rỗng. **200** `data: { "id": "…", "status": "APPROVED", "issueDocumentId": "…", "issueDocNo": "PXK002" }`. Lỗi: `NOT_FOUND` (404); `NONGNGHIEP.MATERIAL_REQUISITION.ALREADY_PROCESSED` (409; `messageParams.Status`, `ProcessedBy` — người sau, `VTCP-TB-02`); `NONGNGHIEP.SCOPE.LINKED_ACCOUNT_READ_ONLY` (403 — tài khoản liên kết nông hộ không duyệt kể cả khi vai trò có `approve`).

## 6. `POST /api/v1/nong-nghiep/material-requisitions/{id}/reject` — Từ chối

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-requisitions.approve`

Thân `{ "reason": "Hết vật tư" }`; `reason` bắt buộc ≤ 500 (`CORE.VALIDATION.REQUIRED` ở `Reason` — `VTCP-TB-01`). **200** `data: { "id": "…", "status": "REJECTED" }`; **không** sinh phiếu xuất (`VTCP-AC-03.5`). Lỗi như §5.
