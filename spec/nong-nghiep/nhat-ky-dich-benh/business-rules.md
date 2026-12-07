---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Menu Nhật ký dịch bệnh, dịch hại — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố `NKDB-`. Tổng quan, luồng, vai trò, ERD, luật chung `P2-`, quyết định đã chốt và bảng giả định: README của feature `nong-nghiep`, mục *Pha 2* (BA gộp ở bước cuối). **Nguồn mỏng:** màn không có nút Thêm mới, không thấy form. Bảng quyền (đọc từ giao diện VNPT Green 27/11/2026) chỉ có **Thêm mới, Xem Danh sách, Xem chi tiết — không Cập nhật, không Xóa**. **Người dùng chốt 28/11/2026:** nông hộ tự đăng nhập web và tự ghi nhật ký; nút Thêm mới có ở màn của nông hộ. Nội dung ghi nhận của một bản nhật ký chưa biết: trường dữ liệu là giả định GĐ P2-Q26.

| | |
| --- | --- |
| **Phân loại** | Module `nong-nghiep` (Pha 2) |
| **Ngày** | 2026-11-27, chốt thêm 2026-11-28 |
| **Trạng thái** | Nháp nhập vào `spec/` 28/11/2026; chưa thi công. Câu chưa có đáp án đã lấy đề xuất mặc định (nhãn `GĐ P2-Qnn`), không chặn thi công; mục 8 liệt kê |

## 1. Bối cảnh và phạm vi

Khi nông hộ phát hiện **dịch bệnh, dịch hại** trên vườn trong một mùa vụ, một bản **nhật ký** ghi nhận lại (lúc nào, bệnh gì, ở vườn nào). Nếu cần thuốc, nhật ký gắn với **yêu cầu cấp phát vật tư** và cho thấy yêu cầu đó đang ở đâu.

**Có:** danh sách + lọc; ghi nhật ký; xem; sửa; xoá; hiển thị trạng thái yêu cầu cấp phát; tra cứu quy định xử lý của mùa vụ.

**KHÔNG:** duyệt yêu cầu cấp phát (Pha 3) · tự sinh công việc phát sinh · tự chẩn đoán từ ảnh · cảnh báo dịch bệnh theo vùng · quản lý danh mục dịch bệnh (Pha 1).

## 2. Từ vựng

| Thuật ngữ | Nghĩa |
| --- | --- |
| Nhật ký dịch bệnh, dịch hại | Một lần ghi nhận dịch bệnh ở một vườn trong một mùa vụ |
| Thời gian ghi nhận | Lúc phát hiện/ghi (GĐ P2-Q26: giờ hay chỉ ngày) |
| Trạng thái yêu cầu cấp phát nguyên vật liệu | Không yêu cầu · Chờ phê duyệt · Đã phê duyệt · Từ chối (nguồn) |

## 3. User Story

### NKDB-US-01 — Xem và lọc nhật ký

> Là kỹ thuật viên, tôi muốn xem nhật ký dịch bệnh theo mùa vụ, vườn và loại bệnh, để biết dịch đang lan ở đâu.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NKDB-AC-01.1 | Danh sách | Mở | Cột (không có cột STT — GĐ P2-Q55): Thời gian ghi nhận, Tên nông hộ, Dịch bệnh dịch hại, Vườn, Mùa vụ, Trạng thái yêu cầu cấp phát nguyên vật liệu, Thao tác |
| NKDB-AC-01.2 | Bộ lọc | Dùng | Tên nông hộ (gõ); Dịch bệnh dịch hại; Mùa vụ; Vườn (có "Tất cả"); Thời gian ghi nhận từ – đến; Trạng thái yêu cầu cấp phát |
| NKDB-AC-01.3 | Mở ô Trạng thái yêu cầu cấp phát | Xem | Có "Tất cả" và bốn giá trị: Không yêu cầu, Chờ phê duyệt, Đã phê duyệt, Từ chối |
| NKDB-AC-01.4 | Có nhật ký của 2 vườn | Lọc theo Vườn A | Chỉ nhật ký của vườn A |
| NKDB-AC-01.5 | Bấm Xóa bộ lọc | Xem | Toàn bộ nhật ký |
| NKDB-AC-01.6 | Lọc rỗng | Xem | "Không có dữ liệu" |
| NKDB-AC-01.7 (GĐ P2-Q02) | Nhiều nhóm trong đơn vị | Mở | Thấy theo P2-Q02 |
| NKDB-AC-01.8 | Tài khoản nông hộ A; có nhật ký của A và của B | Mở danh sách | Chỉ thấy nhật ký của A; ô lọc Tên nông hộ không có; gõ địa chỉ chi tiết nhật ký của B như bản ghi không tồn tại |
| NKDB-AC-01.9 (GĐ P2-Q51) | Ô tìm | Gõ tên nông hộ, tên vườn hoặc tên dịch bệnh | Danh sách lọc theo một trong ba (không phân biệt dấu và hoa thường) |

