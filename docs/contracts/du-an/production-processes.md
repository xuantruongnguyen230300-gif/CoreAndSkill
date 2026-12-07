---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Quy trình sản xuất (module `nong-nghiep`, pha 2)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (viết trước mã, lượt nền pha 2 + Quy trình sản xuất, 2026-11-28; mã đã về cùng ngày). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Controller — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/ProductionProcessesController.cs`, chuỗi `private const string ProductionProcessesRoute = NongNghiepRoutes.V1 + "/production-processes";`; mô hình hai lớp (bản đang soạn, phiên bản, cây phẳng) — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/ProductionProcesses/ProductionProcess.cs`, chuỗi `public Result<ProductionProcessVersion> Publish()`; thư viện mẫu — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/ReferenceData/ProcessLibrary/production-processes.json`, chuỗi `production-process.tia-to-vietgap`; nơi dùng của mùa vụ (hiện thực thật, đếm mùa vụ chưa xoá trỏ tới quy trình) — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Seasons/EfSeasonRepository.cs`, chuỗi `internal sealed class SeasonProductionProcessUsage`; test chặn xoá — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/SeasonLaunchEndpointsTests.cs`, chuỗi `AProcessUsedByASeason_CannotBeDeleted_ButCanStillBeStopped_QT_AC_05_2_03_4`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/ProductionProcessEndpointsTests.cs`, chuỗi `EditingAnActiveProcess_KeepsItActiveAndVersion1Untouched_ThenPublishingGivesVersion2` (đọc mã 2026-11-28). Test của project module xanh trên PostgreSQL thật qua Docker | Người dùng áp hai script `0007__nong-nghiep__seed-khoa-quyen-pha-2.sql`, `0008__nong-nghiep__them-bang-quy-trinh-va-quy-dinh-dich-benh.sql` (**chưa áp**) lên database dev, gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:`; hình dạng dưới đây không đổi. Seam nơi dùng đã có truy vấn thật từ lượt Mùa vụ (script `0009__nong-nghiep__them-bang-mua-vu-va-ke-hoach.sql`, **chưa áp**). **Chưa gọi thử trên database dev** |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/quy-trinh-san-xuat/business-rules.md`](../../../spec/nong-nghiep/quy-trinh-san-xuat/business-rules.md). Màn: chưa có spec thiết kế (`docs/Design/Screens/` chưa có màn Quy trình sản xuất) — FE chờ `design-expert`. Quyết định: [ADR-0176](../../adr/0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md), [ADR-0177](../../adr/0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md), [ADR-0178](../../adr/0178-nhanh-du-an-don-vi-hanh-chinh-va-thu-vien-danh-muc-mau-la-tep-json-nhung-trong-module-api-chi-doc-don-vi-sao-chep-mang-library-key.md).

Đường dẫn `/api/v1/nong-nghiep/production-processes`; quyền `nong-nghiep.production-processes.{read,create,update,delete,library}`. Quy trình **không** theo khuôn danh mục ([`catalog.md`](catalog.md)): không `code`, không `source`/`libraryKey`; tìm, sắp xếp, phân trang, `fieldErrors`, `version` dùng đúng quy ước của khuôn đó. **Không** nhập/xuất tệp (spec mục 1).

## 0. Mô hình: bản đang soạn và các phiên bản đã xuất bản

Một quy trình có **một bản đang soạn** (nội dung `GET`/`PUT` thấy) và 0..n **phiên bản đã xuất bản**, mỗi phiên bản là bản chụp **không đổi** (`QT-BR-06`):

| Trạng thái `status` | Nghĩa |
| --- | --- |
| `DRAFT` | Chưa từng xuất bản (`publishedVersionNo = 0`). Mùa vụ không chọn được |
| `ACTIVE` | Đã xuất bản ít nhất một lần, đang dùng được; `publishedVersionNo` = số phiên bản mới nhất |
| `INACTIVE` | *Dừng hoạt động* — không chọn được cho mùa vụ mới; mùa vụ đang chạy giữ phiên bản đã chốt |

- `PUT` sửa **bản đang soạn**. Quy trình `ACTIVE`/`INACTIVE` sửa xong thì `hasUnpublishedChanges = true`, **trạng thái giữ nguyên**, phiên bản đã xuất bản cũ không đổi (`QT-AC-05.3`).
- `publish` chụp bản đang soạn thành phiên bản `publishedVersionNo + 1` (lần đầu: `1`), đặt `status = ACTIVE`, `hasUnpublishedChanges = false` (`QT-AC-03.1/03.3`). Phiên bản đã xuất bản **không bao giờ bị sửa** — mùa vụ (lượt sau) ghim `(id, versionNo)`.
- Phiên bản nào cũng đọc lại được qua §8, §9.
- **Giả định (P2-Q20, người dùng chưa xem lại):** xuất bản **không khoá** cấu trúc của bản đang soạn — chỉ khoá phiên bản đã chụp. Quy trình `INACTIVE` xuất bản lại thì thành `ACTIVE` (cách duy nhất bật lại).

