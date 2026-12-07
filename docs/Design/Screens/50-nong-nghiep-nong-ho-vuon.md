---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green — Nông hộ và Vườn (và loại tài khoản, đối tượng) — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28, Pha 1 của module `nong-nghiep`. Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; bảng dưới khai phần đã mở source ra so (2026-12-02), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). Hai tài nguyên của nhóm sản xuất ([49](./49-nong-nghiep-nhom-san-xuat.md)): **nông hộ** (hồ sơ hộ, liên kết tài khoản đăng nhập) và **vườn** (đơn vị canh tác của hộ). Mỗi tài nguyên xuất hiện **hai nơi dùng chung một lưới**: màn riêng ở menu *Vận hành sản xuất* (có ô lọc *Nhóm sản xuất*, P1-Q07) và tab trong chi tiết nhóm (nhóm cố định, bỏ cột và ô lọc Nhóm). Khuôn danh sách, khối địa chỉ, khối tệp, trạng thái, responsive, mã lỗi ở [44-nong-nghiep-khuon-man-danh-muc.md](./44-nong-nghiep-khuon-man-danh-muc.md) (K1–K15, gọi tắt "K<n>") và [49](./49-nong-nghiep-nhom-san-xuat.md) (khối địa chỉ). Thuật ngữ **vườn** (không "vườn, ao, chuồng") — tệp 44.

| Có thật hôm nay (đối chiếu 2026-12-02) | Sẽ thành / chưa khớp |
| --- | --- |
| Nông hộ: bốn tuyến, trang chi tiết dạng `ObjectPage` neo: `src/FE/src/app/modules/nong-nghiep/households/households.routes.ts` — `path: ':id/edit'`; `src/FE/src/app/modules/nong-nghiep/households/pages/household-detail/household-detail.page.html` — `<core-object-page navigation="anchors">` | Câu chữ, bảng nhập tệp, responsive, accessibility, trạng thái từng ca: chưa đối chiếu từng câu |
| Section *Các lần đánh giá* (spec 📐 thêm 2026-11-28) đã có ở chi tiết nông hộ: `src/FE/src/app/modules/nong-nghiep/households/pages/household-detail/household-detail.page.html` — `<app-household-assessments` | — |
| Vườn: cột hành động ba nút, bề rộng gán ở stylesheet của màn: `src/FE/src/app/modules/nong-nghiep/plots/components/plot-list/plot-list.component.scss` — `--core-data-grid-actions-width: 5.5rem` | — |
| **Lệch** — hộp vườn có thêm ô mà spec ghi *không vẽ*: `src/FE/src/app/modules/nong-nghiep/plots/components/plot-dialog/plot-dialog.component.html` — `nongNghiep.plots.form.field.productionArea`; `src/FE/src/app/modules/nong-nghiep/plots/components/plot-dialog/plot-dialog.component.html` — `nongNghiep.plots.form.field.landTenure`; `src/FE/src/app/modules/nong-nghiep/plots/components/plot-dialog/plot-dialog.component.html` — `nongNghiep.plots.form.field.leaseExpiresOn` | Spec (*Cần chốt* 2 của mục vườn) không vẽ *Diện tích sản xuất*, *Quyền sở hữu*, hạn hợp đồng thuê, *Mã vườn*; code vẽ cả bốn. Chờ người dùng chọn bên (nghiệp vụ) |
| **Lệch** — chưa có nút Nhập vườn: `src/FE/src/app/modules/nong-nghiep/plots/components/plot-list/plot-list.component.ts` — `🚧 Chưa nút Nhập` | Spec vẽ nút Nhập (icon, cần cả Nhập và Thêm); code chưa có, chờ card |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp; bảng trên chỉ phủ phần đã mở.

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); mục menu *Nông hộ* và *Vườn* ở nhóm *Vận hành sản xuất* (tệp 44); hai lưới cũng nằm trong tab của chi tiết nhóm
> **Quyền:** mục *Quyền* của [`nong-ho/business-rules.md`](../../../spec/nong-nghiep/nong-ho/business-rules.md) (Xem, Thêm, Sửa, Xoá, Xuất) và [`vuon-ao-chuong/business-rules.md`](../../../spec/nong-nghiep/vuon-ao-chuong/business-rules.md) (Xem, Thêm, Sửa, Xoá; Nhập theo VAC-US-04). Tài khoản liên kết nông hộ thấy phạm vi hẹp hơn: [51](./51-nong-nghiep-ho-so-nong-ho-cua-toi.md). Bảng *Phân quyền theo nút* cuối tệp

**Nguồn nghiệp vụ:** `business-rules.md` của [Nông hộ](../../../spec/nong-nghiep/nong-ho/business-rules.md) (NH-US-01…05, NH-BR-01…12), [Vườn](../../../spec/nong-nghiep/vuon-ao-chuong/business-rules.md) (VAC-US-01…05, VAC-BR-01…12, VAC-TB-01), [Loại tài khoản / đối tượng](../../../spec/nong-nghiep/loai-tai-khoan-doi-tuong/business-rules.md) và luật chung `CH-` ở [`README.md`](../../../spec/nong-nghiep/README.md) §4 (đặc biệt `CH-BR-13`, `CH-BR-14`). Giả định áp: P1-Q06 (chốt), Q07, Q08, Q09, Q10, Q11, Q12, Q20, Q21, Q23 (README §7). Chưa menu nào có `ui-spec.md`.

