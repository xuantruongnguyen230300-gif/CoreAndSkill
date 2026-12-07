---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Khoản phải thu (module `trung-tam`)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (đọc mã 2026-11-21, khối M10, M11; §6 quy tắc 6 và §11 đọc 2026-11-22). Mọi card giữ `Status: DRAFT`: chưa endpoint nào được gọi thử ([`../README.md`](../README.md) §3).
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Các action khớp route §1–§9, §11: `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Endpoints/Controllers/ReceivablesController.cs`, chuỗi `private const string ReceivablesRoute = TrungTamRoutes.V1 + "/receivables";` — action `GetList`, `GetTotals`, `GetClassOptions`, `GetStudentOptions`, `GetById`, `CreateMonthly`, `UpdateAmount`, `Delete`, `MarkPaid`, `Export`. Các action còn lại của cùng controller ở [`payments.md`](payments.md). Build sạch theo bàn giao — kiến trúc sư không build lại | Người dùng áp `0011`, `0012` của `database/scripts/modules/trung-tam/` sau `0009` — `0011` có khoá ngoại tới bảng ghi danh, `0012` tới bảng của `0011`; §6 đọc học phí lớp của `0007` —, gọi thử thật, thay ví dụ bằng response thật, rồi mới lật `Status:` |
> | Thân request, response, bảng lỗi viết từ mã: DTO `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Application/Receivables/ReceivableDto.cs`, chuỗi `public sealed record ReceivableDto(`; phép suy ra, trần, allowlist `ReceivableRules.cs` cùng thư mục, chuỗi `public static bool IsClassRunningIn(`; luật ô `ReceivableFieldRules.cs` cùng thư mục, chuỗi `RequiredReason<T>(`; mã lỗi `ReceivableErrors.cs` cùng thư mục, chuỗi `"TRUNGTAM.RECEIVABLE.MONTH_TOO_FAR"`; tập lớp của `skippedClasses` `CreateMonthlyReceivablesCommandHandler.cs` cùng thư mục, chuỗi `if (command.ClassId is { } explicitClassId)`; mã nhật ký `ReceivableAudit.cs` cùng thư mục, chuỗi `"trung-tam.receivable.create_monthly"`; câu đọc `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Infrastructure/Receivables/EfReceivableQueryService.cs`, chuỗi `private IQueryable<Joined> JoinedQuery()`. Tìm không dấu, thứ tự theo `core.vi_vn`, 409 khi lệch `version` hay khi hai lượt ghi tiền đồng thời, ca đua, nhật ký cùng giao dịch với thao tác: **chưa đo** — module chưa có test tích hợp (ADR-0167 quyết định 8) | Gọi thử thật trên database đã áp script; test tích hợp của module khi chỗ đặt fixture được quyết |
> | §11 xuất danh sách nợ (HP-AC-04.7, Q-23; đọc mã 2026-11-22): action `Export` của `ReceivablesController.cs`, chuỗi `public async Task<IActionResult> Export([FromQuery] ExportReceivablesCommand command, CancellationToken ct)`; bảng cột xuất `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Application/Receivables/ExportReceivablesCommand.cs`, chuỗi `internal static class ReceivableExport`; chữ của tệp `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Application/Exports/ViExportText.cs`, chuỗi `public static string ReceivableStatus(string code)`. §6 thứ tự `skippedClasses` — `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Infrastructure/Receivables/EfReceivableRepository.cs`, chuỗi `.OrderBy(c => c.Name).ThenBy(c => c.Id)`. Nội dung tệp, thứ tự theo `core.vi_vn`: **chưa đo** | Gọi thử thật, mở tệp CSV và `.xlsx` |
>
> Nghiệp vụ: [`../../../spec/trung-tam-day-them/hoc-phi/business-rules.md`](../../../spec/trung-tam-day-them/hoc-phi/business-rules.md). Ghi danh hiệu lực: [`enrollments.md`](enrollments.md). Mức học phí hiệu lực của lớp: [`classes.md`](classes.md) §7. Giao dịch thu: [`payments.md`](payments.md). Quyết định module, route, mã tham chiếu, chỗ đặt card, ràng buộc không trường nào tên trơn `class`: [ADR-0167](../../adr/0167-module-trung-tam-mot-khoa-ba-cach-viet-schema-trung-tam-bang-class-giu-ten-khoa-quyen-trong-migration-dau-fe-goi-http-go-module-vi-du-chua-cho-ngan-hang.md) quyết định 3, 6, 9. Envelope, khuôn card, tham số danh sách, bảo mật chung: [`../README.md`](../README.md).

Một **khoản phải thu** là số tiền một ghi danh phải đóng cho một tháng — tối đa một khoản cho mỗi (ghi danh, tháng) (HP-BR-01). `paid`, `remaining`, `status` **không** có cột lưu: BE suy ra từ `amount` và các giao dịch thu chưa huỷ mỗi lần đọc (HP-BR-05, HP-BR-13), nên ghi nhận hay huỷ giao dịch ở [`payments.md`](payments.md) đổi chúng ngay. Mọi thao tác đổi tiền để lại một dòng nhật ký hoạt động — §10.

`messageParams` mang khoá PascalCase như mọi mã lỗi của Core (`MaxMonth`, `Paid`, `PaymentCount`); giá trị là chuỗi. Số tiền trong `messageParams` là chuỗi số nguyên đồng không dấu phân cách — `"500000"`; FE tự định dạng.

---

## 1. `GET /api/v1/trung-tam/receivables`

**Status:** DRAFT
**Quyền:** `trung-tam.receivables.read`

Danh sách khoản phải thu của trung tâm hiện hành, phân trang theo khuôn chung ([`../README.md`](../README.md) §8), mỗi dòng kèm học sinh, lớp, đã thu, còn nợ, trạng thái (HP-US-04).

