---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Loài cây trồng (module `nong-nghiep`)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (viết trước mã, lượt Danh mục nuôi trồng, 2026-11-28). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3).
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Mã loài cây trồng (đọc mã 2026-11-28): `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/CropSpeciesController.cs`, chuỗi `private const string CropSpeciesRoute = NongNghiepRoutes.V1 + "/crop-species";`; lỗi từng dòng giai đoạn — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Species/CropSpeciesCommands.cs`, chuỗi `var prefix = $"Stages[{i}]";`; nhập tệp với cột tra cứu mã nhóm — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Species/CropSpeciesImportDefinition.cs`, chuỗi `"cropGroupCode"`; thư viện 15 loài — `.../Infrastructure/ReferenceData/Library/crop-species.json`, chuỗi `"key": "crop-species.00556"`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/CropSpeciesEndpointsTests.cs`, chuỗi `Copying_ASpeciesWhoseGroupIsMissing_CopiesTheGroupToo_InOneTransaction`. Test project module xanh trên PostgreSQL thật (2026-11-28) | Người dùng áp script `database/scripts/modules/nong-nghiep/0003__nong-nghiep__them-bang-danh-muc-nuoi-trong.sql` (**chưa áp**), gọi thử thật, rồi lật `Status:` |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/loai-cay-trong/business-rules.md`](../../../spec/nong-nghiep/loai-cay-trong/business-rules.md). Màn: [`../../Design/Screens/45-nong-nghiep-danh-muc-nuoi-trong.md`](../../Design/Screens/45-nong-nghiep-danh-muc-nuoi-trong.md).

**Card này chỉ nêu phần khác khuôn.** CRUD, xuất, nhập, hình dạng chung, mã lỗi chung: [`catalog.md`](catalog.md). Thư viện mẫu: [`library.md`](library.md). Đường dẫn `/api/v1/nong-nghiep/crop-species`, quyền `nong-nghiep.crop-species.{read,create,update,delete,import,export,add-from-system}`. Loài thuộc **đúng một nhóm** nuôi trồng ([`crop-groups.md`](crop-groups.md)) và có 0..n **giai đoạn sinh trưởng**.

## 1. Field riêng

| Field | Kiểu | Bắt buộc ở `POST`/`PUT` | Ghi chú |
| --- | --- | :---: | --- |
| `cropGroupId` | string (uuid) | ✔ | Nhóm của loài (LCT-BR-01). Phải là nhóm **chưa xoá**; ở `POST`, và ở `PUT` khi **đổi** nhóm, nhóm còn phải *Hoạt động*. `PUT` giữ nguyên nhóm đang gắn thì nhóm *Ngừng hoạt động* vẫn được |
| `scientificName` | string \| null | | Tối đa 200 ký tự; không bắt buộc, **không duy nhất** (LCT-BR-02) |
| `yieldUnit` | string | ✔ | `kg`·`ta`·`tan`·`yen` (LCT-BR-03) |
| `baseUnit` | string | ✔ | `cay`·`cong`·`goc`·`ha`·`m2` (LCT-BR-03) |
| `growthDays`, `harvestDays`, `restDays` | integer \| null | | Số ngày, **số nguyên `0..100000`** (LCT-BR-04); `null` — chưa nhập (FE hiện `-`) |
| `citation` | string \| null | | Nguồn trích dẫn, tối đa 500 ký tự |
| `description` | string \| null | | Tối đa 1.000 ký tự |
| `stages` | array | | **Chỉ ở request `POST`/`PUT` và ở chi tiết `GET …/{id}`.** 0..50 dòng, thứ tự mảng là thứ tự giai đoạn (LCT-BR-05); vắng hay `null` = không có giai đoạn. Mỗi dòng `{ "name": string, "description": string \| null }`: `name` bắt buộc, tối đa 200; `description` tối đa 1.000. **Tên giai đoạn lặp trong một loài không bị chặn** (LCT-BR-07) |

