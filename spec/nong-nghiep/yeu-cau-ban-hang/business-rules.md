---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Phiếu yêu cầu bán hàng — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `YCBH-`. Module `nong-nghiep` (Manager Green, nhánh `projects/manager-green/dev`), Pha 4 (thu mua và thu hoạch). Luật kho dùng chung: [`../_chung-kho/business-rules.md`](../_chung-kho/business-rules.md). Nhãn `⏳ P?-Qnn` là **giả định đã chọn** theo quyết định người dùng 28/11/2026 (mọi câu còn mở lấy đề xuất mặc định đơn giản nhất): không chặn thi công, xem lại khi thử tay; câu hỏi gốc và phương án khác ở [`../_chung-kho/gia-dinh-pha-3-5.md`](../_chung-kho/gia-dinh-pha-3-5.md). Nhãn **(đọc từ giao diện)** là điều quan sát trực tiếp ở hệ thống nguồn ngày 27/11/2026.

| | |
| --- | --- |
| **Nguồn thấy** | Danh sách `Danh sách phiếu yêu cầu bán hàng`: nguồn **không có nút Thêm mới** ở tài khoản quản trị; cột Tên phiếu yêu cầu, Mã phiếu yêu cầu, Sản phẩm, Nhóm SX, Mùa vụ, Nông hộ, Vườn ao chuồng, Ngày gửi phiếu yêu cầu, Trạng thái (`Chờ tiếp nhận` / `Đã xác nhận` / `Đã từ chối`), Thao tác; lọc Mùa vụ, Trạng thái, Ngày gửi; tìm theo mã/tên phiếu, sản phẩm, nhóm SX, nông hộ, tên vườn |
| **Quyết định 28/11/2026 (người dùng)** | **Nông hộ tự đăng nhập trên web**: tài khoản loại "Nông hộ" **tạo** phiếu yêu cầu bán hàng, **xem trạng thái phiếu của mình** và **thấy phiếu thu mua của mình** (`../phieu-thu-mua/`). Bản đầu **chỉ Trồng trọt**: đơn vị canh tác là **vườn** (cột nguồn "Vườn ao chuồng" chỉ dùng phần vườn) |
| **Không thấy** | Chi tiết phiếu; nút xác nhận/từ chối; số lượng hay giá nông hộ đề xuất |
| **Trạng thái** | Đã chốt hướng 28/11/2026; mục `⏳` là giả định |

## 1. Bối cảnh và phạm vi

Nông hộ báo muốn bán sản phẩm từ một vườn trong mùa vụ; đơn vị tiếp nhận rồi xác nhận hoặc từ chối.

**Có:** nông hộ lập phiếu, xem trạng thái phiếu của mình; cán bộ xem, lọc, xác nhận, từ chối.

**KHÔNG:** thông báo ngoài ứng dụng (thông báo chỉ trong ứng dụng, pha thông báo) · lập phiếu thu mua (`../phieu-thu-mua/`; xác nhận không tự tạo phiếu) · giá, thanh toán · ao, chuồng (ngoài Trồng trọt).

## 2. Từ vựng

| Thuật ngữ | Nghĩa |
| --- | --- |
| Phiếu yêu cầu bán hàng | Đề nghị bán của nông hộ, gắn một vườn và một mùa vụ |
| Tài khoản nông hộ | Tài khoản loại "Nông hộ", gắn đúng một nông hộ ⏳ P4-Q17 |
| Chờ tiếp nhận / Đã xác nhận / Đã từ chối | Ba trạng thái của nguồn |

## 3. User Story

### YCBH-US-01 — Nông hộ lập phiếu yêu cầu bán hàng

> Là nông hộ, tôi muốn báo đơn vị biết tôi sắp có sản phẩm để bán từ vườn nào trong mùa vụ nào, để được lên lịch thu mua. ⏳ P4-Q17

