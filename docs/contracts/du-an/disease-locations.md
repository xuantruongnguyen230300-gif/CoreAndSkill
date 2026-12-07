---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Vị trí gây bệnh (module `nong-nghiep`)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (viết trước mã, lượt Danh mục dịch bệnh và Ngân hàng giá, 2026-11-28). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/DiseaseLocationsController.cs`, chuỗi `private const string DiseaseLocationsRoute = NongNghiepRoutes.V1 + "/disease-locations";`; thư viện rỗng, cơ chế đủ — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/DiseaseLocations/DiseaseLocationLibraryResource.cs`, chuỗi `internal sealed class DiseaseLocationLibraryResource(`; script bảng — `database/scripts/modules/nong-nghiep/0005__nong-nghiep__them-bang-danh-muc-dich-benh-va-ngan-hang-gia.sql`, chuỗi `CREATE TABLE nong_nghiep.disease_location (`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/DiseaseLocationEndpointsTests.cs`, chuỗi `Delete_IsRefusedWhileADiseaseUsesTheLocation_VTG_AC_03_6`. **824 test của project module xanh** trên PostgreSQL thật qua Docker (2026-11-28; ArchTests 829 ca xanh). Chưa gọi thử trên database dev | Người dùng áp script `database/scripts/modules/nong-nghiep/0005__nong-nghiep__them-bang-danh-muc-dich-benh-va-ngan-hang-gia.sql` (**chưa áp**), gọi thử thật, rồi lật `Status:` |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/vi-tri-gay-benh/business-rules.md`](../../../spec/nong-nghiep/vi-tri-gay-benh/business-rules.md). Màn: [`../../Design/Screens/47-nong-nghiep-danh-muc-dich-benh.md`](../../Design/Screens/47-nong-nghiep-danh-muc-dich-benh.md).

**Card này chỉ nêu phần khác khuôn.** CRUD, xuất, nhập, hình dạng chung, mã lỗi chung: [`catalog.md`](catalog.md). Thư viện mẫu: [`library.md`](library.md). Đường dẫn `/api/v1/nong-nghiep/disease-locations`, quyền `nong-nghiep.disease-locations.{read,create,update,delete,import,export,add-from-system}`, tiền tố mã lỗi `DISEASE_LOCATION`. (Tên tài nguyên là khoá đã seed của quyền — **không** phải `disease-positions`.)

## 1. Field riêng

| Field | Kiểu | Bắt buộc ở `POST`/`PUT` | Ghi chú |
| --- | --- | :---: | --- |
| `description` | string \| null | | Tối đa 1.000 ký tự |

**Lĩnh vực không nhập** (VTG-BR-01): form không có ô. Response mang `field` **luôn** `"CROP"` (cột bảng hiển thị *Trồng trọt*) — máy chủ không lưu cột này và **không nhận** nó ở request. **Hình ảnh** (nhiều tệp) **chưa có** ở lượt này — cần tài nguyên tệp đính kèm.

Ví dụ một phần tử `items` / `data` (phác thảo, chưa phải response thật):

```json
{
  "id": "0193a4d0-1c40-7e40-8a11-6f2e3d4c5b11",
  "code": "VT-001",
  "name": "Lá",
  "field": "CROP",
  "description": "Phiến lá",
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

## 2. Danh sách — phần riêng

- `sortBy` allowlist: chung (`code`, `name`, `source`, `isActive`). Không bộ lọc riêng.

## 3. Thêm, sửa — lỗi riêng

| Khoá `fieldErrors` | `code` | `messageParams` | Khi nào |
| --- | --- | --- | --- |
| `Description` | `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: `"1000"` | |

## 4. Xoá

`NONGNGHIEP.DISEASE_LOCATION.IN_USE` (422) khi còn **dịch bệnh, dịch hại chưa xoá** chọn vị trí này (kể cả dịch bệnh *Ngừng hoạt động*). `messageParams`: `Name`, `DiseaseCount`. Nhật ký dịch bệnh (Pha 2) thêm nơi dùng sau.

## 5. Xuất

Tiền tố tệp `vi-tri-gay-benh`. Cột: `code` Mã vị trí gây bệnh · `name` Tên vị trí gây bệnh · `field` Lĩnh vực (`Trồng trọt`) · `source` Nguồn dữ liệu · `isActive` Trạng thái. Quyền `nong-nghiep.disease-locations.export`.

## 6. Nhập

Tiền tố `vi-tri-gay-benh`, loại việc `nong-nghiep.disease-location.import`. Cột, theo thứ tự (khoá → bắt buộc): `code` ✔ · `name` ✔ · `description`. Không cột ảnh. Khoá trùng: `code`.

## 7. Thư viện mẫu

[`library.md`](library.md) với `<tài-nguyên>` = `disease-locations`. **Thư viện rỗng ở bản đầu** (VTG §8): `GET …/library` trả danh sách rỗng; `library/copy` với khoá bất kỳ trả `NONGNGHIEP.LIBRARY.ITEM_NOT_FOUND`. Cơ chế đủ: bản mẫu mang `description`; hộp không cột phụ, không bộ lọc riêng; không bản cha.

## 8. Lệch so với spec / ghi chú cho FE

- Hình ảnh chưa có (§1).
- Nơi dùng khi xoá mới có dịch bệnh (§4).
