---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Giáo viên (module `trung-tam`)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (đọc mã 2026-11-21, khối M5; đọc lại sau khối gỡ Phòng học + M8). Mọi card giữ `Status: DRAFT`: chưa endpoint nào được gọi thử ([`../README.md`](../README.md) §3).
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Năm action khớp route §1–§5: `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Endpoints/Controllers/TeachersController.cs`, chuỗi `private const string TeachersRoute = TrungTamRoutes.V1 + "/teachers";` — action `GetList`, `GetById`, `Create`, `Update`, `Delete`. Build sạch theo bàn giao — kiến trúc sư không build lại | Người dùng áp các script của `database/scripts/modules/trung-tam/` theo thứ tự — `0005` có khoá ngoại tới bảng của `0003`; §5 đọc bảng lớp của `0006` —, gọi thử thật, thay ví dụ bằng response thật, rồi mới lật `Status:` |
> | Thân request, response, bảng lỗi viết từ mã: DTO `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Application/Teachers/TeacherDto.cs`, chuỗi `public sealed record TeacherDto(`; độ dài, trần `TeacherRules.cs` cùng thư mục, chuỗi `public const int MaxSubjectIds = 50;`; mã lỗi `TeacherErrors.cs` cùng thư mục, chuỗi `"TRUNGTAM.TEACHER.SUBJECT_NOT_FOUND"`; luật `Status` `UpdateTeacherCommandValidator.cs` cùng thư mục, chuỗi `.When(x => !string.IsNullOrWhiteSpace(x.Status));`; §5 đếm lớp thật — `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Infrastructure/Teachers/EfTeacherRepository.cs`, chuỗi `var classes = db.Classes.AsNoTracking().Where(c => c.TeacherId == teacherId);`. Tìm không dấu, thứ tự theo `core.vi_vn`, 409 khi lệch `version`, số lớp và tên lớp của §5: **chưa đo** — module chưa có test tích hợp (ADR-0167 quyết định 8) | Gọi thử thật trên database đã áp script; test tích hợp của module khi chỗ đặt fixture được quyết |
> | Cột liên kết tài khoản (GV-BR-05, 📐) có trong bảng nhưng không ra dây: `TeacherDto` không có field nào cho nó | Card đổi khi giáo viên có đăng nhập (Q-01) |
> | Hai action nhập §6, §7: `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Endpoints/Controllers/TeachersController.cs`, chuỗi `[HttpPost("import")]` — action `ImportTemplate`, `Import`; định nghĩa nhập `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Infrastructure/Teachers/TeacherImportDefinition.cs`, chuỗi `internal sealed class TeacherImportDefinition(`; loại việc `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Application/TrungTamImportTypes.cs`, chuỗi `public const string Teacher = "trung-tam.teacher.import";`; khoá quyền `trung-tam.teachers.import` — `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Infrastructure/Permissions/TrungTamPermissionCatalogSource.cs`, chuỗi `Perm(TrungTamResourceKeys.Teachers, StandardPermissionActions.Import, 60)`. Build sạch theo bàn giao; cột nhập đọc bằng máy từ lệnh tạo, **chưa** chạy nhập thật | Người dùng áp script `0015` (khoá `import` mới của giáo viên, môn học) và `0014` (gỡ cột `school_name` của học sinh), gọi thử nhập tệp thật, rồi lật `Status:` |
>
> Nghiệp vụ: [`../../../spec/trung-tam-day-them/giao-vien/business-rules.md`](../../../spec/trung-tam-day-them/giao-vien/business-rules.md). Quyết định module, route, chỗ đặt card: [ADR-0167](../../adr/0167-module-trung-tam-mot-khoa-ba-cach-viet-schema-trung-tam-bang-class-giu-ten-khoa-quyen-trong-migration-dau-fe-goi-http-go-module-vi-du-chua-cho-ngan-hang.md) quyết định 6. Envelope, khuôn card, tham số danh sách, bảo mật chung: [`../README.md`](../README.md).

