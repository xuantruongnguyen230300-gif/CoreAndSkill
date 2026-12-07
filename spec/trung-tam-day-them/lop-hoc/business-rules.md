---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Menu Lớp học — luật nghiệp vụ (kèm lịch học và học phí lớp theo tháng)

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `LH-`. Tổng quan, luật chung `CH-`, câu hỏi mở: [`../README.md`](../README.md). Sơ đồ quan hệ: [`../erd.md`](../erd.md). Mọi mục đã chốt (người dùng 20/11/2026, hoặc duyệt đề xuất mặc định 21/11/2026 — nhãn `Q-nn` chỉ nguồn quyết định, xem [`../README.md`](../README.md) §8); `⏳ Q-nn` là phần còn mở.

| | |
| --- | --- |
| **Phân loại** | Module (menu của dự án `trung-tam-day-them`) |
| **Ngày** | 2026-11-20 |
| **Trạng thái** | Đã chốt, chưa thi công — câu hỏi nghiệp vụ của menu đã duyệt 21/11/2026 (README §8); không còn câu hỏi mở (Q-29 đã đóng, README §8 mục F) |

## 1. Bối cảnh và phạm vi

Giáo vụ mở lớp với môn, giáo viên, lịch học (ca học), thời gian chạy; kế toán đặt **học phí cố định theo tháng** cho lớp. Học phí thường duy trì cả năm nên **kế thừa tháng trước** nếu không đổi. Menu này là **chủ** của luật học phí lớp và kế thừa; menu Học phí chỉ dùng kết quả.

**Có:** danh sách, thêm, sửa, xoá lớp; lịch học (nhiều dòng thứ + giờ); chọn môn, giáo viên; ngày bắt đầu/kết thúc; học phí lớp theo tháng.

**KHÔNG:** phòng học (không có thực thể phòng, lớp không gắn phòng — chốt 21/11/2026, README §8 Q-16) · ghi danh học sinh (menu Ghi danh) · điểm danh (menu Điểm danh) · khoản phải thu (menu Học phí) · kiểm trùng lịch giáo viên giữa các lớp (Q-19) · dạy bù, nghỉ lễ · giảm giá · học phí theo buổi.

| Thuật ngữ | Nghĩa |
| --- | --- |
| Lớp học | Lớp do trung tâm mở: một môn, không hoặc một giáo viên, có lịch, có học phí, có thời gian chạy |
| Lịch học | Các dòng *thứ trong tuần + giờ bắt đầu + giờ kết thúc* của một lớp |
| Học phí lớp | Số tiền **cố định theo tháng** của một lớp; có thể đổi từ một tháng nào đó trở đi |
| Mức học phí hiệu lực | Mức áp cho một tháng cụ thể sau khi kế thừa (LH-BR-05) |

## 2. User Story

### LH-US-01 — Mở và sửa lớp học

