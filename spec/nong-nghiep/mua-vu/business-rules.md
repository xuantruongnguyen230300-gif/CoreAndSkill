---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Menu Quản lý mùa vụ — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố `MV-`. Tổng quan, luồng, vai trò, ERD, luật chung `P2-`, quyết định đã chốt và bảng giả định: README của feature `nong-nghiep`, mục *Pha 2* (BA gộp ở bước cuối). Nhãn `GĐ P2-Qnn` = **giả định**: đề xuất mặc định đơn giản nhất, người dùng chưa xem lại (nội dung ở bảng giả định của README). **Đây là menu trung tâm của pha: kế hoạch, công việc, nhật ký, dự báo đều bám vào mùa vụ; các giả định ở mục 8 (Khởi chạy, gắn nông hộ/vườn, vòng đời) quyết định cả pha — người dùng nên xem lại khi thử tay.**

| | |
| --- | --- |
| **Phân loại** | Module `nong-nghiep` (Pha 2) |
| **Ngày** | 2026-11-27, chốt thêm 2026-11-28 |
| **Trạng thái** | Nháp nhập vào `spec/` 28/11/2026; chưa thi công. Câu chưa có đáp án đã lấy đề xuất mặc định (nhãn `GĐ P2-Qnn`), không chặn thi công; mục 8 liệt kê |

## 1. Bối cảnh và phạm vi

Mùa vụ là **một vụ canh tác của một nhóm sản xuất**: trồng loài nào, theo quy trình nào, từ ngày nào, những nông hộ/vườn nào tham gia. Khi **Khởi chạy**, mùa vụ chuyển sang chạy thật và ra việc cho từng vườn.

**Có:** danh sách + thẻ tổng + tìm + lọc; thêm; lưu (Khởi tạo); **Khởi chạy mùa vụ**; sửa; huỷ; hoàn thành; gắn nông hộ + vườn; xoá.

**KHÔNG:** thu hoạch và thu mua (Pha 3–4) · chọn tay công việc ngoài quy trình (menu Công việc) · bản đồ vùng trồng (loại khỏi dự án) · mùa vụ chăn nuôi/thuỷ sản (GĐ P2-Q03).

## 2. Từ vựng

| Thuật ngữ | Nghĩa |
| --- | --- |
| Mùa vụ | Một vụ canh tác của một nhóm sản xuất |
| Loại thời vụ | Chính vụ / Trái vụ (nguồn) |
| Khởi chạy | Bước đưa mùa vụ từ Khởi tạo sang Trong mùa vụ (GĐ P2-Q05) |
| Ngày cuối cùng được phép khởi chạy | Hạn chót bấm Khởi chạy (GĐ P2-Q10) |
| Thời gian thu hoạch dự kiến | Khoảng ngày dự kiến thu hoạch (từ → đến) |
| Nhóm sản xuất, Nông hộ, Vườn | Thực thể Pha 1; ở nguồn gọi chung "vườn" |

Trạng thái (nguồn): **Khởi tạo · Trong mùa vụ · Hoàn thành · Đã huỷ**.

## 3. User Story

### MV-US-01 — Tạo mùa vụ

