---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Giống cây trồng (module `nong-nghiep`)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (viết trước mã, lượt Danh mục nuôi trồng, 2026-11-28). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3).
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Mã giống cây trồng (đọc mã 2026-11-28): `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/CropVarietiesController.cs`, chuỗi `private const string CropVarietiesRoute = NongNghiepRoutes.V1 + "/crop-varieties";`; thư viện rỗng, cơ chế đủ — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/CropVarieties/CropVarietyLibraryResource.cs`, chuỗi `internal sealed class CropVarietyLibraryResource(`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/CropVarietyEndpointsTests.cs`, chuỗi `TheLibraryBox_IsEmptyInTheFirstRelease_AndCopyingAnyKeyIsRefused_GCT_AC_08_1`. **Hình ảnh của giống (GCT-BR-03) chưa có** — cần tài nguyên tệp đính kèm, làm ở lượt sau. Test project module xanh trên PostgreSQL thật (2026-11-28) | Người dùng áp script `database/scripts/modules/nong-nghiep/0003__nong-nghiep__them-bang-danh-muc-nuoi-trong.sql` (**chưa áp**), gọi thử thật, rồi lật `Status:` |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/giong-cay-trong/business-rules.md`](../../../spec/nong-nghiep/giong-cay-trong/business-rules.md). Màn: [`../../Design/Screens/45-nong-nghiep-danh-muc-nuoi-trong.md`](../../Design/Screens/45-nong-nghiep-danh-muc-nuoi-trong.md).

**Card này chỉ nêu phần khác khuôn.** CRUD, xuất, nhập, hình dạng chung, mã lỗi chung: [`catalog.md`](catalog.md). Thư viện mẫu: [`library.md`](library.md). Đường dẫn `/api/v1/nong-nghiep/crop-varieties`, quyền `nong-nghiep.crop-varieties.{read,create,update,delete,import,export,add-from-system}`. Giống thuộc **một loài** ([`crop-species.md`](crop-species.md)); nhóm là của loài đó, không lưu riêng (GCT-BR-01) — response đọc ghép ra, request **không** nhận nhóm.

## 1. Field riêng

| Field | Kiểu | Bắt buộc ở `POST`/`PUT` | Ghi chú |
| --- | --- | :---: | --- |
| `cropSpeciesId` | string (uuid) | ✔ | Loài của giống. Phải là loài **chưa xoá**; ở `POST`, và ở `PUT` khi **đổi** loài, loài còn phải *Hoạt động*. `PUT` giữ nguyên loài đang gắn thì loài *Ngừng hoạt động* vẫn được |
| `unit` | string | ✔ | Đơn vị tính: `kg`·`ta`·`tan`·`yen` (GCT-BR-02) |
| `description` | string \| null | | Tối đa 1.000 ký tự |

### Field chỉ có ở response (đọc ghép lúc truy vấn)

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `cropSpeciesCode`, `cropSpeciesName` | string | Mã và tên **hiện hành** của loài |
| `cropSpeciesIsActive` | boolean | Loài còn *Hoạt động* |
| `cropGroupId`, `cropGroupCode`, `cropGroupName` | string | Nhóm của loài |
| `cropGroupIsActive` | boolean | |

Ví dụ một phần tử `items` / `data`:

```json
{
  "id": "0193a4d0-1c2e-7e40-8a11-6f2e3d4c5b05",
  "code": "GCT-001",
  "name": "Tía tô lá tím",
  "unit": "kg",
  "description": null,
  "cropSpeciesId": "0193a4d0-1c2c-7e40-8a11-6f2e3d4c5b02",
  "cropSpeciesCode": "00221",
  "cropSpeciesName": "Tía tô",
  "cropSpeciesIsActive": true,
  "cropGroupId": "0193a4d0-1c2b-7e40-8a11-6f2e3d4c5b01",
  "cropGroupCode": "TT01.02",
  "cropGroupName": "Cây rau",
  "cropGroupIsActive": true,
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

- `sortBy` allowlist: chung + `unit`, `cropSpeciesName`, `cropGroupName`.
- Bộ lọc riêng: `cropGroupId` (uuid), `cropSpeciesId` (uuid) — như [`agri-products.md`](agri-products.md) §2.

## 3. Thêm, sửa — lỗi riêng

| Khoá `fieldErrors` | `code` | `messageParams` | Khi nào |
| --- | --- | --- | --- |
| `CropSpeciesId` | `CORE.VALIDATION.REQUIRED` | — | Vắng, `null`, hay `00000000-…` (`CH-TB-04`) |
| `CropSpeciesId` | `NONGNGHIEP.CROP_VARIETY.CROP_SPECIES_NOT_FOUND` | — | Không có loài đó trong đơn vị, hay đã xoá |
| `CropSpeciesId` | `NONGNGHIEP.CROP_VARIETY.CROP_SPECIES_INACTIVE` | — | Loài *Ngừng hoạt động* — chỉ khi thêm hoặc đổi loài |
| `Unit` | `CORE.VALIDATION.REQUIRED` · `CORE.VALIDATION.FORMAT` | — | Trống · ngoài miền |
| `Description` | `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: `"1000"` | |

## 4. Xoá

Lỗi `NONGNGHIEP.CROP_VARIETY.IN_USE` (`BusinessRule`, 422) khi còn **dòng giá chưa xoá** ở [`price-bank.md`](price-bank.md) trỏ tới giống. `messageParams`: `Name`, `PriceCount`, `ProductionProcessCount` — chuỗi, luôn có mặt kể cả `"0"`; quy trình sản xuất ([`production-processes.md`](production-processes.md)) chưa xoá chọn giống cũng chặn xoá. Mùa vụ, phiếu kho là các pha sau — thêm nơi dùng sau.

## 5. Xuất

Tiền tố tệp `giong-cay-trong`. Cột: `code` Mã giống cây trồng · `name` Tên giống cây trồng · `cropSpecies` Loài cây trồng (tên) · `cropGroup` Nhóm cây trồng (tên) · `source` Nguồn dữ liệu · `isActive` Trạng thái. Quyền `nong-nghiep.crop-varieties.export`.

## 6. Nhập

Tiền tố `giong-cay-trong`, loại việc `nong-nghiep.crop-varieties.import`. Cột, theo thứ tự (khoá → bắt buộc): `cropSpeciesCode` ✔ (**mã** loài) · `code` ✔ · `name` ✔ · `unit` ✔ · `description`. Không cột ảnh. Khoá trùng: `code`.

## 7. Thư viện mẫu

[`library.md`](library.md) với `<tài-nguyên>` = `crop-varieties`. **Thư viện rỗng ở bản đầu** (GCT-AC-08.1): `GET …/library` trả danh sách rỗng; `library/copy` với khoá bất kỳ trả `NONGNGHIEP.LIBRARY.ITEM_NOT_FOUND`. Cơ chế vẫn hoàn chỉnh — khi có tệp: `fields` mỗi dòng `unit`, `cropSpeciesKey`, `cropSpeciesName`, `cropGroupKey`, `cropGroupName`; bộ lọc riêng `cropGroupKey`, `cropSpeciesKey`; bản cha là loài rồi nhóm (GCT-AC-08.2).