### Request — query string

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `page` · `pageSize` · `sortBy` · `sortDescending` | | Theo quy ước chung, [`../README.md`](../README.md) §8 |
| `sortBy` allowlist | `billingMonth` **giảm dần** | `student`, `billingMonth`, `amount`, `remaining`. So đúng chữ. **Vắng `sortBy` thì sắp `billingMonth` giảm dần, bỏ qua `sortDescending`**; gửi `sortBy` thì theo `sortDescending` của request. `student` sắp theo họ tên, collation `core.vi_vn`. `remaining` sắp theo còn nợ không âm. Tiêu chí phụ: `student` → `billingMonth` **giảm dần** rồi `id`; `billingMonth`, `amount`, `remaining` → họ tên học sinh rồi `id`. Tiêu chí phụ giữ chiều đã nêu, kể cả khi `sortDescending=true` |
| `searchText` | — | Khớp một phần trên họ tên học sinh — không phân biệt hoa thường và dấu — **hoặc** `referenceCode` — không phân biệt hoa thường. `%` và `_` khớp đúng ký tự đó. Cắt khoảng trắng hai đầu; chỉ có khoảng trắng thì không lọc. Tối đa 200 ký tự, đếm trước khi cắt |
| `month` | — | Ngày `YYYY-MM-DD` **bất kỳ** của tháng cần xem — chỉ năm, tháng được dùng: `?month=2026-09-15` lọc khoản tháng 09/2026. FE gửi ngày đầu tháng cho rõ |
| `classId` | — | Uuid một lớp: chỉ khoản của ghi danh vào lớp đó. Lớp không có thì `items: []`, không 404 |
| `studentId` | — | Uuid một học sinh: khoản của học sinh đó qua mọi tháng, mọi lớp (HP-AC-04.3). Cùng luật với `classId` |
| `status` | — | Mã trạng thái nối dấu phẩy, chọn nhiều là HOẶC: `?status=unpaid,partial` là **danh sách nợ** (HP-BR-13, HP-AC-04.1). So đúng chữ; khoảng trắng quanh dấu phẩy, mã lặp, phần tử rỗng được bỏ qua. Một mã lạ làm cả tham số sai |

Không có bộ lọc theo hạn đóng — bản đầu không có hạn đóng (HP-BR-13).

### Response 200

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "0193a6c1-3e2d-7f10-8a42-5c6e8f0a2b13",
        "enrollmentId": "0193a4f2-2d4e-7a10-8b62-4e6f8a0c2d01",
        "studentId": "0193a4c2-5e1f-7b20-9c41-3d8e2f6a7b10",
        "studentName": "Nguyễn Văn An",
        "classId": "0193a4e1-7b2c-7d40-9a51-1c3e5f7a9b02",
        "className": "Toán 9A",
        "billingMonth": "2026-09-01",
        "amount": 800000,
        "paid": 300000,
        "remaining": 500000,
        "status": "partial",
        "referenceCode": "K7MQ2XPA",
        "paymentCount": 1,
        "note": null,
        "createdAt": "2026-09-01T02:10:44+00:00",
        "version": "57312"
      }
    ],
    "page": 1,
    "pageSize": 20,
    "totalCount": 1
  },
  "error": null,
  "traceId": "2c6e0a4b8d1f4c73a5e7b9d1f3a5c7e9"
}
```

Ví dụ là phác thảo, chưa phải response thật.

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | string (uuid) | |
| `enrollmentId` | string (uuid) | Ghi danh ở [`enrollments.md`](enrollments.md) |
| `studentId` · `studentName` | string | Học sinh của ghi danh; họ tên **hiện tại** |
| `classId` · `className` | string | Lớp của ghi danh; tên **hiện tại** |
| `billingMonth` | string | Ngày **đầu** tháng học phí, `YYYY-MM-DD` |
| `amount` | number | Số phải thu, đồng, số nguyên, không âm. Chụp từ mức học phí lúc tạo (HP-BR-02), chỉ đổi qua §7 |
| `paid` | number | Tổng các giao dịch thu **chưa huỷ** của khoản; `0` khi chưa có |
| `remaining` | number | `amount − paid` khi dương, ngược lại `0` |
| `status` | string | `unpaid` — `paid = 0` và `amount > 0`; `partial` — `0 < paid < amount`; `paid` — `paid ≥ amount`, **kể cả** `amount = 0`. Nhãn *Chưa đóng*, *Đóng một phần*, *Đã đóng đủ* do FE dựng |
| `referenceCode` | string | Mã tham chiếu: 8 ký tự từ chữ HOA và số, không có `0`, `O`, `1`, `I`, `L` (HP-BR-10). Không đổi khi sửa khoản |
| `paymentCount` | number | Số giao dịch thu chưa huỷ. Khác `0` thì §8 trả `HAS_PAYMENTS` — FE khoá nút Xoá khoản (HP-TB-07) |
| `note` | string \| null | Lý do của lần sửa số phải thu **gần nhất** (§7); `null` khi chưa sửa. Lịch sử đầy đủ ở nhật ký hoạt động |
| `createdAt` | string \| null | Thời điểm tạo, ISO 8601 kèm độ lệch múi giờ |
| `version` | string | Token đồng thời, **luôn** có mặt; FE gửi lại nguyên chuỗi ở §7 — [`../../wiki-core/be/06-concurrency-control.md`](../../wiki-core/be/06-concurrency-control.md) §6.3 |

Khoản đã xoá (§8) không có trong danh sách (HP-AC-04.6). Khoản của ghi danh, học sinh hay lớp đã xoá cũng không có — câu truy vấn nối với ba bảng đó qua bộ lọc xoá mềm; GD-BR-06, HS-BR-03, LH-BR-08 chặn xoá các đối tượng ấy khi còn dùng, nên ca này chỉ xảy ra khi các luật đó bị vượt.

### Lỗi

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | `page < 1`, `pageSize` ngoài `1..200`, `sortBy` ngoài allowlist, `status` có mã lạ — mã `CORE.VALIDATION.FORMAT`; `searchText` quá 200 ký tự — mã `CORE.VALIDATION.MAX_LENGTH`, `messageParams.MaxLength`. `fieldErrors` mang khoá `Page` / `PageSize` / `SortBy` / `Status` / `SearchText`. Tham số sai kiểu (`page=abc`, `month=abc`, `classId=abc`) cũng ra `CORE.VALIDATION.FORMAT` dưới khoá của tham số |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.receivables.read` |

### Ghi chú

**`paid`, `paymentCount` có mặt với mọi người có quyền xem khoản**, kể cả khi thiếu `trung-tam.payments.read` — quyền đó chỉ chặn danh sách từng giao dịch ([`payments.md`](payments.md) §1).

**Dòng tổng lấy ở §2, không cộng ở FE.** Trang chỉ có `pageSize` dòng; §2 cộng trên mọi trang với cùng bộ lọc.

Thông báo spec ứng với kết quả: danh sách rỗng khi có bộ lọc — CH-TB-10; rỗng khi không lọc — CH-TB-09.

---

## 2. `GET /api/v1/trung-tam/receivables/totals`

**Status:** DRAFT
**Quyền:** `trung-tam.receivables.read`

Ba tổng của **toàn bộ** khoản khớp bộ lọc, mọi trang — dải số liệu và dòng tổng của màn Học phí (HP-AC-04.3, HP-AC-04.5).

### Request — query string

`searchText`, `month`, `classId`, `studentId`, `status`: cùng tên, cùng luật với §1. Không nhận `page`, `pageSize`, `sortBy`, `sortDescending` — gửi kèm thì bị bỏ qua, không lỗi.

