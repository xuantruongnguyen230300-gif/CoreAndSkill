---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Menu Quy trình sản xuất — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố `QT-`. Tổng quan, luồng, ERD, luật chung `P2-`: README của feature (mục *Pha 2*). Câu hỏi: bảng giả định ở README của feature. Nhãn `GĐ P2-Qnn` = **giả định**: đề xuất mặc định đơn giản nhất, người dùng chưa xem lại (nội dung ở bảng giả định của README).

| | |
| --- | --- |
| **Phân loại** | Module `nong-nghiep` (Pha 2) |
| **Ngày** | 2026-11-27, chốt thêm 2026-11-28 |
| **Trạng thái** | Nháp nhập vào `spec/` 28/11/2026; chưa thi công. Câu chưa có đáp án đã lấy đề xuất mặc định (nhãn `GĐ P2-Qnn`), không chặn thi công; mục 8 liệt kê |

## 1. Bối cảnh và phạm vi

Quy trình sản xuất là **bản canh tác chuẩn** (ví dụ theo VietGAP) của một loài: chia thành giai đoạn → công đoạn → công việc. Mùa vụ chọn một quy trình để ra việc cho từng vườn khi khởi chạy ([`../mua-vu/`](../mua-vu/business-rules.md)).

**Có:** danh sách + tìm + lọc; thêm quy trình (thông tin cơ bản + cấu trúc 1/2/3 cấp); lưu bản nháp; xuất bản; phiên bản; sửa; dừng hoạt động; xoá; **thư viện** quy trình; cờ "Bắt buộc phê duyệt các công việc phát sinh của nông hộ".

**KHÔNG:** nhập/xuất Excel · so sánh giữa hai phiên bản · chi phí thực tế · tạo mùa vụ (menu Mùa vụ) · quản lý danh mục loài, giống, tiêu chuẩn, khu vực (Pha 1).

## 2. Từ vựng

| Thuật ngữ | Nghĩa |
| --- | --- |
| Quy trình sản xuất | Bản canh tác chuẩn gắn một loài cây trồng, một tiêu chuẩn, một hoặc nhiều khu vực |
| Giai đoạn / Công đoạn / Công việc | Ba tầng của cấu trúc; số thứ tự hiện `1`, `1.1`… (nguồn) |
| Cấu trúc 1/2/3 cấp | Số tầng của quy trình: **1 cấp** = danh sách công việc; **2 cấp** = công đoạn → công việc (không có giai đoạn); **3 cấp** = giai đoạn → công đoạn → công việc (đọc từ giao diện VNPT Green 27/11/2026) |
| Phiên bản | Số hiệu bản của quy trình (GĐ P2-Q20) |
| Bản nháp | Quy trình chưa xuất bản |
| Thư viện | Kho **quy trình mẫu của hệ thống**: nằm trong mã module, không thuộc đơn vị nào, chỉ đọc; đơn vị **sao chép** mẫu thành bản nháp của mình (người dùng / ADR-0176) |

## 3. User Story

### QT-US-01 — Tạo quy trình ở dạng bản nháp

> Là kỹ thuật viên của nhóm / quản trị, tôi muốn soạn một quy trình và lưu nháp, để soạn dần mà chưa cho mùa vụ dùng.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| QT-AC-01.1 | Form Thêm mới | Mở | Có các ô: Tên quy trình\*, Lĩnh vực\*, Loài cây trồng\*, Giống cây trồng, Tiêu chuẩn\*, Khu vực\*, Sản lượng dự kiến (kèm đơn vị tính), Tổng số ngày, Phiên bản, ô gạt "Bắt buộc phê duyệt các công việc phát sinh của nông hộ", Mô tả; Phiên bản hiện "Bản nháp" |
| QT-AC-01.2 (GĐ P2-Q20) | Bỏ trống một trong năm ô có `*` | Bấm Lưu nháp | Không lưu; P2-TB-02 nêu đúng các ô thiếu |
| QT-AC-01.3 | Điền đủ năm ô `*` | Bấm Lưu nháp | P2-TB-01; quy trình xuất hiện ở danh sách, trạng thái **Bản nháp** |
| QT-AC-01.4 | Ô Mô tả | Gõ tới 1000 ký tự | Bộ đếm hiện `n/1000`; ký tự thứ 1001 không nhập được |
| QT-AC-01.5 | Ô Khu vực | Chọn "Chọn tất cả" | Mọi khu vực (tỉnh/thành, Pha 1) được chọn; bỏ chọn một khu vực thì "Chọn tất cả" hết dấu |
| QT-AC-01.6 | Ô Tổng số ngày, Phiên bản | Thử gõ | Không gõ được (ô chỉ đọc) |
| QT-AC-01.7 | Form mới | Nhìn ô gạt duyệt phát sinh | Mặc định **tắt** |
| QT-AC-01.8 (GĐ P2-Q31) | Đã có quy trình tên `Quy trình tía tô VietGAP` | Lưu nháp quy trình khác cùng tên | Không lưu; báo trùng tên |
| QT-AC-01.9 | Đã nhập dở form | Bấm Hủy | Quay về danh sách, **không** có bản ghi mới |

