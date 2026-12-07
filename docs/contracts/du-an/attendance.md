---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Điểm danh (module `trung-tam`)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (đọc mã 2026-11-21, khối M9). Mọi card giữ `Status: DRAFT`: chưa endpoint nào được gọi thử ([`../README.md`](../README.md) §3).
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Bốn action khớp route §1–§4: `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Endpoints/Controllers/AttendanceController.cs`, chuỗi `private const string AttendanceRoute = TrungTamRoutes.V1 + "/attendance";` — action `GetSheet`, `GetClassOptions`, `Create`, `Update`. Không có action xoá. Build sạch theo bàn giao — kiến trúc sư không build lại | Người dùng áp các script của `database/scripts/modules/trung-tam/` theo thứ tự — `0010` có khoá ngoại tới bảng của `0006`, `0009` —, gọi thử thật, thay ví dụ bằng response thật, rồi mới lật `Status:` |
> | Thân request, response, bảng lỗi viết từ mã: DTO `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Application/Attendances/AttendanceDto.cs`, chuỗi `public sealed record AttendanceSheetDto(`; luật ô `AttendanceFieldRules.cs` cùng thư mục, chuỗi `Fail(context, prefix + ".EnrollmentId", AttendanceDomainErrors.RowDuplicate.Code);`; độ dài, trần, luật danh sách học sinh `AttendanceRules.cs` cùng thư mục, chuỗi `internal static Error? CheckRoster(`; mã lỗi `AttendanceErrors.cs` cùng thư mục, chuỗi `"TRUNGTAM.ATTENDANCE.ROSTER_CHANGED"`; 409 khi buổi đã có `CreateAttendanceCommandHandler.cs` cùng thư mục, chuỗi `if (await attendance.SessionExistsAsync(classId, sessionDate, ct))`. Thứ tự theo `core.vi_vn`, 409 khi lệch `version`, ca đua: **chưa đo** — module chưa có test tích hợp (ADR-0167 quyết định 8) | Gọi thử thật trên database đã áp script; test tích hợp của module khi chỗ đặt fixture được quyết |
> | Giáo viên chỉ điểm danh lớp mình dạy (DD-BR-04, DD-AC-01.10, 📐) chưa có: §2 trả mọi lớp, §1, §3, §4 nhận mọi lớp của trung tâm | Card đổi khi giáo viên có đăng nhập (Q-01) |
>
> Nghiệp vụ: [`../../../spec/trung-tam-day-them/diem-danh/business-rules.md`](../../../spec/trung-tam-day-them/diem-danh/business-rules.md). Ghi danh hiệu lực vào một ngày: [`enrollments.md`](enrollments.md). Quyết định module, route, chỗ đặt card, ràng buộc không trường nào tên trơn `class`: [ADR-0167](../../adr/0167-module-trung-tam-mot-khoa-ba-cach-viet-schema-trung-tam-bang-class-giu-ten-khoa-quyen-trong-migration-dau-fe-goi-http-go-module-vi-du-chua-cho-ngan-hang.md) quyết định 3, 6. Envelope, khuôn card, bảo mật chung: [`../README.md`](../README.md).

Một **buổi** là một lần lớp học vào một ngày — mỗi lớp tối đa một buổi mỗi ngày (DD-BR-02). Màn mở buổi bằng §1 theo cặp (lớp, ngày): `sessionId` là `null` thì lưu bằng §3, có giá trị thì lưu bằng §4. Một lần lưu gửi **cả buổi**. Không endpoint nào xoá buổi hay dòng điểm danh.

---

## 1. `GET /api/v1/trung-tam/attendance`

**Status:** DRAFT
**Quyền:** `trung-tam.attendance.read`

Bảng điểm danh của một lớp vào một ngày: buổi đã lưu chưa, danh sách học sinh có ghi danh hiệu lực ngày đó, điểm danh đã lưu.

### Request — query string