### Response 200

```json
{
  "success": true,
  "data": { "count": 2, "amount": 1600000, "paid": 300000, "remaining": 1300000 },
  "error": null,
  "traceId": "7e1b5d9f3a2c4e86b0d2f4a6c8e1b3d5"
}
```

Ví dụ là phác thảo, chưa phải response thật.

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `count` | number | Số khoản khớp — bằng `totalCount` của §1 với cùng bộ lọc |
| `amount` · `paid` | number | Tổng `amount`, tổng `paid` của các khoản đó |
| `remaining` | number | Tổng `remaining` **của từng khoản** — mỗi khoản không âm, nên không phải `amount − paid` của tổng |

Không khoản nào khớp thì cả bốn trường bằng `0`.

### Lỗi

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | `status` có mã lạ — `CORE.VALIDATION.FORMAT`; `searchText` quá 200 ký tự — `CORE.VALIDATION.MAX_LENGTH`. `fieldErrors` mang khoá `Status` / `SearchText`. Tham số sai kiểu như §1 |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.receivables.read` |

### Ghi chú

**Hai request, hai ảnh chụp.** §1 và §2 là hai lượt đọc riêng; một giao dịch ghi giữa hai lượt làm dòng tổng lệch trang đang xem. FE gọi lại cả hai sau mỗi thao tác đổi tiền.

**Đường tĩnh.** `totals` không đụng `{id:guid}` của §5.

---

## 3. `GET /api/v1/trung-tam/receivables/class-options`

**Status:** DRAFT
**Quyền:** `trung-tam.receivables.read`

Nguồn ô chọn Lớp của bộ lọc §1 và của hộp Tạo phiếu thu tháng (§6).

### Request

Không có tham số.

### Response 200

```json
{
  "success": true,
  "data": [
    { "id": "0193a4e1-7b2c-7d40-9a51-1c3e5f7a9b02", "name": "Toán 9A", "subjectName": "Toán" }
  ],
  "error": null,
  "traceId": "1d5f9b3e7a2c4d68b0e2a4c6f8b1d3e5"
}
```

Ví dụ là phác thảo, chưa phải response thật.

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `data` | array | **Không** phân trang. Mọi lớp chưa xoá của trung tâm — kể cả lớp đã có `endDate` —, sắp theo `name` (collation `core.vi_vn`) rồi `id`. Trần 1000 lớp là lưới an toàn: vượt trần thì danh sách bị cắt, không báo |
| `id` · `name` | string | Như [`classes.md`](classes.md) §1 |
| `subjectName` | string | Tên môn **hiện tại** — mô tả của lựa chọn. Chuỗi rỗng nếu môn đã bị xoá |

### Lỗi

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.receivables.read` |

### Ghi chú

**Quyền là quyền Xem khoản phải thu, không phải quyền xem lớp.** Tài khoản có `trung-tam.receivables.read` mà không có `trung-tam.classes.read` vẫn dùng được ô chọn này.

**Đường tĩnh.** `class-options` không đụng `{id:guid}` của §5.

---

## 4. `GET /api/v1/trung-tam/receivables/student-options`

**Status:** DRAFT
**Quyền:** `trung-tam.receivables.read`

Nguồn ô chọn Học sinh của bộ lọc §1: học sinh chưa xoá ở **mọi** trạng thái — học sinh đã nghỉ vẫn có thể còn nợ.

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
  "traceId": "5f9d3b7e1a2c4f80a2c4e6b8d0f1a3c5"
}
```

Ví dụ là phác thảo, chưa phải response thật.

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `data` | array | **Không** phân trang, không `totalCount`: tối đa `limit` dòng đầu theo `fullName` (collation `core.vi_vn`) rồi `id` |
| `id` | string (uuid) | Gửi ở `studentId` của §1, §2 |
| `fullName` | string | Họ tên |
| `birthDate` · `schoolClass` | string \| null | Để phân biệt hai học sinh trùng họ tên; `birthDate` là ngày thuần `YYYY-MM-DD` |

### Lỗi

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | `searchText` quá 200 ký tự — mã `CORE.VALIDATION.MAX_LENGTH`, `messageParams.MaxLength`; `limit` ngoài `1..50` — mã `CORE.VALIDATION.FORMAT`. `fieldErrors` mang khoá `SearchText` / `Limit`. Tham số sai kiểu (`limit=abc`) cũng ra `CORE.VALIDATION.FORMAT` dưới khoá của tham số |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.receivables.read` |

### Ghi chú

**Khác ô chọn của Ghi danh.** [`enrollments.md`](enrollments.md) §6 chỉ trả học sinh `studying` và đòi quyền ghi danh; ô này trả mọi trạng thái và đòi quyền xem khoản. Tài khoản có `trung-tam.receivables.read` mà không có `trung-tam.students.read` vẫn dùng được.

**Đường tĩnh.** `student-options` không đụng `{id:guid}` của §5.

---

## 5. `GET /api/v1/trung-tam/receivables/{id}`

**Status:** DRAFT
**Quyền:** `trung-tam.receivables.read`

Một khoản phải thu của trung tâm hiện hành — nạp chi tiết khoản và hộp Sửa số phải thu.

### Request

Không có tham số ngoài `{id}` trên đường dẫn.

### Response 200

