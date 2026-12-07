---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# `trung-tam-day-them` (Trung tâm dạy thêm) — tổng quan

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Chưa có code, bảng, script nào của dự án này; mọi thứ trong thư mục này là spec để thi công. Nhánh làm việc `projects/trung-tam-day-them/dev`.
>
> **Cấu trúc.** Một menu một tệp `business-rules.md` (nghiệp vụ cụ thể của menu đó, gồm bảng dữ liệu mà menu sở hữu) và **một** [`erd.md`](erd.md) cho toàn bộ thực thể. Tệp này giữ phần dùng chung: bối cảnh, phạm vi, bản đồ menu, luật chung, vai trò gợi ý, và **câu hỏi còn mở** (§7) và **quyết định đã chốt 21/11/2026** (§8). Mỗi nội dung có đúng một chủ; tệp khác chỉ trỏ đường.
>
> **Cách đọc nhãn chốt.** Mục không gắn gì là **người dùng đã chốt 20/11/2026**. Nhãn `Q-nn` (không ⏳) là mục **người dùng duyệt đề xuất mặc định ngày 21/11/2026** — nội dung ở §8. Mục gắn `⏳ Q-nn` là **phần còn mở** (§7). Mục gắn 📐 là giai đoạn sau. **Đổi 27/11/2026: menu Báo cáo nhanh bị bỏ, thay bằng trang chủ doanh thu** (người dùng yêu cầu trực tiếp; mục I ở §8) — phần nghiệp vụ mới nằm ở [`trang-chu/`](trang-chu/business-rules.md), **người dùng duyệt Q-53…Q-68 ngày 27/11/2026** (§8 mục J); Q-69, Q-70 (biểu đồ, hợp đồng API) đã chốt cùng ngày (§8 mục J). **Ba thay đổi người dùng chốt 23/11/2026** (bỏ trường "Trường" của Học sinh; xem chi tiết; nhập từ tệp Excel — §8 mục G) được viết vào spec ngày đó; chi tiết của ba thay đổi này người dùng **đã duyệt cùng ngày** (Q-45…Q-52, §8 mục H).
>
> **Mã.** Mã US, AC, BR, TB đặt tiền tố theo menu (`HS-`, `GV-`, `MH-`, `LH-`, `GD-`, `DD-`, `HP-`, `BC-`, `TC-`); tiền tố `CH-` là của tệp này (dùng chung). Từ 27/11/2026 `BC-` chỉ còn là **nguồn định nghĩa số liệu** (menu đã bỏ, mã giữ nguyên nghĩa, không cấp lại); `TC-` là trang chủ doanh thu. Mã đã cấp không dùng lại cho nghĩa khác; tiền tố `PH-` từng cấp cho menu Phòng học (đã bỏ 21/11/2026) — **không cấp lại** cho nghĩa khác.
>
> Luật nền không chép lại: kiến trúc Core ↔ Module ở [`kien-truc-core-module.md`](../../docs/kien-truc-core-module.md) §4–5; quy ước cột, tên, xoá mềm, `tenant_id` ở [`schema-core.md`](../../docs/database/schema-core.md) §1–3; quyền theo màn × thao tác ở [`permissions.md`](../../docs/contracts/permissions.md) và [ADR-0159](../../docs/adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md).

| | |
| --- | --- |
| **Phân loại** | **Module** đặt trên Core, schema PostgreSQL riêng `trung_tam` — người dùng chốt 20/11/2026; **không thuộc Core** |
| **Người đề xuất** | Người dùng (chủ dự án), yêu cầu 20/11/2026 |
| **Ngày** | 2026-11-20 |
| **Trạng thái** | Đã chốt phần nghiệp vụ bản đầu (21/11/2026), chưa thi công. Còn mở ở §7: phần độ dài cột chữ (Q-24), phần còn lại của mã tham chiếu phụ thuộc nhà cung cấp (Q-26), và giai đoạn ngân hàng 📐 (Q-28, Q-30), và bốn điểm của trường Màu môn học (Q-41…Q-44) — không câu nào chặn bắt đầu thi công bản đầu **của các menu 1–7**. Đợt thay đổi 27/11/2026 (trang chủ doanh thu thay Báo cáo nhanh): người dùng đã duyệt Q-53…Q-68 cùng ngày (§8 mục J); Q-69 (biểu đồ dùng chung: ECharts, ADR-0174) và Q-70 (hợp đồng API) đã chốt cùng ngày; không còn câu mở của trang chủ. Đợt thay đổi 23/11/2026 (bỏ trường "Trường", xem chi tiết, nhập tệp): người dùng đã duyệt hết Q-45…Q-52 ngày 23/11/2026 (§8 mục H), không còn câu mở. Tên schema, tên bảng (Q-29) và kiểu sinh, độ dài mã tham chiếu (Q-26, phần của kiến trúc sư) đã chốt ở [ADR-0167](../../docs/adr/0167-module-trung-tam-mot-khoa-ba-cach-viet-schema-trung-tam-bang-class-giu-ten-khoa-quyen-trong-migration-dau-fe-goi-http-go-module-vi-du-chua-cho-ngan-hang.md) — §8 mục F |

---

## 1. Bối cảnh

Trung tâm dạy thêm hôm nay quản lý học sinh và **thu học phí bằng sổ tay**. Người dùng cần bản **đơn giản nhưng dùng được thật**, ưu tiên **thay sổ thu tiền**: biết ai học lớp nào, tháng này ai đã đóng, ai còn nợ, và điểm danh để biết ai đi học.

Hệ thống chạy trên Core (đăng nhập, người dùng, vai trò, phân quyền, nhật ký, nhập/xuất tệp, toast đã có). Dự án này chỉ thêm nghiệp vụ trung tâm.

Về sau học sinh thanh toán qua ngân hàng và ngân hàng (hoặc cổng trung gian) tự gọi về hệ thống. Việc đó **làm sau nhưng chắc chắn làm**, nên dữ liệu chừa chỗ từ bản đầu ([`erd.md`](erd.md); phần nghiệp vụ ở [`hoc-phi/business-rules.md`](hoc-phi/business-rules.md)).

## 2. Phạm vi

**Có trong phạm vi (bản đầu):** Học sinh · Giáo viên · Môn học · Lớp học (kèm lịch học và học phí lớp theo tháng) · Ghi danh · Điểm danh · Học phí và thu tiền (khoản phải thu, giao dịch thu, nợ) · Trang chủ doanh thu (thay Báo cáo nhanh từ 27/11/2026) · Phân quyền (dùng Core). Dữ liệu chừa chỗ cho thanh toán ngân hàng tự động.

**KHÔNG trong phạm vi:**

- **Phòng học** (không có menu, không có thực thể phòng; lớp không gắn phòng) — người dùng chốt 21/11/2026 (§8, Q-16).
- **Chặn ghi danh theo sĩ số tối đa** — người dùng chốt: sĩ số chỉ thống kê.
- **Trừ tiền hoặc học bù khi học sinh vắng** — người dùng chốt: vắng chỉ ghi nhận.
- Điểm số, nhận xét học sinh · dạy bù, nghỉ lễ, lịch nghỉ · học thử · giảm giá, học bổng, anh em ruột · lương giáo viên · thông báo Zalo/SMS · cổng phụ huynh · nhiều chi nhánh.
- Thiết kế giao diện (bố cục, màu): thuộc `docs/Design/` và `ui-spec.md` (chưa làm ở lượt này).
- Thiết kế kỹ thuật của đầu API nhận thông báo ngân hàng — chỉ nêu yêu cầu nghiệp vụ ở HP-US-05 và Q-27…Q-30.
- Quản trị tài khoản, vai trò: màn của Core.
- **Đợt thay đổi 23/11/2026 — ngoài phạm vi:** nhập tệp để **cập nhật** hay xoá bản ghi có sẵn (chỉ thêm mới) · nhập tệp cho menu khác ngoài Học sinh, Giáo viên, Môn học · xuất tệp cho Giáo viên và Môn học (chỉ Học sinh có xuất) · xem chi tiết (hộp thoại chỉ đọc) cho menu khác ngoài ba menu trên · hiện ghi danh, công nợ, lớp đang dạy trong hộp chi tiết · thông tin hệ thống ngoài ngày tạo (Q-51).

## 3. Từ vựng chung

Thuật ngữ riêng của một menu do tệp menu đó định nghĩa (Học phí lớp, Lịch học → `lop-hoc`; Khoản phải thu, Giao dịch thu, Mã tham chiếu, Còn nợ → `hoc-phi`; Buổi học → `diem-danh`; Ghi danh → `ghi-danh`).

| Thuật ngữ | Nghĩa trong dự án này |
| --- | --- |
| Trung tâm | Đơn vị dùng hệ thống; một trung tâm là một đơn vị (tenant) của Core. Người dùng trung tâm khác không thấy dữ liệu |
| Lớp phổ thông | Lớp học sinh đang học ở trường phổ thông (ví dụ `9A2`). **Không phải** Lớp học của trung tâm |
| Lớp học | Lớp do trung tâm mở: một môn, có lịch, có học phí, có thời gian chạy (định nghĩa đủ ở `lop-hoc`) |
| Tháng học phí | Tháng dương lịch mà một khoản phải thu thuộc về |

## 4. Bản đồ menu và thứ tự làm