Trường phiếu (giả định đơn giản nhất ⏳ P4-Q17): mùa vụ*, vườn*, sản phẩm* (sản phẩm chính của mùa vụ), số lượng dự kiến*, ngày dự kiến thu hoạch, ghi chú; tên và mã phiếu hệ thống tự sinh.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| YCBH-AC-01.1 ⏳ P4-Q17 | Tài khoản Nông hộ H1 có `create` của tài nguyên | Mở màn | Có nút Thêm mới; ô Nông hộ tự điền H1, không đổi |
| YCBH-AC-01.2 | Form Thêm | Mở ô Vườn | Chỉ vườn **của H1** |
| YCBH-AC-01.3 | Chọn mùa vụ M1 | Mở ô Sản phẩm | Hiện sản phẩm của M1; nhóm sản xuất tự điền từ mùa vụ |
| YCBH-AC-01.4 | Điền đủ, số lượng dự kiến 200 | Gửi | Phiếu `Chờ tiếp nhận`; ngày gửi = hôm nay |
| YCBH-AC-01.5 | Thiếu vườn, mùa vụ hoặc số lượng | Gửi | Từ chối, đúng ô |
| YCBH-AC-01.6 | Số lượng 0, âm hoặc chữ | Gửi | Từ chối, đúng ô |
| YCBH-AC-01.7 ⏳ P4-Q17 | Vườn V1 của H1 không thuộc mùa vụ M1 | Chọn M1 và V1 | Từ chối YCBH-TB-03 |
| YCBH-AC-01.8 | H1 đã có phiếu `Chờ tiếp nhận` cho cùng (mùa vụ, vườn) | Gửi phiếu thứ hai | **Giả định:** được (không chặn trùng) |
| YCBH-AC-01.9 ⏳ P4-Q17 | Nông hộ H1 | Mở danh sách | Chỉ thấy phiếu của H1 |
| YCBH-AC-01.10 | Phiếu H2 | H1 mở địa chỉ chi tiết phiếu H2 | Như bản ghi không tồn tại (KHO-BR-15) |
| YCBH-AC-01.11 ⏳ P4-Q19 | Phiếu `Chờ tiếp nhận` của H1 | H1 mở | Chỉ xem, không sửa, không xoá |
| YCBH-AC-01.12 | Tài khoản **không liên kết** nông hộ (nhân viên) có `create` | Mở form Thêm | Ô Nông hộ chọn được mọi nông hộ của đơn vị; vườn lọc theo nông hộ chọn |

### YCBH-US-02 — Cán bộ xem và lọc yêu cầu bán hàng

> Là cán bộ thu mua, tôi muốn xem các yêu cầu bán của nông hộ, để biết sản lượng sắp có và lên lịch thu mua.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| YCBH-AC-02.1 | Có phiếu `Chờ tiếp nhận` và `Đã xác nhận` | Lọc `Chờ tiếp nhận` | Chỉ phiếu chờ |
| YCBH-AC-02.2 | Gõ tên vườn | Tìm | Phiếu của vườn khớp |
| YCBH-AC-02.3 | Lọc Ngày gửi từ–đến | Tìm | Phiếu gửi trong khoảng |
| YCBH-AC-02.4 | Không khớp | Tìm | CH-TB-10 |
| YCBH-AC-02.5 | Cán bộ không là nông hộ | Mở màn | Thấy phiếu của mọi nông hộ trong đơn vị |

### YCBH-US-03 — Xác nhận hoặc từ chối

> Là cán bộ thu mua, tôi muốn xác nhận hoặc từ chối yêu cầu bán, để nông hộ biết đơn vị có mua không. ⏳ P4-Q18, P4-Q19

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| YCBH-AC-03.1 ⏳ P4-Q18 | Phiếu `Chờ tiếp nhận`; tài khoản có `confirm` | Mở phiếu | Có nút Xác nhận, Từ chối |
| YCBH-AC-03.2 ⏳ P4-Q18 | Tài khoản không có `confirm` (kể cả Nông hộ) | Mở | Không có hai nút |
| YCBH-AC-03.3 ⏳ P4-Q18 | Xác nhận | Đồng ý | `Đã xác nhận`; **không** tự tạo phiếu thu mua (cán bộ tự lập và chọn nông hộ) |
| YCBH-AC-03.4 ⏳ P4-Q19 | Từ chối không lý do | Xác nhận | Từ chối YCBH-TB-01 |
| YCBH-AC-03.5 ⏳ P4-Q19 | Từ chối có lý do | Xác nhận | `Đã từ chối`; lý do hiện ở chi tiết; nông hộ thấy lý do |
| YCBH-AC-03.6 | Phiếu đã xác nhận/từ chối | Mở | Không còn nút Xác nhận/Từ chối |
| YCBH-AC-03.7 | Hai người cùng xử lý | — | Người sau thấy YCBH-TB-02 |
| YCBH-AC-03.8 ⏳ P4-Q19 | Phiếu `Đã từ chối` | Nông hộ muốn gửi lại | Gửi **phiếu mới**; phiếu cũ không mở lại |

