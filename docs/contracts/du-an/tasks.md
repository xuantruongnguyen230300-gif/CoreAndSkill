---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Công việc (module `nong-nghiep`, pha 2)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, lượt Công việc + Nhật ký dịch bệnh + Dự báo sản lượng, 2026-11-28). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Controller — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/TasksController.cs`, chuỗi `private const string TasksRoute = NongNghiepRoutes.V1 + "/tasks";`; vòng đời, Quá hạn tính khi đọc — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/Seasons/SeasonTask.cs`, chuỗi `public bool IsOverdue(DateOnly today)`; lệnh ghi — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Tasks/TaskCommands.cs`, chuỗi `internal sealed class CreateTaskCommandHandler(`; đọc và số đếm — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Tasks/EfTaskServices.cs`, chuỗi `internal sealed class EfTaskQueryService(`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/TaskEndpointsTests.cs`, chuỗi `Report_OfATaskWithTheApprovalFlag_GoesPending_ThenAnotherUserApproves_CV_AC_03_1_03_4`, và `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/TaskDomainTests.cs`, chuỗi `Overdue_IsComputedFromThePlannedEnd_ForNotStartedAndRework_ButNeverForPendingOrCompleted_CV_BR_07` (đọc mã 2026-11-28). Test của project module xanh trên PostgreSQL thật qua Docker | Người dùng áp script `0010__nong-nghiep__them-bang-cong-viec-nhat-ky-du-bao.sql` (**chưa áp**; cần `0009` trước) lên database dev, gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:`; hình dạng dưới đây không đổi. **Chưa gọi thử trên database dev** |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/cong-viec/business-rules.md`](../../../spec/nong-nghiep/cong-viec/business-rules.md). Màn: [`../../Design/Screens/57-nong-nghiep-cong-viec.md`](../../Design/Screens/57-nong-nghiep-cong-viec.md), [`../../Design/Screens/60-nong-nghiep-man-nong-ho-pha2.md`](../../Design/Screens/60-nong-nghiep-man-nong-ho-pha2.md). Quyết định: [ADR-0177](../../adr/0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md), [ADR-0179](../../adr/0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md). Card đi cùng: [`seasons.md`](seasons.md), [`production-processes.md`](production-processes.md).

Đường dẫn `/api/v1/nong-nghiep/tasks`; quyền `nong-nghiep.tasks.{read,create,update,report,approve}`. **Không có `DELETE`** (`CV-BR-14`). Tham số danh sách, `fieldErrors`, `version` theo [`../README.md`](../README.md) §8 và [`catalog.md`](catalog.md) §0. Không nhập/xuất tệp; không tệp đính kèm ở bản đầu (như `P2-Q36`: chưa có hợp đồng tệp cho nghiệp vụ này); không thông báo tự động (`P2-Q33`).

## 0. Mô hình và vòng đời

Mỗi dòng công việc gắn **một mùa vụ, một nông hộ, một vườn** (`CV-BR-04`). Hai nguồn: `PROCESS` (Khởi chạy sinh: công việc mẫu × vườn) và `EXTRA` (phát sinh, kèm `reason`). Phát sinh cho N vườn sinh **N dòng** độc lập.

| `status` (lưu) | Nhãn | Ý nghĩa | Chuyển tới |
| --- | --- | --- | --- |
| `NOT_STARTED` | Chưa thực hiện | Trạng thái đầu | `PENDING_APPROVAL` (báo hoàn thành, việc có cờ *Cần phê duyệt*) hoặc `COMPLETED` (báo hoàn thành, không cờ) |
| `PENDING_EXTRA` | Chờ duyệt phát sinh | Việc phát sinh do **nông hộ** tạo khi quy trình đã ghim bật `requireTaskApproval`; **chưa được làm** | `NOT_STARTED` (Duyệt). Chưa có Từ chối (`P2-Q43`) |
| `PENDING_APPROVAL` | Chờ duyệt | Đã báo hoàn thành, chờ người có `approve` | `COMPLETED` (Duyệt), `REWORK` (Yêu cầu làm lại) |
| `REWORK` | Yêu cầu làm lại | Có `reworkReason` | `PENDING_APPROVAL` hoặc `COMPLETED` (báo lại) |
| `COMPLETED` | Hoàn thành | Cuối, chỉ xem | — |

- **Quá hạn là nhãn TÍNH khi đọc, không phải trạng thái lưu** (`CV-BR-07`): `isOverdue = status ∈ {NOT_STARTED, REWORK} ∧ plannedEndDate < hôm nay (giờ Việt Nam)`. `PENDING_APPROVAL`, `PENDING_EXTRA` **không bao giờ** Quá hạn (`P2-Q43`). `displayStatus` = `OVERDUE` khi `isOverdue`, còn lại bằng `status`.
- **"Chờ duyệt" gộp** `PENDING_APPROVAL` và `PENDING_EXTRA` ở bộ lọc `status=PENDING` và ở số đếm; hàng vẫn mang nhãn riêng qua `status`.
- **Mùa vụ phải `IN_SEASON`** cho mọi lệnh ghi (`CV-BR-12`): mùa vụ khác là `NONGNGHIEP.TASK.SEASON_NOT_IN_SEASON` (422, `messageParams.Status`).
- **Phạm vi nông hộ** ([ADR-0179](../../adr/0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md), `CV-BR-15`): công việc mang `household_id` của chính nó. Tài khoản liên kết một nông hộ **chỉ thấy** việc của hộ mình (việc hộ khác là `NONGNGHIEP.TASK.NOT_FOUND` 404), **báo hoàn thành** và **tạo việc phát sinh** cho vườn của hộ mình; **không** Duyệt, Yêu cầu làm lại, Sửa (`NONGNGHIEP.SCOPE.LINKED_ACCOUNT_READ_ONLY` 403). Hai cờ `isRequired`, `needsTechnicalCheck` của việc phát sinh do hộ tạo **luôn `false`** (`CV-BR-16`, bỏ qua giá trị gửi lên). Hộ có `householdIsActive = false`: **không** tạo việc phát sinh (`NONGNGHIEP.TASK.HOUSEHOLD_INACTIVE`, 422), **vẫn** báo hoàn thành (`CV-BR-17`).
- **Người báo thay:** người không bị giới hạn phạm vi có `report` báo được việc của mọi hộ (`P2-Q52`); `reportedBy` ghi người thật báo.
- **Đơn vị cơ sở** (`baseUnit`): lấy theo **loài** của mùa vụ (`cay`, `cong`, `goc`, `ha`, `m2`), chỉ đọc (`P2-Q40`). Nhu cầu vật tư = `norm × plotAreaHa`.
- **Việc mẫu không sao chép định mức, vật tư:** việc `PROCESS` đọc `laborCostType`, `laborNorm`, `materials` từ công việc mẫu của phiên bản đã ghim qua `TemplateItemId`; việc `EXTRA` lưu của chính nó.
- Hoàn thành mùa vụ ([`seasons.md`](seasons.md)) đếm việc **bắt buộc** chưa `COMPLETED` từ chính bảng này (kể cả `PENDING_EXTRA`).

## 1. Hình dạng một công việc — `items[]` của §2 và `data` của §4

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | string (uuid) | |
| `seasonId`, `seasonName`, `seasonStatus` | | Đọc ghép |
| `householdId`, `householdCode`, `householdName`, `householdIsActive` | | |
| `plotId`, `plotCode`, `plotName`, `plotAreaHa` | | |
| `source` | string | `PROCESS` · `EXTRA` |
| `reason` | string \| null | Mã lý do phát sinh (§5); `null` ở việc `PROCESS` |
| `name` | string | ≤ 200 |
| `instruction` | string \| null | ≤ 1000 |
| `isRequired`, `needsTechnicalCheck`, `needsApproval` | boolean | Việc `PROCESS` chép từ công việc mẫu; việc `EXTRA` có `needsApproval = false` |
| `plannedStartDate`, `plannedEndDate` | string `yyyy-MM-dd` | |
| `actualDate` | string \| null | Ngày thực hiện (khi báo hoàn thành) |
| `status` | string | §0 |
| `isOverdue`, `displayStatus` | boolean, string | §0 — tính khi đọc |
| `reportNote` | string \| null | ≤ 500 |
| `reportedBy`, `reportedAt` | string \| null | |
| `approvedBy`, `approvedAt` | string \| null | Ghi khi Duyệt thành `COMPLETED` |
| `reworkReason` | string \| null | Lý do làm lại hiện tại, ≤ 500; xoá khi báo lại |
| `createdAt`, `createdBy`, `updatedAt`, `updatedBy`, `version` | | Như [`catalog.md`](catalog.md) §0 |
| `baseUnit` | string | **Chỉ chi tiết.** Mã đơn vị cơ sở |
| `laborCostType`, `laborNorm` | string \| null, number \| null | **Chỉ chi tiết.** Chữ tự do ≤ 100; định mức giờ trên một đơn vị cơ sở |
| `materials` | array | **Chỉ chi tiết.** `[{ materialGroup, materialId, materialCode, materialName, materialIsActive, unit, norm, requirement }]` — `requirement = norm × plotAreaHa` |

## 2. `GET /api/v1/nong-nghiep/tasks`

**Status:** DRAFT
**Quyền:** `nong-nghiep.tasks.read`

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `page` · `pageSize` · `sortDescending` | `1` · `20` · `false` | Theo [`../README.md`](../README.md) §8 |
| `sortBy` | `plannedEndDate` | Allowlist: `name`, `householdName`, `plotName`, `seasonName`, `plannedEndDate`, `actualDate`, `status`. Ngoài allowlist là 400 |
| `searchText` | — | Khớp một phần **tên công việc hoặc tên nông hộ**, không phân biệt hoa thường và dấu (`CV-AC-01.3`; hộ liên kết: tên hộ khác không có nên chỉ tên việc khớp). ≤ 100 ký tự |
| `source` | — | `PROCESS` · `EXTRA`; ngoài hai mã là `CORE.VALIDATION.FORMAT` |
| `status` | — | Lặp được, **HOẶC**: `NOT_STARTED`, `PENDING` (gộp hai trạng thái chờ duyệt), `REWORK`, `OVERDUE`, `COMPLETED`. Các nhóm **không loại nhau**: việc `REWORK` quá hạn khớp cả `REWORK` lẫn `OVERDUE` |
| `seasonId`, `plotId`, `householdId`, `productionGroupId` | — | Lọc theo id |
| `plannedFrom` · `plannedTo` | — | `yyyy-MM-dd`, có thể chỉ một đầu; khớp khi `[plannedStartDate, plannedEndDate]` **giao** khoảng lọc. `from > to` là `CORE.VALIDATION.DATE_RANGE_INVALID` ở khoá `PlannedTo` |
| `doneFrom` · `doneTo` | — | Lọc theo `actualDate` (việc chưa có ngày thực hiện bị loại khi đặt một đầu). Đảo là lỗi ở khoá `DoneTo` |

`data` = `{ items, page, pageSize, totalCount }`; `items[]` là §1 **không** có `baseUnit`, `laborCostType`, `laborNorm`, `materials`. Lỗi: `CORE.VALIDATION.FAILED`, `CORE.AUTH.NOT_AUTHENTICATED`, `CORE.AUTH.FORBIDDEN`.

## 3. `GET /api/v1/nong-nghiep/tasks/summary` — số đếm cho `Segmented` và `Tabs`

**Status:** DRAFT
**Quyền:** `nong-nghiep.tasks.read`

Cùng bộ lọc §2 **trừ** `status`, `page`, `pageSize`, `sortBy` (số đếm của từng tab là số việc khớp nguồn và bộ lọc khác, `CV-AC-01.4`, `01.6`):

```json
{ "all": 42, "notStarted": 30, "pending": 3, "rework": 2, "overdue": 5, "completed": 7 }
```

`pending` gộp hai trạng thái chờ duyệt; `rework` và `overdue` có thể chồng nhau (§2). Rỗng: mọi số `0`.

## 4. `GET /api/v1/nong-nghiep/tasks/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.tasks.read`

`data` là §1 **đủ** field. Lỗi: `NONGNGHIEP.TASK.NOT_FOUND` (404) — không có, của đơn vị khác, hay (tài khoản liên kết) của hộ khác; `CORE.ROUTE.NOT_FOUND` khi `{id}` không phải uuid.

## 5. `POST /api/v1/nong-nghiep/tasks` — Thêm công việc phát sinh

**Status:** DRAFT
**Quyền:** `nong-nghiep.tasks.create`

```json
{
  "seasonId": "0193a4d0-7b10-7a60-8c33-8b4a5f6e7d10",
  "reason": "DISEASE_PEST",
  "name": "Phun thuốc xử lý sâu",
  "instruction": "Phun vào buổi chiều",
  "isRequired": false,
  "needsTechnicalCheck": false,
  "plannedStartDate": "2027-04-10",
  "plannedEndDate": "2027-04-12",
  "laborCostType": "Công phun thuốc",
  "laborNorm": 4,
  "materials": [{ "materialGroup": "PESTICIDE", "materialId": "0193a4d0-…", "norm": 1.5 }],
  "plotIds": ["0193a4d0-6c11-7a60-8c33-000000000001"]
}
```

| Field | Bắt buộc | Ghi chú |
| --- | :---: | --- |
| `seasonId` | ✔ | Mùa vụ **có**, trong phạm vi người gọi, `IN_SEASON` (`CV-AC-04.5`) |
| `reason` | ✔ | 14 mã: `DISEASE_PEST` Dịch bệnh, dịch hại · `WEATHER` Thiên tai, thời tiết · `SCALE_UP` Mở rộng quy mô · `SCALE_DOWN` Thu hẹp quy mô · `GROWTH_VARIATION` Biến động sinh trưởng · `DRAINAGE` Thoát nước / chống úng · `INFRASTRUCTURE` Sửa chữa hạ tầng VAC · `SANITATION` Vệ sinh, khử trùng bổ sung · `TECHNICAL_REQUEST` Yêu cầu kỹ thuật từ BQL · `CATCH_UP` Chậm tiến độ / bù công việc · `INCIDENT` Xử lý sự cố · `REMEDY` Biện pháp khắc phục · `START_DECLARATION` Khai báo bắt đầu · `OTHER` Khác (`CV-AC-04.2`; nhận cả nhãn tiếng Việt không phân biệt hoa thường và dấu) |
| `name` | ✔ | ≤ 200 |
| `instruction` | | ≤ 1000; **bắt buộc khi `reason = OTHER`** (`CV-AC-04.9`) |
| `isRequired`, `needsTechnicalCheck` | | Mặc định `false`; tài khoản liên kết **không đặt được** (§0) |
| `plannedStartDate`, `plannedEndDate` | ✔ | `plannedEndDate ≥ plannedStartDate` (`CV-AC-04.4`) |
| `laborCostType` | | Chữ tự do ≤ 100 (`P2-Q39`) |
| `laborNorm` | | ≥ 0 |
| `materials` | | Vắng/rỗng được (`CV-AC-04.8`); mỗi dòng: `materialGroup` thuộc năm nhóm của Ngân hàng giá, vật tư **có** và *Hoạt động*, `norm` ≥ 0; không lặp `(materialGroup, materialId)`; ≤ 50 dòng |
| `plotIds` | ✔ | ≥ 1 vườn (`CV-AC-04.7`), không lặp, mỗi vườn **đang gắn vào mùa vụ** (và, tài khoản liên kết, thuộc hộ mình) |

Trạng thái ban đầu: `PENDING_EXTRA` khi **người tạo là tài khoản liên kết nông hộ** và phiên bản quy trình đã ghim có `requireTaskApproval = true` (`CV-AC-04.10`, `P2-Q14`); còn lại `NOT_STARTED`. **201** `{ "ids": ["…", …] }` (một id cho mỗi vườn) kèm `Location` trỏ danh sách. Lỗi trong `fieldErrors` của `CORE.VALIDATION.FAILED` (400):

| Khoá | `code` | Khi nào |
| --- | --- | --- |
| `SeasonId`, `Reason`, `Name`, `PlannedStartDate`, `PlannedEndDate`, `PlotIds` | `CORE.VALIDATION.REQUIRED` | Vắng, rỗng, `Guid` rỗng, `plotIds` rỗng |
| `Name`, `Instruction`, `LaborCostType` | `CORE.VALIDATION.MAX_LENGTH` | Quá 200 / 1000 / 100 |
| `Reason`, `Materials[i].MaterialGroup`, `LaborNorm`, `Materials[i].Norm` | `CORE.VALIDATION.FORMAT` | Ngoài miền |
| `PlannedEndDate` | `NONGNGHIEP.TASK.END_BEFORE_START` | Kết thúc sớm hơn bắt đầu |
| `PlotIds`, `Materials` | `CORE.VALIDATION.DUPLICATE_ITEMS` | Lặp |
| `Instruction` | `NONGNGHIEP.TASK.OTHER_REASON_NEEDS_NOTE` | `reason = OTHER` mà không có hướng dẫn |
| `SeasonId` | `NONGNGHIEP.TASK.SEASON_NOT_FOUND` · `NONGNGHIEP.TASK.SEASON_NOT_IN_SEASON` | Mùa vụ không có / ngoài phạm vi; không `IN_SEASON` (`messageParams.Status`) |
| `PlotIds[i]` | `NONGNGHIEP.TASK.PLOT_NOT_IN_SEASON` | Vườn không thuộc mùa vụ (hay của hộ khác với tài khoản liên kết) |
| `Materials[i].MaterialId` | `NONGNGHIEP.TASK.MATERIAL_NOT_FOUND` · `NONGNGHIEP.TASK.MATERIAL_INACTIVE` | Vật tư không có / ngừng hoạt động |

Lỗi ngoài `fieldErrors`: `NONGNGHIEP.TASK.HOUSEHOLD_INACTIVE` (422, tài khoản liên kết có hộ ngừng hoạt động). Mã dùng chung: `CORE.AUTH.NOT_AUTHENTICATED`, `CORE.AUTH.CSRF_REJECTED`, `CORE.AUTH.ORIGIN_REJECTED`, `CORE.AUTH.FORBIDDEN`.

## 6. `PUT /api/v1/nong-nghiep/tasks/{id}` — Sửa

**Status:** DRAFT
**Quyền:** `nong-nghiep.tasks.update`; tài khoản liên kết nông hộ: `NONGNGHIEP.SCOPE.LINKED_ACCOUNT_READ_ONLY` (403)

Thân = thân §5 **không** có `seasonId`, `plotIds`, cộng `version` (✔; vắng, không đọc được hay lệch là `CORE.CONCURRENCY.CONFLICT` 409).

- Việc **`EXTRA` chưa `COMPLETED`**: sửa `reason`, `name`, `instruction`, hai cờ, hai ngày, nhân công và `materials` (thay toàn bộ) — luật như §5 (`CV-AC-05.1`).
- Việc **`PROCESS` chưa `COMPLETED`**: **chỉ** `plannedStartDate`, `plannedEndDate` đổi (`CV-AC-05.3`). `name`, `instruction` gửi lên **khác** giá trị đang lưu là `NONGNGHIEP.TASK.FIELD_LOCKED` ở khoá của ô; các ô khác bị bỏ qua.
- Việc **`COMPLETED`**: `NONGNGHIEP.TASK.INVALID_STATUS` (422; `messageParams.Status`) (`CV-AC-05.2`).
- Mùa vụ không `IN_SEASON`: `SEASON_NOT_IN_SEASON`.

**200** `data: null`. Lỗi: như §5 (trừ `SeasonId`, `PlotIds`) cộng `NONGNGHIEP.TASK.NOT_FOUND` (404), `CORE.CONCURRENCY.CONFLICT` (409), `INVALID_STATUS`, `FIELD_LOCKED`.

## 7. `POST /api/v1/nong-nghiep/tasks/{id}/report` — Báo hoàn thành

**Status:** DRAFT
**Quyền:** `nong-nghiep.tasks.report`

```json
{ "doneDate": "2027-04-11", "note": "Đã bón đủ", "version": "51027" }
```

`doneDate` ✔ (`yyyy-MM-dd`, **không sau hôm nay** giờ Việt Nam — `CV-AC-03.3`); `note` tuỳ chọn ≤ 500; `version` ✔. Chỉ báo được việc `NOT_STARTED` hay `REWORK` (kể cả Quá hạn, `CV-AC-03.10`); việc `PENDING_EXTRA` (chưa được làm), `PENDING_APPROVAL`, `COMPLETED` là `INVALID_STATUS`. Kết quả: `needsApproval = true` → `PENDING_APPROVAL`; `false` → `COMPLETED` luôn (`CV-AC-03.8`). Ghi `actualDate`, `reportNote`, `reportedBy`, `reportedAt`; xoá `reworkReason`. Hộ ngừng hoạt động vẫn báo được.

**200** `data: null`. Lỗi: `CORE.VALIDATION.FAILED` (`DoneDate` `REQUIRED` hoặc `NONGNGHIEP.TASK.DONE_DATE_IN_FUTURE`; `Note` `MAX_LENGTH`), `NONGNGHIEP.TASK.NOT_FOUND` (404 — kể cả việc của hộ khác với tài khoản liên kết, `CV-AC-03.14`), `NONGNGHIEP.TASK.SEASON_NOT_IN_SEASON`, `NONGNGHIEP.TASK.INVALID_STATUS`, `CORE.CONCURRENCY.CONFLICT`.

## 8. `POST /api/v1/nong-nghiep/tasks/{id}/approve` — Duyệt

**Status:** DRAFT
**Quyền:** `nong-nghiep.tasks.approve` ("Phê duyệt nhật ký" ở nguồn); tài khoản liên kết: `LINKED_ACCOUNT_READ_ONLY` (403)

Thân `{ "version": "51027" }`. `PENDING_APPROVAL` → `COMPLETED`, ghi `approvedBy`, `approvedAt`; **người duyệt khác người báo** (`NONGNGHIEP.TASK.SELF_APPROVAL`, 422 — `CV-AC-03.7`). `PENDING_EXTRA` → `NOT_STARTED` (mở khoá cho hộ làm, `CV-AC-04.14`). Trạng thái khác: `INVALID_STATUS` (hai người cùng duyệt: người sau nhận `INVALID_STATUS` hoặc `CONFLICT`, `CV-AC-03.13`). **200** `data: null`.

## 9. `POST /api/v1/nong-nghiep/tasks/{id}/rework` — Yêu cầu làm lại

**Status:** DRAFT
**Quyền:** `nong-nghiep.tasks.approve`; tài khoản liên kết: `LINKED_ACCOUNT_READ_ONLY`

Thân `{ "reason": "Chưa đạt liều lượng", "version": "51027" }`. `reason` ✔, ≤ 500 (`CORE.VALIDATION.REQUIRED` / `MAX_LENGTH` ở khoá `Reason`). Chỉ việc `PENDING_APPROVAL` → `REWORK`; người duyệt khác người báo (`SELF_APPROVAL`). Việc `PENDING_EXTRA` **không** có Từ chối ở bản đầu (`INVALID_STATUS`). **200** `data: null`.
