---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Học sinh (module `trung-tam`)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (đọc mã 2026-11-21, khối M3; đọc lại sau khối M8; §4, §7 đọc lại 2026-11-22 sau các luật người dùng chốt 21/11/2026 — HS-BR-04, GD-BR-07, CH-BR-05). Mọi card giữ `Status: DRAFT`: chưa endpoint nào được gọi thử ([`../README.md`](../README.md) §3).
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Bảy action khớp route §1–§7: `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Endpoints/Controllers/StudentsController.cs`, chuỗi `private const string StudentsRoute = TrungTamRoutes.V1 + "/students";` — action `GetList`, `GetById`, `Create`, `Update`, `Delete`, `GetOpenEnrollments`, `Export`; tiền tố ở `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Endpoints/TrungTamRoutes.cs`, chuỗi `public const string V1 = ApiRoutes.V1 + "/trung-tam";`. Build sạch theo bàn giao — kiến trúc sư không build lại | Người dùng áp các script của `database/scripts/modules/trung-tam/` theo thứ tự — §4, §5, §6 đọc bảng ghi danh của `0009`, script đó có khoá ngoại tới bảng của `0002`, `0006` —, gọi thử thật, thay ví dụ bằng response thật, rồi mới lật `Status:` |
> | Thân request, response, bảng lỗi viết từ mã: DTO `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Application/Students/StudentDto.cs`, chuỗi `public sealed record StudentDto(`; độ dài `StudentRules.cs` cùng thư mục, chuỗi `public const int FullNameMaxLength = 200;`; mã lỗi `StudentErrors.cs` cùng thư mục, chuỗi `"TRUNGTAM.STUDENT.IN_USE"`; đóng ghi danh ở §4 `UpdateStudentCommandHandler.cs` cùng thư mục, chuỗi `if (status != StudentStatus.Studying && command.CloseEnrollments == true)`, ngày ra mặc định cùng tệp, chuỗi `private DateOnly DefaultEndDate(`; §4 luôn chạy câu `UPDATE` — `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Infrastructure/Students/EfStudentRepository.cs`, chuỗi `entry.Property(s => s.UpdatedAt).IsModified = true;`; §7 bảng cột xuất `ExportStudentsCommand.cs` cùng thư mục với DTO, chuỗi `internal static class StudentExport`, chữ của tệp `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Application/Exports/ViExportText.cs`, chuỗi `public static string StudentStatus(string code)`; §5 đếm ghi danh thật — `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Infrastructure/Students/EfStudentRepository.cs`, chuỗi `db.Enrollments.AsNoTracking().CountAsync(e => e.StudentId == studentId, ct);`; §6 — `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Infrastructure/Enrollments/EfEnrollmentQueryService.cs`, chuỗi `where e.StudentId == studentId && e.EndDate == null`. Tìm không dấu, thứ tự theo `core.vi_vn`, 409 khi lệch `version`, đóng ghi danh cùng giao dịch với hồ sơ, nội dung tệp xuất: **chưa đo** — module chưa có test tích hợp (ADR-0167 quyết định 8) | Gọi thử thật trên database đã áp script; test tích hợp của module khi chỗ đặt fixture được quyết |
> | Hai action nhập §8, §9: `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Endpoints/Controllers/StudentsController.cs`, chuỗi `[HttpPost("import")]` — action `ImportTemplate`, `Import`; định nghĩa nhập `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Infrastructure/Students/StudentImportDefinition.cs`, chuỗi `internal sealed class StudentImportDefinition(`; loại việc `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Application/TrungTamImportTypes.cs`, chuỗi `public const string Student = "trung-tam.student.import";`; khoá quyền `trung-tam.students.import` — `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Infrastructure/Permissions/TrungTamPermissionCatalogSource.cs`, chuỗi `Perm(TrungTamResourceKeys.Students, StandardPermissionActions.Import, 60)`. Build sạch theo bàn giao; cột nhập đọc bằng máy từ lệnh tạo, **chưa** chạy nhập thật | Người dùng áp script `0015` (khoá `import` mới của giáo viên, môn học) và `0014` (gỡ cột `school_name` của học sinh), gọi thử nhập tệp thật, rồi lật `Status:` |
>
> Nghiệp vụ: [`../../../spec/trung-tam-day-them/hoc-sinh/business-rules.md`](../../../spec/trung-tam-day-them/hoc-sinh/business-rules.md). Quyết định module, route, chỗ đặt card: [ADR-0167](../../adr/0167-module-trung-tam-mot-khoa-ba-cach-viet-schema-trung-tam-bang-class-giu-ten-khoa-quyen-trong-migration-dau-fe-goi-http-go-module-vi-du-chua-cho-ngan-hang.md) quyết định 6. Envelope, khuôn card, tham số danh sách, bảo mật chung: [`../README.md`](../README.md).

