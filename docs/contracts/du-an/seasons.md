---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Mùa vụ (module `nong-nghiep`, pha 2)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, lượt Mùa vụ + Kế hoạch sản xuất + Kế hoạch chi phí, 2026-11-28). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Controller — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/SeasonsController.cs`, chuỗi `private const string SeasonsRoute = NongNghiepRoutes.V1 + "/seasons";`; vòng đời, ghim phiên bản và ràng buộc ngày — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/Seasons/Season.cs`, chuỗi `public Result Launch(DateTimeOffset now, DateOnly today)`; Khởi chạy một giao dịch — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Seasons/SeasonCommands.cs`, chuỗi `internal static class SeasonLaunchWriter`; bộ tính công việc và dự toán — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Seasons/SeasonLaunching.cs`, chuỗi `public static class SeasonLaunchPlanner`; ghim quy trình — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Seasons/SeasonReferences.cs`, chuỗi `private static async Task<SeasonProcessVersionState?> PinProcessAsync(`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/SeasonLaunchEndpointsTests.cs`, chuỗi `Launch_MovesToInSeason_AndSpawnsOneTaskPerTemplatePerPlot_WithDatesAndFlags_MV_AC_03_1_P2_Q11`, và `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/SeasonEndpointsTests.cs`, chuỗi `APlotCannotBelongToTwoOverlappingOpenSeasons_AndTheErrorNamesTheHolder_MV_AC_02_3_BR_07` (đọc mã 2026-11-28). Test của project module xanh trên PostgreSQL thật qua Docker | Người dùng áp script `0009__nong-nghiep__them-bang-mua-vu-va-ke-hoach.sql` (**chưa áp**; cần `0007`, `0008` trước) lên database dev, gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:`; hình dạng dưới đây không đổi. **Chưa gọi thử trên database dev** |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/mua-vu/business-rules.md`](../../../spec/nong-nghiep/mua-vu/business-rules.md). Màn: [`../../Design/Screens/55-nong-nghiep-mua-vu.md`](../../Design/Screens/55-nong-nghiep-mua-vu.md). Quyết định: [ADR-0177](../../adr/0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md), [ADR-0179](../../adr/0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md). Hai card đi cùng: [`production-plans.md`](production-plans.md), [`cost-plans.md`](cost-plans.md).

Đường dẫn `/api/v1/nong-nghiep/seasons`; quyền `nong-nghiep.seasons.{read,create,update,launch,transition,assign}`. **Không có `DELETE`** (`P2-Q54`: bản đầu chỉ Huỷ; khoá `delete` đã seed nhưng chưa có hành động nào dùng). Mùa vụ **không** theo khuôn danh mục ([`catalog.md`](catalog.md)): không `code`, `source`, `libraryKey`; phân trang, `sortBy`, `searchText`, `fieldErrors`, `version` theo [`../README.md`](../README.md) §8 và [`catalog.md`](catalog.md) §0. Không nhập/xuất tệp.

## 0. Mô hình và vòng đời

| `status` | Nhãn | Sửa được | Chuyển tới |
| --- | --- | --- | --- |
| `CREATED` | Khởi tạo | Mọi ô; gán vườn | `IN_SEASON` (Khởi chạy), `CANCELLED` (Huỷ) |
| `IN_SEASON` | Trong mùa vụ | **Chỉ** `expectedEndDate`, `harvestFrom`/`harvestTo`, `note`; vườn không đổi | `COMPLETED` (Hoàn thành), `CANCELLED` |
| `COMPLETED` | Hoàn thành | — (chỉ xem) | — |
| `CANCELLED` | Đã huỷ | — (chỉ xem) | — |

- **Khởi chạy** là MỘT giao dịch (`P2-Q05`, `MV-AC-03.7`): đổi trạng thái, sinh **công việc theo quy trình đã ghim × từng vườn**, một **kế hoạch sản xuất** và một **kế hoạch chi phí**. Lỗi bước nào thì không ghi gì. Hai người cùng bấm: người sau nhận `CORE.CONCURRENCY.CONFLICT` (409) — công việc không sinh hai lần (còn chỉ mục duy nhất `(season, vườn, công việc mẫu)` ở database).
- **Quy trình áp dụng ghim phiên bản đã xuất bản:** lúc **lưu** (Thêm; Sửa khi `CREATED`) máy chủ ghi `processVersionNo` = phiên bản đã xuất bản **mới nhất** của quy trình; Khởi chạy dùng đúng bản đã ghim, kể cả khi quy trình sau đó *Dừng hoạt động* (`MV-AC-03.4`) hay có phiên bản mới. Sửa mùa vụ `CREATED` mà quy trình vẫn `ACTIVE` thì ghim lại bản mới nhất; quy trình đã `INACTIVE` và **không đổi** thì giữ bản đã ghim. **Lệch spec:** spec nói "chốt lúc khởi chạy" (`MV-BR-08`, `QT-BR-06`); mã ghim lúc lưu theo yêu cầu thi công lượt này, và khởi chạy dùng bản đã ghim.
- **Giữ vườn:** một vườn không thuộc hai mùa vụ `CREATED`/`IN_SEASON` có khoảng `[startDate, expectedEndDate]` giao nhau (`MV-BR-07`, kể cả ngày biên). Kiểm lúc Thêm, Sửa (kể cả kéo dài `expectedEndDate` khi đang chạy), Gán vườn và Khởi chạy. Chạm nhau ở ngày biên là giao.
- **Phạm vi nông hộ** ([ADR-0179](../../adr/0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md), `MV-BR-12`): tài khoản liên kết nông hộ chỉ thấy mùa vụ **của nhóm mình mà có vườn của hộ mình**; `householdCount = 1`, `plotCount`, `areaHa`, `expectedYield` chỉ tính vườn của hộ mình; mùa vụ khác (kể cả cùng nhóm) như không tồn tại (404). **Mọi lệnh ghi** (`POST`, `PUT`, `launch`, `complete`, `cancel`, `plot-options`, `launch-preview`) của tài khoản liên kết là `NONGNGHIEP.SCOPE.LINKED_ACCOUNT_READ_ONLY` (403), bất kể vai trò.