Thứ tự theo yêu cầu người dùng. Cột *Khoá tài nguyên* là phần giữa của mã quyền `trung-tam.<tài-nguyên>.<thao-tác>`; **danh sách thao tác nằm ở mục Quyền của tệp menu** (nguồn duy nhất).

| Bước | Menu | Tệp nghiệp vụ | Tiền tố mã | Khoá tài nguyên | Phụ thuộc |
| --- | --- | --- | --- | --- | --- |
| 1 | Học sinh | [`hoc-sinh/`](hoc-sinh/business-rules.md) | `HS` | `students` | — |
| 2 | Giáo viên | [`giao-vien/`](giao-vien/business-rules.md) | `GV` | `teachers` | Môn học (môn dạy) — để trống môn dạy tới khi có Môn học |
| 3 | Môn học | [`mon-hoc/`](mon-hoc/business-rules.md) | `MH` | `subjects` | — |
| 4 | Lớp học (lịch học, học phí lớp theo tháng) | [`lop-hoc/`](lop-hoc/business-rules.md) | `LH` | `classes` | Môn học, Giáo viên |
| 5 | Ghi danh | [`ghi-danh/`](ghi-danh/business-rules.md) | `GD` | `enrollments` | Học sinh, Lớp học |
| 6 | Điểm danh | [`diem-danh/`](diem-danh/business-rules.md) | `DD` | `attendance` | Ghi danh |
| 7 | Học phí (khoản phải thu, thu tiền, nợ) | [`hoc-phi/`](hoc-phi/business-rules.md) | `HP` | `receivables`, `payments` | Ghi danh, Học phí lớp |
| 8 | Trang chủ doanh thu (thay Báo cáo nhanh; xem dưới bảng) | [`trang-chu/`](trang-chu/business-rules.md) | `TC` | — (không có khoá tài nguyên; trang hiện với mọi người dùng của đơn vị — J-6, đổi Q-53) | Các bước trên |
| 9 | Tài khoản, vai trò, phân quyền | (Core) | `CH` | — | Khoá của các menu đã khai |
| 📐 sau | Nhận thanh toán ngân hàng tự động | `hoc-phi` (HP-US-05) | `HP` | `payments` | Bước 7; ADR kiến trúc riêng |

**Bước 8 — đổi 27/11/2026.** Menu Báo cáo nhanh bị bỏ (không còn mục menu, không còn màn riêng); trang chủ doanh thu thay chỗ trang chào của Core. [`bao-cao/`](bao-cao/business-rules.md) (tiền tố `BC`) **giữ lại làm nguồn định nghĩa số liệu** (`BC-BR-01…05`) mà `trang-chu/` tái dùng, không còn là menu. **Đổi quyết định 27/11/2026 (J-6):** trang hiện với **mọi người dùng của đơn vị**, không cần quyền; các khoá `trung-tam.reports.read` (từng định làm khoá xem trang, Q-53) và `trung-tam.reports.export` (Q-67) **không còn nơi dùng, gỡ**; chỉ khối "học sinh còn nợ" còn cần `trung-tam.receivables.read` (Q-54). Phần màn cũ bị bỏ: Q-66, Q-67, Q-68 (§8 mục J).

Mọi thực thể và quan hệ: [`erd.md`](erd.md), kèm bảng *thực thể → menu sở hữu*.

## 5. Luật chung và thông báo chung

### CH-US-01 — Phân quyền theo màn và thao tác (dùng Core)

> Là chủ trung tâm, tôi muốn mỗi nhân viên chỉ thấy và làm đúng việc của họ, để nhân viên không sửa tiền hay xoá học sinh ngoài phần việc.

Tài khoản, vai trò, gán quyền là màn của Core; mỗi menu chỉ khai khoá ở mục Quyền của mình. AC riêng của từng thao tác nhạy cảm nằm ở tệp menu.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| CH-AC-01.1 | Tài khoản không có `trung-tam.students.read` | Xem menu; gõ địa chỉ màn Học sinh | Không thấy mục Học sinh; địa chỉ bị chặn như Core chặn tuyến thiếu quyền |
| CH-AC-01.2 | Tài khoản chỉ có `read` của một tài nguyên | Mở màn đó | Xem, tìm, lọc được; **không** có Thêm, Sửa, Xoá |
| CH-AC-01.3 | Tài khoản toàn quyền của đơn vị (cờ bypass của Core) | Mở mọi màn | Thấy mọi nút |
| CH-AC-01.4 | Màn Vai trò của Core | Xem bảng quyền của một vai trò | Có hàng cho từng tài nguyên ở §4 với đúng các ô thao tác mà tệp menu khai |

### CH-US-02 — Xem chi tiết một bản ghi (Học sinh, Giáo viên, Môn học)

> Là người dùng có quyền xem, tôi muốn mở một bản ghi ra xem đầy đủ mà không có nguy cơ sửa nhầm, để tra cứu nhanh một học sinh, giáo viên hay môn học.

Người dùng chốt 23/11/2026 (mục G). Áp cho **ba** menu `hoc-sinh`, `giao-vien`, `mon-hoc`; các trường cụ thể và AC riêng của từng menu nằm ở tệp menu (`HS-US-02`, `GV-US-02`, `MH-US-03`). Luật chung: CH-BR-06…CH-BR-08.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| CH-AC-02.1 | Tài khoản có `read` và `update` của tài nguyên; lưới có ít nhất một dòng | Nhìn cột hành động của một dòng | Có icon xem (hình mắt) đứng **ngay trước** nút Sửa |
| CH-AC-02.2 | Tài khoản chỉ có `read` của tài nguyên | Nhìn cột hành động của một dòng | Chỉ có icon xem; **không** có Sửa, Xoá |
| CH-AC-02.3 | Lưới đang hiện dòng X | Bấm icon xem của dòng X | Mở một hộp thoại hiện dữ liệu của X; mọi ô **chỉ đọc** (không gõ, không chọn, không bấm đổi giá trị được); **không** có nút Lưu; cùng bố cục và nhãn ô với form Sửa của menu đó |
| CH-AC-02.4 (Q-51) | Hộp chi tiết của X đang mở | Nhìn phần thông tin hệ thống | Có nhóm *thông tin hệ thống* hiện **Ngày tạo** của X; nhóm này **không** xuất hiện ở form Thêm, Sửa |
| CH-AC-02.5 | Tài khoản có `update`; hộp chi tiết của X đang mở | Bấm nút Sửa | Hộp chuyển sang form Sửa của **đúng X**, các ô đã điền giá trị hiện có và sửa được |
| CH-AC-02.6 | Tài khoản **không** có `update` (chỉ có `read`) | Mở hộp chi tiết | **Không** có nút Sửa; chỉ có cách đóng hộp (CH-BR-04) |
| CH-AC-02.7 | Hộp chi tiết của một bản ghi có trường tuỳ chọn không giá trị | Nhìn ô của trường đó | Ô hiện trống, **không** hiện chữ `null`, `undefined` hay `0` (hình thức ô trống: `design-expert`) |
| CH-AC-02.8 | Hộp chi tiết đang mở | Đóng hộp (nút Đóng hay phím `Esc`) | Về lưới; **không** hiện câu hỏi CH-TB-08; dữ liệu của X không đổi |
| CH-AC-02.9 (Q-52) | X đã bị người khác xoá sau lúc lưới tải | Bấm icon xem của X | **Không** mở hộp dữ liệu; hiện CH-TB-11 |
| CH-AC-02.10 (Q-52) | Hộp chi tiết của X đang mở, đã bấm Sửa | Bấm Huỷ ở form Sửa (đã đổi ô thì hỏi CH-TB-08, chọn bỏ) | Về **lưới**; dữ liệu của X không đổi |

### CH-US-03 — Nhập từ tệp Excel (Học sinh, Giáo viên, Môn học)

> Là giáo vụ hoặc quản trị, tôi muốn nhập nhiều học sinh, giáo viên hay môn học từ một tệp Excel thay vì gõ từng bản ghi, để lập danh sách ban đầu nhanh và ít sai sót.

