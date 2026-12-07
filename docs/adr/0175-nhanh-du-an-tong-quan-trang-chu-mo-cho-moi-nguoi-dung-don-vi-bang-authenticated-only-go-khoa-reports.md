---
kind: quyet-dinh
scope: du-an
verified: chua-doi-chieu
---

# ADR-0175 — Nhánh dự án: `GET /api/v1/trung-tam/reports/overview` mở cho mọi người dùng đã đăng nhập vào đơn vị bằng `[AuthenticatedOnly]` — ngoại lệ có tên của bảng quyết định ADR-0024; khoá `trung-tam.reports.read` và tài nguyên `trung-tam.reports` gỡ trong cùng migration tiến `0016` theo ADR-0168; trang chào của Core chỉ còn cho tài khoản vận hành chưa vào đơn vị

> **Trạng thái:** Đã chấp nhận (2026-11-27)

## Bối cảnh

### Người dùng đổi Q-53 ngày 2026-11-27

Bản trước của Q-53 ([`../../spec/trung-tam-day-them/README.md`](../../spec/trung-tam-day-them/README.md) §7): người có `trung-tam.reports.read` thấy trang chủ doanh thu, người khác thấy trang chào của Core. Cùng ngày người dùng đổi:

| Người dùng chốt | Ghi ở |
| --- | --- |
| Thẻ số liệu và biểu đồ của trang chủ doanh thu hiện với **mọi người dùng của đơn vị**, không cần khoá | Quyết định 1, 2, 3 |
| Bảng học sinh còn nợ vẫn cần `trung-tam.receivables.read` | Quyết định 3 |
| Gỡ `trung-tam.reports.read`, kéo theo tài nguyên `trung-tam.reports` khi không còn khoá nào | Quyết định 4 |

### Hiện trạng đọc ngày 2026-11-27

| Đo gì | Kết quả |
| --- | --- |
| Mức phân quyền của `overview` | `src/BE/Modules/TrungTam/CoreAndSkill.Modules.TrungTam.Endpoints/Controllers/ReportsController.cs`, chuỗi `[RequirePermission(TrungTamPermissions.ReportsRead)]` ngay dưới chuỗi `[HttpGet("overview")]` |
| Ba mức của Core | [ADR-0024](0024-ba-muc-khai-bao-phan-quyen-endpoint.md), bảng *Quyết định*: `[RequirePermission]` dùng cho *mọi endpoint nghiệp vụ và quản trị trong một đơn vị*; `[AuthenticatedOnly("<lý do>")]` dùng cho *endpoint của bản thân*. S11 ([`../RULES-BE.md`](../RULES-BE.md):138) chỉ đếm **số mức**, không xét mức có đúng loại endpoint không. Core không có mức *thành viên đơn vị* riêng |
| Phạm vi đơn vị | Bộ lọc đơn vị tự áp trên `TrungTamDbContext` theo đơn vị của phiên — hay đơn vị đang làm việc của tài khoản vận hành ([`../contracts/tenants.md`](../contracts/tenants.md) §7) |
| Tín hiệu phiên ở FE | [`../contracts/auth.md`](../contracts/auth.md):216 `workingTenant`, :220 `isSystemOperator` — ô của `isSystemOperator` ghi FE dùng cờ này cho **đúng một** việc |
| Migration gỡ | `database/scripts/modules/trung-tam/0016__trung-tam__go-menu-va-khoa-bao-cao.sql` — migration `20261127071047_GoMenuVaKhoaBaoCao` — đã gom mục menu, hai khoá `.read`, `.export`, tài nguyên; câu xoá `core.permission` mang chuỗi `AND resource_key = 'trung-tam.reports'`. Cả thư mục script và thư mục migration của module chưa vào git (`git status` báo `??`); phiên chính báo `0016` chưa áp ở database nào |

## Quyết định

