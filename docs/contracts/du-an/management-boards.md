---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Ban quản lý nhóm sản xuất (module `nong-nghiep`)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (viết trước mã, lượt Tổ chức sản xuất, 2026-11-28; mã đã về cùng ngày). Card giữ `Status: DRAFT`: chưa endpoint nào được gọi thử ([`../README.md`](../README.md) §3).
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Controller — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/ManagementBoardsController.cs`, chuỗi `private const string ManagementBoardsRoute = NongNghiepRoutes.V1 + "/management-boards";`; lỗi riêng — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/ManagementBoards/ManagementBoardSupport.cs`, chuỗi `"NONGNGHIEP.MANAGEMENT_BOARD.MEMBER_EXISTS"`; lưu sớm chặn ca đua — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/ProductionGroups/EfManagementBoard.cs`, chuỗi `UniqueViolations.BoardMemberKey`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/ManagementBoardEndpointsTests.cs`, chuỗi `TwoSimultaneousAssignments_OfTheSameHousehold_ExactlyOneWins_TheOtherGetsMemberExists` (đọc mã 2026-11-28). Test của project module xanh trên PostgreSQL thật qua Docker | Người dùng áp script `database/scripts/modules/nong-nghiep/0006__nong-nghiep__them-bang-to-chuc-san-xuat.sql` (**chưa áp**) lên database dev, gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:`; hình dạng dưới đây không đổi. **Chưa gọi thử trên database dev** |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/ban-quan-ly/business-rules.md`](../../../spec/nong-nghiep/ban-quan-ly/business-rules.md). Màn: tab *Ban quản lý* ở [`../../Design/Screens/49-nong-nghiep-nhom-san-xuat.md`](../../Design/Screens/49-nong-nghiep-nhom-san-xuat.md).

Đường dẫn `/api/v1/nong-nghiep/management-boards`; quyền `nong-nghiep.management-boards.{read,create,update,delete}` (*Thêm* = gán, *Xoá* = gỡ). Một dòng = một **nông hộ của nhóm** + Loại vai trò + Vai trò; gán **không sinh quyền hệ thống** (`BQL-BR-03`). Không xuất, nhập, thư viện. `fieldErrors`, `version`, mã lỗi chung theo quy ước của [`catalog.md`](catalog.md).

## 0. Hình dạng một thành viên — `items[]` của §1 và `data` của §2

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | string (uuid) | Id dòng thành viên (không phải id nông hộ) |
| `productionGroupId` | string (uuid) | |
| `householdId`, `householdCode`, `householdName` | | Nông hộ thành viên — đọc ghép lúc truy vấn; bảng hiện **Tên thành viên** = `householdName` |
| `roleType`, `roleName` | string | Loại vai trò, Vai trò — **chữ tự do ≤ 100**, bắt buộc, cho tới khi biết danh sách giá trị (`BQL-BR-06`, P1-Q22) |
| `createdAt`, `updatedAt`, `createdBy`, `updatedBy`, `version` | | Như [`catalog.md`](catalog.md) §0 |

```json
{
  "id": "0193a4d0-4f5e-7b70-9d44-9c5b6a7f8e04",
  "productionGroupId": "0193a4d0-3e4d-7a60-8c33-8b4a5f6e7d03",
  "householdId": "0193a4d0-5a6f-7c80-8e55-ad6c7b8a9f05",
  "householdCode": "NH-0001",
  "householdName": "Nguyễn Thị Xuân",
  "roleType": "Điều hành",
  "roleName": "Trưởng nhóm",
  "createdAt": "2026-11-28T08:20:11+00:00",
  "createdBy": "quantri",
  "updatedAt": "2026-11-28T08:20:11+00:00",
  "updatedBy": "quantri",
  "version": "51027"
}
```

Ví dụ là phác thảo, chưa phải response thật.

## 1. `GET /api/v1/nong-nghiep/management-boards`

**Status:** DRAFT
**Quyền:** `nong-nghiep.management-boards.read`

Ban quản lý của **một** nhóm. Tài khoản liên kết nông hộ chỉ thấy **dòng của hộ mình** (dòng có chủ thể nông hộ — ADR-0179 quyết định 4.2).

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `productionGroupId` | — | **Bắt buộc** (uuid). Nhóm không có / ngoài phạm vi thì danh sách rỗng, không lỗi |
| `page` · `pageSize` · `sortDescending` | `1` · `20` · `false` | Theo [`../README.md`](../README.md) §8 |
| `sortBy` | `householdName` | Allowlist: `householdName`, `roleType`, `roleName`. Tiêu chí phụ `id` |
| `searchText` | — | Khớp một phần tên **hoặc** mã nông hộ, không phân biệt hoa thường và dấu. ≤ 100 ký tự |
| `roleName` | — | Lọc **Vai trò** — khớp đúng chữ, không phân biệt hoa thường (`BQL-AC-01.1c`) |

Lỗi: `CORE.VALIDATION.FAILED` (`ProductionGroupId` `CORE.VALIDATION.REQUIRED`; tham số sai), `CORE.AUTH.*`.

## 2. `GET /api/v1/nong-nghiep/management-boards/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.management-boards.read`

`data` = một phần tử `items` của §1. Lỗi: `NONGNGHIEP.MANAGEMENT_BOARD.NOT_FOUND` (404; kể cả ngoài phạm vi nông hộ).

## 3. `GET /api/v1/nong-nghiep/management-boards/role-names`

