---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Môn học (module `trung-tam`)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (đọc mã 2026-11-21, khối M4; đọc lại sau khối gỡ Phòng học, cho trùng tên môn; §4 Ghi chú đọc lại 2026-11-22). Mọi card giữ `Status: DRAFT`: chưa endpoint nào được gọi thử ([`../README.md`](../README.md) §3).
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Năm action khớp route §1–§5: `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Endpoints/Controllers/SubjectsController.cs`, chuỗi `private const string SubjectsRoute = TrungTamRoutes.V1 + "/subjects";` — action `GetList`, `GetById`, `Create`, `Update`, `Delete`. Build sạch theo bàn giao — kiến trúc sư không build lại | Người dùng áp các script của `database/scripts/modules/trung-tam/` theo thứ tự tới `0008` — §5 đọc bảng của `0005`, `0006`; `0008` gỡ index unique trên tên môn, chưa áp thì thêm một tên trùng đúng từng ký tự vướng index đó —, gọi thử thật, thay ví dụ bằng response thật, rồi mới lật `Status:` |
> | Thân request, response, bảng lỗi viết từ mã: DTO `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Application/Subjects/SubjectDto.cs`, chuỗi `public sealed record SubjectDto(`; độ dài `SubjectRules.cs` cùng thư mục, chuỗi `public const int NameMaxLength = 100;`; mã lỗi `SubjectErrors.cs` cùng thư mục, chuỗi `"TRUNGTAM.SUBJECT.IN_USE"`; tên được trùng — `CreateSubjectCommandHandler.cs` cùng thư mục, chuỗi `nên không kiểm trùng tên`; §5 đếm lớp thật — `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Infrastructure/Subjects/EfSubjectRepository.cs`, chuỗi `var classCount = await db.Classes.AsNoTracking().CountAsync(c => c.SubjectId == subjectId, ct);`. Tìm không dấu, thứ tự theo `core.vi_vn`, 409 khi lệch `version`, hai số của §5: **chưa đo** — module chưa có test tích hợp (ADR-0167 quyết định 8) | Gọi thử thật trên database đã áp script; test tích hợp của module khi chỗ đặt fixture được quyết |
> | Hai action nhập §6, §7: `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Endpoints/Controllers/SubjectsController.cs`, chuỗi `[HttpPost("import")]` — action `ImportTemplate`, `Import`; định nghĩa nhập `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Infrastructure/Subjects/SubjectImportDefinition.cs`, chuỗi `internal sealed class SubjectImportDefinition(`; loại việc `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Application/TrungTamImportTypes.cs`, chuỗi `public const string Subject = "trung-tam.subject.import";`; khoá quyền `trung-tam.subjects.import` — `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Infrastructure/Permissions/TrungTamPermissionCatalogSource.cs`, chuỗi `Perm(TrungTamResourceKeys.Subjects, StandardPermissionActions.Import, 60)`. Build sạch theo bàn giao; cột nhập đọc bằng máy từ lệnh tạo, **chưa** chạy nhập thật | Người dùng áp script `0015` (khoá `import` mới của giáo viên, môn học) và `0014` (gỡ cột `school_name` của học sinh), gọi thử nhập tệp thật, rồi lật `Status:` |
>
> Nghiệp vụ: [`../../../spec/trung-tam-day-them/mon-hoc/business-rules.md`](../../../spec/trung-tam-day-them/mon-hoc/business-rules.md). Quyết định module, route, chỗ đặt card: [ADR-0167](../../adr/0167-module-trung-tam-mot-khoa-ba-cach-viet-schema-trung-tam-bang-class-giu-ten-khoa-quyen-trong-migration-dau-fe-goi-http-go-module-vi-du-chua-cho-ngan-hang.md) quyết định 6. Envelope, khuôn card, tham số danh sách, bảo mật chung: [`../README.md`](../README.md).

---

## 1. `GET /api/v1/trung-tam/subjects`

**Status:** DRAFT
**Quyền:** `trung-tam.subjects.read`