Người dùng chốt 23/11/2026 (mục G), theo khuôn nhập tệp dùng chung của Core ([ADR-0158](../../docs/adr/0158-nhap-tep-dung-chung-dinh-nghia-anh-xa-dong-sang-lenh-tao-co-san-them-tep-mau-va-kiem-truoc-khong-ghi-thuc-hien-van-chay-nen-chi-them-moi-hop-nhap-chung-nhan-nguon-qua-ham.md)). **Không có bước kiểm trước**: chọn tệp là nhập ngay, dòng đúng được ghi, dòng lỗi về tệp dòng lỗi (người dùng chốt 23/11/2026, Q-45). Cột tệp, AC riêng của từng menu: tệp menu (`HS-US-03`, `GV-US-03`, `MH-US-04`). Luật chung: CH-BR-09…CH-BR-17.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| CH-AC-03.1 | Tài khoản có **cả** `import` và `create` của tài nguyên | Nhìn thanh công cụ của lưới | Có nút Nhập |
| CH-AC-03.2 | Tài khoản có `create` nhưng **không** có `import`; hoặc có `import` nhưng **không** có `create` | Nhìn thanh công cụ của lưới | **Không** có nút Nhập (CH-BR-04) |
| CH-AC-03.3 | Có quyền nhập | Bấm nút Nhập | Mở hộp có ô chọn tệp, nút **Tải tệp mẫu**, nút Huỷ, nút Nhập; nút Nhập **không bấm được** khi chưa chọn tệp |
| CH-AC-03.4 | Hộp nhập đang mở | Bấm Tải tệp mẫu | Tải về một tệp `.xlsx` có **đúng một dòng**: dòng tiêu đề bằng tiếng Việt gồm đúng các cột của danh mục (CH-BR-10); **không** có dòng dữ liệu hay dòng ví dụ. Tên tệp: tiền tố danh mục + `-mau-nhap.xlsx` (`hoc-sinh-`, `giao-vien-`, `mon-hoc-`) |
| CH-AC-03.5 (Q-45) | Tệp 3 dòng, cả 3 dòng hợp lệ | Chọn tệp, bấm Nhập | Hộp đóng; lưới tải lại **giữ trang đang xem**; hiện CH-TB-12 nêu số **3**. Bản ghi mới có thể nằm ở **trang khác** của lưới (không nhất thiết thấy ngay ở trang đang xem); đủ 3 bản ghi khi xem hết các trang |
| CH-AC-03.6 (Q-45) | Tệp 5 dòng dữ liệu; dòng thứ 2 sai (ví dụ thiếu giá trị ở cột bắt buộc) | Chọn tệp, bấm Nhập | **4** dòng hợp lệ được thêm (lưới tải lại giữ trang đang xem), dòng sai **không** được thêm và **không** làm hỏng 4 dòng kia; hiện CH-TB-13 nêu **4** dòng đã thêm, **1** dòng lỗi, kèm nút **Tải dòng lỗi** nằm **trong thông báo** |
| CH-AC-03.7 | Kết quả có dòng lỗi (CH-AC-03.6) | Bấm Tải dòng lỗi | Tải về một tệp `.xlsx` gồm **chỉ** các dòng lỗi (đúng giá trị người dùng đã gửi), cùng các cột và thứ tự với tệp mẫu, thêm một cột cuối **Lỗi** nêu cột nào sai và vì sao (mọi lỗi của dòng đó). Tệp dòng lỗi được tạo ra là `.xlsx` kể cả khi tệp nhập là CSV |
| CH-AC-03.8 | Đã tải tệp dòng lỗi (CH-AC-03.7), người dùng sửa các dòng sai, **giữ nguyên** cột Lỗi | Nhập lại chính tệp đó | Dòng đã sửa đúng được thêm; cột **Lỗi** bị bỏ qua **không** báo, **không** nằm trong danh sách cột bị bỏ qua (CH-TB-15) |
| CH-AC-03.9 | Tệp thiếu cột **bắt buộc** (ví dụ tệp Học sinh không có cột Họ tên) | Chọn tệp, bấm Nhập | Hộp **ở lại**, báo CH-TB-14 nêu tên cột thiếu ngay dưới ô chọn tệp; **không** bản ghi nào được thêm; chọn được tệp khác |
| CH-AC-03.10 | Tệp có cột không thuộc danh mục (ví dụ cột `Khối`, hay cột `Trạng thái` của tệp xuất) | Chọn tệp, bấm Nhập | Các dòng vẫn nhập theo các cột hợp lệ; hiện CH-TB-15 nêu **tên đúng chữ** các cột bị bỏ qua, kể cả khi không có dòng lỗi |
| CH-AC-03.11 | Tệp có, giữa các dòng dữ liệu, một dòng trống hoàn toàn — dòng không có ô nào, **hoặc** dòng mà mọi ô đều trống (hàng `.xlsx` toàn ô trống; dòng CSV chỉ có dấu phân tách như `,,,,,`) | Nhập | Dòng đó bị bỏ qua, **không** là dòng lỗi, không tính vào số dòng của CH-TB-12, CH-TB-13 |
| CH-AC-03.12 (Q-49) | Tệp không phải bảng tính hay CSV (ví dụ ảnh `.png` đổi đuôi `.xlsx`), hoặc vượt giới hạn số dòng, dung lượng | Chọn tệp, bấm Nhập | Hộp ở lại, báo CH-TB-14 nêu lý do; **không** bản ghi nào được thêm |
| CH-AC-03.13 (Q-46) | Danh mục đã có bản ghi A | Nhập tệp có một dòng trùng A (theo CH-BR-14) | Dòng đó là **dòng lỗi** (CH-TB-16), **không** thêm bản ghi thứ hai và **không** sửa A: dữ liệu của A trước và sau nhập giống hệt nhau |
| CH-AC-03.14 (Q-46) | Tệp mà dòng 2 và dòng 4 trùng nhau theo CH-BR-14; chưa có bản ghi nào như thế | Nhập | Dòng 2 được thêm; dòng 4 là dòng lỗi CH-TB-16 |
| CH-AC-03.15 (Q-46) | Vừa nhập tệp T thành công toàn bộ | Nhập lại đúng tệp T lần nữa | Mọi dòng là dòng lỗi CH-TB-16; số bản ghi trong lưới **không đổi** |

### Luật chung

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| CH-BR-01 | Tiền là **đồng Việt Nam, số nguyên (không lẻ), không âm**. Số phải thu và học phí lớp được phép bằng 0; số tiền của một giao dịch thu phải lớn hơn 0 | CH-TB-07 | Chốt 21/11/2026 (Q-24) |
| CH-BR-02 | Mọi dữ liệu thuộc một trung tâm; người dùng trung tâm khác không thấy, không truy cập được (cơ chế đa đơn vị của Core, không viết lại ở đây) | Truy cập dữ liệu trung tâm khác: như bản ghi không tồn tại | Chốt |
| CH-BR-03 | Đối tượng **đang được dùng** (môn, giáo viên có lớp; lớp, học sinh có ghi danh; khoản có giao dịch) **không xoá được**. Tệp menu nêu "đang được dùng" nghĩa là gì với đối tượng của mình | CH-TB-06 | Chốt (khoản có giao dịch); còn lại chốt 21/11/2026 (Q-15) |
| CH-BR-04 | Thiếu khoá quyền thì nút/mục của hành động đó **ẩn**; thiếu `read` của tài nguyên thì không thấy menu và địa chỉ màn bị chặn — theo cơ chế Core, như module mẫu | Thiếu `read`: không thấy menu, địa chỉ bị chặn | Chốt |
| CH-BR-05 | **Tệp xuất bằng tiếng Việt**, cả tiêu đề cột lẫn giá trị: nhãn trạng thái bằng tiếng Việt (đúng nhãn của spec), ngày `dd/MM/yyyy`, tháng `MM/yyyy`. Áp mọi tệp xuất của module | Tệp có tiêu đề hay nhãn tiếng Anh/định danh kỹ thuật, ngày dạng khác: lỗi triển khai | Chốt 21/11/2026 (Q-40, người dùng chốt trực tiếp) |
| CH-BR-06 | **Xem chi tiết chỉ để đọc**: cần quyền `read` của tài nguyên, **không** có quyền mới; mở chi tiết không thay đổi dữ liệu của bản ghi. Áp cho Học sinh, Giáo viên, Môn học | Thiếu `read`: CH-BR-04 | Chốt 23/11/2026 (mục G) |
| CH-BR-07 | Nút **Sửa** trong hộp chi tiết chỉ hiện khi tài khoản có `update` của tài nguyên; bấm thì mở sửa đúng bản ghi đó, theo đúng luật Sửa của menu | Thiếu `update`: nút ẩn (CH-BR-04) | Chốt 23/11/2026 (mục G) |
| CH-BR-08 | Hộp chi tiết hiện **các trường của form** của menu đó, cùng nhãn, cộng nhóm *thông tin hệ thống*. Dữ liệu lấy từ phần **xem** sẵn có của hệ thống (danh sách, chi tiết một bản ghi) — **không** thêm API. Thông tin hệ thống chỉ gồm thứ phần xem sẵn có đang trả: hiện chỉ **Ngày tạo** (Q-51) | — | Chốt 23/11/2026 (mục G); phần thông tin hệ thống: Q-51 |
| CH-BR-09 | **Nhập từ tệp chỉ thêm mới**: không cập nhật, không xoá bản ghi có sẵn, kể cả khi dòng trong tệp trùng bản ghi có sẵn (CH-BR-14) | CH-TB-16 | Chốt 23/11/2026 (mục G; khuôn Core ADR-0158) |
| CH-BR-10 | **Cột của tệp nhập = các trường của form Thêm** của menu đó (tên cột ở tệp menu). Tiêu đề cột bằng **tiếng Việt**, như tệp xuất (CH-BR-05); khớp tiêu đề không phân biệt hoa/thường, bỏ khoảng trắng hai đầu; **thứ tự cột tự do**. Cột nào bắt buộc theo form thì bắt buộc trong tệp. Trạng thái và thông tin hệ thống (ngày tạo, người tạo…) **không** là cột — trạng thái của bản ghi nhập vào theo mặc định như form Thêm. Cột lạ bị bỏ qua và nêu tên. Ngày đọc được ở dạng `dd/MM/yyyy`, `yyyy-MM-dd` hay ô kiểu ngày của Excel | Thiếu cột bắt buộc: CH-TB-14. Cột lạ: CH-TB-15 | Chốt 23/11/2026 (mục G); chi tiết cột: Q-48 |
| CH-BR-11 | **Mỗi dòng áp đúng luật của form Thêm** của menu đó (ô bắt buộc, độ dài, ngày sinh không ở tương lai…) và cùng lỗi, cùng giá trị mặc định cho ô tuỳ chọn để trống. Nhập không bao giờ chấp nhận thứ mà form Thêm từ chối | Dòng sai: dòng lỗi, kèm lý do (cột **Lỗi** của tệp dòng lỗi) | Chốt 23/11/2026 (mục G) |
| CH-BR-12 | **Ghi phần đúng**: dòng hợp lệ được thêm, dòng lỗi thì không; một dòng lỗi **không** ngăn các dòng khác. Dòng lỗi **không** chiếm chỗ của dòng sau cùng nhận diện (CH-BR-14): chỉ dòng đã thêm mới làm dòng sau thành trùng | — | Khuôn Core ADR-0158; Q-45 |
| CH-BR-13 | **Dòng lỗi trả về người dùng bằng một tệp `.xlsx`** (nút Tải dòng lỗi): chỉ các dòng lỗi, cột như tệp mẫu + cột cuối **Lỗi**, giữ thứ tự dòng của tệp gốc, không cắt số dòng. Người dùng sửa ngay trên tệp đó rồi nhập lại chính nó; cột Lỗi bị bỏ qua khi nhập lại | — | Khuôn Core ADR-0158 |
| CH-BR-14 | **Nhận diện dòng trùng khi nhập** (Q-46): dòng trùng **bản ghi chưa xoá** đã có, hoặc trùng **một dòng đã thêm trước đó trong cùng tệp**, là dòng lỗi và **không** được thêm. Thế nào là trùng: tệp menu (`HS-BR-07`, `GV-BR-08`, `MH-BR-12`). Luật này **chỉ áp cho đường nhập**; form Thêm vẫn theo luật cũ (Học sinh, Giáo viên trùng họ tên hợp lệ — Q-12; môn trùng tên hợp lệ — Q-16) | CH-TB-16 | Q-46 |
| CH-BR-15 | **Quyền nhập** (Q-50): cần **cả** `trung-tam.<tài-nguyên>.import` **và** `trung-tam.<tài-nguyên>.create`; nhập không bao giờ cho làm nhiều hơn thêm từng bản ghi. Tải tệp mẫu cùng quyền | Thiếu một trong hai: nút ẩn (CH-BR-04) | Khuôn Core ADR-0158; Q-50 |
| CH-BR-16 | **Lỗi cả tệp thì không ghi gì**: tệp sai định dạng, thiếu cột bắt buộc, vượt giới hạn số dòng hay dung lượng (giá trị: Q-49) bị từ chối ngay, trước khi thêm bất kỳ bản ghi nào. **Dòng trống hoàn toàn** bị bỏ qua, không tính vào số dòng: là dòng không có ô nào **hoặc** dòng mà **mọi ô đều trống** — kể cả dòng CSV chỉ có dấu phân tách (`,,,,,`) và hàng `.xlsx` toàn ô trống (người dùng chốt 23/11/2026) | CH-TB-14 | Khuôn Core ADR-0158; Q-49 |
| CH-BR-17 | Bản ghi nhập vào **giống hệt** bản ghi thêm bằng form: cùng giá trị mặc định, cùng dấu vết (ngày tạo, người tạo là người đang nhập, Nhật ký hoạt động của Core) | — | Khuôn Core ADR-0158 |

