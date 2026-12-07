---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Menu Bộ câu hỏi — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `BCH-`. Luật chung `CH-`: [`../README.md`](../README.md) §4 (áp CH-BR-01, 02, 05, 07, 08, 09, 12). Câu hỏi: [`../README.md`](../README.md). Mục ghi *Chốt* là người dùng hoặc kiến trúc sư đã quyết;  là **giả định** (đề xuất mặc định, chưa duyệt, không chặn thi công); *Nguồn* = thấy ở VNPT Green.

| | |
| --- | --- |
| **Phân loại** | Module `nong-nghiep` — Pha 6 |
| **Ngày** | 2026-11-27 (đọc giao diện) · 2026-11-28 (người dùng chốt, kiến trúc sư ADR-0176) |
| **Trạng thái** | Đã đặc tả, chưa thi công — `⏳` là **giả định** (không chặn thi công), liệt kê ở [`../README.md`](../README.md) §7 |

## 1. Bối cảnh và phạm vi

**Bộ câu hỏi** là bảng đánh giá: gồm các **nhóm câu hỏi**, mỗi nhóm có các **câu hỏi**, kèm **loại kiểm soát**, **ngưỡng đạt (%)** và **cách thức tính điểm**. Kế hoạch kiểm soát nội bộ (`ke-hoach-kiem-soat/`) chọn một bộ để đánh giá nông hộ.

**Có:** danh sách, tìm, lọc loại kiểm soát và trạng thái; thêm (trang riêng), sửa, ngừng, xoá; xây cấu trúc nhóm → câu hỏi; **xuất**.

**KHÔNG:** nhập bộ từ tệp (nguồn chỉ có *Xuất dữ liệu*) · quy tắc đạt của *Trọng số theo mức độ* (nguồn chưa nêu, ⏳ P6-Q03) · câu hỏi có điều kiện rẽ nhánh · phiên bản bộ.

**Nguồn đã đọc:** màn 38 (rỗng): cột STT, Mã bộ câu hỏi, Tên bộ câu hỏi, Loại kiểm soát, **Số câu hỏi**, Ngày tạo, Trạng thái, Thao tác; ô tìm *Mã/Tên bộ câu hỏi*; lọc Loại kiểm soát, Trạng thái; nút *Xuất dữ liệu*, *Thêm mới*. **Đọc thêm 27/11/2026** (ghi chú đọc giao diện (ngoài repo), mục [14]; `bch-them-kq.txt`, `bch-diem-kq.txt`): *Thêm nhóm câu hỏi* mở hộp **Chọn Nhóm câu hỏi từ danh mục** (ô tìm, *Đã chọn (n)*, bảng Mã/Tên/Mô tả, nút *Thêm vào bộ câu hỏi*); ba cách tính điểm có công thức (xem BCH-US-03). **Form Thêm (trang riêng)**: khối **Thông tin chung** — Mã bộ câu hỏi\* (nút *Đặt mã tự động*), Tên bộ câu hỏi\*, Loại kiểm soát\* (*Khảo sát nông hộ*, *Kiểm tra, giám sát*, *Đánh giá rủi ro*, *Thanh tra nội bộ*), Ngưỡng đạt\* (%), Cách thức tính điểm\* (*Không áp dụng trọng số*, *Trọng số theo nhóm*, *Trọng số theo mức độ*; "công thức hiển thị sau khi chọn"), Ghi chú (≤ 1.000), Hoạt động; khối **Danh sách câu hỏi** — nút *Thêm nhóm câu hỏi*, trạng thái trống "Hãy thêm nhóm câu hỏi đầu tiên… Sau khi có nhóm, bạn có thể thêm các câu hỏi bên trong nhóm đó"; nút *Lưu bộ câu hỏi*. Dữ liệu mẫu là minh hoạ.

## 2. User Story