> Là quản lý nhóm sản xuất, tôi muốn mở một mùa vụ mới chọn quy trình áp dụng, để chuẩn bị vụ canh tác mà chưa bắt đầu ra việc.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| MV-AC-01.1 (GĐ P2-Q35) | Form Thêm mới | Mở | Bốn khối. THÔNG TIN CHUNG: Nhóm sản xuất\*, Tên mùa vụ\* (≤ 200), Lĩnh vực\*, Loài cây trồng\*, Giống cây trồng, Khu vực, Loại thời vụ, Sản phẩm nông nghiệp chính. QUY TRÌNH & TIÊU CHUẨN: Quy trình sản xuất áp dụng\*, Tiêu chuẩn sản xuất\*, Quy định xử lý bệnh hại, dịch hại. THỜI GIAN MÙA VỤ: Ngày bắt đầu\*, Ngày kết thúc dự kiến\*, Thời gian thu hoạch dự kiến\* (từ–đến), Ngày cuối cùng được phép khởi chạy\*, Ghi chú (≤ 1000). **NÔNG HỘ VÀ VƯỜN**: chọn vườn (MV-US-02). Ba nút: Hủy · Khởi chạy mùa vụ · Lưu |
| MV-AC-01.2 (GĐ P2-Q47) | Mùa vụ thuộc nhóm đã chọn | Mở form | Lĩnh vực, Loài cây trồng **chỉ đọc**, lấy từ nhóm (MV-BR-06); Sản phẩm chính điền sẵn theo nhóm nhưng **sửa được** |
| MV-AC-01.3 | Bỏ trống một ô `*` | Bấm Lưu | Không lưu; P2-TB-02 nêu ô thiếu |
| MV-AC-01.4 | Điền đủ ô `*` | Bấm Lưu | P2-TB-01; mùa vụ ở trạng thái **Khởi tạo** (chưa ra việc) |
| MV-AC-01.5 | Loại thời vụ | Mở ô chọn | Có hai giá trị: Chính vụ, Trái vụ |
| MV-AC-01.6 (GĐ P2-Q08) | Chọn quy trình P (tiêu chuẩn VietGAP) | Xem ô Tiêu chuẩn sản xuất | Hiện VietGAP (lấy từ P), ô không gõ tay được (nguồn: ô xám) |
| MV-AC-01.7 (GĐ P2-Q08) | Chọn Loài = Tía tô | Mở ô Quy trình | Chỉ có quy trình **Hoạt động** của loài Tía tô |
| MV-AC-01.8 (GĐ P2-Q10) | Ngày kết thúc dự kiến sớm hơn ngày bắt đầu | Lưu | Không lưu; báo ô sai |
| MV-AC-01.9 (GĐ P2-Q10) | Thời gian thu hoạch dự kiến nằm ngoài [ngày bắt đầu, ngày kết thúc dự kiến] | Lưu | Không lưu; nêu rõ khoảng hợp lệ |
| MV-AC-01.10 (GĐ P2-Q31) | Nhóm đã có mùa vụ cùng tên | Lưu | Không lưu; báo trùng tên trong nhóm |
| MV-AC-01.11 | Đã nhập dở | Bấm Hủy | Về danh sách; không có mùa vụ mới |

**Ca biên:** tên có dấu · ngày bắt đầu = ngày kết thúc (GĐ P2-Q10) · nhóm không có nông hộ nào (GĐ P2-Q06) · quy trình bị Dừng hoạt động sau khi đã chọn nhưng chưa lưu.

### MV-US-02 — Gắn nông hộ và vườn vào mùa vụ

> Là quản lý nhóm sản xuất, tôi muốn chọn nông hộ và vườn nào tham gia mùa vụ, để công việc chỉ ra cho đúng các vườn đó.