1. **Người dùng chốt:** bảng *Bối cảnh*.
2. **Kiến trúc sư chốt cơ chế BE:**
   - Action `GetOverview` mang `[AuthenticatedOnly("<lý do>")]` thay `[RequirePermission(TrungTamPermissions.ReportsRead)]`. Lý do nêu Q-53 và ADR này.
   - Phạm vi đơn vị đi bằng bộ lọc đơn vị sẵn có; endpoint không nhận mã đơn vị (M2).
   - Đây là **ngoại lệ có tên** của bảng quyết định ADR-0024: một endpoint nghiệp vụ dùng mức *chỉ cần đăng nhập*. Chỉ endpoint này, chỉ trên nhánh `projects/trung-tam-day-them/dev`. Endpoint nghiệp vụ khác muốn mở như vậy thì ADR mới.
   - `GET /api/v1/trung-tam/receivables/top-debtors` giữ `[RequirePermission]` khoá `trung-tam.receivables.read`.
3. **Kiến trúc sư chốt cách FE chọn, thay vế khoá của dòng nhật ký 2026-11-27 về trang chủ:**
   - Component trang chủ của module không xét khoá nào cho thẻ, biểu đồ. Khối nợ hiện khi `permissions` của phiên có `trung-tam.receivables.read`.
   - **Trang chào của Core chỉ cho tài khoản vận hành chưa vào đơn vị nào:** `isSystemOperator` bật và `workingTenant` tắt — phiên đó ở đơn vị hệ thống, không có dữ liệu trung tâm. Suy từ lời chốt *mọi người dùng của đơn vị*; người dùng muốn khác thì một dòng nhật ký.
   - Đây là việc thứ hai FE đọc `isSystemOperator`; ô của cờ ở `auth.md` ghi theo, chỉ trên nhánh.
   - Vẫn chọn lúc dựng, không trong hàm nạp: tài khoản vận hành vào, ra đơn vị trong cùng một phiên trình duyệt.
4. **Kiến trúc sư chốt: gỡ trong `0016`, không tách `0017`.**
   - `0016` chưa áp ở database nào và chưa vào git. Lý do của luật *không sửa migration đã sinh* ở [ADR-0167](0167-module-trung-tam-mot-khoa-ba-cach-viet-schema-trung-tam-bang-class-giu-ten-khoa-quyen-trong-migration-dau-fe-goi-http-go-module-vi-du-chua-cho-ngan-hang.md) quyết định 4 — bảng đã áp ở database dev, script đã vào lịch sử có checksum — không có ở đây. Tách `0017` chỉ thêm một tệp cho cùng việc.
   - **Điều kiện:** đúng khi chưa database nào áp `0016`. Database nào đã áp bản cũ thì phải tách `0017` — `backend-expert` báo lại.
   - Câu xoá theo [ADR-0168](0168-migration-cua-module-duoc-xoa-dong-cua-chinh-module-o-bon-bang-core-khi-go-man-da-bo-theo-id-co-dinh-kem-module-key-xoa-cung-chi-tren-nhanh-du-an.md) quyết định 2, 5:
     - `core.role_permission` theo id hai khoá, ở mọi đơn vị — kể cả gán mặc định đã seed cho vai Kế toán;
     - `core.permission` theo id kèm `resource_key`;
     - `core.permission_resource` theo id kèm `module_key`, sau cùng.
   - Mã gỡ cùng lượt: `Reports`, `ReportsRead` khỏi `TrungTamPermissions`; tài nguyên và khoá khỏi nguồn danh mục khoá; gán mặc định của vai Kế toán khỏi nguồn seed; khoá dịch `resource.trung-tam.reports`, `permission.trung-tam.reports.read`; `REPORT_PERMISSION` ở FE. Cặp đối chiếu B9 là tập ròng sau `0016` (ADR-0168 quyết định 4).
   - Đường `/reports` của API giữ — chỉ là đường dẫn, không gắn khoá.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Giữ `reports.read`, cấp mặc định cho mọi vai trò

**Được:** không ngoại lệ với ADR-0024.

