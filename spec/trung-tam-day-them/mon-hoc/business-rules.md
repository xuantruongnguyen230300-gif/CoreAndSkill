---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Menu Môn học — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `MH-`. Tổng quan, luật chung `CH-`, câu hỏi mở: [`../README.md`](../README.md). Sơ đồ quan hệ: [`../erd.md`](../erd.md). Mọi mục đã chốt (người dùng 20/11/2026, hoặc duyệt đề xuất mặc định 21/11/2026 — nhãn `Q-nn` chỉ nguồn quyết định, xem [`../README.md`](../README.md) §8; riêng trường **Màu** (MH-US-02) người dùng chốt 23/11/2026, các điểm gắn `⏳ Q-41…Q-44` chưa duyệt, đề xuất mặc định ở [`../README.md`](../README.md) §7); `⏳ Q-nn` là phần còn mở.

| | |
| --- | --- |
| **Phân loại** | Module (menu của dự án `trung-tam-day-them`) |
| **Ngày** | 2026-11-20 · bổ sung trường Màu 2026-11-23 · bổ sung xem chi tiết, nhập tệp 2026-11-23 |
| **Trạng thái** | Đã chốt, chưa thi công — câu hỏi nghiệp vụ của menu đã duyệt 21/11/2026 (README §8); trường Màu: phần cốt lõi người dùng chốt 23/11/2026, còn Q-41…Q-44 mở (README §7); xem chi tiết, nhập tệp: chốt 23/11/2026, chi tiết đã duyệt (Q-45…Q-52, README §8 mục H) |

## 1. Bối cảnh và phạm vi

Danh mục **dùng chung** (Toán, Văn, Anh…) để lớp học và giáo viên chọn từ danh mục thay vì gõ tay.

**Có:** danh sách, thêm, sửa, xoá môn; **màu phân loại** của môn (MH-US-02); **xem chi tiết** (MH-US-03); **nhập hàng loạt từ tệp Excel** (MH-US-04).

**KHÔNG:** chương trình học, giáo trình · phân nhóm môn · màu tự do ngoài bộ 6 tông · **xuất** môn ra tệp · nhập tệp để **cập nhật** hay xoá môn có sẵn (CH-BR-09) · hiện lớp, giáo viên đang dùng môn trong hộp chi tiết · **cách máy chủ chọn màu cụ thể** (thuật toán): thuộc ADR của kiến trúc sư, spec chỉ nêu mức nghiệp vụ.

## 2. User Story

### MH-US-01 — Quản lý danh mục môn học

> Là quản trị, tôi muốn có danh mục môn học dùng chung, để lớp và giáo viên chọn từ danh mục.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| MH-AC-01.1 | Danh mục rỗng | Thêm `Toán` | CH-TB-01; môn hiện trong danh sách và trong ô chọn môn của lớp, giáo viên |
| MH-AC-01.2 (Q-16) | Đã có `Toán` | Thêm lại `Toán` (hoặc `toán`) | Lưu được; danh sách có hai dòng môn cùng tên, mỗi dòng là một môn riêng |
| MH-AC-01.3 | Form Thêm | Để trống Tên môn | Không lưu; CH-TB-04 |
| MH-AC-01.4 | Môn `Toán` có lớp `Toán 9A` | Sửa tên thành `Toán nâng cao` | Lớp `Toán 9A` hiển thị môn `Toán nâng cao` (cùng một môn, không tạo môn mới) |
| MH-AC-01.5 (Q-15) | Môn `Toán` đang được một lớp dùng | Xoá | Không xoá; CH-TB-06 |
| MH-AC-01.6 | Tài khoản chỉ có `trung-tam.subjects.read` | Mở màn | Xem được; **không** có Thêm, Sửa, Xoá |

### MH-US-02 — Màu phân loại của môn

> Là quản trị, tôi muốn mỗi môn học có một màu riêng cố định, để nhìn nhãn môn ở danh sách lớp, báo cáo và các màn khác là nhận ra ngay môn nào, kể cả khi môn đổi tên.

