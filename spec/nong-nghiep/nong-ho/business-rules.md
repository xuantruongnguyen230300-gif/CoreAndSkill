---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Menu Nông hộ — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `NH-`. Cấu trúc tổ chức: [`../README.md`](../README.md) §3. Luật chung `CH-`: §4 (áp CH-BR-01, 02, 05, 07, 08, 09, 12). Câu hỏi: [`../README.md`](../README.md). Mục ghi *Chốt* là người dùng hoặc kiến trúc sư đã quyết;  là **giả định** (đề xuất mặc định, chưa duyệt, không chặn thi công); *Nguồn* = thấy ở VNPT Green.

| | |
| --- | --- |
| **Phân loại** | Module `nong-nghiep` — Pha 1, Vận hành sản xuất |
| **Ngày** | 2026-11-27 (đọc giao diện) · 2026-11-28 (người dùng chốt, kiến trúc sư ADR-0176) |
| **Trạng thái** | Đã đặc tả, chưa thi công — `⏳` là **giả định** (không chặn thi công), liệt kê ở [`../README.md`](../README.md) §7 |

## 1. Bối cảnh và phạm vi

**Nông hộ** là hộ sản xuất, thành viên của một nhóm sản xuất, có vườn/ao/chuồng. Là chủ thể của mùa vụ, công việc, nhật ký dịch bệnh, yêu cầu cấp phát, bán hàng, thu mua (các pha khác). **Nông hộ tự đăng nhập trên web** (người dùng chốt 28/11/2026, P1-Q06): tài khoản của nông hộ là một người dùng Core của đơn vị **liên kết** với hồ sơ nông hộ (NH-US-05); nhân viên vẫn nhập thay được khi cần.

**Có:** danh sách nông hộ (trong tab của nhóm); thêm, sửa, ngừng, xoá; chuyển nhóm; xem chi tiết; xuất danh sách nông hộ của nhóm.

**KHÔNG:** **Mời nông hộ**, **Mã QR liên kết**, trạng thái *Chờ duyệt/Chờ xác nhận/Từ chối* (⏳ P1-Q21) · **Thêm khảo sát thực địa** (⏳ P1-Q23, P6-Q10) · nhập tệp nông hộ (nguồn có *Nhập dữ liệu* ở màn nhóm nhưng không rõ nhập gì, ⏳ P1-Q11) · một nông hộ thuộc nhiều nhóm (⏳ P1-Q21) · *Gán vai trò ban quản lý*: xem `ban-quan-ly/`.

**Nguồn đã đọc:** màn 19, 20: tab Nông hộ của chi tiết nhóm `NSX-PL06` — cột STT, Tên nông hộ, Số lượng vườn/ao/chuồng, Địa chỉ nông hộ, Tổng diện tích, Năng lực sản xuất, Trạng thái, Thao tác; tìm theo tên; lọc Trạng thái (*Chờ duyệt, Chờ xác nhận, Hoạt động, Từ chối*); nút *Xuất danh sách*, *Mời nông hộ*; thao tác dòng: *Xem chi tiết*, *Thêm khảo sát thực địa*, *Gán vai trò ban quản lý*, *Thao tác mở rộng*. Năm nông hộ thật: Nguyễn Thị Xuân (1 vườn, 1,9 ha, "Ấp Trong, Xã Phước Lý, Tỉnh Tây Ninh", 15 tấn/ha, Hoạt động), Lê Văn Lý (2 ha), Võ Văn Tiền (0,6 ha), Nguyễn Ngọc Lót, Đặng Văn Bảnh. Màn 39 gọi nông hộ bằng *Mã NH*, *Nông hộ*, *Số điện thoại*, *Địa chỉ*. **Đọc thêm 27/11/2026** (ghi chú đọc giao diện (ngoài repo), mục [11], [13]; tệp `nh-chitiet.txt`, `nhom-moi.txt`, `nh-morong.txt`): **không có nút "Thêm nông hộ"** ở tab — nông hộ vào nhóm bằng **Mời nông hộ** (hộp tìm theo **số điện thoại**, nút Mời) hoặc **Mã QR liên kết**; menu `…` của dòng có **Loại bỏ nông hộ ra khỏi nhóm**. Trang **Chi tiết nông hộ** có ba thẻ *Thông tin chung / Khảo sát thực địa / Vườn, ao, chuồng*; Thông tin cơ bản: Hoạt động, Tên nông hộ, Số điện thoại, E-mail, Giới tính, Ngày sinh, Số CCCD, Nơi cấp, Ngày cấp; Địa chỉ liên hệ: Tỉnh/Thành phố, Phường/Xã, Địa chỉ chi tiết, nút *Xem toạ độ*; bảng vườn tham gia nhóm (Tên, Địa chỉ, Diện tích, Năng lực, Hiện trạng sản xuất); Hình ảnh. **Mã nông hộ** dạng `NH80000503` (do hệ thống cấp; hộp chọn nông hộ ở kế hoạch kiểm soát hiện `NH80000472…`).