### BCH-US-01 — Xem và tìm bộ câu hỏi

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| BCH-AC-01.1 | Có `BCH-01` Đánh giá vườn rau (Kiểm tra, giám sát, 12 câu hỏi, tạo 20/11/2026) | Mở màn | Dòng: Mã, Tên, Loại kiểm soát, **Số câu hỏi `12`**, Ngày tạo `20/11/2026`, Trạng thái |
| BCH-AC-01.2 (CH-BR-09) | Như trên | Gõ `vườn rau` | Chỉ `BCH-01` |
| BCH-AC-01.3 | Có hai bộ loại khác nhau | Lọc Loại kiểm soát = `Thanh tra nội bộ` | Chỉ bộ đó |
| BCH-AC-01.4 (CH-TB-09) | Chưa có bộ | Mở màn | CH-TB-09 |

### BCH-US-02 — Lập bộ câu hỏi

> Là cán bộ kiểm soát nội bộ, tôi muốn lập bộ câu hỏi gồm nhóm và câu hỏi, để dùng cho kế hoạch đánh giá.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| BCH-AC-02.1 | Trang Thêm | Nhìn | Hai khối: Thông tin chung và Danh sách câu hỏi (trống, lời mời thêm nhóm) |
| BCH-AC-02.2 (Nguồn: hộp chọn nhóm; ⏳ P6-Q01: chọn câu) | Có nhóm `NCH-01` (2 câu hỏi) | Bấm *Thêm nhóm câu hỏi* (hộp *Chọn Nhóm câu hỏi từ danh mục* có ô tìm, bảng Mã/Tên/Mô tả, *Đã chọn (n)*), tick `NCH-01`, *Thêm vào bộ câu hỏi*; trong nhóm chọn `Q-001`, `Q-002` | Nhóm hiện hai câu theo thứ tự chọn |
| BCH-AC-02.3 | Nhóm có hai câu | Đổi thứ tự (kéo hoặc nút lên/xuống) | Thứ tự mới được lưu |
| BCH-AC-02.4 | Nhóm có câu `Q-001` | Gỡ `Q-001` khỏi nhóm trong bộ | Câu biến khỏi bộ; **vẫn còn** ở ngân hàng câu hỏi |
| BCH-AC-02.5 | Bộ đã có nhóm `NCH-01` | Thêm lại `NCH-01` | Không thêm được; một nhóm chỉ xuất hiện một lần trong một bộ (⏳ P6-Q01) |
| BCH-AC-02.6 | Câu `Q-001` đã trong nhóm A của bộ | Thêm `Q-001` vào nhóm B cùng bộ | Không thêm được; một câu một lần trong một bộ (⏳ P6-Q01) |
| BCH-AC-02.7 | Ô chọn nhóm/câu | Mở | Chỉ nhóm/câu *Hoạt động* |
| BCH-AC-02.8 (⏳ P6-Q01) | Điền đủ Thông tin chung, không có nhóm hoặc có nhóm không câu, `Hoạt động` bật | Bấm *Lưu bộ câu hỏi* | Không lưu; báo cần ≥ 1 nhóm, mỗi nhóm ≥ 1 câu |
| BCH-AC-02.14 (⏳ P6-Q18) | Cách tính = `Trọng số theo mức độ`; bộ có nhóm với 2 câu | Nhìn dòng mỗi câu trong bộ | Mỗi dòng câu có ô **Mức độ** (`Chính yếu` / `Thứ yếu`), **mặc định `Thứ yếu`**; sửa được trong cây bộ câu hỏi |
| BCH-AC-02.15 (⏳ P6-Q18) | Cách tính = `Không áp dụng trọng số` hoặc `Trọng số theo nhóm` | Nhìn dòng mỗi câu | **Không** có ô Mức độ (giá trị đã chọn, nếu có, được giữ nhưng không dùng khi tính) |
| BCH-AC-02.16 (⏳ P6-Q20) | Tài khoản có `nong-nghiep.question-sets.create` hoặc `update` nhưng **không** có `question-groups.read`, `questions.read` | Mở trang Thêm bộ, bấm *Thêm nhóm câu hỏi* | Hộp liệt kê nhóm câu hỏi và câu hỏi *Hoạt động* như bình thường; tài khoản vẫn **không** thấy menu Nhóm câu hỏi, Câu hỏi |
| BCH-AC-02.9 (CH-TB-04) | Để trống Mã, Tên, Loại kiểm soát, Ngưỡng đạt hoặc Cách thức tính điểm | Lưu | Không lưu; CH-TB-04 chỉ ô trống |
| BCH-AC-02.10 (⏳ P6-Q04) | Ngưỡng đạt `101`, `-1`, `abc` | Lưu | Không lưu; báo số nguyên 0–100 |
| BCH-AC-02.11 | Bấm *Đặt mã tự động* | — | Ô mã tự điền một mã chưa dùng, sửa được (⏳ P1-Q09: quy ước sinh chưa biết) |
| BCH-AC-02.12 (CH-TB-12) | Đã có `BCH-01` | Lưu mã `bch-01` | CH-TB-12 |
| BCH-AC-02.13 | Đã nhập dở | Bấm Quay lại | CH-TB-08 |