| Tham số | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `classId` | ✔ | Uuid một lớp chưa xoá của trung tâm này. Uuid rỗng tính là vắng |
| `sessionDate` | ✔ | `YYYY-MM-DD`: `?classId=…&sessionDate=2026-09-16`. Không sau hôm nay — hôm nay tính theo giờ `+07:00` cố định; bằng hôm nay thì hợp lệ (DD-BR-03). Ngày ngoài lịch học của lớp vẫn mở được (DD-AC-01.7) |

### Response 200

```json
{
  "success": true,
  "data": {
    "classId": "0193a4e1-7b2c-7d40-9a51-1c3e5f7a9b02",
    "className": "Toán 9A",
    "sessionDate": "2026-09-16",
    "sessionId": "0193a5b0-4c1d-7e20-9a31-2b4d6f8a0c11",
    "version": "56230",
    "note": null,
    "rows": [
      {
        "enrollmentId": "0193a4f2-2d4e-7a10-8b62-4e6f8a0c2d01",
        "studentId": "0193a4c2-5e1f-7b20-9c41-3d8e2f6a7b10",
        "studentName": "Nguyễn Văn An",
        "birthDate": "2015-03-12",
        "status": "excused",
        "note": "Ốm"
      }
    ],
    "summary": { "total": 1, "present": 0, "excused": 1, "unexcused": 0, "unmarked": 0 }
  },
  "error": null,
  "traceId": "9c3e7a1b5d2f4e68a0c4e6b8d1f3a5c7"
}
```

Ví dụ là phác thảo, chưa phải response thật.

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `classId` · `sessionDate` | string | Như request |
| `className` | string | Tên lớp **hiện tại** |
| `sessionId` | string (uuid) \| null | `null` = lớp chưa có buổi ngày này — lưu bằng §3. Có giá trị — buổi đã lưu, sửa bằng §4 `/{sessionId}` |
| `version` | string \| null | Token đồng thời của buổi, gửi lại nguyên chuỗi ở §4 — [`../../wiki-core/be/06-concurrency-control.md`](../../wiki-core/be/06-concurrency-control.md) §6.3. `null` cùng lúc với `sessionId` |
| `note` | string \| null | Ghi chú của buổi; `null` khi buổi chưa lưu |
| `rows` | array | Học sinh chưa xoá có ghi danh **hiệu lực** vào `sessionDate` — ngày vào không sau ngày đó, và chưa có ngày ra hay ngày ra không trước ngày đó (DD-BR-02, DD-AC-01.1, DD-AC-01.6). **Không** phân trang. Sắp theo `studentName` (collation `core.vi_vn`) rồi `enrollmentId`. Lớp không có ai hiệu lực ngày đó thì `[]` (DD-AC-01.8) |
| `rows[].enrollmentId` | string (uuid) | Ghi danh ở [`enrollments.md`](enrollments.md) — khoá của dòng, gửi lại ở §3, §4 |
| `rows[].studentId` · `rows[].studentName` | string | Học sinh ở [`students.md`](students.md); họ tên **hiện tại** |
| `rows[].birthDate` | string \| null | Ngày thuần — để phân biệt hai học sinh trùng họ tên |
| `rows[].status` | string \| null | `present` · `excused` · `unexcused`. Nhãn *Có mặt*, *Vắng có phép*, *Vắng không phép* do FE dựng (DD-BR-01). `null` = chưa có dòng đã lưu — buổi chưa lưu, hay ghi danh thêm sau khi buổi được lưu; FE chọn sẵn `present` (DD-BR-03) |
| `rows[].note` | string \| null | Ghi chú của dòng đã lưu; `null` khi chưa có dòng |
| `summary` | object | Đếm trên **`rows`**: `total` — số dòng; `present`, `excused`, `unexcused` — theo `status` đã lưu; `unmarked` — số dòng `status: null`. Luôn có mặt, kể cả khi buổi chưa lưu |

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `TRUNGTAM.ATTENDANCE.CLASS_NOT_FOUND` | `BusinessRule` | 422 | `classId` không phải lớp hiện có của trung tâm này — không có, đã xoá, hay của trung tâm khác. Không `messageParams`. FE tải lại ô chọn lớp (§2) |

