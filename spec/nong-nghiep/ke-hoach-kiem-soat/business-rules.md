---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Menu Kế hoạch kiểm soát nội bộ — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `KS-`. Luật chung `CH-`: [`../README.md`](../README.md) §4 (áp CH-BR-01, 08, 09, 12). Thực hiện đánh giá: [`../thuc-hien-danh-gia/`](../thuc-hien-danh-gia/business-rules.md). Câu hỏi: [`../README.md`](../README.md). Mục ghi *Chốt* là người dùng hoặc kiến trúc sư đã quyết;  là **giả định** (đề xuất mặc định, chưa duyệt, không chặn thi công); *Nguồn* = thấy ở VNPT Green.

| | |
| --- | --- |
| **Phân loại** | Module `nong-nghiep` — Pha 6, Kiểm soát nội bộ |
| **Ngày** | 2026-11-27 (đọc giao diện) · 2026-11-28 (người dùng chốt, kiến trúc sư ADR-0176) |
| **Trạng thái** | Đã đặc tả, chưa thi công — `⏳` là **giả định** (không chặn thi công), liệt kê ở [`../README.md`](../README.md) §7 |

## 1. Bối cảnh và phạm vi

**Kế hoạch kiểm soát nội bộ** chọn một **bộ câu hỏi**, một **tần suất**, một hay nhiều **nhân viên phụ trách**, một **khoảng thời gian** và danh sách **nông hộ cần kiểm tra** (mỗi nông hộ có ngày thực hiện dự kiến). *Lưu nháp* rồi **Chốt kế hoạch** để bắt đầu đánh giá.

**Có:** danh sách, tìm, lọc; tạo (trang riêng), sửa khi còn Mới, chốt, huỷ; quản lý danh sách nông hộ cần kiểm tra.

**KHÔNG:** tự sinh các đợt lặp theo tần suất (⏳ P6-Q08) · việc làm đánh giá (`thuc-hien-danh-gia/`) · đính kèm tệp · nhắc việc tự động (thuộc thông báo, chưa có sự kiện, ⏳ P6-Q13).

**Nguồn đã đọc:** màn 39 (rỗng): cột STT, Tên kế hoạch, Tần suất, Thời gian bắt đầu, Thời gian kết thúc, Nông hộ, Người phụ trách, Trạng thái, Thao tác; ô tìm *Mã KH, Tên kế hoạch*; lọc Từ ngày/Đến ngày, Người phụ trách, Trạng thái (**Mới, Chờ đánh giá, Đang đánh giá, Hoàn thành, Hủy**); nút *Tạo mới kế hoạch*. **Đọc thêm 27/11/2026** (tệp đọc giao diện (ngoài repo), ghi chú [16]): hộp *Chọn Nông hộ đưa vào Kế hoạch* liệt kê **mọi nông hộ của đơn vị (44 hàng, mọi nhóm)**, lọc Nhóm SX/Thành phố/Phường-Xã, chọn nhiều. **Form** (trang riêng): **Mã kế hoạch** (khoá, "Tự động sinh khi tạo mới thành công"), Tên kế hoạch\*, Bộ câu hỏi áp dụng\*, Tần suất\* (*Định kỳ*, *Đột xuất*, *Tái đánh giá*), Nhân viên phụ trách\* (chọn nhiều), Thời gian bắt đầu\*, Thời gian kết thúc\*, Ghi chú (≤ 1.000); khối **Danh sách Nông hộ cần kiểm tra** (cột STT, Mã NH, Nông hộ, Nhóm SX, Số điện thoại, Địa chỉ, Ngày thực hiện dự kiến, Thao tác; nút *Thêm nông hộ*); nút *Quay lại*, *Lưu nháp*, *Chốt kế hoạch*. Dữ liệu mẫu là minh hoạ.

## 2. User Story