Màu là một trong **6 tông** của bộ màu phân loại (người dùng chốt 23/11/2026). Tên gọi và giá trị của 6 tông do `design-expert` / ADR khai; spec này chỉ gọi là "tông".

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| MH-AC-02.1 (⏳ Q-42) | Danh mục rỗng | Thêm `Toán`, không chọn màu, Lưu | CH-TB-01; môn `Toán` có đúng **một** màu thuộc 6 tông, hiện ở danh sách môn |
| MH-AC-02.2 | Đã có `Toán` tông A (các tông khác chưa môn nào dùng) | Thêm `Văn`, không chọn màu | `Văn` có màu **khác** tông A |
| MH-AC-02.3 | Đã có 6 môn, mỗi môn một tông khác nhau (đã dùng hết 6 tông) | Thêm môn thứ 7, không chọn màu | Lưu được, **không** báo lỗi; môn thứ 7 có màu là một trong 6 tông, nên trùng màu với ít nhất một môn khác (MH-BR-08) |
| MH-AC-02.4 | Form Thêm | Chọn tay tông C, Lưu | Môn lưu đúng tông C; máy chủ **không** đổi sang tông khác |
| MH-AC-02.5 | Môn `Toán` tông A, có lớp `Toán 9A` | Form Sửa: đổi màu sang tông B, Lưu | CH-TB-02; nhãn môn `Toán` ở danh sách môn, danh sách lớp (dòng `Toán 9A`) và báo cáo hiện tông B ở lần hiển thị kế tiếp |
| MH-AC-02.6 | Môn `Toán` tông A | Form Sửa: đổi tên thành `Toán nâng cao`, **không đụng ô màu**, Lưu | Môn vẫn tông A (MH-BR-07) |
| MH-AC-02.7 (⏳ Q-41) | `Toán` tông A, `Văn` tông B, còn tông chưa môn nào dùng | Sửa `Văn` sang tông A, Lưu | Lưu được, không chặn, không báo lỗi; hai môn cùng tông A |
| MH-AC-02.8 (⏳ Q-42) | Form Sửa của môn đang có màu | Bỏ chọn màu (để ô màu trống), Lưu | Không lưu; CH-TB-04 chỉ ô Màu; màu cũ của môn không đổi |
| MH-AC-02.9 | Yêu cầu tạo hoặc sửa môn gửi thẳng tới máy chủ với màu **không thuộc 6 tông** | Gửi | Từ chối, không lưu; MH-TB-02 |
| MH-AC-02.10 | Tài khoản chỉ có `trung-tam.subjects.read` | Mở màn Môn học | Thấy màu của từng môn; **không** đổi được màu (không có Sửa) |
| MH-AC-02.11 | Tài khoản có `trung-tam.subjects.create`, không có `trung-tam.subjects.update` | Thêm môn chọn tay một tông; sau đó mở môn đó | Thêm được với tông đã chọn; **không** có Sửa nên không đổi màu được |

### MH-US-03 — Xem chi tiết môn học

> Là quản trị, tôi muốn mở một môn ra xem đầy đủ mà không sợ sửa nhầm, để biết tên và màu của môn.

Luật chung và AC của mọi menu: [`../README.md`](../README.md) CH-US-02 (CH-AC-02.1…02.10, CH-BR-06…08). Dưới đây là phần riêng của Môn học. **Hoãn:** việc hiện **màu** trong hộp chi tiết thuộc lượt Màu môn học, tách riêng làm sau (người dùng duyệt 23/11/2026, theo spec màn); lượt này hộp chi tiết chỉ có Tên môn và thông tin hệ thống.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| MH-AC-03.1 | Môn `Toán` | Bấm icon xem của `Toán` | Hộp chỉ đọc hiện Tên môn `Toán`; nhóm thông tin hệ thống có Ngày tạo (CH-AC-02.4) |
| MH-AC-03.2 | Môn `Toán` vừa được sửa tên thành `Toán nâng cao` | Bấm icon xem | Tên môn `Toán nâng cao` |
| MH-AC-03.3 | Tài khoản chỉ có `trung-tam.subjects.read` | Bấm icon xem | Thấy tên môn; **không** có nút Sửa (CH-AC-02.6) |

### MH-US-04 — Nhập môn học từ tệp Excel

> Là quản trị, tôi muốn nhập danh sách môn học từ một tệp Excel, để lập danh mục môn ban đầu nhanh, trước khi nhập giáo viên theo tên môn.