**Ngoài phạm vi bản đầu:** *Mời nông hộ*, *Mã QR liên kết*, trạng thái *Chờ duyệt / Chờ xác nhận / Từ chối*, một nông hộ thuộc nhiều nhóm, *Thêm khảo sát thực địa*, bản đồ, toạ độ vườn (P1-Q21, Q23; Bản đồ số).

---

## Danh sách nông hộ (`/nong-nghiep/households`, và tab *Nông hộ* của chi tiết nhóm)

Nguồn nghiệp vụ: NH-US-01…04, NH-BR-01…11. Lối vào chi tiết là **liên kết ở ô Tên nông hộ** (chi tiết là trang, không có nút `show`).

### Sơ đồ bố cục

Khung K1; trong tab của nhóm thì lưới không `fill` (49, mục *Chi tiết nhóm*). Riêng màn này:

```text
- PageHeader (chỉ ở màn riêng) — tiêu đề "Nông hộ" + mô tả một dòng
- khối danh sách = core-data-grid (fill ở màn riêng; không fill trong tab)
  - Toolbar
    - nhóm trái: ô tìm — tên hoặc mã nông hộ · nút "Bộ lọc" — Nhóm sản xuất (Combobox; CHỈ ở màn riêng) · Trạng thái (Hoạt động · Ngừng hoạt động — hai giá trị, P1-Q21)
    - nhóm phải: Xuất (icon, quyền Xuất; xuất theo bộ lọc, ở tab chỉ nông hộ của nhóm đang xem — NH-AC-01.6) · vạch ngăn · "Thêm mới" (ở tab: điền sẵn nhóm, K4)
  - cột: name "Tên nông hộ" (định danh, liên kết sang chi tiết) · code "Mã nông hộ" · group "Nhóm sản xuất" (CHỈ ở màn riêng; trống "—") · plotCount "Số lượng vườn" (căn phải)
         · address "Địa chỉ nông hộ" (khối địa chỉ; cắt "…" kèm Tooltip) · totalArea "Tổng diện tích" (`coreUnit` ha, căn phải) · capacity "Năng lực sản xuất" (`coreUnit` tấn/ha hay "Đang cập nhật") · status (tag) · hành động
  - hành động: `edit` · `overflow` (Menu "…")
```

**Menu `…` của dòng** (hộp xác nhận cho mục có hậu quả):

| Mục | Điều kiện hiện | Hành vi |
| --- | --- | --- |
| *Gán vai trò ban quản lý…* | Quyền Thêm ban quản lý; nông hộ Hoạt động, có nhóm | Mở hộp Gán của tab Ban quản lý ([49](./49-nong-nghiep-nhom-san-xuat.md)) với ô Nông hộ điền sẵn |
| *Loại bỏ khỏi nhóm* | Quyền Sửa nông hộ; hộ đang thuộc một nhóm | Hộp xác nhận mức `warning` (K9): nông hộ và vườn của hộ không bị xoá; số nông hộ và diện tích của nhóm giảm (NH-AC-04.1); hộ **còn mùa vụ đang chạy** (Pha 2) thì máy chủ từ chối, hộp thông báo `warning` nêu lý do (NH-AC-04.2). Xong: toast, dòng biến khỏi tab của nhóm; ở màn riêng cột Nhóm hiện "—" |
| *Ngừng hoạt động* / *Kích hoạt lại* | Quyền Sửa | Hộp xác nhận mức `warning`: hộ không còn hiện ở ô chọn của chứng từ mới và không tính vào số nông hộ, diện tích của nhóm; dữ liệu cũ giữ nguyên (NH-AC-03.2). Cùng việc làm được bằng ô Hoạt động ở form Sửa |
| *Xoá* | Quyền Xoá | Hộp xác nhận `danger` (K9); hộ có vườn hay đang là thành viên ban quản lý thì "đang được dùng" |

Không *Mời nông hộ*, *Thêm khảo sát thực địa* (NH-AC-03.6). Cột hành động có hai nút `edit` và `overflow`, không cần gán lại `--core-data-grid-actions-width`.

### Câu chữ

