---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Nhóm sản xuất (module `nong-nghiep`)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (viết trước mã, lượt Tổ chức sản xuất, 2026-11-28; mã đã về cùng ngày). Card giữ `Status: DRAFT`: chưa endpoint nào được gọi thử ([`../README.md`](../README.md) §3).
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Controller — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/ProductionGroupsController.cs`, chuỗi `private const string ProductionGroupsRoute = NongNghiepRoutes.V1 + "/production-groups";`; lỗi và nơi dùng khi xoá — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/ProductionGroups/ProductionGroupSupport.cs`, chuỗi `"NONGNGHIEP.PRODUCTION_GROUP.IN_USE"`; số tính ra — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Common/OrganizationTotals.cs`, chuỗi `WeightedSum`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/ProductionGroupEndpointsTests.cs`, chuỗi `TheComputedNumbers_CountOnlyActiveHouseholdsAndActivePlots_AndWeightTheCapacityByArea_NSX_AC_03_x` (đọc mã 2026-11-28). Test của project module xanh trên PostgreSQL thật qua Docker | Người dùng áp script `database/scripts/modules/nong-nghiep/0006__nong-nghiep__them-bang-to-chuc-san-xuat.sql` (**chưa áp**) lên database dev, gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:`; hình dạng dưới đây không đổi. **Chưa gọi thử trên database dev** |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/nhom-san-xuat/business-rules.md`](../../../spec/nong-nghiep/nhom-san-xuat/business-rules.md). Màn: [`../../Design/Screens/49-nong-nghiep-nhom-san-xuat.md`](../../Design/Screens/49-nong-nghiep-nhom-san-xuat.md). Phạm vi theo nông hộ: [ADR-0179](../../adr/0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md).

Đường dẫn `/api/v1/nong-nghiep/production-groups`; quyền `nong-nghiep.production-groups.{read,create,update,delete}`. **Không** có xuất, nhập tệp, thư viện mẫu (P1-Q29). Nhóm sản xuất **không** theo khuôn danh mục ([`catalog.md`](catalog.md)): không `source`, không `libraryKey`; tìm, sắp xếp, `fieldErrors`, `version`, `CODE_TAKEN` dùng đúng quy ước của khuôn đó.

## 0. Hình dạng một nhóm — `items[]` của §1 và `data` của §2 (cùng shape)

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | string (uuid) | |
| `code`, `name` | string | Mã (khoá khi sửa — `NSX-BR-02`), tên |
| `field` | string | `CROP` — Trồng trọt (bản đầu chỉ giá trị này) |
| `standard` | string | Tiêu chuẩn — một trong 22 mã ở §6 |
| `cropSpeciesId`, `cropSpeciesCode`, `cropSpeciesName`, `cropSpeciesIsActive` | | Loài nuôi trồng — đọc ghép lúc truy vấn |
| `mainProductId`, `mainProductCode`, `mainProductName`, `mainProductIsActive` | | Sản phẩm nông nghiệp chính |
| `plantingAreaCode` | string \| null | Mã số vùng trồng |
| `isPublic` | boolean | `true` — *Công khai*, `false` — *Riêng tư*; **chỉ là nhãn** (`NSX-BR-03`) |
| `longitude`, `latitude` | number | Kinh độ [−180; 180], vĩ độ [−90; 90], nhập tay (`NSX-BR-11`) |
| `address` | object | Hình dạng ở [`administrative-units.md`](administrative-units.md) §3 (đọc) |
| `householdCount` | integer | **Tính khi đọc** — số nông hộ *Hoạt động* của nhóm (`NSX-BR-04`) |
| `totalAreaHa` | number | **Tính khi đọc** — tổng `areaHa` các vườn *Hoạt động* của các nông hộ *Hoạt động* của nhóm; `0` khi chưa có (`NSX-BR-05`) |
| `productionCapacity` | number \| null | **Tính khi đọc** — năng lực sản xuất, tấn/ha: trung bình **có trọng số diện tích** (`areaHa`) của các vườn *Hoạt động* (của nông hộ *Hoạt động*) **có nhập** năng lực, làm tròn 2 chữ số thập phân; `null` khi không vườn nào có — FE hiện *Đang cập nhật* (`NSX-BR-06`) |
| `isActive` | boolean | |
| `createdAt`, `updatedAt`, `createdBy`, `updatedBy`, `version` | | Như [`catalog.md`](catalog.md) §0 |

**Hình ảnh chưa có ở lượt này** — chưa lưu tệp (`P1-Q36`, khối tệp qua `IFileStorage` là lượt sau). Vì vậy `Hình ảnh` **chưa bắt buộc** ở `POST`/`PUT` (lệch `NSX-BR-11`, `NSX-AC-02.7c`); thêm field ảnh vào card này khi có.

