---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Phạm vi nông hộ của phiên (module `nong-nghiep`)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (khung viết lượt nền pha 1, cập nhật lượt Tổ chức sản xuất 2026-11-28). Card giữ `Status: DRAFT`: chưa endpoint nào được gọi thử ([`../README.md`](../README.md) §3).
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Endpoint — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/MeController.cs`, chuỗi `[HttpGet("household")]`; truy vấn thật theo `household.user_id` — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Households/HouseholdScopeSource.cs`, chuỗi `.Where(h => h.UserId == userId)`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/HouseholdScopeDatabaseTests.cs`, chuỗi `MeHousehold_ReturnsTheLinkedHousehold_AndTheGroupBecomesNullWhenRemovedFromIt` (đọc mã 2026-11-28). Hình dạng đổi **một chỗ** so với khung lượt nền: `productionGroupId`, `productionGroupName` có thể `null` (hộ đã bị *Loại bỏ khỏi nhóm*) | Người dùng áp script `database/scripts/modules/nong-nghiep/0006__nong-nghiep__them-bang-to-chuc-san-xuat.sql` (**chưa áp**) lên database dev, gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:` |
>
> Nghiệp vụ: `CH-BR-13`, `CH-BR-14` ở [`../../../spec/nong-nghiep/README.md`](../../../spec/nong-nghiep/README.md) §4. Quyết định: [ADR-0179](../../adr/0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md) quyết định 6.

---

## 1. `GET /api/v1/nong-nghiep/me/household`

**Status:** DRAFT
**Quyền:** không có khoá — endpoint **của bản thân** (`[AuthenticatedOnly]`, đúng định nghĩa của mức đó, không phải ngoại lệ)

Hồ sơ nông hộ mà tài khoản đang đăng nhập liên kết tới — để FE biết phiên này **bị giới hạn theo một hộ** hay không.

### Request

Không có tham số.

### Response 200

Tài khoản **có liên kết** một nông hộ chưa xoá của đơn vị:

```json
{
  "success": true,
  "data": {
    "householdId": "0193a4d0-1c2b-7e40-8a11-6f2e3d4c5b01",
    "householdCode": "NH-000123",
    "householdName": "Nguyễn Văn A",
    "productionGroupId": "0193a4d0-2d3c-7f51-9b22-7a3f4e5d6c02",
    "productionGroupName": "Nhóm sản xuất lúa Phước Lý"
  },
  "error": null,
  "traceId": "9f3a1c5e7b2d4a60c8e4f6a8b0d2c4e6"
}
```

Tài khoản **không liên kết** (nhân viên, quản trị) — `data` là `null`:

```json
{ "success": true, "data": null, "error": null, "traceId": "9f3a1c5e7b2d4a60c8e4f6a8b0d2c4e6" }
```

Ví dụ là phác thảo, chưa phải response thật.

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `householdId` | string (uuid) | Hộ mà phiên bị giới hạn theo |
| `householdCode`, `householdName` | string | |
| `productionGroupId`, `productionGroupName` | string \| null | Nhóm của hộ đó; **`null` khi hộ đã bị *Loại bỏ khỏi nhóm*** (`NH-BR-01`, `NH-AC-05.11`) — phiên đó không còn thấy nhóm nào |

### Lỗi

**Mã dùng chung** — `type` và HTTP tra ở [`../auth.md`](../auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |

Endpoint **không có** mã lỗi riêng.

---

## Ghi chú cho FE

- **`data: null` nghĩa là không giới hạn**, không phải lỗi. Quản trị mang cờ toàn quyền mà **có** liên kết nông hộ vẫn nhận `data` có giá trị và vẫn bị giới hạn (`LTK-AC-03.2`).
- Gọi **một lần** khi vào tuyến của module, giữ trong phiên (ADR-0179 quyết định 6.2). Liên kết đổi giữa phiên thì giao diện còn theo trạng thái cũ tới khi tải lại; máy chủ đã theo trạng thái mới.
- **Không phải hàng rào bảo mật.** Dùng để ẩn điều khiển chỉ nhân viên dùng (ô chọn nông hộ, lọc theo nhóm) và điền sẵn hộ vào form. Máy chủ là nơi duy nhất quyết dữ liệu nào thấy được: bản ghi của hộ khác luôn ra 404 của tài nguyên đó.
