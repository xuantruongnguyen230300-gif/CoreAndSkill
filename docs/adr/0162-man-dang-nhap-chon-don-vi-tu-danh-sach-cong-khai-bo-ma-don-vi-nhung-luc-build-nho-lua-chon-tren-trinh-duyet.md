---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0162 — Màn đăng nhập chọn đơn vị từ danh sách mọi đơn vị đang hoạt động, kể cả đơn vị hệ thống, do một endpoint ẩn danh trả; một form, bỏ liên kết *Quản trị hệ thống* và chế độ vận hành; bỏ mã đơn vị nhúng lúc build; nhớ lựa chọn trong trình duyệt; danh sách chỉ một mục thì ẩn ô; hợp đồng đăng nhập và luật một câu cho mọi ca trượt giữ nguyên

> **Trạng thái:** Đã chấp nhận (2026-11-18)
>
> Người dùng chọn hướng ngày 2026-11-18; kiến trúc sư chốt cơ chế. **Sửa tại chỗ cùng ngày, trước khi có dòng mã nào dựa vào:** bản đầu để hai câu chờ người dùng và đề xuất **không** liệt kê đơn vị hệ thống; người dùng chọn liệt kê tất cả — mục *Người dùng trả lời*. Các quyết định viết theo đó. **Sửa một phần [ADR-0116](0116-ma-don-vi-nghiep-vu-lay-tu-cau-hinh-ban-cai-form-hai-o-van-hanh-qua-lien-ket-rieng.md)** — phần nào ở quyết định 10.

## Bối cảnh

### Người dùng nói ngày 2026-11-18

Người dùng đăng nhập bằng tài khoản vận hành (super admin) thì gõ nhầm mã đơn vị, rồi hỏi: *"Đơn vị có table nào ở db không? tôi muốn drop down đơn vị"*. Hỏi lại *dropdown đơn vị đặt ở đâu*, người dùng chọn **ở màn đăng nhập**. Mô tả đã đưa người dùng: thay ô gõ mã bằng ô chọn liệt kê các đơn vị đang hoạt động — tên kèm mã — và nhớ lựa chọn lần trước. Người dùng **chấp nhận** rằng ai mở trang đăng nhập cũng thấy danh sách đơn vị, vì hợp với hệ thống nội bộ, và đã biết điều đó không hợp nếu sau này nhiều khách thuê dùng chung một bản cài.

### Hiện trạng đọc ngày 2026-11-18

| Đo gì | Kết quả |
| --- | --- |
| Mã đơn vị nhúng lúc build | Khoá `tenantCode` của `environment` — `src/FE/src/environments/environment.ts`, chuỗi `tenantCode: 'PLACEHOLDER-KHONG-DUNG-CHO-SAN-XUAT'`; token `src/FE/src/app/core/config/tenant-code.ts`, chuỗi `export const TENANT_CODE`; hàm khai báo từ chối chuỗi rỗng `src/FE/src/app/core/config/khai-bao-moi-truong.ts`, chuỗi `type KhacRong<T extends string>`; mẫu tệp bản cài `src/FE/src/environments/environment.ban-cai.mau`, chuỗi `tenantCode: 'THAY-BANG-MA-DON-VI'` |
| Trang đăng nhập | `src/FE/src/app/platform/xac-thuc/pages/dang-nhap/dang-nhap.page.ts`: chế độ thường gửi mã cấu hình — chuỗi `tenantCode: this.cheDoVanHanh() ? tenantCode : this.maCauHinh,`; chế độ vận hành gõ mã — chuỗi `export const GIA_TRI_CHE_DO_VAN_HANH = 'van-hanh';` |
| Bảng đơn vị | `core.tenant` có `code`, `name` (collation tiếng Việt), `is_active`, `is_system` — `docs/database/schema-core.md:82`; nhiều nhất một đơn vị hệ thống (M10); bảng không mang `tenant_id`, nằm trong danh sách miễn trừ — `docs/database/schema-core.md:108` |
| Luật một câu cho bốn ca trượt | `docs/luong/D1-dang-nhap.md:63`; lý do *không lộ cơ quan nào đang dùng hệ thống* — `docs/contracts/auth.md:295`, `docs/wiki-core/be/02-identity-auth.md:390` |
| Khoá tài khoản tự động | Sau 5 lần sai liên tiếp, khoá 15 phút — `docs/wiki-core/be/02-identity-auth.md:247` (§4.2) |
| Endpoint ẩn danh | Mọi `[AllowAnonymous]` phải có tên trong `src/BE/Core/CoreAndSkill.Core.Web/Security/AnonymousEndpointAllowlist.cs` — luật S4, `docs/RULES-BE.md:122`, ArchTest đang chạy |
| Giới hạn tần suất | Tầng toàn cục theo IP áp mọi endpoint — `docs/contracts/auth.md:682` (§10) |
| Cổng build | F54: build sản xuất hỏng khi thiếu tệp bản cài, và khi mã đơn vị rỗng — `docs/RULES-FE.md:66` |
| ADR-0116 đã loại đúng hướng này | Phương án 1C *BE trả mã qua một endpoint ẩn danh* bị loại vì trái điều kiện lúc đó (*hợp đồng và BE không đổi*), kèm câu *phát mã cho bất kỳ ai gọi — vô hại với bản cài một công ty, không nên ở bản cài nhiều đơn vị*. Người dùng hôm nay nhận đúng cái giá đó |

