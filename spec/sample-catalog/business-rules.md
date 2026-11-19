---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# `sample-catalog` / `students` (Danh mục › Học sinh) — luật nghiệp vụ

> **Module VÍ DỤ.** Cách phát triển một module nghiệp vụ trên Core, để người dùng **kiểm tra các component Core trong một màn nghiệp vụ thật**. Chỉ FE, chỉ bản `development`, dữ liệu giả trong bộ nhớ; dự án thật sẽ xoá. Quyết định: [ADR-0155](../../docs/adr/0155-repo-core-chua-mot-module-mau-giao-dien-chi-fe-chi-ban-dev-du-lieu-trong-bo-nho-menu-them-bang-tep-lap-rap-chi-dev.md).
>
> **Chỉ có nghiệp vụ thông tin của học sinh** (người dùng chốt 17/11/2026): không phụ huynh, không điểm, không hoạt động, không học tập. **Thu hẹp thêm (người dùng, 17/11/2026):** "chỉ cần hồ sơ thông tin học sinh, vì đây chỉ là danh mục thôi, đừng mở rộng quá sang nghiệp vụ khác" — **bỏ tab Nhật ký sửa và hành động Chuyển nghỉ học**. Module chỉ còn: danh sách, xem chi tiết, Thêm, Sửa, Xoá (kể cả hàng loạt), Nhập/Xuất. Trạng thái chỉ là một trường thông tin, sửa qua form. Mục không gắn `[Đ]` do người dùng chốt hoặc duyệt 17/11/2026 hay do ADR-0155 quyết; các mục gắn `[Đ]` (địa chỉ, ô đồng ý nhận thông báo, ba cột ẩn mặc định, ngày nhập học mặc định hôm nay **trên form**) **lấy theo đề xuất, người dùng chưa duyệt riêng** — đổi được sau.
>
> **Nhập, xuất tệp (ADR-0158 lô 3, người dùng chốt 17/11/2026):** nhập chỉ áp dụng cho Danh mục học sinh lúc này; định dạng `csv`, `xlsx`, `xls`; chỉ thêm mới. Quyết định: [ADR-0158](../../docs/adr/0158-nhap-tep-dung-chung-dinh-nghia-anh-xa-dong-sang-lenh-tao-co-san-them-tep-mau-va-kiem-truoc-khong-ghi-thuc-hien-van-chay-nen-chi-them-moi-hop-nhap-chung-nhan-nguon-qua-ham.md) quyết định 26, 34–43. Người dùng đã trả lời Q-9…Q-16 (§9). Quy tắc kỹ thuật của khuôn nhập (kiểm tiêu đề, ba bước, mã lỗi, luật đọc ngày/CSV/dòng trống, ký tự công thức) nằm ở [`exports.md`](../../docs/contracts/exports.md) §2 và [`wiki 15`](../../docs/wiki-core/be/15-import-export.md) §5.4 — spec này không chép lại. **Luồng nhập (người dùng chốt 17/11/2026):** nút Nhập (chỉ biểu tượng) mở form chọn tệp có *Tải tệp mẫu*, bấm *Nhập* là nhập luôn, không bước kiểm trước; dòng đúng được thêm, dòng lỗi trả lại thành tệp dòng lỗi (US-14). Chi tiết tệp dòng lỗi do architect chốt (ADR-0158 quyết định 43, `exports.md` §2.2); phần nhập, xuất không còn câu hỏi mở và không còn `[Đ]`.
>
> **Mã đã cấp không dùng lại.** BR-08, BR-12, BR-13, BR-14 và TB-11, TB-12 là luật/thông báo đã bỏ khi thu gọn phạm vi (phụ huynh, điểm TB, hoạt động ngoại khoá, điều khoản). **BR-21** (Chuyển nghỉ học), **BR-23** (Nhật ký sửa), **TB-04**, **TB-06** (thông báo chuyển nghỉ học), **TB-27**, **TB-31** (kết quả và cột bỏ qua của hộp nhập, thay bằng TB-34, TB-35), **TB-22** và **AC-01.11** (dải báo dữ liệu mẫu, người dùng bỏ 18/11/2026), **US-07** phần Chuyển nghỉ học và các AC chỉ phục vụ hai phần đó (AC-07.4–07.7, AC-08.3, AC-09.6, AC-10.2, AC-10.4, AC-10.6, AC-11.4) đã gỡ 17/11/2026 khi người dùng thu hẹp phạm vi; số của chúng bị bỏ trống.

| | |
| --- | --- |
| **Phân loại** | **Module** (vùng dự án) — module mẫu giao diện theo ADR-0155, **không thuộc Core** |
| **Người đề xuất** | Người dùng (chủ repo), yêu cầu 17/11/2026 |
| **Ngày** | 2026-11-17 |
| **Trạng thái** | Nháp — **quyền đã đổi 18/11/2026: màn gác bằng sáu khoá (§6, US-15, ADR-0159); còn một câu mở nhỏ Q-17 (cột chọn khi thiếu khoá), không chặn.** phần thông tin học sinh, danh sách, form: mọi câu hỏi đã trả lời hoặc lấy theo đề xuất. **Phần nhập (US-14) và xuất ba định dạng (US-12): Q-9…Q-16 đã trả lời hoặc đóng (§9).** Chi tiết tệp dòng lỗi đã được architect chốt; phần nhập, xuất không còn câu hỏi mở. Phạm vi đã thu hẹp 17/11/2026: không Nhật ký sửa, không Chuyển nghỉ học |

---

## 1. Bối cảnh

Người dùng cần một màn "Danh mục học sinh" trong menu lớn *Danh mục* để **kiểm tra component Core** trong màn nghiệp vụ thật: lưới đầy đủ, chọn nhiều và hành động hàng loạt, form dùng đủ kiểu ô, trang chi tiết. Hôm nay các component đó chỉ có ở trang trưng bày ngoài khung ứng dụng.

Không ai dùng dữ liệu này quản lý học sinh thật; "học sinh" chỉ là vỏ đủ giống thật để mỗi component có việc làm.

## 2. Phạm vi

**Có trong phạm vi** (một tài nguyên: học sinh, chỉ thông tin của chính học sinh):

- Danh sách: cột, tìm theo mã/họ tên, lọc (lớp, khối, trạng thái, giới tính), sắp xếp, phân trang, cài đặt cột, chế độ xem đã lưu.
- Chọn nhiều (qua trang), hành động hàng loạt **Xoá** — có xác nhận.
- Hành động trên một dòng: xem chi tiết, Sửa, Xoá.
- Thêm mới / Sửa: form đủ kiểu ô, luật kiểm hợp lệ. Trạng thái là một trường của form.
- Trang chi tiết: chỉ phần *Thông tin* của học sinh.
- Xuất tệp `csv`, `xlsx`, `xls` (giả), có vô hiệu ô công thức.
- Nhập học sinh từ tệp `csv`, `xlsx`, `xls`: nút Nhập (chỉ biểu tượng) mở form chọn tệp có *Tải tệp mẫu*; dòng đúng được thêm, dòng lỗi trả lại thành tệp dòng lỗi; chỉ thêm mới (US-14).
- Mục menu *Danh mục › Học sinh*.
- Gác màn và từng thao tác bằng sáu khoá `sample-catalog.students.{read,create,update,delete,export,import}` (§6, US-15).
- Bộ dữ liệu mẫu 200 học sinh.

**KHÔNG trong phạm vi:**

- Quản trị quyền (cấp quyền cho vai trò, tạo vai trò): là việc của màn Vai trò của Core. Module chỉ **bị gác** bằng sáu khoá (§6, US-15).
- **BE, database, endpoint, hợp đồng API.**
- **Lưu bền dữ liệu học sinh** — mất khi tải lại trang (BR-01); ngoại lệ chế độ xem đã lưu.
- Phụ huynh, điểm, hoạt động ngoại khoá, học tập, lớp học như một thực thể — lớp chỉ là **một giá trị chọn** từ 21 lớp cố định; không quản lý lớp, không quản lý khối.
- Ảnh đại diện, tệp đính kèm học sinh (ô tải tệp đính kèm chưa có ở Core) — hình đại diện chỉ là chữ cái đầu. Hộp chọn tệp của trình duyệt khi nhập (US-14) không phải ô tải tệp.
- Xuất PDF, in.
- Nhập **cập nhật** học sinh đã có (ghi đè, sửa theo mã), nhập để xoá, nhập cho thực thể khác học sinh (ADR-0158 quyết định 3; người dùng chốt chỉ thêm mới và chỉ Danh mục học sinh).
- Kiểm quyền nhập (§6).
- Lọc theo khoảng ngày.
- **Nhật ký sửa** và **hành động Chuyển nghỉ học** (người dùng loại 17/11/2026: "chỉ cần hồ sơ thông tin học sinh"). Đổi Trạng thái chỉ bằng Sửa.
- Sửa đồng thời, mất kết nối, lỗi tải danh sách — dữ liệu giả không tái hiện được.
- Hình thức: màu, khoảng cách, bố cục, token — thuộc `docs/Design/`.

## 3. Từ vựng

| Thuật ngữ | Nghĩa trong feature này |
| --- | --- |
| Học sinh | Một bản ghi trong danh mục, có mã học sinh duy nhất |
| Mã học sinh | `HS` + 4 chữ số, ví dụ `HS0001` |
| Lớp | Tên lớp học sinh đang học, ví dụ `9A2`; chọn từ 21 lớp cố định |
| Khối | 6 đến 12; **suy ra từ lớp**, không nhập riêng |
| Trạng thái | **Đang học**, **Đã nghỉ** hoặc **Bảo lưu** |
| Số điện thoại, Email | Liên hệ của **chính học sinh** |
| Đồng ý nhận thông báo | Học sinh có đồng ý nhận thông báo của trường hay không (có/không) |
| Chế độ xem | Bộ tìm/lọc/sắp xếp/cột đặt tên và lưu lại — chức năng chung của Core |
| Chọn qua trang | Chọn học sinh ở nhiều trang; gắn với học sinh, không với vị trí dòng |
| Bộ dữ liệu mẫu | Tập học sinh giả tạo sẵn lúc mở trang (§7.2) |
| Tệp nhập | Tệp `csv`, `xlsx` hoặc `xls` người dùng chọn để thêm học sinh; dòng đầu là tiêu đề cột, mỗi dòng sau là một học sinh (§7.4) |
| Tệp dòng lỗi | Tệp trả lại sau khi nhập, chứa mọi dòng lỗi với cột `Lỗi`; tải bằng nút *Tải dòng lỗi* ở thông báo kết quả (BR-35) |
| Dòng trùng mã | Dòng trong tệp nhập có mã học sinh đã có, hoặc đã xuất hiện ở dòng trước trong cùng tệp (BR-31) |

## 4. User Story

> Người dùng của mọi story: **người kiểm tra component** — người đã đăng nhập vào bản dev. Không có vai trò nào khác (§6).

### US-01 — Xem danh sách học sinh

> Là người kiểm tra, tôi muốn xem danh sách với đủ kiểu ô (chữ, ngày, nhãn trạng thái, liên kết), để kiểm tra lưới Core hiển thị từng kiểu dữ liệu.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| AC-01.1 | Vừa mở màn, chưa tìm/lọc/sắp xếp | Danh sách tải xong | 20 dòng, dòng đầu `HS0001`, dòng thứ 20 `HS0020`; phân trang báo tổng 200 học sinh, 10 trang |
| AC-01.2 | Chưa đổi cột | Xem hàng tiêu đề | Hiện: Mã học sinh, Họ tên, Ngày sinh, Giới tính, Lớp, Khối, Trạng thái, Ngày nhập học. **Ẩn:** Số điện thoại, Email, Địa chỉ (bật được qua cài đặt cột — US-05) `[Đ]` |
| AC-01.3 | Học sinh `HS0001` | Xem dòng | Họ tên `Nguyễn Văn An`; Ngày sinh `12/03/2015`; Giới tính `Nam`; Lớp `6A1`; Khối `6`; nhãn `Đang học`; Ngày nhập học `05/09/2026` |
| AC-01.4 | `HS0050` không có email, không có địa chỉ | Bật cột Email và Địa chỉ, xem dòng `HS0050` | Hai ô hiện như "chưa có giá trị"; **không** hiện `null`, `undefined` |
| AC-01.5 | Mọi dòng | Bấm mã học sinh (ví dụ `HS0001`) | Mở chi tiết đúng học sinh đó (US-11). Chỉ mã là liên kết |
| AC-01.6 | Mọi dòng | Xem ô Họ tên | Kèm hình đại diện chữ cái đầu |
| AC-01.7 | `HS0099` họ tên dài trên 60 ký tự | Xem dòng | Các ô khác vẫn thẳng cột với dòng khác; họ tên đầy đủ đọc được ở chi tiết |
| AC-01.8 | `HS0075` và `HS0076` trùng họ tên `Trần Thị Mai` | Tìm `Trần Thị Mai` | Hiện **cả hai** dòng, không gộp |
| AC-01.9 | Đang chờ dữ liệu (độ trễ giả) | Từ lúc mở tới lúc có dữ liệu | Hiện trạng thái đang tải; **không** hiện "Chưa có học sinh" |
| AC-01.10 | Đã xoá hết 200 học sinh (hai lần hàng loạt, mỗi lần ≤ 100) | Xem danh sách | Trạng thái rỗng "Chưa có học sinh" có nút **Thêm mới** (mở form Thêm) khi tài khoản có khoá `create` (AC-15.3). Tải lại trang thì dữ liệu mẫu trở lại |

**Ca biên:** rỗng; họ tên dài; trùng họ tên; ô trống; dấu tiếng Việt (`HS0160 Đặng Thị Ánh Tuyết` hiện đúng dấu).

### US-02 — Tìm theo mã hoặc họ tên

