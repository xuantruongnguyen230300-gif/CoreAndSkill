# CHANGELOG — Core

Mỗi mục là **một** thay đổi của Core mà dự án hạ nguồn cần biết. Quyết định nền:
`docs/adr/0016-phan-phoi-core-bang-clone.md`; thao tác kéo bản mới: `docs/quy-uoc/repo-artifact.md` §15.

Khuôn một mục:

```text
## core-vX.Y.Z — YYYY-MM-DD
- Thêm: ...
- Sửa: ...
- ⚠️ Phá vỡ: ...
  Dự án phải làm gì: ...
```

Luật: mục **Phá vỡ** bắt buộc kèm dòng *"Dự án phải làm gì"*. Thiếu dòng đó thì người kéo bản mới
về chỉ biết là có gì đó vỡ, không biết vỡ ở đâu.

---

## Chưa đánh tag

Chưa có bản nào được đánh tag. Mục dưới đây vào mục của tag kế tiếp.

### Bộ màu Navy + Đồng, nền mức Vừa; tông nhấn và phân loại cho Tag, Badge, Avatar, thẻ số liệu (ADR-0165 W2) — 2026-11-19, chỉ trên nhánh `projects/trung-tam-day-them/dev`

Chỉ trên nhánh dự án, không gộp về `main` (ADR-0165 quyết định 1). CSS token sinh lại từ bảng `docs/Design/DESIGN.md` §12; kiểm kiểu và build sạch, test chưa chạy.

- Sửa: màu chủ đạo navy; mọi nền trung tính và viền trộn từ màu gốc nền nội bộ `--core-color-tint-base`; `--core-color-text-subtle`,
  `-text-link` nhích để giữ 4.5:1. Mặc định của `--core-topbar-bg` từ `--core-color-bg-surface` sang `--core-color-bg-header`.
- Thêm: token `--core-color-bg-accent`, `-bg-accent-subtle`, `-text-on-accent`, `-text-on-accent-subtle`, `-border-accent`;
  `--core-color-cat-1` … `-cat-6`, mỗi cái kèm `-subtle`, `-text`. `core-tag` thêm tông `accent`, `cat-1` … `cat-6` (không icon mặc
  định; token `--core-tag-accent-*`, `--core-tag-cat-<n>-*`); `core-badge` thêm tông `accent` (`--core-badge-accent-*`); `core-stat`
  thêm input `iconTone` — `brand` (mặc định, hình cũ), `accent`, `cat-1` … `cat-6`, `danger` — phản ánh ra `data-icon-tone`, token
  `--core-card-stat-icon-<tông>-bg`, `-color`.
- ⚠️ Phá vỡ: `CoreTone` thêm bảy thành viên. `coreAvatarTone` băm ra `1…6` thay `1…10`, tông `n` mặc định
  `--core-color-cat-<n>-subtle` / `-text`: một người đổi màu ở mọi nơi; `--core-avatar-tone-7-*` … `-10-*` không còn được đọc.
  Dự án phải làm gì: thêm nhánh cho bảy tông mới ở mọi `Record<…, CoreTone>` và `switch` vét cạn trên `CoreTone`; gỡ mọi gán
  `--core-avatar-tone-7-*` … `-10-*`; mã nào so tông avatar với dải `1…10` thì đổi về `1…6`; theme nào gán `--core-color-bg-surface`
  mà muốn thanh đầu theo nó thì gán thêm `--core-topbar-bg`.

### Đăng xuất huỷ phiên, màn Nhật ký hoạt động, danh sách đơn vị ở màn đăng nhập (ADR-0160, 0161, 0162 — phần BE) — 2026-11-18, chưa phát hành

Phần BE; FE và tài liệu hợp đồng do lượt khác. Build sạch, test viết nhưng **chưa chạy**. Không script database, không migration.

- Thêm: `POST /api/v1/core/users/{id}/revoke-sessions` (quyền `core.user.lock`, luật 3 và 4 như Khoá; không body, không `version`) — xoay security stamp của tài khoản đích,
  ghi `core.user.session_revoke`. `GET /api/v1/core/audit-logs` (`from`, `to` bắt buộc, trần 366 ngày; `actor` khớp một phần, `actionCode` khớp đúng; chỉ sắp theo `occurredAt`) và
  `GET /api/v1/core/audit-logs/{id}`, quyền `core.audit.read`, tự lọc `tenant_id` (luật B12). Mã lỗi trường dùng chung `CORE.VALIDATION.DATE_RANGE_INVALID`,
  `CORE.VALIDATION.DATE_RANGE_TOO_LONG` (`messageParams.MaxDays`); `CORE.AUDIT_LOG.NOT_FOUND`. `GET /api/v1/core/auth/tenants` — **ẩn danh** (mục mới của allowlist S4), trả `code`, `name`,
  `isSystem` của mọi đơn vị đang hoạt động kể cả đơn vị hệ thống. Mục menu `quan-tri-nhat-ky-hoat-dong` (icon `history`, khoá `core.audit.read`) ở nguồn seed chung — **đơn vị có sẵn phải
  chạy `core seed-tenant-defaults` mới nhận mục**. Nhật ký mới: `core.user.login` (đăng nhập thành công, người làm là chính tài khoản), `core.user.logout`, `core.user.session_revoke`,
  `core.user.permission_bypass_renounce`; `core.user.update` mang thêm `phone_number` và `before_value`, `after_value` của đúng các cột đã đổi.
- Sửa: `POST /auth/logout` xoay security stamp của chính người gọi (mọi phiên của tài khoản, kể cả bản sao cookie, trả 401 ở request kế tiếp); cookie của trình duyệt đang gọi luôn bị xoá, kể cả khi
  phép xoay hỏng; thêm mã lỗi `CORE.CONCURRENCY.CONFLICT`. Phép xoay thử lại một lần khi xung đột, nằm trong `IIdentityService.RevokeSessionsAsync`. `core.user.update` không còn sinh cho tài khoản
  đã xoá mềm (lượt lưu đặt email về null của lệnh xoá không sinh thêm dòng sửa).
- ⚠️ Phá vỡ: `IIdentityService` thêm `RevokeSessionsAsync`; `IAuditTrail` thêm `RecordAndSaveAsync` (ghi và lưu ngay, chỉ cho handler `INoTransaction`); `LoginCommandHandler` nhận thêm `IAuditTrail`
  — đăng nhập thành công giờ ghi một dòng nhật ký, lưu hỏng thì đăng nhập hỏng. Một đăng xuất giờ là một lệnh ghi vào `core.app_user` (đổi `concurrency_stamp`, `updated_at`): một form sửa
  người dùng đang mở nhận 409 ở lần Lưu kế tiếp.
  Dự án phải làm gì: hiện thực `IIdentityService`, `IAuditTrail` của riêng dự án (nếu có) thêm các thành viên mới; chạy `core seed-tenant-defaults` để đơn vị có sẵn nhận mục menu mới; FE đăng xuất
  coi 409 như mọi ca khác (dọn trạng thái cục bộ) và tải lại danh sách sau `revoke-sessions`; bỏ `tenantCode` nhúng lúc build ở màn đăng nhập theo phần FE của ADR-0162.

### Tài khoản vận hành làm việc trong một đơn vị (ADR-0159 lô BE 3) — 2026-11-18, chưa phát hành

Phần BE; FE (dải *Đang làm việc trong đơn vị … — Thoát*, hành động ở màn Đơn vị) chưa vào. Build Release sạch, test viết nhưng **chưa chạy**.

- Thêm: `POST /api/v1/core/system/tenants/{id}/enter`, `POST …/leave` (mức `[RequireSystemOperator]`, controller `TenantWorkController`) — cấp lại cookie phiên với claim
  `core.working_tenant_id`; `enter` đơn vị không có hoặc là đơn vị hệ thống ⇒ 404 `CORE.TENANT.NOT_FOUND`, đơn vị đang ngưng ⇒ 422 `CORE.TENANT.INACTIVE`; mỗi lần ghi hai dòng nhật ký
  `core.tenant.enter` / `core.tenant.leave`. `IOperatorWorkSession` (Application) + `OperatorWorkClaims` (Core.Web): một chỗ đọc claim, chỉ có nghĩa khi phiên mang cờ vận hành (luật M18).
  `HttpContextTenantContext` trả đơn vị đang làm việc cho phiên đó; endpoint gác `[HomeTenantOnly]` (đường tra chính người gọi — `/auth/*`, hồ sơ, thông báo, chế độ xem — và khu Đơn vị)
  luôn nhận đơn vị gốc. `PermissionChecker`: tài khoản vận hành đang làm việc có toàn danh mục, kể cả `core.tenant.manage`. `UserPrivilegeGuard`: người gọi là tài khoản vận hành đang
  làm việc thì các vế "đích mang cờ bypass" của luật 4–6 không chặn, và được tính như người giữ vai trò hệ thống ở luật 4. `CrossTenantActorScope` lấy đơn vị gốc từ phiên: mọi dòng nhật ký
  sinh trong chế độ làm việc mang `actor_tenant_id`. `/auth/me` thêm `workingTenant` (bool; `true` ⇒ `tenantCode`, `tenantName`, `permissions` là của đơn vị đang làm việc). Đơn vị đang làm việc bị ngưng
  hoặc biến mất thì chế độ tự hết ở request kế (claim bị gỡ khỏi phiên).
- Sửa: `SessionDto` thêm `WorkingTenant` (tham số cuối, mặc định `false`); `ISessionPrincipalFactory` thêm `WithWorkingTenant`; `ITenantProvisioningService` thêm `EnterWorkingTenantAsync`,
  `LeaveWorkingTenantAsync`. Không có `Enter` mới của `IExecutionContextScope` — allowlist A12 giữ nguyên.
- ⚠️ Phá vỡ: `ISessionPrincipalFactory`, `ITenantProvisioningService` có thêm thành viên — hiện thực riêng của dự án phải thêm. Đổi mật khẩu trong chế độ làm việc cấp lại cookie từ đơn vị gốc,
  nên chế độ làm việc kết thúc.
  Dự án phải làm gì: hiện thực `ISessionPrincipalFactory`, `ITenantProvisioningService` của riêng dự án (nếu có) thêm các thành viên mới; endpoint mới của dự án đọc hồ sơ hay trạng thái của
  CHÍNH người gọi gắn `[HomeTenantOnly]` (`src/BE/Core/CoreAndSkill.Core.Web/Identity/HomeTenantOnlyAttribute.cs`), nếu không tài khoản vận hành đang làm việc sẽ không thấy dòng của chính nó;
  FE gọi lại `/auth/me` và menu sau mỗi lần `enter`, `leave`.

### Phân quyền theo màn hình × thao tác, trang quyền của vai trò, form người dùng mang vai trò (ADR-0159 lô BE 1, 2) — 2026-11-18, chưa phát hành

Phần BE; FE và lô 3 (tài khoản vận hành làm việc trong một đơn vị) chưa vào. Build Release sạch, test viết nhưng **chưa chạy**; script `0013`, `0014` mới chỉ áp thử lên một Postgres tạm.

