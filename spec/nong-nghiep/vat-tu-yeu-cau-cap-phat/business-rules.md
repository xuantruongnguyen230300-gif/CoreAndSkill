---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Phiếu yêu cầu cấp phát nguyên vật liệu — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `VTCP-`. Module `nong-nghiep` (Manager Green, nhánh `projects/manager-green/dev`), Pha 3 (kho vật tư). Luật kho dùng chung: [`../_chung-kho/business-rules.md`](../_chung-kho/business-rules.md). Nhãn `⏳ P?-Qnn` là **giả định đã chọn** theo quyết định người dùng 28/11/2026 (mọi câu còn mở lấy đề xuất mặc định đơn giản nhất): không chặn thi công, xem lại khi thử tay; câu hỏi gốc và phương án khác ở [`../_chung-kho/gia-dinh-pha-3-5.md`](../_chung-kho/gia-dinh-pha-3-5.md). Nhãn **(đọc từ giao diện)** là điều quan sát trực tiếp ở hệ thống nguồn ngày 27/11/2026.

| | |
| --- | --- |
| **Nguồn thấy** | Màn `Phiếu yêu cầu cấp phát từ nông hộ`: nguồn **không có nút Thêm mới** ở tài khoản quản trị; cột Số phiếu yêu cầu, Nông hộ, Số lượng NVL, Ngày yêu cầu, Trạng thái (`Chờ phê duyệt` / `Đã phê duyệt` / `Từ chối`), Thao tác; lọc Ngày yêu cầu, Nông hộ, Trạng thái. Nhật ký dịch bệnh (Pha 2) có cột "Trạng thái yêu cầu cấp phát NVL": `Không yêu cầu`, `Chờ phê duyệt`, `Đã phê duyệt`, `Từ chối` |
| **Quyết định 28/11/2026 (người dùng)** | **Nông hộ tự đăng nhập trên web**: tài khoản loại "Nông hộ" **tạo** phiếu yêu cầu cấp phát và **xem trạng thái phiếu của mình**. Cán bộ của đơn vị duyệt |
| **Không thấy** | Chi tiết một phiếu; nút duyệt/từ chối (danh sách nguồn rỗng) — phần duyệt dùng giả định |
| **Trạng thái** | Đã chốt hướng 28/11/2026; mục `⏳` là giả định |

## 1. Bối cảnh và phạm vi

Nông hộ xin vật tư (ví dụ thuốc khi phát hiện bệnh); đơn vị duyệt rồi cấp phát từ kho. Bản đầu **chỉ lĩnh vực Trồng trọt**.

**Có:** nông hộ lập phiếu yêu cầu, xem trạng thái phiếu của mình; cán bộ xem, lọc, phê duyệt, từ chối; liên kết với phiếu xuất.

**KHÔNG:** thông báo ngoài ứng dụng (SMS, Zalo, email) — thông báo chỉ trong ứng dụng và thuộc pha thông báo · nhật ký dịch bệnh (Pha 2; phiếu có thể **gắn** một nhật ký nhưng không bắt buộc) · phiếu xuất (`../vat-tu-phieu-xuat/`) · cấp phát cho nhóm sản xuất (đi bằng phiếu xuất, không qua phiếu yêu cầu).

## 2. Từ vựng

| Thuật ngữ | Nghĩa |
| --- | --- |
| Phiếu yêu cầu cấp phát | Đề nghị của một nông hộ xin NVL; mỗi phiếu có nhiều dòng NVL |
| Tài khoản nông hộ | Tài khoản loại "Nông hộ" (Pha 1), **gắn đúng một nông hộ** ⏳ P3-Q27 |
| Chờ phê duyệt / Đã phê duyệt / Từ chối | Ba trạng thái của nguồn |

## 3. User Story

### VTCP-US-01 — Nông hộ lập phiếu yêu cầu cấp phát

