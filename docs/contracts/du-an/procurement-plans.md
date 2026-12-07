---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Kế hoạch thu mua (module `nong-nghiep`, pha 4)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, luồng C — pha 4 thu mua, thu hoạch, 2026-11-29). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử bằng client thật.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Controller — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/ProcurementPlansController.cs`, chuỗi `private const string ProcurementPlansRoute = NongNghiepRoutes.V1 + "/procurement-plans";`; kế hoạch, đợt và vòng đời — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/Procurement/ProcurementPlan.cs`, chuỗi `public Result Confirm(DateTimeOffset now, IReadOnlyList<ProcurementPeriod> periods)`; lệnh ghi — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Procurement/ProcurementPlanCommands.cs`, chuỗi `internal sealed class ConfirmProcurementPlanCommandHandler(`; đọc — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Procurement/EfProcurementPlanServices.cs`, chuỗi `internal sealed class EfProcurementPlanQueryService(`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/ProcurementEndpointsTests.cs`, chuỗi `Confirm_NeedsAtLeastOnePeriod_ThenLocksThePlan_KHTM_AC_02_1_02_2` | Mọi endpoint dưới đây đã có mã và test qua host thật + PostgreSQL; chưa gọi bằng FE. Nhãn trạng thái, tên đợt hiển thị tiếng Việt là việc của FE |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/ke-hoach-thu-mua/business-rules.md`](../../../spec/nong-nghiep/ke-hoach-thu-mua/business-rules.md). Màn: [`../../Design/Screens/66-nong-nghiep-pha4-khung-menu-ke-hoach-thu-mua.md`](../../Design/Screens/66-nong-nghiep-pha4-khung-menu-ke-hoach-thu-mua.md). Quyết định: [ADR-0177](../../adr/0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md), [ADR-0179](../../adr/0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md). Card đi cùng: [`purchase-orders.md`](purchase-orders.md), [`seasons.md`](seasons.md), [`yield-forecasts.md`](yield-forecasts.md).

Đường dẫn `/api/v1/nong-nghiep/procurement-plans`; quyền `nong-nghiep.procurement-plans.{read,create,update,delete,confirm,export}`. Một mục menu duy nhất (không lặp ở nhóm Kế hoạch). Tham số danh sách, `fieldErrors`, `version` theo [`../README.md`](../README.md) §8 và [`catalog.md`](catalog.md) §0.

## 0. Mô hình

**Kế hoạch thu mua** (`procurement_plan`) mua MỘT sản phẩm của MỘT mùa vụ của MỘT nhóm sản xuất, chia các **đợt** (`procurement_period`). Cả hai là bản ghi **cấp nhóm** (`productionGroupId` sao từ mùa vụ, ADR-0179 quyết định 4.2; `KHTM-BR-08`).

| `status` | Nhãn | Chuyển bằng |
| --- | --- | --- |
| `CREATED` | Khởi tạo | `POST` (lưu). Sửa đủ, xoá được |
| `IN_PROGRESS` | Đang tiến hành | `POST …/confirm` (**Chốt kế hoạch**) — cần ít nhất một đợt **và mọi đợt có đơn giá**. Khoá: chỉ sửa **ghi chú** (§6); phiếu thu mua theo kế hoạch chỉ chọn được kế hoạch này |
| `COMPLETED` | Hoàn thành | `POST …/complete` (người dùng bấm, `P4-Q01`). Không nhận phiếu thu mua mới |