**Ca biên:** tên có dấu tiếng Việt · tên chỉ toàn khoảng trắng coi như trống · mô tả đúng 1000 ký tự · người dùng thiếu quyền `create` (không thấy nút Thêm mới).

### QT-US-02 — Dựng cấu trúc giai đoạn / công đoạn / công việc

> Là kỹ thuật viên, tôi muốn chia quy trình thành các tầng và gán công việc vào, để mỗi mùa vụ ra đúng việc theo trình tự canh tác.

Ở form có nút **Thêm giai đoạn**, **Thêm công đoạn**, **Thêm công việc**, thùng rác xoá từng nút, biểu tượng kéo (nguồn). Mỗi giai đoạn hiện "n công đoạn" và "n ngày"; mỗi công đoạn hiện "n công việc".

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| QT-AC-02.1 | Chọn cấu trúc **3 cấp** (mặc định) | Bấm Thêm giai đoạn | Có giai đoạn `1`, bên trong có công đoạn `1.1`, trong công đoạn thêm công việc; mỗi giai đoạn hiện "n công đoạn", "n ngày"; mỗi công đoạn hiện "n công việc" |
| QT-AC-02.2 | Chọn **2 cấp** | Dựng cấu trúc | Chỉ có nút **Thêm công đoạn** (không có giai đoạn); mỗi công đoạn chứa công việc |
| QT-AC-02.3 | Chọn **1 cấp** | Dựng cấu trúc | Chỉ có nút Thêm công việc; chưa có thì hiện "Chưa có công việc nào" |
| QT-AC-02.4 (GĐ P2-Q20) | Quy trình đã có giai đoạn, công đoạn | Đổi 3 cấp xuống 2 cấp | **Nguồn:** không hỏi xác nhận, xoá sạch cấu trúc đã nhập, còn một công đoạn trống (đọc từ giao diện VNPT Green 27/11/2026). **Đề xuất bản mới:** hỏi xác nhận nêu phần sẽ mất; không xác nhận thì giữ nguyên |
| QT-AC-02.5 | Giai đoạn 2 đứng sau giai đoạn 1 | Kéo giai đoạn 2 lên trước | Đánh lại số thứ tự (2 thành 1) cả công đoạn con (`2.1` thành `1.1`) |
| QT-AC-02.6 | Giai đoạn chứa công đoạn, công việc | Bấm thùng rác của giai đoạn | Hỏi xác nhận; xác nhận thì xoá cả nhánh con (đề xuất — nguồn có nút thùng rác ở từng tầng, chưa thử hành vi) |
| QT-AC-02.7 (GĐ P2-Q19) | Có công việc mẫu mang ngày thứ N | Xem "n ngày" của giai đoạn và **Tổng số ngày** | Hiện theo cách tính ở P2-Q19 (đề xuất: tới ngày kết thúc muộn nhất của công việc con); Tổng số ngày không gõ tay được |
| QT-AC-02.8 | Công việc mẫu | Mở form Thêm công việc | Tab *Thông tin công việc*: Tên công việc\*, Hướng dẫn thực hiện (≤ 1000 ký tự), ba ô gạt **Bắt buộc**, **Cần kỹ thuật kiểm tra**, **Cần phê duyệt**, nhóm *Thời điểm thực hiện* (ô gạt **Lặp lại theo chu kỳ**; **Ngày bắt đầu thực hiện\*** nhập "Ngày thứ N"; **Ngày kết thúc\*** nhập "ngày thứ N kết thúc"), Loại chi phí nhân công (chữ tự do), Định mức (nhân công theo giờ), Đơn vị cơ sở (xám, theo loài); tab *Danh sách nguyên vật liệu* (đọc từ giao diện VNPT Green 27/11/2026). Ý nghĩa "Lặp lại theo chu kỳ", "Cần phê duyệt", đếm ngày thứ N: GĐ P2-Q19, Q13 |
| QT-AC-02.9 | Giai đoạn chưa nhập tên | Bấm Xuất bản | Không xuất bản; chỉ rõ giai đoạn/công đoạn/công việc nào thiếu tên |