Form nguồn **không** có ô nào cho việc này; nguồn có quyền riêng **"Gán mùa vụ cho nông hộ"** và "Cập nhật thông tin mùa vụ của nông hộ" (đọc từ giao diện VNPT Green 27/11/2026). **Bản mới (GĐ P2-Q35, đơn giản nhất, một chỗ):** form Thêm và Sửa (mùa vụ Khởi tạo) có khối **Nông hộ và vườn** để chọn vườn ngay; **vẫn có** thao tác gán riêng ở chi tiết mùa vụ (quyền `assign`) cho mùa vụ Khởi tạo. Mức chọn là **vườn**; đổi sau khởi chạy: GĐ P2-Q06.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| MV-AC-02.1 (GĐ P2-Q06) | Mùa vụ Khởi tạo của nhóm có 5 nông hộ | Mở "Nông hộ & vườn" của mùa vụ | Liệt kê nông hộ của nhóm, mỗi hộ kèm các vườn và diện tích; chọn được từng vườn |
| MV-AC-02.2 (GĐ P2-Q06) | Chọn 3 vườn, tổng 2,5 ha | Lưu | Số nông hộ = số hộ có ≥1 vườn được chọn; Diện tích = 2,5 ha; hiện ở danh sách |
| MV-AC-02.3 (GĐ P2-Q06) | Vườn V đang thuộc mùa vụ Khác chạy trùng thời gian | Chọn V | Không chọn được; nêu mùa vụ đang giữ V |
| MV-AC-02.4 (GĐ P2-Q06) | Mùa vụ Khởi tạo, chưa chọn vườn nào | Bấm Khởi chạy | Không khởi chạy; nêu "chưa có vườn nào" |
| MV-AC-02.5 (GĐ P2-Q06) | Mùa vụ Trong mùa vụ | Thêm hoặc bớt vườn | Theo P2-Q06 (đề xuất: không đổi sau khởi chạy) |
| MV-AC-02.6 | Vườn của một nông hộ bị Pha 1 ngừng hoạt động | Mở danh sách chọn vườn | Vườn đó không chọn được cho mùa vụ mới (theo trạng thái ở Pha 1) |
| MV-AC-02.7 (GĐ P2-Q35) | Form Thêm mới, khối Nông hộ và vườn | Chọn 2 vườn của hai nông hộ rồi Lưu | Mùa vụ Khởi tạo có đúng 2 vườn; Số nông hộ = 2 |
| MV-AC-02.8 (GĐ P2-Q35) | Form Thêm mới, **chưa chọn vườn nào** | Bấm Lưu | Lưu được (mùa vụ Khởi tạo chưa có vườn) |
| MV-AC-02.9 (GĐ P2-Q35) | Mùa vụ Khởi tạo đã lưu | Mở chi tiết, bấm gán nông hộ/vườn (quyền `assign`) | Chọn thêm hoặc bớt vườn được; lưu xong khối Nông hộ và vườn ở form Sửa hiện đúng danh sách đó |

### MV-US-03 — Khởi chạy mùa vụ

> Là quản lý nhóm sản xuất, tôi muốn khởi chạy mùa vụ khi mọi thứ sẵn sàng, để công việc theo quy trình được giao cho từng vườn.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| MV-AC-03.1 (GĐ P2-Q05) | Mùa vụ Khởi tạo, đủ dữ liệu, còn trong hạn khởi chạy | Bấm Khởi chạy mùa vụ, xác nhận | Trạng thái thành **Trong mùa vụ**; sinh công việc theo quy trình cho từng vườn (GĐ P2-Q11), kế hoạch sản xuất và kế hoạch chi phí (GĐ P2-Q22, Q23) |
| MV-AC-03.2 (GĐ P2-Q05, Q35) | Ở form Thêm mới, đủ dữ liệu **và đã chọn ≥ 1 vườn ở khối Nông hộ và vườn** | Bấm "Khởi chạy mùa vụ" ngay | Lưu mùa vụ rồi khởi chạy liền một thao tác; nếu bước nào lỗi thì không ghi gì |
| MV-AC-03.3 (GĐ P2-Q05) | Quá "Ngày cuối cùng được phép khởi chạy" | Bấm Khởi chạy | Không khởi chạy; nêu ngày hạn; người dùng sửa hạn ở Sửa mùa vụ (đề xuất) |
| MV-AC-03.4 (GĐ P2-Q05) | Quy trình của mùa vụ đã bị Dừng hoạt động sau khi lưu | Khởi chạy | Vẫn khởi chạy với phiên bản đã chọn (đề xuất) |
| MV-AC-03.5 | Mùa vụ Trong mùa vụ, Hoàn thành hoặc Đã huỷ | Tìm nút Khởi chạy | Không có (hoặc bị vô hiệu) |
| MV-AC-03.6 | Hai người cùng bấm Khởi chạy một mùa vụ | Người thứ hai bấm | Báo P2-TB-04; công việc **không** sinh hai lần |
| MV-AC-03.7 | Mất kết nối giữa lúc khởi chạy | Tải lại | Mùa vụ hoặc ở Khởi tạo không có công việc nào, hoặc Trong mùa vụ có đủ — không có trạng thái nửa vời |
| MV-AC-03.8 (GĐ P2-Q35) | Ở form Thêm mới, **chưa chọn vườn nào** | Bấm "Khởi chạy mùa vụ" | Không khởi chạy, không lưu; nêu "Mùa vụ chưa có vườn nào" (MV-TB-02) |

