---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Kế hoạch kiểm soát nội bộ (module `nong-nghiep`, pha 6)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, lượt Pha 6 luồng B, 2026-11-28). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Controller — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/ControlControllers.cs`, chuỗi `private const string ControlPlansRoute = NongNghiepRoutes.V1 + "/control-plans";`; vòng đời trạng thái — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/ControlPlans/ControlPlan.cs`, chuỗi `public Result Lock(DateTimeOffset now)`; lệnh ghi — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/ControlPlans/ControlPlanCommands.cs`, chuỗi `internal sealed class LockControlPlanCommandHandler(`; đọc, phạm vi nông hộ — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/ControlPlans/EfControlPlanServices.cs`, chuỗi `internal sealed class EfControlPlanQueryService(`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/Phase6DomainTests.cs`, chuỗi `LockingNeedsAtLeastOneHousehold_AndOnlyFromNew_KS_AC_04_2` (đọc mã 2026-11-28). Build xanh; test Docker chưa chạy ở lượt này | Người dùng áp script `0016`, `0017` (**chưa áp**), gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:`; hình dạng dưới đây không đổi. **Chưa gọi thử trên database dev** |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/ke-hoach-kiem-soat/business-rules.md`](../../../spec/nong-nghiep/ke-hoach-kiem-soat/business-rules.md). Màn: [`../../Design/Screens/76-nong-nghiep-ke-hoach-kiem-soat-thuc-hien-danh-gia.md`](../../Design/Screens/76-nong-nghiep-ke-hoach-kiem-soat-thuc-hien-danh-gia.md) (có thể chưa có). Quyết định: [ADR-0177](../../adr/0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md), [ADR-0179](../../adr/0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md). Card đi cùng: [`control-assessments.md`](control-assessments.md), [`question-sets.md`](question-sets.md). Tham số danh sách, `fieldErrors`, `version` theo [`../README.md`](../README.md) §8 và [`catalog.md`](catalog.md) §0.

Đường dẫn `/api/v1/nong-nghiep/control-plans`; quyền `nong-nghiep.control-plans.{read,create,update,delete,lock,cancel}`.

## 0. Mô hình

| `status` | Nhãn | Chuyển tới |
| --- | --- | --- |
| `NEW` | Mới | `PENDING` (Chốt), `CANCELLED` (Hủy), xoá |
| `PENDING` | Chờ đánh giá | `IN_PROGRESS` (phiếu đầu tiên được mở), `CANCELLED` |
| `IN_PROGRESS` | Đang đánh giá | `COMPLETED` (mọi phiếu hoàn thành), `CANCELLED` |
| `COMPLETED`, `CANCELLED` | Hoàn thành, Hủy | cuối; không sửa, không Hủy |

- **Mã** `KS-nnnn` do máy chủ sinh lúc tạo (không nhận từ người dùng, không sửa); số cấp từ bộ đếm của module (`document_sequence`, khoá `CONTROL_PLAN`, không reset) trong giao dịch của lệnh tạo, nên không dùng lại số của kế hoạch đã xoá và hai lượt tạo đồng thời nhận hai mã khác nhau. Số đã có người dùng (dữ liệu trước khi có bộ đếm) thì cấp số kế tiếp.
- `frequency`: `PERIODIC` Định kỳ · `AD_HOC` Đột xuất · `RE_ASSESSMENT` Tái đánh giá (nhận cả nhãn) — chỉ là nhãn, không sinh đợt lặp (`KS-BR-04`).
- **Người phụ trách** `assessorUserIds`: ≥ 1 người dùng **Hoạt động** của đơn vị (`KS-BR-05`; id trần tới người dùng Core).
- **Nông hộ** `households`: mỗi hộ một lần; hộ **thêm mới** phải Hoạt động; `plannedDate` tuỳ chọn, nằm trong `[startDate, endDate]`; tối đa 2.000 hộ. Lưu nháp **không** cần nông hộ (`KS-AC-02.7`).
- `endDate ≥ startDate`. Bộ câu hỏi phải **Hoạt động** khi chọn (đổi sang bộ khác) và khi **Chốt**.
- **Chốt** (`lock`): chỉ từ `NEW`; cần ≥ 1 nông hộ; bộ còn Hoạt động; sinh **một phiếu** `NOT_STARTED` cho mỗi nông hộ; đặt `lockedAt`. Sau chốt: bộ, tần suất, khoảng thời gian, danh sách nông hộ **chỉ đọc** — `PUT` chỉ đổi `note` và `assessorUserIds`, ô khác đổi giá trị là `NONGNGHIEP.CONTROL_PLAN.LOCKED`.
- **Xoá**: chỉ `NEW`. Đã chốt (kể cả sau đó Hủy): `NONGNGHIEP.CONTROL_PLAN.IN_USE` — dùng Hủy.
- **Phạm vi nông hộ** ([ADR-0179](../../adr/0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md), `CH-BR-13`): bảng kế hoạch là dữ liệu chung của đơn vị; tài khoản liên kết nông hộ **chỉ thấy kế hoạch có hộ mình trong danh sách**, và `householdCount`, `households`, `completedCount` chỉ tính **dòng của hộ mình**. Kế hoạch khác: `NOT_FOUND` (404). Mọi thao tác **ghi** (tạo, sửa, xoá, chốt, hủy) bị chặn: `NONGNGHIEP.SCOPE.LINKED_ACCOUNT_READ_ONLY` (403), kể cả khi vai trò có quyền.

## 1. Hình dạng một kế hoạch

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id`, `code`, `name` | | `name` ≤ 200 |
| `questionSetId`, `questionSetCode`, `questionSetName` | | |
| `frequency`, `startDate`, `endDate` | | Ngày `yyyy-MM-dd` |
| `status` | string | §0 |
| `note` | string \| null | ≤ 1.000 |
| `householdCount`, `completedCount` | integer | Số nông hộ; số phiếu `COMPLETED` (trong phạm vi người xem) |
| `assessors` | array | `[{ "userId", "userName", "fullName" }]` |
| `lockedAt`, `completedAt`, `cancelledAt` | string \| null | |
| `households` | array \| null | Chỉ ở chi tiết (§3): `[{ "householdId", "householdCode", "householdName", "householdIsActive", "productionGroupId", "productionGroupName", "phone", "provinceName", "wardName", "addressDetail", "plannedDate", "assessmentId", "assessmentStatus", "scorePercent", "passed" }]` theo mã hộ; `assessment*` là `null` khi kế hoạch còn `NEW` |
| `createdAt`, `createdBy`, `updatedAt`, `updatedBy`, `version` | | Như [`catalog.md`](catalog.md) §0 |

## 2. `GET /api/v1/nong-nghiep/control-plans`

**Status:** DRAFT
**Quyền:** `nong-nghiep.control-plans.read`

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `page` · `pageSize` · `sortDescending` | `1` · `20` · `false` | Theo [`../README.md`](../README.md) §8 |
| `sortBy` | `startDate` | Allowlist: `code`, `name`, `frequency`, `startDate`, `endDate`, `status`, `householdCount` |
| `searchText` | — | Khớp một phần mã hoặc tên, không phân biệt hoa thường và dấu (`KS-AC-01.2`). ≤ 100 |
| `status` | — | Năm mã §0 |
| `from` · `to` | — | `yyyy-MM-dd`; khớp khi `[startDate, endDate]` **giao** `[from, to]` (`KS-AC-01.4`, giả định). `to < from` là `CORE.VALIDATION.FORMAT` |
| `assessorUserId` | — | Kế hoạch có người đó phụ trách |

`items[]` là §1 **không** có `households`.

## 3. `GET /api/v1/nong-nghiep/control-plans/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.control-plans.read`

`data` là §1 đủ field. Lỗi: `NONGNGHIEP.CONTROL_PLAN.NOT_FOUND` (404).

## 4. `POST /api/v1/nong-nghiep/control-plans` — Lưu nháp

**Status:** DRAFT
**Quyền:** `nong-nghiep.control-plans.create`

```json
{ "name": "Kiểm tra quý 4", "questionSetId": "…", "frequency": "PERIODIC", "startDate": "2026-12-01", "endDate": "2026-12-31", "note": null,
  "assessorUserIds": ["…"], "households": [{ "householdId": "…", "plannedDate": "2026-12-15" }] }
```

**201** `{ "id": "…" }` kèm `Location`; kế hoạch `NEW`, mã sinh tự động. Lỗi `fieldErrors`: `Name`, `QuestionSetId`, `Frequency`, `StartDate`, `EndDate`, `AssessorUserIds` `CORE.VALIDATION.REQUIRED` (`KS-AC-02.3`); `Frequency` `FORMAT`; `EndDate` `NONGNGHIEP.CONTROL_PLAN.END_BEFORE_START`; `QuestionSetId` `NONGNGHIEP.CONTROL_PLAN.QUESTION_SET_NOT_FOUND` / `QUESTION_SET_INACTIVE`; `AssessorUserIds` `…ASSESSOR_NOT_FOUND`; `Households` `…HOUSEHOLD_NOT_FOUND`, `…DUPLICATE_HOUSEHOLD`, `…PLANNED_DATE_OUT_OF_RANGE` (`KS-TB-02`). Tài khoản liên kết: `LINKED_ACCOUNT_READ_ONLY` (403).

## 5. `PUT /api/v1/nong-nghiep/control-plans/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.control-plans.update`

Thân như §4 cộng `version`. `NEW`: sửa mọi ô, **THAY** danh sách nông hộ (hộ còn lại giữ dòng và ngày). `PENDING`/`IN_PROGRESS`: chỉ `note`, `assessorUserIds` — gửi nguyên các ô còn lại như đang lưu. **200** `data: null`. Lỗi: như §4; `LOCKED` (422); `NONGNGHIEP.CONTROL_PLAN.INVALID_STATUS` (422, `messageParams.Status`) khi `COMPLETED`/`CANCELLED`; `NOT_FOUND`; `CORE.CONCURRENCY.CONFLICT` (409).

## 6. `POST /api/v1/nong-nghiep/control-plans/{id}/lock` — Chốt kế hoạch

**Status:** DRAFT
**Quyền:** `nong-nghiep.control-plans.lock`

Thân `{ "version": "51027" }`. **200** `data: null`. Lỗi: `NONGNGHIEP.CONTROL_PLAN.NO_HOUSEHOLD` (422, `KS-AC-04.2`), `QUESTION_SET_INACTIVE` (`fieldErrors.QuestionSetId`, `KS-AC-04.4`), `INVALID_STATUS` (không phải `NEW`), `NOT_FOUND`, `CORE.CONCURRENCY.CONFLICT`. Lệnh chạy trong **một giao dịch**: trạng thái, `lockedAt` và mọi phiếu cùng có hoặc cùng không.

## 7. `POST /api/v1/nong-nghiep/control-plans/{id}/cancel` — Hủy kế hoạch

**Status:** DRAFT
**Quyền:** `nong-nghiep.control-plans.cancel`

Thân `{ "version": "…" }`. Từ `NEW`, `PENDING`, `IN_PROGRESS`; không hoàn tác; phiếu đã hoàn thành giữ nguyên, phiếu chưa xong không làm được nữa (`DG-AC-02.13`). **200** `data: null`. Lỗi: `INVALID_STATUS`, `NOT_FOUND`, `CORE.CONCURRENCY.CONFLICT`.

## 8. `DELETE /api/v1/nong-nghiep/control-plans/{id}` và `GET …/assessor-options`

- `DELETE` — quyền `control-plans.delete`; chỉ `NEW` → **200** (xoá mềm kéo theo người phụ trách, nông hộ); khác `NEW`: `NONGNGHIEP.CONTROL_PLAN.IN_USE` (422, `messageParams.Name`).
- `GET /api/v1/nong-nghiep/control-plans/assessor-options` — quyền `control-plans.read`; tham số `searchText`, `page`, `pageSize`; trả **người dùng Hoạt động** `[{ "id", "userName", "fullName" }]` — để ô *Nhân viên phụ trách* không đòi quyền xem màn Người dùng của Core. Danh sách nông hộ cho hộp *Chọn Nông hộ đưa vào Kế hoạch* lấy từ `GET /api/v1/nong-nghiep/households` ([`households.md`](households.md)) — cần quyền xem nông hộ.

## Ghi chú cho FE

- Cỡ trang theo Core (`KS-AC-03.6`): danh sách dùng `pageSize` 20/50/100; danh sách nông hộ trong chi tiết trả **trọn** (tối đa 2.000), FE phân trang tại chỗ.
- "Kế hoạch có tới hạn" hay nhắc việc tự động **chưa có** (`KS` phạm vi; thông báo chưa có sự kiện).
