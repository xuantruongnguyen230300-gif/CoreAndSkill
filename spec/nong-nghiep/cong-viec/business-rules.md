---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Menu Công việc (Đánh giá chất lượng công việc) — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố `CV-`. Tổng quan, luồng, vai trò, ERD, luật chung `P2-`, quyết định đã chốt và bảng giả định: README của feature `nong-nghiep`, mục *Pha 2* (BA gộp ở bước cuối). **Luồng duyệt hoàn toàn chưa thấy ở nguồn** (danh sách rỗng, chỉ có bốn thẻ trạng thái). Nhãn `GĐ P2-Qnn` = **giả định**: đề xuất mặc định đơn giản nhất, người dùng chưa xem lại (nội dung ở bảng giả định của README).

| | |
| --- | --- |
| **Phân loại** | Module `nong-nghiep` (Pha 2) |
| **Ngày** | 2026-11-27, chốt thêm 2026-11-28 |
| **Trạng thái** | Nháp nhập vào `spec/` 28/11/2026; chưa thi công. Câu chưa có đáp án đã lấy đề xuất mặc định (nhãn `GĐ P2-Qnn`), không chặn thi công; mục 8 liệt kê |

## 1. Bối cảnh và phạm vi

Mỗi việc cụ thể ở **một vườn của một nông hộ** trong một mùa vụ là một dòng công việc. Có hai nguồn: **công việc theo quy trình** (sinh khi khởi chạy) và **công việc phát sinh** (thêm ngoài quy trình, vì dịch bệnh, thời tiết…). Việc làm xong được **đánh giá chất lượng**: duyệt, hoặc yêu cầu làm lại. **Nông hộ tự đăng nhập** (người dùng chốt 28/11/2026) để xem việc của vườn mình, báo hoàn thành và tạo việc phát sinh cho vườn mình; người của nhóm (kỹ thuật viên, quản lý) duyệt và có thể báo thay.

**Có:** hai tab Công việc theo quy trình / Công việc phát sinh; danh sách + lọc + bốn thẻ trạng thái; thêm công việc phát sinh (ba tab form: Thông tin công việc, Danh sách nguyên vật liệu, Danh sách nông hộ); báo hoàn thành; duyệt / yêu cầu làm lại; sửa, xoá.

**KHÔNG:** sinh phiếu cấp phát hay xuất kho (Pha 3 — GĐ P2-Q16) · chi phí thực tế · chấm điểm kiểm soát nội bộ (Pha 6) · ứng dụng di động cho nông hộ (nông hộ dùng web — người dùng 28/11/2026) · thông báo nhắc việc (nguồn không có thông báo theo sự kiện — P2-Q33 đã trả lời).

## 2. Từ vựng

| Thuật ngữ | Nghĩa |
| --- | --- |
| Công việc theo quy trình | Dòng việc sinh từ công việc mẫu của quy trình khi mùa vụ khởi chạy (GĐ P2-Q11) |
| Công việc phát sinh | Dòng việc thêm ngoài quy trình, có **Lý do phát sinh** |
| Bắt buộc | Cờ trên công việc (GĐ P2-Q13: ý nghĩa) |
| Cần kỹ thuật kiểm tra | Cờ trên công việc (GĐ P2-Q13: ý nghĩa) |
| Cần phê duyệt | Cờ thứ ba, thấy ở **công việc mẫu trong quy trình** (GĐ P2-Q13: ý nghĩa; chưa thấy ở form phát sinh) |
| Nhật ký | Tên nguồn gọi một lần nông hộ báo làm xong công việc; quyền duyệt là "Phê duyệt nhật ký" |
| Ngày dự kiến / Ngày thực hiện | Ngày dự định làm / ngày làm thật |
| Định mức | Lượng hao phí trên **ha** ("đơn vị cơ sở" = ha, nguồn) |

Trạng thái thấy ở nguồn: **Chờ duyệt · Yêu cầu làm lại · Quá hạn · Hoàn thành** (có thể còn trạng thái chưa thấy — GĐ P2-Q12).

## 3. User Story

### CV-US-01 — Xem và lọc công việc