### MV-US-04 — Vòng đời: hoàn thành, huỷ

> Là quản lý nhóm sản xuất, tôi muốn đóng mùa vụ khi xong hoặc huỷ khi bỏ, để dữ liệu phản ánh đúng hiện trạng.

Mọi AC dưới đây GĐ P2-Q04; viết theo đề xuất mặc định.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| MV-AC-04.1 (GĐ P2-Q04) | Mùa vụ Trong mùa vụ | Bấm Hoàn thành | Thành **Hoàn thành**; không sinh thêm công việc; không quay lại |
| MV-AC-04.2 (GĐ P2-Q04) | Mùa vụ Khởi tạo hoặc Trong mùa vụ | Bấm Huỷ mùa vụ, nhập lý do | Thành **Đã huỷ**; không quay lại |
| MV-AC-04.3 (GĐ P2-Q04) | Mùa vụ Hoàn thành hoặc Đã huỷ | Tìm nút Hoàn thành, Huỷ | Không có |
| MV-AC-04.4 (GĐ P2-Q04) | Mùa vụ còn công việc **Bắt buộc** chưa Hoàn thành | Bấm Hoàn thành | Không hoàn thành; nêu số công việc bắt buộc còn lại (đề xuất, cần xác nhận cùng P2-Q13) |
| MV-AC-04.5 (GĐ P2-Q04) | Mùa vụ bị Đã huỷ, có công việc chưa xong | Xem công việc | Công việc còn lại **không** còn thực hiện được; giữ để xem |
| MV-AC-04.6 | Tài khoản không có quyền "Chuyển trạng thái mùa vụ" | Mở mùa vụ | Không thấy nút Hoàn thành, Huỷ |
| MV-AC-04.7 (GĐ P2-Q44) | Hộp Huỷ mùa vụ | Bỏ trống lý do, hoặc gõ quá 500 ký tự | Không huỷ khi trống; lý do tối đa **500** ký tự, ký tự thứ 501 không nhập được |
| MV-AC-04.8 (GĐ P2-Q49) | Mùa vụ Trong mùa vụ, còn việc **không** bắt buộc chưa xong, không còn việc bắt buộc nào chưa xong | Bấm Hoàn thành | Hoàn thành được; các việc còn lại **không thực hiện được nữa** (giữ để xem); không có cảnh báo riêng |

### MV-US-05 — Sửa và xoá mùa vụ

> Là quản lý nhóm sản xuất, tôi muốn sửa hoặc bỏ mùa vụ nhập sai, đồng thời không phá dữ liệu mùa vụ đang chạy.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| MV-AC-05.1 (GĐ P2-Q07) | Mùa vụ Khởi tạo | Sửa mọi ô | Lưu được |
| MV-AC-05.2 (GĐ P2-Q07) | Mùa vụ Trong mùa vụ | Mở Sửa | Chỉ sửa được: Ngày kết thúc dự kiến, Thời gian thu hoạch dự kiến, Ghi chú; ô còn lại chỉ đọc |
| MV-AC-05.3 (GĐ P2-Q07) | Mùa vụ Hoàn thành hoặc Đã huỷ | Mở | Chỉ xem |
| MV-AC-05.4 (GĐ P2-Q07) | Mùa vụ Khởi tạo, chưa có dữ liệu liên quan | Xoá | Biến khỏi danh sách (xoá mềm) |
| MV-AC-05.5 (GĐ P2-Q07) | Mùa vụ Trong mùa vụ hoặc có công việc/nhật ký/kỳ dự báo | Xoá | Không xoá; P2-TB-03 gợi ý dùng Huỷ |

### MV-US-06 — Xem, tìm, lọc danh sách

