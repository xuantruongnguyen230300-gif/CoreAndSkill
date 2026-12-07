---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Tác nhân gây hại (module `nong-nghiep`)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (viết trước mã, lượt Danh mục dịch bệnh và Ngân hàng giá, 2026-11-28). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/PathogensController.cs`, chuỗi `private const string PathogensRoute = NongNghiepRoutes.V1 + "/pathogens";`; thư viện rỗng, cơ chế đủ — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Pathogens/PathogenLibraryResource.cs`, chuỗi `internal sealed class PathogenLibraryResource(`; script bảng — `database/scripts/modules/nong-nghiep/0005__nong-nghiep__them-bang-danh-muc-dich-benh-va-ngan-hang-gia.sql`, chuỗi `CREATE TABLE nong_nghiep.pathogen (`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/PathogenEndpointsTests.cs`, chuỗi `EveryOneOfTheEightGroups_IsAccepted_TNH_AC_02_9`. **824 test của project module xanh** trên PostgreSQL thật qua Docker (2026-11-28; ArchTests 829 ca xanh). Chưa gọi thử trên database dev | Người dùng áp script `database/scripts/modules/nong-nghiep/0005__nong-nghiep__them-bang-danh-muc-dich-benh-va-ngan-hang-gia.sql` (**chưa áp**), gọi thử thật, rồi lật `Status:` |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/tac-nhan-gay-hai/business-rules.md`](../../../spec/nong-nghiep/tac-nhan-gay-hai/business-rules.md). Màn: [`../../Design/Screens/47-nong-nghiep-danh-muc-dich-benh.md`](../../Design/Screens/47-nong-nghiep-danh-muc-dich-benh.md).

**Card này chỉ nêu phần khác khuôn.** CRUD, xuất, nhập, hình dạng chung, mã lỗi chung: [`catalog.md`](catalog.md). Thư viện mẫu: [`library.md`](library.md). Đường dẫn `/api/v1/nong-nghiep/pathogens`, quyền `nong-nghiep.pathogens.{read,create,update,delete,import,export,add-from-system}`, tiền tố mã lỗi `PATHOGEN`. (Tên tài nguyên là khoá đã seed của quyền — **không** phải `disease-agents`.)

## 1. Field riêng

| Field | Kiểu | Bắt buộc ở `POST`/`PUT` | Ghi chú |
| --- | --- | :---: | --- |
| `scientificName` | string \| null | | Tên khoa học, tối đa 200 ký tự |
| `field` | string | ✔ | Lĩnh vực: `CROP` (*Trồng trọt*) — một giá trị (TNH-BR-02). Nhận cả nhãn `Trồng trọt` |
| `pathogenGroup` | string | ✔ | Nhóm tác nhân gây bệnh (TNH-BR-01), 8 mã: `WEED` Cỏ dại · `INSECT` Côn trùng · `RODENT_SNAIL` Động vật gặm nhấm/ốc sên · `PARASITE` Ký sinh trùng · `FUNGUS` Nấm · `MITE` Nhện · `BACTERIA` Vi khuẩn · `VIRUS_VIROID` Virus và viroid. Nhận cả nhãn tiếng Việt (không phân biệt hoa thường và dấu) |
| `citation` | string \| null | | Nguồn trích dẫn, tối đa 500 ký tự |
| `description` | string \| null | | Tối đa 1.000 ký tự |

**Hình ảnh, tài liệu pdf chưa có** ở lượt này — cần tài nguyên tệp đính kèm.

Ví dụ một phần tử `items` / `data` (phác thảo, chưa phải response thật):

```json
{
  "id": "0193a4d0-1c41-7e40-8a11-6f2e3d4c5b12",
  "code": "TN-001",
  "name": "Nấm Fusarium",
  "scientificName": "Fusarium oxysporum",
  "field": "CROP",
  "pathogenGroup": "FUNGUS",
  "citation": null,
  "description": null,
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

- `sortBy` allowlist: chung + `scientificName`, `pathogenGroup`.
- Bộ lọc riêng: `pathogenGroup` (mã, so đúng chữ; ngoài miền là `CORE.VALIDATION.FORMAT` ở khoá `PathogenGroup`). Lĩnh vực chỉ có một giá trị nên không có bộ lọc `field`.

## 3. Thêm, sửa — lỗi riêng

| Khoá `fieldErrors` | `code` | `messageParams` | Khi nào |
| --- | --- | --- | --- |
| `Field` · `PathogenGroup` | `CORE.VALIDATION.REQUIRED` · `CORE.VALIDATION.FORMAT` | — | Trống · ngoài miền |
| `ScientificName` | `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: `"200"` | |
| `Citation` · `Description` | `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: `"500"` · `"1000"` | |

## 4. Xoá

`NONGNGHIEP.PATHOGEN.IN_USE` (422) khi còn **dịch bệnh, dịch hại chưa xoá** chọn tác nhân này (kể cả dịch bệnh *Ngừng hoạt động*). `messageParams`: `Name`, `DiseaseCount`.

## 5. Xuất

Tiền tố tệp `tac-nhan-gay-hai`. Cột: `code` Mã tác nhân gây bệnh · `name` Tên tác nhân gây bệnh · `scientificName` Tên khoa học · `field` Lĩnh vực (`Trồng trọt`) · `pathogenGroup` Nhóm tác nhân gây bệnh (nhãn) · `source` Nguồn dữ liệu · `isActive` Trạng thái. Tham số lọc như §2. Quyền `nong-nghiep.pathogens.export`.

## 6. Nhập

Tiền tố `tac-nhan-gay-hai`, loại việc `nong-nghiep.pathogen.import`. Cột, theo thứ tự (khoá → bắt buộc): `code` ✔ · `name` ✔ · `scientificName` · `pathogenGroup` ✔ · `citation` · `description`. **Không** cột `field` (một giá trị — máy chủ đặt `CROP`), ảnh, tài liệu. Khoá trùng: `code`.

## 7. Thư viện mẫu

[`library.md`](library.md) với `<tài-nguyên>` = `pathogens`. **Thư viện rỗng ở bản đầu** (TNH §8): `GET …/library` trả danh sách rỗng; `library/copy` với khoá bất kỳ trả `NONGNGHIEP.LIBRARY.ITEM_NOT_FOUND`. Khi có tệp: `fields` mỗi dòng `pathogenGroup`, `scientificName`; bộ lọc riêng `pathogenGroup`; không bản cha.

## 8. Lệch so với spec / ghi chú cho FE

- Hình ảnh, tài liệu pdf chưa có (§1).
