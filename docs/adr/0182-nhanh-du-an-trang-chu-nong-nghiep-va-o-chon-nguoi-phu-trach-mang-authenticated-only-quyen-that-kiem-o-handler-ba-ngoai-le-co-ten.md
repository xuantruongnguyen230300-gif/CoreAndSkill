---
kind: quyet-dinh
scope: du-an
verified: chua-doi-chieu
---

# ADR-0182 — Nhánh dự án: `GET /api/v1/nong-nghiep/home/overview`, `GET …/home/farmer` và `GET …/staff-options` mang `[AuthenticatedOnly]`, quyền thật kiểm ở handler — ba ngoại lệ có tên của mức đó; không khoá riêng cho trang chủ, không mức phân quyền mới, không phép *hoặc* ở Core

> **Trạng thái:** Đã chấp nhận (2026-11-28)

## Bối cảnh

Ba action của module `nong-nghiep` đã có mã và test. Cả ba đều mang `[AuthenticatedOnly]` và có chú thích *chờ ADR của kiến trúc sư*. Đọc mã ngày 2026-11-28:

| Action | Mã | Cổng thật | Vì sao không dùng `[RequirePermission]` |
| --- | --- | --- | --- |
| `GET /api/v1/nong-nghiep/home/overview` | `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/HomeControllers.cs`, chuỗi `[HttpGet("overview")]` | Mỗi khối đòi `read` của tài nguyên nguồn; thiếu quyền thì khối đó `null`: `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/Home/HomeQueries.cs`, chuỗi `granted.Contains(NongNghiepPermissions.SeasonsRead)` | TC-BR-01 ([`../../spec/nong-nghiep/trang-chu/business-rules.md`](../../spec/nong-nghiep/trang-chu/business-rules.md):96, giả định ⏳ P6-Q15) nói trang chủ không có khoá riêng. TC-AC-01.2 (:38) đòi người không có quyền nào vẫn mở được trang |
| `GET /api/v1/nong-nghiep/home/farmer` | Cùng tệp, chuỗi `[HttpGet("farmer")]` | Như trên, trong phạm vi hộ của phiên theo [ADR-0179](0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md) | Như trên |
| `GET /api/v1/nong-nghiep/staff-options` | Cùng tệp, chuỗi `private const string StaffOptionsRoute = NongNghiepRoutes.V1 + "/staff-options";` | Có *Thêm* hoặc *Sửa* của một trong bốn màn — tám khoá: `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Application/StaffOptions/StaffOptionQueries.cs`, chuỗi `StaffOptionRules.GateKeys.Any(granted.Contains)`. Tài khoản liên kết nông hộ nhận mảng rỗng | Nhiều `[RequirePermission]` trên một action là phép *và*: `src/BE/Core/CoreAndSkill.Core.Web/Permissions/RequirePermissionAttribute.cs`, chuỗi `AllowMultiple = true`. Bốn màn không có khoá chung |

### Ràng buộc có thật

| Ràng buộc | Neo |
| --- | --- |
| Mức `[AuthenticatedOnly]` dành cho endpoint của bản thân, cộng các ngoại lệ có tên ghi tại dòng đó | [`../quy-uoc/be-api-controller.md`](../quy-uoc/be-api-controller.md):241 |
| S11 chỉ đếm số mức, không xét mức có hợp loại endpoint không | [`../RULES-BE.md`](../RULES-BE.md):138 |
| Test của module đóng danh sách action mang `[AuthenticatedOnly]` | `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/ModuleStructureTests.cs`, chuỗi `OnlyTheNamedEndpoints_AreAuthenticatedOnly_AndNoneIsAnonymous` |
| Có ca test cho cổng ở handler: mỗi khoá mở đúng khối của nó; người không có khoá nào nhận 200, mọi khối `null`; ô chọn trả 403 cho người chỉ có quyền Xem | `src/BE/Modules/NongNghiep/Tests/CoreAndSkill.Modules.NongNghiep.IntegrationTests/HomeEndpointsTests.cs`, chuỗi `Overview_ForAUserWithTheEightReadKeys_DrawsEveryBlock_AndEachKeyOpensItsOwnBlocksOnly` và chuỗi `StaffOptions_RefuseWhoOnlyViewsOrEditsSomethingElse_With403` |
| Tiền lệ | [ADR-0175](0175-nhanh-du-an-tong-quan-trang-chu-mo-cho-moi-nguoi-dung-don-vi-bang-authenticated-only-go-khoa-reports.md) cho trang chủ của nhánh trung-tam; [ADR-0178](0178-nhanh-du-an-don-vi-hanh-chinh-va-thu-vien-danh-muc-mau-la-tep-json-nhung-trong-module-api-chi-doc-don-vi-sao-chep-mang-library-key.md) quyết định 3 cho đơn vị hành chính |
| `question-sets/group-options` cũng kiểm *Thêm hoặc Sửa* ở handler, nhưng đặt sàn ở attribute vì chỉ có một tài nguyên | `src/BE/Modules/NongNghiep/CoreAndSkill.Modules.NongNghiep.Endpoints/Controllers/QuestionBankControllers.cs`, chuỗi `[HttpGet("group-options")]` và dòng `[RequirePermission(NongNghiepPermissions.QuestionSetsRead)]` ngay dưới |
| Chỉ module `nong-nghiep` có handler tự đọc tập quyền hiệu lực | `grep -rln 'GetEffectivePermissionsAsync' src/BE/Modules --include=*.cs` |
| Module đang chờ gỡ không tính vào ngưỡng §4.2; ứng viên đưa lên Core thì làm ở `main`, không làm trên nhánh này | [ADR-0177](0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md); [ADR-0176](0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md) quyết định 2.4 |