---

## 1. `GET /api/v1/trung-tam/students`

**Status:** DRAFT
**Quyền:** `trung-tam.students.read`

Danh sách học sinh của trung tâm hiện hành, phân trang theo khuôn chung ([`../README.md`](../README.md) §8). Học sinh đã xoá không có trong danh sách.

### Request — query string

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `page` · `pageSize` · `sortBy` · `sortDescending` | | Theo quy ước chung, [`../README.md`](../README.md) §8 |
| `sortBy` allowlist | `fullName` (tăng dần) | `fullName`, `birthDate`. So đúng chữ: `FullName` là 400. `fullName` sắp theo collation `core.vi_vn`. Tiêu chí phụ `id` |
| `searchText` | — | Khớp một phần trên `fullName`, không phân biệt hoa thường và dấu — `nguyen van an` khớp `Nguyễn Văn An` (HS-AC-01.4). `%` và `_` khớp đúng ký tự đó. Cắt khoảng trắng hai đầu; chỉ có khoảng trắng thì không lọc. Tối đa 200 ký tự, đếm trước khi cắt |
| `status` | — | Một hay nhiều mã trạng thái nối bằng dấu phẩy: `status=on_hold`, `status=studying,on_hold`. Vắng hay rỗng thì mọi trạng thái. Mã lặp bỏ qua. So đúng chữ; một mã lạ làm cả tham số sai |

Sắp theo `birthDate`: học sinh không có ngày sinh đứng cuối khi tăng dần, đứng đầu khi giảm dần — thứ tự mặc định của PostgreSQL, câu truy vấn không đặt `NULLS FIRST`/`NULLS LAST`; chưa gọi thử.

### Response 200

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "0193a4c2-5e1f-7b20-9c41-3d8e2f6a7b10",
        "fullName": "Nguyễn Văn An",
        "birthDate": "2015-03-12",
        "schoolClass": "6A2",
        "parentName": "Nguyễn Thị Lan",
        "parentPhone": "0912345678",
        "note": null,
        "status": "studying",
        "createdAt": "2026-11-21T08:15:02+00:00",
        "version": "48213"
      }
    ],
    "page": 1,
    "pageSize": 20,
    "totalCount": 1
  },
  "error": null,
  "traceId": "3b8f2a61c0d94e7fa5c1d2e3f4a5b6c7"
}
```

Ví dụ là phác thảo, chưa phải response thật.

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | string (uuid) | |
| `fullName` | string | Họ tên, luôn có |
| `birthDate` | string \| null | Ngày thuần `YYYY-MM-DD`, không giờ, không múi giờ |
| `schoolClass` | string \| null | Lớp phổ thông, chữ tự do (`9A2`) |
| `parentName` | string \| null | Một phụ huynh liên hệ |
| `parentPhone` | string \| null | Chữ tự do, BE không kiểm khuôn số điện thoại |
| `note` | string \| null | Ghi chú |
| `status` | string | `studying` · `on_hold` · `left`. Nhãn *Đang học*, *Bảo lưu*, *Nghỉ* do FE dựng (HS-BR-01) |
| `createdAt` | string \| null | Thời điểm tạo, ISO 8601 kèm độ lệch múi giờ |
| `version` | string | Token đồng thời, **luôn** có mặt; FE gửi lại nguyên chuỗi ở §4 — [`../../wiki-core/be/06-concurrency-control.md`](../../wiki-core/be/06-concurrency-control.md) §6.3 |

Trường tuỳ chọn không có giá trị luôn là `null`, không bao giờ là chuỗi rỗng — §3 Ghi chú. Không có trường `schoolName` (Trường phổ thông): bỏ 23/11/2026 (HS-BR-05) ở mọi action §1–§7; thân request gửi kèm thì bị bỏ qua.

### Lỗi

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | `page < 1`, `pageSize` ngoài `1..200`, `sortBy` ngoài allowlist, `status` có mã lạ — mã `CORE.VALIDATION.FORMAT`; `searchText` quá 200 ký tự — mã `CORE.VALIDATION.MAX_LENGTH`, `messageParams.MaxLength`. `fieldErrors` mang khoá `Page` / `PageSize` / `SortBy` / `Status` / `SearchText`. Tham số sai kiểu (`page=abc`) cũng ra `CORE.VALIDATION.FORMAT` dưới khoá của tham số |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.students.read` |

