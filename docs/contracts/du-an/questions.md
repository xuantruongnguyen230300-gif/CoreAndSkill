---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Câu hỏi / ngân hàng câu hỏi (module `nong-nghiep`, pha 6)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, lượt Pha 6 luồng B, 2026-11-28). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Controller — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/QuestionBankControllers.cs`, chuỗi `private const string QuestionsRoute = NongNghiepRoutes.V1 + "/questions";`; thực thể và luật đáp án — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/Questions/Question.cs`, chuỗi `public sealed class Question : BaseEntity, ITenantScoped`; lệnh ghi, nhập — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Questions/QuestionCommands.cs`, chuỗi `internal sealed class ImportQuestionCommandHandler(`; xuất, xem trước — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Questions/QuestionQueries.cs`, chuỗi `internal static class QuestionExport`; đọc, định nghĩa nhập — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/Questions/EfQuestionServices.cs`, chuỗi `internal sealed class QuestionImportDefinition(`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/Phase6DomainTests.cs`, chuỗi `ChoiceQuestions_NeedTwoToTenDistinctOptions_CQ_AC_02_5_02_6_02_7` (đọc mã 2026-11-28). Build xanh; test Docker chưa chạy ở lượt này | Người dùng áp script `0016`, `0017` (**chưa áp**), gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:`; hình dạng dưới đây không đổi. **Chưa gọi thử trên database dev** |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/cau-hoi/business-rules.md`](../../../spec/nong-nghiep/cau-hoi/business-rules.md). Màn: [`../../Design/Screens/74-nong-nghiep-nhom-cau-hoi-cau-hoi.md`](../../Design/Screens/74-nong-nghiep-nhom-cau-hoi-cau-hoi.md). Quyết định: [ADR-0177](../../adr/0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md), [ADR-0158](../../adr/0158-nhap-tep-dung-chung-dinh-nghia-anh-xa-dong-sang-lenh-tao-co-san-them-tep-mau-va-kiem-truoc-khong-ghi-thuc-hien-van-chay-nen-chi-them-moi-hop-nhap-chung-nhan-nguon-qua-ham.md). Tham số danh sách, `fieldErrors`, `version`, xuất, nhập theo [`../README.md`](../README.md) §8, [`catalog.md`](catalog.md) §0, §6, §7 và [`../exports.md`](../exports.md).

Đường dẫn `/api/v1/nong-nghiep/questions`; quyền `nong-nghiep.questions.{read,create,update,delete,export,import}`. Nhập cần **cả** `import` và `create` (`CH-BR-08`).

## 0. Mô hình

Câu hỏi **không** theo khuôn `CatalogEntity` (cột `name` của khuôn chỉ 200; nội dung câu tới 1.000) nên **không** có `source`, `libraryKey`, tên riêng. Mã duy nhất trong đơn vị không phân biệt hoa thường (`CH-BR-05`).

| `type` | Nhãn | Đáp án | Chấm điểm |
| --- | --- | --- | --- |
| `SINGLE_CHOICE` | Chọn 1 đáp án | 2–10 đáp án không trùng chữ | Chỉ khi `hasCorrectAnswer`: đúng khi chọn đúng đáp án đúng (1 điểm) |
| `MULTI_CHOICE` | Chọn nhiều đáp án | như trên | Chỉ khi `hasCorrectAnswer`: đúng khi tập chọn **bằng** tập đáp án đúng |
| `FREE_TEXT` | Văn bản tự do | không | Không chấm |
| `SCALE` | Thang điểm | không | Số nguyên **1–10**, **được chấm**: điểm câu = giá trị ÷ 10 × điểm tối đa (mặc định 1) (`CQ-BR-04`, `P6-Q19`) |

- Công tắc `hasCorrectAnswer` bật: `SINGLE_CHOICE` đúng **một** đáp án `isCorrect`, `MULTI_CHOICE` ≥ 1. Tắt: không đáp án nào đúng (máy chủ ép `isCorrect = false`), câu không chấm (`CQ-BR-03`). Với `FREE_TEXT`, `SCALE`: `options` bị bỏ và `hasCorrectAnswer` luôn `false` (đổi loại sang các loại này bỏ đáp án — `CQ-AC-03.3`).
- Máy chủ nhận cả nhãn tiếng Việt ở `type` (`Chọn 1 đáp án`, …, không phân biệt hoa thường và dấu); response luôn trả mã.
- **Khoá nội dung** (`CQ-BR-05`): câu nằm trong bộ câu hỏi gắn kế hoạch **đã từng chốt** thì chỉ `isActive` và `scoringGuide` đổi được; đổi `code`, `content`, `type`, `hasCorrectAnswer` hay đáp án là `NONGNGHIEP.QUESTION.LOCKED` (422). Chi tiết trả `isLocked`.
- **Xoá**: câu đang nằm trong bộ chưa xoá không xoá được (`NONGNGHIEP.QUESTION.IN_USE`).

## 1. Hình dạng một câu

| Field | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | string (uuid) | |
| `code` | string | ≤ 50 |
| `content` | string | ≤ 1.000, bắt buộc |
| `type` | string | §0 |
| `hasCorrectAnswer` | boolean | |
| `scoringGuide` | string \| null | Hướng dẫn chấm, ≤ 1.000 |
| `options` | array | `[{ "text": "Có", "isCorrect": true }]`, theo thứ tự nhập; mỗi `text` ≤ 500. Rỗng với `FREE_TEXT`, `SCALE` |
| `isActive` | boolean | |
| `isLocked` | boolean \| null | Chỉ ở chi tiết; `null` ở danh sách và xem trước |
| `createdAt`, `createdBy`, `updatedAt`, `updatedBy`, `version` | | Như [`catalog.md`](catalog.md) §0 |

## 2. `GET /api/v1/nong-nghiep/questions`

**Status:** DRAFT
**Quyền:** `nong-nghiep.questions.read`

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `page` · `pageSize` · `sortDescending` | `1` · `20` · `false` | Theo [`../README.md`](../README.md) §8 |
| `sortBy` | `code` | Allowlist: `code`, `content`, `type`, `isActive`. Ngoài allowlist là 400 |
| `searchText` | — | Khớp một phần **mã hoặc nội dung**, không phân biệt hoa thường và dấu (`CQ-AC-01.2`). ≤ 100 ký tự |
| `type` | — | Một trong bốn mã (nhận cả nhãn); ngoài miền là `CORE.VALIDATION.FORMAT` |
| `isActive` | — | |

`data` = `{ items, page, pageSize, totalCount }`; `items[]` là §1 (đáp án nạp theo lô, không N+1).

## 3. `GET /api/v1/nong-nghiep/questions/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.questions.read`

`data` là §1 đủ field kèm `isLocked`. Lỗi: `NONGNGHIEP.QUESTION.NOT_FOUND` (404).

## 4. `POST /api/v1/nong-nghiep/questions`

**Status:** DRAFT
**Quyền:** `nong-nghiep.questions.create`

```json
{ "code": "Q-001", "content": "Vườn có nhật ký phun thuốc không?", "type": "SINGLE_CHOICE", "hasCorrectAnswer": true, "scoringGuide": null,
  "options": [{ "text": "Có", "isCorrect": true }, { "text": "Không", "isCorrect": false }], "isActive": true }
```

**201** `{ "id": "…" }` kèm `Location`. Lỗi `fieldErrors` (400/422): `Code`, `Content`, `Type` `CORE.VALIDATION.REQUIRED`/`MAX_LENGTH`/`FORMAT`; `Options[i].Text` rỗng; **luật đáp án** ở khoá `Options`: `NONGNGHIEP.QUESTION.OPTIONS_MIN` (< 2), `OPTIONS_MAX` (> 10), `OPTION_DUPLICATE`, `CORRECT_COUNT`, `OPTION_TEXT_REQUIRED`; mã trùng `NONGNGHIEP.CATALOG.CODE_TAKEN` ở `Code`.

## 5. `PUT /api/v1/nong-nghiep/questions/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.questions.update`

Thân như §4 cộng `version`. **THAY** toàn bộ đáp án. **200** `data: null`. Lỗi: như §4; `NONGNGHIEP.QUESTION.NOT_FOUND` (404); `CORE.CONCURRENCY.CONFLICT` (409); `NONGNGHIEP.QUESTION.LOCKED` (422, §0).

## 6. `DELETE /api/v1/nong-nghiep/questions/{id}`

**Status:** DRAFT
**Quyền:** `nong-nghiep.questions.delete`

**200** `data: null` (xoá mềm kéo theo đáp án). Lỗi: `NONGNGHIEP.QUESTION.IN_USE` (422, `messageParams`: `Code`, `SetCount`, `SetNames`), `NOT_FOUND`.

## 7. Xuất, nhập tệp

- `GET /api/v1/nong-nghiep/questions/export` — quyền `questions.export`; mang `X-XSRF-TOKEN` như lệnh ghi. Cùng bộ lọc §2 (trừ phân trang), `format` (`csv`/`xlsx`), `columns`. Tệp tiếng Việt, **cùng cột như tệp mẫu nhập**: `code`, `content`, `type`, `scoringGuide`, `option1`…`option10`, `correctAnswers` (số thứ tự đáp án đúng nối `;`, ví dụ `1;3`), thêm `isActive`.
- `POST …/import/template`, `POST …/import` — theo [`catalog.md`](catalog.md) §7; loại việc `nong-nghiep.question.import`. Cột tệp = tham số `ImportQuestionCommand`: `code`✔, `content`✔, `type`✔ (mã hoặc nhãn), `scoringGuide`, `option1`…`option10`, `correctAnswers`. Ô đáp án trống bị bỏ; số trong `correctAnswers` là số **của ô** (Đáp án N); có số thì bật công tắc đáp án đúng; số ngoài 1–10, không phải số, hay trỏ vào ô trống là dòng lỗi `NONGNGHIEP.QUESTION.IMPORT_CORRECT_INVALID` ở cột `correctAnswers`. Chỉ thêm mới; dòng trùng mã là dòng lỗi, câu có sẵn không đổi (`CQ-AC-05.6`). Mọi câu nhập vào Hoạt động.

## 8. `POST /api/v1/nong-nghiep/questions/preview` — Xem trước

**Status:** DRAFT
**Quyền:** `nong-nghiep.questions.read`

Thân như §4 (không `isActive`, `code` tuỳ chọn): `{ "content": "…", "type": "MULTI_CHOICE", "hasCorrectAnswer": true, "options": [ … ] }`. Chạy **cùng bộ kiểm** với Thêm/Sửa nhưng **không lưu gì** (`CQ-AC-02.9`). **200** `data` là §1 đã chuẩn hoá (loại thành mã, chữ gộp khoảng trắng, đáp án bị bỏ ở loại không chọn; `id` rỗng, `isLocked`/`version` rỗng). Lỗi như §4.

## Ghi chú cho FE

- Bốn mã lỗi đáp án đi trong `fieldErrors.Options` — đặt ở khối đáp án.
- Hộp chọn câu của màn lập bộ gọi `GET question-sets/question-options` ([`question-sets.md`](question-sets.md) §9), không gọi §2.