**Mất:** vai trò tạo sau và người không có vai trò không thấy trang.

**Vì sao loại:** trái lời chốt *mọi người dùng*, và người dùng chốt gỡ khoá.

### Phương án B — Một mức mới ở Core, kiểu `[RequireTenantMember]`

**Được:** tên nói đúng nghĩa.

**Mất:** mã Core mới cho một endpoint của một module ([`../kien-truc-core-module.md`](../kien-truc-core-module.md) §4.2). Khác `[AuthenticatedOnly]` chỉ ở tên — tài khoản đã đăng nhập nào cũng ở trong một đơn vị.

**Vì sao loại:** ngưỡng hai module. Endpoint nghiệp vụ thứ hai cần mở như vậy thì xét lại.

### Phương án C — Tách `0017`

**Được:** theo chữ của ADR-0167 quyết định 4.

**Mất:** hai script cho một lần gỡ; người dùng áp hai tệp.

**Vì sao loại:** quyết định 4.

### Phương án D — Tài khoản vận hành chưa vào đơn vị cũng thấy trang doanh thu

**Được:** FE không đọc thêm `isSystemOperator`.

**Mất:** một trang toàn số 0 của đơn vị hệ thống, đọc như doanh thu bằng 0.

**Vì sao loại:** sai nghĩa với người xem.

## Hệ quả

### Tích cực

- Đúng lời chốt: mọi người dùng của đơn vị thấy trang chủ doanh thu, không phải cấp khoá.
- Không mã Core mới, không mức phân quyền mới.
- Một script gỡ cho cả màn đã bỏ.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Doanh thu, tỉ lệ đi học của trung tâm lộ cho mọi tài khoản của đơn vị** | Kể cả giáo viên, lễ tân. Người dùng chốt; ghi ra để không ai tưởng đó là lỗi |
| **`[AuthenticatedOnly]` có thêm một cách dùng ngoài *của bản thân*** | ADR-0024 coi đây là cửa dễ lạm dụng nhất; ArchTest không biết lý do đúng hay sai. Một endpoint sau chép mẫu này mà không có ADR thì chỉ review bắt |
| **Muốn giấu lại phải đổi mã** | Khoá mới, migration ghi lại khoá, đổi mức của action, ADR mới |
| **Gán quyền `reports.*` ở mọi đơn vị mất khi áp `0016`** | Hôm nay chưa có bản cài thật; về sau thì là mất thật |
| **`isSystemOperator` có hai cách dùng ở FE trên nhánh** | Lệch thêm với `main` ở `auth.md` |
| **Tài khoản vận hành ở đơn vị hệ thống gọi thẳng endpoint vẫn được 200** | Dữ liệu rỗng của đơn vị hệ thống — vô hại, nhưng là một đường không ai dùng |

### Dấu hiệu quyết định này bắt đầu sai

- Người dùng muốn giấu doanh thu với một vai trò.
- Một endpoint nghiệp vụ thứ hai cần mở cho mọi người của đơn vị — xét phương án B.
- Có database đã áp `0016` bản cũ.

### Rút lui nếu sai

1. **Cần lại khoá:** migration mới của module ghi lại tài nguyên và khoá với đúng id cũ bằng `INSERT … ON CONFLICT … DO NOTHING` (ADR-0168, *Rút lui* 2); action về `[RequirePermission]`; FE xét lại khoá; gán quyền cấp lại tay. Một lượt `backend-expert`, một lượt `frontend-expert`, người dùng áp script.
2. **`0016` đã áp bản cũ ở đâu đó:** tách phần gỡ `.read` và tài nguyên sang `0017`.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | Lời chốt mới của người dùng; mức hiện tại của action đọc ở mã |
| 2 | Phương án đơn giản hơn, vì sao không đủ | A — khoá cấp mặc định — không phủ vai trò tạo sau |
| 3 | Chi phí vận hành thêm | Không; bớt một tài nguyên quyền |
| 4 | Ai bảo trì | `backend-expert`: action, migration, nguồn khoá, nguồn seed. `frontend-expert`: chọn trang chủ. `core-reviewer`: canh không endpoint nào khác chép mẫu |
| 5 | Rút lui thế nào | Mục *Rút lui nếu sai* |
| 6 | Có buộc Core biết nghiệp vụ không | Không — Core không đổi dòng mã nào |