- Thêm: danh mục quyền theo màn × thao tác — thao tác chuẩn `read`, `create`, `update`, `delete`, `export`, `import` (`StandardPermissionActions`),
  khoá mới `core.user.create`, `core.user.update`, `core.user.assign-role`, `core.role.create`, `core.role.update`, `core.role.delete`,
  `core.role.grant`, `core.audit.read`, `core.tenant.manage`; **khoá đặc quyền** (`PrivilegedPermissions`, luật S33) — `core.tenant.manage` không
  cấp được qua vai trò: bộ kiểm quyền bỏ qua nó ở nhánh vai trò và nhánh cờ `has_permission_bypass`; chỉ tài khoản vận hành có nó.
  `GET`, `PUT /api/v1/core/roles/{id}/permissions` (token là `version` của vai trò). `description` (tối đa 500 ký tự) ở `POST`, `PUT /roles`,
  `GET /roles`, `GET /roles/{id}`. `roleIds` bắt buộc ở `POST /users` và `PUT /users/{id}`, sửa hồ sơ và vai trò trong một transaction.
  `hasPermissionBypass` ở phần tử người dùng của danh sách và chi tiết. Dòng nhật ký `core.user.update` khi họ tên hoặc email đổi. Phép kiểm khởi
  động B38 (mỗi tài nguyên cấp được qua vai trò có đúng một khoá `read`), phép kiểm seed B39 (mục menu có route và có khoá thì khoá là `read` hoặc
  khoá đặc quyền). Mục menu `he-thong-don-vi` ở nguồn seed chung, gác bằng `core.tenant.manage`. Script `0013` (dịch dữ liệu cấp quyền cũ sang khoá mới),
  `0014` (gỡ bảng `menu_item_role`); script mẫu `database/scripts/modules/sample-catalog/0001__sample-catalog__seed-student-permissions.sql`
  (màn *Học sinh*, chỉ cho bản dev).
- Sửa: `Khu Đơn vị` (`/system/tenants`, trừ `enter`/`leave` chưa có) gác bằng `[RequirePermission(core.tenant.manage)]` thay `[RequireSystemOperator]`. Tài khoản
  vận hành, ngoài chế độ làm việc, có đúng `core.tenant.manage`. Lọc menu còn hai bước (bỏ bước `menu_item_role`). Vai trò hệ thống đổi được mô tả, không đổi được tên.
- ⚠️ Phá vỡ: khoá `core.user.write` (thành `core.user.create` + `core.user.update`), `core.user.role.assign` (thành `core.user.assign-role`), `core.role.write` (thành
  `core.role.create` + `core.role.update` + `core.role.delete`), `core.permission.read` (gộp vào `core.role.read`), `core.permission.write` (thành `core.role.grant`) đổi
  tên; `core.menu.read`, `core.menu.write` bỏ; ba tài nguyên `core.user.role`, `core.permission`, `core.menu` bỏ. Gỡ `PermissionsController` (`GET /permissions`,
  `GET /permissions/matrix`, `GET /permissions/matrix/by-resource`, `PUT /permissions/matrix`) và `PUT /users/{id}/roles`; `core.permission.matrix_update` vẫn là mã nhật ký.
  Bảng `core.menu_item_role` và mục menu `quan-tri-phan-quyen` bỏ. `POST /users` đòi cả `core.user.create` lẫn `core.user.assign-role`, và `roleIds` không rỗng — tài khoản
  không mang cờ phải có ít nhất một vai trò. `PUT /users/{id}` đòi `roleIds` (thiếu ⇒ 400); `UpdateUserCommand`, `UpdateRoleCommand`, `CreateRoleCommand`, `IUserAdminService.UpdateAsync`,
  `IRoleAdminService.CreateAsync`, `UpdateAsync` đổi chữ ký; `RoleSummaryDto` thêm `Description`; mã lỗi `CORE.PERMISSION.SYSTEM_ROLE_CANNOT_LOSE_WRITE` thành
  `CORE.PERMISSION.SYSTEM_ROLE_CANNOT_LOSE_GRANT`; `CORE.PERMISSION.VERSION_MISMATCH`, `CORE.PERMISSION.ROLE_NOT_FOUND` bỏ (thành `CORE.CONCURRENCY.CONFLICT`, `CORE.ROLE.NOT_FOUND`).
  Dự án phải làm gì: (1) áp `database/scripts/core/0013__core__dich-quyen-sang-man-hinh-va-thao-tac.sql` rồi `0014__core__go-bang-menu-item-role.sql` (lệnh cài và lệnh máy dev
  đã áp theo thứ tự số), rồi chạy `core seed-tenant-defaults` để mọi đơn vị nhận mục `he-thong-don-vi`; (2) đổi mọi `[RequirePermission]`, `CorePermissions.*`, `permissionGuard(…)`,
  `coQuyen(…)` dùng khoá cũ — `grep -rnE 'core\.(user\.write|user\.role\.assign|role\.write|permission\.(read|write)|menu\.(read|write))' src` — theo bảng dịch ở
  `docs/adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md`
  quyết định 3; (3) module có khoá quyền riêng khai thêm mỗi màn đúng một khoá `read` (phép kiểm khởi động B38 từ chối khởi động nếu thiếu) và gắn khoá đó cho mục menu của màn;
  (4) FE gọi `PUT /users/{id}/roles` hoặc `/permissions/matrix` chuyển sang `PUT /users/{id}` mang `roleIds` và `PUT /roles/{id}/permissions`; (5) nơi tạo người dùng (form, nhập, seed của dự án)
  luôn truyền ít nhất một vai trò — đơn vị mới không có vai trò nào cho tới khi quản trị đơn vị tạo (Core không seed vai trò); (6) dự án hạ nguồn không dùng module mẫu xoá
  script `database/scripts/modules/sample-catalog/` cùng module (`docs/quy-uoc/repo-artifact.md` §15.6); (7) test nào dùng bảng `core.menu_item_role` hoặc `MenuItemRole` thì bỏ.

### Luồng nhập tệp FE, chọn định dạng Xuất, toast ở lại (ADR-0158 lô 2) — 2026-11-17, chưa phát hành

Phần Core của luồng nhập phía FE; chưa màn Core nào khai nhập. Kiểm kiểu sạch; test viết nhưng chưa chạy. Mục này tả đích sau lô 2b
(ADR-0158 lần sửa thứ năm): mã lô 2 còn nút Nhập kéo xuống và `importAction` — đang thay bằng nút chỉ icon và `core-import-dialog`.

- Thêm: `NhapTepService` ở `src/FE/src/app/shared/services/nhap-tep.service.ts`, cấp ở `providers` của trang — màn khai
  `CauHinhLuongNhap` (`importId`, `source`, `extensions`, `reload`) qua `connect(…)` rồi chuyển sự kiện của `Toolbar` vào `xuLy(…)`.
  Bấm nút Nhập mở form dùng chung `core-import-dialog` (`shared/components/`): ô chọn tệp, nút *Tải tệp mẫu*, [Huỷ] [Nhập]; bấm
  *Nhập* thì form ở lại với nút đang xử lý tới khi việc nền xong, lỗi cả tệp hiện dưới ô chọn tệp; xong thì form đóng, lưới tải
  lại giữ trang, toast kết quả có nút *Tải dòng lỗi* khi có dòng lỗi. Khai báo trường
  `KhaiBaoTruong` và giới hạn `GioiHanNhap` ở `core/nhap-tep/`. `ToastService.giuLai(…)` — toast ở lại tới khi người dùng đóng, có
  dòng thứ hai và một nút hành động. Câu dịch nhận **khối tuỳ chọn** `[[ … ]]`: khối nào còn tham số không tới thì bỏ cả khối
  (`giaiKhoiTuyChon` ở `core/http/dich-loi.ts`). Token `--core-focus-ring-color-inverse` — vòng focus trên bề mặt đảo.
- ⚠️ Phá vỡ: `ToolbarExportAction.formats` đổi từ `readonly string[]` sang danh sách `ToolbarExportFormat` (`{ id, labelKey }`);
  từ hai định dạng nút Xuất mở menu. `ToolbarActionEvent` thêm `format` (định dạng Xuất đã chọn). Nút Nhập của `Toolbar` mặc
  định **chỉ icon** như nút Xuất; `labelKey` của `import` là nhãn truy cập và tooltip, không mang `…`. `ToastItem` thêm `sticky`,
  `details`, `action`. Trong `core/nhap-tep/`: `CauHinhNhapTep`
  bỏ — cấu hình của màn là `CauHinhLuongNhap` của `NhapTepService`; `NguonNhapTep` bỏ `preview` cùng kiểu kết quả kiểm trước;
  kết quả nhập không còn danh sách dòng lỗi.
  Dự án phải làm gì: màn nào khai `export.formats` thì đổi mỗi chuỗi thành `{ id, labelKey }`; nơi xử lý sự kiện Xuất đọc
  `format` của sự kiện thay vì tự hỏi định dạng; màn nào khai `import` thì bỏ `…` khỏi giá trị khoá dịch của nhãn, khai `display: 'label'` nếu
  muốn giữ chữ, và nối nút Nhập qua `NhapTepService` — `grep -rln "import:" src/FE/src/app --include=*.ts`; mã nào dựng `ToastItem` bằng tay thì xem ba trường
  mới (đều tuỳ chọn); mã nào dùng `CauHinhNhapTep` hay `NguonNhapTep.preview` thì chuyển sang `CauHinhLuongNhap` và bỏ bước kiểm
  trước; khoá `loi.*` của dự án mà có `[[` hay `]]` thật trong câu thì đổi chữ, vì `dichLoi` nay coi đó là khối tuỳ chọn; theme riêng của
  dự án khai thêm `--core-focus-ring-color-inverse` nếu ghi đè vòng focus.

### Khung nhập tệp BE: cột suy từ lệnh tạo, nhập ngay, tệp dòng lỗi (ADR-0158 lô 1, 1b) — 2026-11-17, chưa phát hành

Chưa controller Core nào có action nhập, chưa khoá quyền nào, chưa script database — chỉ khung, chứng minh bằng định nghĩa và
controller ở project test (`src/BE/Tests/CoreAndSkill.Core.IntegrationTests/Import/RoleImportTestKit.cs`).

