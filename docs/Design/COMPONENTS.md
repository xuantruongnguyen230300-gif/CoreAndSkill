---
kind: luat
scope: core
verified: chua-doi-chieu
---

# COMPONENTS.md — mục lục component Core và bảng thay thế

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Component theo nguyên tắc của Apple HIG, trang Components, dịch sang web — mỗi spec nêu trang HIG của nó ở dòng *Mốc nguồn* ([ADR-0153](../adr/0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md)); CoreAndSkill tự dựng trên token CSS ba tầng và Angular CDK, không thư viện UI nào ([ADR-0143](../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) phần hiện thực, [ADR-0144](../adr/0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) quyết định 8); luật web giữ trên HIG và bảng dịch ở [`DESIGN.md`](./DESIGN.md) §1, thứ bậc nguồn ở [`CLAUDE.md`](./CLAUDE.md) §5. **Mục lục không giữ trạng thái của từng component** — trạng thái đọc ở nhãn cấp tệp đầu mỗi spec; cách đọc và tiêu chí PASS ở §3.

| Có thật hôm nay | Sẽ thành |
| --- | --- |
| Mỗi spec sống dưới `Components/` mang một nhãn cấp tệp `📐` hoặc `🚧`. Spec mang `🚧` kèm ngay trong nó một bảng khai phần đã có và phần còn nợ | Spec nào đã mở source ra so trọn vẹn thì mang `✅ ĐÃ ĐỐI CHIẾU` kèm ngày, theo [`CLAUDE.md`](./CLAUDE.md) §2 |
| Cổng [`../../.claude/check-docs.sh`](../../.claude/check-docs.sh) §27 canh **một** chiều: spec mang `📐` mà đã có tệp component cùng tên dạng kebab dưới `src/FE/src/app/` thì cổng đỏ (luật D42, [`../RULES-DOCS.md`](../RULES-DOCS.md)) | Chiều còn lại — spec mang `🚧` mà chưa có component thật — chưa có cổng canh. Quan hệ thư mục `shared/components/` ↔ spec sống ↔ hàng §3.2 do mục §28 của cùng tệp canh (luật F80, [`../RULES-FE.md`](../RULES-FE.md)) |
| Mã dưới `src/FE/src/app/shared/components/` còn mang dòng đầu `TỆP SINH — KHÔNG SỬA TAY`, ví dụ `src/FE/src/app/shared/components/button/public-api.ts`, chuỗi `TỆP SINH — KHÔNG SỬA TAY` | Mã của CoreAndSkill, chịu mọi luật như mã viết tay; hạ cờ theo thứ tự ADR-0143 quyết định 9, hình thức viết lại từng component ở W4. Đọc 2026-11-13 |
| Spec sống chưa tới lượt viết lại còn mang dòng và bảng ngoại lệ của nguồn cũ — lệnh liệt kê ở [`CLAUDE.md`](./CLAUDE.md) §6 | Dòng *Mốc nguồn* và bảng *Ngoại lệ so với nguồn hình thức* theo khuôn ở [`CLAUDE.md`](./CLAUDE.md) §6, mỗi spec ở lượt W2 của nó |
| Dòng *Mốc nguồn* của spec sống còn trỏ bản xem trước, chưa trỏ trang HIG — lệnh hai của mục *Khuôn dòng mốc nguồn* ở [`CLAUDE.md`](./CLAUDE.md) §6 in từng tệp (đọc 2026-11-16) | Dòng trỏ trang HIG kèm ngày đọc, bảng ngoại lệ xét lại theo trang đó — từng spec ở lượt của nó ([ADR-0153](../adr/0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md) quyết định 11, 12) |
| `DataGrid`, `Toolbar`, `Pagination` đã chốt ([ADR-0145](../adr/0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md), [ADR-0149](../adr/0149-dot-nay-chi-component-dung-chung-datagrid-moi-chua-go-table-data-table-be-hang-loat-va-xuat-theo-id-tam-hoan-bo-cuc-prototype-da-duyet.md)) có hàng ở §3.2 và spec sống dưới `Components/` mang `📐` — chưa có mã | Spec mang `✅ ĐÃ ĐỐI CHIẾU` kèm ngày khi có người mở source ra so, theo [`CLAUDE.md`](./CLAUDE.md) §2 |

> **File này là cổng.** Một screen spec chỉ được ghép những component có tên trong bảng §3.2. Thêm một file vào `Components/` mà không thêm dòng ở đó thì component đó **chưa tồn tại** với phần còn lại của khu Design.
>
> Giá trị token nhắc tới ở các spec sống ở [`DESIGN.md`](./DESIGN.md). File này không lặp lại một mã màu nào.

## Mốc nguồn — trang HIG, bảng token, spec, và bản xem trước đã duyệt

Hình thức của component có hai nguồn trong repo, một nguồn nguyên tắc ngoài repo và một đầu vào một lần ngoài repo. Thứ bậc đầy đủ ở [`CLAUDE.md`](./CLAUDE.md) §5; mục này chỉ nói đọc từng thứ ở đâu.

| Khoản | Đọc ở đâu |
| --- | --- |
| Nguyên tắc hình thức và tương tác | Apple HIG, trang Components — phần chung và mục macOS, theo ngày đọc. Bản dịch sang web, luật web giữ trên HIG: [`DESIGN.md`](./DESIGN.md) §1. Diễn lại, không chép nguyên văn hay ảnh; không tài sản Apple ([`CLAUDE.md`](./CLAUDE.md) §1) |
| Giá trị token nguyên thuỷ và ngữ nghĩa | Bảng máy đọc trong [`DESIGN.md`](./DESIGN.md) — chỗ duy nhất giữ giá trị (ADR-0144 quyết định 1); HIG không cấp số nào vào bảng. CSS token do bộ sinh phát ra từ bảng đó; cổng *CSS sinh khớp bảng* canh hai bên (ADR-0144 quyết định 3): section `F78` của `scripts/fe-gate.sh`, luật F78 ở [`../RULES-FE.md`](../RULES-FE.md) |
| Hình thức, hành vi, trạng thái của từng component | Spec dưới `Components/`. Dòng *Mốc nguồn* của spec nói component theo trang HIG nào, đọc ngày nào, giá trị lấy từ đâu — khuôn ở [`CLAUDE.md`](./CLAUDE.md) §6 |
| Bản xem trước đã duyệt bằng mắt ngày 2026-11-13 | Không lưu trong git. **Đầu vào một lần**: giá trị đã vào bảng token ở `DESIGN.md` (W1), hình dạng vào spec (W2); từ đó `docs/Design/` thắng khi hai bên khác (ADR-0143 quyết định 2, [ADR-0149](../adr/0149-dot-nay-chi-component-dung-chung-datagrid-moi-chua-go-table-data-table-be-hang-loat-va-xuat-theo-id-tam-hoan-bo-cuc-prototype-da-duyet.md) quyết định 6) |

Hai điều không đổi khi mốc đổi:

- Bản xem trước không là nguồn thứ hai và không có đường dẫn nào trong `docs/` trỏ tới nó. Mã dưới `src/FE` không trỏ vào thư mục nào ngoài repo (luật F69, [`../RULES-FE.md`](../RULES-FE.md)); dòng *Mốc nguồn* của spec là chữ, không là liên kết.
- Đổi nguồn hình thức, hay đưa một thư viện UI vào, là quyết định mới của người dùng kèm ADR ([`../wiki-core/fe/05-component-library.md`](../wiki-core/fe/05-component-library.md) §2).

---

## 1. Luật mà mục lục này ép

### Một component, một định nghĩa

Không màn hình nào, không trang nào, không stylesheet cục bộ nào được khai lại một cái nút, một ô nhập, một badge, một khung bảng hay một chân dialog. Màn hình **ghép** những thứ dưới đây.

Đây không phải luật thẩm mỹ, nó là luật khối lượng việc: mỗi dòng trong bảng §3 ánh xạ sang **đúng một thứ phải dựng**. Hai định nghĩa nút bấm nghĩa là hai chỗ phải sửa mỗi lần đổi token, và một trong hai sẽ bị quên.

### Mở rộng thay vì đẻ mới

Cần một biến thể chưa có → thêm dòng vào spec đang có **và** vào lớp dùng chung. Không tạo một class song song.

Ở dự án tiền nhiệm, một class từng gánh **hai** component khác hẳn nhau — nút chữ ở màn này, nút chỉ icon ở màn kia — và phải tách ra sau khi đã lan khắp nơi. Cùng lúc đó có hai primitive chip cùng cỡ nhưng khác bo góc, khác đệm, khác hệ màu. Cả hai đều bắt đầu từ một lần "thêm nhanh một class cho riêng màn này".

### Chỉ component Core

`Components/` **không chứa component nghiệp vụ**. Phép thử một dòng ở [`CLAUDE.md`](./CLAUDE.md) §1: xoá phần nghiệp vụ khỏi spec mà spec vẫn còn nghĩa thì nó là Core.

Component nghiệp vụ sống ở tầng `modules/` của dự án dùng Core và được mô tả trong screen spec của dự án đó, không ở đây.

---

## 2. Nguyên tắc chung cho mọi component

### 2.1 Trạng thái bắt buộc

Mỗi spec phải khai **đủ tám** trạng thái. Cái nào không áp dụng thì viết `không áp dụng` **kèm lý do** — không bỏ trống dòng.

| Trạng thái | Ý nghĩa | Bẫy hay gặp |
| --- | --- | --- |
| `default` | Trạng thái nghỉ | — |
| `hover` | Con trỏ ở trên | Chỉ dùng cho thiết bị có chuột — bọc trong `@media (hover: hover)`, nếu không màn cảm ứng sẽ dính trạng thái hover sau khi chạm |
| `focus-visible` | Nhận focus bàn phím | Dùng `:focus-visible`, **không** dùng `:focus`. `:focus` làm chuột bấm cũng hiện vòng, và người ta sẽ "sửa" bằng `outline: none`. Hình vòng focus của từng loại control theo [`DESIGN.md`](./DESIGN.md) |
| `active` | Đang bị nhấn | Phải phân biệt được với `hover`, nếu không nút không có phản hồi khi bấm |
| `disabled` | Không dùng được | Cả control mờ `--core-opacity-disabled` ([`DESIGN.md`](./DESIGN.md) §2.5). Độ mờ **không đủ** — phải có `disabled` hoặc `aria-disabled` để trình đọc màn hình biết |
| `loading` | Đang chờ kết quả | Phải khoá luôn thao tác, nếu không người dùng bấm hai lần. Phải có `aria-busy` |
| `error` | Dữ liệu hoặc thao tác sai | Viền đỏ **không đủ** — bắt buộc kèm chữ. Xem [`DESIGN.md`](./DESIGN.md) §2.7 |
| `empty` | Không có gì để hiển thị | Trống là một trạng thái phải thiết kế, không phải chỗ để trống |

> 📖 Vì sao bỏ trống một dòng trạng thái là lỗi nặng hơn viết sai nó: đọc [`CLAUDE.md`](./CLAUDE.md) §6.

### 2.2 Kích thước

Một mật độ gọn (ADR-0143 quyết định 5, TK-D5). Hai cỡ control; component nào có nhiều cỡ thì **phải dùng đúng hai cỡ này**, không đẻ cỡ thứ ba.

| Cỡ | Token chiều cao | Dùng khi |
| --- | --- | --- |
| `sm` | `--core-size-control-sm` | Control trong ô bảng, chỗ mật độ cao |
| `md` | `--core-size-control-md` | **Mặc định** — nút, ô nhập |

> 📖 Giá trị hai token: đọc bảng token của [`DESIGN.md`](./DESIGN.md). File này không giữ bản sao — một con số chép ra đây sẽ không được sửa cùng lúc với bản gốc ([`../../.claude/CLAUDE.md`](../../.claude/CLAUDE.md) §5).

Vùng bấm nhỏ nhất là **24×24px** (WCAG 2.2 SC 2.5.8 — ngưỡng của chuẩn ngoài, không phải token). Cỡ nào thấp hơn ngưỡng đó, và mọi component chỉ có icon phải nới vùng bấm bằng `padding` chứ không bằng `margin` — `margin` không nhận sự kiện chuột.

### 2.3 Biến thể

Đặt tên biến thể theo **vai**, không theo hình thức: `primary` / `secondary` / `ghost` / `danger`, không phải `blue` / `grey` / `red`.

Số biến thể của một component **phải nhỏ**. Nếu một component có hơn năm biến thể, gần như chắc chắn nó đang gánh hai vai và cần tách.

### 2.4 Chống lồng nhau vô hạn

Một component chỉ được lồng component **cùng cấp hoặc thấp hơn** trong danh sách sau. Ràng buộc này ngăn `Dialog` nằm trong `Card` nằm trong `Dialog`:

```text
Tầng 0 — hạt: Icon · Tag · Avatar · Skeleton · BusyIndicator · Checkbox · RadioGroup · Switch · Progress
Tầng 1 — control: Button · Search · DatePicker · Calendar · Segmented
Tầng 2 — cụm: FormField · Card · Table · EmptyState · Alert · Tabs · Combobox · Timeline
                Descriptions · Filter (hàng chip) · CheckMatrix
Tầng 3 — vùng: PageHeader · AuthCard · ActionBar · ValueHelp · ViewManager
                Filter (nút và panel)
Tầng 4 — khung: AppShell · Footer · ObjectPage
Tầng 5 — nổi: Dialog · Toast · Menu · Tooltip · Popover
```

`Calendar`, `Filter`, `ValueHelp`, `ViewManager`, `ObjectPage`, `ImportDialog` ghi tầng của chúng ở mục *Tầng lồng nhau* của spec; tầng của `Switch`, `Popover`, `ActionBar`, `Descriptions` do mục này quyết vì spec của chúng chưa ghi. `Layout` và `Format` không có tầng: `Layout` là bố cục chứa được mọi tầng, `Format` không có giao diện.

