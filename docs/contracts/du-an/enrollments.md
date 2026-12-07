---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Ghi danh (module `trung-tam`)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (đọc mã 2026-11-21, khối M8, M9; `ReceivableCount` của §5 đọc lại ở khối M10; §3, §4 đọc lại 2026-11-22 sau các luật người dùng chốt 21/11/2026 — GD-BR-02, 03, 07, 08, 09). Mọi card giữ `Status: DRAFT`: chưa endpoint nào được gọi thử ([`../README.md`](../README.md) §3).
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Sáu action khớp route §1–§6: `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Endpoints/Controllers/EnrollmentsController.cs`, chuỗi `private const string EnrollmentsRoute = TrungTamRoutes.V1 + "/enrollments";` — action `GetList`, `GetById`, `Create`, `Update`, `Delete`, `GetStudentOptions`. Build sạch theo bàn giao — kiến trúc sư không build lại | Người dùng áp các script của `database/scripts/modules/trung-tam/` theo thứ tự — `0009` có khoá ngoại tới bảng của `0002`, `0006`; §5 đọc bảng điểm danh của `0010` và bảng khoản phải thu của `0011` —, gọi thử thật, thay ví dụ bằng response thật, rồi mới lật `Status:` |
> | Thân request, response, bảng lỗi viết từ mã: DTO `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Application/Enrollments/EnrollmentDto.cs`, chuỗi `public sealed record EnrollmentDto(`; độ dài, allowlist, luật khoảng ngày `EnrollmentRules.cs` cùng thư mục, chuỗi `internal static Error? CheckPlacement(` — `messageParams` của `START_DATE_OVERLAP`: chuỗi `("OtherStartDate", `, `reportDuplicateOpen: false` ở `UpdateEnrollmentCommandHandler.cs` cùng thư mục; luật ô `EnrollmentFieldRules.cs` cùng thư mục, chuỗi `.WithErrorCode(EnrollmentDomainErrors.EndDateBeforeStart.Code);`; mã lỗi `EnrollmentErrors.cs` cùng thư mục, chuỗi `"TRUNGTAM.ENROLLMENT.START_DATE_OVERLAP"` và `"TRUNGTAM.ENROLLMENT.SESSIONS_OUT_OF_RANGE"`; §4 mở lại đòi học sinh `studying` — `UpdateEnrollmentCommandHandler.cs` cùng thư mục, chuỗi `if (!enrollment.IsOpen && command.EndDate is null)`; §4 đếm buổi đã điểm danh nằm ngoài khoảng ngày — `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Infrastructure/Enrollments/EfEnrollmentRepository.cs`, chuỗi `public Task<int> CountAttendedSessionsOutsideAsync(`; §4 luôn chạy câu `UPDATE` — cùng tệp, chuỗi `entry.Property(e => e.UpdatedAt).IsModified = true;`; §5 đếm điểm danh và khoản phải thu thật — `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Infrastructure/Enrollments/EfEnrollmentRepository.cs`, chuỗi `var attendanceCount = await db.Attendances.AsNoTracking().CountAsync(a => a.EnrollmentId == enrollmentId, ct);` và `var receivableCount = await db.Receivables.AsNoTracking().CountAsync(r => r.EnrollmentId == enrollmentId, ct);`. Tìm không dấu, thứ tự theo `core.vi_vn`, 409 khi lệch `version`, ca đua: **chưa đo** — module chưa có test tích hợp (ADR-0167 quyết định 8) | Gọi thử thật trên database đã áp script; test tích hợp của module khi chỗ đặt fixture được quyết |
>
> Nghiệp vụ: [`../../../spec/trung-tam-day-them/ghi-danh/business-rules.md`](../../../spec/trung-tam-day-them/ghi-danh/business-rules.md). Quyết định module, route, chỗ đặt card, ràng buộc không trường nào tên trơn `class`: [ADR-0167](../../adr/0167-module-trung-tam-mot-khoa-ba-cach-viet-schema-trung-tam-bang-class-giu-ten-khoa-quyen-trong-migration-dau-fe-goi-http-go-module-vi-du-chua-cho-ngan-hang.md) quyết định 3, 6. Envelope, khuôn card, tham số danh sách, bảo mật chung: [`../README.md`](../README.md).

---

## 1. `GET /api/v1/trung-tam/enrollments`

**Status:** DRAFT
**Quyền:** `trung-tam.enrollments.read`

