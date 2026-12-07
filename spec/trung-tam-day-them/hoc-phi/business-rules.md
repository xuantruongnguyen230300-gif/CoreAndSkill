---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Menu Học phí — luật nghiệp vụ (khoản phải thu, thu tiền, đánh dấu thủ công, nợ)

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `HP-`. Tổng quan, luật chung `CH-`, câu hỏi mở: [`../README.md`](../README.md). Sơ đồ quan hệ: [`../erd.md`](../erd.md). Mọi mục đã chốt (người dùng 20/11/2026, hoặc duyệt đề xuất mặc định 21/11/2026 — nhãn `Q-nn` chỉ nguồn quyết định, xem [`../README.md`](../README.md) §8); `⏳ Q-nn` là phần còn mở; 📐 là giai đoạn sau.

| | |
| --- | --- |
| **Phân loại** | Module (menu của dự án `trung-tam-day-them`) |
| **Ngày** | 2026-11-20 |
| **Trạng thái** | Đã chốt, chưa thi công — Q-05, Q-06, Q-09 và các câu khác đã duyệt 21/11/2026 (README §8); kiểu sinh và độ dài mã tham chiếu đã chốt ở ADR-0167 (README §8 mục F); còn mở: Q-26 phần tương thích giới hạn ký tự của nhà cung cấp, Q-28, Q-30 (ngân hàng 📐, làm sau) |

## 1. Bối cảnh và phạm vi

Đây là phần **thay sổ thu tiền**: mỗi tháng mỗi học sinh đang ghi danh có một **khoản phải thu**; kế toán ghi nhận từng lần thu; xem ai còn nợ. Học phí lớp và luật kế thừa do menu Lớp học làm chủ; menu này chỉ **dùng** mức hiệu lực.

Về sau học sinh chuyển khoản và ngân hàng tự gọi API về hệ thống. Bản đầu **chừa chỗ**: khoản có mã tham chiếu duy nhất; giao dịch thu có nguồn, mã giao dịch ngoài duy nhất, dữ liệu gốc (HP-BR-10, HP-BR-11).

**Có:** tạo khoản phải thu theo tháng; ghi nhận thu tiền (tiền mặt, chuyển khoản ghi tay); sửa số tiền riêng một khoản; đánh dấu đã thanh toán thủ công; huỷ giao dịch ghi nhầm; xem nợ theo tháng/lớp/học sinh.

**KHÔNG:** giảm giá, học bổng, anh em ruột · trừ tiền khi vắng · biên lai in (Q-07) · hạn đóng, tính phạt, nhắc nợ tự động (Q-22) · nhận thanh toán ngân hàng (📐, HP-US-05, chỉ yêu cầu nghiệp vụ) · báo cáo tổng hợp (menu Báo cáo).

| Thuật ngữ | Nghĩa |
| --- | --- |
| Khoản phải thu | Số tiền một học sinh (qua một ghi danh) phải đóng cho một tháng học phí. Mỗi khoản có **mã tham chiếu duy nhất** |
| Phiếu thu tháng | Cách gọi thao tác *tạo hàng loạt khoản phải thu cho một tháng* (Q-06). **Không** phải biên lai in (Q-07) |
| Giao dịch thu | Một lần nhận tiền cho một khoản; nguồn **Tiền mặt** / **Chuyển khoản ngân hàng** / **Điều chỉnh thủ công** |
| Mã tham chiếu | Mã ngắn duy nhất của khoản, dùng làm nội dung chuyển khoản để đối chiếu |
| Mã giao dịch ngoài | Mã do ngân hàng/cổng cấp cho một giao dịch; dùng để không ghi trùng khi bên đó gửi lại cùng thông báo 📐 |
| Trạng thái khoản | **Chưa đóng** · **Đóng một phần** · **Đã đóng đủ** — suy ra từ tổng đã thu so với số phải thu |
| Còn nợ | Số phải thu trừ tổng đã thu, khi lớn hơn 0 |

## 2. User Story

### HP-US-01 — Tạo khoản phải thu theo tháng