---

## 1. `GET /api/v1/trung-tam/teachers`

**Status:** DRAFT
**Quyền:** `trung-tam.teachers.read`

Danh sách giáo viên của trung tâm hiện hành, phân trang theo khuôn chung ([`../README.md`](../README.md) §8), mỗi giáo viên kèm môn dạy. Giáo viên đã xoá không có trong danh sách.

### Request — query string

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `page` · `pageSize` · `sortBy` · `sortDescending` | | Theo quy ước chung, [`../README.md`](../README.md) §8 |
| `sortBy` allowlist | `fullName` (tăng dần) | Chỉ `fullName`. So đúng chữ: `FullName` là 400. `fullName` sắp theo collation `core.vi_vn`. Tiêu chí phụ `id` |
| `searchText` | — | Khớp một phần trên `fullName` — **không** tìm trong `phone`, `note`, tên môn —, không phân biệt hoa thường và dấu: `tran van binh` khớp `Trần Văn Bình` (GV-AC-01.5). `%` và `_` khớp đúng ký tự đó. Cắt khoảng trắng hai đầu; chỉ có khoảng trắng thì không lọc. Tối đa 200 ký tự, đếm trước khi cắt |
| `status` | — | Một hay nhiều mã trạng thái nối bằng dấu phẩy: `status=active`, `status=active,inactive`. Vắng hay rỗng thì mọi trạng thái. Mã lặp bỏ qua. So đúng chữ; một mã lạ làm cả tham số sai |

Ô chọn giáo viên cho lớp **mới** chỉ hiện giáo viên `active` (GV-BR-02) — gọi endpoint này với `status=active`; luật đó do menu Lớp học áp.

### Response 200

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "0193a4d5-3e6f-7a20-8c33-5b7d9f1a2c03",
        "fullName": "Trần Văn Bình",
        "phone": "0987654321",
        "status": "active",
        "note": null,
        "subjects": [
          { "id": "0193a4d0-6a8c-7b31-9d42-2f5e7a9c1b04", "name": "Lý" },
          { "id": "0193a4d0-1c2b-7e40-8a11-6f2e3d4c5b01", "name": "Toán" }
        ],
        "createdAt": "2026-11-21T08:31:05+00:00",
        "version": "51342"
      }
    ],
    "page": 1,
    "pageSize": 20,
    "totalCount": 1
  },
  "error": null,
  "traceId": "4c8a2e6b0d1f4c59a3e7b1d5f9a2c4e6"
}
```

Ví dụ là phác thảo, chưa phải response thật.

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | string (uuid) | |
| `fullName` | string | Họ tên, luôn có |
| `phone` | string \| null | Chữ tự do, BE không kiểm khuôn số điện thoại |
| `status` | string | `active` · `inactive`. Nhãn *Đang dạy*, *Đã nghỉ* do FE dựng (GV-BR-02) |
| `note` | string \| null | Ghi chú |
| `subjects` | array | Môn dạy, **luôn** có mặt — không môn nào thì `[]`, không `null`. Mỗi phần tử `{ id, name }`: `id` của môn ở [`subjects.md`](subjects.md), `name` là tên môn **hiện tại**. Sắp theo `name` (collation `core.vi_vn`) rồi `id` |
| `createdAt` | string \| null | Thời điểm tạo, ISO 8601 kèm độ lệch múi giờ |
| `version` | string | Token đồng thời, **luôn** có mặt; FE gửi lại nguyên chuỗi ở §4 — [`../../wiki-core/be/06-concurrency-control.md`](../../wiki-core/be/06-concurrency-control.md) §6.3 |

Trường tuỳ chọn không có giá trị luôn là `null`, không bao giờ là chuỗi rỗng — §3 Ghi chú.

### Lỗi

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | `page < 1`, `pageSize` ngoài `1..200`, `sortBy` ngoài allowlist, `status` có mã lạ — mã `CORE.VALIDATION.FORMAT`; `searchText` quá 200 ký tự — mã `CORE.VALIDATION.MAX_LENGTH`, `messageParams.MaxLength`. `fieldErrors` mang khoá `Page` / `PageSize` / `SortBy` / `Status` / `SearchText`. Tham số sai kiểu (`page=abc`) cũng ra `CORE.VALIDATION.FORMAT` dưới khoá của tham số |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.teachers.read` |