### BCH-US-03 — Cách thức tính điểm

> Là cán bộ kiểm soát nội bộ, tôi muốn chọn cách tính điểm của bộ, để điểm phản ánh đúng tầm quan trọng. Công thức dưới đây là **chữ của nguồn** (đọc 27/11/2026, tệp đọc giao diện (ngoài repo)); ví dụ số là minh hoạ.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| BCH-AC-03.1 (Nguồn) | Trang Thêm, chưa chọn cách tính | Nhìn dưới ô Cách thức tính điểm | Hiện "Công thức tính điểm sẽ được hiển thị sau khi chọn Cách thức tính điểm"; ô chọn có đúng 3 giá trị: `Không áp dụng trọng số`, `Trọng số theo nhóm`, `Trọng số theo mức độ` |
| BCH-AC-03.2 (Nguồn) | Chọn `Không áp dụng trọng số` | Nhìn | Hiện: *Tỷ lệ đạt tổng = (Tổng câu YES) / (Tổng câu − N/A) × 100%. (Khuyến cáo dùng cho đánh giá nhanh)* |
| BCH-AC-03.3 (⏳ P6-Q03: nghĩa YES/N/A) | Phiếu có 10 câu chấm được (mỗi câu tối đa 1 điểm): 7 trả lời đúng, 1 sai, 2 đánh dấu *Không áp dụng* | Tính điểm theo `Không áp dụng trọng số` | 7 / (10 − 2) × 100 = **87,5%** |
| BCH-AC-03.3b (⏳ P6-Q19) | Phiếu 2 câu chấm được: câu A trả lời đúng (1 điểm), câu B loại `Thang điểm` chọn 8 (0,8 điểm) | Tính điểm theo `Không áp dụng trọng số` | (1 + 0,8) / 2 × 100 = **90%** |
| BCH-AC-03.4 (Nguồn) | Chọn `Trọng số theo nhóm` | Nhìn | Hiện: *Tỷ lệ đạt tổng = Tổng (Tỷ lệ đạt của Nhóm X × Trọng số Nhóm X). Lưu ý: Nếu 1 Nhóm 100% N/A, trọng số nhóm đó sẽ tự động phân bổ đều cho các nhóm còn lại.* |
| BCH-AC-03.5 (⏳ P6-Q03: nhập trọng số) | Bộ 2 nhóm: A trọng số 60%, B trọng số 40%; phiếu: A đạt 100%, B đạt 50% | Tính điểm | 100% × 60% + 50% × 40% = **80%** |
| BCH-AC-03.6 (Nguồn: quy tắc phân bổ) | Bộ 3 nhóm trọng số A 50%, B 30%, C 20%; phiếu: C toàn N/A, A đạt 100%, B đạt 50% | Tính điểm | Trọng số của C chia **đều** cho A và B: A 60%, B 40% → 100% × 60% + 50% × 40% = **80%** |
| BCH-AC-03.7 (⏳ P6-Q03) | Bộ có `Trọng số theo nhóm`, tổng trọng số các nhóm là 90% | Lưu bộ | Không lưu; báo tổng trọng số phải bằng 100% (giả định) |
| BCH-AC-03.8 (Nguồn; ⏳ P6-Q18) | Chọn `Trọng số theo mức độ` | Nhìn | Hiện công thức của nguồn (*Hệ thống tính điểm Tỷ lệ đạt riêng biệt cho từng mức độ…*) và công thức bản đầu: *tỷ lệ đạt = Σ(điểm câu × trọng số mức) ÷ Σ(điểm tối đa × trọng số mức) × 100%* với **trọng số mức cố định: `Chính yếu` 2, `Thứ yếu` 1**; **không** có hai ô % nhập tay của nguồn |
| BCH-AC-03.9 (⏳ P6-Q18) | Bộ `Trọng số theo mức độ`: câu A `Chính yếu`, câu B `Thứ yếu` (đều tối đa 1 điểm); phiếu A đúng, B sai | Tính điểm | (1 × 2 + 0 × 1) / (2 + 1) × 100 = **66,67%** (làm tròn 2 chữ số); *Đạt* khi điểm ≥ ngưỡng đạt (%) |
| BCH-AC-03.9b (⏳ P6-Q18) | Như trên, thêm câu C `Thứ yếu` đánh dấu *Không áp dụng* | Tính điểm | Câu C **không** vào cả tử lẫn mẫu: vẫn **66,67%** |
| BCH-AC-03.10 (⏳ P6-Q03) | Bộ không có câu nào chấm được | Lưu | Không lưu; báo cần ≥ 1 câu chấm được |

