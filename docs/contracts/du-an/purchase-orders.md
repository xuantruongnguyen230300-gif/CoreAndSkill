---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Phiếu thu mua (module `nong-nghiep`, pha 4)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, luồng C — pha 4 thu mua, thu hoạch, 2026-11-29). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử bằng client thật.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Controller — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/PurchaseOrdersController.cs`, chuỗi `private const string PurchaseOrdersRoute = NongNghiepRoutes.V1 + "/purchase-orders";`; phiếu, tổng tiền, còn nợ, hoàn thành khoá — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/Procurement/PurchaseOrder.cs`, chuỗi `public Result Complete(DateTimeOffset now, DateOnly today)`; lệnh ghi — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Procurement/PurchaseOrderCommands.cs`, chuỗi `internal sealed class CompletePurchaseOrderCommandHandler(`, tệp đính kèm gắn trong giao dịch Lưu nháp và Sửa — cùng tệp, chuỗi `attachments.ApplyAsync(` (đọc mã 2026-12-06); đọc — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Procurement/EfPurchaseOrderServices.cs`, chuỗi `internal sealed class EfPurchaseOrderQueryService(`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/ProcurementEndpointsTests.cs`, chuỗi `Complete_LocksTheOrder_AndTheSecondCompleteSeesInvalidStatus_PTM_AC_01_11_01_13` | Mọi endpoint dưới đây đã có mã và test qua host thật + PostgreSQL; chưa gọi bằng FE. **Chưa nối kho nông sản** (`P4-Q09`): hoàn thành chỉ đổi trạng thái, ghi `completedAt` — phiếu nhập kho nông sản (pha 5) chọn phiếu thu mua `COMPLETED` làm chứng từ nguồn. Tệp đính kèm: hợp đồng và neo mã ở [`document-attachments.md`](document-attachments.md) |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/phieu-thu-mua/business-rules.md`](../../../spec/nong-nghiep/phieu-thu-mua/business-rules.md). Màn: [`../../Design/Screens/68-nong-nghiep-phieu-thu-mua.md`](../../Design/Screens/68-nong-nghiep-phieu-thu-mua.md). Quyết định: [ADR-0177](../../adr/0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md), [ADR-0179](../../adr/0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md). Card đi cùng: [`procurement-plans.md`](procurement-plans.md), [`harvests.md`](harvests.md).

Đường dẫn `/api/v1/nong-nghiep/purchase-orders`; quyền `nong-nghiep.purchase-orders.{read,create,update,delete,complete,export}`. Tham số danh sách, `fieldErrors`, `version` theo [`../README.md`](../README.md) §8 và [`catalog.md`](catalog.md) §0. **Tệp đính kèm** — field `attachmentIds` ở §5, §6, `attachments` ở §4, quyền tải về của tài khoản nông hộ: [`document-attachments.md`](document-attachments.md).

## 0. Mô hình

**Phiếu thu mua** (`purchase_order`) là bản ghi **cấp nông hộ** (`householdId` ghi lúc tạo, ADR-0179 quyết định 4.3). Dòng **sản phẩm phụ** (`purchase_order_sub_product`) đi kèm, thay cả bộ mỗi lần sửa nháp.

| `status` | Nhãn | Chuyển bằng |
| --- | --- | --- |
| `DRAFT` | Lưu nháp | `POST` (Lưu nháp). Sửa (`PUT`), xoá (`DELETE`) được |
| `COMPLETED` | Hoàn thành | `POST …/complete`. **Khoá**: không sửa, không xoá (`INVALID_STATUS`, `PTM-BR-06`); sai thì lập phiếu mới |

"Lưu rồi hoàn thành" là **hai lệnh riêng** (Thêm/Sửa rồi `complete`).

| `kind` | Hình thức | Điều kiện |
| --- | --- | --- |
| `PLANNED` | Thu mua theo kế hoạch | **Có cả** `procurementPlanId` và `procurementPeriodId`; kế hoạch thuộc đúng mùa vụ và `IN_PROGRESS` (`PLAN_NOT_OPEN`); đợt thuộc đúng kế hoạch. Sản phẩm = sản phẩm của kế hoạch |
| `OTHER` | Thu mua khác | **Không có** kế hoạch, đợt (một nửa là lỗi). Sản phẩm = sản phẩm chính của mùa vụ (`SEASON_NO_PRODUCT` khi chưa có) |

- **Mã** `code` tự sinh từ bộ đếm số chứng từ của module (`IStockNumbering.NextYearlyAsync`, loại `PRODUCE`, khoá `PURCHASE_ORDER`): `PTM-<năm>-<4 chữ số>`, ví dụ `PTM-2026-0001` (`PTM-BR-07`, [ADR-0180](../../adr/0180-nhanh-du-an-loi-chung-tu-kho-chung-vat-tu-nong-san-ghi-so-khoa-dong-chung-tu-roi-dong-kho-theo-id-bang-ton-va-so-bien-dong-bo-dem-so-chung-tu-cua-module.md) quyết định 4.6); số đặt lại mỗi năm (`P3-Q15`), cấp trong giao dịch của lệnh tạo, không cấp lại mã đã dùng kể cả phiếu nháp đã xoá. Quá 9999 phiếu một năm thì mã dài thêm, không cắt.
- **Tiền** là đồng, số nguyên, không âm. `totalAmount` = làm tròn(`quantity` × `unitPrice`) + Σ làm tròn(`quantity` × `unitPrice` của từng sản phẩm phụ) — **hệ thống tính** (`PTM-BR-02`, `P4-Q15`). `debtAmount` (**Số tiền còn nợ**) **nhập tay**, `0 ≤ debtAmount ≤ totalAmount` (`DEBT_EXCEEDS_TOTAL`, kiểm cả khi Lưu nháp); `paidAmount` = `totalAmount − debtAmount` (`P4-Q10`). Giá điền sẵn từ đơn giá đợt là việc của FE (`PTM-BR-05`) — BE nhận giá nhập, không chặn lệch. Trả nợ nông hộ về sau **ngoài bản đầu** (`P4-Q11`).
- `qualityPassRate` (hộp Kiểm tra chất lượng): 0–100, tối đa 2 chữ số thập phân, `null` khi chưa kiểm; **chỉ ghi nhận**, không đổi số lượng, giá, tổng, không chặn Hoàn thành (`P4-Q14`).
- **Sản phẩm phụ**: tối đa 20 dòng; không trùng sản phẩm chính hay nhau; `quantity` > 0 (4 chữ số thập phân), `unitPrice` đồng nguyên ≥ 0.
- `harvestRound` (Lần thu hoạch) ≥ 1, bắt buộc cả hai hình thức (`P4-Q12`): lần thứ mấy của mùa vụ, khớp thứ tự kỳ dự báo ở [`harvests.md`](harvests.md). `plotId` (vườn) tuỳ chọn, phải là vườn của **đúng nông hộ** trong **đúng mùa vụ**.
- Nhóm sản xuất lấy từ mùa vụ; nông hộ phải thuộc nhóm đó (`HOUSEHOLD_NOT_IN_GROUP`, `PTM-BR-08`). Bên bán (hồ sơ nông hộ) đọc ghép lúc truy vấn, không chụp lại; bên mua là đơn vị đang đăng nhập (FE tự điền).
- **Phạm vi nông hộ** (`PTM-BR-11`, `KHO-BR-15`): tài khoản liên kết **chỉ đọc phiếu `COMPLETED` của hộ mình** — phiếu nháp và phiếu hộ khác là 404; mọi lệnh ghi `NONGNGHIEP.SCOPE.LINKED_ACCOUNT_READ_ONLY` (403). Hộ **xem và tải** được tệp đính kèm của phiếu `COMPLETED` của hộ mình, **không** thêm, gỡ, thay tệp (`PTM-BR-15`, người dùng chốt 2026-12-04) — quyền tệp ở [`document-attachments.md`](document-attachments.md) §4.

## 1. Hình dạng một phiếu — `items[]` của §2 và `data` của §4

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id`, `code`, `name`, `kind`, `status` | | §0 |
| `seasonId`, `seasonName`, `productionGroupId`, `productionGroupName` | | |
| `householdId`, `householdCode`, `householdName`, `householdPhone`, `householdEmail`, `householdAddress` | | Bên bán; địa chỉ ghép chi tiết, xã, tỉnh |
| `procurementPlanId`, `procurementPlanName`, `procurementPeriodId`, `procurementPeriodName` | uuid/string \| null | `null` ở `OTHER` |
| `harvestRound` | integer | |
| `plotId`, `plotName` | | `null` khi không chọn vườn |
| `agriProductId`, `agriProductName`, `unit` | | Đơn vị chụp lúc ghi |
| `quantity`, `unitPrice`, `totalAmount`, `debtAmount`, `paidAmount` | number | §0 |
| `expiryDate`, `purchaseDate` | `yyyy-MM-dd` | Hạn sử dụng; ngày thu mua (mặc định hôm nay giờ Việt Nam) |
| `completedDate`, `completedAt` | string \| null | Ngày (giờ Việt Nam), lúc hoàn thành |
| `qualityPassRate` | number \| null | |
| `note` | string \| null | ≤ 3000 |
| `createdAt`, `createdBy`, `updatedAt`, `updatedBy`, `version` | | Như [`catalog.md`](catalog.md) §0 |
| `subProducts` | array | **Chỉ chi tiết**: `{ id, agriProductId, agriProductName, unit, quantity, unitPrice, amount }` |

## 2. `GET /api/v1/nong-nghiep/purchase-orders`

**Status:** DRAFT
**Quyền:** `nong-nghiep.purchase-orders.read`

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `page` · `pageSize` · `sortDescending` | `1` · `20` · `true` | Theo [`../README.md`](../README.md) §8 |
| `sortBy` | `purchaseDate` | Allowlist: `code`, `name`, `agriProductName`, `productionGroupName`, `seasonName`, `procurementPlanName`, `procurementPeriodName`, `harvestRound`, `householdName`, `totalAmount`, `purchaseDate`, `completedDate`, `status`. Ngoài allowlist là 400 |
| `searchText` | — | Khớp mã, tên phiếu, sản phẩm, nhóm sản xuất, tên nông hộ; không phân biệt hoa thường và dấu. ≤ 100 |
| `kind` | — | `PLANNED` · `OTHER` — hai chế độ xem; vắng là cả hai |
| `status` | — | `DRAFT` · `COMPLETED`. **Nhiều giá trị, HOẶC**: lặp tham số (`status=DRAFT&status=COMPLETED`) hoặc nối dấu phẩy (`status=DRAFT,COMPLETED`), trộn được; bỏ khoảng trắng, token rỗng và giá trị trùng, không phân biệt hoa thường. Một giá trị lạ là 400 `CORE.VALIDATION.FORMAT` ở khoá `Status`. Cùng dạng ở `GET …/counts` (§3) và `GET …/export` (§9) |
| `seasonId`, `productionGroupId`, `householdId`, `procurementPlanId`, `procurementPeriodId`, `harvestRound` | — | Lọc theo id / số |
| `purchaseFrom` · `purchaseTo` | — | Ngày thu mua. Đảo là `DATE_RANGE_INVALID` ở khoá `PurchaseTo` |
| `completedFrom` · `completedTo` | — | Ngày hoàn thành (phiếu nháp **không** hiện). Đảo là `DATE_RANGE_INVALID` ở `CompletedTo` |

`data` = `{ items, page, pageSize, totalCount }`; `items[]` là §1 không có `subProducts`.

## 3. `GET /api/v1/nong-nghiep/purchase-orders/counts` — số đếm hai nút chế độ xem

**Status:** DRAFT
**Quyền:** `nong-nghiep.purchase-orders.read`

Cùng bộ lọc §2 **trừ `kind`**, không phân trang: `{ "planned": 12, "other": 3 }` — cho nút `Thu mua theo kế hoạch (12)`, `Thu mua khác (3)`.

## 4. `GET /api/v1/nong-nghiep/purchase-orders/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.purchase-orders.read`

`data` là §1 đủ field. Lỗi: `NONGNGHIEP.PURCHASE_ORDER.NOT_FOUND` (404) — không có, của đơn vị khác, hay (tài khoản liên kết) phiếu nháp / của hộ khác.

## 5. `POST /api/v1/nong-nghiep/purchase-orders` — Lưu nháp

**Status:** DRAFT
**Quyền:** `nong-nghiep.purchase-orders.create`; tài khoản liên kết: `LINKED_ACCOUNT_READ_ONLY` (403)

```json
{
  "seasonId": "…", "householdId": "…", "procurementPlanId": "…", "procurementPeriodId": "…", "harvestRound": 1, "plotId": null,
  "name": "Thu mua đợt 1 — hộ A", "purchaseDate": "2027-05-02", "quantity": 120, "unitPrice": 8500, "debtAmount": 420000, "expiryDate": "2027-12-31",
  "qualityPassRate": 60, "note": null,
  "subProducts": [{ "agriProductId": "…", "quantity": 5, "unitPrice": 3000 }]
}
```

`seasonId`, `householdId`, `harvestRound`, `name`, `quantity`, `unitPrice`, `debtAmount`, `expiryDate` ✔. **201** `{ "id": "…" }` kèm `Location`; phiếu mới `DRAFT`. Lỗi trong `fieldErrors` (400): `…` `CORE.VALIDATION.REQUIRED`; `Quantity` (0, âm, quá miền, quá 4 chữ số thập phân), `UnitPrice`, `DebtAmount` (không phải đồng nguyên ≥ 0), `HarvestRound`, `SubProducts[i].Quantity|UnitPrice` `CORE.VALIDATION.FORMAT`; `QualityPassRate` `NONGNGHIEP.PURCHASE_ORDER.QUALITY_RATE_INVALID`; `DebtAmount` `…DEBT_EXCEEDS_TOTAL` (`messageParams.Total`); `SubProducts` `…SUB_PRODUCT_DUPLICATE`; `SubProducts[i].AgriProductId` `…PRODUCT_NOT_FOUND`; `SeasonId` `…SEASON_NOT_FOUND` · `…SEASON_NO_PRODUCT`; `HouseholdId` `…HOUSEHOLD_NOT_FOUND` · `…HOUSEHOLD_NOT_IN_GROUP`; `ProcurementPlanId` `…PLAN_NOT_FOUND` · `…PLAN_NOT_OPEN` (`messageParams.Status`); `ProcurementPeriodId` `CORE.VALIDATION.REQUIRED` (có kế hoạch mà thiếu đợt) · `…PERIOD_NOT_FOUND`; `PlotId` `…PLOT_NOT_IN_SEASON`.

## 6. `PUT /api/v1/nong-nghiep/purchase-orders/{id}` — Sửa phiếu nháp

**Status:** DRAFT
**Quyền:** `nong-nghiep.purchase-orders.update`; tài khoản liên kết: `LINKED_ACCOUNT_READ_ONLY`

Thân như §5 + `version` ✔ (đổi được cả nông hộ, kế hoạch, đợt; `subProducts` là **toàn bộ** danh sách). **200** `data: null`. Lỗi: như §5, `NONGNGHIEP.PURCHASE_ORDER.NOT_FOUND` (404), `CORE.CONCURRENCY.CONFLICT` (409), `NONGNGHIEP.PURCHASE_ORDER.INVALID_STATUS` (422, phiếu `COMPLETED`; `messageParams.Status`).

## 7. `POST /api/v1/nong-nghiep/purchase-orders/{id}/complete` — Hoàn thành

**Status:** DRAFT
**Quyền:** `nong-nghiep.purchase-orders.complete`; tài khoản liên kết: `LINKED_ACCOUNT_READ_ONLY`

Thân `{ "version": "51027" }`. `DRAFT` → `COMPLETED`, ghi `completedAt`, `completedDate`. Hai người cùng bấm: lượt sau thấy `INVALID_STATUS` (422, `PTM-TB-03`) hay `CORE.CONCURRENCY.CONFLICT` (409). Lỗi khác: `NOT_FOUND`, `fieldErrors.DebtAmount` `DEBT_EXCEEDS_TOTAL`. **200** `data: null`.

## 8. `DELETE /api/v1/nong-nghiep/purchase-orders/{id}` — Xoá phiếu nháp

**Status:** DRAFT
**Quyền:** `nong-nghiep.purchase-orders.delete`; tài khoản liên kết: `LINKED_ACCOUNT_READ_ONLY`

Xoá mềm phiếu và dòng sản phẩm phụ. Phiếu `COMPLETED`: `INVALID_STATUS` (422). **200** `data: null`.

## 9. `GET /api/v1/nong-nghiep/purchase-orders/export` — Xuất tệp

**Status:** DRAFT
**Quyền:** `nong-nghiep.purchase-orders.export`; `[RequireAntiforgery]` (ghi nhật ký kiểm toán)

Tham số: `format` (`csv`·`xlsx`, mặc định `csv`), `columns` (lặp được), cùng bộ lọc §2. Khoá cột: `name`, `code`, `agriProductName`, `productionGroupName`, `seasonName`, `procurementPlanName`, `procurementPeriodName`, `harvestRound`, `householdName`, `quantity`, `totalAmount`, `debtAmount`, `purchaseDate`, `completedDate`, `status`. Tiêu đề và giá trị tiếng Việt theo [`exports.md`](../exports.md). Dòng nhật ký `nong-nghiep.purchase-order.export`.
