---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Menu Thông báo hệ thống — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `THT-`. Luật chung `CH-`: [`../README.md`](../README.md) §4 (áp CH-BR-01, 08, 09, 12). Lịch sử: [`../lich-su-thong-bao/`](../lich-su-thong-bao/business-rules.md). Cơ chế gửi: [ADR-0181](../../../docs/adr/0181-nhanh-du-an-thong-bao-he-thong-gui-ngay-qua-inotificationpublisher-cung-giao-dich-khong-outbox-hen-gio-de-sau-khu-thong-bao-fe-a16-dung-o-core.md). Mục ghi *Chốt* là người dùng hoặc kiến trúc sư đã quyết; `⏳ P6-Qnn` là **giả định** (đề xuất mặc định, chưa duyệt, không chặn thi công); *Nguồn* = thấy ở VNPT Green.

| | |
| --- | --- |
| **Phân loại** | Module `nong-nghiep` — Pha 6, Quản lý thông báo |
| **Ngày** | 2026-11-27 (đọc giao diện) · 2026-11-28 (chốt, ADR-0181) |
| **Trạng thái** | Đã đặc tả, chưa thi công — giả định còn lại: ⏳ P6-Q12, P6-Q13, P6-Q16 ([`../README.md`](../README.md) §7) |

## 1. Bối cảnh và phạm vi

Quản trị đơn vị soạn **thông báo hệ thống** rồi **gửi ngay** cho người dùng của đơn vị; người nhận thấy thông báo **trong ứng dụng** (khu thông báo của Core). Gửi là **một thao tác chủ động** của người soạn, không phải phản ứng với sự kiện (ADR-0181 quyết định 1).

**Có (bản đầu):** danh sách, tìm, lọc trạng thái; soạn (**Lưu nháp**); sửa, xoá bản nháp; **Gửi**; ba kiểu người nhận (**tất cả người dùng của đơn vị**, **theo vai trò**, **theo người dùng**); nội dung chữ thuần ≤ 1.000 ký tự.

**KHÔNG (bản đầu — người dùng/kiến trúc sư chốt hoặc hoãn):**

- Kênh *SMS*, *Email*, *Zalo OA*: chỉ kênh *Hệ thống* (trong ứng dụng); **Chốt** (ADR-0176 câu 7).
- **Hẹn giờ gửi** và **gửi định kỳ** (nguồn có *Gửi 1 lần* / *Định kỳ*): **bỏ khỏi bản đầu**; cần thì ADR Core riêng (ADR-0181 quyết định 5.1) — P6-Q13 (a).
- **Đính kèm**: hình ảnh, hình ảnh banner, tài liệu — **bỏ khỏi bản đầu** (người nhận không có màn mở tệp, ADR-0181 quyết định 5.2) — THT-BR-07.
- Người nhận kiểu *Tuỳ chọn doanh nghiệp* (cây đơn vị → nhóm → người) và *Khác* (nhập tay email, SĐT) của VNPT: bỏ (đơn vị phẳng; không kênh ngoài).
- Thông báo **nghiệp vụ** tự sinh từ sự kiện (một chứng từ được duyệt…): chưa có sự kiện nào có người nhận (P6-Q13 b); đi đường khác khi có.
- Liên kết từ thông báo tới màn khác; mẫu có tham số.

**Nguồn đã đọc:** màn 40 (rỗng): cột Mã thông báo, Tiêu đề thông báo, Kênh thông báo, Lịch gửi, Trạng thái; ô tìm mã/tiêu đề; lọc Kênh (*Hệ thống, SMS, Zalo OA, Email*), Trạng thái; nút *Thêm mới*. Hộp *Thêm mới thông báo* (đọc 27/11/2026) có hai thẻ *Thông tin chung* và *Cấu hình lịch gửi*: Mã\*, Tiêu đề\*, Đối tượng nhận\* (ba kiểu), Kênh\* (tick nhiều: Hệ thống, SMS, Email), Hình ảnh, Hình ảnh banner, Tài liệu đính kèm; lịch gửi *Gửi 1 lần* / *Định kỳ*. Bản đặc tả này **thu hẹp** hộp đó theo ADR-0181 (xem phần KHÔNG). Dữ liệu mẫu trong AC là minh hoạ.

## 2. User Story

