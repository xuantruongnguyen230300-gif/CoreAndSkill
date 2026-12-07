---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Cấu hình kho nguyên vật liệu (module `nong-nghiep`, pha 3)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, lượt kho vật tư — pha 3, 2026-11-28). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Controller — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/StockControllers.cs`, chuỗi `public sealed class MaterialWarehouseConfigController(`; thực thể — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/Stock/WarehouseConfig.cs`, chuỗi `public sealed class WarehouseConfig : BaseEntity`; xử lý — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Stock/WarehouseConfigHandlers.cs`, chuỗi `internal sealed class UpdateWarehouseConfigCommandHandler(`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/StockLedgerDatabaseTests.cs`, chuỗi `TheDefaultConfig_IsReadWhenTheTenantNeverOpenedTheScreen_AllSwitchesOff_AndPreviewIsPure` (đọc mã 2026-11-28). Biên dịch và ArchTests xanh; ca test trên PostgreSQL thật chạy ở hàng *Cuối* của ADR-0176 §5 | Người dùng áp script `0011__nong-nghiep__seed-khoa-quyen-pha-3.sql` rồi `0012__nong-nghiep__them-bang-kho-vat-tu.sql` (**chưa áp**; cần `0006`, `0010` trước) lên database dev, gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:`; hình dạng dưới đây không đổi. **Chưa gọi thử trên database dev** |

Nghiệp vụ: [`../../../spec/nong-nghiep/vat-tu-cau-hinh-kho/business-rules.md`](../../../spec/nong-nghiep/vat-tu-cau-hinh-kho/business-rules.md), [`../../../spec/nong-nghiep/_chung-kho/business-rules.md`](../../../spec/nong-nghiep/_chung-kho/business-rules.md). Lõi: [ADR-0180](../../adr/0180-nhanh-du-an-loi-chung-tu-kho-chung-vat-tu-nong-san-ghi-so-khoa-dong-chung-tu-roi-dong-kho-theo-id-bang-ton-va-so-bien-dong-bo-dem-so-chung-tu-cua-module.md) quyết định 1, 4, 7. Màn: `docs/Design/Screens/61…65-nong-nghiep-*.md` (design-expert viết song song).

Đường dẫn `/api/v1/nong-nghiep/material-warehouse-config`; quyền `nong-nghiep.material-warehouse-config.{read,update}`. Một bộ cấu hình cho mỗi đơn vị (`VTCH-BR-01`). Tham số, `fieldErrors` theo [`../README.md`](../README.md) §4, §8. **Lõi dùng chung hai loại hàng:** cùng khuôn này pha 5 dùng cho `produce-warehouse-config` (cột `itemKind` = `PRODUCE`, thêm công tắc phân loại sản phẩm); controller vật tư cố định `itemKind = MATERIAL`.

## 0. Mô hình

- **Đơn vị chưa từng mở màn** (không có dòng cấu hình): `GET` trả **giá trị mặc định** (`KHO-BR-18`) với `version = "0"` — mọi công tắc **tắt**, tiền tố `PNK`/`PXK`/`PDCK`/`PKK`, không reset, ba chữ số, ngày bắt đầu năm tài chính 01/01, kho công ty `PHYSICAL`, mã kho `AUTO` tiền tố `KHO`. Lần `PUT` đầu tạo dòng.
- **Bốn loại phiếu có mã tự sinh** (`VTCH-BR-05`): `RECEIPT` Phiếu nhập kho, `ISSUE` Phiếu xuất kho, `TRANSFER` Phiếu điều chuyển kho, `STOCKTAKE` Phiếu kiểm kê. Phần *Mã phiếu* (reset, dấu phân cách, số chữ số, độ dài tối đa) **chung** cho cả bốn; chỉ `prefix` và `displayName` riêng từng loại.
- **Cột `preview`** là hàm định dạng thuần với số 1 ở kỳ hiện tại giờ Việt Nam — **không đọc bộ đếm**, không tiêu số (`KHO-AC-03.1`).
- **Số chứng từ** do BE cấp lúc Lưu lần đầu, kỳ tính theo **ngày cấp** giờ Việt Nam; đổi tiền tố không đặt lại bộ đếm, mã cũ giữ nguyên (`KHO-AC-03.6`). FE không ghép mã.
- **Công tắc khoá khi đã có chứng từ `POSTED`** của loại hàng (`VTCH-AC-03.10`): `trackByLot`, `trackBySeason`, và `companyWarehouseType` khi đã có kho. Đổi `allowNegativeStock`, `allowNegativeByLot`, `allowNegativeBySeason`, `trackExpiry`, `expiryWarningDays`, khuôn số, ngày năm tài chính lúc nào cũng được, chỉ tác động việc về sau.
- **Xuất âm kho** chỉ được khi **mọi** công tắc áp cho bộ chiều của dòng đều bật: `allowNegativeStock`; thêm `allowNegativeByLot` khi `trackByLot`; thêm `allowNegativeBySeason` khi `trackBySeason` (`KHO-AC-02.4a/02.4b`).

## 1. Hình dạng cấu hình — `data` của §2 và §3

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `itemKind` | string | Luôn `MATERIAL` ở card này |
| `companyWarehouseType` | string | `PHYSICAL` \| `VIRTUAL` — kiểu kho công ty |
| `groupWarehouseType`, `householdWarehouseType` | string | Luôn `VIRTUAL` (`VTCH-BR-04`); chỉ đọc |
| `warehouseCodeMode` | string | `AUTO` \| `MANUAL` |
| `warehouseCodePrefix` | string \| null | ≤ 10; bắt buộc khi `AUTO` |
| `warehouseCodeSeparator` | string | `-` \| `/` \| `.` \| `` (rỗng = không dùng) |
| `warehouseCodeDigits` | int | 1–10 |
| `warehouseCodeMaxLength` | int | 5–50 |
| `warehouseCodePreview` | string \| null | Xem trước, chỉ khi `AUTO` |
| `fiscalYearStartMonth`, `fiscalYearStartDay` | int | Ngày bắt đầu năm tài chính (mặc định 1/1) |
| `allowNegativeStock` | bool | Cho phép xuất âm tồn kho (chung) |
| `trackByLot` | bool | Quản lý theo lô hàng — bật thì **bắt buộc số lô** |
| `allowNegativeByLot` | bool | Xuất âm theo lô |
| `trackExpiry` | bool | Quản lý hạn sử dụng |
| `expiryWarningDays` | int \| null | Số ngày cảnh báo sắp hết hạn; **bắt buộc > 0 khi `trackExpiry`**, ngược lại `null` |
| `trackBySeason` | bool | Theo dõi kho theo mùa vụ — bật thì dòng nhập/xuất/kiểm kê/tồn đầu kỳ có **mùa vụ bắt buộc** (`P3-Q32`) |
| `allowNegativeBySeason` | bool | Xuất âm theo mùa vụ |
| `numbering` | object | §1.1 |
| `lockedSwitches` | string[] | Tên công tắc đang bị khoá (`trackByLot`, `trackBySeason`, `companyWarehouseType`); rỗng khi chưa có chứng từ ghi sổ |
| `version` | string | Token đồng thời (`"0"` khi chưa có dòng) |
| `updatedAt`, `updatedBy` | | Như [`catalog.md`](catalog.md) §0; `null` khi chưa có dòng |

### 1.1 `numbering`

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `resetEnabled` | bool | Reset số thứ tự |
| `resetPeriod` | string \| null | `MONTH` \| `YEAR`; bắt buộc khi `resetEnabled`, ngược lại `null` |
| `cycleSeparator` | string \| null | Dấu phân cách chu kỳ (cùng bốn giá trị dấu phân cách); chỉ khi `resetEnabled` |
| `yearFormat` | string \| null | `yyyy` \| `yy`; chỉ khi `resetEnabled` |
| `separator` | string | Dấu phân cách giữa tiền tố và số |
| `digits` | int | 1–10 |
| `maxLength` | int | 5–50 — độ dài tối đa của **mã đã in** |
| `items[]` | object[] | Đúng 4 dòng, thứ tự `RECEIPT`, `ISSUE`, `TRANSFER`, `STOCKTAKE`: `{ docType, displayName, prefix, preview }`; `displayName` là chữ người dùng đặt hoặc `null` — **BE không giữ câu hiển thị mặc định** (luật R8), FE dịch nhãn của `docType` khi `null`; `prefix` ≤ 10, không trống, **không trùng giữa các loại** (so không phân biệt hoa thường) |

## 2. `GET /api/v1/nong-nghiep/material-warehouse-config`

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-warehouse-config.read`

`data` là §1. Không lỗi nghiệp vụ riêng. Lỗi dùng chung: `CORE.AUTH.*`.

## 3. `PUT /api/v1/nong-nghiep/material-warehouse-config` — Lưu cấu hình

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-warehouse-config.update`

Thân là các field ghi được của §1 (không `groupWarehouseType`, `householdWarehouseType`, `*Preview`, `lockedSwitches`, `updatedAt/By`) kèm `version`; `numbering.items[]` chỉ `{ docType, prefix, displayName }`. **200** `data: null` — FE đọc lại §2 để lấy `version` mới (token đồng thời do `xmin` sinh sau khi lưu xong).

```json
{
  "companyWarehouseType": "PHYSICAL",
  "warehouseCodeMode": "AUTO", "warehouseCodePrefix": "KHO", "warehouseCodeSeparator": "-", "warehouseCodeDigits": 3, "warehouseCodeMaxLength": 20,
  "fiscalYearStartMonth": 1, "fiscalYearStartDay": 1,
  "allowNegativeStock": false, "trackByLot": true, "allowNegativeByLot": false,
  "trackExpiry": true, "expiryWarningDays": 30,
  "trackBySeason": false, "allowNegativeBySeason": false,
  "numbering": {
    "resetEnabled": true, "resetPeriod": "MONTH", "cycleSeparator": "", "yearFormat": "yyyy", "separator": "", "digits": 3, "maxLength": 20,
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

| Khoá `fieldErrors` | `code` | Khi nào |
| --- | --- | --- |
| mọi khoá bắt buộc | `CORE.VALIDATION.REQUIRED` · `…MAX_LENGTH` · `…FORMAT` | Vắng; quá dài; ngoài miền giá trị (kiểu kho, dấu phân cách, `resetPeriod`, `yearFormat`, `digits`, `maxLength` ngoài khoảng) |
| `ExpiryWarningDays` | `NONGNGHIEP.WAREHOUSE_CONFIG.EXPIRY_WARNING_INVALID` | `trackExpiry` bật mà số ngày không phải số nguyên dương (`VTCH-AC-03.3/03.4`) |
| `Numbering.Items[n].Prefix` | `NONGNGHIEP.WAREHOUSE_CONFIG.PREFIX_DUPLICATE` | Hai loại phiếu cùng tiền tố (`VTCH-AC-02.9`); `messageParams.DocType` |
| `Numbering.MaxLength` | `NONGNGHIEP.WAREHOUSE_CONFIG.NUMBERING_TOO_LONG` | Độ dài mã dự kiến lớn hơn độ dài tối đa (`VTCH-AC-02.8`); `messageParams.DocType`, `Length`, `MaxLength` |

Lỗi ngoài `fieldErrors`:

| Mã | `ErrorType` | HTTP | Khi nào |
| --- | --- | --- | --- |
| `NONGNGHIEP.WAREHOUSE_CONFIG.IN_USE` | BusinessRule | 422 | Đổi công tắc đang khoá (`messageParams.Switch`) khi loại hàng đã có chứng từ `POSTED` (`VTCH-AC-03.10`, `VTCH-TB-01`) |
| `CORE.CONCURRENCY.CONFLICT` | Conflict | 409 | `version` lệch |

## 4. `GET /api/v1/nong-nghiep/material-warehouse-config/preview` — Xem trước một khuôn mã

**Status:** DRAFT
**Quyền:** `nong-nghiep.material-warehouse-config.read`

Hàm thuần, không đọc, không tiêu số. Tham số: `prefix`, `separator`, `digits`, `resetEnabled`, `resetPeriod`, `cycleSeparator`, `yearFormat`. **200** `data: { "preview": "PNK112026001" }`. Tham số sai là `400` `CORE.VALIDATION.FAILED` như §3. FE gọi khi người dùng rời ô; có thể tự dựng tại chỗ vì công thức nêu ở ADR-0180 quyết định 4.3: mã in = các đoạn [`prefix`, **kỳ** khi `resetEnabled`, số thứ tự đệm 0 tới `digits`] nối bằng `separator`; kỳ = `MM` + `cycleSeparator` + năm theo `yearFormat` khi reset tháng, chỉ năm khi reset năm. `separator` rỗng và `cycleSeparator` rỗng cho `PNK112026001`.
