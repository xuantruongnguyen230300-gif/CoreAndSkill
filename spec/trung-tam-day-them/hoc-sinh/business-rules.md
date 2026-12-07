---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Menu Học sinh — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `HS-`. Tổng quan, vai trò, luật chung `CH-`, câu hỏi mở: [`../README.md`](../README.md). Sơ đồ quan hệ: [`../erd.md`](../erd.md). Mọi mục đã chốt (người dùng 20/11/2026, hoặc duyệt đề xuất mặc định 21/11/2026 — nhãn `Q-nn` chỉ nguồn quyết định, xem [`../README.md`](../README.md) §8); `⏳ Q-nn` là phần còn mở.

| | |
| --- | --- |
| **Phân loại** | Module (menu của dự án `trung-tam-day-them`) |
| **Ngày** | 2026-11-20 · sửa 2026-11-23 (bỏ trường "Trường", xem chi tiết, nhập tệp) |
| **Trạng thái** | Đã chốt, chưa thi công — câu hỏi nghiệp vụ của menu đã duyệt 21/11/2026 (README §8); phần 23/11/2026: bỏ trường "Trường", xem chi tiết, nhập tệp đã chốt, chi tiết đã duyệt (Q-45…Q-52, README §8 mục H) |

## 1. Bối cảnh và phạm vi

Giáo vụ cần hồ sơ học sinh số hoá thay sổ ghi tay, để có đúng người mà ghi danh, điểm danh, thu tiền.

**Có:** danh sách (tìm, lọc theo trạng thái), thêm, sửa (kể cả đổi trạng thái), xoá; **xem chi tiết** (HS-US-02); **nhập hàng loạt từ tệp Excel** (HS-US-03); xuất danh sách; hồ sơ gồm họ tên, ngày sinh, lớp phổ thông, phụ huynh (tên + SĐT), ghi chú, trạng thái. (Hồ sơ **không** còn trường "Trường" — HS-BR-05.)

**KHÔNG:** điểm số, nhận xét · mã học sinh riêng (Q-13) · **trường phổ thông** của học sinh (bỏ 23/11/2026, HS-BR-05) · nhập tệp để **cập nhật** hay xoá học sinh có sẵn (CH-BR-09) · xem công nợ của học sinh (menu Học phí) · lớp đang học (menu Ghi danh) — cả hai cũng **không** hiện trong hộp chi tiết.

Thuật ngữ **Học sinh**: người học ở trung tâm, có ba trạng thái **Đang học** / **Bảo lưu** / **Nghỉ**. **Lớp phổ thông** ≠ Lớp học của trung tâm (README §3).

## 2. User Story

### HS-US-01 — Quản lý hồ sơ học sinh