Danh sách ghi danh của trung tâm hiện hành, phân trang theo khuôn chung ([`../README.md`](../README.md) §8), mỗi dòng kèm tên học sinh và tên lớp. Ghi danh đã huỷ (§5) không có trong danh sách.

### Request — query string

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `page` · `pageSize` · `sortBy` · `sortDescending` | | Theo quy ước chung, [`../README.md`](../README.md) §8 |
| `sortBy` allowlist | `startDate` (tăng dần) | `startDate`, `studentName`, `className`. So đúng chữ: `StartDate` là 400. `studentName`, `className` sắp theo collation `core.vi_vn`. Tiêu chí phụ: `startDate` → `studentName` rồi `id`; `studentName`, `className` → `startDate` rồi `id`. Tiêu chí phụ luôn tăng dần, kể cả khi `sortDescending=true` |
| `searchText` | — | Khớp một phần trên `studentName` **hoặc** `className`, không phân biệt hoa thường và dấu — `toan` khớp mọi ghi danh của lớp `Toán 9A`. `%` và `_` khớp đúng ký tự đó. Cắt khoảng trắng hai đầu; chỉ có khoảng trắng thì không lọc. Tối đa 200 ký tự, đếm trước khi cắt |
| `classId` | — | Uuid một lớp: chỉ ghi danh của lớp đó — danh sách học sinh của lớp. Lớp không có thì `items: []`, không 404 |
| `studentId` | — | Uuid một học sinh: chỉ ghi danh của học sinh đó — lịch sử lớp của học sinh. Cùng luật với `classId` |

Không có bộ lọc theo `status` hay theo ngày hiệu lực (spec §1 *Ghi danh hiệu lực vào ngày D*).

### Response 200

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "0193a4f2-2d4e-7a10-8b62-4e6f8a0c2d01",
        "studentId": "0193a4c2-5e1f-7b20-9c41-3d8e2f6a7b10",
        "studentName": "Nguyễn Văn An",
        "classId": "0193a4e1-7b2c-7d40-9a51-1c3e5f7a9b02",
        "className": "Toán 9A",
        "startDate": "2026-09-15",
        "endDate": null,
        "note": null,
        "status": "open",
        "createdAt": "2026-11-21T10:05:12+00:00",
        "version": "55104"
      }
    ],
    "page": 1,
    "pageSize": 20,
    "totalCount": 1
  },
  "error": null,
  "traceId": "6a0e4c8b2d1f4a95b7c9e1d3f5a7b9c2"
}
```

Ví dụ là phác thảo, chưa phải response thật.

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | string (uuid) | |
| `studentId` | string (uuid) | Học sinh ở [`students.md`](students.md), luôn có |
| `studentName` | string | Họ tên **hiện tại** của học sinh |
| `classId` | string (uuid) | Lớp ở [`classes.md`](classes.md), luôn có |
| `className` | string | Tên lớp **hiện tại** |
| `startDate` | string | Ngày vào, ngày thuần `YYYY-MM-DD`, luôn có |
| `endDate` | string \| null | Ngày ra; `null` = ghi danh mở |
| `note` | string \| null | Ghi chú |
| `status` | string | `open` · `closed`, suy từ `endDate`: `null` là `open`, có giá trị là `closed` — **kể cả** ngày ra ở tương lai. Không phải *hiệu lực hôm nay*; FE cần hiệu lực thì tính từ `startDate`, `endDate` |
| `createdAt` | string \| null | Thời điểm tạo, ISO 8601 kèm độ lệch múi giờ |
| `version` | string | Token đồng thời, **luôn** có mặt; FE gửi lại nguyên chuỗi ở §4 — [`../../wiki-core/be/06-concurrency-control.md`](../../wiki-core/be/06-concurrency-control.md) §6.3 |

Ghi danh của học sinh hay lớp đã xoá không có trong danh sách — câu truy vấn nối với hai bảng đó qua bộ lọc xoá mềm. HS-BR-03, LH-BR-08 chặn xoá học sinh, lớp có ghi danh, nên ca này chỉ xảy ra khi hai luật đó bị vượt.

### Lỗi

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | `page < 1`, `pageSize` ngoài `1..200`, `sortBy` ngoài allowlist — mã `CORE.VALIDATION.FORMAT`; `searchText` quá 200 ký tự — mã `CORE.VALIDATION.MAX_LENGTH`, `messageParams.MaxLength`. `fieldErrors` mang khoá `Page` / `PageSize` / `SortBy` / `SearchText`. Tham số sai kiểu (`page=abc`, `classId=abc`) cũng ra `CORE.VALIDATION.FORMAT` dưới khoá của tham số |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.enrollments.read` |

