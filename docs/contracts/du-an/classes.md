---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Lớp học (module `trung-tam`)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (đọc mã 2026-11-21, khối M6, M7; đọc lại sau khối M8). Mọi card giữ `Status: DRAFT`: chưa endpoint nào được gọi thử ([`../README.md`](../README.md) §3).
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Chín action khớp route §1–§9: `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Endpoints/Controllers/ClassesController.cs`, chuỗi `private const string ClassesRoute = TrungTamRoutes.V1 + "/classes";` — action `GetList`, `GetById`, `Create`, `Update`, `Delete`, `GetFees`, `GetEffectiveFee`, `SetFee`, `Export`. Build sạch theo bàn giao — kiến trúc sư không build lại | Người dùng áp các script của `database/scripts/modules/trung-tam/` theo thứ tự — `0006` có khoá ngoại tới bảng của `0003`, `0005`; `0007` tới bảng của `0006`; §5 đọc bảng ghi danh của `0009` —, gọi thử thật, thay ví dụ bằng response thật, rồi mới lật `Status:` |
> | Thân request, response, bảng lỗi viết từ mã: DTO `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Application/Classes/ClassDto.cs`, chuỗi `public sealed record ClassDto(`; độ dài, trần `ClassRules.cs` cùng thư mục, chuỗi `public const int MaxSchedules = 50;`; luật ô `ClassFieldRules.cs` cùng thư mục, chuỗi `Fail(context, prefix + ".StartTime", ClassDomainErrors.ScheduleDuplicate.Code);`; mã lỗi `ClassErrors.cs` cùng thư mục, chuỗi `"TRUNGTAM.CLASS.TEACHER_INACTIVE"`; §5 đếm ghi danh thật — `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Infrastructure/Classes/EfClassRepository.cs`, chuỗi `db.Enrollments.AsNoTracking().CountAsync(e => e.ClassId == classId, ct);`. Tìm không dấu, thứ tự theo `core.vi_vn`, 409 khi lệch `version`, số lượt ghi danh của §5: **chưa đo** — module chưa có test tích hợp (ADR-0167 quyết định 8) | Gọi thử thật trên database đã áp script; test tích hợp của module khi chỗ đặt fixture được quyết |
> | §9 xuất danh sách lớp (đọc mã 2026-11-22): action `Export` cùng controller, chuỗi `public async Task<IActionResult> Export([FromQuery] ExportClassesCommand command, CancellationToken ct)`; bảng cột xuất `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Application/Classes/ExportClassesCommand.cs`, chuỗi `internal static class ClassExport`; chữ của tệp `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Application/Exports/ViExportText.cs`, chuỗi `public static string DayOfWeek(int dayOfWeek)`. Nội dung tệp **chưa đo** | Gọi thử thật, mở tệp CSV và `.xlsx` |
>
> Nghiệp vụ: [`../../../spec/trung-tam-day-them/lop-hoc/business-rules.md`](../../../spec/trung-tam-day-them/lop-hoc/business-rules.md). Lớp không có phòng (spec README §8, Q-16). Quyết định module, route, chỗ đặt card, ràng buộc không trường nào tên trơn `class`: [ADR-0167](../../adr/0167-module-trung-tam-mot-khoa-ba-cach-viet-schema-trung-tam-bang-class-giu-ten-khoa-quyen-trong-migration-dau-fe-goi-http-go-module-vi-du-chua-cho-ngan-hang.md) quyết định 3, 6. Envelope, khuôn card, tham số danh sách, bảo mật chung: [`../README.md`](../README.md).

---

## 1. `GET /api/v1/trung-tam/classes`

**Status:** DRAFT
**Quyền:** `trung-tam.classes.read`

Danh sách lớp của trung tâm hiện hành, phân trang theo khuôn chung ([`../README.md`](../README.md) §8), mỗi lớp kèm môn, giáo viên, lịch học. Lớp đã xoá không có trong danh sách. Không kèm học phí — §6, §7.

### Request — query string

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `page` · `pageSize` · `sortBy` · `sortDescending` | | Theo quy ước chung, [`../README.md`](../README.md) §8 |
| `sortBy` allowlist | `name` (tăng dần) | `name`, `startDate`. So đúng chữ: `Name` là 400. `name` sắp theo collation `core.vi_vn`, tiêu chí phụ `id`. `startDate` lấy `name` tăng dần rồi `id` làm tiêu chí phụ — kể cả khi `sortDescending=true` |
| `searchText` | — | Khớp một phần trên `name` — **không** tìm trong tên môn, tên giáo viên, `note` —, không phân biệt hoa thường và dấu: `toan 9a` khớp `Toán 9A` (LH-AC-01.8). `%` và `_` khớp đúng ký tự đó. Cắt khoảng trắng hai đầu; chỉ có khoảng trắng thì không lọc. Tối đa 200 ký tự, đếm trước khi cắt |

