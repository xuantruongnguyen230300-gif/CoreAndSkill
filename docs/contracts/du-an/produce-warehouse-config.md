---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Cấu hình kho nông sản (module `nong-nghiep`, pha 5)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, lượt kho nông sản — pha 5, 2026-11-29). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Cấu hình kho dùng chung hai loại hàng — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/Stock/WarehouseConfig.cs`, chuỗi `public sealed class WarehouseConfig : BaseEntity` (cột `item_kind`; chưa có công tắc phân loại, công tắc kho nhóm) (đọc mã 2026-11-29) | Controller `ProduceWarehouseConfigController` ở `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/ProduceControllers.cs`; thêm cột `track_by_grade`, `use_group_warehouse` ở script `0027`; người dùng áp `0026`, `0027` lên database dev, gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:` |

Nghiệp vụ: [`../../../spec/nong-nghiep/nong-san-cau-hinh-kho/business-rules.md`](../../../spec/nong-nghiep/nong-san-cau-hinh-kho/business-rules.md), [`../../../spec/nong-nghiep/_chung-kho/business-rules.md`](../../../spec/nong-nghiep/_chung-kho/business-rules.md). **Khuôn và mô hình: [`material-warehouse-config.md`](material-warehouse-config.md)** — card này chỉ ghi phần khác.

Đường dẫn `/api/v1/nong-nghiep/produce-warehouse-config`; quyền `nong-nghiep.produce-warehouse-config.{read,update}`. Ba endpoint như vật tư: `GET`, `PUT`, `GET preview`. **Mỗi đơn vị một bộ cấu hình nông sản, độc lập với bộ vật tư** (`NSCH-BR-01`) — `itemKind = PRODUCE`. Cây **Phân loại sản phẩm** là tài nguyên riêng ở [`produce-classifications.md`](produce-classifications.md) (khoá `classification`), **không** nằm trong thân `PUT` này.

## 0. Khác cấu hình vật tư

- **Thêm hai công tắc**: `trackByGrade` ("Quản lý theo Phân loại sản phẩm"; bật thì mọi dòng nhập, xuất, điều chuyển, kiểm kê, tồn đầu kỳ **bắt buộc** `gradeId` mục lá; `NSCH-AC-03.2`, `KHO-BR-22`); `useGroupWarehouse` ("Sử dụng kho nhóm sản xuất"; bật thì thêm được kho cấp nhóm — [`produce-warehouses.md`](produce-warehouses.md)). Mặc định cả hai tắt (`KHO-BR-18`).
- **Không có** công tắc "xuất âm theo mùa vụ": thân không gửi `allowNegativeBySeason` (response luôn `false`); xuất âm được khi `allowNegativeStock` bật và (`allowNegativeByLot` bật nếu `trackByLot`).
- **Không có "độ dài tối đa"** của mã kho và mã phiếu: thân **không gửi** `warehouseCodeMaxLength`, `numbering.maxLength` (response luôn `50`); `warehouseCodeDigits` và `numbering.digits` chỉ nhận **3, 4, 5** (`NSCH-AC-02.2`) — ngoài ba giá trị là `CORE.VALIDATION.FORMAT`.
- **Kho nông hộ chỉ là kho ảo** (`householdWarehouseType = VIRTUAL`, chỉ đọc); `groupWarehouseType` = `VIRTUAL`.
- **Khoá khi đã có chứng từ `POSTED` của loại hàng nông sản**: `trackByLot`, `trackBySeason`, **`trackByGrade`** (thêm so với vật tư — `NSCH-AC-03.8`), và `companyWarehouseType` khi đã có kho. **`useGroupWarehouse` khoá theo cách khác**: chỉ **tắt** bị chặn khi đã có kho cấp nhóm **đã có tồn hay chứng từ** (`NSCH-AC-01.3`); bật lúc nào cũng được. Tên công tắc khoá hiện ở `lockedSwitches` (`useGroupWarehouse` chỉ có mặt khi đang bị khoá tắt). Xuất âm, hạn bảo quản, khuôn số phiếu, ngày năm tài chính đổi lúc nào cũng được (`NSCH-AC-03.8a`).
- **Mã lỗi dùng chung với vật tư** (không có namespace `PRODUCE_WAREHOUSE_CONFIG` riêng): `NONGNGHIEP.WAREHOUSE_CONFIG.IN_USE` (`messageParams.Switch`: `trackByLot` · `trackBySeason` · `trackByGrade` · `companyWarehouseType` · `useGroupWarehouse`), `…PREFIX_DUPLICATE`, `…EXPIRY_WARNING_INVALID`, `…NUMBERING_TOO_LONG`.
- Nhãn mặc định của bốn loại phiếu và `displayName` như vật tư: `displayName` `null` = FE dịch.