## Quyết định

Kiến trúc sư chốt ngày 2026-11-28.

1. **Ba action giữ `[AuthenticatedOnly]`.** Đây là ba ngoại lệ có tên của mức đó, chỉ trên nhánh `projects/manager-green/dev`, ghi vào dòng [`../quy-uoc/be-api-controller.md`](../quy-uoc/be-api-controller.md):241.
2. **Cổng ở handler là một phần của quyết định này, không phải chi tiết thi công:**
   - Trang chủ: mỗi khối kiểm `read` của tài nguyên nguồn, theo bảng đầu card [`../contracts/du-an/home.md`](../contracts/du-an/home.md). Thêm khối mới thì phải ghi khoá nguồn vào bảng đó và thêm một ca test *khoá → khối* trước khi viết mã.
   - `staff-options`: tập khoá là `StaffOptionRules.GateKeys`. Thêm một màn dùng ô chọn thì thêm khoá vào tập đó, sửa card [`../contracts/du-an/staff-options.md`](../contracts/du-an/staff-options.md) §1 và thêm ca test. Tài khoản liên kết nông hộ vẫn nhận mảng rỗng.
3. **Chuỗi lý do của ba attribute nêu ADR-0182**, như ADR-0175 và ADR-0178 đã làm. Chú thích *chờ ADR* ở controller và ở test đổi thành trỏ tới ADR này.
4. **Danh sách trong `ModuleStructureTests` là cổng của nhánh cho quyết định này.** Muốn thêm action thứ tư mang `[AuthenticatedOnly]` mà không phải endpoint của bản thân thì phải có ADR mới.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Khoá riêng `nong-nghiep.home.read` cho trang chủ

**Được:** trang chủ không cần ngoại lệ.

**Mất:** người dùng phải được cấp khoá mới thấy trang. Vai trò tạo sau và người chưa có vai trò thì không thấy, trong khi TC-AC-01.2 đòi họ vẫn mở được trang. Lý do giống phương án A của ADR-0175.

**Vì sao loại:** trái TC-BR-01. Nếu người dùng trả lời P6-Q15 khác thì quay lại phương án này.

### Phương án B — Tách trang chủ theo khối, mỗi khối một endpoint `[RequirePermission(<nguồn>.read)]`

**Được:** không cần ngoại lệ. Cổng nằm ở attribute nên S11 và người review thấy ngay tại chỗ, không phải đọc handler.

**Mất:** dashboard gọi bảy lượt thay vì một. FE phải tự chọn khối theo `permissions` của phiên, nên logic quyền lặp ở cả hai phía. Card, handler, test đã xong phải viết lại; trang Nông hộ cũng phải tách theo.

**Vì sao loại:** cái được chỉ là dời chỗ kiểm từ handler lên attribute. Phép kiểm ở handler đã có ca test cho từng khoá. Đổi lại, mỗi lần mở trang đầu tiên phải trả bảy lượt gọi.

### Phương án C — Thêm vào Core phép *hoặc* (`[RequireAnyPermission]`), hay mức *thành viên đơn vị* (phương án B của ADR-0175)

**Được:** `staff-options` khai cổng bằng attribute; trang chủ có một mức mang tên đúng nghĩa.

**Mất:** thêm mã Core. Chỉ một module cần (bảng *Ràng buộc*); trung-tam đang chờ gỡ nên không tính (ADR-0177). Mức *thành viên đơn vị* chỉ khác `[AuthenticatedOnly]` ở tên, vì tài khoản đã đăng nhập nào cũng thuộc một đơn vị.

**Vì sao loại:** chưa đạt ngưỡng §4.2 ([`../kien-truc-core-module.md`](../kien-truc-core-module.md):110). Thêm nữa, ADR-0176 quyết định 2.4 không cho làm Core trên nhánh này.