`data` là **một phần tử `items` của §1, cùng shape** — cùng một DTO cho danh sách và chi tiết. Giao dịch của khoản đọc ở [`payments.md`](payments.md) §1, quyền riêng.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `TRUNGTAM.RECEIVABLE.NOT_FOUND` | `NotFound` | 404 | Không có khoản đó trong trung tâm này — kể cả khi `{id}` là khoản của trung tâm khác, hay đã xoá. Khoản mà ghi danh, học sinh hay lớp của nó đã xoá cũng ra mã này (§1 cuối mục Response) |

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.receivables.read` |
| `CORE.ROUTE.NOT_FOUND` | `{id}` không phải uuid — route mang ràng buộc `{id:guid}`, nên không tới handler. Bug của FE |

### Ghi chú

**Đọc 404 nhưng ghi vẫn tới được.** Các lệnh ghi §7, §8, §9 và [`payments.md`](payments.md) tìm khoản trên riêng bảng khoản, không nối ghi danh, học sinh, lớp. Ca *đối tượng nối đã xoá* ở trên vì vậy ra 404 khi đọc nhưng vẫn ghi được — chỉ xảy ra khi GD-BR-06, HS-BR-03, LH-BR-08 bị vượt.

---

## 6. `POST /api/v1/trung-tam/receivables/monthly`

**Status:** DRAFT
**Quyền:** `trung-tam.receivables.create`

*Tạo phiếu thu tháng* — tạo hàng loạt khoản phải thu của một tháng cho mọi ghi danh hiệu lực, của mọi lớp hay một lớp (HP-US-01). Chạy lại chỉ bổ sung khoản còn thiếu (HP-BR-01).

### Request

```json
{ "month": "2026-09-01", "classId": null }
```

| Field | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `month` | ✔ | Ngày **đầu** tháng, `YYYY-MM-DD`. Tháng đã qua và tháng hiện tại đều được; xa nhất là **tháng kế tiếp** của tháng hiện tại — tháng hiện tại tính theo giờ `+07:00` cố định (HP-AC-01.10, Q-06) |
| `classId` | ✘ | Uuid một lớp chưa xoá của trung tâm này. Vắng hay `null` — **mọi lớp**. Uuid rỗng `00000000-…` là sai định dạng, không phải *mọi lớp* |

### Response 200

```json
{
  "success": true,
  "data": {
    "month": "2026-09-01",
    "createdCount": 12,
    "existingCount": 3,
    "skippedClasses": [
      { "classId": "0193a4e3-1a2b-7c30-8d41-6e7f8a9b0c14", "className": "Văn 9A", "reason": "no_fee" }
    ]
  },
  "error": null,
  "traceId": "8a2e6c0f4b1d4e95a7c9e1b3d5f7a9c2"
}
```

Ví dụ là phác thảo, chưa phải response thật.

**200, không 201**: lượt tạo không sinh một tài nguyên đơn lẻ để trỏ `Location`. `createdCount: 0` vẫn là 200.

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `month` | string | Như request |
| `createdCount` | number | Số khoản vừa tạo |
| `existingCount` | number | Số ghi danh đã có khoản chưa xoá của tháng này, bị bỏ qua (HP-AC-01.2) — chỉ đếm trong các lớp tạo được |
| `skippedClasses` | array | Lớp không tạo được khoản (HP-TB-01) — quy tắc ở Ghi chú. `[]` khi không có |
| `skippedClasses[].classId` · `className` | string | Lớp; tên **hiện tại** |
| `skippedClasses[].reason` | string | `not_running` — tháng nằm ngoài thời gian chạy của lớp; `no_fee` — lớp chạy nhưng chưa có mức học phí hiệu lực ở tháng đó |

HP-TB-02 dựng từ ba trường này; HP-TB-01 là **một phần kết quả thành công**, không phải lỗi.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `TRUNGTAM.RECEIVABLE.MONTH_TOO_FAR` | `BusinessRule` | 422 | `month` sau tháng kế tiếp (HP-TB-10). `messageParams`: `MaxMonth` — ngày đầu của tháng xa nhất được tạo, `YYYY-MM-DD`. Lỗi gốc, **không** nằm trong `fieldErrors`: FE gắn vào ô Tháng theo mã. Không tạo gì |
| `TRUNGTAM.RECEIVABLE.CLASS_NOT_FOUND` | `BusinessRule` | 422 | `classId` không phải lớp hiện có của trung tâm này — không có, đã xoá, hay của trung tâm khác. Không `messageParams`. FE tải lại ô chọn lớp (§3) |

Lỗi dữ liệu khác nằm trong `fieldErrors` của `CORE.VALIDATION.FAILED`. Mỗi khoá mang đúng một mã:

| Khoá `fieldErrors` | `code` | `messageParams` | Khi nào |
| --- | --- | --- | --- |
| `Month` | `CORE.VALIDATION.REQUIRED` | — | Vắng hay `null` |
| `Month` | `CORE.VALIDATION.FORMAT` | — | Không phải ngày đầu tháng |
| `ClassId` | `CORE.VALIDATION.FORMAT` | — | Uuid rỗng |

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Một trong các ca ở bảng trên. Thân không đọc được — JSON hỏng, thân rỗng, `month` không đúng khuôn `YYYY-MM-DD`, `classId` không phải uuid — cũng ra mã này nhưng **không** kèm `fieldErrors` ([`../../quy-uoc/be-api-controller.md`](../../quy-uoc/be-api-controller.md) §2.4) |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.receivables.create` |
| `CORE.CONCURRENCY.CONFLICT` | Lượt này thua một lượt tạo phiếu thu đồng thời cho cùng tháng (Ghi chú *Ca đua*). Không ghi gì, không ghi nhật ký. FE tải lại rồi bấm tạo lại |
| `CORE.SYSTEM.UNEXPECTED` | Trùng `referenceCode` giữa hai lượt đồng thời (Ghi chú *Ca đua*) |

### Ghi chú

**Thứ tự kiểm:** thân sai → 400; tháng quá xa → 422 `MONTH_TOO_FAR`; lớp không có → 422 `CLASS_NOT_FOUND`; rồi tạo.

**Ghi danh nào có khoản.** Ghi danh chưa huỷ, **hiệu lực ít nhất một ngày trong tháng** — ngày vào không sau ngày cuối tháng, và chưa có ngày ra hay ngày ra không trước ngày đầu tháng (HP-BR-02, spec Học phí §5 quy tắc 2) —, của lớp chạy trong tháng và có mức học phí hiệu lực. Vào hay ra giữa tháng vẫn thu **đủ** tháng (HP-BR-03, HP-AC-01.5). Phép chọn không đọc trạng thái học sinh: học sinh `on_hold` hay `left` mà ghi danh còn hiệu lực trong tháng vẫn có khoản.

**Số phải thu** là mức hiệu lực của lớp tại tháng — mức đã đặt ở tháng gần nhất không sau tháng đó, cùng quy tắc [`classes.md`](classes.md) §7 —, chụp vào khoản. Đặt mức sau đó không đổi khoản đã tạo. Mỗi khoản nhận một `referenceCode` mới, chưa từng dùng trong trung tâm — kể cả mã của khoản đã xoá.

**Quy tắc `skippedClasses`.**

1. **Tập lớp được xét** = các lớp chưa xoá có ít nhất một ghi danh hiệu lực trong tháng, **cộng** lớp gửi ở `classId` — lớp chọn tường minh vào tập kể cả khi không có ghi danh nào.
2. Với *mọi lớp*, lớp **không** có ghi danh hiệu lực nào trong tháng không bao giờ có mặt trong `skippedClasses`, dù chưa chạy hay chưa có mức — không có gì để tạo nên không báo.
3. Mỗi lớp trong tập được xét lần lượt: tháng ngoài khoảng `[startDate, endDate]` của lớp — `endDate` trống là chưa kết thúc — thì `not_running`; còn lại, chưa có mức hiệu lực thì `no_fee`. Lớp vừa không chạy vừa chưa có mức chỉ mang `not_running`. Mỗi lớp xuất hiện tối đa một lần.
4. Lớp bị bỏ qua không đóng góp gì vào `createdCount`, `existingCount` — khoản đã có của nó, nếu có, cũng không được đếm.
5. Lớp chọn tường minh, chạy, có mức nhưng không có ghi danh hiệu lực: không vào `skippedClasses`; kết quả `createdCount: 0`, `existingCount: 0`.
6. Thứ tự: theo `className`, collation `core.vi_vn`, rồi `classId` — như mọi danh sách của module; câu đọc lớp sắp trên cột tên lớp mang collation đó.