## 1. Hình dạng một quy trình — `items[]` của §2 và `data` của §3 (cùng shape)

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | string (uuid) | |
| `name` | string | Tên quy trình, ≤ 200; **không trùng** trong đơn vị, không phân biệt hoa thường và dấu (`P2-Q31`) |
| `field` | string | `CROP` — Trồng trọt (bản đầu chỉ giá trị này) |
| `status` | string | `DRAFT` · `ACTIVE` · `INACTIVE` |
| `publishedVersionNo` | integer | `0` khi chưa xuất bản — cột *Phiên bản* của danh sách |
| `hasUnpublishedChanges` | boolean | Có sửa sau lần xuất bản cuối; luôn `false` khi `DRAFT` |
| `versionNo` | integer \| null | Chỉ khác `null` ở §9 (bản chụp phiên bản); `null` = bản đang soạn |
| `cropSpeciesId`, `cropSpeciesCode`, `cropSpeciesName`, `cropSpeciesIsActive` | | Loài — đọc ghép lúc truy vấn |
| `cropVarietyId`, `cropVarietyCode`, `cropVarietyName`, `cropVarietyIsActive` | | Giống (tuỳ chọn); cả bốn `null` khi không chọn |
| `standard` | string | Một trong 22 mã của [`production-groups.md`](production-groups.md) §6 |
| `provinces` | array | `[{ "code": "80", "name": "Tỉnh Tây Ninh" }]` — khu vực áp dụng, ≥ 1; tên đọc từ danh mục hành chính |
| `expectedYield` | number \| null | **Năng suất trên một ha** (`P2-Q09`), `numeric(12,2)` ≥ 0 |
| `yieldUnit` | string \| null | `kg` · `ta` · `tan` · `yen` ([`crop-species.md`](crop-species.md)); có khi và chỉ khi có `expectedYield` |
| `baseUnit` | string | **Đơn vị cơ sở** (`cay`·`cong`·`goc`·`ha`·`m2`) — máy chủ lấy từ loài lúc lưu; chỉ đọc (ô xám). Định mức nhân công và vật tư tính **trên một đơn vị cơ sở** |
| `structureLevels` | integer | `1` danh sách công việc · `2` công đoạn → công việc · `3` giai đoạn → công đoạn → công việc |
| `totalDays` | integer | **Tính khi lưu**, chỉ đọc: `endDay` lớn nhất của mọi công việc, `0` khi chưa có công việc (`QT-BR-04`, `P2-Q19`) |
| `requireTaskApproval` | boolean | "Bắt buộc phê duyệt các công việc phát sinh của nông hộ" (`QT-BR-07`); mặc định `false` |
| `description` | string \| null | ≤ 1000 |
| `stageCount`, `stepCount`, `taskCount` | integer | Đếm theo cấu trúc; có ở cả danh sách lẫn chi tiết |
| `stages` · `steps` · `tasks` | array \| null | **Chỉ ở chi tiết** (§3, §9): đúng **một** trong ba mảng khác `null` — theo `structureLevels` (`3` → `stages`, `2` → `steps`, `1` → `tasks`); danh sách luôn `null` cả ba |
| `createdAt`, `createdBy`, `updatedAt`, `updatedBy`, `version` | | Như [`catalog.md`](catalog.md) §0 — `updatedAt` là cột *Cập nhật lần cuối* |