## 2. User Story

### NH-US-01 — Xem danh sách nông hộ của nhóm

> Là cán bộ quản lý, tôi muốn xem các nông hộ của một nhóm, để biết diện tích và năng lực.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NH-AC-01.1 | Nhóm `NSX-PL06` có `Nguyễn Thị Xuân` (1 vườn 1,9 ha, 15 tấn/ha) và `Lê Văn Lý` (1 vườn 2 ha) | Mở tab Nông hộ | Bảng: Tên nông hộ, Số lượng vườn/ao/chuồng `1`, Địa chỉ `Ấp Trong, Xã Phước Lý, Tỉnh Tây Ninh`, Tổng diện tích `1,9 ha`/`2 ha`, Năng lực `15 Tấn/ha`, Trạng thái `Hoạt động` |
| NH-AC-01.2 (CH-BR-09) | Như trên | Gõ `xuân` vào ô tìm theo tên | Chỉ còn `Nguyễn Thị Xuân` |
| NH-AC-01.3 | Có nông hộ Hoạt động và Ngừng hoạt động | Lọc Trạng thái = `Ngừng hoạt động` | Chỉ nông hộ Ngừng hoạt động (bộ lọc chỉ có hai giá trị, ⏳ P1-Q21) |
| NH-AC-01.4 | Nông hộ chưa có vườn | Xem dòng | Số lượng vườn `0`, Tổng diện tích `0 ha` |
| NH-AC-01.5 (CH-TB-09) | Nhóm chưa có nông hộ | Mở tab | CH-TB-09 |
| NH-AC-01.6 | Có `nong-nghiep.households.export` | Bấm Xuất danh sách | Tệp `.xlsx` các nông hộ **của nhóm đang xem** (theo bộ lọc đang áp), cột như bảng, tiếng Việt, diện tích có đơn vị ha |
| NH-AC-01.7 (CH-BR-08) | Không có `export` | Nhìn thanh công cụ | Không có Xuất danh sách |

### NH-US-02 — Thêm và sửa nông hộ

> Là cán bộ quản lý, tôi muốn thêm nông hộ vào nhóm, để nông hộ có mặt ở mùa vụ và chứng từ.