Không có bộ lọc nào khác — không lọc theo môn, giáo viên hay trạng thái chạy của lớp.

### Response 200

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "0193a4e1-7b2c-7d40-9a51-1c3e5f7a9b02",
        "name": "Toán 9A",
        "subjectId": "0193a4d0-1c2b-7e40-8a11-6f2e3d4c5b01",
        "subjectName": "Toán",
        "teacherId": "0193a4d5-3e6f-7a20-8c33-5b7d9f1a2c03",
        "teacherName": "Trần Văn Bình",
        "teacherStatus": "active",
        "startDate": "2026-09-01",
        "endDate": null,
        "note": null,
        "schedules": [
          { "dayOfWeek": 2, "startTime": "18:00", "endTime": "19:30" },
          { "dayOfWeek": 4, "startTime": "18:00", "endTime": "19:30" }
        ],
        "createdAt": "2026-11-21T09:02:41+00:00",
        "version": "53817"
      }
    ],
    "page": 1,
    "pageSize": 20,
    "totalCount": 1
  },
  "error": null,
  "traceId": "5d9b3f7a1c2e4b60a8d4f2b6c0e9a1d3"
}
```

Ví dụ là phác thảo, chưa phải response thật.

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | string (uuid) | |
| `name` | string | Tên lớp, luôn có. Không duy nhất |
| `subjectId` | string (uuid) | Môn ở [`subjects.md`](subjects.md), luôn có |
| `subjectName` | string | Tên môn **hiện tại**. Chuỗi rỗng nếu môn đã bị xoá — luật MH-BR-03 chặn xoá môn có lớp, nên ca này chỉ xảy ra khi luật đó bị vượt |
| `teacherId` | string (uuid) \| null | Giáo viên ở [`teachers.md`](teachers.md); `null` khi lớp chưa có giáo viên |
| `teacherName` | string \| null | Họ tên **hiện tại**. `null` khi `teacherId` là `null`, hay khi giáo viên đã bị xoá dù `teacherId` còn giá trị — ca sau bị luật GV-BR-04 chặn |
| `teacherStatus` | string \| null | `active` · `inactive`, cùng điều kiện `null` với `teacherName`. Form Sửa dùng nó để giữ giáo viên đã nghỉ trong ô chọn (LH-AC-01.9) |
| `startDate` | string | Ngày thuần `YYYY-MM-DD`, luôn có |
| `endDate` | string \| null | Ngày thuần; `null` = chưa biết |
| `note` | string \| null | Ghi chú |
| `schedules` | array | Lịch học, **luôn** có mặt — chưa xếp lịch thì `[]`, không `null`. Mỗi phần tử `{ dayOfWeek, startTime, endTime }`: `dayOfWeek` số `1` (Thứ hai) … `7` (Chủ nhật); `startTime`, `endTime` chuỗi `HH:mm` 24 giờ, không giây. Sắp theo `dayOfWeek` rồi `startTime`. Phần tử không có `id` |
| `createdAt` | string \| null | Thời điểm tạo, ISO 8601 kèm độ lệch múi giờ |
| `version` | string | Token đồng thời, **luôn** có mặt; FE gửi lại nguyên chuỗi ở §4 — [`../../wiki-core/be/06-concurrency-control.md`](../../wiki-core/be/06-concurrency-control.md) §6.3 |

Trường tuỳ chọn không có giá trị luôn là `null`, không bao giờ là chuỗi rỗng — §3 Ghi chú.

### Lỗi

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | `page < 1`, `pageSize` ngoài `1..200`, `sortBy` ngoài allowlist — mã `CORE.VALIDATION.FORMAT`; `searchText` quá 200 ký tự — mã `CORE.VALIDATION.MAX_LENGTH`, `messageParams.MaxLength`. `fieldErrors` mang khoá `Page` / `PageSize` / `SortBy` / `SearchText`. Tham số sai kiểu (`page=abc`) cũng ra `CORE.VALIDATION.FORMAT` dưới khoá của tham số |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.classes.read` |

---

## 2. `GET /api/v1/trung-tam/classes/{id}`

**Status:** DRAFT
**Quyền:** `trung-tam.classes.read`

Một lớp của trung tâm hiện hành — nạp form Sửa và trang chi tiết.

### Request

Không có tham số ngoài `{id}` trên đường dẫn.

### Response 200