**Tầng 5 là ngoại lệ của chính luật này, và ngoại lệ có lý do.** Component nổi được dựng trong một cổng (portal) ở gốc tài liệu, không nằm trong cây DOM của thứ đã gọi nó. Vì vậy một `Button` ở tầng 1 được phép **mở** một `Menu` ở tầng 5 mà không vi phạm gì — nó không lồng `Menu` vào trong mình, nó chỉ yêu cầu dựng một lớp nổi.

Luật chống lồng nhau vẫn giữ nguyên hiệu lực ở chỗ nó sinh ra để canh: **một lớp nổi không được mở một lớp nổi cùng loại**. Không `Dialog` trong `Dialog` — ba ca được phép ở [`Components/Dialog.md`](./Components/Dialog.md) mục *Khi nào dùng*. Cần đi sâu thêm một cấp thì đó là một màn riêng. Core không có ngăn kéo: form ngắn vào hộp thoại, form dài thành trang riêng (ADR-0141 quyết định 40 vế Q2, giữ theo ADR-0143 quyết định 13); spec `Drawer` đã rút theo §8.

---

## 3. Mục lục

Hai bảng, hai việc khác nhau. §3.1 ghi mã hôm nay bị component nào thay — cột *Thay cho* mà luật F67 đọc. §3.2 là mục lục component — cổng của screen spec. Một component rời §3.2 khi nó rút theo §8.

### 3.1 Bảng thay thế — định nghĩa gốc