### QT-US-03 — Xuất bản quy trình và phiên bản

> Là quản trị, tôi muốn xuất bản một quy trình đã soạn xong, để mùa vụ chọn dùng được.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| QT-AC-03.1 (GĐ P2-Q20) | Bản nháp đủ thông tin, có ít nhất một công việc | Bấm Xuất bản | Trạng thái thành **Hoạt động**; Phiên bản hiện số `1` (đề xuất); P2-TB-01 |
| QT-AC-03.2 (GĐ P2-Q20) | Bản nháp **không có công việc nào** | Bấm Xuất bản | Không xuất bản; nêu "chưa có công việc" |
| QT-AC-03.3 (GĐ P2-Q20) | Quy trình Hoạt động phiên bản 1 đang được mùa vụ X dùng | Sửa nội dung rồi xuất bản lại | Thành phiên bản 2 (đề xuất); mùa vụ X **vẫn dùng phiên bản 1** |
| QT-AC-03.4 (GĐ P2-Q20) | Quy trình Hoạt động | Bấm Dừng hoạt động | Trạng thái **Dừng hoạt động**; không chọn được ở mùa vụ mới; mùa vụ đang chạy không đổi |
| QT-AC-03.5 | Tài khoản chỉ có `read` | Mở quy trình bản nháp | Không có Lưu nháp lẫn Xuất bản (nguồn không có quyền Xuất bản riêng: Xuất bản đi cùng quyền Thêm mới/Cập nhật) |
| QT-AC-03.6 (GĐ P2-Q37) | Quy trình Hoạt động hoặc Dừng hoạt động đã sửa sau lần xuất bản cuối | Xem danh sách, chi tiết | Hiện nhãn **Chưa xuất bản** cạnh trạng thái (có thay đổi chưa xuất bản); trạng thái và phiên bản đã xuất bản **không đổi**; mùa vụ chỉ thấy phiên bản đã xuất bản |
| QT-AC-03.7 (GĐ P2-Q37) | Quy trình Dừng hoạt động | Sửa rồi bấm Xuất bản | Thành **Hoạt động**, phiên bản n+1; đây là cách duy nhất bật lại |
| QT-AC-03.8 (GĐ P2-Q37) | Quy trình Hoạt động, không có thay đổi chưa xuất bản | Bấm Xuất bản | Không xuất bản; không có gì để xuất bản (P2-TB-05) |
| QT-AC-03.9 (GĐ P2-Q37) | Quy trình đã xuất bản phiên bản 1 và 2 | Mở Lịch sử phiên bản | Danh sách mới nhất trước: số phiên bản, người xuất bản, lúc xuất bản, Tổng số ngày; bấm Xem mở bản chụp phiên bản đó **chỉ đọc**; không so sánh hai phiên bản |
| QT-AC-03.10 (GĐ P2-Q37) | Bản đang soạn của quy trình đã sửa tiếp sau khi mở màn | Hai người cùng Xuất bản | Người thứ hai nhận P2-TB-04; không có hai phiên bản trùng số |

### QT-US-04 — Xem, tìm, lọc danh sách

> Là người dùng có quyền xem, tôi muốn tìm quy trình theo loài, tiêu chuẩn, trạng thái…, để chọn đúng quy trình.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| QT-AC-04.1 | Danh sách | Mở | Cột (không có cột STT — GĐ P2-Q55): Tên quy trình, Lĩnh vực, Loài cây trồng, Tiêu chuẩn, Khu vực, Phiên bản, Cập nhật lần cuối, Mô tả, Trạng thái, Thao tác; phân trang 10/20/30/40/50/100 |
| QT-AC-04.2 | Có quy trình `Tía tô VietGAP` | Gõ `tia to` vào ô tên, bấm Tìm kiếm | Hiện quy trình đó (không phân biệt dấu/hoa thường) |
| QT-AC-04.3 | Có quy trình ở cả ba trạng thái | Lọc Trạng thái = Bản nháp | Chỉ hiện quy trình Bản nháp; ba giá trị lọc: Bản nháp, Hoạt động, Dừng hoạt động |
| QT-AC-04.4 | Bộ lọc đang áp | Bấm Xóa bộ lọc | Về toàn bộ danh sách |
| QT-AC-04.5 | Lọc ra kết quả rỗng | Xem | Hiện "Không có dữ liệu", tổng 0 hàng |
| QT-AC-04.6 | Có quy trình áp dụng cho nhiều khu vực | Lọc Khu vực = một tỉnh trong số đó | Quy trình hiện ra |

