---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Trang chủ doanh thu: tổng quan (module `trung-tam`)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (viết từ mã 2026-11-27). Card giữ `Status: DRAFT`: chưa endpoint nào được gọi thử ([`../README.md`](../README.md) §3). Tên tài nguyên `reports` và đường `/reports` giữ từ menu Báo cáo nhanh đã bỏ; ba endpoint cũ `summary`, `classes`, `export` đã gỡ (Q-66, Q-67, Q-70) — đều DRAFT, chưa ai gọi.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Action khớp route §1: `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Endpoints/Controllers/ReportsController.cs`, chuỗi `[HttpGet("overview")]` — action `GetOverview`, không khoá quyền — `[AuthenticatedOnly(`. Build sạch (`dotnet build`) | Người dùng áp `0016` của `database/scripts/modules/trung-tam/` (gỡ mục menu `trung-tam-reports`, hai khoá `reports.read`, `reports.export` và tài nguyên `trung-tam.reports`; chưa áp ở đâu), gọi thử thật, thay ví dụ bằng response thật, rồi mới lật `Status:` |
> | Thân response, bảng lỗi viết từ mã: DTO `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Application/Reports/ReportDto.cs`, chuỗi `public sealed record ReportOverviewDto(`; cửa sổ, trần, phép tính tỉ lệ, tháng nhỏ nhất `ReportRules.cs` cùng thư mục, chuỗi `public static decimal? AttendanceRateOf(`; mặc định tháng `ReportQueryHandlers.cs` cùng thư mục, chuỗi `internal sealed class GetReportOverviewQueryHandler`; giao dịch chỉ đọc và các câu đọc `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Infrastructure/Reports/EfReportQueryService.cs`, chuỗi `BeginTransactionAsync(IsolationLevel.RepeatableRead`. Trường `subjects`: `ReportDto.cs`, chuỗi `public sealed record ReportSubjectDto(`; câu đọc `EfReportQueryService.cs`, chuỗi `private async Task<List<ReportSubjectDto>> ReadSubjectsAsync(`. Test tích hợp ở `src/BE/Modules/TrungTam/Tests/CoreAndSkill.Modules.TrungTam.IntegrationTests/TrungTamHomeEndpointsTests.cs`, chuỗi `Overview_OfTheCurrentMonth_CarriesTheSeededMoney`: **đã chạy ngày 2026-11-27 trên PostgreSQL 18 trong container** (cả project 316 ca xanh) — các câu LINQ dịch được, thứ tự theo `core.vi_vn` của `subjects`, `paidBySubject`, `topClassesByPaid` đúng ở dữ liệu thử; **chưa gọi thử** trên database dev, **chưa đo** số câu truy vấn và thời gian trên dữ liệu lớn | Gọi thử thật trên database đã áp script; thay ví dụ bằng response thật |
>
> Nghiệp vụ: [`../../../spec/trung-tam-day-them/trang-chu/business-rules.md`](../../../spec/trung-tam-day-them/trang-chu/business-rules.md) (`TC-`); định nghĩa số liệu `BC-BR-02`, `BC-BR-04`, `BC-BR-05` ở [`../../../spec/trung-tam-day-them/bao-cao/business-rules.md`](../../../spec/trung-tam-day-them/bao-cao/business-rules.md). Ba số tiền đọc cùng hình dạng nối với [`receivables.md`](receivables.md) §2; bảng học sinh còn nợ là [`receivables.md`](receivables.md) §12. Quyết định module, route, chỗ đặt card: [ADR-0167](../../adr/0167-module-trung-tam-mot-khoa-ba-cach-viet-schema-trung-tam-bang-class-giu-ten-khoa-quyen-trong-migration-dau-fe-goi-http-go-module-vi-du-chua-cho-ngan-hang.md) quyết định 6; gỡ khoá, mục menu: [ADR-0168](../../adr/0168-migration-cua-module-duoc-xoa-dong-cua-chinh-module-o-bon-bang-core-khi-go-man-da-bo-theo-id-co-dinh-kem-module-key-xoa-cung-chi-tren-nhanh-du-an.md). Envelope, khuôn card, bảo mật chung: [`../README.md`](../README.md).

Trang chủ doanh thu **chỉ đọc**, không bảng riêng, không ghi gì kể cả nhật ký (TC-BR-01). Mọi số là số **suy ra lúc đọc**, không lưu. Không có endpoint xuất ở tài nguyên này. **Không có khoá quyền nào của tài nguyên `trung-tam.reports`:** người dùng đổi Q-53 ngày 27/11/2026 — trang mở cho mọi người dùng đã xác thực trong đơn vị — nên cả `trung-tam.reports.read` lẫn `trung-tam.reports.export` đã gỡ (migration `GoMenuVaKhoaBaoCao`, ADR-0168). Bảng học sinh còn nợ là endpoint khác và vẫn đòi `trung-tam.receivables.read` ([`receivables.md`](receivables.md) §12).

