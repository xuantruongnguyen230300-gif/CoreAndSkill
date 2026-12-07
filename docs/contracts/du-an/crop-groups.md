---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Nhóm nuôi trồng (module `nong-nghiep`)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (viết trước mã, lượt Danh mục nuôi trồng, 2026-11-28). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3).
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Mã nhóm nuôi trồng (đọc mã 2026-11-28): `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/CropGroupsController.cs`, chuỗi `private const string CropGroupsRoute = NongNghiepRoutes.V1 + "/crop-groups";`; nơi dùng khi xoá — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/CropGroups/CropGroupSupport.cs`, chuỗi `"NONGNGHIEP.CROP_GROUP.IN_USE"`; cột xuất — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/CropGroups/CropGroupQueries.cs`, chuỗi `"nong-nghiep.crop-group.export"`; thư viện hai bản — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/ReferenceData/Library/crop-groups.json`, chuỗi `"key": "crop-group.tt01.02"`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/CropGroupEndpointsTests.cs`, chuỗi `Delete_OfAGroupThatHasSpecies_IsRefused_WithTheCountsOfWhereItIsUsed`. Test project module xanh trên PostgreSQL thật (2026-11-28) | Người dùng áp script `database/scripts/modules/nong-nghiep/0003__nong-nghiep__them-bang-danh-muc-nuoi-trong.sql` (**chưa áp**), gọi thử thật, rồi lật `Status:` |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/nhom-nuoi-trong/business-rules.md`](../../../spec/nong-nghiep/nhom-nuoi-trong/business-rules.md). Màn: [`../../Design/Screens/45-nong-nghiep-danh-muc-nuoi-trong.md`](../../Design/Screens/45-nong-nghiep-danh-muc-nuoi-trong.md).

**Card này chỉ nêu phần khác khuôn.** Năm endpoint CRUD, xuất, hình dạng chung, mã lỗi chung: [`catalog.md`](catalog.md). Thư viện mẫu: [`library.md`](library.md). Đường dẫn `/api/v1/nong-nghiep/crop-groups`, quyền `nong-nghiep.crop-groups.{read,create,update,delete,export,add-from-system}`. **Không có nhập tệp** (nguồn không có nút này ở màn này) — không có hai endpoint `import`, không có khoá `import`.

## 1. Field riêng (nối vào bản ghi chung của [`catalog.md`](catalog.md) §0)

| Field | Kiểu | Bắt buộc ở `POST`/`PUT` | Ghi chú |
| --- | --- | :---: | --- |
| `field` | string | ✔ | Lĩnh vực. Bản đầu chỉ `CROP` (*Trồng trọt*); giá trị khác là `CORE.VALIDATION.FORMAT` (NNT-BR-01) |
| `yieldUnit` | string | ✔ | Đơn vị sản lượng: `kg`·`ta`·`tan`·`yen` (NNT-BR-02) |
| `baseUnit` | string | ✔ | Đơn vị cơ sở: `cay`·`cong`·`goc`·`ha`·`m2` (NNT-BR-02) |
| `description` | string \| null | | Tối đa 1.000 ký tự; chuỗi rỗng lưu `null` |

Ví dụ một phần tử `items` / `data`:

```json
{
  "id": "0193a4d0-1c2b-7e40-8a11-6f2e3d4c5b01",
  "code": "TT01.02",
  "name": "Cây rau",
  "field": "CROP",
  "yieldUnit": "tan",
  "baseUnit": "ha",
  "description": null,
  "isActive": true,
  "source": "INHERITED",
  "libraryKey": "crop-group.tt01.02",
  "createdAt": "2026-11-28T08:20:11+00:00",
  "createdBy": "quantri",
  "updatedAt": "2026-11-28T08:20:11+00:00",
  "updatedBy": "quantri",
  "version": "51027"
}
```

Ví dụ là phác thảo, chưa phải response thật.

## 2. Danh sách — phần riêng

- `sortBy` allowlist: chung (`code`, `name`, `source`, `isActive`) — không cột riêng.
- Không bộ lọc riêng.

## 3. Thêm, sửa — lỗi riêng

| Khoá `fieldErrors` | `code` | `messageParams` | Khi nào |
| --- | --- | --- | --- |
| `Field`, `YieldUnit`, `BaseUnit` | `CORE.VALIDATION.REQUIRED` | — | Vắng, `null`, rỗng (`CH-TB-04`) |
| `Field`, `YieldUnit`, `BaseUnit` | `CORE.VALIDATION.FORMAT` | — | Ngoài miền ở bảng §1 / [`catalog.md`](catalog.md) §0 |
| `Description` | `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: `"1000"` | Quá 1.000 ký tự |

## 4. Xoá — nơi dùng

`NONGNGHIEP.CROP_GROUP.IN_USE` (422) khi còn loài cây trồng chưa xoá thuộc nhóm. `messageParams`: `Name`; `SpeciesCount` — số loài chưa xoá thuộc nhóm, **kể cả** loài *Ngừng hoạt động*; `ProductCount` — số sản phẩm nông nghiệp chưa xoá của các loài đó. Hai số luôn có mặt, kể cả `"0"`. `DiseaseCount` — số dịch bệnh chưa xoá có ít nhất một loài mắc bệnh thuộc nhóm (qua loài) — **đã trả từ lượt Tổ chức sản xuất**; luôn có mặt, kể cả `"0"`. Nhóm sản xuất trỏ tới loài của nhóm nên bị loài chặn, không đếm riêng. Nhóm *Ngừng hoạt động* thì loài đang dùng nó giữ nguyên.

## 5. Xuất

Tiền tố tệp `nhom-nuoi-trong`. Cột (khoá → tiêu đề, theo thứ tự mặc định): `code` Mã nhóm · `name` Tên nhóm · `field` Lĩnh vực · `source` Nguồn dữ liệu · `isActive` Trạng thái. Quyền `nong-nghiep.crop-groups.export`.

## 6. Thư viện mẫu

Hộp *Thêm từ hệ thống* — [`library.md`](library.md) với `<tài-nguyên>` = `crop-groups`. `fields` của mỗi dòng: rỗng (`{}`) — hộp hiện **Mã · Tên**. Không bộ lọc riêng. Thư viện có hai bản (`TT01.02` Cây rau, `TT01.04` Cây củ…); bản mẫu mang `field`, `yieldUnit`, `baseUnit` như lệnh *Thêm*. Nhóm là gốc — không có bản cha.