---

## 2. `GET /api/v1/trung-tam/students/{id}`

**Status:** DRAFT
**Quyền:** `trung-tam.students.read`

Một học sinh của trung tâm hiện hành — nạp form Sửa.

### Request

Không có tham số ngoài `{id}` trên đường dẫn.

### Response 200

`data` là **một phần tử `items` của §1, cùng shape** — cùng một DTO cho danh sách và chi tiết.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `TRUNGTAM.STUDENT.NOT_FOUND` | `NotFound` | 404 | Không có học sinh đó trong trung tâm này — kể cả khi `{id}` là học sinh của trung tâm khác, hay đã xoá |

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.students.read` |
| `CORE.ROUTE.NOT_FOUND` | `{id}` không phải uuid — route mang ràng buộc `{id:guid}`, nên không tới handler. Bug của FE, không hiển thị như *không tìm thấy học sinh* |

---

## 3. `POST /api/v1/trung-tam/students`

**Status:** DRAFT
**Quyền:** `trung-tam.students.create`

Thêm một học sinh. Học sinh mới luôn ở trạng thái `studying` (HS-BR-01); thân request không có `status`.

### Request

```json
{
  "fullName": "Nguyễn Văn An",
  "birthDate": "2015-03-12",
  "schoolClass": "6A2",
  "parentName": "Nguyễn Thị Lan",
  "parentPhone": "0912345678",
  "note": null
}
```

| Field | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `fullName` | ✔ | Tối đa 200 ký tự. **Không** duy nhất: hai học sinh trùng họ tên là hợp lệ (HS-BR-02) |
| `birthDate` | ✘ | `YYYY-MM-DD`. Không sau hôm nay — hôm nay tính theo giờ Việt Nam, `+07:00` cố định. Bằng hôm nay thì hợp lệ |
| `schoolClass` | ✘ | Tối đa 50 ký tự |
| `parentName` | ✘ | Tối đa 200 ký tự |
| `parentPhone` | ✘ | Tối đa 20 ký tự |
| `note` | ✘ | Tối đa 1000 ký tự |

### Response 201

```json
{
  "success": true,
  "data": { "id": "0193a4c2-5e1f-7b20-9c41-3d8e2f6a7b10" },
  "error": null,
  "traceId": "7c2e9d40a1b84f63b5d2e1f0a9c8b7d6"
}
```

Kèm header `Location: /api/v1/trung-tam/students/0193a4c2-5e1f-7b20-9c41-3d8e2f6a7b10`. `data` chỉ mang `id`; FE cần dòng đầy đủ thì gọi §2.

### Lỗi

Không có mã riêng ở gốc. Mọi lỗi dữ liệu nằm trong `fieldErrors` của `CORE.VALIDATION.FAILED`:

| Khoá `fieldErrors` | `code` | `messageParams` | Khi nào |
| --- | --- | --- | --- |
| `FullName` | `CORE.VALIDATION.REQUIRED` | — | Vắng, `null`, rỗng hay chỉ có khoảng trắng |
| `FullName` | `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: `"200"` | Quá 200 ký tự |
| `BirthDate` | `TRUNGTAM.STUDENT.BIRTH_DATE_FUTURE` | — | Sau hôm nay (giờ `+07:00`) |
| `SchoolClass` · `ParentName` · `ParentPhone` · `Note` | `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: trần của trường, dạng chuỗi | Quá trần ở bảng Request |

Độ dài đếm trên chuỗi gửi lên, **trước** khi cắt khoảng trắng.

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Một trong các ca ở bảng trên. Thân không đọc được — JSON hỏng, `birthDate` không đúng khuôn `YYYY-MM-DD`, thân rỗng — cũng ra mã này nhưng **không** kèm `fieldErrors` ([`../../quy-uoc/be-api-controller.md`](../../quy-uoc/be-api-controller.md) §2.4) |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.students.create` |

### Ghi chú

**BE chuẩn hoá chữ trước khi ghi.** Mọi trường chữ được cắt khoảng trắng hai đầu; trường tuỳ chọn rỗng hay chỉ có khoảng trắng được ghi thành `null`. Cùng luật cho §4.