### Phương án D — Tách `staff-options` theo màn

Mỗi màn có một route `GET /<màn>/staff-options` mang `[RequirePermission(<màn>.read)]`; handler kiểm *Thêm hoặc Sửa* của đúng màn đó. Đây là khuôn của `question-sets/group-options`.

**Được:** không cần ngoại lệ. Nếu cổng ở handler hỏng, danh sách chỉ lộ cho người có `read` của màn, không lộ cho mọi người dùng của đơn vị.

**Mất:** bốn action ở bốn controller cho cùng một lời đọc. Handler vẫn phải kiểm, nên cổng thật không đổi chỗ. FE phải gọi bốn đường.

**Vì sao loại:** chỉ thêm một lớp sàn, mà dữ liệu chỉ gồm id, tên đăng nhập và họ tên của người cùng đơn vị. Không đáng bốn lần mã. Giữ phương án này làm đường lùi khi ô chọn phải trả thêm dữ liệu.

### Phương án E — Ô chọn tiếp tục gọi `GET /api/v1/core/users`

**Được:** không thêm endpoint.

**Mất:** endpoint đó đòi `core.user.read` ([`../contracts/users.md`](../contracts/users.md) §3). Người làm kho không có quyền quản trị người dùng nên ô chọn bị trống.

**Vì sao loại:** đây chính là lỗi khiến `staff-options` ra đời.

## Hệ quả

### Tích cực

- Không thêm mã Core, không thêm mức phân quyền. Mã, card và test đã có giữ nguyên, chỉ sửa chữ.
- Trang chủ vẫn chỉ cần một lượt gọi.
- Danh sách ngoại lệ được test của module đóng lại: thêm action mà không có quyết định thì test đỏ.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Cổng thật của ba endpoint nằm ở handler, ngoài tầm S11** | Lỡ bỏ một câu `if` ở handler là lộ dữ liệu: trang chủ lộ số đếm của khối, `staff-options` lộ danh sách người dùng của đơn vị. Chỉ test của module và người review bắt được |
| **Mức `[AuthenticatedOnly]` có thêm một kiểu dùng: cổng hẹp ở handler** | Không như ADR-0175, ADR-0178 — mở cho mọi người —, `staff-options` vẫn có cổng, chỉ là cổng ở handler. Người sau dễ chép mẫu này cho mọi phép *hoặc*. ADR-0024 coi mức này là cửa dễ lạm dụng nhất |
| **Dòng `[AuthenticatedOnly]` của một tệp `scope: core` dài thêm ba mục trên nhánh** | Lệch `main` nhiều hơn; người review phải đọc thêm |
| **Trang chủ trả 200 kể cả khi người gọi không có quyền nào** | Chỉ nhìn mã trạng thái thì không phân biệt được *không quyền* với *có quyền*; ý nghĩa nằm ở khối `null` hay có số |

### Dấu hiệu quyết định này bắt đầu sai

- Endpoint thứ tư của module cần phép *hoặc* trên nhiều khoá: xét phương án D, hoặc phương án C ở `main`.
- Một module thứ hai trên `main` cần phép *hoặc* hay mức *thành viên đơn vị*: ngưỡng §4.2 đã đạt, viết ADR Core.
- Ô chọn người phải trả thêm trường như e-mail, vai trò: dữ liệu nhạy hơn, chuyển sang D.
- Một ca test *khoá → khối* của trang chủ bị xoá hay bị bỏ qua.
- Người dùng trả lời P6-Q15 khác, cho trang chủ có khoá riêng: chuyển sang A.

### Rút lui nếu sai

| Phần | Cách lùi | Điểm hết rẻ |
| --- | --- | --- |
| Trang chủ → A | Thêm hằng khoá; migration ghi khoá theo [ADR-0168](0168-migration-cua-module-duoc-xoa-dong-cua-chinh-module-o-bon-bang-core-khi-go-man-da-bo-theo-id-co-dinh-kem-module-key-xoa-cung-chi-tren-nhanh-du-an.md); đổi attribute của hai action; người dùng gán quyền; FE xét khoá. Một lượt `backend-expert`, một lượt `frontend-expert` | Không có |
| Trang chủ → B | Viết bảy action và tách handler; FE gọi theo quyền; viết lại card | Khi nhiều màn FE đã dựa vào hình dạng một lượt gọi |
| `staff-options` → D | Bốn action mỏng gọi cùng một truy vấn, kèm tên màn; FE đổi đường; sửa card và test | Không có |
| → C | ADR Core ở `main` khi module thứ hai cần; ba action đổi attribute | — |

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật là gì, đã đo chưa | **Đã đọc:** mã của ba action, cổng ở handler và các ca test; TC-BR-01, TC-AC-01.2; phép *và* của `[RequirePermission]`. **Chưa biết:** P6-Q15 vẫn là giả định, chưa được người dùng duyệt riêng |
| 2 | Phương án đơn giản hơn, vì sao không đủ | A (khoá riêng) trái spec. E (`core/users`) là chính lỗi cần sửa. B và D không đơn giản hơn: chúng nhân số endpoint lên |
| 3 | Chi phí vận hành thêm | Không có |
| 4 | Ai bảo trì | `backend-expert`: cổng ở handler, tập khoá, chuỗi lý do. `test-engineer`: ca *khoá → khối*, ca 403. `core-reviewer`: canh không endpoint nào khác chép mẫu này |
| 5 | Rút lui thế nào nếu sai | Bảng *Rút lui nếu sai*; không đường lùi nào đụng dữ liệu đã ghi |
| 6 | Có buộc Core biết nghiệp vụ không | Không. Core chỉ nhận thêm một dòng ngoại lệ có tên trong docs, đúng như ADR-0176 quyết định 2.5 cho phép |