> Là quản lý nhóm sản xuất hoặc kỹ thuật viên, tôi muốn xem công việc của các vườn theo trạng thái, để biết việc nào chờ duyệt, việc nào quá hạn.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| CV-AC-01.1 | Mở màn | Xem phía trên bảng | Hai tab: Công việc theo quy trình, Công việc phát sinh; nút Thêm công việc |
| CV-AC-01.2 | Danh sách | Mở | Cột (không có cột STT — GĐ P2-Q55): Tên công việc, Nông hộ, Tên vườn, Mùa vụ, Ngày dự kiến (khoảng [bắt đầu, kết thúc]), Ngày thực hiện, Cần kỹ thuật kiểm tra, Bắt buộc, Trạng thái, Thao tác |
| CV-AC-01.3 | Bộ lọc | Dùng | Tìm theo tên nông hộ **hoặc tên công việc**; Ngày dự kiến từ – đến; Mùa vụ; Ngày thực hiện từ – đến |
| CV-AC-01.4 | Dải thẻ trạng thái | Xem | Năm thẻ: Tất cả, Chờ duyệt (n), Yêu cầu làm lại (n), Quá hạn (n), Hoàn thành (n); n là số công việc đang khớp bộ lọc |
| CV-AC-01.5 | Có 3 việc Chờ duyệt, 2 Hoàn thành | Bấm thẻ "Chờ duyệt (3)" | Bảng chỉ có 3 việc đó |
| CV-AC-01.6 | Đổi sang tab Công việc phát sinh | Xem bảng | Chỉ việc có lý do phát sinh; số trên các thẻ đổi theo tab (GĐ P2-Q12) |
| CV-AC-01.7 | Việc Ngày thực hiện chưa có | Xem cột | Ô trống (không hiện `null`) |
| CV-AC-01.8 (GĐ P2-Q02) | Người dùng thuộc nhiều nhóm | Mở màn | Thấy việc của nhóm theo P2-Q02 |
| CV-AC-01.9 | Lọc ra rỗng | Xem | "Không có dữ liệu"; các thẻ n = 0 |
| CV-AC-01.10 (GĐ P2-Q01) | Tài khoản nông hộ A; A có 3 việc, nông hộ B có 2 việc | Mở danh sách | Thấy đúng 3 việc của A; thẻ trạng thái chỉ đếm việc của A; ô lọc Tên nông hộ không có |
| CV-AC-01.11 (GĐ P2-Q01) | Tài khoản nông hộ A | Gõ địa chỉ chi tiết một việc của B | Như bản ghi không tồn tại |
| CV-AC-01.12 (GĐ P2-Q43) | Có 2 việc Chờ duyệt (đã báo xong) và 1 việc Chờ duyệt phát sinh (nông hộ tạo, chưa được làm) | Xem thẻ và bấm thẻ Chờ duyệt | Thẻ đếm **3**; bảng hiện cả ba, khác nhãn trạng thái ở hàng |
| CV-AC-01.13 (GĐ P2-Q43) | Việc Chờ duyệt có Ngày dự kiến đã qua | Xem trạng thái | Vẫn **Chờ duyệt**, **không** thành Quá hạn (người làm đã báo xong) |

### CV-US-02 — Công việc theo quy trình được sinh khi khởi chạy

> Là quản lý nhóm sản xuất, tôi muốn công việc của quy trình tự giao cho từng vườn khi khởi chạy mùa vụ, để không phải nhập từng việc.

Mọi AC GĐ P2-Q11 (đề xuất: mỗi công việc mẫu × mỗi vườn của mùa vụ = một dòng công việc; ngày dự kiến = ngày bắt đầu mùa vụ + số ngày tương đối của công việc mẫu).

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| CV-AC-02.1 (GĐ P2-Q11) | Quy trình có 4 công việc mẫu; mùa vụ có 3 vườn | Khởi chạy | Sinh 12 dòng công việc (4 × 3); mỗi dòng đúng Nông hộ + Vườn của nó |
| CV-AC-02.2 (GĐ P2-Q11) | Công việc mẫu ngày thứ 10, mùa vụ bắt đầu 01/03 | Khởi chạy | Ngày dự kiến = 11/03 (cách đếm ngày thứ n: GĐ P2-Q19) |
| CV-AC-02.3 (GĐ P2-Q11) | Dòng vừa sinh | Xem trạng thái | Trạng thái ban đầu theo P2-Q12 (đề xuất: "Chưa thực hiện") |
| CV-AC-02.4 (GĐ P2-Q11) | Dòng vừa sinh | Xem Bắt buộc, Cần kỹ thuật kiểm tra | Chép đúng từ công việc mẫu |
| CV-AC-02.5 (GĐ P2-Q11) | Khởi chạy rồi sửa quy trình gốc | Xem công việc đã sinh | **Không** đổi (đã sao chép lúc khởi chạy) |
| CV-AC-02.6 | Mùa vụ chưa khởi chạy | Mở danh sách | Không có công việc theo quy trình của mùa vụ đó |