## 1. Hình dạng một mùa vụ — `items[]` của §2 và `data` của §4 (cùng shape; chi tiết thêm các field ghi "chỉ chi tiết")

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | string (uuid) | |
| `productionGroupId`, `productionGroupCode`, `productionGroupName`, `productionGroupIsActive` | | Nhóm sản xuất — đọc ghép lúc truy vấn |
| `name` | string | ≤ 200; **không trùng trong nhóm**, không phân biệt hoa thường và dấu (`P2-Q31`) |
| `field` | string | `CROP` — **chỉ đọc**, lấy từ nhóm (`MV-AC-01.2`) |
| `cropSpeciesId`, `cropSpeciesCode`, `cropSpeciesName` | | Loài — **chỉ đọc**, lấy từ nhóm lúc lưu |
| `cropVarietyId`, `cropVarietyCode`, `cropVarietyName`, `cropVarietyIsActive` | | Giống (tuỳ chọn); bốn field `null` khi không chọn |
| `provinceCode`, `provinceName` | string \| null | Khu vực — **một** tỉnh, tên đọc từ danh mục hành chính |
| `seasonType` | string \| null | `MAIN` Chính vụ · `OFF_SEASON` Trái vụ (nhận cả nhãn tiếng Việt, không phân biệt hoa thường và dấu) |
| `mainProductId`, `mainProductCode`, `mainProductName`, `mainProductIsActive` | | Sản phẩm nông nghiệp chính (tuỳ chọn; FE điền sẵn theo nhóm, sửa được) |
| `processId`, `processName`, `processStatus` | | Quy trình áp dụng; `processStatus` là trạng thái **hiện hành** của quy trình |
| `processVersionNo` | integer | Phiên bản đã **ghim** (§0) |
| `standard` | string | Mã tiêu chuẩn **lấy từ phiên bản đã ghim** (22 mã của [`production-groups.md`](production-groups.md) §6) — chỉ đọc |
| `diseaseRegulationId`, `diseaseRegulationName`, `diseaseRegulationIsActive` | | Quy định xử lý (tuỳ chọn, **chỉ để tra cứu**); ba field `null` khi không chọn |
| `startDate`, `expectedEndDate`, `harvestFrom`, `harvestTo`, `lastLaunchDate` | string `yyyy-MM-dd` | Ngày bắt đầu; ngày kết thúc dự kiến; thu hoạch dự kiến từ–đến; ngày cuối cùng được phép khởi chạy |
| `note` | string \| null | ≤ 1000 |
| `status` | string | §0 |
| `launchedAt`, `completedAt`, `cancelledAt` | string \| null | Ngày giờ chuyển trạng thái (`MV-BR-14`) |
| `cancelReason` | string \| null | Lý do huỷ, ≤ 500 |
| `householdCount`, `plotCount`, `areaHa` | integer, integer, number | **Tính khi đọc** từ vườn của mùa vụ (`MV-BR-10`); `areaHa` = tổng `areaHa` các vườn; **theo phạm vi** của tài khoản (§0) |
| `expectedYield`, `yieldUnit` | number \| null, string \| null | **Tính khi đọc** = `expectedYield` của **phiên bản quy trình đã ghim** (năng suất/ha) × `areaHa` (`P2-Q09`); `null` khi quy trình không khai năng suất hoặc chưa có vườn. `yieldUnit` là mã (`kg`·`ta`·`tan`·`yen`) |
| `createdAt`, `createdBy`, `updatedAt`, `updatedBy`, `version` | | Như [`catalog.md`](catalog.md) §0 |
| `plots` | array | **Chỉ chi tiết.** `[{ plotId, plotCode, plotName, householdId, householdCode, householdName, address, areaHa }]` — `address` là [`administrative-units.md`](administrative-units.md) §3 (đọc); sắp theo mã nông hộ rồi mã vườn; theo phạm vi |
| `statusHistory` | array | **Chỉ chi tiết.** `[{ status, at, reason }]` theo thứ tự thời gian: `CREATED` (lúc tạo), rồi `IN_SEASON`, `COMPLETED` hay `CANCELLED` (kèm `reason` = lý do huỷ, còn lại `null`) |
| `taskCount`, `requiredTasksOpen` | integer | **Chỉ chi tiết.** Số công việc đã sinh; số công việc **bắt buộc** chưa `COMPLETED` (cho nút Hoàn thành chặn trước, `MV-AC-04.4`) |
| `productionPlanId`, `costPlanId` | string \| null | **Chỉ chi tiết.** Kế hoạch sinh ra khi Khởi chạy; `null` khi chưa khởi chạy |