Trường (**Nguồn**: trang *Chi tiết nông hộ*; dấu bắt buộc là giả định ⏳ P1-Q26): **Mã\*** (nhập tay, NH-BR-02), **Tên nông hộ\***, Số điện thoại (**tuỳ chọn**), E-mail, Giới tính (`Nam` / `Nữ`), Ngày sinh, Số CCCD, Nơi cấp, Ngày cấp, **Nhóm sản xuất\*** (NH-BR-01), Địa chỉ liên hệ (Tỉnh/Thành phố\*, Phường/Xã\*, Địa chỉ chi tiết), Tài khoản đăng nhập (chọn người dùng của đơn vị, tuỳ chọn), Hoạt động. (Năng lực sản xuất **không** nhập ở nông hộ — NH-BR-05.)

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NH-AC-02.1 (⏳ P1-Q21) | Đang xem nhóm `NSX-PL06` | Thêm: Mã `NH-0001`, Tên `Trần Văn A`, địa chỉ Tây Ninh / Phước Lý / `Ấp Trong`, Lưu | CH-TB-01; nông hộ hiện trong tab với nhóm `NSX-PL06`, Hoạt động, 0 vườn, 0 ha; **Số lượng nông hộ** của nhóm +1 |
| NH-AC-02.2 (CH-TB-04) | Form Thêm | Để trống Mã, Tên, Nhóm hoặc Tỉnh/Xã | Không lưu; CH-TB-04 chỉ ô trống |
| NH-AC-02.3 (CH-TB-12, ⏳ P1-Q09) | Đã có `NH-0001` | Thêm mã `nh-0001` | CH-TB-12 |
| NH-AC-02.4 | Có hai nông hộ cùng tên | Thêm nông hộ tên đã có, mã mới | Lưu được (tên, SĐT có thể trùng) |
| NH-AC-02.5 (⏳ P1-Q26) | Số điện thoại `12ab` | Lưu | Không lưu; báo SĐT chỉ gồm chữ số (10 chữ số bắt đầu bằng 0) |
| NH-AC-02.5b (⏳ P1-Q26) | Form Thêm | Để trống Số điện thoại, Lưu | Lưu được (SĐT tuỳ chọn) |
| NH-AC-02.5c (⏳ P1-Q26) | Form Thêm | Mở ô Giới tính | Đúng hai giá trị `Nam`, `Nữ`; Số CCCD không kiểm dạng |
| NH-AC-02.5d (⏳ P1-Q25) | Nông hộ có Nhóm `—` (đã bị *Loại bỏ khỏi nhóm*) | Mở form Sửa, đổi Tên, **không** chọn Nhóm, Lưu | Không lưu; CH-TB-04 chỉ ô Nhóm — form Sửa **buộc chọn nhóm** trước khi lưu bất kỳ thay đổi nào |
| NH-AC-02.6 (⏳ P1-Q21) | Nông hộ `Trần Văn A` ở nhóm `NSX-PL06` | Sửa Nhóm sang `NSX-PL07` | CH-TB-02; nông hộ chuyển nhóm; số nông hộ hai nhóm cập nhật; **vườn đi theo nông hộ**; mùa vụ đã gắn **không đổi** (⏳) |
| NH-AC-02.7 (⏳ P1-Q21) | Nhóm đích đã Ngừng hoạt động | Sửa Nhóm sang nhóm đó | Không có trong ô chọn |
| NH-AC-02.8 (⏳ P1-Q20) | Nông hộ có hai vườn: 1 ha năng lực 10, 3 ha năng lực 20 | Mở tab Nông hộ | Cột Năng lực sản xuất của hộ = `17,5 Tấn/ha` (trọng số diện tích); Tổng diện tích `4 ha` |
| NH-AC-02.9 (CH-BR-08) | Chỉ có `read` | Nhìn dòng | Chỉ có Xem chi tiết |

### NH-US-03 — Chi tiết, ngừng hoạt động và xoá nông hộ