> Là kế toán, tôi muốn tạo khoản phải thu của tháng cho mọi học sinh đang ghi danh, mỗi khoản lấy học phí lớp của tháng đó, để biết tháng này ai phải đóng bao nhiêu.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| HP-AC-01.1 (Q-06) | Lớp `Toán 9A` mức 800.000; An ghi danh từ 15/09/2026, chưa ngày ra | Bấm *Tạo phiếu thu tháng* chọn 09/2026 | An có khoản 09/2026, số phải thu **800.000 (đủ tháng dù vào giữa tháng)**, `Chưa đóng`, có mã tham chiếu; HP-TB-02 nêu số khoản đã tạo |
| HP-AC-01.2 | Như HP-AC-01.1 đã tạo | Bấm tạo lại tháng 09/2026 | Không tạo trùng; HP-TB-02 nêu *tạo 0, đã có sẵn N* |
| HP-AC-01.3 | Đã tạo tháng 09/2026; sau đó ghi danh Bình ngày 20/09/2026 | Bấm tạo lại 09/2026 | Chỉ tạo thêm khoản của Bình |
| HP-AC-01.4 | Lớp `Toán 9A` bắt đầu 01/09/2026 | Tạo cho tháng 08/2026 | Không có khoản nào của lớp này; HP-TB-01 nêu lớp chưa có mức học phí / chưa chạy ở tháng đó |
| HP-AC-01.5 (Q-05) | Ghi danh có ngày ra 31/08/2026; ghi danh khác ra 15/09/2026 | Tạo cho 09/2026 | Ghi danh ra 31/08: **không** khoản 09/2026. Ghi danh ra 15/09: **có** khoản 09/2026 (thu đủ tháng) |
| HP-AC-01.6 | Mức học phí `Toán 9A`: 800.000 tới 12/2026, 900.000 từ 01/2027 | Tạo cho 12/2026, rồi 01/2027 | Số phải thu lần lượt 800.000 và 900.000 |
| HP-AC-01.7 | Hai khoản được tạo | Xem mã tham chiếu | Hai mã **khác nhau**; mã không đổi khi sửa khoản |
| HP-AC-01.8 | Học sinh học hai lớp, cả hai ghi danh còn hiệu lực 09/2026 | Tạo 09/2026 | Học sinh có **hai** khoản (mỗi ghi danh một khoản), mỗi khoản một mã |
| HP-AC-01.9 | Lớp `Toán 9A` kết thúc 30/11/2026 | Tạo cho 12/2026 | Không có khoản của lớp này |
| HP-AC-01.10 (Q-06) | Hôm nay tháng 11/2026 | Tạo cho tháng 01/2027 (xa hơn tháng kế tiếp) | Không tạo; HP-TB-10 |
| HP-AC-01.11 | Tài khoản không có `trung-tam.receivables.create` | Mở màn Học phí | Không có nút *Tạo phiếu thu tháng* |
| HP-AC-01.12 (HP-BR-16) | Tháng 09/2026: `Toán 9A` đủ điều kiện (mức 800.000, An ghi danh hiệu lực); `Văn 9A` có ghi danh hiệu lực nhưng chưa có mức học phí hiệu lực tại 09/2026; `Lý 9A` có ghi danh hiệu lực nhưng bắt đầu từ 01/10/2026 | Bấm *Tạo phiếu thu tháng* chọn 09/2026, mọi lớp | Tạo khoản của An; kết quả nêu **hai lớp bị bỏ qua**: `Văn 9A` (chưa có mức học phí) và `Lý 9A` (ngoài thời gian chạy); không hiện lỗi, không có khoản nào cho hai lớp đó |
| HP-AC-01.13 (HP-BR-16) | Lớp `Hoá 9A` đã kết thúc 31/07/2026, không còn ghi danh hiệu lực trong 09/2026 | Tạo 09/2026 mọi lớp; rồi tạo 09/2026 chọn riêng `Hoá 9A` | Mọi lớp: `Hoá 9A` **không** có trong danh sách bỏ qua. Chọn riêng: không có khoản nào, kết quả nêu `Hoá 9A` bị bỏ qua (ngoài thời gian chạy) |

### HP-US-02 — Ghi nhận thu tiền