`data` là **một phần tử `items` của §1, cùng shape** — cùng một DTO cho danh sách và chi tiết.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `TRUNGTAM.CLASS.NOT_FOUND` | `NotFound` | 404 | Không có lớp đó trong trung tâm này — kể cả khi `{id}` là lớp của trung tâm khác, hay đã xoá |

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.classes.read` |
| `CORE.ROUTE.NOT_FOUND` | `{id}` không phải uuid — route mang ràng buộc `{id:guid}`, nên không tới handler. Bug của FE, không hiển thị như *không tìm thấy lớp* |

---

## 3. `POST /api/v1/trung-tam/classes`

**Status:** DRAFT
**Quyền:** `trung-tam.classes.create` **và** `trung-tam.classes.set-fee` — hai `[RequirePermission]` trên cùng action, đòi cả hai

Thêm một lớp kèm lịch học và mức học phí ban đầu. Học phí ban đầu là một lần đặt mức, nên endpoint đòi thêm quyền đặt học phí (LH-BR-07).

### Request

```json
{
  "name": "Toán 9A",
  "subjectId": "0193a4d0-1c2b-7e40-8a11-6f2e3d4c5b01",
  "teacherId": "0193a4d5-3e6f-7a20-8c33-5b7d9f1a2c03",
  "startDate": "2026-09-01",
  "endDate": null,
  "note": null,
  "schedules": [
    { "dayOfWeek": 2, "startTime": "18:00", "endTime": "19:30" },
    { "dayOfWeek": 4, "startTime": "18:00", "endTime": "19:30" }
  ],
  "initialFee": 800000
}
```

| Field | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `name` | ✔ | Tối đa 200 ký tự. **Không** duy nhất: hai lớp trùng tên là hợp lệ (LH-BR-01) |
| `subjectId` | ✔ | `id` một môn chưa xoá của trung tâm này. Uuid rỗng `00000000-…` tính là vắng |
| `teacherId` | ✘ | `id` một giáo viên chưa xoá, đang `active`, của trung tâm này. Vắng hay `null` — lớp chưa có giáo viên. Không kiểm trùng lịch giáo viên giữa các lớp (LH-BR-03) |
| `startDate` | ✔ | `YYYY-MM-DD` |
| `endDate` | ✘ | `YYYY-MM-DD`, không trước `startDate`; bằng `startDate` thì hợp lệ |
| `note` | ✘ | Tối đa 1000 ký tự |
| `schedules` | ✘ | Vắng, `null` hay `[]` — lớp chưa xếp lịch (LH-BR-02). Tối đa 50 dòng. Mỗi dòng: `dayOfWeek` số `1`…`7`; `startTime`, `endTime` chuỗi đúng khuôn `HH:mm` 24 giờ, không giây — FE gửi đủ hai chữ số (`09:00`); `endTime` sau `startTime`. Hai dòng không trùng **cả** `dayOfWeek` lẫn `startTime` — `Thứ ba 18:00` và `Thứ ba 19:30` cùng lớp là hợp lệ (LH-AC-01.11) |
| `initialFee` | ✔ | Đồng, số JSON nguyên, không âm, tối đa `999999999999999999` (trần cột `numeric(18,0)`). `800000` và `800000.0` hợp lệ, `800000.5` không. `0` hợp lệ (CH-BR-01). Ghi thành mức áp từ **ngày đầu tháng** của `startDate` — `startDate` `2026-09-15` cho mức từ `2026-09-01` |

Ô chọn môn và ô chọn giáo viên của form đọc danh mục qua [`subjects.md`](subjects.md) §1 và [`teachers.md`](teachers.md) §1 với `status=active` — module không có endpoint tra cứu riêng, nên người dùng form cần cả quyền `trung-tam.subjects.read`, `trung-tam.teachers.read`.

### Response 201

```json
{
  "success": true,
  "data": { "id": "0193a4e1-7b2c-7d40-9a51-1c3e5f7a9b02" },
  "error": null,
  "traceId": "8a2c6e0b4d1f4a97b3e5c9d1f7a2b4c6"
}
```

Kèm header `Location: /api/v1/trung-tam/classes/0193a4e1-7b2c-7d40-9a51-1c3e5f7a9b02`. `data` chỉ mang `id`; FE cần dòng đầy đủ thì gọi §2.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `TRUNGTAM.CLASS.SUBJECT_NOT_FOUND` | `BusinessRule` | 422 | `subjectId` không phải môn hiện có của trung tâm này — không có, đã xoá, hay của trung tâm khác. Không `messageParams`. FE gặp mã này khi danh mục môn đổi sau lúc mở form: tải lại ô chọn môn |
| `TRUNGTAM.CLASS.TEACHER_NOT_FOUND` | `BusinessRule` | 422 | `teacherId` có giá trị nhưng không phải giáo viên hiện có của trung tâm này — kể cả uuid rỗng. Không `messageParams` |
| `TRUNGTAM.CLASS.TEACHER_INACTIVE` | `BusinessRule` | 422 | Giáo viên `inactive` (GV-BR-02, LH-AC-01.9). Không `messageParams` |

Lỗi dữ liệu khác nằm trong `fieldErrors` của `CORE.VALIDATION.FAILED`. Mỗi khoá mang đúng một mã:

| Khoá `fieldErrors` | `code` | `messageParams` | Khi nào |
| --- | --- | --- | --- |
| `Name` | `CORE.VALIDATION.REQUIRED` | — | Vắng, `null`, rỗng hay chỉ có khoảng trắng |
| `Name` | `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: `"200"` | Quá 200 ký tự |
| `SubjectId` | `CORE.VALIDATION.REQUIRED` | — | Vắng, `null` hay uuid rỗng |
| `StartDate` | `CORE.VALIDATION.REQUIRED` | — | Vắng hay `null` |
| `EndDate` | `TRUNGTAM.CLASS.END_DATE_BEFORE_START` | — | Trước `startDate` |
| `Note` | `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: `"1000"` | Quá 1000 ký tự |
| `Schedules` | `CORE.VALIDATION.MAX_ITEMS` | `MaxItems`: `"50"` | Quá 50 dòng |
| `Schedules[i]` | `CORE.VALIDATION.REQUIRED` | — | Dòng thứ `i` là `null` |
| `Schedules[i].DayOfWeek` | `CORE.VALIDATION.REQUIRED` | — | Vắng hay `null` |
| `Schedules[i].DayOfWeek` | `CORE.VALIDATION.FORMAT` | — | Ngoài `1..7` |
| `Schedules[i].StartTime` · `Schedules[i].EndTime` | `CORE.VALIDATION.REQUIRED` | — | Vắng, `null`, rỗng hay chỉ có khoảng trắng |
| `Schedules[i].StartTime` · `Schedules[i].EndTime` | `CORE.VALIDATION.FORMAT` | — | Không đúng khuôn `HH:mm` |
| `Schedules[i].EndTime` | `TRUNGTAM.CLASS.SCHEDULE_TIME_ORDER` | — | Không sau `startTime` của cùng dòng |
| `Schedules[i].StartTime` | `TRUNGTAM.CLASS.SCHEDULE_DUPLICATE` | — | Cùng `dayOfWeek` và `startTime` với một dòng **đứng trước** nó — dòng đầu của cặp trùng không mang lỗi |
| `InitialFee` | `CORE.VALIDATION.REQUIRED` | — | Vắng hay `null` |
| `InitialFee` | `CORE.VALIDATION.FORMAT` | — | Âm, có phần lẻ, hay quá trần |

`i` là chỉ số đếm từ `0` trong mảng gửi lên: `fieldErrors["Schedules[1].EndTime"]`. Độ dài đếm trên chuỗi gửi lên, **trước** khi cắt khoảng trắng.

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Một trong các ca ở bảng trên. Thân không đọc được — JSON hỏng, thân rỗng, `subjectId` hay `teacherId` không phải uuid, `startDate` hay `endDate` không đúng khuôn `YYYY-MM-DD`, `initialFee` hay `dayOfWeek` không đọc được thành số — cũng ra mã này nhưng **không** kèm `fieldErrors` ([`../../quy-uoc/be-api-controller.md`](../../quy-uoc/be-api-controller.md) §2.4) |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu `trung-tam.classes.create`, **hay** thiếu `trung-tam.classes.set-fee` (LH-AC-01.12) |

### Ghi chú

**Thiếu `set-fee` là 403, không phải lỗi form.** Nút Thêm hiện theo quyền `create` (LH-BR-07); tài khoản có `create` mà thiếu `set-fee` bấm Lưu thì nhận `CORE.AUTH.FORBIDDEN`, không lớp nào được tạo. FE không phân biệt được hai ca thiếu quyền qua mã.

**BE chuẩn hoá chữ trước khi ghi.** `name`: cắt khoảng trắng hai đầu, gộp mọi đoạn khoảng trắng liên tiếp thành một dấu cách — `"  Toán   9A "` lưu thành `Toán 9A`. `note`: cắt khoảng trắng hai đầu, khoảng trắng bên trong giữ nguyên; rỗng hay chỉ có khoảng trắng thì ghi `null`. Cùng luật cho §4.

**Thứ tự kiểm:** thân sai → 400; môn không có → 422 `SUBJECT_NOT_FOUND`; giáo viên không có hay đã nghỉ → 422. Môn và giáo viên cùng sai thì chỉ nhận mã của môn.

Thông báo spec ứng với mã: thành công — CH-TB-01; `CORE.VALIDATION.REQUIRED` ở ô bắt buộc — CH-TB-04; `END_DATE_BEFORE_START` — LH-TB-01; `SCHEDULE_TIME_ORDER` — LH-TB-02; `SCHEDULE_DUPLICATE` — LH-TB-03; `CORE.VALIDATION.FORMAT` ở `InitialFee` — CH-TB-07.

---

## 4. `PUT /api/v1/trung-tam/classes/{id}`

**Status:** DRAFT
**Quyền:** `trung-tam.classes.update`

Thay toàn bộ thông tin và lịch học của một lớp. **Không** đụng học phí — đặt mức là §8, quyền riêng (LH-BR-07).

### Request

```json
{
  "name": "Toán 9A1",
  "subjectId": "0193a4d0-1c2b-7e40-8a11-6f2e3d4c5b01",
  "teacherId": "0193a4d5-3e6f-7a20-8c33-5b7d9f1a2c03",
  "startDate": "2026-09-01",
  "endDate": "2027-05-31",
  "note": "Chuyển sang tối thứ ba, thứ sáu",
  "schedules": [
    { "dayOfWeek": 2, "startTime": "18:00", "endTime": "19:30" },
    { "dayOfWeek": 5, "startTime": "18:00", "endTime": "19:30" }
  ],
  "version": "53817"
}
```

| Field | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `name` · `subjectId` · `startDate` · `endDate` · `note` | | Cùng ràng buộc với §3. Trường tuỳ chọn vắng hay `null` ghi `null` — thân là bản thay toàn bộ, không phải bản vá |
| `teacherId` | ✘ | Như §3, trừ một điều: **giữ nguyên** giáo viên đang gán là hợp lệ kể cả khi giáo viên đó đã `inactive`; chỉ **đổi sang** một giáo viên `inactive` mới bị chặn (LH-AC-01.9). Vắng hay `null` gỡ giáo viên khỏi lớp |
| `schedules` | ✘ | Cùng ràng buộc với §3. Là **tập mới đầy đủ**. Vắng, `null` hay `[]` nghĩa là gỡ **mọi** dòng lịch |
| `version` | ✔ | Token nhận từ `GET` gần nhất (§1, §2) |

Thân không có học phí: gửi kèm `initialFee` thì trường đó bị bỏ qua, không lỗi.

### Response 200

```json
{ "success": true, "data": null, "error": null, "traceId": "c3e7a1d5f9b24c68a0e2d4f6b8a1c3e5" }
```

`data` là `null`: FE gọi lại §2 để lấy `version` mới trước lần ghi kế tiếp.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `TRUNGTAM.CLASS.NOT_FOUND` | `NotFound` | 404 | Không có lớp đó trong trung tâm này, hay đã xoá |
| `TRUNGTAM.CLASS.SUBJECT_NOT_FOUND` | `BusinessRule` | 422 | Như §3 — chỉ kiểm khi `subjectId` khác môn đang lưu |
| `TRUNGTAM.CLASS.TEACHER_NOT_FOUND` | `BusinessRule` | 422 | Như §3 — chỉ kiểm khi `teacherId` có giá trị và khác giáo viên đang lưu |
| `TRUNGTAM.CLASS.TEACHER_INACTIVE` | `BusinessRule` | 422 | Như §3 — cùng điều kiện với dòng trên |

Lỗi dữ liệu trong `fieldErrors` của `CORE.VALIDATION.FAILED`: mọi dòng của bảng §3 trừ hai dòng `InitialFee`.

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Như §3, trừ `InitialFee` |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.classes.update` |
| `CORE.CONCURRENCY.CONFLICT` | `version` vắng, không đọc được, hay lệch với lớp `{id}` trong database — người khác vừa ghi lớp này sau khi FE đọc. Không ghi gì |
| `CORE.ROUTE.NOT_FOUND` | `{id}` không phải uuid, như §2 |