Lỗi tham số trong `fieldErrors` của `CORE.VALIDATION.FAILED`. Mỗi khoá mang đúng một mã:

| Khoá `fieldErrors` | `code` | `messageParams` | Khi nào |
| --- | --- | --- | --- |
| `ClassId` | `CORE.VALIDATION.REQUIRED` | — | Vắng hay uuid rỗng |
| `SessionDate` | `CORE.VALIDATION.REQUIRED` | — | Vắng |
| `SessionDate` | `TRUNGTAM.ATTENDANCE.SESSION_DATE_FUTURE` | — | Sau hôm nay (giờ `+07:00`) |

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Các dòng ở bảng trên. Tham số sai kiểu (`classId=abc`, `sessionDate=abc`) cũng ra `CORE.VALIDATION.FORMAT` dưới khoá của tham số |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.attendance.read` |

### Ghi chú

**Thứ tự kiểm:** tham số sai → 400, trước khi biết lớp có hay không; rồi lớp không có → 422.

**Đọc ngày tương lai cũng là 400**, không riêng lúc lưu. Ô chọn ngày của FE nên chặn theo cùng mốc `+07:00`.

**Dòng đã lưu của ghi danh không còn hiệu lực ngày buổi thì không hiện.** Sau khi buổi được lưu, sửa ngày vào hay ngày ra của một ghi danh ([`enrollments.md`](enrollments.md) §4) cho nó thôi hiệu lực ngày buổi thì dòng điểm danh của nó vẫn còn trong database — vẫn được đếm ở `AttendanceCount` của [`enrollments.md`](enrollments.md) §5 — nhưng không có trong `rows`, `summary`, và §4 không sửa được nó.

**Một học sinh ra một dòng, trừ ca đua.** Ghi danh không còn chạm đầu mút: ngày vào của ghi danh sau phải sau hẳn ngày ra của ghi danh trước ở cùng (học sinh, lớp), cả lúc tạo lẫn lúc sửa hay mở lại ([`enrollments.md`](enrollments.md) §3, §4; GD-BR-02, GD-BR-08). Nên mỗi ngày chỉ có tối đa một ghi danh chưa huỷ của (học sinh, lớp) hiệu lực, và `rows` có tối đa một dòng cho mỗi `studentId` — đúng DD-BR-02. Câu đọc không loại dòng trùng: hai ghi danh **đóng** chồng khoảng ngày do hai lượt ghi chạy đồng thời (database không chặn, [`enrollments.md`](enrollments.md) §3 Ghi chú *Ca đua*) cùng hiệu lực ngày buổi thì vẫn ra hai dòng cùng `studentId`, khác `enrollmentId`. Chưa đo.

---

## 2. `GET /api/v1/trung-tam/attendance/class-options`

**Status:** DRAFT
**Quyền:** `trung-tam.attendance.read`

Nguồn ô chọn Lớp của màn Điểm danh, kèm lịch học để gợi ý ngày (DD-BR-03).

### Request

Không có tham số.

### Response 200

```json
{
  "success": true,
  "data": [
    {
      "id": "0193a4e1-7b2c-7d40-9a51-1c3e5f7a9b02",
      "name": "Toán 9A",
      "subjectName": "Toán",
      "startDate": "2026-09-01",
      "endDate": null,
      "schedules": [
        { "dayOfWeek": 2, "startTime": "18:00", "endTime": "19:30" },
        { "dayOfWeek": 4, "startTime": "18:00", "endTime": "19:30" }
      ]
    }
  ],
  "error": null,
  "traceId": "3f7b1d5a9c2e4f60b8d2a4c6e8f0b1d3"
}
```

Ví dụ là phác thảo, chưa phải response thật.

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `data` | array | **Không** phân trang. Mọi lớp chưa xoá của trung tâm — kể cả lớp đã có `endDate` —, sắp theo `name` (collation `core.vi_vn`) rồi `id`. Trần 1000 lớp là lưới an toàn: vượt trần thì danh sách bị cắt, không báo |
| `id` · `name` · `startDate` · `endDate` | | Như [`classes.md`](classes.md) §1 |
| `subjectName` | string | Tên môn **hiện tại**. Chuỗi rỗng nếu môn đã bị xoá — MH-BR-03 chặn ca này |
| `schedules` | array | Cùng shape, cùng thứ tự với `schedules` của [`classes.md`](classes.md) §1; `[]` khi lớp chưa xếp lịch |

### Lỗi

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.attendance.read` |