> Là kế toán, tôi muốn ghi nhận mỗi lần nhận tiền cho một khoản phải thu, để khoản chuyển đúng trạng thái và có lịch sử thu.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| HP-AC-02.1 | Khoản của An 800.000 `Chưa đóng` | Ghi nhận `Tiền mặt` 800.000 ngày 16/09/2026 | HP-TB-05; khoản `Đã đóng đủ`; lịch sử có một giao dịch nguồn `Tiền mặt` |
| HP-AC-02.2 | Như HP-AC-02.1 | Ghi nhận 300.000, sau đó 500.000 | Sau lần một: `Đóng một phần`, còn nợ 500.000. Sau lần hai: `Đã đóng đủ` |
| HP-AC-02.3 | Form ghi nhận | Nhập số tiền `0`, `-5`, `abc`, hoặc trống | Không lưu; CH-TB-07 |
| HP-AC-02.4 (Q-11) | Khoản còn nợ 500.000 | Ghi nhận 600.000 | Không lưu; HP-TB-09 |
| HP-AC-02.5 | Một khoản có 2 giao dịch | Xem chi tiết khoản | Thấy từng giao dịch: số tiền, ngày thu, nguồn, người ghi; tổng đã thu = tổng các giao dịch |
| HP-AC-02.6 (Q-10) | Giao dịch `Tiền mặt` 300.000 ghi nhầm | Huỷ giao dịch, nhập lý do | HP-TB-08; tổng đã thu giảm 300.000, trạng thái khoản tính lại; giao dịch **biến khỏi** lịch sử ở chi tiết khoản (Q-39) và không còn trong tổng; lý do huỷ có ở Nhật ký hoạt động |
| HP-AC-02.7 (Q-10) | Huỷ giao dịch | Để trống lý do | Không huỷ; HP-TB-04 |
| HP-AC-02.9 (Q-39) | Giao dịch `Tiền mặt` 300.000 ghi lúc nhận với ghi chú `Mẹ An nộp` | Huỷ giao dịch với lý do `Ghi nhầm khoản` | Ghi chú `Mẹ An nộp` của giao dịch **không đổi** (không bị lý do đè); `Ghi nhầm khoản` chỉ thấy ở dòng Nhật ký hoạt động của lần huỷ; giao dịch không còn hiện ở chi tiết khoản |
| HP-AC-02.8 | Tài khoản không có `trung-tam.payments.create` | Mở khoản còn nợ | Không có nút Ghi nhận thu tiền |

### HP-US-03 — Sửa khoản phải thu và đánh dấu đã thanh toán thủ công

> Là kế toán, tôi muốn sửa số tiền của riêng một khoản và/hoặc đánh dấu đã thanh toán khi có điều chỉnh ngoài luồng, kèm lý do, để sổ khớp thực tế mà không làm hỏng quy tắc chung.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| HP-AC-03.1 | Khoản của An 800.000 chưa có giao dịch | Sửa số phải thu thành 600.000, lý do `giảm cho vào giữa tháng` | Lưu; khoản của học sinh khác và **mức học phí lớp** không đổi; nhật ký ghi giá trị trước/sau và lý do |
| HP-AC-03.2 | Như HP-AC-03.1 | Sửa số tiền, để trống lý do | Không lưu; HP-TB-04 |
| HP-AC-03.3 (Q-09) | Khoản 800.000 đã thu 500.000 | Sửa số phải thu thành 400.000 | Không lưu; HP-TB-03 |
| HP-AC-03.4 (Q-09) | Khoản 800.000, đã thu 300.000, còn nợ 500.000 | Đánh dấu `Đã thanh toán`, lý do `phụ huynh nộp ở sổ cũ` | Khoản `Đã đóng đủ`; có **thêm một giao dịch nguồn `Điều chỉnh thủ công` 500.000** kèm lý do; tổng đã thu = 800.000 |
| HP-AC-03.5 | Khoản đã `Đã đóng đủ` | Đánh dấu `Đã thanh toán` | Không có thay đổi; HP-TB-06 |
| HP-AC-03.6 | Khoản đã có giao dịch | Xoá khoản | Không xoá; HP-TB-07 |
| HP-AC-03.7 (Q-15) | Khoản chưa có giao dịch nào (tạo nhầm) | Xoá, đồng ý CH-TB-05 | Khoản biến mất; mã tham chiếu của nó **không** được cấp lại cho khoản khác |
| HP-AC-03.8 | Tài khoản không có `trung-tam.receivables.mark-paid` | Mở khoản còn nợ | Không có nút Đánh dấu đã thanh toán |
| HP-AC-03.9 | Bất kỳ ai tạo khoản, sửa số tiền, xoá khoản, ghi nhận hay huỷ giao dịch, đánh dấu thanh toán | Mở màn Nhật ký hoạt động của Core | Thấy dòng ghi người làm, thời điểm, loại thao tác, khoản liên quan; sửa số tiền ghi giá trị trước và sau |

### HP-US-04 — Xem ai còn nợ