> Là nông hộ, tôi muốn gửi phiếu xin vật tư cho đơn vị, để được cấp thuốc, phân kịp thời vụ. ⏳ P3-Q27

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| VTCP-AC-01.1 ⏳ P3-Q27 | Tài khoản Nông hộ H1 có `create` của tài nguyên | Mở màn | Có nút Thêm mới; ô Nông hộ **tự điền H1, không đổi được** |
| VTCP-AC-01.2 | Form Thêm | Chọn NVL | Chỉ NVL thuộc 4 danh mục trồng trọt (giống cây trồng, thuốc bảo vệ thực vật, phân bón, thiết bị – dụng cụ) đang hoạt động |
| VTCP-AC-01.3 | Thêm hai dòng NVL, số lượng 5 và 2 | Gửi | Phiếu ở `Chờ phê duyệt`; `Số lượng NVL` = 2 (số dòng) ⏳ P3-Q13; ngày yêu cầu = ngày gửi |
| VTCP-AC-01.4 | Phiếu không dòng | Gửi | Từ chối KHO-TB-01 |
| VTCP-AC-01.5 | Số lượng 0, âm hoặc chữ | Gửi | Từ chối, đúng dòng, đúng ô |
| VTCP-AC-01.6 | Hai dòng trùng một NVL | Gửi | Từ chối VTCP-TB-03 (gộp thành một dòng) |
| VTCP-AC-01.7 ⏳ P3-Q27 | Nông hộ H1 | Mở danh sách | Chỉ thấy phiếu của H1; **không** thấy phiếu của nông hộ khác |
| VTCP-AC-01.8 ⏳ P3-Q27 | Phiếu H2 | H1 gõ địa chỉ chi tiết phiếu H2 | Như bản ghi không tồn tại (KHO-BR-15) |
| VTCP-AC-01.9 ⏳ P3-Q30 | Phiếu của H1 `Chờ phê duyệt` | H1 mở | Chỉ xem; **không** sửa, không xoá (giả định đơn giản: muốn đổi thì gửi phiếu mới sau khi bị từ chối) |
| VTCP-AC-01.10 | Phiếu `Đã phê duyệt` hoặc `Từ chối` | H1 mở | Thấy trạng thái, và lý do nếu từ chối |
| VTCP-AC-01.11 | Tài khoản **không liên kết** nông hộ (nhân viên) có `create` | Mở form Thêm | Ô Nông hộ **chọn được** mọi nông hộ của đơn vị (nhập hộ); tài khoản liên kết thì ô tự điền |
| VTCP-AC-01.12 | Bấm `Hủy` khi đã nhập dở | — | Hỏi bỏ thay đổi (CH-TB-08) |

### VTCP-US-02 — Cán bộ xem và lọc yêu cầu cấp phát

> Là cán bộ kho, tôi muốn xem các phiếu của mọi nông hộ và lọc theo trạng thái, để biết phải duyệt gì.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| VTCP-AC-02.1 | Phiếu của H1 `Chờ phê duyệt`, của H2 `Đã phê duyệt` | Cán bộ có `read` lọc `Chờ phê duyệt` | Chỉ phiếu H1 |
| VTCP-AC-02.2 | Lọc Nông hộ = H2 | Tìm | Chỉ phiếu H2 |
| VTCP-AC-02.3 | Lọc Ngày yêu cầu từ–đến | Tìm | Phiếu có ngày yêu cầu trong khoảng |
| VTCP-AC-02.4 | Không khớp | Tìm | CH-TB-10 |
| VTCP-AC-02.5 | Cán bộ **không** là nông hộ | Mở màn | Thấy phiếu của mọi nông hộ trong đơn vị |

### VTCP-US-03 — Phê duyệt hoặc từ chối

> Là người có thẩm quyền, tôi muốn phê duyệt hoặc từ chối yêu cầu, để chỉ cấp phát vật tư khi hợp lý. ⏳ P3-Q28, P3-Q29, P3-Q30

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| VTCP-AC-03.1 ⏳ P3-Q28 | Phiếu `Chờ phê duyệt`; tài khoản có quyền `approve` | Mở phiếu | Có nút Phê duyệt và Từ chối |
| VTCP-AC-03.2 ⏳ P3-Q28 | Tài khoản không có `approve` (kể cả tài khoản Nông hộ) | Mở phiếu | **Không** có hai nút |
| VTCP-AC-03.3 ⏳ P3-Q29 | Phê duyệt phiếu | Xác nhận | `Đã phê duyệt`; hệ thống tạo phiếu xuất `Xuất cấp phát cho Nông hộ` ở `Khởi tạo`, **nông hộ nhận và các NVL điền sẵn từ phiếu yêu cầu** |
| VTCP-AC-03.3a ⏳ P3-Q29 | Phiếu xuất sinh ra còn `Khởi tạo` | Thủ kho mở | Chọn được **kho xuất, lô, số lượng** của từng dòng; **không** đổi được nông hộ nhận, **không** thêm/bớt/đổi NVL (ngoại lệ có tên của KHO-BR-11) |
| VTCP-AC-03.3b ⏳ P3-Q29 | Thủ kho đã chọn kho, lô, số lượng | Ghi sổ | Phiếu xuất `Đã ghi sổ`, trừ tồn; **khoá hẳn** (không sửa, không xoá); phiếu yêu cầu giữ `Đã phê duyệt` |
| VTCP-AC-03.3c ⏳ P3-Q29 | Số lượng thủ kho chọn khác số lượng nông hộ xin | Ghi sổ | **Được** (cấp thiếu hay thừa tuỳ thủ kho; không ràng buộc với số xin) — giả định đơn giản nhất |
| VTCP-AC-03.4 ⏳ P3-Q30 | Từ chối không nhập lý do | Xác nhận | Từ chối VTCP-TB-01 (lý do bắt buộc) |
| VTCP-AC-03.5 ⏳ P3-Q30 | Từ chối có lý do | Xác nhận | `Từ chối`; lý do hiện ở chi tiết; **không** sinh phiếu xuất |
| VTCP-AC-03.6 | Phiếu `Đã phê duyệt` hoặc `Từ chối` | Mở | Không còn nút duyệt/từ chối |
| VTCP-AC-03.7 | Hai người cùng duyệt | — | Người sau thấy VTCP-TB-02 |
| VTCP-AC-03.8 ⏳ P3-Q30 | Người duyệt muốn đổi số lượng | Mở phiếu | **Không** đổi được số lượng (từ chối rồi nông hộ gửi phiếu mới) |
| VTCP-AC-03.9 ⏳ P3-Q29 | Phiếu `Đã phê duyệt`; phiếu xuất sinh ra còn `Khởi tạo` | Thủ kho xoá phiếu xuất | Được (ngoại lệ KHO-BR-11); phiếu yêu cầu giữ `Đã phê duyệt`; thủ kho lập phiếu xuất tay nếu cần (không tự mở lại) |

