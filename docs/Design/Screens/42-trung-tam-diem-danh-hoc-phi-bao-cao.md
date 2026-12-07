---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Trung tâm dạy thêm — Điểm danh, Học phí, Báo cáo nhanh (đã bỏ) — màn hình

📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Viết 2026-11-21 cho lượt 3/3 của module `trung-tam-day-them` (nhánh `projects/trung-tam-day-them/dev`, bộ màu theo [ADR-0165](../../adr/0165-nhanh-du-an-dat-navy-dong-nen-vua-lam-mac-dinh-bang-token-core-them-token-nhan-va-phan-loai-cho-tag-badge-avatar-the-so-lieu-khong-gop-ve-main.md)). Mã module đã có trên đĩa (đọc 2026-11-22; lệnh `ls src/FE/src/app/modules/trung-tam`) nhưng chưa ai đối chiếu với tệp này, nên nhãn và `verified` giữ nguyên tới lúc đối chiếu. Tệp không có bảng *có thật hôm nay → sẽ thành* vì chưa đối chiếu mã, và mọi câu trong tệp là đích đến, không phải hiện trạng ([`../CLAUDE.md`](../CLAUDE.md) §2).

**Lượt 2026-11-27 — mục Báo cáo nhanh đã bỏ** (người dùng chốt qua phiên chính: Q-66, Q-67 ở [`README.md`](../../../spec/trung-tam-day-them/README.md) §8 mục J). Menu *Báo cáo nhanh*, tuyến `/trung-tam/reports` và màn của nó **không còn**; trang chủ doanh thu thay chỗ — [43-trung-tam-trang-chu-doanh-thu.md](./43-trung-tam-trang-chu-doanh-thu.md). Hai mục còn sống của tệp này là **Điểm danh** và **Học phí**. Mục *Báo cáo nhanh* ở dưới được giữ làm tài liệu lịch sử (banner đầu mục), không xoá; mọi chỗ khác trong tệp nhắc Báo cáo mang chú thích *đã bỏ* — spec ba màn viết 2026-11-21 là đích đến chưa ai đối chiếu, chỉ phần Báo cáo đổi.

**Lượt 2026-11-23 — chỗ dùng màu nhấn, màu phân loại** (người dùng chốt *tô màu như bản xem trước*; luật dùng ở [`../DESIGN.md`](../DESIGN.md) §2, tông ô biểu tượng ở [Card.md](../Components/Card.md) bảng *Tông ô biểu tượng*). Nguồn: bản xem trước bộ màu Navy + Đồng đã duyệt 2026-11-19, mục *Phối màu — dữ liệu và điểm nhấn*. Khối *Số liệu tổng quan* của bản xem trước có bốn ô: học sinh đang học `brand`, lớp đang mở `cat-3` (màn thật không có chỉ số này), học phí tháng này `accent`, công nợ `danger`. Ô học phí của bản xem trước mang icon thu tiền và mức tăng so với tháng trước, nên spec đọc nó là tiền **đã thu**. Áp vào màn: ô "Đã thu" của Học phí và của Báo cáo `brand` → `accent` (một ô nhấn mỗi dải); "Còn nợ" giữ `danger`, "Phải thu", "Học sinh đang học" giữ `brand`. Khối *Danh sách lớp học* và *Nhãn môn học*: cột Môn của Báo cáo chữ → `core-tag`, cùng luật với cột Môn của danh sách lớp ([41-trung-tam-lop-hoc-ghi-danh.md](./41-trung-tam-lop-hoc-ghi-danh.md)) — tông `none` trong lúc hướng *tông lưu trên bản ghi* tạm dừng, tên dài xuống dòng (người dùng chốt 2026-11-23; mục 3 ở *Cần chốt* của Báo cáo nhanh). Mọi nhãn trạng thái giữ tông trạng thái. Điểm danh không đổi.

Ba menu, bốn màn và một nhóm hộp thoại: **Điểm danh** (một màn), **Học phí** (danh sách khoản phải thu, trang chi tiết một khoản, sáu hộp thoại thao tác), ~~**Báo cáo nhanh** (một màn chỉ đọc)~~ — đã bỏ 2026-11-27. Người dùng vào từ ba mục menu của module. Học phí là màn duy nhất có đường đi nội bộ: danh sách → chi tiết khoản; Điểm danh và Báo cáo không dẫn sang màn nào ngoài liên kết "Xem danh sách nợ" của Báo cáo sang Học phí.

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); mục menu của màn ở trạng thái đang chọn
> **Quyền:** mục *Quyền* của từng tệp menu — [Điểm danh](../../../spec/trung-tam-day-them/diem-danh/business-rules.md), [Học phí](../../../spec/trung-tam-day-them/hoc-phi/business-rules.md), [Báo cáo](../../../spec/trung-tam-day-them/bao-cao/business-rules.md); cơ chế ẩn nút theo `CH-BR-04` ở [`README.md`](../../../spec/trung-tam-day-them/README.md) §5. Bảng *Phân quyền theo nút* cuối tệp

**Nguồn nghiệp vụ của cả tệp:** `business-rules.md` của ba menu (mục *User Story*, *Business Rule*, *Quyền*, *Dữ liệu*, *Thông báo riêng*) và luật chung `CH-` ở [`README.md`](../../../spec/trung-tam-day-them/README.md) §5, §8. Ba menu chưa có `ui-spec.md`, nên dữ liệu hiện và thao tác lấy thẳng từ các mục vừa nêu; chỗ không đủ để quyết giao diện thì ghi ở *Cần chốt*, không bịa. Phần ngân hàng (`HP-US-05`, 📐 giai đoạn sau) **không có màn**; mục *Chỗ đã chừa cho thanh toán ngân hàng* nói rõ chừa những gì.