Ví dụ (phác thảo, chưa phải response thật):

```json
{
  "id": "0193a4d0-7b10-7a60-8c33-8b4a5f6e7d10",
  "productionGroupId": "0193a4d0-3e4d-7a60-8c33-8b4a5f6e7d03", "productionGroupCode": "NSX-PL06", "productionGroupName": "Nhóm SX Rau tía tô", "productionGroupIsActive": true,
  "name": "Tía tô vụ xuân", "field": "CROP",
  "cropSpeciesId": "0193a4d0-1c2b-7e40-8a11-6f2e3d4c5b01", "cropSpeciesCode": "00221", "cropSpeciesName": "Tía tô",
  "cropVarietyId": null, "cropVarietyCode": null, "cropVarietyName": null, "cropVarietyIsActive": null,
  "provinceCode": "80", "provinceName": "Tỉnh Tây Ninh", "seasonType": "MAIN",
  "mainProductId": null, "mainProductCode": null, "mainProductName": null, "mainProductIsActive": null,
  "processId": "0193a4d0-5a10-7a60-8c33-8b4a5f6e7d10", "processName": "Quy trình tía tô VietGAP", "processStatus": "ACTIVE", "processVersionNo": 2, "standard": "VIETGAP",
  "diseaseRegulationId": null, "diseaseRegulationName": null, "diseaseRegulationIsActive": null,
  "startDate": "2027-03-01", "expectedEndDate": "2027-06-30", "harvestFrom": "2027-05-15", "harvestTo": "2027-06-20", "lastLaunchDate": "2027-03-10",
  "note": null, "status": "IN_SEASON",
  "launchedAt": "2027-03-02T01:10:00+00:00", "completedAt": null, "cancelledAt": null, "cancelReason": null,
  "householdCount": 2, "plotCount": 3, "areaHa": 2.5, "expectedYield": 37.5, "yieldUnit": "tan",
  "createdAt": "2027-02-20T08:20:11+00:00", "createdBy": "quantri", "updatedAt": "2027-03-02T01:10:00+00:00", "updatedBy": "quantri", "version": "51027",
  "plots": [{ "plotId": "…", "plotCode": "NH-0001.001", "plotName": "Vườn trước nhà", "householdId": "…", "householdCode": "NH-0001", "householdName": "Nguyễn Thị Xuân",
              "address": { "provinceCode": "80", "provinceName": "Tỉnh Tây Ninh", "wardCode": "28165", "wardName": "Xã Phước Lý", "detail": "Ấp Trong", "inCatalog": true }, "areaHa": 1.0 }],
  "statusHistory": [{ "status": "CREATED", "at": "2027-02-20T08:20:11+00:00", "reason": null }, { "status": "IN_SEASON", "at": "2027-03-02T01:10:00+00:00", "reason": null }],
  "taskCount": 42, "requiredTasksOpen": 40, "productionPlanId": "…", "costPlanId": "…"
}
```

---

## 2. `GET /api/v1/nong-nghiep/seasons`

**Status:** DRAFT
**Quyền:** `nong-nghiep.seasons.read`

Danh sách mùa vụ (cột `MV-AC-06.2`), `items[]` là §1 **không** có `plots`, `statusHistory`, `taskCount`, `requiredTasksOpen`, `productionPlanId`, `costPlanId`.

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `page` · `pageSize` · `sortDescending` | `1` · `20` · `false` | Theo [`../README.md`](../README.md) §8 |
| `sortBy` | `startDate` | Allowlist: `name`, `productionGroupName`, `cropSpeciesName`, `processName`, `startDate`, `expectedEndDate`, `householdCount`, `areaHa`, `status`. Ngoài allowlist là 400. Tiêu chí phụ `id`. Màn gửi `sortDescending=true` để mới nhất trước |
| `searchText` | — | Khớp một phần `name`, không phân biệt hoa thường và dấu (`MV-AC-06.3`). Tối đa 100 ký tự |
| `status` | — | Lặp được (`status=CREATED&status=IN_SEASON`), **HOẶC** giữa các giá trị; ngoài bốn mã là `CORE.VALIDATION.FORMAT` |
| `productionGroupId` | — | Lọc theo nhóm (`MV-AC-06.5`) |
| `from` · `to` | — | `yyyy-MM-dd`, có thể chỉ một đầu. Khớp khi khoảng `[startDate, expectedEndDate]` **giao** `[from, to]` (`P2-Q46`, `MV-AC-06.10`). `from > to` là `CORE.VALIDATION.DATE_RANGE_INVALID` ở khoá `To` |