`PUT` **thay toàn bộ** danh sách giai đoạn bằng `stages` gửi lên (vắng = xoá hết) — kể cả gửi lại dòng cũ.

### Field chỉ có ở response (đọc ghép lúc truy vấn)

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `cropGroupCode`, `cropGroupName` | string | Mã và tên **hiện hành** của nhóm |
| `cropGroupIsActive` | boolean | Nhóm còn *Hoạt động* — để form Sửa hiện tag *Ngừng hoạt động* |
| `stageCount` | integer | **Chỉ ở danh sách** — số giai đoạn |
| `stages` | array | **Chỉ ở chi tiết:** `[{ "sortOrder": 1, "name": "Nảy mầm", "description": "Gieo đến nảy mầm" }]`, `sortOrder` bắt đầu từ `1`, liên tục; mảng rỗng khi không có giai đoạn |

Ví dụ chi tiết (`GET …/{id}`); phần tử `items` của danh sách giống, thay `stages` bằng `"stageCount": 1`:

```json
{
  "id": "0193a4d0-1c2c-7e40-8a11-6f2e3d4c5b02",
  "code": "00556",
  "name": "Thuốc dòi",
  "scientificName": "Pouzolzia zeylanica (L.) Benn.",
  "cropGroupId": "0193a4d0-1c2b-7e40-8a11-6f2e3d4c5b01",
  "cropGroupCode": "TT01.02",
  "cropGroupName": "Cây rau",
  "cropGroupIsActive": true,
  "yieldUnit": "tan",
  "baseUnit": "ha",
  "growthDays": 90,
  "harvestDays": null,
  "restDays": null,
  "citation": null,
  "description": null,
  "stages": [ { "sortOrder": 1, "name": "Nảy mầm", "description": "Gieo đến nảy mầm" } ],
  "isActive": true,
  "source": "ENTERPRISE",
  "libraryKey": null,
  "createdAt": "2026-11-28T08:20:11+00:00",
  "createdBy": "quantri",
  "updatedAt": "2026-11-28T08:20:11+00:00",
  "updatedBy": "quantri",
  "version": "51027"
}
```

Ví dụ là phác thảo, chưa phải response thật.

## 2. Danh sách — phần riêng

- `sortBy` allowlist: chung + `scientificName`, `cropGroupName`.
- Bộ lọc riêng: `cropGroupId` (uuid) — chỉ loài của nhóm đó; giao với `searchText` (LCT-AC-06.2). `cropGroupId` không phải uuid: `CORE.VALIDATION.FORMAT`; uuid không có nhóm nào: danh sách rỗng (không 404).

## 3. Thêm, sửa — lỗi riêng

| Khoá `fieldErrors` | `code` | `messageParams` | Khi nào |
| --- | --- | --- | --- |
| `CropGroupId` | `CORE.VALIDATION.REQUIRED` | — | Vắng, `null`, hay `00000000-…` (`CH-TB-04`) |
| `CropGroupId` | `NONGNGHIEP.CROP_SPECIES.CROP_GROUP_NOT_FOUND` | — | Không có nhóm đó trong đơn vị, hay đã xoá |
| `CropGroupId` | `NONGNGHIEP.CROP_SPECIES.CROP_GROUP_INACTIVE` | — | Nhóm *Ngừng hoạt động* (`LCT-AC-02.10`) — chỉ khi thêm hoặc đổi nhóm |
| `YieldUnit`, `BaseUnit` | `CORE.VALIDATION.REQUIRED` · `CORE.VALIDATION.FORMAT` | — | Trống · ngoài miền |
| `ScientificName` | `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: `"200"` | |
| `Citation` | `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: `"500"` | |
| `Description` | `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: `"1000"` | |
| `GrowthDays` · `HarvestDays` · `RestDays` | `CORE.VALIDATION.FORMAT` | — | Âm hay quá 100000. Sai kiểu (`"abc"`) là `CORE.VALIDATION.FAILED` không `fieldErrors` — FE gửi số hay `null` |
| `Stages` | `CORE.VALIDATION.MAX_ITEMS` | `MaxItems`: `"50"` | Quá 50 dòng |
| `Stages[i]` | `CORE.VALIDATION.REQUIRED` | — | Dòng thứ `i` là `null` |
| `Stages[i].Name` | `CORE.VALIDATION.REQUIRED` · `CORE.VALIDATION.MAX_LENGTH` (`MaxLength`: `"200"`) | | `i` chỉ số từ 0 (`LCT-AC-07.5`) |
| `Stages[i].Description` | `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: `"1000"` | |