Danh từ `{{doiTuong}}` = *nông hộ*. Câu mẫu K15 áp, trừ các dòng ghi đè.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề màn, mục menu | Nông hộ | `nongNghiep.households.title` · `menu.nong-nghiep-households` |
| Mô tả (ghi đè) | Hồ sơ các hộ sản xuất của đơn vị: xem, thêm và cập nhật. | `nongNghiep.households.description` |
| Ô tìm (ghi đè) | Tìm theo tên hoặc mã nông hộ | `nongNghiep.households.search.label` |
| Nút chính (ghi đè) | Thêm nông hộ | `nongNghiep.households.action.add` |
| Tiêu đề cột | Tên nông hộ · Mã nông hộ · Nhóm sản xuất · Số lượng vườn · Địa chỉ nông hộ · Tổng diện tích · Năng lực sản xuất | `nongNghiep.households.column.name` · `.code` · `.group` · `.plotCount` · `.address` · `.totalArea` · `.productionCapacity` |
| Nhãn trường lọc riêng | Nhóm sản xuất | `nongNghiep.households.filter.group` |
| Tên nút `…` · năm mục menu | Thao tác khác · Gán vai trò ban quản lý… · Loại bỏ khỏi nhóm · Ngừng hoạt động · Kích hoạt lại · Xoá | `nongNghiep.households.row.more` · `.action.assignBoard` · `.action.removeFromGroup` · `.action.deactivate` · `.action.activate` · `.action.delete` |
| Hộp *Loại bỏ khỏi nhóm* — tiêu đề · mô tả | Loại bỏ {{name}} khỏi nhóm {{group}}? · Nông hộ và vườn của hộ không bị xoá; số nông hộ và diện tích của nhóm sẽ giảm. | `nongNghiep.households.removeFromGroup.title` · `.message` |
| Hộp từ chối loại bỏ (còn mùa vụ) | Không loại bỏ được {{name}} vì hộ còn mùa vụ đang chạy. Hãy chuyển hộ sang Ngừng hoạt động. | `nongNghiep.households.removeFromGroup.blocked` |
| Hộp ngừng hoạt động — tiêu đề · mô tả | Ngừng hoạt động nông hộ {{name}}? · Hộ không còn tính vào số nông hộ và diện tích của nhóm; dữ liệu cũ giữ nguyên. | `nongNghiep.households.deactivate.title` · `.message` |
| Toast loại bỏ · ngừng · kích hoạt lại | Đã loại bỏ {{name}} khỏi nhóm. · Đã ngừng hoạt động nông hộ {{name}}. · Đã kích hoạt lại nông hộ {{name}}. | `nongNghiep.households.toast.removedFromGroup` · `.deactivated` · `.activated` |
| Dòng nơi dùng khi xoá | {{count}} vườn · {{count}} vị trí trong ban quản lý | `nongNghiep.households.inUse.byPlots` · `.byBoard` |

### Trạng thái

Như K12. Riêng màn này: ca rỗng lần đầu trong tab của nhóm là "Nhóm chưa có nông hộ" (NH-AC-01.5), nút "Thêm nông hộ" điền sẵn nhóm (quyền Thêm); nơi dùng khi xoá (NH-BR-09): vườn chưa xoá, ban quản lý; Pha 2 thêm mùa vụ, công việc, nhật ký dịch bệnh, phiếu.

### Responsive

Như K13. Chín cột ở màn riêng, tám ở tab: cuộn ngang trong vùng lưới, cột *Tên nông hộ* ghim trái, cột hành động ghim phải.

### Icon

Bảng [Icons.md](../Icons.md) §5: `add`, `search`, `filter`, `clear-filter`, `decline`, `download` (Xuất), `edit`, `overflow`, `refresh`. Menu: `business-card`.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Mâu thuẫn trong spec nghiệp vụ về nhóm của nông hộ:** NH-BR-01 và bảng *Dữ liệu* đặt nhóm là bắt buộc ("đúng một nhóm"), nhưng NH-US-04 cho *Loại bỏ khỏi nhóm* (hộ còn tồn tại không nhóm). Spec chọn: giữ cả hai — hộ sau khi bị loại bỏ có Nhóm "—"; **form Sửa buộc chọn nhóm** trước khi lưu bất kỳ thay đổi nào. *Ai trả lời:* người dùng; `ba-analyst` sửa NH-BR-01.
2. **Lọc nông hộ chưa thuộc nhóm nào:** chưa có (ô lọc Nhóm liệt kê nhóm thật). Hộ "—" tìm bằng ô tìm. *Ai trả lời:* người dùng.
3. **Cột *Năng lực sản xuất*, *Tổng diện tích*** là số tính (NH-BR-03, 05, công thức giả định P1-Q20). *Ai trả lời:* người dùng.

---

## Chi tiết nông hộ (`/nong-nghiep/households/:id`)

Nguồn nghiệp vụ: NH-US-03, NH-US-04 (AC-04.3…04.5), NH-US-05, NH-BR-03…07. Trang đọc nhiều phần: `ObjectPage` chế độ xem, `navigation="anchors"`, header tóm tắt (ObjectPage.md); không thanh chân.

### Sơ đồ bố cục