---

## 2. `GET /api/v1/trung-tam/enrollments/{id}`

**Status:** DRAFT
**Quyền:** `trung-tam.enrollments.read`

Một ghi danh của trung tâm hiện hành — nạp hộp Ghi ngày ra / Sửa.

### Request

Không có tham số ngoài `{id}` trên đường dẫn.

### Response 200

`data` là **một phần tử `items` của §1, cùng shape** — cùng một DTO cho danh sách và chi tiết.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `TRUNGTAM.ENROLLMENT.NOT_FOUND` | `NotFound` | 404 | Không có ghi danh đó trong trung tâm này — kể cả khi `{id}` là ghi danh của trung tâm khác, hay đã huỷ |

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.enrollments.read` |
| `CORE.ROUTE.NOT_FOUND` | `{id}` không phải uuid — route mang ràng buộc `{id:guid}`, nên không tới handler. Bug của FE, không hiển thị như *không tìm thấy ghi danh* |

---

## 3. `POST /api/v1/trung-tam/enrollments`

**Status:** DRAFT
**Quyền:** `trung-tam.enrollments.create`

Xếp một học sinh vào một lớp (GD-US-01). Đổi lớp không có endpoint riêng: ghi ngày ra cho ghi danh cũ ở §4, rồi ghi danh mới ở đây (GD-BR-05).

### Request

```json
{
  "studentId": "0193a4c2-5e1f-7b20-9c41-3d8e2f6a7b10",
  "classId": "0193a4e1-7b2c-7d40-9a51-1c3e5f7a9b02",
  "startDate": "2026-09-15",
  "endDate": null,
  "note": null
}
```

| Field | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `studentId` | ✔ | `id` một học sinh chưa xoá, đang `studying`, của trung tâm này (GD-BR-03). Uuid rỗng `00000000-…` tính là vắng |
| `classId` | ✔ | `id` một lớp chưa xoá của trung tâm này. Uuid rỗng tính là vắng. Lớp đã có `endDate`, hay `startDate` ngoài thời gian chạy của lớp, **không** bị chặn (Q-31) |
| `startDate` | ✔ | Ngày vào, `YYYY-MM-DD` |
| `endDate` | ✘ | Ngày ra, `YYYY-MM-DD`, không trước `startDate`; bằng `startDate` thì hợp lệ. Vắng hay `null` — ghi danh mở |
| `note` | ✘ | Tối đa 500 ký tự |

Không có giới hạn sĩ số (GD-BR-04): lớp đông bao nhiêu cũng ghi danh được, không cảnh báo. Ô chọn học sinh của form đọc qua §6; ô chọn lớp đọc qua [`classes.md`](classes.md) §1 — người dùng form cần cả quyền `trung-tam.classes.read`.

### Response 201

```json
{
  "success": true,
  "data": { "id": "0193a4f2-2d4e-7a10-8b62-4e6f8a0c2d01" },
  "error": null,
  "traceId": "0b4d8f2a6c1e4b37a9d1f3b5c7e9a2d4"
}
```

Kèm header `Location: /api/v1/trung-tam/enrollments/0193a4f2-2d4e-7a10-8b62-4e6f8a0c2d01`. `data` chỉ mang `id`; FE cần dòng đầy đủ thì gọi §2.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `TRUNGTAM.ENROLLMENT.STUDENT_NOT_FOUND` | `BusinessRule` | 422 | `studentId` không phải học sinh hiện có của trung tâm này — không có, đã xoá, hay của trung tâm khác. Không `messageParams`. FE tải lại ô chọn học sinh |
| `TRUNGTAM.ENROLLMENT.STUDENT_NOT_STUDYING` | `BusinessRule` | 422 | Học sinh đang `on_hold` hay `left` (GD-BR-03, GD-AC-01.8). `messageParams`: `Name` — họ tên. Lỗi gốc, **không** nằm trong `fieldErrors`: FE gắn vào ô Học sinh theo mã |
| `TRUNGTAM.ENROLLMENT.CLASS_NOT_FOUND` | `BusinessRule` | 422 | `classId` không phải lớp hiện có của trung tâm này. Không `messageParams` |
| `TRUNGTAM.ENROLLMENT.DUPLICATE_OPEN` | `Conflict` | 409 | `endDate` vắng và học sinh còn một ghi danh mở chưa huỷ ở lớp này (GD-BR-02, GD-AC-01.4) — kể cả khi ghi danh mở kia vừa được một lượt đồng thời ghi (Ghi chú *Ca đua*). Không `messageParams`. Lỗi gốc: FE gắn vào ô Lớp theo mã |
| `TRUNGTAM.ENROLLMENT.START_DATE_OVERLAP` | `BusinessRule` | 422 | Khoảng ngày của ghi danh mới chồng một ghi danh chưa huỷ khác của cùng học sinh ở cùng lớp, **kể cả chạm đầu mút** — ngày vào bằng ngày ra của lần trước (GD-BR-02, GD-AC-01.12, GD-AC-01.13) — phép so ở Ghi chú. `messageParams`: `OtherStartDate`, `OtherEndDate` — ngày vào, ngày ra của ghi danh kia, `YYYY-MM-DD`; `OtherEndDate` là chuỗi rỗng `""` khi ghi danh kia đang mở; cả hai **luôn** có mặt. Lỗi gốc: FE gắn vào ô Ngày vào theo mã |

Lỗi dữ liệu khác nằm trong `fieldErrors` của `CORE.VALIDATION.FAILED`. Mỗi khoá mang đúng một mã:

| Khoá `fieldErrors` | `code` | `messageParams` | Khi nào |
| --- | --- | --- | --- |
| `StudentId` | `CORE.VALIDATION.REQUIRED` | — | Vắng, `null` hay uuid rỗng |
| `ClassId` | `CORE.VALIDATION.REQUIRED` | — | Vắng, `null` hay uuid rỗng |
| `StartDate` | `CORE.VALIDATION.REQUIRED` | — | Vắng hay `null` |
| `EndDate` | `TRUNGTAM.ENROLLMENT.END_DATE_BEFORE_START` | — | Trước `startDate`. Không kiểm khi `startDate` vắng |
| `Note` | `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: `"500"` | Quá 500 ký tự, đếm trên chuỗi gửi lên, **trước** khi cắt khoảng trắng |

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Một trong các ca ở bảng trên. Thân không đọc được — JSON hỏng, thân rỗng, `studentId` hay `classId` không phải uuid, `startDate` hay `endDate` không đúng khuôn `YYYY-MM-DD` — cũng ra mã này nhưng **không** kèm `fieldErrors` ([`../../quy-uoc/be-api-controller.md`](../../quy-uoc/be-api-controller.md) §2.4) |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.enrollments.create` |

### Ghi chú

**Thứ tự kiểm:** thân sai → 400; học sinh không có → 422 `STUDENT_NOT_FOUND`; học sinh không `studying` → 422 `STUDENT_NOT_STUDYING`; lớp không có → 422 `CLASS_NOT_FOUND`; trùng ghi danh mở → 409; chồng khoảng ngày → 422. Học sinh và lớp cùng sai thì chỉ nhận mã của học sinh.

**Phép so khoảng ngày.** Mỗi ghi danh là khoảng `[startDate, endDate]` tính **cả hai đầu mút**, ghi danh mở có điểm cuối vô hạn. Hai khoảng chồng nhau khi mỗi khoảng bắt đầu **không sau** điểm cuối của khoảng kia — nên chạm đầu mút là chồng: ngày vào phải **sau hẳn** ngày ra của lần trước, bằng nhau là `START_DATE_OVERLAP` (GD-BR-02, GD-AC-01.13; người dùng chốt 21/11/2026 — để một học sinh không ra hai dòng trong cùng một buổi điểm danh). Đối xứng: ngày ra của ghi danh đứng trước phải trước hẳn ngày vào của ghi danh sau. Ghi danh mới mở mà đã có ghi danh mở khác ra `DUPLICATE_OPEN`; mọi ca chồng còn lại ra `START_DATE_OVERLAP` — kể cả khi chỗ sai là `endDate` của ghi danh mới (một ghi danh đóng phủ lên ngày vào của ghi danh mở đến sau), mã vẫn trỏ ô Ngày vào. Ghi danh đã huỷ không tính (GD-AC-01.14).

**`START_DATE_OVERLAP` nêu ghi danh kia.** GD-TB-04 cần *nêu ngày ra (hoặc ngày vào) của ghi danh kia*; lỗi mang `OtherStartDate`, `OtherEndDate` để FE dựng vế đó. Giá trị là ngày thuần `YYYY-MM-DD`, chưa định dạng — FE đổi sang `dd/MM/yyyy`. Chồng nhiều ghi danh thì lỗi nêu ghi danh có ngày vào **sớm nhất** trong số đó. FE chọn nêu ngày nào: ghi danh kia đứng trước (`OtherEndDate` khác rỗng và không sau ngày vào đang nhập) thì nêu ngày ra, ngược lại nêu ngày vào.

```json
{
  "code": "TRUNGTAM.ENROLLMENT.START_DATE_OVERLAP",
  "type": "BusinessRule",
  "message": "Ngày vào phải sau hẳn ngày ra của lần ghi danh trước ở lớp này.",
  "messageParams": { "OtherStartDate": "2026-09-15", "OtherEndDate": "2026-12-31" },
  "fieldErrors": null
}
```

`message` là câu mặc định, không chèn hai ngày; câu GD-TB-04 đầy đủ do FE dựng từ `messageParams`.

**Ca đua — theo mã, chưa đo.** Hai lượt cùng ghi danh mở cho cùng học sinh, cùng lớp chạy đồng thời đều qua phép kiểm *ghi danh mở đã có*; index `ux_enrollment_tenant_student_class_active` chặn lượt sau. Repository lưu sớm trong transaction nên lượt thua nhận đúng 409 `DUPLICATE_OPEN` như khi tự thấy ghi danh mở lúc đọc, không còn 500 — chỉ bắt đúng index đó, vi phạm khác vẫn là 500 `CORE.SYSTEM.UNEXPECTED`. Lượt thua không ghi gì. Hai ghi danh **đóng** chồng khoảng ngày chạy đồng thời thì cả hai được ghi — database không có ràng buộc cho ca này (spec §5).

Thông báo spec ứng với mã: thành công — CH-TB-01; `CORE.VALIDATION.REQUIRED` ở ô bắt buộc — CH-TB-04; `DUPLICATE_OPEN` — GD-TB-01; `END_DATE_BEFORE_START` — GD-TB-02; `STUDENT_NOT_STUDYING` — GD-TB-03; `START_DATE_OVERLAP` — GD-TB-04.

---

## 4. `PUT /api/v1/trung-tam/enrollments/{id}`

**Status:** DRAFT
**Quyền:** `trung-tam.enrollments.update`

Ghi ngày ra, sửa ngày vào, ghi chú của một ghi danh. Học sinh và lớp **không** đổi được (GD-BR-05).

### Request

```json
{
  "startDate": "2026-09-15",
  "endDate": "2026-12-31",
  "note": "Chuyển sang lớp Toán 9B",
  "version": "55104"
}
```

| Field | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `startDate` · `note` | | Cùng ràng buộc với §3. `note` vắng hay `null` ghi `null` — thân là bản thay toàn bộ, không phải bản vá |
| `endDate` | ✘ | Cùng ràng buộc với §3. Vắng hay `null` **mở lại** ghi danh |
| `version` | ✔ | Token nhận từ `GET` gần nhất (§1, §2) |

Thân không có `studentId`, `classId`: gửi kèm thì hai trường đó bị bỏ qua, không lỗi.

### Response 200

```json
{ "success": true, "data": null, "error": null, "traceId": "d2f6b0a4c8e14f59b1d3f5a7c9e2b4d6" }
```

`data` là `null`: FE gọi lại §2 để lấy `version` mới trước lần ghi kế tiếp.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `TRUNGTAM.ENROLLMENT.NOT_FOUND` | `NotFound` | 404 | Không có ghi danh đó trong trung tâm này, hay đã huỷ |
| `TRUNGTAM.ENROLLMENT.STUDENT_NOT_FOUND` | `BusinessRule` | 422 | Mở lại — ghi danh đang có `endDate`, request gửi `endDate` vắng hay `null` — mà học sinh của ghi danh không còn đọc được (đã xoá). Không `messageParams` |
| `TRUNGTAM.ENROLLMENT.STUDENT_NOT_STUDYING` | `BusinessRule` | 422 | Mở lại mà học sinh đang `on_hold` hay `left` (GD-BR-03, GD-AC-01.15). `messageParams`: `Name` — họ tên. Lỗi gốc như §3 |
| `TRUNGTAM.ENROLLMENT.START_DATE_OVERLAP` | `BusinessRule` | 422 | Như §3 — cùng `messageParams` `OtherStartDate`, `OtherEndDate` —, so với mọi ghi danh chưa huỷ khác của cùng học sinh ở cùng lớp, trừ chính ghi danh đang sửa — kể cả chạm đầu mút (GD-BR-08, GD-AC-01.20). Gồm ca **mở lại** khi cùng lớp đã có ghi danh mở khác (GD-AC-01.19; ghi chú dưới). Lỗi gốc: FE gắn vào ô ngày vừa sửa — mở lại hay dời `endDate` thì ô Ngày ra, sửa `startDate` thì ô Ngày vào; sửa cả hai ngày cùng lúc, spec không nói ô nào, FE tự chọn |
| `TRUNGTAM.ENROLLMENT.SESSIONS_OUT_OF_RANGE` | `BusinessRule` | 422 | `startDate` hay `endDate` khác bản đang lưu, và khoảng ngày mới bỏ ra ngoài ít nhất một buổi **đã điểm danh** của chính ghi danh này — buổi có ngày trước `startDate` mới, hay sau `endDate` mới khi có (GD-BR-07, GD-AC-01.16, GD-AC-01.17). `messageParams`: `SessionCount` — số buổi bị bỏ ra ngoài, dạng chuỗi, luôn ≥ `"1"`. Lỗi gốc, **không** nằm trong `fieldErrors`: FE gắn vào ô ngày vừa sửa theo mã. Không ghi gì |

Lỗi dữ liệu trong `fieldErrors` của `CORE.VALIDATION.FAILED`: ba dòng `StartDate`, `EndDate`, `Note` của bảng §3.

```json
{
  "code": "TRUNGTAM.ENROLLMENT.SESSIONS_OUT_OF_RANGE",
  "type": "BusinessRule",
  "message": "Có 1 buổi đã điểm danh của ghi danh này nằm ngoài khoảng ngày mới nên không đổi được.",
  "messageParams": { "SessionCount": "1" },
  "fieldErrors": null
}
```

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Như §3, trừ `StudentId`, `ClassId` |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.enrollments.update` |
| `CORE.CONCURRENCY.CONFLICT` | `version` vắng, không đọc được, hay lệch với ghi danh `{id}` trong database — người khác vừa ghi ghi danh này sau khi FE đọc, kể cả lượt đóng ghi danh từ [`students.md`](students.md) §4; kể cả khi thân trùng hệt bản đang lưu; **hay** lượt này mở lại ghi danh mà một lượt đồng thời vừa mở lại / ghi danh mở cho cùng (học sinh, lớp) — lượt thua nhận mã này, không `START_DATE_OVERLAP` (Ghi chú *Mở lại bị đua*). Không ghi gì |
| `CORE.ROUTE.NOT_FOUND` | `{id}` không phải uuid, như §2 |