> Là giáo vụ, tôi muốn tạo lớp với môn, giáo viên, lịch học, thời gian chạy và học phí, để có lớp mà ghi danh và thu tiền.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| LH-AC-01.1 (Q-02, Q-17) | Đã có môn `Toán`, giáo viên `Trần Văn Bình` | Tạo lớp `Toán 9A`: lịch `Thứ ba 18:00–19:30` và `Thứ năm 18:00–19:30`, bắt đầu 01/09/2026, kết thúc để trống, học phí `800.000` | CH-TB-01; lớp hiện kèm môn, giáo viên, hai dòng lịch; học phí tháng 09/2026 là 800.000 |
| LH-AC-01.2 | Form Tạo lớp | Để trống Tên, hoặc Môn, hoặc Ngày bắt đầu, hoặc Học phí | Không lưu; CH-TB-04 ở đúng ô thiếu |
| LH-AC-01.3 | Form Tạo lớp | Ngày kết thúc 31/08/2026 trước ngày bắt đầu 01/09/2026 | Không lưu; LH-TB-01 ở ô Ngày kết thúc |
| LH-AC-01.4 | Một dòng lịch | Giờ kết thúc `17:00` không sau giờ bắt đầu `18:00` | Không lưu; LH-TB-02 ở dòng lịch đó |
| LH-AC-01.5 (Q-19) | Giáo viên `Trần Văn Bình` đã có lớp `Toán 9A` Thứ ba 18:00 | Tạo lớp khác cũng giáo viên đó, Thứ ba 18:00 | Lưu được, **không** cảnh báo, **không** chặn |
| LH-AC-01.6 | Lớp `Toán 9A` có học sinh ghi danh | Sửa tên lớp thành `Toán 9A1` | Mọi ghi danh, điểm danh, khoản phải thu của lớp hiển thị tên mới |
| LH-AC-01.7 (Q-15) | Lớp đã có ghi danh | Xoá | Không xoá; CH-TB-06 |
| LH-AC-01.8 | Danh sách lớp | Gõ `toan 9a` | Hiện lớp `Toán 9A` |
| LH-AC-01.9 (Q-18) | Giáo viên `Đã nghỉ` | Mở ô chọn giáo viên khi tạo lớp mới | Không thấy giáo viên đó; lớp cũ của giáo viên đó vẫn hiện tên |
| LH-AC-01.10 | Tài khoản chỉ có `trung-tam.classes.read` | Mở màn | Xem được; **không** có Thêm, Sửa, Xoá |
| LH-AC-01.11 | Form Tạo lớp có hai dòng lịch cùng `Thứ ba 18:00` (dù giờ kết thúc khác nhau) | Bấm Lưu | Không lưu; LH-TB-03 ở dòng lịch trùng. `Thứ ba 18:00` và `Thứ ba 19:30` trong cùng lớp thì lưu được |
| LH-AC-01.12 | Tài khoản có `trung-tam.classes.create` nhưng không có `trung-tam.classes.set-fee` | Mở màn Thêm lớp, nhập đủ ô bắt buộc kể cả Học phí ban đầu, bấm Lưu | Máy chủ từ chối như thiếu quyền chung; lớp không được tạo |
| LH-AC-01.13 (Q-40) | Lớp `Toán 9A` bắt đầu 15/09/2026; tài khoản có `trung-tam.classes.export` | Xuất danh sách lớp | Tệp có tiêu đề cột bằng tiếng Việt; dòng `Toán 9A` có ngày bắt đầu `15/09/2026` (không `2026-09-15`) |

### LH-US-02 — Học phí lớp theo tháng

> Là kế toán, tôi muốn đặt học phí cố định theo tháng cho từng lớp, kế thừa tháng trước nếu không đổi, để không phải nhập lại mỗi tháng.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| LH-AC-02.1 | Lớp `Toán 9A` có mức 800.000 từ 09/2026, chưa nhập mức nào khác | Xem học phí tháng 10/2026 và 11/2026 | Cả hai là 800.000 (kế thừa tháng trước; không cần dòng nhập riêng) |
| LH-AC-02.2 | Như LH-AC-02.1 | Nhập mức 900.000 cho tháng 01/2027 | Tháng 12/2026 vẫn 800.000; tháng 01/2027, 02/2027… là 900.000 |
| LH-AC-02.3 | Khoản phải thu tháng 10/2026 của An đã tạo, số phải thu 800.000 | Nhập mức mới 900.000 cho tháng 10/2026 | Khoản tháng 10 của An **vẫn 800.000** (không sửa ngược); khoản tạo **sau đó** cho tháng 10 mới lấy 900.000 |
| LH-AC-02.4 | Form nhập học phí | Nhập `-1`, hoặc `abc`, hoặc để trống | Không lưu; CH-TB-07 |
| LH-AC-02.5 | Lớp bắt đầu 01/09/2026, mức ban đầu 800.000 (ở 09/2026), chưa nhập mức nào khác | Xem học phí tháng 08/2026 | Hiện "chưa có mức học phí" — **không** lấy 800.000 của tháng sau |
| LH-AC-02.7 | Như LH-AC-02.5 | Sửa Ngày bắt đầu của lớp thành 01/08/2026, rồi xem học phí tháng 08/2026 và 09/2026 | Tháng 08/2026 vẫn "chưa có mức học phí"; tháng 09/2026 vẫn 800.000 (mức ban đầu không dời theo Ngày bắt đầu) |
| LH-AC-02.8 | Như LH-AC-02.5, tài khoản có `trung-tam.classes.set-fee` | Nhập mức 700.000 cho tháng 08/2026 (trước tháng bắt đầu) | Lưu được; tháng 08/2026 là 700.000, tháng 09/2026 vẫn 800.000 (có mức riêng của tháng 09) |
| LH-AC-02.6 (Q-21) | Tài khoản không có `trung-tam.classes.set-fee` | Mở lớp `Toán 9A` | Xem được mức học phí; không có nút đổi mức |