### Ghi chú

**Thứ tự kiểm:** thân sai → 400; lớp không có → 404; `version` vắng hay không đọc được → 409; môn, giáo viên sai → 422; `version` lệch → 409, phát hiện lúc ghi. Hệ quả: một request mang `version` cũ **và** đổi sang một môn đã bị xoá nhận 422, không 409.

**Chỉ đổi lịch học vẫn so `version` và vẫn đổi `version`.** Repository đánh dấu dòng lớp là đã sửa ở mọi lượt PUT, nên câu `UPDATE` — và phép so token đi theo nó — luôn chạy: `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Infrastructure/Classes/EfClassRepository.cs`, chuỗi `entry.Property(c => c.UpdatedAt).IsModified = true;`. Chưa đo.

**Dòng lịch giữ khoá thì giữ dòng.** Khoá của một dòng là cặp `dayOfWeek` + `startTime`: dòng có trong cả tập cũ lẫn tập mới được giữ, `endTime` đổi thì cập nhật; dòng không còn trong tập mới bị gỡ; dòng mới được thêm. Trên dây không có `id` dòng lịch, FE chỉ gửi tập mới.

**Đổi `startDate` không dời mức học phí ban đầu.** Mức ban đầu nằm ở tháng của `startDate` lúc tạo lớp (§3) và giữ nguyên ở đó. Dời `startDate` về sau thì các tháng giữa ngày cũ và ngày mới vẫn có mức; dời về trước thì các tháng mới thêm vào đầu lớp **chưa có mức** — §7 trả `amount: null` cho chúng tới khi kế toán đặt mức qua §8. Spec chưa nói ca này.

