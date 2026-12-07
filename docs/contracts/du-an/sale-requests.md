---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Phiếu yêu cầu bán hàng (module `nong-nghiep`, pha 4)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, luồng C — pha 4 thu mua, thu hoạch, 2026-11-29). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử bằng client thật.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Controller — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/SaleRequestsController.cs`, chuỗi `private const string SaleRequestsRoute = NongNghiepRoutes.V1 + "/sale-requests";`; phiếu và xử lý một lần — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/Procurement/SaleRequest.cs`, chuỗi `public Result Reject(string? reason, Guid userId, string? userName, DateTimeOffset now)`; lệnh ghi — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Procurement/SaleRequestCommands.cs`, chuỗi `internal sealed class CreateSaleRequestCommandHandler(`; đọc — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Procurement/EfSaleRequestServices.cs`, chuỗi `internal sealed class EfSaleRequestQueryService(`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/ProcurementEndpointsTests.cs`, chuỗi `ConfirmAndReject_ChangeStatusOnce_RejectNeedsAReason_HouseholdCannotHandle_YCBH_AC_03` | Mọi endpoint dưới đây đã có mã và test qua host thật + PostgreSQL; chưa gọi bằng FE. Thông báo cho nông hộ khi phiếu được xử lý thuộc pha thông báo — chưa nối |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/yeu-cau-ban-hang/business-rules.md`](../../../spec/nong-nghiep/yeu-cau-ban-hang/business-rules.md). Màn: [`../../Design/Screens/69-nong-nghiep-yeu-cau-ban-hang-man-nong-ho-pha4.md`](../../Design/Screens/69-nong-nghiep-yeu-cau-ban-hang-man-nong-ho-pha4.md). Quyết định: [ADR-0177](../../adr/0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md), [ADR-0179](../../adr/0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md). Card đi cùng: [`purchase-orders.md`](purchase-orders.md).

Đường dẫn `/api/v1/nong-nghiep/sale-requests`; quyền `nong-nghiep.sale-requests.{read,create,confirm}`. **Không có `PUT`, `DELETE`, `GET …/export`** (chưa có khoá `export` — xuất tệp là việc đề xuất nếu cần, không có hôm nay) (`YCBH-AC-01.11`: phiếu chỉ xem sau khi gửi; từ chối thì nông hộ gửi phiếu **mới**). Tham số danh sách, `fieldErrors`, `version` theo [`../README.md`](../README.md) §8 và [`catalog.md`](catalog.md) §0.

## 0. Mô hình

**Phiếu yêu cầu bán hàng** (`sale_request`) là bản ghi **cấp nông hộ** (`householdId` ghi lúc tạo). Bản đầu **chỉ Trồng trọt**: đơn vị canh tác là **vườn**.

| `status` | Nhãn | Chuyển bằng |
| --- | --- | --- |
| `PENDING` | Chờ tiếp nhận | `POST` (gửi) |
| `CONFIRMED` | Đã xác nhận | `POST …/confirm` — **chỉ đổi trạng thái**, không tự tạo phiếu thu mua (`YCBH-BR-03`) |
| `REJECTED` | Đã từ chối | `POST …/reject` — **lý do bắt buộc**, nông hộ thấy lý do (`rejectReason`) |

Đã xử lý thì **không đổi lại** (`ALREADY_HANDLED`, 422; `messageParams.Status`, `HandledBy`).

- **Người gửi**: nông hộ (tài khoản liên kết) — bỏ trống `householdId` thì ghi hộ của tài khoản; `householdId` khác hộ mình là `fieldErrors.HouseholdId` `HOUSEHOLD_NOT_FOUND` (như hộ không tồn tại, ADR-0179 quyết định 5.1). Nhân viên (không liên kết nông hộ) **phải chọn** `householdId` (`REQUIRED`).
- **Điền tự động** (`YCBH-AC-01.3`): nhóm sản xuất từ mùa vụ; sản phẩm = sản phẩm chính của mùa vụ (`SEASON_NO_PRODUCT` khi chưa có); `name` = `"<mã nông hộ> – <tên mùa vụ>"`; `code` = `YCBH-<năm>-<4 chữ số>` (ví dụ `YCBH-2026-0001`) từ bộ đếm số chứng từ của module (`IStockNumbering.NextYearlyAsync`, loại `PRODUCE`, khoá `SALE_REQUEST`; [ADR-0180](../../adr/0180-nhanh-du-an-loi-chung-tu-kho-chung-vat-tu-nong-san-ghi-so-khoa-dong-chung-tu-roi-dong-kho-theo-id-bang-ton-va-so-bien-dong-bo-dem-so-chung-tu-cua-module.md) quyết định 4.6), đặt lại mỗi năm, không cấp lại; `submittedDate` = hôm nay giờ Việt Nam. Mùa vụ `COMPLETED` hay `CANCELLED` không nhận (`SEASON_INVALID_STATUS`).
- **Vườn** phải thuộc mùa vụ **và** đúng nông hộ (`PLOT_NOT_IN_SEASON`, `YCBH-TB-03`). Không chặn trùng (mùa vụ, vườn) — `YCBH-AC-01.8`.
- **Phạm vi nông hộ**: tài khoản liên kết thấy **chỉ phiếu của hộ mình** (phiếu hộ khác là 404); nhân viên thấy mọi hộ của đơn vị. Xác nhận, từ chối: tài khoản liên kết bị `NONGNGHIEP.SCOPE.LINKED_ACCOUNT_READ_ONLY` (403) **kể cả khi vai trò có `confirm`** (`YCBH-BR-02`).