### Ghi chú

**Quyền là quyền Xem điểm danh, không phải quyền xem lớp.** Tài khoản có `trung-tam.attendance.read` mà không có `trung-tam.classes.read` vẫn dùng được ô chọn này.

**Đường tĩnh.** `class-options` không đụng `{id:guid}` của §4.

---

## 3. `POST /api/v1/trung-tam/attendance`

**Status:** DRAFT
**Quyền:** `trung-tam.attendance.create`

Điểm danh một buổi **mới** của (lớp, ngày) — tạo buổi kèm một dòng cho mỗi học sinh (DD-US-01).

### Request

```json
{
  "classId": "0193a4e1-7b2c-7d40-9a51-1c3e5f7a9b02",
  "sessionDate": "2026-09-16",
  "note": null,
  "rows": [
    { "enrollmentId": "0193a4f2-2d4e-7a10-8b62-4e6f8a0c2d01", "status": "excused", "note": "Ốm" }
  ]
}
```

| Field | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `classId` | ✔ | Như §1 |
| `sessionDate` | ✔ | Như §1: `YYYY-MM-DD`, không sau hôm nay (`+07:00`) |
| `note` | ✘ | Ghi chú của buổi, tối đa 500 ký tự |
| `rows` | ✔ | Không rỗng — không có buổi không học sinh (DD-AC-01.8). Tối đa 1000 dòng — trần an toàn, không phải sĩ số. Tập `enrollmentId` phải **khớp đúng** tập ghi danh hiệu lực vào `sessionDate` lúc ghi — mọi `rows[].enrollmentId` của §1, không thiếu, không thừa (DD-BR-02) |
| `rows[].enrollmentId` | ✔ | Ghi danh của lớp này; không lặp trong `rows` |
| `rows[].status` | ✔ | `present` · `excused` · `unexcused`, so đúng chữ |
| `rows[].note` | ✘ | Ghi chú của dòng, tối đa 500 ký tự |

### Response 201

```json
{
  "success": true,
  "data": { "id": "0193a5b0-4c1d-7e20-9a31-2b4d6f8a0c11" },
  "error": null,
  "traceId": "5b9d3f7a1c2e4a86b0d4f8a2c6e1b3d5"
}
```

`data.id` là `sessionId`. Không có endpoint đọc buổi theo `id`: header `Location` trỏ vào §1 của (lớp, ngày) vừa lưu — `Location: /api/v1/trung-tam/attendance?classId=0193a4e1-7b2c-7d40-9a51-1c3e5f7a9b02&sessionDate=2026-09-16`. FE gọi lại §1 để lấy `version` trước lần sửa đầu tiên.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `TRUNGTAM.ATTENDANCE.CLASS_NOT_FOUND` | `BusinessRule` | 422 | Như §1 |
| `TRUNGTAM.ATTENDANCE.ROSTER_CHANGED` | `BusinessRule` | 422 | Tập `enrollmentId` gửi lên khác tập ghi danh hiệu lực vào `sessionDate` lúc ghi — có ghi danh thêm hay ra lớp sau khi FE đọc §1, hay một `enrollmentId` không thuộc lớp, không hiệu lực ngày đó. Không `messageParams`, không chỉ ra dòng nào. FE báo danh sách học sinh đã đổi, kèm nút tải lại §1 |

Lỗi dữ liệu khác nằm trong `fieldErrors` của `CORE.VALIDATION.FAILED`. Mỗi khoá mang đúng một mã:

| Khoá `fieldErrors` | `code` | `messageParams` | Khi nào |
| --- | --- | --- | --- |
| `ClassId` | `CORE.VALIDATION.REQUIRED` | — | Vắng, `null` hay uuid rỗng |
| `SessionDate` | `CORE.VALIDATION.REQUIRED` | — | Vắng hay `null` |
| `SessionDate` | `TRUNGTAM.ATTENDANCE.SESSION_DATE_FUTURE` | — | Sau hôm nay (giờ `+07:00`) |
| `Note` | `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: `"500"` | Quá 500 ký tự |
| `Rows` | `CORE.VALIDATION.REQUIRED` | — | Vắng, `null` hay `[]` |
| `Rows` | `CORE.VALIDATION.MAX_ITEMS` | `MaxItems`: `"1000"` | Quá 1000 dòng |
| `Rows[i]` | `CORE.VALIDATION.REQUIRED` | — | Dòng thứ `i` là `null` |
| `Rows[i].EnrollmentId` | `CORE.VALIDATION.REQUIRED` | — | Vắng, `null` hay uuid rỗng |
| `Rows[i].EnrollmentId` | `TRUNGTAM.ATTENDANCE.ROW_DUPLICATE` | — | Cùng `enrollmentId` với một dòng **đứng trước** nó — dòng đầu của cặp trùng không mang lỗi |
| `Rows[i].Status` | `CORE.VALIDATION.REQUIRED` | — | Vắng, `null`, rỗng hay chỉ có khoảng trắng |
| `Rows[i].Status` | `CORE.VALIDATION.FORMAT` | — | Có chữ nhưng không phải một trong ba mã |
| `Rows[i].Note` | `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: `"500"` | Quá 500 ký tự |