### CV-US-03 — Báo hoàn thành và đánh giá chất lượng

> Là kỹ thuật viên, tôi muốn duyệt việc nông hộ đã làm hoặc yêu cầu làm lại, để chất lượng canh tác đạt quy trình.

Nguồn chỉ cho thấy các trạng thái; chuyển thế nào là GĐ P2-Q12, Q13, Q15. AC dưới đây là **đề xuất**: Chưa thực hiện → (báo hoàn thành) Chờ duyệt → Hoàn thành hoặc Yêu cầu làm lại → (làm lại, báo lại) Chờ duyệt; Quá hạn là trạng thái tự tính.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| CV-AC-03.1 (GĐ P2-Q15) | Việc Chưa thực hiện của vườn của nông hộ A; đăng nhập bằng tài khoản của A (hoặc người của nhóm báo thay) | Báo hoàn thành, nhập Ngày thực hiện | Trạng thái thành **Chờ duyệt** (hoặc Hoàn thành nếu không có cờ Cần phê duyệt — CV-AC-03.8); Ngày thực hiện hiện ở bảng |
| CV-AC-03.2 (GĐ P2-Q15) | Báo hoàn thành bỏ trống Ngày thực hiện | Lưu | Không lưu; P2-TB-02 |
| CV-AC-03.3 (GĐ P2-Q15) | Ngày thực hiện nằm sau hôm nay | Lưu | Không lưu; không báo làm xong việc ở tương lai |
| CV-AC-03.4 (GĐ P2-Q13) | Việc Chờ duyệt; người dùng có quyền "Phê duyệt nhật ký" | Bấm Duyệt | Thành **Hoàn thành**; ghi người duyệt + lúc duyệt |
| CV-AC-03.5 (GĐ P2-Q13) | Việc Chờ duyệt | Bấm Yêu cầu làm lại, nhập lý do | Thành **Yêu cầu làm lại**; lý do hiện cho người làm |
| CV-AC-03.6 (GĐ P2-Q13) | Yêu cầu làm lại, không nhập lý do | Xác nhận | Không thực hiện; bắt buộc lý do |
| CV-AC-03.7 (GĐ P2-Q13) | Người báo hoàn thành đồng thời là người duyệt | Bấm Duyệt việc của chính mình | Không cho (đề xuất) |
| CV-AC-03.8 (GĐ P2-Q13) | Việc **không** có cờ Cần phê duyệt | Báo hoàn thành | Thành **Hoàn thành** luôn, không qua Chờ duyệt (đề xuất) |
| CV-AC-03.9 (GĐ P2-Q12, Q43) | Việc **Chưa thực hiện** hoặc **Yêu cầu làm lại**, Ngày dự kiến đã qua hôm qua | Mở danh sách | Hiện Quá hạn (và đếm vào thẻ Quá hạn) |
| CV-AC-03.10 (GĐ P2-Q12) | Việc Quá hạn | Báo hoàn thành | Vẫn báo được; sau duyệt thành Hoàn thành |
| CV-AC-03.11 | Việc đã Hoàn thành | Bấm Duyệt lại | Không có thao tác (hoặc bị chặn P2-TB-05) |
| CV-AC-03.12 | Mùa vụ chứa việc đã Đã huỷ hoặc Hoàn thành | Báo hoàn thành, duyệt | Không thực hiện được; mùa vụ đã đóng |
| CV-AC-03.13 | Hai người cùng duyệt một việc | Người thứ hai | P2-TB-04 |
| CV-AC-03.14 (GĐ P2-Q01) | Tài khoản nông hộ B | Báo hoàn thành việc của A (gửi thẳng tới máy chủ) | Từ chối như bản ghi không tồn tại; việc của A không đổi |
| CV-AC-03.15 (GĐ P2-Q01) | Tài khoản nông hộ A | Tìm nút Duyệt, Yêu cầu làm lại | Không có (vai trò gợi ý không có `approve`) |
| CV-AC-03.16 (GĐ P2-Q44) | Hộp Yêu cầu làm lại | Bỏ trống lý do, hoặc gõ quá 500 ký tự | Không gửi khi trống; lý do tối đa **500** ký tự |
| CV-AC-03.17 (GĐ P2-Q44) | Hộp Báo hoàn thành | Gõ ghi chú quá 500 ký tự | Ký tự thứ 501 không nhập được; ghi chú tuỳ chọn |
| CV-AC-03.18 (GĐ P2-Q42) | Tài khoản nông hộ A có hộ ở trạng thái **Ngừng hoạt động** | Mở màn Công việc | Vẫn **Báo hoàn thành** được việc sẵn có của A; **không** có Thêm công việc phát sinh |