- Thêm: `POST …/import/template` (tệp mẫu `.xlsx`, một dòng tiêu đề là nhãn của phần trình bày, cột kiểu `text` định dạng văn bản,
  tên `<tiền tố>-mau-nhap.xlsx`) và `POST …/import` (nhập: kiểm tiêu đề, trần dung lượng, trần dòng, phần trình bày **ngay trong
  request** — lỗi trả ngay, không việc, không tệp tạm — rồi tạo việc nền) cho tài nguyên nào khai một định nghĩa nhập; phần
  `presentation` (JSON) trong multipart của `import` và trong thân của tệp mẫu — nhãn tiêu đề, nhãn giá trị `choice`/`boolean`, khuôn
  ngày, `errorColumn` (nhãn cột lỗi); **tệp dòng lỗi** `.xlsx` (`<tiền tố>-dong-loi-<yyyyMMdd'T'HHmmss'Z'>.xlsx`, `resultFileId` của
  việc): đủ cột của tệp mẫu theo nhãn, giá trị gốc, cột cuối ghi mọi lỗi của dòng *nhãn cột: câu* nối bằng `; `, mọi ô kiểu văn bản
  (vô hiệu công thức), nhập lại chính tệp đó thì cột lỗi bị bỏ qua im lặng; `ignoredColumns` ở kết quả việc; dòng nhật ký khởi tạo
  `<khu>.<tài nguyên>.import`; `CORE.IMPORT.COLUMNS_MISMATCH` mang `MissingColumns`, `DuplicateColumns`; `ImportDefinitionCheck` —
  kiểm lúc khởi động, định nghĩa có tham số kiểu chưa đổi được mà không khai ngoại lệ thì host không chạy;
  `ITabularWriterFactory.CreateAsync` nhận thêm định dạng cột (`TabularColumnFormat`); `ImportUploadRequest`, `ImportTemplateRequest`
  ở `Core.Web.Http` để controller của tài nguyên khai hai action, mỗi action một dòng.
- ⚠️ Phá vỡ: hình dạng `IImportDefinition` đổi. Cột nhập không còn khai tay: suy từ tham số của hàm dựng công khai duy nhất của lệnh
  tạo (`CommandType`) — khoá cột là tên tham số camelCase, tham số không nhận null và không có mặc định là cột bắt buộc. Định nghĩa
  chỉ khai khoá tự nhiên (`NaturalKey(ImportRawRow)`), tra khoá đã có theo lô (`FindExistingKeysAsync`), tiền tố tên tệp
  (`FileNamePrefix`), và ngoại lệ: `ExcludedProperties`, `Lookups` (`ImportLookup`). Lớp cơ sở `ImportDefinition<TCommand>`.
  `ImportColumn`, `ImportRowAsync`, `NaturalKeyExistsAsync` bỏ; `IImportRowWriter.SaveRowAsync` bỏ (chỉ còn `DiscardTrackedChanges`).
  Không có bước kiểm trước: không `POST …/import/preview`, không `ImportPreviewResult`. **Kết quả việc chỉ còn `totalRows`,
  `succeeded`, `failedCount`, `ignoredColumns`** — không còn `failed` nhúng; tệp kết quả không còn là CSV năm cột mà là tệp dòng lỗi
  `.xlsx`. **Khoá cấu hình `Core:Import:MaxFailedRowsInResult` bỏ** (không còn gì đọc nó). Tệp mẫu là `POST`. `ITabularWriterFactory`
  thêm overload nhận `columnFormats` — bản cài riêng phải cài thêm. Cột lạ không còn là lỗi mà vào `ignoredColumns`. Hai bộ đọc
  `ITabularSource` không còn ném `TabularFormatException` khi tiêu đề lặp (`Headers` giữ tên lặp, nhập báo `COLUMNS_MISMATCH`); bộ
  đọc CSV từ chối byte không phải UTF-8 (`CORE.VALIDATION.FAILED` trên `File`) và gỡ một `'` đứng trước ký tự công thức. Đầu vào của
  việc nhập (`IJobExecutor.Input`) là JSON `ImportJobInput` — khoá tệp tạm kèm phần trình bày — không còn là khoá tệp trần.
  `StartImportCommandHandler` nhận thêm `IAuditTrail`, `ImportJobExecutor` nhận thêm `ISender`, `TimeProvider`.
  Dự án phải làm gì: `grep -rln "IImportDefinition" src --include=*.cs` — mỗi định nghĩa viết lại theo hình mới, kế thừa
  `ImportDefinition<TCommand>` đặt cạnh lệnh tạo của tài nguyên (mẫu: `RoleImportTestKit.cs`); lệnh tạo có tham số kiểu danh sách,
  `Guid` hay kiểu khác ngoài chữ, bool, ngày, số, enum thì khai nó loại trừ hay cột tra cứu; gỡ khoá `Core:Import:MaxFailedRowsInResult`
  khỏi tệp cấu hình riêng nếu có; bản cài `ITabularWriterFactory` riêng và fake trong test thêm overload; nơi gọi `ITabularReader`
  ngoài luồng nhập mà dựa vào việc tiêu đề lặp bị ném thì tự kiểm `Headers`; việc nhập đang `queued` ở database cũ mang `Input` là
  khoá trần — nhập lại sau khi nâng; màn nào đọc `result.failed` của việc nhập thì đổi sang tải tệp `resultFileId`.

### Database cho dự án hạ nguồn: seed lại đơn vị, tên role qua biến (ADR-0157) — 2026-11-17, chưa phát hành

- ⚠️ Phá vỡ: tên hai role database đọc từ biến `POSTGRES_OWNER_ROLE`, `POSTGRES_APP_ROLE`. `docker-compose.yml` bắt buộc
  hai khoá đó trong `.env`, không có giá trị mặc định; `.env` thiếu thì `docker compose` dừng, và
  `bash database/cai-dat-db-moi.sh --compose` từ chối, mã 2. Chạy tay `database/van-hanh/cap-quyen.sql` hay
  `database/van-hanh/nghiem-thu.sql` phải chạy trước, cùng phiên, `SET coreandskill.vai_chu = '<role chủ>'` và
  `SET coreandskill.vai_ung_dung = '<role ứng dụng>'`; thiếu thì tệp dừng ở câu đầu, không ghi gì. Quyết định:
  `docs/adr/0157-database-core-va-module-da-tach-du-an-ha-nguon-them-module-theo-mot-muc-runbook-may-dev-mot-lenh-vao.md`.
  Dự án phải làm gì: bản cài Compose có sẵn — chép hai dòng `POSTGRES_OWNER_ROLE`, `POSTGRES_APP_ROLE` từ `.env.example`
  vào `.env`, **giữ đúng tên role đang có** (bản cài trước mục này là `coreandskill_owner`, `coreandskill_app`): đổi biến
  không đổi tên role thật. Chạy hai tệp trên bằng tay thì thêm hai câu `SET` — runbook §3.6. Dự án mới chọn tên riêng
  lúc dựng — `docs/quy-uoc/repo-artifact.md` §15.6.
- Thêm: lệnh `core seed-tenant-defaults` — ghi phần seed còn thiếu (vai trò, ánh xạ quyền của vai trò vừa tạo, mục menu)
  cho mọi đơn vị đã có, kể cả đơn vị hệ thống và đơn vị đang ngưng; `--dry-run` xem trước. Dùng sau khi lắp module vào
  bản cài đã có đơn vị: áp script của module, cấp quyền, rồi chạy lệnh — `docs/database/script-runbook.md` §9.
- Thêm: lệnh máy dev tìm project host theo luật *thư mục duy nhất dưới `src/BE/` có `appsettings.Development.json`*
  (`scripts/dev/ham-chung-dev.sh`); dự án đổi tên host không phải sửa lệnh máy dev. `Dockerfile` của host, khối `build`
  của `docker-compose.yml` và dòng lệnh bootstrap mà `database/cai-dat-db-moi.sh` in ra vẫn mang tên `CoreAndSkill.Api`.

### Chỉ giữ script dựng database Core (ADR-0156) — 2026-11-17, chưa phát hành

- ⚠️ Phá vỡ: repo Core gỡ mọi tệp bù dữ liệu dưới `database/bu-du-lieu/` — thêm mục *Đơn vị* cho đơn vị hệ thống
  cũ, đổi icon menu Core sang tên Tabler rồi sang tên ổn định, hai tệp đảo. Database Core cài mới mang sẵn tên
  ổn định, không cần tệp nào. Quyết định: `docs/adr/0156-repo-core-chi-giu-script-dung-database-core-go-tep-bu-du-lieu-database-tu-seed-cu-dung-lai.md`.
  Dự án phải làm gì: database bootstrap từ bản Core đã push trước mục này mang tên icon PrimeIcons (`pi-home`…)
  hay Tabler ở mục menu Core — FE không vẽ icon cho các tên đó —, và có thể thiếu mục `he-thong-don-vi` của
  đơn vị hệ thống. Kiểm bằng câu ở `docs/database/script-runbook.md` §11, đoạn *Database bootstrap từ seed cũ*.
  Có dòng thì dựng lại database: máy dev — `dropdb` rồi `bash scripts/dev/ap-db-dev.sh` (runbook §6, đoạn
  *Dựng lại từ đầu khi lỡ tay*); bản cài khác — lệnh cài ở runbook §3.3, hoặc tự viết tệp bù theo runbook §11
  từ hai bảng đổi tên ở hai mục icon menu dưới. Core không cấp tệp cho đường đó.

### Đợt đổi giao diện iOS đơn giản (ADR-0143…0150) — 2026-11-16, chưa phát hành

Nguồn hình thức đổi từ Fiori sang token + CDK (`docs/adr/0143-…`). Mục nào dưới đây nói khác mục cũ cùng chủ đề
(icon SAP-icons, Plus Jakarta Sans, `Popover.responsive`, `Pagination`) thì mục này thắng. Lệnh `grep` chạy trong `src/FE`.

- Thêm (2026-11-17): `div[coreDescription]` nhận input `multiline` (mặc định `false`) — giữ chỗ xuống dòng có sẵn trong chữ của
  giá trị (`white-space: pre-line`), phản ánh ra `data-multiline`; harness có `isMultiline()` (`docs/Design/Components/Descriptions.md`).
  Không đổi gì khi không khai. Dự án đang tự bọc thẻ có `white-space` quanh giá trị của một mục thì gỡ thẻ đó, khai `multiline`.
- ⚠️ Phá vỡ (2026-11-17, người dùng chốt): hai đổi hành vi của `Toolbar` và `DataGrid`. (1) Chế độ chọn **chỉ vẽ `export` (*Xuất N*) khi
  `export.bySelection` bật** (`ToolbarExportAction`, kiểu mới ở `toolbar.types.ts`, mặc định `false`) — trước đây luôn vẽ khi có chế độ chọn;
  `DataGrid` dựng cột chọn khi `toolbarConfig.bulk` có mục hiện **hoặc** `export` hiện kèm `bySelection: true` (`coCotChon` ở
  `data-grid-columns.ts`). *Xuất N* vô hiệu khi chọn theo khoá vượt `bulkLimit` (lý do khoá dịch mới `chung.thanhCongCu.xuatVuotTran`,
  mang `{{tran}}`); ở `allResults` không áp trần. (2) Hộp xác nhận hàng loạt dùng hộp chung `DialogService.confirm`
  (`shared/components/dialog-host/`) thay cho `CoreDialog`: mức hộp suy từ `variant` — `danger` → `danger`; `neutral` có `confirmKey` →
  **`warning`** (trước đây hộp `default`); `ToolbarBulkAction.confirmMessageKey?` (mới) là dòng mô tả hậu quả, nhận `{{n}}` như
  `confirmKey`; `confirmKey` vẫn bắt buộc với `danger`, tuỳ chọn với `neutral` (không có thì gửi ngay).
  Dự án phải làm gì: `grep -rn "export:" src/app/modules` — màn nào trông vào *Xuất N* ở chế độ chọn thì khai `export: { …, bySelection: true }`
  (chỉ khi máy chủ nhận phạm vi theo khoá cho Xuất); màn chỉ có `export` mà không khai `bulk` sẽ không còn cột chọn. Hành động `neutral` có
  `confirmKey` cần mô tả hậu quả thì thêm `confirmMessageKey`; ca kiểm tìm hộp xác nhận của `Toolbar` theo `DialogHarness` vẫn dùng được
  (hộp chung cũng khớp bộ chọn của nó), nhưng mức `warning` của hành động `neutral` có `confirmKey` là mới.
