---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Sản phẩm nông nghiệp (module `nong-nghiep`)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (viết trước mã, lượt Danh mục nuôi trồng, 2026-11-28). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3).
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Mã sản phẩm nông nghiệp (đọc mã 2026-11-28): `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/AgriProductsController.cs`, chuỗi `private const string AgriProductsRoute = NongNghiepRoutes.V1 + "/agri-products";`; thêm nhiều dòng trọn hoặc không — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/AgriProducts/AgriProductCommands.cs`, chuỗi `var prefix = $"Items[{i}]";`; mã lặp trong yêu cầu — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Common/CatalogErrors.cs`, chuỗi `"NONGNGHIEP.CATALOG.CODE_REPEATED"`; thư viện 15 sản phẩm — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/ReferenceData/Library/agri-products.json`, chuỗi `"key": "agri-product.tt00070-01"`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/AgriProductEndpointsTests.cs`, chuỗi `Copying_AProduct_WhenSpeciesAndGroupAreMissing_AddsThreeRecordsPointingAtEachOther_SPN_AC_08_1`. Test project module xanh trên PostgreSQL thật (2026-11-28) | Người dùng áp script `database/scripts/modules/nong-nghiep/0003__nong-nghiep__them-bang-danh-muc-nuoi-trong.sql` (**chưa áp**), gọi thử thật, rồi lật `Status:` |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/san-pham-nong-nghiep/business-rules.md`](../../../spec/nong-nghiep/san-pham-nong-nghiep/business-rules.md). Màn: [`../../Design/Screens/45-nong-nghiep-danh-muc-nuoi-trong.md`](../../Design/Screens/45-nong-nghiep-danh-muc-nuoi-trong.md).

**Card này chỉ nêu phần khác khuôn.** CRUD, xuất, nhập, hình dạng chung, mã lỗi chung: [`catalog.md`](catalog.md). Thư viện mẫu: [`library.md`](library.md). Đường dẫn `/api/v1/nong-nghiep/agri-products`, quyền `nong-nghiep.agri-products.{read,create,update,delete,import,export,add-from-system}`. Sản phẩm thuộc **một loài** ([`crop-species.md`](crop-species.md)); **nhóm và lĩnh vực là của loài đó, không lưu riêng** (SPN-BR-01) — response đọc ghép ra.

## 1. Field riêng

| Field | Kiểu | Bắt buộc ở `PUT` / mỗi dòng của `POST` | Ghi chú |
| --- | --- | :---: | --- |
| `cropSpeciesId` | string (uuid) | ✔ | Loài của sản phẩm. Phải là loài **chưa xoá**; ở `POST`, và ở `PUT` khi **đổi** loài (SPN-BR-04: được phép đổi), loài còn phải *Hoạt động*. `PUT` giữ nguyên loài đang gắn thì loài *Ngừng hoạt động* vẫn được. Ở `POST` đứng ở **gốc thân**, dùng chung cho mọi dòng |
| `unit` | string | ✔ | Đơn vị tính: `kg`·`ta`·`tan`·`yen` (SPN-BR-02), không quy đổi |

### Field chỉ có ở response (đọc ghép lúc truy vấn)

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `cropSpeciesCode`, `cropSpeciesName` | string | Mã và tên **hiện hành** của loài |
| `cropSpeciesIsActive` | boolean | Loài còn *Hoạt động* |
| `cropGroupId`, `cropGroupCode`, `cropGroupName` | string | Nhóm của loài |
| `cropGroupIsActive` | boolean | |
| `field` | string | Lĩnh vực của nhóm — hiện luôn `CROP` |

Ví dụ một phần tử `items` / `data`:

```json
{
  "id": "0193a4d0-1c2d-7e40-8a11-6f2e3d4c5b03",
  "code": "TT00070-01",
  "name": "Tía tô tươi",
  "unit": "kg",
  "cropSpeciesId": "0193a4d0-1c2c-7e40-8a11-6f2e3d4c5b02",
  "cropSpeciesCode": "00221",
  "cropSpeciesName": "Tía tô",
  "cropSpeciesIsActive": true,
  "cropGroupId": "0193a4d0-1c2b-7e40-8a11-6f2e3d4c5b01",
  "cropGroupCode": "TT01.02",
  "cropGroupName": "Cây rau",
  "cropGroupIsActive": true,
  "field": "CROP",
  "isActive": true,
  "source": "INHERITED",
  "libraryKey": "agri-product.tt00070-01",
  "createdAt": "2026-11-28T08:20:11+00:00",
  "createdBy": "quantri",
  "updatedAt": "2026-11-28T08:20:11+00:00",
  "updatedBy": "quantri",
  "version": "51027"
}
```

Ví dụ là phác thảo, chưa phải response thật. Ở ví dụ này `unit` là mã `kg` — nhãn FE `kg`.

## 2. Danh sách — phần riêng

- `sortBy` allowlist: chung + `unit`, `cropSpeciesName`, `cropGroupName`.
- Bộ lọc riêng: `cropGroupId` (uuid) — sản phẩm của các loài thuộc nhóm đó; `cropSpeciesId` (uuid) — sản phẩm của loài đó. Hai bộ lọc giao nhau và giao với `searchText`; uuid không có bản ghi: danh sách rỗng.

## 3. `POST /api/v1/nong-nghiep/agri-products` — **nhiều dòng một lần**

Khác khuôn [`catalog.md`](catalog.md) §3: một lần Lưu thêm **nhiều sản phẩm của cùng một loài** (SPN-BR-03). **Trọn hoặc không: một dòng sai thì KHÔNG lưu dòng nào.**

```json
{
  "cropSpeciesId": "0193a4d0-1c2c-7e40-8a11-6f2e3d4c5b02",
  "items": [
    { "code": "ZZ-001", "name": "Tía tô tươi", "unit": "kg", "isActive": true },
    { "code": "ZZ-002", "name": "Tía tô khô", "unit": "kg" }
  ]
}
```

| Field | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `cropSpeciesId` | ✔ | §1 |
| `items` | ✔ | **1–50 dòng** (SPN-BR-03: bắt buộc ≥ 1). Mỗi dòng `code` ✔ · `name` ✔ · `unit` ✔ · `isActive` (mặc định `true`); `code`, `name` theo [`catalog.md`](catalog.md) §3 |

**Response 201** — `data` là `{ "ids": [ … ] }`, đúng thứ tự `items`; header `Location` trỏ danh sách `/api/v1/nong-nghiep/agri-products`:

```json
{ "success": true, "data": { "ids": ["0193a4d0-1c2d-7e40-8a11-6f2e3d4c5b03", "0193a4d0-1c2d-7e40-8a11-6f2e3d4c5b04"] }, "error": null, "traceId": "8e4a2c6d0b1f4e73a5c9d1b3f7e2a4c6" }
```

**Lỗi** — `CORE.VALIDATION.FAILED` (400), mọi lỗi dưới khoá của đúng dòng, `i` là chỉ số từ 0:

| Khoá `fieldErrors` | `code` | `messageParams` | Khi nào |
| --- | --- | --- | --- |
| `CropSpeciesId` | `CORE.VALIDATION.REQUIRED` · `NONGNGHIEP.AGRI_PRODUCT.CROP_SPECIES_NOT_FOUND` · `NONGNGHIEP.AGRI_PRODUCT.CROP_SPECIES_INACTIVE` | — | Như §4 |
| `Items` | `CORE.VALIDATION.REQUIRED` · `CORE.VALIDATION.MAX_ITEMS` (`MaxItems`: `"50"`) | | Vắng hay rỗng · quá 50 dòng |
| `Items[i]` | `CORE.VALIDATION.REQUIRED` | — | Dòng thứ `i` là `null` |
| `Items[i].Code` | `CORE.VALIDATION.REQUIRED` · `CORE.VALIDATION.MAX_LENGTH` (`MaxLength`: `"50"`) | | |
| `Items[i].Code` | `NONGNGHIEP.CATALOG.CODE_TAKEN` | `Code` | Mã trùng một bản chưa xoá của đơn vị (không phân biệt hoa thường) |
| `Items[i].Code` | `NONGNGHIEP.CATALOG.CODE_REPEATED` | `Code` | Mã **lặp trong cùng yêu cầu** (kể cả khác hoa thường) — gắn vào dòng **đứng sau** |
| `Items[i].Name` | `CORE.VALIDATION.REQUIRED` · `CORE.VALIDATION.MAX_LENGTH` (`MaxLength`: `"200"`) | | |
| `Items[i].Unit` | `CORE.VALIDATION.REQUIRED` · `CORE.VALIDATION.FORMAT` | — | Trống · ngoài miền |

`PUT …/{id}` và nhập tệp dùng **một dòng**, không có `items`: `PUT` thân `{ cropSpeciesId, code, name, unit, isActive, version }`, lỗi `CropSpeciesId`, `Code`, `Name`, `Unit` như bảng trên bỏ tiền tố `Items[i].`.

## 4. Lỗi riêng của loài cha

| Mã | Khi nào |
| --- | --- |
| `NONGNGHIEP.AGRI_PRODUCT.CROP_SPECIES_NOT_FOUND` | Không có loài đó trong đơn vị, hay đã xoá |
| `NONGNGHIEP.AGRI_PRODUCT.CROP_SPECIES_INACTIVE` | Loài *Ngừng hoạt động* — chỉ khi thêm hoặc đổi loài |

Cả hai đi trong `fieldErrors["CropSpeciesId"]` của `CORE.VALIDATION.FAILED`.

## 5. Xoá

Nơi dùng hôm nay: **nhóm sản xuất** có sản phẩm này làm *Sản phẩm chính* ([`production-groups.md`](production-groups.md)). `NONGNGHIEP.AGRI_PRODUCT.IN_USE` (422) khi còn nhóm sản xuất chưa xoá trỏ tới; `messageParams`: `Name`, `ProductionGroupCount` — chuỗi, luôn có mặt, kể cả `"0"`. Kế hoạch thu mua, phiếu thu mua, phiếu kho nông sản (Pha 3–5) thêm `…Count` khi có bảng.

## 6. Xuất

Tiền tố tệp `san-pham-nong-nghiep`. Cột: `code` Mã sản phẩm nông nghiệp · `name` Tên sản phẩm · `unit` Đơn vị tính · `cropSpecies` Loài nuôi trồng (tên) · `cropGroup` Nhóm nuôi trồng (tên) · `field` Lĩnh vực · `source` Nguồn dữ liệu · `isActive` Trạng thái. Quyền `nong-nghiep.agri-products.export`.

## 7. Nhập

Tiền tố `san-pham-nong-nghiep`, loại việc `nong-nghiep.agri-products.import`. Cột, theo thứ tự (khoá → bắt buộc): `cropSpeciesCode` ✔ (**mã** loài; lỗi `…CROP_SPECIES_NOT_FOUND` / `_INACTIVE` ở dòng) · `code` ✔ · `name` ✔ · `unit` ✔. Nhóm suy từ loài nên không có cột. Mỗi dòng một sản phẩm. Khoá trùng: `code`.

## 8. Thư viện mẫu

[`library.md`](library.md) với `<tài-nguyên>` = `agri-products`. `fields` mỗi dòng: `unit`, `cropSpeciesKey`, `cropSpeciesName`, `cropGroupKey`, `cropGroupName` (nhóm suy qua loài mẫu). Bộ lọc riêng của hộp: **`cropGroupKey`**, **`cropSpeciesKey`** (so đúng chữ). **Bản cha là loài, rồi nhóm:** sao `Tía tô tươi` khi chưa có loài `Tía tô` và nhóm `Cây rau` thì thêm cả ba trong một giao dịch (`SPN-AC-08.1`); chọn hai sản phẩm cùng loài thì loài và nhóm chỉ sao một lần (`SPN-AC-08.4`). Thư viện có 15 sản phẩm.