---

## 5. `DELETE /api/v1/trung-tam/classes/{id}`

**Status:** DRAFT
**Quyền:** `trung-tam.classes.delete`

Xoá mềm một lớp, cùng mọi dòng lịch và mọi mức học phí của lớp đó. Sau đó §1 không còn liệt kê, §2 trả 404, và lớp thôi được đếm ở `ClassCount` của [`subjects.md`](subjects.md) §5, [`teachers.md`](teachers.md) §5.

### Request

Không có body. Không nhận `version`.

### Response 200

```json
{ "success": true, "data": null, "error": null, "traceId": "f1b5d9a3c7e24086b2d4f6a8c0e2b4d6" }
```

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `TRUNGTAM.CLASS.NOT_FOUND` | `NotFound` | 404 | Không có lớp đó trong trung tâm này, hay đã xoá |
| `TRUNGTAM.CLASS.IN_USE` | `BusinessRule` | 422 | Lớp đã có ít nhất một lượt ghi danh chưa huỷ ([`enrollments.md`](enrollments.md)), kể cả lượt đã có ngày ra (LH-BR-08). Ghi danh nhầm đã huỷ ([`enrollments.md`](enrollments.md) §5) không tính. `messageParams`: `Name` — tên lớp; `EnrollmentCount` — số lượt ghi danh, dạng chuỗi |

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.classes.delete` |
| `CORE.ROUTE.NOT_FOUND` | `{id}` không phải uuid, như §2 |

```json
{
  "code": "TRUNGTAM.CLASS.IN_USE",
  "type": "BusinessRule",
  "message": "Lớp Toán 9A đã có 12 lượt ghi danh nên không xoá được.",
  "messageParams": { "Name": "Toán 9A", "EnrollmentCount": "12" },
  "fieldErrors": null
}
```

### Ghi chú

**Không xoá được thì đặt ngày kết thúc.** Thông báo của `TRUNGTAM.CLASS.IN_USE` là CH-TB-06, gợi ý đặt `endDate` qua §4. Câu hiển thị dựng từ `messageParams` của chính lỗi, không từ dữ liệu FE đang giữ. Lớp chỉ có ghi danh nhầm thì huỷ chúng ([`enrollments.md`](enrollments.md) §5) rồi xoá lại.

---

## 6. `GET /api/v1/trung-tam/classes/{id}/fees`

**Status:** DRAFT
**Quyền:** `trung-tam.classes.read`

Các mức học phí **đã đặt** của một lớp (LH-US-02) — mỗi mức áp từ tháng của nó cho tới mức kế tiếp. Xem mức chỉ cần quyền xem lớp (LH-AC-02.6).

### Request

Không có tham số ngoài `{id}` trên đường dẫn.

### Response 200

```json
{
  "success": true,
  "data": [
    { "feeMonth": "2026-09-01", "amount": 800000 },
    { "feeMonth": "2027-01-01", "amount": 900000 }
  ],
  "error": null,
  "traceId": "2e6a0c4b8d1f4e73a5c7e9b1d3f5a7c9"
}
```

Ví dụ là phác thảo, chưa phải response thật.

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `data` | array | **Không** phân trang. Sắp theo `feeMonth` tăng dần. Lớp tạo qua §3 luôn có ít nhất mức ban đầu, và không endpoint nào gỡ một mức |
| `feeMonth` | string | Ngày đầu tháng `YYYY-MM-01` — mức áp từ tháng này |
| `amount` | number | Đồng, số nguyên, không âm |

Đây là các dòng đã nhập, không phải mức của từng tháng: tháng không có dòng kế thừa dòng gần nhất trước nó — mức của một tháng cụ thể đọc ở §7.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `TRUNGTAM.CLASS.NOT_FOUND` | `NotFound` | 404 | Không có lớp đó trong trung tâm này, hay đã xoá |

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.classes.read` |
| `CORE.ROUTE.NOT_FOUND` | `{id}` không phải uuid, như §2 |