> Là người kiểm tra, tôi muốn tìm theo mã hoặc họ tên, để kiểm tra ô tìm của Core kết hợp được với lọc, sắp xếp, phân trang.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| AC-02.1 | Danh sách đầy đủ | Gõ `HS005` | Đúng 10 dòng `HS0050` … `HS0059` (tìm theo "chứa") |
| AC-02.2 | Danh sách đầy đủ | Gõ `nguyen van an` | Hiện `HS0001 Nguyễn Văn An` và mọi họ tên chứa chuỗi đó — không phân biệt hoa/thường và dấu |
| AC-02.3 | Danh sách đầy đủ | Gõ `dang thi anh` | Hiện `HS0160 Đặng Thị Ánh Tuyết` |
| AC-02.4 | Đang lọc Khối `6` | Gõ `HS0050` (học sinh khối 7) | Trạng thái "không có kết quả phù hợp" (TB-21) có nút xoá tìm kiếm và bộ lọc; bấm → về đủ 200 học sinh |
| AC-02.5 | Đang có kết quả tìm | Xoá trắng ô tìm | Trở lại toàn bộ (hoặc toàn bộ theo lọc còn áp) |
| AC-02.6 | Danh sách đầy đủ | Gõ chỉ khoảng trắng | Coi như trống: đủ 200 |
| AC-02.7 | Đang ở trang 3 | Gõ `HS005` | Kết quả hiện từ **trang 1** |
| AC-02.8 | Danh sách đầy đủ | Gõ `%`, `*`, `'` hoặc `"` | Không lỗi; coi như chữ thường; không khớp dòng nào → TB-21 |
| AC-02.9 | Danh sách đầy đủ | Gõ `zzzz` | TB-21 "không có kết quả" — **khác** TB-20 "Chưa có học sinh" |

### US-03 — Lọc danh sách

> Là người kiểm tra, tôi muốn lọc theo lớp, khối, trạng thái, giới tính, để kiểm tra bảng lọc Core với đủ loại ô: chọn nhiều có tìm, nhóm ô tích, một-trong-nhiều.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| AC-03.1 | Danh sách đầy đủ | Lọc Trạng thái = `Bảo lưu` | Đúng 16 dòng, mọi dòng `Bảo lưu`; `HS0150` có mặt |
| AC-03.2 | Danh sách đầy đủ | Lọc Khối = `9` | Đúng 30 dòng, mọi dòng lớp `9A1`, `9A2` hoặc `9A3` |
| AC-03.3 | Danh sách đầy đủ | Chọn **hai** trạng thái `Đã nghỉ` và `Bảo lưu` | Đúng 40 dòng (24 + 16): trong cùng tiêu chí là **HOẶC** |
| AC-03.4 | Danh sách đầy đủ | Lọc Giới tính = `Nữ` | Đúng 98 dòng, mọi dòng `Nữ`. Chọn "Tất cả" thì bỏ lọc, về 200 |
| AC-03.5 | Danh sách đầy đủ | Khối = `9` **và** Trạng thái = `Đã nghỉ` | Mọi dòng thoả cả hai; `HS0120` có mặt. Giữa các tiêu chí là **VÀ** |
| AC-03.6 | Danh sách đầy đủ | Lọc Lớp = `6A1`, rồi thêm `6A2` | Chỉ lớp `6A1`; sau đó cả hai lớp |
| AC-03.7 | Danh sách đầy đủ | Lớp = `6A1` **và** Khối = `7` | TB-21 (hai tiêu chí loại nhau) |
| AC-03.8 | Đang áp 2 tiêu chí | Xem vùng trên lưới | Mỗi tiêu chí hiện một chip; bỏ chip nào bỏ đúng tiêu chí đó; có thao tác xoá tất cả |
| AC-03.9 | Ở trang 3, đã chọn 2 dòng | Đổi bất kỳ tiêu chí lọc | Về **trang 1**; lựa chọn **bị bỏ** (BR-20) |
| AC-03.10 | Lọc Khối `9`, sắp xếp Họ tên tăng, trang 2 | Tải lại trang (F5) | Vẫn đúng lọc, sắp xếp, trang đó |

### US-04 — Sắp xếp và phân trang

> Là người kiểm tra, tôi muốn sắp xếp theo cột và chọn cỡ trang, để kiểm tra lưới sắp xếp đúng cho từng kiểu dữ liệu.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| AC-04.1 | Danh sách đầy đủ | Bấm tiêu đề Họ tên, rồi bấm nữa | Lần 1 tăng dần theo bảng chữ cái tiếng Việt có dấu; lần 2 giảm dần (đối chiếu từng cặp dòng liền nhau) |
| AC-04.2 | Danh sách đầy đủ | Sắp xếp Ngày sinh tăng | Người sinh sớm nhất đứng đầu |
| AC-04.3 | Cột Email đang hiện | Sắp xếp Email tăng, rồi giảm | Ở **cả hai chiều** học sinh không có email (`HS0050`…) xếp **cuối** |
| AC-04.4 | Danh sách đầy đủ | Sắp xếp Lớp tăng | `6A1`, `6A2`, `6A3`, `7A1` … `9A3`, `10A1` … `12A3`; **`10A1` đứng sau `9A3`** |
| AC-04.5 | Danh sách đầy đủ | Sắp xếp Trạng thái tăng | `Đang học`, rồi `Bảo lưu`, rồi `Đã nghỉ` |
| AC-04.6 | Danh sách đầy đủ | Sắp xếp Giới tính | Trong cùng một giới tính, dòng theo **mã học sinh tăng dần** |
| AC-04.7 | Đang ở trang 3 | Đổi cột sắp xếp | Về trang 1 |
| AC-04.8 | Danh sách đầy đủ | Chọn cỡ trang 50, rồi 100 | 50: 4 trang × 50; 100: 2 trang, trang 2 có 100 dòng. Chỉ có 20, 50, 100; mặc định 20 |
| AC-04.9 | Đang ở trang 3 | Đổi cỡ trang | Về trang 1 |
| AC-04.10 | Lọc `Nữ` (98), cỡ 20, ở trang 5 (18 dòng) | Chọn cả 18 dòng, **Xoá** (US-07) | Trang 5 hết dòng nên hiện **trang 4**, không hiện trang trống |
| AC-04.11 | Đang sắp xếp một cột | Bấm tiêu đề cột khác | Chỉ cột mới có dấu sắp xếp (một cột tại một thời điểm) |
| AC-04.12 | Danh sách đầy đủ | Xem tiêu đề cột Khối, Ngày nhập học, Số điện thoại, Địa chỉ | Bốn cột này **không có thao tác sắp xếp**; bấm tiêu đề không đổi thứ tự dòng |

### US-05 — Cài đặt cột và chế độ xem

> Là người kiểm tra, tôi muốn ẩn/hiện cột và lưu bộ tìm/lọc/sắp xếp thành chế độ xem, để kiểm tra bộ quản lý chế độ xem của Core với danh sách thật.

Cách hoạt động của bộ quản lý chế độ xem là chức năng chung của Core; spec này chỉ kiểm nó chạy với danh sách học sinh.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| AC-05.1 | Mặc định | Mở cài đặt cột, bật Email | Cột Email hiện ngay; tắt lại thì biến mất |
| AC-05.2 | Mở cài đặt cột | Cố tắt Mã học sinh hoặc Họ tên | Không tắt được |
| AC-05.3 | Đang lọc Khối `9` + Trạng thái `Đang học`, bật cột Email | Lưu chế độ xem `Khối 9 đang học`, chuyển sang mặc định, rồi áp lại | Lọc, cột hiện, sắp xếp trở lại đúng như lúc lưu |
| AC-05.4 | Đã lưu chế độ xem `Khối 9 đang học` và đã xoá `HS0001` | Tải lại trang (F5) | Chế độ xem **còn**; `HS0001` **trở lại** (BR-01) |
| AC-05.5 | Đã đặt chế độ xem đó làm mặc định | Rời màn rồi vào lại | Danh sách mở sẵn với chế độ xem đó |

### US-06 — Chọn nhiều học sinh

> Là người kiểm tra, tôi muốn chọn nhiều học sinh, kể cả ở nhiều trang, để kiểm tra cơ chế chọn của lưới.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| AC-06.1 | Chưa chọn dòng nào | Xem thanh công cụ | Hành động hàng loạt (Xoá) **không hiện/không bấm được**; nút ghi **Xuất** |
| AC-06.2 | Chưa chọn dòng nào | Tích 3 dòng | Thanh công cụ báo đã chọn 3; hiện hành động hàng loạt **Xoá**; nút ghi **Xuất 3** |
| AC-06.3 | Trang 1 hiển thị 20 dòng | Tích ô chọn-tất-cả ở đầu cột chọn | Chọn đúng 20 dòng của **trang đang xem** |
| AC-06.4 | Đã tích `HS0001` ở trang 1 | Sang trang 2, tích `HS0021`, quay lại trang 1 | `HS0001` vẫn tích; tổng đã chọn 2 |
| AC-06.5 | Đã chọn 2 dòng | Đổi sắp xếp hoặc đổi trang | Lựa chọn **giữ nguyên** |
| AC-06.6 | Đã chọn 2 dòng | Đổi ô tìm hoặc bất kỳ tiêu chí lọc | Lựa chọn **bị bỏ**, đếm về 0 |
| AC-06.7 | Đã chọn 2 dòng | Bấm bỏ chọn | Đếm về 0; hành động hàng loạt biến mất |
| AC-06.8 | Cỡ trang 100, đã chọn đủ 100 dòng trang 1 | Sang trang 2, tích thêm một dòng | Dòng thứ 101 **vẫn được tích** (đếm 101); **Xoá** và **Xuất 101** **vô hiệu**, lý do TB-14 đọc được ở tooltip. Bỏ chọn bớt về 100 thì hai nút dùng lại được |
| AC-06.9 | Lọc `Nữ` (98 kết quả), cỡ 20, đã chọn cả 20 dòng trang 1 | Chọn lời mời **Chọn tất cả 98 kết quả** | Nút ghi **Xuất** (theo bộ lọc, không "Xuất 98"); hành động hàng loạt **Xoá bị vô hiệu** (BR-20) |

### US-07 — Xoá hàng loạt

> Là người kiểm tra, tôi muốn xoá nhiều học sinh một lần, có xác nhận, để kiểm tra hành động hàng loạt và hộp xác nhận của Core.

(AC-07.4 … 07.7 là Chuyển nghỉ học, đã gỡ 17/11/2026; số không dùng lại.)

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| AC-07.1 | Đã chọn `HS0001`, `HS0002`, `HS0003` | Bấm **Xoá** | Hộp xác nhận nêu **3 học sinh** và không hoàn tác được (TB-05); chưa xoá gì |
| AC-07.2 | Hộp xác nhận đang mở | Bấm **Huỷ** | Hộp đóng; không xoá gì; lựa chọn 3 dòng **giữ nguyên** |
| AC-07.3 | Hộp xác nhận đang mở | Bấm đồng ý | 3 dòng biến mất; tổng 200 → 197; TB-03 (nêu 3); lựa chọn về 0; tìm `HS0001` không ra |
| AC-07.8 | Hộp xác nhận đang mở | Bấm đồng ý hai lần liên tiếp nhanh | Chạy **một lần** (một thông báo; không trừ hai lần) |
| AC-07.9 | Đã chọn 100 học sinh | Xoá, đồng ý | 100 học sinh bị xoá, không lỗi |

### US-08 — Thêm mới học sinh

> Là người kiểm tra, tôi muốn thêm học sinh bằng form có đủ kiểu ô và luật kiểm, để kiểm tra từng loại ô nhập và cách hiện lỗi của Core.

Hộp thoại hay trang riêng cho form do spec màn (`design-expert`) quyết.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| AC-08.1 | Mở form Thêm | Xem trạng thái ban đầu | Mọi ô trống; Giới tính **chưa chọn**; công tắc *Đang theo học* **bật**; ô *Đồng ý nhận thông báo* **chưa tích**; Ngày nhập học mặc định hôm nay `[Đ]`; không có lỗi; Mã nhập được |
| AC-08.2 | Điền hợp lệ: Mã `HS0201`, Họ tên `Lê Minh Châu`, Ngày sinh `10/06/2013`, Giới tính `Nữ`, Lớp `7A1`, SĐT `0912345678`, Ngày nhập học `05/09/2026` | Bấm **Lưu** | Form đóng; TB-01; tìm `HS0201` thấy dòng đúng dữ liệu, Khối `7`, `Đang học`; tổng 201 |
| AC-08.4 | Form Thêm, bỏ trống mọi ô | Bấm **Lưu** | **Không lưu.** TB-08 ở: Mã, Họ tên, Ngày sinh, Giới tính, Lớp, Số điện thoại, Ngày nhập học. **Không** lỗi ở Email, Địa chỉ, Đồng ý nhận thông báo, Ghi chú. Con trỏ về ô lỗi đầu |
| AC-08.5 | Các ô khác hợp lệ | Mã `HS0001`, rồi `hs0001`, bấm **Lưu** | **Không lưu**; TB-07 ở **ô Mã**; ô khác giữ nguyên |
| AC-08.6 | Các ô khác hợp lệ | Mã `HS12`, `ABC0001`, `HS00001`, `HS 0201` | Mỗi lần không lưu; TB-09 ở ô Mã |
| AC-08.7 | Các ô khác hợp lệ | Mã ` hs0201 ` | Lưu được; mã lưu `HS0201` |
| AC-08.8 | Họ tên | `  Lê   Văn  Tám ` rồi lưu | Lưu `Lê Văn Tám` |
| AC-08.9 | Họ tên | `Lê Văn 3`; `Lê@Tám`; 101 ký tự; chỉ khoảng trắng | Không lưu; TB-09 (chỉ khoảng trắng: TB-08). `Trần O'Hara-Nguyễn` và đúng 100 ký tự hợp lệ |
| AC-08.10 | Hôm nay 17/11/2026 | Ngày sinh `17/11/2021` | Hợp lệ (đúng 5 tuổi). `18/11/2021`: TB-10 |
| AC-08.11 | Hôm nay 17/11/2026 | Ngày sinh `18/11/2005` | Hợp lệ (20 tuổi). `17/11/2005` (21 tuổi) và `01/01/2030`: TB-10 |
| AC-08.12 | Ngày sinh `10/06/2013` | Ngày nhập học `09/06/2018`; `01/01/2030` | Cả hai không lưu, TB-10. `10/06/2018` và hôm nay: hợp lệ |
| AC-08.13 | Email | `abc`, `a@b`, `a b@c.com`, `@c.com` | TB-09 mỗi lần. `a@b.vn` hợp lệ; trống hợp lệ |
| AC-08.14 | Số điện thoại | `090123456`, `1901234567`, `090 123 4567`, `09012345ab` | TB-09 mỗi lần. `0901234567` hợp lệ |
| AC-08.15 | Công tắc *Đang theo học* | Tắt | Hiện thêm lựa chọn **Đã nghỉ / Bảo lưu** bắt buộc; lưu khi chưa chọn → TB-08. Bật lại → lựa chọn ẩn và giá trị **bị bỏ** |
| AC-08.16 | Địa chỉ | Nhập đúng 200 ký tự; 201 ký tự | 200 lưu được; 201: TB-23. Trống hợp lệ |
| AC-08.17 | Ghi chú | Đúng 500 ký tự có xuống dòng; 501 ký tự | 500 lưu được, chi tiết giữ xuống dòng; 501: TB-13 |
| AC-08.18 | Ô *Đồng ý nhận thông báo* | Tích, lưu, mở chi tiết; làm lại không tích | Chi tiết hiện `Có` / `Không`. Không tích là hợp lệ |
| AC-08.19 | Ô Lớp | Gõ `9a` | Danh sách thu về `9A1`, `9A2`, `9A3`. Chọn `9A2` → Khối hiện `9` (chỉ đọc). Gõ giá trị không có (`13Z9`) rồi rời ô → không nhận làm lớp (trống, lưu thì TB-08) |
| AC-08.20 | Đã nhập vài ô | Bấm **Huỷ** | Hỏi TB-17; ở lại → form giữ nguyên; bỏ → đóng, không thêm. Chưa nhập gì thì đóng thẳng |
| AC-08.21 | Form hợp lệ | Bấm **Lưu** hai lần liên tiếp nhanh | Chỉ **một** học sinh tạo (tổng +1), một thông báo |
| AC-08.22 | Đang lọc Khối `6`, thêm học sinh lớp `9A1` | Lưu thành công | TB-01 hiện; dòng mới **không** hiện (không khớp lọc); bỏ lọc thì thấy. Tìm/lọc/sắp xếp/trang giữ nguyên |