**Khuôn dùng lại.** Danh sách, hộp thêm/sửa, trạng thái chung, responsive chung theo mục K1, K3, K5, K6, K7 của [40-trung-tam-danh-muc-goc.md](./40-trung-tam-danh-muc-goc.md) — mỗi màn dưới đây chỉ khai chỗ riêng. Mục K4 (xoá và "đang được dùng") dùng cho `delete` của khoản phải thu. Đường dẫn `/trung-tam/<tài-nguyên>`, khoá dịch `trungTam.<tài-nguyên>.*` ở `public/i18n-app/vi.json` ([`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §5.3, [`../../wiki-core/fe/08-i18n.md`](../../wiki-core/fe/08-i18n.md) §2.3). Khoá `menu.<code>` mang đúng dạng backend gửi; ba mã menu dưới đây là **đề xuất**, `backend-expert` chốt ở script seed.

**Mục menu của ba màn** (🗄️ Báo cáo nhanh đã bỏ 2026-11-27, còn hai). Cả ba là **mục gốc**, không có nhóm cha (nhóm *Danh mục* của bốn danh mục gốc ở tệp 40; nhóm của Lớp học và Ghi danh thuộc lượt 2/3). Thứ tự menu theo yêu cầu người dùng: …, Điểm danh, Học phí, Báo cáo.

| Mục menu | Đường dẫn | Icon | Khoá nhãn menu (mã đề xuất) |
| --- | --- | --- | --- |
| Điểm danh | `/trung-tam/attendance` | `task` | `menu.trung-tam-attendance` |
| Học phí | `/trung-tam/receivables` (trang chi tiết `/trung-tam/receivables/:id`) | `money-bills` | `menu.trung-tam-receivables` |
| ~~Báo cáo nhanh~~ — **đã bỏ 2026-11-27** | ~~`/trung-tam/reports`~~ | ~~`bar-chart`~~ | ~~`menu.trung-tam-reports`~~ |

Cả ba icon lấy từ bảng icon Core ([Icons.md](../Icons.md) §5), không thêm icon.

## Lựa chọn giao diện đã chốt cho lượt này

Người dùng duyệt trước 2026-11-21 mọi lựa chọn mặc định của `design-expert` ở lượt này; câu chữ do spec soạn đi thẳng, không mang tiền tố chờ duyệt. Các lựa chọn không hiển nhiên, gom một chỗ để người dựng và người review thấy:

- **Điểm danh dùng `DataGrid`**, không dựng bảng riêng: danh sách học sinh là danh sách dữ liệu có thể sắp xếp và tìm; nút "Lưu điểm danh" là nút chính của Toolbar nên luôn nhìn thấy khi cuộn. Mỗi hàng một `Segmented` cỡ `sm` ba lựa chọn.
- **Điểm danh không có ô ghi chú** (buổi học, từng học sinh): cột `note` có trong dữ liệu nhưng nghiệp vụ không có US hay AC nào cho nó.
- **Học phí: không đặt bộ lọc bật sẵn.** Mặc định hiện mọi khoản, mới nhất trước. "Xem ai còn nợ" là chọn hai giá trị `Chưa đóng` và `Đóng một phần` ở ô Trạng thái của bộ lọc.
- **Học phí: dải tổng thành dải `core-stat` đặt phía trên khối danh sách**, vì `DataGrid` không có khe dải tổng (Ngoại lệ 2).
- **Học phí: giao dịch thu hiện bằng `Timeline` ở trang chi tiết**, không ở hộp thoại, để huỷ một giao dịch (cần form lý do) mở hộp một tầng, không hộp trong hộp ([Dialog.md](../Components/Dialog.md) mục *Khi nào dùng*).
- **Chọn tháng dùng `select[coreInput]` trong `FormField`** ([DatePicker.md](../Components/DatePicker.md) mục *Khi nào dùng*), dải tháng từ 24 tháng trước tháng hiện tại; ô của hộp tạo phiếu thu và của bộ lọc Học phí thêm tháng kế tiếp (HP-BR, Q-06), ô của Báo cáo dừng ở tháng hiện tại.
- **Ô số tiền là `coreInput` `numeric` nhập số nguyên không phân cách**, kèm dòng gợi ý hiện số đã định dạng khi gõ — vì `FormField` chưa có biến thể số có phân cách hàng nghìn ([FormField.md](../Components/FormField.md) bảng hành vi, hàng *Biến thể `number`*). Ghi vào *Cần chốt chung*.
- 🗄️ *(đã bỏ 2026-11-27 cùng mục Báo cáo nhanh)* **Báo cáo là màn danh sách theo lớp có dải số liệu phía trên**, không phải bảng điều khiển nhiều thẻ.

---

## Điểm danh (`/trung-tam/attendance`)

Nguồn nghiệp vụ: [`diem-danh/business-rules.md`](../../../spec/trung-tam-day-them/diem-danh/business-rules.md) — DD-US-01, DD-BR-01…04, §5 *Dữ liệu*, DD-TB-01. Một màn: chọn lớp và ngày, thấy danh sách học sinh còn ghi danh hiệu lực ngày đó (chọn sẵn `Có mặt`), đổi từng người, lưu cả buổi một lần. Vắng chỉ ghi nhận: màn **không nói gì về tiền** (DD-BR-01, DD-AC-01.3). Màn không có Xoá: buổi và điểm danh không xoá, chỉ sửa trạng thái (§4 của tệp nghiệp vụ). DD-BR-04 (giáo viên chỉ lớp mình) 📐 chưa áp dụng ở bản đầu.

### Sơ đồ bố cục

Khung theo ListScreen ([ListScreen.md](../Templates/ListScreen.md)) với một hàng chọn buổi thêm vào (Ngoại lệ 1 cuối tệp):

```text
- Khung ứng dụng — 00-khung-ung-dung.md
  - main — màn danh sách lấp đúng chiều cao nên main không cuộn (ListScreen.md §4)
    - trang — [coreFill]; khe giữa các khối --core-space-section-sm
      - PageHeader — tiêu đề + mô tả một dòng; KHÔNG đường dẫn, KHÔNG nút
      - hàng chọn buổi — core-grid columns="auto" minItem="md" gap="md"; không Card, không nền riêng
        - FormField required "Lớp" — Combobox một giá trị, searchMode local; mỗi option: tên lớp, mô tả là tên môn; nguồn: danh sách lớp
        - FormField required "Ngày" — DatePicker một ngày (dd/mm/yyyy), max = hôm nay; hint: lịch học của lớp đang chọn (DD-BR-03: lịch chỉ để gợi ý, không chặn)
        - dải tóm tắt buổi — core-inline, căn cuối hàng; chỉ vẽ khi đã tải được danh sách
          - Tag trạng thái buổi: "Buổi mới" (tone none) hoặc "Đã điểm danh" (tone success)
          - Tag "Có mặt n" (success) · Tag "Vắng có phép n" (warning) · Tag "Vắng không phép n" (danger); n đếm cả danh sách kể cả trang khác, tính cả thay đổi chưa lưu
      - khối danh sách = core-data-grid fill — một khung chỉ bóng
        - Toolbar placement="attached"
          - nhóm trái: ô tìm (config.search, áp ngay khi gõ); KHÔNG nút Bộ lọc; vô hiệu khi chưa chọn lớp
          - nhóm phải: vạch ngăn · nút chính Button primary "Lưu điểm danh" icon `save`; KHÔNG Xuất, KHÔNG Nhập
        - vùng cuộn — thẻ <table> thật; cột định danh ghim trái; không cột hành động; không rowClick
          - student "Học sinh" — identifier, sortable (mặc định tăng); ô: core-avatar chữ cái đầu rồi tên
          - birthDate "Ngày sinh" — coreDate; trống → "—"
          - attendance "Điểm danh" — grow; ô: core-segmented cỡ sm, ba option, chọn sẵn "Có mặt" khi buổi mới; người xem chỉ đọc thì ô là core-tag cùng tông với dải tóm tắt
        - emptyTemplate — EmptyState cỡ md, ba ca (mục Trạng thái)
        - errorTemplate — EmptyState error cỡ md, nút "Thử lại"
        - Pagination — do DataGrid ghép: cỡ trang 20 · 50 · 100 (mặc định 20), dòng "a–b / N"
  - lớp nổi (tầng 5) — Dialog xác nhận bỏ thay đổi (mức ask), Toast
```

Bảng ánh xạ nhãn trạng thái điểm danh → tông, dùng ở dải tóm tắt, ô chỉ đọc và Báo cáo (đã bỏ 2026-11-27) ([Tag.md](../Components/Tag.md): một trạng thái một tông, nhãn luôn có chữ):

| Trạng thái điểm danh | Tông | Ghi chú |
| --- | --- | --- |
| Có mặt | `success` | |
| Vắng có phép | `warning` | Hợp lệ, cần chú ý; không phải lỗi |
| Vắng không phép | `danger` | Chỉ ghi nhận — không trừ tiền (DD-BR-01) |

**Hai ô chọn của hàng chọn buổi:**

- **Lớp:** danh sách lớp sắp theo `Intl.Collator('vi')`, lọc cục bộ không phân biệt hoa thường và dấu ([Combobox.md](../Components/Combobox.md)). Đang tải danh sách: `loading` của riêng ô; tải hỏng: `error` của ô kèm khối lỗi và nút "Thử lại" đặt cạnh ô.
- **Ngày:** mặc định hôm nay. `max` là hôm nay nên chọn trên lịch không vượt được; gõ tay ngày tương lai thì lỗi dưới ô (DD-AC-01.5) và **không tải danh sách**. Chọn lớp rồi hint dưới ô Ngày nêu lịch học, ví dụ "Thứ ba 18:00–19:30; Thứ năm 18:00–19:30" — tên thứ do `Intl` sinh ([Format.md](../Components/Format.md)), không qua khoá. Ngày ngoài lịch **vẫn mở được** (DD-AC-01.7), không cảnh báo.

**Ba chế độ của ô Điểm danh** (suy ra từ buổi đã có chưa và quyền của người xem):

| Buổi | Quyền của người xem | Ô Điểm danh | Nút "Lưu điểm danh" |
| --- | --- | --- | --- |
| Chưa có buổi (mở mới) | Có quyền Điểm danh (Thêm) | `core-segmented`, chọn sẵn "Có mặt" cho mọi học sinh (DD-BR-03) | Hiện, luôn bật — lưu ngay cả khi không đổi ai (cả lớp có mặt cũng là một buổi) |
| Đã có buổi | Có quyền Sửa điểm danh | `core-segmented`, giá trị đã lưu | Hiện; khoá kèm lý do khi chưa có thay đổi |
| Đã có buổi | Chỉ Xem, hoặc thiếu quyền Sửa | `core-tag` chỉ đọc | Không vẽ (DD-AC-01.9) |
| Chưa có buổi | Thiếu quyền Điểm danh (Thêm) | Không có danh sách — ca *chưa có buổi* ở mục Trạng thái | Không vẽ |

**Lưu.** Một lần lưu gửi cả buổi: lớp, ngày và trạng thái của mọi học sinh (kể cả ở trang khác). Buổi mới thì tạo, buổi đã có thì cập nhật buổi đó; **không bao giờ tạo buổi thứ hai cùng lớp cùng ngày** (DD-AC-01.4, DD-BR-02). Lưu xong: toast `success`, màn ở lại, dải tóm tắt đổi sang "Đã điểm danh", hết `dirty`.

**Rời màn khi có thay đổi chưa lưu.** Đổi Lớp hoặc Ngày, hay điều hướng sang màn khác khi đã đổi ít nhất một ô Điểm danh: hộp xác nhận mức `ask` với chữ chung `chung.roiBieuMau.*` ("ở lại hay bỏ", `CH-TB-08`), cùng câu với các form khác. Chọn bỏ thì danh sách tải lại theo lớp và ngày mới. Giá trị chọn giữ ở màn theo khoá ghi danh nên đổi trang hay sắp xếp **không** làm mất thay đổi chưa lưu.

**Accessibility — focus và thứ tự Tab.**

- Mở màn chưa chọn lớp: focus vào ô Lớp (ngoại lệ hẹp của luật "focus vào ô tìm" — Ngoại lệ 1, vì ô tìm vô hiệu). Mở từ liên kết đã mang lớp và ngày: focus vùng cuộn của lưới.
- Thứ tự Tab = thứ tự nhìn: ô Lớp → ô Ngày → ô tìm → nút "Lưu điểm danh" → vùng cuộn của lưới (mỗi hàng đúng **một** điểm dừng: nhóm `Segmented`, mũi tên đổi lựa chọn) → Pagination. Dải tóm tắt không có điểm dừng.
- Mỗi `Segmented` có `label` (tên nhóm, ẩn thị giác) nêu tên học sinh: "Điểm danh {{name}}", nên trình đọc màn hình đọc đúng người khi vào nhóm.
- Màu không phải kênh duy nhất: tông của dải tóm tắt và ô chỉ đọc luôn đi cùng chữ; option đang chọn của `Segmented` có bốn kênh theo [Segmented.md](../Components/Segmented.md).

### Câu chữ

Mã `TB` ở cột *Nguồn* là mã của tệp nghiệp vụ; mã chỉ cho ý nên câu do spec soạn, người dùng đã duyệt trước 2026-11-21. Câu của Core (`chung.*`) màn chỉ truyền tham số.

| Phần tử | Câu hiển thị | Khoá i18n | Nguồn |
| --- | --- | --- | --- |
| Tiêu đề màn, tab trình duyệt, mục menu | Điểm danh | `trungTam.attendance.title` · `menu.trung-tam-attendance` | `business-rules.md` §1 |
| Mô tả dưới tiêu đề | Chọn lớp và ngày để điểm danh từng học sinh. Vắng chỉ ghi nhận, không ảnh hưởng học phí. | `trungTam.attendance.description` | DD-BR-01 |
| Nhãn ô Lớp · placeholder | Lớp · Gõ tên lớp để tìm | `trungTam.attendance.field.class` · `.classPlaceholder` | — |
| Nhãn ô Ngày | Ngày | `trungTam.attendance.field.date` | DD-BR-03 |
| Hint lịch học | Lịch học của lớp: {{schedule}} | `trungTam.attendance.field.scheduleHint` | DD-BR-03 |
| Hint khi lớp chưa có lịch | Lớp chưa có lịch học; vẫn điểm danh được mọi ngày đã tới. | `trungTam.attendance.field.noScheduleHint` | DD-BR-03 · LH-BR-02 |
| Lỗi ngày tương lai — hiện dưới ô Ngày, thay câu mặc định của `DatePicker` | Chỉ điểm danh được ngày đã tới. | `trungTam.attendance.validation.futureDate` | DD-TB-01 · DD-AC-01.5 |
| Ô tìm — một khoá cho placeholder và tên truy cập | Tìm học sinh theo tên | `trungTam.attendance.search.label` | — |
| Nút chính | Lưu điểm danh | `trungTam.attendance.action.save` | — |
| Lý do khoá nút chính | Chưa có thay đổi để lưu. | `trungTam.attendance.action.saveDisabled` | — |
| Tiêu đề cột | Học sinh · Ngày sinh · Điểm danh | `trungTam.attendance.column.student` · `.birthDate` · `.attendance` | `business-rules.md` §1 |
| Nhãn trạng thái điểm danh (ô, dải tóm tắt) | Có mặt · Vắng có phép · Vắng không phép | `trungTam.attendance.status.present` · `.excused` · `.unexcused` | `business-rules.md` §1, §5 |
| Tên nhóm `Segmented` của một hàng (ẩn thị giác) | Điểm danh {{name}} | `trungTam.attendance.row.groupLabel` | — |
| Nhãn buổi trong dải tóm tắt | Buổi mới · Đã điểm danh | `trungTam.attendance.session.new` · `.saved` | DD-BR-02 |
| Số đếm ở dải tóm tắt | Có mặt {{count}} · Vắng có phép {{count}} · Vắng không phép {{count}} | `trungTam.attendance.summary.present` · `.excused` · `.unexcused` | — |
| `caption` của bảng (ẩn thị giác) | Danh sách điểm danh | `trungTam.attendance.table.caption` | — |
| Toast lưu buổi mới · lưu thay đổi buổi đã có | Đã điểm danh lớp {{className}} ngày {{date}}. · Đã lưu thay đổi điểm danh lớp {{className}} ngày {{date}}. | `trungTam.attendance.toast.created` · `.updated` | CH-TB-01 · CH-TB-02 · DD-AC-01.2 |
| Hộp hỏi bỏ thay đổi chưa lưu | Câu của khoá chung | `chung.roiBieuMau.*` | CH-TB-08 |
| Rỗng — chưa chọn lớp: tiêu đề · mô tả | Chưa chọn lớp · Chọn lớp và ngày ở trên để điểm danh. | `trungTam.attendance.empty.noClass.title` · `.description` | — |
| Rỗng — lớp chưa có học sinh: tiêu đề · mô tả | Lớp chưa có học sinh ghi danh · Lớp {{className}} chưa có học sinh ghi danh còn hiệu lực ngày {{date}}. Ghi danh học sinh ở menu Ghi danh. | `trungTam.attendance.empty.noEnrollment.title` · `.description` | CH-TB-09 · DD-AC-01.8 |
| Rỗng — chưa có buổi, người xem không có quyền Thêm: tiêu đề · mô tả | Chưa có buổi điểm danh · Lớp {{className}} chưa được điểm danh ngày {{date}}. | `trungTam.attendance.empty.noSession.title` · `.description` | CH-TB-09 · DD-AC-01.9 |
| Rỗng — tìm không ra: tiêu đề · mô tả · nút | Không có học sinh phù hợp. · Đổi từ khoá để xem lại danh sách. · Xoá tìm kiếm | `trungTam.attendance.noResults.title` · `.description` · `.clear` | CH-TB-10 |
| Khối lỗi tải danh sách — tiêu đề (nút là `chung.thuLai`) | Không tải được danh sách điểm danh | `trungTam.attendance.error.loadFailed` | — |
| Lỗi tải danh sách lớp — cạnh ô Lớp (nút là `chung.thuLai`) | Không tải được danh sách lớp. | `trungTam.attendance.error.classesFailed` | — |
| Alert danger khi máy chủ từ chối vì danh sách học sinh đã đổi — tiêu đề · nút | Danh sách học sinh đã thay đổi · Tải lại | `trungTam.attendance.error.rosterChanged` · `.action.reload` | DD-BR-02 |

### Trạng thái

`DataGrid` giữ trạng thái trong biến `state` ([DataGrid.md](../Components/DataGrid.md) mục *Trạng thái*); không ca nào đổi kích thước hay vị trí của hàng chọn buổi, khung lưới, Toolbar, Pagination.

- **mặc định:** lớp và ngày đã chọn, danh sách có dữ liệu; dải tóm tắt hiện; mỗi hàng một `Segmented` (hoặc `core-tag` khi chỉ đọc).
- **chưa chọn lớp:** thân lưới là `EmptyState` `first-use` cỡ md không nút; ô tìm vô hiệu; không nút "Lưu điểm danh"; dải tóm tắt không vẽ.
- **đang tải:** lần đầu sau khi chọn lớp và ngày — thân lưới trống cùng chiều cao vùng cuộn, tiêu đề cột giữ, `aria-busy`, hàng giữ chỗ chỉ hiện khi tải quá khoảng trễ của LW14 ([Skeleton.md](../Components/Skeleton.md) mục *Thời gian*); không bao giờ hiện câu "chưa có" lúc này. Các lần sau (đổi trang, sắp xếp, tìm) — giữ hàng cũ, mờ, nút Pagination `aria-disabled`; lựa chọn đang sửa không mất. Ô Lớp `loading` riêng trong lúc tải danh sách lớp.
- **rỗng** — ba ca khác câu chữ, **không gộp**:
  - *lớp chưa có học sinh ghi danh hiệu lực ngày chọn* (`CH-TB-09`, DD-AC-01.8): `EmptyState` `first-use`, không nút; không tạo buổi rỗng khi chưa Lưu, nên cũng không nút Lưu.
  - *chưa có buổi và người xem không có quyền Thêm* (`CH-TB-09`): `EmptyState` `first-use`, không nút — không có gì để mời tạo.
  - *tìm không ra* (`CH-TB-10`): `EmptyState` `no-results`, nút `secondary` đưa ô tìm về trống.
- **lỗi:** `errorTemplate` — `EmptyState` `error` cỡ md, nút "Thử lại" (giữ lớp, ngày, trang đang xem), tiêu đề cột giữ, Pagination giữ khung và vô hiệu. Lỗi nặng, 403, 429 theo đường chung của interceptor ([`../../quy-uoc/fe-api-client.md`](../../quy-uoc/fe-api-client.md) §2.2).
- **kiểm tra dữ liệu:** chỉ có một ô có thể sai là Ngày — ngày tương lai gõ tay: lỗi dưới ô (icon cộng chữ), không tải danh sách, thân lưới về ca *chưa chọn lớp*. Ô Lớp không có trạng thái lỗi (chưa chọn là ca rỗng, không phải lỗi). Danh sách không có ô nhập chữ nào khác.
- **đang lưu:** nút "Lưu điểm danh" `loading`; các `Segmented` `disabled` trong lúc lưu; bấm lặp chỉ gửi một lần; đổi Lớp hay Ngày bị chặn tới khi xong.
- **lưu xong:** ở mục *Sơ đồ bố cục*, đoạn *Lưu*.
- **hai người sửa cùng buổi** (ca biên của tệp nghiệp vụ): máy chủ từ chối bằng 409 `CORE.CONCURRENCY.CONFLICT`; interceptor hiện toast cảnh báo như Core, màn **tải lại buổi** và hiện dữ liệu của người lưu trước; thay đổi đang sửa dở của người lưu sau bị bỏ. Không đè im lặng.
- **danh sách học sinh đã đổi giữa lúc mở và lúc lưu** (ghi danh thêm hoặc ra lớp): máy chủ từ chối; màn hiện `Alert` `danger` phía trên khối danh sách kèm nút "Tải lại" — mục *Mã lỗi → chỗ hiện*.

**Mã lỗi → chỗ hiện.** Mã riêng của module lấy từ card [`../../contracts/du-an/attendance.md`](../../contracts/du-an/attendance.md); khoá dịch `loi.<mã>`. Cột *Cờ* = request có mang `MAN_TU_HIEN_LOI` không ([`../../quy-uoc/fe-api-client.md`](../../quy-uoc/fe-api-client.md) §1).

| Tình huống | Mã | Chỗ hiện | Cờ |
| --- | --- | --- | --- |
| Điểm danh ngày tương lai (DD-TB-01) | `TRUNGTAM.ATTENDANCE.SESSION_DATE_FUTURE` — khoá `SessionDate` của `fieldErrors` (khoá dịch `loi.TRUNGTAM.ATTENDANCE.SESSION_DATE_FUTURE`) | Dưới ô Ngày | Có — lệnh Lưu |
| Ghi danh không thuộc lớp hay không hiệu lực ngày buổi (DD-BR-02) | `TRUNGTAM.ATTENDANCE.ROSTER_CHANGED` (khoá dịch `loi.TRUNGTAM.ATTENDANCE.ROSTER_CHANGED`) | `Alert` `danger` trên khối danh sách, nút "Tải lại" | Có — lệnh Lưu |
| 403 `CORE.AUTH.FORBIDDEN` | `CORE.AUTH.FORBIDDEN` | Đường chung ([`../../quy-uoc/fe-routing-guard.md`](../../quy-uoc/fe-routing-guard.md) §8) | Không |
| 409 `CORE.CONCURRENCY.CONFLICT`, 429 | như Core | Toast cảnh báo của interceptor; với 409 màn tải lại buổi | Không |
| Lỗi tải danh sách, tải danh sách lớp | như Core | `errorTemplate` trong thân lưới; khối lỗi cạnh ô Lớp | Không |

### Responsive

Toolbar và Pagination gộp theo truy vấn vùng chứa của chính chúng; mục K6 của [40-trung-tam-danh-muc-goc.md](./40-trung-tam-danh-muc-goc.md) áp cho Toolbar, Pagination và khung điều hướng. Cột *Hành vi* là suy diễn từ các ngưỡng đó, chưa đo trên bản chạy. Riêng màn này:

| Khung nhìn | Hành vi |
| --- | --- |
| 1440 | Hàng chọn buổi một hàng, ba ô (Lớp, Ngày, dải tóm tắt). Ba cột của lưới vừa khung; cột Điểm danh lấp phần dư |
| 1024 | Dưới `$bp-nav` dải điều hướng thu hẹp ([DESIGN.md](../DESIGN.md) §6.3). `core-grid` của hàng chọn buổi tự xuống còn hai ô một hàng; dải tóm tắt xuống hàng dưới |
| 749 | Dưới `$bp-md`. Hàng chọn buổi về một cột. Nút chính chỉ còn icon `save`, giữ tên truy cập đầy đủ. Cột Học sinh ghim trái, cột Điểm danh cuộn ngang |
| 390 | Dải điều hướng thành ngăn kéo. Pagination bỏ ô cỡ trang. Cuộn ngang trong vùng lưới, không phần tử Toolbar nào chồng nhau |

🛑 **"Ẩn" đi đâu:** không ô nào bị ẩn vì hẹp — màn nhỏ cuộn ngang trong vùng lưới, nên cả ba lựa chọn của mỗi học sinh luôn thấy được.

### Icon

Dùng bảng [Icons.md](../Icons.md) §5: `save` (Lưu điểm danh), `search`, `calendar` (ô ngày), `slim-arrow-down` (mở danh sách ô Lớp), `refresh` (Thử lại, Tải lại). Menu: `task`. Icon sắp xếp do `DataGrid`, icon trang do `Pagination`. Dải tóm tắt và ô chỉ đọc dùng icon mặc định theo tông của `core-tag`. Không icon riêng của màn.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Hợp đồng của màn — đã có card** [`../../contracts/du-an/attendance.md`](../../contracts/du-an/attendance.md): §1 tải bảng theo lớp và ngày (`sessionId` rỗng khi buổi chưa lưu, `rows` mỗi dòng một khoá ghi danh với trạng thái đã lưu hoặc `null`, `summary` đếm theo ba trạng thái và `unmarked`); §3 lưu buổi mới, §4 sửa buổi đã lưu — cả hai gửi đủ mọi học sinh của `rows`, thiếu hay thừa là `ROSTER_CHANGED`; §2 nguồn ô Lớp, cùng quyền `trung-tam.attendance.read` nên người chỉ có quyền Điểm danh vẫn có nguồn. Mã lỗi của hai ca bảng *Mã lỗi → chỗ hiện* ở card.
2. **Lớp rất đông.** Danh sách không phân trang theo nghiệp vụ (sĩ số không giới hạn — README §2) nhưng `DataGrid` tối đa 100 dòng mỗi trang ([ADR-0146](../../adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md)). Spec giữ phân trang số và giữ thay đổi chưa lưu qua trang. Người dựng ghi nhận: lớp thực tế dưới một trang thì không ai thấy phân trang. `frontend-expert`.
3. **DD-BR-04 📐 (giáo viên chỉ điểm danh lớp mình).** Giai đoạn sau, khi giáo viên đăng nhập. Màn không đổi hình: nguồn của ô Lớp do máy chủ lọc theo "lớp của mình" khi cơ chế giới hạn dữ liệu có — `architect` làm ở giai đoạn đó (Q-01, DD-BR-04).

---

## Học phí — danh sách khoản phải thu (`/trung-tam/receivables`)

Nguồn nghiệp vụ: [`hoc-phi/business-rules.md`](../../../spec/trung-tam-day-them/hoc-phi/business-rules.md) — HP-US-01…04, HP-BR-01…15, §4 *Quyền*, §5 *Dữ liệu*, HP-TB-01…10. Màn gồm danh sách khoản phải thu, hai việc hàng loạt/đơn lẻ ở Toolbar và hàng (tạo phiếu thu tháng; ghi nhận thu tiền, sửa số phải thu, đánh dấu đã thanh toán, xoá khoản), và liên kết sang [trang chi tiết](#học-phí--chi-tiết-khoản-phải-thu-trung-tamreceivablesid). Thao tác nhận tiền ngân hàng tự động (HP-US-05) 📐 không có màn — xem *Chỗ đã chừa cho thanh toán ngân hàng*.

### Sơ đồ bố cục

Khung theo [ListScreen.md](../Templates/ListScreen.md) và mục K1 của [40-trung-tam-danh-muc-goc.md](./40-trung-tam-danh-muc-goc.md), thêm một dải số liệu phía trên khối danh sách (Ngoại lệ 2):

```text
- Khung ứng dụng — 00-khung-ung-dung.md
  - main — màn danh sách lấp đúng chiều cao nên main không cuộn
    - trang — [coreFill]; khe giữa các khối --core-space-section-sm
      - PageHeader — tiêu đề "Học phí" + mô tả một dòng; KHÔNG đường dẫn, KHÔNG nút
      - dải tổng theo bộ lọc — core-card (không title, không link) role="group", nhãn nêu phạm vi
        - core-grid columns="auto" minItem="md" gap="md"
          - core-stat "Phải thu theo bộ lọc" — icon `receipt`, iconTone brand
          - core-stat "Đã thu theo bộ lọc" — icon `sys-enter-2`, iconTone accent (ô nhấn duy nhất của dải — lượt 2026-11-23)
          - core-stat "Còn nợ theo bộ lọc" — icon `alert`, iconTone danger (bản thân chỉ số là việc cần xử lý — Card.md)
      - khối danh sách = core-data-grid fill — một khung chỉ bóng
        - Toolbar placement="attached"
          - nhóm trái: ô tìm (config.search, áp ngay khi gõ) · nút "Bộ lọc" + chip
            - panel lọc: tiêu đề; bốn trường, mỗi trường FormField có nhãn thật:
              - "Tháng" — select[coreInput], "Tất cả tháng" + dải tháng, tháng kế tiếp ở đầu
              - "Lớp" — Combobox một giá trị, clearable, searchMode local
              - "Học sinh" — Combobox một giá trị, clearable, searchMode server (danh sách học sinh lớn); mỗi option: tên, mô tả là ngày sinh để phân biệt hai người trùng tên
              - "Trạng thái" — Checkbox group ba giá trị, chọn nhiều, trong cùng tiêu chí là HOẶC
            - chân panel: "Xoá hết" · "Huỷ" · "Áp dụng" (chữ của chính Filter)
          - chip điều kiện — core-filter-chips, mỗi giá trị đã chọn một chip gỡ được, thêm chip từ khoá tìm; KHÔNG chip đơn vị
          - nhóm phải: Xuất (config.export, CHỈ ICON `download`) · vạch ngăn · nút chính Button primary "Tạo phiếu thu tháng" icon `receipt`
        - vùng cuộn — thẻ <table> thật; cột định danh ghim trái, cột hành động ghim phải; hàng một dòng
          - student "Học sinh" — identifier, sortable; ô: core-avatar + liên kết `<a routerLink>` tên học sinh sang trang chi tiết
          - class "Lớp" — chữ cắt "…" kèm Tooltip; grow
          - billingMonth "Tháng" — sortable (mặc định GIẢM dần); "MM/yyyy"
          - amount "Phải thu" — sortable; align end; coreMoney
          - paid "Đã thu" — align end; coreMoney
          - remaining "Còn nợ" — sortable; align end; coreMoney
          - status "Trạng thái" — core-tag, tông theo bảng dưới
          - referenceCode "Mã tham chiếu" — chữ, chọn được để chép; tabular-nums
          - cột hành động — nút `money-bills` "Ghi nhận thu tiền" + nút tràn `overflow` (Menu) chứa "Sửa số phải thu", "Đánh dấu đã thanh toán", "Xoá khoản"
        - emptyTemplate — EmptyState cỡ md, ba ca (mục Trạng thái)
        - errorTemplate — EmptyState error cỡ md, nút "Thử lại"
        - Pagination — do DataGrid ghép
  - lớp nổi (tầng 5) — sáu hộp thoại ở dưới, Toast
```

Mặc định danh sách: sắp xếp `Tháng` giảm dần (tháng mới nhất trước), cỡ trang 20, không bộ lọc bật sẵn. Trạng thái lưới trên URL do `ListStateStore` giữ như màn Core: `page`, `pageSize`, `sortBy`, `sortDescending`, `searchText`; tham số lọc mang tên dây của card hợp đồng endpoint danh sách, không khai ở đây ([`../../OWNERSHIP.md`](../../OWNERSHIP.md) §7). Ô tìm khớp tên học sinh (không phân biệt hoa thường và dấu) **hoặc** mã tham chiếu (không phân biệt hoa thường, HP-BR-10); việc so khớp do máy chủ làm. Số trên nút Bộ lọc đếm điều kiện trong panel, không đếm từ khoá.

**Dải tổng.** Ba con số là tổng của **toàn bộ khoản khớp bộ lọc**, mọi trang, do máy chủ tính (không cộng từ trang đang xem) — HP-AC-04.5 ("Tổng còn nợ 1.300.000"), HP-AC-04.3. Đổi bộ lọc hay từ khoá thì ba số đổi theo. Nhãn của từng ô mang phạm vi "theo bộ lọc" ([ListScreen.md](../Templates/ListScreen.md) §6).

**Tông nhãn trạng thái khoản** (suy ra từ tổng đã thu so với số phải thu — HP-BR-05; một trạng thái một tông, cùng tông ở danh sách, bộ lọc, trang chi tiết):

| Trạng thái | Tông | Ghi chú |
| --- | --- | --- |
| Chưa đóng | `warning` | Cần chú ý; không phải lỗi — bản đầu không có hạn đóng nên không có "quá hạn" (Q-22) |
| Đóng một phần | `info` | Đang xử lý |
| Đã đóng đủ | `success` | Tổng đã thu ≥ số phải thu, kể cả số phải thu bằng 0 |

**Cột hành động — điều kiện vô hiệu.** Nút và mục menu của hàng theo quyền (không vẽ nếu thiếu quyền) và theo trạng thái (vô hiệu kèm lý do đọc được, không vẽ nút mờ trống lý do — [ListScreen.md](../Templates/ListScreen.md) §2):

| Hành động của hàng | Vô hiệu khi | Lý do |
| --- | --- | --- |
| Ghi nhận thu tiền | Khoản đã đóng đủ (còn nợ bằng 0) | `trungTam.receivables.action.recordPaymentDisabled` |
| Đánh dấu đã thanh toán | Khoản đã đóng đủ (HP-AC-03.5, HP-TB-06) | `trungTam.receivables.action.markPaidDisabled` |
| Xoá khoản | Khoản đã có giao dịch thu (HP-AC-03.6, HP-TB-07) | `trungTam.receivables.action.deleteDisabled` |
| Sửa số phải thu | Không bao giờ vô hiệu theo trạng thái | — |

Nút tràn không vẽ khi người xem thiếu cả ba quyền Sửa, Đánh dấu, Xoá; thiếu cả bốn hành động thì màn truyền `rowActionsTemplate` là `null` và cả cột không vẽ ([DataGrid.md](../Components/DataGrid.md) mục `rowActionsTemplate`). Tên truy cập của mỗi nút nêu tên học sinh và tháng.

#### Sáu hộp thoại của Học phí

Mọi hộp là `Dialog` ([Dialog.md](../Components/Dialog.md)), thân bọc `<form>`; luật chung — nút chính `type="submit"`, đóng bằng `Esc` và nút trái chân, bấm nền không đóng, `dirty` hỏi `chung.roiBieuMau.*`, đang lưu thì khoá nút và `loadingBlocksClose`, lỗi dưới từng ô khi rời ô và khi bấm nút chính, lỗi máy chủ gắn vào đúng ô — theo mục K3 của [40-trung-tam-danh-muc-goc.md](./40-trung-tam-danh-muc-goc.md). Mỗi hộp mở từ danh sách **và** từ trang chi tiết; sau khi xong, màn mở hộp tải lại dữ liệu của nó.

**H1 — Tạo phiếu thu tháng** (hộp `md`, một cột; HP-US-01):

```text
- Dialog md — tiêu đề "Tạo phiếu thu tháng"; dòng mô tả dưới tiêu đề
  - FormField required "Tháng" — select[coreInput]; mặc định tháng hiện tại; dải: 24 tháng trước đến tháng kế tiếp; focus lúc mở
  - FormField "Lớp" — Combobox một giá trị, clearable; để trống = mọi lớp (placeholder "Tất cả các lớp")
  - chân: [Huỷ] · [Tạo phiếu thu] (primary)
```

Sau khi lệnh chạy xong **cùng hộp đổi sang chế độ kết quả**, không đóng rồi mở hộp thứ hai (Dialog.md cấm hộp trong hộp): thân thay bằng một `Alert` (tông `success` khi không lớp nào bị bỏ qua, `warning` khi có) cộng ba dòng — đã tạo bao nhiêu khoản, đã có sẵn bao nhiêu khoản bị bỏ qua, bao nhiêu lớp chưa tạo được — và **mỗi lớp chưa tạo được một dòng** nêu tên lớp và lý do (HP-TB-01: chưa có mức học phí hoặc chưa chạy ở tháng đó). Dòng có số 0 vẫn hiện ở ba dòng đầu (HP-AC-01.2 cần "tạo 0, đã có sẵn N"). Chân chế độ kết quả chỉ có [Đóng]. Đóng xong: danh sách tải lại về trang 1.

**H2 — Ghi nhận thu tiền** (hộp `md`, `core-grid` hai cột; HP-US-02):

```text
- Dialog md — tiêu đề "Ghi nhận thu tiền"
  - Descriptions (chỉ đọc, span cả hàng): "Học sinh" · "Lớp" · "Tháng" · "Còn nợ"
  - FormField required "Số tiền" — coreInput numeric inputmode numeric; mặc định điền sẵn số còn nợ; focus lúc mở; hint: "Còn nợ tối đa {{remaining}}"; dòng gợi ý hiện số vừa gõ đã định dạng
  - FormField required "Ngày thu" — DatePicker một ngày, mặc định hôm nay
  - RadioGroup required "Nguồn" — Tiền mặt · Chuyển khoản ngân hàng, orientation horizontal, chọn sẵn Tiền mặt; span cả hàng
  - FormField "Ghi chú" — textarea[coreInput], bộ đếm, span cả hàng
  - chân: [Huỷ] · [Ghi nhận] (primary)
```

Nguồn `Điều chỉnh thủ công` **không** có ở hộp này — nó chỉ do H4 sinh ra (HP-BR-06). Số tiền sai (không phải số nguyên đồng, bằng 0, âm, chữ, trống) → lỗi dưới ô (HP-AC-02.3, `CH-TB-07`); số tiền vượt phần còn lại → lỗi dưới ô kèm số còn nợ tối đa (HP-AC-02.4, HP-TB-09), không lưu.

**H3 — Sửa số phải thu** (hộp `md`; HP-US-03 phần a):

```text
- Dialog md — tiêu đề "Sửa số phải thu"
  - Descriptions (chỉ đọc, span cả hàng): "Học sinh" · "Lớp" · "Tháng" · "Đã thu"
  - FormField required "Số phải thu mới" — coreInput numeric; mặc định điền sẵn số hiện tại; focus lúc mở; hint nêu phạm vi: chỉ đổi khoản này
  - FormField required "Lý do" — textarea[coreInput], bộ đếm, span cả hàng
  - chân: [Huỷ] · [Lưu] (primary)
```

Số mới thấp hơn số đã thu → lỗi dưới ô Số phải thu nêu số đã thu (HP-AC-03.3, HP-TB-03); lý do trống → lỗi dưới ô Lý do (HP-AC-03.2, HP-TB-04). Số phải thu bằng 0 hợp lệ (CH-BR-01).

**H4 — Đánh dấu đã thanh toán** (hộp `sm`; HP-US-03 phần b):

```text
- Dialog sm — tiêu đề "Đánh dấu đã thanh toán"
  - dòng mô tả: hệ thống ghi MỘT giao dịch nguồn Điều chỉnh thủ công cho đúng phần còn lại, nêu số còn nợ
  - FormField required "Lý do" — textarea[coreInput], bộ đếm; focus lúc mở
  - chân: [Huỷ] · [Đánh dấu đã thanh toán] (primary)
```

Hộp nói thẳng hậu quả là *thêm một giao dịch*, không phải đổi cờ trạng thái (HP-BR-06, HP-AC-03.4). Lý do trống → lỗi dưới ô (HP-TB-04).

**H5 — Huỷ giao dịch thu** (hộp `sm`, chỉ mở từ trang chi tiết; HP-AC-02.6, HP-AC-02.7, HP-BR-09):

```text
- Dialog sm — tiêu đề "Huỷ giao dịch thu"
  - Descriptions (chỉ đọc): "Số tiền" · "Nguồn" · "Ngày thu"
  - FormField required "Lý do huỷ" — textarea[coreInput], bộ đếm; focus lúc mở
  - chân: [Đóng] (secondary) · [Huỷ giao dịch] (danger)
```

Chân dùng "Đóng" và "Huỷ giao dịch" — **không** dùng cặp [Huỷ]/[Lưu] của mục K3 — để không có hai nút "Huỷ" nghĩa khác nhau cạnh nhau. Nút xác nhận `danger` theo [Button.md](../Components/Button.md); hậu quả nói ở dòng mô tả: giao dịch không còn tính vào tổng đã thu, khoản được tính lại, dấu vết còn ở nhật ký.

**H6 — Xoá khoản chưa có giao dịch** (`DialogService.confirm` mức `danger`, `CH-TB-05`; HP-AC-03.7): theo mục K4 của [40-trung-tam-danh-muc-goc.md](./40-trung-tam-danh-muc-goc.md) — tiêu đề nêu học sinh và tháng, mô tả nêu hậu quả (biến khỏi danh sách, **mã tham chiếu không được cấp lại**, không hoàn tác), focus lúc mở vào Huỷ. Khoản có giao dịch mà vẫn bị gửi lệnh xoá (dữ liệu đổi giữa lúc mở và lúc bấm): máy chủ từ chối, màn mở hộp thông báo `warning` một nút "Đã hiểu" theo K4, request mang cờ `MAN_TU_HIEN_LOI` (HP-TB-07).

**Accessibility — focus và thứ tự Tab.**

- Mở màn: focus vào ô tìm; mở từ liên kết đã mang điều kiện (ví dụ từ một liên kết đã mang điều kiện) thì focus vùng cuộn của lưới.
- Thứ tự Tab: ô tìm → nút Bộ lọc → nút gỡ chip → Xuất → Tạo phiếu thu tháng → vùng cuộn của lưới (liên kết tên, nút "Ghi nhận thu tiền", nút tràn của từng hàng) → Pagination. Dải tổng ở trên Toolbar nhưng không có điểm dừng.
- Dải tổng là một nhóm `role="group"` có tên ("Tổng theo bộ lọc đang xem"); không `aria-live` — vùng báo kết quả của lưới đã đọc việc đổi kết quả.
- Mỗi nút trong hàng nêu **tên học sinh và tháng** trong `aria-label`, vì danh sách có nhiều dòng cùng học sinh khác tháng.
- Hộp thoại theo K3: focus ô nhập đầu tiên khi mở, khi đóng trả về đúng nút đã mở hộp (nút trong hàng, nút Toolbar, hay nút của trang chi tiết).

### Câu chữ

Cột *Nguồn* ghi mã `HP-`, `CH-`, `DD-` của tệp nghiệp vụ; mã chỉ cho ý nên câu do spec soạn, người dùng đã duyệt trước 2026-11-21. Chữ của nhãn trạng thái, tên cột, tên nguồn thu lấy từ từ vựng `business-rules.md` §1, §5.

| Phần tử | Câu hiển thị | Khoá i18n | Nguồn |
| --- | --- | --- | --- |
| Tiêu đề màn, tab trình duyệt, mục menu | Học phí | `trungTam.receivables.title` · `menu.trung-tam-receivables` | `business-rules.md` §1 |
| Mô tả dưới tiêu đề | Khoản phải thu theo học sinh và tháng: tạo phiếu thu, ghi nhận thu tiền và theo dõi còn nợ. | `trungTam.receivables.description` | — |
| Nút chính | Tạo phiếu thu tháng | `trungTam.receivables.action.createMonthly` | HP-US-01 |
| Ô tìm — một khoá cho placeholder và tên truy cập | Tìm theo học sinh hoặc mã tham chiếu | `trungTam.receivables.search.label` | HP-BR-10 |
| Tiêu đề panel lọc · nhãn các trường | Lọc khoản phải thu · Tháng · Lớp · Học sinh · Trạng thái | `trungTam.receivables.filter.title` · `.month` · `.class` · `.student` · `.status` | HP-AC-04.1…04.3 |
| Lựa chọn "mọi tháng" · placeholder hai ô chọn | Tất cả tháng · Gõ tên lớp để tìm · Gõ tên học sinh để tìm | `trungTam.receivables.filter.allMonths` · `.classPlaceholder` · `.studentPlaceholder` | — |
| Nhãn dải tổng · tên nhóm | Phải thu theo bộ lọc · Đã thu theo bộ lọc · Còn nợ theo bộ lọc · Tổng theo bộ lọc đang xem | `trungTam.receivables.stat.receivable` · `.paid` · `.debt` · `.groupLabel` | HP-AC-04.5 · HP-BR-13 |
| Tiêu đề cột | Học sinh · Lớp · Tháng · Phải thu · Đã thu · Còn nợ · Trạng thái · Mã tham chiếu | `trungTam.receivables.column.student` · `.class` · `.billingMonth` · `.amount` · `.paid` · `.remaining` · `.status` · `.referenceCode` | `business-rules.md` §1, §5 |
| Nhãn trạng thái (danh sách, lọc, chi tiết) | Chưa đóng · Đóng một phần · Đã đóng đủ | `trungTam.receivables.status.unpaid` · `.partial` · `.paid` | HP-BR-05 |
| Nhãn nguồn giao dịch | Tiền mặt · Chuyển khoản ngân hàng · Điều chỉnh thủ công | `trungTam.receivables.source.cash` · `.bankTransfer` · `.adjustment` | HP-BR-07 |
| `caption` của bảng (ẩn thị giác) | Danh sách khoản phải thu | `trungTam.receivables.table.caption` | — |
| Tooltip · `aria-label` nút thu tiền của dòng | Ghi nhận thu tiền · Ghi nhận thu tiền cho {{name}} tháng {{month}} | `trungTam.receivables.action.recordPayment` · `trungTam.receivables.row.recordLabel` | HP-US-02 |
| Tooltip · `aria-label` nút tràn của dòng | Thao tác khác · Thao tác khác với khoản của {{name}} tháng {{month}} | `trungTam.receivables.action.more` · `trungTam.receivables.row.moreLabel` | — |
| Mục menu tràn | Sửa số phải thu · Đánh dấu đã thanh toán · Xoá khoản | `trungTam.receivables.action.editAmount` · `.markPaid` · `.delete` | HP-US-03 |
| Lý do vô hiệu của ba hành động | Khoản đã đóng đủ, không còn gì để thu. · Khoản đã đóng đủ, không có gì để đánh dấu. · Khoản đã có giao dịch thu nên không xoá được. Hãy huỷ các giao dịch trước. | `trungTam.receivables.action.recordPaymentDisabled` · `.markPaidDisabled` · `.deleteDisabled` | HP-TB-06 · HP-TB-07 |
| Tên Xuất ở tooltip — câu của Core, màn không khai | Câu của khoá chung | `chung.thanhCongCu.xuat` | — |
| **H1** tiêu đề · mô tả | Tạo phiếu thu tháng · Tạo khoản phải thu cho các học sinh đang ghi danh. Chạy lại được: chỉ bổ sung khoản còn thiếu. | `trungTam.receivables.create.title` · `.description` | HP-BR-01 · HP-AC-01.2 |
| H1 nhãn ô · placeholder Lớp · nút xác nhận | Tháng · Lớp · Tất cả các lớp · Tạo phiếu thu | `trungTam.receivables.create.field.month` · `.field.class` · `.classPlaceholder` · `.submit` | HP-US-01 |
| H1 lỗi tháng xa hơn tháng kế tiếp — hiện dưới ô Tháng | Chỉ tạo được tới tháng {{MaxMonth}}. | `loi.TRUNGTAM.RECEIVABLE.MONTH_TOO_FAR` | HP-TB-10 · HP-AC-01.10 |
| H1 kết quả — tiêu đề · ba dòng | Đã tạo phiếu thu tháng {{month}} · Đã tạo {{count}} khoản · Đã có sẵn {{count}} khoản, bỏ qua · {{count}} lớp chưa tạo được | `trungTam.receivables.create.result.title` · `.created` · `.existing` · `.failedClasses` | HP-TB-02 |
| H1 kết quả — dòng mỗi lớp chưa tạo được | Lớp {{className}}: chưa có mức học phí hoặc chưa chạy ở tháng {{month}}. | `trungTam.receivables.create.result.classNotCreated` | HP-TB-01 · HP-AC-01.4 |
| **H2** tiêu đề · nhãn ô | Ghi nhận thu tiền · Số tiền · Ngày thu · Nguồn · Ghi chú | `trungTam.receivables.payment.title` · `.field.amount` · `.field.paidAt` · `.field.source` · `.field.note` | HP-US-02 |
| H2 dòng chỉ đọc · hint · nút xác nhận | Còn nợ · Còn nợ tối đa {{remaining}} · Ghi nhận | `trungTam.receivables.payment.remaining` · `.amountHint` · `.submit` | HP-BR-08 |
| Dòng gợi ý định dạng số tiền (dùng cho H2, H3) | = {{formatted}} | `trungTam.receivables.amountPreview` | — |
| H2 lỗi số tiền sai · ngày thu trống | Số tiền phải là số nguyên đồng lớn hơn 0. · Vui lòng chọn ngày thu. | `trungTam.receivables.payment.validation.amountInvalid` · `.validation.required.paidAt` | CH-TB-07 · HP-AC-02.3 · CH-TB-04 |
| H2 lỗi vượt phần còn lại — dưới ô Số tiền | Số tiền vượt phần còn nợ. Tối đa {{Remaining}}. | `loi.TRUNGTAM.PAYMENT.AMOUNT_EXCEEDS_REMAINING` | HP-TB-09 · HP-AC-02.4 |
| Toast ghi nhận xong | Đã ghi nhận {{amount}} cho {{name}}. Khoản {{status}}; còn nợ {{remaining}}. | `trungTam.receivables.toast.paymentRecorded` | HP-TB-05 · HP-AC-02.1 |
| **H3** tiêu đề · nhãn ô · hint | Sửa số phải thu · Số phải thu mới · Lý do · Chỉ đổi khoản này; mức học phí của lớp và khoản khác không đổi. | `trungTam.receivables.edit.title` · `.field.amount` · `.field.reason` · `.amountHint` | HP-AC-03.1 · HP-BR-04 |
| H3 dòng chỉ đọc "Đã thu" | Đã thu | `trungTam.receivables.edit.paid` | HP-BR-04 |
| H3 lỗi thấp hơn đã thu — dưới ô Số phải thu | Số phải thu không được thấp hơn số đã thu ({{Paid}}). | `loi.TRUNGTAM.RECEIVABLE.AMOUNT_BELOW_PAID` | HP-TB-03 · HP-AC-03.3 |
| Lỗi thiếu lý do (H3, H4, H5) | Thao tác này bắt buộc ghi lý do. | `trungTam.receivables.validation.required.reason` | HP-TB-04 · HP-AC-03.2 · HP-AC-02.7 |
| Toast sửa số phải thu xong | Đã cập nhật số phải thu của {{name}} tháng {{month}}. | `trungTam.receivables.toast.amountUpdated` | CH-TB-02 |
| **H4** tiêu đề · mô tả hậu quả · nhãn ô · nút xác nhận | Đánh dấu đã thanh toán · Hệ thống sẽ ghi một giao dịch Điều chỉnh thủ công {{remaining}} cho phần còn lại của khoản này. · Lý do · Đánh dấu đã thanh toán | `trungTam.receivables.markPaid.title` · `.message` · `.field.reason` · `.submit` | HP-BR-06 · HP-AC-03.4 |
| Toast đánh dấu xong · khoản đã đóng đủ (toast thông tin sau khi hộp đóng và danh sách tải lại) | Đã đánh dấu khoản của {{name}} tháng {{month}} là đã thanh toán. · Khoản đã đóng đủ, không có gì để đánh dấu. | `trungTam.receivables.toast.markedPaid` · `.nothingToMark` | CH-TB-02 · HP-TB-06 |
| **H5** tiêu đề · mô tả hậu quả | Huỷ giao dịch thu · Giao dịch không còn tính vào tổng đã thu, khoản được tính lại. Dấu vết vẫn còn ở nhật ký hoạt động. | `trungTam.receivables.cancelPayment.title` · `.message` | HP-BR-09 |
| H5 nhãn ô · nút xác nhận · nút đóng | Lý do huỷ · Huỷ giao dịch · Đóng (khoá chung) | `trungTam.receivables.cancelPayment.field.reason` · `.submit` · `chung.dong` | HP-AC-02.6 |
| Toast huỷ xong | Đã huỷ giao dịch {{amount}}. Khoản được tính lại. | `trungTam.receivables.toast.paymentCancelled` | HP-TB-08 |
| **H6** hộp xác nhận xoá — tiêu đề · mô tả hậu quả (nút xác nhận dùng khoá `action.delete`) | Xoá khoản phải thu của {{name}} tháng {{month}}? · Khoản chưa có giao dịch nào và sẽ biến khỏi danh sách. Mã tham chiếu {{code}} không được cấp lại cho khoản khác. Không thể hoàn tác. | `trungTam.receivables.delete.confirmTitle` · `.confirmMessage` | CH-TB-05 · HP-AC-03.7 |
| Toast xoá xong | Đã xoá khoản phải thu của {{name}} tháng {{month}}. | `trungTam.receivables.toast.deleted` | CH-TB-03 |
| Hộp "đã có giao dịch" — tiêu đề · câu nêu tên · dòng nơi dùng · gợi ý | Không xoá được khoản phải thu · Khoản của {{name}} tháng {{month}} đã có giao dịch thu nên không thể xoá. · {{count}} giao dịch thu · Hãy huỷ các giao dịch của khoản trước, nếu bạn có quyền. | `trungTam.receivables.inUse.title` · `.message` · `.byPayments` · `.hint` | CH-TB-06 · HP-TB-07 · HP-AC-03.6 |
| Rỗng — chưa có khoản: tiêu đề · mô tả · nút (dùng khoá nút chính) | Chưa có khoản phải thu. · Tạo phiếu thu tháng để phát sinh khoản cho các học sinh đang ghi danh. · Tạo phiếu thu tháng | `trungTam.receivables.empty.title` · `.description` · `trungTam.receivables.action.createMonthly` | CH-TB-09 |
| Rỗng — không có kết quả: tiêu đề · mô tả · nút | Không có khoản phải thu phù hợp. · Đổi từ khoá hoặc bộ lọc để xem lại danh sách. · Xoá tìm kiếm và bộ lọc | `trungTam.receivables.noResults.title` · `.description` · `.clear` | CH-TB-10 |
| Rỗng — không có khoản nợ (khi điều kiện Trạng thái đúng là Chưa đóng cộng Đóng một phần): tiêu đề · mô tả | Không có khoản nợ. · Không còn khoản nào chưa đóng đủ theo bộ lọc này. | `trungTam.receivables.noDebt.title` · `.description` | CH-TB-10 · HP-AC-04.4 |
| Khối lỗi tải danh sách — tiêu đề (nút là `chung.thuLai`) | Không tải được danh sách khoản phải thu | `trungTam.receivables.error.loadFailed` | — |

### Trạng thái

Như K5 của [40-trung-tam-danh-muc-goc.md](./40-trung-tam-danh-muc-goc.md): `DataGrid` giữ trạng thái trong `state`, không ca nào đổi kích thước hay vị trí khung lưới, Toolbar, Pagination. Riêng màn này:

- **mặc định:** tối đa 20 dòng, dải tổng hiện ba số của toàn bộ khoản khớp bộ lọc, mỗi dòng đủ hành động theo quyền.
- **đang tải:** lần đầu — thân lưới trống cùng chiều cao vùng cuộn như K5; dải tổng ở `state="loading"` của `Card` (ba thanh giữ chỗ, `aria-busy`), không hiện số cũ lẫn số mới. Các lần sau (đổi trang, sắp xếp, tìm, lọc) — giữ dòng cũ mờ; dải tổng **giữ số cũ** tới khi số mới về, rồi đổi (`Card` giữ nội dung khi tải lại).
- **rỗng** — ba ca khác câu chữ, **không gộp**:
  - *chưa có khoản nào* (`CH-TB-09`): `EmptyState` `first-use` cỡ md; nút "Tạo phiếu thu tháng" — **chỉ khi người xem có quyền Tạo phiếu thu tháng**, không thì không nút.
  - *lọc hay tìm không ra* (`CH-TB-10`): `EmptyState` `no-results` nhắc điều kiện (chip và ô tìm vẫn hiện), nút `secondary` xoá cả từ khoá lẫn bộ lọc. Không mời tạo mới ở ca này.
  - *không có khoản nợ* (HP-AC-04.4): là ca *lọc không ra* mà điều kiện Trạng thái đúng bằng Chưa đóng cộng Đóng một phần — dùng câu khác ("Không có khoản nợ") thay câu chung, vì đó là tin tốt chứ không phải lỗi lọc. Dải tổng khi đó hiện 0 · 0 · 0.
- **lỗi:** `errorTemplate` như K5, nút "Thử lại" giữ trang đang xem. Dải tổng lỗi riêng thì `state="error"` của `Card` với nút "Thử lại" trong khe `[coreCardStateAction]` — bấm tải lại cả danh sách lẫn tổng.
- **hộp thoại — đang lưu, kiểm tra dữ liệu, đóng khi `dirty`:** theo K3. Lỗi bắt buộc và lỗi số tiền hiện dưới ô khi rời ô và khi bấm nút chính; bấm nút chính không hợp lệ thì không gửi và focus về ô lỗi đầu.
- **hộp thoại — H1 chế độ kết quả:** nút chính biến mất, chân chỉ có [Đóng]; đóng bằng `Esc` được ngay (không còn `dirty`).
- **hộp thoại — H1 thua lượt tạo đồng thời** (hai người tạo phiếu thu cùng tháng, máy chủ trả 409 `CORE.CONCURRENCY.CONFLICT`): hộp ở lại ở chế độ form, câu của mã (`loi.CORE.CONCURRENCY.CONFLICT`) hiện trong `Alert` `danger` đầu thân hộp; hộp ở trạng thái "cũ" — [Tạo phiếu thu] `disabled`, bấm lại không gửi gì, [Huỷ] vẫn dùng được và đóng ngay không hỏi bỏ thay đổi. Đóng hộp thì danh sách tải lại; mở hộp và tạo lại thì chỉ bổ sung khoản còn thiếu.
- **thao tác trên khoản đã bị xoá hay đổi giữa lúc mở danh sách và lúc bấm:** câu của mã hiện trong `Alert` `danger` đầu thân hộp và nút chính vô hiệu (bảng *Mã lỗi → chỗ hiện*); hộp đóng sau khi người dùng đọc, danh sách tải lại. Ngoại lệ: Đánh dấu khoản đã đóng đủ (`ALREADY_PAID`) đóng hộp luôn, hiện toast thông tin rồi tải lại.

**Mã lỗi → chỗ hiện.** Mã riêng của module lấy từ card [`../../contracts/du-an/receivables.md`](../../contracts/du-an/receivables.md); khoá dịch `loi.<mã>`. Cột *Cờ* = request có mang `MAN_TU_HIEN_LOI` không.

| Tình huống | Mã | Chỗ hiện | Cờ |
| --- | --- | --- | --- |
| Ô bắt buộc trống, sai kiểu (`CH-TB-04`), số tiền sai (`CH-TB-07`), thiếu lý do (HP-TB-04) | `CORE.VALIDATION.FAILED` kèm `fieldErrors` | Dưới ô tương ứng của hộp | Có — mọi lệnh ghi |
| Tạo phiếu thu cho tháng xa hơn tháng kế tiếp (HP-TB-10) | `TRUNGTAM.RECEIVABLE.MONTH_TOO_FAR` | Dưới ô Tháng của H1 | Có — lệnh Tạo |
| Sửa số phải thu thấp hơn đã thu (HP-TB-03) | `TRUNGTAM.RECEIVABLE.AMOUNT_BELOW_PAID` | Dưới ô Số phải thu của H3 | Có — lệnh Sửa |
| Ghi nhận vượt phần còn lại (HP-TB-09) | `TRUNGTAM.PAYMENT.AMOUNT_EXCEEDS_REMAINING` | Dưới ô Số tiền của H2 | Có — lệnh Ghi nhận |
| Đánh dấu khoản đã đóng đủ (HP-TB-06) | `TRUNGTAM.RECEIVABLE.ALREADY_PAID` | Hộp đóng, danh sách tải lại, toast thông tin | Có — lệnh Đánh dấu |
| Xoá khoản đã có giao dịch (HP-TB-07, `CH-TB-06`) | `TRUNGTAM.RECEIVABLE.HAS_PAYMENTS` | Hộp thông báo `warning` (K4) | Có — lệnh Xoá |
| 403 `CORE.AUTH.FORBIDDEN` | `CORE.AUTH.FORBIDDEN` | Đường chung | Không |
| Khoản hay giao dịch đã đổi hoặc không còn giữa lúc mở hộp và lúc bấm (409 `CORE.CONCURRENCY.CONFLICT`, `TRUNGTAM.RECEIVABLE.NOT_FOUND`, `TRUNGTAM.PAYMENT.NOT_FOUND`) ở năm hộp form H1–H5; H1 còn có ca thua lượt tạo đồng thời cùng tháng (409) | `CORE.CONCURRENCY.CONFLICT` · `TRUNGTAM.RECEIVABLE.NOT_FOUND` · `TRUNGTAM.PAYMENT.NOT_FOUND` | Câu của mã trong `Alert` `danger` đầu thân hộp; nút chính của hộp vô hiệu (hộp "cũ"); [Huỷ] hay [Đóng] đóng ngay không hỏi bỏ thay đổi; đóng hộp thì danh sách tải lại. H6 (xoá): câu hiện trong hộp xác nhận, nút xác nhận không khoá, huỷ hộp thì tải lại | Có — mọi lệnh ghi |
| 429 | như Core | Toast cảnh báo của interceptor | Không |
| Lỗi tải danh sách, tải dải tổng | như Core | `errorTemplate` trong thân lưới; `state="error"` của `Card` dải tổng | Không |

HP-TB-01 (lớp chưa có mức học phí) **không phải lỗi**: đó là một phần kết quả của lệnh tạo thành công, nên đi trong thân đáp ứng và hiện ở khối kết quả của H1. Card [`../../contracts/du-an/receivables.md`](../../contracts/du-an/receivables.md) §6 trả nó ở `skippedClasses` (`classId`, `className`, `reason` là `not_running` hay `no_fee`); FE chỉ giữ `classId`, `className` và hiện một câu chung cho cả hai lý do (`trungTam.receivables.create.result.classNotCreated`), không tách theo `reason`.

### Responsive

Toolbar và Pagination gộp theo truy vấn vùng chứa của chính chúng; mục K6 của [40-trung-tam-danh-muc-goc.md](./40-trung-tam-danh-muc-goc.md) áp cho cả hai. Cột *Hành vi* là suy diễn, chưa đo trên bản chạy. Riêng màn này:

| Khung nhìn | Hành vi |
| --- | --- |
| 1440 | Dải tổng ba ô một hàng. Toolbar một hàng đủ nhóm. Tám cột vừa khung; cột Lớp lấp phần dư |
| 1024 | Dưới `$bp-nav` dải điều hướng thu hẹp ([DESIGN.md](../DESIGN.md) §6.3). Xuất gộp vào menu "…"; ô tìm, Bộ lọc, "Tạo phiếu thu tháng" ở lại. Cột vừa hoặc vượt khung thì cuộn ngang trong vùng lưới. Dải tổng còn hai ô một hàng, ô thứ ba xuống hàng |
| 749 | Dưới `$bp-md`. "Tạo phiếu thu tháng" chỉ còn icon `receipt`, giữ tên truy cập đầy đủ; chip tràn thì "+n". Cột Học sinh ghim trái, cột hành động ghim phải, các cột còn lại cuộn ngang. Dải tổng về một cột. Hộp thoại hẹp hơn cỡ của nó thì rộng bằng khung nhìn trừ hai lề, lưới hai cột của H2 về một cột |
| 390 | Dải điều hướng thành ngăn kéo. Pagination bỏ ô cỡ trang. Cuộn ngang trong vùng lưới, không phần tử Toolbar nào chồng nhau |

🛑 **"Ẩn" đi đâu:** không cột nào bị ẩn vì hẹp — màn nhỏ cuộn ngang trong vùng lưới. Cột "Mã tham chiếu" và ba cột tiền luôn có mặt ở chiều cuộn; chi tiết đầy đủ của một khoản còn ở trang chi tiết.

### Icon

Dùng bảng [Icons.md](../Icons.md) §5: `receipt` (Tạo phiếu thu tháng, dải tổng "Phải thu"), `money-bills` (Ghi nhận thu tiền), `overflow` (nút tràn của hàng, menu "…" của Toolbar khi hẹp), `edit` (mục Sửa số phải thu), `sys-enter-2` (mục Đánh dấu đã thanh toán, dải tổng "Đã thu"), `delete` (mục Xoá khoản), `alert` (dải tổng "Còn nợ"), `download` (Xuất), `search`, `filter`, `clear-filter`, `decline` (gỡ chip), `calendar` (ô ngày), `slim-arrow-down` (mở danh sách `Combobox`), `refresh` (Thử lại). Menu: `money-bills`. Icon sắp xếp do `DataGrid`, icon trang do `Pagination`, icon trạng thái do `core-tag` tự mang. Không icon riêng của màn.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Hợp đồng của màn — đã có card** [`../../contracts/du-an/receivables.md`](../../contracts/du-an/receivables.md) và [`../../contracts/du-an/payments.md`](../../contracts/du-an/payments.md): danh sách §1 (mỗi khoản có `paid`, `remaining`, `status`, `paymentCount` để màn biết khi nào khoá "Xoá khoản"); ba tổng của **toàn bộ** khoản khớp bộ lọc §2; nguồn hai ô chọn Lớp §3 và Học sinh §4; tạo phiếu thu tháng §6; sửa số phải thu §7; xoá §8; đánh dấu đã thanh toán §9; Xuất danh sách nợ §11 (FE không gửi `columns`, tám cột mặc định của card trùng tám cột của lưới); ghi nhận thu tiền và huỷ giao dịch ở `payments.md` §2, §3. Mã lỗi và `messageParams` (`MaxMonth`, `Paid`, `Remaining`) ở các card đó; mỗi lệnh ghi tiền để lại dòng nhật ký (HP-BR-14) là việc của Core, màn không vẽ gì.
2. **Ô số tiền.** `FormField` chưa có biến thể số có phân cách hàng nghìn và giá trị số qua form (FormField.md, bảng hành vi, hàng *Biến thể `number`*: "làm khi có nơi dùng đầu tiên" — đây là nơi dùng đầu tiên). Spec dùng `numeric` nhập số nguyên và dòng gợi ý định dạng làm đường vòng. Quyết định có mở rộng `FormField` hay không là việc `design-expert` ở lượt sửa `FormField.md`; người dựng không tự thêm.
3. **Chữ tháng `MM/yyyy`.** [Format.md](../Components/Format.md) chưa có kiểu tháng của `displayDate` (chỉ `numeric`, `text`, `weekday`). Cột Tháng, dải tháng của `select`, toast, hộp thoại đều cần chữ này. Đề xuất thêm kiểu `month` vào `Format.md` — `design-expert` lượt sau; tới lúc đó người dựng không ghép chuỗi tháng bằng tay.
4. **Cột "Đã thu" và "Còn nợ" là số suy ra** (HP-BR-05, HP-BR-13), không có cột lưu trong dữ liệu — `backend-expert` quyết tính khi truy vấn hay lưu sẵn cùng transaction với giao dịch (tệp nghiệp vụ §5).

---

## Học phí — chi tiết khoản phải thu (`/trung-tam/receivables/:id`)

Nguồn nghiệp vụ: [`hoc-phi/business-rules.md`](../../../spec/trung-tam-day-them/hoc-phi/business-rules.md) — HP-US-02, HP-US-03, HP-AC-02.5, HP-AC-02.6, HP-BR-05…09. Người dùng vào từ liên kết tên học sinh ở danh sách. Trang cho thấy một khoản và **lịch sử giao dịch thu của nó**, và là chỗ duy nhất huỷ một giao dịch. Năm hành động của trang dùng lại hộp H2…H6 của danh sách.

### Sơ đồ bố cục

Màn không phải danh sách: không lấp chiều cao, nội dung dài thì `main` cuộn như thường ([ListScreen.md](../Templates/ListScreen.md) §4). Bố cục theo [PageHeader.md](../Components/PageHeader.md) loại *Chi tiết*:

```text
- Khung ứng dụng — 00-khung-ung-dung.md
  - main — vùng nội dung; cuộn theo nội dung
    - trang — core-stack, khe --core-space-section-sm
      - PageHeader — headingLevel 1
        - breadcrumb: "Học phí" (về /trung-tam/receivables) / "Khoản phải thu"
        - title "Khoản phải thu"; description "{{student}} · {{class}} · tháng {{month}}" khi đã tải xong
        - [corePageMeta]: core-tag trạng thái khoản
        - [corePageActions] — nút của trang:
          - Button primary "Ghi nhận thu tiền" icon `money-bills` (ngoài cùng phải)
          - Button secondary "Đánh dấu đã thanh toán" icon `sys-enter-2`
          - Button ghost chỉ icon `overflow` mở Menu: "Sửa số phải thu", "Xoá khoản"
      - core-grid columns="auto" minItem="lg" gap="md"
        - core-card headingLevel 2, title "Thông tin khoản"
          - Descriptions columns auto: "Học sinh" · "Lớp" · "Tháng học phí" · "Mã tham chiếu" · "Số phải thu" · "Đã thu" · "Còn nợ" · "Ghi chú điều chỉnh" (full, multiline)
        - core-card headingLevel 2, title "Giao dịch thu" — CHỈ khi người xem có quyền Xem giao dịch thu
          - core-timeline — mới nhất trước; mỗi mục một giao dịch chưa huỷ:
              - title: "{{amount}} · {{nguồn}}"; time: ngày thu (coreDate)
              - thân: "Người ghi: {{user}}"; "Ghi chú: {{note}}" khi có; dòng "Mã giao dịch ngoài: {{id}}" khi có 📐; Button ghost cỡ sm "Huỷ giao dịch" (mở H5)
  - lớp nổi (tầng 5) — Dialog H2…H6, Toast
```

**Nút của trang — điều kiện.** Quyền quyết có vẽ hay không; trạng thái quyết khoá kèm lý do (Tooltip nêu lý do, `aria-disabled`, [Button.md](../Components/Button.md)):

| Nút | Vẽ khi | Khoá khi | Lý do |
| --- | --- | --- | --- |
| Ghi nhận thu tiền | Có quyền Ghi nhận thu tiền | Đã đóng đủ | như bảng của danh sách |
| Đánh dấu đã thanh toán | Có quyền Đánh dấu đã thanh toán | Đã đóng đủ (HP-TB-06) | như bảng của danh sách |
| Menu `overflow` — "Sửa số phải thu" | Có quyền Sửa số phải thu | — | — |
| Menu `overflow` — "Xoá khoản" | Có quyền Xoá khoản | Đã có giao dịch (HP-TB-07) | như bảng của danh sách |
| "Huỷ giao dịch" của một mục | Có quyền Huỷ giao dịch thu **và** giao dịch không mang mã giao dịch ngoài (📐, HP-BR-09) | — | — |

Thiếu cả hai nút chính thì `[corePageActions]` chỉ có menu `overflow` (nếu còn mục), hết mục thì không vẽ khe.

**Tông nguồn giao dịch** ở `Timeline`: mọi mục dùng tông `neutral` mặc định — nguồn đã nằm trong chữ của tiêu đề ("Tiền mặt", "Chuyển khoản ngân hàng", "Điều chỉnh thủ công"), không cần màu thứ hai.

**Giao dịch đã huỷ không hiện** trên trang: chúng không còn trong tổng đã thu và còn ở nhật ký hoạt động của Core (HP-AC-02.6), nên người cần xem lại đọc ở đó.

**Accessibility — focus và thứ tự Tab.**

- Mở trang: focus vào `<h1>` của `PageHeader` (tiêu đề tuyến), như trang chi tiết Core; sau khi đóng một hộp thoại, trả focus về đúng nút đã mở hộp.
- Thứ tự Tab: liên kết "Học phí" của đường dẫn → Ghi nhận thu tiền → Đánh dấu đã thanh toán → nút `overflow` → các nút "Huỷ giao dịch" theo thứ tự thời gian hiện trên trang. `Timeline` không thêm điểm dừng ngoài nút của mục.
- Nút "Huỷ giao dịch" có `aria-label` nêu số tiền và ngày: "Huỷ giao dịch {{amount}} ngày {{date}}", để nhiều mục cùng chữ vẫn phân biệt được (WCAG 2.4.6).
- Các thẻ là `<section>` có heading thật (`headingLevel` 2), không landmark thêm.

### Câu chữ

Khoá `trungTam.receivables.*` — cùng không gian với danh sách; câu của hộp H2…H6 và nhãn trạng thái, nguồn ở bảng *Câu chữ* của danh sách, không lặp.

| Phần tử | Câu hiển thị | Khoá i18n | Nguồn |
| --- | --- | --- | --- |
| Tiêu đề trang, tab trình duyệt · nhãn gốc của đường dẫn | Khoản phải thu · Học phí | `trungTam.receivables.detail.title` · `menu.trung-tam-receivables` | `business-rules.md` §1 |
| Mô tả dưới tiêu đề | {{student}} · {{class}} · tháng {{month}} | `trungTam.receivables.detail.description` | — |
| Tiêu đề hai thẻ | Thông tin khoản · Giao dịch thu | `trungTam.receivables.detail.info.title` · `.payments.title` | — |
| Nhãn Descriptions | Học sinh · Lớp · Tháng học phí · Mã tham chiếu · Số phải thu · Đã thu · Còn nợ · Ghi chú điều chỉnh | `trungTam.receivables.detail.field.student` · `.class` · `.billingMonth` · `.referenceCode` · `.amount` · `.paid` · `.remaining` · `.note` | `business-rules.md` §1, §5 |
| Tiêu đề mục giao dịch | {{amount}} · {{source}} | `trungTam.receivables.detail.payments.itemTitle` | HP-AC-02.5 |
| Dòng trong thân mục giao dịch | Người ghi: {{user}} · Ghi chú: {{note}} · Mã giao dịch ngoài: {{id}} | `trungTam.receivables.detail.payments.recordedBy` · `.note` · `.externalId` | HP-AC-02.5 · HP-BR-11 📐 |
| Nút "Huỷ giao dịch" · `aria-label` | Huỷ giao dịch · Huỷ giao dịch {{amount}} ngày {{date}} | `trungTam.receivables.action.cancelPayment` · `trungTam.receivables.detail.payments.cancelLabel` | HP-BR-09 |
| Thẻ giao dịch rỗng · lỗi | Chưa có giao dịch thu nào. · Không tải được giao dịch thu. | `trungTam.receivables.detail.payments.empty` · `.error` | CH-TB-09 |
| Khối lỗi tải khoản — tiêu đề (nút là `chung.thuLai`) | Không tải được khoản phải thu | `trungTam.receivables.detail.error.loadFailed` | — |
| Không tìm thấy khoản — tiêu đề · mô tả · liên kết | Không tìm thấy khoản phải thu · Khoản này không còn tồn tại hoặc đã bị xoá. · Về danh sách học phí | `trungTam.receivables.detail.notFound.title` · `.description` · `.back` | — |
| Nhãn nút trang | Ghi nhận thu tiền · Đánh dấu đã thanh toán · Sửa số phải thu · Xoá khoản · Thao tác khác | `trungTam.receivables.action.recordPayment` · `.markPaid` · `.editAmount` · `.delete` · `.more` | HP-US-02, HP-US-03 |

### Trạng thái

- **mặc định:** hai thẻ theo sơ đồ; hành động theo quyền và trạng thái khoản.
- **đang tải:** lần đầu — `PageHeader` vẽ ngay với tiêu đề tuyến (mô tả trống, chưa có tag trạng thái); hai thẻ ở `state="loading"` của `Card` (đầu thẻ giữ, ba thanh giữ chỗ chỉ hiện khi tải quá khoảng trễ LW14, `aria-busy`); nút của trang chưa vẽ. Tải lại sau một thao tác (ghi nhận, sửa, đánh dấu, huỷ giao dịch) giữ nội dung cũ, không thay bằng thanh giữ chỗ.
- **rỗng:** thẻ Giao dịch thu chưa có giao dịch nào: `Card` `state="empty"` với câu "Chưa có giao dịch thu nào." (`CH-TB-09`); thẻ Thông tin khoản không có ca rỗng.
- **lỗi:** lỗi tải khoản: thay cả vùng thẻ bằng `EmptyState` `error` cỡ md, nút "Thử lại"; `PageHeader` giữ. Lỗi riêng việc tải giao dịch: thẻ Giao dịch thu ở `state="error"` với nút "Thử lại" trong khe `[coreCardStateAction]`, thẻ Thông tin giữ nguyên. Khoản không tồn tại: `EmptyState` `record-not-found` kèm liên kết về danh sách ([EmptyState.md](../Components/EmptyState.md)); 403 đi đường chung.
- **kiểm tra dữ liệu:** không áp dụng ở chính trang — mọi nhập liệu nằm trong hộp thoại H2…H5, theo các mục của danh sách.
- **sau thao tác:** hộp đóng, toast `success`, dữ liệu tải lại; riêng *Xoá khoản* thành công thì chuyển về danh sách kèm toast (khoản không còn để xem). Dòng `Timeline` mới nhất hiện ở đầu.

Mã lỗi → chỗ hiện: như bảng của danh sách cho các lệnh ghi; thêm lỗi tải khoản và giao dịch như Core (`EmptyState` trong vùng thẻ, `Card` `state="error"`), 404 của khoản hiện `record-not-found`.

### Responsive

| Khung nhìn | Hành vi |
| --- | --- |
| 1440 | Hai thẻ cạnh nhau (`core-grid` tự chia cột theo bề rộng của chính nó); nút của trang cùng hàng với tiêu đề |
| 1024 | Dưới `$bp-nav` dải điều hướng thu hẹp. Hai thẻ còn một cột nếu vùng nội dung không đủ hai lần `--core-layout-item-min-lg` |
| 749 | Dưới `$bp-md`. Mô tả của `PageHeader` xuống dòng, không cắt. Nhóm nút của trang xuống dòng dưới tiêu đề, căn phải, giữ bề rộng theo nội dung. Hai thẻ một cột |
| 390 | Dải điều hướng thành ngăn kéo. Nút xuống dòng; nút "Huỷ giao dịch" trong mục `Timeline` giữ cỡ `sm`, vùng bấm không dưới 24×24px nhờ `padding` |

🛑 **"Ẩn" đi đâu:** không phần tử nào bị ẩn vì hẹp; thẻ và nút chỉ xuống dòng.

### Icon

Dùng bảng [Icons.md](../Icons.md) §5: `money-bills`, `sys-enter-2`, `overflow`, `edit` (mục menu), `delete` (mục menu), `nav-back` không dùng (đường dẫn thay nút quay lại), `refresh` (Thử lại). Icon mặc định theo tông của `core-tag`. Không icon riêng của màn.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Hợp đồng — việc `backend-expert`:** đầu đọc một khoản (thông tin, trạng thái, số giao dịch) và đầu đọc giao dịch thu của khoản (số tiền, nguồn, ngày thu, người ghi, ghi chú, mã giao dịch ngoài nếu có; **chưa huỷ** mới trả); cùng quyền Xem giao dịch thu riêng (Giáo vụ không có quyền này nên không thấy thẻ Giao dịch thu — thiết kế đã theo).
2. **Ghi chú điều chỉnh gần nhất (`receivable.note`).** Descriptions hiện "Ghi chú điều chỉnh" là lý do của lần sửa số phải thu gần nhất; lịch sử đầy đủ ở nhật ký Core (tệp nghiệp vụ §5). Nếu muốn hiện lý do của các lần sửa trước trên trang thì cần dữ liệu từ nhật ký — không làm ở bản đầu.

---

## Báo cáo nhanh (`/trung-tam/reports`)

> # 🗄️ TÀI LIỆU LỊCH SỬ — mục này
>
> **Mục đã bỏ ngày 2026-11-27 — đừng ghép vào screen spec nào, đừng dựng theo nó.** Người dùng bỏ menu *Báo cáo nhanh* và chuyển phần này thành trang chủ doanh thu (Q-66: bỏ bảng theo lớp, sĩ số, ô Ngày xem, ô tìm tên lớp; Q-67: bỏ xuất tệp; Q-68: bỏ bộ lọc; Q-64, Q-65: bỏ cột "Quá hạn" và đường mục tiêu — [`README.md`](../../../spec/trung-tam-day-them/README.md) §8 mục J). Định nghĩa số liệu `BC-BR-01…05` vẫn còn hiệu lực ở `bao-cao/` làm nguồn cho màn mới. Mục được giữ để người đọc thấy cái đã bỏ và lý do, không là hiện trạng hay đích đến.
>
> | Trong mục này | Thực tế hiện nay |
> | --- | --- |
> | Mục menu *Báo cáo nhanh*, tuyến `/trung-tam/reports`, một màn riêng | **Bỏ.** Không còn mục menu, không còn màn riêng; số liệu nằm ở trang chủ `/trang-chu` — [43-trung-tam-trang-chu-doanh-thu.md](./43-trung-tam-trang-chu-doanh-thu.md); địa chỉ cũ `/trung-tam/reports` chuyển hướng về `/trang-chu` (người dùng chốt 2026-11-27); quyền `reports` gỡ hẳn nên không còn hàng của nó ở bảng quyền màn Vai trò (người dùng đổi Q-53 2026-11-27) |
> | Hai ô chọn kỳ (Tháng, Ngày xem) | Chỉ còn **chọn tháng** lùi, tiến từng tháng; ô Ngày xem **bỏ** (Q-66, Q-68) |
> | Dải số liệu: Học sinh đang học, thẻ *Thu tiền tháng {{month}}* (Phải thu, Đã thu, Còn nợ) | Năm thẻ riêng — Đã thu, Phải thu, Còn nợ, Học sinh đang học, Tỉ lệ đi học — có biến động so với tháng trước (Q-58) |
> | Bảng theo lớp: Lớp, Môn, Sĩ số, Tỉ lệ đi học, Có mặt / tổng lượt; ô tìm; sắp xếp | **Bỏ** (Q-66). Thay bằng biểu đồ doanh thu theo lớp (top 10) và tỉ lệ đi học theo tháng của cả trung tâm; không còn nơi xem sĩ số, tỉ lệ đi học từng lớp |
> | Nút Xuất báo cáo | **Bỏ** (Q-67); xuất danh sách nợ vẫn có ở Học phí |
> | Liên kết *Xem danh sách nợ* ở thẻ thu tiền | Còn, thành chân *Xem tất cả* của khối *Học sinh còn nợ nhiều nhất* (Q-54) |
>
> **Nguồn sống:** [43-trung-tam-trang-chu-doanh-thu.md](./43-trung-tam-trang-chu-doanh-thu.md) và [`trang-chu/business-rules.md`](../../../spec/trung-tam-day-them/trang-chu/business-rules.md).

Nguồn nghiệp vụ: [`bao-cao/business-rules.md`](../../../spec/trung-tam-day-them/bao-cao/business-rules.md) — BC-US-01, BC-BR-01…05, §4 *Quyền*. Màn **chỉ đọc**: không bảng riêng, không ghi gì (BC-BR-01). Một màn gồm hai ô chọn kỳ, một dải số liệu (học sinh đang học, thu tiền theo tháng) và một bảng theo lớp (sĩ số, tỉ lệ đi học). Mọi con số chỉ để xem, không giới hạn gì (BC-US-01).

### Sơ đồ bố cục

Khung theo ListScreen ([ListScreen.md](../Templates/ListScreen.md)) cho màn chỉ đọc, thêm hàng ngữ cảnh và dải số liệu phía trên khối danh sách (Ngoại lệ 3):

```text
- Khung ứng dụng — 00-khung-ung-dung.md
  - main — màn danh sách lấp đúng chiều cao nên main không cuộn (đường lui: main cuộn khi quá thấp)
    - trang — [coreFill]; khe giữa các khối --core-space-section-sm
      - PageHeader — tiêu đề + mô tả một dòng; KHÔNG đường dẫn, KHÔNG nút
      - hàng chọn kỳ — core-grid columns="auto" minItem="md" gap="md"; không Card
        - FormField "Tháng" — select[coreInput]; mặc định tháng hiện tại; dải 24 tháng trước đến tháng hiện tại; hint nêu phạm vi
        - FormField "Ngày xem" — DatePicker một ngày; mặc định hôm nay; hint nêu phạm vi
      - dải số liệu — core-grid columns="auto" minItem="lg" gap="md"
        - core-card (không title) — core-stat "Học sinh đang học", icon `education`, iconTone brand
        - core-card headingLevel 2, title "Thu tiền tháng {{month}}", link tới danh sách học phí, viewAllLabel "Xem danh sách nợ"
          - core-grid columns="auto" minItem="sm"
            - core-stat "Phải thu" — icon `receipt`, iconTone brand
            - core-stat "Đã thu" — icon `sys-enter-2`, iconTone accent (ô nhấn duy nhất của dải hai thẻ — lượt 2026-11-23)
            - core-stat "Còn nợ" — icon `alert`, iconTone danger
      - khối danh sách = core-data-grid fill — một khung chỉ bóng
        - Toolbar placement="attached"
          - nhóm trái: ô tìm (config.search, áp ngay khi gõ); KHÔNG nút Bộ lọc
          - nhóm phải: Xuất (config.export, CHỈ ICON `download`; ẩn khi thiếu quyền Xuất báo cáo); KHÔNG nút chính (màn chỉ đọc)
        - vùng cuộn — thẻ <table> thật; cột định danh ghim trái; không cột hành động; không rowClick
          - className "Lớp" — identifier, grow, sortable (mặc định tăng)
          - subjectName "Môn" — core-tag tông none, không icon, cùng tông với cột Môn của danh sách lớp (41-…): tông none
              trong lúc hướng tông lưu trên bản ghi tạm dừng (DESIGN.md §2 *Chọn n*, người dùng chốt 2026-11-23); cột khai
              wrap, tên dài xuống dòng trong viên; subjectName rỗng (môn đã xoá, reports.md §2) → "—", không tag
          - headcount "Sĩ số" — sortable; align end; coreNumber
          - attendanceRate "Tỉ lệ đi học" — sortable; align end; corePercent; khi chưa có buổi nào thì chữ "Chưa có dữ liệu"
          - attendanceCount "Có mặt / tổng lượt" — align end; "{{present}} / {{total}}", trống → "—"
        - emptyTemplate — EmptyState cỡ md, hai ca
        - errorTemplate — EmptyState error cỡ md, nút "Thử lại"
        - Pagination — do DataGrid ghép
```

**Phạm vi của từng con số** (nhãn luôn mang phạm vi; ListScreen.md §3, BC-BR-02…05):

| Con số | Phạm vi | Ô chọn quyết định |
| --- | --- | --- |
| Học sinh đang học | Học sinh ở trạng thái Đang học, hiện tại | Không có (không theo kỳ) |
| Phải thu · Đã thu · Còn nợ | Các khoản thuộc **tháng học phí** đã chọn (BC-BR-04) | Tháng |
| Sĩ số của lớp | Ghi danh còn hiệu lực **tại ngày xem** (BC-BR-03) | Ngày xem |
| Tỉ lệ đi học, "Có mặt / tổng lượt" | Lượt điểm danh của lớp **trong tháng đã chọn**; chỉ lượt `Có mặt` tính là đi học, vắng có phép không tính (BC-BR-05) | Tháng |

Dòng hint của hai ô chọn nói đúng bảng này bằng lời: ô Tháng "Áp cho thu tiền và tỉ lệ đi học."; ô Ngày xem "Sĩ số đếm các ghi danh còn hiệu lực vào ngày này." Các ô chọn áp **ngay** khi đổi (không nút Áp dụng): đây không phải bộ lọc của lưới mà là kỳ của báo cáo, và màn không có panel lọc nên không trộn hai kiểu áp ([ListScreen.md](../Templates/ListScreen.md) §3 điều 6).

**Thẻ thu tiền.** Liên kết "Xem danh sách nợ" là `link` của `Card` (chân "Xem tất cả", không `clickable` vì thẻ có nhiều số): đi tới [danh sách Học phí](#học-phí--danh-sách-khoản-phải-thu-trung-tamreceivables) kèm tháng đã chọn và điều kiện Trạng thái là Chưa đóng cộng Đóng một phần, nên màn đó hiện **cùng số liệu** (BC-AC-01.4); tên tham số theo card hợp đồng của danh sách. Người xem thiếu quyền Xem khoản phải thu và công nợ thì **bỏ `link`** — không vẽ liên kết dẫn tới màn họ không vào được (Card.md). Tháng chưa có khoản nào: ba số hiện 0 (BC-AC-01.7), không `empty` của thẻ.

**Accessibility — focus và thứ tự Tab.**

- Mở màn: focus vào ô tìm (luật chung của màn danh sách). Mở từ liên kết đã mang tháng hay ngày xem: focus vào vùng cuộn của lưới.
- Thứ tự Tab: ô Tháng → ô Ngày xem → liên kết "Xem danh sách nợ" (nếu có) → ô tìm → Xuất → vùng cuộn của lưới → Pagination. Hai thẻ số liệu không có điểm dừng khác.
- Đổi tháng hay ngày xem: vùng báo kết quả của lưới (`role="status"`) đọc kết quả mới; thẻ số liệu **không** `aria-live` — số đổi theo kỳ do chính người dùng vừa chọn.
- `core-stat` đọc cả nhãn lẫn giá trị; icon trang trí, không mang nghĩa thứ hai ([Card.md](../Components/Card.md) mục Accessibility).

### Câu chữ

Báo cáo không có thông báo riêng (`business-rules.md` §6); câu chữ do spec soạn, người dùng đã duyệt trước 2026-11-21.

| Phần tử | Câu hiển thị | Khoá i18n | Nguồn |
| --- | --- | --- | --- |
| Tiêu đề màn, tab trình duyệt, mục menu | Báo cáo nhanh | `trungTam.reports.title` · `menu.trung-tam-reports` | `business-rules.md` §1 |
| Mô tả dưới tiêu đề | Số liệu để nắm nhanh tình hình: học sinh đang học, thu tiền theo tháng, sĩ số và tỉ lệ đi học của từng lớp. Chỉ để xem. | `trungTam.reports.description` | BC-BR-01 |
| Nhãn hai ô chọn kỳ | Tháng · Ngày xem | `trungTam.reports.field.month` · `.asOf` | BC-BR-03 · BC-BR-04 |
| Hint hai ô chọn kỳ | Áp cho thu tiền và tỉ lệ đi học. · Sĩ số đếm các ghi danh còn hiệu lực vào ngày này. | `trungTam.reports.field.monthHint` · `.asOfHint` | BC-BR-03 · BC-BR-05 |
| Nhãn số liệu | Học sinh đang học · Phải thu · Đã thu · Còn nợ | `trungTam.reports.stat.studying` · `.receivable` · `.paid` · `.debt` | BC-BR-02 · BC-BR-04 |
| Tiêu đề thẻ thu tiền · chữ liên kết | Thu tiền tháng {{month}} · Xem danh sách nợ | `trungTam.reports.stat.monthTitle` · `.debtLink` | BC-AC-01.3 · BC-AC-01.4 |
| Ô tìm — một khoá cho placeholder và tên truy cập | Tìm theo tên lớp | `trungTam.reports.search.label` | — |
| Tiêu đề cột | Lớp · Môn · Sĩ số · Tỉ lệ đi học · Có mặt / tổng lượt | `trungTam.reports.column.className` · `.subjectName` · `.headcount` · `.attendanceRate` · `.attendanceCount` | BC-BR-03 · BC-BR-05 |
| Giá trị ô khi lớp chưa có buổi nào · ô "Có mặt / tổng lượt" | Chưa có dữ liệu · {{present}} / {{total}} | `trungTam.reports.row.noAttendance` · `.attendanceCount` | BC-AC-01.6 · BC-AC-01.5 |
| `caption` của bảng (ẩn thị giác) | Báo cáo theo lớp | `trungTam.reports.table.caption` | — |
| Tên tooltip Xuất — câu của Core, màn không khai | Câu của khoá chung | `chung.thanhCongCu.xuat` | — |
| Rỗng — chưa có lớp nào: tiêu đề · mô tả | Chưa có lớp học. · Báo cáo theo lớp sẽ hiện khi trung tâm đã mở lớp. | `trungTam.reports.empty.title` · `.description` | CH-TB-09 |
| Rỗng — không có kết quả: tiêu đề · mô tả · nút | Không có lớp phù hợp. · Đổi từ khoá để xem lại danh sách. · Xoá tìm kiếm | `trungTam.reports.noResults.title` · `.description` · `.clear` | CH-TB-10 |
| Khối lỗi tải bảng — tiêu đề (nút là `chung.thuLai`) | Không tải được báo cáo theo lớp | `trungTam.reports.error.loadFailed` | — |
| Chữ của thẻ số liệu khi tải hỏng, khi đang tải | Câu của khoá chung | `chung.card.loi` · `chung.dangTai` | — |

### Trạng thái

Như K5 của [40-trung-tam-danh-muc-goc.md](./40-trung-tam-danh-muc-goc.md) cho bảng; riêng thẻ số liệu và bảng, hai nơi tải tách nhau:

- **mặc định:** tháng hiện tại, ngày xem là hôm nay; thẻ số liệu hiện số; bảng hiện tối đa 20 lớp.
- **đang tải:** thẻ ở `state="loading"` của `Card` (đầu thẻ giữ, thanh giữ chỗ chỉ hiện khi tải quá khoảng trễ LW14); bảng như K5 (lần đầu thân trống cùng chiều cao vùng cuộn, các lần sau giữ dòng cũ mờ). Đổi tháng hay ngày xem coi là tải lại: thẻ và bảng **giữ số cũ** tới khi số mới về, không nháy giữ chỗ.
- **rỗng:**
  - *chưa có lớp nào* (`CH-TB-09`): `EmptyState` `first-use` không nút — báo cáo không tạo lớp.
  - *tìm không ra* (`CH-TB-10`): `EmptyState` `no-results`, nút `secondary` đưa ô tìm về trống.
  - Thẻ số liệu **không có ca rỗng**: tháng chưa có khoản hiện 0 · 0 · 0 (BC-AC-01.7); học sinh đang học là 0 thì hiện 0.
  - Ô "Tỉ lệ đi học" của lớp chưa có buổi hiện chữ "Chưa có dữ liệu", **không** hiện 0% và không lỗi chia cho 0 (BC-AC-01.6).
- **lỗi:** bảng: `errorTemplate` như K5. Thẻ số liệu: `state="error"` của `Card` với nút "Thử lại" trong khe `[coreCardStateAction]` — hai nơi thử lại độc lập; lỗi một nơi không xoá số của nơi kia.
- **kiểm tra dữ liệu:** hai ô chọn kỳ không có trạng thái lỗi: `select` chỉ có giá trị hợp lệ; ô Ngày xem xoá trống thì quay về hôm nay.
- **403:** thiếu quyền Xem báo cáo thì mục menu ẩn và tuyến bị chặn (BC-AC-01.8, `CH-AC-01.1`); đường chung.

**Mã lỗi → chỗ hiện.** Màn chỉ đọc, không lệnh ghi, không mã riêng: 403, 429 theo đường chung của interceptor; lỗi tải thẻ số liệu và bảng như trên.

### Responsive

Toolbar và Pagination theo mục K6 của [40-trung-tam-danh-muc-goc.md](./40-trung-tam-danh-muc-goc.md). Riêng màn này:

| Khung nhìn | Hành vi |
| --- | --- |
| 1440 | Hàng chọn kỳ một hàng hai ô; dải số liệu hai thẻ cạnh nhau; năm cột vừa khung, cột Lớp lấp phần dư |
| 1024 | Dưới `$bp-nav` dải điều hướng thu hẹp. Hai thẻ số liệu còn một cột nếu vùng nội dung không đủ hai lần `--core-layout-item-min-lg`. Xuất gộp vào menu "…". Cột vượt khung thì cuộn ngang trong vùng lưới |
| 749 | Dưới `$bp-md`. Hàng chọn kỳ về một cột; ba số của thẻ thu tiền xuống thành một cột. Cột Lớp ghim trái; các cột còn lại cuộn ngang |
| 390 | Dải điều hướng thành ngăn kéo. Pagination bỏ ô cỡ trang. Cuộn ngang trong vùng lưới |

🛑 **"Ẩn" đi đâu:** không cột nào bị ẩn vì hẹp — màn nhỏ cuộn ngang trong vùng lưới. Màn thấp hơn tổng các khối thì `main` cuộn, vùng cuộn của lưới giữ sàn (đường lui duy nhất, [ListScreen.md](../Templates/ListScreen.md) §4) — màn này có nhiều khối hơn màn danh sách thường nên ca đó gặp ở khung 1024×768 trở xuống.

### Icon

Dùng bảng [Icons.md](../Icons.md) §5: `education` (số học sinh đang học), `receipt`, `sys-enter-2`, `alert` (ba số thu tiền), `slim-arrow-right` (liên kết "Xem danh sách nợ" của `Card`), `download` (Xuất), `search`, `calendar` (ô Ngày xem), `refresh` (Thử lại), `overflow` (menu "…" của Toolbar khi hẹp). Menu: `bar-chart`. Không icon riêng của màn.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Hợp đồng — đã có card** [`../../contracts/du-an/reports.md`](../../contracts/du-an/reports.md): §1 đầu đọc số liệu (`studyingStudents`; `receivableAmount`, `receivablePaid`, `receivableRemaining` của một tháng) và §2 danh sách theo lớp (`className`, `subjectName`, `headcount` tại `asOf`, `presentCount`, `attendanceTotal`, `attendanceRate` theo `month`; sắp xếp theo `className`, `headcount`, `attendanceRate`; `searchText` chỉ khớp tên lớp); Xuất báo cáo §3 (FE không gửi `columns`, tệp theo thứ tự mặc định của máy chủ: hai cột đầu `Tháng` và `Ngày xem` ghi kỳ của báo cáo, rồi các cột của bảng theo lớp, [`../../contracts/exports.md`](../../contracts/exports.md) §1, [`../../contracts/du-an/reports.md`](../../contracts/du-an/reports.md) §3). Bảng hiện **mọi lớp** chưa xoá của trung tâm, kể cả lớp đã kết thúc (sĩ số 0 khi không còn ghi danh hiệu lực), khớp card §2.
2. **Báo cáo có sẵn bộ lọc theo lớp hay không** là ngoài nghiệp vụ (BC-US-01 không nêu); ô tìm theo tên lớp là đường duy nhất để thu hẹp bảng.
3. **Nhãn môn — đã chốt (người dùng 2026-11-23).** Cùng hai câu với mục 4 *Cần chốt* của danh sách lớp ở [41-trung-tam-lop-hoc-ghi-danh.md](./41-trung-tam-lop-hoc-ghi-danh.md): tông `none` trong lúc hướng *tông lưu trên bản ghi* tạm dừng ([`../DESIGN.md`](../DESIGN.md) §2, đoạn *Chọn `n`* — khi hướng mở lại, card [`../../contracts/du-an/reports.md`](../../contracts/du-an/reports.md) §2 hôm nay chỉ trả `subjectName` nên cần thêm trường ở đó); tên môn dài xuống dòng, cột khai `wrap` ([Tag.md](../Components/Tag.md) *Cần chốt* 8). Hai ô "Đã thu" `accent` không chờ gì.

---

## Chỗ đã chừa cho thanh toán ngân hàng

`HP-US-05` 📐 làm sau, nên **không màn nào** của tệp này mô tả việc nhận thanh toán tự động, danh sách giao dịch chưa khớp hay đối soát sao kê (Q-27 chưa chốt). Bản đầu chỉ chừa những chỗ sau, đều là thứ dữ liệu của bản đầu đã có (`HP-BR-10`, `HP-BR-11`):

| Chỗ | Chừa thế nào |
| --- | --- |
| Mã tham chiếu | Cột "Mã tham chiếu" ở danh sách và dòng ở trang chi tiết — chọn được để chép, dùng làm nội dung chuyển khoản khi ngân hàng nối vào. Ô tìm của danh sách khớp mã này |
| Nguồn giao dịch | Nhãn "Chuyển khoản ngân hàng" đã có (ghi tay đối chiếu sao kê, H2). Giao dịch ghi tay cùng nguồn không mang mã giao dịch ngoài |
| Mã giao dịch ngoài | Dòng "Mã giao dịch ngoài" trong thân mục `Timeline` ở trang chi tiết — chỉ vẽ khi giao dịch có mã; bản đầu không giao dịch nào có |
| Huỷ giao dịch | Nút "Huỷ giao dịch" **không vẽ** trên giao dịch mang mã giao dịch ngoài (HP-BR-09) |
| Thu thừa, chuyển thiếu | Không có màn. Chuyển thiếu thì khoản hiện `Đóng một phần`, đã được trạng thái hiện tại thể hiện; chuyển thừa chờ Q-27 |

Đầu API công khai nhận thông báo ngân hàng thuộc `architect` (Q-28); màn không phụ thuộc vào nó.

## Cần chốt chung — cả ba màn

Không còn câu nào chờ người dùng ở lượt 2026-11-21 (lựa chọn giao diện đã duyệt trước ngày đó). Lượt 2026-11-23 thêm một câu chờ: nhãn môn của Báo cáo nhanh (mục 3 *Cần chốt* của màn đó) — màn đã bỏ 2026-11-27, câu hỏi về tô màu môn chuyển sang [43-trung-tam-trang-chu-doanh-thu.md](./43-trung-tam-trang-chu-doanh-thu.md) *Cần chốt* 2. Còn các việc giao đi:

1. **Hợp đồng BE của cả ba menu — `backend-expert`.** Card endpoint, mã lỗi, `messageParams`, nguồn ô chọn lớp và học sinh, endpoint Xuất; mã menu `menu.trung-tam-attendance`, `menu.trung-tam-receivables` (`menu.trung-tam-reports` đã bỏ 2026-11-27) và nhãn hàng trong bảng quyền ở script seed. Chi tiết từng màn ở mục *Cần chốt* của màn đó.
2. **Mở rộng component — `design-expert`, lượt sửa spec component sau (không làm ở lượt này):** (a) ô nhập số có phân cách hàng nghìn của `FormField`; (b) kiểu tháng `MM/yyyy` của `Format`. Hai chỗ có đường vòng nên không chặn dựng màn; người dựng không tự thêm vào component Core.
3. **Dựng — `frontend-expert`.** Dựng theo tệp này sau khi `backend-expert` có card hợp đồng. Màn dùng `Combobox` cho ô chọn lớp và học sinh; `ValueHelp` không cần vì ba màn không chọn từ danh mục nhiều thuộc tính.
4. **Kiểm — `test-engineer`.** Ca cần kiểm: ba chế độ của ô Điểm danh theo quyền và trạng thái buổi, giữ thay đổi qua trang, 409 tải lại buổi; dải tổng của Học phí đúng với toàn bộ khoản khớp bộ lọc chứ không chỉ trang; sáu hộp thoại, đặc biệt H1 chế độ kết quả và H5 chân [Đóng]/[Huỷ giao dịch]; trạng thái rỗng "Không có khoản nợ" khác câu rỗng chung; Báo cáo "Chưa có dữ liệu" khác 0%.

## Ngoại lệ so với khuôn danh sách của Core

Mỗi hàng là một chỗ màn khác [ListScreen.md](../Templates/ListScreen.md); không thêm component, không đổi thứ tự sáu vùng của khối danh sách.

| # | Màn | Khuôn Core | Màn này | Vì sao |
| --- | --- | --- | --- | --- |
| 1 | Điểm danh | Giữa `PageHeader` và khối danh sách chỉ có `Alert` tuỳ chọn; nút chính của Toolbar là "Thêm"; mở màn focus vào ô tìm | Hàng chọn buổi (Lớp, Ngày) ở đó; nút chính là "Lưu điểm danh"; mở màn chưa chọn lớp thì focus vào ô Lớp | Danh sách không có nghĩa khi chưa chọn lớp và ngày nên hai ô chọn là điều kiện bắt buộc, không phải bộ lọc tuỳ chọn — để trong panel Bộ lọc thì thêm một lần bấm cho việc người dùng làm mỗi buổi. Nút "Lưu" ở Toolbar để thân lưới cuộn mà nút vẫn thấy. Ô tìm vô hiệu khi chưa chọn lớp nên không nhận focus |
| 2 | Học phí | Dải tổng (vùng 5) nằm trong khối danh sách, trước Pagination | Dải `core-stat` nằm ngoài, phía trên khối danh sách | `DataGrid` chưa có khe cho dải tổng ([DataGrid.md](../Components/DataGrid.md) mục *API*). Đặt ngoài giữ đúng luật "không chèn vùng nào giữa Toolbar và lưới". Tổng vẫn do máy chủ tính và mang nhãn phạm vi |
| 3 | ~~Báo cáo~~ — **đã bỏ 2026-11-27** | Màn chỉ đọc không `primary`; giữa `PageHeader` và khối danh sách chỉ có `Alert` | Hàng chọn kỳ và dải số liệu ở đó; Toolbar không `primary` (đúng khuôn chỉ đọc) | Hai ô kỳ quyết con số của cả thẻ lẫn bảng; thẻ số liệu là thứ báo cáo tồn tại để cho xem |

## Phân quyền theo nút — cả ba màn

Thiếu quyền thì **không vẽ** phần tử, không vẽ nút mờ ([ListScreen.md](../Templates/ListScreen.md) §2, `CH-BR-04`); vô hiệu chỉ theo trạng thái dữ liệu và kèm lý do. Hành động gọi đúng tên ở mục *Quyền* của từng tệp menu; khoá không chép sang đây.

| Phần tử | Hành động (mục *Quyền* của tệp menu) |
| --- | --- |
| **Điểm danh** — mục menu, tuyến, danh sách | Xem buổi, điểm danh đã lưu |
| Ô Điểm danh dạng `Segmented`, nút "Lưu điểm danh" khi buổi chưa có | Điểm danh buổi mới (Thêm) |
| Ô Điểm danh dạng `Segmented`, nút "Lưu điểm danh" khi buổi đã có | Sửa điểm danh đã lưu |
| **Học phí** — mục menu, tuyến danh sách và chi tiết, dải tổng | Xem khoản phải thu và công nợ |
| Nút "Tạo phiếu thu tháng" (Toolbar, trạng thái rỗng lần đầu) | Tạo phiếu thu tháng (Thêm) |
| Mục "Sửa số phải thu" (menu của hàng và của trang) | Sửa số phải thu, lý do |
| Mục "Xoá khoản" (menu của hàng và của trang) | Xoá khoản chưa có giao dịch |
| Nút "Đánh dấu đã thanh toán" (menu của hàng, nút trang chi tiết) | Đánh dấu đã thanh toán |
| Nút Xuất | Xuất danh sách nợ |
| Thẻ "Giao dịch thu" ở trang chi tiết | Xem giao dịch thu |
| Nút "Ghi nhận thu tiền" (hàng, trang chi tiết) | Ghi nhận thu tiền (Thêm) |
| Nút "Huỷ giao dịch" (mục `Timeline`) | Huỷ giao dịch thu |
| 🗄️ ~~**Báo cáo** — mục menu, tuyến~~ (đã bỏ 2026-11-27) | ~~Xem báo cáo~~ |
| 🗄️ ~~Nút Xuất~~ (đã bỏ 2026-11-27) | ~~Xuất báo cáo~~ |
| 🗄️ ~~Liên kết "Xem danh sách nợ" của thẻ thu tiền~~ (đã bỏ 2026-11-27 — nay là "Xem tất cả" của khối nợ ở trang chủ, [43-…](./43-trung-tam-trang-chu-doanh-thu.md)) | Xem khoản phải thu và công nợ — của menu Học phí, không phải của Báo cáo |

Ngoài quyền, vô hiệu chỉ theo trạng thái dữ liệu: "Lưu điểm danh" khi buổi đã lưu chưa có thay đổi, hay đang lưu; Xuất khi 0 dòng; "Ghi nhận thu tiền", "Đánh dấu đã thanh toán" khi khoản đã đóng đủ; "Xoá khoản" khi khoản đã có giao dịch; nút xác nhận của mỗi hộp khi đang gửi.

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: ba màn là màn Module do dự án sở hữu, không là màn Core, nên không có seam `CORE_SCREEN_EXT`.