> Là kế toán, tôi muốn xem danh sách còn nợ theo tháng, theo lớp, theo học sinh, để nhắc đóng và đối chiếu sổ.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| HP-AC-04.1 (Q-22) | Tháng 09/2026 có 3 khoản: An `Đã đóng đủ`, Bình `Đóng một phần` (còn 500.000), Châu `Chưa đóng` (800.000) | Chọn tháng 09/2026 | Hiện **Bình và Châu**; không hiện An. Mỗi dòng: học sinh, lớp, số phải thu, đã thu, còn nợ, mã tham chiếu |
| HP-AC-04.2 | Như HP-AC-04.1; Bình học `Toán 9A`, Châu học `Văn 9A` | Lọc lớp `Toán 9A` | Chỉ hiện Bình |
| HP-AC-04.3 | An còn nợ tháng 09 (lớp Toán) và tháng 10 (lớp Văn) | Chọn học sinh An, không chọn tháng | Hiện cả hai khoản nợ của An qua mọi tháng, mọi lớp, kèm **tổng còn nợ** |
| HP-AC-04.4 | Không còn khoản nợ phù hợp bộ lọc | Xem danh sách | Trạng thái rỗng "Không có khoản nợ" (CH-TB-10); không bảng trống không giải thích |
| HP-AC-04.5 | Danh sách đang hiện 2 dòng còn nợ 500.000 và 800.000 | Xem dòng tổng | Tổng còn nợ 1.300.000 |
| HP-AC-04.6 | Khoản bị xoá mềm | Xem công nợ | Không hiện |
| HP-AC-04.7 | Tài khoản có `trung-tam.receivables.read`, không có `trung-tam.receivables.export` | Xem danh sách nợ | Xem được; không có nút Xuất |
| HP-AC-04.8 (Q-40) | Tháng 09/2026 có khoản của Bình `Đóng một phần`; tài khoản có `trung-tam.receivables.export` | Xuất danh sách nợ | Tệp có tiêu đề cột bằng tiếng Việt; dòng của Bình: tháng `09/2026`, trạng thái `Đóng một phần` (không `partial`, không `2026-09-01`) |

### HP-US-05 — 📐 Nhận thanh toán ngân hàng tự động (giai đoạn sau)

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Là kế toán, tôi muốn khi phụ huynh chuyển khoản đúng nội dung (mã tham chiếu), hệ thống tự ghi giao dịch và cập nhật khoản phải thu, để không phải đối chiếu sao kê bằng tay.

Làm **sau**, nhưng **chắc chắn làm**; bản đầu chỉ chừa chỗ ở dữ liệu. Ngân hàng (hoặc cổng trung gian — nhà cung cấp chưa chọn, Q-30) tự gọi API về hệ thống. Đầu API đó là **đầu công khai** (không đăng nhập, xác thực bằng chữ ký) — loại này **chưa có trong Core**, cần ADR riêng của kiến trúc sư (Q-28). Spec chỉ nêu yêu cầu nghiệp vụ; không thiết kế kỹ thuật.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| HP-AC-05.1 📐 | Khoản của An 800.000 mã tham chiếu `X`; ngân hàng gửi giao dịch 800.000 nội dung chứa `X`, mã giao dịch ngoài `T1` | Hệ thống nhận | Có một giao dịch nguồn `Chuyển khoản ngân hàng` 800.000 gắn khoản của An; khoản `Đã đóng đủ`; dữ liệu gốc ngân hàng gửi được lưu nguyên |
| HP-AC-05.2 📐 | Đã ghi nhận `T1` | Ngân hàng gửi lại **cùng** thông báo mã `T1` | **Không** ghi giao dịch thứ hai; tổng đã thu không đổi |
| HP-AC-05.3 📐 (Q-27) | Nội dung chuyển khoản không chứa mã tham chiếu nào có thật | Hệ thống nhận | Không gắn vào khoản nào theo cách đoán; không mất dấu giao dịch (cách xử lý do Q-27) |
| HP-AC-05.4 📐 | Thông báo không có chữ ký hợp lệ | Hệ thống nhận | Từ chối; không ghi gì |

