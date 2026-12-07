---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Trang chủ nông nghiệp: dashboard đơn vị và trang của tài khoản Nông hộ (module `nong-nghiep`, pha 6)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, lượt trang chủ + lời đọc tra cứu, 2026-11-29). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Hai action khớp route §1, §2 — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/HomeControllers.cs`, chuỗi `[HttpGet("overview")]` và `[HttpGet("farmer")]` (đều `[AuthenticatedOnly(`); truy vấn, DTO, quyền từng khối — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Home/HomeQueries.cs`, chuỗi `internal sealed class GetHomeOverviewQueryHandler(` và `internal sealed class GetHomeFarmerQueryHandler(`; câu gom nhóm ở SQL — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Home/EfHomeQueryService.cs`, chuỗi `internal sealed class EfHomeQueryService(`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/HomeEndpointsTests.cs`, chuỗi `Overview_CountsEveryBlockFromTheRealData_AndTheFivePartsOfTasksAddUpToTheTotal_TC_AC_02_1_to_02_5` (đọc mã 2026-11-29). Test của project module xanh trên PostgreSQL thật qua Docker, gồm cửa sổ 12 tháng, bảng mười dòng, quyền từng khối, trang Nông hộ chỉ đếm hộ mình. Build sạch | Người dùng gọi thử thật trên database dev (không có script mới), thay ví dụ bằng response thật rồi lật `Status:`. **Chưa gọi thử trên database dev, chưa đo thời gian trên dữ liệu lớn.** Ngoại lệ `[AuthenticatedOnly]`: [ADR-0182](../../adr/0182-nhanh-du-an-trang-chu-nong-nghiep-va-o-chon-nguoi-phu-trach-mang-authenticated-only-quyen-that-kiem-o-handler-ba-ngoai-le-co-ten.md) (2026-11-28); chuỗi lý do và chú thích trong mã còn chờ trỏ tới ADR đó |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/trang-chu/business-rules.md`](../../../spec/nong-nghiep/trang-chu/business-rules.md) (`TC-US-01…03`, `TC-BR-01…06`; giả định ⏳ `P6-Q14`, `P6-Q15`, `P6-Q22`). Màn: [`../../Design/Screens/79-nong-nghiep-trang-chu-nong-nghiep.md`](../../Design/Screens/79-nong-nghiep-trang-chu-nong-nghiep.md). Quyết định: [ADR-0179](../../adr/0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md) (phạm vi nông hộ), [ADR-0175](../../adr/0175-nhanh-du-an-tong-quan-trang-chu-mo-cho-moi-nguoi-dung-don-vi-bang-authenticated-only-go-khoa-reports.md) (trang chủ không khoá quyền riêng — tham khảo, spec `trang-chu/` thắng khi khác). Card đi cùng: [`tasks.md`](tasks.md), [`seasons.md`](seasons.md), [`control-assessments.md`](control-assessments.md), [`me-household.md`](me-household.md).

Hai endpoint **chỉ đọc**, không bảng riêng, không ghi gì kể cả nhật ký (`TC-` mục *Dữ liệu*). Mọi số là số **suy ra lúc đọc**, tính ở SQL (gom nhóm, không nạp bản ghi lên bộ nhớ). **Không có khoá quyền của trang** (`TC-BR-01`): hai endpoint mở cho mọi người dùng đã đăng nhập của đơn vị. **Mỗi khối** có điều kiện riêng: người gọi phải có quyền `read` của tài nguyên nguồn (bảng dưới); thiếu quyền thì trường của khối đó là **`null`** — "không vẽ khối", không lỗi, không 403 (`TC-BR-02`, `TC-AC-02.8`). Người dùng không có quyền nguồn nào nhận mọi khối `null` và 200 (`TC-AC-01.2`) — FE rơi về trang chào của Core.

| Khối (trường `data`) | Cần quyền `read` của | Phạm vi |
| --- | --- | --- |
| `seasonsRunning`, `seasonsByStatus` | `seasons` | Đơn vị; tài khoản liên kết nông hộ: mùa vụ có vườn của hộ |
| `overdueTasks`, `pendingTasks`, `tasksByStatus`, `topOverdueTasks` | `tasks` | Đơn vị; tài khoản liên kết: công việc của hộ |
| `pendingRequisitions` | `material-requisitions` | Đơn vị; tài khoản liên kết: phiếu của hộ |
| `pendingProduceReceipts` | `produce-receipts` | Đơn vị (chứng từ kho không có chủ thể nông hộ) |
| `households` | `households` | Đơn vị; tài khoản liên kết: chính hộ đó |
| `plotAreaHa` | `plots` | Đơn vị; tài khoản liên kết: vườn của hộ |
| `diaryMonths` | `disease-diaries` | Đơn vị; tài khoản liên kết: nhật ký của hộ |

Tên khoá quyền đầy đủ: `nong-nghiep.<tài nguyên>.read` — danh mục ở [`../../../spec/nong-nghiep/README.md`](../../../spec/nong-nghiep/README.md) §3. Người dùng mang cờ toàn quyền của đơn vị được mọi khối (quyền hiệu lực là cả danh mục).

---

## 1. `GET /api/v1/nong-nghiep/home/overview`

**Status:** DRAFT
**Quyền:** không có khoá — mọi người dùng **đã xác thực** trong đơn vị (`[AuthenticatedOnly]`, [`../../quy-uoc/be-api-controller.md`](../../quy-uoc/be-api-controller.md) §4.2); từng khối đòi quyền nguồn ở bảng trên. Chưa đăng nhập thì 401

Mười một chỉ số của dashboard đơn vị trong **một lượt** (`TC-US-02`): bảy thẻ số, ba biểu đồ, một bảng. Không tham số: **không chọn tháng, không bộ lọc thời gian** (`TC-BR-03`).

### Request

Không có tham số.

### Response 200

```json
{
  "success": true,
  "data": {
    "asOf": "2026-11-28",
    "seasonsRunning": 4,
    "overdueTasks": 3,
    "pendingTasks": 5,
    "pendingRequisitions": 1,
    "pendingProduceReceipts": 2,
    "households": { "active": 12, "productionGroups": 3 },
    "plotAreaHa": 8.5,
    "tasksByStatus": { "notStarted": 10, "pending": 5, "rework": 1, "overdue": 3, "completed": 20 },
    "seasonsByStatus": { "created": 1, "inSeason": 4, "completed": 2, "cancelled": 0 },
    "diaryMonths": [
      { "month": "2025-12-01", "count": 0 },
      { "month": "2026-01-01", "count": 3 }
    ],
    "topOverdueTasks": [
      {
        "id": "0193a4f0-1c2b-7e40-8a11-6f2e3d4c5b01",
        "name": "Bón phân",
        "seasonId": "0193a4e0-2d3c-7f51-9b22-7a3f4e5d6c02",
        "seasonName": "Tía tô vụ xuân",
        "plotId": "0193a4d0-3e4d-7a60-8c33-8b4a5f6e7d03",
        "plotName": "Vườn A",
        "householdId": "0193a4d0-4f5e-7b71-9d44-9c5b6a7f8e04",
        "householdName": "Nguyễn Thị Xuân",
        "plannedEndDate": "2026-11-20",
        "daysOverdue": 8
      }
    ]
  },
  "error": null,
  "traceId": "9b3d7f1a5c2e4d80b6f8a0c2e4d6f8a1"
}
```

Ví dụ là phác thảo, chưa phải response thật; `diaryMonths` thật có đúng 12 phần tử.

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `asOf` | string `yyyy-MM-dd` | Ngày "hôm nay" theo giờ Việt Nam (`+07:00` cố định) mà mọi số dưới đây tính theo. Không có khối nào mang trường này `null` |
| `seasonsRunning` | number \| null | Chỉ số 1 — mùa vụ `status = IN_SEASON`. `null` khi thiếu `seasons.read` |
| `overdueTasks` | number \| null | Chỉ số 2 — công việc **Quá hạn** theo định nghĩa của [`tasks.md`](tasks.md) §0 (`CV-BR-07`: `status ∈ {NOT_STARTED, REWORK}` và `plannedEndDate < asOf`); trang chủ không tự tính khác (`TC-BR-05`). `null` khi thiếu `tasks.read` |
| `pendingTasks` | number \| null | Chỉ số 3 — `PENDING_APPROVAL` + `PENDING_EXTRA` (cùng nhóm `PENDING` của [`tasks.md`](tasks.md) §2). `null` khi thiếu `tasks.read` |
| `pendingRequisitions` | number \| null | Chỉ số 4 — phiếu yêu cầu cấp phát `status = PENDING`. `null` khi thiếu `material-requisitions.read` |
| `pendingProduceReceipts` | number \| null | Chỉ số 5 — phiếu nhập kho nông sản `status = PENDING_RECEIPT` (*Chờ duyệt kho nhận*, [`produce-receipts.md`](produce-receipts.md) §0): `itemKind = PRODUCE`, `docType = RECEIPT`. Đếm trên lõi chứng từ kho dùng chung, không đọc bảng riêng của pha 5. `null` khi thiếu `produce-receipts.read` |
| `households` | object \| null | Chỉ số 6. `null` khi thiếu `households.read` |
| `households.active` | number | Nông hộ `isActive = true` (hộ ngừng hoạt động không đếm — `TC-AC-02.3`) |
| `households.productionGroups` | number | Số nhóm sản xuất **khác nhau** của các hộ đang hoạt động đó; hộ đã *Loại bỏ khỏi nhóm* (không nhóm) không góp vào số này |
| `plotAreaHa` | number \| null | Chỉ số 7 — tổng `areaHa` của vườn `isActive = true` (vườn ngừng không tính — `TC-AC-02.4`); `0` khi chưa có vườn. FE định dạng số, đơn vị `ha`. `null` khi thiếu `plots.read` |
| `tasksByStatus` | object \| null | Chỉ số 8 — **năm phần loại nhau**, tổng **bằng** tổng số công việc (`TC-AC-02.2`). `null` khi thiếu `tasks.read` |
| `tasksByStatus.notStarted` | number | `NOT_STARTED` chưa quá hạn |
| `tasksByStatus.pending` | number | `PENDING_APPROVAL` + `PENDING_EXTRA` |
| `tasksByStatus.rework` | number | `REWORK` chưa quá hạn |
| `tasksByStatus.overdue` | number | Quá hạn (`NOT_STARTED` hay `REWORK` mà quá hạn) — **bằng** `overdueTasks`. Khác `summary` của [`tasks.md`](tasks.md) §3: ở đó nhóm `notStarted`, `rework` còn chứa việc quá hạn, ở đây thì không, để năm phần cộng ra tổng |
| `tasksByStatus.completed` | number | `COMPLETED` |
| `seasonsByStatus` | object \| null | Chỉ số 9 — **đủ bốn khoá**, giá trị `0` khi không có (`TC-AC-02.1`): `created`, `inSeason`, `completed`, `cancelled`. `null` khi thiếu `seasons.read` |
| `diaryMonths` | array \| null | Chỉ số 10 — **đúng 12 phần tử**, tăng dần theo tháng, phần tử cuối là tháng của `asOf` (cửa sổ cố định, `TC-BR-03`, `TC-AC-02.6`). Tháng không có nhật ký **vẫn có phần tử** với `count = 0`. `null` khi thiếu `disease-diaries.read` |
| `diaryMonths[].month` | string | Ngày **đầu** tháng, `yyyy-MM-dd` |
| `diaryMonths[].count` | number | Số nhật ký dịch bệnh có `recordedDate` thuộc tháng đó |
| `topOverdueTasks` | array \| null | Chỉ số 11 — **tối đa 10** công việc quá hạn, số ngày quá hạn **giảm dần** (tức `plannedEndDate` tăng dần), hoà thì theo `id`. Rỗng khi không có việc quá hạn (khác `null`). `null` khi thiếu `tasks.read` |
| `topOverdueTasks[].id`, `name` | string | Công việc |
| `topOverdueTasks[].seasonId`, `seasonName` | string | Mùa vụ |
| `topOverdueTasks[].plotId`, `plotName` | string | Vườn |
| `topOverdueTasks[].householdId`, `householdName` | string | Nông hộ — FE hiện thành chữ phụ dưới tên vườn khi người xem không bị giới hạn theo hộ |
| `topOverdueTasks[].plannedEndDate` | string | `yyyy-MM-dd`, đã qua |
| `topOverdueTasks[].daysOverdue` | number | `asOf − plannedEndDate` tính theo ngày, `≥ 1` |

Đích khi bấm thẻ ("Xem tất cả" của bảng 11, thẻ 2, 3…) dùng tên tham số lọc có sẵn của card danh sách: công việc quá hạn là `status=OVERDUE` ([`tasks.md`](tasks.md) §2), chờ duyệt là `status=PENDING`, mùa vụ đang chạy là bộ lọc trạng thái của [`seasons.md`](seasons.md).

### Lỗi

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |

Endpoint **không có** mã lỗi riêng và **không trả `CORE.AUTH.FORBIDDEN`**: thiếu quyền một khối là trường `null`, không phải lỗi.

---

## 2. `GET /api/v1/nong-nghiep/home/farmer`

**Status:** DRAFT
**Quyền:** không có khoá — mọi người dùng đã xác thực (`[AuthenticatedOnly]`); từng khối đòi quyền nguồn ở bảng đầu tệp

Trang của **tài khoản liên kết nông hộ** (`TC-US-03`, `CH-BR-13`): số của **đúng hộ mình** — phạm vi nông hộ của [ADR-0179](../../adr/0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md) áp trên mọi truy vấn, không có tham số nào mở rộng được. **Không biểu đồ.** Tài khoản **không** liên kết hộ nào gọi endpoint này nhận `data: null` (cùng quy ước [`me-household.md`](me-household.md): `null` nghĩa là không giới hạn, không phải lỗi) — FE chọn hình theo `me/household` nên chuyện này chỉ xảy ra khi liên kết bị gỡ giữa phiên.

### Request

Không có tham số.

### Response 200

```json
{
  "success": true,
  "data": {
    "asOf": "2026-11-28",
    "household": {
      "householdId": "0193a4d0-4f5e-7b71-9d44-9c5b6a7f8e04",
      "householdCode": "NH-0001",
      "householdName": "Nguyễn Thị Xuân",
      "isActive": true,
      "productionGroupId": "0193a4d0-2d3c-7f51-9b22-7a3f4e5d6c02",
      "productionGroupName": "Nhóm sản xuất lúa Phước Lý"
    },
    "plots": { "count": 1, "areaHa": 1.9 },
    "seasonsParticipating": 1,
    "todoTasks": 2,
    "overdueTasks": 1,
    "pendingRequisitions": 0,
    "todoList": [
      {
        "id": "0193a4f0-1c2b-7e40-8a11-6f2e3d4c5b01",
        "name": "Bón phân",
        "seasonId": "0193a4e0-2d3c-7f51-9b22-7a3f4e5d6c02",
        "seasonName": "Tía tô vụ xuân",
        "plotId": "0193a4d0-3e4d-7a60-8c33-8b4a5f6e7d03",
        "plotName": "Vườn A",
        "plannedEndDate": "2026-11-20",
        "status": "NOT_STARTED",
        "displayStatus": "OVERDUE"
      }
    ],
    "recentAssessments": [
      {
        "id": "0193a500-5a6b-7c82-8e55-0d6c7b8a9f05",
        "controlPlanId": "0193a4ff-6b7c-7d93-9f66-1e7d8c9b0a06",
        "controlPlanName": "Kiểm tra vệ sinh vườn quý 4",
        "completedAt": "2026-11-25T03:12:00+00:00",
        "scorePercent": 82.5,
        "passed": true
      }
    ]
  },
  "error": null,
  "traceId": "9b3d7f1a5c2e4d80b6f8a0c2e4d6f8a1"
}
```

Ví dụ là phác thảo, chưa phải response thật.

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `asOf` | string `yyyy-MM-dd` | Như §1 |
| `household` | object | Hồ sơ tóm tắt của hộ — **luôn có** (không theo quyền): đủ cho mô tả đầu trang, cảnh báo hộ ngừng hoạt động và để không phải gọi thêm `me/household` |
| `household.isActive` | boolean | `false` thì FE hiện cảnh báo "chưa tạo được chứng từ mới" (`TC-AC-03.6`) |
| `household.productionGroupId`, `productionGroupName` | string \| null | `null` khi hộ đã bị *Loại bỏ khỏi nhóm* — FE ghi "Chưa thuộc nhóm nào"; các số vườn của hộ vẫn có (`TC-AC-03.5`) |
| `plots` | object \| null | Thẻ *Vườn của tôi*: `count` vườn `isActive`, `areaHa` tổng diện tích của chúng. `null` khi thiếu `plots.read` |
| `seasonsParticipating` | number \| null | Mùa vụ `IN_SEASON` **có vườn của hộ** (qua bảng vườn-mùa vụ, không qua nhóm). `null` khi thiếu `seasons.read` |
| `todoTasks` | number \| null | Công việc `NOT_STARTED` + `REWORK` của hộ (kể cả quá hạn). `null` khi thiếu `tasks.read` |
| `overdueTasks` | number \| null | Công việc quá hạn của hộ — cùng định nghĩa §1. Là phần của `todoTasks`, không cộng thêm. `null` khi thiếu `tasks.read` |
| `pendingRequisitions` | number \| null | Phiếu yêu cầu cấp phát `PENDING` của hộ. `null` khi thiếu `material-requisitions.read` |
| `todoList` | array \| null | **Tối đa 10** công việc `NOT_STARTED` + `REWORK` của hộ, sắp `plannedEndDate` tăng dần (việc quá hạn tự đứng đầu), hoà thì `id`. Rỗng khi không có việc. `null` khi thiếu `tasks.read` |
| `todoList[].status` | string | `NOT_STARTED` · `REWORK` ([`tasks.md`](tasks.md) §0) |
| `todoList[].displayStatus` | string | `OVERDUE` khi quá hạn, còn lại bằng `status` — như [`tasks.md`](tasks.md) §0 |
| `recentAssessments` | array \| null | **Tối đa 5** phiếu đánh giá `COMPLETED` của hộ, `completedAt` giảm dần. Rỗng khi chưa có. `null` khi thiếu `control-assessments.read` — vai trò *Nông hộ* gợi ý ở README §5 **không** có quyền này nên `null` là trường hợp thường (`TC-AC-03.4`) |
| `recentAssessments[].scorePercent` | number \| null | 0–100, 2 số thập phân |
| `recentAssessments[].passed` | boolean \| null | `true` Đạt, `false` Không đạt |

Hai lối tắt của trang (*Hồ sơ nông hộ của tôi*, *Nhật ký dịch bệnh*) không có trường ở đây: FE tự quyết theo tập quyền của phiên.

### Lỗi

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |

Endpoint **không có** mã lỗi riêng.

---

## Ghi chú cho FE

- **Chọn hình trang chủ:** gọi `me/household` ([`me-household.md`](me-household.md)): có `data` thì dựng trang Nông hộ bằng §2, `null` thì dựng dashboard đơn vị bằng §1. Khối `null` là *không vẽ*; mọi khối `null` thì trang chào của Core (`TC-AC-01.2`, `TC-AC-03.7`).
- **Một lời gọi cho cả trang**, nên lỗi mạng là lỗi cả trang; spec màn 79 *Cần chốt* 4 (thử lại một khối hay cả lô) do FE chọn — BE trả đủ trong một lượt, không có endpoint theo từng khối.
- **Số ở máy chủ, định dạng ở FE:** `plotAreaHa`, `areaHa` là số thập phân, FE định dạng `8,5 ha`; `asOf` để FE dựng tên ngày; nhãn trạng thái là việc của FE (`FixedChoices` chỉ trả mã).
- **Các lần đánh giá của một nông hộ** (section ở chi tiết nông hộ, màn 50) **không có endpoint riêng**: dùng `GET control-assessments?householdId=<id>&status=COMPLETED&sortBy=completedAt&sortDescending=true` ở [`control-assessments.md`](control-assessments.md) §1 — đúng cột *Kế hoạch*, *Ngày hoàn thành*, *Điểm*, *Kết quả* (`controlPlanName`, `completedAt`, `scorePercent`, `passed`), đòi `control-assessments.read`, và tài khoản liên kết chỉ thấy phiếu của hộ mình (phiếu mang chủ thể nông hộ, ADR-0179).
- **Không có** ở hai endpoint: bộ lọc thời gian, chọn tháng, chỉ số Pha 6 (kiểm soát nội bộ, thông báo), tồn kho thấp (`TC` mục *KHÔNG*).
- **Tài khoản vận hành chưa làm việc trong đơn vị nào** không phải đơn vị cho truy vấn: FE giữ trang chào của Core (spec màn 79 mục *không quyền* (4)); BE không đặc tả ca này.

## Ghi chú cho BE

- **Số câu truy vấn cố định**, không phụ thuộc số dòng: một lần đọc tập quyền hiệu lực, rồi mỗi khối một câu gom nhóm hoặc đếm ở SQL (công việc gom theo trạng thái + cờ quá hạn; mùa vụ gom theo trạng thái; nhật ký gom theo tháng, 12 dòng; bảng 11 là `Take(10)`). Các khối đọc rời nhau, không bọc một giao dịch `REPEATABLE READ` như [`reports.md`](reports.md): ba chỉ số của trang chủ nông nghiệp là số đếm độc lập, không có ràng buộc nhất quán chéo kiểu "tổng theo môn bằng tổng đã thu".
- **`[AuthenticatedOnly]` ở hai action này là ngoại lệ có tên mới** của `be-api-controller.md` §4.2 (bên cạnh ADR-0178 và `me/household`) — lý do ở `TC-BR-01`; chốt ở [ADR-0182](../../adr/0182-nhanh-du-an-trang-chu-nong-nghiep-va-o-chon-nguoi-phu-trach-mang-authenticated-only-quyen-that-kiem-o-handler-ba-ngoai-le-co-ten.md), test `OnlyTheNamedEndpoints_AreAuthenticatedOnly_AndNoneIsAnonymous` đã liệt kê hai action này kèm chú thích.
