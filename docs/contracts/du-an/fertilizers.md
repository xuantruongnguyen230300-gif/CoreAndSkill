---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Phân bón (module `nong-nghiep`)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (viết trước mã, lượt Danh mục vật tư, 2026-11-28). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Mã phân bón (đọc mã 2026-11-28): `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/FertilizersController.cs`, chuỗi `private const string FertilizersRoute = NongNghiepRoutes.V1 + "/fertilizers";`; thay bảng thành phần, xoá mềm dòng con — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/FertilizerEndpointsTests.cs`, chuỗi `Update_ReplacesTheIngredientRows_TheVersionGuardsIt_AndDeleteSoftDeletesTheRows`; thư viện rỗng — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Fertilizers/FertilizerLibraryResource.cs`, chuỗi `internal sealed class FertilizerLibraryResource(`; bảng mã cố định dùng chung — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/Common/MaterialChoices.cs`, chuỗi `public static readonly FixedChoices PesticideClasses = new(`; script bảng — `database/scripts/modules/nong-nghiep/0004__nong-nghiep__them-bang-danh-muc-vat-tu.sql`, chuỗi `CREATE TABLE nong_nghiep.pesticide (`. **824 test của project module xanh** trên PostgreSQL thật qua Docker (2026-11-28; ArchTests 829 ca xanh). Chưa gọi thử trên database dev | Người dùng áp script `database/scripts/modules/nong-nghiep/0004__nong-nghiep__them-bang-danh-muc-vat-tu.sql` lên database dev (**chưa áp**), gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:` |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/phan-bon/business-rules.md`](../../../spec/nong-nghiep/phan-bon/business-rules.md). Màn: [`../../Design/Screens/46-nong-nghiep-danh-muc-vat-tu.md`](../../Design/Screens/46-nong-nghiep-danh-muc-vat-tu.md).

**Card này chỉ nêu phần khác khuôn.** CRUD, xuất, nhập, hình dạng chung, mã lỗi chung: [`catalog.md`](catalog.md). Thư viện mẫu: [`library.md`](library.md). Đường dẫn `/api/v1/nong-nghiep/fertilizers`, quyền `nong-nghiep.fertilizers.{read,create,update,delete,import,export,add-from-system}`, tiền tố mã lỗi `FERTILIZER`. Phân bón giống [`pesticides.md`](pesticides.md) về doanh nghiệp vật tư, hình thức lưu hành, xuất xứ, dòng thành phần — card này chỉ nêu chỗ khác; **không có** bảng *Đối tượng phòng trừ* và **không có** dạng đóng gói.

## 1. Field riêng

| Field | Kiểu | Bắt buộc ở `POST`/`PUT` | Ghi chú |
| --- | --- | :---: | --- |
| `class` | string | ✔ | Phân loại phân bón (PB-BR-01), 5 mã: `INORGANIC` Phân bón vô cơ · `ORGANIC` Phân bón hữu cơ · `BIOLOGICAL` Phân bón sinh học · `MICROBIAL` Phân bón vi sinh · `FOLIAR` Phân bón lá |
| `unit` | string | ✔ | Đơn vị tính, 7 mã như [`pesticides.md`](pesticides.md) §1 |
| `dosageForm` | string \| null | | Dạng phân bón, chữ tự do, tối đa 100 ký tự |
| `color` | string \| null | | Màu sắc, chữ tự do, tối đa 50 ký tự |
| `distributionForm` | string | ✔ | `PUBLISHED` · `INTERNAL` — như thuốc |
| `originCountry` | string | ✔ | Xuất xứ, chữ tự do, tối đa 100 ký tự |
| `supplierId` | string (uuid) | ✔ | Như thuốc: chưa xoá; *Hoạt động* khi thêm hay đổi; response có thể `null` với bản kế thừa, `PUT` buộc điền |
| `citation` | string \| null | | Tối đa 500 ký tự |
| `description` | string \| null | | Tối đa 1.000 ký tự |
| `ingredients` | array | | 0..50 dòng thành phần, ở request và chi tiết; `PUT` thay toàn bộ |

**Hình ảnh chưa có** ở lượt này (như thuốc).

### Dòng thành phần — `ingredients[]`

Cùng hình dạng và luật với dòng hoạt chất của thuốc ([`pesticides.md`](pesticides.md) §1): `activeIngredientId` ✔ (danh mục *Hoạt chất / thành phần*), `content`, `unit` ✔ (chữ ≤ 20), `isMain`; response thêm `activeIngredientCode`, `activeIngredientName`, `activeIngredientIsActive`. Không lặp một thành phần hai dòng (PB-BR-03).

### Field chỉ có ở response

`supplierCode`, `supplierName`, `supplierIsActive` như thuốc; `ingredientNames` (**chỉ ở danh sách**) — tên thành phần theo thứ tự dòng.

Ví dụ danh sách (phác thảo, chưa phải response thật):

```json
{
  "id": "0193a4d0-1c33-7e40-8a11-6f2e3d4c5b0a",
  "code": "PB-001",
  "name": "Phân hữu cơ vi sinh A",
  "class": "ORGANIC",
  "unit": "kg",
  "dosageForm": null,
  "color": "Nâu",
  "distributionForm": "PUBLISHED",
  "originCountry": "Việt Nam",
  "supplierId": "0193a4d0-1c31-7e40-8a11-6f2e3d4c5b08",
  "supplierCode": "DN-001",
  "supplierName": "Công ty TNHH Nông nghiệp Hùng Cường",
  "supplierIsActive": true,
  "citation": null,
  "description": null,
  "ingredientNames": ["Đạm (N)"],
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

- `sortBy` allowlist: chung + `class`, `unit`, `distributionForm`, `supplierName`.
- `searchText` chỉ khớp `code` hoặc `name` (khác thuốc: spec phân bón không đòi khớp tên thành phần).
- Bộ lọc riêng: `class` (khoá lỗi `Class`), `supplierId` (uuid), `distributionForm`.

## 3. Thêm, sửa — lỗi riêng

Như [`pesticides.md`](pesticides.md) §3 với tiền tố `NONGNGHIEP.FERTILIZER.` thay `NONGNGHIEP.PESTICIDE.`, **bỏ** `PackageForm` và `Targets[…]`, thêm `Color` (`CORE.VALIDATION.MAX_LENGTH`, `MaxLength`: `"50"`). Mã riêng: `SUPPLIER_NOT_FOUND` · `SUPPLIER_INACTIVE` · `INGREDIENT_NOT_FOUND` · `INGREDIENT_INACTIVE` · `INGREDIENT_REPEATED`.

## 4. Xoá

Như thuốc: `NONGNGHIEP.FERTILIZER.IN_USE` (422) khi còn **dòng giá chưa xoá** ở [`price-bank.md`](price-bank.md) trỏ tới phân bón; `messageParams`: `Name`, `PriceCount`. Phiếu kho, công việc (Pha 2–3) thêm nơi dùng sau. Xoá phân bón xoá mềm luôn dòng thành phần.

## 5. Xuất

Tiền tố tệp `phan-bon`. Cột: `code` Mã phân bón · `name` Tên phân bón · `class` Phân loại phân bón · `supplier` Doanh nghiệp vật tư đầu vào · `source` Nguồn dữ liệu · `isActive` Trạng thái. Quyền `nong-nghiep.fertilizers.export`.

## 6. Nhập

Tiền tố `phan-bon`, loại việc `nong-nghiep.fertilizer.import`. Cột, theo thứ tự: `code` ✔ · `name` ✔ · `class` ✔ · `unit` ✔ · `dosageForm` · `color` · `distributionForm` ✔ · `originCountry` ✔ · `supplierCode` ✔ (**mã** doanh nghiệp) · `citation` · `description`. Không cột thành phần, ảnh. Khoá trùng: `code`.

## 7. Thư viện mẫu

[`library.md`](library.md) với `<tài-nguyên>` = `fertilizers`. **Thư viện rỗng ở bản đầu** (PB-AC-08.1); `fields` khi có tệp: `class`, `unit`; bộ lọc riêng `class`; dòng thành phần chưa nối như thuốc.

## 8. Lệch so với spec / ghi chú cho FE

Hình ảnh chưa có; thư viện chưa mang dòng thành phần.