### CV-US-04 — Thêm công việc phát sinh

> Là quản lý nhóm sản xuất hoặc nông hộ, tôi muốn thêm công việc không có trong quy trình khi xảy ra sự cố, để mọi việc đã làm đều có dấu vết.

Form có ba tab: **Thông tin công việc**, **Danh sách nguyên vật liệu**, **Danh sách nông hộ**. Chỉ tab đầu thấy được ở nguồn.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| CV-AC-04.1 | Form Thêm mới công việc phát sinh | Mở tab Thông tin công việc | Ô: Mùa vụ\*, Lý do phát sinh\*, Tên công việc\*, Hướng dẫn thực hiện (≤ 1000 ký tự), gạt Bắt buộc, gạt Cần kỹ thuật kiểm tra, Ngày bắt đầu thực hiện\*, Ngày kết thúc\*, Loại chi phí nhân công (chữ tự do ≤ 100), Định mức nhân công theo giờ, **Đơn vị cơ sở** (chỉ đọc, theo loài của mùa vụ — GĐ P2-Q40) |
| CV-AC-04.2 | Mở ô Lý do phát sinh | Xem | 14 giá trị: Dịch bệnh, dịch hại · Thiên tai, thời tiết · Mở rộng quy mô · Thu hẹp quy mô · Biến động sinh trưởng · Thoát nước / chống úng · Sửa chữa hạ tầng VAC · Vệ sinh, khử trùng bổ sung · Yêu cầu kỹ thuật từ BQL · Chậm tiến độ / bù công việc · Xử lý sự cố · Biến pháp khắc phục · Khai báo bắt đầu · Khác (nguyên văn nguồn; hai giá trị đáng ngờ: GĐ P2-Q14) |
| CV-AC-04.3 | Bỏ trống Mùa vụ, Lý do, Tên công việc, hay ngày | Lưu | Không lưu; P2-TB-02 |
| CV-AC-04.4 | Ngày kết thúc sớm hơn Ngày bắt đầu thực hiện | Lưu | Không lưu; báo ô sai |
| CV-AC-04.5 (GĐ P2-Q14) | Ô Mùa vụ | Mở | Chỉ có mùa vụ **Trong mùa vụ** |
| CV-AC-04.6 | Tab Danh sách nông hộ (tên đầy đủ "Danh sách giao việc cho nông hộ") | Chọn 2 vườn của hai nông hộ rồi Lưu | Sinh dòng công việc cho **đúng 2 vườn đó** trong mùa vụ này; ô đếm hiện "2 nông hộ đã chọn"; bảng có cột Tên vườn, Tên nông hộ, Địa chỉ, Diện tích và lọc theo tên nông hộ, tên vườn (đọc từ giao diện VNPT Green 27/11/2026) |
| CV-AC-04.7 | Không chọn vườn nào | Lưu | Không lưu; phải chọn ≥ 1 vườn (đề xuất — nguồn có ô đếm "0 nông hộ đã chọn", chưa thử Lưu) |
| CV-AC-04.8 (GĐ P2-Q16) | Tab Danh sách nguyên vật liệu | Bấm Thêm nguyên vật liệu | Bảng có cột Tên nguyên vật liệu, Đơn vị tính, Định mức, Đơn vị cơ sở, Thao tác (nguồn); không chọn vật tư thì để rỗng được |
| CV-AC-04.9 (GĐ P2-Q14) | Lý do "Khác" | Lưu mà không ghi chú | Không lưu; hỏi mô tả (đề xuất: bắt buộc ghi rõ ở Hướng dẫn) |
| CV-AC-04.10 (GĐ P2-Q14) | Người tạo là nông hộ A và quy trình của mùa vụ **bật** cờ "Bắt buộc phê duyệt các công việc phát sinh của nông hộ" | Lưu | Việc ở trạng thái **Chờ duyệt phát sinh**: chưa được làm tới khi người có quyền `approve` duyệt; tắt cờ thì việc là việc bình thường |
| CV-AC-04.11 (GĐ P2-Q14) | Người tạo là người quản lý nhóm | Lưu | Không cần duyệt phát sinh |
| CV-AC-04.12 | Hủy giữa chừng | Bấm Hủy | Không có công việc mới |
| CV-AC-04.13 (GĐ P2-Q14) | Tài khoản nông hộ A mở form Thêm công việc phát sinh | Mở ô Mùa vụ và tab Danh sách nông hộ | Ô Mùa vụ chỉ có mùa vụ Trong mùa vụ có vườn của A; tab chỉ liệt kê vườn của A; không chọn được vườn của hộ khác |
| CV-AC-04.14 (GĐ P2-Q43) | Việc ở Chờ duyệt phát sinh; người có quyền `approve` | Mở việc | Chỉ có **Duyệt** (thành Chưa thực hiện, được làm); **chưa có Từ chối** ở bản đầu |
| CV-AC-04.15 (GĐ P2-Q41) | Tài khoản nông hộ A mở form Thêm công việc phát sinh | Nhìn các ô gạt | **Không có** Bắt buộc và Cần kỹ thuật kiểm tra (mặc định tắt); người của nhóm thấy cả hai ô |
| CV-AC-04.16 (GĐ P2-Q42) | Tài khoản nông hộ A có hộ **Ngừng hoạt động** | Tìm nút Thêm công việc phát sinh | Không có |