### US-09 — Sửa học sinh

> Là người kiểm tra, tôi muốn sửa thông tin học sinh trên cùng form, để kiểm tra form ở chế độ điền sẵn và lưu thay đổi. Trạng thái cũng đổi bằng form này (không có hành động riêng).

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| AC-09.1 | `HS0001` | Mở **Sửa** (menu dòng hoặc chi tiết) | Form điền sẵn đúng dữ liệu; ô Mã **chỉ đọc** |
| AC-09.2 | Form Sửa `HS0001` | Đổi Họ tên thành `Nguyễn Văn Anh`, lưu | TB-02; danh sách và chi tiết hiện tên mới |
| AC-09.3 | Form Sửa `HS0001` (lớp `6A1`) | Đổi Lớp thành `7A1`, lưu | Lớp `7A1`, Khối `7` |
| AC-09.4 | Form Sửa `HS0001` | Tắt công tắc, chọn `Bảo lưu`, lưu | Trạng thái `Bảo lưu` ở danh sách và chi tiết |
| AC-09.5 | Form Sửa `HS0120` (Đã nghỉ) | Bật công tắc, lưu | Trạng thái `Đang học` |
| AC-09.7 | Form Sửa `HS0001`, chưa đổi gì | Bấm **Lưu** | Form đóng; TB-19; dữ liệu không đổi |
| AC-09.8 | Form Sửa `HS0001` | Xoá trắng Họ tên, **Lưu** | Không lưu; TB-08; dữ liệu cũ nguyên vẹn |
| AC-09.9 | Form Sửa mở từ chi tiết, đã đổi vài ô | Bấm **Huỷ** | Hỏi TB-17; bỏ thì chi tiết hiện dữ liệu cũ |
| AC-09.10 | Form Sửa mở từ chi tiết, đã lưu hợp lệ | Quay lại chi tiết | Hiện dữ liệu mới **không cần tải lại** |

### US-10 — Xoá một học sinh

> Là người kiểm tra, tôi muốn xoá từng học sinh từ menu dòng hoặc từ chi tiết, để kiểm tra menu hành động dòng và hộp xác nhận.

(AC-10.2, 10.4, 10.6 là Chuyển nghỉ học, đã gỡ 17/11/2026; số không dùng lại.)

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| AC-10.1 | Tài khoản đủ sáu khoá; một dòng bất kỳ, mọi trạng thái (kể cả `Đã nghỉ` như `HS0120`) | Mở menu dòng | Có đúng: Xem chi tiết, Sửa, Xoá (thiếu khoá `update` hay `delete` thì mục tương ứng ẩn: AC-15.4, 15.5) |
| AC-10.3 | Menu dòng `HS0001` | Chọn **Xoá** | Xác nhận nêu **họ tên và mã** (TB-05); đồng ý → dòng biến mất, TB-03; huỷ → không đổi |
| AC-10.5 | Ở chi tiết `HS0001` | **Xoá**, đồng ý | Về danh sách; `HS0001` không còn; mở lại địa chỉ chi tiết → TB-16 |

### US-11 — Xem chi tiết học sinh

> Là người kiểm tra, tôi muốn xem trang chi tiết có đầu trang và đầy đủ thông tin của học sinh, để kiểm tra trang đối tượng của Core.

(AC-11.4 là tab Nhật ký sửa, đã gỡ 17/11/2026; số không dùng lại. Trang chi tiết chỉ còn phần Thông tin.)

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| AC-11.1 | Mở chi tiết `HS0001` | Xem đầu trang | Hình đại diện chữ cái đầu, họ tên, mã, nhãn trạng thái; đường về danh sách; hành động Sửa, Xoá khi có khoá `update`, `delete` (AC-15.4, 15.5) |
| AC-11.2 | Mở chi tiết `HS0001` | Xem phần **Thông tin** | Đủ: Mã, Họ tên, Ngày sinh, Giới tính, Lớp, Khối, Trạng thái, Số điện thoại, Email, Địa chỉ, Ngày nhập học, Đồng ý nhận thông báo (`Có`/`Không`), Ghi chú — khớp danh sách và form Sửa |
| AC-11.3 | `HS0050` (trống email, địa chỉ, ghi chú) | Xem phần Thông tin | Ô không giá trị hiện như "chưa có"; không `null` |
| AC-11.5 | `HS0120` (Đã nghỉ) | Mở chi tiết | Tag `Đã nghỉ` ở đầu trang |
| AC-11.6 | `HS0030` (ghi chú nhiều dòng, có dấu phẩy và nháy kép) | Xem ghi chú | Giữ nguyên xuống dòng và ký tự, không bị cắt |
| AC-11.7 | `HS0031` (ghi chú đúng 500 ký tự) | Xem ghi chú | Hiện đủ 500 ký tự, không vỡ trang |
| AC-11.8 | Địa chỉ trỏ học sinh không có (`/sample-catalog/students/not-found`) | Mở | TB-16 và đường **về danh sách**; không trang trắng |
| AC-11.9 | Đang chờ dữ liệu chi tiết | Từ lúc mở tới lúc có dữ liệu | Hiện đang tải; **không** hiện TB-16 |
| AC-11.10 | Vào chi tiết từ danh sách đang lọc Khối `9`, trang 2 | Bấm quay lại | Danh sách còn lọc Khối `9`, trang 2 |

### US-12 — Xuất tệp `csv`, `xlsx`, `xls` (giả)

> Là người kiểm tra, tôi muốn xuất các dòng đã chọn, hoặc theo bộ lọc khi không chọn, ra tệp `csv`, `xlsx` hoặc `xls` tuỳ chọn, để kiểm tra nút Xuất có chọn định dạng và hợp đồng xuất của Core.

Tệp do FE tạo từ bộ nhớ, không có endpoint. Quy ước *chọn thì xuất đúng dòng chọn, không chọn thì xuất theo bộ lọc* theo ADR-0148. Ba định dạng và việc vô hiệu ô công thức theo ADR-0158 quyết định 34 (người dùng chốt 17/11/2026). Cột của tệp xuất là các trường của form *Thêm* (có **Lớp**, **không có Khối** — người dùng: "xuất lớp là được, không cần khối"), nên tệp xuất nhập lại được (US-14). Cách vô hiệu ô công thức: [`wiki 15`](../../docs/wiki-core/be/15-import-export.md) §5.4 — spec này không chép tập ký tự.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| AC-12.1 | Không chọn; lọc `Bảo lưu` (16) | Bấm **Xuất** | Hiện lựa chọn đúng ba định dạng `csv`, `xlsx`, `xls`; chưa tải gì. Chọn `csv` → tải một tệp `.csv`: 1 dòng tiêu đề + 16 dòng, mọi dòng `Bảo lưu`; TB-18 nêu 16 |
| AC-12.2 | Đã chọn 3 dòng | Xem nút, bấm, chọn một định dạng | Nút ghi **Xuất 3**; tệp đúng 3 học sinh đã chọn, theo thứ tự sắp xếp đang xem |
| AC-12.3 | Không lọc, không tìm, không chọn | **Xuất**, chọn định dạng | 200 dòng — mọi trang |
| AC-12.4 | Tìm `HS005`, không chọn | **Xuất**, chọn định dạng | 10 dòng `HS0050`…`HS0059` |
| AC-12.5 | Xuất lần lượt `csv`, `xlsx`, `xls`; mở từng tệp bằng bảng tính | Xem nội dung | **Cả ba tệp:** tiêu đề cột tiếng Việt, thứ tự cố định (BR-24); ngày `dd/MM/yyyy`; dấu tiếng Việt đúng (`HS0160 Đặng Thị Ánh Tuyết` đúng dấu, kể cả ở `.xls`); địa chỉ có dấu phẩy của `HS0001` và ghi chú nhiều dòng/có nháy kép của `HS0030` **không làm vỡ cột** (mỗi giá trị nằm trọn một ô) |
| AC-12.6 | Đã ẩn cột Email ở lưới | **Xuất**, chọn định dạng | Tệp **vẫn có** cột Email |
| AC-12.7 | Tìm `zzzz` (0 kết quả), không chọn | Xem nút Xuất, thử bấm | Nút Xuất **vô hiệu**, lý do TB-15 đọc được ở tooltip; không hiện lựa chọn định dạng; không tải tệp |
| AC-12.8 | Đã chọn 3 dòng | Xuất xong | Lựa chọn **giữ nguyên** |
| AC-12.9 | Đã chọn 3 dòng | Đổi ô tìm | Lựa chọn bị bỏ nên nút ghi **Xuất**, không "Xuất 3" |
| AC-12.10 | Không chọn; lọc `Bảo lưu` (16) | Xuất lần lượt `xlsx`, `xls` | Tải tệp `.xlsx`, rồi tệp `.xls`; mỗi tệp 1 dòng tiêu đề + 16 dòng `Bảo lưu`; tên tệp `hoc-sinh-<yyyyMMdd>` với đuôi đúng định dạng đã chọn; mỗi lần một TB-18 nêu 16 |
| AC-12.11 | Cùng một bộ lọc | Xuất ba định dạng, so ba tệp | Cùng tiêu đề, cùng số dòng, cùng thứ tự dòng, cùng giá trị từng ô |
| AC-12.12 | Hiện lựa chọn định dạng | Đóng lựa chọn mà không chọn gì | Không tải tệp; không TB-18; lựa chọn dòng đang có (nếu đã chọn) giữ nguyên |
| AC-12.13 | Đã thêm (US-08) bốn học sinh có Địa chỉ lần lượt `=1+1`, `+1+1`, `-1+1`, `@SUM(1,1)` | Xuất ba định dạng (mỗi lần chọn đủ bốn học sinh), mở từng tệp bằng bảng tính | Bốn ô Địa chỉ hiện thành chữ, **không** ô nào hiện kết quả tính (`2`, `0`) hay báo lỗi công thức. `xlsx`, `xls`: ô hiện **nguyên chuỗi gốc**. `csv`: ô hiện chuỗi gốc có thêm một `'` ở đầu (wiki 15 §5.4) |
| AC-12.14 | Học sinh có Ghi chú `a=1+1`, Địa chỉ `1-1`, Địa chỉ `12 Nguyễn Trãi, Quận 1` | Xuất ba định dạng | Ba giá trị này nằm trong tệp **đúng nguyên văn**, không thêm hay bớt ký tự (chỉ giá trị bắt đầu bằng ký tự công thức mới bị xử lý) |
| AC-12.15 | Xuất tệp có Địa chỉ `=1+1` xong | Mở chi tiết học sinh đó trong ứng dụng | Địa chỉ vẫn `=1+1` (việc vô hiệu công thức chỉ áp cho tệp, không đổi dữ liệu) |
| AC-12.16 | Xuất ba định dạng, mở từng tệp | Đếm cột, xem tiêu đề | Đúng 12 cột theo thứ tự các trường của form *Thêm* (§7.4), có **Lớp**, **không** có cột Khối; tiêu đề là nhãn của trường |

### US-13 — Vào màn qua menu

> Là người kiểm tra, tôi muốn thấy mục Học sinh trong nhóm Danh mục của menu, để kiểm tra module nằm trong khung ứng dụng như màn thật.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| AC-13.1 | Bản dev, đã đăng nhập | Xem menu | Có nhóm **Danh mục** chứa **Học sinh**; bấm mở danh sách; ở danh sách, chi tiết, form thì mục này ở trạng thái đang chọn |
| AC-13.2 | Bản dev, tài khoản có khoá `sample-catalog.students.read` | Xem menu | Thấy nhóm **Danh mục** chứa **Học sinh** (không có khoá `read` thì không thấy: AC-15.8) |
| AC-13.3 | Chạy bản `production` hoặc `e2e` | Xem menu; gõ địa chỉ `/sample-catalog/students` | Không có nhóm Danh mục/mục Học sinh; địa chỉ đó **không** hiện màn học sinh (ADR-0155 quyết định 3) |