**Ô Ngày sinh của FE nên chặn theo cùng mốc `+07:00`.** Máy người dùng ở múi giờ khác thì *hôm nay* của trình duyệt lệch *hôm nay* của BE một ngày quanh nửa đêm; BE là nơi quyết.

Thông báo spec ứng với mã: `CORE.VALIDATION.REQUIRED` ở `FullName` — CH-TB-04; `TRUNGTAM.STUDENT.BIRTH_DATE_FUTURE` — HS-TB-02.

---

## 4. `PUT /api/v1/trung-tam/students/{id}`

**Status:** DRAFT
**Quyền:** `trung-tam.students.update`

Thay toàn bộ hồ sơ một học sinh, kể cả trạng thái; khi đổi sang `on_hold` hay `left`, đóng luôn các ghi danh đang mở nếu được yêu cầu (HS-BR-04).

### Request

```json
{
  "fullName": "Nguyễn Văn An",
  "birthDate": "2015-03-12",
  "schoolClass": "6A2",
  "parentName": "Nguyễn Thị Lan",
  "parentPhone": "0912345678",
  "note": "Chuyển sang học buổi tối",
  "status": "on_hold",
  "version": "48213",
  "closeEnrollments": true,
  "enrollmentEndDate": "2026-11-30"
}
```

| Field | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `fullName` … `note` | | Cùng ràng buộc với §3. Trường tuỳ chọn vắng hay `null` ghi `null` — thân là bản thay toàn bộ, không phải bản vá |
| `status` | ✔ | `studying` · `on_hold` · `left`, so đúng chữ |
| `version` | ✔ | Token nhận từ `GET` gần nhất (§1, §2) |
| `closeEnrollments` | ✘ | `true` — đặt ngày ra cho **mọi** ghi danh đang mở của học sinh ([`enrollments.md`](enrollments.md)). Chỉ có tác dụng khi `status` là `on_hold` hay `left`; với `studying` thì bị bỏ qua, không lỗi. Vắng, `null` hay `false` — giữ nguyên ghi danh |
| `enrollmentEndDate` | ✘ | `YYYY-MM-DD` — ngày ra ghi cho mọi ghi danh được đóng. Vắng hay `null` — ngày **muộn hơn** giữa hôm nay theo giờ `+07:00` và ngày vào muộn nhất của các ghi danh đang mở lúc ghi (HS-BR-04, HS-AC-01.13, HS-AC-01.14). Chỉ được đọc khi `closeEnrollments` có tác dụng. Không bị chặn ở tương lai. Không được trước ngày vào của ghi danh nào được đóng, không được bỏ ra ngoài buổi đã điểm danh nào — Lỗi |

### Response 200

```json
{ "success": true, "data": null, "error": null, "traceId": "a4d1c7e09b2f4835a6c0d9e8f7b6a5c4" }
```

`data` là `null`: FE gọi lại §2 để lấy `version` mới trước lần ghi kế tiếp.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `TRUNGTAM.STUDENT.NOT_FOUND` | `NotFound` | 404 | Không có học sinh đó trong trung tâm này, hay đã xoá |
| `TRUNGTAM.ENROLLMENT.SESSIONS_OUT_OF_RANGE` | `BusinessRule` | 422 | `closeEnrollments` có tác dụng và ngày ra — gửi hay mặc định — bỏ ra ngoài ít nhất một buổi **đã điểm danh** của các ghi danh được đóng: buổi sau ngày ra, hay trước ngày vào của ghi danh đó (GD-BR-07, HS-AC-01.15). `messageParams`: `SessionCount` — **tổng** số buổi bị bỏ ra ngoài của mọi ghi danh được đóng, dạng chuỗi, luôn ≥ `"1"`. Lỗi gốc, **không** nằm trong `fieldErrors`. Không ghi gì, kể cả hồ sơ học sinh (Q-37) — mẫu JSON ở [`enrollments.md`](enrollments.md) §4 |
| `TRUNGTAM.ENROLLMENT.END_DATE_BEFORE_START` | `BusinessRule` | 422 | `closeEnrollments` có tác dụng và `enrollmentEndDate` gửi lên trước ngày vào của ít nhất một ghi danh đang mở, mà không ghi danh nào được đóng có buổi đã điểm danh — có thì `SESSIONS_OUT_OF_RANGE` ra trước, vì mọi buổi của ghi danh đó nằm sau ngày ra. Ngày ra mặc định không bao giờ rơi vào ca này. Lỗi gốc, **không** nằm trong `fieldErrors`; không `messageParams`, không chỉ ra ghi danh nào. Không ghi gì, kể cả hồ sơ học sinh |