### Ghi chú

**Thứ tự kiểm:** thân sai → 400; ghi danh không có → 404; `version` vắng hay không đọc được → 409 `CORE.CONCURRENCY.CONFLICT`; mở lại mà học sinh không có → 422 `STUDENT_NOT_FOUND`; mở lại mà học sinh không `studying` → 422 `STUDENT_NOT_STUDYING`; chồng khoảng ngày, kể cả mở lại khi đã có ghi danh mở khác → 422 `START_DATE_OVERLAP`; buổi đã điểm danh ra ngoài khoảng ngày → 422 `SESSIONS_OUT_OF_RANGE`; `version` lệch → 409 `CORE.CONCURRENCY.CONFLICT`, phát hiện lúc ghi. Hệ quả: một request mang `version` cũ **và** vướng một luật nghiệp vụ nhận 422 hay 409 của luật đó, không nhận `CORE.CONCURRENCY.CONFLICT`.

**§4 không trả `DUPLICATE_OPEN`.** Mã đó chỉ của §3 — ghi danh mới. Ở §4, mọi ca ghi danh khác chồng khoảng ngày mới, kể cả ghi danh mở, ra `START_DATE_OVERLAP`.

**Mở lại đòi học sinh `studying`** (GD-BR-03, người dùng chốt 21/11/2026) — cùng mã, cùng `messageParams` với §3. *Mở lại* là ghi danh đang có `endDate` mà request gửi `endDate` vắng hay `null`. Ghi danh đang mở nhận `endDate` vắng — chỉ sửa ngày vào, ghi chú — không phải mở lại, nên không kiểm trạng thái học sinh.

