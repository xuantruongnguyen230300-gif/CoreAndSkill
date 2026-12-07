---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Quy định xử lý dịch bệnh, dịch hại (module `nong-nghiep`, pha 2)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (viết trước mã, lượt nền pha 2 + Quy định dịch bệnh, 2026-11-28; mã đã về cùng ngày). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Controller — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/DiseaseRegulationsController.cs`, chuỗi `private const string DiseaseRegulationsRoute = NongNghiepRoutes.V1 + "/disease-regulations";`; bật/tắt quyền riêng — cùng tệp, chuỗi `[HttpPut("{id:guid}/status")]`; nơi dùng của mùa vụ (hiện thực thật, đếm mùa vụ chưa xoá chọn quy định) — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Seasons/EfSeasonRepository.cs`, chuỗi `internal sealed class SeasonDiseaseRegulationUsage`; test chặn xoá — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/SeasonLaunchEndpointsTests.cs`, chuỗi `ARegulationChosenBySeason_CannotBeDeleted_ButCanBeDeactivated_QD_AC_03_2_03_3`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/DiseaseRegulationEndpointsTests.cs`, chuỗi `ALinkedHousehold_ReadsTheRegulationsOfTheWholeUnit_ButEveryWriteIs403` (đọc mã 2026-11-28). Test của project module xanh trên PostgreSQL thật qua Docker | Người dùng áp script `0008__nong-nghiep__them-bang-quy-trinh-va-quy-dinh-dich-benh.sql` (**chưa áp**; cần `0007` trước) lên database dev, gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:`; hình dạng dưới đây không đổi. Seam nơi dùng đã có truy vấn thật từ lượt Mùa vụ (script `0009__nong-nghiep__them-bang-mua-vu-va-ke-hoach.sql`, **chưa áp**); lượt tệp đính kèm thêm field `attachments`. **Chưa gọi thử trên database dev** |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/quy-dinh-dich-benh/business-rules.md`](../../../spec/nong-nghiep/quy-dinh-dich-benh/business-rules.md). Màn: chưa có spec thiết kế — FE chờ `design-expert`.

Đường dẫn `/api/v1/nong-nghiep/disease-regulations`; quyền `nong-nghiep.disease-regulations.{read,create,update,update-status,delete}`. Quy định **không** theo khuôn danh mục ([`catalog.md`](catalog.md)): không `code`, không `source`/`libraryKey`; tìm, sắp xếp, phân trang, `fieldErrors`, `version` dùng đúng quy ước của khuôn đó. **Không** nhập/xuất tệp, **không** thư viện mẫu. Quy định là **dữ liệu chung của đơn vị** — mọi tài khoản có `read` xem được, kể cả tài khoản liên kết nông hộ; bảng **không** có cột nông hộ/nhóm nên bộ lọc phạm vi nông hộ không áp (`QD-BR-07`). Tài khoản liên kết nông hộ gọi `POST`/`PUT`/`PUT status`/`DELETE` nhận `NONGNGHIEP.SCOPE.LINKED_ACCOUNT_READ_ONLY` (`Forbidden`, 403) — nông hộ chỉ đọc (`QD-AC-02.5`).

> 🛑 **Tệp đính kèm chưa có ở lượt này** (lệch `QD-BR-01`, `QD-AC-01.2…01.6`). Hợp đồng tệp của Core ([`../files.md`](../files.md)) cần seam gắn tệp vào bản ghi chủ và danh mục `purpose` do module khai — việc đó dùng chung cho mọi tài nguyên có ảnh/tệp của module (cùng lý do với `P1-Q36` của ảnh nhóm sản xuất) nên để một lượt riêng. Vì vậy **`≥ 1 tệp` chưa bắt buộc** ở `POST`/`PUT`; thêm field `attachments` vào card này khi có. **Mô tả** (`description`) bắt buộc như spec.

## 0. Hình dạng một quy định — `items[]` của §1 và `data` của §2 (cùng shape)

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | string (uuid) | |
| `name` | string | Tên quy định, ≤ 200; **không trùng** trong đơn vị, không phân biệt hoa thường và dấu (`P2-Q31`) |
| `field` | string | `CROP` — Trồng trọt |
| `cropSpeciesId`, `cropSpeciesCode`, `cropSpeciesName`, `cropSpeciesIsActive` | | Loài — đọc ghép lúc truy vấn |
| `diseaseId`, `diseaseCode`, `diseaseName`, `diseaseIsActive` | | Dịch bệnh, dịch hại (tuỳ chọn); cả bốn `null` khi không chọn |
| `standard` | string \| null | Tiêu chuẩn (tuỳ chọn): một trong 22 mã của [`production-groups.md`](production-groups.md) §6 |
| `description` | string | Mô tả quy định, bắt buộc, ≤ 1000 |
| `isActive` | boolean | `true` — *Hoạt động* (mặc định khi thêm — `QD-AC-01.9`) |
| `createdAt`, `createdBy`, `updatedAt`, `updatedBy`, `version` | | Như [`catalog.md`](catalog.md) §0 — `updatedAt` là cột *Cập nhật lần cuối* |