`data` = `{ items, page, pageSize, totalCount }`. Lỗi: `CORE.VALIDATION.FAILED`, `CORE.AUTH.NOT_AUTHENTICATED`, `CORE.AUTH.FORBIDDEN`. Tài khoản liên kết nông hộ: §0.

## 3. `GET /api/v1/nong-nghiep/seasons/summary` — dải tổng

**Status:** DRAFT
**Quyền:** `nong-nghiep.seasons.read`

Cùng bộ lọc §2 (`searchText`, `status`, `productionGroupId`, `from`, `to`; không phân trang, không sắp xếp). Tính trên **toàn bộ** mùa vụ khớp bộ lọc (`MV-AC-06.1`, `MV-AC-06.4`):

```json
{ "seasonCount": 12, "householdCount": 31, "areaHa": 48.25, "expectedYield": 120.5, "yieldUnit": "tan", "hasMultipleYieldUnits": false }
```

`householdCount` và `areaHa` là **cộng các dòng** (một nông hộ ở hai mùa vụ tính hai lần). `expectedYield`, `yieldUnit`: cộng sản lượng các dòng **có** sản lượng khi chúng cùng đơn vị tính; khác đơn vị thì `expectedYield = null`, `yieldUnit = null`, `hasMultipleYieldUnits = true` (`MV-AC-06.11`, `P2-Q48`); chưa dòng nào có sản lượng thì cả hai `null` và `hasMultipleYieldUnits = false`. Rỗng: `seasonCount = 0`, `householdCount = 0`, `areaHa = 0`. Theo phạm vi của tài khoản (§0).

## 4. `GET /api/v1/nong-nghiep/seasons/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.seasons.read`

`data` là §1 **đủ** field. Lỗi: `NONGNGHIEP.SEASON.NOT_FOUND` (`NotFound`, 404) — không có, đã xoá, của đơn vị khác, hoặc (tài khoản liên kết nông hộ) không có vườn của hộ mình (`MV-AC-06.9`); `CORE.ROUTE.NOT_FOUND` khi `{id}` không phải uuid.

## 5. `POST /api/v1/nong-nghiep/seasons`

**Status:** DRAFT
**Quyền:** `nong-nghiep.seasons.create`; kèm `plotIds` khác rỗng thì cần thêm `nong-nghiep.seasons.assign`; kèm `launch = true` thì cần thêm `nong-nghiep.seasons.launch` (thiếu thì `CORE.AUTH.FORBIDDEN` 403, không lưu gì)

```json
{
  "productionGroupId": "0193a4d0-3e4d-7a60-8c33-8b4a5f6e7d03",
  "name": "Tía tô vụ xuân",
  "cropVarietyId": null,
  "provinceCode": "80",
  "seasonType": "MAIN",
  "mainProductId": null,
  "processId": "0193a4d0-5a10-7a60-8c33-8b4a5f6e7d10",
  "diseaseRegulationId": null,
  "startDate": "2027-03-01",
  "expectedEndDate": "2027-06-30",
  "harvestFrom": "2027-05-15",
  "harvestTo": "2027-06-20",
  "lastLaunchDate": "2027-03-10",
  "note": null,
  "plotIds": ["0193a4d0-6c11-7a60-8c33-000000000001"],
  "launch": false
}
```

| Field | Bắt buộc | Ghi chú |
| --- | :---: | --- |
| `productionGroupId` | ✔ | Nhóm **có**, *Hoạt động*. Loài và lĩnh vực của mùa vụ lấy từ nhóm — **không nhận từ body** |
| `name` | ✔ | ≤ 200; không trùng trong nhóm |
| `cropVarietyId` | | Giống **có**, *Hoạt động*, **thuộc loài của nhóm** |
| `provinceCode` | | Tỉnh có trong danh mục hành chính |
| `seasonType` | | `MAIN` · `OFF_SEASON` (hay nhãn) |
| `mainProductId` | | Sản phẩm **có**, *Hoạt động*, **thuộc loài của nhóm** |
| `processId` | ✔ | Quy trình **có**, `ACTIVE`, đã xuất bản, **cùng loài với nhóm**; nếu phiên bản mới nhất có giống thì **cùng giống** với `cropVarietyId`; nếu có khu vực thì `provinceCode` (khi có) nằm trong đó (`MV-BR-08`, `P2-Q08`) |
| `diseaseRegulationId` | | Quy định **có**, `isActive`, **cùng loài** |
| `startDate`, `expectedEndDate`, `harvestFrom`, `harvestTo`, `lastLaunchDate` | ✔ | `startDate ≤ expectedEndDate` (bằng nhau được); `harvestFrom ≤ harvestTo` và cả hai nằm trong `[startDate, expectedEndDate]`; `lastLaunchDate` nằm trong `[startDate, expectedEndDate]` (`MV-BR-09`, `P2-Q10`) |
| `note` | | ≤ 1000 |
| `plotIds` | | Vắng/rỗng được (`MV-AC-02.8`). Mỗi vườn **có**, *Hoạt động*, của nông hộ *Hoạt động* **thuộc nhóm**, không lặp, không bị mùa vụ khác giữ (§0) |
| `launch` | | Mặc định `false`. `true` = Thêm **rồi** Khởi chạy trong một giao dịch (`MV-AC-03.2`); điều kiện như §10 |