**Khoản đã xoá không chặn tạo lại.** Ghi danh có khoản của tháng đã xoá (§8) được tạo khoản mới, mã mới — index `ux_receivable_tenant_enrollment_month_active` chỉ tính khoản chưa xoá.

**Nhật ký:** một dòng `trung-tam.receivable.create_monthly` cho cả lượt, chỉ khi `createdCount > 0` (§10).

**Ca đua — 409 `CORE.CONCURRENCY.CONFLICT`, theo mã, chưa đo.** Hai kế toán cùng tạo phiếu thu cho cùng tháng, tập lớp chồng nhau, chạy **đồng thời**: cả hai lượt đọc thấy chưa có khoản; index `ux_receivable_tenant_enrollment_month_active` chặn lượt sau. Repository lưu sớm trong transaction nên lượt thua nhận 409 `CORE.CONCURRENCY.CONFLICT`, không còn 500. Lượt thua không ghi khoản nào — kể cả khoản không trùng — và không ghi nhật ký. Handler không có "lỗi trùng" riêng cho ca này (khoản đã có thì đếm vào `existingCount`, HP-AC-01.2), nên dùng mã đồng thời chung. FE xử lý như mọi 409 đồng thời: tải lại rồi bấm tạo lại — lần sau chỉ bổ sung phần còn thiếu, kết quả HP-TB-02 nêu số khoản `existingCount` của lượt kia. Trùng `referenceCode` giữa hai lượt đồng thời vẫn ra 500 `CORE.SYSTEM.UNEXPECTED` qua index `ux_receivable_tenant_reference_code` — module chỉ bắt đúng index tháng; không gian mã khoảng 8,5·10¹¹ nên gần như không xảy ra.

Thông báo spec ứng với mã: kết quả — HP-TB-02, mỗi phần tử `skippedClasses` — HP-TB-01; `MONTH_TOO_FAR` — HP-TB-10.

---

## 7. `PUT /api/v1/trung-tam/receivables/{id}`

**Status:** DRAFT
**Quyền:** `trung-tam.receivables.update`

Sửa số phải thu của **riêng** khoản này, bắt buộc lý do (HP-US-03 phần a, HP-BR-04). Khoản khác và mức học phí của lớp không đổi (HP-AC-03.1). Ghi danh, tháng, mã tham chiếu **không** đổi được.

### Request

```json
{ "amount": 600000, "reason": "Giảm cho vào giữa tháng", "version": "57312" }
```

| Field | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `amount` | ✔ | Đồng, số nguyên, không âm, tối đa `999999999999999999`; `0` hợp lệ (CH-BR-01). Không thấp hơn `paid` hiện tại (Q-09) |
| `reason` | ✔ | Lý do, tối đa 500 ký tự, đếm trước khi cắt khoảng trắng. Lưu đã cắt khoảng trắng vào `note` của khoản |
| `version` | ✔ | Token nhận từ §1, §5 gần nhất |

Thân không có `enrollmentId`, `billingMonth`, `referenceCode`: gửi kèm thì bị bỏ qua, không lỗi.

### Response 200

```json
{ "success": true, "data": null, "error": null, "traceId": "b3d7f1a5c9e24b60d2f4a6c8e0b2d4f6" }
```

`data` là `null`: FE gọi lại §5 để lấy `version`, `status`, `remaining` mới.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `TRUNGTAM.RECEIVABLE.NOT_FOUND` | `NotFound` | 404 | Như §5 |
| `TRUNGTAM.RECEIVABLE.AMOUNT_BELOW_PAID` | `BusinessRule` | 422 | `amount` thấp hơn tổng đã thu (HP-AC-03.3). `messageParams`: `Paid` — tổng đã thu lúc kiểm. Lỗi gốc: FE gắn vào ô Số phải thu theo mã |

Lỗi dữ liệu khác nằm trong `fieldErrors` của `CORE.VALIDATION.FAILED`. Mỗi khoá mang đúng một mã:

| Khoá `fieldErrors` | `code` | `messageParams` | Khi nào |
| --- | --- | --- | --- |
| `Amount` | `CORE.VALIDATION.REQUIRED` | — | Vắng hay `null` |
| `Amount` | `CORE.VALIDATION.FORMAT` | — | Âm, có phần lẻ, hay quá trần |
| `Reason` | `CORE.VALIDATION.REQUIRED` | — | Vắng, `null`, rỗng hay chỉ có khoảng trắng (HP-AC-03.2) |
| `Reason` | `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: `"500"` | Quá 500 ký tự |

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Một trong các ca ở bảng trên. Thân không đọc được — JSON hỏng, thân rỗng, `amount` không đọc được thành số — cũng ra mã này nhưng **không** kèm `fieldErrors` |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.receivables.update` |
| `CORE.CONCURRENCY.CONFLICT` | `version` vắng, không đọc được, hay lệch với khoản `{id}` trong database — người khác vừa sửa khoản, **hay vừa ghi tiền vào khoản**, sau khi FE đọc. Không ghi gì |
| `CORE.ROUTE.NOT_FOUND` | `{id}` không phải uuid, như §5 |

### Ghi chú

**Thứ tự kiểm:** thân sai → 400; khoản không có → 404; `version` vắng hay không đọc được → 409; thấp hơn đã thu → 422; `version` lệch → 409, phát hiện lúc ghi. Hệ quả: một request mang `version` cũ **và** số thấp hơn đã thu nhận 422.

**Mọi lệnh ghi tiền đổi `version` của khoản.** Ghi nhận, huỷ giao dịch ([`payments.md`](payments.md) §2, §3), đánh dấu đã thanh toán (§9) đều chạm dòng khoản. FE đang mở hộp sửa mà người khác vừa thu tiền thì nhận 409 — tải lại §5 để thấy `paid` mới trước khi sửa.

**Gửi đúng số cũ vẫn là một lượt sửa.** Lý do mới vào `note`, `version` đổi, nhật ký ghi một dòng `trung-tam.receivable.update_amount` (§10). Lượt ghi luôn chạy câu `UPDATE` trên dòng khoản, nên thân trùng hệt mà `version` lệch vẫn nhận 409.