> Là cán bộ quản lý, tôi muốn xem hồ sơ một nông hộ và ngừng/xoá nông hộ nghỉ.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NH-AC-03.1 | Nông hộ `Nguyễn Thị Xuân` | Bấm Xem chi tiết | Hiện Mã, Tên, SĐT, Nhóm, Địa chỉ, Năng lực, Tổng diện tích, danh sách vườn/ao/chuồng của hộ |
| NH-AC-03.2 (⏳ P1-Q10) | Nông hộ Hoạt động | Ngừng hoạt động | Không hiện ở ô chọn của chứng từ mới; **không tính** vào Số lượng nông hộ và Tổng diện tích của nhóm; dữ liệu cũ giữ nguyên; vườn của hộ giữ nguyên nhưng không tính diện tích |
| NH-AC-03.3 (CH-TB-06) | Nông hộ đã có vườn, hoặc có công việc/mùa vụ/phiếu (pha khác) | Xoá | Không xoá; CH-TB-06 gợi ý Ngừng hoạt động |
| NH-AC-03.4 | Nông hộ không vườn, không chứng từ | Xoá, xác nhận | CH-TB-03; số nông hộ nhóm −1 |
| NH-AC-03.5 (CH-TB-11) | Nông hộ bị người khác xoá | Bấm Xem chi tiết | CH-TB-11 |
| NH-AC-03.6 (⏳ P1-Q21) | Chi tiết/dòng nông hộ | Nhìn nút | **Không** có *Mời nông hộ*, *Thêm khảo sát thực địa* |

### NH-US-04 — Loại bỏ nông hộ khỏi nhóm và xem hồ sơ

> Nguồn có hành động *Loại bỏ nông hộ ra khỏi nhóm* ở menu `…` của dòng và trang *Chi tiết nông hộ*.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NH-AC-04.1 (Nguồn: hành động; ⏳ P1-Q21: hậu quả) | Nông hộ `Nguyễn Thị Xuân` trong nhóm `NSX-PL06` | Menu `…` của dòng → *Loại bỏ nông hộ ra khỏi nhóm*, xác nhận | Nông hộ không còn trong tab Nông hộ của nhóm; **Số lượng nông hộ** và **Tổng diện tích** của nhóm giảm tương ứng; nông hộ và vườn của hộ **không bị xoá** |
| NH-AC-04.2 (⏳ P1-Q21) | Nông hộ có vườn đang gắn mùa vụ (Pha 2) | Loại bỏ khỏi nhóm | Không loại được; báo còn mùa vụ đang chạy (hoặc đề nghị Ngừng hoạt động) |
| NH-AC-04.3 (Nguồn: trang) | Tab Nông hộ | Bấm *Xem chi tiết* của dòng | Mở trang **Chi tiết nông hộ** có ba thẻ *Thông tin chung*, *Khảo sát thực địa*, *Vườn, ao, chuồng*; thẻ Thông tin chung hiện Tên, SĐT, E-mail, Giới tính, Ngày sinh, Số CCCD, Nơi cấp, Ngày cấp, Địa chỉ liên hệ, bảng vườn tham gia nhóm |
| NH-AC-04.4 (CH-BR-02 áp theo Nguồn) | Trang chi tiết | Nhìn trạng thái | Nhãn *Hoạt động* hoặc *Ngừng hoạt động* |
| NH-AC-04.5 (Nguồn) | Nông hộ chưa nhập Email, Ngày sinh, CCCD | Mở chi tiết | Các ô hiện `—` |
| NH-AC-04.6 (⏳ P1-Q21) | Hộp *Mời nông hộ thành viên* (**ngoài phạm vi bản đầu**; nguồn có) | Nhập SĐT `0849510130`, bấm Mời | (Nguồn) gửi lời mời cho người dùng có SĐT đó; **chưa làm ở bản đầu** |

### NH-US-05 — Tài khoản đăng nhập của nông hộ

