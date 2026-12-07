---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Menu Dự báo sản lượng thu hoạch — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố `DBSL-`. Tổng quan, luồng, vai trò, ERD, luật chung `P2-`, quyết định đã chốt và bảng giả định: README của feature `nong-nghiep`, mục *Pha 2* (BA gộp ở bước cuối). Nguồn cho thấy form tạo **kỳ** dự báo, nhưng **không thấy ô nhập con số sản lượng dự báo** ở đâu. Bảng quyền (đọc từ giao diện VNPT Green 27/11/2026) có **"Nhắc nhở nông hộ cập nhật"** (nông hộ cập nhật số dự báo), **"Đóng kỳ dự báo"** (đóng tay), **không có Xóa**. Nhãn `GĐ P2-Qnn` = **giả định**: đề xuất mặc định đơn giản nhất, người dùng chưa xem lại (nội dung ở bảng giả định của README).

| | |
| --- | --- |
| **Phân loại** | Module `nong-nghiep` (Pha 2) |
| **Ngày** | 2026-11-27, chốt thêm 2026-11-28 |
| **Trạng thái** | Nháp nhập vào `spec/` 28/11/2026; chưa thi công. Câu chưa có đáp án đã lấy đề xuất mặc định (nhãn `GĐ P2-Qnn`), không chặn thi công; mục 8 liệt kê |

## 1. Bối cảnh và phạm vi

Một mùa vụ thu hoạch **nhiều đợt**. **Kỳ dự báo** là một khoảng ngày (tuần, tháng, quý hoặc tự chọn) trong mùa vụ, kèm con số **sản lượng dự báo** thu được trong kỳ đó, để chuẩn bị thu mua (Pha 3 có kế hoạch thu mua "căn cứ kỳ dự báo").

**Có:** danh sách + thẻ tổng + lọc; thiết lập kỳ (Lưu / Lưu và thêm mới); nhập/cập nhật sản lượng dự báo; sửa; xoá.

**KHÔNG:** kế hoạch thu mua, thu hoạch thực tế, so sánh dự báo – thực tế (Pha 3–4) · dự báo bằng mô hình tự động · dự báo theo thời tiết.

## 2. Từ vựng

| Thuật ngữ | Nghĩa |
| --- | --- |
| Kỳ dự báo (đợt dự báo) | Khoảng ngày của một mùa vụ có một con số sản lượng dự báo |
| Loại kỳ / Loại chu kỳ | Tháng, Tuần, Quý, Tự chọn (nguồn) |
| Sản lượng dự kiến | Số của **mùa vụ** (GĐ P2-Q09) |
| Dự báo sản lượng | Số của **kỳ** (GĐ P2-Q29) |
| Sản lượng dự báo hiện tại | Thẻ tổng ở đầu màn (GĐ P2-Q29: định nghĩa) |

Trạng thái kỳ (nguồn): **Chưa diễn ra · Đang diễn ra · Đã đóng**.

## 3. User Story

### DBSL-US-01 — Thiết lập kỳ dự báo