**201** `{ "id": "…" }` kèm `Location`; mùa vụ mới `status = CREATED`, `processVersionNo` đã ghim. Lỗi trong `fieldErrors` của `CORE.VALIDATION.FAILED` (400):

| Khoá | `code` | Khi nào |
| --- | --- | --- |
| `ProductionGroupId`, `Name`, `ProcessId`, `StartDate`, `ExpectedEndDate`, `HarvestFrom`, `HarvestTo`, `LastLaunchDate` | `CORE.VALIDATION.REQUIRED` | Vắng, rỗng, `Guid` rỗng (`MV-AC-01.3`) |
| `Name`, `Note` | `CORE.VALIDATION.MAX_LENGTH` | Quá 200 / 1000 |
| `SeasonType`, `ProvinceCode` (dài quá), ngày sai kiểu | `CORE.VALIDATION.FORMAT` | Ngoài miền |
| `ExpectedEndDate` | `NONGNGHIEP.SEASON.END_BEFORE_START` | Kết thúc dự kiến sớm hơn bắt đầu (`MV-AC-01.8`) |
| `HarvestFrom`, `HarvestTo` | `NONGNGHIEP.SEASON.HARVEST_OUT_OF_RANGE` | Thu hoạch dự kiến ra ngoài khoảng hay đảo đầu cuối (`MV-AC-01.9`) — khoảng hợp lệ là hai ô ngày FE vừa chọn, nên lỗi không mang `messageParams` (allowlist của Core chỉ cho bốn khoá `CORE.VALIDATION.*`) |
| `LastLaunchDate` | `NONGNGHIEP.SEASON.LAUNCH_DEADLINE_OUT_OF_RANGE` | Ngoài `[startDate, expectedEndDate]` (không `messageParams`, như dòng trên) |
| `PlotIds` | `CORE.VALIDATION.DUPLICATE_ITEMS` | Lặp vườn |
| `Name` | `NONGNGHIEP.SEASON.NAME_TAKEN` | Nhóm đã có mùa vụ chưa xoá cùng tên (`MV-AC-01.10`); `messageParams.Name` |
| `ProductionGroupId` | `NONGNGHIEP.SEASON.PRODUCTION_GROUP_NOT_FOUND` · `…PRODUCTION_GROUP_INACTIVE` | Nhóm không có (hay ngoài phạm vi) / đã ngừng |
| `CropVarietyId` | `NONGNGHIEP.SEASON.CROP_VARIETY_NOT_FOUND` · `…CROP_VARIETY_INACTIVE` · `…CROP_VARIETY_NOT_OF_SPECIES` | Giống không có / ngừng / không thuộc loài của nhóm |
| `ProvinceCode` | `NONGNGHIEP.SEASON.PROVINCE_NOT_FOUND` | Mã không có trong danh mục hành chính |
| `MainProductId` | `NONGNGHIEP.SEASON.MAIN_PRODUCT_NOT_FOUND` · `…MAIN_PRODUCT_INACTIVE` · `…MAIN_PRODUCT_NOT_OF_SPECIES` | Như giống |
| `ProcessId` | `NONGNGHIEP.SEASON.PROCESS_NOT_FOUND` · `…PROCESS_NOT_PUBLISHED` · `…PROCESS_INACTIVE` · `…PROCESS_NOT_OF_SPECIES` · `…PROCESS_VARIETY_MISMATCH` · `…PROCESS_PROVINCE_MISMATCH` | Không có / chưa xuất bản lần nào (`DRAFT`) / đã *Dừng hoạt động* (chỉ khi **chọn mới**) / khác loài nhóm / giống quy trình khác giống mùa vụ / khu vực mùa vụ ngoài khu vực quy trình |
| `DiseaseRegulationId` | `NONGNGHIEP.SEASON.REGULATION_NOT_FOUND` · `…REGULATION_INACTIVE` · `…REGULATION_NOT_OF_SPECIES` | Không có / đã ngừng (chỉ khi **chọn mới**) / khác loài |
| `PlotIds[i]` | `NONGNGHIEP.SEASON.PLOT_NOT_FOUND` · `…PLOT_INACTIVE` · `…PLOT_NOT_IN_GROUP` · `…PLOT_HELD` | Vườn không có (hay ngoài phạm vi) / vườn hay nông hộ ngừng hoạt động / nông hộ không thuộc nhóm / đang bị mùa vụ khác giữ chồng thời gian — `messageParams`: `PlotName`, `SeasonName`, `EndDate` (`yyyy-MM-dd`) của mùa vụ đang giữ (`MV-AC-02.3`, `MV-TB-03`) |