Ví dụ một phần tử `items` / `data`:

```json
{
  "id": "0193a4d0-3e4d-7a60-8c33-8b4a5f6e7d03",
  "code": "NSX-PL06",
  "name": "Nhóm SX Rau tía tô",
  "field": "CROP",
  "standard": "VIETGAP",
  "cropSpeciesId": "0193a4d0-1c2b-7e40-8a11-6f2e3d4c5b01",
  "cropSpeciesCode": "LCT-TIATO",
  "cropSpeciesName": "Tía tô",
  "cropSpeciesIsActive": true,
  "mainProductId": "0193a4d0-2d3c-7f51-9b22-7a3f4e5d6c02",
  "mainProductCode": "SP-TIATO",
  "mainProductName": "Tía tô tươi",
  "mainProductIsActive": true,
  "plantingAreaCode": null,
  "isPublic": true,
  "longitude": 106.1,
  "latitude": 11.3,
  "address": { "provinceCode": "80", "provinceName": "Tỉnh Tây Ninh", "wardCode": "28165", "wardName": "Xã Phước Lý", "detail": "Ấp Trong", "inCatalog": true },
  "householdCount": 5,
  "totalAreaHa": 5.7,
  "productionCapacity": 15,
  "isActive": true,
  "createdAt": "2026-11-28T08:20:11+00:00",
  "createdBy": "quantri",
  "updatedAt": "2026-11-28T08:20:11+00:00",
  "updatedBy": "quantri",
  "version": "51027"
}
```

Ví dụ là phác thảo, chưa phải response thật.

---

## 1. `GET /api/v1/nong-nghiep/production-groups`

**Status:** DRAFT
**Quyền:** `nong-nghiep.production-groups.read`

Danh sách nhóm của đơn vị, phân trang theo khuôn chung ([`../README.md`](../README.md) §8). Tài khoản **liên kết nông hộ** chỉ thấy **nhóm của nông hộ mình** (`NSX-AC-05.1`); hộ đã bị *Loại bỏ khỏi nhóm* thì danh sách rỗng.

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `page` · `pageSize` · `sortDescending` | `1` · `20` · `false` | Theo [`../README.md`](../README.md) §8 |
| `sortBy` | `code` | Allowlist: `code`, `name`, `standard`, `cropSpeciesName`, `isPublic`, `isActive`. Ngoài allowlist là 400. Tiêu chí phụ `id` |
| `searchText` | — | Khớp một phần trên `code`, `name` **hoặc** địa chỉ (chi tiết, xã, tỉnh), không phân biệt hoa thường và dấu (`NSX-AC-01.2/01.3`). Tối đa 100 ký tự |
| `cropSpeciesId` · `standard` · `provinceCode` · `isPublic` · `isActive` | — | Bộ lọc riêng, **giao** với nhau. `standard` so đúng mã ở §6; `provinceCode` là mã tỉnh |

`data` = `{ items, page, pageSize, totalCount }`. Lỗi: `CORE.VALIDATION.FAILED` (tham số sai kiểu hay ngoài allowlist, khoá `fieldErrors` PascalCase: `Page`, `PageSize`, `SortBy`, `SearchText`, `Standard`…), `CORE.AUTH.NOT_AUTHENTICATED`, `CORE.AUTH.FORBIDDEN`.

**Số tính ra của tài khoản liên kết nông hộ** chỉ cộng bản ghi **của hộ đó** (bộ lọc `HouseholdScope` áp cho nông hộ, vườn khi đọc): hộ thấy `householdCount = 1` và diện tích, năng lực của riêng mình, không phải của cả nhóm. Muốn số của cả nhóm cho người dùng này là quyết định của kiến trúc sư (ADR-0179, mục *Dấu hiệu quyết định bắt đầu sai*).

## 2. `GET /api/v1/nong-nghiep/production-groups/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.production-groups.read`

`data` là **một phần tử `items` của §1, cùng shape** — nạp trang chi tiết (thẻ số + khối thông tin) và form Sửa. Lỗi: `NONGNGHIEP.PRODUCTION_GROUP.NOT_FOUND` (`NotFound`, 404) — không có, đã xoá, của đơn vị khác **hay ngoài phạm vi nông hộ** (`CH-TB-11`, `NSX-AC-05.3`); `CORE.ROUTE.NOT_FOUND` khi `{id}` không phải uuid.

Ba tab của trang chi tiết **không** có endpoint gộp: Nông hộ — [`households.md`](households.md) với `productionGroupId`; Ban quản lý — [`management-boards.md`](management-boards.md); Vườn — [`gardens.md`](gardens.md) với `productionGroupId`.

## 3. `POST /api/v1/nong-nghiep/production-groups`

**Status:** DRAFT
**Quyền:** `nong-nghiep.production-groups.create`