> Là quản lý nhóm sản xuất, tôi muốn chia thời gian thu hoạch của mùa vụ thành các kỳ, để dự báo sản lượng theo từng kỳ.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| DBSL-AC-01.1 | Form "Thiết lập kỳ dự báo sản lượng thu hoạch theo đợt" | Mở | Ô nhập: Mùa vụ\*, Loại kỳ\*, Ngày bắt đầu\*, Ngày kết thúc\*. Ô chỉ đọc (lấy từ mùa vụ, xám sẵn): Loài\*, Giống, Sản phẩm nông nghiệp chính\*, Quy trình sản xuất áp dụng\*, Tiêu chuẩn sản xuất\*, Sản lượng dự kiến. Ba nút: Hủy · Lưu và thêm mới · Lưu |
| DBSL-AC-01.2 | Mở ô Loại kỳ | Xem | Bốn giá trị: Tháng, Tuần, Quý, Tự chọn |
| DBSL-AC-01.3 | Chọn mùa vụ M | Xem ô chỉ đọc | Loài, Giống, Sản phẩm chính, Quy trình, Tiêu chuẩn, Sản lượng dự kiến hiện **theo M**; không gõ được |
| DBSL-AC-01.4 | Bỏ trống Mùa vụ, Loại kỳ, Ngày bắt đầu hoặc Ngày kết thúc | Lưu | Không lưu; P2-TB-02 |
| DBSL-AC-01.5 (GĐ P2-Q28) | Ngày kết thúc sớm hơn Ngày bắt đầu | Lưu | Không lưu; báo ô sai |
| DBSL-AC-01.6 (GĐ P2-Q28) | Mùa vụ M bắt đầu 01/03 kết thúc dự kiến 30/06 | Nhập kỳ 01/05 → 31/07 | Không lưu; kỳ vượt khoảng của mùa vụ (đề xuất: kỳ phải nằm trong [bắt đầu, kết thúc dự kiến] của mùa vụ) |
| DBSL-AC-01.7 (GĐ P2-Q28) | Đã có kỳ 01/05 → 31/05 của M | Nhập kỳ 15/05 → 15/06 cùng M | Không lưu; kỳ chồng lên kỳ có sẵn |
| DBSL-AC-01.8 (GĐ P2-Q28) | Loại kỳ Tuần, ngày 01/05 → 31/05 | Lưu | Lưu được; loại kỳ chỉ là nhãn, không ép độ dài (đề xuất) |
| DBSL-AC-01.9 (GĐ P2-Q28) | Ô Mùa vụ | Mở | Có mùa vụ Khởi tạo và Trong mùa vụ; không có Hoàn thành, Đã huỷ |
| DBSL-AC-01.10 (GĐ P2-Q28) | Bấm Lưu | Lưu thành công | P2-TB-01; về danh sách; kỳ có **tên tự sinh** (đề xuất: "<Tên mùa vụ> – <Loại kỳ> <bắt đầu> – <kết thúc>") vì form không có ô tên |
| DBSL-AC-01.11 | Bấm **Lưu và thêm mới** | Lưu thành công | Kỳ vừa nhập được lưu; form mở lại trống, **giữ nguyên Mùa vụ** (GĐ P2-Q28 nếu muốn khác) |
| DBSL-AC-01.12 | Đã nhập dở | Bấm Hủy | Không lưu gì |

### DBSL-US-02 — Nhập sản lượng dự báo của kỳ

> Là nông hộ (hoặc kỹ thuật viên nhập thay), tôi muốn ghi sản lượng dự báo của hộ mình cho từng kỳ, để bộ phận thu mua biết lượng hàng sắp có.