### THT-US-01 — Xem danh sách thông báo hệ thống

> Là quản trị đơn vị, tôi muốn xem các thông báo đã soạn và đã gửi, để biết thông báo nào còn là nháp.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| THT-AC-01.1 | Có `TB-001` "Bảo trì hệ thống" (đã gửi) và `TB-002` "Họp tổng kết" (nháp) | Mở màn | Dòng hiện Mã, Tiêu đề, Người nhận, Trạng thái `Đã gửi` / `Nháp`, Ngày gửi (trống ở bản nháp) |
| THT-AC-01.2 (CH-BR-09) | Như trên | Gõ `bảo trì` vào ô tìm mã/tiêu đề | Chỉ `TB-001` |
| THT-AC-01.3 | Như trên | Lọc Trạng thái = `Nháp` | Chỉ `TB-002` |
| THT-AC-01.4 (CH-TB-09 / CH-TB-10) | Chưa có thông báo / gõ `zzzz` | Mở màn / tìm | CH-TB-09 / CH-TB-10 |
| THT-AC-01.5 (CH-BR-01) | Đơn vị khác có thông báo | Mở màn | Không thấy thông báo của đơn vị khác |
| THT-AC-01.6 (CH-BR-08) | Không có `nong-nghiep.system-notices.read` | Xem menu | Không thấy menu |

### THT-US-02 — Soạn thông báo (lưu nháp)

> Là quản trị đơn vị, tôi muốn soạn thông báo và chọn người nhận trước khi gửi, để kiểm lại nội dung.

Trường: **Mã thông báo\***, **Tiêu đề thông báo\*** (≤ 200), **Nội dung\*** (chữ thuần, **≤ 1.000 ký tự**), **Đối tượng nhận\*** (một trong ba kiểu: `Tất cả người dùng của đơn vị` · `Theo vai trò` · `Theo người dùng`), Hoạt động. Kênh luôn là `Hệ thống` (không có ô chọn kênh ở bản đầu). Form chỉ có hai nút lưu: **Lưu nháp** và **Gửi** (⏳ P6-Q13).

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| THT-AC-02.1 (Chốt ADR-0181) | Bấm *Thêm mới* | Nhìn hộp | Có ô Mã, Tiêu đề, Nội dung, Đối tượng nhận; **không** có ô Kênh, **không** có thẻ lịch gửi, **không** có ô tải tệp; nút *Hủy*, *Lưu nháp*, *Gửi* |
| THT-AC-02.2 (⏳ P6-Q12) | Đối tượng nhận | Mở ô | Đúng ba lựa chọn: `Tất cả người dùng của đơn vị`, `Theo vai trò`, `Theo người dùng` |
| THT-AC-02.3 (⏳ P6-Q12) | Chọn `Theo vai trò` | Nhìn | Hiện ô chọn **nhiều** vai trò của đơn vị (bắt buộc ≥ 1) |
| THT-AC-02.4 (⏳ P6-Q12) | Chọn `Theo người dùng` | Nhìn | Hiện ô chọn **nhiều** người dùng *Hoạt động* của đơn vị (bắt buộc ≥ 1) |
| THT-AC-02.5 (CH-TB-04) | Hộp *Thêm mới* | Để trống Mã, Tiêu đề, Nội dung hoặc người nhận (kiểu vai trò/người dùng chưa chọn ai), bấm *Lưu nháp* | Không lưu; CH-TB-04 chỉ đúng ô |
| THT-AC-02.6 (THT-BR-06) | Hộp *Thêm mới* | Nội dung 1.001 ký tự, *Lưu nháp* | Không lưu; báo tối đa 1.000 ký tự |
| THT-AC-02.7 (THT-BR-06) | Nội dung có thẻ `<b>x</b>` | *Lưu nháp* rồi mở lại | Nội dung hiện đúng chuỗi đã gõ, **không** in đậm (chữ thuần) |
| THT-AC-02.8 | Đủ Mã `TB-003`, Tiêu đề, Nội dung, `Tất cả người dùng của đơn vị` | *Lưu nháp* | CH-TB-01; thông báo trạng thái `Nháp`; **chưa** ai nhận thông báo |
| THT-AC-02.9 (CH-TB-12) | Đã có `TB-001` | Lưu mã `tb-001` | CH-TB-12 |
| THT-AC-02.10 | Bản nháp | Sửa Tiêu đề, Nội dung, người nhận, *Lưu nháp* | CH-TB-02 |
| THT-AC-02.11 | Bản nháp | Xoá, xác nhận CH-TB-05 | CH-TB-03 |
| THT-AC-02.12 (CH-BR-08) | Chỉ có `read` | Nhìn màn | Không có Thêm mới, Sửa, Xoá, Gửi |
| THT-AC-02.13 (CH-TB-08) | Đã nhập dở | Bấm Hủy | CH-TB-08 |