**Mở lại khi đã có ghi danh mở sau nó ra `START_DATE_OVERLAP`, khớp spec.** Ca GD-AC-01.19 — ghi danh cũ đã đóng, ghi danh sau cùng lớp đang mở, xoá ngày ra của ghi danh cũ — nhận 422 `START_DATE_OVERLAP` (GD-TB-04) ở ô Ngày ra, `messageParams` nêu ngày vào của ghi danh sau (`OtherStartDate`, `OtherEndDate` rỗng). Ghi danh sau đã đóng cũng ra `START_DATE_OVERLAP`.

**Sửa ngày không được bỏ rơi buổi đã điểm danh** (GD-BR-07, người dùng chốt 21/11/2026). Phép đếm chỉ chạy khi `startDate` hay `endDate` khác bản đang lưu; xoá `endDate` không bỏ buổi nào ra ngoài. Buổi và dòng điểm danh đã xoá không tính. Cùng phép đếm áp khi đóng ghi danh từ [`students.md`](students.md) §4.

**Sửa ngày không đổi khoản phải thu đã tạo** (GD-BR-09): không chặn, khoản giữ nguyên số tiền, trạng thái — kể cả khoản của tháng nay đã nằm ngoài khoảng ngày mới.

**Thân trùng hệt bản đang lưu, `version` lệch → 409.** Repository đánh dấu dòng ghi danh là đã sửa ở mọi lượt PUT, nên câu `UPDATE` — và phép so token đi theo nó — luôn chạy; lượt ghi cũng luôn đổi `version`. Neo ở bảng đầu tệp. Theo mã, chưa đo.

