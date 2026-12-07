---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Kế hoạch chi phí (module `nong-nghiep`, pha 2, chỉ xem)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, lượt Mùa vụ + Kế hoạch sản xuất + Kế hoạch chi phí, 2026-11-28). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Controller — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/PlansControllers.cs`, chuỗi `private const string CostPlansRoute = NongNghiepRoutes.V1 + "/cost-plans";`; công thức dự toán — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Seasons/SeasonLaunching.cs`, chuỗi `private static decimal Round(decimal amount)`; nguồn đơn giá giờ nhân công (hôm nay rỗng) — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Seasons/EfSeasonRepository.cs`, chuỗi `internal sealed class NoLaborRateSource`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/SeasonDomainTests.cs`, chuỗi `Labor_IsHoursTimesAreaTimesTheHourlyRateOfTheCostType_KHCP_AC_02_3`, và `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/SeasonLaunchEndpointsTests.cs`, chuỗi `CostPlan_DoesNotChangeWhenPricesOrTheProcessChangeAfterLaunch_KHCP_AC_02_6_02_7` (đọc mã 2026-11-28). Test của project module xanh trên PostgreSQL thật qua Docker | Người dùng áp script `0009__nong-nghiep__them-bang-mua-vu-va-ke-hoach.sql` (**chưa áp**), gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:`; hình dạng dưới đây không đổi. Khi người dùng nêu trường của thẻ Nhân công, thay `NoLaborRateSource` bằng truy vấn thật. **Chưa gọi thử trên database dev** |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/ke-hoach-chi-phi/business-rules.md`](../../../spec/nong-nghiep/ke-hoach-chi-phi/business-rules.md). Màn: [`../../Design/Screens/56-nong-nghiep-ke-hoach-san-xuat-chi-phi.md`](../../Design/Screens/56-nong-nghiep-ke-hoach-san-xuat-chi-phi.md). Mùa vụ sinh ra kế hoạch: [`seasons.md`](seasons.md) §10.

Đường dẫn `/api/v1/nong-nghiep/cost-plans`; quyền **duy nhất** `nong-nghiep.cost-plans.read` (quyền xem **riêng** khỏi kế hoạch sản xuất và mùa vụ; không `POST`/`PUT`/`DELETE`). Mỗi mùa vụ có đúng một kế hoạch chi phí, sinh khi Khởi chạy; mùa vụ chưa khởi chạy không có (`KHCP-AC-02.8`). Phân trang, `sortBy`, `searchText`, `fieldErrors` theo [`../README.md`](../README.md) §8. Phạm vi nông hộ: như [`production-plans.md`](production-plans.md) (kế hoạch cấp nhóm; vai trò Nông hộ không được cấp quyền xem — `KHCP-BR-07`).

## 0. Cách tính dự toán — chốt lúc Khởi chạy, không đổi sau đó

Với mỗi **công việc mẫu** của phiên bản quy trình đã ghim × mỗi **vườn** của mùa vụ sinh tối đa **hai dòng** (`P2-Q24`, `KHCP-BR-03`):

| Loại `kind` | Điều kiện có dòng | Số tiền |
| --- | --- | --- |
| `MATERIAL` | Công việc mẫu có ≥ 1 vật tư | Σ `định mức vật tư × diện tích vườn (ha) × đơn giá` của từng vật tư, đơn giá lấy từ dòng **Hoạt động** của Ngân hàng giá theo (nhóm, vật tư) **tại lúc khởi chạy** ([`price-bank.md`](price-bank.md)); vật tư **không có đơn giá** tính 0 và tăng `missingPriceCount` của dòng (`KHCP-AC-02.4`) — không chặn khởi chạy |
| `LABOR` | `laborNorm > 0` | `laborNorm (giờ/đơn vị cơ sở) × diện tích vườn (ha) × đơn giá giờ của loại chi phí nhân công`. **Hôm nay chưa có nguồn đơn giá giờ nhân công** (thẻ *Nhân công* của Ngân hàng giá chưa làm — `NHG-BR-06`, `P1-Q19`): đơn giá coi như **thiếu** — `amount = 0`, `missingPrice = true`; `quantity` vẫn ghi số giờ. Khi có nguồn (seam `ILaborRateSource`) công thức `8 × 0,5 × 25.000 = 100.000` của `KHCP-AC-02.3` chạy ngay |