### THT-US-03 — Gửi thông báo

> Là quản trị đơn vị, tôi muốn gửi thông báo ngay cho đúng người, để họ thấy trong ứng dụng.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| THT-AC-03.1 (Chốt ADR-0181) | Bản nháp `TB-002`, người nhận `Tất cả người dùng của đơn vị`; đơn vị có 10 người dùng *Hoạt động*, 1 người bị khoá | *Gửi*, xác nhận | CH-TB-01; thông báo `Đã gửi`, có Ngày gửi; **10** người thấy thông báo ở khu thông báo của họ; người bị khoá **không** nhận; Lịch sử thêm **10** dòng |
| THT-AC-03.2 (⏳ P6-Q12) | Bản nháp, `Theo vai trò` = `Cán bộ kỹ thuật` (3 người dùng *Hoạt động* có vai trò đó) | *Gửi* | Đúng **3** người nhận |
| THT-AC-03.3 (⏳ P6-Q12) | Bản nháp, `Theo người dùng` = hai người | *Gửi* | Đúng **2** người nhận |
| THT-AC-03.4 (THT-TB-01) | Bản nháp `Theo vai trò`, vai trò không có người dùng *Hoạt động* nào | *Gửi* | Không gửi; THT-TB-01; thông báo vẫn là `Nháp` |
| THT-AC-03.5 (THT-TB-03) | Hai người cùng mở bản nháp, cùng bấm *Gửi* | Bấm gần như cùng lúc | **Một** lần gửi; lượt sau nhận THT-TB-03 (đã gửi rồi) |
| THT-AC-03.6 (THT-BR-04) | Thông báo `Đã gửi` | Mở sửa | Tiêu đề, Nội dung, người nhận **chỉ đọc**; không có *Gửi*, không có Xoá |
| THT-AC-03.7 (ADR-0181) | Việc gửi bị lỗi giữa chừng (ví dụ bên gửi từ chối) | *Gửi* | **Không** ai nhận, **không** dòng Lịch sử nào; thông báo vẫn `Nháp`; báo lỗi |
| THT-AC-03.8 | Người dùng đơn vị khác | Mở khu thông báo | **Không** thấy thông báo của đơn vị này (CH-BR-01) |
| THT-AC-03.9 (CH-BR-08) | Có `update` nhưng không có quyền gửi (`nong-nghiep.system-notices.send`) | Nhìn bản nháp | Có Sửa; **không** có *Gửi* |
| THT-AC-03.10 (⏳ P6-Q13) | Bản nháp | Nhìn hộp xác nhận *Gửi* | Nói rõ: gửi **ngay**, không rút lại được |

### THT-US-04 — Ngừng hoạt động thông báo

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| THT-AC-04.1 | Thông báo `Đã gửi` đang *Hoạt động* | Tắt *Hoạt động* | Chỉ đổi cờ; **người nhận vẫn giữ** thông báo đã nhận; thông báo ẩn khỏi bộ lọc mặc định (⏳ P6-Q13) |
| THT-AC-04.2 | Thông báo đã gửi | Xoá | Không xoá được (còn Lịch sử); chỉ ngừng hoạt động |
| THT-AC-04.3 (CH-TB-11) | Thông báo bị người khác xoá | Bấm Sửa | CH-TB-11 |

### THT-US-05 — Nhận và đọc thông báo trong ứng dụng