> Là người dùng có quyền xem, tôi muốn thấy các mùa vụ cùng tổng quan, để theo dõi tình hình.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| MV-AC-06.1 | Danh sách | Mở | Bốn thẻ tổng: Tổng mùa vụ, Tổng nông hộ, Tổng diện tích, Tổng sản lượng dự kiến (hiện "-" khi chưa có) |
| MV-AC-06.2 | Danh sách | Mở | Cột (không có cột STT — GĐ P2-Q55): Tên nhóm sản xuất, Tên mùa vụ, Loài cây trồng, Quy trình sản xuất, Ngày bắt đầu, Ngày kết thúc dự kiến, Số nông hộ, Diện tích, Sản lượng dự kiến, Trạng thái, Thao tác |
| MV-AC-06.3 | Bộ lọc | Dùng | Tìm theo tên mùa vụ; khoảng Từ ngày – Đến ngày; Trạng thái (Khởi tạo, Trong mùa vụ, Hoàn thành, Đã huỷ) |
| MV-AC-06.4 (GĐ P2-Q09) | Mùa vụ có sản lượng dự kiến | Xem cột Sản lượng dự kiến và thẻ tổng | Giá trị theo công thức P2-Q09; thẻ tổng = tổng các dòng đang lọc |
| MV-AC-06.5 (GĐ P2-Q02) | Người dùng thuộc đơn vị có nhiều nhóm | Mở danh sách | Thấy mùa vụ của những nhóm theo P2-Q02 (đề xuất: mọi nhóm trong đơn vị, lọc được theo nhóm) |
| MV-AC-06.6 | Lọc ra rỗng | Xem | "Không có dữ liệu" |
| MV-AC-06.7 (GĐ P2-Q01) | Tài khoản nông hộ A có vườn trong mùa vụ M1, không có vườn trong M2 | Mở danh sách | Chỉ thấy M1; Số nông hộ = 1, Diện tích = diện tích vườn của A trong M1 (số của hộ khác không lộ) |
| MV-AC-06.8 (GĐ P2-Q01) | Tài khoản nông hộ | Tìm nút Thêm mới, Sửa, Khởi chạy, Hoàn thành, Huỷ | Không có (vai trò gợi ý chỉ `read`) |
| MV-AC-06.9 (GĐ P2-Q01) | Tài khoản nông hộ A | Gõ địa chỉ chi tiết của M2 (không có vườn của A) | Như bản ghi không tồn tại |
| MV-AC-06.10 (GĐ P2-Q46) | Mùa vụ M từ 01/03 đến 30/06 | Lọc Từ 01/06 Đến 31/08 | M hiện ra: khoảng [bắt đầu, kết thúc dự kiến] của mùa vụ **giao** khoảng lọc |
| MV-AC-06.11 (GĐ P2-Q48) | Các dòng khớp bộ lọc có sản lượng dự kiến ở hai đơn vị tính khác nhau | Xem thẻ Tổng sản lượng dự kiến | Thẻ hiện "-" kèm "Nhiều đơn vị tính" (không cộng khác đơn vị) |