Luồng, thông báo, tệp dòng lỗi, giới hạn, quyền: [`../README.md`](../README.md) CH-US-03 (CH-AC-03.1…03.15, CH-BR-09…17). Dưới đây là phần riêng của Môn học.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| MH-AC-04.1 (Q-48) | Hộp nhập Môn học | Tải tệp mẫu | Dòng tiêu đề có đúng **một** cột `Tên môn`; **không** có cột `Màu`. Tên tệp `mon-hoc-mau-nhap.xlsx` |
| MH-AC-04.2 (Q-48) | Danh mục môn rỗng | Nhập tệp ba dòng `Toán`, `Văn`, `Anh` | Thêm đủ ba môn. *Vế màu — hoãn theo lượt Màu môn học:* mỗi môn có đúng một màu thuộc 6 tông (MH-BR-04), do máy chủ tự gán (MH-BR-05), ba môn có ba màu khác nhau; chưa kiểm ở lượt này |
| MH-AC-04.3 | Tệp có dòng Tên môn để trống | Nhập | Dòng lỗi, không thêm; cột Lỗi nêu `Tên môn` bắt buộc (CH-TB-04) |
| MH-AC-04.4 | Tệp có dòng Tên môn dài 101 ký tự | Nhập | Dòng lỗi, cột Lỗi nêu `Tên môn` quá dài; trần độ dài: ⏳ Q-24 (hiện 100) |
| MH-AC-04.5 (Q-46) | Đã có môn `Toán` | Nhập tệp một dòng `toán` | Dòng lỗi CH-TB-16, không thêm môn thứ hai; môn `Toán` có sẵn **không đổi** (kể cả màu). Khác với form Thêm vẫn cho trùng tên (MH-AC-01.2) |
| MH-AC-04.6 (Q-46) | Danh mục rỗng | Nhập tệp có dòng 1 `Văn`, dòng 2 `văn` | Dòng 1 thêm được; dòng 2 là dòng lỗi CH-TB-16 |
| MH-AC-04.7 | Tài khoản có `trung-tam.subjects.create` nhưng không có `trung-tam.subjects.import` | Nhìn thanh công cụ | **Không** có nút Nhập (CH-AC-03.2) |
| MH-AC-04.8 (Q-48) | Tệp có thêm cột `Màu` | Nhập | Các dòng vẫn nhập; cột `Màu` không thuộc cột của tệp nhập nên bị bỏ qua, CH-TB-15 nêu tên cột `Màu` (CH-BR-10). *Vế "màu do máy chủ tự gán, không theo cột" — hoãn theo lượt Màu môn học*, chưa kiểm ở lượt này |

## 3. Business Rule

> **Hoãn theo lượt Màu môn học** (người dùng chốt 23/11/2026: màu tách làm sau; API Môn học chưa có màu). Các vế về màu ở MH-US-02, MH-BR-04…09, MH-AC-04.2, MH-AC-04.8, MH-BR-11 là spec đã chốt nhưng **chưa thi công và chưa kiểm** ở lượt hiện tại; luật vẫn giữ để lượt Màu dùng.

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| MH-BR-01 | Tên môn: bắt buộc; **được trùng** tên môn khác trong cùng trung tâm (người dùng chốt 21/11/2026, đổi so với bản duyệt đầu — README §8 Q-16). Mã `MH-TB-01` (từng là "tên môn trùng") **bỏ, không dùng lại** | Thiếu: CH-TB-04 | Chốt 21/11/2026 (Q-16) |
| MH-BR-02 | Đổi tên môn áp cho mọi lớp, giáo viên đang dùng môn đó (cùng một môn) | — | Hệ quả của việc lớp trỏ tới môn |
| MH-BR-03 | Môn đang được lớp hoặc giáo viên dùng không xoá được (`CH-BR-03`) | CH-TB-06 | Chốt 21/11/2026 (Q-15) |
| MH-BR-04 (hoãn theo lượt Màu) | Mỗi môn **luôn có đúng một màu**, thuộc một trong **6 tông** của bộ màu phân loại; không có môn không màu | Màu ngoài 6 tông: MH-TB-02 | Chốt 23/11/2026 (người dùng) |
| MH-BR-05 (hoãn theo lượt Màu) | Tạo môn mà người dùng **không chọn màu** thì máy chủ **tự gán một màu**, ưu tiên màu ít được các môn hiện có dùng, để mỗi môn có một màu riêng khi còn tông chưa dùng. Cách chọn cụ thể: ADR kiến trúc sư (không thuộc spec) | — | Chốt 23/11/2026 (người dùng: máy chủ cấp màu lần lượt khi tạo môn); mức nghiệp vụ |
| MH-BR-06 | Người dùng **sửa được màu** của môn ở form Thêm (chọn tay thay cho màu tự gán) và form Sửa. Màu người dùng chọn được giữ nguyên, máy chủ không tự đổi lại. Chọn màu lúc Thêm cần quyền Thêm, sửa màu cần quyền Sửa (mục 4) | Thiếu quyền: như CH-BR-04 | Chốt 23/11/2026 (người dùng) |
| MH-BR-07 | Màu **thuộc về môn, không đổi khi đổi tên môn**; chỉ đổi khi người dùng sửa màu (MH-BR-06). Mở rộng MH-BR-02 | — | Chốt 23/11/2026 (người dùng) |
| MH-BR-08 (⏳ Q-41) | Mục tiêu là **mỗi môn một màu riêng**. Khi có **trên 6 môn** thì trùng màu là bắt buộc nên **được phép**. Khi còn tông chưa dùng, người dùng chọn tay màu môn khác đang dùng vẫn **được lưu, không chặn** (đề xuất mặc định) | — | Phần "trên 6 môn": chốt 23/11/2026; phần "còn tông chưa dùng": ⏳ Q-41 |
| MH-BR-09 (⏳ Q-44) | Màu dùng để **tô nhãn môn ở mọi chỗ hiện tên môn** (danh sách lớp, báo cáo, và các chỗ khác); đổi màu môn thì mọi chỗ đổi theo vì chung một môn. Danh sách chỗ hiển thị cụ thể: `ui-spec.md` (chưa viết) | — | Chốt 23/11/2026 (người dùng); chỗ chỉ hiện chữ thuần: ⏳ Q-44 |
| MH-BR-10 (⏳ Q-43) | Màu chỉ phục vụ **hiển thị**: không là cột của tệp xuất (danh sách lớp xuất tên môn bằng chữ, CH-BR-05), không là điều kiện tìm, lọc, sắp xếp. Môn **không có xuất** tệp; nhập tệp có từ 23/11/2026 nhưng **không** có cột màu (MH-BR-11, Q-48) | — | Đề xuất mặc định, chưa duyệt (Q-43); phần nhập: Q-48 |
| MH-BR-11 (Q-48) | **Cột tệp nhập** của Môn học = các trường của form Thêm **trừ Màu**: `Tên môn` (**bắt buộc**). Màu của môn nhập vào do máy chủ tự gán như thêm không chọn màu (MH-BR-05; *vế màu hoãn theo lượt Màu môn học*); muốn đổi thì sửa ở form Sửa (MH-BR-06). Mọi luật MH-BR-01 áp cho từng dòng | Thiếu cột `Tên môn`: CH-TB-14. Dòng sai: dòng lỗi | Chốt 23/11/2026 (G-3); phần bỏ cột Màu: Q-48 |
| MH-BR-12 (Q-46) | **Nhận diện dòng trùng khi nhập**: hai môn là một khi giống nhau `Tên môn` (không phân biệt hoa/thường, bỏ khoảng trắng hai đầu, có phân biệt dấu). Chỉ so với môn chưa xoá và các dòng **đã thêm** trước đó trong cùng tệp. Đây là **ngoại lệ chỉ của đường nhập** so với MH-BR-01 (form Thêm vẫn cho trùng tên) — người dùng đã chốt | CH-TB-16 | Q-46 (người dùng chốt 23/11/2026; ngoại lệ chỉ của đường nhập so với Q-16) |