### NKDB-US-02 — Ghi nhận một dịch bệnh

> Là nông hộ (hoặc người của nhóm ghi thay), tôi muốn ghi nhận dịch bệnh phát hiện ở vườn, để có hồ sơ và xin thuốc kịp thời.

Nguồn **không có nút Thêm mới** ở màn quản trị. **Người dùng chốt 28/11/2026:** nông hộ tự đăng nhập web, nút **Thêm mới có ở màn của nông hộ**; người của nhóm cũng có Thêm mới để ghi thay. Trường dữ liệu: GĐ P2-Q26.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NKDB-AC-02.1 (GĐ P2-Q26, Q45) | Form Thêm mới | Mở | Ô: Mùa vụ\*, Nông hộ\*, Vườn\*, Dịch bệnh dịch hại\*, **Ngày ghi nhận\*** (chỉ ngày, không giờ), Mô tả (≤ 1000), Tệp đính kèm (ảnh) |
| NKDB-AC-02.2 (GĐ P2-Q26) | Bỏ trống ô bắt buộc | Lưu | Không lưu; P2-TB-02 |
| NKDB-AC-02.3 (GĐ P2-Q26) | Chọn Mùa vụ M | Mở ô Vườn | Chỉ có vườn thuộc M; chọn Nông hộ thì chỉ vườn của hộ đó |
| NKDB-AC-02.4 (GĐ P2-Q26) | M không Trong mùa vụ | Mở ô Mùa vụ | M không có trong danh sách |
| NKDB-AC-02.5 (GĐ P2-Q26) | Thời gian ghi nhận ở tương lai | Lưu | Không lưu |
| NKDB-AC-02.6 (GĐ P2-Q26) | Thời gian ghi nhận trước ngày bắt đầu mùa vụ | Lưu | Không lưu |
| NKDB-AC-02.7 | Lưu thành công | Xem trạng thái yêu cầu cấp phát | Mặc định **Không yêu cầu** |
| NKDB-AC-02.8 | Tài khoản nông hộ A | Mở form Thêm mới | Ô Nông hộ cố định là A, không đổi được; ô Mùa vụ chỉ liệt kê mùa vụ Trong mùa vụ có vườn của A; ô Vườn chỉ liệt kê vườn của A trong mùa vụ đã chọn |
| NKDB-AC-02.9 | Mất kết nối khi lưu | Tải lại danh sách | Không có bản ghi nửa vời |
| NKDB-AC-02.10 | Tài khoản nông hộ A | Gửi thẳng tới máy chủ yêu cầu ghi nhật ký cho nông hộ B | Từ chối như bản ghi không tồn tại; không có nhật ký mới |
| NKDB-AC-02.11 (GĐ P2-Q42) | Tài khoản nông hộ A có hộ **Ngừng hoạt động** | Mở màn Nhật ký | Xem được nhật ký cũ; **không** có Thêm/Ghi nhận nhật ký |

### NKDB-US-03 — Xem quy định xử lý khi ghi nhận bệnh

