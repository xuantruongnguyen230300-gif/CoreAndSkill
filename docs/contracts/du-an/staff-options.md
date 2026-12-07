---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Ô chọn người phụ trách: tra cứu nhân viên của đơn vị (module `nong-nghiep`)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, lượt trang chủ + lời đọc tra cứu, 2026-11-29). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Action khớp route §1 — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/HomeControllers.cs`, chuỗi `private const string StaffOptionsRoute = NongNghiepRoutes.V1 + "/staff-options";`; cổng "Thêm hoặc Sửa" và gọi seam của Core — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/StaffOptions/StaffOptionQueries.cs`, chuỗi `internal sealed class GetStaffOptionsQueryHandler(`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/HomeEndpointsTests.cs`, chuỗi `StaffOptions_AreOpenToAnyoneWhoCanAddOrEditOneOfTheFourScreens_WithoutCoreUserRead` (đọc mã 2026-11-29). Test xanh trên PostgreSQL thật qua Docker. Build sạch | Người dùng gọi thử thật trên database dev (không có script mới), thay ví dụ bằng response thật rồi lật `Status:`. **Chưa gọi thử trên database dev.** Ngoại lệ `[AuthenticatedOnly]`: [ADR-0182](../../adr/0182-nhanh-du-an-trang-chu-nong-nghiep-va-o-chon-nguoi-phu-trach-mang-authenticated-only-quyen-that-kiem-o-handler-ba-ngoai-le-co-ten.md) (2026-11-28); chuỗi lý do và chú thích trong mã còn chờ trỏ tới ADR đó |
>
> Vì sao có: ô *Người phụ trách* của kho vật tư và kế hoạch thu mua hôm nay gọi `GET /api/v1/core/users`, endpoint đó đòi `core.user.read` ([`../users.md`](../users.md) §3); người làm kho, người lập kế hoạch thu mua không có quyền quản trị người dùng nên ô bị trống. Endpoint này là lời đọc **hẹp, của module**, chỉ id và tên, gọi Core qua seam `IUserQueryService` (không đọc thẳng bảng Core — [`../../kien-truc-core-module.md`](../../kien-truc-core-module.md)). Cùng khuôn `households/account-candidates` ([`households.md`](households.md) §3, [ADR-0179](../../adr/0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md) quyết định 1.4).

---

## 1. `GET /api/v1/nong-nghiep/staff-options`

**Status:** DRAFT
**Quyền:** `[AuthenticatedOnly]` ở attribute, **cổng thật ở handler**: người gọi phải có **Thêm hoặc Sửa** của **ít nhất một** màn có ô người phụ trách — `material-warehouses`, `produce-warehouses`, `procurement-plans`, `control-plans`. Không có thì `CORE.AUTH.FORBIDDEN` (403). Lý do không dùng `[RequirePermission]`: attribute đó có nghĩa "tất cả các khoá" (`AllowMultiple`), còn cổng ở đây là "một trong tám khoá" — cùng cách `question-sets/group-options` kiểm "Thêm hoặc Sửa" ở handler ([`question-sets.md`](question-sets.md) §8)

Nạp các ô chọn người: *Người phụ trách* của kho vật tư và kho nông sản, của đợt thu mua; *Nhân viên phụ trách* của kế hoạch kiểm soát. Người dùng **Hoạt động** (không bị khoá) của **đúng đơn vị hiện hành**, tìm theo chữ, tối đa 20 dòng.

Cổng là **Thêm hoặc Sửa**, không phải Xem: ô chọn chỉ cần khi mở form lập hay sửa; màn danh sách, chi tiết đã hiện tên người phụ trách ngay trên bản ghi (`responsibleUserName`, `assessors[]`…) mà không cần tra cứu. Người chỉ có quyền Xem không gọi được — không lộ danh sách người dùng của đơn vị cho người không có việc cần nó.

### Request — query string

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `search` | — | Khớp một phần tên đăng nhập, họ tên hay e-mail, không phân biệt hoa thường và dấu. ≤ 100 ký tự (`CORE.VALIDATION.MAX_LENGTH` ở khoá `Search`). Tên `search` như `account-candidates`, khác `searchText` của các danh sách |

Không phân trang, không tham số `limit`: luôn tối đa **20** dòng. Người dùng muốn tìm người khác thì gõ thêm chữ.

### Response 200

```json
{
  "success": true,
  "data": [
    { "userId": "0193a4c1-3e2d-7f10-8a42-5c6e8f0a2b11", "userName": "kho.vattu", "fullName": "Lê Văn Kho" }
  ],
  "error": null,
  "traceId": "9b3d7f1a5c2e4d80b6f8a0c2e4d6f8a1"
}
```

Ví dụ là phác thảo, chưa phải response thật.

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `data` | array | **Tối đa 20** phần tử, sắp theo `fullName` tăng dần, hoà thì theo id; mảng rỗng khi không có ai khớp |
| `data[].userId` | string (uuid) | Gửi lên làm `responsibleUserId` / phần tử của `assessorUserIds` |
| `data[].userName` | string | Tên đăng nhập |
| `data[].fullName` | string | Họ tên hiển thị |

**Không** có e-mail, vai trò, trạng thái khoá, phiên bản — chỉ ba field đủ để hiện và gửi lại id. Tài khoản đang liên kết nông hộ **vẫn có mặt** nếu còn Hoạt động: phép kiểm của các lệnh ghi (`responsibleUserId`, `assessorUserIds`) chấp nhận mọi người dùng Hoạt động của đơn vị, nên ô chọn không lọc hẹp hơn máy chủ. Tài khoản bị khoá, đã xoá, của đơn vị khác không có mặt. **Tài khoản liên kết nông hộ** gọi endpoint này nhận **mảng rỗng** dù vai trò có Thêm/Sửa — không lộ người dùng khác của đơn vị (như `account-candidates`).

### Lỗi

Bảng 1 — mã RIÊNG của endpoint: **không có**.

Bảng 2 — mã DÙNG CHUNG (`type`, HTTP: [`../auth.md`](../auth.md) §11):

| `code` | Khi nào |
| --- | --- |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |
| `CORE.AUTH.FORBIDDEN` | Không có Thêm hay Sửa của màn nào trong bốn màn trên |
| `CORE.VALIDATION.FAILED` | `search` dài quá 100 ký tự — `fieldErrors.Search = CORE.VALIDATION.MAX_LENGTH` |

---

## Ghi chú cho FE

- **Đổi nguồn ở ba chỗ đang gọi `GET /core/users`** (đọc `src/FE/src/app/modules/nong-nghiep/`): `material-warehouses/services/warehouses.service.ts` (ô *Người phụ trách* kho vật tư; kho nông sản dựng cùng khuôn), `procurement-plans/services/procurement-plans.service.ts` (ô *Người phụ trách* của đợt). Kế hoạch kiểm soát (ô *Nhân viên phụ trách*) chưa có mã FE khi viết card — dựng thẳng trên endpoint này. Gửi `search` thay vì `searchText`; đọc `data` là mảng trần, không `items`/`totalCount`.
- **Lỗi cũ của lối `/core/users` biến mất:** người làm kho không còn bị `403` làm trống ô, không cần `core.user.read`.
- Giá trị đã chọn của bản ghi đang sửa (người phụ trách cũ) lấy từ chính bản ghi (`responsibleUserId` + tên đã có trong DTO), không từ danh sách này — người đó có thể đã bị khoá nên không còn trong 20 dòng.
- Màn Thông báo hệ thống (`system-notices`, người nhận theo người dùng) **chưa** dùng endpoint này: cổng quyền ở trên không gồm `system-notices`; thêm màn đó vào cổng là một dòng ở handler, kèm sửa card.

## Ghi chú cho BE

- **`[AuthenticatedOnly]` ở action này là ngoại lệ có tên mới** của `be-api-controller.md` §4.2, cùng đợt với hai endpoint ở [`home.md`](home.md); chốt ở [ADR-0182](../../adr/0182-nhanh-du-an-trang-chu-nong-nghiep-va-o-chon-nguoi-phu-trach-mang-authenticated-only-quyen-that-kiem-o-handler-ba-ngoai-le-co-ten.md). Cổng thật ở handler nên endpoint **không** mở cho mọi người dùng như trang chủ.
- Một lời gọi `IUserQueryService.SearchAsync` (trang 1, 20 dòng, `status = active`); seam đã lọc đơn vị và tài khoản đã xoá. Không vòng lặp trang như `account-candidates` vì không có phép loại trừ nào phải chạy phía module.
