---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Hoạt chất / thành phần (module `nong-nghiep`)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (viết trước mã, lượt Danh mục vật tư, 2026-11-28). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Mã hoạt chất / thành phần (đọc mã 2026-11-28): `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/ActiveIngredientsController.cs`, chuỗi `private const string ActiveIngredientsRoute = NongNghiepRoutes.V1 + "/active-ingredients";`; phân loại thuộc đúng nhóm — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/ActiveIngredients/ActiveIngredient.cs`, chuỗi `var allowed = MaterialChoices.ClassesOf(groupCode);`; chặn xoá khi thuốc, phân bón dùng — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/ActiveIngredientEndpointsTests.cs`, chuỗi `Delete_IsRefused_WhileAPesticideOrAFertilizerUsesTheIngredient_HC_AC_03_6`; bảng mã cố định dùng chung — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/Common/MaterialChoices.cs`, chuỗi `public static readonly FixedChoices PesticideClasses = new(`; script bảng — `database/scripts/modules/nong-nghiep/0004__nong-nghiep__them-bang-danh-muc-vat-tu.sql`, chuỗi `CREATE TABLE nong_nghiep.pesticide (`. **824 test của project module xanh** trên PostgreSQL thật qua Docker (2026-11-28; ArchTests 829 ca xanh). Chưa gọi thử trên database dev | Người dùng áp script `database/scripts/modules/nong-nghiep/0004__nong-nghiep__them-bang-danh-muc-vat-tu.sql` lên database dev (**chưa áp**), gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:` |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/hoat-chat/business-rules.md`](../../../spec/nong-nghiep/hoat-chat/business-rules.md). Màn: [`../../Design/Screens/46-nong-nghiep-danh-muc-vat-tu.md`](../../Design/Screens/46-nong-nghiep-danh-muc-vat-tu.md).

**Card này chỉ nêu phần khác khuôn.** CRUD, xuất, nhập, hình dạng chung, mã lỗi chung: [`catalog.md`](catalog.md). Thư viện mẫu: [`library.md`](library.md). Đường dẫn `/api/v1/nong-nghiep/active-ingredients`, quyền `nong-nghiep.active-ingredients.{read,create,update,delete,import,export,add-from-system}`, tiền tố mã lỗi `ACTIVE_INGREDIENT`. Hoạt chất / thành phần là ô chọn của [`pesticides.md`](pesticides.md) (bảng *Hoạt chất*) và [`fertilizers.md`](fertilizers.md) (bảng *Thành phần*).

## 1. Field riêng

Mọi ô chọn cố định trên dây là **mã ASCII** (response luôn trả mã); máy chủ **cũng nhận nhãn tiếng Việt**, không phân biệt hoa thường và dấu (cột của tệp nhập gõ nhãn được).

| Field | Kiểu | Bắt buộc | Ghi chú |
| --- | --- | :---: | --- |
| `materialGroup` | string \| null | | Nhóm vật tư (HC-BR-01): `PESTICIDE` — *Thuốc bảo vệ thực vật*, `FERTILIZER` — *Phân bón* |
| `materialClass` | string \| null | | Phân loại vật tư, **thuộc đúng nhóm đã chọn** (HC-BR-02); **chưa chọn nhóm thì không được có phân loại**. `PESTICIDE`: `INSECTICIDE` · `FUNGICIDE` · `HERBICIDE` · `RODENTICIDE` · `GROWTH_REGULATOR` · `INSECT_ATTRACTANT` · `MOLLUSCICIDE` · `ADJUVANT` · `TERMITICIDE` · `FOREST_PRODUCT_PRESERVATIVE` · `WAREHOUSE_FUMIGANT` · `POST_HARVEST_PRESERVATIVE` · `SEED_TREATMENT` (13 loại thuốc, nhãn ở [`pesticides.md`](pesticides.md) §1); `FERTILIZER`: `INORGANIC` · `ORGANIC` · `BIOLOGICAL` · `MICROBIAL` · `FOLIAR` (5 loại phân bón, nhãn ở [`fertilizers.md`](fertilizers.md) §1) |
| `citation` | string \| null | | Nguồn trích dẫn, tối đa 500 ký tự |
| `controlStatus` | string \| null | | Tình trạng kiểm soát (HC-BR-03): `BANNED` — *Cấm*, `RESTRICTED` — *Hạn chế* |
| `description` | string \| null | | Tối đa 1.000 ký tự |

**Lĩnh vực** (HC-BR-04, chỉ `Trồng trọt`) **không lưu và không có trường** — một giá trị duy nhất; FE hiện chữ cố định. Tệp nhập cũng không có cột này (màn 46).

Ví dụ một phần tử `items` / `data` (phác thảo, chưa phải response thật):

```json
{
  "id": "0193a4d0-1c2f-7e40-8a11-6f2e3d4c5b06",
  "code": "HC-001",
  "name": "Abamectin",
  "materialGroup": "PESTICIDE",
  "materialClass": "INSECTICIDE",
  "citation": null,
  "controlStatus": "RESTRICTED",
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

Chi tiết `GET …/{id}` cùng shape với phần tử danh sách.

## 2. Danh sách — phần riêng

- `sortBy` allowlist: chung + `materialGroup`, `materialClass`, `controlStatus`.
- Bộ lọc riêng (so đúng chữ, **mã**; giá trị ngoài miền là `CORE.VALIDATION.FORMAT` ở khoá `MaterialGroup` / `MaterialClass`): `materialGroup`, `materialClass`. Hai bộ lọc **giao** với nhau và với bộ lọc chung. FE gửi `materialClass` chỉ khi đã chọn nhóm.

## 3. Thêm, sửa — lỗi riêng

| Khoá `fieldErrors` | `code` | `messageParams` | Khi nào |
| --- | --- | --- | --- |
| `MaterialGroup` | `CORE.VALIDATION.FORMAT` | — | Ngoài hai giá trị |
| `MaterialClass` | `CORE.VALIDATION.FORMAT` | — | Ngoài miền, không thuộc nhóm đã chọn, hay có phân loại mà chưa chọn nhóm (HC-AC-02.12: đổi nhóm thì phân loại cũ phải bỏ — FE gửi `null`) |
| `ControlStatus` | `CORE.VALIDATION.FORMAT` | — | Ngoài `BANNED`, `RESTRICTED` |
| `Citation` | `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: `"500"` | |
| `Description` | `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: `"1000"` | |

## 4. Xoá

Lỗi `NONGNGHIEP.ACTIVE_INGREDIENT.IN_USE` (`BusinessRule`, 422) khi còn thuốc hay phân bón **chưa xoá** có dòng hoạt chất / thành phần trỏ tới (HC-AC-03.6). `messageParams`: `Name`, `PesticideCount`, `FertilizerCount`, `PriceCount` — chuỗi, luôn có mặt kể cả `"0"`, FE bỏ dòng có số 0; mỗi thuốc / phân bón chỉ đếm một lần dù có nhiều dòng. `PriceCount`: **dòng giá chưa xoá** ở [`price-bank.md`](price-bank.md) trỏ tới hoạt chất (HC §3) — nơi dùng thứ ba.

```json
{
  "code": "NONGNGHIEP.ACTIVE_INGREDIENT.IN_USE",
  "type": "BusinessRule",
  "message": "Hoạt chất / thành phần Abamectin đang được dùng nên không xoá được.",
  "messageParams": { "Name": "Abamectin", "PesticideCount": "2", "FertilizerCount": "0", "PriceCount": "1" },
  "fieldErrors": null
}
```

## 5. Xuất

Tiền tố tệp `hoat-chat`. Cột: `code` Mã hoạt chất / thành phần · `name` Tên hoạt chất / thành phần · `materialGroup` Nhóm vật tư · `materialClass` Phân loại vật tư · `controlStatus` Tình trạng kiểm soát · `source` Nguồn dữ liệu · `isActive` Trạng thái. Giá trị là nhãn tiếng Việt (ô trống là rỗng). Quyền `nong-nghiep.active-ingredients.export`.

## 6. Nhập

Tiền tố `hoat-chat`, loại việc `nong-nghiep.active-ingredient.import`. Cột, theo thứ tự (khoá → bắt buộc): `code` ✔ · `name` ✔ · `materialGroup` · `materialClass` · `citation` · `controlStatus` · `description`. Ô chọn ghi bằng nhãn tiếng Việt hay mã. Khoá trùng: `code`. `materialClass` không thuộc `materialGroup` của cùng dòng là lỗi dòng ở cột `materialClass`.

## 7. Thư viện mẫu

[`library.md`](library.md) với `<tài-nguyên>` = `active-ingredients`. **Thư viện rỗng ở bản đầu** (HC §8): `GET …/library` trả danh sách rỗng; `library/copy` với khoá bất kỳ trả `NONGNGHIEP.LIBRARY.ITEM_NOT_FOUND`. Cơ chế vẫn hoàn chỉnh — khi có tệp: `fields` mỗi dòng `materialGroup`, `materialClass`, `controlStatus`; bộ lọc riêng `materialGroup`; không có bản cha.

## 8. Lệch so với spec / ghi chú cho FE

- Khoá tài nguyên là `active-ingredients`, đúng khoá đã seed.
- **Không có trường Lĩnh vực** (§1).
- `GET …/library` mặc định bỏ qua `materialClass` làm bộ lọc — chỉ `materialGroup` (màn 46: hộp chỉ lọc theo *Nhóm vật tư*).