```text
- Khung ứng dụng
  - main — vùng nội dung: cuộn theo nội dung (không phải màn danh sách)
    - PageHeader — breadcrumb "Nông hộ / {tên}"; tiêu đề = tên nông hộ
      - [corePageMeta] — core-tag Trạng thái (Hoạt động `success` · Ngừng hoạt động `none`)
      - [corePageActions] — Button secondary icon `edit` "Sửa…" (quyền Sửa; tới /:id/edit) · Button chỉ icon `overflow` — cùng Menu như dòng danh sách (không "Xem chi tiết")
    - core-object-page navigation="anchors"
      - [coreObjectPageHeader] — core-avatar chữ cái đầu tên + tối đa năm cặp nhãn–giá trị: Mã nông hộ · Nhóm sản xuất (liên kết sang chi tiết nhóm khi có quyền Xem nhóm) · Số điện thoại · Tổng diện tích · Năng lực sản xuất
      - section "Thông tin chung" — dl[coreDescriptions] columns="auto": Tên nông hộ · Số điện thoại · E-mail · Giới tính · Ngày sinh (`coreDate`) · Số CCCD · Nơi cấp · Ngày cấp (`coreDate`) · Địa chỉ liên hệ (khối địa chỉ); giá trị trống "—" (NH-AC-04.5)
      - section "Tài khoản đăng nhập" — Descriptions một mục "Tài khoản": tên đăng nhập kèm họ tên người dùng; chưa liên kết thì chữ "Chưa liên kết tài khoản"; không nút (liên kết làm ở form Sửa)
      - section "Vườn" — DataGrid không Toolbar (`[toolbarConfig]="null"`), hai mươi dòng một trang, Pagination của `DataGrid`; cột Tên vườn · Địa chỉ · Diện tích (ha) · Năng lực sản xuất · Trạng thái; mở hộp xem vườn khi bấm tên; không nút thêm vườn ở đây (thêm ở màn Vườn, hay tab Vườn của nhóm)
      - section "Các lần đánh giá" (📐 thêm 2026-11-28, theo [76](./76-nong-nghiep-ke-hoach-kiem-soat-thuc-hien-danh-gia.md) *Cần chốt* 6, `DG-AC-03.2`) — đứng SAU section "Vườn"; CHỈ vẽ khi có quyền Xem kết quả đánh giá (`control-assessments`); chỉ đọc
          DataGrid không Toolbar (`[toolbarConfig]="null"`), hai mươi dòng một trang, Pagination của `DataGrid`, sắp theo Ngày hoàn thành giảm dần;
          cột Kế hoạch (liên kết sang phiếu chỉ đọc của kế hoạch đó, ghim trái, grow) · Ngày hoàn thành (`coreDate`) · Điểm (%) · Kết quả (core-tag Đạt `success` · Không đạt `danger`); chỉ phiếu Đã hoàn thành; KHÔNG hành động khắc phục (`DG-AC-03.3`)
```

**Trạng thái:** `đang tải` — `PageHeader` `loading`, header ObjectPage và hai section đầu giữ chỗ (Skeleton), lưới vườn `state` của `DataGrid`; `lỗi` — `EmptyState` `error` nút "Thử lại"; hộ đã xoá hay ngoài phạm vi (kể cả người liên kết hộ khác) — `EmptyState` `error` "Nông hộ không còn tồn tại" kèm nút về danh sách (`CH-TB-11`, NH-AC-05.6); `rỗng` — hộ chưa có vườn: lưới hiện `EmptyState` "Nông hộ chưa có vườn" và "0 ha" ở header (NH-AC-01.4). **Responsive:** header ObjectPage xếp ngang rồi xuống dòng, không cắt chữ; Descriptions tự chia cột; lưới vườn cuộn ngang trong vùng lưới. **Icon:** `edit`, `overflow`; avatar là chữ cái đầu, không icon. **Ảnh màn hình:** chưa có ([`../CLAUDE.md`](../CLAUDE.md) §3).

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Đường dẫn | Nông hộ / {{name}} | `nongNghiep.households.detail.breadcrumb` |
| Nút sửa | Sửa… | `nongNghiep.households.detail.action.edit` |
| Tiêu đề ba section | Thông tin chung · Tài khoản đăng nhập · Vườn | `nongNghiep.households.detail.section.general` · `.section.account` · `.section.plots` |
| Nhãn mục (cũng là nhãn ô form) | Tên nông hộ · Số điện thoại · E-mail · Giới tính · Ngày sinh · Số CCCD · Nơi cấp · Ngày cấp · Địa chỉ liên hệ · Tài khoản | `nongNghiep.households.form.field.name` · `.phone` · `.email` · `.gender` · `.birthDate` · `.idNumber` · `.idIssuePlace` · `.idIssueDate` · `.address` · `.account` |
| Chưa liên kết tài khoản | Chưa liên kết tài khoản | `nongNghiep.households.detail.noAccount` |
| Lưới vườn rỗng | Nông hộ chưa có vườn. | `nongNghiep.households.detail.plotsEmpty` |
| Nông hộ không còn tồn tại | Nông hộ không còn tồn tại. | `nongNghiep.households.detail.notFound` |
| Section "Các lần đánh giá" — tiêu đề · cột · rỗng | Các lần đánh giá · Kế hoạch · Ngày hoàn thành · Điểm (%) · Kết quả · Nông hộ chưa được đánh giá lần nào. | `nongNghiep.households.detail.section.assessments` · `.assessments.col.plan` · `.assessments.col.date` · `.assessments.col.score` · `.assessments.col.result` · `.assessmentsEmpty` |
| Hai kết quả (dùng lại khoá tệp 76) | Đạt · Không đạt | `nongNghiep.controlAssessments.result.passed` · `.failed` |

