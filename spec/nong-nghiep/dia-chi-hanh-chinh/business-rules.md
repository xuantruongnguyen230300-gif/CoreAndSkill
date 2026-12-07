---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Dữ liệu Địa chỉ hành chính Tỉnh → Xã — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `DCH-`. Câu hỏi: [`../README.md`](../README.md). **Nguồn không có menu**: địa chỉ hiện ra như hai ô chọn nối tiếp (*Tỉnh/Thành phố* → *Xã/Phường*, ở form kho nguyên vật liệu, kho nông sản, ô *Khu vực* của quy trình/mùa vụ) và như chữ `Ấp Trong, Xã Phước Lý, Tỉnh Tây Ninh` ở nhóm, nông hộ. Danh sách tỉnh đọc được: **34** tỉnh/thành (bản hành chính hai cấp mới, từ `Thành phố Hà Nội` … `Tỉnh Cà Mau`). **Chưa thấy** danh sách xã/phường.

| | |
| --- | --- |
| **Phân loại** | Module `nong-nghiep` — Pha 1, dữ liệu dùng chung (không có màn) |
| **Ngày** | 2026-11-27 (đọc giao diện) · 2026-11-28 (người dùng chốt, kiến trúc sư ADR-0176) |
| **Trạng thái** | Đã đặc tả, chưa thi công — `⏳` là **giả định** (không chặn thi công), liệt kê ở [`../README.md`](../README.md) §7 |

## 1. Bối cảnh và phạm vi

Hai cấp đơn vị hành chính để chọn **địa chỉ** của nhóm sản xuất, nông hộ, kho, và **khu vực** của quy trình/mùa vụ. Đây là **dữ liệu chung cho mọi đơn vị**, không phải dữ liệu của một đơn vị (đã quyết P1-Q24, cần `architect`).

**Có (đề xuất):** hai ô chọn nối tiếp Tỉnh/Thành phố → Xã/Phường dùng chung mọi nơi cần địa chỉ; dữ liệu nạp một lần, chỉ đọc.

**KHÔNG:** màn quản lý danh mục hành chính · cấp quận/huyện (mô hình hai cấp) · ấp/thôn/khu phố như danh mục (là chữ tự do ở *Địa chỉ chi tiết*) · toạ độ, ranh giới · lịch sử sáp nhập/đổi tên đơn vị hành chính.

## 2. User Story

### DCH-US-01 — Chọn địa chỉ Tỉnh → Xã trong form

> Là người nhập liệu, tôi muốn chọn tỉnh rồi xã từ danh sách chuẩn, để địa chỉ nhất quán và lọc được theo địa phương.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| DCH-AC-01.1 | Form có ô Tỉnh/Thành phố, Xã/Phường | Mở ô Tỉnh/Thành phố | Có **34** giá trị (đã quyết P1-Q24), sắp theo thứ tự chữ cái tiếng Việt; có ô tìm trong danh sách, gõ `tây ninh` ra `Tỉnh Tây Ninh` |
| DCH-AC-01.2 | Chưa chọn Tỉnh | Nhìn ô Xã/Phường | Ô không chọn được (mờ) |
| DCH-AC-01.3 | Chọn Tỉnh `Tây Ninh` | Mở ô Xã/Phường | Chỉ liệt kê xã/phường của `Tây Ninh`, có chữ `Xã Phước Lý` (nếu dữ liệu nạp có) |
| DCH-AC-01.4 | Đã chọn Tỉnh A, Xã X | Đổi Tỉnh sang B | Ô Xã/Phường bị xoá, phải chọn lại; không giữ xã của tỉnh A |
| DCH-AC-01.5 (CH-TB-04) | Form có địa chỉ bắt buộc | Chọn Tỉnh, bỏ trống Xã, Lưu | Không lưu; CH-TB-04 chỉ ô Xã/Phường |
| DCH-AC-01.6 | Đã chọn Tỉnh `Tây Ninh`, Xã `Phước Lý`, Địa chỉ chi tiết `Ấp Trong` | Lưu rồi xem bản ghi | Địa chỉ hiển thị `Ấp Trong, Xã Phước Lý, Tỉnh Tây Ninh` |
| DCH-AC-01.7 | Yêu cầu gửi thẳng tới máy chủ với Xã **không thuộc** Tỉnh đã chọn | Gửi | Từ chối, không lưu; báo xã không thuộc tỉnh |
| DCH-AC-01.8 | Người dùng đơn vị A và đơn vị B | Mở ô Tỉnh | Cùng một danh sách (dữ liệu chung, không theo đơn vị) |