> Là kỹ thuật viên, tôi muốn thấy ngay quy định xử lý khi xem một nhật ký, để hướng dẫn nông hộ đúng cách.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NKDB-AC-03.1 (GĐ P2-Q25) | Mùa vụ M có chọn quy định R cho bệnh B; nhật ký ghi bệnh B | Mở chi tiết nhật ký | Hiện R (tên, mô tả, tệp) để tham khảo |
| NKDB-AC-03.2 (GĐ P2-Q25) | M không chọn quy định nào | Mở chi tiết | Mục quy định trống; không lỗi |
| NKDB-AC-03.3 (GĐ P2-Q25) | R khác bệnh với B | Mở chi tiết | Không hiện R (giả định: chỉ hiện quy định **của mùa vụ** cùng bệnh, hoặc không gắn bệnh cụ thể) |

### NKDB-US-04 — Yêu cầu cấp phát vật tư từ nhật ký

> Là nông hộ (hoặc kỹ thuật viên), tôi muốn thấy và gửi yêu cầu cấp thuốc ngay từ nhật ký, để xử lý dịch bệnh không chậm.

Trạng thái cấp phát thuộc Pha 3 (phiếu yêu cầu cấp phát có Chờ phê duyệt / Đã phê duyệt / Từ chối). GĐ P2-Q27 hỏi: nhật ký **sinh** phiếu hay chỉ **phản chiếu** phiếu có sẵn.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NKDB-AC-04.1 (GĐ P2-Q27) | Nhật ký chưa có yêu cầu | Bấm "Yêu cầu cấp phát vật tư" | Mở phiếu yêu cầu cấp phát (Pha 3) đã điền nông hộ, vườn, mùa vụ; Trạng thái nhật ký thành **Chờ phê duyệt** khi gửi |
| NKDB-AC-04.2 (GĐ P2-Q27) | Phiếu được duyệt ở Pha 3 | Xem nhật ký | Trạng thái **Đã phê duyệt** |
| NKDB-AC-04.3 (GĐ P2-Q27) | Phiếu bị từ chối | Xem nhật ký | **Từ chối**; cho yêu cầu lại (đề xuất) |
| NKDB-AC-04.4 (GĐ P2-Q27) | Nhật ký đã có phiếu Chờ phê duyệt | Bấm yêu cầu cấp phát lần nữa | Không tạo phiếu thứ hai; P2-TB-05 |
| NKDB-AC-04.5 | Nhật ký chưa từng yêu cầu | Xem trạng thái | **Không yêu cầu** |
| NKDB-AC-04.6 | Tài khoản nông hộ A | Tìm nút yêu cầu cấp phát trên nhật ký của B | Không thấy nhật ký của B nên không có nút (NKDB-BR-08) |
| NKDB-AC-04.7 (GĐ P2-Q51) | Nhật ký có phiếu **Đã phê duyệt** | Tìm nút Yêu cầu cấp phát vật tư | Không có (nút chỉ hiện khi Không yêu cầu hoặc Từ chối) |

### NKDB-US-05 — Nhật ký không sửa, không xoá

> Là người nhập, tôi muốn biết nhật ký đã ghi không bị sửa lén, để hồ sơ dịch bệnh đáng tin.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NKDB-AC-05.1 | Nhật ký bất kỳ | Tìm nút Sửa, Xoá | Không có (nguồn không có quyền Cập nhật, Xóa); ghi sai thì ghi bản mới |
| NKDB-AC-05.2 | Nhật ký ở bất kỳ trạng thái yêu cầu cấp phát nào | Xoá | Không có thao tác xoá |
| NKDB-AC-05.3 | Nhật ký đã ghi | Mở chi tiết | Chỉ xem; không có ô sửa |
| NKDB-AC-05.4 | Mùa vụ đã Hoàn thành / Đã huỷ | Ghi nhật ký mới | Không cho (nhật ký chỉ ghi khi Trong mùa vụ — GĐ P2-Q26) |