**Section "Các lần đánh giá" — trạng thái (📐, thêm 2026-11-28):** `đang tải` — `DataGrid` `state` loading cùng chiều cao, không dời section khác; `rỗng` — `EmptyState` cỡ gọn câu `.assessmentsEmpty`, không nút (không có ca tìm/lọc: không Toolbar); `lỗi` — `errorTemplate` + "Thử lại" riêng khối, các section khác vẫn hiện; `không quyền` — thiếu quyền Xem kết quả đánh giá thì **không vẽ** section (không khối trống); tài khoản liên kết nông hộ chỉ thấy phiếu của hộ mình (`CH-BR-13`) và chỉ khi vai trò có quyền đó. **Responsive:** cuộn ngang trong khung lưới, cột Kế hoạch ghim trái, không ẩn cột. **Icon:** `accept`, `error` kèm chữ cho kết quả. Danh sách mục trong header ObjectPage (thanh neo) thêm một mục "Các lần đánh giá" khi section được vẽ.

---

## Form Thêm / Sửa nông hộ (`/nong-nghiep/households/new`, `/:id/edit`)

Nguồn nghiệp vụ: NH-US-02, NH-US-05, NH-BR-01, 02, 06, 07, 08. Mười lăm ô: **trang riêng** (K4). Mở từ nút "Thêm nông hộ" của tab nhóm thì `?group=<id>` điền sẵn ô Nhóm (vẫn sửa được).

```text
- ObjectPage anchors
  - section "Thông tin cơ bản" — core-grid hai cột
    - FormField required "Mã nông hộ" — coreInput (≤ 50), nhập tay, duy nhất trong đơn vị (NH-BR-02); focus lúc mở trang
    - FormField required "Tên nông hộ" — coreInput (≤ 200)
    - FormField "Số điện thoại" — coreInput inputmode tel (≤ 20); chỉ chữ số, mười chữ số bắt đầu bằng 0 (giả định, NH-AC-02.5)
    - FormField "E-mail" — coreInput type email
    - FormField "Giới tính" — select: Nam · Nữ
    - FormField "Ngày sinh" — DatePicker một ngày, max = hôm nay
    - FormField "Số CCCD" — coreInput (≤ 20) · FormField "Nơi cấp" — coreInput (≤ 200) · FormField "Ngày cấp" — DatePicker, max = hôm nay
    - Checkbox "Hoạt động" — tick sẵn
  - section "Nhóm sản xuất" — FormField required "Nhóm sản xuất" — Combobox, nhóm Hoạt động (NH-BR-01); khi Sửa có hướng dẫn "Đổi nhóm thì vườn của hộ đi theo; mùa vụ đã gắn không đổi." (NH-AC-02.6)
  - section "Địa chỉ liên hệ" — khối địa chỉ ([49](./49-nong-nghiep-nhom-san-xuat.md)); Tỉnh, Xã bắt buộc, địa chỉ chi tiết tuỳ chọn (NH-AC-02.2)
  - section "Tài khoản đăng nhập" — FormField "Tài khoản đăng nhập" — Combobox, `clearable`: người dùng Hoạt động của chính đơn vị, chưa liên kết nông hộ nào, hiện "tên đăng nhập — họ tên" (NH-AC-05.3); hướng dẫn "Tài khoản tạo ở màn Người dùng; đây chỉ là liên kết."
  - [coreObjectPageFooter] — [Huỷ] · [Lưu và tạo mới] (chỉ /new) · [Lưu]
```

- Một người dùng tối đa một nông hộ, một nông hộ tối đa một tài khoản (NH-BR-07): ô chọn loại người đã liên kết; gửi trùng thì `CH-TB-12` dưới ô ("Tài khoản này đã liên kết với nông hộ khác."). Xoá liên kết (xoá ô) thì người dùng đó thành người dùng không liên kết, thấy theo vai trò như nhân viên (LTK-AC-03.4). Tạo tài khoản **không** làm ở đây (`CH-BR-14`).
- **Nhóm bắt buộc** cả hai form (NH-AC-02.2); nhóm đã Ngừng hoạt động không có trong ô chọn (NH-AC-02.7) — hộ cũ đang ở nhóm đã ngừng thì ô hiện nhóm đó kèm tag (K7).
- Tên, số điện thoại được **trùng** (NH-AC-02.4); chỉ mã duy nhất.
- Tài khoản liên kết nông hộ tự sửa hồ sơ của mình: [51](./51-nong-nghiep-ho-so-nong-ho-cua-toi.md).

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề trang Thêm · Sửa | Thêm nông hộ · Sửa nông hộ | `nongNghiep.households.form.titleCreate` · `.titleEdit` |
| Tiêu đề section | Thông tin cơ bản · Nhóm sản xuất · Địa chỉ liên hệ · Tài khoản đăng nhập | `nongNghiep.households.form.section.basic` · `.section.group` · `.section.address` · `.section.account` |
| Nhãn ô (thêm vào bảng ở mục chi tiết) | Mã nông hộ · Nhóm sản xuất · Tài khoản đăng nhập | `nongNghiep.households.form.field.code` · `.group` · `.accountLink` |
| Giới tính | Nam · Nữ | `nongNghiep.households.gender.male` · `.female` |
| Hướng dẫn đổi nhóm · hướng dẫn tài khoản | Đổi nhóm thì vườn của hộ đi theo; mùa vụ đã gắn không đổi. · Tài khoản tạo ở màn Người dùng; đây chỉ là liên kết. | `nongNghiep.households.form.hint.changeGroup` · `.hint.account` |
| Lỗi số điện thoại · lỗi tài khoản đã liên kết | Số điện thoại chỉ gồm chữ số, mười chữ số và bắt đầu bằng 0. · Tài khoản này đã liên kết với nông hộ khác. | `nongNghiep.households.validation.phone` · `.accountTaken` |

