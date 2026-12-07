---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Nhật ký dịch bệnh, dịch hại (module `nong-nghiep`, pha 2)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, lượt Công việc + Nhật ký dịch bệnh + Dự báo sản lượng, 2026-11-28). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Controller — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/DiseaseDiariesController.cs`, chuỗi `private const string DiseaseDiariesRoute = NongNghiepRoutes.V1 + "/disease-diaries";`; entity và trạng thái yêu cầu cấp phát — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/DiseaseDiaries/DiseaseDiary.cs`, chuỗi `public Result RequestRequisition(string? requestedBy, DateTimeOffset now)`; lệnh ghi — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/DiseaseDiaries/DiseaseDiaryCommands.cs`, chuỗi `internal sealed class CreateDiseaseDiaryCommandHandler(`; đọc — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/DiseaseDiaries/EfDiseaseDiaryServices.cs`, chuỗi `internal sealed class EfDiseaseDiaryQueryService(`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/DiseaseDiaryEndpointsTests.cs`, chuỗi `RequestRequisition_MovesNoneOrRejectedToPending_AndNeverCreatesASecondRequest_NKDB_AC_04_1_04_3_04_4_04_7` (đọc mã 2026-11-28). Test của project module xanh trên PostgreSQL thật qua Docker | Người dùng áp script `0010__nong-nghiep__them-bang-cong-viec-nhat-ky-du-bao.sql` (**chưa áp**; cần `0009` trước) lên database dev, gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:`; hình dạng dưới đây không đổi. Phiếu yêu cầu cấp phát của Pha 3 nối vào `request-requisition`. **Chưa gọi thử trên database dev** |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/nhat-ky-dich-benh/business-rules.md`](../../../spec/nong-nghiep/nhat-ky-dich-benh/business-rules.md). Màn: [`../../Design/Screens/58-nong-nghiep-nhat-ky-dich-benh.md`](../../Design/Screens/58-nong-nghiep-nhat-ky-dich-benh.md), [`../../Design/Screens/60-nong-nghiep-man-nong-ho-pha2.md`](../../Design/Screens/60-nong-nghiep-man-nong-ho-pha2.md). Quyết định: [ADR-0177](../../adr/0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md), [ADR-0179](../../adr/0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md).

Đường dẫn `/api/v1/nong-nghiep/disease-diaries`; quyền `nong-nghiep.disease-diaries.{read,create}`. **Không `PUT`, không `DELETE`** (`NKDB-BR-06`: nhật ký không sửa, không xoá; ghi sai thì ghi bản mới). Tham số danh sách, `fieldErrors` theo [`../README.md`](../README.md) §8. Không tệp đính kèm ở bản đầu (chưa có hợp đồng tệp cho nghiệp vụ này). **Quyền "Phê duyệt nhật ký" của nguồn là khoá `nong-nghiep.tasks.approve`** (duyệt công việc báo xong — [`tasks.md`](tasks.md) §8), không có khoá duyệt riêng cho nhật ký.

## 0. Mô hình

Mỗi nhật ký gắn **một mùa vụ, một nông hộ, một vườn, một dịch bệnh** và một **ngày ghi nhận** (chỉ ngày, `P2-Q45`).

- **Chủ thể nông hộ** ([ADR-0179](../../adr/0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md), `NKDB-BR-08`): nhật ký mang `household_id`. Tài khoản liên kết một nông hộ **chỉ thấy và chỉ ghi nhật ký của hộ mình**; nhật ký hộ khác là `NONGNGHIEP.DISEASE_DIARY.NOT_FOUND` (404); gửi `householdId` của hộ khác khi ghi là `NONGNGHIEP.DISEASE_DIARY.HOUSEHOLD_NOT_FOUND` ở khoá `HouseholdId` (như bản ghi không tồn tại, `NKDB-AC-02.10`). Tài khoản liên kết **bỏ qua `householdId` rỗng**: hộ cố định là hộ mình (`NKDB-AC-02.8`).
- **Hộ ngừng hoạt động** (`P2-Q42`): tài khoản liên kết có hộ ngừng hoạt động xem được nhật ký cũ nhưng **không ghi mới** (`NONGNGHIEP.DISEASE_DIARY.HOUSEHOLD_INACTIVE`, 422).
- **Mùa vụ phải `IN_SEASON`** khi ghi (`NKDB-BR-05`, `NKDB-AC-05.4`).
- **Yêu cầu cấp phát vật tư (Pha 3 chưa có):** `requisitionStatus` ∈ `NONE` Không yêu cầu · `PENDING` Chờ phê duyệt · `APPROVED` Đã phê duyệt · `REJECTED` Từ chối. Bản này **chỉ ghi trạng thái**: lệnh §5 đổi `NONE`/`REJECTED` → `PENDING` và ghi người, lúc yêu cầu; **không sinh phiếu**, và chưa có đường nào đổi sang `APPROVED`/`REJECTED` cho tới khi phiếu yêu cầu cấp phát của Pha 3 có (khi đó trạng thái của nhật ký = trạng thái phiếu gần nhất, `NKDB-BR-04`). Giả định đơn giản nhất, chờ người dùng duyệt (`P2-Q27`).
- **Quy định xử lý để tham khảo** (`P2-Q25`, `P2-Q51`): chi tiết trả `regulation` = quy định **của mùa vụ** nếu cùng dịch bệnh của nhật ký hoặc không gắn dịch bệnh; ngược lại `null`. Không tự sinh việc.

## 1. Hình dạng một nhật ký — `items[]` của §2 và `data` của §3

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | string (uuid) | |
| `seasonId`, `seasonName` | | |
| `householdId`, `householdCode`, `householdName` | | |
| `plotId`, `plotCode`, `plotName` | | |
| `diseaseId`, `diseaseCode`, `diseaseName` | | |
| `recordedDate` | string `yyyy-MM-dd` | Ngày ghi nhận |
| `description` | string \| null | ≤ 1000 |
| `requisitionStatus` | string | §0 |
| `requisitionRequestedBy`, `requisitionRequestedAt` | string \| null | Người, lúc bấm yêu cầu cấp phát gần nhất |
| `createdAt`, `createdBy`, `updatedAt`, `updatedBy` | | Như [`catalog.md`](catalog.md) §0; không có `version` (không sửa) |
| `regulation` | object \| null | **Chỉ chi tiết.** `{ id, name, description, isActive }` |

## 2. `GET /api/v1/nong-nghiep/disease-diaries`

**Status:** DRAFT
**Quyền:** `nong-nghiep.disease-diaries.read`

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `page` · `pageSize` · `sortDescending` | `1` · `20` · `true` | Theo [`../README.md`](../README.md) §8 |
| `sortBy` | `recordedDate` | Allowlist: `recordedDate`, `householdName`, `diseaseName`, `plotName`, `seasonName`, `requisitionStatus`. Ngoài allowlist là 400 |
| `searchText` | — | Khớp một phần **tên nông hộ, tên vườn hoặc tên dịch bệnh** (`P2-Q51`), không phân biệt hoa thường và dấu. ≤ 100 ký tự |
| `seasonId`, `householdId`, `plotId`, `diseaseId` | — | Lọc theo id |
| `requisitionStatus` | — | Lặp được, HOẶC; ngoài bốn mã là `CORE.VALIDATION.FORMAT` |
| `recordedFrom` · `recordedTo` | — | `yyyy-MM-dd`, có thể chỉ một đầu, gồm cả hai biên. Đảo là `CORE.VALIDATION.DATE_RANGE_INVALID` ở khoá `RecordedTo` |

`data` = `{ items, page, pageSize, totalCount }`; `items[]` là §1 **không** có `regulation`. Lỗi: `CORE.VALIDATION.FAILED`, `CORE.AUTH.FORBIDDEN`.

## 3. `GET /api/v1/nong-nghiep/disease-diaries/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.disease-diaries.read`

`data` là §1 **đủ** field. Lỗi: `NONGNGHIEP.DISEASE_DIARY.NOT_FOUND` (404) — không có, của đơn vị khác, hay của hộ khác (tài khoản liên kết); `CORE.ROUTE.NOT_FOUND` khi `{id}` không phải uuid.

## 4. `POST /api/v1/nong-nghiep/disease-diaries` — Ghi nhật ký

**Status:** DRAFT
**Quyền:** `nong-nghiep.disease-diaries.create`

```json
{
  "seasonId": "0193a4d0-7b10-7a60-8c33-8b4a5f6e7d10",
  "householdId": "0193a4d0-4a10-7a60-8c33-8b4a5f6e7d21",
  "plotId": "0193a4d0-6c11-7a60-8c33-000000000001",
  "diseaseId": "0193a4d0-2f10-7a60-8c33-8b4a5f6e7d44",
  "recordedDate": "2027-04-08",
  "description": "Lá có đốm nâu"
}
```

| Field | Bắt buộc | Ghi chú |
| --- | :---: | --- |
| `seasonId` | ✔ | Mùa vụ **có**, trong phạm vi người gọi, `IN_SEASON` |
| `householdId` | ✔ (trừ tài khoản liên kết) | Hộ có vườn trong mùa vụ |
| `plotId` | ✔ | Vườn **đang gắn vào mùa vụ** và **của đúng nông hộ đó** (`NKDB-BR-03`) |
| `diseaseId` | ✔ | Dịch bệnh **có**, *Hoạt động* |
| `recordedDate` | ✔ | Không sau hôm nay (giờ Việt Nam), không trước `startDate` của mùa vụ (`NKDB-AC-02.5`, `02.6`) |
| `description` | | ≤ 1000 |

**201** `{ "id": "…" }` kèm `Location`; `requisitionStatus = NONE` (`NKDB-AC-02.7`). Lỗi trong `fieldErrors` (400):

| Khoá | `code` | Khi nào |
| --- | --- | --- |
| `SeasonId`, `HouseholdId`, `PlotId`, `DiseaseId`, `RecordedDate` | `CORE.VALIDATION.REQUIRED` | Vắng, rỗng, `Guid` rỗng (`HouseholdId` không bắt buộc với tài khoản liên kết) |
| `Description` | `CORE.VALIDATION.MAX_LENGTH` | Quá 1000 |
| `SeasonId` | `NONGNGHIEP.DISEASE_DIARY.SEASON_NOT_FOUND` · `…SEASON_NOT_IN_SEASON` | Mùa vụ không có / ngoài phạm vi; không `IN_SEASON` (`messageParams.Status`) |
| `HouseholdId` | `NONGNGHIEP.DISEASE_DIARY.HOUSEHOLD_NOT_FOUND` | Hộ không có / của hộ khác với tài khoản liên kết |
| `PlotId` | `NONGNGHIEP.DISEASE_DIARY.PLOT_NOT_IN_SEASON` | Vườn không thuộc mùa vụ hay không thuộc hộ đã chọn |
| `DiseaseId` | `NONGNGHIEP.DISEASE_DIARY.DISEASE_NOT_FOUND` · `…DISEASE_INACTIVE` | Dịch bệnh không có / ngừng hoạt động |
| `RecordedDate` | `NONGNGHIEP.DISEASE_DIARY.DATE_IN_FUTURE` · `…DATE_BEFORE_SEASON` | Ngoài khoảng cho phép |

Lỗi ngoài `fieldErrors`: `NONGNGHIEP.DISEASE_DIARY.HOUSEHOLD_INACTIVE` (422). Mã dùng chung: `CORE.AUTH.*`.

## 5. `POST /api/v1/nong-nghiep/disease-diaries/{id}/request-requisition` — Yêu cầu cấp phát vật tư

**Status:** DRAFT
**Quyền:** `nong-nghiep.disease-diaries.create` (Pha 3 sẽ đổi sang quyền thêm phiếu yêu cầu cấp phát)

Thân rỗng `{}`. Chỉ khi `requisitionStatus` là `NONE` hay `REJECTED` (`NKDB-AC-04.1`, `04.3`, `04.7`) → `PENDING`; ghi `requisitionRequestedBy`, `requisitionRequestedAt`. `PENDING`/`APPROVED`: `NONGNGHIEP.DISEASE_DIARY.INVALID_REQUISITION_STATUS` (422; `messageParams.Status`) — không tạo yêu cầu thứ hai (`NKDB-AC-04.4`). Tài khoản liên kết chỉ yêu cầu được cho nhật ký của hộ mình (hộ khác: `NOT_FOUND`). **200** `data: null`.