### QT-US-05 — Sửa và xoá quy trình

> Là quản trị, tôi muốn sửa hoặc bỏ quy trình, để quy trình luôn đúng với canh tác hiện hành mà không phá mùa vụ đang chạy.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| QT-AC-05.1 | Quy trình Bản nháp, chưa mùa vụ nào dùng | Xoá | Quy trình biến khỏi danh sách (xoá mềm) |
| QT-AC-05.2 (GĐ P2-Q20) | Quy trình đã có mùa vụ dùng | Xoá | Không xoá; P2-TB-03 nêu mùa vụ nào đang dùng |
| QT-AC-05.3 (GĐ P2-Q20) | Quy trình Hoạt động | Bấm Sửa | Sửa thông tin → tạo bản nháp mới của quy trình; bản Hoạt động cũ giữ nguyên tới khi xuất bản bản mới (đề xuất) |
| QT-AC-05.4 | Hai người cùng mở sửa một quy trình; người A lưu trước | B lưu | B bị báo bản ghi đã đổi (P2-TB-04), không ghi đè lặng lẽ |
| QT-AC-05.5 (GĐ P2-Q37) | Tài khoản có quyền Thêm; quy trình P | Bấm Nhân bản | Tạo **bản nháp mới** tên `P (bản sao)` (trùng thì `P (bản sao 2)`, `3`…), cùng nội dung **bản đang soạn** của P, phiên bản 0; P không đổi |
| QT-AC-05.6 (GĐ P2-Q37) | Tài khoản chỉ có `read` | Nhìn thao tác của dòng | Không có Nhân bản |

### QT-US-06 — Thư viện quy trình

> Là quản trị, tôi muốn lấy một quy trình mẫu có sẵn về đơn vị mình, để không phải soạn từ đầu.

Thư viện mẫu **nằm trong mã module**, không thuộc đơn vị nào, chỉ đọc (ADR-0176). Nguồn VNPT chỉ cho thấy nút **Thư viện** cạnh Thêm mới, chưa thấy nội dung; **nội dung mẫu cụ thể chưa có** (GĐ P2-Q21: bản đầu thư viện có thể rỗng).

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| QT-AC-06.1 | Thư viện có quy trình mẫu M | Bấm Thư viện | Hiện danh sách mẫu, **chỉ đọc**; xem được cấu trúc của M |
| QT-AC-06.2 | Danh sách mẫu | Chọn M, bấm Sao chép | Tạo một **bản nháp** trong đơn vị với nội dung M; sửa bản nháp không đổi M; M không đổi |
| QT-AC-06.3 | Tài khoản không có quyền `library` | Mở màn | Không thấy nút Thư viện |
| QT-AC-06.4 (GĐ P2-Q21) | Thư viện chưa có mẫu nào | Bấm Thư viện | Hiện "Chưa có mẫu"; không lỗi |
| QT-AC-06.5 | Sao chép M lỗi giữa chừng (mất kết nối) | Tải lại danh sách | Không có bản nháp nửa vời: hoặc có đủ bản nháp, hoặc không có |
| QT-AC-06.6 (GĐ P2-Q38) | Tài khoản có `library` nhưng không có `create` | Mở Thư viện | Xem được danh sách và cấu trúc mẫu; **không** có Sao chép (Sao chép cần **cả hai** quyền) |
| QT-AC-06.7 (GĐ P2-Q38) | Đơn vị chưa có loài của mẫu M (chưa *Thêm từ hệ thống* ở danh mục Loài cây trồng) | Sao chép M | Không tạo bản nháp; báo thiếu loài, nêu tên loài và dẫn tới danh mục Loài cây trồng |
| QT-AC-06.8 (GĐ P2-Q38) | Loài của đơn vị cho M đang Ngừng hoạt động | Sao chép M | Không tạo; báo loài đang ngừng hoạt động |
| QT-AC-06.9 (GĐ P2-Q38) | Sao chép thành công | Mở bản nháp mới | Loài là loài của đơn vị; khu vực = **mọi tỉnh**; tên = tên mẫu bỏ hậu tố "(mẫu)" (trùng thì thêm "(2)", "(3)"…); cấu trúc, công việc, ngày như mẫu; **không có vật tư**; trạng thái Bản nháp |