### BCH-US-04 — Sửa, ngừng, xoá bộ

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| BCH-AC-04.1 (⏳ P6-Q05) | Bộ chưa gắn kế hoạch | Sửa nhóm, câu, ngưỡng, cách tính, Lưu | CH-TB-02 |
| BCH-AC-04.2 (⏳ P6-Q05) | Bộ gắn một kế hoạch **đã chốt** | Mở sửa | Nhóm, câu, ngưỡng, cách tính, loại kiểm soát **chỉ đọc**; sửa được Tên, Ghi chú, Hoạt động |
| BCH-AC-04.3 (CH-TB-06) | Bộ gắn kế hoạch bất kỳ (kể cả Mới) | Xoá | Không xoá; CH-TB-06 nêu kế hoạch |
| BCH-AC-04.4 (⏳ P1-Q10) | Bộ Hoạt động | Ngừng hoạt động | Không hiện ở ô chọn của kế hoạch mới; kế hoạch cũ giữ nguyên |
| BCH-AC-04.5 | Bộ chưa dùng | Xoá, xác nhận | CH-TB-03; nhóm và câu hỏi gốc **không** bị xoá |
| BCH-AC-04.6 (CH-TB-11) | Bộ đã bị người khác xoá | Bấm Sửa | CH-TB-11 |

### BCH-US-05 — Xuất bộ câu hỏi

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| BCH-AC-05.1 (⏳ P6-Q06) | Bảng đang lọc | Xuất dữ liệu | Tệp tiếng Việt; một dòng bộ (Mã, Tên, Loại kiểm soát, Số câu hỏi, Ngưỡng đạt, Cách tính, Ngày tạo, Trạng thái) |
| BCH-AC-05.2 (CH-BR-08) | Không có `export` | Nhìn | Không có Xuất dữ liệu |

