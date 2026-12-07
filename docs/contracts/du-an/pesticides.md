---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Thuốc bảo vệ thực vật (module `nong-nghiep`)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (viết trước mã, lượt Danh mục vật tư, 2026-11-28). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Mã thuốc bảo vệ thực vật (đọc mã 2026-11-28): `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/PesticidesController.cs`, chuỗi `private const string PesticidesRoute = NongNghiepRoutes.V1 + "/pesticides";`; lỗi từng dòng hoạt chất, đối tượng — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/PesticideEndpointsTests.cs`, chuỗi `Create_WithBadRows_ReportsEachRowFieldUnderItsIndexedKey_TBV_AC_02_11`; tìm theo tên hoạt chất — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Pesticides/EfPesticideQueryService.cs`, chuỗi `TBV-BR-06: tìm khớp Mã, Tên HOẶC tên một hoạt chất`; thư viện rỗng, cơ chế đủ — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Pesticides/PesticideLibraryResource.cs`, chuỗi `internal sealed class PesticideLibraryResource(`; bảng mã cố định dùng chung — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/Common/MaterialChoices.cs`, chuỗi `public static readonly FixedChoices PesticideClasses = new(`; script bảng — `database/scripts/modules/nong-nghiep/0004__nong-nghiep__them-bang-danh-muc-vat-tu.sql`, chuỗi `CREATE TABLE nong_nghiep.pesticide (`. **824 test của project module xanh** trên PostgreSQL thật qua Docker (2026-11-28; ArchTests 829 ca xanh). Chưa gọi thử trên database dev | Người dùng áp script `database/scripts/modules/nong-nghiep/0004__nong-nghiep__them-bang-danh-muc-vat-tu.sql` lên database dev (**chưa áp**), gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:` |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/thuoc-bvtv/business-rules.md`](../../../spec/nong-nghiep/thuoc-bvtv/business-rules.md). Màn: [`../../Design/Screens/46-nong-nghiep-danh-muc-vat-tu.md`](../../Design/Screens/46-nong-nghiep-danh-muc-vat-tu.md).

**Card này chỉ nêu phần khác khuôn.** CRUD, xuất, nhập, hình dạng chung, mã lỗi chung: [`catalog.md`](catalog.md). Thư viện mẫu: [`library.md`](library.md). Đường dẫn `/api/v1/nong-nghiep/pesticides`, quyền `nong-nghiep.pesticides.{read,create,update,delete,import,export,add-from-system}`, tiền tố mã lỗi `PESTICIDE`. Thuốc thuộc **một doanh nghiệp vật tư đầu vào** ([`input-suppliers.md`](input-suppliers.md)), có 0..n dòng **hoạt chất** ([`active-ingredients.md`](active-ingredients.md)) và 0..n dòng **đối tượng phòng trừ**. Ô chọn cố định trên dây là **mã ASCII**; máy chủ cũng nhận nhãn tiếng Việt (không phân biệt hoa thường và dấu).

## 1. Field riêng