- Công việc không định mức nhân công, không vật tư: **không có dòng** (dự toán công việc = 0, `KHCP-AC-02.5`).
- Tiền là **đồng, số nguyên, không âm**: mỗi dòng làm tròn một lần (`MidpointRounding.AwayFromZero`) sau khi cộng các vật tư của dòng; `totalEstimate` = Σ `amount` của mọi dòng (`KHCP-AC-03.3`), `laborEstimate`/`materialEstimate` = Σ theo `kind`.
- **Quy đổi diện tích:** định mức tính theo **đơn vị cơ sở** của quy trình ([`production-processes.md`](production-processes.md) §1 `baseUnit`); spec `P2-Q24` viết "định mức/ha × diện tích", nên mã **nhân thẳng** định mức với `areaHa` của vườn cho mọi đơn vị cơ sở — **chưa** quy đổi `cay`/`goc`/`cong`/`m2` sang ha (không có hệ số trong spec). Giả định ghi ở báo cáo lượt này.
- **Chốt:** đơn giá đổi sau khởi chạy, hay thêm công việc phát sinh, **không** đổi dòng nào, không đổi tổng (`KHCP-AC-02.6`, `02.7`). Dòng lưu số tiền đã tính, không tính lại khi đọc.

## 1. Hình dạng một kế hoạch chi phí — `items[]` của §2 và `data` của §4 (cùng shape; chi tiết thêm `missingMaterials`)

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | string (uuid) | |
| `name` | string | Mặc định = tên mùa vụ lúc khởi chạy; không sửa được |
| `seasonId`, `seasonName`, `seasonStatus` | | Mùa vụ — đọc ghép lúc truy vấn |
| `productionGroupId`, `productionGroupName` | | Nhóm sản xuất |
| `startDate`, `expectedEndDate` | string `yyyy-MM-dd` | Của mùa vụ |
| `totalEstimate` | integer | **Tổng dự toán** (đồng) = `laborEstimate + materialEstimate` — **đã chốt**, không tính lại |
| `laborEstimate`, `materialEstimate` | integer | Dự toán nhân công, vật tư (đồng) — đã chốt |
| `missingPriceItemCount` | integer | Số **khoản vật tư** (công việc × vườn × vật tư) thiếu đơn giá lúc chốt (`KHCP-TB-01`) |
| `missingLaborRateCount` | integer | Số dòng `LABOR` thiếu đơn giá giờ lúc chốt |
| `householdCount`, `plotCount`, `areaHa` | integer, integer, number | **Tính khi đọc** từ vườn của mùa vụ (`KHCP-BR-06`), theo phạm vi |
| `createdAt`, `createdBy`, `updatedAt`, `updatedBy` | | Như [`catalog.md`](catalog.md) §0. Không có `version` |
| `missingMaterials` | array | **Chỉ chi tiết.** `[{ materialGroup, materialId, materialCode, materialName }]` — các vật tư khác nhau thiếu đơn giá (tên **hiện hành**; `materialCode`/`materialName` `null` nếu vật tư đã bị xoá); rỗng khi không thiếu |

## 2. `GET /api/v1/nong-nghiep/cost-plans`

**Status:** DRAFT
**Quyền:** `nong-nghiep.cost-plans.read`

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `page` · `pageSize` · `sortDescending` | `1` · `20` · `false` | Theo [`../README.md`](../README.md) §8 |
| `sortBy` | `startDate` | Allowlist: `productionGroupName`, `name`, `seasonName`, `startDate`, `expectedEndDate`, `totalEstimate`, `householdCount`, `plotCount`, `areaHa`. Ngoài allowlist là 400. Tiêu chí phụ `id`. Màn gửi `sortDescending=true` |
| `searchText` | — | Khớp một phần **tên kế hoạch chi phí hoặc tên mùa vụ** (`KHCP-AC-01.3`). ≤ 100 ký tự |
| `from` · `to` | — | Khoảng `[startDate, expectedEndDate]` của mùa vụ **giao** `[from, to]` (`P2-Q46`). `from > to`: `CORE.VALIDATION.DATE_RANGE_INVALID` ở khoá `To` |
| `productionGroupId` · `seasonId` | — | Lọc theo nhóm, theo mùa vụ |

