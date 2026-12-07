---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Menu Ghi danh — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `GD-`. Tổng quan, luật chung `CH-`, câu hỏi mở: [`../README.md`](../README.md). Sơ đồ quan hệ: [`../erd.md`](../erd.md). Mọi mục đã chốt (người dùng 20/11/2026, hoặc duyệt đề xuất mặc định 21/11/2026 — nhãn `Q-nn` chỉ nguồn quyết định, xem [`../README.md`](../README.md) §8); `⏳ Q-nn` là phần còn mở.

| | |
| --- | --- |
| **Phân loại** | Module (menu của dự án `trung-tam-day-them`) |
| **Ngày** | 2026-11-20 |
| **Trạng thái** | Đã chốt, chưa thi công — câu hỏi nghiệp vụ của menu đã duyệt 21/11/2026 (README §8) |

## 1. Bối cảnh và phạm vi

Giáo vụ xếp học sinh vào lớp để biết ai học lớp nào; ghi danh là cơ sở để điểm danh và tính khoản phải thu. Menu này là **chủ** của luật "ghi danh không chặn theo sĩ số".

**Có:** danh sách ghi danh (theo lớp, theo học sinh), ghi danh mới, ghi ngày ra, sửa ngày vào / ngày ra (kể cả mở lại ghi danh bằng cách xoá ngày ra), huỷ ghi danh nhầm.

**KHÔNG:** giới hạn sĩ số · tính tiền (menu Học phí) · điểm danh (menu Điểm danh) · chuyển lớp thành thao tác riêng (đổi lớp = đóng một ghi danh + mở ghi danh mới, GD-BR-05).

| Thuật ngữ | Nghĩa |
| --- | --- |
| Ghi danh | Việc xếp một học sinh vào một lớp, có **ngày vào** và **ngày ra** (trống = đang học). Một học sinh học nhiều lớp; một lớp nhiều học sinh |
| Ghi danh mở | Ghi danh chưa có ngày ra |
| Mở lại ghi danh | Xoá ngày ra của một ghi danh đã đóng, để ghi danh đó lại thành ghi danh mở |
| Ghi danh hiệu lực vào ngày D | Ngày vào ≤ D và (chưa có ngày ra hoặc ngày ra ≥ D) |

## 2. User Story

### GD-US-01 — Ghi danh học sinh vào lớp