Ví dụ (phác thảo, chưa phải response thật):

```json
{
  "id": "0193a4d0-5b10-7a60-8c33-8b4a5f6e7d20",
  "name": "Xử lý sâu tơ trên tía tô",
  "field": "CROP",
  "cropSpeciesId": "0193a4d0-1c2b-7e40-8a11-6f2e3d4c5b01",
  "cropSpeciesCode": "00221",
  "cropSpeciesName": "Tía tô",
  "cropSpeciesIsActive": true,
  "diseaseId": "0193a4d0-1c42-7e40-8a11-6f2e3d4c5b13",
  "diseaseCode": "DB-001",
  "diseaseName": "Sâu tơ",
  "diseaseIsActive": true,
  "standard": "VIETGAP",
  "description": "Phun thuốc sinh học khi mật độ sâu vượt ngưỡng; ngừng phun 7 ngày trước thu hoạch.",
  "isActive": true,
  "createdAt": "2026-11-28T08:20:11+00:00",
  "createdBy": "quantri",
  "updatedAt": "2026-11-28T08:20:11+00:00",
  "updatedBy": "quantri",
  "version": "51027"
}
```

---

## 1. `GET /api/v1/nong-nghiep/disease-regulations`

**Status:** DRAFT
**Quyền:** `nong-nghiep.disease-regulations.read`

Danh sách quy định của đơn vị (cột `QD-AC-02.1`). Ô chọn quy định của mùa vụ mới (lượt sau) lọc `isActive=true`.

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `page` · `pageSize` · `sortDescending` | `1` · `20` · `false` | Theo [`../README.md`](../README.md) §8 |
| `sortBy` | `name` | Allowlist: `name`, `cropSpeciesName`, `diseaseName`, `standard`, `updatedAt`, `isActive`. Ngoài allowlist là 400. Tiêu chí phụ `id` |
| `searchText` | — | Khớp một phần `name`, không phân biệt hoa thường và dấu. Tối đa 100 ký tự |
| `cropSpeciesId` · `diseaseId` · `standard` · `isActive` | — | Bộ lọc riêng, **giao** với nhau (`QD-AC-02.2`, `QD-AC-02.3`). `standard` so đúng mã |

`data` = `{ items, page, pageSize, totalCount }`. Lỗi: `CORE.VALIDATION.FAILED` (tham số sai kiểu hay ngoài allowlist; `Standard` ngoài 22 mã là `CORE.VALIDATION.FORMAT`), `CORE.AUTH.NOT_AUTHENTICATED`, `CORE.AUTH.FORBIDDEN`.

## 2. `GET /api/v1/nong-nghiep/disease-regulations/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.disease-regulations.read`

`data` là **một phần tử `items` của §1, cùng shape**. Lỗi: `NONGNGHIEP.DISEASE_REGULATION.NOT_FOUND` (`NotFound`, 404); `CORE.ROUTE.NOT_FOUND` khi `{id}` không phải uuid.

## 3. `POST /api/v1/nong-nghiep/disease-regulations`

**Status:** DRAFT
**Quyền:** `nong-nghiep.disease-regulations.create`

```json
{
  "name": "Xử lý sâu tơ trên tía tô",
  "field": "CROP",
  "cropSpeciesId": "0193a4d0-1c2b-7e40-8a11-6f2e3d4c5b01",
  "diseaseId": "0193a4d0-1c42-7e40-8a11-6f2e3d4c5b13",
  "standard": "VIETGAP",
  "description": "Phun thuốc sinh học khi mật độ sâu vượt ngưỡng.",
  "isActive": true
}
```

| Field | Bắt buộc | Ghi chú |
| --- | :---: | --- |
| `name` | ✔ | ≤ 200 |
| `field` | ✔ | `CROP` (nhận cả nhãn `Trồng trọt`) |
| `cropSpeciesId` | ✔ | Loài **có**, *Hoạt động* |
| `diseaseId` | | Dịch bệnh **có**, *Hoạt động* |
| `standard` | | Một trong 22 mã |
| `description` | ✔ | ≤ 1000, không chỉ toàn khoảng trắng |
| `isActive` | | Mặc định `true` |

**201** `{ "id": "…" }` kèm `Location`. Lỗi trong `fieldErrors` của `CORE.VALIDATION.FAILED` (400):