Trạng thái, Responsive, Icon, Ảnh màn hình: như K4, K12, K13.

### Cần chốt

1. **Bắt buộc của các ô:** nguồn không cho thấy dấu \* (NH-US-02: "đề xuất"); spec lấy bắt buộc = Mã, Tên, Nhóm, Tỉnh, Xã (NH-AC-02.2). *Số điện thoại* **không** bắt buộc dù NH-US-02 ghi dấu \* — lệch bảng *Dữ liệu* (§5: tuỳ chọn); spec theo §5. *Ai trả lời:* `ba-analyst`.
2. **Sáu trường của hồ sơ** (E-mail, Giới tính, Ngày sinh, CCCD, Nơi cấp, Ngày cấp) có ở NH-US-02 và chi tiết của nguồn nhưng **không có trong bảng *Dữ liệu* §5** của spec nghiệp vụ; spec vẽ đủ theo NH-US-02. *Ai trả lời:* `ba-analyst` đồng bộ §5; `backend-expert`.
3. **Giá trị *Giới tính*:** *Nam*, *Nữ* (nguồn không liệt kê giá trị). Có giá trị thứ ba thì thêm một mục ở `select`. *Ai trả lời:* người dùng.
4. **Dạng số điện thoại và CCCD:** mười chữ số bắt đầu bằng 0 là giả định (NH-AC-02.5); CCCD không kiểm dạng. *Ai trả lời:* người dùng.
5. **Mã nông hộ:** nhập tay (NH-BR-02) dù `CH-BR-05` nói "mã nông hộ do hệ thống cấp (menu nêu)" và nguồn có mã dạng `NH8000…`. *Ai trả lời:* `ba-analyst`.

---

## Danh sách vườn (`/nong-nghiep/plots`, và tab *Vườn* của chi tiết nhóm)

Nguồn nghiệp vụ: VAC-US-01…05, VAC-BR-01…12, VAC-TB-01. Bản đầu chỉ nghiệp vụ **vườn** (VAC-BR-02). Tám ô nhập: **hộp** `md` (K3). Chi tiết vườn là **hộp xem** (K8) — nguồn có trang riêng, spec dùng hộp cho gọn (*Cần chốt* 1).

### Sơ đồ bố cục

Khung K1; trong tab của nhóm thì lưới không `fill`. Riêng màn này:

```text
- PageHeader (chỉ ở màn riêng) — tiêu đề "Vườn" + mô tả một dòng
- khối danh sách = core-data-grid
  - Toolbar
    - nhóm trái: ô tìm — tên vườn hoặc tên nông hộ (VAC-AC-01.2) · nút "Bộ lọc" — Nông hộ (Combobox; ở tab chỉ hộ của nhóm) · Nhóm sản xuất (CHỈ ở màn riêng) · Trạng thái
    - nhóm phải: Nhập (icon; cần cả Nhập và Thêm) · vạch ngăn · "Thêm mới"   — không Xuất (nguồn không có)
  - cột: name "Tên vườn" (định danh) · address "Địa chỉ" (khối địa chỉ, cắt "…" kèm Tooltip) · area "Diện tích (ha)" (căn phải, `coreUnit` ha)
         · household "Tên nông hộ" · group "Nhóm sản xuất" (CHỈ ở màn riêng) · capacity "Năng lực sản xuất" (căn phải; `coreUnit` tấn/ha; trống "—") · status (tag) · hành động
  - hành động: `show` · `edit` · `overflow` (Menu: "Ngừng hoạt động" / "Kích hoạt lại" — hộp xác nhận `warning`; "Xoá" — hộp `danger`)
```

Ba nút ở cột hành động nên màn gán lại `--core-data-grid-actions-width` theo K2. Không cột *Mã vườn* ở bản đầu — *Cần chốt* 2.

**Hộp Thêm / Sửa vườn** (K3), `md`, hai cột:

```text
- Dialog md — "Thêm vườn" · "Sửa vườn"
  - FormField required "Nông hộ" — Combobox, nông hộ Hoạt động (ở tab nhóm: chỉ hộ của nhóm); Sửa: readonly, không đổi chủ vườn (VAC-BR-01)
  - FormField required "Tên vườn" — coreInput (≤ 200), được trùng (VAC-BR-04)
  - FormField required "Diện tích (ha)" — coreInput inputmode decimal; số > 0, tối đa 4 chữ số thập phân (VAC-BR-03, VAC-TB-01)
  - FormField "Năng lực sản xuất (tấn/ha)" — coreInput inputmode decimal; số ≥ 0 (VAC-BR-08); hướng dẫn nói đơn vị
  - khối địa chỉ — Tỉnh/Thành phố required · Phường/Xã required · Địa chỉ chi tiết (tuỳ chọn) ([49](./49-nong-nghiep-nhom-san-xuat.md))
  - Checkbox "Hoạt động" — tick sẵn
  - chân: [Huỷ] · [Lưu và tạo mới] (chỉ hộp Thêm) · [Lưu]
```