Danh sách môn học của trung tâm hiện hành, phân trang theo khuôn chung ([`../README.md`](../README.md) §8). Môn đã xoá không có trong danh sách.

### Request — query string

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `page` · `pageSize` · `sortBy` · `sortDescending` | | Theo quy ước chung, [`../README.md`](../README.md) §8 |
| `sortBy` allowlist | `name` (tăng dần) | Chỉ `name`. So đúng chữ: `Name` là 400. `name` sắp theo collation `core.vi_vn`. Tiêu chí phụ `id` |
| `searchText` | — | Khớp một phần trên `name`, không phân biệt hoa thường và dấu — `toan` khớp `Toán`. `%` và `_` khớp đúng ký tự đó. Cắt khoảng trắng hai đầu; chỉ có khoảng trắng thì không lọc. Tối đa 100 ký tự, đếm trước khi cắt |

### Response 200

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "0193a4d0-1c2b-7e40-8a11-6f2e3d4c5b01",
        "name": "Toán",
        "createdAt": "2026-11-21T08:20:11+00:00",
        "version": "51027"
      }
    ],
    "page": 1,
    "pageSize": 20,
    "totalCount": 1
  },
  "error": null,
  "traceId": "5d1e8c3a7b2f4a90b6c4d2e0f8a7b6c5"
}
```

Ví dụ là phác thảo, chưa phải response thật.

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | string (uuid) | |
| `name` | string | Tên môn, luôn có, đã chuẩn hoá khoảng trắng (§3 Ghi chú) |
| `createdAt` | string \| null | Thời điểm tạo, ISO 8601 kèm độ lệch múi giờ |
| `version` | string | Token đồng thời, **luôn** có mặt; FE gửi lại nguyên chuỗi ở §4 — [`../../wiki-core/be/06-concurrency-control.md`](../../wiki-core/be/06-concurrency-control.md) §6.3 |

**Module không có endpoint tra cứu môn riêng.** Ô chọn môn của form giáo viên ([`teachers.md`](teachers.md) §3, §4) đọc danh mục qua chính endpoint này, nên người dùng form đó cần cả quyền `trung-tam.subjects.read`; một trang lấy được tối đa 200 môn.

### Lỗi

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | `page < 1`, `pageSize` ngoài `1..200`, `sortBy` ngoài allowlist — mã `CORE.VALIDATION.FORMAT`; `searchText` quá 100 ký tự — mã `CORE.VALIDATION.MAX_LENGTH`, `messageParams.MaxLength`. `fieldErrors` mang khoá `Page` / `PageSize` / `SortBy` / `SearchText`. Tham số sai kiểu (`page=abc`) cũng ra `CORE.VALIDATION.FORMAT` dưới khoá của tham số |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.subjects.read` |

---

## 2. `GET /api/v1/trung-tam/subjects/{id}`

**Status:** DRAFT
**Quyền:** `trung-tam.subjects.read`

Một môn học của trung tâm hiện hành — nạp form Sửa.

### Request

Không có tham số ngoài `{id}` trên đường dẫn.

### Response 200