**Trạng thái tính lại ngay.** Sửa `amount` bằng `paid` thì khoản thành `paid`; sửa lên trên `paid` của một khoản đang `paid` thì khoản về `partial` — hay `unpaid` nếu `paid = 0`.

Thông báo spec ứng với mã: thành công — CH-TB-02; `CORE.VALIDATION.REQUIRED` ở `Reason` — HP-TB-04; `AMOUNT_BELOW_PAID` — HP-TB-03; `CORE.VALIDATION.FORMAT` ở `Amount` — CH-TB-07.

---

## 8. `DELETE /api/v1/trung-tam/receivables/{id}`

**Status:** DRAFT
**Quyền:** `trung-tam.receivables.delete`

Xoá một khoản tạo nhầm (xoá mềm) — chỉ khi khoản chưa có giao dịch thu chưa huỷ (HP-BR-12, Q-15). Sau đó §1 không còn liệt kê, §5 trả 404; khoản thôi được đếm ở `ReceivableCount` của `TRUNGTAM.ENROLLMENT.IN_USE` ([`enrollments.md`](enrollments.md) §5).

### Request

Không có body. Không nhận `version`.

### Response 200

```json
{ "success": true, "data": null, "error": null, "traceId": "c4e8a2f6b0d14c79e3f5a7b9d1c3e5a7" }
```

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `TRUNGTAM.RECEIVABLE.NOT_FOUND` | `NotFound` | 404 | Như §5 |
| `TRUNGTAM.RECEIVABLE.HAS_PAYMENTS` | `BusinessRule` | 422 | Khoản còn giao dịch thu chưa huỷ (HP-AC-03.6). `messageParams`: `PaymentCount` — số giao dịch chưa huỷ, chuỗi |

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.receivables.delete` |
| `CORE.CONCURRENCY.CONFLICT` | Một lệnh ghi tiền khác trên cùng khoản commit trước — chẳng hạn vừa có người ghi nhận thu tiền. Không xoá. FE tải lại §5 |
| `CORE.ROUTE.NOT_FOUND` | `{id}` không phải uuid, như §5 |

### Ghi chú

**Thứ tự kiểm:** khoản không có → 404; còn giao dịch → 422; ghi đồng thời → 409, phát hiện lúc ghi.

**Mã tham chiếu không được cấp lại** (HP-AC-03.7): index `ux_receivable_tenant_reference_code` tính cả khoản đã xoá. §6 chạy lại cho tháng đó tạo khoản mới cho ghi danh này, với mã mới.

**Muốn xoá khoản đã có giao dịch** thì huỷ từng giao dịch ở [`payments.md`](payments.md) §3 trước — cần thêm quyền `trung-tam.payments.delete`. Câu hiển thị dựng từ `messageParams` của chính lỗi.

Thông báo spec ứng với mã: hộp xác nhận — CH-TB-05; thành công — CH-TB-03; `HAS_PAYMENTS` — HP-TB-07.

---

## 9. `POST /api/v1/trung-tam/receivables/{id}/mark-paid`

**Status:** DRAFT
**Quyền:** `trung-tam.receivables.mark-paid`

*Đánh dấu đã thanh toán* thủ công (HP-US-03 phần b): ghi **một** giao dịch thu nguồn `adjustment` (*Điều chỉnh thủ công*) cho đúng phần còn nợ, kèm lý do (HP-BR-06). Không có đường *đặt trạng thái* tách khỏi tổng đã thu.

### Request

```json
{ "reason": "Phụ huynh nộp ở sổ cũ" }
```

| Field | Bắt buộc | Ghi chú |
| --- | --- | --- |
| `reason` | ✔ | Tối đa 500 ký tự, đếm trước khi cắt khoảng trắng. Lưu đã cắt khoảng trắng vào `note` của giao dịch điều chỉnh |

### Response 201

```json
{
  "success": true,
  "data": { "paymentId": "0193a7d2-6b1c-7e40-9f52-3a5c7e9b1d24", "status": "paid", "paid": 800000, "remaining": 0 },
  "error": null,
  "traceId": "d5f9b3e7a1c24d80f4a6c8e0b2d4f6a8"
}
```

Kèm header `Location: /api/v1/trung-tam/receivables/0193a6c1-3e2d-7f10-8a42-5c6e8f0a2b13/payments` — danh sách giao dịch của khoản ([`payments.md`](payments.md) §1); không có endpoint đọc một giao dịch theo `id`.

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `paymentId` | string (uuid) | Giao dịch điều chỉnh vừa ghi |
| `status` | string | Luôn `paid` |
| `paid` | number | Tổng đã thu mới — bằng `amount` của khoản |
| `remaining` | number | Luôn `0` |

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `TRUNGTAM.RECEIVABLE.NOT_FOUND` | `NotFound` | 404 | Như §5 |
| `TRUNGTAM.RECEIVABLE.ALREADY_PAID` | `BusinessRule` | 422 | Khoản đã `paid` — còn nợ bằng `0`, kể cả khoản `amount = 0` (HP-AC-03.5). Không `messageParams`. Không ghi gì |

Lỗi dữ liệu khác nằm trong `fieldErrors` của `CORE.VALIDATION.FAILED`. Mỗi khoá mang đúng một mã:

| Khoá `fieldErrors` | `code` | `messageParams` | Khi nào |
| --- | --- | --- | --- |
| `Reason` | `CORE.VALIDATION.REQUIRED` | — | Vắng, `null`, rỗng hay chỉ có khoảng trắng |
| `Reason` | `CORE.VALIDATION.MAX_LENGTH` | `MaxLength`: `"500"` | Quá 500 ký tự |

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Một trong các ca ở bảng trên. Thân không đọc được cũng ra mã này nhưng **không** kèm `fieldErrors` |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.receivables.mark-paid` |
| `CORE.CONCURRENCY.CONFLICT` | Một lệnh ghi tiền khác trên cùng khoản commit trước. Không ghi gì. FE tải lại §5 |
| `CORE.ROUTE.NOT_FOUND` | `{id}` không phải uuid, như §5 |

### Ghi chú

**Thứ tự kiểm:** thân sai → 400; khoản không có → 404; đã đóng đủ → 422; ghi đồng thời → 409, phát hiện lúc ghi.

**Ngày thu là lúc bấm.** Giao dịch điều chỉnh mang `paidAt` là thời điểm gọi; `paidDate` của nó ở [`payments.md`](payments.md) §1 là hôm nay theo giờ `+07:00`. Không nhận ngày từ request.

**Quyền riêng, tách khỏi Ghi nhận thu tiền.** Chỉ cần `trung-tam.receivables.mark-paid`, không cần `trung-tam.payments.create`. Xem giao dịch vừa sinh cần `trung-tam.payments.read`; huỷ nó — khoản quay lại `partial` hay `unpaid` — là [`payments.md`](payments.md) §3, quyền `trung-tam.payments.delete`.