**Hộp xem** (K8) `md`: Nông hộ · Nhóm sản xuất · Tên vườn · Lĩnh vực ("Trồng trọt") · Diện tích (ha) · Năng lực sản xuất · Địa chỉ (`full`) · Trạng thái · nhóm *Thông tin hệ thống* (không Nguồn dữ liệu). **Ngừng hoạt động** (VAC-AC-03.1): vườn không còn tính vào số lượng vườn và tổng diện tích; không hiện ở ô chọn của mùa vụ, công việc mới. **Xoá** (VAC-BR-06): vườn dùng ở mùa vụ, công việc, nhật ký dịch bệnh, yêu cầu bán hàng (các pha khác) thì "đang được dùng"; Pha 1 chưa có nơi dùng nên xoá luôn được. **Tệp nhập** (K11, VAC-US-04): *Mã nông hộ* · *Tên vườn* · *Diện tích (ha)* · *Tỉnh/Thành phố* · *Phường/Xã* · *Địa chỉ chi tiết* · *Năng lực sản xuất* (tỉnh, xã ghi bằng tên); dòng có nông hộ không tồn tại, diện tích ≤ 0 hay không phải số là dòng lỗi; bắt buộc: mã nông hộ, tên vườn, diện tích, tỉnh, xã.

### Câu chữ

Danh từ `{{doiTuong}}` = *vườn*. Câu mẫu K15 áp, trừ các dòng ghi đè.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề màn, mục menu | Vườn | `nongNghiep.plots.title` · `menu.nong-nghiep-plots` |
| Mô tả (ghi đè) | Các vườn canh tác của nông hộ: diện tích, địa chỉ và năng lực sản xuất. | `nongNghiep.plots.description` |
| Ô tìm (ghi đè) | Tìm theo tên vườn hoặc tên nông hộ | `nongNghiep.plots.search.label` |
| Tiêu đề cột | Tên vườn · Địa chỉ · Diện tích (ha) · Tên nông hộ · Nhóm sản xuất · Năng lực sản xuất | `nongNghiep.plots.column.name` · `.address` · `.area` · `.household` · `.group` · `.productionCapacity` |
| Nhãn trường lọc riêng | Nông hộ · Nhóm sản xuất | `nongNghiep.plots.filter.household` · `.group` |
| Nhãn ô form (và mục hộp xem, cột tệp nhập) | Nông hộ · Tên vườn · Diện tích (ha) · Năng lực sản xuất (tấn/ha) · Lĩnh vực | `nongNghiep.plots.form.field.household` · `.name` · `.area` · `.productionCapacity` · `.field` |
| Tên nút `…` · hai mục menu | Thao tác khác · Ngừng hoạt động · Kích hoạt lại | `nongNghiep.plots.row.more` · `.action.deactivate` · `.action.activate` |
| Hộp ngừng hoạt động — tiêu đề · mô tả | Ngừng hoạt động vườn {{name}}? · Vườn không còn tính vào số lượng vườn và tổng diện tích, và không hiện ở ô chọn của mùa vụ, công việc mới. | `nongNghiep.plots.deactivate.title` · `.message` |
| Toast ngừng · kích hoạt lại | Đã ngừng hoạt động vườn {{name}}. · Đã kích hoạt lại vườn {{name}}. | `nongNghiep.plots.toast.deactivated` · `.activated` |
| Lỗi diện tích | Diện tích phải là số lớn hơn 0, tối đa 4 chữ số thập phân. | `nongNghiep.plots.validation.area` |
| Lỗi năng lực | Năng lực sản xuất phải là số không âm. | `nongNghiep.plots.validation.productionCapacity` |
| Rỗng — chưa có (tab nhóm) | Chưa có vườn. | `nongNghiep.plots.empty.title` |

### Trạng thái

Như K12. Riêng màn này: chọn nông hộ ở hộp Thêm chưa có thì hộp vẫn mở, ô *Nông hộ* hiện "Không có dữ liệu".

### Responsive

Như K13. Tám cột ở màn riêng, bảy ở tab: cuộn ngang trong vùng lưới.

### Icon

Bảng [Icons.md](../Icons.md) §5: `add`, `search`, `filter`, `clear-filter`, `decline`, `upload` (Nhập), `show`, `edit`, `overflow`, `refresh`. Menu: `map-2`.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Chi tiết vườn là hộp, không trang:** nguồn có trang *Chi tiết vườn, ao, chuồng* với ba thẻ (thông tin chung, thông tin sản xuất, quyền sở hữu, lịch sử khảo sát), nhưng các trường đó nằm ngoài bảng *Dữ liệu* §5 và Pha 2 hay P1-Q23 giữ. *Ai trả lời:* người dùng.
2. **Trường của nguồn không có trong §5, spec không vẽ:** *Diện tích sản xuất*, *Hình ảnh*, *Thông tin sản xuất* (loài, mô hình, hiện trạng), *Quyền sở hữu* (hình thức, hạn hợp đồng thuê), và **Mã vườn** do hệ thống cấp (`<mã nông hộ>.nnn`, VAC-BR-04) — bảng *Dữ liệu* không có cột mã. *Ai trả lời:* `ba-analyst`, người dùng.
3. **Năng lực sản xuất ở vườn là ô tuỳ chọn** (VAC-BR-08); vườn chưa nhập thì nông hộ và nhóm hiện "Đang cập nhật" khi không vườn nào có. *Ai trả lời:* người dùng.