## 4. Business Rule

| # | Luật | Vi phạm | Căn cứ |
| --- | --- | --- | --- |
| YCBH-BR-01 | Ba trạng thái như nguồn; đã xử lý thì **không đổi lại** ⏳ P4-Q19 | YCBH-TB-02 | Nguồn + giả định |
| YCBH-BR-02 ⏳ P4-Q18 | Xác nhận cần quyền riêng; Nông hộ **không** có | nút ẩn | Giả định |
| YCBH-BR-03 ⏳ P4-Q18 | Xác nhận **không** ràng buộc phiếu thu mua | — | Giả định |
| YCBH-BR-04 ⏳ P4-Q17 | Phiếu yêu cầu bán hàng là bản ghi **cấp nông hộ**: tài khoản liên kết chỉ tạo và xem phiếu của hộ đó; vườn chọn được là vườn của hộ; tài khoản không liên kết thấy theo vai trò | KHO-BR-15 | Quyết định 28/11; phạm vi dữ liệu là giả định đơn giản nhất |
| YCBH-BR-06 ⏳ P4-Q17 | Nông hộ **chưa có mùa vụ đang chạy** thì không gửi được (mùa vụ bắt buộc, không gửi "tự do"); lý do từ chối tối đa 500 ký tự; **không** có nút "Tạo phiếu thu mua từ yêu cầu" ở bản đầu (xác nhận không tự tạo, YCBH-BR-03) | YCBH-TB-03 | Giả định đơn giản nhất 28/11/2026 |
| YCBH-BR-05 | Số lượng dự kiến > 0 | CH-TB-04 kiểu | BA đề nghị |

## 5. Quyền (đề xuất)

| Hành động | Khoá |
| --- | --- |
| Xem (cán bộ: mọi phiếu; nông hộ: phiếu của mình) | `nong-nghiep.sale-requests.read` |
| Lập phiếu (nông hộ) | `nong-nghiep.sale-requests.create` |
| Xác nhận / từ chối | `nong-nghiep.sale-requests.confirm` |

## 6. Dữ liệu

| Thực thể | Trường | Ghi chú |
| --- | --- | --- |
| Phiếu yêu cầu bán hàng | mã, tên, sản phẩm, nhóm SX, mùa vụ, nông hộ, vườn, số lượng dự kiến, ngày dự kiến thu hoạch, ngày gửi, ghi chú, trạng thái, người xử lý, ngày xử lý, lý do từ chối | số lượng, ngày dự kiến: giả định ⏳ P4-Q17 |

## 7. Thông báo

| # | Tình huống | Hiểu |
| --- | --- | --- |
| YCBH-TB-01 | Từ chối thiếu lý do | Phải ghi lý do |
| YCBH-TB-02 | Phiếu đã xử lý | Nêu trạng thái, người xử lý |
| YCBH-TB-03 | Vườn không thuộc mùa vụ | Chọn vườn thuộc mùa vụ đã chọn |
| YCBH-TB-04 | Nông hộ không hợp lệ | Chọn nông hộ của đơn vị |

## 8. Giả định đang dùng và câu hỏi còn mở

P4-Q17 (nông hộ tự lập: **đã chốt**; trường phiếu và phạm vi dữ liệu là giả định), P4-Q18, P4-Q19.