> Là nông hộ, tôi muốn đăng nhập hệ thống bằng tài khoản của mình và chỉ thấy phần việc của hộ mình, để tự theo dõi vườn và gửi yêu cầu mà không cần nhờ nhân viên. **Người dùng chốt 28/11/2026 (P1-Q06).** Màn nhật ký, công việc, yêu cầu cấp phát, yêu cầu bán hàng của nông hộ thuộc spec các pha khác; phần này chỉ nêu **đường vào** và **phạm vi dữ liệu**.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NH-AC-05.1 (Chốt P1-Q06; cách liên kết ⏳ P1-Q21) | Nhân viên có quyền sửa nông hộ; có người dùng Core `0849510130` chưa liên kết nông hộ nào | Sửa nông hộ `Nguyễn Thị Xuân`, chọn Tài khoản đăng nhập = `0849510130`, Lưu | CH-TB-02; nông hộ hiện cột/ô Tài khoản = người dùng đó |
| NH-AC-05.2 (CH-TB-12) | Người dùng `0849510130` đã liên kết với `Nguyễn Thị Xuân` | Liên kết cùng người dùng cho nông hộ `Lê Văn Lý` | Không lưu; CH-TB-12 (tài khoản đã dùng) |
| NH-AC-05.3 | Ô Tài khoản đăng nhập | Mở | Chỉ liệt kê người dùng *Hoạt động* của chính đơn vị, chưa liên kết nông hộ nào |
| NH-AC-05.4 (NH-BR-12) | Nông hộ `Nguyễn Thị Xuân` có tài khoản; đơn vị có 5 nông hộ | Đăng nhập bằng tài khoản đó, mở màn Nông hộ | Chỉ thấy **một** dòng: `Nguyễn Thị Xuân`; không thấy 4 nông hộ còn lại |
| NH-AC-05.5 (NH-BR-12) | Như trên | Mở màn Vườn, ao, chuồng | Chỉ thấy vườn của `Nguyễn Thị Xuân` |
| NH-AC-05.6 (NH-BR-12) | Như trên | Gõ địa chỉ chi tiết của nông hộ `Lê Văn Lý` | Như bản ghi không tồn tại (CH-TB-11) |
| NH-AC-05.7 (NH-BR-12) | Như trên | Mở chi tiết nhóm `NSX-PL06` của mình | Xem được thông tin nhóm (chỉ đọc); tab Nông hộ chỉ có `Nguyễn Thị Xuân` |
| NH-AC-05.8 (CH-BR-08) | Tài khoản nông hộ có vai trò chỉ `nong-nghiep.households.read` | Nhìn dòng | Không có Thêm, Sửa, Xoá, Loại bỏ khỏi nhóm |
| NH-AC-05.12 (⏳ P1-Q34) | Tài khoản nông hộ có vai trò có `nong-nghiep.households.update` | Mở *Hồ sơ của tôi* (hồ sơ của chính hộ) và Sửa | Sửa được **thông tin cá nhân và địa chỉ**: Tên, Số điện thoại, E-mail, Giới tính, Ngày sinh, Số CCCD, Nơi cấp, Ngày cấp, Tỉnh/Xã/Địa chỉ chi tiết; **không** sửa Mã, Nhóm, Tài khoản đăng nhập, Hoạt động |
| NH-AC-05.13 (⏳ P1-Q34) | Như trên | Nhìn dòng/hồ sơ | **Không** có Xoá, Ngừng hoạt động, Loại bỏ khỏi nhóm (kể cả khi vai trò có `delete`) |
| NH-AC-05.14 (ADR-0179) | Tài khoản `0849510130` liên kết `Nguyễn Thị Xuân` bị **xoá** ở màn Người dùng của Core | Nhân viên mở hồ sơ nông hộ | Ô Tài khoản hiện **trống** (liên kết hết hiệu lực); nhân viên sửa nông hộ để gỡ hẳn |
| NH-AC-05.15 (ADR-0179, ⏳ P1-Q35) | Gỡ liên kết của `Nguyễn Thị Xuân` (xoá ô Tài khoản) | Người dùng đó đăng nhập lại | Thành người dùng không liên kết; **vai trò không bị khoá** (quản trị tự đổi vai trò nếu cần) |
| NH-AC-05.16 (ADR-0179, ⏳ P1-Q35) | Tài khoản nông hộ thuộc nhóm `NSX-PL06`; nhóm có một mùa vụ (Pha 2) | Mở màn Mùa vụ | Thấy mùa vụ của nhóm `NSX-PL06` (chỉ đọc nếu vai trò chỉ `read`); không thấy mùa vụ nhóm khác |
| NH-AC-05.9 (NH-BR-12) | Nhân viên (không liên kết nông hộ) | Mở màn Nông hộ | Thấy cả 5 nông hộ |
| NH-AC-05.10 (⏳ P1-Q21) | Nông hộ `Nguyễn Thị Xuân` bị *Ngừng hoạt động* | Người dùng liên kết đăng nhập | Vẫn đăng nhập được (khoá tài khoản là việc của Core); các màn nghiệp vụ không cho tạo chứng từ mới cho nông hộ ngừng |
| NH-AC-05.11 (⏳ P1-Q21) | Nông hộ bị *Loại bỏ ra khỏi nhóm* | Người dùng liên kết đăng nhập | Vẫn thấy hồ sơ và vườn của mình; không còn thấy nhóm cũ |