### Thông báo chung

Chỉ ghi **ý nghĩa**; câu chữ thật và khoá dịch do `design-expert` khai ở spec màn — [`16-i18n-va-ma-loi.md`](../../docs/wiki-core/be/16-i18n-va-ma-loi.md). Tệp menu dùng các mã `CH-TB` này và chỉ khai thêm thông báo **riêng** của menu.

| # | Tình huống | Người dùng cần hiểu điều gì |
| --- | --- | --- |
| CH-TB-01 | Thêm thành công | Đã thêm; nêu tên đối tượng |
| CH-TB-02 | Sửa, lưu thành công | Thay đổi đã lưu |
| CH-TB-03 | Xoá thành công | Đã xoá; nêu tên đối tượng hoặc số lượng |
| CH-TB-04 | Ô bắt buộc trống | Ô này phải có giá trị; chỉ đúng ô |
| CH-TB-05 | Hộp xác nhận xoá | Sắp xoá đối tượng nào; nêu hậu quả |
| CH-TB-06 | Không xoá được vì đang được dùng | Đối tượng còn được dùng; nói rõ dùng ở đâu và gợi ý cách thay thế |
| CH-TB-07 | Số tiền không hợp lệ | Phải là số nguyên đồng, không âm (giao dịch: lớn hơn 0); nêu quy tắc |
| CH-TB-08 | Huỷ form khi đã nhập dở | Thay đổi chưa lưu sẽ mất; hỏi ở lại hay bỏ |
| CH-TB-09 | Danh sách rỗng thật | Chưa có dữ liệu; có thể thêm (nếu có quyền) |
| CH-TB-10 | Không có kết quả theo tìm/lọc | Không khớp; có thể bỏ bộ lọc. Khác CH-TB-09 |
| CH-TB-11 (Q-52) | Mở chi tiết bản ghi đã bị xoá | Bản ghi không còn tồn tại (có thể người khác vừa xoá) |
| CH-TB-12 | Nhập xong, mọi dòng hợp lệ | Đã thêm N bản ghi |
| CH-TB-13 | Nhập xong, có dòng lỗi | Đã thêm N bản ghi; M dòng lỗi **chưa** được thêm; nút **Tải dòng lỗi** nằm trong thông báo để tải tệp dòng lỗi và sửa; thông báo **tự tắt sau 10 giây** như thông báo kết quả của Core (không đặt riêng) |
| CH-TB-14 | Lỗi cả tệp (CH-BR-16, cột bắt buộc thiếu) | Không có gì được thêm; nêu lý do cụ thể: sai định dạng, vượt giới hạn, hay tên cột bắt buộc còn thiếu; hiện ngay trong hộp nhập để chọn tệp khác |
| CH-TB-15 | Nhập xong, tệp có cột lạ | Nêu tên đúng chữ các cột bị bỏ qua |
| CH-TB-16 | Dòng nhập trùng (CH-BR-14) | Ghi vào cột **Lỗi** của tệp dòng lỗi: dòng trùng bản ghi đã có hay trùng dòng trước trong tệp; dòng không được thêm |

## 6. Vai trò gợi ý (người dùng duyệt 21/11/2026)

Vai trò là **dữ liệu** do trung tâm tạo ở màn Vai trò của Core, không phải hằng số trong code. **Người dùng chốt 21/11/2026: hệ thống không seed sẵn vai trò Giáo vụ, Kế toán** (hay vai trò nào khác của module). Bảng dưới chỉ là **gợi ý cấp quyền** để quản trị trung tâm tự tạo vai trò ở màn Vai trò của Core; thao tác cụ thể của từng tài nguyên: mục Quyền của tệp menu.

| Vai trò | Cấp |
| --- | --- |
| **Quản trị** (chủ trung tâm) | Tài khoản toàn quyền của đơn vị (cờ bypass của Core) |
| **Giáo vụ** | `students` trừ xoá · `teachers.read` · `subjects.read` · `classes.read` · `enrollments` đủ · `attendance` đủ · `receivables.read` |
| **Kế toán** | `students.read` · `classes.read` và `classes.set-fee` · `enrollments.read` · `receivables` đủ (kể cả `mark-paid`) · `payments` đủ · (không còn quyền `reports` — J-6, đổi Q-53; trang chủ doanh thu hiện với mọi người dùng, chỉ khối học sinh còn nợ cần `receivables.read`) |
| **Giáo viên** (📐 giai đoạn sau; bản đầu giáo viên không đăng nhập — Q-01, chốt 21/11/2026) | `classes.read` · `students.read` · `attendance` xem/thêm/sửa — **giới hạn trong lớp mình dạy** (DD-BR-04) |

## 7. Câu hỏi còn mở — Cần chốt

Chỉ còn các câu và phần câu dưới đây; mọi câu khác người dùng đã duyệt hoặc chốt ngày 21/11/2026 (§8). Q-53…Q-68 mở ngày 27/11/2026 đã được người dùng duyệt cùng ngày (§8 mục J); Q-69, Q-70 cũng đã chốt (§8 mục J); trang chủ doanh thu không còn câu mở. Cột *Đề xuất mặc định* là cách BA **tạm giả định** khi viết spec; mục dùng nó gắn `⏳ Q-nn` ở tệp menu. Số Q đã cấp không dùng lại. Cột *Menu* chỉ tệp bị ảnh hưởng.