## ADR cũ — phần nào còn hiệu lực

| ADR | Quan hệ | Còn hiệu lực |
| --- | --- | --- |
| [ADR-0024](0024-ba-muc-khai-bao-phan-quyen-endpoint.md) | Tạm hoãn một phần | **Hoãn**, chỉ trên nhánh `projects/manager-green/dev`: luật *mức `[AuthenticatedOnly]` chỉ dành cho endpoint của bản thân*, cho đúng ba action ở quyết định 1. **Còn:** mọi phần khác, kể cả với các endpoint khác của module; S11 |
| [ADR-0175](0175-nhanh-du-an-tong-quan-trang-chu-mo-cho-moi-nguoi-dung-don-vi-bang-authenticated-only-go-khoa-reports.md) | Không đổi | Tiền lệ; chỉ áp cho nhánh trung-tam |
| [ADR-0178](0178-nhanh-du-an-don-vi-hanh-chinh-va-thu-vien-danh-muc-mau-la-tep-json-nhung-trong-module-api-chi-doc-don-vi-sao-chep-mang-library-key.md) | Không đổi | Quyết định 3 nguyên vẹn |
| [ADR-0179](0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md) | Áp, không đổi | Phạm vi nông hộ của `home/farmer`; tài khoản liên kết nhận mảng rỗng ở `staff-options` |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

🚧 ĐÃ CHỐT — ĐANG THI CÔNG. Neo đọc mã ngày 2026-11-28.

**Lượt viết ADR này sửa:** tệp này, [`muc-luc.md`](muc-luc.md), dòng trạng thái của ADR-0024, dòng `[AuthenticatedOnly]` ở [`../quy-uoc/be-api-controller.md`](../quy-uoc/be-api-controller.md) §4.2, các câu *chờ ADR* ở hai card [`../contracts/du-an/home.md`](../contracts/du-an/home.md), [`../contracts/du-an/staff-options.md`](../contracts/du-an/staff-options.md).

| Có thật hôm nay | Sẽ thành | Ai |
| --- | --- | --- |
| ✅ CÓ THẬT (đọc mã 2026-11-28): ba action mang `[AuthenticatedOnly]` — `HomeControllers.cs`, chuỗi `[AuthenticatedOnly("TC-BR-01:` và chuỗi `[AuthenticatedOnly("Cổng quyền là Thêm hoặc Sửa`. Test đóng danh sách — `ModuleStructureTests.cs`, chuỗi `"StaffOptionsController.GetStaffOptions",` | — | — |
| Chuỗi lý do của ba attribute chưa nêu ADR. Chú thích ở `HomeControllers.cs` mang chuỗi `chờ ADR của kiến trúc sư`; chú thích ở `ModuleStructureTests.cs` mang chuỗi `CHỜ ADR của kiến trúc sư` | Chuỗi lý do nêu ADR-0182; chú thích trỏ tới ADR-0182 (quyết định 3) | `backend-expert` |

## Liên quan

- [ADR-0024](0024-ba-muc-khai-bao-phan-quyen-endpoint.md): ba mức khai báo phân quyền.
- [ADR-0175](0175-nhanh-du-an-tong-quan-trang-chu-mo-cho-moi-nguoi-dung-don-vi-bang-authenticated-only-go-khoa-reports.md), [ADR-0178](0178-nhanh-du-an-don-vi-hanh-chinh-va-thu-vien-danh-muc-mau-la-tep-json-nhung-trong-module-api-chi-doc-don-vi-sao-chep-mang-library-key.md): hai tiền lệ ngoại lệ có tên.
- [`../RULES-BE.md`](../RULES-BE.md) S11.