Mỗi hàng là một lượt thay theo [ADR-0131](../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 10 (luật F67). Cột *Thay cho*: mã hôm nay bị thay — thư mục hay chuỗi tìm được trong `src/FE`; sau dấu `;` là spec cũ cùng vai. Cột *Gỡ khi*: điều kiện để mã cũ ra.

| Thay bởi | Thay cho | Gỡ khi |
| --- | --- | --- |
| `DataGrid` | Thư mục `shared/components/table/` (`src/FE/src/app/shared/components/table/src/table.ts`, chuỗi `selector: 'table[coreTable]'`); spec `Table`, mang dòng *bị thay bởi `DataGrid`* | Chưa gỡ — lệnh B của [ADR-0152](../adr/0152-mo-luot-chuyen-man-ba-danh-sach-sang-datagrid-phan-trang-so-toolbar-chi-hanh-dong-co-be-go-data-table-roi-table-cuoi-luot.md) quyết định 9, chờ *Câu hỏi mở* 1. Lớp `data-table` đã gỡ khi lệnh A trống (2026-11-16, quyết định 8); spec `DataTable` đã rút |
| `Pagination` | Cơ chế tải thêm — `src/FE/src/app/core/list/list-state.store.ts`, chuỗi `loadMore(): void {` | Lượt chuyển màn sang `DataGrid` (ADR-0149 quyết định 4) |

Bảng ô đánh dấu của bảng quyền màn hình × thao tác là component `CheckMatrix` ở §3.2 ([ADR-0159](../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 1, 2) — không phải hàng của bảng thay thế: màn ma trận phân quyền dùng thẻ `<table>` gốc cùng lớp kiểu dáng ở CSS toàn cục đã bỏ cùng màn đó, nên không còn mã cùng vai để thay.

### 3.2 Component đang có spec

| Component | Là gì | Spec | Nền |
| --- | --- | --- | --- |
| `Button` | Nút bấm bốn vai, hai cỡ — có nhãn chữ hoặc chỉ một icon kèm nhãn cho trình đọc màn hình, dạng liên kết, dạng bật/tắt | [Components/Button.md](./Components/Button.md) | tự dựng |
| `FormField` | Một ô nhập native cùng nhãn, dấu bắt buộc, thông điệp trạng thái, hướng dẫn và bộ đếm; nơi nối `id` và `aria-*` giữa chúng | [Components/FormField.md](./Components/FormField.md) | tự dựng |
| `Search` | Ô tìm nhanh trong một danh sách: kính lúp, nút xoá, `Esc` xoá nội dung, không lưu giá trị vào form | [Components/Search.md](./Components/Search.md) | tự dựng |
| `DatePicker` | Ô chọn một ngày hoặc một khoảng ngày, lịch thả xuống, luôn `dd/mm/yyyy` | [Components/DatePicker.md](./Components/DatePicker.md) | tự dựng |
| `Calendar` | Lưới tháng để chọn một ngày hoặc một khoảng ngày, thấy ngày hôm nay, ngày nghỉ, ngày lễ — dựng sẵn cho `DatePicker`, đặt thẳng trên trang khi chọn ngày là việc chính | [Components/Calendar.md](./Components/Calendar.md) | tự dựng |
| `Checkbox` | Ô đánh dấu bật/tắt một lựa chọn, hoặc chọn nhiều mục trong một nhóm ngắn, có trạng thái hỗn hợp ở ô cha | [Components/Checkbox.md](./Components/Checkbox.md) | tự dựng |
| `CheckMatrix` | Bảng ô đánh dấu hàng × cột đã tải đủ một lần: hàng gom nhóm, cột chung cộng ô riêng từng hàng, ô vắng hiện "—", cột bắt buộc tự bật theo — dùng cho bảng quyền màn hình × thao tác của vai trò; lưu cả bảng một lần, không phân trang | [Components/CheckMatrix.md](./Components/CheckMatrix.md) | tự dựng |
| `RadioGroup` | Chọn đúng một trong vài phương án loại trừ nhau, thấy hết các phương án cùng lúc | [Components/RadioGroup.md](./Components/RadioGroup.md) | tự dựng |
| `Switch` | Công tắc bật/tắt một thiết lập, có hiệu lực tức thì, không chờ Lưu | [Components/Switch.md](./Components/Switch.md) | tự dựng |
| `Combobox` | Chọn một hoặc nhiều mục từ danh sách vài chục đến vài trăm mục bằng cách gõ, có dấu hay không dấu; giá trị lưu là khoá | [Components/Combobox.md](./Components/Combobox.md) | tự dựng |
| `ValueHelp` | Chọn từ một danh mục lớn có nhiều thuộc tính: tìm theo mọi cột, thấy đủ thuộc tính để phân biệt hai mục trùng tên — nội dung của một hộp thoại hay ngăn kéo | [Components/ValueHelp.md](./Components/ValueHelp.md) | tự dựng |
| `Segmented` | Chuyển nhanh giữa hai đến năm chế độ loại trừ nhau của cùng một khối nội dung | [Components/Segmented.md](./Components/Segmented.md) | tự dựng |
| `Card` | Bề mặt có ranh giới gom một khối nội dung, kèm tiêu đề và hành động riêng; trên trang tổng quan còn là lối vào một danh sách đã lọc sẵn | [Components/Card.md](./Components/Card.md) | tự dựng |
| `Tag` | Nhãn chữ ngắn nói trạng thái hay phân loại (`core-tag`), và badge đếm số mục chờ (`core-badge`) | [Components/Tag.md](./Components/Tag.md) | tự dựng |
| `Avatar` | Ảnh đại diện, rơi về chữ cái đầu khi không có ảnh | [Components/Avatar.md](./Components/Avatar.md) | tự dựng |
| `Icon` | Một hình vẽ SVG từ bộ Lucide của Core, khoá bằng tên ổn định (ADR-0144 quyết định 6); trang trí mặc định, mang nghĩa khi có `label` | [Components/Icon.md](./Components/Icon.md) | tự dựng |
| `Table` | Bảng dữ liệu để đọc, so sánh, sắp xếp, chọn hàng, cột định danh cố định, hành động trên hàng — bị `DataGrid` thay, chưa gỡ (§3.1) | [Components/Table.md](./Components/Table.md) | tự dựng |
| `DataGrid` | Lưới dữ liệu phía máy chủ duy nhất: phân trang số, sắp xếp một cột, chọn theo khoá dòng giữ qua trang, ghép `Toolbar` và `Pagination`, bố cục không dời khi đổi trạng thái | [Components/DataGrid.md](./Components/DataGrid.md) | tự dựng |
| `Toolbar` | Thanh công cụ của lưới nhận cấu hình khai báo trung tính nghiệp vụ: tìm, lọc, chế độ xem, cài đặt cột, hành động chính, Nhập, Xuất, hành động hàng loạt | [Components/Toolbar.md](./Components/Toolbar.md) | tự dựng |
| `Pagination` | Thanh phân trang số: trước, sau, số trang rút gọn, chọn cỡ trang trong `20`, `50`, `100`, dòng *a–b / N* | [Components/Pagination.md](./Components/Pagination.md) | tự dựng |
| `Dialog` | Hộp thoại chặn, bẫy focus, ba cỡ bề rộng; gồm hộp xác nhận và hộp thông báo | [Components/Dialog.md](./Components/Dialog.md) | tự dựng |
| `ImportDialog` | Form nhập tệp dùng chung, dựng trên `Dialog`: một ô chọn tệp kèm nút tải tệp mẫu, chờ trong lúc nhập rồi đóng, lỗi cả tệp hiện dưới ô — màn chỉ khai cấu hình | [Components/ImportDialog.md](./Components/ImportDialog.md) | tự dựng |
| `Toast` | Thông báo nổi không chặn, không lấy focus, ở góc phải dưới, bốn tone (thành công, thông tin, cảnh báo, lỗi), không nút đóng, mọi toast tự tắt (4, 8 hay 10 giây có nút hành động); lỗi, cảnh báo thường của thao tác đi toast, lỗi nặng đi hộp thông báo, lỗi tại chỗ giữ tại chỗ — phép chia ở [`quy-uoc/fe-api-client.md`](../quy-uoc/fe-api-client.md) §2.2, đoạn *Kênh hiện lỗi* ([ADR-0163](../adr/0163-toast-goc-phai-duoi-bon-tone-moi-toast-tu-tat-loi-thuong-ve-toast-loi-nang-giu-hop-thong-bao-hop-theo-tone-o-chua-luu-la-cham-tron.md), sửa một phần [ADR-0142](../adr/0142-loi-tu-tang-core-fe-hien-bang-hop-thong-bao-khong-bang-toast-co-bo-qua-toast-loi-doi-ten-man-tu-hien-loi.md)) | [Components/Toast.md](./Components/Toast.md) | tự dựng |
| `Alert` | Thông báo nằm trong trang, ở lại cho tới khi bối cảnh đổi, kèm hành động làm tiếp | [Components/Alert.md](./Components/Alert.md) | tự dựng |
| `Popover` | Lớp nổi neo vào một phần tử cụ thể, chứa nội dung hay một việc nhỏ, không chặn cả trang | [Components/Popover.md](./Components/Popover.md) | tự dựng |
| `Menu` | Danh sách hành động ngắn trong một lớp nổi neo vào nút đã mở nó | [Components/Menu.md](./Components/Menu.md) | tự dựng |
| `Tooltip` | Một dòng chú ngắn, chỉ hiện khi người dùng tỏ ý muốn biết thêm — directive đặt trên chính phần tử neo, không phải phần tử bọc | [Components/Tooltip.md](./Components/Tooltip.md) | tự dựng |
| `AppShell` | Khung ứng dụng sau đăng nhập: dải điều hướng bên trái, thanh trên mang thao tác cấp tài khoản, vùng nội dung cuộn riêng; thành ngăn kéo ở khổ hẹp | [Components/AppShell.md](./Components/AppShell.md) | tự dựng |
| `AuthCard` | Khung của màn xác thực chạy ngoài khung ứng dụng: panel thương hiệu bên trái khi đủ rộng, khối form bên phải, chân trang ở đáy cột | [Components/AuthCard.md](./Components/AuthCard.md) | tự dựng |
| `Footer` | Chân trang: bản quyền, phiên bản, liên kết phụ | [Components/Footer.md](./Components/Footer.md) | tự dựng |
| `PageHeader` | Đầu một trang: đường dẫn phân cấp, tiêu đề, mô tả, trạng thái đối tượng đang xem, hành động chính | [Components/PageHeader.md](./Components/PageHeader.md) | tự dựng |
| `Filter` | Nút Bộ lọc mở panel áp nhiều tiêu chí một lần, cùng hàng chip cho thấy đang lọc gì và gỡ được bằng một thao tác | [Components/Filter.md](./Components/Filter.md) | tự dựng |
| `ViewManager` | Lưu cách mở một danh sách (tìm, lọc, sắp xếp, cột, số dòng) dưới một tên, chọn lại bằng một cú bấm, đặt một chế độ làm mặc định | [Components/ViewManager.md](./Components/ViewManager.md) | tự dựng |
| `ActionBar` | Thanh chân dính của trang sửa hay tạo: giữ hành động kết thúc luôn nhìn thấy và cho thấy số thông báo của form | [Components/ActionBar.md](./Components/ActionBar.md) | tự dựng |
| `ObjectPage` | Trang xem, sửa, tạo một đối tượng có nhiều phần: header tóm tắt, thanh neo tới từng phần, section, thanh chân dính khi sửa | [Components/ObjectPage.md](./Components/ObjectPage.md) | tự dựng |
| `Descriptions` | Thông tin của một bản ghi dạng nhãn đứng trên giá trị, chỉ đọc, tự chia cột theo bề rộng của chính nó | [Components/Descriptions.md](./Components/Descriptions.md) | tự dựng |
| `Tabs` | Chuyển giữa các phần cùng cấp của một trang, mỗi lần hiện đúng một phần | [Components/Tabs.md](./Components/Tabs.md) | tự dựng |
| `Timeline` | Chuỗi sự việc theo thời gian — ai làm gì lúc nào — và cho thấy chuỗi đang dừng ở đâu | [Components/Timeline.md](./Components/Timeline.md) | tự dựng |
| `EmptyState` | Màn trống có nghĩa: icon, câu giải thích, một hành động | [Components/EmptyState.md](./Components/EmptyState.md) | tự dựng |
| `BusyIndicator` | Ba chấm báo một vùng đang chờ dữ liệu, chặn thao tác trong vùng, chỉ hiện khi chờ quá một giây | [Components/BusyIndicator.md](./Components/BusyIndicator.md) | tự dựng |
| `Skeleton` | Khối giữ chỗ đúng hình dạng nội dung sắp hiện, trong lúc chờ dữ liệu | [Components/Skeleton.md](./Components/Skeleton.md) | tự dựng |
| `Progress` | Mức hoàn thành của một đại lượng đã biết tổng | [Components/Progress.md](./Components/Progress.md) | tự dựng |
| `Chart` | Biểu đồ cột, đường, hình tròn vẽ trên canvas từ dữ liệu số, kèm chú giải HTML và bảng số tương đương cho công nghệ trợ giúp; bản đầu không thu phóng, không chọn vùng | [Components/Chart.md](./Components/Chart.md) | bọc Apache ECharts ([ADR-0174](../adr/0174-bieu-do-core-boc-echarts-nap-dong-chi-canvas.md)) |
| `Layout` | Khoảng cách và vị trí giữa các phần tử — xếp dọc, xếp ngang xuống dòng, lưới mười hai cột — bằng một thang khoảng cách chung | [Components/Layout.md](./Components/Layout.md) | tự dựng |
| `Format` | **Không phải component:** hàm thuần và pipe ở `shared/pipes/format/` định dạng ngày, giờ, số, tiền, phần trăm, đơn vị, kích thước tệp, danh sách theo ngôn ngữ hiện hành. Không có giao diện nên không có trạng thái hiển thị; có hàng ở đây để mục lục đủ mọi spec còn sống | [Components/Format.md](./Components/Format.md) | tự dựng |

Đừng chép số lượng vào tài liệu ([`../../.claude/CLAUDE.md`](../../.claude/CLAUDE.md) §6). Đếm bằng lệnh:

```bash
grep -L '^kind: lich-su' docs/Design/Components/*.md | wc -l
sed -n '/^### 3\.2 /,/^### Cột Nền/p' docs/Design/COMPONENTS.md | grep -cE '^\| `[A-Za-z]+` \|.*\]\(\./Components/'
```

PASS = hai số bằng nhau.

> Lệnh thứ hai **cố ý neo vào hình dạng của một dòng bảng có link spec**, không neo vào chuỗi nào khác, và chỉ đọc vùng §3.2 — hàng `AuthCard` ở bảng component riêng của §3.1 cũng mang link spec và từng làm số đếm lệch một. Đếm theo một chuỗi nội dung sẽ đếm luôn dòng nhãn fidelity ở đầu file và đếm luôn chính khối lệnh này — một phép kiểm luôn lệch là một phép kiểm không ai chạy lần thứ hai. Cơ chế hỏng ghi ở [`../audit/2026-09-11-lenh-kiem-tu-dem-chinh-no.md`](../audit/2026-09-11-lenh-kiem-tu-dem-chinh-no.md).
>
> Lệnh thứ nhất **bỏ spec đã rút** (`kind: lich-su`) vì §8 gỡ dòng của nó khỏi bảng trên. Đếm thẳng bằng `ls` sẽ làm PASS này vỡ ngay lần rút đầu tiên.

Quan hệ mục lục ↔ thư mục `shared/components/` là *thư mục component ⊆ spec sống ⊆ hàng §3.2*, không phải bằng nhau (spec `📐` chưa có thư mục). Thư mục sau không có spec riêng vì là thành phần con hay host của component khác — loại khỏi cổng đồng bộ thư mục ↔ spec (mục §28 của `check-docs.sh` đọc chính bảng này, nên dòng ở đây phải trỏ thư mục còn có thật):

| Thư mục | Thuộc về | Vì sao không có spec riêng |
| --- | --- | --- |
| `dialog-host` | `Dialog` | Nội dung hộp xác nhận của `DialogService` (`core-dialog-confirm-*`) |
| `toast-host` | `Toast` | Vùng vẽ hàng đợi toast (`core-toast`) |
| `menu-list` | `Menu` | Mặt *Menu theo dữ liệu* của `Menu` (`core-menu-list`) |
| `list-view` | `Filter` | Chip khoá, chip lọc, `FilterState` của `Filter` |
| `password-reveal` | `FormField` | Nút hiện/ẩn mật khẩu đặt vào khe `[coreSuffix]`; `FormField.md` ghi chưa có spec riêng |
| `temp-password-field` | `FormField` | Ô mật khẩu tạm — `core-form-field` cộng hai nút "Tạo mật khẩu", "Sao chép"; `FormField.md` khối *Ô mật khẩu tạm* là spec của nó |
| `auth-page` | `AuthCard` | Khung `core-auth-page` của màn xác thực; `AuthCard.md` đã mô tả nó |

### Cột Nền — định nghĩa gốc

**Cột "Nền" nhận `tự dựng`, hoặc `bọc <thư viện> (<ADR>)` cho ca thư viện chuyên dụng đã có ADR riêng** (ADR-0131 quyết định 6; ca duy nhất hôm nay: `Chart` — [ADR-0174](../adr/0174-bieu-do-core-boc-echarts-nap-dong-chi-canvas.md)). Component `tự dựng` dựng trên Angular CDK hoặc HTML thuần, không import thư viện UI nào, và nằm ở `shared/components/` — riêng `Format`, không có giao diện, nằm ở `shared/pipes/` (ADR-0131 quyết định 10). Hành vi "khó" nào giao cho gói CDK nào: §4.

### Trạng thái thi công đọc ở đâu

Bảng §3.2 khai **danh sách** component Core và **nền** của từng cái. Nó cố ý **không** khai component nào đã dựng: trạng thái đó sống ở nhãn cấp tệp đầu mỗi spec, và một bản sao trong mục lục thì mục ruỗng mà không ai báo — đúng luật *một nội dung, một nguồn đối chiếu duy nhất* ở [`../../.claude/CLAUDE.md`](../../.claude/CLAUDE.md) §5: trạng thái của một file đọc ở đầu chính file đó, mục lục chỉ giữ nhãn cấp khu.

Đọc trạng thái từng component bằng lệnh:

```bash
LC_ALL=C grep -m1 -oE '^(📐|🚧|✅) ' docs/Design/Components/*.md
```

Mỗi dòng in ra là một spec kèm nhãn cấp tệp của nó; lệnh này in cả spec `kind: lich-su` nếu tệp đó còn dòng bắt đầu bằng một nhãn, nên phép đếm PASS dưới đây bỏ spec đã rút. Nghĩa ba nhãn ở [`CLAUDE.md`](./CLAUDE.md) §2; riêng ở khu này `📐` còn mang thêm một nghĩa **máy kiểm được**: không có tệp component cùng tên dưới `src/FE/src/app/`, và cổng §27 đỏ nếu có.

PASS = hai số dưới đây bằng nhau:

```bash
grep -L '^kind: lich-su' docs/Design/Components/*.md | xargs env LC_ALL=C grep -m1 -oE '^(📐|🚧|✅) ' | wc -l
grep -L '^kind: lich-su' docs/Design/Components/*.md | wc -l
```

Lệch nghĩa là có spec **không** mang nhãn cấp tệp nào, hoặc mang nó ở dạng cổng §27 không đọc được — đó không phải chuyện hình thức: nhãn cấp tệp là thứ duy nhất §27 đọc để quyết đỏ hay xanh.

---

## 4. Nền của component — tự dựng trên Angular CDK

Mọi component Core tự dựng và không import thư viện UI nào — riêng `Chart` bọc thư viện biểu đồ chuyên dụng sau ADR riêng, cột *Nền* của §3.2 ([ADR-0131](../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md)); hành vi khó thì giao cho gói Angular CDK đã cài, không tay viết. Quyết định này đổi hẳn khối lượng việc của một component, nên nó nằm ngay trong mục lục chứ không giấu trong từng spec.

### Quy tắc

**Tự dựng; hành vi khó giao cho CDK.**

"Khó" ở đây có nghĩa cụ thể, không phải cảm giác:

| Loại hành vi | Vì sao khó | Giải bằng | Component thuộc nhóm này |
| --- | --- | --- | --- |
| Bẫy focus, khôi phục focus, khoá cuộn nền | Đúng được toàn bộ ca biên (Tab vòng, Escape, phần tử động) là hàng trăm dòng và rất nhiều lần sai | `@angular/cdk/dialog` | `Dialog`; panel của `DatePicker` và `Filter` |
| Định vị lớp nổi khi cuộn/tràn viewport | Phải xử lý container cuộn, `position: fixed` lồng nhau, trở về khi hết chỗ | `@angular/cdk/overlay`; `@angular/cdk/menu` cho `Menu` | `Menu`, `Combobox`, `Popover`, `Tooltip`, `DatePicker`, `Filter`. `Toast` là vùng cố định không neo vào phần tử nào nên không cần |
| Phím mũi tên trong danh sách, đọc lên từng thay đổi | Bản đồ phím và vùng `aria-live` đúng chuẩn khá dài | `@angular/cdk/a11y` (`ListKeyManager`, `LiveAnnouncer`) | `Combobox`, `Calendar` |
| Ngữ nghĩa `tablist`/`tab`/`tabpanel` + phím mũi tên | Bàn phím theo chuẩn ARIA khá dài | `<button role="tab">` gốc cộng một vòng nghe phím ngắn | `Tabs` |
| Sắp xếp, cột cố định | Nhiều ca biên | `<table>` gốc với `position: sticky`; không ảo hoá hàng | `DataGrid` (và `Table` tới khi gỡ) |
| Vẽ đồ hoạ dữ liệu (cột, đường, hình tròn) lên canvas, nhiều điểm, có hoạt cảnh | Hàng nghìn điểm, trục, hoạt cảnh, đo kích thước — không tự viết | Thư viện chuyên dụng sau một ADR riêng: `echarts` ghim chính xác, **nạp bằng `import()` động**, import chỉ trong thư mục `chart`, không kiểu nào của nó lộ ra API ([ADR-0174](../adr/0174-bieu-do-core-boc-echarts-nap-dong-chi-canvas.md), luật F88) | `Chart` |
| Ngăn kéo ở khổ hẹp, flyout của dải thu gọn | Focus vào, khoá phần còn lại, trả focus | `inert` cộng quản lý focus; flyout là `Menu` | `AppShell` |

Mọi thứ còn lại chỉ là trình bày — một `<span>` có đệm và có màu, một ô nhập native — nên không cần CDK.

### Luật chung

1. **Không đè style bằng `::ng-deep`.** Tạo hình bằng token. `::ng-deep` không bị đóng gói theo component, nên nó rò ra toàn ứng dụng và hỏng ở lần nâng cấp kế tiếp.
2. **Nội dung do màn quyết vào qua template, không qua import.** Component dùng chung không import component của nơi dùng để vẽ khối trống, khung đang tải, khối lỗi, hay nút hành động nghiệp vụ nằm trong các khối đó. Chúng vào qua input `TemplateRef` đặt tên `<vai>Template`: `emptyTemplate`, `loadingTemplate`, `errorTemplate`. Component quyết **khi nào** hiện, màn quyết **hiện gì**; nút trong template gọi thẳng hàm của màn, nên component không mở output riêng cho nút đó. Khuôn gốc ở [`Components/Table.md`](./Components/Table.md) § *Slot nội dung trạng thái*.
   - Phép thử một câu: *hai màn khác nhau có cần hiện thứ khác nhau ở chỗ này không?* Có → template. Không, chỗ đó luôn là cùng một control của component → phần cấu trúc; nó báo ra ngoài bằng `output()`.
   - Component có input `state` thì hiện template theo `state`. Component chỉ có `loading` thì `loadingTemplate` hiện khi `loading` là `true`, còn `errorTemplate` hiện khi màn truyền nó khác `null` — màn chỉ truyền lúc đang lỗi — và thắng mọi slot khác.
   - Vùng đã là slot nội dung của màn (thân `Dialog`, panel `Tabs`) thì màn đặt component thẳng vào slot đó, không cần template.
3. **Chữ cố định của component đi qua khoá dịch dưới `chung.*`**, khai ở mục *Khoá i18n* của spec component — cơ chế ở [`../wiki-core/fe/08-i18n.md`](../wiki-core/fe/08-i18n.md), cách đặt khoá ở [`../quy-uoc/fe-ui-conventions.md`](../quy-uoc/fe-ui-conventions.md) §5.3. `frontend-expert` chép câu từ spec vào `vi.json`, không tự dịch. Nhánh `thuVienUi` của tệp dịch gỡ cùng lô gỡ PrimeNG (ADR-0131 quyết định 9); câu của ô chọn ở khoá `chung.combobox.*` ([`Components/Combobox.md`](./Components/Combobox.md)), của bảng — kể cả nút tải thêm — ở `chung.bang.*` ([`Components/Table.md`](./Components/Table.md)), nhãn nút Đóng ở `chung.dong` ([`Components/Dialog.md`](./Components/Dialog.md), [`Components/Toast.md`](./Components/Toast.md)). Thấy câu tiếng Anh hay khoá trần lọt ra giao diện là dấu hiệu spec thiếu dòng khoá: thêm vào spec **trước**, rồi mới thêm vào tệp dịch.

---

## 5. Dumb và smart — ranh giới

| | **Dumb** (trình bày) | **Smart** (kết nối) |
| --- | --- | --- |
| Ở đâu | `shared/components/` | `platform/`, `modules/<x>/pages/` |
| Nhận dữ liệu | Qua `input()` | Tự gọi service |
| Báo ra ngoài | Qua `output()` | Gọi service, điều hướng |
| Được inject service? | 🛑 Không service lấy dữ liệu | ✅ Có |
| Biết về HTTP, route, store? | 🛑 Không | ✅ Có |
| Test bằng | Dựng với input thuần, không cần mock gì | Cần mock service |

**Mọi component trong bảng §3 là dumb.** Không có ngoại lệ.

Cổng phủ luật này ở `shared/components/`: [`../RULES.md`](../RULES.md) §7 F11 quét thư mục đó, nên component ở đó được ép bằng lệnh. Thư mục `shared/ui/` của mã cũ đã xoá cùng lô gỡ PrimeNG (đối chiếu 2026-11-10: thư mục không còn), nên không component dùng chung nào nằm ngoài tầm quét của F11.

Ba ca dễ nhầm, giải sẵn:

| Ca | Nhìn có vẻ smart | Cách giữ dumb |
| --- | --- | --- |
| Dải điều hướng và thanh trên của `AppShell` hiển thị menu và người đang đăng nhập | Chúng cần dữ liệu phiên và menu | Nhận cả hai qua `input()`. `platform/shell` là tầng smart inject phiên và menu rồi truyền xuống |
| `Toast` được gọi từ bất cứ đâu | Nó cần một hàng đợi toàn cục | Tách đôi: một service giữ hàng đợi (smart, ở `core/`), một component chỉ vẽ danh sách nhận qua `input()` (dumb) |
| `DataGrid` phân trang phía máy chủ | Nó phải gọi API mỗi lần đổi trang | Nhận dòng của trang hiện tại qua `input()`, trang và cỡ trang qua `model()`. Trang cha gọi API |

**Vì sao giữ ranh giới này:** một component dumb dựng lên được trong test chỉ với vài input. Một component smart cần dựng cả tầng HTTP để hiện được một cái nút. Khi tất cả đều smart, test trở nên đắt tới mức không ai viết nữa.

---

## 6. Quy tắc đặt tên

| Thứ | Khuôn | Ví dụ |
| --- | --- | --- |
| Tên component | `PascalCase`, danh từ hoặc cụm danh từ | `EmptyState`, `FormField` |
| File spec | `Components/<Tên>.md`, trùng khít tên component | `Components/Alert.md` |
| Class CSS gốc | `kebab-case`, trùng tên thư mục component | `.empty-state` |
| Class biến thể | `.<gốc>--<biến thể>` | `.button--danger` |
| Class trạng thái | `.<gốc>--<trạng thái>` — cùng khuôn với biến thể, xem lý do dưới bảng | `.form-row--disabled` |
| Class phần con | `.<gốc>__<phần>` | `.card__header` |
| Token riêng component | Token tầng component, khuôn `--core-<tên thư mục component>-<thuộc tính>`. Core không khai giá trị cho nó — không ở `:root`, không ở `:host`; mặc định nằm tại chỗ đọc, `var(<token>, <đích>)` — đích là một token ngữ nghĩa của [`DESIGN.md`](./DESIGN.md). Mặc định viết ở partial `src/FE/src/app/shared/components/<tên>/_token.scss`, bộ sinh token không phát tầng này ([ADR-0138](../adr/0138-token-tang-component-doc-kem-mac-dinh-tu-partial-canh-component-core-khong-gan-o-root-hay-host-siet-ngan-sach-initial.md) quyết định 2, ADR-0144 quyết định 2) | `--core-icon-size` |
| Biến CSS nội bộ của component | `--<gốc>-<tên>`, không tiền tố `core` — tiền tố đó chỉ đánh dấu token; khai **và đọc** trong chính tệp SCSS của component; không khai ở `:root`; component khác không đọc | `--input-vien-them` |

**Vì sao "class trạng thái" dùng chung khuôn `--` với "class biến thể", không còn `.is-<trạng thái>` riêng.** Đối chiếu `src/FE/src/app/shared/components/` (2026-09-17), trên các thư mục component có mặt khi đó — `card`, `confirm-dialog`, `footer`, `form-row`, `notice-banner`, `page-header`, `sidebar`, `skeleton-loader`, `topbar`, `auth-card`, `auth-field` — thì:

- Không nơi nào dùng `.is-<trạng thái>`. Phần lớn tám trạng thái ở §2.1 (`hover`, `focus-visible`, `active`, `disabled`) được thể hiện bằng pseudo-class CSS gốc (`:hover`, `:focus-visible`, `:disabled`, `:active`) — không cần một class nào cả.
- Đúng một chỗ cần class cho trạng thái vì phần tử không phải control gốc: `form-row.component.scss` § `.form-row--disabled .form-row__nhan`. Nó tự chọn khuôn `--` giống biến thể, không phải `.is-`.
- Angular binding không phân biệt "biến thể chọn qua input" và "trạng thái đổi lúc chạy" — cả hai đều là `[class.x]="dieu-kien()"`. Giữ hai khuôn cho một cơ chế giống nhau chỉ tạo một lựa chọn phải nhớ mỗi lần thêm class mới, mà không cứu được gì.

**Không còn tệp được miễn.** Tệp từng sinh từ NXT chịu bảng này và năm điều cấm như mã viết tay (ADR-0143 quyết định 8); chỗ chưa tuân sửa ở lượt viết lại của chính component. Selector `core-<tên>` và lớp `Core<Tên>` giữ (ADR-0143 quyết định 12).

Năm điều cấm:

- 🛑 **Không tiền tố công ty/dự án** (`csk-`, `core-`) trong tên class của component. Core đã là gốc của mọi thứ; tiền tố chỉ thêm nhiễu. Lớp tiện ích toàn cục chép từ NXT thì mang `core-` ([ADR-0132](../adr/0132-nen-giao-dien-nxt-token-ba-tang-mot-mat-do-gon-layer-khai-mot-lan-lop-noi-top-layer-font-plus-jakarta-icon-tabler-chep-vao-repo.md) quyết định 1) — chúng sống ở phạm vi toàn cục nên cần tiền tố chống va tên; luật đặt tên ở [`../quy-uoc/fe-ui-conventions.md`](../quy-uoc/fe-ui-conventions.md) §4.3.
- 🛑 **Không đặt tên theo màu hay vị trí**: không `.btn-blue`, không `.card-left`. Ngày đổi màu hoặc đổi bố cục là ngày tên nói dối.
- 🛑 **Không đặt tên theo màn hình**: không `.user-list-toolbar`. Đó là dấu hiệu component đang bị chặt vào một màn.
- 🛑 **Không viết tắt** trừ khi viết tắt phổ biến hơn từ đầy đủ (`id`, `url`, `api`). Không có ngoại lệ viết tắt: Gốc `.button` không viết tắt thành `.btn`.
- 🛑 **Không dùng class trạng thái trần, không tiền tố** (`.active`, `.disabled` không qua `.<gốc>--`). Một class trần không đóng gói theo component, va tên được với bất cứ thứ gì khác trên trang. Đối chiếu `sidebar.component.html` § `sidebar__muc` (2026-09-17): nợ này đã đóng — phần tử `<a>` mang `class="sidebar__muc"` cùng `[class.sidebar__muc--active]` / `[class.sidebar__muc--disabled]`, không còn `[class.active]`/`[class.disabled]` không tiền tố.

**Biến CSS nội bộ — lệnh dò** (PASS khi không in dòng nào). Lỗ đã biết: lệnh cho qua `--dialog-…` ở lớp bọc gốc `app-` vì tiền tố `app-` là tuỳ chọn trong mẫu.

```bash
for f in $(find src/FE/src/app -name '*.component.scss'); do goc=$(basename "$f" .component.scss); grep -HnE '^[[:space:]]*--[a-z0-9-]+[[:space:]]*:' "$f" | grep -vE ":[[:space:]]*--(app-)?${goc}-"; done
```

> ✅ CÓ THẬT (Q67, đối chiếu 2026-10-06): lệnh dò dưới đây chạy trên `src/FE/src/app` không in dòng nào, sau khi `input.component.scss`, `auth-field.component.scss`, `toolbar.component.scss` đổi biến nội bộ sang `--input-vien-*`, `--auth-field-vien-*`, `--toolbar-vien-*`. Luật chỉ có review canh (chạy lệnh), chưa có section fe-gate.

**Không có ngoại lệ về gốc class.** Gốc là tên thư mục của component ở dạng kebab, `Button` cũng vậy. Không thư viện UI nào dựng DOM cho Core, nên không còn class nào gắn lên phần tử của thư viện.

---

## 7. Danh sách kiểm khi thêm một component mới

- [ ] Đã kiểm rằng không component nào trong §3 mở rộng được để làm việc này.
- [ ] Nó là **Core** — qua phép thử ở [`CLAUDE.md`](./CLAUDE.md) §1.
- [ ] Đã tạo `Components/<Tên>.md` từ [`Templates/Components.md`](./Templates/Components.md), đủ mọi mục bắt buộc ở [`CLAUDE.md`](./CLAUDE.md) §6.
- [ ] Đủ **tám** trạng thái ở §2.1, mục nào không áp dụng thì ghi rõ lý do.
- [ ] Chỉ dùng token từ [`DESIGN.md`](./DESIGN.md), không giá trị thô.
- [ ] Đã khai nền tự dựng, và hành vi "khó" nào giao cho gói CDK nào, theo §4.
- [ ] Đã khai vai trò ARIA, phím tắt, hành vi focus.
- [ ] Đã thêm một dòng vào bảng §3.2; nhãn cấp tệp của spec đúng theo [`CLAUDE.md`](./CLAUDE.md) §4.
- [ ] Component thay một component đang có: hàng ở §3.1 đã có, cột *Thay cho* nêu mã và spec cũ.
- [ ] Spec có dòng *Mốc nguồn* và bảng *Ngoại lệ so với nguồn hình thức* theo [`CLAUDE.md`](./CLAUDE.md) §6.
- [ ] Đã ghi tầng lồng nhau ở §2.4.
- [ ] Frontmatter đủ ba khoá — cổng [`../RULES.md`](../RULES.md) §1 D1 chặn nếu thiếu.
- [ ] `bash .claude/check-docs.sh` xanh.

---

## 8. Rút một component

Một component bị rút khi nó không còn nơi dùng, hoặc khi nó được gộp vào một component khác. Đây là việc phải làm **có thủ tục**, vì một component biến mất lặng lẽ khiến mọi screen spec trỏ tới nó trở thành trỏ vào hư không.

Bốn bước, không bỏ bước nào:

1. **Kiểm không còn nơi dùng.** Không screen spec nào ghép nó, và khi đã có `src/` thì không màn nào import nó.
2. **Gỡ dòng của nó khỏi bảng §3.** Dòng đó mang một link tới spec, và cổng [`../RULES.md`](../RULES.md) §1 D10 cấm trích dẫn file mang `kind: lich-su`. Giữ dòng lại thì hoặc cổng đỏ, hoặc phải bỏ link — và bỏ link làm vỡ phép đếm PASS ngay dưới bảng §3.
3. **Giữ file spec, đổi `kind` thành `lich-su`**, dán banner ở đầu file theo [`../../.claude/CLAUDE.md`](../../.claude/CLAUDE.md) §5. Banner đó là nơi ghi **vì sao rút** và **đi đâu**, kèm trỏ về component thay thế.
4. **Gỡ mọi link trỏ tới nó** ở phần còn lại của khu Design — screen spec, prompt pack, spec component khác. Cổng D10 ép bước này, nên nó không phải tuỳ chọn.

**Lý do rút không được xoá — nó đổi chỗ, từ mục lục sang banner của chính file spec.** Lý do đó — *"vì màn hình dùng nó đã bỏ"* chứ không phải *"vì nó là component tồi"* — là bằng chứng người sau cần khi cân nhắc dựng lại. Để nó ở mục lục thì nó là bản sao thứ hai của một câu đã có trong file spec, và bản sao ấy sẽ không được sửa cùng lúc ([`../../.claude/CLAUDE.md`](../../.claude/CLAUDE.md) §5). Để nó ở banner thì người mở file gặp nó ngay, còn người quét mục lục thấy đúng thứ mục lục có nhiệm vụ khai: component nào **đang** dùng được.

Ở dự án tiền nhiệm, một loạt spec bị rút vì hai màn hình bị gỡ ra để làm lại, rồi được khôi phục nguyên vẹn ít lâu sau. Điều cứu được lần khôi phục đó là **bảng rút vẫn còn** và nó nói rõ lý do rút là lịch trình chứ không phải thiết kế.

**Không rút một component chỉ vì hôm nay chưa có màn nào dùng.** Nhiều component đã được `Screens/` ghép (xem [`Screens/`](./Screens/)); một component chưa được screen spec nào dùng tại thời điểm xét vẫn có thể là chuyện bình thường — chưa tới lượt màn nào cần nó, không tự động là lý do rút.

---

## 9. Vì sao không có bảng "vấn đề đã biết" tập trung ở đây

Một vấn đề còn treo của component nào thì ghi trong mục `Cần chốt` **của chính spec component đó**. Mục lục này chỉ **dẫn đường** tới đó; nó không giữ bản sao thứ hai.

Ở dự án tiền nhiệm, nhiều screen spec trỏ tới một mục "Known inconsistencies" ở mục lục — mục đó **chưa từng tồn tại**. Chúng là bản chép lại một đoạn mẫu, không ai kiểm, và người đọc tin rằng có một quyết định đang chờ trong khi nó đã được chốt xong trong chính spec của component.

Đếm được bằng lệnh thì đừng chép ra ([`../../.claude/CLAUDE.md`](../../.claude/CLAUDE.md) §6):

```bash
grep -L 'Cần chốt' docs/Design/Components/*.md
```

PASS = không in ra file nào. Mỗi spec có đúng một mục `Cần chốt`; không còn gì để ngỏ thì ghi `Không còn`.