> Là giáo vụ, tôi muốn lập và cập nhật hồ sơ học sinh, để thay sổ ghi tay và có đúng người để ghi danh, điểm danh, thu tiền.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| HS-AC-01.1 | Form Thêm học sinh | Nhập Họ tên `Nguyễn Văn An`, Phụ huynh `Nguyễn Thị Lan`, SĐT phụ huynh `0912345678`, bấm Lưu | CH-TB-01; `Nguyễn Văn An` xuất hiện trong danh sách với trạng thái `Đang học` |
| HS-AC-01.2 | Form Thêm, Họ tên để trống | Bấm Lưu | Không lưu; CH-TB-04 ở ô Họ tên |
| HS-AC-01.3 (Q-12) | Đã có `Nguyễn Văn An` sinh 12/03/2015 | Thêm tiếp `Nguyễn Văn An` sinh 05/07/2014 | Lưu được; danh sách hiện **cả hai** dòng, không gộp |
| HS-AC-01.4 | Danh sách có `Nguyễn Văn An` | Gõ `nguyen van an` vào ô tìm | Hiện `Nguyễn Văn An` (không phân biệt hoa/thường và dấu) |
| HS-AC-01.5 | Danh sách có học sinh `Bảo lưu` và `Đang học` | Lọc Trạng thái = `Bảo lưu` | Chỉ hiện học sinh `Bảo lưu` |
| HS-AC-01.6 | Chưa có học sinh nào | Mở màn | CH-TB-09 có nút Thêm khi có quyền thêm; khác với không có kết quả tìm (CH-TB-10) |
| HS-AC-01.7 (Q-08) | `Nguyễn Văn An` còn một ghi danh chưa có ngày ra | Sửa Trạng thái thành `Bảo lưu`, bấm Lưu | Hỏi (HS-TB-01) có đóng ghi danh đang mở không; chọn *đóng* → ghi danh có ngày ra (mặc định theo HS-BR-04); chọn *giữ* → trạng thái đổi, ghi danh không đổi |
| HS-AC-01.8 (Q-15) | `Nguyễn Văn An` chưa có ghi danh nào | Xoá, đồng ý ở hộp xác nhận (CH-TB-05) | CH-TB-03; học sinh biến khỏi danh sách |
| HS-AC-01.9 (Q-15) | `Nguyễn Văn An` đã có ít nhất một ghi danh | Xoá | Không xoá; CH-TB-06 gợi ý chuyển trạng thái `Nghỉ` |
| HS-AC-01.10 | Form Sửa đã đổi vài ô | Bấm Huỷ | Hỏi CH-TB-08; bỏ thì dữ liệu cũ nguyên vẹn |
| HS-AC-01.11 | Tài khoản chỉ có `trung-tam.students.read` | Mở màn | Xem, tìm, lọc được; **không** có Thêm, Sửa, Xoá |
| HS-AC-01.12 | Hôm nay là 21/11/2026; form Thêm hoặc Sửa | Nhập Ngày sinh 22/11/2026, bấm Lưu | Không lưu; HS-TB-02 ở ô Ngày sinh. Ngày sinh 21/11/2026 (hôm nay) lưu được |
| HS-AC-01.13 (Q-34) | Hôm nay 21/11/2026; An có hai ghi danh mở, vào 15/09/2026 và vào 05/12/2026 (ngày vào ở tương lai) | Chuyển An sang `Nghỉ`, chọn đóng ghi danh, không nhập ngày ra | Cả hai ghi danh có ngày ra **05/12/2026** (muộn hơn giữa hôm nay 21/11/2026 và ngày vào muộn nhất 05/12/2026) |
| HS-AC-01.14 (Q-34) | Hôm nay 21/11/2026; An có một ghi danh mở, vào 15/09/2026 | Chuyển An sang `Bảo lưu`, chọn đóng ghi danh, không nhập ngày ra | Ghi danh có ngày ra **21/11/2026** (hôm nay muộn hơn ngày vào) |
| HS-AC-01.15 (Q-35) | An có ghi danh mở vào 15/09/2026, đã điểm danh buổi 30/09/2026 | Chuyển An sang `Nghỉ`, chọn đóng ghi danh, nhập ngày ra 25/09/2026 | Không đóng được; GD-TB-05 nêu **1** buổi bị ảnh hưởng (GD-BR-07). **Không lưu gì cả** (Q-37): trạng thái An vẫn `Đang học`, ghi danh không đổi; An sửa ngày ra (30/09/2026 trở đi) hoặc chọn *giữ* ghi danh thì lưu được |
| HS-AC-01.16 (Q-40) | `Nguyễn Văn An`, trạng thái `Đang học`, ngày sinh 05/03/2012; tài khoản có `trung-tam.students.export` | Xuất danh sách | Tệp có tiêu đề cột bằng tiếng Việt; dòng của An: trạng thái `Đang học`, ngày sinh `05/03/2012` (không `Active`, không `2012-03-05`) |
| HS-AC-01.17 (HS-BR-05) | Màn Học sinh, tài khoản có đủ quyền Thêm, Sửa, Xuất | Mở form Thêm; mở form Sửa; nhìn các cột của bảng danh sách; xuất danh sách | **Không** có ô nào tên "Trường" ở cả hai form; **không** có cột "Trường" ở bảng; tệp xuất **không** có cột "Trường". Vẫn có ô, cột, cột xuất **Lớp phổ thông** |

**Ca biên:** họ tên có dấu tiếng Việt; hai học sinh trùng họ tên; SĐT phụ huynh trống; học sinh đã xoá mềm không hiện trong danh sách và ô chọn.

### HS-US-02 — Xem chi tiết học sinh

> Là giáo vụ, tôi muốn mở một học sinh ra xem đầy đủ hồ sơ mà không sợ sửa nhầm, để tra nhanh thông tin liên hệ phụ huynh.