## 1. Hình dạng một phiếu — `items[]` của §2 và `data` của §3

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id`, `code`, `name`, `status` | | §0 |
| `seasonId`, `seasonName`, `productionGroupId`, `productionGroupName` | | |
| `householdId`, `householdCode`, `householdName` | | |
| `plotId`, `plotCode`, `plotName` | | Vườn |
| `agriProductId`, `agriProductName`, `unit` | | |
| `quantity` | number | Số lượng dự kiến > 0, tối đa 4 chữ số thập phân |
| `expectedHarvestDate` | `yyyy-MM-dd` \| null | |
| `note` | string \| null | ≤ 1000 |
| `submittedDate` | `yyyy-MM-dd` | Ngày gửi |
| `handledBy`, `handledAt`, `rejectReason` | string \| null | Người, lúc xử lý; lý do từ chối |
| `createdAt`, `createdBy`, `updatedAt`, `updatedBy`, `version` | | Như [`catalog.md`](catalog.md) §0 |

## 2. `GET /api/v1/nong-nghiep/sale-requests`

**Status:** DRAFT
**Quyền:** `nong-nghiep.sale-requests.read`

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `page` · `pageSize` · `sortDescending` | `1` · `20` · `true` | Theo [`../README.md`](../README.md) §8 |
| `sortBy` | `submittedDate` | Allowlist: `code`, `name`, `agriProductName`, `productionGroupName`, `seasonName`, `householdName`, `plotName`, `submittedDate`, `status`. Ngoài allowlist là 400 |
| `searchText` | — | Khớp mã, tên phiếu, sản phẩm, nhóm sản xuất, tên nông hộ, tên vườn; không phân biệt hoa thường và dấu. ≤ 100 |
| `status` | — | `PENDING` · `CONFIRMED` · `REJECTED`. **Nhiều giá trị, HOẶC**: lặp tham số (`status=PENDING&status=CONFIRMED`) hoặc nối dấu phẩy (`status=PENDING,CONFIRMED`), trộn được; bỏ khoảng trắng, token rỗng và giá trị trùng, không phân biệt hoa thường. Một giá trị lạ là 400 `CORE.VALIDATION.FORMAT` ở khoá `Status` |
| `seasonId`, `productionGroupId`, `householdId` | — | Lọc theo id |
| `submittedFrom` · `submittedTo` | — | Ngày gửi. Đảo là `DATE_RANGE_INVALID` ở khoá `SubmittedTo` |

`data` = `{ items, page, pageSize, totalCount }`.

## 3. `GET /api/v1/nong-nghiep/sale-requests/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.sale-requests.read`

`data` là §1. Lỗi: `NONGNGHIEP.SALE_REQUEST.NOT_FOUND` (404) — không có, của đơn vị khác, hay (tài khoản liên kết) của hộ khác (`YCBH-AC-01.10`).

## 4. `POST /api/v1/nong-nghiep/sale-requests` — Gửi phiếu

**Status:** DRAFT
**Quyền:** `nong-nghiep.sale-requests.create`

```json
{ "seasonId": "…", "householdId": null, "plotId": "…", "quantity": 200, "expectedHarvestDate": "2027-05-20", "note": "Sắp thu" }
```

`seasonId`, `plotId`, `quantity` ✔; `householdId` ✔ với nhân viên, bỏ trống với tài khoản liên kết. **201** `{ "id": "…" }` kèm `Location`; phiếu `PENDING`. Lỗi trong `fieldErrors` (400): `SeasonId`, `PlotId`, `Quantity`, `HouseholdId` `CORE.VALIDATION.REQUIRED`; `Quantity` (0, âm, chữ, quá 4 chữ số thập phân) `CORE.VALIDATION.FORMAT`; `SeasonId` `NONGNGHIEP.SALE_REQUEST.SEASON_NOT_FOUND` · `…SEASON_INVALID_STATUS` · `…SEASON_NO_PRODUCT`; `HouseholdId` `…HOUSEHOLD_NOT_FOUND` · `…HOUSEHOLD_NOT_IN_GROUP`; `PlotId` `…PLOT_NOT_IN_SEASON`.

## 5. `POST /api/v1/nong-nghiep/sale-requests/{id}/confirm` — Xác nhận

**Status:** DRAFT
**Quyền:** `nong-nghiep.sale-requests.confirm`; tài khoản liên kết: `LINKED_ACCOUNT_READ_ONLY` (403)

Thân `{ "version": "51027" }`. `PENDING` → `CONFIRMED`, ghi `handledBy`, `handledAt`. Lỗi: `NONGNGHIEP.SALE_REQUEST.ALREADY_HANDLED` (422, `YCBH-TB-02`), `NOT_FOUND` (404), `CORE.CONCURRENCY.CONFLICT` (409). **200** `data: null`.

## 6. `POST /api/v1/nong-nghiep/sale-requests/{id}/reject` — Từ chối

**Status:** DRAFT
**Quyền:** `nong-nghiep.sale-requests.confirm`; tài khoản liên kết: `LINKED_ACCOUNT_READ_ONLY` (403)

Thân `{ "reason": "Chưa đến vụ thu", "version": "51027" }` — `reason` ✔, ≤ 500. `PENDING` → `REJECTED`. Lỗi: `fieldErrors.Reason` `NONGNGHIEP.SALE_REQUEST.REASON_REQUIRED` (400, `YCBH-TB-01`) · `CORE.VALIDATION.MAX_LENGTH`; `ALREADY_HANDLED` (422), `NOT_FOUND`, `CORE.CONCURRENCY.CONFLICT`. **200** `data: null`.