`data` là **một phần tử `items` của §1, cùng shape** — cùng một DTO cho danh sách và chi tiết.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `TRUNGTAM.SUBJECT.NOT_FOUND` | `NotFound` | 404 | Không có môn đó trong trung tâm này — kể cả khi `{id}` là môn của trung tâm khác, hay đã xoá |

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.subjects.read` |
| `CORE.ROUTE.NOT_FOUND` | `{id}` không phải uuid — route mang ràng buộc `{id:guid}`, nên không tới handler. Bug của FE, không hiển thị như *không tìm thấy môn học* |

---

## 3. `POST /api/v1/trung-tam/subjects`

**Status:** DRAFT
**Quyền:** `trung-tam.subjects.create`

Thêm một môn học vào danh mục của trung tâm.

### Request

```json
{ "name": "Toán" }
```

| Field | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `name` | ✔ | Tối đa 100 ký tự. **Không** duy nhất: hai môn trùng tên — kể cả trùng đúng từng ký tự — là hai môn riêng, cùng hợp lệ (MH-BR-01, MH-AC-01.2) |

### Response 201

```json
{
  "success": true,
  "data": { "id": "0193a4d0-1c2b-7e40-8a11-6f2e3d4c5b01" },
  "error": null,
  "traceId": "8e4a2c6d0b1f4e73a5c9d1b3f7e2a4c6"
}
```

Kèm header `Location: /api/v1/trung-tam/subjects/0193a4d0-1c2b-7e40-8a11-6f2e3d4c5b01`. `data` chỉ mang `id`; FE cần dòng đầy đủ thì gọi §2.

### Lỗi

Không có mã riêng ở gốc. Mọi lỗi dữ liệu nằm trong `fieldErrors` của `CORE.VALIDATION.FAILED`:

| Khoá `fieldErrors` | `code` | `messageParams` | Khi nào |
| --- | --- | --- | --- |
| `Name` | `CORE.VALIDATION.REQUIRED` | — | Vắng, `null`, rỗng hay chỉ có khoảng trắng |
| `Name` | `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: `"100"` | Quá 100 ký tự, đếm trên chuỗi gửi lên, **trước** khi chuẩn hoá |

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Một trong các ca ở bảng trên. Thân không đọc được — JSON hỏng, thân rỗng — cũng ra mã này nhưng **không** kèm `fieldErrors` ([`../../quy-uoc/be-api-controller.md`](../../quy-uoc/be-api-controller.md) §2.4) |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.subjects.create` |

### Ghi chú

**BE chuẩn hoá tên trước khi ghi.** Cắt khoảng trắng hai đầu, gộp mọi đoạn khoảng trắng liên tiếp — cả tab, xuống dòng — thành một dấu cách: `"  Toán   nâng  cao "` lưu thành `Toán nâng cao`. Cùng luật cho §4.

**Hai môn cùng tên chỉ tách được bằng `id`.** §1 trả hai phần tử cùng `name`; DTO không có trường nào khác để ô chọn môn của form giáo viên, form lớp phân biệt chúng.

Thông báo spec ứng với mã: `CORE.VALIDATION.REQUIRED` ở `Name` — CH-TB-04.

---

## 4. `PUT /api/v1/trung-tam/subjects/{id}`

**Status:** DRAFT
**Quyền:** `trung-tam.subjects.update`

Đổi tên một môn học. Đổi tên là đổi **cùng một môn** ở mọi lớp, giáo viên đang dùng nó (MH-BR-02): `subjects` của giáo viên ở [`teachers.md`](teachers.md) §1 mang tên mới từ lần đọc kế tiếp.

### Request

```json
{ "name": "Toán nâng cao", "version": "51027" }
```

| Field | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `name` | ✔ | Cùng ràng buộc và cùng phép chuẩn hoá với §3. Trùng tên môn khác được |
| `version` | ✔ | Token nhận từ `GET` gần nhất (§1, §2) |

### Response 200

```json
{ "success": true, "data": null, "error": null, "traceId": "c3f7a1e9d5b24860a2c4e6f8b0d1a3c5" }
```

`data` là `null`: FE gọi lại §2 để lấy `version` mới trước lần ghi kế tiếp.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `TRUNGTAM.SUBJECT.NOT_FOUND` | `NotFound` | 404 | Không có môn đó trong trung tâm này, hay đã xoá |

Lỗi dữ liệu trong `fieldErrors` của `CORE.VALIDATION.FAILED`: hai dòng `Name` của bảng §3.

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Như §3 |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.subjects.update` |
| `CORE.CONCURRENCY.CONFLICT` | `version` vắng, không đọc được, hay lệch với môn `{id}` trong database — người khác vừa ghi môn này sau khi FE đọc; kể cả khi thân trùng hệt bản đang lưu. Không ghi gì |
| `CORE.ROUTE.NOT_FOUND` | `{id}` không phải uuid, như §2 |

