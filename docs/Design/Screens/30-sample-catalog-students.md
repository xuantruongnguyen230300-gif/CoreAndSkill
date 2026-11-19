---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Module ví dụ `sample-catalog` — Học sinh — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-17 cho module ví dụ của [ADR-0155](../../adr/0155-repo-core-chua-mot-module-mau-giao-dien-chi-fe-chi-ban-dev-du-lieu-trong-bo-nho-menu-them-bang-tep-lap-rap-chi-dev.md); mã của ba màn về cùng ngày. Chưa ai đối chiếu trọn spec với mã, nên `verified` giữ `chua-doi-chieu`; câu nào khẳng định hiện trạng thì mang neo tại chỗ.

| Có thật hôm nay | Sẽ thành |
| --- | --- |
| Ba page dưới `src/FE/src/app/modules/sample-catalog/students/pages/`: chuỗi `export class StudentListPage`, `export class StudentFormPage`, `export class StudentDetailPage`; khoá dịch ở `src/FE/public/i18n-sample/vi.json`. Đối chiếu 2026-11-17 chỉ những chỗ mang neo trong tệp này | Đối chiếu trọn từng màn với mã, rồi lật nhãn |
| Ba chỗ Core thiếu mà màn danh sách cần: *Cần chốt* 2, 10, 11 của M-01 | Core có, hay nghiệp vụ đổi — người dùng quyết |
| Nhập, Xuất ba định dạng ([ADR-0158](../../adr/0158-nhap-tep-dung-chung-dinh-nghia-anh-xa-dong-sang-lenh-tao-co-san-them-tep-mau-va-kiem-truoc-khong-ghi-thuc-hien-van-chay-nen-chi-them-moi-hop-nhap-chung-nhan-nguon-qua-ham.md) quyết định 26, 34; mục *Nhập và Xuất* của M-01) — **chưa có** (đọc mã 2026-11-17): toolbar của màn chỉ khai `export`, không `import`, không `formats` — `src/FE/src/app/modules/sample-catalog/students/pages/student-list/student-list.page.ts`, chuỗi `export: { id: ACTION.export, labelKey: 'chung.thanhCongCu.xuat', bySelection: true },`; tệp xuất CSV do FE dựng — `src/FE/src/app/modules/sample-catalog/students/in-memory/student-csv.ts`, chuỗi `export function studentsCsv(` | Nút Nhập chỉ icon mở form [`ImportDialog`](../Components/ImportDialog.md) với nguồn trong bộ nhớ; Xuất `csv`, `xlsx`, `xls` qua `formats` — lô 3, `frontend-expert`, sau lô 2 và sau luật nhập của `ba-analyst` |