### US-14 — Nhập học sinh từ tệp `csv`, `xlsx`, `xls`

> Là người kiểm tra, tôi muốn chọn một tệp (kể cả tệp vừa xuất ra) trong form nhập rồi bấm Nhập để thêm ngay các học sinh đúng, và nhận lại các dòng lỗi thành một tệp để sửa rồi nhập lại, để kiểm tra luồng nhập dùng chung của Core với một nghiệp vụ thật mà không làm hỏng dữ liệu đang có.

**Luồng (người dùng chốt 17/11/2026, đổi sau khi thử tay 18/11/2026):** nút **Nhập** chỉ có biểu tượng; bấm thì mở **form nhập** gồm ô chọn tệp, nút *Tải tệp mẫu*, [Huỷ] [Nhập]. Bấm *Nhập* thì form **vẫn mở**, nút đổi thành *Đang xử lý* (không có dấu "…"). Không bước kiểm trước, không xem trước. **Lỗi cả tệp:** hiện ngay dưới ô chọn tệp, không ghi gì, form vẫn mở. Xong thì **form đóng**, lưới tải lại, thông báo kết quả: không dòng lỗi thì toast "Đã thêm N"; có dòng lỗi thì thông báo ở lại kèm nút *Tải dòng lỗi*; tải hay không do người dùng quyết định.

Chỉ **thêm mới** (BR-28). Cột nhập: §7.4 — đúng các trường của form *Thêm*, tiêu đề là nhãn hoặc khoá. Chi tiết tệp dòng lỗi: `exports.md` §2.2 *Tệp dòng lỗi* (architect đã chốt). Quy ước ví dụ: "Nhập tệp T" = mở form nhập, chọn tệp T, bấm *Nhập*, chờ xong; "tệp dòng lỗi" = tệp tải về bằng nút *Tải dòng lỗi*; "hôm nay" là 17/11/2026; "Tệp T" là tệp do người kiểm tra tự soạn theo mô tả. Khi một AC nói *dòng lỗi*, nghĩa là tệp dòng lỗi có dòng đó và ô **Lỗi** của nó nêu tên cột và lý do theo TB-xx.

**Form nhập và lỗi cả tệp** (BR-28, BR-29, BR-32) — mọi AC lỗi cả tệp dưới đây: lỗi hiện ngay dưới ô chọn tệp, form vẫn mở, không học sinh nào được thêm, lưới không đổi, không tệp dòng lỗi

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| AC-14.1 | Danh sách đầy đủ | Xem thanh công cụ, bấm nút **Nhập** | Nút Nhập chỉ hiện biểu tượng, không chữ. Bấm thì mở form có đủ: ô chọn tệp, nút *Tải tệp mẫu*, *Huỷ*, *Nhập*. Chưa có lỗi nào hiện |
| AC-14.65 | Form nhập vừa mở, chưa chọn tệp | Xem nút *Nhập* | Nút *Nhập* **vô hiệu**, không bấm được |
| AC-14.64 | Form nhập đang mở, đã chọn tệp T hợp lệ | Bấm *Huỷ* | Form đóng; không học sinh nào được thêm; lưới và thông báo không đổi |
| AC-14.67 | Form nhập đang mở, đã chọn tệp T hợp lệ | Bấm *Nhập* | Trong lúc xử lý: form **vẫn mở**; nút *Nhập* đổi chữ thành *Đang xử lý* (không có dấu "…") và không bấm lại được. Xử lý xong: form **đóng**, lưới tải lại |
| AC-14.1a | Form nhập, đã chọn tệp `.xlsx` lớn hơn 20 MB | Bấm *Nhập* | Lỗi dưới ô chọn tệp nêu giới hạn dung lượng (TB-32) |
| AC-14.1b | Form nhập, đã chọn tệp có **50.001** dòng dữ liệu | Bấm *Nhập* | Lỗi dưới ô chọn tệp nêu số dòng của tệp (50.001) và giới hạn (50.000) (TB-33) |
| AC-14.2 | Form nhập, đã chọn tệp `hoc-sinh.pdf` (hoặc `.txt`, `.docx`) | Bấm *Nhập* | Lỗi dưới ô chọn tệp: sai đuôi (TB-24) |
| AC-14.3 | Form nhập, đã chọn tệp `.xlsx` dài 0 byte | Bấm *Nhập* | Lỗi dưới ô chọn tệp: không đọc được tệp (TB-25) |
| AC-14.4 | Form nhập, đã chọn tệp T chỉ có dòng tiêu đề đúng, không dòng dữ liệu | Bấm *Nhập* | Lỗi dưới ô chọn tệp: tệp không có dòng dữ liệu nào (TB-25) |
| AC-14.7 | Form nhập, đã chọn tệp T thiếu cột `Số điện thoại` | Bấm *Nhập* | Lỗi dưới ô chọn tệp nêu **tên cột thiếu** `Số điện thoại` (TB-26); không dòng nào được xử lý |
| AC-14.9 | Form nhập, đã chọn tệp T có hai cột cùng tiêu đề `Email`; hoặc một cột tiêu đề `Email`, một cột tiêu đề là khoá của Email | Bấm *Nhập* | Lỗi dưới ô chọn tệp nêu **cột lặp** (TB-26) |
| AC-14.19e | Form nhập, đã chọn tệp `.csv` mà byte không phải UTF-8 hợp lệ | Bấm *Nhập* | Lỗi dưới ô chọn tệp: không đọc được tệp (TB-25); không chữ lỗi im lặng |
| AC-14.66 | Form nhập đang hiện một lỗi cả tệp dưới ô chọn tệp | Chọn một tệp khác (ví dụ tệp T hợp lệ) | Lỗi cũ **biến mất** ngay; nút *Nhập* bấm được; nhập tệp mới thì kết quả theo tệp mới |
| AC-14.68 | Form nhập đang hiện một lỗi cả tệp | Bấm *Huỷ*, rồi mở lại form nhập | Form mở lại không còn lỗi cũ; ô chọn tệp trống; *Nhập* vô hiệu |
| AC-14.69 | Form nhập đang mở | Bấm *Tải tệp mẫu* | Tải tệp mẫu (AC-14.20); form **vẫn mở**; không học sinh nào được thêm; không thông báo nào |

**Tiêu đề cột** (BR-29)

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| AC-14.6 | Tệp T có đủ các cột của §7.4, tiêu đề viết như `  mã học sinh `, `HỌ TÊN`, … (hoa/thường lẫn lộn, thừa khoảng trắng), thứ tự cột đảo, các dòng hợp lệ | Nhập tệp T | Không lỗi tiêu đề; mỗi giá trị vào đúng trường theo tiêu đề, không theo vị trí cột |
| AC-14.6a | Tệp T có một cột đặt tiêu đề bằng **khoá** của trường thay vì nhãn (khoá do spec màn ghi, §7.4), các dòng hợp lệ | Nhập tệp T | Chấp nhận; cột đó vào đúng trường |
| AC-14.8 | Tệp T đủ cột, có thêm cột `Khối` và cột `Lớp học` (không phải trường của form *Thêm*), các dòng hợp lệ | Nhập tệp T | Các dòng **vẫn được nhập**; thông báo kết quả **nêu tên hai cột bị bỏ qua** `Khối`, `Lớp học`; giá trị hai cột này không dùng (Lớp lấy từ cột Lớp) |
| AC-14.10 | Tệp T chỉ có 6 cột bắt buộc, **không** có cột `Email`, `Địa chỉ`, `Ghi chú`, `Trạng thái`, `Đồng ý nhận thông báo`, `Ngày nhập học` | Nhập tệp T | Hợp lệ; học sinh nhập vào có Email, Địa chỉ, Ghi chú trống, `Đang học`, Đồng ý `Không`, Ngày nhập học = hôm nay (BR-07, BR-27, BR-30) |

**Kiểm từng dòng** (BR-30) — mỗi dòng dưới đây nằm trong tệp T mà các dòng khác hợp lệ, khoá `HS0201`, `HS0202`… chưa có

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| AC-14.11 | Một dòng bỏ trống Mã, Họ tên, Ngày sinh, Giới tính, Lớp, Số điện thoại | Nhập tệp T | Dòng đó là dòng lỗi; ô Lỗi nêu 6 lỗi TB-08, mỗi lỗi đúng tên cột. **Không** lỗi ở Email, Địa chỉ, Ghi chú, Trạng thái, Đồng ý nhận thông báo, Ngày nhập học |
| AC-14.12 | Ba dòng: Mã `HS12`; Mã `ABC0201`; Mã `HS 0201`; và một dòng Mã ` hs0210 ` | Nhập tệp T | Ba dòng đầu là dòng lỗi TB-09 ở cột Mã. Dòng ` hs0210 ` (chữ thường, thừa khoảng trắng) **hợp lệ**, nhập thành `HS0210` (BR-02) |
| AC-14.13 | Họ tên `  Lê   Văn  Tám ` ; `Lê Văn 3` ; 101 ký tự | Nhập tệp T | Dòng 1 hợp lệ, nhập thành `Lê Văn Tám` (BR-03); hai dòng sau là dòng lỗi TB-09 ở cột Họ tên |
| AC-14.14 | Ngày sinh `17/11/2021`; `18/11/2021`; `17/11/2005`; và một dòng ngày nhập học `09/06/2018` với ngày sinh `10/06/2013` | Nhập tệp T | `17/11/2021` hợp lệ; ba dòng còn lại là dòng lỗi TB-10 ở đúng cột (BR-04, BR-11) |
| AC-14.14a | Ngày sinh ghi ba kiểu cho cùng một ngày: chữ `10/06/2013`, chữ `2013-06-10`, ô kiểu ngày của bảng tính (`xlsx`) | Nhập tệp T | Cả ba dòng hợp lệ, cùng là ngày 10/06/2013 |
| AC-14.14b | Ngày sinh `10-06-2013`; `31/02/2013`; `mười tháng sáu` | Nhập tệp T | Mỗi dòng là dòng lỗi TB-30 ở cột Ngày sinh (không đoán thêm khuôn khác) |
| AC-14.15 | Email `abc`; SĐT `090123456`; SĐT `0901234567` | Nhập tệp T | `abc`: lỗi TB-09 cột Email; `090123456`: lỗi TB-09 cột Số điện thoại; `0901234567` hợp lệ |
| AC-14.16 | Địa chỉ 201 ký tự; Ghi chú 501 ký tự | Nhập tệp T | Lỗi TB-23 cột Địa chỉ; lỗi TB-13 cột Ghi chú. Địa chỉ đúng 200 và Ghi chú đúng 500 ký tự hợp lệ |
| AC-14.17 | Giới tính `Khác`; Lớp `13Z9`; Trạng thái `Nghỉ`; Đồng ý nhận thông báo `Y` | Nhập tệp T | Mỗi dòng là dòng lỗi TB-28 nêu các giá trị được nhận ở đúng cột (BR-05, BR-06, BR-07, BR-27) |
| AC-14.17a | Giới tính `Nam`, `nữ`; Đồng ý nhận thông báo `Có`, `không`, `true`, `false` | Nhập tệp T | Tất cả hợp lệ (nhận theo nhãn hoặc mã, không phân biệt hoa/thường; `true`/`false` nhận thêm cho ô có/không) |
| AC-14.19 | Ô Số điện thoại trong tệp `.xlsx` là kiểu **số** `901234567` (mất số 0 đầu) | Nhập tệp T | Dòng lỗi TB-09 ở cột Số điện thoại; hệ thống **không** tự thêm số 0 đầu |
| AC-14.19b | Tệp T có một dòng hoàn toàn trống giữa các dòng, một dòng lỗi Họ tên | Nhập tệp T | Dòng trống **bỏ qua**, không tính là học sinh, không tính là dòng lỗi; thông báo nêu đúng **1** dòng lỗi |
| AC-14.19c | Tệp `.xlsx` có hai sheet, sheet đầu 2 học sinh hợp lệ, sheet sau 5 học sinh | Nhập tệp T | Chỉ đọc sheet đầu: thêm đúng 2 |
| AC-14.19d | Tệp `.csv` UTF-8 (có và không dấu hiệu đầu tệp), phân tách bằng `,`; rồi bằng `;`; có `Đặng Thị Ánh Tuyết` | Nhập tệp T | Cả bốn tệp đọc được, dấu tiếng Việt đúng trong danh sách |

**Tệp mẫu** (BR-33)

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| AC-14.20 | Form nhập đang mở | Bấm *Tải tệp mẫu*, mở tệp | Tải tệp tên `hoc-sinh-mau-nhap.xlsx`: **một sheet**; **một dòng tiêu đề, không dòng dữ liệu** — tiêu đề là các cột theo thứ tự và nhãn của §7.4 (12 cột, không Khối); **không có dòng ví dụ**; không chứa học sinh nào; ô các cột chữ (Mã, Số điện thoại…) định dạng văn bản. Không học sinh nào được thêm |
| AC-14.21 | Tệp mẫu vừa tải | Gõ vào cột Mã `HS0301` và Số điện thoại `0901234567` rồi lưu | Mở lại: số điện thoại vẫn `0901234567` (số 0 đầu còn), không thành `901234567` |
| AC-14.22 | Tệp mẫu chưa điền | Nhập tệp đó | Thông báo tệp không có dòng dữ liệu nào (TB-25); không lỗi tiêu đề. Các ô trống định dạng văn bản dưới tiêu đề **không** tính là dòng dữ liệu (coi như dòng trống) |
| AC-14.23 | Tệp mẫu đã điền đúng một dòng hợp lệ | Nhập tệp đó | Thêm đúng 1 học sinh; tổng 200 → 201 |