## 3. Business Rule

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| LH-BR-01 | Lớp: **Tên, Môn, Ngày bắt đầu, Học phí ban đầu bắt buộc**; giáo viên, ngày kết thúc không bắt buộc. Mỗi lớp **một** giáo viên. Ngày kết thúc (nếu có) không trước ngày bắt đầu. Tên lớp không bắt buộc duy nhất | Thiếu: CH-TB-04. Ngày kết thúc sai: LH-TB-01 | Chốt 21/11/2026 (Q-02, Q-16, Q-17) |
| LH-BR-02 | Lịch học: một lớp có một hay nhiều dòng *thứ + giờ bắt đầu + giờ kết thúc*; giờ kết thúc phải sau giờ bắt đầu. Lịch **không bắt buộc** khi lưu lớp. Hai dòng lịch của cùng một lớp **không trùng cả thứ lẫn giờ bắt đầu** | Giờ sai: LH-TB-02. Trùng thứ và giờ bắt đầu: LH-TB-03 ở dòng lịch trùng | Chốt 21/11/2026 (Q-17) |
| LH-BR-03 | **Không** kiểm trùng giáo viên giữa các lớp (lớp **không có phòng** — chốt 21/11/2026, Q-16) | — | Chốt 21/11/2026 (Q-19) |
| LH-BR-04 | **Học phí lớp là số tiền cố định theo tháng, theo từng lớp** (đơn vị tiền: `CH-BR-01`) | CH-TB-07 | Chốt |
| LH-BR-05 | **Kế thừa:** học phí áp cho tháng M là mức đã nhập **ở tháng gần nhất không sau M** (không nhập gì cho tháng M thì dùng mức tháng trước). Tháng **trước mức đã nhập sớm nhất** thì **chưa có mức**. "Chưa có mức" suy theo các dòng học phí đã nhập, **không** theo Ngày bắt đầu của lớp; khi tạo lớp, dòng sớm nhất là Học phí ban đầu ở tháng của Ngày bắt đầu, nên tháng trước tháng bắt đầu chưa có mức — trừ hai ca sau. **(1)** Đổi Ngày bắt đầu sau khi tạo lớp **không** dời mức ban đầu (vẫn ở tháng bắt đầu cũ): dời về trước thì các tháng mới thêm vào đầu lớp chưa có mức tới khi kế toán đặt mức; dời về sau thì các tháng giữa ngày cũ và ngày mới vẫn có mức. **(2)** Đặt mức cho tháng trước tháng bắt đầu **không bị chặn**; mức đó áp cho tháng ấy và các tháng sau nó tới mức kế tiếp | Chưa có mức: không tạo được khoản (HP-TB-01) | Chốt; hai ca (1), (2) chốt 21/11/2026 theo hành vi đã thi công (`docs/contracts/du-an/classes.md` §4, §7, §8) |
| LH-BR-06 | **Đổi mức:** nhập mức mới cho tháng T thì áp từ T trở đi cho tới khi có mức mới hơn. Đổi mức **không** sửa ngược khoản phải thu đã tạo; chỉ người dùng sửa chủ động từng khoản (luật ở `HP-BR-04`) mới đổi số tiền khoản đã tạo | — | Chốt |
| LH-BR-07 | Đặt hoặc đổi mức học phí lớp cần quyền riêng `trung-tam.classes.set-fee`. **Hệ quả với Thêm lớp:** Học phí ban đầu (LH-BR-01) cũng là một lần đặt mức học phí, nên **Thêm lớp cần cả** `trung-tam.classes.create` **lẫn** `trung-tam.classes.set-fee`. Nút Thêm lớp hiện theo quyền Thêm; tài khoản có Thêm mà thiếu `set-fee` bấm Lưu thì máy chủ từ chối như thiếu quyền chung, không lưu lớp | Thiếu quyền ở màn chi tiết: nút đặt/đổi mức ẩn. Thiếu `set-fee` khi Thêm lớp: máy chủ từ chối, như thiếu quyền chung (CH-BR-04) | Chốt 21/11/2026 (Q-21) |
| LH-BR-08 | Lớp đang có ghi danh không xoá được (`CH-BR-03`) | CH-TB-06 | Chốt 21/11/2026 (Q-15) |

## 4. Quyền

| Hành động | Khoá |
| --- | --- |
| Xem (kể cả lịch, mức học phí) | `trung-tam.classes.read` |
| Thêm lớp | `trung-tam.classes.create` |
| Sửa lớp, lịch học | `trung-tam.classes.update` |
| Xoá lớp | `trung-tam.classes.delete` |
| Xuất danh sách lớp (Q-23) | `trung-tam.classes.export` |
| **Đặt/đổi học phí lớp** (thao tác riêng, Q-21) | `trung-tam.classes.set-fee` |