**Giai đoạn** `stages[]`: `{ id, number, name, days, steps[] }` — `number` `"1"`, `days` = từ `startDay` sớm nhất tới `endDay` muộn nhất của công việc con **cộng một** (`0` khi chưa có công việc).
**Công đoạn** `steps[]` (ở `3` cấp nằm trong giai đoạn; ở `2` cấp là tầng trên cùng): `{ id, number, name, tasks[] }` — `number` `"1.1"` (3 cấp) hay `"1"` (2 cấp).
**Công việc** `tasks[]`: `{ id, number, name, instruction, isRequired, needsTechnicalCheck, needsApproval, isRecurring, startDay, endDay, laborCostType, laborNorm, materials[] }`:

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `number` | string | `"1.1.1"` (3 cấp), `"1.1"` (2 cấp), `"1"` (1 cấp) |
| `name` | string | Tên công việc, ≤ 200 |
| `instruction` | string \| null | Hướng dẫn thực hiện, ≤ 1000 |
| `isRequired`, `needsTechnicalCheck`, `needsApproval` | boolean | Ba cờ `Bắt buộc` / `Cần kỹ thuật kiểm tra` / `Cần phê duyệt` (`P2-Q13`); mặc định `false` |
| `isRecurring` | boolean | "Lặp lại theo chu kỳ" — **chỉ lưu cờ**, bản đầu không sinh việc lặp (`P2-Q19`) |
| `startDay`, `endDay` | integer \| null | "Ngày thứ N" **tương đối** với ngày bắt đầu mùa vụ (ngày thứ 1 = ngày bắt đầu); `1 ≤ startDay ≤ endDay ≤ 3650`. Bản nháp được để trống; **xuất bản bắt buộc cả hai** |
| `laborCostType` | string \| null | Loại chi phí nhân công, chữ tự do ≤ 100 (nguồn chưa rõ lấy từ đâu — `P2-Q24`) |
| `laborNorm` | number \| null | Định mức nhân công, **giờ trên một đơn vị cơ sở**, `numeric(12,2)` ≥ 0 |
| `materials[]` | array | ≤ 50 dòng: `{ materialGroup, materialId, materialCode, materialName, materialIsActive, unit, norm }` — vật tư thuộc 1 trong 5 nhóm của [`price-bank.md`](price-bank.md) (`materialGroup` cùng bộ mã); `unit` đơn vị tính của vật tư (đọc ghép, hoạt chất không có → `null`); `norm` định mức/đơn vị cơ sở, `numeric(14,4)` ≥ 0 |

Mọi `id` trong cây do **máy chủ** sinh. `PUT` gửi lại `id` đã có thì giữ dòng đó (và `id` mà nơi khác sau này tham chiếu); không gửi `id` hay `id` lạ thì là dòng mới; dòng cũ vắng khỏi thân bị xoá mềm.

Ví dụ một quy trình 3 cấp (phác thảo, chưa phải response thật):

```json
{
  "id": "0193a4d0-5a10-7a60-8c33-8b4a5f6e7d10",
  "name": "Quy trình tía tô VietGAP",
  "field": "CROP",
  "status": "ACTIVE",
  "publishedVersionNo": 2,
  "hasUnpublishedChanges": true,
  "versionNo": null,
  "cropSpeciesId": "0193a4d0-1c2b-7e40-8a11-6f2e3d4c5b01",
  "cropSpeciesCode": "00221",
  "cropSpeciesName": "Tía tô",
  "cropSpeciesIsActive": true,
  "cropVarietyId": null, "cropVarietyCode": null, "cropVarietyName": null, "cropVarietyIsActive": null,
  "standard": "VIETGAP",
  "provinces": [{ "code": "80", "name": "Tỉnh Tây Ninh" }],
  "expectedYield": 15, "yieldUnit": "tan", "baseUnit": "ha",
  "structureLevels": 3,
  "totalDays": 70,
  "requireTaskApproval": false,
  "description": null,
  "stageCount": 1, "stepCount": 1, "taskCount": 1,
  "stages": [
    { "id": "0193a4d0-5a11-7a60-8c33-000000000001", "number": "1", "name": "Chuẩn bị", "days": 7, "steps": [
      { "id": "0193a4d0-5a12-7a60-8c33-000000000002", "number": "1.1", "name": "Làm đất", "tasks": [
        { "id": "0193a4d0-5a13-7a60-8c33-000000000003", "number": "1.1.1", "name": "Cày xới đất", "instruction": null,
          "isRequired": true, "needsTechnicalCheck": false, "needsApproval": true, "isRecurring": false,
          "startDay": 1, "endDay": 7, "laborCostType": "Công làm đất", "laborNorm": 16,
          "materials": [{ "materialGroup": "FERTILIZER", "materialId": "0193a4d0-3e4d-7a60-8c33-8b4a5f6e7d03", "materialCode": "PB-01", "materialName": "Phân hữu cơ", "materialIsActive": true, "unit": "kg", "norm": 2000 }] }
      ] }
    ] }
  ],
  "steps": null,
  "tasks": null,
  "createdAt": "2026-11-28T08:20:11+00:00", "createdBy": "quantri",
  "updatedAt": "2026-11-28T08:20:11+00:00", "updatedBy": "quantri",
  "version": "51027"
}
```

