---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Contract card — Meta / Menu

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (đối chiếu 2026-09-20, **chỉ ở mức định tuyến**). Mọi card giữ
> `Status: DRAFT`: chưa endpoint nào được gọi thử ([`README.md`](README.md) §3).
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | `src/BE/Core/CoreAndSkill.Core.Web/Controllers/MetaController.cs` có action `GetMenu` — khớp route §1 | Gọi thử thật, thay ví dụ bằng response thật, rồi mới lật `Status:` |
> | §2 và §3 **không** có action nào dưới `src/BE` — đúng chủ đích; nhãn `📐` tại chỗ vẫn đúng | Chỉ dựng khi có quyết định mở phạm vi v1 |
> | Thứ tự mảng của §1 khớp `src/BE/Core/CoreAndSkill.Core.Infrastructure/Menu/MenuQueryService.cs` — chuỗi `.OrderBy(m => m.ParentId is null ? 0 : 1)` (đối chiếu 2026-09-23) | — |
> | Mục `trang-chu` của ví dụ §1 có thật trong nguồn seed của Core: `src/BE/Core/CoreAndSkill.Core.Infrastructure/Tenants/CoreTenantSeedSource.cs` — chuỗi `new("trang-chu", "menu.trang-chu",` (đối chiếu 2026-09-23; **trước** ngày này nguồn seed không gửi mục đó). Cả tập mục Core seed được ghim bằng `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Tenants/CoreTenantSeedMenuTests.cs` — chuỗi `CoreSeedMenu_MatchesTheContract` | — |
> | Nguồn seed **dùng chung** của Core không có mục nào trỏ vào `/he-thong/…` — cùng tệp test, chuỗi `CoreSeedMenu_HasNoItemPointingIntoTheSystemOperatorArea`. Mục `he-thong-don-vi` (§1.7) đi trong danh sách riêng: `src/BE/Core/CoreAndSkill.Core.Infrastructure/Tenants/CoreTenantSeedSource.cs`, chuỗi `new("he-thong-don-vi", "menu.he-thong-don-vi",`; `src/BE/Core/CoreAndSkill.Core.Infrastructure/Tenants/TenantProvisioningService.cs` ghép nó dưới `if (isSystemTenant)`, chuỗi `menuItems.AddRange(CoreTenantSeedSource.SystemTenantMenuItems);`. Test không Docker của luật M17 xanh (`dotnet test`, 2026-10-08); test PostgreSQL thật `SystemTenantMenuDatabaseTests` (nhóm `RequiresDocker`) xanh: `dotnet test` 2026-11-03 ở máy Windows, Docker `postgres:18` | Lớp đó xanh trên CI — CI chưa chạy với bản này. Bản cài bootstrap trước lượt này thiếu mục; repo không cấp tệp bù — dựng lại database: đoạn *Database bootstrap từ seed cũ* ở [`../database/script-runbook.md`](../database/script-runbook.md) §11 ([ADR-0156](../adr/0156-repo-core-chi-giu-script-dung-database-core-go-tep-bu-du-lieu-database-tu-seed-cu-dung-lai.md)). [ADR-0159](../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md): mục `he-thong-don-vi` vào nguồn chung, gác bằng khoá đặc quyền `core.tenant.manage`; danh sách riêng gỡ — §1.7 |
> | Sáu luật lọc menu ở §1.1–§1.6 và các field khác của thân response §1: **chưa ai đối chiếu với handler** | Đối chiếu rồi mới lật `verified:` |
> | Mục `quan-tri-nhat-ky-hoat-dong` có trong seed Core, có mã, **test chưa chạy** (đối chiếu 2026-11-18): `src/BE/Core/CoreAndSkill.Core.Infrastructure/Tenants/CoreTenantSeedSource.cs`, chuỗi `new("quan-tri-nhat-ky-hoat-dong", "menu.quan-tri-nhat-ky-hoat-dong", "history",` — cha `quan-tri`, thứ tự 30, khoá `CorePermissions.AuditRead` (`core.audit.read`), tuyến `/quan-tri/nhat-ky-hoat-dong` ([ADR-0161](../adr/0161-man-nhat-ky-hoat-dong-chi-doc-khoang-thoi-gian-bat-buoc-loc-don-vi-tuong-minh-them-ghi-sua-nguoi-dung-va-bo-co.md) quyết định 7). Đơn vị có sẵn nhận mục qua `core seed-tenant-defaults` | Test seed menu xanh; database đã có chạy lệnh seed lại |
>
> Envelope, `ErrorType` → HTTP, khuôn mã lỗi: [`README.md`](README.md). Bảng dữ liệu:
> [`../database/schema-core.md`](../database/schema-core.md) §6.