---

## 7. `GET /api/v1/trung-tam/classes/{id}/fees/effective`

**Status:** DRAFT
**Quyền:** `trung-tam.classes.read`

Mức học phí **hiệu lực** của lớp trong một tháng, sau khi kế thừa (LH-BR-05): mức đã nhập ở tháng gần nhất không sau tháng hỏi.

### Request — query string

| Tham số | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `month` | ✔ | Ngày đầu tháng, `YYYY-MM-01`: `?month=2026-10-01`. Ngày khác `01` là lỗi, không tự làm tròn về đầu tháng |

### Response 200

```json
{
  "success": true,
  "data": { "month": "2026-10-01", "amount": 800000, "effectiveFrom": "2026-09-01" },
  "error": null,
  "traceId": "7b1d5f9a3c2e4068b4d6f8a0c2e4a6b8"
}
```

Ví dụ là phác thảo, chưa phải response thật.

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `month` | string | Tháng hỏi, `YYYY-MM-01` |
| `amount` | number \| null | Mức áp cho tháng đó. `null` = **chưa có mức** (LH-AC-02.5) |
| `effectiveFrom` | string \| null | Tháng của dòng đang áp: bằng `month` khi tháng đó có mức riêng, trước `month` khi kế thừa. `null` cùng lúc với `amount` |

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `TRUNGTAM.CLASS.NOT_FOUND` | `NotFound` | 404 | Không có lớp đó trong trung tâm này, hay đã xoá |