| # | Câu hỏi | Đề xuất mặc định | Menu | Ai trả lời |
| --- | --- | --- | --- | --- |
| Q-24 (phần còn mở) | **Độ dài cột chữ** (`varchar(n)`) của các bảng dữ liệu. Phần tiền tệ đã chốt (§8) | Độ dài `varchar` ở các tệp menu là khởi điểm, chốt khi thi công | Mọi menu có bảng dữ liệu, `erd.md` | backend-expert |
| Q-26 (phần còn mở) | Mã tham chiếu 8 ký tự (§8 mục F) có **vừa giới hạn ký tự của nội dung chuyển khoản** do nhà cung cấp ngân hàng đặt không. ADR-0167 ghi giới hạn này **chưa đo** | Chưa có. Phụ thuộc Q-30; **không chặn bản đầu** | HP 📐 | Người dùng |
| Q-28 | **Đầu API công khai** nhận thông báo ngân hàng (không đăng nhập, xác thực bằng chữ ký): xác định **trung tâm (tenant)** thế nào khi không có phiếu xác thực? | Chưa có trong Core. Cần **ADR riêng của architect**: loại đầu API mới, cách xác định đơn vị từ dữ liệu nhận (ví dụ qua mã tham chiếu hoặc cấu hình riêng), chữ ký, giới hạn tốc độ. Spec chỉ nêu yêu cầu | HP 📐 | architect |
| Q-30 | **Nhà cung cấp** ngân hàng / cổng trung gian | Chưa chọn. Ảnh hưởng: định dạng mã tham chiếu (Q-26), khoá duy nhất của mã giao dịch ngoài (có cần thêm nhà cung cấp), chữ ký, định dạng dữ liệu gốc. **Không chặn bản đầu** | HP 📐 | Người dùng |
| Q-41 | **Trùng màu môn khi còn tông chưa dùng.** Người dùng chốt: mục tiêu mỗi môn một màu riêng, trên 6 môn thì bắt buộc trùng. Chưa chốt: khi chưa đủ 6 môn đã dùng hết tông, người dùng chọn tay màu của môn khác đang dùng thì sao | **Cho phép, không chặn, không báo lỗi** (máy chủ chỉ ưu tiên màu ít dùng lúc tự gán). Phương án khác: chặn chọn trùng khi còn tông chưa dùng | MH (MH-BR-08, MH-AC-02.7) | Người dùng |
| Q-42 | **Ô Màu ở form: bắt buộc hay không.** Dữ liệu luôn có màu (MH-BR-04); chưa chốt người dùng có phải chọn màu khi Thêm không, và ở form Sửa có bỏ trống được không | Thêm: **không bắt buộc chọn** — để trống thì máy chủ tự gán (MH-BR-05); chọn thì dùng màu chọn. Sửa: **luôn phải có màu**, bỏ trống thì không lưu (CH-TB-04) | MH (MH-AC-02.1, MH-AC-02.8) | Người dùng |
| Q-43 | **Ảnh hưởng nhập/xuất, tìm, lọc.** Màu có vào tệp xuất danh sách lớp (cột màu) không; có tìm, lọc, sắp xếp môn theo màu không | **Không**: màu chỉ để hiển thị; tệp xuất chỉ có tên môn bằng chữ (CH-BR-05); không lọc/sắp xếp theo màu. Môn **không có xuất**; nhập môn (23/11/2026) không có cột màu — xem Q-48 | MH, LH (MH-BR-10) | Người dùng |
| Q-44 | **Chỗ nào hiện tên môn thì tô màu.** Người dùng: "danh sách lớp, báo cáo, và các chỗ khác có hiện tên môn". Spec [`bao-cao/`](bao-cao/business-rules.md) hiện chưa có chỗ nào ghi tên môn; `docs/Design/Screens/40-trung-tam-danh-muc-goc.md` ghi cột "Môn dạy" của Giáo viên là chữ thuần, không nhãn màu | Hiểu "mọi chỗ hiện tên môn" **gồm cả** cột Môn dạy của Giáo viên và ô chọn môn; hình thức (nhãn, chấm màu…) do `design-expert`. Báo cáo: **đã chốt 27/11/2026** (§8 mục J): menu Báo cáo nhanh đã bỏ; ở trang chủ doanh thu, *cơ cấu đã thu theo môn* **và** *doanh thu theo lớp* (top 10) đều tô màu theo môn, bản đầu gán màu theo tên môn, thứ tự ổn định (J-5), một ánh xạ chung, về sau thay bằng màu lưu trên môn | MH, GV, LH, TC (MH-BR-09) | Người dùng |

## 8. Quyết định đã chốt — người dùng duyệt đề xuất mặc định 21/11/2026

Người dùng duyệt toàn bộ đề xuất mặc định của các câu dưới đây (kể cả vai trò ở §6); riêng Q-39, Q-40 là quyết định người dùng đưa ra trực tiếp. Nội dung giữ nguyên như khi còn là đề xuất; không thêm nghiệp vụ. Cột *Menu* chỉ tệp áp dụng; luật chi tiết nằm ở tệp menu.

### A. Thiết kế dữ liệu và luồng chính

| # | Quyết định | Menu |
| --- | --- | --- |
| Q-01 | Giáo viên **không** đăng nhập ở bản đầu; chừa cột `teacher.user_id` (để trống). Nếu có đăng nhập về sau: vai trò Giáo viên chỉ điểm danh **lớp mình** — Core chỉ có quyền theo màn × thao tác, chưa thấy phạm vi dữ liệu theo "lớp của mình" nên cơ chế cần architect lúc làm giai đoạn đó | GV, DD |
| Q-02 | Một lớp **một** giáo viên (`class.teacher_id`, được trống). Nhiều → thêm bảng `class_teacher` | LH |
| Q-03 | Giáo viên dạy **nhiều** môn (`teacher_subject`); chỉ là thông tin, **không** chặn gán giáo viên vào lớp khác môn | GV |
| Q-04 | Đổi lớp = đóng ghi danh lớp cũ (ngày ra) + mở ghi danh lớp mới (ngày vào). **Không tự cắt/chia tiền**: mỗi ghi danh có khoản đủ tháng; muốn miễn thì sửa số tiền khoản đó hoặc xoá khoản chưa có giao dịch | GD, HP |
| Q-05 | Học sinh ra giữa tháng **vẫn đóng đủ** tháng đó (đối xứng với chiều vào); từ tháng sau không phát sinh | HP |
| Q-06 | Khoản phải thu do **người dùng bấm** (kế toán) *Tạo phiếu thu tháng*, chạy lại được (chỉ bổ sung khoản thiếu); tạo cho tháng đã qua, tháng hiện tại và **tối đa tháng kế tiếp**; mọi lớp hoặc chọn một lớp. Chưa dùng việc nền | HP |
| Q-07 | **Không in** phiếu thu/biên lai ở bản đầu (xem trên màn, xuất danh sách). Nếu có về sau: cần mẫu và số biên lai (thêm dữ liệu) | HP |
| Q-08 | Đổi sang Bảo lưu/Nghỉ → **hỏi** có đóng mọi ghi danh đang mở không (ngày ra sửa được; mặc định: Q-34); khoản **đã tạo giữ nguyên**; **không ghi danh** học sinh không ở `Đang học`; quay lại học = ghi danh mới | HS, GD |
| Q-09 | Đánh dấu "đã thanh toán" thủ công = **tạo một giao dịch thu nguồn `Điều chỉnh thủ công`** cho phần còn lại, kèm lý do (không có đường đặt trạng thái tách khỏi tổng); số phải thu **không** được sửa thấp hơn tổng đã thu | HP |
| Q-10 | Được huỷ giao dịch `Tiền mặt` / `Điều chỉnh thủ công` (xoá mềm, **bắt buộc lý do**, quyền `payments.delete`, có nhật ký; nơi lưu lý do: Q-39); giao dịch ngân hàng 📐 không huỷ | HP |
| Q-11 | Ghi tay **vượt** phần còn lại của khoản → **từ chối**; thu thừa từ ngân hàng 📐: Q-27 | HP |

### B. Hồ sơ và danh mục

| # | Quyết định | Menu |
| --- | --- | --- |
| Q-12 | Chỉ **Họ tên** bắt buộc; còn lại tuỳ chọn; trùng họ tên được phép; lớp phổ thông **gõ tự do** | HS |
| Q-13 | **Không** có mã học sinh riêng ở bản đầu (nhận diện bằng họ tên + ngày sinh + SĐT phụ huynh); đối chiếu tiền dùng **mã tham chiếu của khoản** | HS |
| Q-14 | Phụ huynh: **một** người liên hệ (tên + SĐT) | HS |
| Q-15 | **Chặn** xoá khi đang dùng (CH-BR-03), học sinh dùng rồi thì chuyển `Nghỉ`; khoản **chưa có giao dịch** xoá được (tạo nhầm), có quyền xoá và xác nhận | HS, GV, MH, LH, HP |
| Q-16 | **Đổi theo người dùng 21/11/2026:** bản duyệt đầu (môn, phòng không trùng tên) **không còn hiệu lực**. Nay: **tên môn được trùng** (người dùng chọn "cho trùng cả tên môn" sau khi được giải thích nhiều ca của một môn là nhiều Lớp học); **không có phòng học** (người dùng: "bỏ phòng học, chỉ cần tên lớp ca học môn học thôi, phòng không cần đưa vào nghiệp vụ"); tên lớp **không** bắt buộc duy nhất (như cũ) | MH, LH |
| Q-17 | Lịch **không bắt buộc** khi lưu lớp (lớp mới có thể chưa xếp lịch). Phần "phòng ở cấp lớp" của bản duyệt đầu đã bỏ (Q-16, đổi 21/11/2026) | LH |
| Q-18 | Trạng thái giáo viên có hai giá trị `Đang dạy` / `Đã nghỉ` | GV |
| Q-19 | **Không kiểm** trùng lịch giáo viên giữa các lớp ở bản đầu (không cảnh báo, không chặn). Phần "phòng" đã bỏ cùng thực thể phòng (Q-16) | LH |

