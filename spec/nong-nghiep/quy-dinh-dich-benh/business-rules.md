---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Menu Quy định xử lý dịch bệnh, dịch hại — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố `QD-`. Tổng quan, luồng, vai trò, ERD, luật chung `P2-`, quyết định đã chốt và bảng giả định: README của feature `nong-nghiep`, mục *Pha 2* (BA gộp ở bước cuối). Nhãn `GĐ P2-Qnn` = **giả định**: đề xuất mặc định đơn giản nhất, người dùng chưa xem lại (nội dung ở bảng giả định của README).

| | |
| --- | --- |
| **Phân loại** | Module `nong-nghiep` (Pha 2) |
| **Ngày** | 2026-11-27, chốt thêm 2026-11-28 |
| **Trạng thái** | Nháp nhập vào `spec/` 28/11/2026; chưa thi công. Câu chưa có đáp án đã lấy đề xuất mặc định (nhãn `GĐ P2-Qnn`), không chặn thi công; mục 8 liệt kê |

## 1. Bối cảnh và phạm vi

Quy định xử lý là **văn bản hướng dẫn** cách xử lý một loại dịch bệnh, dịch hại cho một loài (tệp đính kèm hoãn — GĐ P2-Q36). Mùa vụ có thể chọn một quy định (không bắt buộc, theo form nguồn).

**Có:** danh sách, tìm, lọc; thêm; sửa; xoá; bật/tắt Hoạt động. **Chưa có tệp đính kèm ở bản đầu** (GĐ P2-Q36): hợp đồng tệp chưa có, làm ở một lượt riêng dùng chung cho các tài nguyên có tệp; khi có thì quay lại các AC đánh dấu 📐 dưới đây.

**KHÔNG:** tự động tạo công việc hoặc cảnh báo từ quy định (GĐ P2-Q25 nếu người dùng muốn) · danh mục dịch bệnh (Pha 1) · phiên bản hoá quy định (nguồn không có cột phiên bản).

## 2. Từ vựng

| Thuật ngữ | Nghĩa |
| --- | --- |
| Quy định xử lý | Một văn bản xử lý, gắn lĩnh vực + loài, tuỳ chọn gắn dịch bệnh/tiêu chuẩn |
| Hoạt động / Ngừng hoạt động | Hai trạng thái ở nguồn |

## 3. User Story

### QD-US-01 — Soạn quy định xử lý

> Là kỹ thuật viên, tôi muốn lưu quy định xử lý một loại dịch bệnh cho một loài kèm tài liệu, để người làm mùa vụ tra cứu.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| QD-AC-01.1 (GĐ P2-Q36) | Form Thêm mới | Mở | Ô: Tên quy định\*, Lĩnh vực\*, Loài cây trồng\*, Dịch bệnh, dịch hại, Tiêu chuẩn, Mô tả quy định\*, ô gạt Hoạt động; **chưa có khối Tệp đính kèm** |
| QD-AC-01.2 | Điền đủ 4 ô `*` (Tên, Lĩnh vực, Loài cây trồng, Mô tả) | Lưu | P2-TB-01; quy định hiện ở danh sách |
| QD-AC-01.3 (GĐ P2-Q36) | Form Thêm mới, không có khối tệp | Lưu với đủ 4 ô `*` | Lưu được; **không** đòi tệp. 📐 Khi tệp đính kèm có: Lưu không có tệp thì không lưu, P2-TB-02 nêu thiếu Tệp đính kèm |
| QD-AC-01.4 | Bỏ trống Mô tả | Lưu | Không lưu; P2-TB-02 |
| QD-AC-01.5 📐 (GĐ P2-Q36) | Đã có tệp đính kèm; đính kèm một tệp `.exe`, hoặc tệp 51 MB | Tải lên | Từ chối tệp đó; nêu định dạng cho phép: jpg, jpeg, png, docx, pdf, tối đa 50 MB **mỗi tệp** |
| QD-AC-01.6 📐 (GĐ P2-Q36) | Đã có tệp đính kèm; chọn được nhiều tệp | Chọn 3 tệp pdf hợp lệ | Cả 3 đính kèm; xoá được từng tệp trước khi Lưu |
| QD-AC-01.7 | Mô tả | Gõ vượt 1000 ký tự | Không nhập thêm (bộ đếm 0/1000) |
| QD-AC-01.8 (GĐ P2-Q31) | Có quy định cùng tên | Lưu trùng tên | Không lưu; báo trùng |
| QD-AC-01.9 (GĐ P2-Q25) | Form mới | Nhìn ô Hoạt động | Ô gạt có mặt (nguồn), mặc định **bật** (giả định) |

### QD-US-02 — Tìm và lọc quy định

> Là người dùng có quyền xem, tôi muốn lọc quy định theo loài và dịch bệnh, để tìm đúng văn bản.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| QD-AC-02.1 | Danh sách | Mở | Cột (không có cột STT — GĐ P2-Q55): Tên quy định, Lĩnh vực, Dịch bệnh, dịch hại, Loài cây trồng, Tiêu chuẩn, Cập nhật lần cuối, Trạng thái, Thao tác |
| QD-AC-02.2 | Bộ lọc | Xem | Có: tìm theo tên, Lĩnh vực, Loài cây trồng, Dịch bệnh dịch hại, Tiêu chuẩn, Trạng thái (Hoạt động / Ngừng hoạt động) |
| QD-AC-02.3 | Có quy định cho loài Tía tô | Lọc Loài = Tía tô | Chỉ hiện quy định của Tía tô |
| QD-AC-02.4 | Lọc ra rỗng | Xem | "Không có dữ liệu" |
| QD-AC-02.5 (GĐ P2-Q01) | Tài khoản nông hộ có `read` | Mở màn | Xem được danh sách, mở được tệp; **không** có Thêm, Sửa, Xoá, bật/tắt. Quy định là dữ liệu chung của đơn vị, nông hộ không bị lọc theo hộ |
| QD-AC-02.6 (GĐ P2-Q51) | Form Thêm/Sửa | Mở ô Dịch bệnh | Liệt kê **mọi** dịch bệnh Hoạt động, không lọc theo loài đã chọn |