**Nhật ký:** `trung-tam.receivable.mark_paid`, đích là **giao dịch** vừa sinh (§10).

Thông báo spec ứng với mã: thành công — HP-TB-05 dựng từ `data`; `CORE.VALIDATION.REQUIRED` ở `Reason` — HP-TB-04; `ALREADY_PAID` — HP-TB-06.

---

## 10. Nhật ký hoạt động của Học phí

Không phải endpoint. Mọi thao tác đổi tiền của Học phí — ở card này và ở [`payments.md`](payments.md) — ghi **tường minh** một dòng qua `IAuditTrail` của Core vào nhật ký hoạt động (HP-BR-14, HP-AC-03.9); đọc ở [`../audit-logs.md`](../audit-logs.md). Dòng ghi cùng giao dịch database với thao tác ([ADR-0025](../../adr/0025-luu-du-lieu-module-mot-transaction.md) quyết định 2) — thao tác hỏng thì không có dòng; **chưa đo**. Người làm, thời điểm, địa chỉ do Core điền.

| `actionCode` | Thao tác | `targetType` | `targetId` | `targetDisplay` | `afterValue` |
| --- | --- | --- | --- | --- | --- |
| `trung-tam.receivable.create_monthly` | §6, chỉ khi `createdCount > 0` — một dòng cho cả lượt | `trung-tam.receivable` | Tháng `YYYY-MM` — **không** phải uuid | `null` | `month` (`YYYY-MM-DD`), `classId` (`null` = mọi lớp), `created`, `existing` |
| `trung-tam.receivable.update_amount` | §7 | `trung-tam.receivable` | `id` khoản | `referenceCode` | `before`, `after` — số tiền, chuỗi; `reason` |
| `trung-tam.receivable.delete` | §8 | `trung-tam.receivable` | `id` khoản | `referenceCode` | `enrollmentId`, `billingMonth`, `amount` |
| `trung-tam.receivable.mark_paid` | §9 | `trung-tam.payment` | `id` giao dịch điều chỉnh | `referenceCode` của khoản | `receivableId`, `amount`, `source` (`adjustment`), `extra.reason` |
| `trung-tam.payment.create` | [`payments.md`](payments.md) §2 | `trung-tam.payment` | `id` giao dịch | `referenceCode` của khoản | `receivableId`, `amount`, `source`, `extra: null` |
| `trung-tam.payment.cancel` | [`payments.md`](payments.md) §3 | `trung-tam.payment` | `id` giao dịch bị huỷ | `referenceCode` của khoản | `receivableId`, `amount`, `source`, `extra.reason` — lý do huỷ |

Số tiền trong `afterValue` là chuỗi số nguyên đồng. `beforeValue` luôn `null`: giá trị trước của §7 nằm trong `afterValue.before`.

**Nhãn do FE dịch theo `actionCode`.** Màn Nhật ký hoạt động cần khoá dịch cho các mã trên và cho hai `targetType` `trung-tam.receivable`, `trung-tam.payment`.

**`mark_paid` mang đích là giao dịch, không phải khoản.** Lọc nhật ký theo khoản thì tìm `referenceCode` ở `targetDisplay` hay `receivableId` trong `afterValue`, không theo `targetId`.

**Thao tác không đổi tiền thì không ghi** qua bảng trên. Đọc, và §6 không tạo khoản nào, không để dòng. Xuất (§11) để một dòng `trung-tam.receivable.export` do khung xuất chung của Core ghi — mô tả ở §11.

---

## 11. `GET /api/v1/trung-tam/receivables/export`

**Status:** DRAFT
**Quyền:** `trung-tam.receivables.export` — quyền riêng, không đi kèm `trung-tam.receivables.read`

Xuất danh sách khoản theo **đúng bộ lọc đang xem** ra một tệp CSV hay `.xlsx` — với `status=unpaid,partial` là **danh sách nợ** (HP-AC-04.7, HP-AC-04.8, Q-23). Khuôn chung — header `X-XSRF-TOKEN` bắt buộc dù là `GET`, ba header của tệp, trần số dòng, nghĩa của dòng nhật ký: [`../exports.md`](../exports.md) §1; mục này chỉ ghi phần riêng của khoản phải thu.

### Request — query string

`sortBy`, `sortDescending`, `searchText`, `month`, `classId`, `studentId`, `status`: cùng tên, cùng luật, cùng mặc định với §1 — vắng `sortBy` thì `billingMonth` giảm dần, bỏ qua `sortDescending`. Không nhận `page`, `pageSize` — gửi kèm thì bị bỏ qua. Thêm `format` và `columns` theo [`../exports.md`](../exports.md) §1. **Không có `ids`**: màn không chọn dòng để xuất; `ids` gửi kèm bị bỏ qua, tệp vẫn theo bộ lọc.

**Allowlist cột xuất** — thứ tự dưới đây là thứ tự mặc định khi vắng `columns`:

| Khoá `columns` | Tiêu đề trong tệp | Giá trị |
| --- | --- | --- |
| `studentName` | Học sinh | Như §1 |
| `className` | Lớp | Như §1 |
| `billingMonth` | Tháng | `MM/yyyy` |
| `amount` | Phải thu | Số nguyên đồng, không dấu phân cách: `800000`. Ô số trong `.xlsx`; CSV là chữ `800000` |
| `paid` | Đã thu | Như `amount` |
| `remaining` | Còn nợ | Như `amount` |
| `status` | Trạng thái | Nhãn: `Chưa đóng` · `Đóng một phần` · `Đã đóng đủ` |
| `referenceCode` | Mã tham chiếu | Như §1. Ô định dạng văn bản trong `.xlsx`; CSV không mang định dạng |

Không có cột ghi chú, số giao dịch, ngày tạo.

### Response 200

Thân là chính tệp, tên `danh-sach-no-<yyyyMMddTHHmmssZ>.csv` hay `.xlsx` — thời điểm xuất theo UTC, cùng tên cả khi bộ lọc không phải danh sách nợ. Nhánh lỗi là envelope.

### Lỗi

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `CORE.EXPORT.TOO_MANY_ROWS` | `BusinessRule` | 422 | Số khoản khớp bộ lọc vượt trần xuất. `messageParams`: `RowCount`, `MaxRows` — [`../exports.md`](../exports.md) §1 |

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | Các ca của §1 trên `SortBy`, `Status`, `SearchText`, và tham số sai kiểu; `format` ngoài `csv` / `xlsx` — `fieldErrors["Format"]`, mã `CORE.VALIDATION.FORMAT`; `columns` có khoá ngoài allowlist trên hay khoá lặp — `fieldErrors["Columns"]`, mã `CORE.VALIDATION.FORMAT` |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.CSRF_REJECTED` | Thiếu hoặc sai `X-XSRF-TOKEN` — kể cả khi mở bằng URL |
| `CORE.AUTH.ORIGIN_REJECTED` | Header `Origin` ngoài allowlist |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.receivables.export` |