Ví dụ là phác thảo, chưa phải response thật.

---

## 2. `GET /api/v1/nong-nghiep/production-processes`

**Status:** DRAFT
**Quyền:** `nong-nghiep.production-processes.read`

Danh sách quy trình của đơn vị (cột `QT-AC-04.1`), `items[]` là §1 với `stages`/`steps`/`tasks` = `null`. Trạng thái `DRAFT`, `ACTIVE`, `INACTIVE` đều có mặt — danh sách này là của màn quản lý; ô chọn của mùa vụ lọc `status=ACTIVE` ([`QT-BR-05`]).

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `page` · `pageSize` · `sortDescending` | `1` · `20` · `false` | Theo [`../README.md`](../README.md) §8 |
| `sortBy` | `name` | Allowlist: `name`, `cropSpeciesName`, `standard`, `publishedVersionNo`, `updatedAt`, `status`. Ngoài allowlist là 400. Tiêu chí phụ `id` |
| `searchText` | — | Khớp một phần `name`, không phân biệt hoa thường và dấu (`QT-AC-04.2`). Tối đa 100 ký tự |
| `status` | — | `DRAFT` · `ACTIVE` · `INACTIVE` (`QT-AC-04.3`) |
| `cropSpeciesId` · `standard` · `provinceCode` | — | Bộ lọc riêng, **giao** với nhau. `provinceCode`: quy trình áp dụng cho tỉnh đó trong số `provinces` (`QT-AC-04.6`) |

`data` = `{ items, page, pageSize, totalCount }`. Lỗi: `CORE.VALIDATION.FAILED` (tham số sai kiểu hay ngoài allowlist; `Status` ngoài ba giá trị là `CORE.VALIDATION.FORMAT`), `CORE.AUTH.NOT_AUTHENTICATED`, `CORE.AUTH.FORBIDDEN`.

## 3. `GET /api/v1/nong-nghiep/production-processes/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.production-processes.read`

`data` là §1 **kèm cây** (bản đang soạn). Lỗi: `NONGNGHIEP.PRODUCTION_PROCESS.NOT_FOUND` (`NotFound`, 404) — không có, đã xoá hay của đơn vị khác; `CORE.ROUTE.NOT_FOUND` khi `{id}` không phải uuid.

## 4. `POST /api/v1/nong-nghiep/production-processes` — Lưu nháp

**Status:** DRAFT
**Quyền:** `nong-nghiep.production-processes.create`

```json
{
  "name": "Quy trình tía tô VietGAP",
  "field": "CROP",
  "cropSpeciesId": "0193a4d0-1c2b-7e40-8a11-6f2e3d4c5b01",
  "cropVarietyId": null,
  "standard": "VIETGAP",
  "provinceCodes": ["80"],
  "expectedYield": 15,
  "yieldUnit": "tan",
  "structureLevels": 3,
  "requireTaskApproval": false,
  "description": null,
  "stages": [
    { "name": "Chuẩn bị", "steps": [
      { "name": "Làm đất", "tasks": [
        { "name": "Cày xới đất", "instruction": null, "isRequired": true, "needsTechnicalCheck": false, "needsApproval": true, "isRecurring": false,
          "startDay": 1, "endDay": 7, "laborCostType": "Công làm đất", "laborNorm": 16,
          "materials": [{ "materialGroup": "FERTILIZER", "materialId": "0193a4d0-3e4d-7a60-8c33-8b4a5f6e7d03", "norm": 2000 }] }
      ] }
    ] }
  ],
  "steps": null,
  "tasks": null
}
```

| Field | Bắt buộc | Ghi chú |
| --- | :---: | --- |
| `name` | ✔ | ≤ 200; không trùng (`QT-AC-01.8`) |
| `field` | ✔ | `CROP` (nhận cả nhãn `Trồng trọt`) |
| `cropSpeciesId` | ✔ | Loài **có**, *Hoạt động* (`QT-BR-01`) |
| `cropVarietyId` | | Giống **có**, *Hoạt động*, **thuộc loài đã chọn** |
| `standard` | ✔ | Một trong 22 mã |
| `provinceCodes` | ✔ | 1..70 mã tỉnh có trong danh mục hành chính, không lặp (**"Chọn tất cả"** là việc của FE: gửi mọi mã) |
| `expectedYield`, `yieldUnit` | | Cùng có hay cùng vắng; `expectedYield` ≥ 0 ≤ 999 999 999,99 |
| `structureLevels` | ✔ | `1`, `2` hoặc `3` |
| `requireTaskApproval` | | Mặc định `false` |
| `description` | | ≤ 1000 |
| `stages` / `steps` / `tasks` | | **Chỉ mảng ứng với `structureLevels` được khác rỗng**: `3` → `stages`, `2` → `steps`, `1` → `tasks`; mảng khác rỗng ở cấp không khớp là `CORE.VALIDATION.FORMAT` ở khoá mảng đó. **Bản nháp được rỗng**, được để trống tên và ngày (`QT-AC-02.9`: chỉ xuất bản mới đòi) |