```json
{
  "code": "NSX-PL20",
  "name": "Nhóm SX Rau mầm",
  "field": "CROP",
  "standard": "VIETGAP",
  "cropSpeciesId": "0193a4d0-1c2b-7e40-8a11-6f2e3d4c5b01",
  "mainProductId": "0193a4d0-2d3c-7f51-9b22-7a3f4e5d6c02",
  "plantingAreaCode": null,
  "isPublic": true,
  "longitude": 106.1,
  "latitude": 11.3,
  "provinceCode": "80",
  "wardCode": "28165",
  "addressDetail": "Ấp Trong",
  "isActive": true
}
```

| Field | Bắt buộc | Ghi chú |
| --- | :---: | --- |
| `code` | ✔ | ≤ 50, duy nhất trong đơn vị **không phân biệt hoa thường** — như [`catalog.md`](catalog.md) §3 |
| `name` | ✔ | ≤ 200, được trùng |
| `field` | ✔ | `CROP` |
| `standard` | ✔ | Một trong 22 mã ở §6 |
| `cropSpeciesId` | ✔ | Loài **có**, *Hoạt động* (`NSX-AC-02.4`) |
| `mainProductId` | ✔ | Sản phẩm **có**, *Hoạt động*, **thuộc loài đã chọn** (`NSX-BR-01`, `NSX-AC-02.7`) |
| `plantingAreaCode` | | ≤ 50, không kiểm dạng; rỗng lưu `null` (`NSX-BR-07`) |
| `isPublic` | | Mặc định `true` |
| `longitude`, `latitude` | ✔ | Số trong [−180; 180] / [−90; 90] |
| `provinceCode`, `wardCode`, `addressDetail` | ✔ | **Cả ba bắt buộc ở nhóm** (`NSX-BR-11`); `addressDetail` ≤ 200 — [`administrative-units.md`](administrative-units.md) §3 |
| `isActive` | | Mặc định `true` |

**201** `{ "id": "…" }` kèm `Location`. Lỗi trong `fieldErrors` của `CORE.VALIDATION.FAILED` (400):

| Khoá | `code` | Khi nào |
| --- | --- | --- |
| `Code`, `Name`, `Field`, `Standard`, `CropSpeciesId`, `MainProductId`, `Longitude`, `Latitude`, `ProvinceCode`, `WardCode`, `AddressDetail` | `CORE.VALIDATION.REQUIRED` | Vắng, `null`, rỗng (`CH-TB-04`) |
| `Code`, `Name`, `PlantingAreaCode`, `AddressDetail` | `CORE.VALIDATION.MAX_LENGTH` | Quá 50 / 200 / 50 / 200 ký tự |
| `Field`, `Standard`, `Longitude`, `Latitude` | `CORE.VALIDATION.FORMAT` | Ngoài miền; kinh/vĩ độ ngoài khoảng (`NSX-AC-02.7d`) |
| `Code` | `NONGNGHIEP.CATALOG.CODE_TAKEN` | Mã trùng (`NSX-AC-02.3`); `messageParams.Code` |
| `CropSpeciesId` | `NONGNGHIEP.PRODUCTION_GROUP.CROP_SPECIES_NOT_FOUND` · `…CROP_SPECIES_INACTIVE` | Loài không có / đã ngừng |
| `MainProductId` | `NONGNGHIEP.PRODUCTION_GROUP.MAIN_PRODUCT_NOT_FOUND` · `…MAIN_PRODUCT_INACTIVE` · `…MAIN_PRODUCT_NOT_OF_SPECIES` | Sản phẩm không có / đã ngừng / không thuộc loài đã chọn |

Lỗi địa chỉ: `NONGNGHIEP.ADDRESS.PROVINCE_NOT_FOUND`, `…WARD_NOT_IN_PROVINCE` (422) — [`administrative-units.md`](administrative-units.md) §3. Mã dùng chung: `CORE.AUTH.NOT_AUTHENTICATED`, `CORE.AUTH.CSRF_REJECTED`, `CORE.AUTH.ORIGIN_REJECTED`, `CORE.AUTH.FORBIDDEN`.

**Tài khoản liên kết nông hộ** gọi `POST`, `PUT`, `DELETE` của tài nguyên này nhận `NONGNGHIEP.SCOPE.LINKED_ACCOUNT_READ_ONLY` (`Forbidden`, 403) — nhóm chỉ đọc với họ (`NSX-AC-05.2`).

## 4. `PUT /api/v1/nong-nghiep/production-groups/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.production-groups.update`

