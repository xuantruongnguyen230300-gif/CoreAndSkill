---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Thiết bị – dụng cụ (module `nong-nghiep`)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (viết trước mã, lượt Danh mục vật tư, 2026-11-28). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Mã thiết bị – dụng cụ (đọc mã 2026-11-28): `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/EquipmentController.cs`, chuỗi `private const string EquipmentRoute = NongNghiepRoutes.V1 + "/equipment";`; 12 đơn vị tính — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/EquipmentEndpointsTests.cs`, chuỗi `EveryOneOfTheTwelveUnits_IsAccepted_TDC_AC_02_9`; thư viện rỗng — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Equipment/EquipmentLibraryResource.cs`, chuỗi `internal sealed class EquipmentLibraryResource(`; bảng mã cố định dùng chung — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/Common/MaterialChoices.cs`, chuỗi `public static readonly FixedChoices PesticideClasses = new(`; script bảng — `database/scripts/modules/nong-nghiep/0004__nong-nghiep__them-bang-danh-muc-vat-tu.sql`, chuỗi `CREATE TABLE nong_nghiep.pesticide (`. **824 test của project module xanh** trên PostgreSQL thật qua Docker (2026-11-28; ArchTests 829 ca xanh). Chưa gọi thử trên database dev | Người dùng áp script `database/scripts/modules/nong-nghiep/0004__nong-nghiep__them-bang-danh-muc-vat-tu.sql` lên database dev (**chưa áp**), gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:` |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/thiet-bi-dung-cu/business-rules.md`](../../../spec/nong-nghiep/thiet-bi-dung-cu/business-rules.md). Màn: [`../../Design/Screens/46-nong-nghiep-danh-muc-vat-tu.md`](../../Design/Screens/46-nong-nghiep-danh-muc-vat-tu.md).

**Card này chỉ nêu phần khác khuôn.** CRUD, xuất, nhập, hình dạng chung, mã lỗi chung: [`catalog.md`](catalog.md). Thư viện mẫu: [`library.md`](library.md). Đường dẫn `/api/v1/nong-nghiep/equipment` (số nhiều giữ nguyên chữ `equipment`), quyền `nong-nghiep.equipment.{read,create,update,delete,import,export,add-from-system}`, tiền tố mã lỗi `EQUIPMENT`. Ô chọn cố định trên dây là **mã ASCII**; máy chủ cũng nhận nhãn tiếng Việt.

## 1. Field riêng

| Field | Kiểu | Bắt buộc ở `POST`/`PUT` | Ghi chú |
| --- | --- | :---: | --- |
| `equipmentClass` | string | ✔ | Phân loại (TDC-BR-01): hiện chỉ `EQUIPMENT_TOOL` — *Thiết bị, công cụ* |
| `unit` | string | ✔ | Đơn vị tính (TDC-BR-02), 12 mã: `yen` yến · `ta` tạ · `kg` kg · `tan` tấn · `ml` ml · `lit` lít · `m3` m³ · `bao` bao · `thung` thùng · `chai` chai · `lo` lọ · `ong` ống |
| `description` | string \| null | | Tối đa 1.000 ký tự |

**Hình ảnh chưa có** ở lượt này — cần tài nguyên tệp đính kèm, làm ở lượt sau.

Ví dụ một phần tử `items` / `data` (phác thảo, chưa phải response thật):

```json
{
  "id": "0193a4d0-1c34-7e40-8a11-6f2e3d4c5b0b",
  "code": "TB-001",
  "name": "Bình xịt điện 16 lít",
  "equipmentClass": "EQUIPMENT_TOOL",
  "unit": "bao",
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

- `sortBy` allowlist: chung + `equipmentClass`, `unit`.
- **Không có bộ lọc riêng** — chỉ `source`, `isActive` chung (màn 46: bộ lọc *Nguồn*, *Hoạt động*).

## 3. Thêm, sửa — lỗi riêng

| Khoá `fieldErrors` | `code` | `messageParams` | Khi nào |
| --- | --- | --- | --- |
| `EquipmentClass` · `Unit` | `CORE.VALIDATION.REQUIRED` · `CORE.VALIDATION.FORMAT` | — | Trống · ngoài miền |
| `Description` | `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: `"1000"` | |

## 4. Xoá

Lỗi `NONGNGHIEP.EQUIPMENT.IN_USE` (`BusinessRule`, 422) khi còn **dòng giá chưa xoá** ở [`price-bank.md`](price-bank.md) trỏ tới thiết bị. `messageParams`: `Name`, `PriceCount` — chuỗi, luôn có mặt kể cả `"0"`. Phiếu kho (Pha 3) thêm nơi dùng sau.

## 5. Xuất

Tiền tố tệp `thiet-bi-dung-cu`. Cột: `code` Mã thiết bị - dụng cụ · `name` Tên thiết bị - dụng cụ · `unit` Đơn vị tính (nhãn) · `source` Nguồn dữ liệu · `isActive` Trạng thái. Quyền `nong-nghiep.equipment.export`.

## 6. Nhập

Tiền tố `thiet-bi-dung-cu`, loại việc `nong-nghiep.equipment.import`. Cột, theo thứ tự: `code` ✔ · `name` ✔ · `equipmentClass` ✔ · `unit` ✔ · `description`. Không cột ảnh. Khoá trùng: `code`.

## 7. Thư viện mẫu

[`library.md`](library.md) với `<tài-nguyên>` = `equipment`. **Thư viện rỗng ở bản đầu** (TDC §8): `library` trả danh sách rỗng, `library/copy` trả `NONGNGHIEP.LIBRARY.ITEM_NOT_FOUND`. `fields` khi có tệp: `equipmentClass`, `unit`; không bộ lọc riêng, không bản cha.

## 8. Lệch so với spec / ghi chú cho FE

- Khoá tài nguyên và đường dẫn là `equipment` (đã seed), không phải `tools-equipment`.
- Hình ảnh chưa có.