Giới hạn cây: tổng ≤ 50 giai đoạn, ≤ 200 công đoạn, ≤ 500 công việc (`CORE.VALIDATION.MAX_ITEMS`). Trong **một** công việc: `name` ≤ 200, `instruction` ≤ 1000, `laborCostType` ≤ 100, `startDay`/`endDay` ∈ [1; 3650] **và** `endDay ≥ startDay` khi có cả hai, `laborNorm`/`norm` ≥ 0, ≤ 50 vật tư không lặp `(materialGroup, materialId)`. Thứ tự dòng = thứ tự mảng gửi (đánh lại số thứ tự khi kéo thả là việc của thứ tự mảng).

**201** `{ "id": "…" }` kèm `Location`; quy trình mới `status = DRAFT`, `publishedVersionNo = 0`. Lỗi trong `fieldErrors` của `CORE.VALIDATION.FAILED` (400); khoá của dòng trong cây có chỉ số: `Stages[0].Steps[1].Tasks[2].Name`, `Steps[0].Tasks[1].StartDay`, `Tasks[3].Materials[0].MaterialId`:

| Khoá | `code` | Khi nào |
| --- | --- | --- |
| `Name`, `Field`, `CropSpeciesId`, `Standard`, `ProvinceCodes`, `StructureLevels`, `YieldUnit` | `CORE.VALIDATION.REQUIRED` | Vắng, rỗng; `ProvinceCodes` rỗng; `YieldUnit` vắng khi có `ExpectedYield` (`CH-TB-04`) |
| `Name`, `Description`, `…Name`, `…Instruction`, `…LaborCostType` | `CORE.VALIDATION.MAX_LENGTH` | Quá độ dài |
| `Field`, `Standard`, `StructureLevels`, `YieldUnit`, `ExpectedYield`, `…StartDay`, `…EndDay`, `…LaborNorm`, `…Norm`, `…MaterialGroup`, `Stages`/`Steps`/`Tasks` | `CORE.VALIDATION.FORMAT` | Ngoài miền; `EndDay < StartDay`; mảng cấp không khớp; `YieldUnit` có khi không có `ExpectedYield` |
| `ProvinceCodes`, `…Materials` | `CORE.VALIDATION.DUPLICATE_ITEMS` | Lặp mã tỉnh / lặp vật tư |
| `ProvinceCodes`, `Stages`, `Steps`, `Tasks`, `…Materials` | `CORE.VALIDATION.MAX_ITEMS` | Quá 70 tỉnh / quá giới hạn cây / quá 50 vật tư; `messageParams.MaxItems` |
| `Name` | `NONGNGHIEP.PRODUCTION_PROCESS.NAME_TAKEN` | Trùng tên một quy trình chưa xoá của đơn vị (`QT-AC-01.8`); `messageParams.Name` |
| `CropSpeciesId` | `NONGNGHIEP.PRODUCTION_PROCESS.CROP_SPECIES_NOT_FOUND` · `…CROP_SPECIES_INACTIVE` | Loài không có / đã ngừng |
| `CropVarietyId` | `NONGNGHIEP.PRODUCTION_PROCESS.CROP_VARIETY_NOT_FOUND` · `…CROP_VARIETY_INACTIVE` · `…CROP_VARIETY_NOT_OF_SPECIES` | Giống không có / đã ngừng / không thuộc loài |
| `ProvinceCodes[i]` | `NONGNGHIEP.PRODUCTION_PROCESS.PROVINCE_NOT_FOUND` | Mã không có trong danh mục hành chính |
| `…Materials[j].MaterialId` | `NONGNGHIEP.PRODUCTION_PROCESS.MATERIAL_NOT_FOUND` · `…MATERIAL_INACTIVE` | Vật tư không có trong nhóm / đã ngừng (chỉ bị từ chối khi **mới thêm** vào quy trình — dòng đã có giữ được) |

Mã dùng chung: `CORE.AUTH.NOT_AUTHENTICATED`, `CORE.AUTH.CSRF_REJECTED`, `CORE.AUTH.ORIGIN_REJECTED`, `CORE.AUTH.FORBIDDEN`.