## 4. Business Rule

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| MV-BR-01 | Bắt buộc: Tên mùa vụ, Lĩnh vực, Loài cây trồng, Quy trình áp dụng, Tiêu chuẩn sản xuất, Ngày bắt đầu, Ngày kết thúc dự kiến, Thời gian thu hoạch dự kiến, Ngày cuối cùng được phép khởi chạy | P2-TB-02 | Nguồn (dấu `*`) |
| MV-BR-02 | Giống, Khu vực, Loại thời vụ, Sản phẩm chính, Quy định dịch bệnh, Ghi chú: **tuỳ chọn** | — | Nguồn (Sản phẩm chính có điền sẵn nhưng không dấu `*` ở form) |
| MV-BR-03 | Loại thời vụ chỉ nhận Chính vụ, Trái vụ | Không chọn giá trị khác | Nguồn |
| MV-BR-04 | Bốn trạng thái: Khởi tạo, Trong mùa vụ, Hoàn thành, Đã huỷ. Chuyển: Khởi tạo → Trong mùa vụ (Khởi chạy); Trong mùa vụ → Hoàn thành; Khởi tạo hoặc Trong mùa vụ → Đã huỷ; Hoàn thành, Đã huỷ là cuối, không quay lại | P2-TB-05 | GĐ P2-Q04 |
| MV-BR-05 | Khởi chạy cần: quy trình đã chọn, ≥ 1 vườn, còn trong hạn khởi chạy; sinh công việc, kế hoạch SX, kế hoạch chi phí **một lần** | P2-TB-05 | GĐ P2-Q05, Q06 |
| MV-BR-06 | Mùa vụ thuộc đúng **một** nhóm sản xuất; loài, lĩnh vực khớp nhóm | — | GĐ P2-Q02 |
| MV-BR-07 | Vườn không thuộc hai mùa vụ đang chạy có thời gian chồng nhau | Không chọn được | GĐ P2-Q06 |
| MV-BR-08 | Quy trình áp dụng: quy trình Hoạt động, cùng loài; phiên bản chốt lúc khởi chạy; Tiêu chuẩn lấy từ quy trình | Không chọn được quy trình khác | GĐ P2-Q08 |
| MV-BR-09 | Ngày bắt đầu ≤ Ngày kết thúc dự kiến; thu hoạch dự kiến nằm trong khoảng đó; Ngày cuối cùng được khởi chạy trong khoảng cho phép | P2-TB-02 | GĐ P2-Q10 |
| MV-BR-10 | Sản lượng dự kiến của mùa vụ là số tự tính, không nhập tay | — | GĐ P2-Q09 |
| MV-BR-11 | Mùa vụ Trong mùa vụ chỉ sửa một số ô; mùa vụ có dữ liệu liên quan chỉ Huỷ, không xoá | P2-TB-03 | GĐ P2-Q07 |
| MV-BR-12 | Tài khoản gắn một nông hộ chỉ thấy mùa vụ **có vườn của hộ đó** và chỉ thấy số liệu (số nông hộ, diện tích) của chính hộ; không thấy mùa vụ khác. Cùng luật với NH-BR-12 của menu Nông hộ | Như bản ghi không tồn tại | Người dùng 28/11/2026; phần số liệu GĐ P2-Q01 |
| MV-BR-13 | Độ dài: Tên mùa vụ ≤ 200; Ghi chú ≤ 1000; lý do Huỷ ≤ 500 ký tự | Không nhập thêm | GĐ P2-Q44 |
| MV-BR-14 | Hệ thống lưu **ngày chuyển trạng thái** (khởi chạy, hoàn thành, huỷ) và **lý do huỷ**, hiện ở lịch sử trạng thái của mùa vụ | — | GĐ P2-Q49 |

## 5. Quyền

Tên quyền ở nguồn (đọc từ giao diện VNPT Green 27/11/2026): Xem Danh sách, Xem chi tiết, Thêm mới, Cập nhật, **Bắt đầu khởi chạy mùa vụ**, **Chuyển trạng thái mùa vụ**, **Cập nhật trạng thái**, **Gán mùa vụ cho nông hộ**, Cập nhật thông tin mùa vụ của nông hộ, Hoàn thành thu hoạch, Tạm dừng / Tiếp tục mùa vụ nông hộ, Nhắc nhở nông hộ hoàn thành mùa vụ, Lịch sử khảo sát (**không có Xóa** — GĐ P2-Q07 vẫn hỏi điều kiện xoá). Mẫu `nong-nghiep.seasons.<thao-tác>`.

| Hành động | Permission (đề xuất) |
| --- | --- |
| Vào màn, xem danh sách, xem chi tiết | `read` |
| Thêm | `create` |
| Sửa | `update` |
| Khởi chạy ("Bắt đầu khởi chạy mùa vụ") | `launch` |
| Hoàn thành, Huỷ ("Chuyển trạng thái mùa vụ") | `transition` |
| Gắn nông hộ + vườn ("Gán mùa vụ cho nông hộ") | `assign` |
| Xoá | `delete` — **nguồn không có quyền Xóa**: chỉ làm nếu người dùng chọn (GĐ P2-Q07) |
| Tạm dừng/tiếp tục theo nông hộ, nhắc nhở, hoàn thành thu hoạch, lịch sử khảo sát | chưa làm bản đầu (GĐ P2-Q34) |

## 6. Dữ liệu

