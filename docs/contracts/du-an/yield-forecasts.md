---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Dự báo sản lượng thu hoạch (module `nong-nghiep`, pha 2)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, lượt Công việc + Nhật ký dịch bệnh + Dự báo sản lượng, 2026-11-28). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Controller — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/YieldForecastsController.cs`, chuỗi `private const string YieldForecastsRoute = NongNghiepRoutes.V1 + "/yield-forecasts";`; kỳ, trạng thái theo ngày và số dự báo — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/YieldForecasts/YieldForecast.cs`, chuỗi `public string StatusOn(DateOnly today)`; lệnh ghi — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/YieldForecasts/YieldForecastCommands.cs`, chuỗi `internal sealed class ReportYieldForecastCommandHandler(`; đọc và bốn thẻ tổng — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/YieldForecasts/EfYieldForecastServices.cs`, chuỗi `internal sealed class EfYieldForecastQueryService(`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/YieldForecastEndpointsTests.cs`, chuỗi `TheSummary_CountsPeriodsAndHouseholds_SumsTheRunningForecast_AndTheExpectedYieldOncePerSeason_DBSL_AC_03_1_03_5_03_6` (đọc mã 2026-11-28). Test của project module xanh trên PostgreSQL thật qua Docker | Người dùng áp script `0010__nong-nghiep__them-bang-cong-viec-nhat-ky-du-bao.sql` (**chưa áp**; cần `0009` trước) lên database dev, gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:`; hình dạng dưới đây không đổi. **Chưa gọi thử trên database dev** |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/du-bao-san-luong/business-rules.md`](../../../spec/nong-nghiep/du-bao-san-luong/business-rules.md). Màn: [`../../Design/Screens/59-nong-nghiep-du-bao-san-luong.md`](../../Design/Screens/59-nong-nghiep-du-bao-san-luong.md), [`../../Design/Screens/60-nong-nghiep-man-nong-ho-pha2.md`](../../Design/Screens/60-nong-nghiep-man-nong-ho-pha2.md). Quyết định: [ADR-0177](../../adr/0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md), [ADR-0179](../../adr/0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md). Card đi cùng: [`seasons.md`](seasons.md).

Đường dẫn `/api/v1/nong-nghiep/yield-forecasts`; quyền `nong-nghiep.yield-forecasts.{read,create,update,report,close}`. **Không có `DELETE`** (`DBSL-BR-07`: không xoá kỳ). "Nhắc nhở nông hộ cập nhật" chưa làm (`P2-Q34`). Tham số danh sách, `fieldErrors`, `version` theo [`../README.md`](../README.md) §8 và [`catalog.md`](catalog.md) §0.

## 0. Mô hình

**Kỳ dự báo** (`yield_forecast_period`) là bản ghi **cấp nhóm** (copy `productionGroupId` từ mùa vụ lúc tạo, ADR-0179 quyết định 4.2). **Số dự báo của nông hộ** (`yield_forecast_entry`) là bản ghi **có chủ thể nông hộ**: một dòng cho mỗi `(kỳ, nông hộ)`, ghi đè (`DBSL-BR-05`); tổng của kỳ = cộng các dòng. Sáu ô loài, giống, sản phẩm chính, quy trình, tiêu chuẩn, sản lượng dự kiến **không lưu ở kỳ**: đọc từ mùa vụ (`P2-Q50`).

| `status` | Nhãn | Tính |
| --- | --- | --- |
| `UPCOMING` | Chưa diễn ra | Chưa `closed`, hôm nay (giờ Việt Nam) < `startDate` |
| `RUNNING` | Đang diễn ra | Chưa `closed`, `startDate ≤ hôm nay ≤ endDate` |
| `CLOSED` | Đã đóng | `closed = true` (bấm Đóng kỳ, `DBSL-BR-06`) **hoặc** hôm nay > `endDate` (kỳ hết hạn tự đóng, `DBSL-US-04`) |

- **Sửa theo trạng thái** (`P2-Q30`): `UPCOMING` sửa `periodType`, `startDate`, `endDate`; `RUNNING` **chỉ** `endDate` (ô khác đổi giá trị là `NONGNGHIEP.YIELD_FORECAST.FIELD_LOCKED`); `CLOSED` không sửa. Không đổi `seasonId`.
- **Mùa vụ:** thêm kỳ khi mùa vụ `CREATED`/`IN_SEASON` (`DBSL-BR-08`); sửa kỳ, nhập số cần mùa vụ còn `CREATED`/`IN_SEASON` (mùa vụ `COMPLETED`/`CANCELLED`: chỉ xem, `DBSL-AC-04.8`).
- **Ràng buộc ngày** (`DBSL-BR-03`): `endDate ≥ startDate`; kỳ nằm trong `[startDate, expectedEndDate]` của mùa vụ; các kỳ cùng mùa vụ **không chồng nhau** (kể cả ngày biên và kỳ đã đóng). Loại kỳ chỉ là nhãn, không ép độ dài (`DBSL-BR-04`).
- **Tên kỳ tự sinh** (`DBSL-AC-01.10`): `"<tên mùa vụ> – <MÃ loại kỳ> <dd/MM/yyyy> – <dd/MM/yyyy>"` (ví dụ `"Tía tô vụ xuân – MONTH 01/05/2027 – 31/05/2027"`); sinh lại khi sửa loại kỳ hay ngày. Loại kỳ trong tên là **mã** (`MONTH`, `WEEK`, `QUARTER`, `CUSTOM`), không phải nhãn tiếng Việt — luật R8 cấm câu hiển thị tiếng Việt trong BE; FE dựng nhãn "Tháng/Tuần/Quý/Tự chọn" từ `periodType` và hai ngày khi cần (lệch spec: spec đề xuất nhãn tiếng Việt trong tên).
- **Đơn vị** (`unit`): đơn vị tính của **sản phẩm chính** của mùa vụ (`kg`·`ta`·`tan`·`yen`); `null` khi mùa vụ chưa chọn sản phẩm chính.
- **Phạm vi nông hộ** (`DBSL-BR-09`): tài khoản liên kết **chỉ thấy kỳ của mùa vụ có vườn của hộ mình**; `forecast`, `householdCount` và các số tổng chỉ tính **dòng của hộ mình**; kỳ khác là `NONGNGHIEP.YIELD_FORECAST.NOT_FOUND` (404). Tài khoản liên kết **không** thêm kỳ, sửa kỳ, đóng kỳ (`NONGNGHIEP.SCOPE.LINKED_ACCOUNT_READ_ONLY` 403); **nhập được số của hộ mình**, kể cả khi hộ ngừng hoạt động (`P2-Q42`, `DBSL-AC-02.12`). Người không bị giới hạn có `report` nhập thay cho mọi hộ có vườn trong mùa vụ (`DBSL-AC-02.9`).

## 1. Hình dạng một kỳ — `items[]` của §2 và `data` của §4

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | string (uuid) | |
| `name` | string | Tên tự sinh |
| `seasonId`, `seasonName`, `seasonStatus` | | |
| `productionGroupId`, `productionGroupName` | | |
| `periodType` | string | `MONTH` Tháng · `WEEK` Tuần · `QUARTER` Quý · `CUSTOM` Tự chọn (nhận cả nhãn tiếng Việt) |
| `startDate`, `endDate` | string `yyyy-MM-dd` | |
| `status` | string | §0 — tính khi đọc |
| `closedAt` | string \| null | Lúc bấm Đóng kỳ |
| `forecast` | number \| null | Tổng các dòng nông hộ trong phạm vi người xem; `null` khi chưa dòng nào |
| `householdCount` | integer | Số nông hộ có dòng dự báo (trong phạm vi người xem) |
| `unit` | string \| null | §0 |
| `createdAt`, `createdBy`, `updatedAt`, `updatedBy`, `version` | | Như [`catalog.md`](catalog.md) §0 |
| `cropSpeciesName`, `cropVarietyName`, `mainProductName`, `processName`, `standard`, `expectedYield`, `expectedYieldUnit` | | **Chỉ chi tiết.** Sáu ô chỉ đọc đọc từ mùa vụ; `expectedYield` = năng suất/ha của phiên bản quy trình đã ghim × diện tích vườn của mùa vụ (theo phạm vi, như [`seasons.md`](seasons.md) §1) |

## 2. `GET /api/v1/nong-nghiep/yield-forecasts`

**Status:** DRAFT
**Quyền:** `nong-nghiep.yield-forecasts.read`

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `page` · `pageSize` · `sortDescending` | `1` · `20` · `true` | Theo [`../README.md`](../README.md) §8 |
| `sortBy` | `startDate` | Allowlist: `name`, `periodType`, `startDate`, `endDate`, `status`, `forecast`. Ngoài allowlist là 400 |
| `searchText` | — | Khớp một phần **tên mùa vụ hoặc tên kỳ**, không phân biệt hoa thường và dấu. ≤ 100 ký tự |
| `productionGroupId`, `seasonId` | — | Lọc theo id |
| `periodType` | — | Lặp được, HOẶC; ngoài bốn mã là `CORE.VALIDATION.FORMAT` |
| `status` | — | Lặp được, HOẶC: `UPCOMING`, `RUNNING`, `CLOSED` |
| `from` · `to` | — | `yyyy-MM-dd`; khớp khi `[startDate, endDate]` **giao** `[from, to]`. Đảo là `CORE.VALIDATION.DATE_RANGE_INVALID` ở khoá `To` |

`data` = `{ items, page, pageSize, totalCount }`; `items[]` là §1 **không** có sáu ô chỉ đọc. Lỗi: `CORE.VALIDATION.FAILED`, `CORE.AUTH.FORBIDDEN`.

## 3. `GET /api/v1/nong-nghiep/yield-forecasts/summary` — bốn thẻ

**Status:** DRAFT
**Quyền:** `nong-nghiep.yield-forecasts.read`

Cùng bộ lọc §2 (không phân trang, không sắp xếp):

```json
{ "periodCount": 4, "householdCount": 12, "expectedYield": 37.5, "expectedYieldUnit": "tan", "currentForecast": 8.2, "currentForecastUnit": "tan", "hasMultipleUnits": false }
```

- `periodCount` = số kỳ khớp. `householdCount` = số nông hộ **khác nhau** có dòng dự báo trong các kỳ khớp (`DBSL-AC-03.5`).
- `expectedYield` = cộng sản lượng dự kiến của các **mùa vụ khác nhau** có kỳ khớp (mỗi mùa vụ một lần; theo phạm vi người xem), cùng đơn vị. `currentForecast` = tổng dự báo của các kỳ **`RUNNING`** khớp (`DBSL-AC-03.6`). Khác đơn vị tính: giá trị thẻ `null` kèm `hasMultipleUnits = true` (`DBSL-AC-03.10`); chưa có số: `null`.
- Rỗng: `periodCount = 0`, `householdCount = 0`, còn lại `null`.

## 4. `GET /api/v1/nong-nghiep/yield-forecasts/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.yield-forecasts.read`

`data` là §1 **đủ** field. Lỗi: `NONGNGHIEP.YIELD_FORECAST.NOT_FOUND` (404) — không có, của đơn vị khác, hay (tài khoản liên kết) mùa vụ không có vườn của hộ mình (`DBSL-AC-02.10`); `CORE.ROUTE.NOT_FOUND` khi `{id}` không phải uuid.

## 5. `GET /api/v1/nong-nghiep/yield-forecasts/{id}/entries` — Dự báo theo nông hộ

**Status:** DRAFT
**Quyền:** `nong-nghiep.yield-forecasts.read`

Liệt kê **mọi nông hộ có vườn trong mùa vụ** của kỳ (kể cả hộ chưa nhập), theo phạm vi người xem (tài khoản liên kết: một dòng — của mình, `DBSL-AC-02.8`). Tham số: `page` (`1`), `pageSize` (`20`), `searchText` (tên nông hộ, ≤ 100). Sắp theo mã nông hộ.

```json
{ "items": [{ "householdId": "…", "householdCode": "NH-0001", "householdName": "Nguyễn Thị Xuân", "householdIsActive": true, "quantity": 2500, "unit": "kg", "updatedAt": "2027-05-02T03:00:00+00:00", "updatedBy": "nongho1" }], "page": 1, "pageSize": 20, "totalCount": 2 }
```

`quantity`, `updatedAt`, `updatedBy` là `null` khi hộ chưa nhập. Lỗi: `NONGNGHIEP.YIELD_FORECAST.NOT_FOUND` (404).

## 6. `POST /api/v1/nong-nghiep/yield-forecasts` — Thêm kỳ

**Status:** DRAFT
**Quyền:** `nong-nghiep.yield-forecasts.create`; tài khoản liên kết: `LINKED_ACCOUNT_READ_ONLY` (403)

```json
{ "seasonId": "0193a4d0-7b10-7a60-8c33-8b4a5f6e7d10", "periodType": "MONTH", "startDate": "2027-05-01", "endDate": "2027-05-31" }
```

Cả bốn field ✔. **201** `{ "id": "…" }` kèm `Location`. Lỗi trong `fieldErrors` (400): `SeasonId`, `PeriodType`, `StartDate`, `EndDate` `CORE.VALIDATION.REQUIRED`; `PeriodType` `CORE.VALIDATION.FORMAT`; `EndDate` `NONGNGHIEP.YIELD_FORECAST.END_BEFORE_START`; `SeasonId` `NONGNGHIEP.YIELD_FORECAST.SEASON_NOT_FOUND` · `…SEASON_INVALID_STATUS` (`messageParams.Status`); `StartDate` `NONGNGHIEP.YIELD_FORECAST.PERIOD_OUT_OF_SEASON` (`messageParams.From`, `To` = khoảng của mùa vụ, `yyyy-MM-dd`); `StartDate` `NONGNGHIEP.YIELD_FORECAST.PERIOD_OVERLAP` (`messageParams.Name` = kỳ bị chồng).

## 7. `PUT /api/v1/nong-nghiep/yield-forecasts/{id}` — Sửa kỳ

**Status:** DRAFT
**Quyền:** `nong-nghiep.yield-forecasts.update`; tài khoản liên kết: `LINKED_ACCOUNT_READ_ONLY`

Thân = `{ periodType, startDate, endDate, version }` (✔ cả bốn; `seasonId` không đổi nên không nhận). Theo §0. **200** `data: null`. Lỗi: như §6 (trừ `SeasonId`), `NONGNGHIEP.YIELD_FORECAST.NOT_FOUND` (404), `CORE.CONCURRENCY.CONFLICT` (409), `NONGNGHIEP.YIELD_FORECAST.INVALID_STATUS` (422, kỳ `CLOSED`; `messageParams.Status`), `NONGNGHIEP.YIELD_FORECAST.SEASON_INVALID_STATUS` (422), `NONGNGHIEP.YIELD_FORECAST.FIELD_LOCKED` (kỳ `RUNNING` đổi ô ngoài `endDate`).

## 8. `POST /api/v1/nong-nghiep/yield-forecasts/{id}/close` — Đóng kỳ

**Status:** DRAFT
**Quyền:** `nong-nghiep.yield-forecasts.close`; tài khoản liên kết: `LINKED_ACCOUNT_READ_ONLY`

Thân `{ "version": "51027" }`. Đóng được kỳ `UPCOMING` và `RUNNING` (`P2-Q50`); không mở lại. Kỳ `CLOSED`: `INVALID_STATUS`. **200** `data: null`.

## 9. `PUT /api/v1/nong-nghiep/yield-forecasts/{id}/entries/{householdId}` — Nhập số dự báo của một nông hộ

**Status:** DRAFT
**Quyền:** `nong-nghiep.yield-forecasts.report`

Thân `{ "quantity": 2500 }` — `quantity` ✔, ≥ 0 (0 hợp lệ, `DBSL-AC-02.4`), tối đa 4 chữ số thập phân. **Tạo hoặc ghi đè** dòng `(kỳ, nông hộ)` (`DBSL-AC-02.5`; người sửa, lúc sửa ghi theo nhật ký hoạt động). Điều kiện: kỳ chưa `CLOSED`; mùa vụ `CREATED`/`IN_SEASON`; nông hộ **có vườn trong mùa vụ**; tài khoản liên kết chỉ nhập được cho hộ mình (`householdId` khác: `NONGNGHIEP.YIELD_FORECAST.HOUSEHOLD_NOT_FOUND` 404). **200** `data: null`. Lỗi: `CORE.VALIDATION.FAILED` (`Quantity` `REQUIRED` hay `FORMAT`), `NONGNGHIEP.YIELD_FORECAST.NOT_FOUND` (404), `NONGNGHIEP.YIELD_FORECAST.HOUSEHOLD_NOT_FOUND` (404; hộ không có hay không có vườn trong mùa vụ), `NONGNGHIEP.YIELD_FORECAST.INVALID_STATUS` (422, kỳ `CLOSED`), `NONGNGHIEP.YIELD_FORECAST.SEASON_INVALID_STATUS` (422).
