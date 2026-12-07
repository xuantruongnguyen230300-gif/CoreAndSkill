---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Nông hộ (module `nong-nghiep`)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (viết trước mã, lượt Tổ chức sản xuất, 2026-11-28; mã đã về cùng ngày). Card giữ `Status: DRAFT`: chưa endpoint nào được gọi thử ([`../README.md`](../README.md) §3).
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Controller — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/HouseholdsController.cs`, chuỗi `private const string HouseholdsRoute = NongNghiepRoutes.V1 + "/households";`; lỗi riêng — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Households/HouseholdSupport.cs`, chuỗi `"NONGNGHIEP.HOUSEHOLD.ACCOUNT_TAKEN"`; phạm vi nông hộ thật — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Households/HouseholdScopeSource.cs`, chuỗi `internal sealed class HouseholdScopeSource`; cột xuất — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Households/HouseholdQueries.cs`, chuỗi `"nong-nghiep.household.export"`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/HouseholdScopeDatabaseTests.cs`, chuỗi `CaseE_TwoSimultaneousCreates_LinkingTheSameUser_ExactlyOneSucceeds_TheOtherGetsAccountTaken` (đọc mã 2026-11-28). Test của project module xanh trên PostgreSQL thật qua Docker | Người dùng áp script `database/scripts/modules/nong-nghiep/0006__nong-nghiep__them-bang-to-chuc-san-xuat.sql` (**chưa áp**) lên database dev, gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:`; hình dạng dưới đây không đổi. **Chưa gọi thử trên database dev** |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/nong-ho/business-rules.md`](../../../spec/nong-nghiep/nong-ho/business-rules.md), [`../../../spec/nong-nghiep/loai-tai-khoan-doi-tuong/business-rules.md`](../../../spec/nong-nghiep/loai-tai-khoan-doi-tuong/business-rules.md). Màn: [`../../Design/Screens/50-nong-nghiep-nong-ho-vuon.md`](../../Design/Screens/50-nong-nghiep-nong-ho-vuon.md), [`../../Design/Screens/51-nong-nghiep-ho-so-nong-ho-cua-toi.md`](../../Design/Screens/51-nong-nghiep-ho-so-nong-ho-cua-toi.md). Quyết định: [ADR-0179](../../adr/0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md) quyết định 1.

Đường dẫn `/api/v1/nong-nghiep/households`; quyền `nong-nghiep.households.{read,create,update,delete,export}`. **Không nhập tệp** (P1-Q11), không mời, không QR (P1-Q21). Nông hộ không theo khuôn danh mục: không `source`, `libraryKey`. `fieldErrors`, `version`, tìm không dấu theo quy ước của [`catalog.md`](catalog.md).

## 0. Hình dạng một nông hộ — `items[]` của §1 và `data` của §2 (cùng shape)

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | string (uuid) | |
| `code`, `name` | string | Mã **nhập tay**, duy nhất trong đơn vị (`NH-BR-02`); tên (họ tên chủ hộ) |
| `phone` | string \| null | Tuỳ chọn; có thì 10 chữ số bắt đầu bằng `0` (`P1-Q26`) |
| `email` | string \| null | |
| `gender` | string \| null | `MALE` — Nam, `FEMALE` — Nữ |
| `dateOfBirth`, `idIssueDate` | string (`yyyy-MM-dd`) \| null | Ngày sinh, ngày cấp CCCD |
| `idNumber`, `idIssuePlace` | string \| null | Số CCCD (không kiểm dạng), nơi cấp |
| `productionGroupId`, `productionGroupCode`, `productionGroupName`, `productionGroupIsActive` | `null` hết khi hộ đã bị *Loại bỏ khỏi nhóm* (`NH-BR-01`) | Nhóm hiện tại — đọc ghép lúc truy vấn. Hộ *Nhóm `—`* có `productionGroupId = null` |
| `address` | object | Địa chỉ liên hệ — [`administrative-units.md`](administrative-units.md) §3 (đọc) |
| `account` | object \| null | `{ userId, userName, fullName }` — tài khoản đăng nhập liên kết. **`null`** khi chưa liên kết **hay** tài khoản đã bị xoá ở màn Người dùng của Core (liên kết hết hiệu lực — `NH-AC-05.14`) |
| `plotCount` | integer | **Tính khi đọc** — số vườn *Hoạt động* của hộ (`NH-BR-04`) |
| `totalAreaHa` | number | **Tính khi đọc** — tổng `areaHa` các vườn *Hoạt động*; `0` khi chưa có (`NH-BR-03`) |
| `productionCapacity` | number \| null | **Tính khi đọc** — trung bình có trọng số `areaHa` của các vườn *Hoạt động* **có nhập** năng lực, 2 chữ số thập phân; `null` khi không vườn nào có — FE hiện *Đang cập nhật* (`NH-BR-05`) |
| `isActive` | boolean | |
| `createdAt`, `updatedAt`, `createdBy`, `updatedBy`, `version` | | Như [`catalog.md`](catalog.md) §0 |

```json
{
  "id": "0193a4d0-5a6f-7c80-8e55-ad6c7b8a9f05",
  "code": "NH-0001",
  "name": "Nguyễn Thị Xuân",
  "phone": "0849510130",
  "email": null,
  "gender": "FEMALE",
  "dateOfBirth": "1985-03-12",
  "idNumber": "079185001234",
  "idIssuePlace": "Cục Cảnh sát QLHC về TTXH",
  "idIssueDate": "2021-05-20",
  "productionGroupId": "0193a4d0-3e4d-7a60-8c33-8b4a5f6e7d03",
  "productionGroupCode": "NSX-PL06",
  "productionGroupName": "Nhóm SX Rau tía tô",
  "productionGroupIsActive": true,
  "address": { "provinceCode": "80", "provinceName": "Tỉnh Tây Ninh", "wardCode": "28165", "wardName": "Xã Phước Lý", "detail": "Ấp Trong", "inCatalog": true },
  "account": { "userId": "0193a4d0-6b70-7d90-9f66-be7d8c9baf06", "userName": "0849510130", "fullName": "Nguyễn Thị Xuân" },
  "plotCount": 1,
  "totalAreaHa": 1.9,
  "productionCapacity": 15,
  "isActive": true,
  "createdAt": "2026-11-28T08:20:11+00:00",
  "createdBy": "quantri",
  "updatedAt": "2026-11-28T08:20:11+00:00",
  "updatedBy": "quantri",
  "version": "51027"
}
```

Ví dụ là phác thảo, chưa phải response thật.

---

## 1. `GET /api/v1/nong-nghiep/households`

**Status:** DRAFT
**Quyền:** `nong-nghiep.households.read`

Danh sách nông hộ của đơn vị. Tài khoản **liên kết nông hộ** chỉ thấy **đúng một dòng — hộ của mình** (`NH-AC-05.4`); hộ khác như không tồn tại.

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `page` · `pageSize` · `sortDescending` | `1` · `20` · `false` | Theo [`../README.md`](../README.md) §8 |
| `sortBy` | `code` | Allowlist: `code`, `name`, `productionGroupName`, `isActive`. Tiêu chí phụ `id` |
| `searchText` | — | Khớp một phần `code` **hoặc** `name`, không phân biệt hoa thường và dấu (`NH-AC-01.2`). ≤ 100 ký tự |
| `productionGroupId` | — | uuid; lọc nông hộ của một nhóm — tab *Nông hộ* và ô chọn |
| `isActive` | — | `true` / `false`. Ô chọn ở form thêm của tài nguyên con gửi `isActive=true` |

`data` = `{ items, page, pageSize, totalCount }`. Lỗi: `CORE.VALIDATION.FAILED` (khoá `Page`, `PageSize`, `SortBy`, `SearchText`, `ProductionGroupId`, `IsActive`), `CORE.AUTH.NOT_AUTHENTICATED`, `CORE.AUTH.FORBIDDEN`.

## 2. `GET /api/v1/nong-nghiep/households/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.households.read`

`data` = một phần tử `items` của §1. Lỗi: `NONGNGHIEP.HOUSEHOLD.NOT_FOUND` (404) — không có, đã xoá, của đơn vị khác **hay của hộ khác với tài khoản liên kết** (`CH-TB-11`, `NH-AC-05.6`); `CORE.ROUTE.NOT_FOUND` khi `{id}` không phải uuid.

Danh sách vườn của hộ ở trang chi tiết: [`gardens.md`](gardens.md) với `householdId`.

## 3. `GET /api/v1/nong-nghiep/households/account-candidates`

**Status:** DRAFT
**Quyền:** `nong-nghiep.households.update`

Nạp ô *Tài khoản đăng nhập* (`NH-AC-05.3`). Người dùng **Hoạt động** (không bị khoá) của **đúng đơn vị hiện hành** mà **chưa liên kết nông hộ nào** — trừ người đang liên kết với `excludeHouseholdId` thì **vẫn có mặt** (để form Sửa hiện đúng giá trị đã chọn).

| Tham số | Ghi chú |
| --- | --- |
| `search` | Khớp một phần tên đăng nhập, họ tên hay e-mail, không phân biệt hoa thường và dấu. ≤ 100 ký tự. Tên tham số theo ADR-0179 quyết định 1.4 (khác `searchText` của các danh sách) |
| `excludeHouseholdId` | uuid, tuỳ chọn — nông hộ đang sửa |

`data` = mảng **tối đa 20** phần tử `{ "userId": "…", "userName": "…", "fullName": "…" }`, sắp theo tên đăng nhập; không phân trang. Quyền `update` (không `read`) vì chỉ người sửa nông hộ cần danh sách người dùng của đơn vị. **Tài khoản liên kết nông hộ** gọi endpoint này nhận **mảng rỗng** dù vai trò có `update` — không lộ người dùng khác của đơn vị.

## 4. `POST /api/v1/nong-nghiep/households`

**Status:** DRAFT
**Quyền:** `nong-nghiep.households.create`

```json
{
  "code": "NH-0001",
  "name": "Trần Văn A",
  "phone": "0849510130",
  "email": null,
  "gender": "MALE",
  "dateOfBirth": null,
  "idNumber": null,
  "idIssuePlace": null,
  "idIssueDate": null,
  "productionGroupId": "0193a4d0-3e4d-7a60-8c33-8b4a5f6e7d03",
  "provinceCode": "80",
  "wardCode": "28165",
  "addressDetail": "Ấp Trong",
  "userId": null,
  "isActive": true
}
```

| Field | Bắt buộc | Ghi chú |
| --- | :---: | --- |
| `code` | ✔ | ≤ 50, duy nhất trong đơn vị **không phân biệt hoa thường** (`NH-AC-02.3`); xoá mềm giải phóng mã |
| `name` | ✔ | ≤ 200, được trùng (`NH-AC-02.4`) |
| `phone` | | ≤ 20; có thì đúng 10 chữ số bắt đầu `0` (`NH-AC-02.5`); để trống lưu được (`NH-AC-02.5b`) |
| `email` | | ≤ 200, đúng dạng e-mail |
| `gender` | | `MALE`, `FEMALE` (máy chủ nhận cả `Nam`, `Nữ`) |
| `dateOfBirth`, `idIssueDate` | | `yyyy-MM-dd` |
| `idNumber` | | ≤ 20, không kiểm dạng |
| `idIssuePlace` | | ≤ 200 |
| `productionGroupId` | ✔ | Nhóm **có**, *Hoạt động* (`NH-BR-01`, `NH-AC-02.7`) |
| `provinceCode`, `wardCode` | ✔ | [`administrative-units.md`](administrative-units.md) §3 |
| `addressDetail` | | ≤ 200 |
| `userId` | | Tài khoản liên kết (`NH-BR-07`): người dùng **có trong đơn vị**, **không bị khoá**, **chưa liên kết hộ nào khác** |
| `isActive` | | Mặc định `true` |

**201** `{ "id": "…" }` kèm `Location`. Lỗi:

| Khoá `fieldErrors` | `code` | Ghi chú |
| --- | --- | --- |
| `Code`, `Name`, `ProductionGroupId`, `ProvinceCode`, `WardCode` | `CORE.VALIDATION.REQUIRED` | Vắng, `null`, rỗng (`NH-AC-02.2`) |
| `Code`, `Name`, `Phone`, `Email`, `IdNumber`, `IdIssuePlace`, `AddressDetail` | `CORE.VALIDATION.MAX_LENGTH` | |
| `Phone`, `Email`, `Gender` | `CORE.VALIDATION.FORMAT` | |
| `Code` | `NONGNGHIEP.CATALOG.CODE_TAKEN` | Mã trùng; `messageParams.Code` |
| `ProductionGroupId` | `NONGNGHIEP.HOUSEHOLD.PRODUCTION_GROUP_NOT_FOUND` · `…PRODUCTION_GROUP_INACTIVE` | Nhóm không có / đã ngừng |
| `UserId` | `NONGNGHIEP.HOUSEHOLD.ACCOUNT_NOT_FOUND` · `…ACCOUNT_LOCKED` | Người dùng không có trong đơn vị / đang bị khoá |

Lỗi riêng, **422** `BusinessRule` kèm `fieldErrors["UserId"]`: `NONGNGHIEP.HOUSEHOLD.ACCOUNT_TAKEN` — người dùng đã liên kết một nông hộ chưa xoá khác (`NH-AC-05.2`, `CH-TB-12`); cũng là kết quả của lượt thua khi hai lượt cùng liên kết một người dùng (chỉ mục duy nhất `(tenant_id, user_id)` của database chặn). Lỗi địa chỉ: `NONGNGHIEP.ADDRESS.PROVINCE_NOT_FOUND`, `…WARD_NOT_IN_PROVINCE` (422). Mã dùng chung: `CORE.AUTH.NOT_AUTHENTICATED`, `CORE.AUTH.CSRF_REJECTED`, `CORE.AUTH.ORIGIN_REJECTED`, `CORE.AUTH.FORBIDDEN`.

**Tài khoản liên kết nông hộ** gọi `POST` nhận `NONGNGHIEP.SCOPE.LINKED_ACCOUNT_READ_ONLY` (`Forbidden`, 403) — hộ không tự thêm nông hộ.

## 5. `PUT /api/v1/nong-nghiep/households/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.households.update`

Thân = thân §4 cộng `version` (✔); PUT thay toàn bộ. Đổi nhóm = sửa `productionGroupId`; nhóm *Ngừng hoạt động* chỉ bị từ chối khi **đổi sang** nó. **Hộ đang *Nhóm `—`* phải gửi `productionGroupId`** (form Sửa buộc chọn nhóm — `NH-BR-01`, `NH-AC-02.5d`). Gỡ liên kết tài khoản = gửi `userId: null`. `userId` **không đổi** so với đã lưu thì bỏ qua kiểm "có trong đơn vị / không bị khoá" (tài khoản đã bị xoá ở Core vẫn không chặn sửa ô khác); kiểm `ACCOUNT_TAKEN` luôn chạy khi `userId` có giá trị.

**Khi đổi nhóm, ngừng hoạt động hay được loại khỏi nhóm** — dòng ban quản lý của hộ ở nhóm cũ **bị gỡ hẳn** cùng giao dịch ([`management-boards.md`](management-boards.md)); **vườn đi theo nông hộ**.

**Tự sửa hồ sơ của mình** (tài khoản liên kết, vai trò có `update` — `NH-AC-05.12`, P1-Q34): cùng endpoint, cùng thân; máy chủ **bỏ qua `code`, `productionGroupId`, `userId`, `isActive` và giữ giá trị đã lưu** (không chấp nhận đổi), nên FE chỉ cần gửi các ô còn lại. Bỏ qua thay vì từ chối: spec nói *máy chủ cũng từ chối* — lệch có chủ ý, kết quả an toàn như nhau, FE không có gì để xử lý lỗi.

**200** `data: null`. Lỗi: như §4, cộng `NONGNGHIEP.HOUSEHOLD.NOT_FOUND` (404), `CORE.CONCURRENCY.CONFLICT` (409), `CORE.ROUTE.NOT_FOUND`. Thứ tự kiểm như [`catalog.md`](catalog.md) §4.

## 6. `POST /api/v1/nong-nghiep/households/{id}/remove-from-group`

**Status:** DRAFT
**Quyền:** `nong-nghiep.households.update`

*Loại bỏ nông hộ ra khỏi nhóm* (`NH-US-04`): đặt `productionGroupId = null`; **không xoá** nông hộ hay vườn; gỡ hẳn dòng ban quản lý của hộ; hộ không còn tính vào `householdCount`, `totalAreaHa` của nhóm. Không thân. **200** `data: null`. Lỗi: `NONGNGHIEP.HOUSEHOLD.NOT_FOUND` (404); `NONGNGHIEP.HOUSEHOLD.NOT_IN_GROUP` (`BusinessRule`, 422) khi hộ đã ở *Nhóm `—`*. Tài khoản liên kết nhận `NONGNGHIEP.SCOPE.LINKED_ACCOUNT_READ_ONLY` (403) — kể cả khi vai trò có `update` (`NH-AC-05.13`).

## 7. `DELETE /api/v1/nong-nghiep/households/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.households.delete`

Xoá **mềm**; mã và liên kết tài khoản được giải phóng (người dùng đó thành *không liên kết*). **200** `data: null`. Lỗi:

| `code` | `type` | HTTP | Khi nào |
| --- | --- | ---: | --- |
| `NONGNGHIEP.HOUSEHOLD.NOT_FOUND` | `NotFound` | 404 | Không có / đã xoá / ngoài phạm vi |
| `NONGNGHIEP.HOUSEHOLD.IN_USE` | `BusinessRule` | 422 | Còn vườn chưa xoá, hoặc là thành viên ban quản lý (`NH-BR-09`, `CH-TB-06`). `messageParams`: `Name`; `PlotCount` — vườn chưa xoá **kể cả** *Ngừng hoạt động*; `BoardMemberCount` — chuỗi, luôn có mặt kể cả `"0"`. Mùa vụ, công việc, nhật ký, phiếu (các pha sau) thêm `…Count` khi có bảng |
| `NONGNGHIEP.SCOPE.LINKED_ACCOUNT_READ_ONLY` | `Forbidden` | 403 | Tài khoản liên kết nông hộ — không tự xoá, kể cả khi vai trò có `delete` (`NH-AC-05.13`) |

## 8. `GET /api/v1/nong-nghiep/households/export`

**Status:** DRAFT
**Quyền:** `nong-nghiep.households.export`

Xuất danh sách theo **đúng bộ lọc đang xem** (ở tab của nhóm: `productionGroupId` của nhóm — `NH-AC-01.6`). Khuôn chung — `format` (`csv` mặc định, `xlsx`), `columns`, `[RequireAntiforgery]`, trần số dòng, nhật ký, mã lỗi chung: [`../exports.md`](../exports.md) §1; tiếng Việt cả tiêu đề lẫn giá trị như [`catalog.md`](catalog.md) §6. Tham số lọc và sắp xếp của §1 trừ `page`, `pageSize`; không `ids`.

Tiền tố tệp `nong-ho`. Cột (khoá → tiêu đề, thứ tự mặc định): `code` Mã nông hộ · `name` Tên nông hộ · `phone` Số điện thoại · `productionGroupName` Nhóm sản xuất · `address` Địa chỉ (`<chi tiết>, <xã>, <tỉnh>`) · `plotCount` Số lượng vườn · `totalAreaHa` Tổng diện tích (ha) · `productionCapacity` Năng lực sản xuất (chữ *Đang cập nhật* khi `null`) · `isActive` Trạng thái. Nhật ký: `nong-nghiep.household.export`.

## Ghi chú cho FE

- **Tài khoản liên kết nông hộ** (biết qua [`me-household.md`](me-household.md)): mở `/households/{id}` của hộ mình; ẩn ô *Nhóm sản xuất*, *Tài khoản đăng nhập*, *Hoạt động*, mã, mục `…`. Máy chủ vẫn là nơi quyết.
- **Ô tài khoản** đọc §3, gửi `userId`. Tài khoản bị xoá ở Core: `account = null`, ô trống; lưu với `userId = null` để gỡ hẳn (`NH-AC-05.14`).
- **Gỡ liên kết không khoá vai trò** (`NH-AC-05.15`): người dùng đó thành *không liên kết*, thấy theo vai trò như nhân viên.
- Hộ *Ngừng hoạt động* vẫn đọc, sửa được; không tính vào số của nhóm (`NH-AC-03.2`).