### CV-US-05 — Sửa và xoá công việc

> Là quản lý nhóm sản xuất, tôi muốn sửa hoặc bỏ công việc nhập nhầm, để dữ liệu đúng mà không làm mất việc đã được duyệt.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| CV-AC-05.1 (GĐ P2-Q17) | Công việc phát sinh chưa Hoàn thành | Sửa tên, hướng dẫn, ngày, vật tư | Lưu được |
| CV-AC-05.2 (GĐ P2-Q17) | Công việc đã Hoàn thành | Sửa | Không cho |
| CV-AC-05.3 (GĐ P2-Q17) | Công việc theo quy trình chưa Hoàn thành | Sửa Ngày dự kiến | Lưu được; nội dung (tên, hướng dẫn) chỉ đọc (đề xuất) |
| CV-AC-05.4 | Công việc bất kỳ | Tìm nút Xoá | Không có (nguồn không có quyền Xóa ở menu này) |
| CV-AC-05.5 (GĐ P2-Q17) | Công việc phát sinh nhập sai, chưa làm | Cần bỏ | Không xoá được; sửa tên/ngày hoặc ghi chú (đề xuất: không có xoá/bỏ qua ở bản đầu) |

## 4. Business Rule

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| CV-BR-01 | Công việc phát sinh bắt buộc: Mùa vụ, Lý do phát sinh, Tên công việc, Ngày bắt đầu thực hiện, Ngày kết thúc | P2-TB-02 | Nguồn |
| CV-BR-02 | Lý do phát sinh chỉ nhận 14 giá trị ở CV-AC-04.2 | Không chọn giá trị khác | Nguồn; danh sách có cố định hay sửa được: GĐ P2-Q14 |
| CV-BR-03 | Hướng dẫn thực hiện ≤ 1000 ký tự | Không nhập thêm | Nguồn |
| CV-BR-04 | Mỗi dòng công việc gắn đúng một Nông hộ + một Vườn + một Mùa vụ | — | Nguồn (cột bảng); cách sinh GĐ P2-Q11 |
| CV-BR-05 | Định mức tính **trên một đơn vị cơ sở** của loài (cây, công, gốc, ha hoặc m²), không cố định "ha"; đơn vị cơ sở chỉ đọc, lấy theo loài của mùa vụ | — | GĐ P2-Q40 (theo hợp đồng API của module; nguồn VNPT ghi "ha") |
| CV-BR-06 | Trạng thái: Chờ duyệt, Yêu cầu làm lại, Quá hạn, Hoàn thành (+ trạng thái đầu chưa thấy). Chuyển như CV-US-03; Hoàn thành là cuối | P2-TB-05 | GĐ P2-Q12 |
| CV-BR-07 | Quá hạn là nhãn **tính**: Ngày dự kiến đã qua mà việc còn **Chưa thực hiện** hoặc **Yêu cầu làm lại**; việc Chờ duyệt (đã báo xong) **không** bị đè thành Quá hạn | — | GĐ P2-Q12, Q43 |
| CV-BR-08 | Chỉ người có quyền **"Phê duyệt nhật ký"** mới Duyệt / Yêu cầu làm lại; người duyệt khác người báo hoàn thành; yêu cầu làm lại bắt buộc có lý do | Nút ẩn; P2-TB-05 | Tên quyền: nguồn; còn lại GĐ P2-Q13 |
| CV-BR-09 | Cờ **Bắt buộc**: mùa vụ không Hoàn thành khi còn công việc bắt buộc chưa Hoàn thành | P2-TB-05 | GĐ P2-Q13 |
| CV-BR-10 | Cờ **Cần phê duyệt**: việc phải qua Chờ duyệt do người có quyền "Phê duyệt nhật ký" duyệt; không có cờ thì Hoàn thành khi báo. Cờ **Cần kỹ thuật kiểm tra** chỉ là nhãn nhắc kiểm tra thực địa | — | GĐ P2-Q13 |
| CV-BR-11 | Cờ duyệt phát sinh của quy trình quyết định việc phát sinh do nông hộ tạo có phải duyệt trước khi thực hiện | — | GĐ P2-Q14 (liên quan `QT-BR-07`) |
| CV-BR-12 | Công việc chỉ thao tác được khi mùa vụ **Trong mùa vụ** | P2-TB-05 | GĐ P2-Q04 |
| CV-BR-13 | Vật tư của công việc: danh mục vật tư (Pha 1) + định mức/ha; nhu cầu = định mức × diện tích vườn | — | GĐ P2-Q16 |
| CV-BR-14 | Công việc **không xoá được**; việc đã Hoàn thành không sửa | P2-TB-05 | Nguồn (menu không có quyền Xóa); phần sửa GĐ P2-Q17 |
| CV-BR-15 | Tài khoản gắn một nông hộ chỉ thấy, báo hoàn thành và tạo việc phát sinh cho **vườn của hộ đó**; không duyệt; dữ liệu hộ khác như không tồn tại. Cùng luật với NH-BR-12 của menu Nông hộ | Như bản ghi không tồn tại | Người dùng 28/11/2026; việc tạo phát sinh và vai trò: GĐ P2-Q01, Q14 |
| CV-BR-16 | Hai cờ **Bắt buộc**, **Cần kỹ thuật kiểm tra** của việc phát sinh do nông hộ tạo luôn tắt, nông hộ không đặt được; người của nhóm đặt được | — | GĐ P2-Q41 |
| CV-BR-17 | Nông hộ có hộ **Ngừng hoạt động**: không tạo việc phát sinh mới; vẫn báo hoàn thành việc sẵn có | — | GĐ P2-Q42 (theo NH-AC-05.10) |
| CV-BR-18 | Độ dài: lý do Yêu cầu làm lại ≤ 500; ghi chú báo hoàn thành ≤ 500; hướng dẫn thực hiện ≤ 1000; loại chi phí nhân công ≤ 100 | Không nhập thêm | GĐ P2-Q44 |