---

## Loại tài khoản và đối tượng — không có màn

Nguồn nghiệp vụ: [`loai-tai-khoan-doi-tuong/business-rules.md`](../../../spec/nong-nghiep/loai-tai-khoan-doi-tuong/business-rules.md) — LTK-BR-01…06, P1-Q08 (giả định: bỏ), P1-Q06 (chốt: nông hộ tự đăng nhập). **Spec nghiệp vụ bỏ** *Loại tài khoản* và *Đối tượng*; không có màn, bảng, cột nào của module cho hai khái niệm này. Bảng dưới cho người dựng biết **không dựng gì** và chỗ đã thay:

| Nguồn có | Spec thay bằng | Ở đâu |
| --- | --- | --- |
| Cột và ô *Loại tài khoản* ở màn tài khoản | Không có. Tài khoản "Nông hộ" = người dùng Core **liên kết** một hồ sơ nông hộ (LTK-BR-04); màn Người dùng của Core không đổi, không cột mới | Ô *Tài khoản đăng nhập* của form nông hộ (mục trên) |
| Ô *Đối tượng* bắt buộc của vai trò | Không có. Phân quyền chỉ qua vai trò và ma trận quyền màn × thao tác của Core (LTK-BR-01); màn Vai trò của Core ([11-vai-tro.md](./11-vai-tro.md)) không đổi | Core |
| Vai trò dựng sẵn (*Ban ICS*, *Quản lý kho*…, *Nông hộ của Lĩnh vực Trồng trọt*) | Không seed vai trò (LTK-BR-02); `README.md` §5 gợi ý bộ vai trò để quản trị tự tạo | `README.md` §5 |
| Giới hạn dữ liệu theo vai trò (*Quản lý kho cấp nhóm*) | Không ở bản đầu (P1-Q07); phạm vi hẹp theo dòng chỉ cho **người dùng liên kết nông hộ** | [51](./51-nong-nghiep-ho-so-nong-ho-cua-toi.md) |

Hàng bảng quyền của module ở màn Vai trò (LTK-AC-01.1) có một hàng mỗi tài nguyên Pha 1 với đúng các ô thao tác mà tệp menu khai; nhãn hàng là khoá `permission.<code>` và `menu.<code>` backend gửi (tệp 44) — việc của `backend-expert`. **Cần chốt:** không còn câu riêng; mâu thuẫn P1-Q08 (bỏ) với `README.md` §5 (gợi ý vai trò) đã được README ghi là "chưa duyệt" nên không phải việc của spec này.

---

## Phân quyền theo nút — Nông hộ và Vườn

Thiếu quyền thì phần tử không được vẽ, không có nút mờ ([ListScreen.md](../Templates/ListScreen.md) §2). Hành động gọi theo tên ở mục *Quyền* của tệp menu; khoá không chép lại.

| Phần tử | Hành động (mục *Quyền*) |
| --- | --- |
| Mục menu *Nông hộ*, tuyến danh sách, chi tiết, tab *Nông hộ* | Xem nông hộ |
| Nút "Thêm nông hộ", tuyến `new` | Thêm nông hộ |
| Nút `edit`, nút "Sửa…" ở chi tiết, tuyến `:id/edit`, ô Hoạt động, mục *Loại bỏ khỏi nhóm*, *Ngừng hoạt động*, *Kích hoạt lại*, ô *Tài khoản đăng nhập* | Sửa nông hộ |
| Mục *Xoá* ở menu `…` | Xoá nông hộ |
| Nút Xuất ở danh sách nông hộ | Xuất nông hộ |
| Section "Các lần đánh giá" ở chi tiết nông hộ | Xem kết quả đánh giá (`control-assessments`, [76](./76-nong-nghiep-ke-hoach-kiem-soat-thuc-hien-danh-gia.md)) |
| Mục *Gán vai trò ban quản lý…* | Thêm (gán) ban quản lý — [49](./49-nong-nghiep-nhom-san-xuat.md) |
| Mục menu *Vườn*, tuyến danh sách, tab *Vườn*, nút `show`, hộp xem | Xem vườn |
| Nút "Thêm mới" của vườn | Thêm vườn |
| Nút `edit` của vườn; mục *Ngừng hoạt động*, *Kích hoạt lại* | Sửa vườn |
| Mục *Xoá* của vườn | Xoá vườn |
| Nút Nhập của vườn — cần **cả hai** | Nhập vườn **và** Thêm vườn |

Người chỉ có Xem nông hộ thấy lưới và chi tiết không nút nào (NH-AC-02.9); chỉ có Xem vườn thì chỉ nút `show` (VAC-AC-02.8). Ngoài quyền, phạm vi hẹp theo liên kết nông hộ ([51](./51-nong-nghiep-ho-so-nong-ho-cua-toi.md)).

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: các màn là màn Module, không có seam `CORE_SCREEN_EXT`.