**Nhập ngay, lưới tải lại, thông báo kết quả** (BR-32, BR-35)

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| AC-14.24 | Tệp T 3 dòng hợp lệ `HS0201`, `HS0202`, `HS0203` | Nhập tệp T | Form **đóng** khi xử lý xong (không bước xác nhận nào khác); lưới **tải lại**; tổng **203**; tìm `HS0201`…`HS0203` ra đúng dữ liệu trong tệp |
| AC-14.49 | Như AC-14.24 | Xem thông báo | **Toast** "Đã thêm 3" (TB-34), tự biến mất như toast thường; **không** nút *Tải dòng lỗi*; không tệp nào được tải |
| AC-14.26 | `HS0201` vừa nhập, tệp T để trống Trạng thái, Đồng ý, Email | Mở chi tiết `HS0201` | Trạng thái `Đang học`; Đồng ý `Không`; Khối suy từ Lớp; Email "chưa có", không `null` |
| AC-14.27 | Dòng tệp có Trạng thái `Bảo lưu` | Nhập tệp T | Học sinh có Trạng thái `Bảo lưu` |
| AC-14.28 | Đang ở trang 3 của danh sách | Nhập xong | Lưới tải lại và vẫn ở **trang 3**; tổng đã tăng |
| AC-14.50 | Đang lọc Khối `6`, nhập 1 học sinh lớp `9A1` | Nhập xong | Lưới tải lại; bộ lọc giữ nguyên; dòng mới **không** hiện (không khớp lọc); bỏ lọc thì thấy |
| AC-14.29 | Đã nhập `HS0201` | Tải lại trang (F5) | `HS0201` **mất**; tổng về 200 (BR-01) |
| AC-14.32 | Tệp T 5 dòng dữ liệu; dòng dữ liệu thứ 3 sai Họ tên | Nhập tệp T | Thêm 4 học sinh (dòng 5, sau dòng lỗi, **có** — không dừng giữa chừng); học sinh của dòng lỗi **không** có; lưới tải lại, tổng +4. Thông báo **ở lại** "Đã thêm 4 · 1 dòng lỗi" kèm nút *Tải dòng lỗi* (TB-35) |
| AC-14.33 | Mọi dòng của tệp T (5 dòng) đều lỗi | Nhập tệp T | Không học sinh nào thêm; tổng không đổi; thông báo ở lại "Đã thêm 0 · 5 dòng lỗi" kèm nút *Tải dòng lỗi* |
| AC-14.51 | Thông báo có dòng lỗi đang hiện (AC-14.32) | Chờ, rồi làm thao tác khác trên lưới | Thông báo **không tự biến mất**; chỉ mất khi người dùng đóng nó |
| AC-14.52 | Thông báo có dòng lỗi đang hiện | Đóng thông báo mà **không** bấm *Tải dòng lỗi* | Không tệp nào được tải (không tự tải) |
| AC-14.59 | Tệp T như AC-14.8 (có cột `Khối`, `Lớp học`) **và** có một dòng lỗi | Nhập tệp T | Thông báo ở lại nêu cả "Đã thêm N · 1 dòng lỗi" và tên hai cột bị bỏ qua |

**Tệp dòng lỗi** (BR-35) — chi tiết đã chốt ở `exports.md` §2.2 *Tệp dòng lỗi*

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| AC-14.53 | Thông báo có dòng lỗi (AC-14.32) | Bấm *Tải dòng lỗi*, mở tệp | Tải một tệp `.xlsx` tên `hoc-sinh-dong-loi-<yyyyMMdd'T'HHmmss'Z'>.xlsx` (ví dụ `hoc-sinh-dong-loi-20261117T083000Z.xlsx`); một sheet; dòng đầu là tiêu đề đúng **các cột của tệp mẫu** (§7.4, 12 cột, cùng thứ tự và nhãn) **cộng một cột cuối `Lỗi`**; đúng 1 dòng dữ liệu là dòng sai Họ tên |
| AC-14.54 | Tệp T 150 dòng dữ liệu, **mọi** dòng đều lỗi | Nhập tệp T, tải tệp dòng lỗi | Thông báo "Đã thêm 0 · 150 dòng lỗi"; tệp dòng lỗi có **đủ 150 dòng**, theo thứ tự trong tệp gốc, không bị cắt; không dòng hợp lệ nào |
| AC-14.55 | Một dòng lỗi đồng thời Họ tên `Lê Văn 3` và Số điện thoại `12` | Nhập tệp T, tải tệp dòng lỗi | Dòng đó có ô `Lỗi` nêu **cả hai** lỗi, mỗi lỗi dạng *nhãn cột: câu*, nối bằng `; ` (TB-09) |
| AC-14.56 | Dòng lỗi có Số điện thoại `09012345` (thiếu số), Mã `HS0210` | Mở tệp dòng lỗi | Các ô giữ nguyên **giá trị như trong tệp đã nhập**: số điện thoại không mất số 0 đầu, không bị chuẩn hoá |
| AC-14.57 | Tệp T có dòng Mã `HS0001` (đã có) với Họ tên `Người Khác` | Nhập tệp T, tải tệp dòng lỗi | Dòng đó **không nhập**, có trong tệp dòng lỗi với ô `Lỗi` là lý do trùng mã (TB-29, **khác** lỗi dữ liệu); dòng này **được tính** vào "M dòng lỗi" của thông báo; `HS0001` vẫn `Nguyễn Văn An` (không bị ghi đè) |
| AC-14.58 | Tệp dòng lỗi có dòng trùng mã `HS0001` | Sửa Mã thành `HS0230`, nhập chính tệp đó | Dòng được thêm (toast "Đã thêm 1") |
| AC-14.60 | Tệp dòng lỗi có 2 dòng lỗi | Sửa đúng cả hai dòng, nhập chính tệp đó (còn cột `Lỗi`) | Thêm đúng 2 học sinh; **không** lỗi tiêu đề, **không** thông báo cột `Lỗi` bị bỏ qua; toast "Đã thêm 2" |
| AC-14.61 | Tệp dòng lỗi 2 dòng, **chưa sửa gì** | Nhập chính tệp đó | Thông báo "Đã thêm 0 · 2 dòng lỗi" như lần đầu; cột `Lỗi` cũ không bị coi là dữ liệu; tệp dòng lỗi mới có ô `Lỗi` theo lần nhập này |
| AC-14.62 | Tệp T 3 dòng: 1 trùng mã, 1 lỗi dữ liệu, 1 hợp lệ | Nhập tệp T, tải tệp dòng lỗi | Thêm 1; thông báo "Đã thêm 1 · 2 dòng lỗi"; tệp dòng lỗi có đúng hai dòng, một lý do trùng mã (TB-29), một lỗi dữ liệu |
| AC-14.63 | Tệp T có Ghi chú `=1+1` ở một dòng **lỗi** (ví dụ Họ tên `Lê Văn 3`) | Tải tệp dòng lỗi, mở bằng bảng tính | Ô Ghi chú hiện chữ, **không** tính thành `2` (ô công thức bị vô hiệu như BR-24, wiki 15 §5.4) |

**Dòng trùng mã** (BR-31)

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| AC-14.35 | Tệp T có dòng Mã `hs0001` (chữ thường) | Nhập tệp T | Là dòng trùng mã (BR-02: không phân biệt hoa/thường), có trong tệp dòng lỗi |
| AC-14.36 | Tệp T có hai dòng cùng Mã `HS0210` (dòng 3 và dòng 5), cả hai hợp lệ | Nhập tệp T | Dòng 3 nhập; dòng 5 là dòng lỗi trùng mã (TB-29); chỉ **một** học sinh `HS0210` trong danh sách, dữ liệu theo dòng 3 |
| AC-14.37 | Đã xoá `HS0001` (US-10) | Nhập tệp T có dòng `HS0001` hợp lệ | **Nhập được** (BR-02: mã đã xoá dùng lại được); `HS0001` có dữ liệu theo tệp |
| AC-14.38 | Tệp T có hai dòng cùng Mã `HS0220`: dòng 3 **lỗi** Họ tên, dòng 5 hợp lệ | Nhập tệp T | Dòng 3 là lỗi dữ liệu (không phải trùng); dòng 5 **nhập được** — dòng lỗi không chiếm mã (BR-31) |

**Ba định dạng, và xuất rồi nhập lại**

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| AC-14.40 | Ba tệp `.csv`, `.xlsx`, `.xls` cùng nội dung gồm `HS0201 Đặng Thị Ánh Tuyết` và `HS0202 Trần O'Hara-Nguyễn` | Nhập từng tệp (trước mỗi tệp tải lại trang) | Kết quả giống nhau ở cả ba: toast "Đã thêm 2", dấu tiếng Việt (`Đ`, `Ánh`) đúng trong danh sách |
| AC-14.41 | Đã chọn `HS0001`, `HS0030`, `HS0050`, xuất tệp `xlsx`, rồi xoá ba học sinh đó | Nhập chính tệp vừa xuất | **Không** lỗi tiêu đề, **không** cột bị bỏ qua (tệp xuất không có cột Khối); toast "Đã thêm 3"; ba học sinh có lại với dữ liệu như trước: Địa chỉ có dấu phẩy của `HS0001`, ghi chú nhiều dòng và nháy kép của `HS0030`, Email/Địa chỉ/Ghi chú của `HS0050` vẫn "chưa có" (không `null`, không chữ rỗng lạ); Khối suy từ Lớp |
| AC-14.42 | Như AC-14.41 với `csv`, rồi lặp lại với `xls` (trước mỗi lần xoá lại ba học sinh) | Như AC-14.41 | Kết quả giống AC-14.41 ở cả hai định dạng |
| AC-14.43 | Tệp vừa xuất của ba học sinh, **không** xoá họ | Nhập chính tệp đó | Không học sinh nào thêm; thông báo ở lại "Đã thêm 0 · 3 dòng lỗi"; tệp dòng lỗi có 3 dòng với lý do trùng mã; dữ liệu ba học sinh **không đổi** |
| AC-14.44 | Học sinh `HS0120` (`Đã nghỉ`) nằm trong tệp xuất, đã xoá `HS0120` | Nhập lại tệp | `HS0120` có trạng thái `Đã nghỉ` |
| AC-14.45 | Tệp T có Ghi chú `=1+1`, Địa chỉ `-5 Lê Lợi` | Nhập tệp T | **Hợp lệ**, không bị từ chối vì ký tự đầu (BR-34); chi tiết hiện đúng nguyên văn `=1+1`, `-5 Lê Lợi` |
| AC-14.46 | Tệp T có dòng Ngày sinh `17/11/2021` và ô Ngày nhập học **trống** (hoặc không có cột Ngày nhập học) | Nhập tệp T | Hợp lệ; học sinh nhập vào có Ngày nhập học = **hôm nay** `17/11/2026` (BR-30) |
| AC-14.47 | Học sinh có Địa chỉ `=1+1`; xuất `csv` (ô có thêm `'` đầu, AC-12.13); xoá học sinh đó | Nhập lại chính tệp CSV | Nhập hợp lệ; Địa chỉ là `=1+1`, **không** mang thêm `'` (BR-34) |

(AC-14.1c, 14.5, 14.18, 14.19a, 14.25, 14.30, 14.31, 14.34 là bước kiểm trước, hộp nhập, xác nhận hay lưới dòng lỗi — đã gỡ 17/11/2026 khi luồng đổi thành nhập ngay; số không dùng lại.)

### US-15 — Quyền xem và quyền từng thao tác

> Là người kiểm tra, tôi muốn màn Học sinh chỉ cho thấy và cho dùng đúng những gì tài khoản của tôi được phép (xem, thêm, sửa, xoá, xuất, nhập), để kiểm tra cơ chế quyền theo màn và thao tác của Core trên một màn nghiệp vụ thật.

Quy ước: "tài khoản X" là tài khoản mang một vai trò chỉ được cấp đúng các khoá nêu; không mang cờ toàn quyền (BR-37). Luật: BR-36, bảng §6. Cách cấp khoá cho vai trò là việc của màn Vai trò của Core.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| AC-15.1 | Tài khoản có đủ sáu khoá | Vào màn Học sinh, mở menu dòng, mở chi tiết, chọn vài dòng | Thấy: mục menu *Học sinh*, nút Thêm, Xuất, Nhập; menu dòng có Xem chi tiết, Sửa, Xoá; chi tiết có Sửa, Xoá; chọn dòng thì có Xoá hàng loạt và *Xuất N* |
| AC-15.2 | Tài khoản chỉ có `read` | Vào màn, xem danh sách và chi tiết `HS0001`; tìm, lọc, sắp xếp, lưu chế độ xem | Dùng được tất cả. **Không** có: nút Thêm, Xuất, Nhập; Sửa, Xoá ở menu dòng (menu dòng chỉ còn Xem chi tiết); Sửa, Xoá ở chi tiết (chỉ còn đường về danh sách). Khi danh sách rỗng thật (AC-01.10), **không** nút *Thêm mới* |
| AC-15.3 | Tài khoản có `read` nhưng thiếu `create` (đủ các khoá còn lại) | Xem thanh công cụ; xoá hết học sinh (AC-01.10) | Không nút Thêm; trạng thái rỗng không có nút *Thêm mới*. Sửa, Xoá, Xuất, Nhập vẫn có |
| AC-15.4 | Tài khoản có `read` nhưng thiếu `update` (đủ các khoá còn lại) | Mở menu dòng `HS0001`; mở chi tiết `HS0001` | Không có Sửa ở cả hai chỗ; Xem chi tiết, Xoá vẫn có |
| AC-15.5 | Tài khoản có `read` nhưng thiếu `delete` (đủ các khoá còn lại) | Mở menu dòng; mở chi tiết; chọn 3 dòng | Không có Xoá ở menu dòng, ở chi tiết, và không có Xoá hàng loạt; Sửa, *Xuất 3* vẫn có |
| AC-15.6 | Tài khoản có `read` nhưng thiếu `export` (đủ các khoá còn lại) | Xem thanh công cụ; chọn 3 dòng | Không có nút Xuất, không có *Xuất 3*; Xoá hàng loạt vẫn có |
| AC-15.7 | Tài khoản có `read` nhưng thiếu `import` (đủ các khoá còn lại) | Xem thanh công cụ | Không có nút Nhập (nên không mở được form nhập, không tải được tệp mẫu); Thêm, Xuất vẫn có |
| AC-15.8 | Tài khoản **không có** `read` (có vài khoá khác, ví dụ `create`) | Xem menu | **Không** thấy mục *Học sinh*; nhóm *Danh mục* không hiện nếu không còn mục con nào |
| AC-15.9 | Như AC-15.8 | Gõ địa chỉ `/sample-catalog/students`, rồi `/sample-catalog/students/<id của một học sinh>` | Cả hai bị chặn theo cách Core chặn tuyến thiếu quyền; **không** hiện danh sách hay chi tiết học sinh, kể cả chớp nhoáng |
| AC-15.10 | Tài khoản toàn quyền (BR-37) | Vào màn | Thấy mọi nút như AC-15.1 |
| AC-15.11 | Màn Vai trò của Core, trang chi tiết một vai trò | Xem bảng quyền | Có hàng *Học sinh* thuộc nhóm của module `sample-catalog` với đúng sáu ô: Xem, Thêm, Sửa, Xoá, Xuất, Nhập; cấp ô nào thì tài khoản mang vai trò đó có khoá tương ứng (đối chiếu AC-15.2 … 15.7) |