## 3. Business Rule

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| HP-BR-01 | Khoản phải thu tính **theo ghi danh × tháng**: tối đa **một** khoản cho mỗi cặp (ghi danh, tháng). Tạo lại cùng tháng chỉ **bổ sung** khoản còn thiếu, không tạo trùng | Trùng: bỏ qua, HP-TB-02 | Chốt; bổ sung chốt 21/11/2026 (Q-06) |
| HP-BR-02 | Khoản của tháng M chỉ phát sinh khi ghi danh **hiệu lực ít nhất một ngày trong tháng M** (định nghĩa ở menu Ghi danh) và tháng M nằm trong thời gian chạy của lớp. **Số tiền lúc tạo = mức học phí hiệu lực của lớp tại M** (quy tắc kế thừa do menu Lớp học làm chủ: `LH-BR-05`) và được **chụp lại** vào khoản; đổi mức sau đó không đổi khoản (`LH-BR-06`) | Không có mức: HP-TB-01 | Chốt (chụp); điều kiện chốt 21/11/2026 (Q-05) |
| HP-BR-03 | **Thu đủ tháng:** học sinh vào lớp giữa tháng vẫn thu **đủ** học phí tháng đó, không chia theo ngày hay số buổi. Học sinh ra giữa tháng: Q-05 | — | Chốt (vào giữa tháng); ra giữa tháng chốt 21/11/2026 (Q-05) |
| HP-BR-04 | **Điều chỉnh ngoài luồng:** người dùng có quyền được (a) sửa **số phải thu của riêng khoản đó** và/hoặc (b) cập nhật khoản thành **đã thanh toán**; mỗi lần **bắt buộc ghi chú lý do**; có nhật ký thao tác (HP-BR-14). Số phải thu không được sửa thấp hơn tổng đã thu | Thiếu lý do: HP-TB-04. Thấp hơn đã thu: HP-TB-03 | Chốt (a, b, lý do, nhật ký); ràng buộc dưới đã thu chốt 21/11/2026 (Q-09) |
| HP-BR-05 | **Khoản phải thu tách khỏi giao dịch thu.** Một khoản có nhiều giao dịch. **Tổng đã thu** = tổng giao dịch thu chưa huỷ của khoản. **Trạng thái khoản suy ra**: `Chưa đóng` (tổng = 0 và số phải thu > 0), `Đóng một phần` (0 < tổng < số phải thu), `Đã đóng đủ` (tổng ≥ số phải thu, kể cả số phải thu = 0) | — | Chốt |
| HP-BR-06 | **Đánh dấu "đã thanh toán" thủ công = tạo một giao dịch thu nguồn `Điều chỉnh thủ công` cho đúng phần còn lại**, kèm lý do, để tổng đã thu vẫn khớp trạng thái. Không có đường "đặt trạng thái" tách rời tổng | Khoản đã đóng đủ: HP-TB-06 | Chốt 21/11/2026 (Q-09, mô hình đã duyệt) |
| HP-BR-07 | **Giao dịch thu** có: số tiền > 0, ngày thu, nguồn (`Tiền mặt` / `Chuyển khoản ngân hàng` / `Điều chỉnh thủ công`). `Điều chỉnh thủ công` bắt buộc có lý do. Ở bản đầu, người dùng ghi tay `Tiền mặt` và `Chuyển khoản ngân hàng` (đối chiếu sao kê) | Số tiền sai: CH-TB-07. Thiếu lý do: HP-TB-04 | Chốt (nguồn); ghi tay chốt 21/11/2026 (Q-09) |
| HP-BR-08 | Ghi nhận **không được vượt** phần còn lại của khoản khi người dùng ghi tay | HP-TB-09 | Chốt 21/11/2026 (Q-11) |
| HP-BR-09 | Huỷ giao dịch `Tiền mặt` hoặc `Điều chỉnh thủ công` được phép, **bắt buộc lý do**, giao dịch không còn tính vào tổng đã thu và **không hiện ở chi tiết khoản**; dấu vết còn ở nhật ký. **Lý do huỷ chỉ ghi trong Nhật ký hoạt động**, không ghi vào ghi chú (`note`) của giao dịch — ghi chú lúc ghi nhận giữ nguyên. Giao dịch `Chuyển khoản ngân hàng` có dữ liệu gốc từ ngân hàng 📐 không huỷ được ở bản đầu | Thiếu lý do: HP-TB-04 | Chốt 21/11/2026 (Q-10); nơi lưu lý do và việc ẩn khỏi chi tiết khoản: Q-39 (người dùng chốt trực tiếp) |
| HP-BR-10 | **Mã tham chiếu duy nhất:** mỗi khoản có một mã **duy nhất** trong trung tâm, sinh lúc tạo khoản, **không đổi** khi sửa, **không cấp lại** cho khoản khác kể cả khi khoản bị xoá. Mã dùng làm nội dung chuyển khoản để đối chiếu. Định dạng: **ngẫu nhiên, 8 ký tự**, chữ HOA + số, không dấu, **không dùng `0`, `O`, `1`, `I`, `L`**, đối chiếu không phân biệt hoa/thường | — | Chốt (duy nhất, mục đích, không cấp lại, định dạng chữ HOA + số 21/11/2026, Q-26; ngẫu nhiên 8 ký tự bỏ ký tự dễ nhầm: ADR-0167, README §8 mục F); **còn mở ⏳ Q-26:** 8 ký tự có vừa giới hạn nội dung chuyển khoản của nhà cung cấp không (Q-30, 📐) |
| HP-BR-11 | **Mã giao dịch ngoài duy nhất** (nếu giao dịch có): không ghi hai giao dịch cùng mã — để ngân hàng gửi lại cùng thông báo không làm ghi trùng 📐. **Dữ liệu gốc** ngân hàng gửi được lưu nguyên (JSON), không sửa. Các cột này có từ bản đầu, dù đầu nhận từ ngân hàng làm sau | — | Chốt |
| HP-BR-12 | **Không xoá khoản phải thu đã có giao dịch thu.** Khoản **chưa** có giao dịch xoá được (tạo nhầm) với xác nhận và quyền xoá (`CH-BR-03`) | HP-TB-07 | Chốt (không xoá khi đã có giao dịch); xoá khi chưa có chốt 21/11/2026 (Q-15) |
| HP-BR-13 | **Còn nợ** của một khoản = số phải thu − tổng đã thu, chỉ tính khi > 0. **Danh sách nợ** = các khoản còn nợ > 0, lọc được theo tháng, theo lớp, theo học sinh. Bản đầu **không có hạn đóng** | — | Chốt (ý nghĩa, ba cách lọc); không hạn đóng chốt 21/11/2026 (Q-22) |
| HP-BR-14 | Mọi thao tác thay đổi tiền — tạo khoản, sửa số tiền, xoá khoản, ghi nhận, huỷ giao dịch, đánh dấu thanh toán — để lại dòng nhật ký hoạt động của Core | Thiếu dòng nhật ký: lỗi triển khai | Chốt |
| HP-BR-15 | Vắng mặt **không** ảnh hưởng số phải thu (`DD-BR-01`) | — | Chốt |
| HP-BR-16 | **Lớp bị bỏ qua khi tạo phiếu thu tháng.** Một lớp được xét ở tháng M bị **bỏ qua** (không tạo khoản nào cho lớp đó) khi: (a) tháng M **không nằm trong thời gian chạy** của lớp — lớp chưa bắt đầu hoặc đã kết thúc; hoặc (b) lớp **chưa có mức học phí hiệu lực** tại M. Bỏ qua **không phải lỗi**: thao tác vẫn thành công cho các lớp còn lại, và kết quả **nêu từng lớp bị bỏ qua kèm lý do** (a hay b); kiểm (a) trước (b). Lớp được xét = lớp có ghi danh hiệu lực trong tháng M, cộng lớp mà người dùng chọn tường minh (kể cả khi chưa có ghi danh nào); khi chạy *mọi lớp*, lớp không có ghi danh hiệu lực trong tháng M thì không nêu | — (không có lỗi; HP-TB-01, HP-TB-02 nêu kết quả) | Đối chiếu code `Receivables/CreateMonthlyReceivablesCommandHandler.cs`, `ReceivableRules.cs` 21/11/2026 (HP-BR-02, HP-AC-01.4, HP-AC-01.9); chưa người dùng duyệt riêng phần "lớp được xét" |

