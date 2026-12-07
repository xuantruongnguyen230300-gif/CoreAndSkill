---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Thu hoạch (module `nong-nghiep`, pha 4)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, luồng C — pha 4 thu mua, thu hoạch, 2026-11-29). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử bằng client thật.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Controller — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/HarvestsController.cs`, chuỗi `private const string HarvestsRoute = NongNghiepRoutes.V1 + "/harvests";`; hai chế độ, tiêu chí — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Procurement/HarvestQueries.cs`, chuỗi `public static class HarvestModes`; tổng hợp — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Procurement/EfHarvestQueryService.cs`, chuỗi `internal sealed class EfHarvestQueryService(`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/ProcurementEndpointsTests.cs`, chuỗi `Harvests_AreAReadOnlyView_WithTwoModes_SummedFromForecastsAndCompletedOrders_TH_AC_01_TH_AC_02` | Hai endpoint `GET` (danh sách §2, chi tiết §3) đã có mã và test qua host thật + PostgreSQL. **Chưa có nguồn sản lượng thu hoạch THỰC**: bản đầu cộng số **dự báo** của nông hộ (pha 2) và phiếu thu mua đã hoàn thành; khi pha 2 ghi sản lượng thu hoạch thật (công việc thu hoạch), đổi nguồn ở `EfHarvestQueryService` — hình dạng trên dây giữ nguyên |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/thu-hoach/business-rules.md`](../../../spec/nong-nghiep/thu-hoach/business-rules.md). Màn: [`../../Design/Screens/67-nong-nghiep-thu-hoach.md`](../../Design/Screens/67-nong-nghiep-thu-hoach.md). Quyết định: [ADR-0177](../../adr/0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md), [ADR-0179](../../adr/0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md). Card đi cùng: [`yield-forecasts.md`](yield-forecasts.md), [`purchase-orders.md`](purchase-orders.md).

Đường dẫn `/api/v1/nong-nghiep/harvests`; quyền `nong-nghiep.harvests.read` (khoá duy nhất — bản đầu **chỉ xem**: không `POST`, `PUT`, `DELETE`, `GET …/export`; `TH-AC-02.1`). Tham số danh sách theo [`../README.md`](../README.md) §8.

## 0. Mô hình (giả định đã chọn, `P4-Q07`, `P4-Q08`)

Màn là **tổng hợp** từ dữ liệu pha 2 và phiếu thu mua, không có bảng riêng. Hai chế độ xem (`mode`):

| `mode` | Mỗi dòng là | Thời gian | Ghi chú |
| --- | --- | --- | --- |
| `PLANNED` | Một **lần thu hoạch** = một kỳ dự báo sản lượng của mùa vụ | Ngày bắt đầu, kết thúc của kỳ | `roundNo` = thứ tự theo ngày bắt đầu trong mùa vụ (1, 2, …) — **khớp `harvestRound` của phiếu thu mua**; `roundName` = tên kỳ; `householdCount` = số nông hộ có số dự báo của kỳ |
| `OTHER` | Một **mùa vụ** | Thời gian thu hoạch dự kiến của mùa vụ (`harvestFrom`–`harvestTo`) | `roundNo`, `roundName` là `null`; `householdCount` = số nông hộ có vườn trong mùa vụ |

- `forecastQuantity` = tổng số dự báo của các nông hộ (kỳ hay cả mùa vụ), `null` khi chưa ai nhập. `purchasedQuantity` = tổng `quantity` của phiếu thu mua **`COMPLETED`** cùng mùa vụ (và cùng `harvestRound` ở chế độ `PLANNED`); phiếu nháp không tính. Đơn vị `unit` là đơn vị của sản phẩm chính của mùa vụ.
- `status` **tính theo ngày** (không có nút chuyển): `UPCOMING` (chưa diễn ra) · `RUNNING` (đang tiến hành) · `COMPLETED` (hoàn thành — kỳ đã đóng hay đã qua ngày kết thúc).
- **Phạm vi nông hộ** (`TH-BR-05`): mùa vụ cấp nhóm — tài khoản liên kết thấy mùa vụ có vườn của hộ mình; `householdCount`, `forecastQuantity`, `purchasedQuantity` chỉ cộng **dòng của hộ mình** (số dự báo và phiếu thu mua đã bị bộ lọc nông hộ giữ).

## 1. Hình dạng một dòng — `items[]` của §2

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `mode` | string | `PLANNED` · `OTHER` |
| `id` | uuid | Id kỳ dự báo (`PLANNED`) hay id mùa vụ (`OTHER`) |
| `productionGroupId`, `productionGroupName`, `seasonId`, `seasonName` | | |
| `roundNo`, `roundName` | integer/string \| null | §0 |
| `startDate`, `endDate` | `yyyy-MM-dd` | |
| `householdCount`, `roundCount` | integer | `roundCount` = số lần thu hoạch (kỳ dự báo) của mùa vụ |
| `forecastQuantity` | number \| null | |
| `purchasedQuantity` | number | |
| `unit` | string \| null | |
| `status` | string | §0 |

## 2. `GET /api/v1/nong-nghiep/harvests`

**Status:** DRAFT
**Quyền:** `nong-nghiep.harvests.read`

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `mode` | `PLANNED` | `PLANNED` · `OTHER`; ngoài hai mã là `CORE.VALIDATION.FORMAT` |
| `page` · `pageSize` · `sortDescending` | `1` · `20` · `false` | Theo [`../README.md`](../README.md) §8 |
| `sortBy` | `startDate` | Allowlist: `startDate`, `endDate`, `seasonName`, `productionGroupName`, `roundNo`, `householdCount`, `forecastQuantity`, `purchasedQuantity`, `status`. Ngoài allowlist là 400 |
| `searchText` | — | Khớp tên mùa vụ hoặc tên lần thu hoạch, không phân biệt hoa thường và dấu. ≤ 100 |
| `status` | — | `UPCOMING` · `RUNNING` · `COMPLETED`. **Nhiều giá trị, HOẶC**: lặp tham số (`status=UPCOMING&status=RUNNING`) hoặc nối dấu phẩy (`status=UPCOMING,RUNNING`), trộn được; bỏ khoảng trắng, token rỗng và giá trị trùng, không phân biệt hoa thường. Một giá trị lạ là 400 `CORE.VALIDATION.FORMAT` ở khoá `Status` |
| `seasonId`, `productionGroupId` | — | Lọc theo id |
| `from` · `to` | — | `yyyy-MM-dd`; khớp khi `[startDate, endDate]` **giao** `[from, to]` (`TH-AC-01.3`). Đảo là `CORE.VALIDATION.DATE_RANGE_INVALID` ở khoá `To` |

`data` = `{ items, page, pageSize, totalCount }`. Không có dữ liệu: `items: []` (`TH-AC-01.5`). Không có quyền `read`: `CORE.AUTH.FORBIDDEN` (403).

## 3. `GET /api/v1/nong-nghiep/harvests/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.harvests.read` (cùng khoá với danh sách; không thêm khoá)

Hộp xem của màn ([`../../Design/Screens/67-nong-nghiep-thu-hoach.md`](../../Design/Screens/67-nong-nghiep-thu-hoach.md) khối "Sản lượng theo nông hộ"). Định danh **đúng như danh sách**: `{id}` là `id` của dòng — id kỳ dự báo ở `PLANNED`, id mùa vụ ở `OTHER`; hai chế độ cùng dạng uuid nên **phải kèm `mode`**.

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `mode` | `PLANNED` | `PLANNED` · `OTHER`; ngoài hai mã là 400 `CORE.VALIDATION.FORMAT` ở khoá `Mode` |

`data` = **mọi field của §1** (cùng giá trị như dòng danh sách, kể cả `roundNo` đánh số theo ngày bắt đầu, `status` tính theo ngày) **cộng** `households[]`:

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `households[].householdId` | uuid | |
| `households[].householdCode`, `households[].householdName` | string \| null | |
| `households[].purchasedQuantity` | number | Tổng `quantity` của phiếu thu mua **`COMPLETED`** của hộ đó, cùng mùa vụ; ở `PLANNED` còn **cùng `harvestRound` = `roundNo`** của dòng. Đơn vị là `unit` của phần đầu |
| `households[].orderCount` | integer | Số phiếu thu mua `COMPLETED` đã cộng vào `purchasedQuantity` |

- `households[]` chỉ gồm hộ **có phiếu** thu mua hoàn thành thoả điều kiện trên (hộ chỉ có số dự báo, chưa bán, không hiện); sắp theo tên hộ rồi id. Không có hộ nào: `households: []`. Tổng `purchasedQuantity` của `households[]` bằng `purchasedQuantity` của phần đầu **khi người xem thấy mọi hộ**.
- **Phạm vi nông hộ** (`TH-BR-05`): tài khoản liên kết nông hộ chỉ thấy **một dòng — của hộ mình** (hoặc không dòng nào nếu hộ mình chưa có phiếu); phần đầu giữ cách tính của danh sách (số cộng chỉ của hộ mình).
- Lỗi: `NONGNGHIEP.HARVEST.NOT_FOUND` (404) — không có kỳ dự báo hay mùa vụ đó, của đơn vị khác, hay mùa vụ không thuộc phạm vi của người xem (tài khoản liên kết, như bản ghi không tồn tại — ADR-0179 quyết định 5.1). `CORE.AUTH.FORBIDDEN` (403) khi không có quyền `read`.