| Field | Kiểu | Bắt buộc ở `POST`/`PUT` | Ghi chú |
| --- | --- | :---: | --- |
| `class` | string | ✔ | Phân loại thuốc (TBV-BR-01), 13 mã: `INSECTICIDE` Thuốc trừ sâu · `FUNGICIDE` Thuốc trừ bệnh · `HERBICIDE` Thuốc trừ cỏ · `RODENTICIDE` Thuốc trừ chuột · `GROWTH_REGULATOR` Thuốc điều hoà sinh trưởng · `INSECT_ATTRACTANT` Chất dẫn dụ côn trùng · `MOLLUSCICIDE` Thuốc trừ ốc · `ADJUVANT` Chất hỗ trợ (chất trải) · `TERMITICIDE` Thuốc trừ mối · `FOREST_PRODUCT_PRESERVATIVE` Thuốc bảo quản lâm sản · `WAREHOUSE_FUMIGANT` Thuốc khử trùng kho · `POST_HARVEST_PRESERVATIVE` Thuốc bảo quản nông sản sau thu hoạch · `SEED_TREATMENT` Thuốc xử lý hạt giống |
| `unit` | string | ✔ | Đơn vị tính (TBV-BR-02), 7 mã: `yen` yến · `ta` tạ · `ml` ml · `lit` lít · `m3` m³ · `kg` kg · `tan` tấn |
| `dosageForm` | string \| null | | Dạng thuốc, chữ tự do, tối đa 100 ký tự |
| `packageForm` | string \| null | | Dạng đóng gói, 5 mã: `bao` bao · `thung` thùng · `chai` chai · `lo` lọ · `ong` ống |
| `distributionForm` | string | ✔ | Hình thức lưu hành: `PUBLISHED` — *Công bố lưu hành*, `INTERNAL` — *Tự sản xuất dùng nội bộ* |
| `originCountry` | string | ✔ | Xuất xứ, chữ tự do, tối đa 100 ký tự, đếm trước khi cắt khoảng trắng (TBV-BR-02) |
| `supplierId` | string (uuid) | ✔ | Doanh nghiệp vật tư đầu vào. Phải là doanh nghiệp **chưa xoá**; ở `POST`, và ở `PUT` khi **đổi** doanh nghiệp, còn phải *Hoạt động*. Response có thể trả `null` với bản kế thừa từ thư viện (TBV §8) — `PUT` **buộc điền** |
| `citation` | string \| null | | Nguồn trích dẫn, tối đa 500 ký tự |
| `description` | string \| null | | Tối đa 1.000 ký tự |
| `ingredients` | array | | 0..50 dòng; **ở request và ở chi tiết `GET …/{id}`** (danh sách mang `ingredientNames` thay cho nó). `PUT` **thay toàn bộ** danh sách |
| `targets` | array | | 0..50 dòng; như `ingredients`. `PUT` thay toàn bộ |

**Hình ảnh** (TBV-BR-05) **chưa có** ở lượt này — cần tài nguyên tệp đính kèm, làm ở lượt sau.

### Dòng hoạt chất — `ingredients[]`

| Field | Kiểu | Bắt buộc | Ghi chú |
| --- | --- | :---: | --- |
| `activeIngredientId` | string (uuid) | ✔ | Hoạt chất ([`active-ingredients.md`](active-ingredients.md)) **chưa xoá**; hoạt chất *Ngừng hoạt động* chỉ bị từ chối khi dòng **mới thêm** (dòng đã có của thuốc giữ được). Không lặp hai dòng trong một thuốc |
| `content` | number \| null | | Hàm lượng, `0` đến `1000000000`, tối đa 4 chữ số lẻ |
| `unit` | string | ✔ | Đơn vị hàm lượng, **chữ tự do**, tối đa 20 ký tự (`g/l`, `%`…) |
| `isMain` | boolean | | Chất chính; vắng là `false` |

Response thêm: `activeIngredientCode`, `activeIngredientName`, `activeIngredientIsActive` (đọc ghép, tên hiện hành).

### Dòng đối tượng phòng trừ — `targets[]`

| Field | Kiểu | Bắt buộc | Ghi chú |
| --- | --- | :---: | --- |
| `cropGroupId` | string (uuid) \| null | | Nhóm cây trồng **chưa xoá** |
| `cropSpeciesId` | string (uuid) \| null | | Loài cây trồng **chưa xoá**; khi có cả `cropGroupId` thì loài phải thuộc nhóm đó |
| `diseaseId` | string (uuid) | ✔ | Dịch bệnh, dịch hại ([`diseases.md`](diseases.md)). Phải là dịch bệnh **chưa xoá**; dịch bệnh *Ngừng hoạt động* chỉ bị từ chối khi dòng **mới thêm** (dịch bệnh đã có ở dòng của thuốc giữ được). Database có khoá ngoại thật tới `disease` |
| `preHarvestDays` | integer \| null | | Thời gian cách ly (ngày), `0..100000` |
| `reentryDays` | integer \| null | | Thời gian tái nhập (ngày), `0..100000` |

Response thêm: `cropGroupCode`, `cropGroupName`, `cropSpeciesCode`, `cropSpeciesName`, `diseaseCode`, `diseaseName`, `diseaseIsActive` (đọc ghép, tên hiện hành).

### Field chỉ có ở response

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `supplierCode`, `supplierName` | string \| null | Mã và tên **hiện hành** của doanh nghiệp |
| `supplierIsActive` | boolean \| null | |
| `ingredientNames` | string[] | **Chỉ ở danh sách**: tên hoạt chất theo thứ tự dòng (FE nối bằng dấu phẩy, `-` khi rỗng) |

Ví dụ chi tiết (phác thảo, chưa phải response thật):

