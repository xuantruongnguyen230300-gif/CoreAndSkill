---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Vườn (vườn, ao, chuồng) của nông hộ (module `nong-nghiep`)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (viết trước mã, lượt Tổ chức sản xuất, 2026-11-28; mã đã về cùng ngày). Card giữ `Status: DRAFT`: chưa endpoint nào được gọi thử ([`../README.md`](../README.md) §3).
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Controller — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/PlotsController.cs`, chuỗi `private const string PlotsRoute = NongNghiepRoutes.V1 + "/plots";`; mã vườn hệ thống cấp — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/Households/Plot.cs`, chuỗi `public static string BuildCode`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/PlotEndpointsTests.cs`, chuỗi `TheCodes_CountUpPerHousehold_AndANumberOfADeletedPlotIsNeverReused_VAC_BR_04` (đọc mã 2026-11-28). Test của project module xanh trên PostgreSQL thật qua Docker | Người dùng áp script `database/scripts/modules/nong-nghiep/0006__nong-nghiep__them-bang-to-chuc-san-xuat.sql` (**chưa áp**) lên database dev, gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:`; hình dạng dưới đây không đổi. **Chưa gọi thử trên database dev** |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/vuon-ao-chuong/business-rules.md`](../../../spec/nong-nghiep/vuon-ao-chuong/business-rules.md). Màn: [`../../Design/Screens/50-nong-nghiep-nong-ho-vuon.md`](../../Design/Screens/50-nong-nghiep-nong-ho-vuon.md).

**Tên lệch có chủ ý:** card tên `gardens` (thuật ngữ *vườn* của màn 50) nhưng đường dẫn và khoá quyền là `plots` — khoá đã seed `nong-nghiep.plots.*` và mục menu `/nong-nghiep/plots`. Đường dẫn `/api/v1/nong-nghiep/plots`; quyền `nong-nghiep.plots.{read,create,update,delete}`. Bản đầu chỉ **vườn** (trồng trọt — `VAC-BR-02`, không cột *Loại*). **Chưa có:** nhập tệp (`VAC-US-04` cần khoá `plots.import` — **chưa seed**, thêm khoá là một migration seed + đổi số khoá của module; việc của lượt sau), hình ảnh (`P1-Q36`, khối tệp là lượt sau), *Thông tin sản xuất* (loài, mô hình, hiện trạng — Pha 2). Không xuất. `fieldErrors`, `version` theo quy ước của [`catalog.md`](catalog.md); không `source`.

## 0. Hình dạng một vườn — `items[]` của §1 và `data` của §2 (cùng shape)

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | string (uuid) | |
| `code` | string | Mã **hệ thống cấp** `<mã nông hộ>.nnn` (số thứ tự trong hộ, 3 chữ số, tăng dần, **không dùng lại** số của vườn đã xoá — `VAC-BR-04`); không nhập, không sửa |
| `name` | string | Tên vườn, ≤ 200, được trùng (`VAC-AC-02.5`) |
| `householdId`, `householdCode`, `householdName`, `householdIsActive` | | Chủ vườn — đọc ghép lúc truy vấn |
| `productionGroupId` | string \| null | Nhóm **hiện tại** của nông hộ chủ vườn (`null` khi hộ ở *Nhóm `—`*) — vườn đi theo nông hộ |
| `address` | object | Địa chỉ riêng của vườn — [`administrative-units.md`](administrative-units.md) §3 (đọc) |
| `areaHa` | number | **Diện tích**, ha, > 0, tối đa 4 chữ số thập phân (`VAC-BR-03`) |
| `productionAreaHa` | number \| null | **Diện tích sản xuất**, ha, ≤ `areaHa` (`VAC-BR-09`) |
| `productionCapacity` | number \| null | **Năng lực sản xuất**, tấn/ha, ≥ 0, tối đa 2 chữ số thập phân (`VAC-BR-08`); `null` — FE hiện *Đang cập nhật* |
| `landTenure` | string \| null | **Hình thức sở hữu/sử dụng đất** — chữ tự do ≤ 100 (`VAC-BR-11`, P1-Q23) |
| `leaseExpiresOn` | string (`yyyy-MM-dd`) \| null | **Thời hạn hợp đồng thuê**; máy chủ **không** kiểm quan hệ với `landTenure` (danh sách hình thức chưa chốt) — FE chỉ hiện ô khi hình thức là thuê |
| `isActive` | boolean | |
| `createdAt`, `updatedAt`, `createdBy`, `updatedBy`, `version` | | Như [`catalog.md`](catalog.md) §0 |

```json
{
  "id": "0193a4d0-7c81-7ea0-8a77-cf8e9dacb007",
  "code": "NH-0001.001",
  "name": "Vườn rau Nguyễn Thị Xuân",
  "householdId": "0193a4d0-5a6f-7c80-8e55-ad6c7b8a9f05",
  "householdCode": "NH-0001",
  "householdName": "Nguyễn Thị Xuân",
  "householdIsActive": true,
  "productionGroupId": "0193a4d0-3e4d-7a60-8c33-8b4a5f6e7d03",
  "address": { "provinceCode": "80", "provinceName": "Tỉnh Tây Ninh", "wardCode": "28165", "wardName": "Xã Phước Lý", "detail": "Ấp Trong", "inCatalog": true },
  "areaHa": 1.9,
  "productionAreaHa": 1.9,
  "productionCapacity": 15,
  "landTenure": "Thuê lại",
  "leaseExpiresOn": "2030-12-31",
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

## 1. `GET /api/v1/nong-nghiep/plots`

**Status:** DRAFT
**Quyền:** `nong-nghiep.plots.read`

Danh sách vườn của đơn vị. Tài khoản **liên kết nông hộ** chỉ thấy **vườn của hộ mình** (`VAC-BR-12`, `NH-AC-05.5`).

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `page` · `pageSize` · `sortDescending` | `1` · `20` · `false` | Theo [`../README.md`](../README.md) §8 |
| `sortBy` | `code` | Allowlist: `code`, `name`, `householdName`, `areaHa`, `productionCapacity`, `isActive`. Tiêu chí phụ `id` |
| `searchText` | — | Khớp một phần tên vườn, **mã vườn** hoặc **tên nông hộ**, không phân biệt hoa thường và dấu (`VAC-AC-01.2`). ≤ 100 ký tự |
| `householdId` · `productionGroupId` · `isActive` | — | Lọc theo nông hộ (`VAC-AC-01.3`), theo nhóm **hiện tại** của nông hộ chủ vườn (tab *Vườn* của nhóm), theo trạng thái (`VAC-AC-01.3b`) |

`data` = `{ items, page, pageSize, totalCount }`. Lỗi: `CORE.VALIDATION.FAILED` (khoá `Page`, `PageSize`, `SortBy`, `SearchText`, `HouseholdId`, `ProductionGroupId`, `IsActive`), `CORE.AUTH.*`.

## 2. `GET /api/v1/nong-nghiep/plots/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.plots.read`

`data` = một phần tử `items` của §1. Lỗi: `NONGNGHIEP.PLOT.NOT_FOUND` (404) — không có, đã xoá, đơn vị khác **hay vườn của hộ khác với tài khoản liên kết** (`CH-TB-11`); `CORE.ROUTE.NOT_FOUND` khi `{id}` không phải uuid.

## 3. `POST /api/v1/nong-nghiep/plots`

**Status:** DRAFT
**Quyền:** `nong-nghiep.plots.create`

```json
{
  "householdId": "0193a4d0-5a6f-7c80-8e55-ad6c7b8a9f05",
  "name": "Vườn rau Lê Văn Lý 2",
  "provinceCode": "80",
  "wardCode": "28165",
  "addressDetail": null,
  "areaHa": 0.5,
  "productionAreaHa": null,
  "productionCapacity": 15,
  "landTenure": null,
  "leaseExpiresOn": null,
  "isActive": true
}
```

| Field | Bắt buộc | Ghi chú |
| --- | :---: | --- |
| `householdId` | ✔ (trừ tài khoản liên kết) | Nông hộ chủ: **có**, *Hoạt động* (`VAC-AC-02.7`). Tài khoản liên kết nông hộ **để trống** thì máy chủ ghi hộ của chính phiên; gửi id **khác** hộ mình ra `NONGNGHIEP.HOUSEHOLD.NOT_FOUND` 404 (ADR-0179 quyết định 5.1) |
| `name` | ✔ | ≤ 200 |
| `provinceCode`, `wardCode` | ✔ | [`administrative-units.md`](administrative-units.md) §3 |
| `addressDetail` | | ≤ 200 |
| `areaHa` | ✔ | Số > 0, tối đa 4 chữ số thập phân, ≤ 99.999.999,9999 |
| `productionAreaHa` | | Số > 0, tối đa 4 chữ số thập phân, **≤ `areaHa`** |
| `productionCapacity` | | Số ≥ 0, tối đa 2 chữ số thập phân, ≤ 999.999,99 |
| `landTenure` | | ≤ 100 |
| `leaseExpiresOn` | | `yyyy-MM-dd` |
| `isActive` | | Mặc định `true` |

**201** `{ "id": "…" }` kèm `Location`; `code` do máy chủ cấp — đọc lại bằng §2. Sau khi thêm, `plotCount` và `totalAreaHa` của hộ và của nhóm cập nhật (`VAC-AC-02.1`). Lỗi trong `fieldErrors` của `CORE.VALIDATION.FAILED` (400):

| Khoá | `code` | Khi nào |
| --- | --- | --- |
| `HouseholdId`, `Name`, `ProvinceCode`, `WardCode`, `AreaHa` | `CORE.VALIDATION.REQUIRED` | Vắng, `null`, rỗng (`VAC-AC-02.2`) |
| `Name`, `AddressDetail`, `LandTenure` | `CORE.VALIDATION.MAX_LENGTH` | Quá 200 / 200 / 100 ký tự |
| `AreaHa`, `ProductionAreaHa`, `ProductionCapacity` | `CORE.VALIDATION.FORMAT` | Ngoài miền, quá số chữ số thập phân (`VAC-AC-02.3`, `VAC-AC-02.4`, `VAC-TB-01`) |
| `ProductionAreaHa` | `NONGNGHIEP.PLOT.PRODUCTION_AREA_EXCEEDS_AREA` | Diện tích sản xuất lớn hơn diện tích |
| `HouseholdId` | `NONGNGHIEP.PLOT.HOUSEHOLD_INACTIVE` | Nông hộ đã ngừng hoạt động |

Lỗi gốc: `NONGNGHIEP.HOUSEHOLD.NOT_FOUND` (404) khi nông hộ không có / ngoài phạm vi. Lỗi địa chỉ: `NONGNGHIEP.ADDRESS.PROVINCE_NOT_FOUND`, `…WARD_NOT_IN_PROVINCE` (422). Mã dùng chung: `CORE.AUTH.NOT_AUTHENTICATED`, `CORE.AUTH.CSRF_REJECTED`, `CORE.AUTH.ORIGIN_REJECTED`, `CORE.AUTH.FORBIDDEN`.

## 4. `PUT /api/v1/nong-nghiep/plots/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.plots.update`

Thân = thân §3 **bỏ `householdId`** (đổi chủ vườn không có ở bản đầu — `VAC-BR-01`; nếu gửi, máy chủ **bỏ qua**) cộng `version` (✔). `code` không đổi. Sửa diện tích cập nhật tổng của hộ và nhóm (`VAC-AC-02.6`). Sửa địa chỉ: cặp (tỉnh, xã) không đổi thì bỏ qua phép kiểm danh mục. Ngừng hoạt động làm bằng `isActive=false`: vườn **không tính** vào `plotCount`, `totalAreaHa`, năng lực (`VAC-AC-03.1`); kích hoạt lại thì tính lại. **200** `data: null`. Lỗi: như §3, cộng `NONGNGHIEP.PLOT.NOT_FOUND` (404), `CORE.CONCURRENCY.CONFLICT` (409). Tài khoản liên kết sửa được vườn **của hộ mình** nếu vai trò có `update` (`VAC-BR-12`).

## 5. `DELETE /api/v1/nong-nghiep/plots/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.plots.delete`

Xoá **mềm**; tổng diện tích của hộ và nhóm giảm (`VAC-AC-03.3`). **200** `data: null`. Lỗi: `NONGNGHIEP.PLOT.NOT_FOUND` (404); `NONGNGHIEP.PLOT.IN_USE` (`BusinessRule`, 422) — vườn đang thuộc mùa vụ (`VAC-BR-06`, `CH-TB-06`; [`seasons.md`](seasons.md)): đếm mùa vụ chưa xoá có dòng vườn này ở **mọi trạng thái**, vườn đã gỡ khỏi mùa vụ không còn bị đếm; `messageParams`: `Name`; `SeasonCount` (chuỗi, luôn có); `SeasonNames` — tối đa 5 tên, cách nhau bởi dấu phẩy; gợi ý *Ngừng hoạt động*. Công việc ngoài mùa vụ, nhật ký dịch bệnh, phiếu (các pha sau) thêm nơi dùng và `messageParams` vào card này khi có bảng.

## Ghi chú cho FE

- Ô *Nông hộ* của form Thêm: đọc [`households.md`](households.md) §1 với `isActive=true` (tab của nhóm: thêm `productionGroupId`). Tài khoản liên kết **không** hiện ô này — để trống `householdId`.
- **Mã vườn** chỉ đọc; hiện ở chi tiết, không có ở form.
- **Không** có ảnh, *Thông tin sản xuất*, nút nhập ở bản này.