Nguồn không cho thấy chỗ nhập (form không có ô; cột **Dự báo sản lượng** có ở danh sách). Toàn bộ story GĐ P2-Q29; giả định: **mỗi nông hộ một số cho cả kỳ**, nông hộ nhập số của mình, người của nhóm nhập thay; tổng của kỳ = cộng các hộ; ghi đè (không lưu lịch sử); đơn vị = đơn vị tính của sản phẩm chính.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| DBSL-AC-02.1 (GĐ P2-Q29) | Kỳ vừa tạo | Xem cột Dự báo sản lượng | Trống (chưa có dự báo) |
| DBSL-AC-02.2 (GĐ P2-Q29) | Kỳ K, nông hộ A | Nhập 2.500 kg cho A, Lưu | Dự báo của A trong K = 2.500 kg; cột Dự báo sản lượng của K = tổng các nông hộ (đề xuất theo nguồn "Nhắc nhở nông hộ cập nhật") |
| DBSL-AC-02.3 (GĐ P2-Q29) | Nhập số âm hoặc chữ | Lưu | Không lưu; chỉ nhận số ≥ 0 |
| DBSL-AC-02.4 (GĐ P2-Q29) | Nhập 0 | Lưu | Lưu được (dự báo không có hàng) |
| DBSL-AC-02.5 (GĐ P2-Q29) | K đã có 2.500, nhập lại 3.000 | Lưu | Dự báo = 3.000; người sửa, lúc sửa ghi theo nhật ký hoạt động của Core |
| DBSL-AC-02.6 (GĐ P2-Q30) | K Đã đóng | Sửa dự báo | Không cho |
| DBSL-AC-02.7 (GĐ P2-Q29) | Đơn vị | Xem | Đơn vị tính theo sản phẩm chính của mùa vụ (kg, tấn…); không trộn đơn vị khi cộng ở thẻ tổng |
| DBSL-AC-02.8 (GĐ P2-Q29) | Tài khoản nông hộ A | Mở kỳ K | Chỉ thấy và nhập được dòng của A; số của hộ khác không hiện |
| DBSL-AC-02.9 (GĐ P2-Q29) | Người của nhóm, kỳ K còn mở | Nhập 1.200 kg thay cho nông hộ B | Dòng của B = 1.200 kg; tổng của K tăng tương ứng |
| DBSL-AC-02.10 (GĐ P2-Q29) | Tài khoản nông hộ B không có vườn trong mùa vụ của K | Mở K | Không thấy K |
| DBSL-AC-02.11 (GĐ P2-Q50) | Kỳ K có 30 nông hộ | Nhập số dự báo | Mỗi nông hộ **một hộp nhập riêng**; không có nhập nhiều hộ cùng lúc ở bản đầu |
| DBSL-AC-02.12 (GĐ P2-Q42) | Tài khoản nông hộ A có hộ **Ngừng hoạt động**, K còn mở | Mở K | Vẫn **nhập/sửa** số dự báo của A; không có thao tác tạo mới nào khác |

### DBSL-US-03 — Xem, tìm, lọc kỳ dự báo

> Là người dùng có quyền xem, tôi muốn xem tổng quan các kỳ dự báo, để biết sản lượng sắp tới.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| DBSL-AC-03.1 | Mở màn | Xem phần đầu | Bốn thẻ: Tổng kỳ dự báo, Tổng nông hộ, Sản lượng dự kiến, Sản lượng dự báo hiện tại ("-" nếu chưa có) |
| DBSL-AC-03.2 | Danh sách | Mở | Cột (không có cột STT — GĐ P2-Q55): Tên đợt dự báo sản lượng, Loại chu kỳ, Ngày bắt đầu, Ngày kết thúc, Dự báo sản lượng, Trạng thái, Thao tác |
| DBSL-AC-03.3 | Bộ lọc | Dùng | Tìm theo tên mùa vụ hoặc tên kỳ dự báo; Nhóm sản xuất; Thời gian (từ → đến); Mùa vụ; Loại chu kỳ; Trạng thái |
| DBSL-AC-03.4 | Ô Trạng thái | Mở | Ba giá trị: Đang diễn ra, Đã đóng, Chưa diễn ra |
| DBSL-AC-03.5 (GĐ P2-Q29) | Thẻ Tổng nông hộ | Xem | Số nông hộ khác nhau có dòng dự báo trong các kỳ đang lọc |
| DBSL-AC-03.6 (GĐ P2-Q29) | Thẻ Sản lượng dự báo hiện tại | Xem | Tổng dự báo của các kỳ **Đang diễn ra** trong bộ lọc (đề xuất) |
| DBSL-AC-03.7 | Lọc rỗng | Xem | "Không có dữ liệu" |
| DBSL-AC-03.8 | Bấm Xóa bộ lọc | Xem | Toàn bộ kỳ |
| DBSL-AC-03.9 (GĐ P2-Q29) | Tài khoản nông hộ A | Xem danh sách và thẻ tổng | Chỉ kỳ của mùa vụ có vườn của A; cột Dự báo sản lượng và các thẻ chỉ tính phần của A |
| DBSL-AC-03.10 (GĐ P2-Q48) | Các kỳ khớp bộ lọc có sản lượng ở hai đơn vị tính khác nhau | Xem thẻ Sản lượng dự kiến, Sản lượng dự báo hiện tại | Thẻ hiện "-" kèm "Nhiều đơn vị tính" |

