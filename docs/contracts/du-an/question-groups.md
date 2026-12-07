---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Nhóm câu hỏi (module `nong-nghiep`, pha 6)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, lượt Pha 6 luồng B, 2026-11-28). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Controller — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/QuestionBankControllers.cs`, chuỗi `private const string QuestionGroupsRoute = NongNghiepRoutes.V1 + "/question-groups";`; thực thể — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/QuestionGroups/QuestionGroup.cs`, chuỗi `public sealed class QuestionGroup : CatalogEntity`; lệnh ghi — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/QuestionGroups/QuestionGroupCommands.cs`, chuỗi `internal sealed class DeleteQuestionGroupCommandHandler(`; đọc — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/QuestionGroups/EfQuestionGroupServices.cs`, chuỗi `internal sealed class EfQuestionGroupQueryService(`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/Phase6EndpointsTests.cs`, chuỗi `AGroupInASet_CannotBeDeleted_AndAFreeGroupCan_NCH_AC_01_6` (đọc mã 2026-11-28). Build xanh; test Docker chưa chạy ở lượt này | Người dùng áp script `0016__nong-nghiep__seed-khoa-quyen-pha-6.sql`, `0017__nong-nghiep__them-bang-kiem-soat-noi-bo-va-thong-bao.sql` (**chưa áp**; cần `0001`–`0006` trước) lên database dev, gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:`; hình dạng dưới đây không đổi. **Chưa gọi thử trên database dev** |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/nhom-cau-hoi/business-rules.md`](../../../spec/nong-nghiep/nhom-cau-hoi/business-rules.md). Màn: [`../../Design/Screens/74-nong-nghiep-nhom-cau-hoi-cau-hoi.md`](../../Design/Screens/74-nong-nghiep-nhom-cau-hoi-cau-hoi.md). Quyết định: [ADR-0177](../../adr/0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md). Khuôn: [`catalog.md`](catalog.md).

Đường dẫn `/api/v1/nong-nghiep/question-groups`; quyền `nong-nghiep.question-groups.{read,create,update,delete}`. **Theo khuôn [`catalog.md`](catalog.md) §0–§5** (hình dạng bản ghi chung, danh sách, chi tiết, thêm, sửa, xoá) — card này chỉ nêu **khác biệt**. **Không** có `export`, nhập tệp, thư viện mẫu (`NCH-BR-01`: nguồn không có nút).

## 0. Khác biệt so với khuôn danh mục

| Mục | Giá trị |
| --- | --- |
| Tiền tố mã lỗi `<TN>` | `QUESTION_GROUP` |
| Field riêng | `description` — `string \| null`, ≤ 1.000 ký tự (`CORE.VALIDATION.MAX_LENGTH`) |
| `source`, `libraryKey` | Có mặt do khuôn, **luôn** `ENTERPRISE` / `null` (nhóm câu hỏi không có thư viện) |
| `sortBy` | Chỉ allowlist chung: `code`, `name`, `source`, `isActive` |
| Bộ lọc | `searchText` (mã hoặc tên), `isActive`; `source` nhận nhưng vô nghĩa |
| `name` | Bắt buộc ≤ 200; được trùng. `code` bắt buộc ≤ 50, duy nhất trong đơn vị không phân biệt hoa thường (`CH-BR-05`) |

Thân `POST`: `{ "code": "NCH-01", "name": "Vệ sinh vườn", "description": null, "isActive": true }` → **201** `{ "id": "…" }` kèm `Location`. Thân `PUT`: thêm `version`. Mã trùng: `NONGNGHIEP.CATALOG.CODE_TAKEN` ở `fieldErrors.Code` (400).

## 1. `DELETE /api/v1/nong-nghiep/question-groups/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.question-groups.delete`

Nhóm đang nằm trong một **bộ câu hỏi chưa xoá** (kể cả bộ Ngừng hoạt động) không xoá được (`CH-BR-07`, `NCH-AC-01.6`): **422** `NONGNGHIEP.QUESTION_GROUP.IN_USE`, `messageParams`: `Name`, `SetCount`, `SetNames` (tối đa 5 tên, nối bằng `, `). Cách thay thế: `PUT` với `isActive = false` (nhóm không hiện ở hộp chọn nhóm khi lập bộ mới, bộ cũ giữ nguyên — `NCH-AC-01.7`). Xoá thành công: **200** `data: null` (xoá mềm, mã được giải phóng). Không có / đã xoá / của đơn vị khác: `NONGNGHIEP.QUESTION_GROUP.NOT_FOUND` (404).

## 2. Mã lỗi riêng

| Mã | HTTP | Khi nào |
| --- | --- | --- |
| `NONGNGHIEP.QUESTION_GROUP.NOT_FOUND` | 404 | Mở / sửa / xoá bản không có (`CH-TB-11`) |
| `NONGNGHIEP.QUESTION_GROUP.IN_USE` | 422 | §1 |

## Ghi chú cho FE

- Mã lỗi mã trùng của dự án là `NONGNGHIEP.CATALOG.CODE_TAKEN` (khuôn catalog), **không** `QUESTION_GROUP.CODE_DUPLICATE` như màn 74 đề xuất.
- Hộp *Chọn Nhóm câu hỏi từ danh mục* của màn lập bộ **không** gọi endpoint này mà gọi `GET question-sets/group-options` ([`question-sets.md`](question-sets.md) §8) — nhờ vậy người chỉ có quyền Thêm/Sửa bộ vẫn chọn được nhóm (`BCH-BR-09`).