```json
{
  "id": "0193a4d0-1c30-7e40-8a11-6f2e3d4c5b07",
  "code": "THUOC-001",
  "name": "Thuốc trừ sâu sinh học A",
  "class": "INSECTICIDE",
  "unit": "lit",
  "dosageForm": "Dung dịch",
  "packageForm": "chai",
  "distributionForm": "PUBLISHED",
  "originCountry": "Việt Nam",
  "supplierId": "0193a4d0-1c31-7e40-8a11-6f2e3d4c5b08",
  "supplierCode": "DN-001",
  "supplierName": "Công ty TNHH Nông nghiệp Hùng Cường",
  "supplierIsActive": true,
  "citation": null,
  "description": null,
  "ingredients": [
    { "activeIngredientId": "0193a4d0-1c2f-7e40-8a11-6f2e3d4c5b06", "activeIngredientCode": "HC-001", "activeIngredientName": "Abamectin", "activeIngredientIsActive": true, "content": 18, "unit": "g/l", "isMain": true }
  ],
  "targets": [
    { "cropGroupId": "0193a4d0-1c2b-7e40-8a11-6f2e3d4c5b01", "cropGroupCode": "TT01.02", "cropGroupName": "Cây rau", "cropSpeciesId": "0193a4d0-1c2c-7e40-8a11-6f2e3d4c5b02", "cropSpeciesCode": "00221", "cropSpeciesName": "Tía tô", "diseaseId": "0193a4d0-1c32-7e40-8a11-6f2e3d4c5b09", "preHarvestDays": 7, "reentryDays": 1 }
  ],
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
- `searchText` khớp thêm **tên hoạt chất** của thuốc (TBV-BR-06): `Abamectin` ra thuốc có hoạt chất đó dù tên thuốc không chứa chữ ấy; cũng không phân biệt hoa thường và dấu.
- Bộ lọc riêng: `class` (mã, ngoài miền là `CORE.VALIDATION.FORMAT` ở khoá `Class`), `supplierId` (uuid), `distributionForm` (`PUBLISHED`/`INTERNAL`, khoá `DistributionForm`). Các bộ lọc **giao** với nhau.
- Danh sách chỉ mang `ingredientNames` (một truy vấn cho cả trang), không mang `ingredients` / `targets`.

## 3. Thêm, sửa — lỗi riêng

| Khoá `fieldErrors` | `code` | `messageParams` | Khi nào |
| --- | --- | --- | --- |
| `Class` · `Unit` · `DistributionForm` | `CORE.VALIDATION.REQUIRED` · `CORE.VALIDATION.FORMAT` | — | Trống · ngoài miền |
| `PackageForm` | `CORE.VALIDATION.FORMAT` | — | Ngoài 5 giá trị (null hợp lệ) |
| `OriginCountry` | `CORE.VALIDATION.REQUIRED` · `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: `"100"` | |
| `DosageForm` | `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: `"100"` | |
| `Citation` · `Description` | `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: `"500"` · `"1000"` | |
| `SupplierId` | `CORE.VALIDATION.REQUIRED` | — | Vắng, `null`, hay `00000000-…` |
| `SupplierId` | `NONGNGHIEP.PESTICIDE.SUPPLIER_NOT_FOUND` | — | Không có doanh nghiệp đó trong đơn vị, hay đã xoá |
| `SupplierId` | `NONGNGHIEP.PESTICIDE.SUPPLIER_INACTIVE` | — | Doanh nghiệp *Ngừng hoạt động* — chỉ khi thêm hoặc đổi doanh nghiệp |
| `Ingredients` · `Targets` | `CORE.VALIDATION.MAX_ITEMS` | `MaxItems`: `"50"` | Quá 50 dòng |
| `Ingredients[i].ActiveIngredientId` | `CORE.VALIDATION.REQUIRED` | — | `i` đếm từ 0 |
| `Ingredients[i].ActiveIngredientId` | `NONGNGHIEP.PESTICIDE.INGREDIENT_NOT_FOUND` · `NONGNGHIEP.PESTICIDE.INGREDIENT_INACTIVE` · `NONGNGHIEP.PESTICIDE.INGREDIENT_REPEATED` | — | Không có / dòng mới thêm mà hoạt chất ngừng hoạt động / lặp ở dòng đứng sau |
| `Ingredients[i].Unit` | `CORE.VALIDATION.REQUIRED` · `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: `"20"` | |
| `Ingredients[i].Content` | `CORE.VALIDATION.FORMAT` | — | Âm hay quá `1000000000` |
| `Targets[i].DiseaseId` | `CORE.VALIDATION.REQUIRED` | — | Vắng hay `00000000-…` |
| `Targets[i].DiseaseId` | `NONGNGHIEP.PESTICIDE.DISEASE_NOT_FOUND` · `NONGNGHIEP.PESTICIDE.DISEASE_INACTIVE` | — | Không có dịch bệnh đó trong đơn vị, hay đã xoá / dòng mới thêm mà dịch bệnh *Ngừng hoạt động* |
| `Targets[i].CropGroupId` · `Targets[i].CropSpeciesId` | `NONGNGHIEP.PESTICIDE.CROP_GROUP_NOT_FOUND` · `NONGNGHIEP.PESTICIDE.CROP_SPECIES_NOT_FOUND` | — | Không có / đã xoá |
| `Targets[i].CropSpeciesId` | `NONGNGHIEP.PESTICIDE.TARGET_SPECIES_NOT_IN_GROUP` | — | Có cả nhóm và loài mà loài không thuộc nhóm |
| `Targets[i].PreHarvestDays` · `.ReentryDays` | `CORE.VALIDATION.FORMAT` | — | Ngoài `0..100000` |

## 4. Xoá

Lỗi `NONGNGHIEP.PESTICIDE.IN_USE` (`BusinessRule`, 422) khi còn **dòng giá chưa xoá** ở [`price-bank.md`](price-bank.md) trỏ tới thuốc (kể cả dòng giá *Ngừng hoạt động*). `messageParams`: `Name`, `PriceCount` — chuỗi, luôn có mặt kể cả `"0"`. Phiếu kho, công việc, quy trình, quy định xử lý dịch bệnh thuộc Pha 2–3 — thêm nơi dùng sau. Xoá thuốc xoá mềm luôn các dòng hoạt chất và đối tượng của nó.

## 5. Xuất

Tiền tố tệp `thuoc-bvtv`. Cột: `code` Mã thuốc · `name` Tên thuốc · `class` Phân loại thuốc · `ingredients` Hoạt chất (tên, nối bằng `, `) · `supplier` Doanh nghiệp vật tư đầu vào (tên) · `distributionForm` Hình thức lưu hành · `source` Nguồn dữ liệu · `isActive` Trạng thái. Giá trị là nhãn tiếng Việt. Tham số lọc: như §2, gồm `searchText` khớp tên hoạt chất. Quyền `nong-nghiep.pesticides.export`.

## 6. Nhập

Tiền tố `thuoc-bvtv`, loại việc `nong-nghiep.pesticide.import`. Cột, theo thứ tự (khoá → bắt buộc): `code` ✔ · `name` ✔ · `class` ✔ · `unit` ✔ · `dosageForm` · `packageForm` · `distributionForm` ✔ · `originCountry` ✔ · `supplierCode` ✔ (**mã** doanh nghiệp) · `citation` · `description`. **Không** cột hoạt chất, đối tượng phòng trừ, ảnh (CH-BR-10). Mã doanh nghiệp không có: lỗi dòng `NONGNGHIEP.PESTICIDE.SUPPLIER_NOT_FOUND` ở cột `supplierCode`; doanh nghiệp *Ngừng hoạt động*: `SUPPLIER_INACTIVE` cùng cột. Khoá trùng: `code`.

## 7. Thư viện mẫu

[`library.md`](library.md) với `<tài-nguyên>` = `pesticides`. **Thư viện rỗng ở bản đầu** (TBV-AC-08.1): `GET …/library` trả danh sách rỗng; `library/copy` với khoá bất kỳ trả `NONGNGHIEP.LIBRARY.ITEM_NOT_FOUND`. Khi có tệp: `fields` mỗi dòng `class`, `unit`; bộ lọc riêng `class`. **Bản mẫu mang trường phẳng; dòng hoạt chất (`…Key` tới hoạt chất — TBV §8, ADR-0178 quyết định 8) chưa nối** vì tệp rỗng: khi có dữ liệu thật, lượt đó mở rộng bản cha dạng mảng. Doanh nghiệp vật tư không có trong thư viện: bản kế thừa có `supplierId = null` (§1).

## 8. Lệch so với spec / ghi chú cho FE

- Hình ảnh chưa có (§1).
- Thư viện chưa mang dòng hoạt chất (§7).