> Là người dùng, tôi muốn thấy thông báo gửi cho mình ở chuông thanh đầu, đọc trọn nội dung và đánh dấu đã đọc, để không bỏ sót thông tin quan trọng. Khu thông báo là **của Core** (`platform/notifications`, ADR-0181 quyết định 6); spec màn: `docs/Design/Screens/78-nong-nghiep-khu-thong-bao-trong-ung-dung.md`. Ở đây chỉ nêu phần nghiệp vụ.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| THT-AC-05.1 (⏳ P6-Q23) | Người dùng U có 3 thông báo chưa đọc (gửi cho U, cho vai trò của U, và cho tất cả) | Đăng nhập, nhìn thanh đầu | Chuông có số **3**; số ẩn khi 0; từ 100 hiện `99+` |
| THT-AC-05.2 (ADR-0181) | Thông báo `TB-002` gửi cho vai trò `Cán bộ kỹ thuật`; U có vai trò đó, V thì không | Cả hai đăng nhập | U thấy `TB-002`; V **không** thấy |
| THT-AC-05.3 (ADR-0181) | Thông báo gửi `Tất cả người dùng của đơn vị` | Người dùng khác đơn vị mở khu thông báo | Không thấy (CH-BR-01) |
| THT-AC-05.4 (THT-BR-08) | U mở bảng thông báo ở chuông | Chọn một thông báo | Đọc **trọn tiêu đề và nội dung** ngay trong khu thông báo; không có liên kết sang màn khác |
| THT-AC-05.5 (THT-BR-06) | Nội dung thông báo là `<b>x</b>` | U mở thông báo | Hiện đúng chuỗi `<b>x</b>`, **không** in đậm (chữ thuần, không HTML); xuống dòng được giữ |
| THT-AC-05.6 | Thông báo chưa đọc | U mở nó | Thông báo thành *đã đọc*; số chưa đọc giảm 1 |
| THT-AC-05.7 | U có 3 thông báo chưa đọc | U bấm *Đánh dấu tất cả đã đọc* | Cả 3 thành đã đọc; số chưa đọc về 0 và chuông không còn số |
| THT-AC-05.8 (⏳ P6-Q23) | Số chưa đọc đang là 3 | Một thông báo mới được gửi cho U; U **không** làm gì | Trong vòng **60 giây** số hiện **4** (khu thông báo hỏi lại số chưa đọc **mỗi 60 giây**) |
| THT-AC-05.9 | U có 25 thông báo | Mở trang danh sách đầy đủ | Có phân trang; thông báo mới nhất đứng đầu |
| THT-AC-05.10 (CH-BR-01) | U chỉ thấy thông báo **của chính mình** | Biết mã thông báo của V | Không mở được (như không tồn tại) |
| THT-AC-05.11 | Thông báo của Core (việc nền kết thúc, khoá tài khoản) | U mở khu thông báo | Hiện cùng danh sách với thông báo hệ thống của quản trị |
| THT-AC-05.12 (CH-BR-08) | Mọi người dùng đã đăng nhập, kể cả không có quyền nào của module | Nhìn thanh đầu | Có chuông (khu thông báo **không xét khoá**) |

