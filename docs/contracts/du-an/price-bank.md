---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Ngân hàng giá (module `nong-nghiep`)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (viết trước mã, lượt Danh mục dịch bệnh và Ngân hàng giá, 2026-11-28). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/PriceBankController.cs`, chuỗi `private const string PriceBankRoute = NongNghiepRoutes.V1 + "/price-bank";`; một truy vấn UNION năm danh mục vật tư — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/PriceBank/PriceMaterialRows.cs`, chuỗi `public static IQueryable<MaterialRow> All(NongNghiepDbContext db)`; nhập theo (nhóm, mã vật tư) — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/PriceBank/PriceBankImportDefinition.cs`, chuỗi `internal sealed class PriceBankImportDefinition(`; script bảng — `database/scripts/modules/nong-nghiep/0005__nong-nghiep__them-bang-danh-muc-dich-benh-va-ngan-hang-gia.sql`, chuỗi `CREATE TABLE nong_nghiep.price_bank_item (`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/PriceBankEndpointsTests.cs`, chuỗi `Create_ForEachOfTheFiveGroups_ReadsBackWithTheMaterialsOwnCodeNameClassUnitAndSupplier_NHG_AC_01_1`; IN_USE của năm danh mục vật tư — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/DiseaseAndPriceWiringTests.cs`, chuỗi `AMaterialWithAPrice_CannotBeDeleted_AndCarriesPriceCount_UntilThePriceIsDeleted`. **824 test của project module xanh** trên PostgreSQL thật qua Docker (2026-11-28; ArchTests 829 ca xanh). Chưa gọi thử trên database dev | Người dùng áp script `database/scripts/modules/nong-nghiep/0005__nong-nghiep__them-bang-danh-muc-dich-benh-va-ngan-hang-gia.sql` (**chưa áp**), gọi thử thật, rồi lật `Status:` |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/ngan-hang-gia/business-rules.md`](../../../spec/nong-nghiep/ngan-hang-gia/business-rules.md). Màn: [`../../Design/Screens/48-nong-nghiep-ngan-hang-gia.md`](../../Design/Screens/48-nong-nghiep-ngan-hang-gia.md).

**Card này KHÔNG theo khuôn danh mục** của [`catalog.md`](catalog.md): dòng giá không có `code`, `name`, `source`, `libraryKey` (mã và tên là của **vật tư**), không *Thêm từ hệ thống*, không "đang được dùng" (xoá dòng giá chỉ là xoá mềm). Dùng chung với khuôn: envelope, tham số phân trang (`page`, `pageSize`, `sortDescending`), `searchText` (khớp một phần mã **hoặc** tên vật tư, không phân biệt hoa thường và dấu, tối đa 100 ký tự), `isActive`, cột kiểm toán và `version` ([`catalog.md`](catalog.md) §0, §1), khuôn xuất ([`../exports.md`](../exports.md) §1) và nhập ([`../exports.md`](../exports.md) §2). Đường dẫn `/api/v1/nong-nghiep/price-bank`, quyền `nong-nghiep.price-bank.{read,create,update,delete,import,export}` (không `add-from-system`), tiền tố mã lỗi `PRICE_BANK`.

**Phạm vi bản đầu:** chỉ thẻ **Nguyên vật liệu**. Thẻ *Nhân công* **chưa làm** (NHG-BR-06, P1-Q19) — không endpoint, không field. Không lịch sử giá.

## 0. Hình dạng một dòng giá

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | string (uuid) | |
| `materialGroup` | string | Nhóm vật tư (NHG-BR-01), 5 mã: `CROP_VARIETY` Giống cây trồng · `PESTICIDE` Thuốc bảo vệ thực vật · `FERTILIZER` Phân bón · `ACTIVE_INGREDIENT` Hoạt chất / thành phần · `EQUIPMENT` Thiết bị – dụng cụ. Nhận cả nhãn tiếng Việt (không phân biệt hoa thường và dấu). Các nhóm vật nuôi, thuỷ sản **không** có (P1-Q05). **Không đổi sau khi tạo** |
| `materialId` | string (uuid) | Id vật tư theo nhóm. **Không đổi sau khi tạo.** Đa hình, không khoá ngoại ở database |
| `materialCode`, `materialName` | string | Mã và tên **hiện hành** của vật tư (đọc ghép) |
| `materialClass` | string \| null | Phân loại của vật tư (mã): thuốc — 13 mã, phân bón — 5 mã, hoạt chất — phân loại vật tư của nó (có thể `null`), thiết bị — `EQUIPMENT_TOOL`; **giống: `null`** |
| `materialIsActive` | boolean | Vật tư còn *Hoạt động* (NHG-AC-03.5 — FE hiện tag "Vật tư đã ngừng") |
| `unit` | string \| null | Đơn vị tính **của vật tư** (mã); hoạt chất không có đơn vị tính nên `null` |
| `supplierId`, `supplierCode`, `supplierName` | string \| null | Doanh nghiệp vật tư đầu vào **của vật tư** (chỉ thuốc, phân bón); giống, hoạt chất, thiết bị: `null` (FE hiện `—`, NHG-BR-07) |
| `unitPrice` | number | Đơn giá (VND), số nguyên `0..1000000000000` (NHG-BR-03) |
| `note` | string \| null | Tối đa 500 ký tự |
| `isActive` | boolean | Dòng giá *Hoạt động* (NHG-AC-03.3) — khác với `materialIsActive` |
| `createdAt`, `updatedAt`, `createdBy`, `updatedBy` | | Như [`catalog.md`](catalog.md) §0 |
| `version` | string | Token đồng thời, gửi lại nguyên chuỗi ở `PUT` |

Ví dụ (phác thảo, chưa phải response thật):

```json
{
  "id": "0193a4d0-1c50-7e40-8a11-6f2e3d4c5b21",
  "materialGroup": "FERTILIZER",
  "materialId": "0193a4d0-1c3f-7e40-8a11-6f2e3d4c5b0a",
  "materialCode": "PB-001",
  "materialName": "Phân hữu cơ vi sinh A",
  "materialClass": "MICROBIAL",
  "materialIsActive": true,
  "unit": "kg",
  "supplierId": "0193a4d0-1c31-7e40-8a11-6f2e3d4c5b08",
  "supplierCode": "DN-001",
  "supplierName": "Công ty X",
  "unitPrice": 12000,
  "note": null,
  "isActive": true,
  "createdAt": "2026-11-28T08:20:11+00:00",
  "createdBy": "quantri",
  "updatedAt": "2026-11-28T08:20:11+00:00",
  "updatedBy": "quantri",
  "version": "51027"
}
```

## 1. `GET /api/v1/nong-nghiep/price-bank`

**Status:** DRAFT · **Quyền:** `nong-nghiep.price-bank.read`

Danh sách dòng giá của đơn vị, phân trang. Tham số: `page` · `pageSize` · `sortDescending` như [`catalog.md`](catalog.md) §1; `sortBy` allowlist **riêng**: `code` (mặc định, mã vật tư), `name`, `materialGroup`, `materialClass`, `unit`, `unitPrice`, `isActive` (so đúng chữ, ngoài allowlist là 400; tiêu chí phụ `id`); `searchText`; `isActive`; bộ lọc riêng `materialGroup` (mã, so đúng chữ — ngoài 5 mã là `CORE.VALIDATION.FORMAT` ở khoá `MaterialGroup`), `materialClass` (mã trong 13 + 5 + `EQUIPMENT_TOOL`, khoá `MaterialClass`). Các bộ lọc **giao** với nhau. **Không** có `source`.

Response 200: `data.items[]` mỗi phần tử là một dòng §0; `page`, `pageSize`, `totalCount`.

Lỗi: `CORE.VALIDATION.FAILED` · `CORE.AUTH.NOT_AUTHENTICATED` · `CORE.AUTH.FORBIDDEN` (thiếu `read`) — như [`catalog.md`](catalog.md) §1.

## 2. `GET /api/v1/nong-nghiep/price-bank/{id}`

**Status:** DRAFT · **Quyền:** `nong-nghiep.price-bank.read`. `data` là một dòng §0. Lỗi riêng: `NONGNGHIEP.PRICE_BANK.NOT_FOUND` (404).

## 3. `POST /api/v1/nong-nghiep/price-bank`

**Status:** DRAFT · **Quyền:** `nong-nghiep.price-bank.create`

Thân: `materialGroup` ✔ · `materialId` ✔ · `unitPrice` ✔ (số; mặc định FE `0`) · `note` · `isActive` (vắng là `true`). Response 201 `{ "data": { "id": … } }` kèm `Location`.

| Khoá `fieldErrors` | `code` | `messageParams` | Khi nào |
| --- | --- | --- | --- |
| `MaterialGroup` | `CORE.VALIDATION.REQUIRED` · `CORE.VALIDATION.FORMAT` | — | Trống · ngoài 5 nhóm |
| `MaterialId` | `CORE.VALIDATION.REQUIRED` | — | Vắng, `null`, hay `00000000-…` |
| `MaterialId` | `NONGNGHIEP.PRICE_BANK.MATERIAL_NOT_FOUND` | — | Không có vật tư đó trong nhóm đã chọn của đơn vị, hay đã xoá |
| `MaterialId` | `NONGNGHIEP.PRICE_BANK.MATERIAL_INACTIVE` | — | Vật tư *Ngừng hoạt động* — không thêm giá **mới** cho nó (NHG-AC-03.5) |
| `MaterialId` | `NONGNGHIEP.PRICE_BANK.MATERIAL_PRICED` | — | Vật tư đã có một dòng giá chưa xoá (NHG-BR-02, `CH-TB-12`) |
| `UnitPrice` | `CORE.VALIDATION.FORMAT` | — | Âm, có phần lẻ (`1500.5`), hay quá `1000000000000` (`CH-TB-07`) |
| `Note` | `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: `"500"` | |

`unitPrice` vắng hay không phải số là `CORE.VALIDATION.FAILED` **không** kèm `fieldErrors` (thân không đọc được) — FE luôn gửi số. Mã chung: `CORE.AUTH.*`, `CORE.VALIDATION.FAILED` như [`catalog.md`](catalog.md) §3.

## 4. `PUT /api/v1/nong-nghiep/price-bank/{id}`

**Status:** DRAFT · **Quyền:** `nong-nghiep.price-bank.update`

Thân: `unitPrice` ✔ · `note` · `isActive` (vắng là `true`) · `version` ✔. **Chỉ ba ô này sửa được** (NHG-AC-03.2): `materialGroup`, `materialId` nếu có trong thân bị **bỏ qua** (nhóm và vật tư không đổi). Sửa đè đơn giá, **không lưu giá cũ** (NHG-AC-03.1). Dòng giá của vật tư đã ngừng vẫn sửa được. Lỗi: `UnitPrice` · `Note` như §3; `NONGNGHIEP.PRICE_BANK.NOT_FOUND` (404); `CORE.CONCURRENCY.CONFLICT` (409) khi `version` vắng, không đọc được hay lệch. Response 200 `data: null`.

## 5. `DELETE /api/v1/nong-nghiep/price-bank/{id}`

**Status:** DRAFT · **Quyền:** `nong-nghiep.price-bank.delete`

Xoá **mềm** dòng giá; vật tư vẫn còn ở danh mục của nó (NHG-AC-03.4). Không có `IN_USE`. Lỗi riêng: `NONGNGHIEP.PRICE_BANK.NOT_FOUND`.

## 6. Xuất — `GET /api/v1/nong-nghiep/price-bank/export`

**Status:** DRAFT · **Quyền:** `nong-nghiep.price-bank.export`. Tham số lọc/sắp xếp như §1 (trừ `page`, `pageSize`), `format`, `columns`. Tiền tố tệp `ngan-hang-gia`. Cột: `code` Mã nguyên vật liệu · `name` Tên nguyên vật liệu · `materialGroup` Nhóm nguyên vật liệu (nhãn) · `materialClass` Phân loại nguyên vật liệu (nhãn) · `unit` Đơn vị tính (nhãn) · `unitPrice` Đơn giá (VND) · `isActive` Trạng thái. Đơn giá ghi **số nguyên không dấu phân cách** (`12000`). Tệp tiếng Việt như [`catalog.md`](catalog.md) §6.

## 7. Nhập — `POST …/import/template`, `POST …/import`

**Status:** DRAFT · **Quyền:** `nong-nghiep.price-bank.import` **và** `nong-nghiep.price-bank.create`. Loại việc `nong-nghiep.price-bank.import`, tiền tố `ngan-hang-gia`. Cột, theo thứ tự (khoá → bắt buộc): `materialGroup` ✔ (mã hay nhãn) · `materialCode` ✔ (**mã** vật tư trong nhóm) · `unitPrice` ✔ · `note`. Tên, phân loại, đơn vị tính, doanh nghiệp **không** là cột (NHG-AC-04.1). Lỗi dòng: nhóm ngoài miền — `CORE.VALIDATION.FORMAT` ở cột `materialGroup`; mã không thuộc nhóm hay không có — `NONGNGHIEP.PRICE_BANK.MATERIAL_NOT_FOUND` ở cột `materialCode`; vật tư ngừng — `MATERIAL_INACTIVE`; đơn giá không phải số nguyên không âm — lỗi ở cột `unitPrice`. **Khoá trùng:** (nhóm, mã vật tư) — vật tư đã có giá, hay đã đúng trước trong cùng tệp, là dòng lỗi `CORE.IMPORT.DUPLICATE_ROW`; giá cũ **không đổi** (NHG-AC-04.4).

## 8. Nối với các danh mục vật tư

Xoá một vật tư (giống, thuốc, phân bón, hoạt chất, thiết bị) khi còn dòng giá **chưa xoá** trỏ tới nó (kể cả dòng *Ngừng hoạt động*) trả `NONGNGHIEP.<TN>.IN_USE` với `messageParams.PriceCount` — card của từng tài nguyên: [`crop-varieties.md`](crop-varieties.md) §4, [`pesticides.md`](pesticides.md) §4, [`fertilizers.md`](fertilizers.md) §4, [`active-ingredients.md`](active-ingredients.md) §4, [`equipment.md`](equipment.md) §4. Vì vậy vật tư **không thể bị xoá** khi đang có giá, và đổi đơn vị tính, doanh nghiệp, tên của vật tư thì danh sách giá đọc theo hiện hành (NHG-BR-04).

## 9. Lệch so với spec / ghi chú cho FE

- **NHG-AC-03.5** ("vật tư bị xoá … dòng giá vẫn hiện") không xảy ra: vật tư đang có giá **bị chặn xoá** (§8) theo yêu cầu thi công của lượt này; chỉ vật tư *Ngừng hoạt động* còn dòng giá, FE hiện tag.
- Đơn giá ở tệp xuất là chuỗi số (cột xuất của Core là chữ), không phải ô số của bảng tính.
- Thẻ *Nhân công* chưa có.