> Là giáo vụ, tôi muốn xếp học sinh vào lớp với ngày vào, và ghi ngày ra khi học sinh thôi học lớp đó, để biết ai học lớp nào và tính đúng khoản phải thu.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| GD-AC-01.1 | Học sinh `Nguyễn Văn An` (Đang học), lớp `Toán 9A` | Ghi danh với ngày vào 15/09/2026 | CH-TB-01; An có trong danh sách học sinh của lớp, ngày ra trống |
| GD-AC-01.2 | An đã ghi danh `Toán 9A` | Ghi danh An vào lớp `Văn 9A` | Được; An đồng thời có hai lớp |
| GD-AC-01.3 | Lớp `Toán 9A` đã có 40 học sinh | Ghi danh học sinh thứ 41, 42… | Được; **không** có thông báo vượt sĩ số, không chặn |
| GD-AC-01.4 | An còn ghi danh mở ở `Toán 9A` | Ghi danh An vào `Toán 9A` lần nữa | Không tạo; GD-TB-01 |
| GD-AC-01.5 | Ghi danh An vào lớp, ngày vào 15/09/2026 | Đặt ngày ra 10/09/2026 | Không lưu; GD-TB-02 ở ô Ngày ra |
| GD-AC-01.6 | An có ghi danh `Toán 9A` từ 15/09/2026 | Đặt ngày ra 31/12/2026 | Lưu được; từ 01/01/2027 sĩ số lớp không tính An; lịch sử ghi danh của An vẫn còn |
| GD-AC-01.7 (Q-04) | An đã ra `Toán 9A` ngày 31/12/2026 | Ghi danh An vào `Toán 9A` ngày vào 01/03/2027 | Được; An có **hai** ghi danh ở lớp này trong lịch sử, tại mỗi thời điểm chỉ một ghi danh mở |
| GD-AC-01.8 (Q-08) | Học sinh `Bảo lưu` | Ghi danh vào lớp | Không lưu; GD-TB-03 |
| GD-AC-01.9 (Q-15) | Ghi danh nhầm, chưa có điểm danh, chưa có khoản phải thu | Huỷ ghi danh (xoá), đồng ý CH-TB-05 | CH-TB-03; ghi danh biến mất |
| GD-AC-01.10 (Q-15) | Ghi danh đã có điểm danh hoặc khoản phải thu | Xoá | Không xoá; CH-TB-06 gợi ý ghi ngày ra |
| GD-AC-01.11 | Tài khoản chỉ có `trung-tam.enrollments.read` | Mở màn | Xem được; **không** có Ghi danh, Ghi ngày ra, Xoá |
| GD-AC-01.12 (Q-32) | An đã ra `Toán 9A` ngày 31/12/2026 | Ghi danh An vào `Toán 9A` với ngày vào 15/12/2026 | Không lưu; GD-TB-04 ở ô Ngày vào |
| GD-AC-01.13 (Q-32) | An đã ra `Toán 9A` ngày 31/12/2026 | Ghi danh An vào `Toán 9A` với ngày vào 31/12/2026 (bằng ngày ra) | Không lưu; GD-TB-04 ở ô Ngày vào. Ngày vào 01/01/2027 (sau ngày ra) thì lưu được |
| GD-AC-01.14 | An có ghi danh `Toán 9A` đã huỷ (xoá), ngày ra trống | Ghi danh An vào `Toán 9A` lần nữa | Được; ghi danh đã huỷ không tính là ghi danh mở, không có GD-TB-01 |
| GD-AC-01.15 (Q-33) | An có ghi danh `Toán 9A` đã đóng (ngày ra 31/12/2026); An đang `Bảo lưu` | Xoá ngày ra của ghi danh đó, Lưu | Không lưu; GD-TB-03. Sau khi chuyển An về `Đang học` thì xoá ngày ra được, ghi danh thành ghi danh mở |
| GD-AC-01.16 (Q-35) | An có ghi danh `Toán 9A` từ 15/09/2026, đã điểm danh các buổi 16/09, 23/09 và 30/09/2026 | Đặt ngày ra 25/09/2026 (buổi 30/09 nằm ngoài) | Không lưu; GD-TB-05 nêu **1** buổi đã điểm danh bị ảnh hưởng. Đặt ngày ra 30/09/2026 thì lưu được |
| GD-AC-01.17 (Q-35) | Như GD-AC-01.16 | Sửa ngày vào thành 20/09/2026 (buổi 16/09 nằm ngoài) | Không lưu; GD-TB-05 nêu **1** buổi bị ảnh hưởng |
| GD-AC-01.18 (Q-35) | An có ghi danh `Toán 9A` đã đóng, ngày ra 30/09/2026, buổi 30/09/2026 đã điểm danh | Xoá ngày ra (mở lại, An `Đang học`) hoặc dời ngày ra sang 31/10/2026 | Lưu được; khoảng ngày rộng ra nên không buổi nào nằm ngoài |
| GD-AC-01.19 (Q-36) | An có ghi danh `Toán 9A` đã đóng (15/09/2026–31/12/2026) và ghi danh mới cùng lớp vào 01/03/2027 | Xoá ngày ra của ghi danh cũ (mở lại), Lưu | Không lưu; GD-TB-04 ở ô Ngày ra, nêu ngày vào 01/03/2027 của ghi danh sau |
| GD-AC-01.20 (Q-36) | Như GD-AC-01.19 | Dời ngày ra của ghi danh cũ sang 01/03/2027 (bằng ngày vào ghi danh sau), Lưu | Không lưu; GD-TB-04. Dời sang 28/02/2027 thì lưu được |
| GD-AC-01.21 (Q-38) | An có ghi danh `Toán 9A` từ 15/09/2026, ngày ra trống, đã có khoản phải thu tháng 10/2026 | Đặt ngày ra 30/09/2026 (tháng 10/2026 không còn hiệu lực), Lưu | Lưu được (không có buổi điểm danh nào nằm ngoài); khoản tháng 10/2026 **giữ nguyên** số tiền và trạng thái, không bị xoá, không có cảnh báo |

**Ca biên:** lớp chưa có học sinh; học sinh đã xoá mềm không hiện trong ô chọn; lớp đã có ngày kết thúc (ghi danh với ngày vào sau ngày kết thúc của lớp: Q-31).