Khi `launch = true`, thiếu điều kiện khởi chạy là lỗi của §10 (`LAUNCH_NOT_READY`) và **không lưu gì**. Mã dùng chung: `CORE.AUTH.NOT_AUTHENTICATED`, `CORE.AUTH.CSRF_REJECTED`, `CORE.AUTH.ORIGIN_REJECTED`, `CORE.AUTH.FORBIDDEN`, `NONGNGHIEP.SCOPE.LINKED_ACCOUNT_READ_ONLY`.

## 6. `PUT /api/v1/nong-nghiep/seasons/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.seasons.update`; `plotIds` có mặt và **khác** tập hiện có thì cần thêm `nong-nghiep.seasons.assign`

Thân = thân §5 **không** có `launch`, cộng `version` (✔). `plotIds` **vắng** (`null`) = giữ nguyên vườn; `[]` = bỏ hết vườn (chỉ `CREATED`).

- `CREATED`: sửa mọi ô như §5 (`MV-AC-05.1`); `processVersionNo` ghim lại theo §0.
- `IN_SEASON`: chỉ `expectedEndDate`, `harvestFrom`, `harvestTo`, `note` đổi được (`MV-AC-05.2`). Gửi **khác giá trị đang lưu** ở ô khác (kể cả `plotIds`) là `NONGNGHIEP.SEASON.FIELD_LOCKED` ở khoá của ô đó (400); gửi y nguyên thì được. Kéo dài `expectedEndDate` làm vườn chồng mùa vụ khác là `PLOT_HELD` ở `PlotIds[i]`. `lastLaunchDate` vẫn phải nằm trong `[startDate, expectedEndDate]` mới.
- `COMPLETED` / `CANCELLED`: `NONGNGHIEP.SEASON.INVALID_STATUS` (`BusinessRule`, 422; `messageParams.Status`) — chỉ xem (`MV-AC-05.3`).

**200** `data: null`. Lỗi: như §5 cộng `NONGNGHIEP.SEASON.NOT_FOUND` (404), `CORE.CONCURRENCY.CONFLICT` (409: `version` vắng, không đọc được hay lệch), `INVALID_STATUS`, `FIELD_LOCKED`. Loài, giống, sản phẩm, quy trình, quy định *Ngừng hoạt động* chỉ bị từ chối khi **đổi sang** nó.

## 7. `PUT /api/v1/nong-nghiep/seasons/{id}/plots` — Gán nông hộ và vườn

**Status:** DRAFT
**Quyền:** `nong-nghiep.seasons.assign`

Thân `{ "plotIds": ["…"], "version": "51027" }` (cả hai ✔; `plotIds` được rỗng). **Thay toàn bộ** tập vườn của mùa vụ `CREATED` (`MV-AC-02.9`); mùa vụ khác `CREATED` là `INVALID_STATUS` (422, `MV-AC-02.5`). Kiểm từng vườn như §5 (`PlotIds[i]`). **200** `data: null`. Lỗi: `NOT_FOUND` (404), `CONCURRENCY.CONFLICT` (409), `INVALID_STATUS`, mã `PlotIds[i]` của §5.

## 8. `GET /api/v1/nong-nghiep/seasons/plot-options` — Hộp chọn vườn

**Status:** DRAFT
**Quyền:** `nong-nghiep.seasons.assign`

Vườn của nông hộ **thuộc nhóm** để chọn vào mùa vụ (hộp C7 của [`../../Design/Screens/52-nong-nghiep-pha2-khung-menu-khuon-chung.md`](../../Design/Screens/52-nong-nghiep-pha2-khung-menu-khuon-chung.md)), kèm vườn **không chọn được** và lý do.

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `productionGroupId` | — (✔) | Nhóm có thật; vắng/rỗng là `CORE.VALIDATION.REQUIRED` |
| `seasonId` | — | Mùa vụ đang sửa — **không** tính là "đang giữ" vườn |
| `startDate` · `endDate` | — | Khoảng thời gian mùa vụ (từ form). **Thiếu một** thì không vườn nào bị coi là đang bị giữ |
| `selectable` | — | `true` chỉ vườn chọn được; `false` chỉ vườn không chọn được |
| `searchText` | — | Khớp một phần tên vườn, mã vườn, tên nông hộ, không phân biệt hoa thường và dấu. ≤ 100 ký tự |
| `page` · `pageSize` | `1` · `20` | Theo [`../README.md`](../README.md) §8; thứ tự cố định: mã nông hộ, mã vườn |

`data` = `{ items, page, pageSize, totalCount }`, mỗi phần tử:

```json
{ "plotId": "…", "plotCode": "NH-0001.001", "plotName": "Vườn trước nhà", "areaHa": 1.0,
  "address": { "provinceCode": "80", "provinceName": "Tỉnh Tây Ninh", "wardCode": "28165", "wardName": "Xã Phước Lý", "detail": "Ấp Trong", "inCatalog": true },
  "householdId": "…", "householdCode": "NH-0001", "householdName": "Nguyễn Thị Xuân",
  "selectable": false, "unselectableReason": "PLOT_HELD",
  "heldBySeasonId": "…", "heldBySeasonName": "Tía tô vụ đông", "heldByEndDate": "2027-02-28" }
```

`unselectableReason`: `null` khi chọn được; `HOUSEHOLD_INACTIVE`, `PLOT_INACTIVE`, `PLOT_HELD` (thứ tự ưu tiên); ba field `heldBy*` chỉ khác `null` khi `PLOT_HELD`. Nông hộ đã bị *Loại bỏ khỏi nhóm* hay thuộc nhóm khác **không** có mặt. Lỗi: `CORE.VALIDATION.FAILED`, `NONGNGHIEP.PRODUCTION_GROUP.NOT_FOUND` (404), `CORE.AUTH.FORBIDDEN`, `NONGNGHIEP.SCOPE.LINKED_ACCOUNT_READ_ONLY`.

## 9. `GET /api/v1/nong-nghiep/seasons/{id}/launch-preview` — Xem trước khởi chạy

**Status:** DRAFT
**Quyền:** `nong-nghiep.seasons.launch`

Lời đọc cho hộp *Khởi chạy mùa vụ* (số trong hộp không do FE tự nhân — công thức sinh việc là luật `P2-Q11`). **Không ghi gì.** Dùng đúng bộ tính của §10, nên số khớp với kết quả thật tại thời điểm đọc.

```json
{
  "canLaunch": true,
  "blockers": [],
  "processId": "…", "processName": "Quy trình tía tô VietGAP", "processVersionNo": 2,
  "taskTemplateCount": 14, "plotCount": 3, "householdCount": 2, "taskCount": 42, "areaHa": 2.5,
  "lastLaunchDate": "2027-03-10",
  "missingPriceMaterialCount": 1, "missingPriceItemCount": 3, "missingLaborRateCount": 14
}
```

- `canLaunch = true` khi `blockers` rỗng **và** mùa vụ `CREATED`. `blockers[]`: `{ "code": "…", "params": { … } }` với `code`: `NO_PLOTS` (chưa có vườn, `MV-AC-02.4`) · `LAUNCH_DEADLINE_PASSED` (quá hạn, `params.Deadline` `yyyy-MM-dd`, `MV-AC-03.3`) · `PROCESS_VERSION_NOT_FOUND` (không đọc được phiên bản đã ghim) · `PLOT_INACTIVE` (`params.PlotName`; vườn hay nông hộ đã ngừng hoạt động sau lúc chọn) · `PLOT_HELD` (`params.PlotName`, `SeasonName`, `EndDate`).
- `taskCount` = công việc mẫu của phiên bản đã ghim × số vườn. `missingPriceMaterialCount` = số **vật tư** khác nhau chưa có đơn giá *Hoạt động* trong Ngân hàng giá; `missingPriceItemCount` = số **khoản** (công việc × vườn × vật tư) thiếu đơn giá (`KHCP-TB-01`); `missingLaborRateCount` = số dòng nhân công chưa có đơn giá giờ (xem [`cost-plans.md`](cost-plans.md) §0 — hôm nay chưa có nguồn đơn giá nhân công nên bằng số dòng nhân công).
- Mùa vụ không `CREATED`: **200** với `canLaunch = false` và `blockers = [{ "code": "INVALID_STATUS", "params": { "Status": "IN_SEASON" } }]`. Lỗi: `NOT_FOUND` (404), `CORE.AUTH.FORBIDDEN`, `NONGNGHIEP.SCOPE.LINKED_ACCOUNT_READ_ONLY`.

## 10. `POST /api/v1/nong-nghiep/seasons/{id}/launch` — Khởi chạy

**Status:** DRAFT
**Quyền:** `nong-nghiep.seasons.launch`

Thân `{ "version": "51027" }`. Trong **một giao dịch**: (1) `status = IN_SEASON`, `launchedAt`; (2) công việc theo quy trình đã ghim cho **từng vườn** (`P2-Q11`) — mỗi công việc mẫu × mỗi vườn một dòng, `plannedStartDate = startDate + (startDay − 1)`, `plannedEndDate = startDate + (endDay − 1)` (ngày thứ 1 = ngày bắt đầu mùa vụ), sao chép tên, hướng dẫn, ba cờ, trạng thái đầu `NOT_STARTED`; (3) **một kế hoạch sản xuất** tên = tên mùa vụ; (4) **một kế hoạch chi phí** tên = tên mùa vụ, dự toán chốt theo [`cost-plans.md`](cost-plans.md) §0. **200** `data`:

```json
{ "taskCount": 42, "plotCount": 3, "householdCount": 2, "missingPriceItemCount": 3 }
```

(`MV-TB-01`: công việc đã sinh cho bao nhiêu vườn; `KHCP-TB-01`: bao nhiêu khoản thiếu đơn giá.) Lỗi:

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `NONGNGHIEP.SEASON.NOT_FOUND` | `NotFound` | 404 | |
| `NONGNGHIEP.SEASON.INVALID_STATUS` | `BusinessRule` | 422 | Mùa vụ không `CREATED` (`MV-AC-03.5`); `messageParams.Status` |
| `NONGNGHIEP.SEASON.LAUNCH_NOT_READY` | `BusinessRule` | 422 | Còn điều kiện thiếu (các `blockers` của §9). `messageParams.Reasons` = các `code` cách nhau bởi dấu phẩy. Ngày so với hạn tính theo giờ Việt Nam (UTC+7) |
| `CORE.VALIDATION.FAILED` | `Validation` | 400 | `PlotIds[i]` = `NONGNGHIEP.SEASON.PLOT_HELD` — vườn bị mùa vụ khác giữ chồng thời gian khi khởi chạy; `i` là chỉ số trong `plots` của chi tiết mùa vụ (mã nông hộ rồi mã vườn); khi Thêm kèm Khởi chạy (§5) là chỉ số trong `plotIds` đã gửi |
| `CORE.CONCURRENCY.CONFLICT` | `Conflict` | 409 | `version` vắng, không đọc được hay lệch — gồm cả hai người cùng bấm (`MV-AC-03.6`) |

## 11. `POST /api/v1/nong-nghiep/seasons/{id}/complete` — Hoàn thành

**Status:** DRAFT
**Quyền:** `nong-nghiep.seasons.transition`

Thân `{ "version": "…" }`. `IN_SEASON` → `COMPLETED`, ghi `completedAt`. **Chỉ** việc `isRequired` chưa `COMPLETED` mới chặn; việc không bắt buộc còn lại **không** chặn và không cảnh báo (`MV-AC-04.8`, `P2-Q49`). **200** `data: null`. Lỗi: `NOT_FOUND` (404); `INVALID_STATUS` (422); `NONGNGHIEP.SEASON.REQUIRED_TASKS_OPEN` (`BusinessRule`, 422; `messageParams.Count` = số việc bắt buộc còn lại — `MV-TB-05`); `CONFLICT` (409).

## 12. `POST /api/v1/nong-nghiep/seasons/{id}/cancel` — Huỷ

**Status:** DRAFT
**Quyền:** `nong-nghiep.seasons.transition`

Thân `{ "reason": "Mất mùa do úng", "version": "…" }`. `CREATED` hay `IN_SEASON` → `CANCELLED`, ghi `cancelledAt`, `cancelReason`. Công việc đã sinh **giữ nguyên để xem** (không xoá, không đổi trạng thái; màn Công việc tính "không thực hiện được nữa" theo `status` của mùa vụ — `MV-AC-04.5`). **200** `data: null`. Lỗi: `reason` trống/toàn khoảng trắng → `CORE.VALIDATION.REQUIRED`, quá 500 ký tự → `CORE.VALIDATION.MAX_LENGTH` ở khoá `Reason` (`MV-AC-04.7`); `NOT_FOUND`; `INVALID_STATUS` (`COMPLETED`/`CANCELLED`); `CONFLICT`.

---

## Ghi chú cho FE

- **Tài khoản nông hộ chỉ đọc:** mọi nút ghi ẩn; `plot-options`, `launch-preview` 403 với tài khoản liên kết (§0).
- **Khởi chạy từ form Thêm** (`MV-AC-03.2`): một lời gọi `POST` với `launch = true` — máy chủ lưu và khởi chạy trọn hoặc không gì. Muốn xem hộp xác nhận có số liệu trước khi lưu thì chưa có `launch-preview` cho mùa vụ chưa lưu: lưu trước (`launch = false`) rồi mở hộp ở chi tiết, hoặc để hộp không số.
- **`standard`, `cropSpeciesId`, `field`** là chỉ đọc: hiện giá trị máy chủ trả; đổi nhóm thì FE điền lại loài và xoá giống, quy trình, quy định, vườn (`K7`).
- **Ô quy trình** của form: [`production-processes.md`](production-processes.md) §2 với `status=ACTIVE&cropSpeciesId=<loài của nhóm>`; máy chủ kiểm lại giống, khu vực khi lưu. **Ô quy định:** [`disease-regulations.md`](disease-regulations.md) §1 với `isActive=true&cropSpeciesId=`.
- Số `householdCount`, `plotCount`, `areaHa`, `expectedYield` là số tính — FE không tự cộng.
- Công việc đã sinh xem và xử lý ở màn Công việc: [`tasks.md`](tasks.md). Hoàn thành mùa vụ đếm việc bắt buộc chưa xong từ chính bảng công việc (kể cả việc phát sinh chờ duyệt).