---

## 1. `GET /api/v1/trung-tam/reports/overview`

**Status:** DRAFT
**Quyền:** không có khoá — mọi người dùng **đã xác thực** trong đơn vị (`[AuthenticatedOnly]`, [`../../quy-uoc/be-api-controller.md`](../../quy-uoc/be-api-controller.md) §4.2); chưa đăng nhập thì 401

Mọi khối "theo tháng" của trang một lượt: học sinh đang học, chuỗi 12 tháng (phải thu, đã thu, còn nợ, điểm danh), cơ cấu đã thu theo môn, top lớp theo đã thu, cùng danh sách mọi môn để gán màu môn. Thẻ số liệu của tháng đang chọn và biến động so với tháng trước **lấy từ phần tử cuối và kế cuối của `months`** — FE tính biến động, không gọi thêm.

### Request — query string

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `month` | Tháng hiện tại, giờ `+07:00` cố định | Ngày `YYYY-MM-DD` **bất kỳ** của tháng học phí cần xem — chỉ năm, tháng được dùng. Máy chủ **không** chặn phạm vi nghiệp vụ (kể cả tháng tương lai): giới hạn 24 tháng trước tháng hiện tại do FE giữ (TC-AC-02.3). Chỉ chặn tháng mà cửa sổ 12 tháng lùi ra ngoài miền của ngày (trước `0001-12-01`) — `CORE.VALIDATION.FORMAT` |

### Response 200

```json
{
  "success": true,
  "data": {
    "month": "2026-11-01",
    "studyingStudents": 100,
    "months": [
      {
        "month": "2025-12-01",
        "receivableAmount": 31000000,
        "receivablePaid": 26350000,
        "receivableRemaining": 4650000,
        "attendancePresent": 412,
        "attendanceTotal": 470,
        "attendanceRate": 0.8766
      }
    ],
    "paidBySubject": [
      { "subjectId": "0193a4c1-3e2d-7f10-8a42-5c6e8f0a2b11", "subjectName": "Toán", "paid": 7500000 }
    ],
    "topClassesByPaid": [
      {
        "classId": "0193a4e1-7b2c-7d40-9a51-1c3e5f7a9b02",
        "className": "Toán 9A",
        "subjectId": "0193a4c1-3e2d-7f10-8a42-5c6e8f0a2b11",
        "subjectName": "Toán",
        "paid": 2000000
      }
    ],
    "subjects": [
      { "subjectId": "0193a4c1-3e2d-7f10-8a42-5c6e8f0a2b11", "subjectName": "Toán" }
    ]
  },
  "error": null,
  "traceId": "9b3d7f1a5c2e4d80b6f8a0c2e4d6f8a1"
}
```

Ví dụ là phác thảo, chưa phải response thật; `months` thật có đúng 12 phần tử.

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `month` | string | Ngày **đầu** tháng đã dùng, `YYYY-MM-DD` — kể cả khi request vắng `month` hay gửi ngày giữa tháng |
| `studyingStudents` | number | Số học sinh chưa xoá đang `studying` **hiện tại** — không theo `month` (BC-BR-02, TC-AC-01.6) |
| `months` | array | **Đúng 12 phần tử**, tăng dần theo `month`; phần tử cuối có `month` bằng `month` của response (cửa sổ trượt — Q-60). Tháng chưa có khoản hay lượt điểm danh nào **vẫn có phần tử**: tiền `0`, `attendanceRate` `null` |
| `months[].month` | string | Ngày đầu tháng học phí, `YYYY-MM-DD` |
| `months[].receivableAmount` · `receivablePaid` · `receivableRemaining` | number | Tổng phải thu, đã thu, còn nợ của mọi khoản chưa xoá thuộc tháng học phí đó (BC-BR-04) — bằng `amount`, `paid`, `remaining` của [`receivables.md`](receivables.md) §2 với đúng một bộ lọc `month` (TC-BR-02). `receivablePaid` là tổng giao dịch thu **chưa huỷ** của các khoản đó, **theo tháng học phí của khoản, không theo ngày thu** (Q-55, TC-AC-01.3). Còn nợ là tổng phần còn nợ không âm **của từng khoản** |
| `months[].attendancePresent` · `attendanceTotal` | number | Số lượt `present` và tổng lượt điểm danh (mọi trạng thái) của **mọi lớp** trong các buổi có ngày thuộc tháng đó. Buổi và dòng điểm danh đã xoá không tính |
| `months[].attendanceRate` | number \| null | `attendancePresent / attendanceTotal` dạng **tỉ lệ `0..1`** — `0.9` là 90% —, làm tròn 4 chữ số thập phân, nửa làm tròn ra xa số 0. **Gộp theo lượt** (Q-57), không trung bình tỉ lệ của lớp. `null` khi `attendanceTotal = 0`: *chưa có dữ liệu*, khác `0` (BC-BR-05, TC-AC-01.8, TC-AC-01.9). Vắng có phép và vắng không phép **không** tính là đi học |
| `paidBySubject` | array | Đã thu của **tháng `month`** theo môn **hiện tại** của lớp (Q-61): khoản → ghi danh → lớp → môn. Nhóm theo `subjectId`, không theo tên (hai môn trùng tên là hai phần). **Chỉ phần `paid > 0`**; giảm dần theo `paid`, hoà thì `subjectName` (collation `core.vi_vn`) tăng dần rồi `subjectId`. Không cắt, không gộp "Khác". Rỗng khi tháng chưa thu đồng nào |
| `topClassesByPaid` | array | **Tối đa 10** lớp có đã thu `> 0` của tháng `month` (Q-62): tổng giao dịch thu chưa huỷ của các khoản thuộc ghi danh của lớp. Giảm dần theo `paid`, hoà thì `className` (collation `core.vi_vn`) tăng dần rồi `classId`. Lớp đã thu `0` không có; không độn cho đủ 10. `subjectId`, `subjectName` là môn **hiện tại** của lớp (chuỗi rỗng nếu môn đã bị xoá — như [`classes.md`](classes.md) §1) |
| `subjects` | array | **Mọi môn chưa xoá của đơn vị**, kể cả môn chưa thu đồng nào — không theo `month`. Mỗi phần tử `subjectId`, `subjectName`. Sắp `subjectName` (collation `core.vi_vn`) tăng dần rồi `subjectId`; FE gán màu môn theo đúng thứ tự này, không tự sắp lại (spec màn `docs/Design/Screens/43-trung-tam-trang-chu-doanh-thu.md`). Môn đã xoá không có: `subjectId` của khối khác không thấy trong mảng thì FE dùng màu trung tính. Không đòi `trung-tam.subjects.read` — chỉ id và tên, các khối khác đã hiện tên môn |