Tên thao tác riêng `set-fee` đã chốt đúng dạng chữ này (ADR-0167).

## 5. Dữ liệu

Bảng **`class`**, **`class_schedule`**, **`class_fee`** thuộc menu này. Cột chung và quy ước: [`../erd.md`](../erd.md) §1.

**`class` — Lớp học** (`class` là từ khoá không dành riêng của PostgreSQL; **giữ tên bảng `class`** và cột `class_id` — Q-29 đã chốt ở ADR-0167. Ràng buộc đặt tên: không trường JSON, thuộc tính, input Angular hay biến nào tên trơn `class`; dùng `classId`, `className` hay tên có tiền tố)

| Cột | Kiểu | Bắt buộc | Ghi chú |
| --- | --- | --- | --- |
| `name` | `varchar(200)` | Có | `core.vi_vn`; không bắt buộc duy nhất (Q-16) |
| `subject_id` | `uuid` FK → `subject` | Có | Môn: menu Môn học |
| `teacher_id` | `uuid` FK → `teacher` | Không | Một giáo viên (Q-02); menu Giáo viên |
| `start_date` | `date` | Có | Ngày bắt đầu |
| `end_date` | `date` | Không | `>= start_date` (`ck_class_dates`); trống = chưa biết |
| `note` | `varchar(1000)` | Không | |

**`class_schedule` — Lịch học của lớp**

| Cột | Kiểu | Bắt buộc | Ghi chú |
| --- | --- | --- | --- |
| `class_id` | `uuid` FK → `class` | Có | |
| `day_of_week` | `smallint` | Có | 1 = Thứ hai … 7 = Chủ nhật (`ck_class_schedule_day`) |
| `start_time` | `time` | Có | |
| `end_time` | `time` | Có | `> start_time` (`ck_class_schedule_time`) |

**`class_fee` — Học phí lớp theo tháng.** Mỗi dòng là **một mức có hiệu lực từ một tháng**; tháng không có dòng thì kế thừa (LH-BR-05). Không tạo dòng cho từng tháng — dòng chỉ sinh khi người dùng nhập mức mới.

| Cột | Kiểu | Bắt buộc | Ghi chú |
| --- | --- | --- | --- |
| `class_id` | `uuid` FK → `class` | Có | |
| `fee_month` | `date` | Có | Ngày **đầu tháng** (`ck_class_fee_month_first_day`); mức áp từ tháng này trở đi |
| `amount` | `numeric(18,0)` | Có | `>= 0` (`ck_class_fee_amount`) |

**Ràng buộc**

| Ràng buộc | Mục đích | Luật |
| --- | --- | --- |
| Unique `ux_class_fee_tenant_class_month_active` (`tenant_id`, `class_id`, `fee_month`) | Mỗi lớp một mức cho mỗi tháng nhập | LH-BR-05 |
| Unique `ux_class_schedule_tenant_cls_day_start_active` (`tenant_id`, `class_id`, `day_of_week`, `start_time`) | Không lặp dòng lịch | LH-BR-02 |
| Index gợi ý `ix_class_tenant_subject` (`tenant_id`, `subject_id`) | Danh sách lớp theo môn | — |

**Quy tắc suy ra (nghiệp vụ, không phải ràng buộc DB) — mức học phí hiệu lực** của lớp tại tháng M = `class_fee.amount` của dòng có `fee_month` **lớn nhất mà không sau M**; không có dòng nào thì "chưa có mức" (LH-BR-05). Menu Học phí gọi quy tắc này và **chụp** kết quả vào khoản phải thu lúc tạo (`HP-BR-02`).

## 6. Thông báo riêng của menu

| # | Tình huống | Người dùng cần hiểu điều gì |
| --- | --- | --- |
| LH-TB-01 | Ngày kết thúc trước ngày bắt đầu | Ngày kết thúc phải sau ngày bắt đầu |
| LH-TB-02 | Giờ kết thúc không sau giờ bắt đầu | Chỉ đúng dòng lịch lỗi |
| LH-TB-03 | Hai dòng lịch của lớp trùng thứ và giờ bắt đầu | Dòng lịch này trùng một dòng lịch khác của lớp; chỉ đúng dòng bị trùng |

## 7. Câu hỏi còn mở

Toàn bộ ở [`../README.md`](../README.md) §7 (còn mở); quyết định đã chốt: §8. Liên quan menu này: Q-24 (độ dài `varchar`). Q-29 (tên bảng `class`) đã đóng: README §8 mục F.