---

## 2. `GET /api/v1/trung-tam/teachers/{id}`

**Status:** DRAFT
**Quyền:** `trung-tam.teachers.read`

Một giáo viên của trung tâm hiện hành, kèm môn dạy — nạp form Sửa.

### Request

Không có tham số ngoài `{id}` trên đường dẫn.

### Response 200

`data` là **một phần tử `items` của §1, cùng shape** — cùng một DTO cho danh sách và chi tiết.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `TRUNGTAM.TEACHER.NOT_FOUND` | `NotFound` | 404 | Không có giáo viên đó trong trung tâm này — kể cả khi `{id}` là giáo viên của trung tâm khác, hay đã xoá |

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.teachers.read` |
| `CORE.ROUTE.NOT_FOUND` | `{id}` không phải uuid — route mang ràng buộc `{id:guid}`, nên không tới handler. Bug của FE, không hiển thị như *không tìm thấy giáo viên* |

---

## 3. `POST /api/v1/trung-tam/teachers`

**Status:** DRAFT
**Quyền:** `trung-tam.teachers.create`

Thêm một giáo viên. Giáo viên mới luôn ở trạng thái `active` (GV-BR-02); thân request không có `status`.

### Request

```json
{
  "fullName": "Trần Văn Bình",
  "phone": "0987654321",
  "note": null,
  "subjectIds": [
    "0193a4d0-1c2b-7e40-8a11-6f2e3d4c5b01",
    "0193a4d0-6a8c-7b31-9d42-2f5e7a9c1b04"
  ]
}
```

| Field | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `fullName` | ✔ | Tối đa 200 ký tự. **Không** duy nhất: hai giáo viên trùng họ tên là hợp lệ |
| `phone` | ✘ | Tối đa 20 ký tự |
| `note` | ✘ | Tối đa 1000 ký tự |
| `subjectIds` | ✘ | Mảng `id` môn ở [`subjects.md`](subjects.md). Vắng, `null` hay `[]` — không môn nào (GV-BR-01). Tối đa 50 phần tử, không lặp; mỗi `id` phải là môn chưa xoá của trung tâm này (GV-BR-03). Môn dạy chỉ là thông tin, không chặn gán giáo viên vào lớp môn khác |

Ô chọn môn của form đọc danh mục qua [`subjects.md`](subjects.md) §1 — module không có endpoint tra cứu môn riêng, nên người dùng form cần cả quyền `trung-tam.subjects.read`.

### Response 201

```json
{
  "success": true,
  "data": { "id": "0193a4d5-3e6f-7a20-8c33-5b7d9f1a2c03" },
  "error": null,
  "traceId": "9e3b7d1f5a2c4e86b0d4f8a2c6e1b3d7"
}
```

Kèm header `Location: /api/v1/trung-tam/teachers/0193a4d5-3e6f-7a20-8c33-5b7d9f1a2c03`. `data` chỉ mang `id`; FE cần dòng đầy đủ thì gọi §2.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `TRUNGTAM.TEACHER.SUBJECT_NOT_FOUND` | `BusinessRule` | 422 | Ít nhất một `id` trong `subjectIds` không phải môn hiện có của trung tâm này — không có, đã xoá, hay của trung tâm khác. Không `messageParams`, không chỉ ra `id` nào. FE gặp mã này khi danh mục môn đổi sau lúc mở form: tải lại ô chọn môn |

Lỗi dữ liệu khác nằm trong `fieldErrors` của `CORE.VALIDATION.FAILED`:

| Khoá `fieldErrors` | `code` | `messageParams` | Khi nào |
| --- | --- | --- | --- |
| `FullName` | `CORE.VALIDATION.REQUIRED` | — | Vắng, `null`, rỗng hay chỉ có khoảng trắng |
| `FullName` | `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: `"200"` | Quá 200 ký tự |
| `Phone` · `Note` | `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: trần của trường, dạng chuỗi | Quá trần ở bảng Request |
| `SubjectIds` | `CORE.VALIDATION.MAX_ITEMS` | `MaxItems`: `"50"` | Quá 50 phần tử |
| `SubjectIds` | `CORE.VALIDATION.DUPLICATE_ITEMS` | — | Một `id` xuất hiện từ hai lần |

Độ dài đếm trên chuỗi gửi lên, **trước** khi cắt khoảng trắng.

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Một trong các ca ở bảng trên. Thân không đọc được — JSON hỏng, thân rỗng, một phần tử `subjectIds` không phải uuid hay là `null` — cũng ra mã này nhưng **không** kèm `fieldErrors` ([`../../quy-uoc/be-api-controller.md`](../../quy-uoc/be-api-controller.md) §2.4) |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.teachers.create` |