## 3. Business Rule

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| BCH-BR-01 | **Loại kiểm soát** cố định: *Khảo sát nông hộ*, *Kiểm tra, giám sát*, *Đánh giá rủi ro*, *Thanh tra nội bộ* | CH-TB-04 | Nguồn; ⏳ P1-Q13 |
| BCH-BR-02 | Nhóm của bộ **chọn từ danh mục Nhóm câu hỏi** (hộp *Chọn Nhóm câu hỏi từ danh mục*, Nguồn). Bộ gồm ≥ 1 nhóm, mỗi nhóm ≥ 1 câu hỏi, mỗi nhóm/câu xuất hiện **một lần** trong một bộ; thứ tự lưu theo bộ; nhóm và câu chọn từ danh mục *Hoạt động* | BCH-TB-01 | Nguồn (cấu trúc); ⏳ P6-Q01 |
| BCH-BR-03 | **Ngưỡng đạt** số nguyên 0–100 (%) | CH-TB-04 / BCH-TB-02 | Nguồn (bắt buộc, %); ⏳ P6-Q04 |
| BCH-BR-04 | **Cách tính điểm** có 3 giá trị; công thức là chữ của nguồn, quy ước bản đầu: **điểm câu** — chọn/đúng-sai = 1 hoặc 0 (điểm tối đa 1); *Thang điểm* = giá trị ÷ 10 (CQ-BR-04); *Văn bản tự do*, câu tắt đáp án đúng, câu *Không áp dụng* **không chấm**. *Không trọng số* = Σ điểm câu ÷ số câu chấm được × 100%; *theo nhóm* = Σ(tỷ lệ đạt nhóm × trọng số nhóm), nhóm 100% N/A thì trọng số chia đều cho nhóm còn lại; *theo mức độ* = Σ(điểm câu × trọng số mức) ÷ Σ(điểm tối đa × trọng số mức) × 100% với **Chính yếu 2, Thứ yếu 1**. Điểm làm tròn **2 chữ số thập phân**; *Đạt* khi điểm ≥ ngưỡng đạt (%) | BCH-TB-01 | Công thức: **Nguồn 27/11/2026**; trọng số mức 2/1, Thang điểm chấm, ngưỡng: ⏳ P6-Q18, P6-Q19 |
| BCH-BR-05 | **Số câu hỏi** của bộ (cột) = tổng số câu trong mọi nhóm của bộ (tính) | — | Nguồn (cột) |
| BCH-BR-06 | Bộ đã gắn kế hoạch **đã chốt** khoá nội dung; bộ gắn kế hoạch không xoá được | CH-TB-06 | ⏳ P6-Q05 |
| BCH-BR-07 | Đánh giá lưu **bản chụp** nội dung câu và đáp án tại lúc làm; sửa bộ/câu sau đó không đổi đánh giá | — | ⏳ P6-Q05 |
| BCH-BR-08 | **Mức độ của câu** (`Chính yếu`/`Thứ yếu`) là thuộc tính của **dòng câu trong bộ** (không của câu trong ngân hàng), mặc định `Thứ yếu`; chỉ hiện và chỉ dùng khi cách tính là *Trọng số theo mức độ*. Trọng số mức **cố định 2 và 1** (hai ô % của nguồn bỏ khỏi bản đầu) | — | Giả định ⏳ P6-Q18 (nguồn không có ô Mức độ ở form câu hỏi) |
| BCH-BR-09 | **Quyền đọc ngân hàng khi lập bộ**: người có quyền **Thêm hoặc Sửa bộ** được **đọc nhóm câu hỏi và câu hỏi** để chọn, **không cần** quyền Xem riêng của menu Nhóm câu hỏi, Câu hỏi; quyền đọc này chỉ trong màn lập bộ | — | Giả định ⏳ P6-Q20 |

## 4. Quyền

`nong-nghiep.question-sets.read` · `create` · `update` · `delete` · `export`.

## 5. Dữ liệu

`question_set`: `code`, `name`, `control_type`, `pass_threshold` (int 0–100), `scoring_method`, `note`, `is_active`. `question_set_group`: `question_set_id`, `question_group_id`, `sort_order`. `question_set_item`: `question_set_group_id`, `question_id`, `sort_order`. Cột chung README §6.

## 6. Thông báo riêng

| # | Tình huống | Người dùng cần hiểu điều gì |
| --- | --- | --- |
| BCH-TB-01 | Cấu trúc bộ sai (không nhóm, nhóm trống, trùng, không câu chấm được) | Nêu chỗ sai |
| BCH-TB-02 | Ngưỡng đạt ngoài 0–100 | Phải là số nguyên từ 0 đến 100 |

## 7. Giả định còn lại

Giả định (⏳) áp cho menu này: P1-Q09, P1-Q10, P1-Q13, P6-Q01, P6-Q03, P6-Q04, P6-Q05, P6-Q06. Nội dung từng giả định, đề xuất mặc định và lý do: [`../README.md`](../README.md) §7. Quyết định đã chốt: §8.