## 3. Business Rule

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| THT-BR-01 | **Kênh**: bản đầu **chỉ thông báo trong ứng dụng** (*Hệ thống*). SMS, Email, Zalo OA ngoài phạm vi. Không có ô chọn kênh | — | **Chốt** (ADR-0176 câu 7; P6-Q11) |
| THT-BR-02 | **Người nhận** là người dùng *Hoạt động* của **chính đơn vị**, ba kiểu thống nhất: `ALL` (tất cả), `ROLE` (theo ≥ 1 vai trò), `USER` (theo ≥ 1 người dùng). Mọi kiểu quy về một tập id người dùng | THT-TB-01 nếu tập rỗng | **Chốt** (ADR-0181 quyết định 2.2, 3); chọn ba kiểu: ⏳ P6-Q12 |
| THT-BR-03 | **Gửi ngay**: không hẹn giờ, không định kỳ. Gửi chạy trong **một giao dịch**: hoặc mọi người nhận và mọi dòng Lịch sử cùng có, hoặc không gì cả | THT-TB-03 nếu đã gửi | **Chốt** (ADR-0181 quyết định 2, 5.1); P6-Q13 (a) hoãn |
| THT-BR-04 | Thông báo `Đã gửi` **khoá nội dung** (Tiêu đề, Nội dung, người nhận) và **không xoá** | — | ADR-0181 quyết định 2.4 |
| THT-BR-05 | Mỗi lần gửi tới **một** người ghi **một** dòng ở Lịch sử thông báo (`lich-su-thong-bao/`) | — | ADR-0181 quyết định 7 |
| THT-BR-06 | **Nội dung** chữ thuần (không định dạng, không HTML), bắt buộc, **≤ 1.000 ký tự**; **Tiêu đề** ≤ 200 | CH-TB-04 / báo độ dài | **Chốt** (ADR-0181 quyết định 4.1) |
| THT-BR-07 | **Đính kèm** (hình ảnh, banner, tài liệu) **không có ở bản đầu** | — | **Bỏ khỏi bản đầu** (ADR-0181 quyết định 5.2); P6-Q13 |
| THT-BR-08 | Người dùng chỉ thấy thông báo **của chính mình** (khu thông báo của Core); người nhận đọc **trọn nội dung** ngay trong khu thông báo, không có liên kết sang màn khác | — | Core; ADR-0181 quyết định 4.3 |
| THT-BR-09 | Thông báo đang là `Nháp` có thể sửa, xoá; trạng thái chuyển một chiều `Nháp` → `Đã gửi` | — | ⏳ P6-Q13 |
| THT-BR-10 | **Khu thông báo trong ứng dụng**: người dùng thấy thông báo **gửi cho mình**, **cho vai trò của mình** hoặc **cho tất cả người dùng của đơn vị**; có **đếm chưa đọc** (hiện `99+` từ 100), **đánh dấu đã đọc** từng cái và tất cả; khu hỏi lại số chưa đọc **mỗi 60 giây**; không xét khoá quyền, chỉ thấy thông báo của chính mình | — | Giả định ⏳ P6-Q23 (khu thông báo là của Core, ADR-0181 quyết định 6) |

## 4. Quyền

| Hành động | Khoá (gợi ý) |
| --- | --- |
| Xem (danh sách, chi tiết) | `nong-nghiep.system-notices.read` |
| Thêm, sửa bản nháp | `nong-nghiep.system-notices.create` / `update` |
| Xoá bản nháp | `nong-nghiep.system-notices.delete` |
| **Gửi** | `nong-nghiep.system-notices.send` (ADR-0181 quyết định 2: `update` hay thao tác riêng — ⏳ P6-Q13: chọn thao tác riêng) |
| Đọc thông báo của chính mình (chuông, danh sách, đánh dấu đã đọc) | **Không xét khoá** — mọi người dùng đã đăng nhập (khu thông báo của Core) |

## 5. Dữ liệu

Bảng `system_notice` và bảng nối người nhận. Cột chung: [`../README.md`](../README.md) §6.

| Cột | Kiểu | Bắt buộc | Ghi chú |
| --- | --- | --- | --- |
| `code` | `varchar(50)` | Có | Duy nhất theo đơn vị (CH-BR-05) |
| `title` | `varchar(200)` | Có | |
| `content` | `varchar(1000)` | Có | Chữ thuần (THT-BR-06) |
| `recipient_type` | `varchar(10)` | Có | `ALL` / `ROLE` / `USER` (THT-BR-02) |
| `status` | `varchar(10)` | Có | `DRAFT` / `SENT` |
| `sent_at` | `timestamptz` | Không | Có khi `SENT` |
| `is_active` | `boolean` | Có | Mặc định `true` |
| bảng nối `system_notice_recipient` | — | — | `system_notice_id`, `role_id` hoặc `user_id` (id trần tới Core); rỗng khi `ALL` |

## 6. Thông báo riêng của menu

| # | Tình huống | Người dùng cần hiểu điều gì |
| --- | --- | --- |
| THT-TB-01 | Không có người nhận (vai trò không có người dùng hoạt động, hay chưa chọn ai) | Chọn lại người nhận; chưa gửi gì |
| THT-TB-02 | Nội dung quá 1.000 ký tự | Rút gọn nội dung |
| THT-TB-03 | Thông báo đã được gửi rồi (hai người cùng bấm) | Đã gửi lúc nào; không gửi lại |

## 7. Giả định còn lại

Giả định (⏳) áp cho menu này: P6-Q12, P6-Q13, P6-Q16. Nội dung từng giả định, đề xuất mặc định và lý do: [`../README.md`](../README.md) §7. Quyết định đã chốt: §8.