**Status:** DRAFT
**Quyền:** `nong-nghiep.management-boards.read`

Tham số `productionGroupId` (✔). `data` = mảng chuỗi — các `roleName` **đang có** trong ban quản lý của nhóm, sắp theo chữ cái, không trùng — nạp ô lọc *Vai trò*. Cùng phạm vi nông hộ như §1.

## 4. `GET /api/v1/nong-nghiep/management-boards/household-candidates`

**Status:** DRAFT
**Quyền:** `nong-nghiep.management-boards.create`

Nông hộ **có thể gán** vào ban quản lý của nhóm: *Hoạt động*, **thuộc đúng nhóm này**, **chưa** có dòng ở ban quản lý của nhóm (`BQL-AC-02.2`). Tham số: `productionGroupId` (✔), `searchText` (tên hoặc mã, không dấu). Trả tối đa **50** dòng sắp theo tên: `data` = `[{ householdId, householdCode, householdName }]`. Không phân trang.

## 5. `POST /api/v1/nong-nghiep/management-boards`

**Status:** DRAFT
**Quyền:** `nong-nghiep.management-boards.create`

```json
{ "productionGroupId": "0193a4d0-3e4d-7a60-8c33-8b4a5f6e7d03", "householdId": "0193a4d0-5a6f-7c80-8e55-ad6c7b8a9f05", "roleType": "Điều hành", "roleName": "Phó nhóm" }
```

Cả bốn field **bắt buộc**; `roleType`, `roleName` ≤ 100. **201** `{ "id": "…" }` kèm `Location`. Lỗi trong `fieldErrors` của `CORE.VALIDATION.FAILED` (400):

| Khoá | `code` | Khi nào |
| --- | --- | --- |
| `ProductionGroupId`, `HouseholdId`, `RoleType`, `RoleName` | `CORE.VALIDATION.REQUIRED` | Vắng, `null`, rỗng (`BQL-AC-02.3`) |
| `RoleType`, `RoleName` | `CORE.VALIDATION.MAX_LENGTH` | Quá 100 ký tự; `messageParams.MaxLength` |
| `ProductionGroupId` | `NONGNGHIEP.MANAGEMENT_BOARD.PRODUCTION_GROUP_NOT_FOUND` | Nhóm không có (hay ngoài phạm vi) |
| `HouseholdId` | `NONGNGHIEP.MANAGEMENT_BOARD.HOUSEHOLD_NOT_FOUND` | Nông hộ không có (hay ngoài phạm vi) |
| `HouseholdId` | `NONGNGHIEP.MANAGEMENT_BOARD.HOUSEHOLD_NOT_IN_GROUP` | Nông hộ không thuộc nhóm đã chọn, hoặc đã *Ngừng hoạt động* (`BQL-BR-01`) |
| `HouseholdId` | `NONGNGHIEP.MANAGEMENT_BOARD.MEMBER_EXISTS` | Nông hộ đã trong ban quản lý của nhóm — tối đa một vai trò (`BQL-BR-02`, `BQL-AC-02.4`, `CH-TB-12`) |

Tài khoản liên kết nông hộ gọi `POST`, `PUT`, `DELETE` nhận `NONGNGHIEP.SCOPE.LINKED_ACCOUNT_READ_ONLY` (`Forbidden`, 403). Mã dùng chung: `CORE.AUTH.NOT_AUTHENTICATED`, `CORE.AUTH.CSRF_REJECTED`, `CORE.AUTH.ORIGIN_REJECTED`, `CORE.AUTH.FORBIDDEN`.

## 6. `PUT /api/v1/nong-nghiep/management-boards/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.management-boards.update`

Thân `{ roleType, roleName, version }` — **chỉ đổi vai trò**, không đổi người hay nhóm. **200** `data: null`. Lỗi: `NONGNGHIEP.MANAGEMENT_BOARD.NOT_FOUND` (404), `CORE.VALIDATION.FAILED` như §5, `CORE.CONCURRENCY.CONFLICT` (409).

## 7. `DELETE /api/v1/nong-nghiep/management-boards/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.management-boards.delete`

**Gỡ** thành viên khỏi ban quản lý — xoá mềm dòng; **nông hộ vẫn thuộc nhóm** (`BQL-AC-02.6`). **200** `data: null`. Lỗi: `NONGNGHIEP.MANAGEMENT_BOARD.NOT_FOUND` (404). Không có `IN_USE`.

## Dòng tự gỡ

Máy chủ **tự gỡ hẳn** dòng của một nông hộ khi nông hộ đó bị *Ngừng hoạt động*, bị *Loại bỏ khỏi nhóm* hay **đổi nhóm** (`BQL-AC-02.7`, `BQL-BR-04`, P1-Q29) — trong cùng giao dịch với lệnh sửa nông hộ ([`households.md`](households.md)). Nông hộ có dòng ở ban quản lý thì **không xoá** được (`NH-BR-09`).

## Ghi chú cho FE

- *Gán vai trò ban quản lý* từ dòng nông hộ: gọi `POST` §5 với `productionGroupId` của nhóm và `householdId` của dòng — không cần §4.
- Hộp *Sửa* chỉ gửi hai ô vai trò; ô nông hộ là chữ chỉ đọc.
- Tab *Ban quản lý* chỉ cần cả quyền `read` của tài nguyên này; ô chọn ở hộp *Thêm* cần `create`.