### QD-US-03 — Sửa, xoá, tắt quy định

> Là kỹ thuật viên, tôi muốn sửa hoặc ngừng dùng một quy định, để mùa vụ không dùng văn bản lỗi thời.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| QD-AC-03.1 | Quy định chưa mùa vụ nào chọn | Xoá | Biến khỏi danh sách (xoá mềm) |
| QD-AC-03.2 (GĐ P2-Q25) | Quy định đang được mùa vụ chọn | Xoá | Không xoá; P2-TB-03 nêu mùa vụ nào; gợi ý chuyển Ngừng hoạt động |
| QD-AC-03.3 (GĐ P2-Q25) | Quy định Ngừng hoạt động | Mở ô chọn quy định ở form mùa vụ mới | Không có trong danh sách; mùa vụ đã chọn từ trước vẫn giữ |
| QD-AC-03.4 | Sửa tên, mô tả | Lưu | P2-TB-01; "Cập nhật lần cuối" đổi |
| QD-AC-03.5 📐 (GĐ P2-Q36) | Đã có tệp đính kèm; xoá hết tệp khi sửa | Lưu | Không lưu; vẫn bắt buộc ≥ 1 tệp |

## 4. Business Rule

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| QD-BR-01 | Bắt buộc: Tên quy định, Lĩnh vực, Loài cây trồng, Mô tả quy định. 📐 Khi có tệp đính kèm: thêm ≥ 1 Tệp đính kèm | P2-TB-02 | Nguồn; tệp hoãn GĐ P2-Q36 |
| QD-BR-02 | Dịch bệnh, dịch hại và Tiêu chuẩn **tuỳ chọn** | — | Nguồn (không dấu `*`) |
| QD-BR-03 | 📐 Tệp (khi có): định dạng jpg, jpeg, png, docx, pdf; ≤ 50 MB **mỗi tệp**; nhiều tệp | Tệp bị từ chối | Nguồn; GĐ P2-Q25, Q36 |
| QD-BR-04 | Mô tả ≤ 1000 ký tự | Không nhập thêm | Nguồn |
| QD-BR-05 | Quy định chỉ để **tra cứu** khi chọn ở mùa vụ; không tự sinh việc | — | GĐ P2-Q25 |
| QD-BR-06 | Chỉ quy định Hoạt động chọn được cho mùa vụ mới; quy định đang bị mùa vụ dùng không xoá được | P2-TB-03 | GĐ P2-Q25 |
| QD-BR-07 | Quy định là dữ liệu **chung của đơn vị**: mọi tài khoản có `read` đều xem được; không lọc theo nông hộ | — | GĐ P2-Q01 |

## 5. Quyền

Tên quyền ở nguồn (đọc từ giao diện VNPT Green 27/11/2026): **Xem Danh sách, Thêm mới, Cập nhật, Cập nhật trạng thái, Xóa** (không có Xem chi tiết riêng). Mẫu `nong-nghiep.disease-regulations.<thao-tác>`.

| Hành động | Permission (đề xuất) |
| --- | --- |
| Vào màn, xem danh sách, tải tệp | `read` |
| Thêm | `create` |
| Sửa nội dung | `update` |
| Bật/tắt Hoạt động ("Cập nhật trạng thái", quyền riêng ở nguồn) | `update-status` |
| Xoá | `delete` |

## 6. Dữ liệu

| Thực thể | Trường | Bắt buộc | Ràng buộc |
| --- | --- | --- | --- |
| Quy định | Tên quy định | Có | GĐ P2-Q31 |
| | Lĩnh vực, Loài cây trồng | Có | Danh mục Pha 1 |
| | Dịch bệnh, dịch hại | Không | Danh mục Pha 1 |
| | Tiêu chuẩn | Không | Danh mục Pha 1 |
| | Mô tả quy định | Có | ≤ 1000 ký tự |
| | Hoạt động | Có | Bật/tắt |
| | Cập nhật lần cuối | Hệ thống | Cột danh sách |
| Tệp của quy định (📐 hoãn, GĐ P2-Q36) | Tệp, tên, kích thước | ≥ 1 khi có | Định dạng, kích thước như QD-BR-03 |

## 7. Thông báo cho người dùng

| # | Tình huống | Người dùng cần hiểu điều gì |
| --- | --- | --- |
| QD-TB-01 | 📐 Tệp sai định dạng hoặc quá lớn (khi có tệp đính kèm) | Tệp nào bị từ chối; định dạng và dung lượng cho phép |
| QD-TB-02 | 📐 Lưu khi chưa có tệp (khi có tệp đính kèm) | Phải đính kèm ít nhất một tệp |

## 8. Giả định đã áp và câu hỏi còn mở

| Mã giả định | Việc nó quyết định |
| --- | --- |
| P2-Q25 | Quy định dùng để làm gì; giới hạn tệp; xoá khi đang dùng; giá trị mặc định ô Hoạt động |
| P2-Q31 | Trùng tên |
| P2-Q03 | Lĩnh vực ngoài Trồng trọt |
| P2-Q36 | Tệp đính kèm hoãn → QD-AC-01.3, 01.5, 01.6, 03.5, QD-BR-01, 03 |
| P2-Q51 | Ô Dịch bệnh không lọc theo loài → QD-AC-02.6 |
| P2-Q55 | Không cột STT |