### Ghi chú

**BE chuẩn hoá chữ trước khi ghi.** Mọi trường chữ được cắt khoảng trắng hai đầu, khoảng trắng bên trong giữ nguyên — khác tên môn, tên lớp, nơi khoảng trắng liên tiếp được gộp; trường tuỳ chọn rỗng hay chỉ có khoảng trắng được ghi thành `null`. Cùng luật cho §4.

**Thứ tự kiểm:** thân sai → 400 trước; rồi môn không có → 422.

Thông báo spec ứng với mã: `CORE.VALIDATION.REQUIRED` ở `FullName` — CH-TB-04.

---

## 4. `PUT /api/v1/trung-tam/teachers/{id}`

**Status:** DRAFT
**Quyền:** `trung-tam.teachers.update`

Thay toàn bộ hồ sơ một giáo viên, kể cả trạng thái và tập môn dạy.

### Request

```json
{
  "fullName": "Trần Văn Bình",
  "phone": "0987654321",
  "status": "inactive",
  "note": "Nghỉ từ tháng 12",
  "subjectIds": ["0193a4d0-1c2b-7e40-8a11-6f2e3d4c5b01"],
  "version": "51342"
}
```

| Field | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `fullName` · `phone` · `note` | | Cùng ràng buộc với §3. Trường tuỳ chọn vắng hay `null` ghi `null` — thân là bản thay toàn bộ, không phải bản vá |
| `subjectIds` | ✘ | Cùng ràng buộc với §3. Là **tập mới đầy đủ**: môn không còn trong mảng bị gỡ, môn mới được thêm. Vắng hay `null` nghĩa là `[]` — gỡ **mọi** môn dạy |
| `status` | ✔ | `active` · `inactive`, so đúng chữ |
| `version` | ✔ | Token nhận từ `GET` gần nhất (§1, §2) |

### Response 200

```json
{ "success": true, "data": null, "error": null, "traceId": "b5d9f3a7c1e24068a4c6e8b0d2f1a3c5" }
```

`data` là `null`: FE gọi lại §2 để lấy `version` mới trước lần ghi kế tiếp.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `TRUNGTAM.TEACHER.NOT_FOUND` | `NotFound` | 404 | Không có giáo viên đó trong trung tâm này, hay đã xoá |
| `TRUNGTAM.TEACHER.SUBJECT_NOT_FOUND` | `BusinessRule` | 422 | Như §3 |

Lỗi dữ liệu trong `fieldErrors` của `CORE.VALIDATION.FAILED`: mọi dòng của bảng §3, thêm hai dòng:

| Khoá `fieldErrors` | `code` | `messageParams` | Khi nào |
| --- | --- | --- | --- |
| `Status` | `CORE.VALIDATION.REQUIRED` | — | Vắng, `null`, rỗng hay chỉ có khoảng trắng |
| `Status` | `CORE.VALIDATION.FORMAT` | — | Có chữ nhưng không phải một trong hai mã. Hai dòng loại trừ nhau: chuỗi chỉ có khoảng trắng chỉ ra `CORE.VALIDATION.REQUIRED`, nên `fieldErrors["Status"]` mang đúng một mã |

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Như §3, thêm hai dòng `Status` ở trên |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.teachers.update` |
| `CORE.CONCURRENCY.CONFLICT` | `version` vắng, không đọc được, hay lệch với giáo viên `{id}` trong database — người khác vừa ghi giáo viên này sau khi FE đọc. Không ghi gì |
| `CORE.ROUTE.NOT_FOUND` | `{id}` không phải uuid, như §2 |

### Ghi chú

**Thứ tự kiểm:** thân sai → 400; giáo viên không có → 404; `version` vắng hay không đọc được → 409; môn không có → 422; `version` lệch → 409, phát hiện lúc ghi. Hệ quả: một request mang `version` cũ **và** một môn đã bị xoá nhận 422, không 409.

**Chỉ đổi tập môn dạy vẫn so `version` và vẫn đổi `version`.** Repository đánh dấu dòng giáo viên là đã sửa ở mọi lượt PUT, nên câu `UPDATE` — và phép so token đi theo nó — luôn chạy, kể cả khi họ tên, số điện thoại, trạng thái, ghi chú giữ nguyên: `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Infrastructure/Teachers/EfTeacherRepository.cs`, chuỗi `entry.Property(t => t.UpdatedAt).IsModified = true;`. Chưa đo.

**Đổi sang `inactive` chỉ đổi trạng thái** (GV-BR-02): lớp giáo viên đang dạy giữ nguyên giáo viên đó.

---

## 5. `DELETE /api/v1/trung-tam/teachers/{id}`

**Status:** DRAFT
**Quyền:** `trung-tam.teachers.delete`

Xoá mềm một giáo viên, cùng các dòng môn dạy của giáo viên đó. Sau đó §1 không còn liệt kê, §2 trả 404, và giáo viên thôi được đếm ở `TeacherCount` của [`subjects.md`](subjects.md) §5.

### Request

Không có body. Không nhận `version`.

### Response 200

```json
{ "success": true, "data": null, "error": null, "traceId": "e7a1c5f9b3d24860a0c2e4f6b8d1a3c5" }
```

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `TRUNGTAM.TEACHER.NOT_FOUND` | `NotFound` | 404 | Không có giáo viên đó trong trung tâm này, hay đã xoá |
| `TRUNGTAM.TEACHER.IN_USE` | `BusinessRule` | 422 | Giáo viên đang được gán cho ít nhất một lớp chưa xoá — `teacherId` của lớp ở [`classes.md`](classes.md) §1 —, **kể cả** lớp đã có `endDate` (GV-BR-04). `messageParams`: `Name` — họ tên; `ClassCount` — tổng số lớp, dạng chuỗi; `ClassNames` — tối đa 5 tên lớp đầu theo thứ tự tên (collation `core.vi_vn`) rồi `id`, nối bằng `", "`, nên `ClassCount` có thể lớn hơn số tên |

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.teachers.delete` |
| `CORE.ROUTE.NOT_FOUND` | `{id}` không phải uuid, như §2 |

```json
{
  "code": "TRUNGTAM.TEACHER.IN_USE",
  "type": "BusinessRule",
  "message": "Giáo viên Trần Văn Bình đang phụ trách 2 lớp (Toán 9A, Lý 8B) nên không xoá được.",
  "messageParams": { "Name": "Trần Văn Bình", "ClassCount": "2", "ClassNames": "Toán 9A, Lý 8B" },
  "fieldErrors": null
}
```