Luật chung và AC của mọi menu: [`../README.md`](../README.md) CH-US-02 (CH-AC-02.1…02.10, CH-BR-06…08). Dưới đây là phần riêng của Học sinh.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| HS-AC-02.1 | `Nguyễn Văn An`, ngày sinh 12/03/2015, lớp phổ thông `6A2`, phụ huynh `Nguyễn Thị Lan`, SĐT `0912345678`, ghi chú `Học buổi tối`, trạng thái `Bảo lưu` | Bấm icon xem của An | Hộp chỉ đọc hiện đủ: Họ tên `Nguyễn Văn An`, Ngày sinh `12/03/2015`, Lớp phổ thông `6A2`, Phụ huynh `Nguyễn Thị Lan`, SĐT phụ huynh `0912345678`, Ghi chú `Học buổi tối`, Trạng thái `Bảo lưu` (nhãn tiếng Việt, không `on_hold`); **không** có ô Trường |
| HS-AC-02.2 | Học sinh chỉ có Họ tên, các trường khác trống | Bấm icon xem | Chỉ Họ tên và Trạng thái có giá trị; các ô còn lại trống (CH-AC-02.7) |
| HS-AC-02.3 | Tài khoản chỉ có `trung-tam.students.read` | Bấm icon xem rồi nhìn nút trong hộp | Xem được mọi trường; **không** có nút Sửa (CH-AC-02.6) |

### HS-US-03 — Nhập học sinh từ tệp Excel

> Là giáo vụ, tôi muốn nhập danh sách học sinh từ một tệp Excel, để không phải gõ từng em khi mở lớp hay chuyển từ sổ tay sang hệ thống.

Luồng, thông báo, tệp dòng lỗi, giới hạn, quyền: [`../README.md`](../README.md) CH-US-03 (CH-AC-03.1…03.15, CH-BR-09…17). Dưới đây là phần riêng của Học sinh.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| HS-AC-03.1 (Q-48) | Hộp nhập Học sinh | Tải tệp mẫu | Dòng tiêu đề có đúng sáu cột: `Họ tên`, `Ngày sinh`, `Lớp phổ thông`, `Phụ huynh`, `SĐT phụ huynh`, `Ghi chú`; **không** có cột `Trường`; **không** có cột `Trạng thái`. Tên tệp `hoc-sinh-mau-nhap.xlsx` |
| HS-AC-03.2 | Tệp một dòng, chỉ có Họ tên `Lê Văn Cường` | Nhập | Thêm được; `Lê Văn Cường` trong danh sách với trạng thái `Đang học` (HS-BR-01) |
| HS-AC-03.3 | Tệp có dòng với Họ tên để trống, các ô khác có giá trị | Nhập | Dòng đó là dòng lỗi, **không** thêm; cột **Lỗi** của tệp dòng lỗi nêu cột `Họ tên` bắt buộc (CH-TB-04) |
| HS-AC-03.4 | Hôm nay 23/11/2026; tệp có dòng Ngày sinh `24/11/2026` và dòng Ngày sinh `23/11/2026` | Nhập | Dòng `24/11/2026` là dòng lỗi (HS-TB-02), không thêm; dòng `23/11/2026` được thêm |
| HS-AC-03.5 | Tệp có dòng Ngày sinh `12/03/2015` và dòng Ngày sinh `abc` | Nhập | Dòng `12/03/2015` thêm với ngày sinh 12/03/2015; dòng `abc` là dòng lỗi, cột Lỗi nêu cột `Ngày sinh` không đọc được |
| HS-AC-03.6 | Tệp có dòng SĐT phụ huynh là chữ `0912345678` và dòng khác mà ô SĐT là **số** `912345678` (Excel đã làm mất số 0 đầu) | Nhập | Hai học sinh có SĐT phụ huynh lần lượt `0912345678` và `912345678` — hệ thống **không** tự thêm số 0 đầu đã mất |
| HS-AC-03.7 (Q-48) | Tệp là tệp xuất danh sách học sinh (có cột `Trạng thái` với giá trị `Nghỉ`) | Nhập lại | Học sinh được thêm với trạng thái `Đang học` (không theo cột); CH-TB-15 nêu cột `Trạng thái` bị bỏ qua |
| HS-AC-03.8 | Tệp cũ còn cột `Trường` | Nhập | Các dòng vẫn nhập; CH-TB-15 nêu cột `Trường` bị bỏ qua |
| HS-AC-03.9 (Q-46) | Đã có `Nguyễn Văn An`, ngày sinh 12/03/2015, SĐT phụ huynh `0912345678` | Nhập tệp có ba dòng: (a) `Nguyễn Văn An`, 05/07/2014; (b) `Nguyễn Văn An`, 12/03/2015, SĐT `0912345678`; (c) `Nguyễn Văn An`, 12/03/2015, SĐT `0999999999` | (a) thêm được (khác ngày sinh); (b) là dòng lỗi CH-TB-16 (trùng cả họ tên, ngày sinh, SĐT); (c) thêm được (khác SĐT). Học sinh `Nguyễn Văn An` ban đầu **không đổi** |
| HS-AC-03.10 (Q-46) | Đã có `Nguyễn Văn An` **không** ngày sinh, **không** SĐT | Nhập dòng chỉ có Họ tên `nguyễn văn an` | Là dòng lỗi CH-TB-16 (ô trống giống ô trống; hoa/thường không phân biệt) |
| HS-AC-03.11 | Tệp có dòng Họ tên dài 201 ký tự | Nhập | Dòng lỗi, cột Lỗi nêu `Họ tên` quá dài; trần độ dài: ⏳ Q-24 (hiện 200) |
| HS-AC-03.12 | Tài khoản có `trung-tam.students.create` nhưng không có `trung-tam.students.import` | Nhìn thanh công cụ | **Không** có nút Nhập (CH-AC-03.2) |