## 5. `PUT /api/v1/nong-nghiep/production-processes/{id}` — Sửa bản đang soạn

**Status:** DRAFT
**Quyền:** `nong-nghiep.production-processes.update`

Thân = thân §4 cộng `version` (✔). PUT **thay toàn bộ** bản đang soạn, **kể cả đổi `structureLevels`**: đổi 3 → 2 cấp là gửi thân mới đã dựng lại cấu trúc (hộp xác nhận "mất giai đoạn…" là việc của FE — `QT-AC-02.4`, `QT-TB-02`); dòng cũ không còn trong thân bị xoá mềm, **máy chủ không hỏi lại**. Quy trình đã `ACTIVE`/`INACTIVE` thì lưu xong `hasUnpublishedChanges = true`, `status`, `publishedVersionNo` giữ nguyên (`QT-AC-05.3`). Sửa tên thành tên đã có ở quy trình **khác** là `NAME_TAKEN`; giữ nguyên tên mình thì lưu được. Loài, giống, vật tư *Ngừng hoạt động* chỉ bị từ chối khi **đổi sang** nó.

**200** `data: null`. Lỗi: như §4, cộng `NONGNGHIEP.PRODUCTION_PROCESS.NOT_FOUND` (404), `CORE.CONCURRENCY.CONFLICT` (409: `version` vắng, không đọc được hay lệch — `QT-AC-05.4`), `CORE.ROUTE.NOT_FOUND`.

## 6. `POST /api/v1/nong-nghiep/production-processes/{id}/publish` — Xuất bản

**Status:** DRAFT
**Quyền:** `nong-nghiep.production-processes.create` (spec: *Xuất bản đi cùng Thêm mới*, `QT-AC-03.5`)

Thân `{ "version": "51027" }` (token của §3). Chụp bản đang soạn thành phiên bản mới, đặt `status = ACTIVE`, `hasUnpublishedChanges = false`. **200** `data: { "versionNo": 1 }`.

Máy chủ kiểm **toàn bộ** cây rồi trả mọi chỗ thiếu một lượt trong `fieldErrors` của `CORE.VALIDATION.FAILED` (400, `QT-TB-01`, `QT-AC-02.9`):

| Khoá | `code` | Khi nào |
| --- | --- | --- |
| `Tasks` · `Steps` · `Stages` (mảng gốc) | `NONGNGHIEP.PRODUCTION_PROCESS.NO_TASKS` | Cây không có công việc nào (`QT-AC-03.2`) |
| `Stages[i].Steps` · `Steps[i].Tasks` · `Stages[i].Steps[j].Tasks` | `NONGNGHIEP.PRODUCTION_PROCESS.EMPTY_BRANCH` | Giai đoạn không có công đoạn / công đoạn không có công việc (`QT-BR-08`) |
| `Stages[i].Name` · `…Steps[j].Name` · `…Tasks[k].Name` | `NONGNGHIEP.PRODUCTION_PROCESS.NODE_NAME_REQUIRED` | Tên giai đoạn / công đoạn / công việc trống |
| `…Tasks[k].StartDay` · `…EndDay` | `NONGNGHIEP.PRODUCTION_PROCESS.TASK_DAYS_REQUIRED` | Công việc thiếu ngày bắt đầu hay ngày kết thúc |

Lỗi khác: `NONGNGHIEP.PRODUCTION_PROCESS.NOT_FOUND` (404); `CORE.CONCURRENCY.CONFLICT` (409); `NONGNGHIEP.PRODUCTION_PROCESS.NOTHING_TO_PUBLISH` (`BusinessRule`, 422) — quy trình `ACTIVE` mà `hasUnpublishedChanges = false`. Loài của bản đang soạn đã *Ngừng hoạt động* sau lúc lưu: `CropSpeciesId` → `CROP_SPECIES_INACTIVE` (400).

## 7. `POST /api/v1/nong-nghiep/production-processes/{id}/deactivate` — Dừng hoạt động

**Status:** DRAFT
**Quyền:** `nong-nghiep.production-processes.update`

Thân `{ "version": "…" }`. Quy trình `ACTIVE` thành `INACTIVE` (`QT-AC-03.4`); phiên bản đã xuất bản và bản đang soạn không đổi. **200** `data: null`. Lỗi: `NONGNGHIEP.PRODUCTION_PROCESS.NOT_FOUND` (404), `NONGNGHIEP.PRODUCTION_PROCESS.NOT_ACTIVE` (`BusinessRule`, 422 — chỉ `ACTIVE` mới dừng được), `CORE.CONCURRENCY.CONFLICT` (409).