- **Điền tự động** (`P4-Q04`, ô xám của nguồn): `name` = `"<tên mùa vụ> – KHTM <dd/MM/yyyy> – <dd/MM/yyyy>"` (`KHTM` là mã tiền tố — luật R8 cấm câu hiển thị tiếng Việt trong BE); `agriProductId` = sản phẩm chính của mùa vụ (mùa vụ chưa có: `SEASON_NO_PRODUCT`); `forecastPeriodId` = kỳ dự báo **gần nhất** của mùa vụ (bắt đầu muộn nhất), `null` khi chưa có kỳ. Sinh lại tên và căn cứ khi sửa ở `CREATED`.
- **Nhiều kế hoạch mỗi mùa vụ** được (`KHTM-AC-01.10`). Mùa vụ đã huỷ không lập kế hoạch.
- **Đợt**: nằm trong `[startDate, endDate]` của kế hoạch (`PERIOD_OUT_OF_PLAN`); được chồng nhau, không ràng buộc tổng sản lượng (`P4-Q02`). `forecastQuantity` (sản lượng dự báo) và `plannedQuantity` (sản lượng định mua) **nhập tay**, kg (`P4-Q06`); `unitPrice` đồng nguyên ≥ 0 hoặc `null`. **Chưa có giá** là `unitPrice` `null` **hoặc** `0` (người dùng chốt 2026-12-04, `P4-Q20`): đợt chưa có giá **lưu được**, `missingPriceCount` ở hàng kế hoạch là số đợt chưa có giá để FE nhắc (`KHTM-AC-01.12`), **chốt thì không được** (gạch dưới); nông hộ của nhóm thấy giá ngay khi điền (`KHTM-BR-04`). `responsibleUserId` bắt buộc, phải là người dùng của đơn vị chưa bị khoá.
- `delayDays` (thời gian trễ thu mua) chỉ là thông tin, không chặn gì (`P4-Q05`).
- **Sau chốt không sửa được giá đợt** (người dùng giữ, 2026-12-02; `P4-Q01` ở [`../../../spec/nong-nghiep/_chung-kho/gia-dinh-pha-3-5.md`](../../../spec/nong-nghiep/_chung-kho/gia-dinh-pha-3-5.md)). Để không kế hoạch nào đã chốt mà đợt chưa có giá, **chốt bị từ chối khi còn đợt chưa có giá** — `unitPrice` `null` hoặc `0`: `NONGNGHIEP.PROCUREMENT_PLAN.PERIOD_PRICE_MISSING` (§7; người dùng chốt 2026-12-02 và 2026-12-04). Kế hoạch đã chốt mà còn đợt chưa có giá — đợt `null` chốt trước 2026-12-02, đợt `0` chốt trước 2026-12-04 — giữ nguyên trạng thái: không đường sửa giá, không tự mở lại (`P4-Q21` ở cùng tệp giả định — giả định chọn, người dùng chưa nêu).

  | Có thật hôm nay (đọc mã 2026-12-06) | Sẽ thành |
  | --- | --- |
  | BE đòi ít nhất một đợt **và** mọi đợt có giá lớn hơn `0`: `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/Procurement/ProcurementPlan.cs`, chuỗi `public Result Confirm(DateTimeOffset now, IReadOnlyList<ProcurementPeriod> periods)` — cùng tệp, chuỗi `public bool HasPrice => UnitPrice is > 0;` và chuỗi `"NONGNGHIEP.PROCUREMENT_PLAN.PERIOD_PRICE_MISSING"`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/ProcurementEndpointsTests.cs`, chuỗi `Confirm_IsRefusedWhileAnyPeriodHasNoPrice_AndTheErrorNamesThem_UntilThePriceIsFilled_KHTM_AC_01_12`; `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/ProcurementPlanConfirmRulesTests.cs`, chuỗi `Confirm_ChecksStatusFirst_ThenPeriods_ThenPrices` và chuỗi `Confirm_TreatsPriceZeroAsMissing_AndLeavesThePlanUntouched` | Giữ nguyên |
  | FE khoá nút *Chốt kế hoạch* khi còn đợt chưa có giá, ở trang xem lẫn trang Sửa (§7): `src/FE/src/app/modules/nong-nghiep/procurement-plans/pages/procurement-plan-detail/procurement-plan-detail.page.html`, chuỗi `[disabled]="confirmBlockedReason() !== ''"`; `src/FE/src/app/modules/nong-nghiep/procurement-plans/pages/procurement-plan-form/procurement-plan-form.page.ts`, chuỗi `if (this.store.missingPriceCount() > 0) return;` | Giữ nguyên |

  Định nghĩa *chưa có giá* ở ba chỗ đếm, cùng nghĩa với `HasPrice`: `missingPriceCount` — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Procurement/EfProcurementPlanServices.cs`, chuỗi `x.UnitPrice == null || x.UnitPrice <= 0`; trang xem — `src/FE/src/app/modules/nong-nghiep/procurement-plans/models/procurement-plan.model.ts`, chuỗi `p.unitPrice === null || p.unitPrice === 0`; trang Sửa — `src/FE/src/app/modules/nong-nghiep/procurement-plans/state/procurement-plan-form.store.ts`, chuỗi `raw.trim() === '' || parseDecimal(raw) === 0`. Kết quả chạy test BE, FE không đối chiếu ở lượt này.