**Ca biên:** tên có dấu tiếng Việt trong tệp CSV; học sinh đã bị xoá mềm có cùng họ tên, ngày sinh, SĐT với một dòng nhập — **không** coi là trùng, dòng được thêm (Q-46, CH-BR-14); tệp có hàng trăm dòng.

## 3. Business Rule

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| HS-BR-01 | Học sinh có ba trạng thái **Đang học**, **Bảo lưu**, **Nghỉ**. Học sinh mới mặc định `Đang học` | — | Chốt (ba trạng thái); mặc định chốt 21/11/2026 (Q-12) |
| HS-BR-02 | **Họ tên bắt buộc**; mọi trường còn lại (ngày sinh, lớp phổ thông, tên và SĐT phụ huynh, ghi chú) không bắt buộc. Trùng họ tên học sinh khác **hợp lệ**. Ngày sinh (nếu có) không ở tương lai | Thiếu Họ tên: CH-TB-04. Ngày sinh ở tương lai: HS-TB-02 ở ô Ngày sinh | Chốt 21/11/2026 (Q-12) |
| HS-BR-03 | Học sinh **đã có ghi danh** (kể cả đã có ngày ra) không xoá được; chuyển sang `Nghỉ` | CH-TB-06 | Chốt 21/11/2026 (Q-15) |
| HS-BR-04 | Đổi trạng thái sang `Bảo lưu` hoặc `Nghỉ` khi học sinh còn ghi danh mở thì **hỏi** có đóng các ghi danh đó không. Ngày ra sửa được; **nếu không nhập, mặc định = ngày muộn hơn giữa hôm nay và ngày vào muộn nhất của các ghi danh đang mở** của học sinh đó (một ngày chung cho các ghi danh được đóng). Ngày ra nhập tay vẫn phải qua `GD-BR-01` và `GD-BR-07`. Khoản phải thu đã tạo giữ nguyên. Quay lại học = ghi danh mới (luật ghi danh: `GD-BR-02`, `GD-BR-03`) | Ngày ra trước ngày vào: GD-TB-02. Làm buổi đã điểm danh nằm ngoài khoảng ngày: GD-TB-05, và **không lưu gì cả** — trạng thái học sinh cũng không đổi | Chốt 21/11/2026 (Q-08); ngày mặc định: Q-34; không lưu khi bị chặn: Q-37 |
| HS-BR-05 | Hồ sơ học sinh **không có trường "Trường"** (trường phổ thông): không ở form Thêm, Sửa, hộp chi tiết, bảng danh sách, tệp xuất, tệp nhập, cũng không lưu. Dữ liệu "Trường" đã nhập trước ngày này **mất** cùng với việc gỡ cột. **Lớp phổ thông** vẫn giữ | — | Chốt 23/11/2026 (G-1, người dùng chấp nhận mất dữ liệu) |
| HS-BR-06 (Q-48) | **Cột tệp nhập** của Học sinh = các trường của form Thêm: `Họ tên` (**bắt buộc**), `Ngày sinh`, `Lớp phổ thông`, `Phụ huynh` (tên phụ huynh), `SĐT phụ huynh`, `Ghi chú` (đều không bắt buộc). Trạng thái **không** là cột: học sinh nhập vào luôn `Đang học` (HS-BR-01). Mọi luật HS-BR-02 áp cho từng dòng | Thiếu cột `Họ tên`: CH-TB-14. Dòng sai: dòng lỗi | Chốt 23/11/2026 (G-3); chi tiết cột: Q-48 |
| HS-BR-07 (Q-46) | **Nhận diện dòng trùng khi nhập**: hai học sinh là một khi giống nhau cả `Họ tên`, `Ngày sinh`, `SĐT phụ huynh` (so họ tên và SĐT không phân biệt hoa/thường, bỏ khoảng trắng hai đầu, có phân biệt dấu; ô trống chỉ giống ô trống). Chỉ so với học sinh chưa xoá và với các dòng **đã thêm** trước đó trong cùng tệp. **Không** áp cho form Thêm (HS-BR-02: trùng họ tên hợp lệ) | CH-TB-16 | Q-46 (dựa cách nhận diện ở Q-13) |

