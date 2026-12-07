---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Kế hoạch sản xuất (module `nong-nghiep`, pha 2, chỉ xem)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, lượt Mùa vụ + Kế hoạch sản xuất + Kế hoạch chi phí, 2026-11-28). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Controller — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/PlansControllers.cs`, chuỗi `private const string ProductionPlansRoute = NongNghiepRoutes.V1 + "/production-plans";`; dịch vụ đọc — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Seasons/EfPlanQueryServices.cs`, chuỗi `internal sealed class EfProductionPlanQueryService`; ngày dự kiến theo công việc mẫu — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Seasons/PlanQueries.cs`, chuỗi `private static List<PlanTaskDateDto> TaskDatesOf(`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/SeasonLaunchEndpointsTests.cs`, chuỗi `ProductionPlan_ReadsBackTheSeasonNumbers_TheFrozenProcessTree_AndTheTemplateDates_KHSX_US_03` (đọc mã 2026-11-28). Test của project module xanh trên PostgreSQL thật qua Docker | Người dùng áp script `0009__nong-nghiep__them-bang-mua-vu-va-ke-hoach.sql` (**chưa áp**), gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:`; hình dạng dưới đây không đổi. **Chưa gọi thử trên database dev** |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/ke-hoach-san-xuat/business-rules.md`](../../../spec/nong-nghiep/ke-hoach-san-xuat/business-rules.md). Màn: [`../../Design/Screens/56-nong-nghiep-ke-hoach-san-xuat-chi-phi.md`](../../Design/Screens/56-nong-nghiep-ke-hoach-san-xuat-chi-phi.md). Mùa vụ sinh ra kế hoạch: [`seasons.md`](seasons.md) §10.

Đường dẫn `/api/v1/nong-nghiep/production-plans`; quyền **duy nhất** `nong-nghiep.production-plans.read` (`KHSX-BR-03`: chỉ xem; không `POST`/`PUT`/`DELETE`). Mỗi mùa vụ có **đúng một** kế hoạch, **sinh khi Khởi chạy** (`KHSX-BR-01`, `P2-Q22`): mùa vụ `CREATED` không có kế hoạch; mùa vụ `CANCELLED` giữ kế hoạch để xem. Kế hoạch **không có trạng thái riêng** (`KHSX-BR-04`). Phân trang, `sortBy`, `searchText`, `fieldErrors` theo [`../README.md`](../README.md) §8.

**Phạm vi** ([ADR-0179](../../adr/0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md)): kế hoạch là bản ghi **cấp nhóm** (`production_group_id`). Spec `KHSX-BR-05` không cấp quyền xem cho vai trò Nông hộ; nếu một tài khoản liên kết nông hộ **được** cấp `read` thì chỉ thấy kế hoạch **của nhóm mình mà mùa vụ có vườn của hộ mình**, số nông hộ/vườn/diện tích chỉ tính vườn của hộ mình; kế hoạch khác như không tồn tại (404).

## 0. Hình dạng một kế hoạch — `items[]` của §1 và `data` của §3 (cùng shape; chi tiết thêm `process`, `plots`, `taskDates`)

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | string (uuid) | |
| `name` | string | Mặc định = tên mùa vụ lúc khởi chạy (`KHSX-AC-02.1`); không sửa được |
| `seasonId`, `seasonName`, `seasonStatus` | | Mùa vụ — **đọc ghép lúc truy vấn**, nên đổi tên/ngày của mùa vụ thì kế hoạch hiện theo (`KHSX-AC-02.4`) |
| `productionGroupId`, `productionGroupName` | | |
| `processId`, `processName`, `processVersionNo` | | Quy trình và phiên bản đã chốt của mùa vụ |
| `startDate`, `expectedEndDate` | string `yyyy-MM-dd` | Của mùa vụ |
| `householdCount`, `plotCount`, `areaHa` | integer, integer, number | **Tính khi đọc** từ vườn của mùa vụ (`KHSX-BR-02`), theo phạm vi |
| `expectedYield`, `yieldUnit` | number \| null, string \| null | Như [`seasons.md`](seasons.md) §1 |
| `createdAt`, `createdBy`, `updatedAt`, `updatedBy` | | Như [`catalog.md`](catalog.md) §0. Không có `version` (không sửa được) |
| `process` | object | **Chỉ chi tiết.** Cây quy trình **đã chốt** — đúng shape `data` của [`production-processes.md`](production-processes.md) §9 (phiên bản `processVersionNo`: `stages`/`steps`/`tasks`) |
| `plots` | array | **Chỉ chi tiết.** Như `plots` của [`seasons.md`](seasons.md) §1 |
| `taskDates` | array | **Chỉ chi tiết.** `[{ "taskId": "…", "plannedStartDate": "2027-03-01", "plannedEndDate": "2027-03-07" }]` — ngày dự kiến theo công việc **mẫu** (`P2-Q53`): `startDate + (startDay − 1)` và `startDate + (endDay − 1)`. `taskId` là `id` của công việc trong `process` |