## 5. Business Rule

### Về tính chất ví dụ

| # | Luật | Vi phạm thì sao |
| --- | --- | --- |
| BR-01 | Dữ liệu học sinh chỉ nằm trong bộ nhớ của phiên. Thêm, sửa, xoá, chuyển trạng thái sống tới khi **tải lại trang**; tải lại thì bộ dữ liệu mẫu trở lại nguyên trạng. **Ngoại lệ:** chế độ xem đã lưu (US-05) lưu ở máy chủ dev nên còn sau khi tải lại | Dữ liệu học sinh sống sau khi tải lại → sai |

### Thông tin học sinh

| # | Luật | Vi phạm thì sao |
| --- | --- | --- |
| BR-02 | **Mã học sinh**: bắt buộc; sau khi bỏ khoảng trắng đầu cuối và đổi chữ hoa phải đúng `HS` + 4 chữ số; **duy nhất** trong số học sinh đang có (không phân biệt hoa/thường); mã của học sinh đã xoá dùng lại được; **không sửa** sau khi tạo. Lưu chữ hoa | Thiếu: TB-08. Sai dạng: TB-09. Trùng: TB-07 (gắn ô Mã) |
| BR-03 | **Họ tên**: bắt buộc; bỏ khoảng trắng đầu cuối, gộp khoảng trắng liên tiếp; còn 1–100 ký tự; chỉ gồm chữ cái (kể cả dấu tiếng Việt), khoảng trắng, `'`, `-`, `.`. Trùng họ tên học sinh khác là **hợp lệ** | Thiếu: TB-08. Ký tự lạ/quá dài: TB-09 |
| BR-04 | **Ngày sinh**: bắt buộc; không ở tương lai; tuổi tròn tính đến hôm nay từ **5** đến **20** (cả hai đầu) | Thiếu: TB-08. Ngoài khoảng: TB-10 |
| BR-05 | **Giới tính**: bắt buộc; `Nam` hoặc `Nữ` | Thiếu: TB-08 |
| BR-06 | **Lớp**: bắt buộc; chọn từ **21 lớp cố định** — khối 6 đến 12, mỗi khối `A1`, `A2`, `A3` (`6A1` … `12A3`). **Khối** = số đầu tên lớp, chỉ hiển thị, đổi lớp thì khối đổi theo | Thiếu/ngoài danh sách: TB-08 |
| BR-07 | **Trạng thái** gồm `Đang học`, `Đã nghỉ`, `Bảo lưu`; học sinh mới mặc định `Đang học`. Trên form, công tắc *Đang theo học*: bật = `Đang học`; tắt = bắt buộc chọn tiếp `Đã nghỉ` hoặc `Bảo lưu` | Tắt mà chưa chọn: TB-08 |
| BR-09 | **Số điện thoại**: bắt buộc; đúng 10 chữ số, bắt đầu `0`, không khoảng trắng/chấm/gạch | Thiếu: TB-08. Sai: TB-09 |
| BR-10 | **Email**: không bắt buộc; nếu nhập: đúng một `@`, trước và sau `@` không rỗng, sau `@` có dấu chấm nằm giữa hai ký tự, không khoảng trắng, tối đa 100 ký tự. Không cần duy nhất | Sai: TB-09 |
| BR-11 | **Ngày nhập học**: bắt buộc; không ở tương lai; không sớm hơn **ngày sinh + 5 năm** | Thiếu: TB-08. Vi phạm: TB-10 |
| BR-15 | **Ghi chú**: không bắt buộc; tối đa 500 ký tự; cho phép xuống dòng và mọi ký tự | Quá dài: TB-13 |
| BR-26 | **Địa chỉ**: không bắt buộc; một dòng, tối đa 200 ký tự, cho phép mọi ký tự (kể cả dấu phẩy) `[Đ]` | Quá dài: TB-23 |
| BR-27 | **Đồng ý nhận thông báo**: không bắt buộc; có/không; mặc định không `[Đ]` | — |

### Danh sách

| # | Luật | Vi phạm thì sao |
| --- | --- | --- |
| BR-16 | **Tìm**: theo **mã hoặc họ tên**, khớp khi *chứa*; không phân biệt hoa/thường và **dấu**; bỏ khoảng trắng đầu cuối; rỗng = không tìm; mọi ký tự gõ vào là chữ thường (không ký tự đại diện) | — |
| BR-17 | **Lọc**: Lớp, Khối, Trạng thái (chọn nhiều giá trị) và Giới tính (một giá trị hoặc Tất cả). Trong **một** tiêu chí là HOẶC; **giữa** các tiêu chí và với ô tìm là VÀ | — |
| BR-18 | **Sắp xếp**: một cột tại một thời điểm, tăng/giảm. Chỉ sắp xếp được theo Mã học sinh, Họ tên, Ngày sinh, Giới tính, Lớp, Trạng thái, Email; **Khối, Ngày nhập học, Số điện thoại, Địa chỉ không sắp xếp được**. Họ tên: bảng chữ cái tiếng Việt có dấu. Lớp: theo khối rồi tên lớp (`9A3` trước `10A1`). Trạng thái: `Đang học`, `Bảo lưu`, `Đã nghỉ`. Bằng nhau: theo mã tăng dần. Giá trị trống luôn xếp cuối cả hai chiều. Mặc định: Mã tăng dần | — |
| BR-19 | **Phân trang**: cỡ 20, 50, 100, mặc định 20; trang từ 1. Đổi tìm, lọc, cột sắp xếp hoặc cỡ trang thì về trang 1. Xoá làm trang hiện tại hết dòng thì lùi về trang cuối còn dòng | — |
| BR-20 | **Chọn**: gắn với học sinh; giữ qua đổi trang và sắp xếp; **bỏ** khi đổi tìm/lọc và sau khi hành động hàng loạt hoàn tất; **không từ chối** chọn dòng thứ 101, nhưng khi đã chọn **quá 100** học sinh thì **Xoá** và **Xuất N** vô hiệu (lý do TB-14) tới khi bỏ chọn về ≤ 100. Hành động hàng loạt **chỉ áp cho dòng đã chọn**; phạm vi "Chọn tất cả N kết quả" chỉ dùng cho **Xuất**, **Xoá** bị vô hiệu ở phạm vi đó | Chọn quá 100: lưới vẫn chọn, hai nút (Xoá, Xuất N) vô hiệu, TB-14 |
| BR-25 | **Hiển thị**: ngày `dd/MM/yyyy`; nhãn giới tính, trạng thái như §3; mọi chữ giao diện tiếng Việt | — |

### Thao tác

| # | Luật | Vi phạm thì sao |
| --- | --- | --- |
| BR-22 | **Xoá**: xoá khỏi bộ nhớ, **không hoàn tác**; mọi trạng thái đều xoá được. Luôn có hộp xác nhận nêu số lượng (hàng loạt) hoặc họ tên và mã (một) | Huỷ xác nhận: không thay đổi |
| BR-24 | **Xuất tệp**: định dạng `csv`, `xlsx` hoặc `xls`, người dùng chọn lúc xuất (ADR-0158 quyết định 34); cả ba cùng nội dung. Có học sinh được chọn thì xuất **đúng các học sinh đó** (tối đa 100; chọn quá 100 thì nút *Xuất N* vô hiệu — BR-20); không chọn, hoặc ở phạm vi "tất cả kết quả", thì xuất **mọi dòng khớp tìm + lọc** (mọi trang). Dòng theo sắp xếp đang xem. Cột cố định, **không phụ thuộc** cột đang ẩn: **đúng các trường của form *Thêm*** theo §7.4 — Mã học sinh, Họ tên, Ngày sinh, Giới tính, Lớp, Trạng thái, Số điện thoại, Email, Địa chỉ, Ngày nhập học, Đồng ý nhận thông báo (`Có`/`Không`), Ghi chú; tiêu đề là nhãn của trường; **không có cột Khối** (người dùng: xuất lớp là được, không cần khối; Khối suy từ Lớp, BR-06). Giá trị có dấu phân cách, nháy kép hay xuống dòng đặt trọn trong một ô. Tên tệp `hoc-sinh-<yyyyMMdd>` + đuôi của định dạng đã chọn. 0 dòng thì nút Xuất **vô hiệu**, không tải. Xuất không đổi lựa chọn. **Vô hiệu ô công thức:** giá trị bắt đầu bằng ký tự công thức **phải bị vô hiệu hoá trong tệp, ở cả ba định dạng**, để bảng tính mở tệp không tính nó như công thức. Chỉ áp cho tệp, không đổi dữ liệu trong ứng dụng. **Tập ký tự và cách vô hiệu theo [`wiki 15`](../../docs/wiki-core/be/15-import-export.md) §5.4** (một nguồn, không chép ở đây); tệp CSV xuất ra rồi nhập lại không mang thêm ký tự (BR-34) | 0 dòng: Xuất vô hiệu, TB-15 |

### Nhập tệp

Khuôn nhập chung (kiểm tiêu đề, ba bước, mã lỗi, giới hạn của nguồn HTTP): [`exports.md`](../../docs/contracts/exports.md) §2. Các luật dưới đây là phần **riêng của học sinh**.