### KS-US-01 — Xem danh sách kế hoạch

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| KS-AC-01.1 | Có `KS-0001` Kiểm tra quý 4 (Định kỳ, 01/12–31/12/2026, 5 nông hộ, phụ trách `Võ Thanh Trai`, Mới) | Mở màn | Dòng: Tên, Tần suất, Thời gian bắt đầu/kết thúc, Nông hộ `5`, Người phụ trách, Trạng thái `Mới` |
| KS-AC-01.2 (CH-BR-09) | Như trên | Gõ `KS-0001` hoặc `quý 4` | Chỉ kế hoạch đó (tìm theo mã, tên) |
| KS-AC-01.3 | Có kế hoạch nhiều trạng thái | Lọc Trạng thái = `Hoàn thành` | Chỉ kế hoạch Hoàn thành |
| KS-AC-01.4 | Như trên | Lọc Từ ngày/Đến ngày | Chỉ kế hoạch có khoảng thời gian **giao** khoảng đã chọn (⏳ giả định, chưa rõ nguồn) |
| KS-AC-01.5 (CH-TB-09) | Chưa có kế hoạch | Mở màn | CH-TB-09 |
| KS-AC-01.6 | Kế hoạch nhiều người phụ trách | Xem cột Người phụ trách | Hiện đủ người |

### KS-US-02 — Lập kế hoạch (lưu nháp)

> Là cán bộ kiểm soát nội bộ, tôi muốn lập kế hoạch đánh giá, để việc kiểm tra nông hộ có lịch và người phụ trách.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| KS-AC-02.1 | Trang Tạo mới | Nhìn ô Mã kế hoạch | Ô khoá, chữ "tự động sinh khi tạo mới thành công" |
| KS-AC-02.2 (⏳ P6-Q07, P6-Q08) | Điền Tên `Kiểm tra quý 4`, chọn Bộ `BCH-01`, Tần suất `Định kỳ`, phụ trách `Võ Thanh Trai`, 01/12/2026–31/12/2026, bấm *Lưu nháp* | — | Lưu; mã sinh tự động; Trạng thái `Mới`; về danh sách |
| KS-AC-02.3 (CH-TB-04) | Để trống Tên, Bộ, Tần suất, phụ trách, ngày bắt đầu hoặc kết thúc, bấm *Lưu nháp* | — | Không lưu; CH-TB-04 chỉ ô trống |
| KS-AC-02.4 (⏳ P6-Q08) | Kết thúc 30/11/2026 < bắt đầu 01/12/2026 | Lưu nháp | Không lưu; báo kết thúc phải từ ngày bắt đầu trở đi |
| KS-AC-02.5 | Ô Bộ câu hỏi áp dụng | Mở | Chỉ bộ *Hoạt động* |
| KS-AC-02.6 | Ô Nhân viên phụ trách | Mở | Chỉ người dùng *Hoạt động* của đơn vị; chọn được nhiều |
| KS-AC-02.7 | Lưu nháp **không** có nông hộ | Lưu nháp | Lưu được (danh sách nông hộ có thể bổ sung sau) |
| KS-AC-02.8 | Đã nhập dở | Bấm Quay lại | CH-TB-08 |
| KS-AC-02.9 (CH-BR-08) | Không có `create` | Nhìn danh sách | Không có *Tạo mới kế hoạch* |