Lỗi dữ liệu trong `fieldErrors` của `CORE.VALIDATION.FAILED`: mọi dòng của bảng §3, thêm hai dòng:

| Khoá `fieldErrors` | `code` | `messageParams` | Khi nào |
| --- | --- | --- | --- |
| `Status` | `CORE.VALIDATION.REQUIRED` | — | Vắng, `null`, rỗng hay chỉ có khoảng trắng |
| `Status` | `CORE.VALIDATION.FORMAT` | — | Có chữ nhưng không phải một trong ba mã. Hai dòng loại trừ nhau: chuỗi chỉ có khoảng trắng chỉ ra `CORE.VALIDATION.REQUIRED`, nên `fieldErrors["Status"]` mang đúng một mã |

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Như §3, thêm hai dòng `Status` ở trên. `enrollmentEndDate` không đúng khuôn `YYYY-MM-DD`, `closeEnrollments` không phải boolean — thân không đọc được, **không** kèm `fieldErrors` |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.students.update` |
| `CORE.CONCURRENCY.CONFLICT` | `version` vắng, không đọc được, hay lệch với học sinh `{id}` trong database — người khác vừa ghi học sinh này sau khi FE đọc; kể cả khi thân trùng hệt bản đang lưu. Không ghi gì |
| `CORE.ROUTE.NOT_FOUND` | `{id}` không phải uuid, như §2 |

### Ghi chú

**Thứ tự kiểm:** thân sai → 400 trước; rồi học sinh không có → 404; rồi `version` vắng hay không đọc được → 409; rồi đóng ghi danh — buổi đã điểm danh ra ngoài → 422 `SESSIONS_OUT_OF_RANGE`, ngày ra trước ngày vào → 422 `END_DATE_BEFORE_START`; rồi `version` lệch → 409, phát hiện lúc ghi. Một request vừa thiếu `status` vừa thiếu `version` nhận 400, không 409; một request mang `version` cũ **và** vướng luật đóng ghi danh nhận 422.

**Thân trùng hệt bản đang lưu, `version` lệch → 409.** Repository đánh dấu dòng học sinh là đã sửa ở mọi lượt PUT, nên câu `UPDATE` — và phép so token đi theo nó — luôn chạy; lượt ghi cũng luôn đổi `version`. Neo ở bảng đầu tệp. Theo mã, chưa đo.

**Đóng ghi danh cùng lượt lưu hồ sơ (HS-BR-04, HS-AC-01.7).** FE hỏi (HS-TB-01) trước khi gửi, nêu các lớp đọc từ §6. Chọn *đóng* → gửi `closeEnrollments: true` kèm ngày ra người dùng đã sửa hay để mặc định; chọn *giữ* → không gửi, hay gửi `false`. BE đóng mọi ghi danh đang mở **tại lúc ghi** — kể cả ghi danh mở thêm sau khi FE đọc §6 —, không chọn được từng ghi danh. Cùng giao dịch với hồ sơ: một ghi danh không đóng được thì không gì được ghi. Khoản phải thu đã tạo giữ nguyên.

**Ngày ra mặc định là một ngày chung, tính lúc ghi** (HS-BR-04, Q-34): `max(hôm nay +07:00, ngày vào muộn nhất của các ghi danh đang mở)`. Học sinh có ghi danh xếp trước cho một ngày tương lai thì mọi ghi danh được đóng nhận ngày vào tương lai đó làm ngày ra — HS-AC-01.13. FE muốn hiện trước ngày mặc định trong hộp HS-TB-01 thì tính cùng công thức từ `startDate` của §6; BE tính lại theo dữ liệu lúc ghi.

**Đóng ghi danh không so `version` của ghi danh, nhưng đổi nó.** FE đang giữ `version` của một ghi danh vừa bị đóng ở [`enrollments.md`](enrollments.md) §4 sẽ nhận 409 ở lượt ghi kế tiếp. Theo mã, chưa đo.

Thông báo spec ứng với mã: `SESSIONS_OUT_OF_RANGE` — GD-TB-05; `END_DATE_BEFORE_START` — GD-TB-02.

---

## 5. `DELETE /api/v1/trung-tam/students/{id}`

**Status:** DRAFT
**Quyền:** `trung-tam.students.delete`

Xoá mềm một học sinh. Sau đó §1 không còn liệt kê, §2 trả 404.

### Request

Không có body. Không nhận `version`.

### Response 200

```json
{ "success": true, "data": null, "error": null, "traceId": "e9b3d5f1a2c64870b1d3e5f7a9c2b4d6" }
```

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `TRUNGTAM.STUDENT.NOT_FOUND` | `NotFound` | 404 | Không có học sinh đó trong trung tâm này, hay đã xoá |
| `TRUNGTAM.STUDENT.IN_USE` | `BusinessRule` | 422 | Học sinh đã có ít nhất một lượt ghi danh chưa huỷ, kể cả lượt đã có ngày ra (HS-BR-03). Ghi danh nhầm đã huỷ ([`enrollments.md`](enrollments.md) §5) không tính. `messageParams`: `Name` — họ tên; `EnrollmentCount` — số lượt ghi danh, dạng chuỗi |

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.students.delete` |
| `CORE.ROUTE.NOT_FOUND` | `{id}` không phải uuid, như §2 |