## 4. Business Rule

| # | Luật | Vi phạm | Căn cứ |
| --- | --- | --- | --- |
| VTCP-BR-01 | Trạng thái chỉ: `Chờ phê duyệt`, `Đã phê duyệt`, `Từ chối`; đã duyệt/từ chối thì **không đổi lại** ⏳ P3-Q30 | VTCP-TB-02 | Nguồn (ba giá trị); "không đổi lại" là giả định |
| VTCP-BR-02 ⏳ P3-Q28 | Phê duyệt cần quyền riêng `approve`; Nông hộ **không** có quyền này | nút ẩn | Giả định |
| VTCP-BR-06 ⏳ P3-Q29 | Phiếu xuất sinh từ yêu cầu cấp phát sửa được **chỉ kho, lô, số lượng** khi còn `Khởi tạo`; hộ và mặt hàng cố định; sau Ghi sổ khoá hẳn | KHO-TB-03 | Giả định đơn giản nhất 28/11/2026 |
| VTCP-BR-07 | Phiếu có ô **Ghi chú** tuỳ chọn ≤ 500 ký tự; lý do từ chối tối đa 500 ký tự; vườn và mùa vụ chỉ hiện khi phiếu gắn nhật ký dịch bệnh | — | Giả định |
| VTCP-BR-03 ⏳ P3-Q29 | Phê duyệt **không tự trừ kho**; trừ kho khi phiếu xuất sinh ra được Ghi sổ | — | Giả định |
| VTCP-BR-04 ⏳ P3-Q27 | Phiếu yêu cầu cấp phát là bản ghi **cấp nông hộ**: tài khoản liên kết một nông hộ chỉ tạo và xem phiếu của hộ đó; không sửa phiếu đã gửi; tài khoản không liên kết thấy theo vai trò | KHO-BR-15 | Quyết định 28/11 (nông hộ tự đăng nhập); phạm vi dữ liệu là giả định đơn giản nhất |
| VTCP-BR-05 | Phiếu có ≥ 1 dòng; số lượng > 0; mỗi NVL tối đa một dòng | VTCP-TB-03, KHO-TB-01 | BA đề nghị (hiển nhiên về nghiệp vụ) |

## 5. Quyền (đề xuất)

| Hành động | Khoá |
| --- | --- |
| Xem (cán bộ: mọi phiếu; nông hộ: phiếu của mình) | `nong-nghiep.material-requisitions.read` |
| Lập phiếu (nông hộ) | `nong-nghiep.material-requisitions.create` |
| Phê duyệt / từ chối | `nong-nghiep.material-requisitions.approve` |

Phạm vi theo nông hộ **không** là một khoá quyền: là luật dữ liệu theo loại tài khoản (KHO-BR-15).

## 6. Dữ liệu

| Thực thể | Trường | Ghi chú |
| --- | --- | --- |
| Phiếu yêu cầu cấp phát | số phiếu, nông hộ, ngày yêu cầu, trạng thái, người duyệt, ngày duyệt, lý do từ chối, liên kết nhật ký dịch bệnh (tuỳ chọn), liên kết phiếu xuất | số phiếu tự sinh; loại phiếu này không nằm trong bảng 4 loại của cấu hình: dùng khuôn mặc định `YCCP-<năm bốn chữ số>-<số thứ tự bốn chữ số>`, reset theo năm, cấp lúc gửi lần đầu ⏳ P3-Q15 |
| Dòng | NVL, số lượng, đơn vị | |

## 7. Thông báo

| # | Tình huống | Hiểu |
| --- | --- | --- |
| VTCP-TB-01 | Từ chối thiếu lý do | Phải ghi lý do |
| VTCP-TB-02 | Phiếu đã xử lý | Nêu trạng thái và người xử lý |
| VTCP-TB-03 | Hai dòng cùng NVL | Gộp thành một dòng |
| VTCP-TB-04 | Nông hộ không hợp lệ | Chọn nông hộ của đơn vị |

## 8. Giả định đang dùng và câu hỏi còn mở

P3-Q13, Q15, Q27 (nông hộ tự lập: **đã chốt**; phạm vi dữ liệu là giả định), Q28, Q29, Q30.