## 8. `GET /api/v1/nong-nghiep/production-processes/{id}/versions` — Lịch sử phiên bản

**Status:** DRAFT
**Quyền:** `nong-nghiep.production-processes.read`

`data` = mảng (không phân trang), **mới nhất trước**: `{ "versionNo": 2, "publishedAt": "…", "publishedBy": "quantri", "totalDays": 70, "stageCount": 1, "stepCount": 1, "taskCount": 1 }`. Rỗng khi chưa xuất bản. Lỗi: `…NOT_FOUND` (404).

## 9. `GET /api/v1/nong-nghiep/production-processes/{id}/versions/{versionNo}` — Một phiên bản

**Status:** DRAFT
**Quyền:** `nong-nghiep.production-processes.read`

`data` là §1 **kèm cây** như bản chụp lúc xuất bản: `versionNo = n`, `publishedVersionNo` là số **hiện hành** của quy trình; `name`, `status`, các mốc kiểm toán là của **quy trình hiện hành**, mọi trường nội dung (loài, giống, tiêu chuẩn, khu vực, năng suất, cấu trúc, cờ, mô tả, cây) là của **phiên bản**. `hasUnpublishedChanges` luôn `false`. Lỗi: `…NOT_FOUND` (404), `NONGNGHIEP.PRODUCTION_PROCESS.VERSION_NOT_FOUND` (`NotFound`, 404).

## 10. `DELETE /api/v1/nong-nghiep/production-processes/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.production-processes.delete`

Xoá **mềm** quy trình (mọi trạng thái) kèm bản đang soạn và mọi phiên bản; tên được giải phóng. **200** `data: null`. Lỗi:

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `NONGNGHIEP.PRODUCTION_PROCESS.NOT_FOUND` | `NotFound` | 404 | Không có / đã xoá |
| `NONGNGHIEP.PRODUCTION_PROCESS.IN_USE` | `BusinessRule` | 422 | Có mùa vụ dùng (`QT-AC-05.2`, `QT-TB-03`). `messageParams`: `Name`; `SeasonCount` (chuỗi, luôn có); `SeasonNames` — tối đa 5 tên, cách nhau bởi dấu phẩy. Nơi kiểm là seam `IProductionProcessUsage`, hiện thực thật từ lượt Mùa vụ: đếm mùa vụ **chưa xoá ở mọi trạng thái** (mùa vụ đã hoàn thành hay đã huỷ vẫn là lịch sử dùng quy trình) trỏ tới quy trình, tên sắp theo tên mùa vụ. **Dừng hoạt động quy trình không bị chặn** (`QT-AC-03.4`). Gợi ý: *Dừng hoạt động* |

## 11. `POST /api/v1/nong-nghiep/production-processes/{id}/duplicate` — Nhân bản

**Status:** DRAFT
**Quyền:** `nong-nghiep.production-processes.create`

Tạo **bản nháp mới** từ **bản đang soạn** của `{id}`: tên `"<tên> (2)"` (đã có thì `(3)`, `(4)`, …; hậu tố chỉ là số — máy chủ không mang chữ hiển thị), cùng mọi trường nội dung và cây (id mới), `status = DRAFT`, `publishedVersionNo = 0`. Không thân. **201** `{ "id": "…" }` kèm `Location`. Lỗi: `…NOT_FOUND` (404). **Lệch spec:** `P2-Q34` quyết *không làm* Nhân bản ở bản đầu; thao tác này làm theo yêu cầu thi công lượt nền pha 2 và dùng chung mã với §14 — bỏ khỏi FE được mà không đổi gì khác.

## 12. `GET /api/v1/nong-nghiep/production-processes/library` — Thư viện quy trình mẫu

**Status:** DRAFT
**Quyền:** `nong-nghiep.production-processes.library`

Thư viện = **tệp JSON nhúng trong mã module** (`ReferenceData/ProcessLibrary/production-processes.json`, cùng khuôn ADR-0178), không thuộc đơn vị nào, chỉ đọc (`QT-BR-10`, ADR-0176). Tham số `search` (khớp một phần tên, không dấu, ≤ 100 ký tự). Không phân trang. `data` = mảng `{ "key": "production-process.tia-to-vietgap", "name": "Quy trình tía tô VietGAP", "cropSpeciesName": "Tía tô", "cropSpeciesLibraryKey": "crop-species.00221", "standard": "VIETGAP", "structureLevels": 3, "totalDays": 70, "stageCount": 3, "stepCount": 6, "taskCount": 14, "description": "…" }`. Thư viện rỗng → `[]` (`QT-AC-06.4`). Lỗi: `CORE.AUTH.FORBIDDEN` thiếu quyền `library`.