Luồng của người kiểm tra component: vào *Danh mục › Học sinh* → danh sách (M-01) → liên kết ở mã học sinh sang chi tiết (M-03) → *Sửa…* sang form (M-02) → lưu thì về chỗ đã mở form. Cả ba màn **chỉ ghép component Core**; dữ liệu giả trong bộ nhớ, mất khi tải lại trang (BR-01); chỉ có ở bản dev; dự án thật xoá module này.

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); mục menu *Học sinh* ở trạng thái đang chọn trong cả ba màn
> **Quyền:** màn `sample-catalog.students` có sáu thao tác chuẩn trong bảng quyền — [ADR-0159](../../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 7 (người dùng chốt 2026-11-18, Q11; sửa một phần ADR-0155 quyết định 3, 10). Có *Xem* (`sample-catalog.students.read`) thì thấy mục menu *Học sinh* và vào được cả ba màn (`permissionGuard`); nút Thêm, Sửa, Xoá, Xuất, Nhập **ẩn** khi thiếu khoá của nó — bảng *Phân quyền theo nút* cuối tệp. [`business-rules.md`](../../../spec/sample-catalog/business-rules.md) §6 còn ghi *không kiểm quyền* — chờ `ba-analyst` sửa theo ADR-0159

**Nguồn nghiệp vụ của cả file:** dữ liệu, thao tác, điều kiện hiện ở [`ui-spec.md`](../../../spec/sample-catalog/ui-spec.md); luật và ý nghĩa thông báo `TB-NN` ở [`business-rules.md`](../../../spec/sample-catalog/business-rules.md) §5, §8. File này không thêm thao tác nào ui-spec không nói ([`../../OWNERSHIP.md`](../../OWNERSHIP.md) §7). Q-7 và Q-8 lấy theo đề xuất, người dùng chưa duyệt riêng: địa chỉ, ô đồng ý nhận thông báo, ba cột ẩn mặc định **có**; nhóm phân đoạn lọc nhanh **không**. **Người dùng thu hẹp module 2026-11-17** chỉ còn hồ sơ thông tin học sinh. Bỏ tab *Nhật ký sửa* ở chi tiết và hành động *Chuyển nghỉ học* (một dòng lẫn hàng loạt). Trạng thái chỉ đổi qua form. Module còn: danh sách, chi tiết (chỉ phần Thông tin), Thêm, Sửa, Xoá (một dòng và hàng loạt), Nhập, Xuất. Người dùng bỏ dải thông báo dữ liệu mẫu (TB-22) cho gọn, 2026-11-18.

**Tên không gian dịch:** khoá màn là `sampleCatalog.students.*`, menu là `menu.sample-catalog`, `menu.sample-catalog-students` (ADR-0155 quyết định 2); nguồn dịch riêng chỉ-dev (quyết định 11). Đoạn đuôi khoá là tiếng Anh camelCase, chữ hiển thị tiếng Việt. Câu mang `*Chờ duyệt:*` là bản đề xuất, người dựng không coi là câu cuối ([`../CLAUDE.md`](../CLAUDE.md) §8) — gom ở mục *Cần chốt chung*.

---

## Danh sách học sinh (`/sample-catalog/students`)

Màn danh sách theo [ListScreen.md](../Templates/ListScreen.md): sáu vùng, một khối `DataGrid`, chỉ thân lưới cuộn. Mục menu của module: nhóm *Danh mục* (icon `folder`) chứa mục *Học sinh* (icon `education`, vào màn này), đứng sau mọi nhóm của Core; hai icon lấy từ bảng icon Core ([Icons.md](../Icons.md) §5.1, §5.2), không thêm icon (ADR-0155 quyết định 9).

### Sơ đồ bố cục

```text
- Khung ứng dụng — 00-khung-ung-dung.md
  - main — màn danh sách lấp đúng chiều cao nên main không cuộn; màn quá thấp thì main cuộn (ListScreen.md §4)
    - trang — [coreFill]; khe giữa các khối --core-space-section-sm
      - PageHeader — tiêu đề + mô tả trong nội dung; KHÔNG đường dẫn, KHÔNG nút (nút chính ở Toolbar) — cùng chỗ đặt với 10-nguoi-dung.md
      - khối danh sách = core-data-grid fill — một khung chỉ bóng, ăn toàn bộ phần còn lại (DataGrid.md)
        - cột chọn ghim đầu — DataGrid tự vẽ vì toolbarConfig.bulk có mục hiện; ô tiêu đề chọn/bỏ trang đang xem; chọn theo mã học sinh, giữ qua trang
        - Toolbar placement="attached" — một hàng cao cố định, hai chế độ nội dung
          - chế độ thường — nhóm trái:
            - ô tìm — config.search → searchText: tìm theo mã hoặc họ tên (BR-16); áp ngay khi gõ
            - nút "Bộ lọc" — config.filter + filterTemplate: core-filter, số trên nút đếm điều kiện trong panel (không đếm từ khoá)
              - panel: tiêu đề; bốn trường, mỗi trường là FormField có nhãn thật nhìn thấy:
                - "Lớp" — Combobox multiple, searchMode local (21 lớp) → nhiều giá trị, trong cùng tiêu chí là HOẶC (BR-17)
                - "Khối" — Checkbox group, 6 … 12 (nhóm ô tick, chọn nhiều)
                - "Trạng thái" — Checkbox group, ba giá trị (nhóm ô tick, chọn nhiều)
                - "Giới tính" — RadioGroup: Tất cả · Nam · Nữ; "Tất cả" = bỏ lọc
              - chân panel: "Xoá hết" · "Huỷ" · "Áp dụng" (chữ của chính Filter, nhóm khoá chung.loc.*)
            - chế độ xem — config.views + viewsTemplate: core-view-manager, listKey sample-catalog.students; tên + "*" khi đã sửa; KHÔNG câu đếm
            - chip điều kiện — chipsTemplate: core-filter-chips, mỗi tiêu chí một chip gỡ được (AC-03.8), thêm chip từ khoá tìm như màn Core; từ hai chip có "Xoá bộ lọc"
              - KHÔNG chip đơn vị (người dùng chốt 2026-11-17)
            - KHÔNG nhóm phân đoạn lọc nhanh trạng thái (Q-8 theo đề xuất: không) — Segmented không có mặt ở màn này
          - chế độ thường — nhóm phải, theo thứ tự:
            - Nhập — config.import, CHỈ ICON `upload`, chữ "Nhập…" ở tooltip (display mặc định 'icon'); ẩn khi thiếu sample-catalog.students.import;
                bấm mở ImportDialog — mục "Nhập và Xuất"
            - Xuất — config.export, CHỈ ICON `download`, chữ "Xuất" ở tooltip (display mặc định); vô hiệu khi 0 dòng, lý do là câu chung của Toolbar — câu TB-15 chờ Core, Cần chốt 2
              - formats ba mục: CSV · Excel (.xlsx) · Excel 97–2003 (.xls) → nút chỉ icon kèm mũi tên ▾ (từ hai định dạng), bấm mở Menu định dạng neo vào nút (Toolbar.md, đoạn "Chọn định dạng Xuất")
            - hành động hàng loạt — config.bulk, một mục, luôn hiện nhưng vô hiệu khi chưa chọn (lý do chung.thanhCongCu.hangLoatChonTruoc):
              - "Xoá" — variant danger, icon `delete`, confirmKey bắt buộc (TB-05)
              - ≤ ngưỡng gộp của Toolbar thì Nhập, ba mục "Xuất {định dạng}" (một mục mỗi định dạng, không menu con) và nút Xoá vào menu "…" (Toolbar.md mục Responsive)
            - Cài đặt bảng — config.columns: hộp ô tick cột; "Mã học sinh", "Họ tên" locked (AC-05.2) — khoá "Họ tên" chờ Core, Cần chốt 10
            - vạch ngăn
            - nút chính — config.primary: Button primary "Thêm mới" icon `add`, nhãn đầy đủ, KHÔNG "…" (người dùng chốt 2026-11-17)
          - chế độ chọn — cùng chiều cao khung, nền --core-color-bg-selected:
            - trái: "Bỏ chọn" · "N đã chọn" · chip "gồm N dòng ở trang khác" · dải "Chọn tất cả N kết quả" (chỉ cho Xuất, AC-06.9)
            - phải: Xuất — nhãn chữ "Xuất N" kèm ▾ theo các dòng đã chọn; ở phạm vi "tất cả kết quả" nhãn là "Xuất" và nút Xoá vô hiệu (BR-20);
                bấm mở cùng Menu định dạng ở mọi bề rộng (chế độ chọn không gộp vào "…")
                · Xoá
            - ô tìm, Nhập và nút chính ẩn tới khi bỏ chọn
        - vùng cuộn — thẻ <table> thật, vùng cuộn DUY NHẤT: tiêu đề cột dính đỉnh; cột chọn và cột định danh ghim trái, cột hành động ghim phải;
            hàng một dòng, chữ dài cắt "…" kèm MỘT Tooltip ủy quyền cho cả thân (AC-01.7); không rowClick
          - cột, khoá cột = khoá trong chế độ xem; Cài đặt bảng quản được cả mười một cột:
            - code "Mã học sinh" — identifier, locked, sortable; ô là <a routerLink> sang chi tiết, kèm queryParamsHandling preserve (AC-01.5, AC-11.10); chỉ mã là liên kết
            - name "Họ tên" — grow, locked (chờ Core, Cần chốt 10), sortable; ô: core-avatar (chữ cái đầu) rồi tên, AC-01.6
            - birthDate "Ngày sinh" — sortable; coreDate
            - gender "Giới tính" — sortable; chữ
            - class "Lớp" — sortable; chữ
            - grade "Khối" — chữ; suy từ lớp
            - status "Trạng thái" — sortable; core-tag, tông theo bảng dưới
            - enrollmentDate "Ngày nhập học" — coreDate
            - phone "Số điện thoại" — ẨN mặc định
            - email "Email" — ẨN mặc định, sortable; trống → "—" (coreText)
            - address "Địa chỉ" — ẨN mặc định; trống → "—" (coreText)
          - cột hành động (rowActionsTemplate) — ghim phải, LUÔN HIỆN, một nút tràn chỉ-icon ghost `overflow` → core-menu-list (không tiêu đề):
              "Xem chi tiết" · "Sửa…" · vạch ngăn · "Xoá" (danger, dồn cuối)
        - emptyTemplate — EmptyState cỡ md, hai ca (mục Trạng thái)
        - errorTemplate — EmptyState error cỡ md, nút "Thử lại"
        - đang tải — lần đầu thân trống cùng chiều cao, các lần sau dòng cũ mờ; không dời khung
        - Pagination — đáy khung, do DataGrid ghép: số trang, cỡ trang 20 · 50 · 100 (mặc định 20), dòng "a–b / N"
  - lớp nổi (tầng 5) — Dialog xác nhận xoá, ImportDialog (cỡ md), Toast (cả toast có nút của kết quả nhập), Menu định dạng Xuất
```

Tông nhãn trạng thái (`core-tag`; ba nhãn phân biệt được bằng chữ lẫn tông, không chỉ bằng màu):

| Trạng thái | Tông | Ghi chú |
| --- | --- | --- |
| Đang học | `success` | |
| Bảo lưu | `warning` | |
| Đã nghỉ | `none` | Trung tính: nghỉ học là một trạng thái, không phải lỗi |

Mặc định của danh sách (nghiệp vụ ở ui-spec §2.4): sắp xếp theo mã tăng, cỡ trang 20, không bộ lọc bật sẵn, tám cột hiện — nên chế độ xem chuẩn "Tiêu chuẩn" khai ba cột ẩn. Trạng thái lưới trên URL do `ListStateStore` giữ như màn Core: `page`, `pageSize`, `sortBy`, `sortDescending`, `searchText`; tham số lọc do mã module đặt (ADR-0155 quyết định 16), giá trị mặc định không lên URL; đổi tìm, lọc, sắp xếp hay cỡ trang thì về trang 1 (BR-19, AC-03.10). Chọn bị bỏ khi đổi tìm hay lọc, kèm toast `chung.luoi.daBoChon` của lưới.

**Accessibility — focus và thứ tự Tab.**

- Mở màn: focus vào ô tìm; mở từ liên kết đã mang điều kiện (Back từ chi tiết, tải lại với URL có điều kiện) thì focus vùng cuộn của lưới ([ListScreen.md](../Templates/ListScreen.md) §4).
- Thứ tự Tab = thứ tự nhìn: ô tìm → nút Bộ lọc → chế độ xem → nút gỡ chip → Nhập → Xuất → nút Xoá hàng loạt (vô hiệu nhưng giữ focus, lý do đọc ở tooltip) → Cài đặt bảng → nút `…` nếu có → Thêm mới → vùng cuộn của lưới (ô chọn rồi liên kết mã rồi nút tràn của từng hàng) → Pagination.
- Vùng `role="status"` duy nhất báo kết quả là của `core-data-grid`; màn không đặt thêm vùng `aria-live`.
- Hộp xác nhận xoá (một dòng hay hàng loạt): chân dồn phải, **[Huỷ] rồi [Xoá]** (nút `danger`), focus lúc mở vào **Huỷ**, `Esc` = Huỷ, bấm nền không đóng ([Dialog.md](../Components/Dialog.md)). Đóng hộp mà không xoá thì focus về nút đã mở. Xoá xong thì dòng biến mất và chế độ chọn kết thúc, nên focus về vùng cuộn của lưới.
- Hộp xác nhận đang chạy: nút hành động `loading`, Huỷ `disabled`, bấm lặp chỉ chạy một lần (AC-07.8).
- Nhập: nút Nhập chỉ icon mở [ImportDialog.md](../Components/ImportDialog.md) — focus, phím theo mục *Accessibility* của spec đó; đóng thì focus về nút Nhập, hay về nút `…` khi Nhập đang gộp trong đó. Toast kết quả không lấy focus; nút *Tải dòng lỗi* của toast tới được bằng `Tab` theo [Toast.md](../Components/Toast.md).

### Nhập và Xuất

Theo [ADR-0158](../../adr/0158-nhap-tep-dung-chung-dinh-nghia-anh-xa-dong-sang-lenh-tao-co-san-them-tep-mau-va-kiem-truoc-khong-ghi-thuc-hien-van-chay-nen-chi-them-moi-hop-nhap-chung-nhan-nguon-qua-ham.md) quyết định 26 (Nhập) và 34 (Xuất). Màn chỉ ghép component Core và khai cấu hình; nguồn nhập, xuất trong bộ nhớ là mã của module. **Luật nghiệp vụ không chép vào đây** — nó ở [`business-rules.md`](../../../spec/sample-catalog/business-rules.md): US-14, US-12, BR-24, BR-28…BR-34, §7.4 (cột của tệp nhập, tệp xuất, tệp mẫu), TB-24…TB-33. Dữ liệu và hành động của luồng nhập ở [`ui-spec.md`](../../../spec/sample-catalog/ui-spec.md).

**Nhập** — nút Nhập chỉ icon của Toolbar mở form [ImportDialog.md](../Components/ImportDialog.md): một ô chọn tệp, nút *Tải tệp mẫu*, [Huỷ] [Nhập]. Form chờ trong lúc nhập rồi đóng; xong thì lưới tải lại và hiện toast kết quả — luồng chung ở [Toolbar.md](../Components/Toolbar.md) đoạn *Nhập từ tệp — luồng của nơi dùng*. Màn chỉ khai cấu hình dưới và lệnh tải lại lưới giữ trang:

| Trường cấu hình | Giá trị ở màn này |
| --- | --- |
| `source` | Nguồn trong bộ nhớ của module, trả đúng kiểu của khuôn (quyết định 26): tệp mẫu `hoc-sinh-mau-nhap.xlsx` (BR-33), nhập theo BR-28…BR-34. Cấp `limits` — 20 MB, 50.000 dòng (BR-28) — để chặn sớm ở máy khách. Có cấp tệp dòng lỗi (`downloadResultFile`) không thì kiến trúc sư chốt cùng định dạng tệp; không cấp thì toast kết quả không có nút *Tải dòng lỗi* |
| `extensions` | `.csv`, `.xlsx`, `.xls` — `accept` của hộp chọn tệp; nhiều hơn nguồn HTTP theo khuôn (`.xlsx`, `.csv`), vì module đọc tệp trong trình duyệt (quyết định 26, ADR-0158 *Tiêu cực*) |
| `fields` | Khai báo trường của học sinh (quyết định 35) — bảng dưới. Chính danh sách này nuôi form *Thêm*, tệp mẫu, cột tệp xuất, tệp dòng lỗi |

**Khai báo trường** — đúng mười hai cột và thứ tự của §7.4; Khối không có. `key` là tên trường trên dây của lệnh tạo, tức trường của `StudentInput` ở `src/FE/src/app/modules/sample-catalog/students/models/student.model.ts`, chuỗi `export type StudentInput = Omit<Student, 'id' | 'grade'>;`. `labelKey` là **cùng khoá nhãn ô của form** M-02, như bảng `FIELD_LABEL_KEY` cùng tệp. Cả hai đọc 2026-11-17. `required` là *cột bắt buộc* của §7.4: cột có giá trị mặc định là tuỳ chọn trong tệp dù ô bắt buộc trên form (quyết định 36). Tệp nhập nhận tiêu đề là nhãn hay `key` (AC-14.6a); giá trị cột `choice`, `boolean` nhận nhãn hay mã.

| Nhãn (§7.4) | `key` | `labelKey` | `type` | `required` | Mã → khoá nhãn |
| --- | --- | --- | --- | --- | --- |
| Mã học sinh | `code` | `sampleCatalog.students.form.field.code` | `text` | có | — |
| Họ tên | `name` | `sampleCatalog.students.form.field.name` | `text` | có | — |
| Ngày sinh | `birthDate` | `sampleCatalog.students.form.field.birthDate` | `date` | có | — |
| Giới tính | `gender` | `sampleCatalog.students.form.field.gender` | `choice` | có | `male` → `sampleCatalog.students.gender.male` · `female` → `.female` |
| Lớp | `className` | `sampleCatalog.students.form.field.class` | `text` | có | — Hai mươi mốt lớp là dữ liệu, không phải mã có nhãn dịch; luật BR-06 kiểm, lỗi TB-28 nêu giá trị nhận |
| Trạng thái | `status` | `sampleCatalog.students.form.field.status` | `choice` | không | `studying` → `sampleCatalog.students.status.studying` · `left` → `.left` · `onHold` → `.onHold` |
| Số điện thoại | `phone` | `sampleCatalog.students.form.field.phone` | `text` | có | — |
| Email | `email` | `sampleCatalog.students.form.field.email` | `text` | không | — |
| Địa chỉ | `address` | `sampleCatalog.students.form.field.address` | `text` | không | — |
| Ngày nhập học | `enrollmentDate` | `sampleCatalog.students.form.field.enrollmentDate` | `date` | không | — |
| Đồng ý nhận thông báo | `consent` | `sampleCatalog.students.form.field.consent` | `boolean` | không | `true` → `sampleCatalog.students.detail.consentYes` · `false` → `.consentNo` |
| Ghi chú | `note` | `sampleCatalog.students.form.field.note` | `text` | không | — |

**Nhãn cột Trạng thái — chốt `Trạng thái`.** Trường trên dây là `status`, một trường ba mã. Trên form *Thêm*, nó hiện bằng công tắc *Đang theo học* cộng nhóm *Trạng thái*, nhưng công tắc không phải trường riêng. Cột tệp đi theo trường, nên nhãn là khoá nhãn của chính trường đó, `form.field.status` — *Trạng thái*. Giá trị nhận là ba nhãn trạng thái của §3. Lấy *Đang theo học* làm nhãn thì cột chỉ nói được có/không, mất *Bảo lưu* và *Đã nghỉ*.

- Nút Nhập hiện khi có `sample-catalog.students.import`, thiếu thì **ẩn** (không vô hiệu) — bảng *Phân quyền theo nút* ([ADR-0159](../../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 7).
- Nhập xong có dòng được thêm thì lưới tải lại, **giữ trang**, giữ tìm, lọc, sắp xếp. Dòng mới có thể không hiện nếu không khớp lọc hay nằm ở trang khác. Không dòng lỗi: toast *Đã thêm N dòng*. Có dòng lỗi hay cột bị bỏ qua: toast có nút hành động, tự tắt sau 10 giây (2026-11-18; trước đó ở lại tới khi đóng), nêu số dòng lỗi và tên cột bị bỏ qua, kèm nút *Tải dòng lỗi* khi có tệp dòng lỗi. Lỗi cả tệp: hộp thông báo lỗi chuẩn.
- Đang nhập: form chờ, nút *Nhập* chữ *Đang xử lý*, không đóng được tới khi xong (ImportDialog). Lỗi cả tệp — TB-25, TB-26, TB-32, TB-33 — hiện dưới ô Tệp; chọn tệp khác thì xoá lỗi.
- Nhập mất khi tải lại trang như mọi thay đổi dữ liệu mẫu (BR-01).
- Cột ngoài §7.4 — Khối, cột gõ sai — là **cảnh báo** TB-31, không chặn (AC-14.8). Thiếu cột bắt buộc hay cột lặp là lỗi cả tệp TB-26 (AC-14.7, 14.9).

**Xuất** — `export.formats` khai ba định dạng theo thứ tự `csv`, `xlsx`, `xls` ([Toolbar.md](../Components/Toolbar.md) đoạn *Chọn định dạng Xuất*). Nút Xuất chỉ icon kèm mũi tên ▾. Chọn một định dạng thì `actionTriggered` mang `format`; service bộ nhớ nhận định dạng, vẫn trả `HttpResponse<Blob>` kèm `Content-Disposition`, trang vẫn lưu tệp như hôm nay (quyết định 34).

- Phạm vi theo luật đang có: theo bộ lọc khi không chọn, theo dòng chọn (*Xuất N*), theo bộ lọc ở *tất cả kết quả* — không đổi theo định dạng.
- **Cả ba định dạng vô hiệu hoá ô công thức** (quyết định 34, BR-34). Đây là luật của tệp, không thấy được trên màn.
- Cột của tệp là mười hai cột của §7.4, tiêu đề là nhãn — **không còn cột Khối**, chỉ còn Lớp (BR-24). Tệp xuất nhập lại được nguyên vẹn.
- Toast xuất xong giữ TB-18 cho cả ba định dạng.

### Câu chữ

Cột *Nguồn* ghi mã `TB-NN` ở [`business-rules.md`](../../../spec/sample-catalog/business-rules.md) §8: mã chỉ cho ý, câu đi theo khuôn *Chờ duyệt:* tới khi người dùng duyệt ([Screen.md](../Templates/Screen.md) §2). Câu không có nguồn ghi: lấy thẳng từ ui-spec, business-rules §3, hay quyết định đã chốt (ADR-0155, người dùng 2026-11-17), nên không mang tiền tố. Câu của component Core (Bộ lọc, Xoá hết, Áp dụng, Cài đặt bảng, Xuất, *Xuất N*, Bỏ chọn, N đã chọn, Chọn tất cả, câu đọc của lưới và phân trang, chế độ xem) do component chủ sở hữu khai ở khoá `chung.*` — màn chỉ truyền tham số, không khai lại.

| Phần tử | Câu hiển thị | Khoá i18n | Nguồn |
| --- | --- | --- | --- |
| Tiêu đề màn, tên tab trình duyệt, mục *Học sinh* của đường dẫn | Học sinh | `sampleCatalog.students.title` | ADR-0155 quyết định 2 |
| Mô tả dưới tiêu đề | *Chờ duyệt:* Danh mục học sinh mẫu để kiểm tra component: tìm, lọc, chọn nhiều, xuất và xem chi tiết. | `sampleCatalog.students.description` | — |
| Nhóm menu · mục menu · mục *Danh mục* của đường dẫn | Danh mục · Học sinh | `menu.sample-catalog` · `menu.sample-catalog-students` | ADR-0155 quyết định 2 |
| Nút chính — "Thêm mới" không `…` (người dùng chốt 2026-11-17); hộp thoại hay trang nó mở nêu "Thêm học sinh" ở tiêu đề | Thêm mới | `sampleCatalog.students.action.add` | — |
| Ô tìm — một khoá cho placeholder và tên truy cập | *Chờ duyệt:* Tìm theo mã hoặc họ tên | `sampleCatalog.students.search.label` | BR-16 |
| Tiêu đề panel lọc | *Chờ duyệt:* Lọc học sinh | `sampleCatalog.students.filter.title` | — |
| Nhãn bốn trường lọc | Lớp · Khối · Trạng thái · Giới tính | `sampleCatalog.students.filter.class` · `.grade` · `.status` · `.gender` | ui-spec §2.3 |
| Lựa chọn "Tất cả" của Giới tính | Tất cả | `sampleCatalog.students.filter.all` | BR-17 |
| Placeholder ô chọn lớp (lọc và form dùng chung) | *Chờ duyệt:* Gõ tên lớp để tìm | `sampleCatalog.students.form.classPlaceholder` | — |
| Tiêu đề cột | Mã học sinh · Họ tên · Ngày sinh · Giới tính · Lớp · Khối · Trạng thái · Ngày nhập học · Số điện thoại · Email · Địa chỉ | `sampleCatalog.students.column.code` · `.name` · `.birthDate` · `.gender` · `.class` · `.grade` · `.status` · `.enrollmentDate` · `.phone` · `.email` · `.address` | ui-spec §2.2 |
| Giá trị giới tính (danh sách, form, chi tiết, tệp xuất) | Nam · Nữ | `sampleCatalog.students.gender.male` · `.female` | business-rules §3 |
| Nhãn trạng thái (danh sách, chi tiết, bộ lọc, form, tệp nhập và xuất) | Đang học · Đã nghỉ · Bảo lưu | `sampleCatalog.students.status.studying` · `.left` · `.onHold` | business-rules §3 |
| `caption` của bảng (ẩn thị giác), truyền vào input `label` của `DataGrid` | *Chờ duyệt:* Danh sách học sinh | `sampleCatalog.students.table.caption` | — |
| Mục menu dòng | Xem chi tiết · Sửa… · Xoá | `sampleCatalog.students.action.view` · `.edit` · `.delete` | AC-10.1; `…` theo hàng 42 bảng dịch — mục mở hộp xác nhận (Xoá) không `…` |
| `aria-label` nút tràn ở dòng | *Chờ duyệt:* Hành động khác cho học sinh {{name}} | `sampleCatalog.students.row.menuLabel` | — |
| Lý do vô hiệu của Xuất khi 0 dòng — màn chưa thay được câu chung của `Toolbar` (*Cần chốt* 2) | Câu của khoá chung | `chung.thanhCongCu.xuatTrong` — của Core, màn không khai | TB-15 — chưa áp |
| Toast xuất xong | *Chờ duyệt:* Đã xuất {{n}} học sinh. | `sampleCatalog.students.export.success` | TB-18 |
| Tên ba định dạng Xuất — `labelKey` của `export.formats`; tên không kèm động từ, `Toolbar` ghép *Xuất …* ở menu `…` | *Chờ duyệt:* CSV (.csv) · *Chờ duyệt:* Excel (.xlsx) · *Chờ duyệt:* Excel 97–2003 (.xls) | `sampleCatalog.students.export.format.csv` · `.xlsx` · `.xls` | ADR-0158 quyết định 34 |
| Nút Nhập — câu của Core, màn không khai lại | Câu của khoá chung — có `…` vì mở hộp chọn tệp | `chung.thanhCongCu.nhap` | Toolbar.md, mục *Nhãn mở thêm bước kết thúc bằng `…`* |
| Tên cột của tệp mẫu, tệp dòng lỗi — `labelKey` của `fields` | Dùng lại nhãn ô của form, nhãn giới tính, trạng thái, Có · Không | Bảng *Khai báo trường* ở mục *Nhập và Xuất* | ADR-0158 quyết định 35; §7.4 |
| Câu của form nhập và toast ứng với TB-24, TB-31 | Câu chung, không phải câu riêng của màn | `chung.nhapTep.saiDuoi` — [ImportDialog.md](../Components/ImportDialog.md) *Khoá i18n* · `chung.nhapTep.cotBoQua` — [Toolbar.md](../Components/Toolbar.md) đoạn *Nhập từ tệp — luồng của nơi dùng* | *Cần chốt* 14 |
| Câu ứng với TB-25 (không đọc được), TB-32, TB-33, TB-29 | Câu của mã lỗi ở nhánh `loi.*` | `loi.CORE.VALIDATION.FAILED` · `loi.CORE.FILE.TOO_LARGE` · `loi.CORE.IMPORT.TOO_MANY_ROWS` · `loi.CORE.IMPORT.DUPLICATE_ROW` | *Cần chốt* 14 |
| Câu lỗi từng ô ứng với TB-28, TB-30 và lỗi trường của form (TB-08…TB-13, TB-23) | Câu của mã lỗi mà nguồn trả cho ô đó | Nhánh `loi.*` — mã do nguồn của module chọn | *Cần chốt* 14 |
| Kết quả nhập ứng với TB-27; nút tải | Câu chung của luồng nhập | `chung.nhapTep.daThem` · `.ketQua` · `.taiDongLoi` | *Cần chốt* 14 |
| Hộp xác nhận Xoá hàng loạt — tiêu đề (`confirmKey` của `bulk`; nút xác nhận mang nhãn `action.delete`, nút Huỷ `chung.huy`) | *Chờ duyệt:* Xoá {{n}} học sinh? Không thể hoàn tác. | `sampleCatalog.students.delete.confirmMany` | TB-05 |
| Hộp xác nhận Xoá một dòng — tiêu đề | *Chờ duyệt:* Xoá học sinh {{name}} ({{code}})? Không thể hoàn tác. | `sampleCatalog.students.delete.confirmOne` | TB-05 |
| Toast xoá xong (một dòng hay hàng loạt, `n` ≥ 1) | *Chờ duyệt:* Đã xoá {{n}} học sinh. | `sampleCatalog.students.delete.done` | TB-03 |
| Toast khi chọn quá trần — chờ Core, xem *Cần chốt* 1 | *Chờ duyệt:* Chỉ chọn tối đa 100 học sinh một lần. | Chưa khai — chờ *Cần chốt* 1 | TB-14 |
| Rỗng — chưa có học sinh: tiêu đề · mô tả · nút (nút dùng khoá của nút chính, *Cần chốt* 5) | *Chờ duyệt:* Chưa có học sinh. · *Chờ duyệt:* Tải lại trang để nạp lại dữ liệu mẫu, hoặc thêm học sinh mới. · Thêm mới | `sampleCatalog.students.empty.title` · `.description` · `sampleCatalog.students.action.add` | TB-20, AC-01.10 |
| Rỗng — không có kết quả theo tìm hay lọc: tiêu đề · mô tả · nút | *Chờ duyệt:* Không có học sinh phù hợp. · *Chờ duyệt:* Đổi từ khoá hoặc bộ lọc để xem lại danh sách. · *Chờ duyệt:* Xoá tìm kiếm và bộ lọc | `sampleCatalog.students.noResults.title` · `.description` · `.clear` | TB-21 |
| Khối lỗi tải danh sách — tiêu đề (nút "Thử lại" là `chung.thuLai`); không tái hiện được, xem mục *Trạng thái* | *Chờ duyệt:* Không tải được danh sách học sinh | `sampleCatalog.students.error.loadFailed` | — |

### Trạng thái

Lưới giữ trạng thái trong một biến `state` ([DataGrid.md](../Components/DataGrid.md) mục *Trạng thái*): `loading-first` · `loading` · `ready` · `empty` · `empty-filtered` · `error`; không ca nào đổi kích thước hay vị trí khung lưới, Toolbar, Pagination.

- **mặc định** (`ready`): 20 dòng, `Pagination` báo tổng và số trang (AC-01.1); thao tác dòng luôn hiện.
- **đang tải:**
  - *lần đầu* — `loading-first`: thân lưới trống cùng chiều cao vùng cuộn, tiêu đề cột giữ, `aria-busy`; hàng giữ chỗ chỉ hiện khi việc tải kéo quá khoảng trễ của LW14 ([Skeleton.md](../Components/Skeleton.md) mục *Thời gian*). Không bao giờ hiện câu "Chưa có học sinh" lúc này (AC-01.9). Độ trễ giả là một hằng của service, *Cần chốt* 6.
  - *đổi trang, cỡ trang, sắp xếp, tìm, lọc, chế độ xem* — `loading`: giữ dòng cũ, mờ, nút Pagination `aria-disabled`.
  - *xoá đang chạy (một dòng hay hàng loạt)* — nút của đúng hành động `busy` (bề rộng giữ), lưới và lựa chọn không khoá.
- **rỗng — chưa có học sinh** (`empty`): `EmptyState` `first-use` cỡ md, nút `primary` "Thêm mới" (*Cần chốt* 5) mở form Thêm (M-02). Ca này chỉ gặp sau khi xoá hết 200 học sinh (AC-01.10); tải lại trang thì dữ liệu mẫu trở lại. Pagination giữ khung.
- **rỗng — tìm hay lọc không ra** (`empty-filtered`): `EmptyState` `no-results`, nhắc điều kiện (chip và ô tìm vẫn hiện), nút `secondary` "Xoá tìm kiếm và bộ lọc" đưa về mặc định (AC-02.4). **Không** mời thêm học sinh ở ca này. Hai ca có câu và nút khác nhau, như AC-02.9 đòi.
- **lỗi** (`error`): `errorTemplate` — `EmptyState` `error` cỡ md, nút "Thử lại" (giữ trang đang xem), tiêu đề cột giữ, Pagination giữ khung và vô hiệu. 🛑 **Không tái hiện được trên module này**: dữ liệu giả trong bộ nhớ không có đường nào trả lỗi tải danh sách ([`business-rules.md`](../../../spec/sample-catalog/business-rules.md) §2, ADR-0155 *Tiêu cực*). Trạng thái vẫn khai để màn dùng đủ `errorTemplate`; hồi quy ca này không kiểm được ở đây. 403 và 429 không áp dụng (không có tầng HTTP, không kiểm quyền).
- **trang vượt trang cuối:** xoá hết dòng của trang cuối thì store lùi về trang cuối còn dòng, không hiện trang trống (AC-04.10); URL mang `page` quá số trang được xử lý như màn Core.
- **kiểm tra dữ liệu:** không áp dụng — màn không có form. Ô tìm nhận mọi ký tự như chữ thường, không báo lỗi (AC-02.8).
- **chế độ xem:** dấu "*" khi tìm, lọc, sắp xếp, cột hay cỡ trang lệch chế độ xem đã lưu; chế độ xem lưu ở máy chủ dev nên còn sau khi tải lại, khác dữ liệu học sinh (BR-01).
- **chọn dòng:**
  - *chưa chọn* — cột chọn hiện, nút Xoá hàng loạt vô hiệu, nút Xuất ghi "Xuất" (chỉ icon kèm ▾).
  - *đang chọn* — Toolbar đổi nội dung cùng chiều cao; "Xuất N" theo đúng dòng đã chọn; chọn giữ qua đổi trang và đổi sắp xếp (AC-06.4, 06.5), bị bỏ khi đổi tìm hay lọc (AC-06.6).
  - *chọn tất cả N kết quả* — chỉ Xuất dùng được, nhãn "Xuất", nút Xoá hàng loạt vô hiệu kèm lý do `chung.thanhCongCu.hangLoatTatCa` (AC-06.9).
  - *quá trần 100* — 🛑 chờ Core, *Cần chốt* 1.
  - *sau Xoá hàng loạt xong* — chế độ chọn kết thúc, danh sách tải lại giữ trang.

### Responsive

Toolbar và Pagination gộp theo truy vấn **vùng chứa** của chính chúng ([Toolbar.md](../Components/Toolbar.md), [Pagination.md](../Components/Pagination.md) mục *Responsive*), nên cột *Hành vi* dưới đây là suy diễn từ ngưỡng đó cộng bề rộng vùng nội dung của khung — chưa đo trên bản chạy.

| Khung nhìn | Hành vi |
| --- | --- |
| 1440 | Dải điều hướng mở đủ. Toolbar một hàng đủ nhóm: trái ô tìm, Bộ lọc, chế độ xem, chip; phải Nhập (icon), Xuất (icon kèm ▾, mở menu ba định dạng), nút Xoá hàng loạt, Cài đặt bảng, vạch ngăn, "Thêm mới". Tám cột hiện vừa khung; cột "Họ tên" lấp phần dư |
| 1024 | Dải điều hướng tự thu hẹp dưới `$bp-nav` ([DESIGN.md](../DESIGN.md) §6.3). Vùng chứa hẹp lại nên Nhập, ba mục "Xuất {định dạng}" và nút Xoá hàng loạt gộp vào menu "…"; ô tìm, Bộ lọc, Cài đặt bảng, "Thêm mới" ở lại. Cột vừa hoặc vượt khung: cuộn ngang trong vùng lưới |
| 749 | Dưới `$bp-md`. "Thêm mới" chỉ còn icon `add`, giữ tên truy cập đầy đủ; ô tìm co lại; chip tràn thì "+n". Cột chọn, cột mã ghim trái, cột hành động ghim phải; các cột còn lại cuộn ngang. Pagination rút gọn theo vùng chứa |
| 390 | Dải điều hướng thành ngăn kéo ([AppShell.md](../Components/AppShell.md)). Nút chế độ xem chỉ còn mũi tên, chip còn "+n"; Pagination bỏ ô cỡ trang (cỡ trang không đổi được ở khổ này — hành vi của Core). Chế độ chọn: nút chỉ còn icon, chữ giữ làm tên truy cập. Vẫn cuộn ngang trong vùng lưới, không phần tử Toolbar nào chồng nhau |

🛑 **"Ẩn" đi đâu:** không cột nào bị ẩn vì hẹp — màn nhỏ cuộn ngang. Ba cột ẩn mặc định (Số điện thoại, Email, Địa chỉ) là lựa chọn của chế độ xem chứ không phải của khổ màn; thông tin đó luôn có ở tab Thông tin của M-03 và trong tệp xuất.

### Icon

Dùng icon đã có ở [Icons.md](../Icons.md) §5: `add` (Thêm mới), `search`, `filter`, `clear-filter`, `decline` (gỡ chip, Bỏ chọn), `upload` (Nhập), `download` (Xuất), `table-column` (Cài đặt bảng), `overflow` (nút tràn dòng, menu "…" của Toolbar), `edit` (Sửa…), `delete` (Xoá), `refresh` (Thử lại). Menu của module: `folder` (Danh mục), `education` (Học sinh). Icon sắp xếp do `DataGrid`, icon trang do `Pagination`, icon trạng thái do `core-tag` tự mang.
### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Core thiếu — chọn thứ 101 (BR-20, AC-06.8, TB-14).** Nghiệp vụ đòi dòng thứ 101 **không được chọn** và hiện TB-14. `DataGrid` chỉ có `bulkLimit`: vượt trần thì nút hàng loạt vô hiệu kèm lý do, **lưới vẫn cho chọn**; không có cơ chế từ chối chọn và không có chỗ phát thông điệp. Module không tự dựng cơ chế (ADR-0155 quyết định 15). Hai đường: (a) Core mở rộng `DataGrid` — việc của `design-expert` sửa [DataGrid.md](../Components/DataGrid.md) rồi `frontend-expert`; (b) module theo hành vi Core và `ba-analyst` đổi BR-20, AC-06.8, TB-14 thành "vượt 100 thì nút hàng loạt và *Xuất N* vô hiệu kèm lý do". Chưa chọn. Người trả lời: người dùng.
2. **Core thiếu — màn thay câu lý do Xuất khi trống (AC-12.7, TB-15).** Core vô hiệu nút Xuất khi 0 dòng, lý do ở tooltip là câu chung khai cứng trong `Toolbar` (`src/FE/src/app/shared/components/toolbar/toolbar-actions.ts`, chuỗi `{ key: 'chung.thanhCongCu.xuatTrong' }`, đối chiếu 2026-11-17); không có tham số cho màn đổi câu, nên mã dùng câu chung, không dùng TB-15. AC-12.7 viết thêm "bấm Xuất thì không tải, hiện TB-15" — khác chữ "nút vô hiệu kèm lý do". Chưa chọn. Người trả lời: người dùng.
3. **Cột tệp xuất cố định (BR-24) lệch khuôn Core.** [ListScreen.md](../Templates/ListScreen.md) §3 điều 5 đòi tệp xuất theo cột đang hiện; BR-24 đòi cột cố định, không theo cột ẩn (AC-12.6). Spec theo nghiệp vụ (bậc 1) vì tệp là giả do FE tạo, không qua hợp đồng xuất của Core. Người dùng xác nhận đây là ngoại lệ có chủ đích của module ví dụ.
4. **Menu dòng có "Xem chi tiết".** Khuôn Core và [10-nguoi-dung.md](./10-nguoi-dung.md) không vẽ nút xem riêng — lối vào chi tiết là liên kết ở ô định danh. AC-10.1 đòi mục "Xem chi tiết" trong menu dòng, nên màn có **cả hai** đường vào; mục này nằm trong menu chứ không thành nút. Người dùng xác nhận.
5. **Nhãn nút ở trạng thái rỗng lần đầu.** AC-01.10 và TB-20 viết nút "Thêm học sinh"; mã dùng chung khoá `sampleCatalog.students.action.add` ("Thêm mới") cho nút chính và nút `first-use`, như Core (`src/FE/src/app/modules/sample-catalog/students/pages/student-list/student-list.page.html`, chuỗi `'sampleCatalog.students.action.add' | translate`, đối chiếu 2026-11-17). Giữ "Thêm mới" thì `ba-analyst` sửa AC-01.10, TB-20; giữ "Thêm học sinh" thì thêm một khoá riêng cho nút `first-use`. Người trả lời: người dùng.
6. **Độ trễ giả và hàng giữ chỗ.** Service giả có một độ trễ hằng số. Muốn người kiểm tra thấy hàng giữ chỗ (`Skeleton`) thì độ trễ phải vượt khoảng trễ LW14; nếu không, chỉ thấy thân trống rồi dòng thật. Người trả lời: người dùng chọn có muốn thấy hàng giữ chỗ không; `frontend-expert` đặt hằng.
7. **Không còn.** Hành động *Chuyển nghỉ học* đã bỏ khỏi module (người dùng thu hẹp 2026-11-17), nên không cần icon cho nó.
8. **Cột sắp xếp được.** Nghiệp vụ nêu sắp xếp cho Mã, Họ tên, Ngày sinh, Giới tính, Lớp, Trạng thái, Email (AC-04.1…04.6). Khối, Ngày nhập học, Số điện thoại, Địa chỉ không có AC; spec để **không** sắp xếp được. `ba-analyst` xác nhận.
9. **Tông trong màn:** tông `success`/`warning`/`none` cho ba trạng thái — đã quyết ở spec này theo luật một màu một nghĩa của Core, người dùng xem lại khi có màn thật.
10. **Core thiếu — khoá cột không phải định danh trong Cài đặt bảng (AC-05.2).** AC-05.2 đòi "Mã học sinh" và "Họ tên" luôn hiện. Core chỉ khoá cột định danh: `DataGrid` suy `locked` từ `identifier` (`src/FE/src/app/shared/components/data-grid/data-grid-columns.ts`, chuỗi `locked: !!c.identifier`), màn theo cùng luật (`src/FE/src/app/modules/sample-catalog/students/pages/student-list/student-list.page.ts`, chuỗi `const SETTINGS_COLUMNS`) — nên hôm nay "Họ tên" ẩn được (đối chiếu 2026-11-17). Chưa chọn. Người trả lời: người dùng.
11. **Core thiếu — tham số cột ẩn mặc định của `columnLayoutSource`.** Ba cột ẩn mặc định (ui-spec §2.4) cần bố cục mặc định khác "mọi cột hiện"; `columnLayoutSource` không nhận tham số đó (`src/FE/src/app/shared/components/list-view/list-view-columns.ts`, chuỗi `export function columnLayoutSource(`), nên màn tự dựng nguồn cột cùng phép chuẩn hoá (tệp page nêu ở *Cần chốt* 10, chuỗi `const HIDDEN_BY_DEFAULT`, đối chiếu 2026-11-17). Chưa chọn. Người trả lời: người dùng.
12. **Không còn.** Luật nhập đã có ở `business-rules.md`: US-14, BR-28…BR-34, §7.4, TB-24…TB-33; `ui-spec.md` M-05. Hai điểm `ba-analyst` nhờ spec màn chốt đã chốt ở mục *Nhập và Xuất*. Khoá và khoá nhãn của từng trường ở bảng *Khai báo trường* — đây là chỗ AC-14.6a tham chiếu. Nhãn cột Trạng thái giữ *Trạng thái*.
13. **Không còn.** Cột tệp xuất là mười hai cột của §7.4, không Khối (BR-24). Tên ba định dạng ở *Câu chữ* là đề xuất, chờ duyệt cùng các câu khác.
14. **Đã chốt (2026-11-17):** câu của luồng nhập là câu chung, vì luồng dùng chung cho nhiều danh mục; màn không có câu riêng. `ba-analyst` sửa phía `business-rules.md` song song.
    - TB-24, TB-31 lấy câu chung của luồng nhập (`chung.nhapTep.*`, [Toolbar.md](../Components/Toolbar.md) đoạn *Nhập từ tệp — luồng của nơi dùng*). TB-25, TB-26 theo câu của mã lỗi cả tệp ở hộp thông báo lỗi chuẩn (`loi.CORE.VALIDATION.FAILED`, `loi.CORE.IMPORT.COLUMNS_MISMATCH`).
    - TB-27 dùng hai con số của khuôn: *Đã thêm N dòng*, *M dòng không được thêm*. Khuôn không đếm riêng dòng trùng mã; mỗi dòng trùng mã vẫn hiện riêng trong lưới dòng lỗi.
    - TB-32 theo câu `loi.CORE.FILE.TOO_LARGE`.
    - TB-29 theo câu `loi.CORE.IMPORT.DUPLICATE_ROW`, không tham số.

---

## Thêm / Sửa học sinh (`/sample-catalog/students/new`, `/sample-catalog/students/:id/edit`)

**Trang riêng, không hộp thoại.** Form có mười ba ô nhập chia ba nhóm (nhóm Học tập có ô hiện theo công tắc, nhóm cuối có ô nhiều dòng). [Dialog.md](../Components/Dialog.md) mục *Khi nào dùng* dành hộp thoại cho form ngắn dưới khoảng bảy trường và chặn form chia nhóm; [ObjectPage.md](../Components/ObjectPage.md) nhận "form tạo, sửa dài — trang riêng". Tuyến literal `new` khai trước tuyến tham số `:id` (ADR-0155 quyết định 7: tuyến form chỉ có khi spec màn chọn trang). Thêm và Sửa **cùng một trang**, khác ở tiêu đề, giá trị ban đầu và ô Mã chỉ đọc khi Sửa. Ô của form là khai báo trường của học sinh (mục *Nhập và Xuất*, ADR-0158 quyết định 35); *Khối* chỉ để xem, không thuộc khai báo.

### Sơ đồ bố cục

```text
- Khung ứng dụng — 00-khung-ung-dung.md
  - main — cuộn dọc bình thường (không phải màn danh sách), đệm theo AppShell.md
    - PageHeader (placement content) — [corePageBack] → nơi đã mở form (danh sách giữ truy vấn, hay chi tiết); đường dẫn "Danh mục" (không liên kết) › "Học sinh" (về danh sách, giữ truy vấn) › tiêu đề trang
      - tiêu đề: "Thêm học sinh" · "Sửa học sinh {mã}" (mã bất biến nên tiêu đề không đổi khi đang gõ); KHÔNG nhóm hành động — nút kết thúc ở thanh chân
    - ObjectPage navigation="anchors" — không khối tóm tắt, không ghim; thanh neo ba phần
      - phần "Thông tin cơ bản" — core-grid hai cột từ ngưỡng vùng chứa của Layout.md, một cột khi hẹp; gap lớn
        - FormField required "Mã học sinh" — coreInput text; Sửa: readonly (không sửa được, BR-02)
        - FormField required "Họ tên" — coreInput text
        - FormField required "Ngày sinh" — DatePicker một ngày (dd/mm/yyyy)
        - RadioGroup required "Giới tính" — Nam · Nữ, orientation horizontal; Thêm: chưa chọn; lỗi dưới cả nhóm (RadioGroup.md)
      - phần "Học tập"
        - FormField required "Lớp" — Combobox single, searchMode local, 21 lớp; gõ "9a" thu về 9A1–9A3 (AC-08.19); giá trị ngoài danh sách bị bỏ khi rời ô
        - FormField "Khối" — coreInput readonly, theo lớp; trống tới khi chọn lớp
        - Switch "Đang theo học" — labelPosition top; Thêm: bật
        - RadioGroup required "Trạng thái" — Đã nghỉ · Bảo lưu; CHỈ hiện khi công tắc tắt; bật lại thì ẩn và bỏ giá trị đã chọn (AC-08.15)
        - FormField required "Ngày nhập học" — DatePicker; Thêm: hôm nay (`[Đ]` theo đề xuất)
      - phần "Liên hệ và ghi chú"
        - FormField required "Số điện thoại" — coreInput text, inputmode tel
        - FormField "Email" — coreInput text, inputmode email
        - FormField "Địa chỉ" — coreInput text, span cả hàng
        - Checkbox "Đồng ý nhận thông báo" — một ô tick, không bắt buộc, chưa tích khi Thêm
        - FormField "Ghi chú" — textarea[coreInput] maxlength 500, counter bật, span cả hàng
      - [coreObjectPageFooter] — core-action-bar dính đáy vùng cuộn
        - nhóm trái: nút thông báo của form (chỉ khi còn lỗi, đếm lỗi, bấm một tin là tới ô)
        - nhóm phải: Button secondary "Huỷ" rồi Button primary "Lưu" (type submit, form gắn với <form> bọc cả ba phần); nút chính ngoài cùng phải
  - lớp nổi (tầng 5) — Dialog xác nhận hỏi bỏ thay đổi (TB-17), Toast
```

Không `Alert` ở đầu trang: lỗi duy nhất sinh từ phía service — mã trùng — gắn thẳng vào ô Mã (AC-08.5).

**Accessibility — focus và thứ tự Tab.**

- Mở trang: focus vào ô nhập đầu tiên sửa được — "Mã học sinh" khi Thêm, "Họ tên" khi Sửa (mở form là để nhập, như hộp thoại có form).
- Thứ tự Tab = thứ tự nhìn: nút quay lại → đường dẫn → thanh neo → các ô từ trên xuống, trái sang phải → nút thông báo (nếu có) → Huỷ → Lưu. Ô "Khối" chỉ đọc không nhận Tab; nhóm "Trạng thái" nằm sau công tắc và chỉ vào thứ tự Tab khi đang hiện.
- Công tắc tắt/bật không dời focus; nhóm "Trạng thái" hiện ra ngay sau công tắc.
- `Enter` trong ô một dòng gửi form (Lưu); trong ô nhiều dòng `Enter` xuống dòng.
- Bấm Lưu mà không hợp lệ: không lưu, lỗi hiện ở thông điệp dưới từng ô (icon cộng chữ, không chỉ viền đỏ), nút thông báo của thanh chân đếm lỗi, **focus về ô lỗi đầu** (AC-08.4, AC-09.8). Bấm một tin trong danh sách thì focus tới đúng ô.
- Huỷ khi chưa đổi gì: về ngay. Đã đổi: hộp xác nhận mức `ask` — **[Ở lại] rồi [Bỏ thay đổi]**, focus lúc mở vào **Ở lại**, `Esc` = Ở lại. Rời trang bằng đường khác (nút quay lại, đường dẫn, menu, nút Back của trình duyệt) khi còn thay đổi chưa lưu thì `unsavedChangesGuard` hỏi bằng khoá chung `chung.roiTrang.*` — *Cần chốt* 2.
- Lưu `loading` (`aria-busy`), bấm lặp bị bỏ qua (AC-08.21); Huỷ `disabled` lúc đang lưu.

### Câu chữ

Khoá dùng chung ở bảng của danh sách (nhãn trạng thái, giới tính, tiêu đề trang, đường dẫn) không lặp lại ở đây. Nút "Lưu", "Huỷ" dùng khoá chung `chung.luu`, `chung.huy`; chữ của thanh chân (nút thông báo, đếm lỗi) ở `chung.thanhThaoTac.*`.

| Phần tử | Câu hiển thị | Khoá i18n | Nguồn |
| --- | --- | --- | --- |
| Tiêu đề trang Thêm · Sửa | *Chờ duyệt:* Thêm học sinh · *Chờ duyệt:* Sửa học sinh {{code}} | `sampleCatalog.students.form.titleCreate` · `.titleEdit` | ui-spec §1 |
| Tên ba phần (thanh neo, tiêu đề phần) | *Chờ duyệt:* Thông tin cơ bản · Học tập · Liên hệ và ghi chú | `sampleCatalog.students.form.section.basic` · `.study` · `.contact` | — |
| Nhãn ô nhập | Mã học sinh · Họ tên · Ngày sinh · Giới tính · Lớp · Khối · Đang theo học · Trạng thái · Số điện thoại · Email · Địa chỉ · Ngày nhập học · Đồng ý nhận thông báo · Ghi chú | `sampleCatalog.students.form.field.code` · `.name` · `.birthDate` · `.gender` · `.class` · `.grade` · `.studying` · `.status` · `.phone` · `.email` · `.address` · `.enrollmentDate` · `.consent` · `.note` | ui-spec §3.2; nhãn "Trạng thái" cho nhóm *Đã nghỉ / Bảo lưu* là đề xuất của spec màn |
| Hai lựa chọn của nhóm "Trạng thái" | Đã nghỉ · Bảo lưu | dùng `sampleCatalog.students.status.left` · `.onHold` | business-rules §3 |
| Tên trường điền vào câu "bắt buộc" (chữ thường) | mã học sinh · họ tên · số điện thoại · ngày sinh · giới tính · lớp · ngày nhập học · trạng thái | `sampleCatalog.students.form.fieldName.code` · `.name` · `.phone` · `.birthDate` · `.gender` · `.class` · `.enrollmentDate` · `.status` | TB-08 |
| Lỗi ô bắt buộc để trống — dạng nhập · dạng chọn | *Chờ duyệt:* Vui lòng nhập {{field}}. · *Chờ duyệt:* Vui lòng chọn {{field}}. | `sampleCatalog.students.validation.required.enter` · `.choose` | TB-08 |
| Lỗi sai dạng: mã · họ tên · email · số điện thoại | *Chờ duyệt:* Mã học sinh gồm HS và 4 chữ số, ví dụ HS0123. · *Chờ duyệt:* Họ tên chỉ gồm chữ cái, khoảng trắng, dấu ' - ., tối đa 100 ký tự. · *Chờ duyệt:* Email không hợp lệ. · *Chờ duyệt:* Số điện thoại gồm 10 chữ số, bắt đầu bằng 0. | `sampleCatalog.students.validation.format.code` · `.name` · `.email` · `.phone` | TB-09 |
| Lỗi ngày ngoài khoảng: ngày sinh · ngày nhập học | *Chờ duyệt:* Ngày sinh phải cho tuổi từ 5 đến 20. · *Chờ duyệt:* Ngày nhập học không được ở tương lai hoặc sớm hơn ngày sinh cộng 5 năm. | `sampleCatalog.students.validation.range.birthDate` · `.enrollmentDate` | TB-10 |
| Lỗi mã trùng — hiện ở ô Mã sau khi bấm Lưu, như lỗi nhận từ service | *Chờ duyệt:* Mã học sinh {{code}} đã tồn tại. | `loi.SAMPLE_CATALOG.STUDENT.CODE_DUPLICATED` — khuôn `loi.<mã>` (ADR-0155 quyết định 2) | TB-07 |
| Lỗi ghi chú quá dài · địa chỉ quá dài | *Chờ duyệt:* Ghi chú tối đa 500 ký tự. · *Chờ duyệt:* Địa chỉ tối đa 200 ký tự. | `sampleCatalog.students.validation.maxLength.note` · `.address` | TB-13 · TB-23 |
| Toast thêm xong · sửa xong · lưu không đổi gì (tông thông tin) | *Chờ duyệt:* Đã thêm học sinh {{name}}. · *Chờ duyệt:* Đã cập nhật học sinh {{name}}. · *Chờ duyệt:* Không có thay đổi nào để lưu. | `sampleCatalog.students.form.created` · `.updated` · `.noChanges` | TB-01 · TB-02 · TB-19 |
| Hộp hỏi bỏ thay đổi — tiêu đề · nút ở lại · nút bỏ | *Chờ duyệt:* Bỏ các thay đổi chưa lưu? · *Chờ duyệt:* Ở lại · *Chờ duyệt:* Bỏ thay đổi | `sampleCatalog.students.form.discard.title` · `.stay` · `.confirm` | TB-17 |

### Trạng thái

- **mặc định:** Thêm — mọi ô trống, giới tính chưa chọn, công tắc *Đang theo học* bật, ô đồng ý chưa tích, ngày nhập học là hôm nay, "Khối" trống, không lỗi (AC-08.1). Sửa — điền sẵn từ bản ghi, "Mã học sinh" chỉ đọc, nhóm "Trạng thái" hiện nếu học sinh không `Đang học` (AC-09.1).
- **đang tải:** chỉ ở Sửa mở thẳng bằng địa chỉ: lớp phủ bận ba chấm trên thân khi tải quá một giây ([BusyIndicator.md](../Components/BusyIndicator.md)), `PageHeader` và nút quay lại hiện ngay, nút Lưu vô hiệu tới khi có dữ liệu. Thêm không có lần tải.
- **đang lưu:** Lưu `loading`, Huỷ `disabled`, các ô giữ nguyên; không lớp phủ.
- **rỗng:** không áp dụng — form luôn có ô. Sửa mà học sinh không có (đã xoá, dữ liệu mẫu nạp lại): thân trang là `EmptyState` `record-not-found` như M-03; `PageHeader` giữ nút quay lại, không thanh chân.
- **lỗi:** lỗi tải bản ghi để Sửa **không tái hiện được** (dữ liệu giả); lỗi lưu duy nhất service từ chối là mã trùng — vào ô Mã, các ô khác giữ nguyên (AC-08.5). Không có 403, 429.
- **kiểm tra dữ liệu:** lỗi hiện dưới từng ô khi rời ô đã chạm và khi bấm Lưu; tóm tắt ở nút thông báo của thanh chân; focus về ô lỗi đầu. Sửa ô đang lỗi thì lỗi server của ô đó biến mất. Các ô tuỳ chọn (Email, Địa chỉ, Đồng ý nhận thông báo, Ghi chú) để trống không lỗi (AC-08.4). Quy tắc từng ô ở business-rules §5, không lặp ở đây.
- **sau khi lưu:** đóng trang, về chỗ đã mở form — danh sách (giữ tìm, lọc, sắp xếp, trang; dòng mới có thể không hiện nếu không khớp lọc, AC-08.22) hay chi tiết (dữ liệu mới, không tải lại, AC-09.10) — và hiện toast.

### Responsive

| Khung nhìn | Hành vi |
| --- | --- |
| 1440 | Lưới hai cột trong mỗi phần; "Địa chỉ" và "Ghi chú" trải cả hàng; thanh neo một hàng |
| 1024 | Dải điều hướng thu hẹp; lưới hai cột theo bề rộng vùng chứa của chính lưới (Layout.md), hạ về một cột khi vùng chứa hẹp |
| 749 | Một cột; thanh neo cuộn ngang, neo hiện tại tự vào tầm nhìn |
| 390 | Một cột; nhóm nút thanh chân xuống dòng, nút chính vẫn ngoài cùng phải; ngăn kéo điều hướng |

Không ô nào ẩn vì hẹp, nên không thông tin nào mất. Thanh chân dính đáy vùng cuộn ở mọi khổ ([ActionBar.md](../Components/ActionBar.md)).

### Icon

Dùng bảng [Icons.md](../Icons.md) §5: `nav-back` (quay lại), `calendar` (ô ngày), `slim-arrow-down` (mở danh sách lớp), `error` và `alert` (thông báo của thanh chân). Không icon riêng của màn.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Hai hộp "bỏ thay đổi".** TB-17 yêu cầu hộp "Ở lại / Bỏ thay đổi" khi bấm Huỷ; đường rời trang khác dùng hộp chung `chung.roiTrang.*` ("Rời trang? … Rời đi"). Spec giữ cả hai, hai câu khác nhau cho cùng một việc. Muốn một câu thì bỏ TB-17 và để nút Huỷ đi qua `unsavedChangesGuard`. Người trả lời: người dùng.
2. **Tên mã lỗi cho "mã trùng" — đã đặt.** `frontend-expert` đặt mã `SAMPLE_CATALOG.STUDENT.CODE_DUPLICATED` (`src/FE/src/app/modules/sample-catalog/students/models/student.model.ts`, chuỗi `codeDuplicated: 'SAMPLE_CATALOG.STUDENT.CODE_DUPLICATED',`, đối chiếu 2026-11-17); câu TB-07 ở khoá `loi.` của mã đó. Không còn câu hỏi.
3. **Nhóm "Trạng thái" hiện/ẩn đẩy ô Ngày nhập học xuống một hàng.** Đây là ô có điều kiện nên chấp nhận — không phải trạng thái của component. Không còn ô nào khác dời.
4. **Quyết định của spec màn:** ba phần và tên phần, nhãn nhóm "Trạng thái", focus vào ô đầu khi mở, Huỷ `disabled` lúc đang lưu. Người dùng xem lại khi có màn thật.

---

## Chi tiết học sinh (`/sample-catalog/students/:id`)

### Sơ đồ bố cục

```text
- Khung ứng dụng — 00-khung-ung-dung.md
  - main — cuộn dọc bình thường (không phải màn danh sách)
    - PageHeader (placement content)
      - [corePageBack] → /sample-catalog/students, kèm queryParamsHandling preserve — về đúng danh sách cũ, không history.back (AC-11.10)
      - đường dẫn: "Danh mục" (không liên kết) › "Học sinh" (về danh sách, preserve) › {họ tên}
      - tiêu đề = họ tên; [corePageMeta] core-tag trạng thái (tông như danh sách)
      - [corePageActions] — hai nút, không nút tràn (chỉ còn một hành động phụ; Menu.md: một-hai hành động thì đặt nút trực tiếp):
          Button danger "Xoá" icon `delete` · Button primary "Sửa…" — cuối hàng
    - ObjectPage navigation mặc định ("anchors"), MỘT phần duy nhất nên thanh neo ẩn (ObjectPage.md, trạng thái empty) — không tab
      - [coreObjectPageHeader] — hộp tóm tắt: core-avatar chữ cái đầu bên trái + các cặp nhãn–giá trị: Mã học sinh · Lớp · Khối
      - phần "Thông tin" — Descriptions (dl[coreDescriptions]), chỉ đọc, columns auto, mười ba mục, theo thứ tự:
        - Mã học sinh · Họ tên · Ngày sinh (coreDate) · Giới tính · Lớp · Khối · Trạng thái (core-tag) · Số điện thoại · Email · Địa chỉ · Ngày nhập học (coreDate) · Đồng ý nhận thông báo (Có / Không) · Ghi chú (giữ xuống dòng — multiline, Cần chốt 2)
        - giá trị trống → "—" (coreText); không bao giờ hiện null hay undefined (AC-11.3)
  - lớp nổi (tầng 5) — Dialog xác nhận xoá, Toast
```

Xoá ở đây dùng **đúng hộp xác nhận và câu một dòng của M-01** (bảng *Câu chữ* của danh sách); xoá xong về danh sách giữ truy vấn kèm toast `delete.done` (AC-10.5). Sửa mở M-02 chế độ Sửa; lưu xong quay lại đây với dữ liệu mới không tải lại (AC-09.10). Trạng thái chỉ đổi qua form Sửa.

**Accessibility — focus và thứ tự Tab.**

- Mở trang: focus vào tiêu đề trang (`PageHeader.focusTitle()`), như màn chi tiết của Core.
- Thứ tự Tab: nút quay lại → đường dẫn → "Xoá" → "Sửa…". Phần Thông tin chỉ đọc, không có phần tử nhận Tab.
- Hộp xác nhận xoá: như M-01 — **[Huỷ] rồi [Xoá]**, focus vào Huỷ, `Esc` = Huỷ; huỷ thì focus về nút "Xoá", xoá xong thì về danh sách.

### Câu chữ

Khoá dùng chung ở bảng của danh sách (tiêu đề cột kiêm nhãn của `Descriptions`, nhãn trạng thái, giới tính, hộp xác nhận, toast) không lặp lại. Nhãn "Đồng ý nhận thông báo" dùng `sampleCatalog.students.form.field.consent` của form.

| Phần tử | Câu hiển thị | Khoá i18n | Nguồn |
| --- | --- | --- | --- |
| Tên phần duy nhất (tiêu đề `section`; thanh neo ẩn) | Thông tin | `sampleCatalog.students.detail.tab.info` | ui-spec §4.2 |
| `aria-label` nút quay lại | *Chờ duyệt:* Quay lại danh sách học sinh | `sampleCatalog.students.detail.back` | — |
| Giá trị ô "Đồng ý nhận thông báo" | Có · Không | `sampleCatalog.students.detail.consentYes` · `.consentNo` | ui-spec §4.2 |
| Không tìm thấy học sinh — tiêu đề · mô tả · liên kết về danh sách | *Chờ duyệt:* Không tìm thấy học sinh. · *Chờ duyệt:* Có thể học sinh đã bị xoá hoặc dữ liệu mẫu đã được nạp lại. · *Chờ duyệt:* Về danh sách học sinh | `sampleCatalog.students.notFound.title` · `.description` · `.back` | TB-16 |

### Trạng thái

- **mặc định:** đầu trang đủ họ tên, mã, trạng thái, hai nút "Xoá", "Sửa…"; phần *Thông tin* hiện ngay.
- **đang tải:** lớp phủ bận ba chấm trên thân trang khi lần tải đầu quá một giây ([BusyIndicator.md](../Components/BusyIndicator.md)); nút quay lại hiện ngay; nhóm hành động ẩn tới khi có học sinh. **Không** hiện TB-16 lúc này (AC-11.9). Sau Sửa: giữ dữ liệu cũ tới khi có dữ liệu mới, không khung giữ chỗ.
- **rỗng:** không áp dụng cho cả màn; ô thông tin trống hiện "—".
- **lỗi — không tìm thấy** (`/sample-catalog/students/not-found`, học sinh đã xoá, dữ liệu mẫu nạp lại): thân trang là `EmptyState` biến thể `record-not-found` cỡ md, `headingLevel` 2, kèm liên kết về danh sách (AC-11.8, AC-10.5); `PageHeader` giữ nút quay lại, không nhóm hành động, tiêu đề là `sampleCatalog.students.title`. Không bao giờ trang trắng.
- **lỗi — tải hỏng, 403, 429:** không áp dụng; dữ liệu giả không có đường nào sinh chúng.
- **kiểm tra dữ liệu:** không áp dụng — trang chỉ đọc; form ở M-02.

### Responsive

| Khung nhìn | Hành vi |
| --- | --- |
| 1440, 1024 | Tiêu đề, tag, "Xoá" và "Sửa…" cùng hàng; hộp tóm tắt xếp ngang; `Descriptions` tự chia cột theo bề rộng của chính nó |
| 749 | Nhóm hành động xuống hàng dưới tiêu đề (`flex-wrap` của `PageHeader`); `Descriptions` giảm cột |
| 390 | Một cột; hộp tóm tắt xuống dòng, avatar vẫn bên trái; "Xoá" và "Sửa…" vẫn ở đầu trang; ngăn kéo điều hướng |

Không thông tin nào ẩn vì hẹp — mọi giá trị nằm trong phần *Thông tin*; ba cột ẩn mặc định của danh sách (Số điện thoại, Email, Địa chỉ) luôn thấy ở đây.

### Icon

Dùng bảng [Icons.md](../Icons.md) §5: `nav-back` (quay lại), `edit` (Sửa…), `delete` (Xoá). Thân trang không tìm thấy: hình minh hoạ mặc định của biến thể `record-not-found`, màn không truyền `icon`.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Không còn.** Tab *Nhật ký sửa* đã bỏ (người dùng thu hẹp 2026-11-17), nên trang chỉ còn một phần, không tab. Module ví dụ không còn phủ `Tabs`, `Timeline` — mục *Cần chốt chung* 2.
2. **Giá trị `Descriptions` giữ xuống dòng — Core đã có.** AC-11.6 đòi ô Ghi chú giữ xuống dòng và mọi ký tự của `HS0030`. `Descriptions` có input `multiline` (`src/FE/src/app/shared/components/descriptions/src/descriptions.ts`, chuỗi `readonly multiline = input(false, { transform: booleanAttribute });`), ô Ghi chú dùng nó (`src/FE/src/app/modules/sample-catalog/students/components/student-info/student-info.component.html`, chuỗi `full multiline>`), đối chiếu 2026-11-17. Không còn câu hỏi.
3. **Quyết định của spec màn:** ba cặp nhãn–giá trị ở hộp tóm tắt (Mã, Lớp, Khối). "Xoá" thành nút `danger` đứng trước "Sửa…" thay nút tràn, vì menu chỉ còn một mục ([Menu.md](../Components/Menu.md) *Khi nào dùng*). Người dùng xem lại khi có màn thật.

---

## Cần chốt chung — cả ba màn

1. **Duyệt các câu `*Chờ duyệt:*`.** Mọi câu thông báo mang mã `TB-NN` đi theo khuôn *Chờ duyệt:* vì `business-rules.md` §8 chỉ cho ý; các câu mô tả, nhãn mới do spec soạn cũng vậy. Một lần duyệt gỡ tiền tố cho cả file. Tìm bằng lệnh `grep -n '\*Chờ duyệt:\*' docs/Design/Screens/30-sample-catalog-students.md`; PASS trước khi dựng = không in dòng nào.
2. **Sàn phủ component của ADR-0155 quyết định 14 rộng hơn nghiệp vụ đã thu gọn.** ADR liệt `ValueHelp`, ô số, hành động hàng loạt *Ngừng hoạt động*, *Bật lại*, và `Tabs`; nghiệp vụ hôm nay (đã bỏ phụ huynh, điểm; thu hẹp 2026-11-17 bỏ nhật ký sửa và *Chuyển nghỉ học*) không có chỗ cho `ValueHelp`, ô số, `Tabs`, `Timeline`, và chỉ còn một hành động hàng loạt *Xoá*. Spec **không** đẻ trường để lấp sàn. Hai thứ ADR 14 không đòi nhưng người kiểm tra có thể mong: `Segmented` (Q-8 chọn không), ô tải tệp — có ở form nhập, là phần riêng của [ImportDialog.md](../Components/ImportDialog.md) (người dùng chốt 2026-11-18). Người dùng xác nhận chấp nhận sàn thu hẹp, hay đòi thêm nghiệp vụ.
3. **Q-7, Q-8 lấy theo đề xuất, người dùng chưa duyệt riêng** — địa chỉ, ô đồng ý nhận thông báo, ba cột ẩn mặc định có (nhật ký sửa đã bỏ khi người dùng thu hẹp module 2026-11-17); không nhóm phân đoạn lọc nhanh. `ba-analyst` gỡ hai câu hỏi khỏi `business-rules.md` §9 và ghi trạng thái đó; spec này đã theo.
4. **Hộp xác nhận theo luật Dialog hiện hành.** Chân [Huỷ] rồi [nút hành động], focus vào Huỷ — [Dialog.md](../Components/Dialog.md). [10-nguoi-dung.md](./10-nguoi-dung.md) và [11-vai-tro.md](./11-vai-tro.md) còn câu "nút nhấn mạnh trước, Huỷ sau" của đợt Fiori; không sửa ở lượt này, ghi để người sửa hai file đó biết.
5. **Bảng quyền — nhãn của module (lượt 2026-11-18).** Nhóm `permission.group.sample-catalog` hiện "Danh mục", hàng hiện "Học sinh" — chữ của mẫu bảng quyền người dùng đã duyệt; khoá ở `src/FE/public/i18n-sample/vi.json` (ADR-0159 quyết định 7). Khoá nhãn hàng là `nameKey` mà script SQL của module ghi — `backend-expert` chốt tên khoá, spec này không đặt. Cùng lượt, `ba-analyst` sửa [`business-rules.md`](../../../spec/sample-catalog/business-rules.md) §6 từ *không kiểm quyền* sang sáu hành động theo khoá.

---

## Ngoại lệ so với khuôn danh sách của Core

Spec không thêm component và không đổi khuôn sáu vùng; ba chỗ nghiệp vụ buộc khác ví dụ của Core, đều đã nêu ở *Cần chốt* của M-01:

| # | Chỗ | Khuôn Core | Module ví dụ | Lý do | Vì sao |
| --- | --- | --- | --- | --- | --- |
| 1 | Tệp xuất | Cột đang hiện, theo thứ tự đang hiện | Cột cố định, không theo cột ẩn (BR-24) | `nghiep-vu` | Tệp giả do FE tạo, không qua hợp đồng xuất; người dùng đã duyệt BR-24 |
| 2 | Lối vào chi tiết | Liên kết ở ô định danh, không nút xem | Liên kết ở mã **và** mục "Xem chi tiết" trong menu dòng | `nghiep-vu` | AC-10.1 |
| 3 | Chọn quá trần | `bulkLimit` vô hiệu nút | Từ chối chọn dòng thứ 101 kèm TB-14 | `nghiep-vu` | BR-20; Core thiếu — *Cần chốt* 1 của M-01 |

## Phân quyền theo nút — cả ba màn

Theo [ADR-0159](../../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 7 (người dùng chốt 2026-11-18, Q11). Thiếu khoá thì **không vẽ** phần tử (`coQuyen`, như màn Core — [10-nguoi-dung.md](./10-nguoi-dung.md) mục *Phân quyền theo nút*), không vẽ nút mờ. Khoá đến từ dữ liệu: màn có hàng trong bảng quyền nhờ một script SQL chỉ cho bản dev; không nguồn C# nào khai khoá đó.

| Phần tử | Khoá |
| --- | --- |
| Mục menu *Học sinh*, tuyến của cả ba màn (`permissionGuard`); nhóm cha *Danh mục* chỉ nối khi có mục con | `sample-catalog.students.read` |
| Nút chính "Thêm mới" (Toolbar, trạng thái rỗng lần đầu) | `sample-catalog.students.create` |
| Mục "Sửa…" ở menu dòng; nút "Sửa…" ở chi tiết | `sample-catalog.students.update` |
| Mục "Xoá" ở menu dòng; nút hàng loạt "Xoá" (`bulk` `hidden`); nút "Xoá" ở chi tiết | `sample-catalog.students.delete` |
| Nút Xuất (`export` `hidden`), *Xuất N* | `sample-catalog.students.export` |
| Nút Nhập (`import` `hidden`) | `sample-catalog.students.import` |
| Mục "Xem chi tiết" ở menu dòng, liên kết ở ô mã | `sample-catalog.students.read` — có sẵn khi vào được màn |

**Tuyến form** 🚧 *(đọc mã 2026-11-18, chưa chạy test)*: tuyến gốc gác `read`; hai tuyến form gác **thêm** khoá của chính nó, nên gõ địa chỉ thẳng không mở được form mà nút đã ẩn — `src/FE/src/app/modules/sample-catalog/students/students.routes.ts`, chuỗi `canActivate: [permissionGuard(STUDENT_PERMISSION.create)],` ở tuyến `new` và chuỗi `canActivate: [permissionGuard(STUDENT_PERMISSION.update)],` ở tuyến `:id/edit`, cả hai kèm `canDeactivate: [unsavedChangesGuard]`. Thiếu khoá thì `permissionGuard` đưa tới trang Không có quyền ([02-trang-loi.md](./02-trang-loi.md)).

Cột chọn của lưới chỉ vẽ khi còn một mục `bulk` hay Xuất theo dòng hiện ([DataGrid.md](../Components/DataGrid.md) mục *Chọn nhiều dòng*): thiếu cả `delete` lẫn `export` thì không cột chọn. Menu dòng không còn mục nào ngoài "Xem chi tiết" thì vẫn vẽ — mục đó luôn có. Trang chi tiết thiếu cả `update` lẫn `delete` thì `[corePageActions]` rỗng.

Ngoài quyền, vô hiệu chỉ theo trạng thái dữ liệu — Xoá hàng loạt khi chưa chọn hay ở phạm vi "tất cả kết quả"; Xuất khi 0 dòng; nút Nhập trong form khi chưa chọn tệp hay đang nhập; Lưu khi đang lưu hay đang tải bản ghi.

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: module ví dụ không có seam `CORE_SCREEN_EXT` — màn Module do dự án sở hữu, dự án thật xoá module này (ADR-0155 quyết định 18) thay vì mở rộng nó.