## 5. Quyền

Tên quyền ở nguồn (đọc từ giao diện VNPT Green 27/11/2026), menu Đánh giá chất lượng công việc: **Xem Danh sách, Xem chi tiết, Thêm mới, Cập nhật, Phê duyệt nhật ký** — **không có Xóa**. Mẫu `nong-nghiep.tasks.<thao-tác>`.

| Hành động | Permission (đề xuất) |
| --- | --- |
| Vào màn, xem, xem chi tiết | `read` |
| Thêm công việc phát sinh | `create` |
| Sửa việc (phát sinh chưa Hoàn thành; việc theo quy trình chỉ sửa ngày dự kiến) | `update` |
| Báo hoàn thành (nông hộ báo việc của vườn mình; người nhóm báo thay) | `report` |
| Duyệt, Yêu cầu làm lại ("Phê duyệt nhật ký") | `approve` |
| Xoá | không có (nguồn không có quyền Xóa) |

## 6. Dữ liệu

| Thực thể | Trường | Bắt buộc | Ràng buộc |
| --- | --- | --- | --- |
| Công việc | Mùa vụ, Nông hộ, Vườn | Có | |
| | Nguồn: theo quy trình / phát sinh | Có | |
| | Lý do phát sinh | Có (phát sinh) | 14 giá trị |
| | Tên công việc | Có | |
| | Hướng dẫn thực hiện | Không | ≤ 1000 |
| | Bắt buộc, Cần kỹ thuật kiểm tra | Có (mặc định tắt) | GĐ P2-Q13 |
| | Ngày dự kiến (bắt đầu, kết thúc) | Có | |
| | Ngày thực hiện | Khi báo hoàn thành | GĐ P2-Q15 |
| | Loại chi phí nhân công, Định mức nhân công (theo giờ/ha) | Không | GĐ P2-Q24 |
| | Trạng thái | Hệ thống | GĐ P2-Q12 |
| | Người báo, người duyệt, lý do làm lại, lúc duyệt | Hệ thống | GĐ P2-Q13, Q15 |
| Vật tư của công việc | Vật tư, định mức/ha, đơn vị | Không | GĐ P2-Q16 |
| Nông hộ của công việc phát sinh | Nông hộ | ≥ 1 | GĐ P2-Q14 |