## 4. Xoá — nơi dùng

`NONGNGHIEP.CROP_SPECIES.IN_USE` (422) khi còn giống cây trồng, sản phẩm nông nghiệp, **dịch bệnh** (loài mắc bệnh) hay **nhóm sản xuất** chưa xoá trỏ tới loài. `messageParams`: `Name`; `VarietyCount`, `ProductCount`, `DiseaseCount`, `ProductionGroupCount`, `ProductionProcessCount`, `DiseaseRegulationCount` — **kể cả** bản *Ngừng hoạt động*; luôn có mặt, kể cả `"0"`, FE bỏ dòng có số 0. `DiseaseCount` = số dịch bệnh chưa xoá có loài này ở bảng *Loài mắc bệnh*; thuốc bảo vệ thực vật trỏ tới dịch bệnh đó **không đếm riêng** — dịch bệnh đã chặn xoá loài, thuốc đã chặn xoá dịch bệnh. `ProductionProcessCount`, `DiseaseRegulationCount` = số quy trình sản xuất, quy định xử lý dịch bệnh chưa xoá chọn loài ([`production-processes.md`](production-processes.md), [`disease-regulations.md`](disease-regulations.md)). (Mùa vụ thêm khi có bảng; chưa trả.) Giai đoạn sinh trưởng là con của loài — xoá loài là xoá mềm cả giai đoạn.

## 5. Xuất

Tiền tố tệp `loai-cay-trong`. Cột: `code` Mã loài cây trồng · `name` Tên loài cây trồng · `scientificName` Tên khoa học · `cropGroup` Nhóm cây trồng (**tên** nhóm) · `source` Nguồn dữ liệu · `isActive` Trạng thái. Quyền `nong-nghiep.crop-species.export`.

## 6. Nhập

Tiền tố `loai-cay-trong`, loại việc `nong-nghiep.crop-species.import`. Cột, theo thứ tự (khoá → bắt buộc): `cropGroupCode` ✔ (**mã** nhóm; lỗi `NONGNGHIEP.CROP_SPECIES.CROP_GROUP_NOT_FOUND` / `_INACTIVE` ở dòng) · `code` ✔ · `name` ✔ · `scientificName` · `yieldUnit` ✔ · `baseUnit` ✔ · `growthDays` · `harvestDays` · `restDays` · `citation` · `description`. **Không có cột giai đoạn sinh trưởng** (nhập tay sau, `CH-BR-10`). Khoá trùng: `code`.

## 7. Thư viện mẫu

[`library.md`](library.md) với `<tài-nguyên>` = `crop-species`. `fields` mỗi dòng: `scientificName`, `cropGroupKey` (khoá bản mẫu nhóm), `cropGroupName` (tên nhóm mẫu). Bộ lọc riêng của hộp: **`cropGroupKey`** (query `cropGroupKey=crop-group.tt01.02`, so đúng chữ). **Bản cha là nhóm:** sao loài mà đơn vị chưa có nhóm thì sao luôn nhóm trong cùng giao dịch (`LCT-AC-08.1`); `addedCount` tính cả nhóm. Thư viện có 15 loài.