- ⚠️ Phá vỡ (2026-11-17, người dùng chốt sau khi tự kiểm màn Người dùng): nút **Xuất** của `Toolbar` hiện **chỉ icon** `download`
  (kiểu `ghost`, `aria-label` và `coreTooltip` cùng chữ nhãn) thay cho nút chữ; cấu hình được bằng `export.display` và
  `import.display` (`ToolbarSecondaryAction`, kiểu mới ở `toolbar.types.ts`): `'icon'` hay `'label'`, mặc định `export` `'icon'`,
  `import` `'label'`; chế độ chọn vẫn là nút chữ *Xuất N*; ≤ 980px vẫn gộp vào menu `…`. Nút chính của ba màn danh sách đọc
  **"Thêm mới"** (không `…`) — giá trị khoá `nguoiDung.hanhDong.them`, `vaiTro.hanhDong.them`, `donVi.hanhDong.tao` đổi, ngoại lệ
  có tên của bảng dịch hàng 42. `Toolbar` hai màn Người dùng, Vai trò **không còn chip "Đơn vị: …"** (`core-chip-khoa`, `chipKhoa`
  không còn ở hai màn; component và khoá `chung.loc.donViHienHanh`, `chung.loc.lyDoDonVi` giữ cho chip chỉ đọc của dự án hạ nguồn).
  Dự án phải làm gì: `grep -rn "data-action=\"xuat\"\|getByText.*Xuất\|Thêm người dùng\|Thêm vai trò\|Tạo đơn vị\|core-chip-khoa" src/app/modules e2e` —
  ca kiểm tìm nút Xuất theo chữ thấy được đổi sang tên truy cập (`getByRole('button', { name: 'Xuất' })`) hay khai
  `export: { …, display: 'label' }` để giữ nút chữ; ca tìm nút chính theo chữ "Thêm …"/"Tạo …" đổi theo nhãn mới; ca đếm chip đơn vị bỏ.
- Thêm: thương hiệu nổi bật ở thanh trên cùng (2026-11-17): component `core-brand` (`CoreBrand`, `shared/components/app-shell/`) — ô logo vuông bo
  góc nền màu nhấn mang chữ viết tắt, tên sản phẩm đậm, tên đơn vị nhỏ bên dưới; dải điều hướng ở dạng dải icon thì chỉ còn ô logo.
  `CoreBranding.logoUrl` (tuỳ chọn, `provideCoreBranding({ name, shortName, logoUrl })`) là ảnh logo SVG hay PNG thay ô chữ; không khai thì ô mang
  `shortName`. Token tầng component mới `--core-app-shell-brand-mark-size`, `-radius`, `-bg`, `-text` (mặc định ở `_token.scss`). Không phá vỡ: lớp
  `.thuong-hieu__ten`, `.thuong-hieu__don-vi` ở `platform/shell` gỡ — nơi dùng tự dựng thương hiệu trong khe `[coreTopbarStart]` không bị ảnh hưởng.
- ⚠️ Phá vỡ: hộp **Cài đặt bảng** của `Toolbar` dùng **ô tick** (`core-checkbox[data-column]`), không còn công tắc (`core-switch[data-column]`); thanh chân ma trận phân quyền đổi thứ tự thành [Huỷ thay đổi][Lưu ma trận]; hai trang lỗi (`khong-co-quyen`, `khong-tim-thay`) bỏ `core-page-header` — `core-empty-state` mang `headingLevel` 1 là `<h1>` duy nhất (2026-11-17, kiểm HIG-web).
  Dự án phải làm gì: `grep -rn "core-switch\[data-column\]\|role=\"switch\"" src/app/modules e2e` — ca kiểm đọc công tắc trong hộp Cài đặt bảng đổi sang `core-checkbox[data-column] input[type="checkbox"]` (`toBeChecked`, không `aria-checked`); ca đo thứ tự nút thanh chân ma trận và ca đo `<h2>` của trang lỗi đổi theo.
- Sửa (2026-11-17, kiểm HIG-web, nhóm bố cục · dữ liệu · điều hướng): hàng giữ chỗ lần tải đầu của `DataGrid` hiện sau trễ `deferredLoading()` 1000ms (LW14; trước đó thân trống, tải nhanh không nháy) — ca đo hàng giữ chỗ chờ qua trễ trước khi đo (`choHangGiuCho` ở `data-grid-host.testing.ts`); `Toolbar` là vùng chứa tên `core-toolbar`, `ViewManager` trong thanh hẹp ≤ 520px chỉ còn mũi tên, vùng chế độ xem co trước ô tìm, ô tìm không dưới sàn `--core-toolbar-search-min-width`; `Pagination` nút số trang đọc `--core-size-control-md` (32px) và ô *Tới trang* có bề rộng riêng `--core-pagination-jump-width`; vùng nội dung có đệm dưới `--core-space-section-md` (host hộp thoại của màn danh sách `display: contents`); màn danh sách Vai trò, Đơn vị đưa focus vào ô tìm lúc mở như Người dùng — hàm chung `focusKhiMoDanhSach` (`shared/components/list-view/list-view-focus.ts`); `AuthCard` khu lỗi cách hai phía bằng `--core-auth-card-form-gap`; mục menu `…` của `Toolbar` không còn chú giải gợi ý; nút sắp xếp tiêu đề cột cao tối thiểu `--core-size-control-sm`; mở dải điều hướng phủ thì focus mục đang chọn. Hai token `--core-toolbar-search-min-width`, `--core-pagination-jump-width` chờ hàng ở `DESIGN.md` §12.4.
- ⚠️ Phá vỡ: **token** đổi tên hay gỡ theo bảng `docs/Design/DESIGN.md` §12.5; phông **Inter** thay Plus Jakarta Sans.
  Bí danh tên cũ (tệp `_bi-danh-tam.scss`) đã gỡ hết: nơi dùng phải đọc tên token mới. Tệp
  `src/styles/sinh-*.css` do `node scripts/sinh-token.mjs` sinh từ DESIGN.md §12 (`--kiem` để chỉ so, không ghi).
  Dự án phải làm gì: `grep -rnE -- "--core-[a-z0-9-]+" src/app/modules --include=*.scss --include=*.css -o | sort -u`
  rồi đối chiếu từng tên với §12.5, đổi sang tên mới; không dựa vào bí danh tạm. CSS tự khai `font-family: 'Plus Jakarta Sans'`
  đổi sang `var(--core-font-family-sans)`.
- ⚠️ Phá vỡ: vòng icon của hộp thoại (`core-dialog-layout` có `tone`) là một `span.core-dialog__icon[data-tone]` **bọc ngoài**
  `core-icon` (trước: lớp và `data-tone` gắn thẳng lên `core-icon`, nét icon vẽ 40px thay vì 20px tuỳ thứ tự nạp CSS) (2026-11-17).
  Dự án phải làm gì: `grep -rn "core-dialog__icon" src/app/modules` — selector/ca kiểm đọc `data-icon` trên `.core-dialog__icon`
  đổi sang `.core-dialog__icon core-icon`.
- Sửa: lớp nổi ở theme tối (2026-11-17): nền vùng chi tiết và vòng `ask` của hộp thoại đọc `--core-color-bg-subtle-raised`; nền rê
  của mục menu đọc `--core-color-bg-surface-raised-hover`; `Skeleton` trong `.cdk-overlay-container` đọc `--core-color-bg-placeholder-raised`.
  Popover không có phần tử focus được giữ Tab trong panel; vòng focus của panel vẽ bằng `outline` (bóng còn hai lớp); lời chú vừa
  mở bằng focus không đóng vì cuộn do chính lần focus gây ra, và chỉ một lời chú hiện một lúc; Escape ở nút mở đóng được menu không có mục
  focus được; khe `EmptyState` giữa khối chữ và hành động là `--core-space-gap-xs`.
- Sửa: nhóm control nhập liệu sau kiểm HIG-web (2026-11-17). Dấu tick, gạch hỗn hợp của `core-checkbox` và ô chọn hàng của
  `core-data-grid` vẽ lại (nét `calc(1px * var(--core-size-icon-stroke))`, trước đó độ dày về 0). Control **trong lớp nổi**
  (con của `.cdk-overlay-container`) đọc bậc `-raised` ở theme tối: nút `secondary`, `ghost` rê, nút bật, ô `FormField`/`DatePicker`,
  `Combobox` và `Search` đứng riêng, ô ngày trong panel lịch, hàng bảng của `core-value-help`. Hình **chỉ đọc chung** (nền trong suốt,
  viền nét đứt): ô `FormField`, `DatePicker`, `Combobox` đứng riêng, `core-checkbox`, `core-switch` (núm `icon-subtle`, vòng focus vẫn hiện).
  Nhãn trường một màu `--core-color-text-label` (`FormField`, nhãn trên của `Switch`, legend `Checkbox`/`RadioGroup`, nhãn hiện của
  `Segmented`, `Search`). `Combobox` cao đúng 32/28 và danh sách rộng ít nhất bằng khung; `DatePicker` `sm` cao đúng 28, một chỉ báo focus
  một lúc, không nút lịch và không mở lịch khi `readonly` của chính nó **hay của `core-form-field` bao quanh**; `Segmented` các đoạn chữ
  cùng bề rộng; nút `ghost` rê đổi chữ lên `text-default`; nút xoá của `Search` đổi nền khi rê; `core-checkbox-group` đứng ngay sau một
  `core-checkbox` thụt vào (nhóm con của "Chọn tất cả"); `core-value-help` chọn nhiều cao bằng chọn một, hàng giá trị hiện tại nền
  `bg-selected`, danh mục trống không kèm gợi ý "thử tìm". Không đổi API công khai (không input, output, token tầng component mới).