## 7. Thông báo cho người dùng

| # | Tình huống | Người dùng cần hiểu điều gì |
| --- | --- | --- |
| CV-TB-01 | Duyệt / yêu cầu làm lại thành công | Việc đã đổi sang trạng thái nào |
| CV-TB-02 | Yêu cầu làm lại | Lý do người duyệt nêu |
| CV-TB-03 | Không báo, duyệt, sửa được vì mùa vụ đã đóng hoặc việc đã Hoàn thành | Trạng thái hiện tại và vì sao |
| CV-TB-04 | Mùa vụ chưa Hoàn thành được vì còn việc Bắt buộc | Còn bao nhiêu việc |

## 8. Giả định đã áp và câu hỏi còn mở

| Mã giả định | Việc nó quyết định |
| --- | --- |
| P2-Q01 | Nông hộ có tự thao tác không → ai báo, ai tạo phát sinh |
| P2-Q11 | Sinh công việc: theo vườn? ngày dự kiến tính sao |
| P2-Q12 | Vòng đời, Quá hạn |
| P2-Q13 | Ai duyệt; Bắt buộc, Cần kỹ thuật kiểm tra |
| P2-Q14 | Công việc phát sinh: ai tạo, cờ duyệt, lý do, phạm vi nông hộ |
| P2-Q15 | Báo hoàn thành khai báo gì |
| P2-Q16 | Vật tư công việc, liên hệ Pha 3 |
| P2-Q17 | Sửa (xoá: nguồn không có) |
| P2-Q19 | Ngày tương đối của công việc mẫu |
| P2-Q24 | Loại chi phí nhân công, định mức |
| P2-Q02, Q04 | Phạm vi thấy, vòng đời mùa vụ |
| P2-Q40, Q39 | Đơn vị cơ sở theo loài; loại chi phí nhân công chữ tự do → CV-BR-05, CV-AC-04.1 |
| P2-Q41, Q42 | Hai cờ không cho nông hộ; hộ Ngừng hoạt động → CV-BR-16, 17, CV-AC-04.15, 04.16, 03.18 |
| P2-Q43 | Chờ duyệt gộp, Quá hạn không đè, duyệt phát sinh chỉ Duyệt → CV-AC-01.12, 01.13, 03.9, 04.14, CV-BR-07 |
| P2-Q44 | Độ dài lý do làm lại, ghi chú → CV-BR-18 |
| P2-Q52, Q55 | Người báo thay; không cột STT |