`data` = `{ items, page, pageSize, totalCount }`, `items[]` là §1 **không** có `missingMaterials`. Lỗi: `CORE.VALIDATION.FAILED`, `CORE.AUTH.NOT_AUTHENTICATED`, `CORE.AUTH.FORBIDDEN`.

## 3. `GET /api/v1/nong-nghiep/cost-plans/summary` — dải tổng

**Status:** DRAFT
**Quyền:** `nong-nghiep.cost-plans.read`

Cùng bộ lọc §2 (không phân trang, không sắp xếp). Tính trên toàn bộ kế hoạch khớp (`KHCP-AC-01.1`, `KHCP-AC-01.4`):

```json
{ "planCount": 2, "totalEstimate": 15000000, "householdCount": 5, "plotCount": 8 }
```

`householdCount`, `plotCount` cộng các dòng. Rỗng: cả bốn bằng 0.

## 4. `GET /api/v1/nong-nghiep/cost-plans/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.cost-plans.read`

`data` là §1 **đủ** field (chi tiết là **trang** chỉ đọc — `P2-Q53`). Lỗi: `NONGNGHIEP.COST_PLAN.NOT_FOUND` (`NotFound`, 404); `CORE.ROUTE.NOT_FOUND` khi `{id}` không phải uuid.

## 5. `GET /api/v1/nong-nghiep/cost-plans/{id}/lines` — Chi tiết dự toán

**Status:** DRAFT
**Quyền:** `nong-nghiep.cost-plans.read`

Các dòng dự toán (tab *Chi tiết dự toán*, `KHCP-AC-03.1`), phân trang phía máy chủ.

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `page` · `pageSize` · `sortDescending` | `1` · `20` · `false` | Theo [`../README.md`](../README.md) §8 |
| `sortBy` | `taskName` | Allowlist: `taskName`, `plotName`, `kind`, `amount`. Tiêu chí phụ `id` |
| `searchText` | — | Khớp một phần tên công việc, tên vườn hay tên nông hộ. ≤ 100 ký tự |
| `kind` | — | `LABOR` · `MATERIAL`; ngoài hai giá trị là `CORE.VALIDATION.FORMAT` |

`data` = `{ items, page, pageSize, totalCount }`, mỗi phần tử:

```json
{ "id": "…", "taskTemplateId": "…", "taskName": "Cày xới đất", "plotId": "…", "plotCode": "NH-0001.001", "plotName": "Vườn trước nhà",
  "householdId": "…", "householdName": "Nguyễn Thị Xuân", "kind": "MATERIAL", "quantity": null, "amount": 20000, "missingPrice": false, "missingPriceCount": 0 }
```

`quantity` chỉ có ở dòng `LABOR` (số giờ = định mức × diện tích); `missingPrice` = dòng có khoản thiếu đơn giá (`MATERIAL`: `missingPriceCount > 0`; `LABOR`: chưa có đơn giá giờ). Lỗi: `NOT_FOUND` (404 — kế hoạch), `CORE.VALIDATION.FAILED`, `CORE.AUTH.FORBIDDEN`.

---

## Ghi chú cho FE

- Tiền là số nguyên đồng: hiện bằng định dạng tiền, không số lẻ; FE **không** tự cộng — `totalEstimate` là số máy chủ đã chốt.
- Cảnh báo `KHCP-TB-01` hiện khi `missingPriceItemCount > 0` (kèm `missingMaterials`); nhân công hiện chưa có đơn giá nên `missingLaborRateCount` thường bằng số dòng nhân công — **chưa** là lỗi của người dùng, là việc nguồn đơn giá nhân công chưa có.
- Kế hoạch **không sửa được**: muốn đổi sửa ở mùa vụ hay công việc.
