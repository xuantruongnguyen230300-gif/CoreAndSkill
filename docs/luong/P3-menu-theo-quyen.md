---
kind: luat
scope: core
verified: chua-doi-chieu
---

# `P3` — Menu hiện ra theo quyền của người đang đăng nhập

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** ([ADR-0159](../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md)).
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Ba bước lọc, có bước theo `menu_item_role`; mục khu đơn vị chỉ ở đơn vị hệ thống, không khoá; neo ở mục *Đối chiếu với `src/`* cuối tệp, đối chiếu 2026-10-06 | §1–§6 dưới: hai bước; mục của màn mang khoá `read` của màn; mục khu đơn vị ở mọi đơn vị, gác bằng `core.tenant.manage` |

> Luồng này là chỗ **giao diện và bảo mật dễ bị nhầm làm một**. Menu ẩn một mục **không** phải một lớp bảo vệ.

---

## 1. Ai bắt đầu, ở đâu

FE, khi dựng khung ứng dụng — sau đăng nhập (luồng `D1`), và nếu tài khoản mang cờ buộc đổi mật khẩu thì sau khi đổi xong (luồng `D2`): `GET /api/v1/core/meta/menu` không thuộc bốn cửa mở của `D2` ([`D2-doi-mat-khau-lan-dau.md`](D2-doi-mat-khau-lan-dau.md) §3). FE nạp lại menu khi tài khoản vận hành vào hay ra chế độ làm việc trong một đơn vị ([`../contracts/tenants.md`](../contracts/tenants.md) §7).

## 2. Điều kiện trước

| Cần có | Ghi chú |
| --- | --- |
| Phiên hợp lệ | |
| Bản ghi menu của đơn vị đã seed | Luồng `V1` bước 5 hoặc `V2` bước 4; đơn vị có từ trước khi lắp module: `core seed-tenant-defaults` |

## 3. Các bước

| # | Ai làm | Hệ thống làm gì | Chi tiết ở |
| --- | --- | --- | --- |
| 1 | FE | `GET /api/v1/core/meta/menu` | [`../contracts/meta-menu.md`](../contracts/meta-menu.md) §1 |
| 2 | BE | Lấy cây menu **của đơn vị này** — đơn vị đang làm việc, với tài khoản vận hành trong chế độ đó | [`../database/schema-core.md`](../database/schema-core.md) §6.3 |
| 3 | BE | Lọc từng mục theo **hai bước**: mục có khoá hiện ⇔ người dùng có khoá; mục không khoá hiện cho mọi người đã đăng nhập. Rồi kéo mục cha vào khi có con hiện | [`../contracts/meta-menu.md`](../contracts/meta-menu.md) §1.4, §1.5 |
| 4 | FE | Dựng thanh điều hướng từ cây đã lọc | [`../Design/Components/AppShell.md`](../Design/Components/AppShell.md) — `core-sidenav` |

### Một khoá cho ba chỗ

Mục menu của một màn khai đúng khoá `read` của màn — cùng khoá gác tuyến FE và endpoint đọc ([`../contracts/permissions.md`](../contracts/permissions.md) §1). Có *Xem* ở bảng quyền của vai trò thì thấy mục và vào được màn. Mục khu Đơn vị gác bằng khoá đặc quyền `core.tenant.manage` — chỉ tài khoản vận hành thấy ([`../contracts/meta-menu.md`](../contracts/meta-menu.md) §1.7).

Mục không khai khoá — Trang chủ, mục cha — không bao giờ bị lọc, kể cả với người chưa có vai trò nào. Vì vậy triệu chứng ở §4 là *"chỉ còn vài mục"*, không phải *"menu rỗng"*.

## 4. Hỏng ở đâu — và người dùng thấy gì