### C. Điểm danh, học phí, báo cáo

| # | Quyết định | Menu |
| --- | --- | --- |
| Q-20 | Buổi học không sinh tự động; khi điểm danh chọn lớp + ngày (lịch chỉ gợi ý, không chặn ngày ngoài lịch); mặc định chọn sẵn **Có mặt**; **không** điểm danh ngày tương lai; người có quyền sửa được buổi cũ (có nhật ký, không khoá theo thời gian) | DD |
| Q-21 | Quyền riêng `classes.set-fee` (cho Quản trị và Kế toán); sửa các trường khác của lớp dùng `classes.update` | LH |
| Q-22 | **Không có hạn đóng** ở bản đầu; mọi khoản chưa đóng đủ đã tạo đều là còn nợ | HP |
| Q-23 | Xuất cho học sinh, lớp, danh sách nợ, báo cáo (ngôn ngữ tệp xuất: Q-40). Từ 27/11/2026 menu Báo cáo nhanh đã bỏ và **không còn xuất báo cáo** (Q-67). **Nhập** từ tệp: người dùng đổi 23/11/2026 — làm cho Học sinh, Giáo viên, Môn học (mục G) | HS, LH, HP, BC |
| Q-24 (phần đã chốt) | Tiền tệ **VND**, số nguyên, không âm (`numeric(18,0)`). Phần độ dài `varchar`: còn mở ở §7 | Mọi menu, `erd.md` |
| Q-25 | Sĩ số = ghi danh hiệu lực tại ngày xem; đang học = học sinh `Đang học`; thu theo tháng = phải thu / đã thu / còn nợ của khoản thuộc **tháng học phí** đó; tỉ lệ đi học = `Có mặt` / tổng lượt điểm danh (vắng có phép **không** tính là đi học). Muốn thêm "tiền thực thu trong tháng theo ngày thu" → báo | BC |

### D. Giai đoạn ngân hàng 📐

| # | Quyết định | Menu |
| --- | --- | --- |
| Q-26 (phần đã chốt) | Mã tham chiếu ngắn, chữ HOA + số, không dấu, không phân biệt hoa/thường khi đối chiếu; không cấp lại khi khoản bị xoá. Kiểu sinh và độ dài: mục F (ADR-0167). Phần còn mở: §7 | HP |
| Q-27 | Giao dịch ngân hàng không khớp mã / khớp mã nhưng khoản đã đóng đủ / chuyển thừa-thiếu: không tự đoán khoản; giữ lại giao dịch để người dùng gán tay (có thể cần `payment.receivable_id` được trống và một trạng thái đối chiếu); chuyển thiếu → `Đóng một phần`; chuyển thừa → ghi nhận, hiện phần thừa để kế toán xử lý | HP 📐 |

### E. Bổ sung

| # | Quyết định | Menu |
| --- | --- | --- |
| Q-31 | Ghi danh có ngày vào sau ngày kết thúc của lớp (hoặc trước ngày bắt đầu lớp): **cho phép nhưng không phát sinh khoản** ngoài thời gian chạy của lớp (HP-BR-02); không chặn, không cảnh báo | GD |
| Q-32 | **Người dùng đổi ý có chủ đích 21/11/2026** (thay bản cho phép bằng ngày ra): ghi danh lại cùng (học sinh, lớp) thì ngày vào phải **sau hẳn** ngày ra lần trước; bằng ngày ra là không hợp lệ — để một học sinh không ra hai dòng trong một buổi điểm danh | GD |
| Q-33 | Mở lại ghi danh (xoá ngày ra) thì học sinh phải đang `Đang học`, như lúc ghi danh mới (GD-BR-03) | GD |
| Q-34 | Đóng ghi danh khi chuyển `Bảo lưu`/`Nghỉ` mà không nhập ngày ra: ngày ra mặc định = **muộn hơn giữa hôm nay và ngày vào muộn nhất của các ghi danh đang mở** của học sinh đó (HS-BR-04) | HS |
| Q-35 | Sửa ngày vào/ngày ra của một ghi danh mà làm một buổi đã điểm danh của ghi danh đó nằm ngoài khoảng ngày → **chặn**, báo số buổi đã điểm danh bị ảnh hưởng (GD-BR-07, GD-TB-05) | GD, HS, DD |
| Q-36 | Sửa ngày vào / ngày ra của ghi danh (kể cả mở lại) mà **chồng khoảng ngày hoặc không còn sau hẳn** ghi danh khác của cùng (học sinh, lớp) → **chặn**, cùng luật "sau hẳn" như ghi danh mới (GD-BR-02): GD-TB-04 | GD |
| Q-37 | Đóng ghi danh từ màn Học sinh (đổi `Bảo lưu`/`Nghỉ`) bị GD-TB-05 chặn → **không lưu gì cả** (cả đổi trạng thái lẫn đóng ghi danh), báo lỗi để người dùng sửa ngày ra hoặc chọn *giữ* ghi danh | HS, GD |
| Q-38 | Sửa ngày vào / ngày ra của ghi danh **đã có khoản phải thu**: khoản đã tạo **giữ nguyên, không chặn** (như Q-08) | GD, HP |
| Q-39 | **Người dùng chốt trực tiếp 21/11/2026:** lý do huỷ giao dịch thu **chỉ ghi ở Nhật ký hoạt động**, không đè ghi chú (`payment.note`) của giao dịch; giao dịch đã huỷ không hiện ở chi tiết khoản. Bổ sung Q-10 | HP |
| Q-40 | **Người dùng chốt trực tiếp 21/11/2026:** tệp xuất của module bằng **tiếng Việt**, cả tiêu đề cột lẫn giá trị — nhãn trạng thái tiếng Việt, ngày `dd/MM/yyyy`, tháng `MM/yyyy`. Áp mọi tệp xuất (Q-23) | HS, LH, HP, BC |

### F. Quyết định của kiến trúc sư — [ADR-0167](../../docs/adr/0167-module-trung-tam-mot-khoa-ba-cach-viet-schema-trung-tam-bang-class-giu-ten-khoa-quyen-trong-migration-dau-fe-goi-http-go-module-vi-du-chua-cho-ngan-hang.md) (chấp nhận 21/11/2026)

Các mục này không phải đề xuất mặc định do người dùng duyệt từng câu: kiến trúc sư chốt phần được giao, người dùng chốt riêng mục seed vai trò (§6).