| # | Luật | Vi phạm thì sao |
| --- | --- | --- |
| BR-28 | **Phạm vi nhập:** chỉ áp dụng cho học sinh (Danh mục học sinh) lúc này. Đuôi tệp nhận: `csv`, `xlsx`, `xls`. **Chỉ thêm mới**: nhập không bao giờ sửa, ghi đè hay xoá học sinh đã có; dòng trùng mã bị bỏ qua (BR-31). **Giới hạn** (mặc định Core, người dùng chốt 17/11/2026): tệp tối đa **20 MB**, tối đa **50.000 dòng** dữ liệu (dòng trống hoàn toàn không tính); giới hạn **lộ qua lỗi hiện dưới ô chọn tệp khi vượt**, không có chỗ nói trước. Tệp dòng lỗi (BR-35) chứa **mọi** dòng lỗi, không cắt ở 100 dòng | Đuôi khác: TB-24. Tệp không đọc được hay không có dòng dữ liệu: TB-25. Quá 20 MB: TB-32. Quá 50.000 dòng: TB-33 |
| BR-29 | **Cột nhập là đúng các trường của form *Thêm*** (người dùng: "thêm mới thế nào thì cho import từng đó cột") — §7.4; **không có Khối**. Tiêu đề cột là **nhãn hoặc khoá** của trường, so không phân biệt hoa/thường, sau khi bỏ khoảng trắng đầu cuối; thứ tự cột tự do. Thiếu cột bắt buộc, hay hai tiêu đề cùng chỉ một trường (cùng chữ, hoặc một nhãn một khoá) là lỗi **cả tệp** — không xử lý dòng nào, không ghi gì. Tiêu đề **không** chỉ trường nào (ví dụ `Khối`, cột gõ sai) **bị bỏ qua và được nêu tên** trong thông báo kết quả; giá trị cột đó không dùng. **Ngoại lệ `[Đ]`:** cột `Lỗi` của tệp dòng lỗi (BR-35) bị bỏ qua **im lặng**, không nêu tên, để nhập lại được chính tệp đó. Cột tuỳ chọn có thể vắng hẳn. Dòng trống hoàn toàn bỏ qua; `.xlsx`, `.xls` đọc sheet đầu; CSV UTF-8, dấu phân tách tự dò. Chi tiết: [`exports.md`](../../docs/contracts/exports.md) §2 "Luật đọc tệp" | Thiếu/lặp: TB-26. Cột bị bỏ qua: tên cột nêu trong TB-34/TB-35 (cảnh báo, không chặn) |
| BR-30 | **Giá trị mỗi dòng** kiểm bằng **đúng luật trường đã có**: Mã BR-02, Họ tên BR-03, Ngày sinh BR-04, Giới tính BR-05, Lớp BR-06, Trạng thái BR-07, Số điện thoại BR-09, Email BR-10, Ngày nhập học BR-11, Ghi chú BR-15, Địa chỉ BR-26, Đồng ý nhận thông báo BR-27 — cùng chuẩn hoá (bỏ khoảng trắng, gộp khoảng trắng họ tên, mã đổi chữ hoa) và cùng ngưỡng như form Thêm. Tuổi, "không ở tương lai" tính theo **hôm nay lúc nhập**. **Ô trống của cột tuỳ chọn nhận giá trị mặc định như form *Thêm*:** Trạng thái → `Đang học` (BR-07); Đồng ý nhận thông báo → `Không` (BR-27); Ngày nhập học → **hôm nay** (người dùng chốt 17/11/2026: "ngày khi import thì lấy mặc định ngày hiện tại", đã xác nhận cách hiểu ô trống), rồi vẫn kiểm BR-11. Giá trị chọn trong danh sách (Giới tính, Lớp, Trạng thái, Đồng ý nhận thông báo) khớp theo **nhãn hoặc mã**; **không phân biệt hoa/thường** (architect đã chốt luật đọc, `exports.md` §2); ô có/không nhận thêm `true`/`false`; ngoài danh sách là lỗi. Ngày nhận: ô kiểu ngày của bảng tính, chữ `dd/MM/yyyy`, chữ `yyyy-MM-dd`; khuôn khác hay ngày không có thật là lỗi. Ô số ở cột chữ đọc thành đúng chuỗi chữ số của nó, **không tự thêm số 0 đầu đã mất** (Số điện thoại mất số 0 thì BR-09 báo lỗi). Khối **không nhập riêng**, suy từ Lớp (BR-06). Một dòng ghi **mọi** lỗi của nó vào ô `Lỗi` của tệp dòng lỗi `[Đ]`, mỗi lỗi nêu tên cột và lý do | Thiếu: TB-08. Sai dạng: TB-09. Ngày: TB-10 (không đọc được ngày: TB-30). Ghi chú: TB-13. Địa chỉ: TB-23. Ngoài danh sách: TB-28 |
| BR-31 | **Khoá trùng là mã học sinh** (BR-02): so sau chuẩn hoá, không phân biệt hoa/thường. Dòng trùng khi mã đã có học sinh đang có **hoặc** đã xuất hiện ở dòng trước **hợp lệ** trong cùng tệp (dòng lỗi **không chiếm mã**: dòng sau cùng mã vẫn nhập được). Dòng trùng **bỏ qua**, không ghi đè, và nằm trong **tệp dòng lỗi** với lý do trùng mã (BR-35). Mã của học sinh đã xoá không tính là trùng (BR-02). Học sinh nhập vào không thay đổi dòng nào đã có | Trùng: TB-29 (khác TB-07, thông báo của form) |
| BR-32 | **Luồng nhập (người dùng chốt 17/11/2026, đổi 18/11/2026 sau khi thử tay):** nút Nhập chỉ có biểu tượng; bấm thì mở **form nhập** gồm ô chọn tệp, nút *Tải tệp mẫu*, [Huỷ] [Nhập]. Nút *Nhập* **vô hiệu khi chưa chọn tệp**. Không bước kiểm trước, không xem trước. Bấm *Nhập*: form **vẫn mở**, nút đổi chữ thành *Đang xử lý* (không có dấu "…") và không bấm lại được. **Lỗi cả tệp** (BR-28, BR-29: đuôi, không đọc được, quá giới hạn, thiếu hay lặp cột): hiện **ngay dưới ô chọn tệp**, form vẫn mở, **không ghi gì**; chọn tệp khác thì lỗi cũ biến mất; *Huỷ* đóng form không làm gì. Còn lại: xử lý từng dòng độc lập, thêm **mọi dòng hợp lệ** — dòng lỗi không làm hỏng dòng khác, không có chế độ tất cả-hoặc-không. Xong thì **form đóng**, **lưới tải lại**, giữ trang, tìm, lọc, sắp xếp. Học sinh nhập vào là học sinh mới, giống học sinh Thêm bằng form (ADR-0158 quyết định 42). Dữ liệu sống trong bộ nhớ như BR-01. **Thông báo kết quả:** không dòng lỗi → **toast** "Đã thêm N"; có dòng lỗi → thông báo **ở lại tới khi người dùng đóng**, nội dung "Đã thêm N · M dòng lỗi" kèm nút *Tải dòng lỗi*; có cột bị bỏ qua thì nêu tên cột (cả hai trường hợp). **Tải hay không là do người dùng quyết định** — không tự tải | Lỗi cả tệp (dưới ô chọn tệp): TB-24, TB-25, TB-26, TB-32, TB-33. Kết quả: TB-34, TB-35 |
| BR-33 | **Tệp mẫu:** `.xlsx`, **một sheet, một dòng tiêu đề và không dòng dữ liệu** — tiêu đề là các cột nhập (nhãn trường) theo thứ tự §7.4; **không dòng ví dụ**; ô các cột chữ (Mã, Số điện thoại…) định dạng văn bản để số 0 đầu không mất. Các ô trống định dạng văn bản dưới tiêu đề được bộ đọc coi là dòng trống, không phải dữ liệu (`exports.md` §2.1). Không chứa dữ liệu học sinh. Tên tệp `hoc-sinh-mau-nhap.xlsx` (không ngày giờ, khác tên tệp xuất) | — |
| BR-34 | **Nhập không từ chối giá trị chỉ vì ký tự đầu là ký tự công thức** (ADR-0158 quyết định 14; tập ký tự ở wiki 15 §5.4): đó vẫn là dữ liệu bình thường nếu qua luật trường; được lưu và hiện như chữ. Chống chèn công thức là việc của phía **xuất** (BR-24). Riêng CSV: ô có `'` đứng đầu mà theo sau là ký tự công thức thì `'` được **gỡ** khi nhập, nên tệp CSV xuất ra nhập lại không đổi dữ liệu; giá trị thật bắt đầu bằng `'` rồi ký tự công thức mất dấu `'` khi nhập từ CSV (cái giá đã chấp nhận, ADR-0158 quyết định 40) | — |
| BR-35 | **Tệp dòng lỗi** (người dùng chốt: "nếu tệp có dòng lỗi thì các dòng đúng cho phép nhập và xuất trả các dòng lỗi"): có **đúng các cột của tệp mẫu** (§7.4, cùng thứ tự và nhãn) **cộng cột `Lỗi`**, và chứa **mọi dòng lỗi** (lỗi dữ liệu lẫn dòng trùng mã — các dòng này cũng nằm trong số "M dòng lỗi" của thông báo), theo thứ tự trong tệp gốc, không dòng hợp lệ, không cột số dòng. **Sửa xong thì nhập lại được chính tệp đó**; khi nhập lại, cột `Lỗi` bị bỏ qua im lặng (BR-29). Chi tiết đã chốt (architect, ADR-0158 quyết định 43) **ở [`exports.md`](../../docs/contracts/exports.md) §2.2 mục *Tệp dòng lỗi*, spec này không chép lại**: định dạng luôn `.xlsx`; tên `hoc-sinh-dong-loi-<yyyyMMdd'T'HHmmss'Z'>.xlsx`; ô `Lỗi` ghi mọi lỗi của dòng dạng *nhãn cột: câu* nối `; `; giá trị ô là chuỗi gốc người dùng đã gửi; ô công thức bị vô hiệu như tệp xuất (wiki 15 §5.4) | — |

### Quyền

| # | Luật | Vi phạm thì sao |
| --- | --- | --- |
| BR-36 | **Màn Học sinh gác bằng sáu khoá** `sample-catalog.students.read` (Xem), `.create` (Thêm), `.update` (Sửa), `.delete` (Xoá), `.export` (Xuất), `.import` (Nhập) — bảng hành động ở §6. **Thiếu khoá thì nút/mục của hành động đó ẩn** (không vô hiệu hoá). **Thiếu `read`** thì không thấy mục menu *Học sinh* (nhóm *Danh mục* chỉ hiện khi còn mục con) và vào địa chỉ màn (danh sách lẫn chi tiết) bị chặn. Có `read` mà thiếu khoá khác: vẫn xem được, chỉ mất nút tương ứng. Một tài khoản có khoá nào thì dùng được hành động đó, không phụ thuộc khoá khác ngoài `read` | Thiếu `read`: không thấy menu, địa chỉ bị chặn. Thiếu khoá khác: nút ẩn |
| BR-37 | **Tài khoản toàn quyền của Core** (quản trị đơn vị, tài khoản vận hành, tức mang cờ bypass — ADR-0159) nhận đủ sáu khoá như mọi khoá trong danh mục quyền | — |

## 6. Quyền