| Thực thể | Trường | Bắt buộc | Ràng buộc |
| --- | --- | --- | --- |
| Mùa vụ | Nhóm sản xuất | Có | GĐ P2-Q02 |
| | Tên mùa vụ | Có | GĐ P2-Q31 |
| | Lĩnh vực, Loài cây trồng | Có | Pha 1 |
| | Giống, Khu vực (một), Loại thời vụ, Sản phẩm chính | Không | Pha 1; Chính vụ/Trái vụ |
| | Quy trình áp dụng (+ phiên bản chốt) | Có | GĐ P2-Q08 |
| | Tiêu chuẩn sản xuất | Có | Theo quy trình |
| | Quy định dịch bệnh | Không | Menu QD |
| | Ngày bắt đầu, Ngày kết thúc dự kiến | Có | GĐ P2-Q10 |
| | Thời gian thu hoạch dự kiến (từ, đến) | Có | GĐ P2-Q10 |
| | Ngày cuối cùng được phép khởi chạy | Có | GĐ P2-Q10 |
| | Ghi chú | Không | |
| | Trạng thái | Hệ thống | GĐ P2-Q04 |
| | Sản lượng dự kiến | Hệ thống | GĐ P2-Q09 |
| Mùa vụ – vườn | Mùa vụ, Nông hộ, Vườn | Có (≥1 dòng để khởi chạy) | GĐ P2-Q06 |

Số nông hộ, Diện tích ở danh sách là giá trị **tính từ dòng Mùa vụ – vườn**, không lưu riêng.

## 7. Thông báo cho người dùng

| # | Tình huống | Người dùng cần hiểu điều gì |
| --- | --- | --- |
| MV-TB-01 | Khởi chạy thành công | Mùa vụ đã chạy; công việc đã được sinh cho bao nhiêu vườn |
| MV-TB-02 | Không khởi chạy vì thiếu điều kiện (chưa có vườn / quá hạn / chưa chọn quy trình) | Thiếu điều kiện nào |
| MV-TB-03 | Vườn đang thuộc mùa vụ khác | Mùa vụ nào đang giữ vườn, tới ngày nào |
| MV-TB-04 | Huỷ mùa vụ | Công việc chưa xong sẽ không thực hiện được nữa; không hoàn tác |
| MV-TB-05 | Hoàn thành bị chặn | Còn bao nhiêu công việc bắt buộc chưa xong |

## 8. Giả định đã áp và câu hỏi còn mở

| Mã giả định | Việc nó quyết định |
| --- | --- |
| P2-Q02 | Nhóm của mùa vụ, phạm vi thấy dữ liệu → toàn menu |
| P2-Q04 | Vòng đời → MV-US-04 |
| P2-Q05 | Khởi chạy làm gì → MV-US-03, mọi menu phía sau |
| P2-Q06 | Gắn nông hộ/vườn, chồng mùa vụ → MV-US-02 |
| P2-Q07 | Sửa/xoá theo trạng thái → MV-US-05 |
| P2-Q08 | Chọn quy trình, phiên bản → MV-US-01 |
| P2-Q09 | Sản lượng dự kiến → MV-US-06 |
| P2-Q10 | Ràng buộc ngày → MV-US-01 |
| P2-Q31 | Trùng tên |
| P2-Q34 | Thao tác phụ (tạm dừng theo nông hộ, nhắc nhở, hoàn thành thu hoạch) có làm không |
| P2-Q03 | Lĩnh vực ngoài Trồng trọt |
| P2-Q35 | Khối Nông hộ và vườn trong form; khởi chạy ngay cần ≥ 1 vườn → MV-US-02, MV-AC-03.2, 03.8 |
| P2-Q44 | Độ dài tên, ghi chú, lý do huỷ → MV-BR-13 |
| P2-Q46, Q47, Q48 | Lọc thời gian giao; Lĩnh vực/Loài chỉ đọc; thẻ nhiều đơn vị → MV-AC-01.2, 06.10, 06.11 |
| P2-Q49, Q54 | Hoàn thành khi còn việc không bắt buộc, lưu ngày chuyển trạng thái; không xoá mùa vụ → MV-AC-04.8, MV-BR-14 |
| P2-Q55 | Không cột STT |