| # | Quyết định | Menu |
| --- | --- | --- |
| Q-29 | Giữ **schema `trung_tam`**. Giữ tên bảng **`class`, `class_schedule`, `class_fee`, `class_session`** và cột **`class_id`** như `erd.md`. Ràng buộc đặt tên: không trường JSON, thuộc tính, input Angular hay biến nào tên trơn `class` (từ khoá của C# và TypeScript) — dùng `classId`, `className` hay tên có tiền tố. Đóng Q-29 | `erd.md`, LH |
| Q-26 (phần của kiến trúc sư) | Mã tham chiếu sinh **ngẫu nhiên, 8 ký tự**; bảng chữ HOA và số, **bỏ `0`, `O`, `1`, `I`, `L`**; cột giữ `varchar(30)`; đối chiếu không phân biệt hoa/thường (viết HOA đầu vào rồi so). Duy nhất theo trung tâm, **tính cả khoản đã xoá** — index `ux_receivable_tenant_reference_code` (không mệnh đề lọc `is_deleted`), nên database tự ép "không cấp lại khi khoản bị xoá" | HP |
| Tên thao tác riêng | `set-fee` (`trung-tam.classes.set-fee`) và `mark-paid` (`trung-tam.receivables.mark-paid`) giữ đúng như spec | LH, HP |

### G. Ba thay đổi người dùng chốt trực tiếp 23/11/2026

Người dùng đưa ra trực tiếp (không phải đề xuất mặc định). Chi tiết của G-2, G-3: mục H bên dưới.

| # | Quyết định | Menu |
| --- | --- | --- |
| G-1 | **Bỏ hẳn trường "Trường" (trường phổ thông) của Học sinh** ở mọi nơi: form Thêm, Sửa, bảng danh sách, hộp chi tiết, tệp xuất, tệp nhập, dữ liệu. Cột dữ liệu bị gỡ bằng migration; **dữ liệu "Trường" đã nhập sẽ mất — người dùng chấp nhận**. `Lớp phổ thông` **vẫn giữ**. Phần Q-12 nói "lớp phổ thông gõ tự do" không đổi | HS |
| G-2 | **Xem chi tiết** cho Học sinh, Giáo viên, Môn học: icon xem (hình mắt) ở cột hành động của lưới, đứng trước nút Sửa; mở **hộp thoại chỉ đọc**, cùng bố cục với form, thêm thông tin hệ thống (ngày tạo…), có nút Sửa chuyển sang sửa. Không thêm API (CH-US-02) | HS, GV, MH |
| G-3 | **Nhập từ tệp Excel** cho Học sinh, Giáo viên, Môn học theo khuôn Core ADR-0158: tải tệp mẫu, báo lỗi theo dòng, chỉ thêm mới, không cập nhật bản ghi có sẵn. Cột tệp = các trường của form, tiêu đề tiếng Việt như tệp xuất. Giáo viên: cột môn dạy ghi **tên** môn ngăn bằng dấu phẩy; tên không tồn tại hoặc trùng → lỗi dòng đó. Quyền theo khuôn quyền của module. (CH-US-03.) Thay phần "nhập: để sau" của Q-23 | HS, GV, MH |

### H. Chi tiết của đợt 23/11/2026 — người dùng duyệt 23/11/2026

Q-45, Q-46 người dùng trả lời trực tiếp; Q-47…Q-52 người dùng duyệt đề xuất mặc định. Luật nằm ở CH-US-02, CH-US-03 (README §5) và tệp menu.

| # | Quyết định | Menu |
| --- | --- | --- |
| Q-45 | **Theo khuôn Core hiện hành (ADR-0158): nhập ngay, không bước "kiểm trước".** Chọn tệp, bấm Nhập: dòng đúng được ghi, dòng lỗi không ghi và trả về bằng tệp `.xlsx` có cột Lỗi (CH-BR-12, CH-BR-13); nhập lại tệp dòng lỗi sau khi sửa (CH-AC-03.8). Không có chế độ "có dòng lỗi thì không ghi gì" | HS, GV, MH |
| Q-46 | **Khoá nhận diện dòng trùng** (CH-BR-14): so không phân biệt hoa/thường, bỏ khoảng trắng hai đầu, **có phân biệt dấu**, ô trống chỉ giống ô trống; chỉ so với bản ghi chưa xoá và các dòng đã thêm trước đó trong cùng tệp. **Học sinh** = Họ tên + Ngày sinh + SĐT phụ huynh; **Giáo viên** = Họ tên + SĐT; **Môn học** = Tên môn. **Nhập chặn trùng tên môn; form Thêm vẫn cho trùng** (Q-16 giữ nguyên cho form) | HS, GV, MH |
| Q-47 | Cột Môn dạy: so tên môn không phân biệt hoa/thường, bỏ khoảng trắng từng tên, có phân biệt dấu; cùng môn ghi hai lần (kể cả khác hoa/thường) → dòng lỗi; ô trống → không môn; tên môn có dấu phẩy không nhập được qua tệp; chỉ tra môn chưa xoá | GV |
| Q-48 | Không có cột Trạng thái: học sinh nhập vào luôn `Đang học`, giáo viên luôn `Đang dạy`; cột Trạng thái của tệp xuất bị bỏ qua và nêu tên. Môn học không có cột Màu (máy chủ tự gán, MH-BR-05). Tiêu đề lấy nhãn ô của form, thống nhất với spec màn `docs/Design/Screens/40-trung-tam-danh-muc-goc.md` (23/11/2026): Học sinh — "Phụ huynh" (như tệp xuất); Môn học — "Tên môn". Cột: Học sinh — Họ tên, Ngày sinh, Lớp phổ thông, Phụ huynh, SĐT phụ huynh, Ghi chú; Giáo viên — Họ tên, SĐT, Môn dạy, Ghi chú; Môn học — Tên môn | HS, GV, MH |
| Q-49 | Giới hạn tệp theo mặc định chung của Core, không đặt riêng: 50.000 dòng, 20 MB, nhận `.xlsx` và `.csv` | HS, GV, MH |
| Q-50 | Nhập cần `<tài-nguyên>.import` **và** `<tài-nguyên>.create`; nhập giáo viên **không** đòi thêm `subjects.read`; thêm hai khoá mới `teachers.import`, `subjects.import` (khuôn tên `trung-tam.<tài-nguyên>.import`). Vai trò gợi ý §6: Giáo vụ có `students.import`; `teachers.import`, `subjects.import` chỉ Quản trị (toàn quyền) vì Giáo vụ vốn chỉ có `teachers.read`, `subjects.read`. Dòng `students` "trừ xoá" của Giáo vụ ở §6 nay gồm cả `import` | HS, GV, MH |
| Q-51 | Thông tin hệ thống của hộp chi tiết chỉ gồm **Ngày tạo**, hiện theo **định dạng ngày giờ chung của Core** (`HH:mm dd/MM/yyyy`), không đặt riêng; không người tạo, không ngày sửa (không thêm API) | HS, GV, MH |
| Q-52 | (a) Mở chi tiết bản ghi đã bị xoá: không mở hộp, hiện CH-TB-11. (b) Huỷ form Sửa mở từ hộp chi tiết: về **lưới** | HS, GV, MH |

### I. Thay đổi người dùng chốt trực tiếp 27/11/2026

| # | Quyết định | Menu |
| --- | --- | --- |
| I-1 | **Bỏ menu "Báo cáo nhanh"; chuyển thành trang chủ báo cáo doanh thu** của trung tâm, và "cần thêm chart (biểu đồ) vào Core" (nguyên văn: "bỏ phần báo cáo nhanh và chuyển phần này thành trang chủ báo cáo doanh thu của lớp học thêm, cần thêm chart vào core"). **Ban đầu chỉ hai ý này là người dùng chốt;** các chi tiết còn lại của trang lấy từ bản xem trước giao diện (thư mục xem trước, không nằm trong git) và đã được người dùng duyệt từng điểm cùng ngày ở mục J bên dưới (Q-53…Q-68); Q-69, Q-70 là quyết định kiến trúc đã chốt cùng ngày. Định nghĩa số liệu `BC-BR-01…05` (Q-25) **giữ nguyên hiệu lực** | TC, BC |

### J. Trang chủ doanh thu — người dùng duyệt đề xuất mặc định 27/11/2026

Người dùng duyệt cả 16 câu Q-53…Q-68 theo đúng đề xuất mặc định (27/11/2026). Nội dung giữ nguyên như đề xuất; không thêm nghiệp vụ. Luật và AC: [`trang-chu/business-rules.md`](trang-chu/business-rules.md). Q-69, Q-70 là quyết định kiến trúc đã chốt cùng ngày (hai hàng cuối bảng).

| # | Quyết định | Menu |
| --- | --- | --- |
| Q-53 *(đã đổi 27/11/2026, xem J-6; nội dung ban đầu giữ để tra)* | **Nơi đặt và quyền xem.** Trang doanh thu **thay trang chào của Core** (`CORE_HOME`) cho mọi người dùng của trung tâm sau đăng nhập. Người có `trung-tam.reports.read` thấy trang doanh thu; người không có khoá thấy **trang chào mặc định của Core** (không số tiền, không lỗi). Giữ khoá cũ `reports` | TC |
| Q-54 | **Bảng "học sinh còn nợ nhiều nhất": quyền và liên kết.** Thiếu `trung-tam.receivables.read` thì **ẩn cả khối**; có quyền thì hiện kèm liên kết "Xem tất cả" sang danh sách nợ của Học phí (HP-US-04, cùng số liệu) | TC, HP |
| Q-55 | **"Doanh thu" = Đã thu theo tháng học phí** (BC-BR-04), không theo ngày thu: tiền thu ngày 05/10 cho học phí tháng 09 nằm ở tháng 09. Thẻ gọi "Đã thu", tên trang "doanh thu" | TC, BC |
| Q-56 | **Học sinh đang học** luôn là số **hiện tại**, nói rõ trên thẻ, không đổi theo tháng chọn, không có biến động (hệ thống không lưu lịch sử trạng thái học sinh) | TC, BC |
| Q-57 | **Tỉ lệ đi học toàn trung tâm gộp theo lượt**: tổng lượt `Có mặt` / tổng lượt điểm danh của mọi lớp trong tháng, không trung bình các tỉ lệ lớp | TC |
| Q-58 | **Biến động so với tháng trước** trên thẻ: đã thu, phải thu, còn nợ hiện **%** làm tròn số nguyên; tỉ lệ đi học hiện **điểm phần trăm** một chữ số thập phân; tháng trước bằng 0 hoặc chưa có dữ liệu thì không hiện; Còn nợ tăng là **xấu**, Đã thu và tỉ lệ đi học tăng là **tốt**, Phải thu **trung tính**; "tháng trước" lấy **số hôm nay** của tháng trước (không phải ảnh chụp cuối tháng đó), thẻ ghi chú điều này | TC |
| Q-59 | **Tháng mặc định và phạm vi chọn:** mặc định **tháng hiện tại**; chọn từ **24 tháng trước đến tháng hiện tại**, không chọn tháng kế tiếp | TC |
| Q-60 | **Cửa sổ 12 tháng** của biểu đồ **kết thúc ở tháng đang chọn** (đổi tháng thì cửa sổ trượt), tháng đang chọn được phân biệt; tháng chưa có dữ liệu: tiền hiện 0, đi học hiện "chưa có dữ liệu" (không vẽ thành 0%) | TC |
| Q-61 | **Cơ cấu đã thu theo môn:** đã thu của khoản → ghi danh → lớp → **môn hiện tại** của lớp; hai môn trùng tên **tách riêng** (nhóm theo môn, không theo tên); hiện **mọi môn có đã thu > 0**, giảm dần, **không** gộp "Khác" (cách vẽ khi nhiều môn: `design-expert`); tô màu theo môn — **bản đầu tô tạm theo tên môn, thứ tự ổn định** (điều chỉnh 27/11/2026, xem hàng Q-44 (phần báo cáo) và J-5 ở mục J) | TC, MH |
| Q-62 | **Doanh thu theo lớp (top 10):** doanh thu của lớp = tổng đã thu (BC-BR-04) của các khoản thuộc ghi danh của lớp trong tháng đang chọn; cố định **10** lớp, giảm dần; hòa nhau thì **tên lớp tăng dần**; lớp đã thu 0 **không hiện**; **không** có "xem tất cả" | TC |
| Q-63 | **Bảng học sinh còn nợ nhiều nhất:** còn nợ **cộng dồn mọi tháng, mọi lớp** (tiền lệ HP-AC-04.3), **không** theo tháng đang chọn; **10** dòng; hòa nhau thì **họ tên tăng dần**; cột: **Học sinh, Lớp, Nợ từ tháng** (tháng sớm nhất còn nợ), **Số tháng nợ** (số tháng học phí còn nợ > 0), **Còn nợ**; học sinh nợ nhiều lớp thì cột Lớp hiện "Nhiều lớp"; một dòng cho mỗi học sinh | TC, HP |
| Q-64 | **Bỏ cột "Quá hạn / Chưa quá hạn"** (Q-22: không có hạn đóng). "Nợ từ tháng" và "Số tháng nợ" đã cho biết mức cũ của nợ | TC |
| Q-65 | **Bỏ đường "mục tiêu đi học 90%"** ở bản đầu; không mức mục tiêu nào | TC |
| Q-66 | **Bỏ khỏi trang chủ:** sĩ số từng lớp, ô Ngày xem, bảng theo lớp (Lớp · Môn · Sĩ số · Tỉ lệ đi học · Có mặt / tổng lượt), sắp xếp, ô tìm tên lớp. **Hệ quả đã biết:** không còn nơi xem sĩ số và tỉ lệ đi học của từng lớp; `GD-BR-04` (sĩ số chỉ để thống kê) và `BC-BR-03` (định nghĩa sĩ số) mất chỗ hiển thị — **không** thêm chỗ hiển thị mới. Định nghĩa `BC-BR-03` giữ nguyên ở `bao-cao/` | TC, BC, GD |
| Q-67 | **Bỏ xuất tệp ở trang chủ** (không còn xuất bảng theo lớp, cột Tháng, Ngày xem). Xuất danh sách nợ vẫn có ở Học phí (`receivables.export`, HP-AC-04.8). Khoá `trung-tam.reports.export` không còn nơi dùng — gỡ khỏi mục Quyền; vai trò gợi ý Kế toán thành `reports.read` *(đổi tiếp ở J-6: không còn khoá `reports` nào)*; việc gỡ khoá khỏi dữ liệu quyền thuộc `backend-expert` | TC, BC, HP |
| Q-68 | **Bỏ bộ lọc / tìm:** trang chỉ có chọn tháng, không lọc theo môn, lớp, học sinh | TC |
| Q-69 | **Biểu đồ vào Core:** người dùng chọn **Apache ECharts** (27/11/2026); kiến trúc sư chốt ở [ADR-0174](../../docs/adr/0174-bieu-do-core-boc-echarts-nap-dong-chi-canvas.md) (component biểu đồ của Core bọc ECharts). Spec nghiệp vụ chỉ đòi biểu đồ hiện đúng số theo TC-BR-02 | Core, TC |
| Q-70 | **Hợp đồng API của trang chủ doanh thu** (kiến trúc sư đề xuất, phiên chính xác nhận 27/11/2026): `GET reports/overview` (gộp chuỗi 12 tháng, cơ cấu theo môn, top lớp), `GET receivables/top-debtors` (học sinh còn nợ nhiều nhất); **gỡ** `summary`, `classes`, xuất báo cáo và khoá `trung-tam.reports.export`. `backend-expert` đang ghi card ở [`reports.md`](../../docs/contracts/du-an/reports.md), [`receivables.md`](../../docs/contracts/du-an/receivables.md) (nguồn đối chiếu kỹ thuật; spec không thiết kế API) | TC |
| Q-44 (phần báo cáo) | **Người dùng chốt trực tiếp 27/11/2026:** *doanh thu theo lớp* (top 10) **có** tô màu theo môn. **Bản đầu tô tạm theo tên môn, thứ tự ổn định** (J-5: không theo thứ tự đã thu trong trang), dùng **một ánh xạ chung** cho khối cơ cấu đã thu theo môn và khối top 10 lớp (cùng một môn ra cùng một màu ở cả hai khối). Khi làm lượt "Màu môn học" (MH-BR-04…) thì thay bằng **màu lưu trên môn**. Điều chỉnh Q-61 mục 4 ("tô màu theo màu môn") thành tô tạm như trên | TC, MH |
| J-1 | **Người dùng chốt trực tiếp 27/11/2026:** nhãn tài nguyên quyền `trung-tam.reports` trên trang phân quyền đổi từ "Báo cáo nhanh" thành **"Trang chủ doanh thu"** (khoá `trung-tam.reports.read` giữ nguyên) — **không còn đối tượng từ J-6 (tài nguyên `reports` bị gỡ)**; giữ dòng này để tra | TC, BC |
| J-2 | **Người dùng chốt trực tiếp 27/11/2026:** địa chỉ cũ `/trung-tam/reports` **chuyển hướng về `/trang-chu`** | TC |
| J-3 | **Người dùng chốt trực tiếp 27/11/2026:** biểu đồ bản đầu **không** có thu phóng hay kéo chọn vùng; thêm khi có màn dữ liệu lớn đầu tiên | TC |
| J-4 | **Người dùng chốt trực tiếp 27/11/2026:** số tiền trên **thẻ số liệu** rút gọn kiểu "204,6 triệu ₫"; số **đủ đồng** hiện ở tooltip và trong tên truy cập cho trình đọc màn hình. Bảng nợ và các chỗ khác không đổi (đủ đồng như AC hiện có). Số dưới 1 triệu hay rất lớn: Q-71 (hàng dưới) | TC |
| J-5 | **Người dùng chốt trực tiếp 27/11/2026:** màu môn gán **theo tên môn, theo thứ tự ổn định**, **không** theo thứ tự đã thu trong trang — một môn giữ cùng màu giữa các tháng; khối vẫn xếp theo đã thu; vẫn **một ánh xạ chung** cho cơ cấu theo môn và top 10 lớp. Chi tiết tính thứ tự: Q-72 (hàng dưới). Thay điều khoản "tô tạm theo thứ tự môn trong trang" cùng ngày (Q-44, phần báo cáo) | TC, MH |
| J-6 | **ĐỔI QUYẾT ĐỊNH Q-53 — người dùng chốt trực tiếp 27/11/2026** (nguyên văn: "tôi quyết định hiện với mọi user"; khi hỏi lại chọn các ý dưới). Trước đó (Q-53): người có `trung-tam.reports.read` thấy trang doanh thu, người khác thấy trang chào Core. **Nay:** (1) **thẻ số liệu và biểu đồ** của trang chủ doanh thu hiện với **mọi người dùng của đơn vị**, không cần quyền nào; (2) bảng "Học sinh còn nợ nhiều nhất" **vẫn cần** `trung-tam.receivables.read` (Q-54 giữ nguyên: thiếu quyền thì ẩn khối); (3) quyền `trung-tam.reports.read` không còn tác dụng nên **gỡ**; cùng `trung-tam.reports.export` (Q-67) thì tài nguyên `reports` **không còn khoá nào**; (4) J-1 (đổi nhãn quyền thành "Trang chủ doanh thu") **không còn đối tượng**; (5) vai trò gợi ý Kế toán (§6) bỏ `reports`. Hệ quả người dùng đã biết khi chọn: mọi nhân viên của đơn vị, kể cả người chỉ có quyền điểm danh, đọc được doanh thu, phải thu, còn nợ và tỉ lệ đi học toàn trung tâm. Việc gỡ khoá khỏi dữ liệu quyền thuộc `backend-expert` | TC |
| Q-71 | **Thẻ số liệu: số nhỏ trên thẻ** (người dùng duyệt đề xuất 27/11/2026): số **dưới 1 triệu hiện đủ đồng** ("40.000 ₫"), không hiện "0,0 triệu ₫"; từ 1 triệu trở lên luôn đơn vị triệu một chữ số thập phân, kể cả trên 1.000 triệu ("1.250,0 triệu ₫"). Cách làm tròn nửa: `design-expert` | TC |
| Q-72 | **Màu môn bản đầu: thứ tự ổn định** (người dùng duyệt đề xuất 27/11/2026): ánh xạ môn → màu tính trên **mọi môn chưa xoá** của đơn vị (một môn giữ màu giữa các tháng dù tháng đó không có đã thu); hai môn **trùng tên cùng màu**; thêm môn mới có thể đổi màu một số môn khác (chấp nhận ở bản tạm, tới lượt "Màu môn học"); quá số màu có sẵn thì **quay vòng**. Cách sắp "ổn định" cụ thể (ví dụ tên A–Z): `frontend-expert` | TC, MH |
| Q-73 | **Tài khoản vận hành chưa làm việc trong đơn vị nào** (người dùng duyệt đề xuất 27/11/2026): thấy **trang chào mặc định của Core** (không số tiền, không lỗi); khi đã chọn làm việc trong một đơn vị thì thấy trang doanh thu của đơn vị đó | TC |