**Mở lại bị đua — 409 `CORE.CONCURRENCY.CONFLICT`, theo mã, chưa đo.** Hai lượt cùng mở lại ghi danh của một cặp (học sinh, lớp), hay mở lại trong khi một lượt khác vừa ghi danh mở mới cho cặp đó, chạy đồng thời đều qua phép kiểm chồng khoảng ngày; index `ux_enrollment_tenant_student_class_active` chặn lượt sau. Repository lưu sớm ca mở lại trong transaction nên lượt thua nhận 409 `CORE.CONCURRENCY.CONFLICT`, **không** `START_DATE_OVERLAP`: dựng `OtherStartDate`, `OtherEndDate` phải đọc database sau lượt hỏng. FE xử lý như mọi 409 đồng thời — tải lại §2 rồi thử lại; lần thử sau sẽ thấy ghi danh mở kia và nhận `START_DATE_OVERLAP` có tham số. Lượt thua không ghi gì. Vi phạm index khác vẫn là 500.

Thông báo spec ứng với mã: `STUDENT_NOT_STUDYING` — GD-TB-03; `START_DATE_OVERLAP` — GD-TB-04; `SESSIONS_OUT_OF_RANGE` — GD-TB-05; các mã còn lại như §3, trừ `DUPLICATE_OPEN` không có ở §4.