Thân = thân §3 **bỏ `code`** (mã **khoá** sau khi tạo — `NSX-BR-02`; máy chủ **bỏ qua** `code` nếu gửi) cộng `version` (✔). PUT thay toàn bộ; ngừng hoạt động làm bằng `isActive=false`. Loài hay sản phẩm *Ngừng hoạt động* chỉ bị từ chối khi **đổi sang** nó; giữ nguyên thì lưu được. Đổi loài khi nhóm đã có nông hộ: lưu được, nông hộ không đổi (`NSX-AC-02.8`). Sửa địa chỉ: cặp (tỉnh, xã) không đổi thì bỏ qua phép kiểm danh mục.

**200** `data: null`. Lỗi: như §3 (trừ `Code`), cộng `NONGNGHIEP.PRODUCTION_GROUP.NOT_FOUND` (404), `CORE.CONCURRENCY.CONFLICT` (409: `version` vắng, không đọc được hay lệch), `CORE.ROUTE.NOT_FOUND`. Thứ tự kiểm như [`catalog.md`](catalog.md) §4.

## 5. `DELETE /api/v1/nong-nghiep/production-groups/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.production-groups.delete`

Xoá **mềm**; mã được giải phóng. **200** `data: null`. Lỗi:

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `NONGNGHIEP.PRODUCTION_GROUP.NOT_FOUND` | `NotFound` | 404 | Không có / đã xoá / ngoài phạm vi |
| `NONGNGHIEP.PRODUCTION_GROUP.IN_USE` | `BusinessRule` | 422 | Còn nông hộ chưa xoá thuộc nhóm (`NSX-BR-09`, `CH-TB-06`) — **kể cả** nông hộ *Ngừng hoạt động*. `messageParams`: `Name`; `HouseholdCount` — chuỗi, luôn có mặt. Mùa vụ, kế hoạch, phiếu, kho (các pha sau) thêm `…Count` khi có bảng |

Gỡ chỗ dùng: chuyển nông hộ sang nhóm khác hay *Loại bỏ khỏi nhóm* ([`households.md`](households.md) §6). *Ngừng hoạt động* là cách thay thế; nông hộ của nhóm giữ nguyên (`NSX-AC-04.1`).

## 6. Hai mươi hai mã `standard` (`NSX-BR-12`)

Mã trên dây là ASCII; nhãn tiếng Việt/Anh là việc của FE. Thứ tự dưới đây là thứ tự hiện ở ô chọn.

| # | Mã | Nhãn nguồn |
| ---: | --- | --- |
| 1 | `VIETGAP` | VietGAP |
| 2 | `GLOBALGAP` | GlobalG.A.P. |
| 3 | `LOCALGAP` | LocalG.A.P. |
| 4 | `TCVN_11041` | TCVN 11041 |
| 5 | `ND_109_2018` | Nghị định 109/2018/NĐ-CP |
| 6 | `EU_ORGANIC` | EU Organic – Regulation 2018/848 |
| 7 | `USDA_ORGANIC` | USDA Organic – NOP |
| 8 | `JAS_ORGANIC` | JAS Organic |
| 9 | `CANADA_ORGANIC_COR` | Canada Organic Regime – COR |
| 10 | `PGS_VIETNAM` | PGS Việt Nam |
| 11 | `HACCP` | HACCP |
| 12 | `ISO_22000` | ISO 22000 |
| 13 | `FSSC_22000` | FSSC 22000 |
| 14 | `BRCGS` | BRCGS Food Safety |
| 15 | `ASC` | ASC |
| 16 | `MSC` | MSC |
| 17 | `RAINFOREST_ALLIANCE` | Rainforest Alliance |
| 18 | `FAIRTRADE` | Fairtrade |
| 19 | `GRASP` | GRASP |
| 20 | `ISO_22005` | ISO 22005 |
| 21 | `ISO_14064` | ISO 14064 |
| 22 | `HALAL` | HALAL |

Máy chủ chỉ nhận **mã** (không phân biệt hoa thường); không có endpoint liệt kê — danh sách là hằng số của module.

## Ghi chú cho FE

- **Hình ảnh chưa gửi được** ở bản này; ô *Hình ảnh* của form để ẩn hay không bắt buộc cho tới khi card thêm field ảnh.
- **Số tính ra** (`householdCount`, `totalAreaHa`, `productionCapacity`) do máy chủ trả; **không tự cộng** ở FE. `productionCapacity = null` → chữ *Đang cập nhật*.
- Tài khoản liên kết nông hộ: dùng [`me-household.md`](me-household.md) để biết phiên bị giới hạn; ẩn nút Thêm, Sửa, Xoá — máy chủ vẫn chặn bằng 403.
- **Ô chọn loài, sản phẩm** của form đọc [`crop-species.md`](crop-species.md), [`agri-products.md`](agri-products.md) với `isActive=true` (sản phẩm lọc `cropSpeciesId`); người dùng form cần quyền `read` của hai tài nguyên đó.