## 4. Business Rule

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| QT-BR-01 | Bắt buộc: Tên quy trình, Lĩnh vực, Loài cây trồng, Tiêu chuẩn, Khu vực (nguồn: dấu `*`). Giống cây trồng, Sản lượng dự kiến, Mô tả: tuỳ chọn | P2-TB-02 | Nguồn |
| QT-BR-02 | Mô tả ≤ 1000 ký tự | Không nhập thêm | Nguồn (bộ đếm 0/1000) |
| QT-BR-03 | Khu vực chọn được **nhiều** (có "Chọn tất cả") | — | Nguồn (ô chọn nhiều, mùa vụ chỉ chọn một) |
| QT-BR-04 | Tổng số ngày và Phiên bản do hệ thống điền, người dùng không nhập tay | Ô chỉ đọc | Nguồn (ô xám) |
| QT-BR-05 | Chỉ quy trình **Hoạt động** mới được chọn cho mùa vụ mới | Quy trình khác không hiện trong ô chọn của mùa vụ | GĐ P2-Q20 |
| QT-BR-06 | Mùa vụ đã khởi chạy luôn dùng đúng phiên bản quy trình tại lúc khởi chạy; sửa/xuất bản bản mới không đổi mùa vụ cũ | — | GĐ P2-Q08, Q20 |
| QT-BR-07 | Cờ "Bắt buộc phê duyệt các công việc phát sinh của nông hộ" quyết định công việc phát sinh do nông hộ tạo có phải qua duyệt (luật chi tiết ở `CV-BR`) | — | GĐ P2-Q14 |
| QT-BR-08 | Cấu trúc 1/2/3 cấp quy định số tầng như ở QT-US-02; mỗi nhánh kết thúc bằng công việc | Xuất bản bị chặn khi có nhánh trống (đề xuất GĐ P2-Q20) | đọc từ giao diện VNPT Green 27/11/2026 |
| QT-BR-09 | Đơn vị tính của Sản lượng dự kiến lấy từ danh mục (Pha 1) | — | GĐ P2-Q09 |
| QT-BR-10 | Thư viện mẫu không thuộc đơn vị nào, chỉ đọc, nằm trong mã module; sao chép tạo bản nháp **độc lập** với mẫu. Sao chép cần quyền Thư viện **và** Thêm, và đơn vị đã có loài của mẫu; mẫu không mang vật tư | — | ADR-0176; chi tiết GĐ P2-Q38 |
| QT-BR-11 | Mô hình **bản đang soạn + phiên bản đã xuất bản**: sửa chỉ đổi bản đang soạn; Xuất bản chụp thành phiên bản mới, không bao giờ sửa phiên bản đã chụp; mọi phiên bản xem lại được (chỉ đọc). Quy trình Dừng hoạt động sửa và xuất bản lại thì thành Hoạt động | P2-TB-05 | GĐ P2-Q37 |
| QT-BR-12 | **Loại chi phí nhân công** là chữ tự do ≤ 100 ký tự. **Đơn vị cơ sở** của định mức (nhân công và vật tư) lấy theo **loài** của quy trình (một trong cây, công, gốc, ha, m²), chỉ đọc; **không** cố định "ha" | — | GĐ P2-Q39, Q40 (theo hợp đồng API của module) |

## 5. Quyền

Tên quyền ở nguồn đọc từ cây quyền của "Thêm mới vai trò" (đọc từ giao diện VNPT Green 27/11/2026); tên permission Core là đề xuất, `architect` chốt. Mẫu `nong-nghiep.production-processes.<thao-tác>`.

| Hành động (tên ở nguồn) | Permission (đề xuất) |
| --- | --- |
| Xem Danh sách, Xem chi tiết | `read` |
| Thêm mới, Lưu nháp, Xuất bản (**không có quyền Xuất bản riêng**) | `create` |
| Cập nhật, Dừng hoạt động | `update` |
| Xóa | `delete` |
| Lịch sử phiên bản | `read` (gộp; GĐ P2-Q20) |
| Thư viện (xem mẫu), Sao chép mẫu về đơn vị | `library` |
| Nhân bản | `create` |
| Nhập dữ liệu | chưa làm bản đầu (GĐ P2-Q34) |