- ⚠️ Phá vỡ: khung đăng nhập `core-auth-page` thành **một thẻ căn giữa** (2026-11-16): bỏ panel thương hiệu và điểm ngắt hai cột;
  tên sản phẩm nằm phía trên thẻ, `[coreAuthBrand]` thành dòng chữ dưới tên. Token gỡ: `--core-auth-page-brand-bg`,
  `-brand-text`, `-brand-padding`, `-brand-line-font`, `-brand-line-text`, `-brand-line-gap`, `-brand-width`; thêm
  `--core-auth-page-brand-name-text`. Lớp CSS `auth-page__panel`, `auth-page__dong-thuong-hieu`, `auth-page__cot` gỡ. Khu lỗi của
  `core-auth-card` cao một dòng (chữ "Lỗi" chỉ cho trình đọc màn hình).
  Dự án phải làm gì: `grep -rnE "auth-page-brand|auth-page__(panel|cot|dong-thuong-hieu)|coreAuthBrand" src/app/modules src/app/platform`
  rồi bỏ token và lớp đã gỡ; nội dung chiếu vào `[coreAuthBrand]` chỉ còn là chữ ngắn (không control).

- ⚠️ Phá vỡ: **`core-icon`** vẽ icon Lucide (nét `currentColor`, không tô); `CoreIconData` đổi `path`/`viewBox`/`ltr`
  thành `lucide`/`paths`/`fills`. Gỡ tên `donut-chart` và hai tên bộ phụ `SAP-icons-TNT/github`, `SAP-icons-TNT/robot`
  (Lucide không có hình); mọi tên còn lại giữ nguyên. Bảng tên: `docs/Design/Icons.md` §5.2, bộ sinh `node scripts/sinh-icon.mjs`
  (`--kiem` chỉ so tên).
  Dự án phải làm gì: `grep -rnE "donut-chart|SAP-icons-TNT|CoreIconData|CORE_ICONS" src/app/modules` và seed menu của module
  — tên đã gỡ đổi sang tên có trong bảng §5.2; nơi tự đọc `CoreIconData` đổi sang trường mới.

- ⚠️ Phá vỡ: **`coreButton`** `size` chỉ còn `sm` | `md`; gỡ `lg`.
  Dự án phải làm gì: `grep -rn 'size="lg"' src/app/modules` — đổi sang `md`; `ng build` báo giá trị gõ trong template.

- ⚠️ Phá vỡ: **form** — `core-form-field` bỏ cách đặt nhãn bên trái ở khung rộng (nhãn luôn trên ô) và gỡ `errorId`
  (dùng `messageId`). `CoreComboboxTexts` thêm hai trường bắt buộc `minChars`, `more`; input `texts` của `core-combobox`
  vẫn nhận `Partial`. `core-segmented` thêm input `loading` và output `selected`; `core-combobox` thêm input `error`,
  `minChars`; nhiều lựa chọn gói trong một hàng, phần không vừa thành chip "+N". Spec: `docs/Design/Components/FormField.md`,
  `Combobox.md`, `Segmented.md`.
  Dự án phải làm gì: `grep -rnE "errorId|CoreComboboxTexts" src/app/modules` — `errorId` đổi `messageId`; đối tượng
  `CoreComboboxTexts` dựng đủ thêm `minChars`, `more`; bố cục chờ nhãn bên trái thì bỏ.

- ⚠️ Phá vỡ: **lớp nổi và phản hồi** — `core-popover` gỡ input `responsive`, `closeLabel` (không còn hộp toàn màn dưới
  600px); `core-toast` gỡ `datViTri` và token `--toast-*`; thư mục trùng `shared/components/toast/` gỡ, chỉ còn
  `toast-host/`; hộp thoại: chân hộp hỏi xếp `[Huỷ][Xác nhận]` (xác nhận ngoài cùng phải), `danger` nền đặc; hộp thông báo
  `[Đóng]` rồi nút hành động đầu của `actions` ngoài cùng phải; `provideMoDanLopNoiNeo` gỡ khỏi `app.config.ts`. `coreTooltip` chậm hiện mặc định **350 ms** (cũ 300) theo `--core-motion-delay-tooltip`.
  Dự án phải làm gì: `grep -rnE "provideMoDanLopNoiNeo|responsive|closeLabel|datViTri|--toast-|components/toast/" src/app`
  — dự án tự giữ `app.config.ts`: gỡ dòng và import `provideMoDanLopNoiNeo`; import `shared/components/toast/` đổi sang
  `toast-host/`; test, e2e chọn nút hộp thoại theo vị trí thì đổi theo thứ tự mới.

- ⚠️ Phá vỡ: **`core-card`** — `headingLevel` kiểu `2 | 3 | 4`; năm input chữ `viewAllLabel`, `countLabel`, `loadingText`,
  `emptyText`, `errorText` thành `string | null`, mặc định `null` đọc khoá `chung.card.*` (`core-stat`: `chung.stat.*`);
  token `--core-card-stat-*`. Spec: `docs/Design/Components/Card.md`.
  Dự án phải làm gì: `grep -rnE "headingLevel|viewAllLabel|countLabel|loadingText|emptyText|errorText" src/app/modules` —
  `headingLevel` ngoài `2 | 3 | 4` đổi; dự án giữ bản dịch riêng thêm khoá `chung.card.*`, `chung.stat.*` (xem `public/i18n/vi.json`).

- ⚠️ Phá vỡ: **khung ứng dụng** — `CoreShellState` thêm `autoNarrow`, `tamRail`, `rail`, `railVoi()` (khung 600–1100px tự về
  dải icon, không ghi `collapsed`) và gỡ `pageHeader`; `core-page-header` gỡ `placement` (thanh đầu không mang tiêu đề
  trang), `headingLevel` kiểu `1 | 2`, `description` mặc định `null`, `breadcrumb` mặc định `[]`, chữ đường dẫn đọc khoá
  `chung.duongDan.*`; lớp `CorePageHeader`, `CoreBreadcrumb`, `CoreBreadcrumbItem`. Spec: `AppShell.md`, `PageHeader.md`.
  Dự án phải làm gì: `grep -rnE "placement=|pageHeader|headingLevel" src/app/modules` — bỏ `placement`; nơi đọc
  `CoreShellState.pageHeader` bỏ; màn đặt tiêu đề cấp 3 trở xuống đổi `headingLevel`.

- ⚠️ Phá vỡ: **bộ lọc, tìm kiếm, chế độ xem** — `core-filter` `title` mặc định `null` (đọc khoá `chung.loc.*`); chip
  "+N" mở popover liệt kê chip còn lại; gỡ `open?()` và kiểu `CoreFilterChipsTarget`. `core-search` `placeholder` mặc định
  `null` (khoá `chung.timKiem.goiY`). `core-view-manager`: input `labels` → `texts`, `CoreViewManagerLabels` →
  `CoreViewManagerTexts`, `CORE_VIEW_MANAGER_LABELS` → `CORE_VIEW_MANAGER_KEYS`, chỗ giữ tên `{name}` → `{{ten}}`.
  Dự án phải làm gì: `grep -rnE "CoreFilterChipsTarget|CORE_VIEW_MANAGER_LABELS|CoreViewManagerLabels|\[labels\]|\{name\}" src/app/modules`
  — đổi theo bảng trên, mọi chuỗi chế độ xem chứa `{name}` đổi `{{ten}}`; `ng build` báo tên kiểu, input.

- ⚠️ Phá vỡ: **`core-view-manager`** bỏ câu đếm bản ghi cạnh nút (2026-11-16): gỡ input `count` và `itemLabel`, trường
  `itemNoun` của `CoreViewManagerTexts` (và khoá `itemNoun` của `CORE_VIEW_MANAGER_KEYS`), khoá dịch `chung.cheDoXem.banGhi`,
  lớp CSS `core-view-manager__count`. Số bản ghi chỉ còn ở dòng *a–b / N* của `core-pagination`. Spec:
  `docs/Design/Components/ViewManager.md`.
  Dự án phải làm gì: `grep -rnE "core-view-manager[^>]*(\[count\]|itemLabel)|itemNoun|cheDoXem\.banGhi|core-view-manager__count" src/app/modules`
  — bỏ `[count]`, `itemLabel` khỏi thẻ `<core-view-manager>`, bỏ `itemNoun` khỏi đối tượng `texts` và khoá `banGhi` khỏi tệp
  dịch riêng, bỏ selector `core-view-manager__count`; `ng build` báo input đã gỡ.

- ⚠️ Phá vỡ: **tên pipe của `shared/pipes/format/`** đổi từ `app<Tên>` sang `core<Tên>` (2026-11-16): `appDate` → `coreDate`,
  `appText` → `coreText`, `appNumber` → `coreNumber`, `appMoney` → `coreMoney`, `appPercent` → `corePercent`,
  `appCompact` → `coreCompact`, `appUnit` → `coreUnit`, `appFileSize` → `coreFileSize`, `appDuration` → `coreDuration`,
  `appTime` → `coreTime`, `appDateRange` → `coreDateRange`, `appTimeRange` → `coreTimeRange`, `appRelative` → `coreRelative`,
  `appList` → `coreList`. Lớp `Display<Tên>Pipe`, hàm `display<Tên>`, `FORMAT_PIPES`, `provideFormat` giữ nguyên. Quyết định:
  dòng *Tên pipe dùng chung theo tiền tố thư mục* ở `docs/adr/nhat-ky-quyet-dinh.md`; quy ước: `docs/quy-uoc/fe-ui-conventions.md` §1.5.
  Dự án phải làm gì: `grep -rnE "\bapp(Date|Text|Number|Money|Percent|Compact|Unit|FileSize|Duration|Time|DateRange|TimeRange|Relative|List)\b" src/app`
  — đổi `app` thành `core` ở mọi template, chuỗi mẫu trong `*.ts` và spec; `ng build` báo lỗi "pipe not found" cho tên cũ,
  không hỏng im lặng. Pipe dự án tự viết giữ tiền tố `app`.

- Sửa: nhãn nút, mục menu mở hộp **nhập hay chọn** kết thúc bằng `…` (U+2026) ngay trong khoá dịch của Core — `nguoiDung.hanhDong.*`,
  `vaiTro.*`, `donVi.*` ở `public/i18n/vi.json`; hộp xác nhận (Xoá, Khoá, Ngưng) giữ nhãn trần. `coreIconButton` mà thiếu
  `coreTooltip`, `core-segmented` `iconOnly` mà option thiếu `icon` — bản dev `console.warn`. Dòng lỗi của hộp xác nhận
  (`DialogService.confirm`, `core-dialog-confirm`) là một dòng chữ kèm icon, không còn dải `core-alert`.

- ⚠️ Phá vỡ: **trình bày dữ liệu** — `core-badge` `tone` mặc định `neutral`; `core-empty-state` gỡ `illustration`,
  `illustrationSize`, hàm `coTheoBeRong`, tệp `hinh-minh-hoa.ts` (khối chữ căn giữa, không hình); `core-object-page` input
  `texts` thay `navLabel`, `collapseLabel`, `expandLabel`, `pinLabel` (khoá `chung.trangDoiTuong.*`); `core-action-bar`
  gỡ input `labels` và kiểu `CoreMessageLabels` (khoá `chung.thanhThaoTac.*`); `core-timeline` thêm input `dateTime`
  (tuỳ chọn, ISO — vẽ `<time datetime>`); `core-skeleton` gỡ `data-core-loop` (đứng yên khi giảm chuyển động);
  `core-busy-indicator` một vòng quay thay ba chấm.
  Dự án phải làm gì: `grep -rnE "illustration|coTheoBeRong|navLabel|collapseLabel|expandLabel|pinLabel|CoreMessageLabels|<core-badge" src/app/modules`
  — gỡ thuộc tính, hàm đã bỏ; `<core-badge>` không truyền `tone` mà cần màu khác thì truyền rõ (mặc định cũ: chưa xác minh).