## 4. Quyền

| Hành động | Khoá |
| --- | --- |
| Xem khoản phải thu và công nợ | `trung-tam.receivables.read` |
| **Tạo phiếu thu tháng** (Thêm) | `trung-tam.receivables.create` |
| Sửa số phải thu, lý do | `trung-tam.receivables.update` |
| Xoá khoản chưa có giao dịch | `trung-tam.receivables.delete` |
| Xuất danh sách nợ (Q-23) | `trung-tam.receivables.export` |
| **Đánh dấu đã thanh toán** (thao tác riêng) | `trung-tam.receivables.mark-paid` |
| Xem giao dịch thu | `trung-tam.payments.read` |
| **Ghi nhận thu tiền** (Thêm) | `trung-tam.payments.create` |
| Huỷ giao dịch thu (Xoá) | `trung-tam.payments.delete` |

`payments` không có `update`: giao dịch thu không sửa, chỉ huỷ và ghi lại. Tên thao tác riêng `mark-paid` đã chốt đúng dạng chữ này (ADR-0167).

## 5. Dữ liệu

Bảng **`receivable`** và **`payment`** thuộc menu này. Cột chung và quy ước: [`../erd.md`](../erd.md) §1.

**`receivable` — Khoản phải thu**

| Cột | Kiểu | Bắt buộc | Ghi chú |
| --- | --- | --- | --- |
| `enrollment_id` | `uuid` FK → `enrollment` | Có | Menu Ghi danh |
| `billing_month` | `date` | Có | Ngày **đầu tháng** học phí (`ck_receivable_month_first_day`) |
| `amount` | `numeric(18,0)` | Có | **Số phải thu**, chụp từ mức học phí hiệu lực lúc tạo (HP-BR-02); sửa được có lý do (HP-BR-04); `>= 0` |
| `reference_code` | `varchar(30)` | Có | **Mã tham chiếu duy nhất** (HP-BR-10); định dạng chốt 21/11/2026 (Q-26: chữ HOA + số, không dấu); kiểu sinh và độ dài mã: ngẫu nhiên 8 ký tự, bỏ `0`, `O`, `1`, `I`, `L` (ADR-0167) — cột giữ `varchar(30)`. Có từ bản đầu để 📐 dùng làm nội dung chuyển khoản |
| `note` | `varchar(500)` | Không | Lý do điều chỉnh gần nhất; lịch sử đầy đủ ở nhật ký Core |