## 1. Hình dạng cấu hình — `data` của §2

Như [`material-warehouse-config.md`](material-warehouse-config.md) §1, đổi/thêm:

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `itemKind` | string | `PRODUCE` |
| `trackByGrade` | bool | Quản lý theo Phân loại sản phẩm |
| `useGroupWarehouse` | bool | Sử dụng kho nhóm sản xuất |
| `allowNegativeBySeason` | bool | Luôn `false`, không ghi được |
| `warehouseCodeMaxLength`, `numbering.maxLength` | int | Luôn `50`, không ghi được |

## 2. `GET /api/v1/nong-nghiep/produce-warehouse-config`

**Status:** DRAFT
**Quyền:** `nong-nghiep.produce-warehouse-config.read`

`data` là §1. Đơn vị chưa từng mở màn: giá trị mặc định, `version = "0"`.

## 3. `PUT /api/v1/nong-nghiep/produce-warehouse-config` — Lưu cấu hình

**Status:** DRAFT
**Quyền:** `nong-nghiep.produce-warehouse-config.update`

Thân như [`material-warehouse-config.md`](material-warehouse-config.md) §3, **bỏ** `allowNegativeBySeason`, `warehouseCodeMaxLength`, `numbering.maxLength`, **thêm** `trackByGrade`, `useGroupWarehouse`; kèm `version`. **200** `data: null`. Một nút lưu chung cho ba tab (`NSCH-AC-03.11`): lỗi trả theo khoá ô để FE đưa về đúng tab.

```json
{
  "companyWarehouseType": "PHYSICAL", "useGroupWarehouse": true,
  "warehouseCodeMode": "AUTO", "warehouseCodePrefix": "NS", "warehouseCodeSeparator": "-", "warehouseCodeDigits": 3,
  "fiscalYearStartMonth": 1, "fiscalYearStartDay": 1,
  "allowNegativeStock": false, "trackByLot": true, "allowNegativeByLot": false,
  "trackExpiry": true, "expiryWarningDays": 7, "trackBySeason": false, "trackByGrade": true,
  "numbering": {
    "resetEnabled": false, "resetPeriod": null, "cycleSeparator": null, "yearFormat": null, "separator": "", "digits": 3,
    "items": [
      { "docType": "RECEIPT", "displayName": null, "prefix": "PNK" },
      { "docType": "ISSUE", "displayName": null, "prefix": "PXK" },
      { "docType": "TRANSFER", "displayName": null, "prefix": "PDCK" },
      { "docType": "STOCKTAKE", "displayName": null, "prefix": "PKK" }
    ]
  },
  "version": "0"
}
```

Lỗi `fieldErrors` và ngoài `fieldErrors` như [`material-warehouse-config.md`](material-warehouse-config.md) §3 (`ExpiryWarningDays`, `Numbering.Items[n].Prefix`, `Numbering.MaxLength`, `IN_USE`, `CORE.CONCURRENCY.CONFLICT`), thêm `WarehouseCodeDigits` / `Numbering.Digits` `CORE.VALIDATION.FORMAT` khi ngoài 3, 4, 5.

## 4. `GET /api/v1/nong-nghiep/produce-warehouse-config/preview`

**Status:** DRAFT
**Quyền:** `nong-nghiep.produce-warehouse-config.read`

Như [`material-warehouse-config.md`](material-warehouse-config.md) §4 (hàm thuần, không tiêu số).