### Ghi chú

**Thứ tự kiểm:** thân sai → 400; môn không có → 404; `version` vắng hay không đọc được → 409; `version` lệch → 409, phát hiện lúc ghi.

**Thân trùng hệt bản đang lưu, `version` lệch → 409.** Repository đánh dấu dòng môn là đã sửa ở mọi lượt PUT, nên câu `UPDATE` — và phép so token đi theo nó — luôn chạy; lượt ghi cũng luôn đổi `version`, kể cả khi tên giữ nguyên: `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Infrastructure/Subjects/EfSubjectRepository.cs`, chuỗi `entry.Property(s => s.UpdatedAt).IsModified = true;`. Theo mã, chưa đo.

---

## 5. `DELETE /api/v1/trung-tam/subjects/{id}`

**Status:** DRAFT
**Quyền:** `trung-tam.subjects.delete`

Xoá mềm một môn học. Sau đó §1 không còn liệt kê, §2 trả 404, và môn không còn chọn được trong form giáo viên.

### Request

Không có body. Không nhận `version`.

### Response 200

```json
{ "success": true, "data": null, "error": null, "traceId": "f1a3c5e7b9d24680a1c3e5f7b9d2a4c6" }
```

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `TRUNGTAM.SUBJECT.NOT_FOUND` | `NotFound` | 404 | Không có môn đó trong trung tâm này, hay đã xoá |
| `TRUNGTAM.SUBJECT.IN_USE` | `BusinessRule` | 422 | Môn đang được lớp hoặc giáo viên dùng (MH-BR-03). `messageParams`: `Name` — tên môn; `ClassCount` — số lớp chưa xoá có `subjectId` là môn này ([`classes.md`](classes.md) §1), **kể cả** lớp đã có `endDate`; `TeacherCount` — số giáo viên chưa xoá có môn trong danh sách môn dạy, **kể cả** giáo viên `inactive`. Hai số là chuỗi và **luôn** có mặt, kể cả `"0"` |

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.subjects.delete` |
| `CORE.ROUTE.NOT_FOUND` | `{id}` không phải uuid, như §2 |

```json
{
  "code": "TRUNGTAM.SUBJECT.IN_USE",
  "type": "BusinessRule",
  "message": "Môn học Toán đang được dùng (3 lớp, 2 giáo viên) nên không xoá được.",
  "messageParams": { "Name": "Toán", "ClassCount": "3", "TeacherCount": "2" },
  "fieldErrors": null
}
```

### Ghi chú

**Gỡ chỗ dùng rồi xoá lại.** Bỏ môn khỏi danh sách môn dạy của giáo viên ([`teachers.md`](teachers.md) §4), hay xoá giáo viên ([`teachers.md`](teachers.md) §5), thì giáo viên đó thôi được đếm. Đổi môn của lớp ([`classes.md`](classes.md) §4), hay xoá lớp ([`classes.md`](classes.md) §5), thì lớp đó thôi được đếm.

Thông báo của `TRUNGTAM.SUBJECT.IN_USE` là CH-TB-06. Câu hiển thị dựng từ `messageParams` của chính lỗi, không từ dữ liệu FE đang giữ; màn bỏ dòng có số `0` ([`../../Design/Screens/40-trung-tam-danh-muc-goc.md`](../../Design/Screens/40-trung-tam-danh-muc-goc.md) K4).


---

## 6. `POST /api/v1/trung-tam/subjects/import/template`

**Status:** DRAFT
**Quyền:** `trung-tam.subjects.import` **và** `trung-tam.subjects.create` — đòi cả hai (CH-BR-15)

Tệp mẫu nhập môn học. Khuôn chung — thân `{ "presentation": { … } }`, response là tệp `.xlsx` một sheet đúng một dòng tiêu đề, không dòng ví dụ, mã lỗi chung: [`../exports.md`](../exports.md) §2.1. Mục này chỉ ghi phần riêng của môn học.

Tên tệp: `mon-hoc-mau-nhap.xlsx`. Cột của tệp là đúng các cột §7, cùng thứ tự; tiêu đề là nhãn FE gửi ở `presentation.labels` (tiếng Việt, theo nhãn ô của form — Q-48), vắng nhãn thì khoá cột:

| Khoá cột | Nhãn gợi ý | Bắt buộc | Kiểu, ràng buộc |
| --- | --- | :---: | --- |
| `name` | Tên | ✔ | Như §3: tối đa 100 ký tự |

Không có cột màu: màu của môn nhập vào do máy chủ tự gán như thêm không chọn màu (MH-BR-05, MH-AC-04.8).

---

## 7. `POST /api/v1/trung-tam/subjects/import`

**Status:** DRAFT
**Quyền:** `trung-tam.subjects.import` **và** `trung-tam.subjects.create` — đòi cả hai (CH-BR-15). Nhập không bao giờ cho làm nhiều hơn thêm từng bản ghi

Nhập môn học từ tệp `.xlsx` hay CSV: kiểm tiêu đề, trần dòng, dung lượng **ngay trong request**, rồi các dòng chạy ở một việc nền — **dòng đúng được ghi, dòng lỗi vào tệp dòng lỗi**, không bước kiểm trước (Q-45). Request, `jobId`, kết quả việc (`totalRows`, `succeeded`, `failedCount`, `ignoredColumns`), tệp dòng lỗi, lỗi cả tệp (`CORE.IMPORT.COLUMNS_MISMATCH`, `CORE.IMPORT.TOO_MANY_ROWS`, `CORE.FILE.TOO_LARGE`, `CORE.VALIDATION.FAILED` trên `File`) và giới hạn (50.000 dòng, 20 MB — Q-49) theo [`../exports.md`](../exports.md) §2.2; mục này chỉ ghi phần riêng.

**Cột** — như bảng §6. **Khoá nhận diện trùng** (MH-BR-12, Q-46): `name` — không phân biệt hoa/thường, bỏ khoảng trắng hai đầu, **có** phân biệt dấu; chỉ so với môn chưa xoá và với các dòng đã thêm trước đó trong cùng tệp. Đây là ngoại lệ **chỉ của đường nhập**: form Thêm (§3) vẫn cho trùng tên môn (MH-BR-01, Q-16). Lệnh của mỗi dòng là chính `CreateSubjectCommand` của §3.

**Chỉ thêm mới** ([`../exports.md`](../exports.md) §2.2, ghi chú): dòng trùng khoá ở trên là dòng lỗi `CORE.IMPORT.DUPLICATE_ROW` (CH-TB-16); môn học có sẵn không đổi. Luật trùng này chỉ áp cho đường nhập — form Thêm (§3) giữ luật cũ.

**Mỗi dòng áp đúng luật của §3** — cùng validator, cùng mã lỗi, cùng giá trị mặc định, cùng dấu vết ghi — ngày tạo, người tạo là người khởi tạo việc (CH-BR-11, CH-BR-17). Cột bị bỏ qua và nêu tên ở `ignoredColumns`: mọi cột lạ, gồm cột `Màu` (MH-AC-04.8).

**Nhật ký:** một dòng `trung-tam.subject.import` khi khởi tạo việc (loại nhập, số dòng, cỡ tệp, `jobId`; không tên tệp, không nội dung). Môn học được thêm **không** có dòng nhật ký riêng — form Thêm (§3) cũng không ghi nhật ký theo bản ghi, và nhập để lại đúng dấu vết như form (CH-BR-17).

Nghiệp vụ: [`../../../spec/trung-tam-day-them/mon-hoc/business-rules.md`](../../../spec/trung-tam-day-them/mon-hoc/business-rules.md) MH-US-04, MH-BR-11, MH-BR-12; luật chung CH-US-03, CH-BR-09…CH-BR-17 ở [`../../../spec/trung-tam-day-them/README.md`](../../../spec/trung-tam-day-them/README.md).