| Ca | Biểu hiện |
| --- | --- |
| Mục menu trỏ tới màn mà người dùng không có quyền | Bấm vào nhận `CORE.AUTH.FORBIDDEN` ([`../contracts/auth.md`](../contracts/auth.md) §11). Khó chịu nhưng **không phải lỗ hổng** |
| Màn được bảo vệ **chỉ bằng** việc ẩn mục menu | 🛑 **Là lỗ hổng.** Người dùng gõ thẳng đường dẫn là vào được. Hàng rào nằm ở kiểm quyền phía server |
| Mục menu mang khoá khác khoá `read` mà tuyến FE gác | Người có *Xem* thấy mục mà vào không được, hoặc vào được mà không thấy mục. Luật B39 chặn phía seed; phía tuyến FE review canh |
| Người dùng không có quyền nào | Chỉ thấy **Trang chủ**. BE trả cả mục cha **Quản trị** — không khai khoá — nhưng không kèm mục con nào, và thanh điều hướng ẩn nhóm không còn mục con ([`../Design/Components/AppShell.md`](../Design/Components/AppShell.md), danh sách hành vi hàng 2). Thường là vai trò chưa tick gì (`P1`) |

## 5. Quan hệ với đơn vị

**Thuộc đơn vị.** Bản ghi menu mang `tenant_id` — mỗi đơn vị có cây menu riêng.

Danh mục quyền thì **dùng chung toàn hệ**, nên mục menu của đơn vị A trỏ tới một khoá cũng tồn tại ở đơn vị B. Đó là đúng: khoá là hợp đồng với code, còn ai có khoá đó là chuyện của từng đơn vị.

## 6. Câu chưa trả lời được

- **Chưa có endpoint quản trị menu.** [`../contracts/meta-menu.md`](../contracts/meta-menu.md) §2 khai rõ. Menu chỉ đổi được bằng seed.

Tài khoản mang `has_permission_bypass` có mọi khoá trừ khoá đặc quyền, nên thấy mọi mục có khoá trừ mục khu Đơn vị. Tài khoản vận hành ngoài chế độ làm việc chỉ có `core.tenant.manage`: thấy Trang chủ và mục khu Đơn vị.

---

## Đối chiếu với `src/`

Neo **có thật hôm nay** — ba bước lọc, trước lô thi công ADR-0159; đối chiếu 2026-10-06. Đường dẫn BE tính từ `src/BE/Core/`, FE từ `src/FE/src/app/`. Lô thi công thay bảng này bằng neo của §3.

| Bước, ca | Neo bằng chuỗi |
| --- | --- |
| Bước 1 — endpoint mức chỉ cần đăng nhập, ngoài bốn cửa của `D2` | `CoreAndSkill.Core.Web/Controllers/MetaController.cs`: `[HttpGet("menu")]`, `[AuthenticatedOnly(`; bốn cửa ở `CoreAndSkill.Core.Web/Middleware/PasswordChangeRequiredMiddleware.cs` không có đường menu |
| Bước 2–3 — cây của đơn vị, ba bước, kéo mục cha, lọc module chưa lắp | `CoreAndSkill.Core.Infrastructure/Menu/MenuQueryService.cs`: `.Where(m => m.ModuleKey == null \|\| installedModuleKeys.Contains(m.ModuleKey))`, `// Bước 1 — thắng tuyệt đối`, `shown = gatedRoles.Overlaps(userRoleIdSet);`, `shown = true; // mọi người dùng đã đăng nhập`, `shownIds.Add(parentId);` |
| Menu Core seed — Trang chủ và nhóm Quản trị không khai quyền | `CoreAndSkill.Core.Infrastructure/Tenants/CoreTenantSeedSource.cs`: `new("trang-chu", "menu.trang-chu", "home", "/trang-chu", null, 10, null, null),`, `new("quan-tri", "menu.quan-tri", "settings", null, null, 90, null, null),` — ô ngay sau thứ tự hiển thị là `RequiredPermissionCode` (`CoreAndSkill.Core.Application/Tenants/ITenantSeedSource.cs`, chuỗi `string? RequiredPermissionCode,`), `null` ở cả hai; mục con điền ô đó, như `CorePermissions.UserRead` (hàng này đối chiếu lại 2026-11-10, sau đổi tên icon của ADR-0132 quyết định 14) |
| §1 — FE nạp menu khi khung dựng, sau guard | `platform/shell/shell.component.ts`: `this.menu.lamMoi(id);` trong constructor; khung sau `app.routes.ts`: `canActivate: [authGuard, mustChangePasswordGuard]` |
| Bước 4 — thanh điều hướng ẩn nhóm không còn mục con | `core/menu/menu.mapper.ts`: `.filter((nut) => nut.route !== null \|\| nut.children.length > 0);` |