Lỗi tham số trong `fieldErrors` của `CORE.VALIDATION.FAILED`:

| Khoá `fieldErrors` | `code` | `messageParams` | Khi nào |
| --- | --- | --- | --- |
| `Month` | `CORE.VALIDATION.REQUIRED` | — | Vắng |
| `Month` | `CORE.VALIDATION.FORMAT` | — | Không phải ngày đầu tháng. Không đọc được thành ngày (`month=abc`) cũng ra mã này dưới khoá `Month` |

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Hai dòng `Month` ở trên |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.classes.read` |
| `CORE.ROUTE.NOT_FOUND` | `{id}` không phải uuid, như §2 |

### Ghi chú

**Thứ tự kiểm:** `month` sai → 400, trước khi biết lớp có hay không; rồi lớp không có → 404.

**"Chưa có mức" theo dòng đã nhập, không theo `startDate`.** BE không đọc `startDate` khi suy ra mức: tháng nào trước dòng sớm nhất thì chưa có mức. Hai ca làm kết quả khác câu chữ của LH-BR-05 *"tháng trước tháng bắt đầu của lớp thì chưa có mức"*: đổi `startDate` sau khi tạo (§4 Ghi chú), và đặt mức cho một tháng trước tháng bắt đầu (§8 Ghi chú).

Menu Học phí dùng cùng quy tắc khi tạo khoản phải thu (HP-BR-02) — khoản chụp số tiền lúc tạo.

---

## 8. `PUT /api/v1/trung-tam/classes/{id}/fees`

**Status:** DRAFT
**Quyền:** `trung-tam.classes.set-fee`

Đặt mức học phí áp từ một tháng trở đi (LH-BR-06). Tháng đó đã có mức thì ghi đè mức đó; các tháng khác giữ nguyên.

### Request

```json
{ "feeMonth": "2027-01-01", "amount": 900000 }
```

| Field | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `feeMonth` | ✔ | Ngày đầu tháng, `YYYY-MM-01` |
| `amount` | ✔ | Như `initialFee` ở §3: đồng, số nguyên, không âm, tối đa `999999999999999999`; `0` hợp lệ |

Không có `version`.

### Response 200

```json
{ "success": true, "data": null, "error": null, "traceId": "d4f8b2a6c0e14d79b5e7a9c1d3f5b7a9" }
```

`data` là `null`: FE gọi lại §6, §7 để thấy mức mới.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `TRUNGTAM.CLASS.NOT_FOUND` | `NotFound` | 404 | Không có lớp đó trong trung tâm này, hay đã xoá |

Lỗi dữ liệu trong `fieldErrors` của `CORE.VALIDATION.FAILED`. Mỗi khoá mang đúng một mã:

| Khoá `fieldErrors` | `code` | `messageParams` | Khi nào |
| --- | --- | --- | --- |
| `FeeMonth` | `CORE.VALIDATION.REQUIRED` | — | Vắng hay `null` |
| `FeeMonth` | `CORE.VALIDATION.FORMAT` | — | Không phải ngày đầu tháng |
| `Amount` | `CORE.VALIDATION.REQUIRED` | — | Vắng hay `null` |
| `Amount` | `CORE.VALIDATION.FORMAT` | — | Âm, có phần lẻ, hay quá trần |

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Một trong các ca ở bảng trên. Thân không đọc được — JSON hỏng, thân rỗng, `feeMonth` không đúng khuôn `YYYY-MM-DD`, `amount` không đọc được thành số — cũng ra mã này nhưng **không** kèm `fieldErrors` |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.classes.set-fee` |
| `CORE.ROUTE.NOT_FOUND` | `{id}` không phải uuid, như §2 |

### Ghi chú

**Thứ tự kiểm:** thân sai → 400; lớp không có → 404.

**Không sửa ngược khoản phải thu đã tạo** (LH-BR-06, LH-AC-02.3): khoản chụp số tiền lúc tạo; chỉ khoản tạo sau lượt đặt mức mới lấy mức mới.