- Thêm: `core-data-grid`, `core-toolbar`, `core-pagination` (`shared/components/{data-grid,toolbar,pagination}/`, ADR-0145,
  0149, 0150) — lưới phân trang số phía máy chủ, đổi cỡ cột bằng tay cầm ở tiêu đề; harness cùng thư mục. `core-pagination`
  này là component **mới**, không phải bản đã gỡ ở mục trước. `table` và `data-table` cũ còn, bị thay, **chưa gỡ**
  (ADR-0149) — màn của dự án chuyển dần, chưa bắt buộc. Harness `*.harness.ts` có thêm cho Radio, Switch, Combobox,
  Tabs, Progress, Card, Tag, Avatar, Descriptions, Timeline, PageHeader, ObjectPage, ActionBar; `core-tabs` thêm
  `busy`, `core-progress` thêm `max`, tooltip thêm chế độ ủy quyền `coreTooltipDelegate`.

- ⚠️ Phá vỡ: lỗi do tầng `core/` FE tự hiện đi **hộp thông báo lỗi** (Fiori `MessageBox.error`), không còn
  toast; cờ `BO_QUA_TOAST_LOI` đổi tên thành `MAN_TU_HIEN_LOI`, cùng nghĩa — màn tự hiện lỗi của request đó, không
  tắt được lớp lỗi xuyên suốt. `core/` hiện lỗi qua cổng `BEN_HIEN_LOI` (`core/hien-loi/ben-hien-loi.ts`), không có
  bản mặc định; `app.config.ts` cấp `HienLoiBangHopService`. `ToastService` chỉ còn `thanhCong()`, `thongTin()` —
  `loi()`, `canhBao()` và kiểu `ToastHanhDong` gỡ; thông báo nổi theo Fiori `MessageToast`. `DialogService.notify()`
  nhận `actions` và trả `Observable<string>` — id của nút đã bấm, hay `'close'`. Quyết định:
  `docs/adr/0142-loi-tu-tang-core-fe-hien-bang-hop-thong-bao-khong-bang-toast-co-bo-qua-toast-loi-doi-ten-man-tu-hien-loi.md`;
  luật F41, F43 ở `docs/RULES-FE.md`; API: `docs/quy-uoc/fe-api-client.md` §2.2, `docs/Design/Components/Dialog.md`.
  Dự án phải làm gì:
  1. Chạy trong `src/FE` `grep -rnE "BO_QUA_TOAST_LOI|\.loi\(|\.canhBao\(|ToastHanhDong" src/app/modules` — đổi cờ
     sang `MAN_TU_HIEN_LOI`; lỗi, cảnh báo mà màn tự báo đổi sang `DialogService.notify({ tone: 'danger' })`,
     `tone: 'warning'`, hay `core-alert` trong trang. `ng build` báo mọi tên đã gỡ.
  2. Dự án tự giữ `app.config.ts`: thêm `{ provide: BEN_HIEN_LOI, useExisting: HienLoiBangHopService }` như
     `src/FE/src/app/app.config.ts` của Core. Thiếu dòng đó thì request lỗi đầu tiên ném `NullInjectorError` ở
     interceptor.

- ⚠️ Phá vỡ: danh sách theo Responsive Table của Fiori — **tải thêm**, không phân trang số, không chọn số dòng.
  `core-table` gỡ input `page`, `pageSize`, `pageSizeOptions`, `rowActionsReveal` và output `pageChange`; thêm
  `growingThreshold` (mặc định 20), `loadingMore`, `hasMore`, `rowActionCount` (`1 | 2`) và output `loadMore`.
  `TableColumnDef` gỡ `wrap`, `maxWidth`, `sticky`; thêm `popinBelow` — cột phụ dồn xuống dòng con khi bảng hẹp.
  Ô và tiêu đề cột tự xuống dòng; sắp xếp mở bằng menu ở tiêu đề cột; thao tác trên hàng luôn hiện.
  `ListStateStore` gỡ `setPage`, thêm `loadMore()`, `canLoadMore()`, tuỳ chọn `connect(load, { rowKey })`;
  `ListQueryChange` gỡ `pageSize`. URL không mang `page`, `pageSize` nữa — URL cũ có hai khoá đó thì store gỡ;
  Back hay tải lại trang về lô đầu. Hợp đồng BE không đổi (`page`, `pageSize` trên dây). `pageSize` trong tài
  liệu chế độ xem đã lưu bị bỏ qua. Luật: `docs/quy-uoc/fe-architecture.md` §2.8 luật 2, 3, 5, 9; API:
  `docs/Design/Components/Table.md`; quyết định: `docs/adr/0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md`
  quyết định 40.
  Dự án phải làm gì: chạy trong `src/FE`
  `grep -rnE "setPage|pageSizeOptions|pageChange|rowActionsReveal|\[page\]|\[pageSize\]|wrap:|maxWidth:|sticky:" src/app/modules`
  — bảng nối `[hasMore]="list.canLoadMore()"`, `[loadingMore]`, `(loadMore)="list.loadMore()"` theo màn
  `platform/quan-tri/nguoi-dung/pages/danh-sach/`; cột phụ khai `popinBelow`; khoá dòng khác `id` thì truyền
  `connect(load, { rowKey })` cùng giá trị với `rowKey` của bảng. `ng build` báo input, output, khoá kiểu đã gỡ.

- ⚠️ Phá vỡ: gỡ `Drawer` và `Pagination` — `core-drawer`, `DrawerService`, `DrawerComponent.requestClose()`,
  `canCloseKhiDaDoi` (`shared/components/drawer/`) và `core-pagination` (`shared/components/pagination/`). Fiori không
  có tấm trượt cạnh: form tạo người dùng, tạo đơn vị, tạo quản trị mới về hộp thoại `Dialog` cỡ `md`, đóng khi
  còn thay đổi chưa lưu thì vẫn hỏi "Rời khỏi biểu mẫu khi chưa lưu?". Quyết định: câu 8 và quyết định 40 của
  `docs/adr/0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md`.
  Dự án phải làm gì: chạy trong `src/FE` `grep -rnE "core-drawer|DrawerService|DrawerComponent|canCloseKhiDaDoi|core-pagination" src/app/modules`
  — form ngắn đổi sang `DialogService.open()` với `<core-dialog-layout>` (`docs/Design/Components/Dialog.md`), form
  dài sang trang riêng; danh sách đổi sang tải thêm theo mục trên. `ng build` báo mọi chỗ còn dùng.

- ⚠️ Phá vỡ: `CoreCalendarLabels` thêm trường **bắt buộc** `week` — lịch hiện cột số tuần ISO 8601 như
  `sap.ui.unified.Calendar`. API: `docs/Design/Components/Calendar.md`.
  Dự án phải làm gì: chạy trong `src/FE` `grep -rn "CoreCalendarLabels" src/app/modules` — đối tượng nhãn tự dựng
  thêm `week`; `ng build` báo chỗ thiếu.

- ⚠️ Phá vỡ: tiền tố `core` cho mọi component, directive dưới `shared/` — tệp sinh từ NXT lẫn mã riêng —, tên lớp
  `Core<Tên>` không hậu tố: `*appHasPermission` thành `*coreHasPermission` (lớp `CoreHasPermission`), `appInput`
  thành `coreInput`; `platform/`, gốc app và module giữ tiền tố `app`. Quy ước: `docs/quy-uoc/fe-ui-conventions.md`
  §1.5; dòng 2026-11-11 *Tiền tố selector theo thư mục* và 2026-11-12 *Tên lớp directive mã riêng dưới `shared/`*
  ở `docs/adr/nhat-ky-quyet-dinh.md`.
  Dự án phải làm gì: chạy trong `src/FE` `grep -rnE "appHasPermission|appInput|HasPermissionDirective" src/app/modules`
  rồi đổi tên; `ng build` (`strictTemplates`) báo selector và lớp cũ.

- ⚠️ Phá vỡ: `core-menu-list` gỡ input `header` — Fiori `sap.m.Menu` không có tiêu đề; menu tài khoản có đầu riêng
  theo `ui5-user-menu`. Cùng lúc `DialogService.confirm()` nhận `DialogConfirmConfig` (`severity`: `ask`, `warning`,
  `danger`, như `core-dialog-confirm`) thay cho cấu hình có `tone` — hộp vẽ icon trạng thái theo mức như Fiori
  `MessageBox`. API: `docs/Design/Components/Menu.md`, `docs/Design/Components/Dialog.md`.
  Dự án phải làm gì: chạy trong `src/FE` `grep -rnE "\[header\]=|tone: .(default|danger)." src/app/modules` — gỡ
  `[header]` khỏi `<core-menu-list>` (tên đối tượng đưa vào `ariaLabel`); lời gọi `confirm({ …, tone })` đổi sang
  `severity` (`danger` giữ `danger`, `default` bỏ đi — mặc định là `ask`). `ng build` báo cả hai chỗ.

- Sửa: `core-search` theo `sap.m.SearchField` — kính lúp đứng cuối ô và là nút tìm (như Enter), sau nút xoá.
  `core-form-field`: dòng lỗi mang `role="alert"`, dựng mới mỗi khi trạng thái chuyển sang lỗi — lỗi vừa xuất hiện
  được đọc lên một lần. `core-card` `state="loading"`: thanh giữ chỗ chỉ hiện khi tải quá 1000 ms, đã hiện thì giữ
  tối thiểu 500 ms.

- Sửa: dưới `prefers-reduced-motion: reduce`, chỉ báo chờ lặp — vòng quay của nút đang tải, hàng giữ chỗ của
  bảng, vòng quay của `core-busy-indicator` — chạy chậm lại thay vì đứng yên; mỗi cái mang `data-core-loop` (luật
  F63, `docs/quy-uoc/fe-ui-conventions.md` §4.5). `core-skeleton` không mang dấu đó nữa — xem mục đợt đổi giao diện.