## 3. Business Rule

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| GD-BR-01 | Một học sinh học **nhiều lớp**, một lớp **nhiều học sinh**. Ghi danh có **ngày vào** (bắt buộc) và **ngày ra** (trống = đang học); ngày ra không trước ngày vào (bằng ngày vào là hợp lệ) | Ngày ra sai: GD-TB-02 | Chốt |
| GD-BR-02 | Tại một thời điểm, một học sinh chỉ có **một** ghi danh *mở* ở một lớp. Ra rồi vào lại = ghi danh **mới**; lịch sử giữ cả hai. Ngày vào của ghi danh mới phải **sau hẳn ngày ra** của ghi danh đã đóng trước đó của cùng học sinh ở cùng lớp — **bằng ngày ra là không hợp lệ** (để một học sinh không có hai dòng trong cùng một buổi điểm danh của lớp) | Còn ghi danh mở: GD-TB-01. Ngày vào không sau hẳn ngày ra lần trước: GD-TB-04 ở ô Ngày vào | Chốt 21/11/2026 (Q-04); "sau hẳn" — người dùng chốt, thay bản trước cho phép bằng ngày ra (Q-32) |
| GD-BR-03 | Chỉ ghi danh được học sinh trạng thái `Đang học`. **Mở lại** một ghi danh (xoá ngày ra) cũng đòi học sinh đang `Đang học`, như lúc ghi danh mới | GD-TB-03 | Chốt 21/11/2026 (Q-08); mở lại: Q-33 |
| GD-BR-04 | **Ghi danh không bị chặn theo sĩ số**, ở mọi lớp. Sĩ số chỉ để thống kê. **Từ 27/11/2026 (Q-66) menu Báo cáo nhanh đã bỏ và trang chủ doanh thu không có sĩ số lớp: hiện không có màn nào hiển thị sĩ số** — luật "không chặn theo sĩ số" vẫn giữ nguyên; định nghĩa sĩ số ở `BC-BR-03` (`bao-cao/`). | — | Chốt; hệ quả Q-66 |
| GD-BR-05 | **Đổi lớp giữa chừng** = đóng ghi danh lớp cũ (ngày ra) + mở ghi danh lớp mới (ngày vào). Hệ thống **không tự cắt hay chia tiền**: học phí theo `HP-BR-02`, `HP-BR-03` cho từng ghi danh; muốn miễn thì sửa số tiền khoản (`HP-BR-04`) | — | Chốt 21/11/2026 (Q-04) |
| GD-BR-06 | Ghi danh đã có điểm danh hoặc khoản phải thu không xoá được; chỉ ghi ngày ra (`CH-BR-03`) | CH-TB-06 | Chốt 21/11/2026 (Q-15) |
| GD-BR-07 | Sửa **ngày vào** hoặc **ngày ra** (kể cả ghi ngày ra lần đầu, và đóng ghi danh từ màn Học sinh — `HS-BR-04`) **không được làm một buổi đã điểm danh của ghi danh đó nằm ngoài khoảng ngày** của nó: buổi có ngày trước ngày vào, hoặc sau ngày ra (nếu có ngày ra). Xoá ngày ra không làm buổi nào nằm ngoài. Khi đóng ghi danh từ màn Học sinh bị chặn: **không lưu gì cả** — cả đổi trạng thái học sinh lẫn đóng ghi danh; người dùng sửa ngày ra hoặc chọn *giữ* ghi danh | GD-TB-05 nêu số buổi đã điểm danh bị ảnh hưởng | Chốt 21/11/2026 (Q-35; không lưu gì khi đóng từ màn Học sinh: Q-37, duyệt đề xuất mặc định) |
| GD-BR-08 | Luật "sau hẳn" của `GD-BR-02` áp cả khi **sửa** ghi danh có sẵn: sửa ngày vào / ngày ra (kể cả mở lại bằng cách xoá ngày ra) **không được làm khoảng ngày của ghi danh chồng lên, hoặc không còn sau hẳn**, ghi danh khác của cùng (học sinh, lớp) | GD-TB-04 | Chốt 21/11/2026 (Q-36, duyệt đề xuất mặc định) |
| GD-BR-09 | Sửa ngày vào / ngày ra của ghi danh **đã có khoản phải thu** không chặn và **không đổi khoản đã tạo** (giữ nguyên số tiền, trạng thái; không xoá) — như `HS-BR-04` | — | Chốt 21/11/2026 (Q-38, duyệt đề xuất mặc định) |