- **Xoá**: được khi chưa có phiếu thu mua nào (kể cả nháp) dùng kế hoạch, ở mọi trạng thái; có phiếu: `IN_USE` (422). Xoá là xoá mềm, gỡ luôn các đợt.
- **Phạm vi nông hộ**: tài khoản liên kết **chỉ thấy kế hoạch của nhóm mình**, kể cả đợt và đơn giá; kế hoạch nhóm khác là 404; mọi lệnh ghi là `NONGNGHIEP.SCOPE.LINKED_ACCOUNT_READ_ONLY` (403). Hai lệnh `confirm`, `complete` dùng chung khoá `confirm`.

## 1. Hình dạng một kế hoạch — `items[]` của §2 và `data` của §3

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id`, `name` | | Tên tự sinh §0 |
| `seasonId`, `seasonName`, `productionGroupId`, `productionGroupName` | | |
| `agriProductId`, `agriProductName`, `unit` | | Sản phẩm và đơn vị tính (`kg`·`ta`·`tan`·`yen`) |
| `forecastPeriodId`, `forecastPeriodName` | uuid \| null | Căn cứ kỳ dự báo |
| `startDate`, `endDate` | `yyyy-MM-dd` | |
| `delayDays` | integer \| null | 0–365 |
| `note` | string \| null | ≤ 1000 |
| `status` | string | §0 |
| `confirmedAt`, `completedAt` | string \| null | |
| `periodCount`, `missingPriceCount` | integer | |
| `createdAt`, `createdBy`, `updatedAt`, `updatedBy`, `version` | | Như [`catalog.md`](catalog.md) §0 |
| `periods` | array | **Chỉ chi tiết**, theo thứ tự nhập: `{ id, name, startDate, endDate, forecastQuantity, plannedQuantity, unitPrice, responsibleUserId, responsibleName }` |

## 2. `GET /api/v1/nong-nghiep/procurement-plans`

**Status:** DRAFT
**Quyền:** `nong-nghiep.procurement-plans.read`

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `page` · `pageSize` · `sortDescending` | `1` · `20` · `true` | Theo [`../README.md`](../README.md) §8 |
| `sortBy` | `startDate` | Allowlist: `name`, `productionGroupName`, `seasonName`, `agriProductName`, `startDate`, `endDate`, `status`. Ngoài allowlist là 400 |
| `searchText` | — | Khớp tên kế hoạch, tên mùa vụ hoặc tên sản phẩm, không phân biệt hoa thường và dấu. ≤ 100 |
| `status` | — | `CREATED`, `IN_PROGRESS`, `COMPLETED`. **Nhiều giá trị, HOẶC**: lặp tham số (`status=CREATED&status=IN_PROGRESS`) hoặc nối dấu phẩy (`status=CREATED,IN_PROGRESS`), trộn được; bỏ khoảng trắng, token rỗng và giá trị trùng, không phân biệt hoa thường. Một giá trị lạ là 400 `CORE.VALIDATION.FORMAT` ở khoá `Status`. Cùng dạng ở `GET …/export` (§10) |
| `productionGroupId`, `seasonId` | — | Lọc theo id |
| `from` · `to` | — | `yyyy-MM-dd`; khớp khi `[startDate, endDate]` **giao** `[from, to]`. Đảo là `CORE.VALIDATION.DATE_RANGE_INVALID` ở khoá `To` |

`data` = `{ items, page, pageSize, totalCount }`; `items[]` là §1 không có `periods`.

## 3. `GET /api/v1/nong-nghiep/procurement-plans/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.procurement-plans.read`

`data` là §1 đủ field. Lỗi: `NONGNGHIEP.PROCUREMENT_PLAN.NOT_FOUND` (404) — không có, của đơn vị khác, hay (tài khoản liên kết) của nhóm khác.

## 4. `POST /api/v1/nong-nghiep/procurement-plans` — Lưu kế hoạch

**Status:** DRAFT
**Quyền:** `nong-nghiep.procurement-plans.create`; tài khoản liên kết: `LINKED_ACCOUNT_READ_ONLY` (403)

```json
{
  "seasonId": "0193a4d0-7b10-7a60-8c33-8b4a5f6e7d10", "startDate": "2027-04-01", "endDate": "2027-06-30", "delayDays": 3, "note": null,
  "periods": [
    { "name": "Đợt 1", "startDate": "2027-04-01", "endDate": "2027-04-30", "forecastQuantity": 1000, "plannedQuantity": 800, "unitPrice": 9000, "responsibleUserId": "0193a4d0-…" }
  ]
}
```

`seasonId`, `startDate`, `endDate` ✔; `periods` tuỳ chọn (lưu `CREATED` không đợt được — chỉ Chốt cần đợt); mỗi đợt: `name`, `startDate`, `endDate`, `responsibleUserId` ✔. **201** `{ "id": "…" }`. Lỗi trong `fieldErrors` (400): `SeasonId`, `StartDate`, `EndDate`, `Periods[i].Name|StartDate|EndDate|ResponsibleUserId` `CORE.VALIDATION.REQUIRED`; `EndDate`, `Periods[i].EndDate` `NONGNGHIEP.PROCUREMENT_PLAN.END_BEFORE_START`; `Periods[i].ForecastQuantity|PlannedQuantity|UnitPrice` `CORE.VALIDATION.FORMAT` (số âm, quá 4 chữ số thập phân, đơn giá lẻ đồng); `SeasonId` `…SEASON_NOT_FOUND` · `…SEASON_INVALID_STATUS` (`messageParams.Status`) · `…SEASON_NO_PRODUCT`; `Periods[i].StartDate` `…PERIOD_OUT_OF_PLAN` (`messageParams.Name`, `From`, `To`); `Periods[i].ResponsibleUserId` `…RESPONSIBLE_NOT_FOUND`.

## 5. `PUT /api/v1/nong-nghiep/procurement-plans/{id}` — Sửa kế hoạch (chỉ `CREATED`)

**Status:** DRAFT
**Quyền:** `nong-nghiep.procurement-plans.update`; tài khoản liên kết: `LINKED_ACCOUNT_READ_ONLY`

Thân như §4 (không `seasonId`) + `version` ✔. `periods` là **toàn bộ** danh sách đợt: đợt có `id` được sửa (giữ id), không `id` được thêm, đợt cũ không gửi lại bị gỡ. **200** `data: null`. Lỗi: như §4, `Periods[i].Id` `…PERIOD_NOT_FOUND`, `NONGNGHIEP.PROCUREMENT_PLAN.NOT_FOUND` (404), `CORE.CONCURRENCY.CONFLICT` (409), `NONGNGHIEP.PROCUREMENT_PLAN.INVALID_STATUS` (422, kế hoạch không còn `CREATED`; `messageParams.Status`).

## 6. `PUT /api/v1/nong-nghiep/procurement-plans/{id}/note` — Sửa ghi chú (mọi trạng thái)

**Status:** DRAFT
**Quyền:** `nong-nghiep.procurement-plans.update`

Thân `{ "note": "…", "version": "51027" }` (`note` ≤ 1000, rỗng là xoá). **200** `data: null`. Lỗi: `NOT_FOUND`, `CORE.CONCURRENCY.CONFLICT`, `Note` `CORE.VALIDATION.MAX_LENGTH`.

## 7. `POST /api/v1/nong-nghiep/procurement-plans/{id}/confirm` — Chốt kế hoạch

**Status:** DRAFT
**Quyền:** `nong-nghiep.procurement-plans.confirm`

Thân `{ "version": "51027" }`. `CREATED` → `IN_PROGRESS`. Lỗi: `NONGNGHIEP.PROCUREMENT_PLAN.NO_PERIODS` (422, `KHTM-TB-03`), `NONGNGHIEP.PROCUREMENT_PLAN.PERIOD_PRICE_MISSING` (422, §0), `INVALID_STATUS` (422), `NOT_FOUND`, `CORE.CONCURRENCY.CONFLICT` (hai người cùng chốt — người sau, `KHTM-AC-02.7`). **200** `data: null`.

Thứ tự kiểm: `INVALID_STATUS` → `NO_PERIODS` → `PERIOD_PRICE_MISSING`. Lỗi nào cũng không đổi trạng thái.

| Mã | `ErrorType` | `messageParams` |
| --- | --- | --- |
| `NONGNGHIEP.PROCUREMENT_PLAN.PERIOD_PRICE_MISSING` | `BusinessRule` (422) | `Count` — số đợt chưa có giá, chuỗi số nguyên; `Periods` — tên các đợt chưa có giá theo thứ tự nhập, **tối đa 5 tên** đầu, nối bằng `", "` |

FE nhận biết đợt nào thiếu giá từ `periods[].unitPrice` là `null` hoặc `0` của chi tiết (§0), không phân tích `Periods`.

**Nút *Chốt kế hoạch* khoá trên giao diện khi còn đợt thiếu giá** (người dùng chốt 2026-12-02), ở cả trang xem lẫn trang Sửa: nút hiện nhưng không bấm được, kèm lý do nêu số đợt chưa có đơn giá. Trang xem đếm các đợt của chi tiết có `periods[].unitPrice` là `null` hoặc `0`; trang Sửa đếm theo các đợt **đang nhập** trong form — ô trống hay `0`, chưa lưu cũng tính. Không đợt nào thì nút giữ như hôm nay — `NO_PERIODS` vẫn từ máy chủ. Khoá ở giao diện chỉ để báo sớm: máy chủ vẫn trả `PERIOD_PRICE_MISSING` (422) là lớp cuối — người khác xoá giá giữa chừng, hay lời gọi không qua giao diện. Câu chữ của lý do và cách hiện thuộc màn ([`../../Design/Screens/66-nong-nghiep-pha4-khung-menu-ke-hoach-thu-mua.md`](../../Design/Screens/66-nong-nghiep-pha4-khung-menu-ke-hoach-thu-mua.md)).

**Hệ quả với kế hoạch đã chốt còn đợt chưa có giá** (`P4-Q21`, §0; đọc mã 2026-12-06): `missingPriceCount` vẫn lớn hơn `0` ở các kế hoạch đó. Danh sách không đọc field này; trang xem chỉ nhắc khi nút *Chốt kế hoạch* có mặt — `src/FE/src/app/modules/nong-nghiep/procurement-plans/pages/procurement-plan-detail/procurement-plan-detail.page.html`, chuỗi `@if (showConfirm() && missingPriceCount() > 0) {`. Trang *Sửa ghi chú* của kế hoạch Đang tiến hành thì vẫn hiện dải nhắc thiếu giá "… nên chưa chốt được kế hoạch …" trên khối đợt đã khoá — `src/FE/src/app/modules/nong-nghiep/procurement-plans/components/procurement-periods-fields/procurement-periods-fields.component.html`, chuỗi `@if (s.missingPriceCount() > 0) {`, không xét trạng thái. Đề xuất, chưa chốt: dải chỉ hiện khi form chưa khoá (`!s.locked()`), cùng ý với trang xem; spec màn 66 đổi trước, rồi mới tới mã.

## 8. `POST /api/v1/nong-nghiep/procurement-plans/{id}/complete` — Hoàn thành kế hoạch

**Status:** DRAFT
**Quyền:** `nong-nghiep.procurement-plans.confirm`

Thân `{ "version": "51027" }`. `IN_PROGRESS` → `COMPLETED`. Lỗi: `INVALID_STATUS` (422), `NOT_FOUND`, `CORE.CONCURRENCY.CONFLICT`. **200** `data: null`.

## 9. `DELETE /api/v1/nong-nghiep/procurement-plans/{id}` — Xoá

**Status:** DRAFT
**Quyền:** `nong-nghiep.procurement-plans.delete`

Xoá mềm kế hoạch và các đợt. Lỗi: `NONGNGHIEP.PROCUREMENT_PLAN.IN_USE` (422, `messageParams.Count`), `NOT_FOUND`. **200** `data: null`.

## 10. `GET /api/v1/nong-nghiep/procurement-plans/export` — Xuất tệp

**Status:** DRAFT
**Quyền:** `nong-nghiep.procurement-plans.export`; `[RequireAntiforgery]` (ghi nhật ký kiểm toán)

Tham số: `format` (`csv`·`xlsx`, mặc định `csv`), `columns` (lặp được), cùng bộ lọc §2. Khoá cột: `name`, `productionGroupName`, `seasonName`, `agriProductName`, `startDate`, `endDate`, `periodCount`, `status`. Tiêu đề và giá trị tiếng Việt theo [`exports.md`](../exports.md). Dòng nhật ký `nong-nghiep.procurement-plan.export`.
