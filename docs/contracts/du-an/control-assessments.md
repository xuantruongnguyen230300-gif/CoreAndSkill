---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Contract card — Thực hiện đánh giá / phiếu đánh giá (module `nong-nghiep`, pha 6)

> 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG** (card viết TRƯỚC mã, lượt Pha 6 luồng B, 2026-11-28). Card giữ `Status: DRAFT` ([`../README.md`](../README.md) §3): chưa endpoint nào được gọi thử.
>
> | Có thật hôm nay | Sẽ thành |
> | --- | --- |
> | Controller — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/ControlControllers.cs`, chuỗi `private const string ControlAssessmentsRoute = NongNghiepRoutes.V1 + "/control-assessments";`; phiếu, bản chụp, chấm điểm — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Domain/ControlPlans/ControlAssessment.cs`, chuỗi `public sealed class ControlAssessment : BaseEntity, ITenantScoped, IHouseholdOwned`; lệnh ghi — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/ControlAssessments/ControlAssessmentCommands.cs`, chuỗi `internal sealed class CompleteControlAssessmentCommandHandler(`; đọc — `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Infrastructure/ControlAssessments/EfControlAssessmentServices.cs`, chuỗi `internal sealed class EfControlAssessmentQueryService(`; test — `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/Phase6DomainTests.cs`, chuỗi `Completing_GradesChoiceByTheSetEquality_ScaleByValueOverTen_AndSkipsNotApplicableAndFreeText_DG_AC_02_8` (đọc mã 2026-11-28). Build xanh; test Docker chưa chạy ở lượt này | Người dùng áp script `0016`, `0017` (**chưa áp**), gọi thử thật, thay ví dụ bằng response thật rồi lật `Status:`; hình dạng dưới đây không đổi. **Chưa gọi thử trên database dev** |
>
> Nghiệp vụ: [`../../../spec/nong-nghiep/thuc-hien-danh-gia/business-rules.md`](../../../spec/nong-nghiep/thuc-hien-danh-gia/business-rules.md) — **nguồn không có màn**, toàn bộ là giả định `P6-Q09`. Quyết định: [ADR-0177](../../adr/0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md), [ADR-0179](../../adr/0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md). Card đi cùng: [`control-plans.md`](control-plans.md), [`question-sets.md`](question-sets.md). Tham số danh sách, `fieldErrors` theo [`../README.md`](../README.md) §8 và [`catalog.md`](catalog.md) §0.

Đường dẫn `/api/v1/nong-nghiep/control-assessments`; quyền `nong-nghiep.control-assessments.{read,perform}`. Không có `POST`/`DELETE` tạo, xoá phiếu: phiếu do **Chốt kế hoạch** sinh ([`control-plans.md`](control-plans.md) §6).

## 0. Mô hình

| `status` | Nhãn | Ghi chú |
| --- | --- | --- |
| `NOT_STARTED` | Chưa làm | Mới sinh lúc chốt; chưa có dòng trả lời |
| `IN_PROGRESS` | Đang làm | Sau `start`; có bản chụp câu hỏi |
| `COMPLETED` | Đã hoàn thành | Khoá: không sửa, không làm lại |

- **Chỉ XEM không đổi trạng thái** (`DG-AC-02.1b`, `DG-BR-08`): `GET` luôn không ghi. Chuyển `NOT_STARTED → IN_PROGRESS` chỉ bằng lệnh `start` (§4); phiếu đầu tiên được mở đưa kế hoạch `PENDING → IN_PROGRESS`.
- **Bản chụp** (`DG-BR-05`): `start` dựng một dòng cho mỗi câu của bộ theo thứ tự nhóm → câu, chép nhóm, trọng số nhóm, nội dung, loại, đáp án, mức độ, hướng dẫn chấm, và cấu hình tính điểm (`scoringMethod`, `passThreshold`) lúc đó. Sửa bộ/câu gốc sau đó không đổi phiếu.
- **Ai làm được** (`DG-BR-02`): `perform` **và** là người phụ trách của kế hoạch (`isAssessor`) — người khác nhận `NONGNGHIEP.CONTROL_ASSESSMENT.NOT_ASSESSOR` (403); kế hoạch không ở `PENDING`/`IN_PROGRESS` (Mới, Hoàn thành, Hủy): `NONGNGHIEP.CONTROL_ASSESSMENT.PLAN_NOT_OPEN` (422, `messageParams.Status`). **Xem** (`read`) không cần là người phụ trách (`DG-AC-01.2`). Tài khoản liên kết nông hộ **không** làm phiếu: `NONGNGHIEP.SCOPE.LINKED_ACCOUNT_READ_ONLY` (403); chỉ thấy phiếu **của hộ mình**, phiếu hộ khác là `NOT_FOUND` (`CH-BR-13`).
- **Câu trả lời** theo loại: `SINGLE_CHOICE` đúng 1 chỉ số trong `selectedOptions`; `MULTI_CHOICE` ≥ 1 chỉ số không lặp; chỉ số tính từ **0** theo thứ tự `options`; `FREE_TEXT` — `text` ≤ 1.000; `SCALE` — `number` nguyên 1–10. `notApplicable = true` thì mọi giá trị khác bị bỏ.
- **Chấm điểm** (lúc hoàn thành; công thức ở [`question-sets.md`](question-sets.md) §0): câu chọn có đáp án đúng — đúng khi tập chọn **bằng** tập đáp án đúng (1/0); `SCALE` — giá trị ÷ 10; văn bản tự do, câu không bật đáp án đúng, câu *Không áp dụng* không chấm. `scorePercent` (0–100, 2 số thập phân), `passed = scorePercent ≥ passThreshold` (`DG-AC-02.10`). Bộ không còn câu chấm được: `scorePercent = 0`.
- **Hoàn thành** cần **mọi câu** có trả lời hoặc `notApplicable` (`DG-AC-02.7`); lưu nháp không bắt. Phiếu cuối cùng của kế hoạch hoàn thành thì kế hoạch `COMPLETED` trong cùng giao dịch (`DG-AC-02.12`).
- `isCorrect` của đáp án và của câu, `credit` chỉ trả khi phiếu `COMPLETED` — không lộ đáp án trong lúc làm.

## 1. `GET /api/v1/nong-nghiep/control-assessments` — danh sách phiếu

**Status:** DRAFT
**Quyền:** `nong-nghiep.control-assessments.read`

| Tham số | Mặc định | Ghi chú |
| --- | --- | --- |
| `page` · `pageSize` · `sortDescending` | `1` · `20` · `false` | Theo [`../README.md`](../README.md) §8 |
| `sortBy` | `householdCode` | Allowlist: `householdCode`, `householdName`, `plannedDate`, `status`, `scorePercent`, `completedAt` |
| `searchText` | — | Khớp mã hoặc tên nông hộ, không phân biệt hoa thường và dấu. ≤ 100 |
| `controlPlanId` | — | Phiếu của một kế hoạch (`DG-US-01`, `DG-AC-03.1`) |
| `householdId` | — | Các lần đánh giá của một nông hộ qua nhiều kế hoạch (`DG-AC-03.2`) |
| `status` | — | `NOT_STARTED`, `IN_PROGRESS`, `COMPLETED` |

`items[]`: `{ "id", "controlPlanId", "controlPlanCode", "controlPlanName", "controlPlanStatus", "householdId", "householdCode", "householdName", "productionGroupName", "plannedDate", "status", "scorePercent", "passed", "startedAt", "completedAt" }`.

## 2. `GET /api/v1/nong-nghiep/control-assessments/{id}` — chi tiết

**Status:** DRAFT
**Quyền:** `nong-nghiep.control-assessments.read`

`data`: các field của dòng §1 cộng `scoringMethod`, `passThreshold`, `note`, `isAssessor`, `groups` (rỗng khi `NOT_STARTED`) và `groupScores`:

```json
{ "groups": [{ "groupId": "…", "groupName": "Vệ sinh vườn", "weight": 60,
    "questions": [{ "questionId": "…", "code": "Q-001", "content": "…", "type": "SINGLE_CHOICE", "scoringGuide": null, "level": "SECONDARY", "isScorable": true,
      "options": [{ "text": "Có", "isCorrect": null }, { "text": "Không", "isCorrect": null }],
      "isNotApplicable": false, "selectedOptions": [0], "answerText": null, "answerNumber": null, "isCorrect": null, "credit": null }] }],
  "groupScores": [{ "groupId": "…", "groupName": "Vệ sinh vườn", "scorePercent": 75.00, "weight": 60 }] }
```

- `isScorable` (luôn trả, cả lúc đang làm): câu có vào điểm hay không — câu chọn có bật đáp án đúng, hoặc câu `SCALE` (`BCH-BR-04`). `false` với `FREE_TEXT` và câu chọn không bật đáp án đúng; FE chỉ hiện ô *Không áp dụng* cho câu `isScorable = true`.
- `groupScores` (bảng *Điểm theo nhóm*): một dòng mỗi nhóm, theo thứ tự `groups`; **rỗng** khi phiếu chưa `COMPLETED` (không lộ đúng/sai lúc đang làm). `scorePercent` = tỷ lệ đạt của nhóm = Σ điểm câu ÷ số câu chấm của nhóm × 100, làm tròn 2 số thập phân — đúng thành phần mà cách tính *theo nhóm* dùng (`BCH-BR-04`); `null` khi nhóm không còn câu chấm nào (mọi câu *Không áp dụng* hoặc không chấm được). `weight` là trọng số nhóm trong bản chụp (`null` khi bộ không tính theo nhóm), **chưa** cộng phần chia lại của nhóm 100% N/A. Trả cho mọi `scoringMethod`.

Lỗi: `NONGNGHIEP.CONTROL_ASSESSMENT.NOT_FOUND` (404).

## 3. `GET /api/v1/nong-nghiep/control-assessments/summary?controlPlanId=…` — thẻ kết quả

**Status:** DRAFT
**Quyền:** `nong-nghiep.control-assessments.read`

`data` = `{ "total", "notStarted", "inProgress", "completed", "passed", "failed", "averageScore" }` — `averageScore` là trung bình `scorePercent` của phiếu `COMPLETED` (null khi chưa có); theo phạm vi người xem. `controlPlanId` bắt buộc (`CORE.VALIDATION.REQUIRED`).

## 4. `POST /api/v1/nong-nghiep/control-assessments/{id}/start` — Bắt đầu phiếu

**Status:** DRAFT
**Quyền:** `nong-nghiep.control-assessments.perform` và là người phụ trách

Không thân. `NOT_STARTED` → `IN_PROGRESS` (dựng bản chụp); đã `IN_PROGRESS` thì không làm gì (mở lại thấy câu trả lời — `DG-AC-02.6`). **200** `data: null`. Lỗi: `NOT_ASSESSOR` (403), `PLAN_NOT_OPEN` (422), `NONGNGHIEP.CONTROL_ASSESSMENT.INVALID_STATUS` (đã `COMPLETED`), `NO_QUESTION` (bộ không có câu nào), `LINKED_ACCOUNT_READ_ONLY` (403), `NOT_FOUND`.

## 5. `PUT /api/v1/nong-nghiep/control-assessments/{id}` — Lưu nháp

**Status:** DRAFT
**Quyền:** `nong-nghiep.control-assessments.perform` và là người phụ trách

```json
{ "note": "Vườn sạch", "answers": [{ "questionId": "…", "notApplicable": false, "selectedOptions": [0], "text": null, "number": null }] }
```

Ghi **đè** câu trả lời của các câu có trong `answers`; câu vắng giữ nguyên; `note` thay ghi chú cả phiếu (≤ 1.000). **200** `data: null`. Lỗi `fieldErrors` khoá `Answers[<questionId>]`: `NONGNGHIEP.CONTROL_ASSESSMENT.ANSWER_INVALID` (sai kiểu/miền), `…QUESTION_UNKNOWN` (câu không thuộc phiếu); `Note` `NOTE_TOO_LONG`; `INVALID_STATUS` (phiếu `NOT_STARTED` hay `COMPLETED` — `DG-AC-02.11`); `NOT_ASSESSOR`, `PLAN_NOT_OPEN`.

## 6. `POST /api/v1/nong-nghiep/control-assessments/{id}/complete` — Hoàn thành

**Status:** DRAFT
**Quyền:** `nong-nghiep.control-assessments.perform` và là người phụ trách

Thân như §5 (lưu rồi hoàn thành trong một giao dịch). Còn câu chưa trả lời (và không `notApplicable`): **400** `CORE.VALIDATION.FAILED` với `fieldErrors["Answers[<questionId>]"]` = `NONGNGHIEP.CONTROL_ASSESSMENT.ANSWER_REQUIRED` cho **từng** câu thiếu (`DG-TB-01`). Thành công: **200** `data: null`; đọc lại §2 để lấy `scorePercent`, `passed`. Lỗi khác như §5.

## Ghi chú cho FE

- Không có màn riêng trong nguồn: màn 76 mở phiếu từ chi tiết kế hoạch ([`control-plans.md`](control-plans.md) §3, `households[].assessmentId`).
- Nút *Thực hiện* chỉ hiện khi có `perform`, `isAssessor` và phiếu/kế hoạch ở trạng thái làm được; tài khoản liên kết nông hộ chỉ xem.