Không có cột trạng thái: trạng thái **suy ra** từ `amount` và tổng `payment.amount` chưa xoá mềm (HP-BR-05). Nếu thi công cần cột lưu sẵn để truy vấn nhanh thì phải cập nhật **cùng transaction** với giao dịch thu; quyết định đó thuộc backend-expert.

**`payment` — Giao dịch thu**

| Cột | Kiểu | Bắt buộc | Ghi chú |
| --- | --- | --- | --- |
| `receivable_id` | `uuid` FK → `receivable` | Có | Bản đầu luôn gắn một khoản; giao dịch ngân hàng không khớp mã: Q-27 |
| `amount` | `numeric(18,0)` | Có | `> 0` (`ck_payment_amount`) |
| `paid_at` | `timestamptz` | Có | Thời điểm thu thực tế (người dùng chọn ngày với tiền mặt; thời điểm ngân hàng ghi 📐) |
| `source` | `varchar(20)` | Có | `cash` (Tiền mặt) · `bank_transfer` (Chuyển khoản ngân hàng) · `adjustment` (Điều chỉnh thủ công); `ck_payment_source`. **Có từ bản đầu** |
| `external_txn_id` | `varchar(100)` | Không | **Mã giao dịch ngoài** (HP-BR-11); trống với tiền mặt, điều chỉnh, chuyển khoản ghi tay. **Duy nhất** khi có. 📐 dùng ở giai đoạn ngân hàng, cột có từ bản đầu |
| `raw_payload` | `jsonb` | Không | **Dữ liệu gốc** ngân hàng gửi, lưu nguyên, không sửa. 📐 cột có từ bản đầu |
| `note` | `varchar(500)` | Không | Ghi chú lúc ghi nhận, hoặc lý do đánh dấu thanh toán; **bắt buộc** khi `source = adjustment` (`ck_payment_adjustment_note`, HP-BR-07). **Không** chứa lý do huỷ: lý do huỷ chỉ ở Nhật ký hoạt động (HP-BR-09, Q-39) |

**Ràng buộc**

