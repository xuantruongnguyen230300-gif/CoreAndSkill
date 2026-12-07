---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Kho nông sản (module `nong-nghiep`, pha 5)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, lượt kho nông sản — pha 5, 2026-11-29). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Bảng kho dùng chung hai loại hàng — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/Stock/Warehouse.cs`, chuỗi `public sealed class Warehouse : BaseEntity` (cột `item_kind`) (đọc mã 2026-11-29) | Controller `ProduceWarehousesController` ở `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/ProduceControllers.cs`; người dùng áp script `0026`, `0027` lên database dev, gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:` |

Nghiệp vụ: [`../../../spec/nong-nghiep/nong-san-kho/business-rules.md`](../../../spec/nong-nghiep/nong-san-kho/business-rules.md). **Khuôn và hình dạng: [`material-warehouses.md`](material-warehouses.md)** — card này chỉ ghi phần khác.

Đường dẫn `/api/v1/nong-nghiep/produce-warehouses`; quyền `nong-nghiep.produce-warehouses.{read,create,update,delete}`. Cùng bảng `warehouse`, `itemKind = PRODUCE`; mã kho duy nhất **trong loại hàng** (kho nông sản và kho vật tư có thể trùng mã). Sáu endpoint như vật tư: `GET` danh sách, `GET {id}`, `GET {id}/balances`, `POST`, `PUT {id}`, `DELETE {id}`.

## 0. Khác kho vật tư

- **Mã kho không bắt buộc** khi cấu hình mã `AUTO` (không gửi `code`); `MANUAL` thì bắt buộc, trùng là `NONGNGHIEP.WAREHOUSE.CODE_TAKEN` (`NSKH-AC-01.1`, `01.2`).
- **Kho nhóm sản xuất chỉ thêm khi công tắc `useGroupWarehouse` bật** ([`produce-warehouse-config.md`](produce-warehouse-config.md)): `POST` có `productionGroupId` khi công tắc tắt là `fieldErrors` `ProductionGroupId` `NONGNGHIEP.WAREHOUSE.GROUP_WAREHOUSE_DISABLED` (`NSKH-TB-01`). Kho cấp nhóm luôn `VIRTUAL`; kho công ty lấy kiểu từ cấu hình. Cấp kho FE suy từ `productionGroupId` (null = công ty).
- **Bộ lọc `responsibleUserId`** có (giả định `NSKH-AC-01.6`).
- **Điều chuyển chỉ dùng kho `PHYSICAL`** ([`produce-transfers.md`](produce-transfers.md)): danh sách kho cho ô chọn của phiếu điều chuyển lọc `warehouseType=PHYSICAL` ở phía FE (`warehouseType` có trong §1).

## 1. Hình dạng, danh sách, thêm, sửa, xoá

Như [`material-warehouses.md`](material-warehouses.md) §1–§4, §6 (`itemKind = PRODUCE`, mọi quyền `produce-warehouses`). Thêm lọc danh sách `warehouseType` không có (lọc ở FE). Lỗi riêng: `GROUP_WAREHOUSE_DISABLED` ở trên.

## 5. `GET /api/v1/nong-nghiep/produce-warehouses/{id}/balances` — Tồn của một kho (ô chọn lô)

**Status:** DRAFT
**Quyền:** `nong-nghiep.produce-warehouses.read`

Như [`material-warehouses.md`](material-warehouses.md) §7: tham số `itemType` (`AGRI_PRODUCT`), `itemId`, `lotNo`, `seasonId`, **`gradeId`** (thêm), `positiveOnly` (mặc định `true`). `items[]` thêm `gradeId`, `gradeName`, `gradeParentName` (`null` khi công tắc phân loại tắt). `404 NONGNGHIEP.WAREHOUSE.NOT_FOUND` khi kho không có.