## 4. Business Rule

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| NKDB-BR-01 | Mỗi nhật ký gắn một Nông hộ, một Vườn, một Mùa vụ, một Dịch bệnh dịch hại, một Thời gian ghi nhận | P2-TB-02 | Nguồn (cột bảng) |
| NKDB-BR-02 | Trạng thái yêu cầu cấp phát chỉ nhận: Không yêu cầu, Chờ phê duyệt, Đã phê duyệt, Từ chối; do hệ thống đặt, người dùng không gõ | — | Nguồn |
| NKDB-BR-03 | Vườn phải thuộc mùa vụ và nông hộ đã chọn | P2-TB-02 | GĐ P2-Q26 |
| NKDB-BR-04 | Trạng thái nhật ký = trạng thái phiếu yêu cầu cấp phát gần nhất gắn nó; chưa có phiếu = Không yêu cầu | — | GĐ P2-Q27 |
| NKDB-BR-05 | Nhật ký chỉ ghi/sửa được khi mùa vụ Trong mùa vụ | P2-TB-05 | GĐ P2-Q04, Q26 |
| NKDB-BR-06 | Nhật ký **không sửa, không xoá** | Không có nút | Nguồn (quyền chỉ Thêm mới, Xem) |
| NKDB-BR-07 | Quy định xử lý chỉ để tham khảo; nhật ký không tự sinh công việc phát sinh | — | GĐ P2-Q25 |
| NKDB-BR-08 | Tài khoản gắn một nông hộ chỉ thấy và chỉ ghi nhật ký **của hộ đó**; dữ liệu hộ khác như không tồn tại. Cùng luật với NH-BR-12 của menu Nông hộ | Như bản ghi không tồn tại | Người dùng 28/11/2026 |

## 5. Quyền

Tên quyền ở nguồn: **Thêm mới, Xem Danh sách, Xem chi tiết** (đọc từ giao diện VNPT Green 27/11/2026). Mẫu `nong-nghiep.disease-diaries.<thao-tác>`.

| Hành động | Permission (đề xuất) |
| --- | --- |
| Vào màn, xem, xem chi tiết | `read` |
| Ghi nhật ký (nông hộ ghi của mình; người nhóm ghi thay) | `create` |
| Sửa, Xoá | không có (nguồn không có) |
| Gửi yêu cầu cấp phát từ nhật ký | `create` của phiếu yêu cầu cấp phát (Pha 3) |

## 6. Dữ liệu

| Thực thể | Trường | Bắt buộc | Ràng buộc |
| --- | --- | --- | --- |
| Nhật ký | Mùa vụ, Nông hộ, Vườn | Có | Khớp nhau (NKDB-BR-03) |
| | Dịch bệnh dịch hại | Có | Danh mục Pha 1 |
| | Thời gian ghi nhận | Có | Không ở tương lai |
| | Mô tả, Tệp đính kèm | Không | GĐ P2-Q26 (**mức độ, tác nhân, vị trí gây hại, diện tích ảnh hưởng: chưa rõ có không**) |
| | Trạng thái yêu cầu cấp phát | Hệ thống | Từ phiếu Pha 3 GĐ P2-Q27 |

## 7. Thông báo cho người dùng

| # | Tình huống | Người dùng cần hiểu điều gì |
| --- | --- | --- |
| NKDB-TB-01 | Yêu cầu cấp phát đã gửi | Phiếu nào, đang chờ ai duyệt |
| NKDB-TB-02 | Không xoá được vì đã có phiếu yêu cầu | Phiếu nào đang gắn |

## 8. Giả định đã áp và câu hỏi còn mở

| Mã giả định | Việc nó quyết định |
| --- | --- |
| P2-Q01 | Ai ghi nhật ký (nông hộ hay người của nhóm) |
| P2-Q26 | Trường dữ liệu, ràng buộc, sửa/xoá |
| P2-Q27 | Nhật ký ↔ yêu cầu cấp phát (liên Pha 3) |
| P2-Q25 | Quy định chỉ tra cứu |
| P2-Q02, Q04 | Phạm vi thấy, vòng đời mùa vụ |
| P2-Q42 | Hộ Ngừng hoạt động → NKDB-AC-02.11 |
| P2-Q45 | Ngày ghi nhận chỉ có ngày → NKDB-AC-02.1 |
| P2-Q51 | Quy định hiển thị, nút cấp phát, ô tìm → NKDB-AC-01.9, 03.3, 04.7 |
| P2-Q55 | Không cột STT |