```json
{
  "code": "TRUNGTAM.STUDENT.IN_USE",
  "type": "BusinessRule",
  "message": "Học sinh Nguyễn Văn An đã có 2 lượt ghi danh nên không xoá được.",
  "messageParams": { "Name": "Nguyễn Văn An", "EnrollmentCount": "2" },
  "fieldErrors": null
}
```

### Ghi chú

**Không xoá được thì chuyển `left`.** Thông báo của `TRUNGTAM.STUDENT.IN_USE` là CH-TB-06, gợi ý chuyển trạng thái *Nghỉ* qua §4. Câu hiển thị dựng từ `messageParams` của chính lỗi, không từ dữ liệu FE đang giữ.

---

## 6. `GET /api/v1/trung-tam/students/{id}/open-enrollments`

**Status:** DRAFT
**Quyền:** `trung-tam.students.update`

Các ghi danh đang mở — chưa có ngày ra — của một học sinh: nguồn của câu hỏi HS-TB-01 trong hộp Sửa học sinh, trước khi gửi §4.

### Request

Không có tham số ngoài `{id}` trên đường dẫn.

### Response 200

```json
{
  "success": true,
  "data": [
    {
      "id": "0193a4f2-2d4e-7a10-8b62-4e6f8a0c2d01",
      "classId": "0193a4e1-7b2c-7d40-9a51-1c3e5f7a9b02",
      "className": "Toán 9A",
      "startDate": "2026-09-15"
    }
  ],
  "error": null,
  "traceId": "1c5e9a3d7b2f4e80a6c8e0b2d4f6a8c1"
}
```