### KS-US-03 — Chọn nông hộ cần kiểm tra

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| KS-AC-03.1 (Nguồn: hộp chọn; ⏳ P6-Q08) | Có nông hộ `Nguyễn Thị Xuân` (mã `NH80000503`, nhóm `NSX-PL06`) | Bấm *Thêm nông hộ* → hộp *Chọn Nông hộ đưa vào Kế hoạch* (ô Từ khoá, lọc Nhóm SX, Thành phố, Phường/Xã; bảng Mã NH, Nông hộ, Nhóm SX, Địa chỉ; nhiều dòng; *Đã chọn: n Nông hộ*) → tick, *Thêm vào danh sách* | Dòng hiện Mã NH, Nông hộ, Nhóm SX, Số điện thoại, Địa chỉ; Ngày thực hiện dự kiến để trống |
| KS-AC-03.2 | Hộp chọn nông hộ | Mở | Chỉ nông hộ *Hoạt động*, tìm theo tên/mã, lọc theo nhóm; nông hộ **đã trong kế hoạch này** không còn trong danh sách |
| KS-AC-03.3 (⏳ P6-Q08) | Kế hoạch 01/12–31/12/2026 | Đặt Ngày thực hiện dự kiến = 15/12/2026 | Chấp nhận |
| KS-AC-03.4 (⏳ P6-Q08) | Như trên | Đặt Ngày thực hiện dự kiến = 05/01/2027 | Từ chối; báo ngày phải nằm trong khoảng kế hoạch |
| KS-AC-03.5 | Kế hoạch còn Mới | Gỡ một nông hộ khỏi danh sách | Dòng biến mất; nông hộ không bị xoá |
| KS-AC-03.6 | Danh sách 45 nông hộ trong kế hoạch | Chọn 20 dòng/trang | Phân trang 20 (cỡ trang 20/50/100 của Core, **không** có 10); có trang 2, 3 |
| KS-AC-03.7 (⏳ P6-Q08) | Nông hộ thuộc hai nhóm khác nhau | Thêm cả hai | Được; một kế hoạch có thể gồm nông hộ nhiều nhóm |

### KS-US-04 — Chốt kế hoạch

> Là cán bộ kiểm soát nội bộ, tôi muốn chốt kế hoạch, để người phụ trách bắt đầu đánh giá.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| KS-AC-04.1 (⏳ P6-Q07) | Kế hoạch Mới, đủ thông tin, ≥ 1 nông hộ | *Chốt kế hoạch*, xác nhận | Trạng thái `Chờ đánh giá`; mỗi nông hộ có một phiếu đánh giá `Chưa làm` |
| KS-AC-04.2 (⏳ P6-Q07) | Kế hoạch Mới, **không** có nông hộ | *Chốt kế hoạch* | Không chốt; báo cần ≥ 1 nông hộ |
| KS-AC-04.3 (⏳ P6-Q07) | Kế hoạch `Chờ đánh giá` | Mở sửa | Bộ câu hỏi, tần suất, khoảng thời gian, danh sách nông hộ **chỉ đọc**; sửa được Ghi chú và Người phụ trách (⏳) |
| KS-AC-04.4 | Bộ của kế hoạch bị ngừng hoạt động trước khi chốt | Chốt | Không chốt; báo bộ không còn hoạt động |
| KS-AC-04.5 | Chốt | Xem hộp xác nhận | Nói rõ sau khi chốt không sửa được nội dung |
| KS-AC-04.6 (CH-BR-08) | Không có `nong-nghiep.control-plans.lock` | Nhìn | Không có nút Chốt kế hoạch |

### KS-US-05 — Sửa, huỷ, xoá kế hoạch

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| KS-AC-05.1 | Kế hoạch `Mới` | Sửa mọi trường, Lưu nháp | CH-TB-02 |
| KS-AC-05.2 (⏳ P6-Q07) | Kế hoạch `Mới`, `Chờ đánh giá` hoặc `Đang đánh giá` | Hủy kế hoạch, xác nhận | Trạng thái `Hủy`; không hoàn tác; phiếu đã hoàn thành giữ nguyên |
| KS-AC-05.3 (⏳ P6-Q07) | Kế hoạch `Hoàn thành` hoặc `Hủy` | Mở | Không sửa, không Hủy |
| KS-AC-05.4 (⏳ P6-Q07) | Kế hoạch `Mới` (chưa từng chốt) | Xoá, xác nhận | CH-TB-03 |
| KS-AC-05.5 | Kế hoạch đã chốt | Xoá | Không xoá; CH-TB-06 gợi ý Hủy |
| KS-AC-05.6 (CH-TB-11) | Kế hoạch bị người khác xoá | Bấm Sửa | CH-TB-11 |