### Ghi chú

**Không xoá được thì chuyển `inactive`.** Thông báo của `TRUNGTAM.TEACHER.IN_USE` là CH-TB-06, nêu lớp đang dùng (GV-AC-01.4) và gợi ý chuyển trạng thái *Đã nghỉ* qua §4. Câu hiển thị dựng từ `messageParams` của chính lỗi, không từ dữ liệu FE đang giữ ([`../../Design/Screens/40-trung-tam-danh-muc-goc.md`](../../Design/Screens/40-trung-tam-danh-muc-goc.md) K4).


---

## 6. `POST /api/v1/trung-tam/teachers/import/template`

**Status:** DRAFT
**Quyền:** `trung-tam.teachers.import` **và** `trung-tam.teachers.create` — đòi cả hai (CH-BR-15)

Tệp mẫu nhập giáo viên. Khuôn chung — thân `{ "presentation": { … } }`, response là tệp `.xlsx` một sheet đúng một dòng tiêu đề, không dòng ví dụ, mã lỗi chung: [`../exports.md`](../exports.md) §2.1. Mục này chỉ ghi phần riêng của giáo viên.

Tên tệp: `giao-vien-mau-nhap.xlsx`. Cột của tệp là đúng các cột §7, cùng thứ tự; tiêu đề là nhãn FE gửi ở `presentation.labels` (tiếng Việt, theo nhãn ô của form — Q-48), vắng nhãn thì khoá cột:

| Khoá cột | Nhãn gợi ý | Bắt buộc | Kiểu, ràng buộc |
| --- | --- | :---: | --- |
| `fullName` | Họ tên | ✔ | Như §3: tối đa 200 ký tự |
| `phone` | SĐT | ✘ | Tối đa 20 ký tự |
| `subjectNames` | Môn dạy | ✘ | **Tên** môn ngăn bằng dấu phẩy — **không** phải id như `subjectIds` của §3 (GV-BR-07). Ô trống = không môn. Tối đa 50 môn trong một ô |
| `note` | Ghi chú | ✘ | Tối đa 1000 ký tự |

Không có cột `status` (giáo viên nhập vào luôn `active`, GV-BR-02).

---

## 7. `POST /api/v1/trung-tam/teachers/import`

**Status:** DRAFT
**Quyền:** `trung-tam.teachers.import` **và** `trung-tam.teachers.create` — đòi cả hai (CH-BR-15). Nhập không bao giờ cho làm nhiều hơn thêm từng bản ghi

Nhập giáo viên từ tệp `.xlsx` hay CSV: kiểm tiêu đề, trần dòng, dung lượng **ngay trong request**, rồi các dòng chạy ở một việc nền — **dòng đúng được ghi, dòng lỗi vào tệp dòng lỗi**, không bước kiểm trước (Q-45). Request, `jobId`, kết quả việc (`totalRows`, `succeeded`, `failedCount`, `ignoredColumns`), tệp dòng lỗi, lỗi cả tệp (`CORE.IMPORT.COLUMNS_MISMATCH`, `CORE.IMPORT.TOO_MANY_ROWS`, `CORE.FILE.TOO_LARGE`, `CORE.VALIDATION.FAILED` trên `File`) và giới hạn (50.000 dòng, 20 MB — Q-49) theo [`../exports.md`](../exports.md) §2.2; mục này chỉ ghi phần riêng.

**Cột** — như bảng §6. **Khoá nhận diện trùng** (GV-BR-08, Q-46): `fullName` + `phone` — không phân biệt hoa/thường, bỏ khoảng trắng hai đầu, **có** phân biệt dấu; ô trống chỉ giống ô trống; chỉ so với giáo viên chưa xoá và với các dòng đã thêm trước đó trong cùng tệp. Dòng trùng không sửa giáo viên có sẵn, kể cả môn dạy.