## 6. Dữ liệu

| Thực thể | Trường | Bắt buộc | Ràng buộc nghiệp vụ |
| --- | --- | --- | --- |
| Quy trình | Tên quy trình | Có | GĐ P2-Q31 trùng tên |
| | Lĩnh vực · Loài cây trồng · Tiêu chuẩn | Có | Giá trị từ danh mục Pha 1 |
| | Giống cây trồng | Không | Giống của loài đã chọn |
| | Khu vực (nhiều) | Có (≥1) | Tỉnh/thành (Pha 1) |
| | Sản lượng dự kiến + đơn vị tính | Không | GĐ P2-Q09 |
| | Tổng số ngày | Hệ thống | GĐ P2-Q19 |
| | Phiên bản | Hệ thống | GĐ P2-Q20 |
| | Bắt buộc phê duyệt công việc phát sinh của nông hộ | Có (mặc định tắt) | |
| | Mô tả | Không | ≤ 1000 ký tự |
| | Trạng thái | Hệ thống | Bản nháp / Hoạt động / Dừng hoạt động |
| | Cập nhật lần cuối | Hệ thống | Cột danh sách |
| Giai đoạn | Tên, thứ tự | Có (nếu 3 cấp) | Đọc từ giao diện; số ngày tính GĐ P2-Q19 |
| Công đoạn | Tên, thứ tự | Có (nếu 2 hoặc 3 cấp) | Ở 2 cấp là tầng trên cùng |
| Công việc mẫu | Tên*, hướng dẫn, Bắt buộc, Cần kỹ thuật kiểm tra, Cần phê duyệt, Lặp lại theo chu kỳ, ngày thứ N bắt đầu*, ngày thứ N kết thúc*, loại chi phí nhân công, định mức nhân công theo giờ, đơn vị cơ sở, vật tư (tên, đơn vị tính, định mức, đơn vị cơ sở) | Tên, 2 ngày: có | đọc từ giao diện VNPT Green 27/11/2026; ý nghĩa GĐ P2-Q19, Q13 |

## 7. Thông báo cho người dùng

| # | Tình huống | Người dùng cần hiểu điều gì |
| --- | --- | --- |
| QT-TB-01 | Xuất bản không được vì thiếu nội dung | Còn thiếu gì (tên giai đoạn, nhánh trống, chưa có công việc) |
| QT-TB-02 | Đổi số cấp sẽ làm mất/gộp dữ liệu | Phần nào bị ảnh hưởng; có tiếp tục không |
| QT-TB-03 | Xoá quy trình đang được mùa vụ dùng | Mùa vụ nào đang dùng; dùng "Dừng hoạt động" thay vì xoá |

Thông báo dùng chung: `P2-TB-01…05` ở README.

## 8. Giả định đã áp và câu hỏi còn mở

| Mã giả định | Việc nó quyết định |
| --- | --- |
| P2-Q34 | Nhập Excel quy trình (không làm bản đầu); Nhân bản và Lịch sử phiên bản **có** làm (P2-Q37) |
| P2-Q19 | "Ngày thứ N" đếm từ đâu, Tổng số ngày, "Lặp lại theo chu kỳ" → QT-US-02, sinh công việc |
| P2-Q20 | Phiên bản, xuất bản, sửa sau xuất bản, dừng, xoá, đổi cấp khi có nội dung → QT-US-03, 05 |
| P2-Q21 | Nội dung mẫu cụ thể của thư viện (đã chốt: trong mã module, sao chép thành bản nháp) → QT-US-06 |
| P2-Q31 | Trùng tên → QT-AC-01.8 |
| (đã trả lời) P2-Q18 cấu trúc cấp; P2-Q32 quyền | Xem mục Quyền và QT-US-02 |
| P2-Q09 | Đơn vị tính sản lượng |
| P2-Q03 | Lĩnh vực ngoài Trồng trọt |
| P2-Q37 | Mô hình bản đang soạn + phiên bản, Nhân bản, xem lại phiên bản → QT-US-03, 05 |
| P2-Q38 | Thư viện: quyền, loài của mẫu → QT-US-06 |
| P2-Q39, Q40 | Loại chi phí nhân công chữ tự do; đơn vị cơ sở theo loài → QT-BR-12 |
| P2-Q55 | Không cột STT |