## 3. Business Rule

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| KS-BR-01 | Trạng thái: **Mới → Chờ đánh giá → Đang đánh giá → Hoàn thành**; **Hủy** từ Mới, Chờ đánh giá, Đang đánh giá. Hoàn thành và Hủy là cuối | KS-TB-01 | Nguồn (5 giá trị); luồng: ⏳ P6-Q07 |
| KS-BR-02 | *Lưu nháp* giữ `Mới`; *Chốt kế hoạch* → `Chờ đánh giá` và sinh phiếu cho từng nông hộ; phiếu đầu tiên được mở → `Đang đánh giá`; mọi phiếu `Đã hoàn thành` → `Hoàn thành` | — | Nguồn (nút); ⏳ P6-Q07, P6-Q09 |
| KS-BR-03 | **Mã kế hoạch** tự sinh khi tạo thành công, duy nhất trong đơn vị, không sửa | — | Nguồn ("tự động sinh"); quy ước mã ⏳ P1-Q09 |
| KS-BR-04 | **Tần suất** (*Định kỳ*, *Đột xuất*, *Tái đánh giá*) chỉ là nhãn, không sinh đợt lặp, không gắn kế hoạch trước | — | Nguồn (3 giá trị); ⏳ P6-Q08 |
| KS-BR-05 | **Người phụ trách**: ≥ 1 người dùng *Hoạt động* của đơn vị | CH-TB-04 | Nguồn (chọn nhiều, bắt buộc); ⏳ P6-Q08 |
| KS-BR-06 | **Thời gian kết thúc** ≥ **Thời gian bắt đầu**; ngày thực hiện dự kiến của mỗi nông hộ nằm trong khoảng đó (tuỳ chọn) | KS-TB-02 | ⏳ P6-Q08 |
| KS-BR-07 | Mỗi nông hộ **một lần** trong một kế hoạch; chỉ nông hộ *Hoạt động*; chọn từ mọi nhóm của đơn vị | — | ⏳ P6-Q08, P1-Q07 |
| KS-BR-08 | Chốt cần: đủ trường bắt buộc, bộ câu hỏi còn *Hoạt động*, ≥ 1 nông hộ. Sau chốt khoá bộ, tần suất, khoảng thời gian, danh sách nông hộ | KS-TB-01 | ⏳ P6-Q07 |
| KS-BR-09 | Cột **Nông hộ** của danh sách = số nông hộ trong kế hoạch (tính) | — | Nguồn |

## 4. Quyền

`nong-nghiep.control-plans.read` · `create` · `update` · `delete` · **`lock`** (Chốt kế hoạch) · **`cancel`** (Hủy kế hoạch) (gợi ý).

## 5. Dữ liệu

`control_plan`: `code`, `name`, `question_set_id`, `frequency`, `start_date`, `end_date`, `status`, `note`. `control_plan_assessor`: `control_plan_id`, `user_id` (id trần tới người dùng Core). `control_assessment` (mỗi nông hộ một phiếu): xem `thuc-hien-danh-gia/`. Cột chung README §6.

## 6. Thông báo riêng

| # | Tình huống | Người dùng cần hiểu điều gì |
| --- | --- | --- |
| KS-TB-01 | Chuyển trạng thái không hợp lệ hoặc chốt thiếu điều kiện | Nêu điều kiện còn thiếu |
| KS-TB-02 | Ngày ngoài khoảng kế hoạch | Ngày phải nằm giữa bắt đầu và kết thúc |

## 7. Giả định còn lại

Giả định (⏳) áp cho menu này: P1-Q07, P1-Q09, P6-Q07, P6-Q08, P6-Q09, P6-Q13. Nội dung từng giả định, đề xuất mặc định và lý do: [`../README.md`](../README.md) §7. Quyết định đã chốt: §8.