| Khoá | `code` | Khi nào |
| --- | --- | --- |
| `Name`, `Field`, `CropSpeciesId`, `Description` | `CORE.VALIDATION.REQUIRED` | Vắng, `null`, rỗng (`QD-AC-01.4`) |
| `Name`, `Description` | `CORE.VALIDATION.MAX_LENGTH` | Quá 200 / 1000 ký tự |
| `Field`, `Standard` | `CORE.VALIDATION.FORMAT` | Ngoài miền |
| `Name` | `NONGNGHIEP.DISEASE_REGULATION.NAME_TAKEN` | Trùng tên một quy định chưa xoá của đơn vị (`QD-AC-01.8`); `messageParams.Name` |
| `CropSpeciesId` | `NONGNGHIEP.DISEASE_REGULATION.CROP_SPECIES_NOT_FOUND` · `…CROP_SPECIES_INACTIVE` | Loài không có / đã ngừng |
| `DiseaseId` | `NONGNGHIEP.DISEASE_REGULATION.DISEASE_NOT_FOUND` · `…DISEASE_INACTIVE` | Dịch bệnh không có / đã ngừng |

Mã dùng chung: `CORE.AUTH.NOT_AUTHENTICATED`, `CORE.AUTH.CSRF_REJECTED`, `CORE.AUTH.ORIGIN_REJECTED`, `CORE.AUTH.FORBIDDEN`.

## 4. `PUT /api/v1/nong-nghiep/disease-regulations/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.disease-regulations.update`

Thân = thân §3 **bỏ `isActive`** (đổi trạng thái là §5, quyền riêng `update-status` — `QD-BR`/mục Quyền của spec) cộng `version` (✔). PUT thay toàn bộ các ô còn lại; sửa tên thành tên đã có ở quy định **khác** là `NAME_TAKEN`. Loài hay dịch bệnh *Ngừng hoạt động* chỉ bị từ chối khi **đổi sang** nó; giữ nguyên thì lưu được.

**200** `data: null`. Lỗi: như §3 (trừ `isActive`), cộng `NONGNGHIEP.DISEASE_REGULATION.NOT_FOUND` (404), `CORE.CONCURRENCY.CONFLICT` (409: `version` vắng, không đọc được hay lệch), `CORE.ROUTE.NOT_FOUND`.

## 5. `PUT /api/v1/nong-nghiep/disease-regulations/{id}/status` — Cập nhật trạng thái

**Status:** DRAFT
**Quyền:** `nong-nghiep.disease-regulations.update-status`

Bật/tắt Hoạt động. Thân `{ "isActive": false, "version": "51027" }` (cả hai bắt buộc; `isActive` vắng là `CORE.VALIDATION.REQUIRED`). Quy định đã `isActive` đúng giá trị gửi: **200**, không đổi gì. Ngừng hoạt động quy định đang được mùa vụ chọn **được phép** (`QD-AC-03.3`: mùa vụ đã chọn giữ nguyên). **200** `data: null`. Lỗi: `NONGNGHIEP.DISEASE_REGULATION.NOT_FOUND` (404), `CORE.CONCURRENCY.CONFLICT` (409).

## 6. `DELETE /api/v1/nong-nghiep/disease-regulations/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.disease-regulations.delete`

Xoá **mềm**; tên được giải phóng. **200** `data: null`. Lỗi:

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `NONGNGHIEP.DISEASE_REGULATION.NOT_FOUND` | `NotFound` | 404 | Không có / đã xoá |
| `NONGNGHIEP.DISEASE_REGULATION.IN_USE` | `BusinessRule` | 422 | Có mùa vụ chọn quy định này (`QD-AC-03.2`, `QD-BR-06`, `P2-TB-03`). `messageParams`: `Name`; `SeasonCount` (chuỗi, luôn có); `SeasonNames` — tối đa 5 tên, cách nhau bởi dấu phẩy. Nơi kiểm là seam `IDiseaseRegulationUsage`, hiện thực thật từ lượt Mùa vụ: đếm mùa vụ chưa xoá (mọi trạng thái) đã chọn quy định, tên sắp theo tên mùa vụ. **Ngừng hoạt động quy định không bị chặn** (`QD-AC-03.3`). Gợi ý: chuyển *Ngừng hoạt động* |

## Ghi chú cho FE

- **Chưa có tệp đính kèm** ở bản này: ẩn khối *Tệp đính kèm* hay để không bắt buộc cho tới khi card thêm field.
- **Ô chọn** của form: loài [`crop-species.md`](crop-species.md), dịch bệnh [`diseases.md`](diseases.md) (lọc `isActive=true`); người dùng form cần quyền `read` của hai tài nguyên đó.
- Tài khoản liên kết nông hộ: xem được danh sách, chi tiết; ẩn Thêm, Sửa, Xoá, bật/tắt — máy chủ vẫn chặn bằng 403.
- Mùa vụ đã có ([`seasons.md`](seasons.md)): `IN_USE` xảy ra thật; ô chọn quy định của mùa vụ dùng §1 với `isActive=true` và `cropSpeciesId` của nhóm.