### Điều đã đổi từ ADR-0116

Ngày 2026-10-06 người dùng chốt *người dùng cuối không bao giờ thấy ô mã đơn vị*, chọn mã nhúng lúc build, và giữ mã đơn vị hệ thống ngoài bundle. Hôm nay người dùng chọn một ô chọn đơn vị ở màn đăng nhập — một ô người dùng **thấy**, nhưng **không gõ** — và chọn công khai cả đơn vị hệ thống. Cùng ngày [ADR-0159](0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 19 đưa tài khoản vận hành lên toàn quyền ở mọi đơn vị — tài khoản giá trị nhất hệ.

## Người dùng trả lời ngày 2026-11-18

| Câu | Đề xuất đã đưa | Trả lời |
| --- | --- | --- |
| Q1 — Ô chọn có hiện cả đơn vị hệ thống, và bỏ liên kết *Quản trị hệ thống* cho gọn một form, không? | Không hiện; giữ liên kết; ô mã ở chế độ vận hành điền sẵn mã lần trước — vì tài khoản vận hành nay là tài khoản mạnh nhất | **"có hiện tất cả đi, miễn superadmin không lộ mật khẩu thì vẫn an toàn"** — hiện mọi đơn vị đang hoạt động, kể cả đơn vị hệ thống; một form |
| Q2 — Danh sách chỉ có một đơn vị thì ẩn ô, tự dùng đơn vị đó? | Có | Theo đề xuất; kiến trúc sư chốt cách đếm ở quyết định 6 |

## Quyết định

Người dùng chốt hướng, kiến trúc sư chốt cơ chế: Core thêm **một endpoint ẩn danh trả danh sách mọi đơn vị đang hoạt động, kể cả đơn vị hệ thống**; trang đăng nhập còn **một form**, **thay mã nhúng lúc build và chế độ vận hành bằng một ô chọn** dựng từ danh sách đó, **nhớ lựa chọn trong trình duyệt**, và **ẩn ô khi danh sách chỉ có một mục**; hợp đồng `POST /auth/login` và luật một câu cho mọi ca trượt **không đổi**.

### 1. `GET /api/v1/core/auth/tenants` — ẩn danh

- `[AllowAnonymous]`, thêm một mục vào allowlist S4.
- Trả `data` là mảng `[{ "code": "…", "name": "…", "isSystem": false }]`: mọi đơn vị `is_active`, gồm đơn vị hệ thống. Thứ tự: đơn vị nghiệp vụ theo `name` rồi `code`, đơn vị hệ thống cuối cùng. Không phân trang, không `id` (M2).
- `isSystem` để FE đặt đơn vị hệ thống tách khỏi các đơn vị nghiệp vụ, với nhãn riêng — không mang quyền gì.
- Đọc `core.tenant` — bảng miễn trừ đơn vị — nên không mở phạm vi đơn vị, không bỏ bộ lọc nào.
- **Giới hạn tần suất: chỉ tầng toàn cục theo IP.** Không policy riêng: endpoint chỉ đọc, rẻ, và trả cùng một dữ liệu đã công khai cho mọi người — không có gì để dò bằng cách gọi nhiều lần.
- **Cache: không cache phía máy chủ;** phản hồi mang `Cache-Control: no-store`, để đơn vị vừa ngưng biến mất ở lần mở trang kế. Một câu trên một bảng nhỏ, mỗi lần mở trang đăng nhập — chưa có gì để tiết kiệm.
- Không chịu phép kiểm bắt đổi mật khẩu (ẩn danh), không chịu antiforgery (`GET`).

### 2. Hợp đồng đăng nhập không đổi

`POST /api/v1/core/auth/login` vẫn nhận `tenantCode` bắt buộc; FE gửi mã của mục đang chọn. Luồng BE — tra đơn vị, nạp ngữ cảnh, kiểm mật khẩu rồi khoá — không đổi dòng nào.

### 3. Một form

- Ô chọn đơn vị đứng trước tên đăng nhập; mỗi mục hiện tên kèm mã; có tìm theo chữ khi danh sách dài. Component và hình thức do spec màn ở `docs/Design/` quyết.
- **Liên kết *Quản trị hệ thống* và chế độ vận hành (`?cheDo=van-hanh`) gỡ.** Tài khoản vận hành chọn đơn vị hệ thống trong cùng ô. URL cũ còn mang tham số đó thì tham số bị bỏ qua — trang hiện form chung.
- Câu lỗi riêng của chế độ vận hành gỡ; `CORE.AUTH.INVALID_CREDENTIALS` có một câu.
- Tải danh sách khi vào màn. Đang tải: form chờ, không cho gửi. Hỏng: khu lỗi của form kèm *Thử lại* — không còn đường đăng nhập nào khác cho tới khi danh sách về.
- Focus mặc định: ô đầu tiên còn trống.

### 4. Bỏ mã đơn vị nhúng lúc build

Khoá `tenantCode` của `environment`, token `TENANT_CODE`, dòng mã trong mẫu tệp bản cài, và phần từ chối chuỗi rỗng của hàm khai báo (lớp 2 của ADR-0116 QC4) gỡ. **Lớp 1 giữ:** build sản xuất vẫn hỏng khi thiếu tệp bản cài — tệp đó còn mang `apiBaseUrl`.

Không giữ khoá làm giá trị mặc định: khi đó có hai nguồn mặc định — cấu hình và lựa chọn đã nhớ — phải quyết cái nào thắng, và mã cấu hình vẫn phải khớp database mà không máy nào kiểm. Bỏ hẳn thì mất luôn cái giá lớn nhất của ADR-0116 — *hai giá trị phải bằng nhau, không máy nào kiểm* — cùng bước kiểm sau cài và hai hàng lỗi *mã cấu hình rỗng*, *mã cấu hình lệch* ở `docs/luong/D1-dang-nhap.md:62`, `docs/luong/D1-dang-nhap.md:67`.

### 5. Nhớ lựa chọn trong trình duyệt

- `localStorage`, một khoá, giá trị là **mã** đơn vị — mọi đơn vị, kể cả đơn vị hệ thống. Tên khoá theo quy ước FE.
- Ghi **sau khi đăng nhập thành công** — chọn nhầm rồi trượt thì không nhớ.
- Đọc khi vào màn: mã còn trong danh sách thì chọn sẵn; không còn — đơn vị đã ngưng — thì bỏ qua và xoá khoá.
- Đăng xuất không xoá: đó là một sở thích của máy, không phải danh tính.
- Không cookie — máy chủ không cần biết; không `sessionStorage` — mất khi đóng trình duyệt, tức mất đúng thứ cần nhớ.

### 6. Một mục, không mục nào — kiến trúc sư chốt cách đếm

- **Đếm mọi mục của danh sách công khai, kể cả đơn vị hệ thống.** Đúng một mục: ẩn ô, tự dùng mục đó — form hai ô. Từ hai mục trở lên: ô hiện.
- Vì sao đếm cả đơn vị hệ thống: liên kết sang chế độ vận hành đã gỡ, nên ô chọn là **đường duy nhất** để tài khoản vận hành tới đơn vị hệ thống. Đếm riêng đơn vị nghiệp vụ rồi ẩn ô khi chỉ có một thì tài khoản vận hành không đăng nhập được.
- Hệ quả, nói thẳng: lệnh cài đặt luôn tạo đơn vị hệ thống cùng đơn vị nghiệp vụ đầu tiên ([ADR-0023](0023-dich-vu-tao-don-vi-dung-chung.md)), và đơn vị hệ thống không ngưng được — nên trên một bản cài bình thường **ô luôn hiện**, kể cả bản cài một công ty. Ô chỉ ẩn khi mọi đơn vị nghiệp vụ đều đã ngưng.
- Danh sách rỗng — database chưa chạy lệnh cài đặt: câu báo *chưa có đơn vị nào đang hoạt động*, form không gửi được.

### 7. Đơn vị hệ thống trong danh sách — người dùng chốt

Mã và tên đơn vị hệ thống công khai cho mọi người mở trang đăng nhập. An toàn của tài khoản vận hành dựa vào **mật khẩu**, **khoá tự động sau 5 lần sai liên tiếp** (§4.2 của tệp Identity), sàn thời gian của phản hồi trượt ([ADR-0058](0058-dang-nhap-truot-cho-du-mot-san-thoi-gian.md)) và ba tầng giới hạn tần suất — không còn dựa vào việc kẻ dò phải đoán mã đơn vị. Cái giá đầy đủ ở mục *Hệ quả*. ADR-0116 QC2 hết hiệu lực.

### 8. Luật một câu cho mọi ca trượt — giữ

BE vẫn trả một mã, một câu cho *mã đơn vị không có*, *đơn vị đã ngưng*, *sai tên*, *sai mật khẩu*. Phần lý do *không lộ cơ quan nào đang dùng hệ thống* **hết giá trị với mọi đơn vị đang hoạt động**, gồm đơn vị hệ thống — danh sách công khai chúng. Nó **còn** giá trị với đơn vị đã ngưng (không có trong danh sách). Phần lớn hơn của luật — không phân biệt sai tên với sai mật khẩu — không chạm. Tách riêng mã *đơn vị không có* bị loại: người dùng không chọn được mã không có, trừ khi danh sách trên màn đã cũ — ca hiếm, và câu chung vẫn đúng cho ca đó.

### 9. Không đổi

- Hướng khoá `K01`: đơn vị chọn **trước** khi xác thực — vai trò của nó y như ô gõ mã; không phải màn chọn đơn vị sau khi đăng nhập.
- M2: đơn vị của phiên chỉ đến từ claim; mã từ client chỉ dùng ở đúng request đăng nhập — ngoại lệ đã có tên.
- Hệ vẫn nhận ra đơn vị hệ thống bằng cột `is_system`, không bằng mã.

### 10. Quan hệ với ADR-0116 — sửa một phần

| Phần của ADR-0116 | Sau ADR này |
| --- | --- |
| Quyết định 1, QC1 (1A), QC3 — mã nhúng lúc build, hai khoá một giá trị | Hết hiệu lực — quyết định 4 |
| Quyết định 2 — form hai ô | Chỉ còn khi danh sách có đúng một mục (quyết định 6) |
| Quyết định 3, QC2 — liên kết *Quản trị hệ thống*, chế độ vận hành trên URL, gõ tay mã hệ thống, mã hệ thống ngoài bundle | Hết hiệu lực — quyết định 3, 7 |
| Quyết định 4, QC4 — 4C | Lớp 1 giữ; lớp 2 hết hiệu lực |
| Quyết định 5 — BE không đổi | Hết hiệu lực — một endpoint mới |
| QC5 — đường mở rộng cho bản cài nhiều đơn vị | Điểm 1 được giải bằng ADR này, theo cách khác ô gõ |
| Phương án 1C bị loại | Được chọn ở dạng khác: trả cả danh sách, không trả một mã mặc định |

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Giữ ô gõ, gợi ý mã đã gõ trước trên máy

**Được:** không endpoint ẩn danh, không lộ danh sách — đơn giản nhất. **Mất:** lần đầu trên mỗi máy vẫn gõ; chế độ thường vẫn cần mã nhúng lúc build. **Vì sao loại:** người dùng chọn ô chọn đơn vị và đã nhận cái giá công khai.

### Phương án B — Không liệt kê đơn vị hệ thống, giữ liên kết *Quản trị hệ thống*, ô mã vận hành điền sẵn mã lần trước

Đề xuất của kiến trúc sư ở bản đầu. **Được:** mã đơn vị hệ thống không ra khỏi trình duyệt của người vận hành; kẻ dò vẫn phải đoán nó trước khi thử mật khẩu hay khoá được tài khoản vận hành. **Mất:** hai chế độ trên một trang; lần đầu trên một máy người vận hành vẫn gõ. **Vì sao loại:** người dùng chọn một form và nhận cái giá công khai (Q1).

### Phương án C — Đếm riêng đơn vị nghiệp vụ khi quyết ẩn ô

**Được:** bản cài một công ty giữ form hai ô như ADR-0116. **Mất:** khi ô ẩn, tài khoản vận hành không còn đường nào tới đơn vị hệ thống. **Vì sao loại:** quyết định 6.

### Phương án D — Nhúng danh sách đơn vị vào cấu hình FE lúc build

**Được:** không endpoint mới. **Mất:** đơn vị tạo lúc chạy ở khu Đơn vị không có trong danh sách cho tới khi build lại FE; danh sách lộ trong bundle như endpoint. **Vì sao loại:** đơn vị là dữ liệu lúc chạy.

### Phương án E — Liệt kê cả đơn vị đã ngưng, kèm trạng thái

**Được:** người dùng thấy đơn vị mình đã ngưng thay vì *không thấy*. **Mất:** chọn được mà không đăng nhập được; lộ thêm đơn vị đã ngưng. **Vì sao loại:** lựa chọn vô dụng trên form.

### Phương án F — Endpoint dưới khu đơn vị `/tenants`

**Vì sao loại:** khu đơn vị gác bằng khoá đặc quyền (ADR-0159 quyết định 4); một endpoint ẩn danh thuộc nhóm `auth`, cạnh `login`.

### Phương án G — Giữ mã nhúng lúc build làm giá trị mặc định

**Vì sao loại:** quyết định 4 — hai nguồn mặc định, và cái giá *hai giá trị không máy nào kiểm* ở lại.

### Phương án H — Policy giới hạn tần suất riêng, cache phía máy chủ

**Được:** chặn một vòng lặp gọi danh sách nhanh hơn tầng toàn cục; bớt một câu truy vấn mỗi lần mở trang. **Mất:** thêm cấu hình, thêm chỗ làm mới cache khi ngưng hay tạo đơn vị. **Vì sao loại:** dữ liệu đã công khai, câu truy vấn rẻ, tầng toàn cục đã chặn vòng lặp.

### Phương án I — Gợi ý theo tiền tố: gõ vài ký tự mới trả mục khớp

**Được:** không trả cả danh sách trong một lần. **Mất:** vẫn dò được hết bằng duyệt bảng chữ cái; thêm tham số, thêm trần độ dài; người dùng vẫn phải gõ. **Vì sao loại:** che không thật, trái điều người dùng đã nhận.

### Phương án J — Suy đơn vị từ tên miền con

**Vì sao loại:** như ADR-0116 phương án C — hạ tầng tên miền, chứng chỉ, CORS cho một bài toán ô chọn giải được.

## Hệ quả

### Tích cực

- Không ai gõ mã đơn vị; tài khoản vận hành không còn gõ nhầm mã — đúng ca người dùng gặp.
- Một form, một câu lỗi, không chế độ thứ hai phải test.
- Bản cài thêm đơn vị nghiệp vụ không phải build lại FE — QC5 điểm 1 của ADR-0116 có lời giải.
- Mất cái giá *mã FE phải bằng mã database* cùng bước kiểm sau cài, hai hàng lỗi ở D1 và một phần cổng F54.
- Luồng đăng nhập phía BE và hợp đồng của nó không đổi.

### Tiêu cực — cái giá thật

| Cái giá | Nghĩa là |
| --- | --- |
| **Mã đơn vị hệ thống công khai** | Bất kỳ ai mở trang đều biết đơn vị của tài khoản mạnh nhất hệ. Còn đúng tên đăng nhập và mật khẩu phải đoán; tên đăng nhập vận hành thường dễ đoán. An toàn dựa vào mật khẩu, khoá tự động, sàn thời gian, giới hạn tần suất — người dùng nhận |
| **Khoá tự động thành đòn khoá ngoài tài khoản vận hành** | Ai đoán được tên đăng nhập vận hành gửi 5 mật khẩu sai là tài khoản đó bị khoá 15 phút, lặp lại được mãi. Trước ADR này kẻ đó phải đoán thêm mã đơn vị hệ thống. Không ai trong đơn vị mở khoá được tài khoản mang cờ (luật 4); chỉ chờ hết thời gian khoá |
| **Ai mở trang cũng thấy tên và mã mọi đơn vị nghiệp vụ** | Không hợp bản cài nhiều khách thuê — người dùng đã biết. Core không có công tắc tắt danh sách; dự án hạ nguồn cần tắt phải viết ADR mới |
| **Người dùng cuối luôn thấy ô chọn, kể cả bản cài một công ty** | Quyết định 6: luôn có ít nhất hai mục. Điều người dùng chốt ngày 2026-10-06 — *người dùng cuối không thấy ô mã đơn vị* — hết hiệu lực |
| **Người dùng cuối thấy mục *đơn vị hệ thống*** | Chọn nhầm mục đó thì nhận câu *sai thông tin đăng nhập* chung, không biết vì sao — nhãn riêng của mục là thứ duy nhất ngăn ca này |
| **Trang đăng nhập phụ thuộc API sống trước khi dùng được** | Hôm nay form hiện ngay, API chết thì lỗi lúc gửi; sau ADR này form chờ danh sách, API chết thì không ai đăng nhập được, kể cả tài khoản vận hành |
| **Thêm một endpoint ẩn danh** | Một mục allowlist S4 nữa; một bề mặt không cần đăng nhập nữa |
| **Máy dùng chung nhớ đơn vị của người trước** | Người sau thấy sẵn đơn vị người trước đã chọn — kể cả đơn vị hệ thống, trên máy người vận hành từng dùng |
| **Trang có thêm trạng thái** | Đang tải, hỏng tải, một mục, không mục — mỗi cái một nhánh hiển thị, một ca test |
| **Đơn vị trùng tên** | Hai đơn vị cùng tên chỉ phân biệt bằng mã hiện bên cạnh |

## Sáu câu hỏi

| # | Câu | Trả lời | Chắc chắn? |
| --- | --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | Người dùng gõ nhầm mã đơn vị khi đăng nhập vận hành — đã xảy ra ngày 2026-11-18. Ở chế độ thường thì chưa có ca thật: mã nhúng lúc build | Có cho tài khoản vận hành; phần còn lại là lựa chọn của người dùng, không phải sự cố |
| 2 | Phương án đơn giản hơn | A — giữ ô gõ, gợi ý mã đã dùng; đủ cho ca gõ nhầm, loại vì người dùng chọn ô chọn | Có |
| 3 | Chi phí vận hành thêm | Bớt: không còn tệp bản cài phải mang mã khớp database. Thêm: một endpoint ẩn danh phải giữ đúng bộ lọc (chỉ đơn vị đang hoạt động, không định danh nội bộ); người vận hành phải chịu được ca bị khoá ngoài 15 phút | Có |
| 4 | Ai bảo trì | `backend-expert` endpoint trong vùng Core, `core-reviewer` canh allowlist và bộ lọc; `frontend-expert` trang đăng nhập và cấu hình build | Có |
| 5 | Rút lui nếu sai | Mục dưới | Có |
| 6 | Buộc Core biết nghiệp vụ không | Không — danh sách là dữ liệu của bản cài; Core không biết đơn vị nào | Có |

## Dấu hiệu quyết định này bắt đầu sai

- Tài khoản vận hành bị khoá mà không ai trong đội gõ sai — có người đang dùng danh sách công khai để khoá nó ngoài; tới lúc phương án B.
- Nhật ký vận hành thấy dò mật khẩu nhắm vào tài khoản quản trị của nhiều đơn vị cùng lúc — danh sách đang được dùng làm bản đồ.
- Một bản cài có khách thuê không được biết nhau — cần công tắc tắt danh sách: ADR mới.
- Người dùng cuối chọn nhầm mục đơn vị hệ thống đủ thường để hỏi.
- Số đơn vị đủ lớn để ô chọn khó dùng, hay để danh sách đáng phân trang.
- Người dùng than không vào được trang đăng nhập khi API chập chờn.

## Rút lui nếu sai

1. **Ẩn đơn vị hệ thống, khôi phục chế độ vận hành (phương án B):** bộ lọc của endpoint thêm `is_system = false`; khôi phục liên kết, tham số `cheDo` và ô gõ mã từ lịch sử git. ADR mới. Mã đơn vị hệ thống đã công khai thì đổi mã đó nếu cần — việc của người vận hành.
2. **Quay về ô gõ hay mã nhúng:** khôi phục khoá `tenantCode`, token và lớp 2 từ lịch sử git, gỡ ô chọn và lời gọi danh sách ở FE; gỡ endpoint và mục allowlist. Không dữ liệu nào sinh ra; khoá `localStorage` trên các máy tự thành vô dụng.
3. **Thêm công tắc tắt danh sách cho một bản cài:** một khoá cấu hình BE; tắt thì endpoint trả danh sách rỗng và FE hiện ô gõ. ADR mới.

## Lô thi công, theo thứ tự

1. **Tài liệu — `architect`:** [`../contracts/auth.md`](../contracts/auth.md) — mục mới cho `GET /auth/tenants`, §3 nguồn của `tenantCode` và đoạn lý do của bốn ca gộp; [`../luong/D1-dang-nhap.md`](../luong/D1-dang-nhap.md); [`../wiki-core/be/02-identity-auth.md`](../wiki-core/be/02-identity-auth.md) §6.2, §6.3, §7; [`../quy-uoc/fe-architecture.md`](../quy-uoc/fe-architecture.md) §1.1; [`../quy-uoc/fe-routing-guard.md`](../quy-uoc/fe-routing-guard.md) §1; [`../database/script-runbook.md`](../database/script-runbook.md) — mã FE trong tệp bản cài, bước kiểm sau cài, đăng nhập vận hành; [`../RULES-FE.md`](../RULES-FE.md) F54 bỏ vế *mã rỗng*; luật sinh ra vào [`../RULES-BE.md`](../RULES-BE.md).
2. **Thiết kế — `design-expert`:** [`../Design/Screens/01-dang-nhap.md`](../Design/Screens/01-dang-nhap.md) — một form, ô chọn đơn vị, mục đơn vị hệ thống có nhãn riêng, các trạng thái của quyết định 3 và 6, gỡ liên kết và chế độ vận hành.
3. **BE — `backend-expert`:** quyết định 1, mục allowlist S4, test.
4. **FE — `frontend-expert`:** quyết định 3–7; gỡ khoá, token, lớp 2, dòng mẫu, tham số `cheDo` và nhánh chế độ vận hành; spec cho mọi trạng thái; bước 4a, 4b của cổng build chạy lại xanh.

### Luật sinh ra — vào `RULES-BE.md` ở lô tài liệu

| Luật | Ép bằng (dự kiến) |
| --- | --- |
| Danh sách đơn vị ẩn danh chỉ chứa đơn vị đang hoạt động và chỉ mang `code`, `name`, `isSystem` | Integration test trên database có đơn vị nghiệp vụ, đơn vị đã ngưng và đơn vị hệ thống |

## Liên quan

- [ADR-0013](0013-multi-tenant.md) · [ADR-0017](0017-khu-quan-tri-he-thong.md) · [ADR-0023](0023-dich-vu-tao-don-vi-dung-chung.md) · [ADR-0058](0058-dang-nhap-truot-cho-du-mot-san-thoi-gian.md) · [ADR-0085](0085-khoa-tai-khoan-mang-co-bypass-luon-bi-chan.md) · [ADR-0115](0115-bo-o-ma-don-vi-suy-don-vi-tu-ten-mien-con-phien-chi-dung-duoc-o-origin-cua-don-vi-minh.md) · [ADR-0116](0116-ma-don-vi-nghiep-vu-lay-tu-cau-hinh-ban-cai-form-hai-o-van-hanh-qua-lien-ket-rieng.md) · [ADR-0159](0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md)
- [`../contracts/auth.md`](../contracts/auth.md) §3, §10 · [`../luong/D1-dang-nhap.md`](../luong/D1-dang-nhap.md) · [`../database/schema-core.md`](../database/schema-core.md) §1.3 · [`../wiki-core/be/02-identity-auth.md`](../wiki-core/be/02-identity-auth.md) §4.2, §6