---

## 1. `GET /api/v1/core/meta/menu`

**Status:** DRAFT
**Quyền:** `[AuthenticatedOnly("Menu đã lọc theo tập quyền của chính người gọi — lọc là phân quyền của endpoint này")]` — chỉ cần đăng nhập, không cần permission riêng

Trả cây điều hướng mà **người dùng hiện tại** được thấy. FE gọi một lần sau khi đăng nhập.

### Response 200 — danh sách PHẲNG, không lồng cây

```json
{
  "success": true,
  "data": [
    {
      "id": "0192f3e0-0001-7000-8000-000000000001",
      "parentId": null,
      "code": "trang-chu",
      "labelKey": "menu.trang-chu",
      "icon": "home",
      "route": "/trang-chu",
      "displayOrder": 10
    },
    {
      "id": "0192f3e0-0001-7000-8000-000000000002",
      "parentId": null,
      "code": "quan-tri",
      "labelKey": "menu.quan-tri",
      "icon": "settings",
      "route": null,
      "displayOrder": 90
    },
    {
      "id": "0192f3e0-0001-7000-8000-000000000003",
      "parentId": "0192f3e0-0001-7000-8000-000000000002",
      "code": "quan-tri-nguoi-dung",
      "labelKey": "menu.quan-tri-nguoi-dung",
      "icon": "group",
      "route": "/quan-tri/nguoi-dung",
      "displayOrder": 10
    }
  ],
  "error": null,
  "traceId": "33445c51ef759d0ae43bddaf586fae88"
}
```

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | uuid | |
| `parentId` | uuid \| null | `null` = mục gốc. Trỏ tới một mục **cũng** có `parentId: null` — cây đúng một cấp |
| `code` | string | Khoá ổn định, dùng cho `@for` `track` phía FE |
| `labelKey` | string | **Khoá i18n**, không phải nhãn — xem §1.2 |
| `icon` | string \| null | Tên icon ổn định của Core, không tiền tố (`home`, `group`); FE vẽ thẳng bằng tên đó — §1.3 |
| `route` | string \| null | `null` cho mục cha (chỉ đóng/mở, không điều hướng) |
| `displayOrder` | int | Thứ tự trong cùng một cấp |

**Thứ tự của mảng là một phần hợp đồng, và là một thứ tự TOÀN PHẦN** — FE dựng cây rồi hiển thị theo đúng thứ tự nhận được, không tự sắp lại. Ba tiêu chí, theo đúng thứ tự này: mục gốc (`parentId: null`) trước mọi mục con, rồi `displayOrder` tăng dần, rồi `code` so theo mã ký tự. Tiêu chí thứ ba **không phải thứ trang trí**: thiếu nó, hai mục cùng `displayOrder` đổi chỗ giữa hai lần tải và menu "nhảy" mà không ai giải thích được.

🛑 Tiêu chí thứ ba phân xử được **chỉ vì** `code` duy nhất trong tập trả về — `ux_menu_item_tenant_code_active` ([`../database/schema-core.md`](../database/schema-core.md) §6.1) duy nhất theo *(đơn vị, code)* và **chỉ trên dòng chưa xoá mềm**. Nó còn đúng chừng nào truy vấn menu còn đi qua **cả hai** bộ lọc toàn cục (đơn vị và xoá mềm). Một `IgnoreQueryFilters()` thêm vào đường nạp này làm thứ tự thôi toàn phần **mà không gì báo** — đó là dấu hiệu đầu tiên cần tìm khi menu bắt đầu đổi chỗ.

✅ CÓ THẬT (đối chiếu 2026-09-23): `src/BE/Core/CoreAndSkill.Core.Infrastructure/Menu/MenuQueryService.cs` — chuỗi `.OrderBy(m => m.ParentId is null ? 0 : 1)` kèm hai `ThenBy`, sắp **trong bộ nhớ** sau khi đã lọc; câu nạp cố ý không có `ORDER BY` và không phân trang, nên nó không quyết định tập trả về.

### Lỗi