### DBSL-US-04 — Trạng thái, sửa, xoá kỳ

> Là quản lý nhóm sản xuất, tôi muốn kỳ tự đóng khi hết hạn và xoá được kỳ nhập nhầm, để bộ phận thu mua chỉ nhìn kỳ còn hiệu lực.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| DBSL-AC-04.1 (GĐ P2-Q30) | Kỳ 01/05 → 31/05, hôm nay 20/04 | Xem Trạng thái | **Chưa diễn ra** |
| DBSL-AC-04.2 (GĐ P2-Q30) | Hôm nay 15/05 | Xem | **Đang diễn ra** |
| DBSL-AC-04.3 (GĐ P2-Q30) | Kỳ Đang diễn ra hoặc Chưa diễn ra | Bấm Đóng kỳ | Thành **Đã đóng**, không mở lại (nguồn có quyền riêng "Đóng kỳ dự báo"; điều kiện chi tiết ⏳) |
| DBSL-AC-04.4 (GĐ P2-Q30) | Kỳ Chưa diễn ra | Sửa ngày, loại kỳ | Cho phép |
| DBSL-AC-04.5 (GĐ P2-Q30) | Kỳ Đang diễn ra | Sửa Ngày kết thúc, dự báo | Cho phép; không sửa Mùa vụ |
| DBSL-AC-04.6 (GĐ P2-Q30) | Kỳ Đã đóng | Sửa | Không cho |
| DBSL-AC-04.7 | Kỳ bất kỳ | Tìm nút Xoá | Không có (nguồn không có quyền Xóa) |
| DBSL-AC-04.8 | Mùa vụ của kỳ bị Đã huỷ | Xem kỳ | Kỳ còn để xem; không sửa dự báo (đề xuất) |

## 4. Business Rule

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| DBSL-BR-01 | Bắt buộc: Mùa vụ, Loại kỳ, Ngày bắt đầu, Ngày kết thúc. Loài, Giống, Sản phẩm chính, Quy trình, Tiêu chuẩn, Sản lượng dự kiến lấy từ mùa vụ, không nhập | P2-TB-02 | Nguồn |
| DBSL-BR-02 | Loại kỳ chỉ nhận Tháng, Tuần, Quý, Tự chọn | — | Nguồn |
| DBSL-BR-03 | Ngày bắt đầu ≤ Ngày kết thúc; kỳ nằm trong khoảng mùa vụ; các kỳ cùng mùa vụ không chồng nhau | P2-TB-02 | GĐ P2-Q28 |
| DBSL-BR-04 | Loại kỳ là nhãn, không ép độ dài kỳ | — | GĐ P2-Q28 |
| DBSL-BR-05 | Sản lượng dự báo ≥ 0, đơn vị theo sản phẩm chính; **mỗi nông hộ một số cho kỳ**, tổng của kỳ = cộng; ghi đè | P2-TB-02 | GĐ P2-Q29 |
| DBSL-BR-06 | Chưa diễn ra / Đang diễn ra tự tính theo ngày; **Đã đóng** do bấm "Đóng kỳ" | — | GĐ P2-Q30 (nguồn có đủ ba tên và quyền Đóng kỳ riêng) |
| DBSL-BR-07 | Kỳ Đã đóng không sửa; **không có xoá kỳ** | P2-TB-05 | Xoá: nguồn (không có quyền Xóa); sửa GĐ P2-Q30 |
| DBSL-BR-08 | Mùa vụ phải ở Khởi tạo hoặc Trong mùa vụ mới thêm kỳ | P2-TB-05 | GĐ P2-Q28 |
| DBSL-BR-09 | Tài khoản gắn một nông hộ chỉ thấy và chỉ nhập số dự báo **của hộ đó**, trong kỳ của mùa vụ có vườn của hộ. Cùng luật với NH-BR-12 của menu Nông hộ | Như bản ghi không tồn tại | Người dùng 28/11/2026 |