- ⚠️ Phá vỡ: bộ icon của Core đổi từ Tabler sang SAP-icons bộ v5 — trường `icon` của `GET /api/v1/core/meta/menu`
  mang **phần sau `sap-icon://`** (`home`, `group`; bộ phụ `SAP-icons-TNT/<tên>`), không lưu `sap-icon://`.
  BE không giữ danh sách tên, không kiểm tên; BE trả `null` thì FE dùng icon mặc định `record`. Hợp đồng:
  `docs/contracts/meta-menu.md` §1.3; quyết định: `docs/adr/0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md`
  quyết định 36, 43.
  Dự án phải làm gì:
  1. Đổi seed menu của module mình sang tên SAP-icons. Tên cần mà bộ chưa có thì thêm theo cách ở
     `docs/Design/Icons.md`, không tự ánh xạ.
  2. Viết script bù cho mục menu của module theo `docs/database/script-runbook.md` §11, đổi tên Tabler sang
     tên SAP-icons trên mọi database đã seed, **chỉ những mục thật sự đổi tên**.
  3. Database đã seed mục menu Core bằng tên Tabler: Core không cấp script bù — làm theo mục *Chỉ giữ script
     dựng database Core (ADR-0156)* ở đầu tệp.

  Hai mục menu Core đổi tên như bảng dưới; bốn mục còn lại (`trang-chu`, `quan-tri`,
  `quan-tri-phan-quyen`, `he-thong-don-vi`) giữ tên vì SAP-icons có đúng tên đó:

  | Mục | Tên cũ (Tabler) | Tên mới (SAP-icons) |
  | --- | --- | --- |
  | `quan-tri-nguoi-dung` | `users` | `group` |
  | `quan-tri-vai-tro` | `shield-check` | `role` |

- ⚠️ Phá vỡ: trường `icon` của `GET /api/v1/core/meta/menu` mang tên icon trong bộ icon của Core —
  tên Tabler outline, không tiền tố (`home`) — thay cho lớp PrimeIcons (`pi-home`). FE gỡ PrimeIcons;
  tên không có trong bộ thì mục menu không có icon. Hợp đồng: `docs/contracts/meta-menu.md` §1.3;
  quyết định: `docs/adr/0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md`
  quyết định 14.
  Dự án phải làm gì:
  1. Đổi seed menu của module mình sang tên trong bộ icon của Core. Danh sách tên:
     `docs/Design/Icons.md`. Tên cần mà bộ chưa có thì thêm theo cách ở tệp đó, không tự ánh xạ.
  2. Viết script bù cho mục menu của module, theo `docs/database/script-runbook.md` §11, đổi tên cũ
     sang tên mới trên mọi database đã seed.
  3. Database đã seed mục menu Core bằng tên PrimeIcons: Core không cấp script bù — làm theo mục *Chỉ giữ
     script dựng database Core (ADR-0156)* ở đầu tệp.

  Sáu mục menu Core đổi tên như sau:

  | Mục | Tên cũ | Tên mới |
  | --- | --- | --- |
  | `trang-chu` | `pi-home` | `home` |
  | `quan-tri` | `pi-cog` | `settings` |
  | `quan-tri-nguoi-dung` | `pi-users` | `users` |
  | `quan-tri-vai-tro` | `pi-shield` | `shield-check` |
  | `quan-tri-phan-quyen` | `pi-key` | `key` |
  | `he-thong-don-vi` — chỉ đơn vị hệ thống | `pi-building` | `building` |

- ⚠️ Phá vỡ: thư viện component FE của Core bỏ PrimeNG, thay bằng component tự sở hữu dựng theo NXT
  Design — selector, tên lớp, kiểu công khai đổi. Quyết định: `docs/adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md`;
  bảng component cũ → mới: `docs/Design/COMPONENTS.md` §3.1; kiểu công khai: `docs/quy-uoc/fe-ui-conventions.md` §9;
  API đủ của từng component: spec cùng tên dưới `docs/Design/Components/`.
  Dự án phải làm gì: đổi mọi nơi dùng trong module của mình theo bảng dưới. `ng build` (`strictTemplates`)
  báo nơi còn gọi selector hay input cũ; đổi tên kiểu, đổi giá trị chuỗi thì không — rà bằng `grep`.

  | Cũ | Mới |
  | --- | --- |
  | `<app-button>`, output `clicked` | `<button coreButton>`, `<a coreButton>`; bắt `(click)` |
  | `<app-icon-button>` | `<button coreIconButton aria-label="…">` |
  | `Input`, `FormRow`, `AuthField` | `<core-form-field>` bọc `<input coreInput>` |
  | `Check` | `core-checkbox`; phần chọn một là `core-radio-group` |
  | `Autocomplete`, kiểu `Option`, sự kiện `search` | `Combobox`, kiểu `ComboboxOption`, sự kiện `query` |
  | `DataTable`, `Table` cũ, `DataColumnDef` | `Table` mới, một kiểu cột `TableColumnDef`; phần trên bảng chiếu vào `[tableTop]`; `sortChange` mang `sortBy: string \| null` — `null` là bỏ sắp xếp |
  | `ConfirmDialog` | `core-dialog-confirm`, hay `DialogService.confirm()` |
  | `ToastService`: vai lỗi, cảnh báo; hàng đợi nhận một lần | Bốn vai `success`, `info`, `warning`, `danger` — `canhBao()` ra `warning`, `loi()` ra `danger`; danh sách `danhSach()` là trạng thái; mỗi lời gọi trả `ToastRef`. Dự án đã sửa `app.html` thì nối `dismissed` của `core-toast` với `ToastService.dismiss()` theo `docs/Design/Components/Toast.md` |
  | `UiMenuItem.icon` tên PrimeIcons, trường `group` | `icon` kiểu `IconName` — tên SAP-icons, phần sau `sap-icon://`; `group` bỏ |
  | `Sidebar`, `Topbar`, `NavItem` cũ | `core-app-shell` cùng `core-sidenav`, `core-topbar`; `NavItem` theo `docs/Design/Components/AppShell.md` |
  | `Badge` (`app-badge` là nhãn trạng thái) | `core-tag` cho nhãn trạng thái; `core-badge` từ nay là **số đếm** việc chờ |
  | `NoticeBanner` | `core-alert` |
  | `Card`: input `variant`, `size`, `disabled`, `loading`, `description`; output `activated`; khe `[slot=…]` | `Card` mới: `padding` (`none`, `md`, `lg`), `state` (`ready`, `loading`, `empty`, `error`), `subtitle`, `link`, `clickable`; khe `[coreCardActions]`, `[coreCardStatus]`, `[coreCardKpi]`, `[coreCardStateAction]`, `[coreCardFooter]`; kèm `core-stat`. Tiêu đề lỗi tải là `errorText`, nút thử lại chiếu vào `[coreCardStateAction]` |
  | `EmptyState`: input `actionLabel`, `actionRoute`; output `actionClicked`; `size` `compact`, `default`, `page` | Khe `[coreEmptyActions]` nơi dùng đặt `<button coreButton>` hay `<a coreButton routerLink>`; `size` `sm`, `md` (`page` bỏ) |
  | `SkeletonLoader` | `core-skeleton` |
  | `FilterPanel`, `FilterChip`, `ToolbarChip`, `FilterField` | `core-filter`, `core-filter-chips`, `FilterChipItem`; panel lọc chiếu nội dung, không nhận mảng trường |
  | `SegmentedControl` | `core-segmented` |
  | `ProgressBar` | `core-progress` |
  | Lớp icon `pi pi-*`; CSS của module đọc token tuỳ ý | Icon SAP-icons qua `core-icon` (`docs/Design/Icons.md`); CSS của module chỉ đọc token ngữ nghĩa `--core-*` (`docs/adr/0133-css-component-doc-moi-token-ngu-nghia-khong-doc-nguyen-thuy-khong-doc-token-component-khac.md`); token cũ đi đâu: `docs/adr/0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md` quyết định 7; font Plus Jakarta Sans tự phục vụ |

  Hàng nào mà component mới chưa về thì component cũ còn chạy tới lượt thay của hàng đó — cột *Trạng
  thái* ở `docs/Design/COMPONENTS.md` §3.1.

- ⚠️ Phá vỡ: trong cùng đợt, ba chỗ API component FE đổi nghĩa hay đổi tên mà một phần không làm
  `ng build` đỏ. API đủ: `docs/Design/Components/Tag.md`, `Alert.md`, `Skeleton.md`.
  1. `app-badge` thành `core-badge` và đổi nghĩa: trước là nhãn trạng thái, nay là **số đếm** việc chờ —
     input `value`, `max`, `tone` (`neutral`, `danger`, `brand`), `dot`, `label` — và không chiếu nội
     dung. Đổi tên thẻ cũ một cách máy móc thì thẻ viết thuộc tính tĩnh như
     `<core-badge variant="success">Đang hoạt động</core-badge>` vẫn biên dịch: chữ bị bỏ, hiện một viên rỗng màu trung tính. Chỉ dạng ràng buộc `[variant]` mới đỏ.
  2. Màu theo vai đổi tên thành `tone`: `variant` của `Badge` cũ sang `tone` của `core-tag` — giá trị `none`,
     `info`, `success`, `warning`, `danger` như `sap.m.ObjectStatus`, mặc định `none` (`outline` bỏ; input
     `shape`, `uppercase`, `onSurface2` bỏ); `severity` của `NoticeBanner` sang `tone` của `core-alert`. Thuộc
     tính tĩnh `variant="danger"` trên `core-tag` không phải input nên không đỏ: màu lặng lẽ về `none`.
  3. Bậc bề rộng của skeleton đổi tên: `wide` thành `long`, `half` thành `medium`; `full`, `short` giữ —
     cùng lúc `app-skeleton-loader` thành `core-skeleton`. Giá trị viết trong template thì `ng build`
     (`strictTemplates`) đỏ; giá trị đi qua biến TypeScript kiểu `string` thì không.
  Dự án phải làm gì: rà module của mình, chạy trong `src/FE`, rồi sửa từng chỗ in ra —
  `grep -rn '<app-badge' src/app/modules`: chỗ là nhãn trạng thái thì đổi sang `<core-tag tone="…">`, chỗ là số đếm thì sang `<core-badge>`;
  `grep -rnE '\b(variant|severity)=' src/app/modules`: chỗ nằm trên `core-tag`, `core-alert` thì đổi
  sang `tone`; `grep -rnwE 'wide|half' src/app/modules`: chỗ là bề rộng skeleton thì đổi theo mục 3.

- ⚠️ Phá vỡ: thêm bảng `core.user_list_view` và hai endpoint `GET`, `PUT /api/v1/core/list-views/{listKey}` —
  chế độ xem đã lưu và bố cục cột của một danh sách, mỗi người dùng một tài liệu JSON cho mỗi khoá
  danh sách, chỉ của chính người gọi. Hợp đồng: `docs/contracts/list-views.md`; bảng:
  `docs/database/schema-core.md` §9.9; quyết định: `docs/adr/0134-che-do-xem-va-tuy-bien-cot-luu-o-may-chu-mot-tai-lieu-json-mo-moi-nguoi-dung-moi-danh-sach-ghi-de-ca-tai-lieu.md`.
  Dự án phải làm gì:
  1. Chạy `database/scripts/core/0010__core__add-user-list-view.sql` trên mọi database của dự án.
  2. Chạy khối cấp quyền cho tài khoản ứng dụng ở `docs/database/script-runbook.md` §3.6.

  Chưa làm hai bước đó thì app từ chối khởi động — luật E8 ở `docs/RULES-BE.md`.