**Mã dùng chung** — `type` và HTTP tra ở [`auth.md`](auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập. **JSON sạch, không 302 redirect** |
| `CORE.AUTH.PASSWORD_CHANGE_REQUIRED` | Đang ở trạng thái bắt buộc đổi mật khẩu ([`auth.md`](auth.md) §1.2) |

### 1.1 Vì sao PHẲNG chứ không lồng sẵn cây

| | Phẳng | Lồng sẵn |
| --- | --- | --- |
| Hình dạng response | Một mảng, một kiểu phần tử | Kiểu đệ quy — mỗi phần tử có thể chứa mảng cùng kiểu |
| Đổi từ 1 cấp lên 2 cấp | **Không đổi hợp đồng**; chỉ FE đổi hàm dựng cây | Đổi kiểu response, tức breaking change |
| FE phải làm gì | Một hàm `buildMenuTree()` chạy một lần | Không phải làm gì |

Chi phí phía FE là một hàm ngắn, chạy đúng một lần sau đăng nhập. Đổi lại, hợp đồng ổn định
trước một thay đổi cấu trúc gần như chắc chắn sẽ tới.

> Ở dự án tiền nhiệm, bản đầu BE trả **cây lồng sẵn** trong khi FE đã code sẵn theo shape phẳng.
> Lệch chỉ được phát hiện ở một lượt audit chéo, và BE phải sửa theo FE. Card này chốt shape
> **trước** khi cả hai bên viết dòng nào — đó là toàn bộ lý do khu `contracts/` tồn tại.

### 1.2 `labelKey` là khoá i18n, KHÔNG phải nhãn

BE trả `"menu.quan-tri"`, không trả `"Quản trị hệ thống"`.

**Vì sao:** người dùng đổi ngôn ngữ **ngay trong app**, không tải lại trang. Một câu tiếng Việt
do BE trả về là chuỗi **đã cố định trước khi** người dùng chọn ngôn ngữ, và không có gì ở FE tra
ngược lại được. Luật R8 ([`../RULES.md`](../RULES.md) §5) cấm câu hiển thị nằm trong BE, luật F8
cấm chữ tiếng Việt trong template FE — cả hai cùng chỉ về một chỗ: **bảng dịch**.

Thiếu bản dịch cho một khoá thì FE hiện chính khoá đó. Xấu, nhưng **nhìn là biết thiếu gì** — tốt
hơn hẳn một câu tiếng Việt lọt vào giao diện tiếng Anh mà không ai để ý.

📖 [`../wiki-core/fe/08-i18n.md`](../wiki-core/fe/08-i18n.md)

### 1.3 `icon` trả THẲNG tên icon ổn định của Core, không phải khoá trừu tượng

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (người dùng chốt 2026-11-13 — [`../adr/0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md`](../adr/0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) quyết định 6). Tên icon ở API là *tên ổn định của Core*; FE ánh xạ tên đó sang hình Lucide trong bảng dữ liệu của `CoreIcon`. **BE, seed và hợp đồng dây không đổi.**
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | ✅ Seed Core mang sáu tên ổn định của bảng dưới (đối chiếu 2026-11-13) — `src/BE/Core/CoreAndSkill.Core.Infrastructure/Tenants/CoreTenantSeedSource.cs`, chuỗi `"role"`, chuỗi `"group"`. Database cài mới mang đúng các tên đó — `src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Tenants/SystemTenantMenuDatabaseTests.cs`, chuỗi `FreshSystemTenant_CarriesCurrentStableIconNames_WithoutAnyBackfill` (đối chiếu 2026-11-17). Repo không cấp tệp bù cho database mang tên cũ: đoạn *Database bootstrap từ seed cũ* ở [`../database/script-runbook.md`](../database/script-runbook.md) §11 | Không đổi |
> | ✅ FE đưa tên qua hàm kiểm tên (đối chiếu 2026-11-13) — `src/FE/src/app/platform/shell/shell.component.ts`, chuỗi `icon: toMenuIconName(muc.icon) ?? undefined,`; hàm ở `src/FE/src/app/shared/components/icon/icon-ten.ts`, chuỗi `export function toIconName(`. Hình hôm nay lấy từ tệp dữ liệu `src/FE/src/app/shared/components/icon/sinh-du-lieu-icon.ts` | Bảng dữ liệu Lucide khoá bằng tên ổn định; kiểu tên và hàm kiểm tên giữ — `frontend-expert`, W3, sau dòng nhật ký F77 |

**Bảng mục Core** — nguồn của seed và của mục *Dự án phải làm gì* trong `CHANGELOG.md`. Tên cũ của từng mục chỉ còn ở bảng đổi tên trong `CHANGELOG.md`:

| `code` | Tên icon ổn định (dạng lưu) |
| --- | --- |
| `trang-chu` | `home` |
| `quan-tri` | `settings` |
| `quan-tri-nguoi-dung` | `group` |
| `quan-tri-vai-tro` | `role` |
| `quan-tri-nhat-ky-hoat-dong` | `history` |
| `quan-tri-phan-quyen` | `key` |
| `he-thong-don-vi` | `building` |

**Tên hợp lệ — dạng lưu.** Tên icon là chuỗi tên trần, không tiền tố (`home`, `group`); hình Lucide nào ứng với tên nào là dữ liệu của `CoreIcon` ở FE, không phải của hợp đồng này. Icon mới về sau lấy tên ổn định bằng chính tên Lucide (ADR-0144 quyết định 6). Độ dài vẫn theo cột `icon` ở [`../database/schema-core.md`](../database/schema-core.md). BE không giữ danh sách tên và không kiểm tên; danh sách là kiểu tên phía FE, nằm trong tệp dữ liệu icon của `CoreIcon`.

FE đưa nguyên `icon` vào component icon của Core, qua một hàm kiểm tên khai cạnh bảng icon. Tên
không có trong bảng thì không vẽ icon, và bản dev cảnh báo; BE trả `null` thì FE dùng icon mặc
định `record` — người dùng duyệt 2026-11-11. **Không** có bảng ánh xạ khoá → icon ở FE: khoá của bảng icon là nguồn duy nhất của tên.
Bộ icon, danh sách tên và cách thêm tên: [`../Design/Icons.md`](../Design/Icons.md).

Bảng ánh xạ đó là một nguồn thứ hai: thêm một icon phải sửa hai chỗ, và ngày quên chỗ thứ hai thì
menu hiện ra không có icon mà không có lỗi nào. Ở dự án tiền nhiệm, cơ chế ánh xạ này đã tồn tại
rồi bị gỡ bỏ vì đúng lý do đó.

Đánh đổi: BE biết tên một icon của Core. Chấp nhận được — nó là một chuỗi **dữ liệu
trong database**, do người seed menu đặt, không phải một hằng số trong `Core.*`. Cái giá: đổi một
**tên** ổn định là đổi hợp đồng — seed, script bù cho bản cài đã seed, và mục *Dự án phải làm gì* trong
`CHANGELOG.md`. Đổi **hình** của một tên (đổi bộ icon ở FE) không chạm hợp đồng này.

### 1.4 Lọc theo quyền — thứ tự quyết định

Đúng hai bước, không có nhánh nào khác. Định nghĩa đầy đủ ở
[`../database/schema-core.md`](../database/schema-core.md) §6.3:

| Bước | Điều kiện trên mục menu | Kết quả |
| --- | --- | --- |
| 1 | Có quyền yêu cầu | Hiện ⇔ người dùng có quyền đó |
| 2 | Không có quyền yêu cầu | Hiện cho **mọi** người dùng đã đăng nhập |

Mục của một màn khai đúng khoá `read` của màn đó — có *Xem* thì thấy mục, cùng khoá với tuyến FE và endpoint đọc ([`permissions.md`](permissions.md) §1). Ngoại lệ duy nhất: mục khu đơn vị, §1.7. Trang chủ, mục cha không khai khoá.

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** ([ADR-0159](../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 8). Có thật hôm nay: thêm một bước giữa hai bước trên — mục không khoá mà có dòng `core.menu_item_role` thì hiện theo vai trò — `src/BE/Core/CoreAndSkill.Core.Infrastructure/Menu/MenuQueryService.cs`, chuỗi `db.MenuItemRoles`. Sẽ thành: bảng đó gỡ, còn hai bước.

> **Menu là HIỂN THỊ, không phải phân quyền.** Mục menu ẩn đi không chặn được ai gõ thẳng URL, và
> cũng không chặn được ai gọi thẳng API. Chặn thật nằm ở attribute kiểm quyền trên endpoint. Ẩn
> một mục menu mà quên gắn quyền cho endpoint tương ứng là một lỗ hổng, không phải một lớp bảo vệ.

### 1.5 Mục cha luôn được kéo vào khi có con hiện

> **Nếu bất kỳ con nào của một mục cha được hiện, mục cha PHẢI có mặt trong response** — kể cả
> khi bản thân mục cha bị quy tắc §1.4 loại.

Bắt buộc, không phải tuỳ chọn: FE dựng cây từ `parentId`, nên thiếu dòng cha thì con thành **mồ
côi** — hàm dựng cây không tìm thấy cha, coi nó là mục gốc, và nó xuất hiện sai vị trí trên
sidebar. Triệu chứng nhìn thấy là một mục con nằm chình ình ở cấp cao nhất.

Ví dụ với dữ liệu ở §1: một người **chỉ** có `core.user.read` sẽ thấy `quan-tri-nguoi-dung`
(bước 1 cho qua). Mục cha `quan-tri` được kéo vào **vì có con hiện**, dù chính nó có thể đang bị
ghim cho một vai trò mà người này không thuộc.

### 1.6 🪤 Mục menu mồ côi do module đã gỡ

Menu do module đóng góp mang `moduleKey` khác `null`. Gỡ một module khỏi solution **không** tự
xoá dòng menu của nó khỏi database.

Triệu chứng: sidebar hiện một mục, bấm vào thì route không tồn tại nên FE **âm thầm** đưa về
trang chủ. Người dùng không nhận được thông báo nào và không hiểu chuyện gì vừa xảy ra. Ở dự án
tiền nhiệm, đúng ba mục như vậy tồn tại trong nhiều tuần.

Hai đường xử lý, chọn một và ghi vào tài liệu triển khai của dự án:

| Đường | Cách | Đánh đổi |
| --- | --- | --- |
| Dọn khi gỡ module | Script gỡ module xoá mềm mọi mục menu mang `moduleKey` của nó | Cần nhớ chạy. Module quay lại thì seeder của nó dựng lại |
| Lọc lúc chạy | Host khai danh sách module đang lắp; query menu bỏ qua mục có `moduleKey` không thuộc danh sách | Không phải nhớ gì, nhưng dữ liệu rác vẫn nằm trong database |

**Chốt (2026-09-10): lọc lúc chạy.** Danh sách module đang lắp là tập `moduleKey` của các nguồn
`IPermissionCatalogSource` / `ITenantSeedSource` đã đăng ký ([`../quy-uoc/be-architecture.md`](../quy-uoc/be-architecture.md) §1.1) — host không khai tay; truy vấn menu bỏ qua
mục có `moduleKey` không thuộc tập đó. Lý do: nó không phụ thuộc vào việc ai đó nhớ chạy một
script — câu *"cơ chế nào không phụ thuộc trí nhớ"* là câu quyết định ở gần như mọi lựa chọn trong
repo này.

Hệ quả phải giữ nguyên, không "dọn cho sạch": dữ liệu menu của module đã gỡ **vẫn nằm trong
database**. Lắp module trở lại thì mục cũ hiện lại — đúng thứ ta muốn. Dọn dữ liệu thừa là việc
vận hành, không phải điều kiện để menu hiển thị đúng.

### 1.7 Mục khu đơn vị — gác bằng khoá đặc quyền

Nguồn seed chung của Core có một mục gốc tới màn đơn vị, gác bằng khoá đặc quyền `core.tenant.manage` ([ADR-0159](../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 8). Mọi đơn vị nhận mục này; chỉ tài khoản vận hành thấy nó — khoá đặc quyền không cấp được qua vai trò, và cờ `has_permission_bypass` cũng không mang nó ([`permissions.md`](permissions.md) §5). Tài khoản vận hành thấy nó ở đơn vị hệ thống, và ở đơn vị nó đang làm việc. Shape response không đổi; phần tử đó trong mảng:

```json
{ "id": "…", "parentId": null, "code": "he-thong-don-vi", "labelKey": "menu.he-thong-don-vi",
  "icon": "building", "route": "/he-thong/don-vi", "displayOrder": 100 }
```

- Mã và route giữ — mã không đổi sau khi đã dùng. Nhãn, icon, vị trí: [`../Design/Screens/00-khung-ung-dung.md`](../Design/Screens/00-khung-ung-dung.md), bảng *Quyết định bố cục*. `displayOrder` 100 lớn hơn mọi mục gốc khác của Core, nên mục đứng cuối cây.
- Đơn vị có từ trước nhận mục khi người vận hành chạy `core seed-tenant-defaults`; mục đã có ở đơn vị hệ thống được migration đặt khoá — luật M17 ([`../RULES-BE.md`](../RULES-BE.md) §9).
- FE không rẽ nhánh theo cờ: mục đến như mọi mục khác, tuyến gác `permissionGuard('core.tenant.manage')`. Chặn thật vẫn là khoá trên endpoint — §1.4, khung *Menu là HIỂN THỊ*.

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Có thật hôm nay: mục chỉ ở đơn vị hệ thống, không khoá — `src/BE/Core/CoreAndSkill.Core.Infrastructure/Tenants/CoreTenantSeedSource.cs`, chuỗi `new("he-thong-don-vi", "menu.he-thong-don-vi", "building", "/he-thong/don-vi", null, 100, null, null)`. Sẽ thành: như mục này, ở lô BE 1 của ADR-0159.

---

## 2. Quản trị menu — 📐 chưa có endpoint

Ở v1, menu là **dữ liệu seed**: Core cung cấp cơ chế và menu của chính Core, dự án cung cấp danh
sách mục qua seam `ITenantSeedSource`, và dữ liệu vào database lúc **tạo đơn vị**, qua service tạo
đơn vị dùng chung
([`../adr/0023-dich-vu-tao-don-vi-dung-chung.md`](../adr/0023-dich-vu-tao-don-vi-dung-chung.md)).
Lắp module mới vào bản cài đã có đơn vị: lệnh `core seed-tenant-defaults` (✅ **CÓ THẬT**, đối chiếu 2026-11-18: `src/BE/Core/CoreAndSkill.Core.Web/Commands/CoreCommandRunner.cs`, chuỗi `case "seed-tenant-defaults":`) — seed idempotent cho mọi đơn vị ([`../quy-uoc/be-architecture.md`](../quy-uoc/be-architecture.md) §3, bảng *Lệnh của runner*).

**Không có `POST`/`PUT`/`DELETE` cho mục menu ở v1.** Lý do:

| Lý do | Chi tiết |
| --- | --- |
| Menu gắn chặt với **route của FE** | Thêm một mục menu trỏ tới route chưa tồn tại tạo ra đúng triệu chứng §1.6. Route là code, nên menu nên đi cùng vòng đời của code |
| Cấu hình vòng đời code không nên sửa qua UI | Nó không đi qua review, không đi qua CI, và không có ở môi trường dev — tức không tái hiện được |
| Chưa có nhu cầu thật | Ngưỡng ở [`../kien-truc-core-module.md`](../kien-truc-core-module.md) §4.2: chỉ đưa vào Core khi từ hai module trở lên cần |

Cái **được phép** sửa qua UI là **ai thấy mục nào** — đó là khoá `read` của màn trong bảng quyền của vai trò
([`permissions.md`](permissions.md)), không phải bản thân cây menu.

Khi có nhu cầu thật, endpoint quản trị menu sẽ thêm vào file này với `Status: DRAFT` và một ADR
đi kèm.

---

## 3. Metadata lưới và form — 📐 NGOÀI PHẠM VI v1

> **Chốt (2026-09-10): giữ NGOÀI v1.** Hai endpoint dưới đây ghi ra để định hình sớm, không phải
> để thi công.
>
> Điều kiện xem lại: có đủ nhiều màn danh sách lặp cùng một khuôn tới mức viết tay từng cột thành
> gánh nặng thật. Trước ngưỡng đó, lớp mô tả này chỉ thêm một tầng gián tiếp mà mọi tuỳ biến nhỏ
> đều phải luồn qua.

Ý tưởng: BE mô tả **cấu hình hiển thị** của một lưới hoặc một form, FE dựng giao diện từ mô tả đó
thay vì viết tay từng cột.

📖 Nền tảng:
[`../wiki-core/be/03-metadata-driven-design.md`](../wiki-core/be/03-metadata-driven-design.md) ·
[`../wiki-core/fe/11-grid-and-metadata.md`](../wiki-core/fe/11-grid-and-metadata.md)

### 3.1 `GET /api/v1/core/meta/grid/{key}`

**Status:** DRAFT · 📐 chưa thuộc v1
**Quyền:** `[AuthenticatedOnly("Metadata dựng màn hình — không chứa dữ liệu nghiệp vụ; quyền xem dữ liệu kiểm ở endpoint danh sách")]`

```json
{
  "success": true,
  "data": {
    "key": "core.user",
    "defaultSortBy": "userName",
    "defaultSortDescending": false,
    "defaultPageSize": 20,
    "columns": [
      { "field": "userName",  "labelKey": "user.field.userName",  "type": "text",  "sortable": true,  "width": 180 },
      { "field": "fullName",  "labelKey": "user.field.fullName",  "type": "text",  "sortable": true,  "width": 220 },
      { "field": "isLocked",  "labelKey": "user.field.status",    "type": "badge", "sortable": false, "width": 120 },
      { "field": "createdAt", "labelKey": "user.field.createdAt", "type": "date",  "sortable": true,  "width": 160 }
    ]
  },
  "error": null,
  "traceId": "0a236900b64e3ef0cc237c282476111d"
}
```

`sortable: true` của một cột **phải** khớp allowlist `sortBy` của endpoint danh sách tương ứng
([`users.md`](users.md) §3). Lệch nhau nghĩa là UI cho bấm sắp xếp một cột mà API trả 400.

### 3.2 `GET /api/v1/core/meta/form/{key}`

**Status:** DRAFT · 📐 chưa thuộc v1
**Quyền:** `[AuthenticatedOnly("Metadata dựng màn hình — không chứa dữ liệu nghiệp vụ; quyền ghi kiểm ở endpoint nhận form")]`

```json
{
  "success": true,
  "data": {
    "key": "core.user.create",
    "fields": [
      { "name": "userName", "labelKey": "user.field.userName", "type": "text",  "required": true, "maxLength": 256 },
      { "name": "email",    "labelKey": "user.field.email",    "type": "email", "required": true, "maxLength": 256 },
      { "name": "fullName", "labelKey": "user.field.fullName", "type": "text",  "required": true, "maxLength": 200 },
      { "name": "roleIds",  "labelKey": "user.field.roles",    "type": "multiselect", "required": false,
        "optionsEndpoint": "/api/v1/core/permissions/matrix" }
    ]
  },
  "error": null,
  "traceId": "ec389edbd58d7f56bf9f8441728a2886"
}
```

`name` là tên property **PascalCase-hoá** khi tra `fieldErrors` (`userName` → `fieldErrors["UserName"]`)
— xem luật casing ở [`README.md`](README.md) §4.

### Lỗi (cả hai)

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `CORE.META.KEY_NOT_FOUND` | `NotFound` | 404 | `{key}` không có trong danh mục metadata |

**Mã dùng chung** — `type` và HTTP tra ở [`auth.md`](auth.md) §11:

| `code` | Khi nào |
| --- | --- |
| `CORE.AUTH.NOT_AUTHENTICATED` | Chưa đăng nhập |

### 3.3 Ba câu phải trả lời trước khi chốt

Ghi ra vì đây là chỗ dễ xây quá tay nhất trong cả hệ thống:

| # | Câu hỏi | Vì sao quan trọng |
| --- | --- | --- |
| 1 | Metadata là **dữ liệu trong database** hay **hằng số trong code**? | Trong database thì sửa được lúc chạy nhưng thoát khỏi review và CI. Trong code thì ngược lại. Không có đáp án đúng chung — nhưng phải chọn **một** |
| 2 | `required`/`maxLength` ở đây có phải nguồn của validate không? | Nếu **có**, nó phải sinh ra cùng lúc với validator BE, nếu không hai bên sẽ lệch. Nếu **không**, nó chỉ là gợi ý UI và phải nói rõ thế — người đọc sẽ mặc định hiểu là nguồn |
| 3 | Metadata có **lọc theo quyền** không? | Ẩn một cột theo quyền là hợp lý; nhưng nếu API danh sách vẫn trả cột đó thì dữ liệu đã ra khỏi server rồi, và ẩn ở FE không phải bảo vệ |

> **Rủi ro lớn nhất của hướng metadata-driven: nó hấp dẫn quá mức.** Rất dễ trượt từ *"mô tả cột
> của lưới"* sang *"mô tả toàn bộ giao diện"*, và điểm cuối của đường đó là một ngôn ngữ lập
> trình bằng JSON — không gõ kiểu, không debug được, không test được, và mọi trường hợp riêng
> phải thêm một cờ mới.
>
> Ranh giới đề xuất: metadata mô tả **cột và ô nhập**. Điều kiện hiển thị, luật nghiệp vụ, thao
> tác — viết bằng code.