**Chỉ thêm mới** ([`../exports.md`](../exports.md) §2.2, ghi chú): dòng trùng khoá ở trên là dòng lỗi `CORE.IMPORT.DUPLICATE_ROW` (CH-TB-16); giáo viên có sẵn không đổi. Luật trùng này chỉ áp cho đường nhập — form Thêm (§3) giữ luật cũ.

**Mỗi dòng áp đúng luật của §3** — cùng validator, cùng mã lỗi, cùng giá trị mặc định, cùng dấu vết ghi — ngày tạo, người tạo là người khởi tạo việc (CH-BR-11, CH-BR-17). Cột bị bỏ qua và nêu tên ở `ignoredColumns`: mọi cột lạ, gồm cột `Trạng thái` của tệp xuất.

**Cột `subjectNames` (GV-BR-07, Q-47).** Mỗi tên được tra trong các môn **chưa xoá** của trung tâm, so không phân biệt hoa/thường, bỏ khoảng trắng từng tên, **có** phân biệt dấu; tên rỗng giữa hai dấu phẩy bị bỏ; tên môn có dấu phẩy không nhập được qua tệp. Một tên sai làm **cả dòng** lỗi — giáo viên của dòng đó không được thêm. Ba lỗi riêng, vào cột *Lỗi* của tệp dòng lỗi, **không** có ở response HTTP; `messageParams.Names` là các tên đúng chữ người dùng gõ, nối bằng `, `:

| `code` | `type` | Khi nào |
| --- | --- | --- |
| `TRUNGTAM.TEACHER.IMPORT_SUBJECT_NOT_FOUND` | `BusinessRule` | Có tên không khớp môn nào (hay môn đã xoá) — GV-TB-01 |
| `TRUNGTAM.TEACHER.IMPORT_SUBJECT_AMBIGUOUS` | `BusinessRule` | Có tên khớp từ hai môn (môn được trùng tên — MH-BR-01); không tự chọn một môn — GV-TB-02 |
| `TRUNGTAM.TEACHER.IMPORT_SUBJECT_REPEATED` | `BusinessRule` | Một môn ghi hai lần trong ô, kể cả khác hoa/thường — GV-TB-03 |

Kiểm theo thứ tự: ghi lặp, rồi không có, rồi trùng tên; một dòng chỉ báo lỗi đầu tiên tìm thấy. Quá 50 môn trong ô: `CORE.VALIDATION.MAX_ITEMS` (`MaxItems`: `"50"`) ở cột `subjectNames`.

**Nhật ký:** một dòng `trung-tam.teacher.import` khi khởi tạo việc (loại nhập, số dòng, cỡ tệp, `jobId`; không tên tệp, không nội dung). Giáo viên được thêm **không** có dòng nhật ký riêng — form Thêm (§3) cũng không ghi nhật ký theo bản ghi, và nhập để lại đúng dấu vết như form (CH-BR-17).

Nhập giáo viên **không** đòi `trung-tam.subjects.read` (GV-AC-03.12, Q-50): môn được tra ở máy chủ theo tên. Lệnh của mỗi dòng là `ImportTeacherCommand` — cùng luật hồ sơ với §3, tập môn đổi từ tên sang id ở handler — chứ không phải `CreateTeacherCommand`, vì cột tra cứu của khung nhập chỉ báo được một lỗi cố định, không mang tên môn của dòng.

Nghiệp vụ: [`../../../spec/trung-tam-day-them/giao-vien/business-rules.md`](../../../spec/trung-tam-day-them/giao-vien/business-rules.md) GV-US-03, GV-BR-06…GV-BR-08; luật chung CH-US-03, CH-BR-09…CH-BR-17 ở [`../../../spec/trung-tam-day-them/README.md`](../../../spec/trung-tam-day-them/README.md).
