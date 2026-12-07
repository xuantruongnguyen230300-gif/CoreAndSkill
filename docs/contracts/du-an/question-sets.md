---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Bộ câu hỏi (module `nong-nghiep`, pha 6)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, lượt Pha 6 luồng B, 2026-11-28). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Controller — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/QuestionBankControllers.cs`, chuỗi `private const string QuestionSetsRoute = NongNghiepRoutes.V1 + "/question-sets";`; thực thể — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/QuestionSets/QuestionSet.cs`, chuỗi `public sealed class QuestionSet : CatalogEntity`; ba cách tính điểm — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/QuestionSets/QuestionScoring.cs`, chuỗi `public static class QuestionScoring`; bộ kiểm cấu trúc — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/QuestionSets/QuestionSetSupport.cs`, chuỗi `internal static class QuestionSetStructureChecker`; lệnh ghi — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/QuestionSets/QuestionSetCommands.cs`, chuỗi `internal sealed class UpdateQuestionSetCommandHandler(`; hộp chọn — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/QuestionSets/QuestionSetOptionQueries.cs`, chuỗi `internal static class QuestionBankAccess`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/QuestionScoringTests.cs`, chuỗi `ByLevel_PrimaryRightSecondaryWrong_Is66Point67_BCH_AC_03_9` (đọc mã 2026-11-28). Build xanh; test Docker chưa chạy ở lượt này | Người dùng áp script `0016`, `0017` (**chưa áp**), gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:`; hình dạng dưới đây không đổi. **Chưa gọi thử trên database dev** |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/bo-cau-hoi/business-rules.md`](../../../spec/nong-nghiep/bo-cau-hoi/business-rules.md). Màn: [`../../Design/Screens/75-nong-nghiep-bo-cau-hoi.md`](../../Design/Screens/75-nong-nghiep-bo-cau-hoi.md). Quyết định: [ADR-0177](../../adr/0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md). Khuôn: [`catalog.md`](catalog.md); xuất: [`../exports.md`](../exports.md).

Đường dẫn `/api/v1/nong-nghiep/question-sets`; quyền `nong-nghiep.question-sets.{read,create,update,delete,export}`. **Không** nhập tệp (nguồn chỉ có *Xuất dữ liệu*).

## 0. Mô hình

Bộ = thông tin chung + **cây nhóm → câu**. Khuôn `CatalogEntity` (mã, tên, `isActive`; `source`/`libraryKey` có mặt do khuôn, luôn `ENTERPRISE`/`null`).

| Field | Miền |
| --- | --- |
| `controlType` | `SURVEY` Khảo sát nông hộ · `INSPECTION` Kiểm tra, giám sát · `RISK_ASSESSMENT` Đánh giá rủi ro · `INTERNAL_AUDIT` Thanh tra nội bộ (nhận cả nhãn) |
| `passThreshold` | Số nguyên 0–100 (%), bắt buộc. Phiếu **Đạt** khi điểm ≥ ngưỡng |
| `scoringMethod` | `NONE` Không áp dụng trọng số · `BY_GROUP` Trọng số theo nhóm · `BY_LEVEL` Trọng số theo mức độ (nhận cả nhãn) |
| `groups[].weight` | Số nguyên 0–100; **chỉ khi** `BY_GROUP`, tổng các nhóm **bằng 100**. Cách tính khác: bỏ qua (lưu `null`) |
| `groups[].items[].level` | `PRIMARY` Chính yếu · `SECONDARY` Thứ yếu; **mặc định `SECONDARY`** (vắng/trống → `SECONDARY`), chỉ dùng khi `BY_LEVEL`; giá trị đã chọn được **giữ** khi đổi cách tính (`BCH-AC-02.15`) |

**Cách tính điểm** (`BCH-BR-04`; điểm làm tròn 2 chữ số, xa số 0). Điểm một câu: chọn đúng 1 / sai 0; `SCALE` = giá trị ÷ 10; văn bản tự do, câu chọn tắt đáp án đúng, câu *Không áp dụng* **không vào cả tử lẫn mẫu**.

| `scoringMethod` | Công thức |
| --- | --- |
| `NONE` | Σ điểm câu ÷ số câu chấm được × 100% |
| `BY_GROUP` | Σ(tỷ lệ đạt nhóm × trọng số nhóm); nhóm không còn câu chấm nào (toàn N/A) thì trọng số của nó chia **đều** cho các nhóm còn lại |
| `BY_LEVEL` | Σ(điểm câu × trọng số mức) ÷ Σ(điểm tối đa × trọng số mức) × 100%, trọng số **cố định** `PRIMARY` 2, `SECONDARY` 1 (không có hai ô % nhập tay — `P6-Q18`) |

**Cấu trúc hợp lệ** (`BCH-BR-02`): ≥ 1 nhóm; mỗi nhóm ≥ 1 câu; mỗi nhóm/câu **một lần** trong một bộ; nhóm, câu chọn từ danh mục **Hoạt động** (nhóm/câu bộ đã có sẵn được giữ dù đã ngừng); ≥ 1 câu chấm được điểm (`BCH-AC-03.10`). Máy chủ trả **mọi chỗ sai một lượt** trong `fieldErrors`, khoá có chỉ số:

| Khoá | Mã | Khi nào |
| --- | --- | --- |
| `Groups` | `NONGNGHIEP.QUESTION_SET.NO_GROUP` | Không có nhóm |
| `Groups` | `NONGNGHIEP.QUESTION_SET.NO_SCORABLE_QUESTION` | Không câu nào chấm được |
| `Groups` | `NONGNGHIEP.QUESTION_SET.WEIGHT_SUM` | `BY_GROUP` mà tổng trọng số ≠ 100 |
| `Groups[i].Weight` | `CORE.VALIDATION.REQUIRED` | `BY_GROUP` mà nhóm thiếu trọng số |
| `Groups[i].Items` | `NONGNGHIEP.QUESTION_SET.EMPTY_GROUP` | Nhóm không câu |
| `Groups[i].QuestionGroupId` | `…DUPLICATE_GROUP`, `…REFERENCE_NOT_FOUND`, `…INACTIVE_REFERENCE` | Trùng nhóm / không có thật / đã ngừng (kèm `messageParams.Code`) |
| `Groups[i].Items[j].QuestionId` | `…DUPLICATE_QUESTION`, `…REFERENCE_NOT_FOUND`, `…INACTIVE_REFERENCE` | Như trên, cho câu |

**Khoá nội dung** (`BCH-BR-06`): bộ gắn kế hoạch **đã từng chốt** chỉ đổi được `name`, `note`, `isActive`; đổi ô khác là `NONGNGHIEP.QUESTION_SET.LOCKED` (422). Chi tiết trả `isLocked`.

## 1. Hình dạng một bộ

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id`, `code`, `name`, `isActive` | | `code` ≤ 50, `name` ≤ 200 |
| `controlType`, `passThreshold`, `scoringMethod` | | §0 |
| `note` | string \| null | ≤ 1.000 |
| `groupCount`, `questionCount` | integer | Số nhóm; **tổng số câu** của mọi nhóm (cột *Số câu hỏi*, `BCH-BR-05`) — tính khi đọc |
| `isLocked` | boolean \| null | Chỉ ở chi tiết |
| `groups` | array \| null | Chỉ ở chi tiết, theo thứ tự lưu: `[{ "questionGroupId", "code", "name", "groupIsActive", "weight", "items": [{ "questionId", "questionCode", "questionContent", "questionType", "scorable", "questionIsActive", "level" }] }]` |
| `createdAt`, `createdBy`, `updatedAt`, `updatedBy`, `version` | | Như [`catalog.md`](catalog.md) §0 |

## 2. `GET /api/v1/nong-nghiep/question-sets`

**Status:** DRAFT
**Quyền:** `nong-nghiep.question-sets.read`

`page` · `pageSize` · `sortDescending` theo [`../README.md`](../README.md) §8; `sortBy` mặc định `code`, allowlist `code`, `name`, `controlType`, `questionCount`, `createdAt`, `isActive`; `searchText` khớp mã hoặc tên (không phân biệt hoa thường và dấu, ≤ 100); lọc `controlType` (bốn mã, nhận nhãn), `isActive`. `items[]` là §1 **không** có `groups`/`isLocked`.

## 3. `GET /api/v1/nong-nghiep/question-sets/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.question-sets.read`

`data` là §1 đủ field. Lỗi: `NONGNGHIEP.QUESTION_SET.NOT_FOUND` (404).

## 4. `POST /api/v1/nong-nghiep/question-sets`

**Status:** DRAFT
**Quyền:** `nong-nghiep.question-sets.create`

```json
{ "code": "BCH-01", "name": "Đánh giá vườn rau", "controlType": "INSPECTION", "passThreshold": 70, "scoringMethod": "BY_LEVEL", "note": null, "isActive": true,
  "groups": [{ "questionGroupId": "…", "weight": null, "items": [{ "questionId": "…", "level": "PRIMARY" }, { "questionId": "…", "level": null }] }] }
```

**201** `{ "id": "…" }` kèm `Location`. Lỗi: `fieldErrors` §0; `Code`, `Name`, `ControlType`, `ScoringMethod`, `PassThreshold` `CORE.VALIDATION.REQUIRED`/`MAX_LENGTH`/`FORMAT`; `PassThreshold` ngoài 0–100: `NONGNGHIEP.QUESTION_SET.THRESHOLD_INVALID`; mã trùng `NONGNGHIEP.CATALOG.CODE_TAKEN`.

## 5. `PUT /api/v1/nong-nghiep/question-sets/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.question-sets.update`

Thân như §4 cộng `version`; **THAY** cả cây (cây không đổi thì giữ dòng cũ). **200** `data: null`. Lỗi: như §4; `NOT_FOUND` (404); `CORE.CONCURRENCY.CONFLICT` (409); `NONGNGHIEP.QUESTION_SET.LOCKED` (422).

## 6. `DELETE` và xuất

- `DELETE /api/v1/nong-nghiep/question-sets/{id}` — quyền `question-sets.delete`. Bộ gắn **kế hoạch bất kỳ** (kể cả Mới, Hủy) không xoá được: **422** `NONGNGHIEP.QUESTION_SET.IN_USE`, `messageParams`: `Name`, `PlanCount`, `PlanNames` (tối đa 5). Xoá được: **200**; nhóm và câu gốc **không** bị xoá theo (`BCH-AC-04.5`).
- `GET /api/v1/nong-nghiep/question-sets/export` — quyền `question-sets.export`, mang `X-XSRF-TOKEN`. Cùng bộ lọc §2, `format`, `columns`: `code`, `name`, `controlType`, `questionCount`, `passThreshold`, `scoringMethod`, `createdAt` (`dd/MM/yyyy`), `isActive` — tiếng Việt (`BCH-AC-05.1`).

## 7. `GET /api/v1/nong-nghiep/question-sets/suggest-code` — Đặt mã tự động

**Status:** DRAFT
**Quyền:** `nong-nghiep.question-sets.create`

`data` = `{ "code": "BCH-0001" }` — mã `BCH-nnnn` chưa dùng; số thứ tự đếm cả bộ đã xoá. Người dùng sửa được; nhỏ nhất vẫn có thể trùng nếu hai người xin cùng lúc — trùng là `CODE_TAKEN` lúc lưu (`BCH-AC-02.11`, quy ước mã `P1-Q09` là giả định).

## 8. `GET /api/v1/nong-nghiep/question-sets/group-options` — Hộp chọn nhóm câu hỏi

**Status:** DRAFT
**Quyền:** cổng `nong-nghiep.question-sets.read`; **handler** đòi thêm có `question-sets.create` **hoặc** `question-sets.update` (`BCH-BR-09`, `BCH-AC-02.16`) — người chỉ có `read` nhận `CORE.AUTH.FORBIDDEN` (403)

Tham số: `page`, `pageSize`, `searchText` (mã hoặc tên). Trả **nhóm câu hỏi Hoạt động** (hình dạng của [`question-groups.md`](question-groups.md) §0), sắp theo mã. Người có quyền Thêm/Sửa bộ **không cần** `question-groups.read`.

## 9. `GET /api/v1/nong-nghiep/question-sets/question-options` — Hộp chọn câu hỏi

**Status:** DRAFT
**Quyền:** như §8

Tham số: `page`, `pageSize`, `searchText` (mã hoặc nội dung), `type`. Trả **câu hỏi Hoạt động** (hình dạng [`questions.md`](questions.md) §1, kèm đáp án), sắp theo mã. Không cần `questions.read`.

## Ghi chú cho FE

- Ô *Mức độ* ở dòng câu chỉ hiện khi chọn `BY_LEVEL`; vẫn gửi `level` đã chọn khi đổi sang cách tính khác để không mất.
- Công thức hiển thị dưới ô cách tính là của FE (bảng dịch); máy chủ chỉ trả mã.