`i` là chỉ số đếm từ `0` trong mảng gửi lên: `fieldErrors["Rows[2].Status"]`. Độ dài đếm trên chuỗi gửi lên, **trước** khi cắt khoảng trắng.

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Một trong các ca ở bảng trên. Thân không đọc được — JSON hỏng, thân rỗng, `classId` hay một `enrollmentId` không phải uuid, `sessionDate` không đúng khuôn `YYYY-MM-DD` — cũng ra mã này nhưng **không** kèm `fieldErrors` ([`../../quy-uoc/be-api-controller.md`](../../quy-uoc/be-api-controller.md) §2.4) |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.attendance.create` |
| `CORE.CONCURRENCY.CONFLICT` | Lớp đã có buổi vào `sessionDate` — người khác lưu trước sau khi FE đọc §1 (DD-AC-01.4). Không tạo buổi thứ hai, không ghi đè. FE tải lại §1 rồi sửa bằng §4. Gồm cả lượt thua một ca đua cùng tạo buổi (Ghi chú *Ca đua*) |

### Ghi chú

**Thứ tự kiểm:** thân sai → 400; lớp không có → 422 `CLASS_NOT_FOUND`; buổi đã có → 409; danh sách học sinh lệch → 422 `ROSTER_CHANGED`.

**Buổi đã có là 409 `CORE.CONCURRENCY.CONFLICT`, không có mã riêng.** Hai người cùng mở một buổi chưa lưu: người lưu sau nhận cùng mã và cùng cách xử lý — tải lại — như hai người cùng sửa một buổi đã lưu ở §4, nên không ai đè dữ liệu của người kia mà không biết.

**Ca đua — theo mã, chưa đo.** Hai lượt cùng tạo buổi của một (lớp, ngày) chạy **đồng thời** đều qua phép kiểm *buổi đã có*; index `ux_class_session_tenant_class_date_active` chặn lượt sau. Repository lưu sớm trong transaction nên lượt thua nhận đúng 409 `CORE.CONCURRENCY.CONFLICT` như khi tự thấy buổi đã có, không còn 500 — chỉ bắt đúng index đó, vi phạm khác vẫn là 500 `CORE.SYSTEM.UNEXPECTED`. Không lượt nào ghi đè lượt kia; lượt thua không ghi gì.

**Quyền tách theo buổi mới và buổi đã lưu.** Tài khoản có `trung-tam.attendance.update` mà không có `create` không lưu được buổi mới; có `create` mà không có `update` thì không sửa được buổi đã lưu. FE chọn §3 hay §4 theo `sessionId` của §1, và ẩn nút Lưu theo đúng khoá tương ứng.

Thông báo spec ứng với mã: thành công — CH-TB-02; `SESSION_DATE_FUTURE` — DD-TB-01; danh sách rỗng ở §1 — CH-TB-09.

---

## 4. `PUT /api/v1/trung-tam/attendance/{id}`

**Status:** DRAFT
**Quyền:** `trung-tam.attendance.update`

Sửa điểm danh của một buổi đã lưu — `{id}` là `sessionId` của §1 (DD-AC-01.2, DD-AC-01.4). Lớp và ngày của buổi **không** đổi được. Buổi cũ vẫn sửa được, không khoá theo thời gian (DD-BR-03).

### Request

```json
{
  "note": null,
  "rows": [
    { "enrollmentId": "0193a4f2-2d4e-7a10-8b62-4e6f8a0c2d01", "status": "present", "note": null }
  ],
  "version": "56230"
}
```

| Field | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `note` | ✘ | Như §3. Vắng hay `null` ghi `null` |
| `rows` | ✔ | Như §3, so với ghi danh hiệu lực vào ngày **của buổi** lúc ghi |
| `version` | ✔ | Token nhận từ §1 gần nhất |

Thân không có `classId`, `sessionDate`: gửi kèm thì hai trường đó bị bỏ qua, không lỗi.

### Response 200

```json
{ "success": true, "data": null, "error": null, "traceId": "e1a5c9f3b7d24860a2c4e6f8b0d3a5c7" }
```

`data` là `null`: FE gọi lại §1 để lấy `version` mới trước lần ghi kế tiếp.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `TRUNGTAM.ATTENDANCE.NOT_FOUND` | `NotFound` | 404 | Không có buổi đó trong trung tâm này |
| `TRUNGTAM.ATTENDANCE.ROSTER_CHANGED` | `BusinessRule` | 422 | Như §3 |

Lỗi dữ liệu trong `fieldErrors` của `CORE.VALIDATION.FAILED`: mọi dòng của bảng §3 trừ `ClassId`, `SessionDate`.

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Như §3, trừ `ClassId`, `SessionDate` |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.attendance.update` |
| `CORE.CONCURRENCY.CONFLICT` | `version` vắng, không đọc được, hay lệch với buổi `{id}` trong database — người khác vừa lưu buổi này sau khi FE đọc. Không ghi gì |
| `CORE.ROUTE.NOT_FOUND` | `{id}` không phải uuid — route mang ràng buộc `{id:guid}`. Bug của FE |

### Ghi chú

**Thứ tự kiểm:** thân sai → 400; buổi không có → 404; `version` vắng hay không đọc được → 409; danh sách học sinh lệch → 422; `version` lệch → 409, phát hiện lúc ghi. Hệ quả: một request mang `version` cũ **và** danh sách học sinh lệch nhận 422.

**Dòng giữ khoá thì giữ dòng.** Khoá của một dòng là `enrollmentId`: dòng đã lưu được cập nhật `status`, `note`; ghi danh chưa có dòng — ghi danh thêm sau khi buổi được lưu — được thêm dòng mới. Không dòng nào bị xoá, kể cả dòng đã lưu của ghi danh không còn hiệu lực (§1 Ghi chú).

**Chỉ đổi dòng điểm danh vẫn so `version` và vẫn đổi `version`.** Repository đánh dấu dòng buổi là đã sửa ở mọi lượt PUT, nên câu `UPDATE` — và phép so token đi theo nó — luôn chạy: `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Infrastructure/Attendances/EfAttendanceRepository.cs`, chuỗi `entry.Property(s => s.UpdatedAt).IsModified = true;`. Chưa đo.

Thông báo spec ứng với mã: thành công — CH-TB-02.