## 4. Quyền

| Hành động | Khoá |
| --- | --- |
| Xem (danh sách, **hộp chi tiết**) | `trung-tam.subjects.read` |
| Thêm | `trung-tam.subjects.create` |
| Sửa (nút Sửa trong hộp chi tiết) | `trung-tam.subjects.update` |
| Xoá | `trung-tam.subjects.delete` |
| Nhập từ tệp (tải tệp mẫu, nhập) — cần **kèm** `trung-tam.subjects.create` (CH-BR-15, Q-50). **Khoá mới**, chưa có ở danh mục quyền của module | `trung-tam.subjects.import` |

## 5. Dữ liệu

Bảng **`subject`** thuộc menu này. Cột chung và quy ước: [`../erd.md`](../erd.md) §1.

| Cột | Kiểu | Bắt buộc | Ghi chú |
| --- | --- | --- | --- |
| `name` | `varchar(100)` | Có | MH-BR-01; `core.vi_vn`; **không** unique |
| `color` | (kiểu và 6 giá trị do ADR kiến trúc sư chốt) | Có | MH-BR-04…08; luôn có giá trị, một trong 6 tông; **không** unique (trùng được — MH-BR-08). Tên cột là gợi ý, chốt khi thi công |

Không có ràng buộc duy nhất trên `name` (MH-BR-01) và trên `color` (MH-BR-08).

## 6. Thông báo riêng của menu

Dùng các mã `CH-TB` chung ở [`../README.md`](../README.md) §5, cộng một thông báo riêng. `MH-TB-01` đã bỏ, không dùng lại cho nghĩa khác.

| # | Tình huống | Người dùng cần hiểu điều gì |
| --- | --- | --- |
| MH-TB-02 | Màu không thuộc 6 tông của bộ màu (MH-BR-04) | Màu không hợp lệ; chọn lại một trong các tông có sẵn |

## 7. Câu hỏi còn mở

Toàn bộ ở [`../README.md`](../README.md) §7 (còn mở); quyết định đã chốt: §8. Liên quan menu này: Q-24 (phần độ dài `varchar` của bảng dữ liệu) · Q-41 (trùng màu khi còn tông chưa dùng) · Q-42 (ô Màu ở form: bắt buộc hay không) · Q-43 (màu có vào tệp xuất, tìm, lọc không) · Q-44 (chỗ hiện tên môn chỉ là chữ). Đã duyệt 23/11/2026 (§8 mục H): Q-45 (luồng nhập) · Q-46 (nhận diện dòng trùng, ngoại lệ so với trùng tên môn) · Q-48 (cột tệp, không cột Màu) · Q-49 (giới hạn tệp) · Q-50 (quyền nhập) · Q-51, Q-52 (hộp chi tiết).