## 3. Business Rule

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| NH-BR-01 | Mỗi nông hộ thuộc **đúng một nhóm** tại một thời điểm; **Nhóm bắt buộc** khi Thêm và khi Sửa; đổi nhóm = sửa. Hộ vừa bị *Loại bỏ khỏi nhóm* (NH-US-04) vẫn tồn tại với **Nhóm `—`** cho tới khi sửa: form Sửa **buộc chọn nhóm** trước khi lưu bất kỳ thay đổi nào | CH-TB-04 | Giữ cả hai điều theo giả định ⏳ P1-Q25 (hai chỗ trong spec từng mâu thuẫn) |
| NH-BR-02 | **Mã nông hộ** **nhập tay**, ≤ 50, duy nhất trong đơn vị; **mã vườn do hệ thống cấp** từ mã này (`<mã nông hộ>.nnn`, VAC-BR-04) | CH-TB-12 | Nguồn (có *Mã NH* dạng `NH8000…`); nhập tay ⏳ P1-Q27 |
| NH-BR-03 | **Tổng diện tích** của nông hộ = tổng diện tích vườn/ao/chuồng *Hoạt động* của hộ (tính, không nhập) | — | Nguồn (hiện số, không sửa); ⏳ P1-Q20, P1-Q23 |
| NH-BR-04 | **Số lượng vườn, ao, chuồng** = số vườn/ao/chuồng *Hoạt động* của hộ (tính) | — | ⏳ P1-Q23 |
| NH-BR-05 | **Năng lực sản xuất** của nông hộ **lấy từ các vườn** (cột *Năng lực sản xuất* của từng vườn, nhập ở VAC-BR-08): bằng **trung bình có trọng số theo diện tích** của các vườn *Hoạt động* có nhập năng lực; không vườn nào có thì hiện `Đang cập nhật` (tính, không nhập ở nông hộ) | — | Nguồn: mọi vườn của nhóm `NSX-PL06` và các nông hộ đều `15 Tấn/ha`; công thức tổng hợp ⏳ P1-Q20 |
| NH-BR-06 | Nông hộ **Hoạt động / Ngừng hoạt động**; bản đầu không có *Chờ duyệt, Chờ xác nhận, Từ chối* | — | Nguồn (4 giá trị); ⏳ P1-Q21 |
| NH-BR-11 | **Loại bỏ khỏi nhóm** ≠ xoá nông hộ: nông hộ giữ hồ sơ và vườn; không còn tính vào số lượng và diện tích của nhóm | — | Nguồn (tên hành động); hậu quả ⏳ P1-Q21 |
| NH-BR-07 | Nông hộ **có thể có một tài khoản đăng nhập**: một người dùng Core của đơn vị liên kết với hồ sơ nông hộ (ô *Tài khoản đăng nhập*). Một người dùng liên kết **tối đa một** nông hộ; một nông hộ **tối đa một** tài khoản. Tài khoản tạo ở màn Người dùng của Core; module chỉ liên kết, không tạo tài khoản từ màn nông hộ | Liên kết người dùng đã dùng cho nông hộ khác: CH-TB-12 | **Chốt 28/11/2026** (P1-Q06: tự đăng nhập); cách liên kết ⏳ P1-Q21 |
| NH-BR-08 | **Địa chỉ** như NSX-BR-08 | CH-TB-04 | Nguồn; đã quyết P1-Q24 |
| NH-BR-09 | **"Đang được dùng"**: có vườn/ao/chuồng chưa xoá, hoặc có mùa vụ, công việc, nhật ký dịch bệnh, phiếu (pha khác), hoặc là thành viên ban quản lý | CH-TB-06 | ⏳ P1-Q10 |
| NH-BR-10 | Người dùng **không liên kết nông hộ** (nhân viên, quản trị) thấy mọi nông hộ của đơn vị (không giới hạn theo nhóm); người dùng **liên kết nông hộ** theo NH-BR-12 | — | ⏳ P1-Q07 |
| NH-BR-12 | **Phạm vi dữ liệu theo nông hộ** (giả định đơn giản nhất): người dùng liên kết nông hộ N chỉ thấy bản ghi **của N**: hồ sơ N, vườn của N, nhóm của N (chỉ đọc) **và bản ghi cấp nhóm của nhóm mình** (mùa vụ, kế hoạch… — chỉ đọc, nếu vai trò cho `read`), và mọi chứng từ có chủ thể là N (quy tắc chung của README); không thấy nông hộ khác dù biết mã; mở theo mã thì như bản ghi không tồn tại. Danh mục (loài, vật tư…) không có chủ thể nông hộ nên đọc theo quyền của vai trò | Truy cập bản ghi nông hộ khác: như không tồn tại | ⏳ P1-Q07, P1-Q35 (ADR-0179: `household.user_id` duy nhất trong đơn vị; cơ chế lọc theo dòng là việc của module, ADR-0176 quyết định 2.6) |

