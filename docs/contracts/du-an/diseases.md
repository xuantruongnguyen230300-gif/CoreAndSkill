---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Dịch bệnh, dịch hại (module `nong-nghiep`)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (viết trước mã, lượt Danh mục dịch bệnh và Ngân hàng giá, 2026-11-28). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/DiseasesController.cs`, chuỗi `private const string DiseasesRoute = NongNghiepRoutes.V1 + "/diseases";`; kiểm tác nhân, vị trí, từng dòng loài, lọc theo nhóm tác nhân và nhóm nuôi trồng — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Diseases/EfDiseaseQueryService.cs`, chuỗi `Có ÍT NHẤT một loài thuộc nhóm nuôi trồng`; thư viện rỗng, cơ chế đủ — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Diseases/DiseaseLibraryResource.cs`, chuỗi `internal sealed class DiseaseLibraryResource(`; script bảng — `database/scripts/modules/nong-nghiep/0005__nong-nghiep__them-bang-danh-muc-dich-benh-va-ngan-hang-gia.sql`, chuỗi `CREATE TABLE nong_nghiep.disease (`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/DiseaseEndpointsTests.cs`, chuỗi `Create_Returns201_AndTheRecordReadsBackWithParentsAndSpecies_DBH_AC_02_1`, nối với thuốc — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/DiseaseAndPriceWiringTests.cs`, chuỗi `ADiseaseUsedByAPesticide_CannotBeDeleted_UntilThePesticideIsGone_DBH_AC_03_6`. **824 test của project module xanh** trên PostgreSQL thật qua Docker (2026-11-28; ArchTests 829 ca xanh). Chưa gọi thử trên database dev | Người dùng áp script `database/scripts/modules/nong-nghiep/0005__nong-nghiep__them-bang-danh-muc-dich-benh-va-ngan-hang-gia.sql` (**chưa áp**), gọi thử thật, rồi lật `Status:` |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/dich-benh-dich-hai/business-rules.md`](../../../spec/nong-nghiep/dich-benh-dich-hai/business-rules.md). Màn: [`../../Design/Screens/47-nong-nghiep-danh-muc-dich-benh.md`](../../Design/Screens/47-nong-nghiep-danh-muc-dich-benh.md).

**Card này chỉ nêu phần khác khuôn.** CRUD, xuất, nhập, hình dạng chung, mã lỗi chung: [`catalog.md`](catalog.md). Thư viện mẫu: [`library.md`](library.md). Đường dẫn `/api/v1/nong-nghiep/diseases`, quyền `nong-nghiep.diseases.{read,create,update,delete,import,export,add-from-system}`, tiền tố mã lỗi `DISEASE`. Dịch bệnh chọn **một tác nhân** ([`pathogens.md`](pathogens.md)), **một vị trí gây bệnh** ([`disease-locations.md`](disease-locations.md)) — cả hai tuỳ chọn — và **nhiều loài mắc bệnh** ([`crop-species.md`](crop-species.md), P1-Q17). Nhóm tác nhân và nhóm nuôi trồng ở form chỉ là bộ lọc ô kế bên: **không lưu**, request **không** nhận chúng.

## 1. Field riêng

| Field | Kiểu | Bắt buộc ở `POST`/`PUT` | Ghi chú |
| --- | --- | :---: | --- |
| `scientificName` | string \| null | | Tên khoa học, tối đa 200 ký tự |
| `field` | string | ✔ | Lĩnh vực: `CROP` (*Trồng trọt*) — một giá trị (DBH-BR-01). Nhận cả nhãn `Trồng trọt` |
| `pathogenId` | string (uuid) \| null | | Tác nhân. Phải là tác nhân **chưa xoá**; ở `POST`, và ở `PUT` khi **đổi** tác nhân, còn phải *Hoạt động*. `00000000-…` là `CORE.VALIDATION.FORMAT` |
| `diseaseLocationId` | string (uuid) \| null | | Vị trí gây bệnh; luật như `pathogenId` |
| `legalCategory` | string \| null | | Thuộc danh mục pháp lý (DBH-BR-03), 12 mã: `BANNED_SLAUGHTER_TREATMENT` Bệnh cấm giết mổ, chữa bệnh · `AQUA_SUPPORTED_DAMAGE` Bệnh nguy hiểm TS được hỗ trợ thiệt hại · `MUST_DECLARE_EPIDEMIC` Bệnh phải công bố dịch · `PERIODIC_MONITORING` Bệnh phải giám sát định kỳ · `MANDATORY_VACCINATION` Bệnh phải tiêm vắc-xin bắt buộc · `AQUA_EMERGING_WATCH` Bệnh thủy sản mới nổi cần theo dõi · `AQUA_MUST_DECLARE_EPIDEMIC` Bệnh thủy sản phải công bố dịch · `AQUA_ACTIVE_MONITORING` Bệnh thủy sản phải giám sát chủ động · `ZOONOSIS` Bệnh Zoonosis · `QUARANTINE_PLANT_GROUP_1` Đối tượng kiểm dịch TV Nhóm I · `QUARANTINE_PLANT_GROUP_2` Đối tượng kiểm dịch TV Nhóm II · `RISK_ANALYSIS_IMPORT` Vật thể phải phân tích nguy cơ khi NK. Nhận cả nhãn tiếng Việt |
| `citation` | string \| null | | Nguồn trích dẫn, tối đa 500 ký tự |
| `description` | string \| null | | Tối đa 1.000 ký tự |
| `speciesIds` | string[] | | Loài mắc bệnh, 0..100 id; **ở request và ở chi tiết `GET …/{id}`** (response chi tiết mang `species` đọc ghép thay vì `speciesIds`; danh sách mang `speciesNames`). `PUT` **thay toàn bộ** danh sách; thứ tự giữ như gửi. Mỗi loài phải **chưa xoá**; loài *Ngừng hoạt động* chỉ bị từ chối khi **mới thêm** vào dịch bệnh (loài đã có của dịch bệnh giữ được). Không lặp hai dòng |

**Hình ảnh, tài liệu pdf chưa có** ở lượt này — cần tài nguyên tệp đính kèm.

### Field chỉ có ở response

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `pathogenCode`, `pathogenName` | string \| null | Mã và tên **hiện hành** của tác nhân |
| `pathogenGroup` | string \| null | Nhóm của tác nhân (mã — [`pathogens.md`](pathogens.md) §1) |
| `pathogenIsActive` | boolean \| null | |
| `diseaseLocationCode`, `diseaseLocationName` | string \| null | |
| `diseaseLocationIsActive` | boolean \| null | |
| `speciesNames` | string[] | **Chỉ ở danh sách**: tên loài theo thứ tự dòng (FE nối bằng dấu phẩy) |
| `species` | array | **Chỉ ở chi tiết**: mỗi dòng `cropSpeciesId`, `cropSpeciesCode`, `cropSpeciesName`, `cropSpeciesIsActive`, `cropGroupId`, `cropGroupCode`, `cropGroupName` |

Ví dụ chi tiết (phác thảo, chưa phải response thật):

```json
{
  "id": "0193a4d0-1c42-7e40-8a11-6f2e3d4c5b13",
  "code": "DB-001",
  "name": "Sâu tơ",
  "scientificName": "Plutella xylostella",
  "field": "CROP",
  "pathogenId": "0193a4d0-1c41-7e40-8a11-6f2e3d4c5b12",
  "pathogenCode": "TN-002",
  "pathogenName": "Bọ trĩ",
  "pathogenGroup": "INSECT",
  "pathogenIsActive": true,
  "diseaseLocationId": "0193a4d0-1c40-7e40-8a11-6f2e3d4c5b11",
  "diseaseLocationCode": "VT-001",
  "diseaseLocationName": "Lá",
  "diseaseLocationIsActive": true,
  "legalCategory": "QUARANTINE_PLANT_GROUP_1",
  "citation": null,
  "description": null,
  "species": [
    { "cropSpeciesId": "0193a4d0-1c2c-7e40-8a11-6f2e3d4c5b02", "cropSpeciesCode": "00221", "cropSpeciesName": "Tía tô", "cropSpeciesIsActive": true, "cropGroupId": "0193a4d0-1c2b-7e40-8a11-6f2e3d4c5b01", "cropGroupCode": "TT01.02", "cropGroupName": "Cây rau" }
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

- `sortBy` allowlist: chung + `scientificName`, `pathogenName`, `legalCategory`.
- Bộ lọc riêng (giao với nhau): `pathogenGroup` (mã nhóm của **tác nhân đang chọn**), `cropGroupId` (uuid — dịch bệnh có **ít nhất một loài** thuộc nhóm đó), `pathogenId` (uuid), `diseaseLocationId` (uuid), `legalCategory` (mã). Mã ngoài miền là `CORE.VALIDATION.FORMAT` ở khoá `PathogenGroup` / `LegalCategory`.
- Danh sách mang `speciesNames` (một truy vấn cho cả trang), không mang `species`.

## 3. Thêm, sửa — lỗi riêng

| Khoá `fieldErrors` | `code` | `messageParams` | Khi nào |
| --- | --- | --- | --- |
| `Field` | `CORE.VALIDATION.REQUIRED` · `CORE.VALIDATION.FORMAT` | — | Trống · ngoài miền |
| `LegalCategory` | `CORE.VALIDATION.FORMAT` | — | Ngoài 12 giá trị (null hợp lệ) |
| `ScientificName` | `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: `"200"` | |
| `Citation` · `Description` | `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: `"500"` · `"1000"` | |
| `PathogenId` · `DiseaseLocationId` | `CORE.VALIDATION.FORMAT` | — | `00000000-…` |
| `PathogenId` | `NONGNGHIEP.DISEASE.PATHOGEN_NOT_FOUND` · `NONGNGHIEP.DISEASE.PATHOGEN_INACTIVE` | — | Không có / *Ngừng hoạt động* — chỉ khi thêm hoặc đổi tác nhân |
| `DiseaseLocationId` | `NONGNGHIEP.DISEASE.LOCATION_NOT_FOUND` · `NONGNGHIEP.DISEASE.LOCATION_INACTIVE` | — | Như trên cho vị trí |
| `SpeciesIds` | `CORE.VALIDATION.MAX_ITEMS` | `MaxItems`: `"100"` | Quá 100 dòng |
| `SpeciesIds[i]` | `CORE.VALIDATION.REQUIRED` | — | `00000000-…` (`i` đếm từ 0) |
| `SpeciesIds[i]` | `NONGNGHIEP.DISEASE.SPECIES_NOT_FOUND` · `NONGNGHIEP.DISEASE.SPECIES_INACTIVE` · `NONGNGHIEP.DISEASE.SPECIES_REPEATED` | — | Không có / dòng mới thêm mà loài ngừng hoạt động / lặp ở dòng đứng sau |

## 4. Xoá

`NONGNGHIEP.DISEASE.IN_USE` (422) khi còn **thuốc bảo vệ thực vật chưa xoá** có dòng đối tượng phòng trừ trỏ tới dịch bệnh ([`pesticides.md`](pesticides.md) §1). `messageParams`: `Name`, `PesticideCount` (mỗi thuốc đếm một lần), `DiseaseRegulationCount` (số quy định xử lý dịch bệnh chưa xoá chọn dịch bệnh), `DiseaseDiaryCount` (số nhật ký dịch bệnh chưa xoá ghi dịch bệnh, mọi nông hộ; hai số này chuỗi, luôn có mặt kể cả `"0"`). Quy định xử lý dịch bệnh ([`disease-regulations.md`](disease-regulations.md)) và nhật ký dịch bệnh ([`disease-diaries.md`](disease-diaries.md)) chưa xoá cũng chặn xoá. Xoá dịch bệnh xoá mềm luôn các dòng loài của nó.

## 5. Xuất

Tiền tố tệp `dich-benh-dich-hai`. Cột: `code` Mã dịch bệnh, dịch hại · `name` Tên dịch bệnh, dịch hại · `scientificName` Tên khoa học · `pathogen` Tác nhân gây bệnh (tên) · `species` Loài nuôi trồng mắc bệnh (tên, nối bằng `, `) · `source` Nguồn dữ liệu · `isActive` Trạng thái. Tham số lọc như §2. Quyền `nong-nghiep.diseases.export`.

## 6. Nhập

Tiền tố `dich-benh-dich-hai`, loại việc `nong-nghiep.disease.import`. Cột, theo thứ tự (khoá → bắt buộc): `code` ✔ · `name` ✔ · `scientificName` · `pathogenCode` (**mã** tác nhân) · `diseaseLocationCode` (**mã** vị trí) · `legalCategory` · `citation` · `description`. **Không** cột `field` (máy chủ đặt `CROP`), loài mắc bệnh, ảnh, tài liệu (CH-BR-10). Mã tác nhân / vị trí không có: lỗi dòng `NONGNGHIEP.DISEASE.PATHOGEN_NOT_FOUND` / `LOCATION_NOT_FOUND` ở cột đó; *Ngừng hoạt động*: `…_INACTIVE`. Khoá trùng: `code`.

## 7. Thư viện mẫu

[`library.md`](library.md) với `<tài-nguyên>` = `diseases`. **Thư viện rỗng ở bản đầu** (DBH-AC-08.1): `GET …/library` trả danh sách rỗng; `library/copy` với khoá bất kỳ trả `NONGNGHIEP.LIBRARY.ITEM_NOT_FOUND`. Khi có tệp: `fields` mỗi dòng `scientificName`, `pathogenKey`, `pathogenName`; bộ lọc riêng `pathogenKey`; bản cha là tác nhân (`pathogenKey` → `pathogens`) và vị trí (`diseaseLocationKey` → `disease-locations`) — sao kèm bản cha cùng giao dịch (DBH-AC-08.2). **Loài mắc bệnh chưa nối vào bản mẫu** (`ParentKeyFields` chỉ nhận trường một khoá; bản mẫu là mảng): khi có dữ liệu thật, lượt đó mở rộng.

## 8. Lệch so với spec / ghi chú cho FE

- Hình ảnh, tài liệu pdf chưa có (§1).
- Thư viện chưa mang loài mắc bệnh (§7).
- Bộ lọc `pathogenGroup` ở danh sách lọc theo nhóm của tác nhân **đang chọn**; không lưu nhóm ở dịch bệnh (Cần chốt 1 của màn 47).