## 1. `GET /api/v1/nong-nghiep/production-plans`

**Status:** DRAFT
**Quyền:** `nong-nghiep.production-plans.read`

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `page` · `pageSize` · `sortDescending` | `1` · `20` · `false` | Theo [`../README.md`](../README.md) §8 |
| `sortBy` | `startDate` | Allowlist: `name`, `seasonName`, `processName`, `startDate`, `expectedEndDate`, `householdCount`, `plotCount`, `areaHa`. Ngoài allowlist là 400. Tiêu chí phụ `id`. Màn gửi `sortDescending=true` |
| `searchText` | — | Khớp một phần **tên kế hoạch hoặc tên mùa vụ**, không phân biệt hoa thường và dấu (`KHSX-AC-01.3`). ≤ 100 ký tự |
| `from` · `to` | — | `yyyy-MM-dd`; khớp khi `[startDate, expectedEndDate]` của mùa vụ **giao** `[from, to]` (`KHSX-AC-01.4`, `P2-Q46`). `from > to` là `CORE.VALIDATION.DATE_RANGE_INVALID` ở khoá `To` |
| `productionGroupId` | — | Lọc theo nhóm |

`data` = `{ items, page, pageSize, totalCount }`, `items[]` là §0 **không** có `process`, `plots`, `taskDates`. Lỗi: `CORE.VALIDATION.FAILED`, `CORE.AUTH.NOT_AUTHENTICATED`, `CORE.AUTH.FORBIDDEN`.

## 2. `GET /api/v1/nong-nghiep/production-plans/summary` — dải tổng

**Status:** DRAFT
**Quyền:** `nong-nghiep.production-plans.read`

Cùng bộ lọc §1 (`searchText`, `from`, `to`, `productionGroupId`), tính trên **toàn bộ** kế hoạch khớp (`KHSX-AC-01.1`, `KHSX-AC-01.5`):

```json
{ "planCount": 4, "householdCount": 11, "plotCount": 17, "expectedYield": 64.5, "yieldUnit": "tan", "hasMultipleYieldUnits": false }
```

`householdCount`, `plotCount` là **cộng các dòng**. `expectedYield`, `yieldUnit`, `hasMultipleYieldUnits`: luật như [`seasons.md`](seasons.md) §3. Rỗng: `planCount = 0`, `householdCount = 0`, `plotCount = 0`, ba field sản lượng `null`/`null`/`false`.

## 3. `GET /api/v1/nong-nghiep/production-plans/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.production-plans.read`

`data` là §0 **đủ** field (chi tiết là **trang** chỉ đọc — `P2-Q53`). Lỗi: `NONGNGHIEP.PRODUCTION_PLAN.NOT_FOUND` (`NotFound`, 404) — không có, của đơn vị khác, hay ngoài phạm vi; `CORE.ROUTE.NOT_FOUND` khi `{id}` không phải uuid.

---

## Ghi chú cho FE

- Kế hoạch **không tạo, không sửa** ở đây: muốn đổi, sửa mùa vụ (`seasons.md`). Nút "Mở mùa vụ" dùng `seasonId`.
- Lọc `from`/`to` và các số `householdCount`, `plotCount`, `areaHa` là máy chủ tính — FE không tự cộng.
- Cây công việc ở tab *Công việc theo giai đoạn*: dựng từ `process`, ngày hiện từ `taskDates` khớp theo `taskId`.