## 13. `GET /api/v1/nong-nghiep/production-processes/library/{key}` — Xem một mẫu

**Status:** DRAFT
**Quyền:** `nong-nghiep.production-processes.library`

`data` là hình dạng §12 **kèm cây** `stages`/`steps`/`tasks` (cùng shape §1, `id` rỗng `00000000-…`, không `materials`). Lỗi: `NONGNGHIEP.PRODUCTION_PROCESS.SAMPLE_NOT_FOUND` (`NotFound`, 404).

## 14. `POST /api/v1/nong-nghiep/production-processes/library/{key}/copy` — Sao chép về đơn vị

**Status:** DRAFT
**Quyền:** `nong-nghiep.production-processes.library` **và** `nong-nghiep.production-processes.create`

Tạo một **bản nháp** của đơn vị từ mẫu — **một giao dịch, trọn hoặc không** (`QT-AC-06.2`, `QT-AC-06.5`); bản nháp độc lập với mẫu. Không thân. Loài của bản nháp là loài của đơn vị mang `libraryKey = cropSpeciesLibraryKey` của mẫu; khu vực = **mọi tỉnh** của danh mục hành chính ("Chọn tất cả"); tên = tên mẫu (đã có thì thêm ` (2)`, ` (3)`, …; hậu tố chỉ là số); cấu trúc, công việc, ngày: của mẫu; mẫu không mang vật tư. **201** `{ "id": "…" }` kèm `Location`. Lỗi:

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `NONGNGHIEP.PRODUCTION_PROCESS.SAMPLE_NOT_FOUND` | `NotFound` | 404 | `{key}` không có trong thư viện |
| `NONGNGHIEP.PRODUCTION_PROCESS.SAMPLE_SPECIES_MISSING` | `BusinessRule` | 422 | Đơn vị chưa có loài của mẫu (chưa *Thêm từ hệ thống* ở [`crop-species.md`](crop-species.md)) hay loài đó đã bị xoá; `messageParams.SpeciesName` |
| `NONGNGHIEP.PRODUCTION_PROCESS.SAMPLE_SPECIES_INACTIVE` | `BusinessRule` | 422 | Loài của đơn vị đang *Ngừng hoạt động*; `messageParams.SpeciesName` |

Mã dùng chung: `CORE.AUTH.NOT_AUTHENTICATED`, `CORE.AUTH.CSRF_REJECTED`, `CORE.AUTH.ORIGIN_REJECTED`, `CORE.AUTH.FORBIDDEN` (thiếu **một trong hai** quyền).

## Ghi chú cho FE

- **Ô chọn** của form: loài [`crop-species.md`](crop-species.md), giống [`crop-varieties.md`](crop-varieties.md) (`cropSpeciesId`), vật tư — 5 danh mục [`pesticides.md`](pesticides.md), [`fertilizers.md`](fertilizers.md), [`equipment.md`](equipment.md), [`active-ingredients.md`](active-ingredients.md), [`crop-varieties.md`](crop-varieties.md) — với `isActive=true`; tỉnh [`administrative-units.md`](administrative-units.md). Người dùng form cần quyền `read` của các tài nguyên đó.
- **Số thứ tự `number` và `days`, `totalDays`, `stageCount`… do máy chủ tính** — không tự cộng ở FE; sau khi kéo thả chỉ cần gửi lại thứ tự mảng rồi đọc lại.
- **Đổi cấp**: FE hỏi xác nhận rồi gửi thân đã dựng lại; máy chủ không hỏi, không gộp.
- **`Lưu nháp` và `Xuất bản` là hai lời gọi**: xuất bản luôn đứng sau một lần lưu (`PUT`/`POST`) và dùng `version` mới nhất. Nút *Xuất bản* hiện khi `status ≠ ACTIVE` hay `hasUnpublishedChanges`.
- `provinces[].name` là tên **hiện hành** trong danh mục hành chính; mã không còn trong danh mục (hiếm) hiện nguyên mã.
- Phiên bản đã xuất bản **không sửa được**; muốn đổi nội dung: `PUT` bản đang soạn rồi xuất bản lại.
- Mùa vụ đã có ([`seasons.md`](seasons.md)): `IN_USE` xảy ra thật; ô chọn quy trình của mùa vụ dùng §2 với `status=ACTIVE` và `cropSpeciesId` của nhóm.