| Ràng buộc | Mục đích | Luật |
| --- | --- | --- |
| Unique `ux_receivable_tenant_enrollment_month_active` (`tenant_id`, `enrollment_id`, `billing_month`) | **Một khoản cho mỗi (ghi danh, tháng)** — làm cho "tạo phiếu thu" chạy lại được, không trùng | HP-BR-01 |
| Unique `ux_receivable_tenant_reference_code` (`tenant_id`, `reference_code`), **không** mệnh đề lọc xoá mềm — tính cả khoản đã xoá | **Mã tham chiếu duy nhất**; database tự ép "không cấp lại khi khoản bị xoá" (ADR-0167) | HP-BR-10 |
| Unique `ux_payment_tenant_external_txn_id_active` (`tenant_id`, `external_txn_id`) `WHERE external_txn_id IS NOT NULL AND is_deleted = false` (hậu tố `_active`, [`../erd.md`](../erd.md) §1) | **Chống ghi trùng** khi ngân hàng gửi lại cùng thông báo 📐. Có thể cần thêm cột nhà cung cấp vào khoá nếu dùng nhiều nhà cung cấp (Q-30) | HP-BR-11 |
| Check `ck_payment_adjustment_note`: `source <> 'adjustment'` hoặc `note` có giá trị | Điều chỉnh luôn có lý do | HP-BR-07 |
| Check `ck_payment_external_has_payload`: `external_txn_id` rỗng hoặc `raw_payload` có giá trị 📐 | Giao dịch ngoài luôn có dữ liệu gốc | HP-BR-11 |
| Index gợi ý `ix_receivable_tenant_month` (`tenant_id`, `billing_month`); `ix_payment_tenant_receivable` (`tenant_id`, `receivable_id`) | Danh sách nợ theo tháng; tổng đã thu | HP-US-04 |

**Quy tắc suy ra (nghiệp vụ, không phải ràng buộc DB)**

1. **Snapshot:** `receivable.amount` được ghi **một lần lúc tạo** bằng mức hiệu lực tại `billing_month`; về sau chỉ đổi khi người dùng sửa chủ động (HP-BR-04) — không join lại `class_fee` để tính số phải thu.
2. **Ghi danh hiệu lực trong tháng M** = ngày vào ≤ ngày cuối tháng M **và** (chưa có ngày ra **hoặc** ngày ra ≥ ngày đầu tháng M); thêm điều kiện tháng M nằm trong `[start_date, end_date]` của lớp (HP-BR-02; phần ra giữa tháng theo Q-05).
3. **Tổng đã thu** của khoản = tổng `payment.amount` chưa xoá mềm; **còn nợ** = `receivable.amount` − tổng đã thu (HP-BR-05, HP-BR-13).

## 6. Thông báo riêng của menu

Thông báo chung: `CH-TB` (README §5).

| # | Tình huống | Người dùng cần hiểu điều gì |
| --- | --- | --- |
| HP-TB-01 | Lớp bị bỏ qua (HP-BR-16): chưa có mức học phí, hoặc tháng ngoài thời gian chạy của lớp | Không tạo được khoản của lớp này; nêu tên lớp, tháng và **lý do**. Đây là thông tin trong kết quả, không phải lỗi |
| HP-TB-02 | Kết quả *Tạo phiếu thu tháng* | Đã tạo bao nhiêu khoản, bao nhiêu khoản đã có sẵn bị bỏ qua, và **danh sách lớp bị bỏ qua** kèm lý do (HP-TB-01) |
| HP-TB-03 | Sửa số phải thu thấp hơn tổng đã thu | Không thể thấp hơn số đã thu; nêu số đã thu |
| HP-TB-04 | Thiếu lý do | Thao tác này bắt buộc ghi lý do |
| HP-TB-05 | Ghi nhận thu tiền thành công | Đã ghi nhận bao nhiêu; trạng thái mới của khoản (`Đóng một phần` / `Đã đóng đủ`) và còn nợ bao nhiêu |
| HP-TB-06 | Đánh dấu thanh toán khoản đã đóng đủ | Không có gì để đánh dấu |
| HP-TB-07 | Xoá khoản đã có giao dịch | Khoản đã có giao dịch thu nên không xoá; gợi ý huỷ giao dịch trước (nếu được phép) |
| HP-TB-08 | Huỷ giao dịch thu thành công | Giao dịch đã huỷ, khoản được tính lại |
| HP-TB-09 | Ghi nhận thu vượt phần còn lại | Nêu số còn nợ tối đa được ghi nhận |
| HP-TB-10 | Tạo phiếu thu cho tháng xa hơn tháng kế tiếp | Chỉ tạo được tới tháng kế tiếp; nêu tháng tối đa |

## 7. Câu hỏi còn mở

Toàn bộ ở [`../README.md`](../README.md) §7 (còn mở); quyết định đã chốt: §8. Liên quan menu này: Q-24 (độ dài `varchar`), Q-26 (chỉ còn phần tương thích giới hạn ký tự của nhà cung cấp), Q-28, Q-30 (ngân hàng 📐).