**Ràng buộc nhất quán (TC-AC-05.1).** Tổng `paidBySubject[].paid` **bằng** `receivablePaid` của phần tử cuối `months`. Chỉ đúng khi mọi khoản phải thu nối được ghi danh → học sinh → lớp → môn; GD-BR-06, HS-BR-03, LH-BR-08 và chặn xoá môn đang có lớp giữ điều đó. Đối chiếu ngày 2026-11-27 trên database dev, đơn vị `DEMO` (581 khoản chưa xoá, 12 tháng 12/2025–11/2026): không khoản nào không nối được; tổng đã thu từng tháng bằng tổng qua môn. Khoản mà một mắt xích bị xoá mềm sẽ rơi khỏi **cả hai** phía cùng lúc, vì mọi khối dùng cùng các phép nối trong — chỗ này là chỗ để canh nếu một luật chặn xoá bị vượt.

### Lỗi

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.VALIDATION.FAILED` | `month` không đúng khuôn `YYYY-MM-DD`, hay trước `0001-12-01` — `CORE.VALIDATION.FORMAT` dưới khoá `Month` |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |

### Ghi chú

**Một giao dịch chỉ đọc cho mọi khối.** Các câu truy vấn chạy trong một giao dịch `REPEATABLE READ`, `READ ONLY`: một lượt ghi chen giữa **không** làm các khối lệch nhau (TC-BR-02). `studyingStudents`, `months`, `paidBySubject`, `topClassesByPaid`, `subjects` đọc từ cùng một ảnh chụp dữ liệu. Giao dịch này mở trong lớp truy vấn của module (không phải `IUnitOfWork`, vốn dành cho lệnh ghi và chạy `READ COMMITTED`) — chỗ đầu tiên của repo đọc bằng giao dịch riêng; kiến trúc sư giữ cách này kèm điều kiện ở dòng nhật ký 2026-11-27 *Giao dịch đọc riêng* ([`../../adr/nhat-ky-quyet-dinh.md`](../../adr/nhat-ky-quyet-dinh.md)).

**"Còn nợ" của tháng quá khứ là số hôm nay.** `receivableRemaining` của một tháng cũ đổi khi có giao dịch thu mới cho khoản của tháng đó — không có số cuối tháng đã chốt (TC-AC-03.8).

**Số câu truy vấn cố định** (đếm học sinh; tiền theo tháng; điểm danh theo ngày buổi; theo môn; theo lớp; tên môn của top lớp), không phụ thuộc số dòng. Theo mã, chưa đo trên dữ liệu lớn. Điểm danh gom theo **ngày buổi** rồi cộng về tháng ở bộ nhớ — tối đa 366 dòng cho cửa sổ 12 tháng.

**Không có** ở endpoint này: bảng theo lớp, sĩ số, ngày xem, tìm tên lớp (Q-66), xuất tệp (Q-67), bộ lọc theo môn, lớp, học sinh (Q-68), mục tiêu đi học (Q-65), quá hạn (Q-64).