> **Màn Học sinh gác bằng sáu khoá — người dùng chốt 18/11/2026, [ADR-0159](../../docs/adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 7** (sửa một phần ADR-0155 quyết định 10, nay không còn "không kiểm quyền"). Màn là một tài nguyên quyền `sample-catalog.students`; khoá đặt theo khuôn `<màn>.<thao tác>`. Cách khai khoá (script SQL của module, bảng quyền, tuyến, menu) là việc của ADR-0159, spec này không chép. Module thật **không chép phần này**: dự án hạ nguồn khai quyền riêng cho màn của mình.

| Hành động | Khoá | Thiếu khoá thì |
| --- | --- | --- |
| **Xem**: tuyến, mục menu, danh sách, tìm, lọc, sắp xếp, chế độ xem, chi tiết | `sample-catalog.students.read` | Không thấy mục menu; vào địa chỉ màn bị chặn (BR-36) |
| **Thêm**: nút Thêm, nút *Thêm mới* ở trạng thái rỗng, form Thêm | `sample-catalog.students.create` | Nút ẩn |
| **Sửa**: Sửa ở menu dòng và ở chi tiết, form Sửa | `sample-catalog.students.update` | Nút ẩn |
| **Xoá**: Xoá một học sinh (menu dòng, chi tiết) và Xoá hàng loạt | `sample-catalog.students.delete` | Nút ẩn |
| **Xuất**: Xuất, Xuất N (cả ba định dạng) | `sample-catalog.students.export` | Nút ẩn |
| **Nhập**: nút Nhập, form nhập, tải tệp mẫu, tải dòng lỗi | `sample-catalog.students.import` | Nút ẩn |
| Lưu chế độ xem | Không khoá riêng của module (chỉ cần đã đăng nhập, như Core); dùng được khi vào được màn | — |

## 7. Dữ liệu

### 7.1 Thực thể

Mức nghiệp vụ; không có bảng/database.

**Học sinh**

| Trường | Kiểu ô | Bắt buộc | Ràng buộc |
| --- | --- | --- | --- |
| Mã học sinh | Chữ | Có | BR-02 |
| Họ tên | Chữ | Có | BR-03 |
| Ngày sinh | Chọn ngày | Có | BR-04 |
| Giới tính | Nhóm nút tròn | Có | BR-05 |
| Lớp | Chọn trong danh sách có tìm | Có | BR-06 |
| Khối | Chữ chỉ đọc, theo Lớp | — | BR-06 |
| Trạng thái | Công tắc + nhóm nút tròn khi tắt | Có | BR-07 |
| Số điện thoại | Chữ | Có | BR-09 |
| Email | Chữ | Không | BR-10 |
| Địa chỉ | Chữ | Không | BR-26 |
| Ngày nhập học | Chọn ngày | Có | BR-11 |
| Đồng ý nhận thông báo | Một ô tích | Không | BR-27 |
| Ghi chú | Nhiều dòng | Không | BR-15 |

### 7.2 Bộ dữ liệu mẫu

Sinh sẵn, **tất định** (mỗi lần tải trang ra cùng một bộ). Con số là giá trị thiết kế để đối chiếu, không phải nghiệp vụ.

| Mục | Yêu cầu |
| --- | --- |
| Số học sinh | **200**, mã `HS0001` … `HS0200`, theo khối: `HS0001`–`HS0030` khối 6, `HS0031`–`HS0060` khối 7, `HS0061`–`HS0090` khối 8, `HS0091`–`HS0120` khối 9, `HS0121`–`HS0148` khối 10, `HS0149`–`HS0174` khối 11, `HS0175`–`HS0200` khối 12 |
| Lớp | 21 lớp, sĩ số mỗi lớp 8–10; lớp nào cũng có học sinh |
| Trạng thái | `Đang học` 160, `Đã nghỉ` 24, `Bảo lưu` 16; rải đều các khối |
| Giới tính | `Nam` 102, `Nữ` 98 |
| Họ tên | Họ tên Việt có dấu, có chữ `Đ`, họ kép/tên đệm kép; vài họ tên trùng (khác mã) |
| Ngày sinh | Khối 6 sinh năm 2015, mỗi khối lên một tuổi (khối 12 sinh 2009); ngày/tháng rải đều; mọi tuổi trong khoảng BR-04 |
| Ngày nhập học | Rải 2020–2026: đa số `05/09` năm vào khối 6 (khối 6 → `05/09/2026`, khối 12 → `05/09/2020`); ~10% chuyển đến giữa chừng, ngày bất kỳ sau đó, không ở tương lai |
| Số điện thoại | Mọi học sinh có, đúng BR-09 |
| Email | ~30% không có |
| Địa chỉ | ~20% không có; còn lại dạng `12 Nguyễn Trãi, Quận 1, TP. Hồ Chí Minh` (có dấu phẩy) |
| Đồng ý nhận thông báo | ~60% có |
| Ghi chú | ~15% có |

### 7.3 Học sinh ghim

| Mã | Đặc điểm cố định |
| --- | --- |
| `HS0001` | `Nguyễn Văn An`, `Nam`, sinh `12/03/2015`, `6A1`, `Đang học`, nhập học `05/09/2026`; có số điện thoại, email, địa chỉ có dấu phẩy; đồng ý nhận thông báo |
| `HS0030` | Ghi chú nhiều dòng, có dấu phẩy và dấu nháy kép |
| `HS0031` | Ghi chú đúng 500 ký tự |
| `HS0050` | Không email, không địa chỉ, không ghi chú |
| `HS0075`, `HS0076` | Cùng họ tên `Trần Thị Mai`, khác ngày sinh |
| `HS0099` | Họ tên dài hơn 60 ký tự |
| `HS0120` | Khối 9, `Đã nghỉ` |
| `HS0150` | `Bảo lưu` |
| `HS0160` | `Đặng Thị Ánh Tuyết` |

### 7.4 Cột của tệp nhập và tệp xuất

**Đúng các trường của form *Thêm*** (§7.1 trừ Khối) — người dùng chốt 17/11/2026. Danh sách này là cột của tệp nhập, của tệp xuất (BR-24) và của tệp mẫu (BR-33), theo đúng thứ tự dưới đây. Tiêu đề là **nhãn** của trường (cùng nhãn ô của form); tệp nhập nhận thêm **khoá** của trường làm tiêu đề — khoá do khai báo trường của module ghi, spec màn chốt cùng nhãn. "Cột bắt buộc" = cột phải có mặt trong tệp **và** ô phải có giá trị; "tuỳ chọn" = cột có thể vắng, ô có thể trống và nhận giá trị mặc định.

| Tiêu đề (nhãn) | Cột | Giá trị nhận | Luật |
| --- | --- | --- | --- |
| Mã học sinh | Bắt buộc | `HS` + 4 chữ số | BR-02, BR-31 |
| Họ tên | Bắt buộc | Chữ | BR-03 |
| Ngày sinh | Bắt buộc | Ngày: ô kiểu ngày, `dd/MM/yyyy`, `yyyy-MM-dd` | BR-04 |
| Giới tính | Bắt buộc | `Nam` hoặc `Nữ` | BR-05 |
| Lớp | Bắt buộc | Một trong 21 lớp, ví dụ `9A2` | BR-06 |
| Trạng thái | Tuỳ chọn; trống = `Đang học` | `Đang học`, `Đã nghỉ`, `Bảo lưu` | BR-07 |
| Số điện thoại | Bắt buộc | 10 chữ số, bắt đầu `0` | BR-09 |
| Email | Tuỳ chọn | Email | BR-10 |
| Địa chỉ | Tuỳ chọn | Một dòng, tối đa 200 ký tự | BR-26 |
| Ngày nhập học | Tuỳ chọn; trống = hôm nay (form điền sẵn hôm nay) | Ngày như Ngày sinh | BR-11 |
| Đồng ý nhận thông báo | Tuỳ chọn; trống = `Không` | `Có` hoặc `Không` (nhận thêm `true`, `false`) | BR-27 |
| Ghi chú | Tuỳ chọn | Nhiều dòng, tối đa 500 ký tự | BR-15 |

Khối **không** là cột: suy từ Lớp (BR-06), chỉ để xem. Tệp có cột Khối (ví dụ tệp xuất của bản cũ) vẫn nhập được, cột đó bị bỏ qua, tên cột nêu trong thông báo kết quả (BR-29, TB-34/TB-35). Tệp dòng lỗi (BR-35) thêm cột `Lỗi` sau cột cuối.

## 8. Thông báo cho người dùng

Cột *Người dùng cần hiểu* là ý nghĩa. Cột *Gợi ý câu chữ* là hướng đã duyệt; câu chữ thật và khoá dịch do `design-expert` chốt ở spec màn. `{…}` là giá trị chèn vào.

| # | Tình huống | Người dùng cần hiểu điều gì | Gợi ý câu chữ |
| --- | --- | --- | --- |
| TB-01 | Thêm thành công | Học sinh đã được thêm | "Đã thêm học sinh {họ tên}." |
| TB-02 | Sửa thành công | Thay đổi đã lưu | "Đã cập nhật học sinh {họ tên}." |
| TB-03 | Xoá thành công | Đã xoá bao nhiêu học sinh | "Đã xoá {n} học sinh." |
| TB-05 | Hộp xác nhận xoá | Sắp xoá ai/bao nhiêu học sinh; không hoàn tác | "Xoá {n} học sinh? Không thể hoàn tác." / "Xoá học sinh {họ tên} ({mã})? Không thể hoàn tác." |
| TB-07 | Mã trùng | Mã đã có học sinh khác dùng | "Mã học sinh {mã} đã tồn tại." |
| TB-08 | Ô bắt buộc trống/chưa chọn | Ô này phải có giá trị | "Vui lòng nhập {tên trường}." / "Vui lòng chọn {tên trường}." |
| TB-09 | Giá trị sai dạng (mã, họ tên, email, số điện thoại) | Không đúng dạng; nói rõ dạng đúng | "Mã học sinh gồm HS và 4 chữ số, ví dụ HS0123." · "Họ tên chỉ gồm chữ cái, khoảng trắng, dấu ' - ., tối đa 100 ký tự." · "Email không hợp lệ." · "Số điện thoại gồm 10 chữ số, bắt đầu bằng 0." |
| TB-10 | Ngày ngoài khoảng | Ngày sinh cho tuổi 5–20; ngày nhập học không ở tương lai và không sớm hơn ngày sinh + 5 năm | "Ngày sinh phải cho tuổi từ 5 đến 20." · "Ngày nhập học không được ở tương lai hoặc sớm hơn ngày sinh cộng 5 năm." |
| TB-13 | Ghi chú quá dài | Tối đa 500 ký tự | "Ghi chú tối đa 500 ký tự." |
| TB-14 | Chọn quá 100 học sinh | Xoá hàng loạt và *Xuất N* không dùng được cho tới khi bỏ chọn bớt (lý do ở tooltip nút vô hiệu); việc chọn không bị chặn | "Chỉ thao tác tối đa 100 học sinh một lần. Hãy bỏ chọn bớt." |
| TB-15 | Xuất khi không có dòng | Nút Xuất không dùng được vì không có gì để xuất (lý do ở tooltip) | "Không có học sinh nào để xuất." |
| TB-16 | Mở chi tiết học sinh không có | Không có hoặc đã bị xoá; đường về danh sách | "Không tìm thấy học sinh. Có thể học sinh đã bị xoá hoặc dữ liệu mẫu đã được nạp lại." |
| TB-17 | Huỷ form khi đã nhập dở | Thay đổi chưa lưu sẽ mất | "Bỏ các thay đổi chưa lưu?" (Ở lại / Bỏ thay đổi) |
| TB-18 | Xuất thành công | Đã xuất bao nhiêu học sinh | "Đã xuất {n} học sinh." |
| TB-19 | Lưu Sửa khi không đổi gì | Không có gì cần lưu | "Không có thay đổi nào để lưu." |
| TB-20 | Danh sách rỗng thật | Chưa có học sinh; có thể thêm | "Chưa có học sinh." + nút "Thêm mới" |
| TB-21 | Không có kết quả theo tìm/lọc | Không khớp; có thể xoá tìm/lọc | "Không có học sinh phù hợp." + nút xoá tìm kiếm và bộ lọc |
| TB-23 | Địa chỉ quá dài | Tối đa 200 ký tự | "Địa chỉ tối đa 200 ký tự." |
| TB-24 | Chọn tệp sai đuôi (nhập) — lỗi cả tệp, hiện dưới ô chọn tệp của form nhập, không ghi gì | Chỉ nhận `csv`, `xlsx`, `xls` | Câu do `design-expert` chốt (khoá `chung.nhapTep.*` của hộp nhập không còn áp dụng) |
| TB-25 | Tệp không đọc được, hoặc không có dòng dữ liệu — lỗi cả tệp, hiện dưới ô chọn tệp của form nhập, không ghi gì | Hai tình huống, hai câu: tệp hỏng/rỗng/mã hoá sai; tệp chỉ có tiêu đề | Không đọc được: câu của mã `loi.CORE.VALIDATION.FAILED`. Không có dòng dữ liệu: câu do `design-expert` chốt |
| TB-26 | Tiêu đề cột sai (nhập) — lỗi cả tệp, hiện dưới ô chọn tệp của form nhập, không ghi gì | Nêu rõ cột thiếu, cột lặp; không dòng nào được xử lý | Câu do `design-expert` chốt; nêu tên cột thiếu và cột lặp |
| TB-28 | Giá trị ngoài danh sách (nhập) | Cột chỉ nhận các giá trị liệt kê; ghi vào ô `Lỗi` của tệp dòng lỗi | "{Tên cột} chỉ nhận: {danh sách giá trị}." |
| TB-29 | Dòng trùng mã (nhập) | Dòng trùng khoá với bản ghi đã có hoặc dòng trước; dòng này không được thêm; ghi vào ô `Lỗi` của tệp dòng lỗi; câu **không nêu mã học sinh** | Câu của mã `loi.CORE.IMPORT.DUPLICATE_ROW` (không tham số) |
| TB-30 | Ngày không đọc được (nhập) | Không hiểu được ngày; nêu dạng đúng (khuôn dd/MM/yyyy); ghi vào ô `Lỗi` | "{Tên cột} phải là ngày dạng dd/MM/yyyy." |
| TB-32 | Tệp quá lớn (nhập) — lỗi cả tệp, hiện dưới ô chọn tệp của form nhập, không ghi gì | Vượt dung lượng tối đa; nêu giới hạn (đơn vị theo câu của mã, hiện tính bằng byte) | Câu của mã `loi.CORE.FILE.TOO_LARGE` |
| TB-33 | Quá nhiều dòng (nhập) — lỗi cả tệp, hiện dưới ô chọn tệp của form nhập, không ghi gì | Tệp có nhiều dòng hơn giới hạn; nêu cả hai số | Câu của mã `loi.CORE.IMPORT.TOO_MANY_ROWS` |
| TB-34 | Nhập xong, **không** dòng lỗi | Đã thêm bao nhiêu học sinh; toast tự biến mất; nếu có cột bị bỏ qua thì nêu tên cột | "Đã thêm {N} học sinh." (+ "Bỏ qua cột: {…}." khi có) |
| TB-35 | Nhập xong, **có** dòng lỗi | Đã thêm bao nhiêu, bao nhiêu dòng lỗi (gộp lỗi dữ liệu và trùng mã); thông báo **ở lại tới khi người dùng đóng**; có nút *Tải dòng lỗi*, tải hay không do người dùng quyết định; nếu có cột bị bỏ qua thì nêu tên cột | "Đã thêm {N} · {M} dòng lỗi" + nút "Tải dòng lỗi" (+ "Bỏ qua cột: {…}." khi có) |

## 9. Câu hỏi còn mở

### Phần nhập, xuất (lô 3 ADR-0158) — Q-9…Q-16: người dùng đã trả lời 17/11/2026

Câu trả lời do phiên chính ghi lại, quyết định kỹ thuật đi kèm do architect chốt ở ADR-0158 (sửa lần hai) và [`exports.md`](../../docs/contracts/exports.md) §2. Số Q-9…Q-16 không dùng lại.

| # | Câu hỏi | Đã chốt | Vào luật |
| --- | --- | --- | --- |
| Q-9 | Giới hạn nhập (không còn chỗ nói trước) | Theo mặc định Core: tệp tối đa 20 MB, 50.000 dòng (ADR-0158 quyết định 26, 43); giới hạn lộ qua lỗi dưới ô chọn tệp khi vượt, không có chỗ nói trước. Con số "100 dòng lỗi" không còn áp dụng: tệp dòng lỗi chứa mọi dòng lỗi (luồng 17/11/2026) | BR-28, AC-14.1a, 14.1b, TB-32, TB-33 |
| Q-10 | Cột `Khối` | Cột nhập đúng các trường của form *Thêm*, không có Khối; cột Khối trong tệp bị bỏ qua, tên cột nêu trong thông báo kết quả (ADR-0158 quyết định 8) | BR-29, §7.4, AC-14.8, AC-14.59, TB-34, TB-35 |
| Q-11 | Kiểu ô ngày, số | Nhận ô kiểu ngày, chữ `dd/MM/yyyy`, chữ `yyyy-MM-dd`; không tự thêm số 0 đầu đã mất (quyết định 37) | BR-30, AC-14.14a, 14.14b, 14.19, TB-30 |
| Q-12 | Dòng lỗi và khoá trùng | Dòng lỗi không chiếm mã (quyết định 38) | BR-31, AC-14.38 |
| Q-13 | Chi tiết đọc tệp | Dòng trống bỏ qua; sheet đầu; CSV UTF-8, dấu phân tách tự dò; byte sai là không đọc được (quyết định 39) | BR-29, AC-14.19b–e |
| Q-15 | Ký tự công thức khi xuất | Một nguồn: wiki 15 §5.4, cả ba định dạng; CSV xuất ra nhập lại không mang thêm `'` (quyết định 40) | BR-24, BR-34, AC-12.13–12.15, AC-14.47 |
| Q-16 | Tên tệp mẫu | `hoc-sinh-mau-nhap.xlsx` (quyết định 41) | BR-33, AC-14.20 |
| Q-14 | Nhật ký khi Trạng thái ≠ `Đang học` | **Đóng, không còn đối tượng:** người dùng thu hẹp phạm vi, bỏ cả Nhật ký sửa (BR-23 gỡ) nên không có nhật ký để ghi gì | — |
| — | Ngày nhập học trống khi nhập | **Đã xác nhận:** ô trống (hoặc cột vắng) thì lấy hôm nay, cột tuỳ chọn | BR-30, §7.4, AC-14.10, AC-14.46 |

Ngoài bảng, người dùng còn chốt: cột nhập đúng các trường của form *Thêm* ("thêm mới thế nào thì cho import từng đó cột"); tiêu đề nhận nhãn hoặc khoá; tệp xuất có Lớp, không Khối ("xuất lớp là được, không cần khối").

### Không còn câu hỏi mở của phần nhập, xuất

Khớp giá trị chọn không phân biệt hoa/thường: **đã đóng** (architect chốt luật đọc 4). Chi tiết tệp dòng lỗi (định dạng, tên, cột `Lỗi`, nhập lại, không cột số dòng, ô công thức): **đã đóng** — architect chốt ở ADR-0158 quyết định 43 và `exports.md` §2.2 *Tệp dòng lỗi* (17/11/2026), vào BR-35, AC-14.53 … 14.63. Tệp mẫu một dòng tiêu đề kèm ô trống định dạng văn bản: BR-33, AC-14.20, AC-14.22.

### Còn mở — không chặn thi công

- **Q-17 — Cột chọn dòng khi tài khoản thiếu cả `delete` lẫn `export`.** Cột chọn chỉ phục vụ Xoá hàng loạt và *Xuất N*; ADR-0159 chỉ nói nút ẩn theo khoá, chưa nói cột chọn. Phương án (1, gợi ý): ẩn cột chọn khi không còn hành động nào dùng nó (thiếu cả hai khoá), giữ khi còn ít nhất một. (2): luôn hiện cột chọn, hành động hàng loạt thì ẩn. Chưa viết AC cho ca này; AC-15.5, 15.6 chỉ nêu ca thiếu **một** khoá. Chưa hỏi người dùng.



**Câu hỏi cũ, đã đóng.** Q-1…Q-6 đã được người dùng trả lời ngày 17/11/2026. **Q-7** (địa chỉ, ô đồng ý nhận thông báo, cột ẩn mặc định; phần nhật ký sửa tối giản của Q-7 đã gỡ 17/11/2026 cùng BR-23) và **Q-8** (không có nhóm phân đoạn lọc nhanh trạng thái) lấy **theo đề xuất, người dùng chưa duyệt riêng** — là mặc định để làm nhanh, đổi được sau; các mục tương ứng giữ nhãn `[Đ]`. Số Q-1…Q-8 không dùng lại.