### Ghi chú

**Tệp bằng tiếng Việt, cả tiêu đề lẫn giá trị** — CH-BR-05, người dùng chốt 21/11/2026 (Q-40). Khoá `columns` trên dây vẫn là khoá kỹ thuật ở bảng trên; chỉ chữ trong tệp là tiếng Việt. Tháng định dạng cố định, không theo văn hoá của máy chủ.

**Số tiền trong `.xlsx` là ô số.** Ba cột tiền (`amount`, `paid`, `remaining`) khai `TabularColumnFormat.Number` — `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Application/Receivables/ExportReceivablesCommand.cs`, chuỗi `ReceivableRules.Money(r.Amount), TabularColumnFormat.Number`. Bộ ghi `.xlsx` của Core ghi ô số (`<c>` không có `t`, giá trị ở `<v>`, kiểu `#,##0`) **chỉ khi** giá trị là số thập phân chuẩn dạng invariant — `src/BE/Core/CoreAndSkill.Core.Infrastructure/Tabular/XlsxTabularWriter.cs`, chuỗi `internal static bool IsPlainDecimal(`; tiền nguyên đồng không dấu phân cách nên luôn thoả. Giá trị khác ghi `inlineStr` như cũ, và không bao giờ ghi công thức. Bảng tính hiện số theo vùng của máy mở tệp (vi-VN: `800.000`) và cộng được cột đó. CSV không đổi: `800000`. Mới đọc mã, chưa mở tệp thật.

**Nhật ký.** Mỗi lần xuất được cho phép để một dòng `trung-tam.receivable.export`, `targetType` `trung-tam.receivable`, `targetId` `export`; `afterValue` mang `format`, `sortBy`, `sortDescending` (đã áp mặc định), `searchText`, `month` — ngày như đã gửi, `YYYY-MM-DD`, `null` khi vắng —, `classId`, `studentId`, `status` — mảng mã, `[]` khi không lọc —, `columns` đã ghi theo thứ tự tệp, `rowCount`. Không dữ liệu của khoản hay học sinh nào. Màn Nhật ký hoạt động cần khoá dịch cho mã hành động này.

---

## 12. `GET /api/v1/trung-tam/receivables/top-debtors`

**Status:** DRAFT
**Quyền:** `trung-tam.receivables.read`

Bảng **học sinh còn nợ nhiều nhất** của trang chủ doanh thu (TC-US-06, Q-63). Không tham số, không phân trang: luôn tối đa **10** dòng. Cộng dồn **mọi tháng, mọi lớp** — không theo tháng đang chọn của trang. Khối chỉ hiện với tài khoản có `receivables.read` (Q-54, TC-AC-06.8); FE không gọi endpoint này khi thiếu quyền. Đường tĩnh `top-debtors` đứng cùng nhóm `totals`, `class-options`, `student-options` — không đụng `{id:guid}`. Đọc mã 2026-11-27: `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Endpoints/Controllers/ReceivablesController.cs`, chuỗi `[HttpGet("top-debtors")]`; câu đọc `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Infrastructure/Receivables/EfReceivableQueryService.cs`, chuỗi `public async Task<IReadOnlyList<TopDebtorDto>> GetTopDebtorsAsync(`; test tích hợp đã viết, **chưa chạy**: `TrungTamHomeEndpointsTests.cs` cùng thư mục test của module, chuỗi `TopDebtors_AggregatesPerStudent_AcrossEveryMonthAndClass`.

### Request

Không có query string. Tham số gửi kèm bị bỏ qua, không lỗi.

### Response 200

```json
{
  "success": true,
  "data": [
    {
      "studentId": "0193a4c2-5e1f-7b20-9c41-3d8e2f6a7b10",
      "studentName": "Nguyễn Văn An",
      "classCount": 1,
      "className": "Toán 9A",
      "oldestMonth": "2026-09-01",
      "monthCount": 2,
      "remaining": 1400000
    }
  ],
  "error": null,
  "traceId": "5a7c9e1b3d2f4a68b0c2d4e6f8a1b3c5"
}
```

Ví dụ là phác thảo, chưa phải response thật. `data` là mảng trần, tối đa 10 phần tử, rỗng khi không ai còn nợ (TC-AC-06.5).

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `studentId` · `studentName` | string | Học sinh; họ tên **hiện tại**. **Một dòng cho mỗi học sinh** (Q-63) |
| `classCount` | number | Số lớp khác nhau có khoản còn nợ `> 0` của học sinh |
| `className` | string \| null | Tên lớp **hiện tại** khi `classCount = 1`; `null` khi `classCount ≠ 1` — FE hiện "Nhiều lớp" (TC-AC-06.9) |
| `oldestMonth` | string | Ngày **đầu** tháng học phí **sớm nhất** còn nợ `> 0`, `YYYY-MM-DD` (TC-AC-06.10) |
| `monthCount` | number | Số tháng học phí **khác nhau** có khoản còn nợ `> 0` (TC-AC-06.10) |
| `remaining` | number | Tổng phần còn nợ **không âm của từng khoản** (HP-BR-13), mọi tháng, mọi lớp — tiền lệ HP-AC-04.3 |

**Chỉ tính** khoản chưa xoá còn nợ `> 0`; giao dịch thu đã huỷ không tính; khoản của ghi danh, học sinh hay lớp đã xoá không tính (như §1). Học sinh đóng đủ mọi khoản không có dòng (TC-AC-06.3).

**Thứ tự:** `remaining` giảm dần, hoà thì `studentName` (collation `core.vi_vn`) tăng dần rồi `studentId` (TC-AC-06.2, TC-AC-06.11). Học sinh thứ 11 trở đi không có trong response (TC-AC-06.6); trang không có "xem tất cả" ở đây — liên kết sang danh sách nợ là FE (TC-AC-06.12).

### Lỗi

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.FORBIDDEN` | Thiếu quyền `trung-tam.receivables.read` |

### Ghi chú

**Một câu truy vấn**, cộng trên cùng hình dạng nối với §1 (`JoinedQuery`) nên số `remaining` của một học sinh bằng tổng `remaining` của §1 với `studentId` và `status=unpaid,partial`. Không chạy trong giao dịch chung với [`reports.md`](reports.md) §1: hai endpoint là hai lượt gọi, một lượt ghi chen giữa có thể làm bảng nợ và các thẻ lệch nhau một nhịp — không ảnh hưởng nghĩa của từng số.