## 4. Quyền

Khoá `trung-tam.students.<thao-tác>`; cơ chế ẩn nút theo `CH-BR-04`.

| Hành động | Khoá |
| --- | --- |
| Xem (danh sách, tìm, lọc, **hộp chi tiết**) | `trung-tam.students.read` |
| Thêm | `trung-tam.students.create` |
| Sửa (kể cả đổi trạng thái; nút Sửa trong hộp chi tiết) | `trung-tam.students.update` |
| Xoá | `trung-tam.students.delete` |
| Xuất danh sách (Q-23) | `trung-tam.students.export` |
| Nhập từ tệp (tải tệp mẫu, nhập) — cần **kèm** `trung-tam.students.create` (CH-BR-15, Q-50) | `trung-tam.students.import` |

## 5. Dữ liệu

Bảng **`student`** thuộc menu này. Cột chung (id, tenant_id, kiểm toán) và quy ước: [`../erd.md`](../erd.md) §1.

| Cột | Kiểu | Bắt buộc | Ghi chú |
| --- | --- | --- | --- |
| `full_name` | `varchar(200)` | Có | HS-BR-02; `core.vi_vn` |
| `birth_date` | `date` | Không | Không ở tương lai |
| `school_class` | `varchar(50)` | Không | Lớp phổ thông, nhập tự do (`9A2`); Q-12 |
| `parent_name` | `varchar(200)` | Không | Phụ huynh liên hệ — **một** người; Q-14 |
| `parent_phone` | `varchar(20)` | Không | |
| `note` | `varchar(1000)` | Không | Ghi chú |
| `status` | `varchar(20)` | Có | `studying` (Đang học) · `on_hold` (Bảo lưu) · `left` (Nghỉ); mặc định `studying`; `ck_student_status` |

**Cột bị gỡ (23/11/2026, HS-BR-05):** cột `school_name` (Trường phổ thông) bị xoá khỏi bảng bằng **migration tiến**; dữ liệu cột này đã nhập **mất** — người dùng chấp nhận. Tên cột `school_name` không dùng lại cho nghĩa khác.

Index gợi ý: `ix_student_tenant_status` (`tenant_id`, `status`) cho lọc trạng thái; backend-expert chốt. Không có unique nghiệp vụ (trùng họ tên hợp lệ).

## 6. Thông báo riêng của menu

Thông báo chung (thêm, sửa, xoá, ô trống, xác nhận, rỗng, **chi tiết không còn, nhập tệp**…): `CH-TB` ở README §5. Nhập tệp dùng lại HS-TB-02 (ngày sinh ở tương lai) và CH-TB-04 cho từng dòng — hiện ở cột **Lỗi** của tệp dòng lỗi.

| # | Tình huống | Người dùng cần hiểu điều gì |
| --- | --- | --- |
| HS-TB-01 | Đổi học sinh sang `Bảo lưu`/`Nghỉ` khi còn ghi danh mở | Hỏi có đóng ghi danh không; nêu các lớp liên quan |
| HS-TB-02 | Ngày sinh ở tương lai (HS-BR-02) | Ngày sinh không được ở tương lai; hiện ở ô Ngày sinh |

## 7. Câu hỏi còn mở

Toàn bộ ở [`../README.md`](../README.md) §7 (còn mở); quyết định đã chốt: §8. Liên quan menu này: Q-24 (phần độ dài `varchar` của bảng dữ liệu). Đã duyệt 23/11/2026 (§8 mục H): Q-45 (luồng nhập) · Q-46 (nhận diện dòng trùng) · Q-48 (cột tệp) · Q-49 (giới hạn tệp) · Q-50 (quyền nhập) · Q-51, Q-52 (hộp chi tiết). Đóng ghi danh từ màn Học sinh bị GD-TB-05 chặn: Q-37 đã chốt 21/11/2026.