### DCH-US-02 — Địa chỉ cũ vẫn đọc được khi danh mục thay đổi

> Là người dùng, tôi muốn địa chỉ đã lưu không mất khi danh mục hành chính được nạp lại.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| DCH-AC-02.1 (Chốt ADR-0178) | Nhóm đã lưu Tỉnh `Tây Ninh`, Xã `Phước Lý` | Danh mục hành chính được nạp lại (bản mới có thêm xã, đổi mã) | Nhóm vẫn hiện đúng `Xã Phước Lý, Tỉnh Tây Ninh`; nếu xã bị bỏ khỏi bản mới thì hiện tên đã lưu **kèm dấu "không còn trong danh mục"** |
| DCH-AC-02.2 (Chốt ADR-0178) | Nhóm có xã đã bị bỏ khỏi danh mục hiện hành | Sửa **ô khác** (Tên), giữ nguyên Tỉnh/Xã, Lưu | Lưu được: cặp mã (tỉnh, xã) trùng cặp đã lưu thì bỏ qua phép kiểm danh mục, **giữ nguyên tên đã lưu** |
| DCH-AC-02.3 (Chốt ADR-0178) | Như trên | Đổi sang một xã **không thuộc** tỉnh đang chọn, Lưu | Không lưu; DCH-TB-01 ở đúng ô Phường/Xã |

## 3. Business Rule

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| DCH-BR-01 | Địa chỉ hành chính có **hai cấp**: Tỉnh/Thành phố → Xã/Phường; mỗi Xã/Phường thuộc đúng một Tỉnh | Xã không thuộc tỉnh: từ chối | Nguồn |
| DCH-BR-02 | Danh mục là **dữ liệu chung, chỉ đọc**, nằm trong **mã module** (tệp có phiên bản); **không** có màn thêm/sửa/xoá; đổi danh sách = phát hành bản mới | — | **Chốt** (ADR-0176 câu 9; P1-Q24) |
| DCH-BR-03 | **Địa chỉ chi tiết** (số nhà, ấp, thôn…) là chữ tự do ≤ 200, không bắt buộc | — | Nguồn ("Ấp Trong"); đã quyết P1-Q24 |
| DCH-BR-04 | Mọi bản ghi có địa chỉ (nhóm, nông hộ, kho…) lưu **cả id lẫn tên** tỉnh/xã tại thời điểm lưu, để danh mục đổi không làm sai địa chỉ cũ | — | đã quyết P1-Q24 |
| DCH-BR-05 | **Khu vực** ở quy trình/mùa vụ (Pha 2) chọn ở cấp **Tỉnh/Thành phố** (có "Chọn tất cả") | — | Nguồn (ô Khu vực toàn tỉnh); BA Pha 2 xác nhận |

## 4. Quyền

Không có khoá riêng: người dùng nào có `read` của màn dùng địa chỉ thì đọc được danh sách.

## 5. Dữ liệu

**Không có bảng.** Danh mục là **tệp dữ liệu có phiên bản nằm trong mã module**, chỉ đọc, dùng chung mọi đơn vị (chốt ADR-0176 câu 9; P1-Q24). Bản ghi có địa chỉ lưu **năm cột**: `province_code`, `province_name`, `ward_code`, `ward_name`, `address_detail` — **không** `province_id`/`ward_id` kiểu `uuid` (danh mục không có id `uuid`); yêu cầu ghi chỉ mang mã, **máy chủ điền tên** từ danh mục lúc lưu (ADR-0178 quyết định 4, DCH-BR-04). Thay đổi danh sách = phát hành bản mới của module.

| Bảng | Cột | Ghi chú |
| --- | --- | --- |
| Tệp `Tỉnh` | `code` (chuỗi, giữ số 0 đầu), `name` (đầy đủ có cấp, vd `Tỉnh Tây Ninh`) | 34 dòng khởi điểm; `code` duy nhất |
| Tệp `Xã/Phường` | `provinceCode`, `code`, `name` (vd `Xã Phước Lý`) | Mỗi xã/phường đúng một tỉnh; `code` duy nhất trên toàn tệp |

## 6. Thông báo riêng

**DCH-TB-01** — Xã/Phường không thuộc Tỉnh/Thành phố đã chọn: chọn lại xã trong tỉnh.

## 7. Giả định còn lại

Menu này không còn giả định chưa duyệt. Nội dung từng giả định, đề xuất mặc định và lý do: [`../README.md`](../README.md) §7. Quyết định đã chốt: §8.