## 4. Quyền

| Hành động | Khoá |
| --- | --- |
| Xem danh sách ghi danh | `trung-tam.enrollments.read` |
| **Ghi danh** (Thêm) | `trung-tam.enrollments.create` |
| **Ghi ngày ra / sửa** (Sửa) | `trung-tam.enrollments.update` |
| Huỷ ghi danh nhầm (Xoá) | `trung-tam.enrollments.delete` |

## 5. Dữ liệu

Bảng **`enrollment`** thuộc menu này. Cột chung và quy ước: [`../erd.md`](../erd.md) §1.

| Cột | Kiểu | Bắt buộc | Ghi chú |
| --- | --- | --- | --- |
| `student_id` | `uuid` FK → `student` | Có | Menu Học sinh |
| `class_id` | `uuid` FK → `class` | Có | Menu Lớp học |
| `start_date` | `date` | Có | Ngày vào |
| `end_date` | `date` | Không | Ngày ra; trống = đang học; `>= start_date` (`ck_enrollment_dates`) |
| `note` | `varchar(500)` | Không | |

| Ràng buộc | Mục đích | Luật |
| --- | --- | --- |
| Unique `ux_enrollment_tenant_student_class_active` (`tenant_id`, `student_id`, `class_id`) `WHERE end_date IS NULL AND is_deleted = false` (hậu tố `_active`, [`../erd.md`](../erd.md) §1) | **Một** ghi danh mở **chưa huỷ** cho mỗi (học sinh, lớp); ghi danh nhầm đã huỷ (xoá mềm) không chặn ghi danh lại | GD-BR-02 |
| Index gợi ý `ix_enrollment_tenant_class` (`tenant_id`, `class_id`) | Sĩ số lớp, danh sách học sinh của lớp | — |
| Index gợi ý `ix_enrollment_tenant_student` (`tenant_id`, `student_id`) | Lớp của một học sinh | — |

Không có ràng buộc DB cho việc ngày vào của ghi danh mới phải sau hẳn ngày ra của ghi danh đã đóng cùng (học sinh, lớp), và cho việc buổi đã điểm danh nằm trong khoảng ngày của ghi danh; kiểm ở ứng dụng (GD-BR-02 và GD-BR-08, báo GD-TB-04; GD-BR-07, báo GD-TB-05).

## 6. Thông báo riêng của menu

| # | Tình huống | Người dùng cần hiểu điều gì |
| --- | --- | --- |
| GD-TB-01 | Ghi danh trùng | Học sinh còn một ghi danh mở ở lớp này |
| GD-TB-02 | Ngày ra trước ngày vào | Ngày ra phải không trước ngày vào |
| GD-TB-03 | Ghi danh học sinh không ở `Đang học` | Phải chuyển học sinh về `Đang học` trước |
| GD-TB-04 | Ngày vào của ghi danh mới trước hoặc bằng ngày ra của ghi danh đã đóng trước ở cùng lớp; hoặc sửa / mở lại ghi danh làm khoảng ngày chồng, không còn sau hẳn ghi danh khác cùng (học sinh, lớp) (GD-BR-08) | Ngày vào phải sau hẳn ngày ra của lần ghi danh trước ở lớp này (bằng ngày ra cũng không được); nêu ngày ra (hoặc ngày vào) của ghi danh kia; hiện ở ô ngày đang nhập / vừa sửa |
| GD-TB-05 | Sửa ngày vào / ngày ra làm buổi đã điểm danh nằm ngoài khoảng ngày | Không đổi được vì còn buổi đã điểm danh nằm ngoài khoảng ngày mới; nêu **số buổi** bị ảnh hưởng; hiện ở ô ngày vừa sửa |

## 7. Câu hỏi còn mở

Toàn bộ ở [`../README.md`](../README.md) §7 (còn mở); quyết định đã chốt: §8. Liên quan menu này: Q-24 (phần độ dài `varchar` của bảng dữ liệu). Sửa ngày và mở lại ghi danh: Q-36, Q-37, Q-38 đã chốt 21/11/2026 (§8 mục E).