---

## 5. `DELETE /api/v1/trung-tam/enrollments/{id}`

**Status:** DRAFT
**Quyền:** `trung-tam.enrollments.delete`

Huỷ một ghi danh nhầm (xoá mềm). Sau đó §1 không còn liệt kê, §2 trả 404; ghi danh thôi được đếm ở `TRUNGTAM.STUDENT.IN_USE` ([`students.md`](students.md) §5), `TRUNGTAM.CLASS.IN_USE` ([`classes.md`](classes.md) §5), và thôi chặn ghi danh lại học sinh đó vào lớp đó (GD-AC-01.14).

### Request

Không có body. Không nhận `version`.

### Response 200

```json
{ "success": true, "data": null, "error": null, "traceId": "a8c2e6f0b4d14a73c5e7a9b1d3f6c8e0" }
```

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `TRUNGTAM.ENROLLMENT.NOT_FOUND` | `NotFound` | 404 | Không có ghi danh đó trong trung tâm này, hay đã huỷ |
| `TRUNGTAM.ENROLLMENT.IN_USE` | `BusinessRule` | 422 | Ghi danh đã có điểm danh hoặc khoản phải thu (GD-BR-06, GD-AC-01.10). `messageParams`: `StudentName` — họ tên học sinh; `ClassName` — tên lớp; `AttendanceCount` — số dòng điểm danh của ghi danh, ở mọi buổi ([`attendance.md`](attendance.md)); `ReceivableCount` — số khoản phải thu chưa xoá của ghi danh, ở mọi tháng ([`receivables.md`](receivables.md)); khoản đã xoá ([`receivables.md`](receivables.md) §8) không đếm. Hai số là chuỗi và **luôn** có mặt, kể cả `"0"` |

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.enrollments.delete` |
| `CORE.ROUTE.NOT_FOUND` | `{id}` không phải uuid, như §2 |

```json
{
  "code": "TRUNGTAM.ENROLLMENT.IN_USE",
  "type": "BusinessRule",
  "message": "Ghi danh của Nguyễn Văn An ở lớp Toán 9A đã có 8 lượt điểm danh, 0 khoản phải thu nên không xoá được.",
  "messageParams": { "StudentName": "Nguyễn Văn An", "ClassName": "Toán 9A", "AttendanceCount": "8", "ReceivableCount": "0" },
  "fieldErrors": null
}
```

### Ghi chú

**Không huỷ được thì ghi ngày ra.** Thông báo của `TRUNGTAM.ENROLLMENT.IN_USE` là CH-TB-06, gợi ý ghi `endDate` qua §4. Câu hiển thị dựng từ `messageParams` của chính lỗi, không từ dữ liệu FE đang giữ.

**Huỷ được cả ghi danh mở lẫn ghi danh đã đóng** — chỉ điểm danh và khoản phải thu chặn.

---

## 6. `GET /api/v1/trung-tam/enrollments/student-options`

**Status:** DRAFT
**Quyền:** `trung-tam.enrollments.create`

Nguồn ô chọn Học sinh của hộp Ghi danh (§3): học sinh `studying`, chưa xoá, khớp họ tên.

### Request — query string

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `searchText` | — | Khớp một phần trên họ tên, không phân biệt hoa thường và dấu. `%` và `_` khớp đúng ký tự đó. Cắt khoảng trắng hai đầu; chỉ có khoảng trắng thì không lọc. Tối đa 200 ký tự, đếm trước khi cắt |
| `limit` | `20` | Số dòng tối đa, `1..50` |

### Response 200

```json
{
  "success": true,
  "data": [
    { "id": "0193a4c2-5e1f-7b20-9c41-3d8e2f6a7b10", "fullName": "Nguyễn Văn An", "birthDate": "2015-03-12", "schoolClass": "6A2" }
  ],
  "error": null,
  "traceId": "4e8a2c6f0b1d4c58a2e4f6b8d0c1e3a5"
}
```

Ví dụ là phác thảo, chưa phải response thật.

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `data` | array | **Không** phân trang, không `totalCount`: tối đa `limit` dòng đầu theo `fullName` (collation `core.vi_vn`) rồi `id`. FE không biết còn bao nhiêu dòng khớp nữa — người dùng gõ thêm để thu hẹp |
| `id` | string (uuid) | `id` học sinh, gửi ở `studentId` của §3 |
| `fullName` | string | Họ tên |
| `birthDate` | string \| null | Ngày thuần `YYYY-MM-DD` — cùng `schoolClass` để phân biệt hai học sinh trùng họ tên |
| `schoolClass` | string \| null | Lớp phổ thông |

### Lỗi

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | `searchText` quá 200 ký tự — mã `CORE.VALIDATION.MAX_LENGTH`, `messageParams.MaxLength`; `limit` ngoài `1..50` — mã `CORE.VALIDATION.FORMAT`. `fieldErrors` mang khoá `SearchText` / `Limit`. Tham số sai kiểu (`limit=abc`) cũng ra `CORE.VALIDATION.FORMAT` dưới khoá của tham số |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.enrollments.create` |

### Ghi chú

**Quyền là quyền Ghi danh, không phải quyền xem học sinh.** Tài khoản có `trung-tam.enrollments.create` mà không có `trung-tam.students.read` vẫn dùng được ô chọn này. Tài khoản chỉ có `trung-tam.enrollments.read` nhận 403 — đúng với GD-AC-01.11, người đó không có nút Ghi danh.

**Đường tĩnh, không đụng §2.** `student-options` không phải uuid nên không khớp `{id:guid}` của §2.

**Danh sách là ảnh chụp lúc đọc.** Học sinh chuyển sang `on_hold` hay `left` sau khi FE đọc vẫn nằm trong ô chọn; §3 trả `STUDENT_NOT_STUDYING` cho học sinh đó.