Ví dụ là phác thảo, chưa phải response thật.

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `data` | array | **Không** phân trang. Học sinh không còn ghi danh mở thì `[]`, không 404. Sắp theo `startDate`, rồi `className` (collation `core.vi_vn`), rồi `id` |
| `id` | string (uuid) | `id` của ghi danh ở [`enrollments.md`](enrollments.md) |
| `classId` | string (uuid) | Lớp ở [`classes.md`](classes.md) |
| `className` | string | Tên lớp **hiện tại** |
| `startDate` | string | Ngày vào, ngày thuần `YYYY-MM-DD` |

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `TRUNGTAM.STUDENT.NOT_FOUND` | `NotFound` | 404 | Không có học sinh đó trong trung tâm này, hay đã xoá |

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.students.update` |
| `CORE.ROUTE.NOT_FOUND` | `{id}` không phải uuid, như §2 |

### Ghi chú

**Quyền là quyền Sửa học sinh, không phải quyền xem ghi danh.** Endpoint chỉ phục vụ hộp Sửa, nên tài khoản có `trung-tam.students.update` mà không có `trung-tam.enrollments.read` vẫn đọc được; tài khoản chỉ có `trung-tam.students.read` nhận 403.

**Danh sách là ảnh chụp lúc đọc.** §4 đóng theo dữ liệu lúc ghi, không theo danh sách FE đang giữ — §4 Ghi chú.

---

## 7. `GET /api/v1/trung-tam/students/export`

**Status:** DRAFT
**Quyền:** `trung-tam.students.export` — quyền riêng, không đi kèm `trung-tam.students.read`

Xuất danh sách học sinh theo **đúng bộ lọc đang xem** ra một tệp CSV hay `.xlsx` (HS-AC-01.16). Khuôn chung — header `X-XSRF-TOKEN` bắt buộc dù là `GET`, ba header của tệp, trần số dòng, nghĩa của dòng nhật ký: [`../exports.md`](../exports.md) §1; mục này chỉ ghi phần riêng của học sinh.

### Request — query string

`sortBy`, `sortDescending`, `searchText`, `status`: cùng tên, cùng luật, cùng mặc định với §1. Không nhận `page`, `pageSize` — gửi kèm thì bị bỏ qua. Thêm `format` và `columns` theo [`../exports.md`](../exports.md) §1. **Không có `ids`**: màn không chọn dòng để xuất; `ids` gửi kèm bị bỏ qua, tệp vẫn theo bộ lọc.

**Allowlist cột xuất** — thứ tự dưới đây là thứ tự mặc định khi vắng `columns`:

| Khoá `columns` | Tiêu đề trong tệp | Giá trị |
| --- | --- | --- |
| `fullName` | Họ tên | Như §1 |
| `birthDate` | Ngày sinh | `dd/MM/yyyy`; ô trống khi `null` |
| `schoolClass` | Lớp phổ thông | Như §1 |
| `parentName` | Phụ huynh | Như §1 |
| `parentPhone` | SĐT phụ huynh | Như §1. Ô định dạng văn bản trong `.xlsx` để bảng tính giữ số `0` đầu; CSV không mang định dạng |
| `status` | Trạng thái | Nhãn: `Đang học` · `Bảo lưu` · `Nghỉ` |
| `note` | Ghi chú | Như §1 |

### Response 200

Thân là chính tệp, tên `hoc-sinh-<yyyyMMddTHHmmssZ>.csv` hay `.xlsx` — thời điểm xuất theo UTC. Nhánh lỗi là envelope.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `CORE.EXPORT.TOO_MANY_ROWS` | `BusinessRule` | 422 | Số học sinh khớp bộ lọc vượt trần xuất. `messageParams`: `RowCount`, `MaxRows` — [`../exports.md`](../exports.md) §1 |

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Các ca của §1 trên `SortBy`, `Status`, `SearchText`; `format` ngoài `csv` / `xlsx` — `fieldErrors["Format"]`, mã `CORE.VALIDATION.FORMAT`; `columns` có khoá ngoài allowlist trên hay khoá lặp — `fieldErrors["Columns"]`, mã `CORE.VALIDATION.FORMAT` |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` — kể cả khi mở bằng URL |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.students.export` |

### Ghi chú

**Tệp bằng tiếng Việt, cả tiêu đề lẫn giá trị** — CH-BR-05, người dùng chốt 21/11/2026 (Q-40). Khoá `columns` trên dây vẫn là khoá kỹ thuật ở bảng trên; chỉ chữ trong tệp là tiếng Việt. Ngày định dạng cố định, không theo văn hoá của máy chủ.

**Nhật ký.** Mỗi lần xuất được cho phép để một dòng `trung-tam.student.export`, `targetType` `trung-tam.student`, `targetId` `export`; `afterValue` mang `format`, `sortBy` (đã áp mặc định), `sortDescending`, `searchText` như đã gửi, `status` — mảng mã, `[]` khi không lọc —, `columns` đã ghi theo thứ tự tệp, `rowCount`. Không dữ liệu của học sinh nào. Màn Nhật ký hoạt động cần khoá dịch cho mã hành động và `targetType` này.


---

## 8. `POST /api/v1/trung-tam/students/import/template`

**Status:** DRAFT
**Quyền:** `trung-tam.students.import` **và** `trung-tam.students.create` — đòi cả hai (CH-BR-15)

Tệp mẫu nhập học sinh. Khuôn chung — thân `{ "presentation": { … } }`, response là tệp `.xlsx` một sheet đúng một dòng tiêu đề, không dòng ví dụ, mã lỗi chung: [`../exports.md`](../exports.md) §2.1. Mục này chỉ ghi phần riêng của học sinh.

Tên tệp: `hoc-sinh-mau-nhap.xlsx`. Cột của tệp là đúng các cột §9, cùng thứ tự; tiêu đề là nhãn FE gửi ở `presentation.labels` (tiếng Việt, theo nhãn ô của form — Q-48), vắng nhãn thì khoá cột:

| Khoá cột | Nhãn gợi ý | Bắt buộc | Kiểu, ràng buộc |
| --- | --- | :---: | --- |
| `fullName` | Họ tên | ✔ | Như §3: tối đa 200 ký tự |
| `birthDate` | Ngày sinh | ✘ | Ô kiểu ngày của Excel, chữ `yyyy-MM-dd` hay `dd/MM/yyyy` (CH-BR-10); không sau hôm nay (giờ `+07:00`) như §3 |
| `schoolClass` | Lớp phổ thông | ✘ | Tối đa 50 ký tự |
| `parentName` | Phụ huynh | ✘ | Tối đa 200 ký tự |
| `parentPhone` | SĐT phụ huynh | ✘ | Tối đa 20 ký tự. Ô số của Excel đã mất số `0` đầu thì nhập đúng số đó — máy chủ không tự thêm `0` (HS-AC-03.6) |
| `note` | Ghi chú | ✘ | Tối đa 1000 ký tự |

Không có cột `status` (học sinh nhập vào luôn `studying`, HS-BR-01) và **không có cột `schoolName`** (HS-BR-05).

---

## 9. `POST /api/v1/trung-tam/students/import`

**Status:** DRAFT
**Quyền:** `trung-tam.students.import` **và** `trung-tam.students.create` — đòi cả hai (CH-BR-15). Nhập không bao giờ cho làm nhiều hơn thêm từng bản ghi

Nhập học sinh từ tệp `.xlsx` hay CSV: kiểm tiêu đề, trần dòng, dung lượng **ngay trong request**, rồi các dòng chạy ở một việc nền — **dòng đúng được ghi, dòng lỗi vào tệp dòng lỗi**, không bước kiểm trước (Q-45). Request, `jobId`, kết quả việc (`totalRows`, `succeeded`, `failedCount`, `ignoredColumns`), tệp dòng lỗi, lỗi cả tệp (`CORE.IMPORT.COLUMNS_MISMATCH`, `CORE.IMPORT.TOO_MANY_ROWS`, `CORE.FILE.TOO_LARGE`, `CORE.VALIDATION.FAILED` trên `File`) và giới hạn (50.000 dòng, 20 MB — Q-49) theo [`../exports.md`](../exports.md) §2.2; mục này chỉ ghi phần riêng.

**Cột** — như bảng §8. **Khoá nhận diện trùng** (HS-BR-07, Q-46): `fullName` + `birthDate` + `parentPhone` — so họ tên và SĐT không phân biệt hoa/thường, bỏ khoảng trắng hai đầu, **có** phân biệt dấu; ô trống chỉ giống ô trống; chỉ so với học sinh chưa xoá và với các dòng đã thêm trước đó trong cùng tệp. Ngày so theo ngày (`yyyy-MM-dd`), nên `12/03/2015` và ô ngày Excel cùng ngày là một. Lệnh của mỗi dòng là chính `CreateStudentCommand` của §3.

**Chỉ thêm mới** ([`../exports.md`](../exports.md) §2.2, ghi chú): dòng trùng khoá ở trên là dòng lỗi `CORE.IMPORT.DUPLICATE_ROW` (CH-TB-16); học sinh có sẵn không đổi. Luật trùng này chỉ áp cho đường nhập — form Thêm (§3) giữ luật cũ.

**Mỗi dòng áp đúng luật của §3** — cùng validator, cùng mã lỗi, cùng giá trị mặc định, cùng dấu vết ghi — ngày tạo, người tạo là người khởi tạo việc (CH-BR-11, CH-BR-17). Cột bị bỏ qua và nêu tên ở `ignoredColumns`: mọi cột lạ, gồm cột `Trạng thái` của tệp xuất và cột `Trường` của tệp cũ (HS-AC-03.7, HS-AC-03.8).

**Nhật ký:** một dòng `trung-tam.student.import` khi khởi tạo việc (loại nhập, số dòng, cỡ tệp, `jobId`; không tên tệp, không nội dung). Học sinh được thêm **không** có dòng nhật ký riêng — form Thêm (§3) cũng không ghi nhật ký theo bản ghi, và nhập để lại đúng dấu vết như form (CH-BR-17).

Nghiệp vụ: [`../../../spec/trung-tam-day-them/hoc-sinh/business-rules.md`](../../../spec/trung-tam-day-them/hoc-sinh/business-rules.md) HS-US-03, HS-BR-06, HS-BR-07; luật chung CH-US-03, CH-BR-09…CH-BR-17 ở [`../../../spec/trung-tam-day-them/README.md`](../../../spec/trung-tam-day-them/README.md).
