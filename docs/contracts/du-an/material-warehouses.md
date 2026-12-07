---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Kho nguyên vật liệu và tồn kho (module `nong-nghiep`, pha 3)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, lượt kho vật tư — pha 3, 2026-11-28). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Controller — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/StockControllers.cs`, chuỗi `public sealed class MaterialWarehousesController(`; thực thể — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/Stock/Warehouse.cs`, chuỗi `public sealed class Warehouse : BaseEntity`; xử lý — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Stock/WarehouseHandlers.cs`, chuỗi `internal sealed class CreateWarehouseCommandHandler(`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/StockLedgerDatabaseTests.cs`, chuỗi `TwoWarehousesCreatedTogether_GetDifferentAutomaticCodes_AndAManualCodeMustBeUnique` (đọc mã 2026-11-28). Biên dịch và ArchTests xanh; ca test trên PostgreSQL thật chạy ở hàng *Cuối* của ADR-0176 §5 | Người dùng áp script `0011__nong-nghiep__seed-khoa-quyen-pha-3.sql` rồi `0012__nong-nghiep__them-bang-kho-vat-tu.sql` (**chưa áp**; cần `0006`, `0010` trước) lên database dev, gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:`; hình dạng dưới đây không đổi. **Chưa gọi thử trên database dev** |

Nghiệp vụ: [`../../../spec/nong-nghiep/vat-tu-kho/business-rules.md`](../../../spec/nong-nghiep/vat-tu-kho/business-rules.md), [`../../../spec/nong-nghiep/_chung-kho/business-rules.md`](../../../spec/nong-nghiep/_chung-kho/business-rules.md). Lõi: [ADR-0180](../../adr/0180-nhanh-du-an-loi-chung-tu-kho-chung-vat-tu-nong-san-ghi-so-khoa-dong-chung-tu-roi-dong-kho-theo-id-bang-ton-va-so-bien-dong-bo-dem-so-chung-tu-cua-module.md) quyết định 1, 2, 8. Khuôn danh sách, `fieldErrors`, token đồng thời: [`../README.md`](../README.md) §4–§8.

Đường dẫn `/api/v1/nong-nghiep/material-warehouses`; quyền `nong-nghiep.material-warehouses.{read,create,update,delete}`. Một bảng kho dùng chung hai loại hàng (cột `itemKind`); pha 5 thêm `produce-warehouses` cùng khuôn, cùng dịch vụ.

## 0. Mô hình

- **Kiểu kho** `warehouseType` = `PHYSICAL` (vật lý) hoặc `VIRTUAL` (ảo). Server **tự đặt**: kho công ty lấy `companyWarehouseType` của [`material-warehouse-config.md`](material-warehouse-config.md); kho cấp nhóm (có `productionGroupId`) luôn `VIRTUAL`. **Bản đầu không có kho cấp nông hộ** (giả định: kho nông hộ do người dùng chưa cần; thêm sau bằng cột `householdId`). Kho ảo **không bắt buộc** địa chỉ, diện tích, sức chứa (`VTKH-BR-05`); kho vật lý bắt buộc đủ.
- **Mã kho:** cấu hình `AUTO` → server sinh lúc Lưu (bộ đếm riêng, ô *Mã kho* không gõ được, **không gửi** `code`); `MANUAL` → người dùng gõ, ≤ 50, duy nhất trong đơn vị **không phân biệt hoa thường** (`VTKH-BR-02`, `KHO-TB-05`). Mã không đổi sau khi tạo.
- **Địa chỉ** hai cấp theo [`administrative-units.md`](administrative-units.md): gửi `provinceCode`, `wardCode`, `addressDetail`; server lưu cả mã lẫn tên (ADR-0178 quyết định 4).
- **Người phụ trách** là người dùng của đơn vị (`responsibleUserId`; `responsibleUserName` tính khi đọc).
- **Sức chứa** (tấn) và **diện tích** (m²) chỉ để tham khảo, > 0, ≤ 2 chữ số thập phân, không chặn nhập vượt (`VTKH-BR-03`).
- **Phạm vi nhóm** (ADR-0179): kho cấp nhóm là bản ghi cấp nhóm — tài khoản liên kết nông hộ chỉ thấy kho của nhóm mình; kho công ty (không nhóm) ẩn với họ. Tài khoản không liên kết thấy theo vai trò.
- **Ngừng hoạt động** (`isActive = false`) được kể cả khi còn tồn; kho đó không nằm trong ô chọn của chứng từ mới, chứng từ cũ giữ (`KHO-BR-08`). **Xoá** (mềm) chặn khi kho đã có tồn hoặc chứng từ (`KHO-BR-12`).

## 1. Hình dạng một kho — `items[]` của §2 và `data` của §3

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | string (uuid) | |
| `itemKind` | string | `MATERIAL` |
| `code`, `name` | string | |
| `warehouseType` | string | `PHYSICAL` \| `VIRTUAL` |
| `productionGroupId`, `productionGroupName` | string \| null | Kho cấp nhóm |
| `address` | object \| null | Hình dạng như [`administrative-units.md`](administrative-units.md) §4 (`provinceCode`, `provinceName`, `wardCode`, `wardName`, `detail`, `inCatalog`); `null` khi kho ảo không khai |
| `responsibleUserId`, `responsibleUserName` | string \| null | |
| `areaM2`, `capacityTons` | number \| null | |
| `description` | string \| null | ≤ 500 |
| `isActive` | bool | |
| `hasStock` | bool | Có dòng tồn khác 0 — cho FE ẩn nút xoá |
| `createdAt`, `createdBy`, `updatedAt`, `updatedBy`, `version` | | Như [`catalog.md`](catalog.md) §0 |

## 2. `GET /api/v1/nong-nghiep/material-warehouses`

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-warehouses.read`

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `page` · `pageSize` · `sortDescending` | `1` · `20` · `false` | Theo [`../README.md`](../README.md) §8 |
| `sortBy` | `code` | Allowlist: `code`, `name`, `isActive`, `createdAt` (người phụ trách ở Core, không sắp theo tên được) |
| `searchText` | — | Khớp một phần **mã hoặc tên**, không phân biệt hoa thường và dấu, ≤ 100 (`VTKH-AC-02.1`) |
| `isActive` | — | Lọc trạng thái |
| `responsibleUserId`, `productionGroupId` | — | Lọc theo id |

`data` = `{ items, page, pageSize, totalCount }`. Ô chọn kho của chứng từ gọi `isActive=true&pageSize=200`.

## 3. `GET /api/v1/nong-nghiep/material-warehouses/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-warehouses.read`

`data` là §1. Lỗi: `NONGNGHIEP.WAREHOUSE.NOT_FOUND` (404) — không có, của đơn vị khác, hay ngoài phạm vi nhóm.

## 4. `POST /api/v1/nong-nghiep/material-warehouses` — Thêm kho

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-warehouses.create`

```json
{
  "code": "K01",
  "name": "Kho trung tâm",
  "productionGroupId": null,
  "provinceCode": "01", "wardCode": "00001", "addressDetail": "Số 1 đường A",
  "responsibleUserId": "0193a4d0-1111-7a60-8c33-8b4a5f6e7d10",
  "areaM2": 500, "capacityTons": 120.5,
  "description": "Kho chính",
  "isActive": true
}
```

| Field | Bắt buộc | Ghi chú |
| --- | :---: | --- |
| `code` | ✔ khi cấu hình `MANUAL`; **không gửi** khi `AUTO` | |
| `name` | ✔ | ≤ 200 |
| `productionGroupId` | | Nhóm sản xuất **có** (kho cấp nhóm) |
| `provinceCode`, `wardCode`, `addressDetail` | ✔ khi kho vật lý | `addressDetail` ≤ 200 |
| `responsibleUserId` | ✔ khi kho vật lý | Người dùng **có** trong đơn vị |
| `areaM2`, `capacityTons` | ✔ khi kho vật lý | > 0, ≤ 2 chữ số thập phân |
| `description` | | ≤ 500 |
| `isActive` | | Mặc định `true` |

**201** `{ "id": "…" }` kèm `Location`. Lỗi trong `fieldErrors` (400):

| Khoá | `code` | Khi nào |
| --- | --- | --- |
| `Code`, `Name`, `ProvinceCode`, `WardCode`, `ResponsibleUserId`, `AreaM2`, `CapacityTons` | `CORE.VALIDATION.REQUIRED` | Vắng khi bắt buộc (`VTKH-BR-01`) |
| `Code`, `Name`, `AddressDetail`, `Description` | `CORE.VALIDATION.MAX_LENGTH` | Quá dài |
| `AreaM2`, `CapacityTons` | `CORE.VALIDATION.FORMAT` | ≤ 0 hoặc quá 2 chữ số thập phân (`VTKH-AC-01.6`) |
| `Code` | `NONGNGHIEP.WAREHOUSE.CODE_TAKEN` | Mã trùng kho chưa xoá khác (`KHO-TB-05`); `messageParams.Code` |
| `ProvinceCode`, `WardCode` | `NONGNGHIEP.ADDRESS.PROVINCE_NOT_FOUND` · `…WARD_NOT_IN_PROVINCE` | Như `administrative-units.md` |
| `ProductionGroupId` | `NONGNGHIEP.WAREHOUSE.PRODUCTION_GROUP_NOT_FOUND` | Nhóm không có |
| `ResponsibleUserId` | `NONGNGHIEP.WAREHOUSE.RESPONSIBLE_NOT_FOUND` | Người dùng không có trong đơn vị |

Lỗi ngoài `fieldErrors`: `NONGNGHIEP.SCOPE.LINKED_ACCOUNT_READ_ONLY` (403) — tài khoản liên kết nông hộ chỉ đọc kho.

## 5. `PUT /api/v1/nong-nghiep/material-warehouses/{id}` — Sửa kho, đổi hoạt động

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-warehouses.update`

Thân như §4 **không có** `code` và `productionGroupId` (khoá sau khi tạo), thêm `version`. **200** `data: null`. Lỗi như §4; `NONGNGHIEP.WAREHOUSE.NOT_FOUND` (404); `CORE.CONCURRENCY.CONFLICT` (409). Đổi `isActive` sang `false` được kể cả khi còn tồn.

## 6. `DELETE /api/v1/nong-nghiep/material-warehouses/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-warehouses.delete`

Xoá mềm; **200** `data: null`. Lỗi: `NONGNGHIEP.WAREHOUSE.NOT_FOUND` (404); `NONGNGHIEP.WAREHOUSE.IN_USE` (422; `messageParams.Name`, `BalanceCount`, `DocumentLineCount`) — kho đã có dòng tồn hay dòng chứng từ (`VTKH-AC-02.6`, `KHO-BR-12`); `NONGNGHIEP.SCOPE.LINKED_ACCOUNT_READ_ONLY` (403).

## 7. `GET /api/v1/nong-nghiep/material-warehouses/{id}/balances` — Tồn kho

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-warehouses.read` (vai trò thủ kho cần khoá này — ADR-0180 quyết định 8)

Cột *Tồn kho* của dòng xuất, ô chọn lô, số sổ của kiểm kê. Không phân trang; trần 1000 dòng, sắp theo `itemCode`, `lotNo`.

| Tham số | Ghi chú |
| --- | --- |
| `itemType`, `itemId` | Lọc một mặt hàng. `itemType` ∈ `CROP_VARIETY`, `PESTICIDE`, `FERTILIZER`, `EQUIPMENT` |
| `lotNo`, `seasonId` | Lọc theo chiều tồn; vắng = mọi giá trị |
| `positiveOnly` | Mặc định `true` — bỏ dòng tồn ≤ 0 (ô chọn lô của dòng xuất, `VTXK-AC-01.3`) |

`data` là mảng:

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `warehouseId` | string | |
| `itemType`, `itemId`, `itemCode`, `itemName`, `baseUnit` | | Mặt hàng và đơn vị gốc (tồn luôn theo đơn vị gốc) |
| `lotNo` | string \| null | `null` khi công tắc lô tắt |
| `expiryDate` | string `yyyy-MM-dd` \| null | Hạn của lô |
| `isExpiringSoon` | bool | `trackExpiry` bật và hạn còn ≤ `expiryWarningDays` ngày (kể cả đã qua); không chặn xuất (`P3-Q10`) |
| `seasonId` | string \| null | `null` khi công tắc mùa vụ tắt |
| `quantity` | number | `numeric(18,4)` |

Lỗi: `NONGNGHIEP.WAREHOUSE.NOT_FOUND` (404).