- ⚠️ Phá vỡ: `ListStateStore.setFilters` — giá trị `''` nay gỡ khoá khỏi URL như `null` (trước đây
  `?khoá=` rỗng ở lại trên URL). Cùng lúc thêm `applyQuery(change: ListQueryChange)` (một lần ghi URL, trang
  về 1, giữ `tab`), `defaultQuery`, `isDefaultQuery`, tuỳ chọn `connect(load, { waitFor })`; kiểu
  `ListQueryChange`, `ListConnectOptions`. Luật: `docs/quy-uoc/fe-architecture.md` §2.8 luật 11, 12.
  Dự án phải làm gì: chạy trong `src/FE` `grep -rn "setFilters" src/app/modules` — nơi gọi truyền `''`
  để bỏ lọc thì không đổi; nơi dựa vào `?khoá=` rỗng trên URL để phân biệt "đã chọn rỗng" thì đổi sang một
  giá trị riêng.

- Thêm: `ListViewsService` ở `core/list/` (`load`, `save`, tắt toast lỗi) gọi `GET`, `PUT
  /api/v1/core/list-views/{listKey}` — hợp đồng `docs/contracts/list-views.md`.

- Thêm: `shared/components/view-manager/` — `core-view-manager` và `ViewSet` (chế độ xem đã lưu của một danh
  sách: chọn, lưu, lưu thành, quản lý, đặt mặc định, hiện "Đã sửa"); `listViewTargets`, `listViewStore` nối
  `ListStateStore` (một lần `applyQuery` khi áp; URL thắng chế độ xem mặc định) với `ListViewsService`; token
  `--core-view-manager-*`; khoá dịch `chung.cheDoXem.*`. API: `docs/Design/Components/ViewManager.md`.

- Thêm: trang trưng bày `/trung-bay` (`src/FE/src/app/platform/trung-bay/`) — mỗi component Core ở mọi trạng thái spec
  khai, sáng và tối; ngoài khung ứng dụng và ngoài `authGuard`, chỉ có ở `development`/`e2e`/`test`: cấu hình
  `production` thay `src/app/trung-bay.routes.ts` bằng bản mảng rỗng
  (`docs/adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md`
  quyết định 15). Khoá dịch `trungBay.*` nằm trong `vi.json`.

- Thêm: `Popover`, `ActionBar`, `Tabs`, `Timeline`, `Calendar`, `DatePicker`/`DateRangePicker`, `ValueHelp`, `ObjectPage` dưới `shared/components/` (tự dựng
  theo NXT; API ở spec cùng tên dưới `docs/Design/Components/`); hằng `TRUY_VAN_DUOI_BP_MD` ở
  `core/theme/diem-ngat.ts`; khoá dịch `chung.lich.*`, `chung.chonNgay.*`, `chung.chonGiaTri.*`.

- ⚠️ Phá vỡ: màn danh sách người dùng dựng lại theo khuôn danh sách NXT (`docs/Design/Screens/10-nguoi-dung.md`) —
  thêm chế độ xem đã lưu, Cài đặt bảng, nút Xuất Excel theo cột đang hiện (quyền `core.user.export`), bộ lọc
  `core-filter` + `core-filter-chips`, cột "Tên đăng nhập" cố định khi cuộn ngang. Cùng lúc gỡ
  `FilterPanelComponent` và kiểu `FilterField`, `FilterOption`, `FilterSearchState`; gỡ `@mixin man-danh-sach`
  và token `--data-table-scroll-h-min`; thêm `TIMEOUT_XUAT_FILE` ở `core/http/timeout.ts`.
  Dự án phải làm gì: chạy trong `src/FE` `grep -rnE "app-filter-panel|FilterField|man-danh-sach|data-table-scroll-h" src/app/modules`
  — màn danh sách của module đổi sang `core-filter` + `FilterState` (`docs/Design/Components/Filter.md`) và lấp
  chiều cao bằng `[coreFill]` (`docs/Design/Templates/ListScreen.md`).

- ⚠️ Phá vỡ: gỡ `Toolbar` và `FilterChip` (`shared/components/toolbar/`, `shared/components/filter-chip/`, kiểu
  `ToolbarChip`); `MenuStore` thêm `loi` (lỗi của lần tải menu cuối). Hồ sơ cá nhân, trang chủ (lối tắt theo menu)
  và ma trận phân quyền dựng lại theo `docs/Design/Screens/03-ho-so-ca-nhan.md`, `04-trang-chu.md`,
  `12-ma-tran-phan-quyen.md`; khoá dịch `trangChu.tenDonVi` bỏ, `trangChu.loiChao` nhận thêm `tenDonVi`.
  Dự án phải làm gì: chạy trong `src/FE` `grep -rnE "app-toolbar|ToolbarChip|app-filter-chip[^s]|trangChu\.tenDonVi" src/app/modules`
  — dải công cụ của màn danh sách đổi sang `[tableTop]` của `core-table` với `core-search`, `core-filter`,
  `core-filter-chips` theo `docs/Design/Templates/ListScreen.md`.

- Sửa: form tạo người dùng, tạo đơn vị và tạo quản trị mới chuyển từ hộp thoại sang `Drawer` theo quy tắc khung form
  (1–3 trường → `Dialog`, vừa phải → `Drawer`, dài → trang riêng; dòng nhật ký 2026-11-11 ở
  `docs/adr/nhat-ky-quyet-dinh.md`); đóng khi còn thay đổi chưa lưu thì hỏi "Rời khỏi biểu mẫu khi chưa lưu?".
  Thêm `DrawerComponent.requestClose()`, hàm `canCloseKhiDaDoi` (`shared/components/drawer/drawer-can-close.ts`),
  khoá dịch `chung.roiBieuMau.*`. Mục menu điều hướng luôn có icon: `icon: null` → `point`
  (`ICON_MENU_MAC_DINH`, `toMenuIconName` ở `shared/components/icon/icon.data.ts`). Nghiệp vụ không đổi.

- Sửa: màn chi tiết người dùng dựng lại theo Object Page (thanh neo, `Descriptions`, `Tag` vai trò, `Alert` buộc đổi
  mật khẩu); Đặt lại mật khẩu, Khoá, Mở khoá gom vào menu ⋯ với điều kiện quyền như cũ; thêm trạng thái không có
  quyền xem (403). Nghiệp vụ, quyền và hợp đồng API không đổi.

- Sửa: màn danh sách vai trò và đơn vị dựng lại theo khuôn danh sách NXT (`docs/Design/Screens/11-vai-tro.md`,
  `20-don-vi.md`) — hàng chế độ xem đã lưu (khoá `core.roles`, `core.tenants`), `Search` thay `Toolbar`, cột hành
  động luôn hiện; nghiệp vụ giữ nguyên.

- ⚠️ Phá vỡ: gỡ các token đã hết người đọc khỏi `src/FE/src/styles/_spacing.scss` — `--toolbar-search-w-max` (thay
  bằng token ngữ nghĩa `--core-layout-toolbar-search-width`, 400 px theo NXT), `--auth-field-pad-icon`,
  `--auth-field-pad-reveal`, `--input-pad-reveal`, `--file-upload-dropzone-h`, `--stepper-dot`, `--stepper-line-w`,
  `--timeline-dot`, `--timeline-dot-sm`, `--timeline-line-w`. Cùng lúc `BreadcrumbItem` thêm trường tuỳ chọn
  `queryParamsHandling`.
  Dự án phải làm gì: chạy trong `src/FE` `grep -rnE "toolbar-search-w-max|auth-field-pad|input-pad-reveal|file-upload-dropzone-h|--stepper-|--timeline-dot|--timeline-line-w" src/app/modules`
  — trần ô tìm đổi sang `--core-layout-toolbar-search-width`; token khác thay bằng token ngữ nghĩa ở
  `docs/Design/DESIGN.md` §12.

- ⚠️ Phá vỡ: `Search` thêm input `maxLength`, mặc định 200 — ô tìm chặn gõ quá 200 ký tự (giá trị đến từ URL
  không bị cắt). API: `docs/Design/Components/Search.md`.
  Dự án phải làm gì: màn gọi endpoint có trần `searchText` khác 200 truyền `maxLength` theo card của endpoint
  đó; `null` bỏ trần — rà bằng `grep -rn "<core-search" src/app/modules` trong `src/FE`.

- Thêm: tham số `columns` cho `GET /api/v1/core/users/export` — chọn cột ghi vào tệp và thứ tự cột, lặp
  khoá trên query (`columns=userName&columns=email`); khoá ngoài allowlist hay khoá lặp là 400. Không
  truyền `columns` thì vẫn xuất đủ sáu cột theo thứ tự cũ. Hợp đồng: `docs/contracts/users.md` §12,
  khuôn chung: `docs/contracts/exports.md` §1; quyết định: `docs/adr/0135-endpoint-xuat-nhan-columns-theo-thu-tu-trong-allowlist-cot-xuat-vang-thi-du-cot-nhat-ky-ghi-cot-da-xuat.md`.

- ⚠️ Phá vỡ: gỡ lớp `data-table` (`shared/components/data-table/`, ADR-0152 quyết định 8, 2026-11-16) — ba màn danh sách
  Core đã dùng `core-data-grid`, lệnh A của ADR-0152 không còn in gì. Mất: selector `core-table`, class `CoreDataTable`,
  kiểu `TableColumnDef` (bản của `data-table/table-column.ts`) cùng `TablePopinBelow`, `TableState`, `RowActionsContext`,
  harness `TableHarness`, `SortHeaderHarness` ở `data-table/table.harness.ts`; mẫu `app-mau-table` của trang trưng bày gỡ,
  mục `table` của trang trưng bày chỉ còn cấu kiện bảng native. Cấu kiện `table[coreTable]` (`shared/components/table/`)
  **còn** — chờ lệnh B. Thay thế: `core-data-grid` với `DataGridColumn` (`labelKey` thay `header`; ô vẽ bằng
  `ng-template[coreDataGridCell]`), phân trang số thay *tải thêm* (`growingThreshold`, `loadingMore`, `hasMore`, `loadMore`
  mất cùng `core-table`), harness ở thư mục `data-grid/`.
  Dự án phải làm gì: chạy trong `src/FE`
  `grep -rnE "core-table([^-_a-zA-Z]|$)|CoreDataTable|TableColumnDef|RowActionsContext|/data-table/|table\.harness" src/app/modules e2e --include=*.html --include=*.ts --include=*.scss`
  — mỗi dòng in ra là một màn hay ca còn dựa vào lớp đã gỡ: đổi `<core-table>` sang `<core-data-grid>` theo
  `docs/Design/Components/DataGrid.md` và khuôn màn ở `docs/Design/Templates/ListScreen.md`, `TableColumnDef` sang
  `DataGridColumn`, `TableHarness` sang harness của `data-grid`; `ng build` báo mọi tên đã gỡ.