**Không so `version`, không đổi `version` của lớp.** Hai người cùng đặt mức cho một tháng đã có mức thì lượt sau đè lượt trước, không 409. Lượt đặt mức chỉ ghi dòng học phí, không ghi dòng lớp, nên `version` FE đang giữ cho §4 vẫn dùng được — theo mã, chưa đo. Hai lượt cùng đặt mức cho một tháng **chưa** có mức chạy đồng thời thì lượt sau vướng unique `ux_class_fee_tenant_class_month_active` và nhận 500 `CORE.SYSTEM.UNEXPECTED` — chưa đo; FE khoá nút Lưu trong lúc gửi.

**Đặt mức cho tháng trước tháng bắt đầu của lớp không bị chặn.** Spec không cấm; sau lượt đó, §7 trả mức này cho tháng đó và các tháng sau nó tới dòng kế tiếp — kể cả các tháng trước `startDate`.

Thông báo spec ứng với mã: `CORE.VALIDATION.FORMAT` ở `Amount` — CH-TB-07.

---

## 9. `GET /api/v1/trung-tam/classes/export`

**Status:** DRAFT
**Quyền:** `trung-tam.classes.export` — quyền riêng, không đi kèm `trung-tam.classes.read`

Xuất danh sách lớp theo **đúng bộ lọc đang xem** ra một tệp CSV hay `.xlsx` (LH-AC-01.13). Khuôn chung — header `X-XSRF-TOKEN` bắt buộc dù là `GET`, ba header của tệp, trần số dòng, nghĩa của dòng nhật ký: [`../exports.md`](../exports.md) §1; mục này chỉ ghi phần riêng của lớp.

### Request — query string

`sortBy`, `sortDescending`, `searchText`: cùng tên, cùng luật, cùng mặc định với §1. Không nhận `page`, `pageSize` — gửi kèm thì bị bỏ qua. Thêm `format` và `columns` theo [`../exports.md`](../exports.md) §1. **Không có `ids`**: màn không chọn dòng để xuất; `ids` gửi kèm bị bỏ qua, tệp vẫn theo bộ lọc.

**Allowlist cột xuất** — thứ tự dưới đây là thứ tự mặc định khi vắng `columns`:

| Khoá `columns` | Tiêu đề trong tệp | Giá trị |
| --- | --- | --- |
| `name` | Tên lớp | Như §1 |
| `subjectName` | Môn | Như §1 |
| `teacherName` | Giáo viên | Như §1; ô trống khi `null` |
| `schedule` | Lịch học | Các dòng `schedules` của §1 nối bằng `; `, mỗi dòng `<thứ> <startTime>-<endTime>` — thứ viết `T2` … `T7`, `CN`: `T2 18:00-19:30; T4 18:00-19:30`. Ô trống khi chưa xếp lịch |
| `startDate` | Ngày bắt đầu | `dd/MM/yyyy` |
| `endDate` | Ngày kết thúc | `dd/MM/yyyy`; ô trống khi `null` |

Không có cột giáo viên đã nghỉ, ghi chú, học phí.

### Response 200

Thân là chính tệp, tên `lop-hoc-<yyyyMMddTHHmmssZ>.csv` hay `.xlsx` — thời điểm xuất theo UTC. Nhánh lỗi là envelope.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `CORE.EXPORT.TOO_MANY_ROWS` | `BusinessRule` | 422 | Số lớp khớp bộ lọc vượt trần xuất. `messageParams`: `RowCount`, `MaxRows` — [`../exports.md`](../exports.md) §1 |

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Các ca của §1 trên `SortBy`, `SearchText`; `format` ngoài `csv` / `xlsx` — `fieldErrors["Format"]`, mã `CORE.VALIDATION.FORMAT`; `columns` có khoá ngoài allowlist trên hay khoá lặp — `fieldErrors["Columns"]`, mã `CORE.VALIDATION.FORMAT` |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` — kể cả khi mở bằng URL |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.classes.export` |

### Ghi chú

**Tệp bằng tiếng Việt, cả tiêu đề lẫn giá trị** — CH-BR-05, người dùng chốt 21/11/2026 (Q-40). Khoá `columns` trên dây vẫn là khoá kỹ thuật ở bảng trên; chỉ chữ trong tệp là tiếng Việt. Ngày định dạng cố định, không theo văn hoá của máy chủ.

**Nhật ký.** Mỗi lần xuất được cho phép để một dòng `trung-tam.class.export`, `targetType` `trung-tam.class`, `targetId` `export`; `afterValue` mang `format`, `sortBy` (đã áp mặc định), `sortDescending`, `searchText` như đã gửi, `columns` đã ghi theo thứ tự tệp, `rowCount`. Không dữ liệu của lớp nào. Màn Nhật ký hoạt động cần khoá dịch cho mã hành động và `targetType` này.