## 5. Quyền

Tên quyền ở nguồn (đọc từ giao diện VNPT Green 27/11/2026): Xem Danh sách, Xem chi tiết, Thêm mới, Cập nhật, **Cập nhật trạng thái**, **Đóng kỳ dự báo**, Nhắc nhở nông hộ cập nhật, Xem lịch sử thao tác — **không có Xóa**. Mẫu `nong-nghiep.yield-forecasts.<thao-tác>`.

| Hành động | Permission (đề xuất) |
| --- | --- |
| Vào màn, xem, xem chi tiết | `read` |
| Thêm kỳ (Lưu, Lưu và thêm mới) | `create` |
| Sửa kỳ | `update` |
| Nhập sản lượng dự báo (nông hộ nhập số của mình; người nhóm nhập thay) | `report` |
| Đóng kỳ ("Đóng kỳ dự báo") | `close` |
| Xem lịch sử thao tác | dùng nhật ký hoạt động của Core |
| Nhắc nhở nông hộ cập nhật | chưa làm bản đầu (GĐ P2-Q34) |
| Xoá | không có (nguồn không có) |

## 6. Dữ liệu

| Thực thể | Trường | Bắt buộc | Ràng buộc |
| --- | --- | --- | --- |
| Kỳ dự báo | Mùa vụ | Có | Khởi tạo / Trong mùa vụ |
| | Loại kỳ | Có | Tháng, Tuần, Quý, Tự chọn |
| | Ngày bắt đầu, Ngày kết thúc | Có | GĐ P2-Q28 |
| | Tên đợt dự báo | Hệ thống | Tự sinh GĐ P2-Q28 |
| | Dự báo sản lượng của kỳ + đơn vị | Tính | Tổng các dòng nông hộ; ≥ 0 GĐ P2-Q29 |
| Số dự báo của nông hộ | Kỳ, Nông hộ, Sản lượng (≥ 0) | Có | Một dòng cho mỗi (kỳ, nông hộ); ghi đè |
| | Trạng thái | Hệ thống | Tính theo ngày GĐ P2-Q30 |

Các giá trị Loài, Giống, Sản phẩm chính, Quy trình, Tiêu chuẩn, Sản lượng dự kiến **không lưu ở kỳ**, đọc từ mùa vụ, đổi theo mùa vụ (không chụp lại lúc tạo — GĐ P2-Q50).

## 7. Thông báo cho người dùng

| # | Tình huống | Người dùng cần hiểu điều gì |
| --- | --- | --- |
| DBSL-TB-01 | Kỳ chồng kỳ có sẵn | Chồng lên kỳ nào |
| DBSL-TB-02 | Kỳ vượt khoảng mùa vụ | Khoảng ngày hợp lệ của mùa vụ |

## 8. Giả định đã áp và câu hỏi còn mở

| Mã giả định | Việc nó quyết định |
| --- | --- |
| P2-Q28 | Loại kỳ, ràng buộc ngày, tên kỳ, mùa vụ nào được thêm → DBSL-US-01 |
| P2-Q29 | Ai nhập sản lượng dự báo, mức nào, đơn vị, các thẻ tổng → DBSL-US-02 |
| P2-Q30 | Trạng thái kỳ, sửa/xoá, liên Pha 3 → DBSL-US-04 |
| P2-Q09 | Sản lượng dự kiến của mùa vụ |
| P2-Q34 | Nhắc nhở nông hộ cập nhật có làm không |
| P2-Q42 | Hộ Ngừng hoạt động vẫn nhập dự báo → DBSL-AC-02.12 |
| P2-Q48 | Thẻ nhiều đơn vị → DBSL-AC-03.10 |
| P2-Q50 | Đóng kỳ, sáu ô từ mùa vụ, nhập từng hộ → DBSL-AC-02.11, DBSL-BR |
| P2-Q55 | Không cột STT |