## ADR cũ — phần nào còn hiệu lực

| ADR | Quan hệ | Hết | Còn |
| --- | --- | --- | --- |
| [0024](0024-ba-muc-khai-bao-phan-quyen-endpoint.md) | Tạm hoãn một phần, chỉ trên nhánh dự án | Cột *Dùng cho* của hai hàng `[RequirePermission]`, `[AuthenticatedOnly]` — cho đúng `GET /api/v1/trung-tam/reports/overview` | Toàn bộ phần còn lại; S11 |
| [0168](0168-migration-cua-module-duoc-xoa-dong-cua-chinh-module-o-bon-bang-core-khi-go-man-da-bo-theo-id-co-dinh-kem-module-key-xoa-cung-chi-tren-nhanh-du-an.md) | Áp, không đổi | — | Toàn bộ |
| [0167](0167-module-trung-tam-mot-khoa-ba-cach-viet-schema-trung-tam-bang-class-giu-ten-khoa-quyen-trong-migration-dau-fe-goi-http-go-module-vi-du-chua-cho-ngan-hang.md) | Không đổi | — | Quyết định 4 giữ cho mọi migration đã áp hay đã vào git |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

**Lượt viết ADR này sửa:** tệp này, [`muc-luc.md`](muc-luc.md), dòng trạng thái của ADR-0024, ô *Dùng cho* của `[AuthenticatedOnly]` ở [`../quy-uoc/be-api-controller.md`](../quy-uoc/be-api-controller.md) §4.2, ô `isSystemOperator` ở [`../contracts/auth.md`](../contracts/auth.md), hai dòng nhật ký 2026-11-27 về trang chủ và `subjects[]`.

| Có thật hôm nay | Sẽ thành | Ai |
| --- | --- | --- |
| ✅ Xong (đọc mã 2026-11-27): `ReportsController.cs`, chuỗi `[AuthenticatedOnly("Q-53 (đổi 2026-11-27), ADR-0175:`; card [`../contracts/du-an/reports.md`](../contracts/du-an/reports.md) §1 dòng *Quyền*, bảng lỗi đã sửa | — | `backend-expert` |
| ✅ Xong (đọc mã 2026-11-27): không còn chuỗi `ReportsRead`, `ReportsExport`, `TrungTamResourceKeys.Reports` trong `src/BE/Modules/TrungTam/`; nguồn seed không có gán mặc định nào cho vai Kế toán (vai trò không seed) | — | `backend-expert` |
| `src/FE/src/app/modules/trung-tam/reports/models/report-permissions.ts`, chuỗi `read: 'trung-tam.reports.read',` | Gỡ; trang chủ chọn theo quyết định 3 | `frontend-expert` |
| ✅ Xong 2026-11-27: spec `TC-BR-07` thay bằng `TC-BR-14`, `TC-US-07` theo lời chốt mới ([`../../spec/trung-tam-day-them/README.md`](../../spec/trung-tam-day-them/README.md) §8 J-6) | — | `ba-analyst` |

## Liên quan

- [ADR-0024](0024-ba-muc-khai-bao-phan-quyen-endpoint.md), [ADR-0168](0168-migration-cua-module-duoc-xoa-dong-cua-chinh-module-o-bon-bang-core-khi-go-man-da-bo-theo-id-co-dinh-kem-module-key-xoa-cung-chi-tren-nhanh-du-an.md), [ADR-0057](0057-seam-fe-chi-mang-gia-tri-dung-duoc-o-composition-root.md).
- [`../RULES-BE.md`](../RULES-BE.md) S11.