## 4. Quyền

`nong-nghiep.households.read` · `create` · `update` · `delete` · `export` (gợi ý).

## 5. Dữ liệu

Bảng `household`. Cột chung: README §6.

| Cột | Kiểu | Bắt buộc | Ghi chú |
| --- | --- | --- | --- |
| `code` | `varchar(50)` | Có | NH-BR-02 |
| `name` | `varchar(200)` | Có | Họ tên chủ hộ |
| `phone` | `varchar(20)` | Không | Tuỳ chọn; 10 chữ số bắt đầu bằng 0 khi có (⏳ P1-Q26) |
| `email` | `varchar(200)` | Không | |
| `gender` | `varchar(10)` | Không | `MALE` (Nam) / `FEMALE` (Nữ) |
| `date_of_birth` | `date` | Không | |
| `id_number` | `varchar(20)` | Không | Số CCCD; không kiểm dạng |
| `id_issue_place` | `varchar(200)` | Không | Nơi cấp |
| `id_issue_date` | `date` | Không | Ngày cấp |
| `production_group_id` | `uuid` FK | Không (cột) | Bắt buộc khi Thêm/Sửa (NH-BR-01); `null` chỉ khi hộ bị *Loại bỏ khỏi nhóm* |
| `province_code`, `province_name` | `varchar(10)`, `varchar(100)` | Có | Địa chỉ liên hệ; máy chủ điền tên từ mã (ADR-0178) |
| `ward_code`, `ward_name` | `varchar(10)`, `varchar(100)` | Có | |
| `address_detail` | `varchar(200)` | Không | |
| `production_capacity` | — | — | **Không lưu**: tính từ vườn (NH-BR-05) |
| `user_id` | `uuid` | Không | Id trần tới người dùng Core (không khoá ngoại xuyên schema); **duy nhất trong đơn vị** trên bản ghi chưa xoá (NH-BR-07, ADR-0179) |
| `is_active` | `boolean` | Có | |

## 6. Thông báo riêng

Dùng `CH-TB`.

## 7. Giả định còn lại

Giả định (⏳) áp cho menu này: P1-Q07, P1-Q09, P1-Q10, P1-Q11, P1-Q20, P1-Q21, P1-Q23, P6-Q10. Nội dung từng giả định, đề xuất mặc định và lý do: [`../README.md`](../README.md) §7. Quyết định đã chốt: §8.
