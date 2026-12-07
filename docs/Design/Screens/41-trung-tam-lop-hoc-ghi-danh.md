---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Trung tâm dạy thêm — Lớp học (lịch học, học phí lớp) và Ghi danh — màn hình

📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Viết 2026-11-21 cho lượt 2/3 của module `trung-tam-day-them` (nhánh `projects/trung-tam-day-them/dev`, bộ màu theo [ADR-0165](../../adr/0165-nhanh-du-an-dat-navy-dong-nen-vua-lam-mac-dinh-bang-token-core-them-token-nhan-va-phan-loai-cho-tag-badge-avatar-the-so-lieu-khong-gop-ve-main.md)). Mã module đã có trên đĩa (đọc 2026-11-22; lệnh `ls src/FE/src/app/modules/trung-tam`) nhưng chưa ai đối chiếu với tệp này, nên nhãn và `verified` giữ nguyên tới lúc đối chiếu. Mọi câu trong tệp là đích đến, không phải hiện trạng ([`../CLAUDE.md`](../CLAUDE.md) §2). Người dùng duyệt ngày 2026-11-21 mọi lựa chọn mặc định của spec màn cho cả ba lượt, nên tệp không có câu chờ duyệt; chỗ nghiệp vụ chưa đủ thì tệp chọn cách đơn giản nhất và ghi ở *Cần chốt* của màn.

**Lượt 2026-11-23 — chỗ dùng màu phân loại** (người dùng chốt *tô màu như bản xem trước*; luật dùng ở [`../DESIGN.md`](../DESIGN.md) §2). Nguồn: bản xem trước bộ màu Navy + Đồng đã duyệt 2026-11-19, mục *Phối màu — dữ liệu và điểm nhấn*, khối *Danh sách lớp học* và khối *Nhãn môn học (mỗi môn một màu phân loại cố định)*. Đổi ở danh sách lớp: cột Môn chữ → `core-tag` — tông `none` trong lúc hướng *tông lưu trên bản ghi* tạm dừng, tên dài xuống dòng (người dùng chốt 2026-11-23; mục 4 ở *Cần chốt* của danh sách lớp); cột Giáo viên chữ → `Avatar` cỡ `sm` rồi tên. Hai màn Thêm / Sửa, chi tiết lớp và danh sách ghi danh không đổi: bản xem trước không có chúng.

Hai menu, bốn màn: **Lớp học** có danh sách, trang Thêm / Sửa, trang chi tiết (nơi xem và đặt học phí lớp theo tháng); **Ghi danh** có danh sách kèm hộp Thêm và hộp Sửa. Lớp học là nơi giáo vụ mở lớp; Ghi danh xếp học sinh vào lớp đó. Từ chi tiết lớp có một liên kết sang danh sách ghi danh đã lọc theo lớp. Màn danh sách theo đúng khuôn và hộp thoại của [40-trung-tam-danh-muc-goc.md](./40-trung-tam-danh-muc-goc.md) mục *Khuôn chung* (K1–K8); tệp này chỉ khai chỗ riêng, không chép lại.

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); mục menu của màn ở trạng thái đang chọn
> **Quyền:** mục *Quyền* của [Lớp học](../../../spec/trung-tam-day-them/lop-hoc/business-rules.md) và [Ghi danh](../../../spec/trung-tam-day-them/ghi-danh/business-rules.md); cơ chế ẩn nút theo `CH-BR-04` ở [`README.md`](../../../spec/trung-tam-day-them/README.md) §5. Bảng *Phân quyền theo nút* cuối tệp

**Nguồn nghiệp vụ:** `business-rules.md` của hai menu (*User Story*, *Business Rule*, *Dữ liệu*, *Thông báo riêng*) và luật chung `CH-` ở README §5. Hai menu chưa có `ui-spec.md`, nên dữ liệu hiện và thao tác có lấy thẳng từ các mục đó.

**Tên không gian dịch.** `trungTam.classes.*`, `trungTam.enrollments.*`, cùng quy ước và tầng tệp dịch với [40-trung-tam-danh-muc-goc.md](./40-trung-tam-danh-muc-goc.md) (đoạn *Tên không gian dịch*). Khoá thứ trong tuần là `trungTam.classes.day.<n>` với `n` theo cột `day_of_week` (1 = Thứ hai … 7 = Chủ nhật).

**Mục menu của hai màn** (đã chốt 2026-11-21). Nhóm *Đào tạo* chỉ chứa hai mục này; nhóm của các menu còn lại khai ở tệp của chúng. Năm icon lấy từ bảng icon Core ([Icons.md](../Icons.md) §5), không thêm icon.

| Mục menu | Đường dẫn | Icon | Khoá nhãn menu |
| --- | --- | --- | --- |
| Nhóm cha *Đào tạo* | — | `open-folder` | `menu.trung-tam-training` |
| Lớp học | `/trung-tam/classes` | `appointment-2` | `menu.trung-tam-classes` |
| Ghi danh | `/trung-tam/enrollments` | `add-employee` | `menu.trung-tam-enrollments` |

---

## Danh sách lớp học (`/trung-tam/classes`)

Nguồn nghiệp vụ: [`lop-hoc/business-rules.md`](../../../spec/trung-tam-day-them/lop-hoc/business-rules.md) — LH-US-01, LH-BR-01…03, §5 *Dữ liệu*. Danh sách theo K1 của tệp 40 với các lựa chọn bỏ chế độ xem, Cài đặt bảng, cột chọn, hàng loạt, Nhập. Khác tệp 40: Thêm và Sửa **mở trang riêng**, không hộp thoại (form có lịch học nhiều dòng), và tên lớp là liên kết sang trang chi tiết.

### Sơ đồ bố cục

```text
- PageHeader — tiêu đề "Lớp học" + mô tả một dòng
- khối danh sách = core-data-grid fill
  - Toolbar
    - nhóm trái: ô tìm — tìm theo tên lớp (LH-AC-01.8); KHÔNG nút Bộ lọc (Cần chốt 1)
    - nhóm phải: Xuất — CHỈ ICON `download`; ẩn khi thiếu quyền Xuất; vô hiệu khi 0 dòng
                 · vạch ngăn · nút chính "Thêm mới" icon `add` → trang Thêm (không hộp thoại)
  - cột:
    - name "Tên lớp" — identifier, grow, sortable (mặc định tăng); ô là <a routerLink> sang chi tiết, queryParamsHandling preserve
    - subjectName "Môn" — core-tag tông none, không icon (Tag.md): tông none trong lúc hướng tông lưu trên bản ghi tạm dừng
        (DESIGN.md §2 *Chọn n*, người dùng chốt 2026-11-23); cột khai wrap, tên dài xuống dòng trong viên (DataGrid.md đoạn
        *Ngoại lệ — cột wrap*); subjectName rỗng (môn đã xoá, classes.md §1) → "—", không tag
    - teacherName "Giáo viên" — core-avatar cỡ sm (chữ cái đầu, tông băm theo tên — Avatar.md, trang trí, không label)
        rồi tên; không có → "—", không avatar
    - schedule "Lịch học" — mỗi dòng "Thứ ba 18:00 – 19:30" (coreTimeRange), nối bằng dấu chấm phẩy; cắt "…" kèm Tooltip liệt kê đủ; chưa xếp lịch → "—" (LH-BR-02)
    - startDate "Ngày bắt đầu" — sortable; coreDate
    - endDate "Ngày kết thúc" — coreDate; trống → "—"
    - cột hành động (K2 của tệp 40) — `edit` → trang Sửa; `delete` → hộp xác nhận xoá
```

Học phí không nằm trên danh sách: mức học phí phụ thuộc tháng (LH-BR-05) và xem ở trang chi tiết. Ghi chú của lớp cũng chỉ ở chi tiết, nên cột nào bị cuộn ngang thì không mất thông tin.

**Accessibility.** Mở màn: focus vào ô tìm. Thứ tự Tab: ô tìm → Xuất → Thêm mới → vùng cuộn của lưới (liên kết tên lớp rồi nút `edit`, `delete` của từng hàng, tên nút nêu tên lớp) → Pagination. Hộp xác nhận xoá theo K4 của tệp 40.

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n | Nguồn |
| --- | --- | --- | --- |
| Tiêu đề màn, tab trình duyệt, mục menu | Lớp học | `trungTam.classes.title` · `menu.trung-tam-classes` | `business-rules.md` §1 |
| Mô tả dưới tiêu đề | Danh sách lớp do trung tâm mở: môn, giáo viên, lịch học và thời gian chạy. | `trungTam.classes.description` | — |
| Nút chính | Thêm mới | `trungTam.classes.action.add` | — |
| Ô tìm | Tìm theo tên lớp | `trungTam.classes.search.label` | LH-AC-01.8 |
| Tiêu đề cột | Tên lớp · Môn · Giáo viên · Lịch học · Ngày bắt đầu · Ngày kết thúc | `trungTam.classes.column.name` · `.subject` · `.teacher` · `.schedule` · `.startDate` · `.endDate` | `business-rules.md` §5 |
| Tên thứ trong tuần (lịch học, form) | Thứ hai · Thứ ba · Thứ tư · Thứ năm · Thứ sáu · Thứ bảy · Chủ nhật | `trungTam.classes.day.1` … `.day.7` | LH-BR-02 |
| `caption` của bảng | Danh sách lớp học | `trungTam.classes.table.caption` | — |
| `aria-label` nút sửa · nút xoá của dòng | Sửa lớp {{name}} · Xoá lớp {{name}} | `trungTam.classes.row.editLabel` · `.deleteLabel` | — |
| Tooltip hai nút dòng | Sửa… · Xoá | `trungTam.classes.action.edit` · `.delete` | — |
| Toast xoá xong | Đã xoá lớp {{name}}. | `trungTam.classes.toast.deleted` | CH-TB-03 |
| Hộp xác nhận xoá — tiêu đề · mô tả hậu quả | Xoá lớp {{name}}? · Lớp sẽ biến khỏi danh sách và các ô chọn lớp. Không thể hoàn tác. | `trungTam.classes.delete.confirmTitle` · `.confirmMessage` | CH-TB-05 |
| Hộp "đang được dùng" — tiêu đề · câu nêu tên · dòng nơi dùng · gợi ý | Không xoá được lớp học · Lớp {{name}} đã có ghi danh nên không thể xoá. · {{count}} lượt ghi danh · Hãy đặt ngày kết thúc cho lớp thay vì xoá. | `trungTam.classes.inUse.title` · `.message` · `.byEnrollments` · `.hint` | CH-TB-06 · LH-AC-01.7 · LH-BR-08 |
| Rỗng — chưa có lớp: tiêu đề · mô tả · nút | Chưa có lớp học. · Danh sách lớp học đang trống. · Thêm mới | `trungTam.classes.empty.title` · `.description` · `trungTam.classes.action.add` | CH-TB-09 |
| Rỗng — không có kết quả: tiêu đề · mô tả · nút | Không có lớp học phù hợp. · Đổi từ khoá để xem lại danh sách. · Xoá tìm kiếm | `trungTam.classes.noResults.title` · `.description` · `.clear` | CH-TB-10 |
| Khối lỗi tải danh sách — tiêu đề | Không tải được danh sách lớp học | `trungTam.classes.error.loadFailed` | — |

### Trạng thái

Như K5 của tệp 40. Riêng màn này:

- **rỗng — tìm không ra:** nút chỉ xoá từ khoá (màn không có bộ lọc).
- **Thêm mới / `edit`:** điều hướng sang trang form (màn kế); quay lại bằng nút Huỷ hay Lưu thì về danh sách đúng truy vấn cũ.

### Responsive

Như K6 của tệp 40. Sáu cột, ở 1440 vừa khung; từ 1024 trở xuống cuộn ngang trong vùng lưới với cột "Tên lớp" ghim trái. Không cột nào ẩn, nên lịch học, giáo viên luôn có ở lưới.

### Icon

Dùng bảng [Icons.md](../Icons.md) §5: `add`, `search`, `download` (Xuất), `overflow` (menu "…" của Toolbar khi hẹp), `edit`, `delete`, `refresh` (Thử lại). Menu: `appointment-2`, `open-folder`. Không icon riêng của màn.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

Mục 1–3 đã chốt ngày 2026-11-21 theo cách đơn giản nhất của spec; mục 4 chờ người dùng (lượt 2026-11-23):

1. **Bộ lọc:** danh sách lớp không có bộ lọc, chỉ ô tìm theo tên lớp (nghiệp vụ không nêu trường lọc).
2. **Thứ tự mặc định, cột sắp xếp được:** tên lớp tăng dần; sắp xếp được theo Tên lớp và Ngày bắt đầu.
3. **Xuất:** như Học sinh — nút chỉ icon, `csv`, đúng các cột của danh sách, không `bySelection`. Việc giao `backend-expert`: card hợp đồng endpoint xuất của lớp.
4. **Nhãn môn — đã chốt (người dùng 2026-11-23).** (a) Tông `none` trong lúc hướng *tông lưu trên bản ghi* tạm dừng ([`../DESIGN.md`](../DESIGN.md) §2, đoạn *Chọn `n`*); khi hướng mở lại thì thêm một trường vào [`../../contracts/du-an/classes.md`](../../contracts/du-an/classes.md) §1 và [`../../contracts/du-an/reports.md`](../../contracts/du-an/reports.md) §2. (b) Tên môn dài xuống dòng trong viên, cột khai `wrap` ([Tag.md](../Components/Tag.md) *Cần chốt* 8). Cột Giáo viên không chờ gì.

---

## Thêm / Sửa lớp học (`/trung-tam/classes/new`, `/trung-tam/classes/:id/edit`)

**Trang riêng, không hộp thoại.** Form có sáu trường thông tin, lịch học nhiều dòng và (khi Thêm) học phí ban đầu; [Dialog.md](../Components/Dialog.md) mục *Khi nào dùng* đẩy form dài và có nhóm tiêu đề phụ sang [ObjectPage.md](../Components/ObjectPage.md). Tuyến literal `new` khai trước tuyến tham số `:id`. Thêm và Sửa **cùng một trang**, khác ở tiêu đề, giá trị ban đầu và phần *Học phí* (chỉ có khi Thêm). Nguồn nghiệp vụ: LH-US-01, LH-BR-01, LH-BR-02, LH-BR-07.

### Sơ đồ bố cục

```text
- Khung ứng dụng — 00-khung-ung-dung.md
  - main — cuộn dọc bình thường (không phải màn danh sách), đệm theo AppShell.md
    - PageHeader (placement content) — [corePageBack] → nơi đã mở form (danh sách giữ truy vấn, hay chi tiết lớp);
        đường dẫn "Đào tạo" (không liên kết) › "Lớp học" (về danh sách, giữ truy vấn) › tiêu đề trang
      - tiêu đề: "Thêm lớp học" · "Sửa lớp học"; KHÔNG nhóm hành động — nút kết thúc ở thanh chân
    - ObjectPage navigation="anchors" — không khối tóm tắt; thanh neo hai phần (Thêm: ba phần)
      - phần "Thông tin lớp" — core-grid hai cột theo vùng chứa, một cột khi hẹp
        - FormField required "Tên lớp" — coreInput text, span cả hàng; không bắt buộc duy nhất (LH-BR-01)
        - FormField required "Môn" — Combobox single, searchMode local; nguồn: danh mục Môn học
        - FormField "Giáo viên" — Combobox single, searchMode local, clearable; nguồn: giáo viên Đang dạy
            (LH-AC-01.9); khi Sửa mà giáo viên hiện tại đã Đã nghỉ thì mục đó vẫn có trong danh sách, kèm description "Đã nghỉ"
        - FormField required "Ngày bắt đầu" — DatePicker một ngày (dd/mm/yyyy)
        - FormField "Ngày kết thúc" — DatePicker, min = Ngày bắt đầu (LH-BR-01); trống = chưa biết
        - FormField "Ghi chú" — textarea[coreInput] maxlength theo cột, counter bật, span cả hàng
      - phần "Lịch học" — danh sách dòng lịch, không bắt buộc (LH-BR-02)
        - mỗi dòng: core-grid, nhóm role="group" có aria-label "Dòng lịch {{n}}"
          - FormField required "Thứ" — select[coreInput], bảy mục Thứ hai … Chủ nhật
          - FormField required "Giờ bắt đầu" — ô giờ (Cần chốt 1)
          - FormField required "Giờ kết thúc" — ô giờ; lỗi LH-TB-02 hiện dưới ô này của đúng dòng (LH-AC-01.4)
          - Button ghost chỉ-icon `delete` "Xoá dòng lịch" — bỏ dòng khỏi form, không hỏi xác nhận (chưa lưu)
        - Button secondary "Thêm dòng lịch" icon `add` — đứng cuối danh sách; chưa có dòng nào thì chỉ có nút này kèm một câu nói lớp chưa xếp lịch
      - phần "Học phí" — CHỈ khi Thêm
        - FormField required "Học phí ban đầu" — ô nhập số tiền (Cần chốt 2); hướng dẫn dưới ô: "Áp từ tháng {{month}}, các tháng sau kế thừa mức này"
            với tháng lấy từ Ngày bắt đầu (LH-AC-01.1), trống khi chưa chọn ngày; thêm dòng định dạng "{{amount}}" khi giá trị hợp lệ
      - [coreObjectPageFooter] — core-action-bar dính đáy vùng cuộn
        - nhóm trái: nút thông báo của form (chỉ khi còn lỗi, đếm lỗi, bấm một tin là tới ô)
        - nhóm phải: Button secondary "Huỷ" rồi Button primary "Lưu" (type submit, gắn với <form> bọc cả các phần)
  - lớp nổi (tầng 5) — Dialog xác nhận hỏi bỏ thay đổi, Toast
```

Khi Sửa, mức học phí **không** nằm trên form: đặt hay đổi học phí là thao tác riêng với quyền riêng (LH-BR-07), làm ở trang chi tiết. Nút Lưu của trang Sửa không đụng `class_fee`.

**Accessibility — focus và thứ tự Tab.**

- Mở trang: focus vào ô "Tên lớp" (mở form là để nhập).
- Thứ tự Tab = thứ tự nhìn: nút quay lại → đường dẫn → thanh neo → các ô từ trên xuống, trái sang phải → từng dòng lịch (Thứ, Giờ bắt đầu, Giờ kết thúc, Xoá dòng) → "Thêm dòng lịch" → ô học phí (Thêm) → nút thông báo (nếu có) → Huỷ → Lưu.
- Bấm "Thêm dòng lịch": dòng mới hiện, focus vào ô "Thứ" của nó. Bấm "Xoá dòng lịch": dòng biến mất, focus về nút "Xoá dòng lịch" của dòng liền trước, hoặc "Thêm dòng lịch" khi không còn dòng.
- `Enter` trong ô một dòng gửi form; trong ô nhiều dòng xuống dòng.
- Bấm Lưu mà không hợp lệ: không lưu, lỗi dưới từng ô, nút thông báo đếm lỗi, focus về ô lỗi đầu. Huỷ khi chưa đổi gì: về ngay; đã đổi: hộp xác nhận mức `ask` `chung.roiBieuMau.*` (CH-TB-08), rời trang bằng đường khác do `unsavedChangesGuard` hỏi như màn Học sinh ở tệp 40 ([40-trung-tam-danh-muc-goc.md](./40-trung-tam-danh-muc-goc.md)).
- Lưu `loading` (`aria-busy`), bấm lặp bị bỏ qua; Huỷ `disabled` lúc đang lưu.

### Câu chữ

Nút Lưu, Huỷ dùng `chung.luu`, `chung.huy`; chữ thanh chân ở `chung.thanhThaoTac.*`; tên thứ ở bảng của danh sách.

| Phần tử | Câu hiển thị | Khoá i18n | Nguồn |
| --- | --- | --- | --- |
| Tiêu đề trang Thêm · Sửa | Thêm lớp học · Sửa lớp học | `trungTam.classes.form.titleCreate` · `.titleEdit` | — |
| Tên ba phần (thanh neo, tiêu đề phần) | Thông tin lớp · Lịch học · Học phí | `trungTam.classes.form.section.info` · `.schedule` · `.fee` | — |
| Nhãn ô nhập | Tên lớp · Môn · Giáo viên · Ngày bắt đầu · Ngày kết thúc · Ghi chú · Học phí ban đầu | `trungTam.classes.form.field.name` · `.subject` · `.teacher` · `.startDate` · `.endDate` · `.note` · `.initialFee` | `business-rules.md` §5 |
| Nhãn ô trong dòng lịch | Thứ · Giờ bắt đầu · Giờ kết thúc | `trungTam.classes.form.schedule.day` · `.startTime` · `.endTime` | `business-rules.md` §5 |
| Nút thêm dòng · nút xoá dòng · tên nhóm dòng · câu khi chưa có dòng | Thêm dòng lịch · Xoá dòng lịch · Dòng lịch {{n}} · Lớp chưa có lịch học. | `trungTam.classes.form.schedule.add` · `.remove` · `.rowLabel` · `.empty` | LH-BR-02 |
| Placeholder ô chọn môn, giáo viên | Gõ tên môn để tìm · Gõ tên giáo viên để tìm | `trungTam.classes.form.subjectPlaceholder` · `.teacherPlaceholder` | — |
| Chú thích giáo viên đã nghỉ trong ô chọn | Đã nghỉ | `trungTam.classes.form.teacherInactive` | LH-AC-01.9 |
| Hướng dẫn dưới ô học phí ban đầu | Áp từ tháng {{month}}, các tháng sau kế thừa mức này. · {{amount}} mỗi tháng | `trungTam.classes.form.initialFeeHint` · `trungTam.classes.fee.amountPreview` | LH-BR-05 |
| Lỗi ô bắt buộc trống | Vui lòng nhập tên lớp. · Vui lòng chọn môn. · Vui lòng chọn ngày bắt đầu. · Vui lòng nhập học phí ban đầu. | `trungTam.classes.validation.required.name` · `.subject` · `.startDate` · `.initialFee` | CH-TB-04 · LH-AC-01.2 |
| Lỗi ngày kết thúc trước ngày bắt đầu | Ngày kết thúc phải sau ngày bắt đầu. | `trungTam.classes.validation.endBeforeStart` | LH-TB-01 · LH-AC-01.3 |
| Lỗi giờ kết thúc không sau giờ bắt đầu — chỉ đúng dòng lỗi | Giờ kết thúc phải sau giờ bắt đầu. | `trungTam.classes.validation.timeOrder` | LH-TB-02 · LH-AC-01.4 |
| Lỗi hai dòng lịch trùng thứ và giờ bắt đầu | Dòng lịch này trùng một dòng lịch khác của lớp. | `trungTam.classes.validation.scheduleDuplicate` | `business-rules.md` §5 — chưa có mã `TB`, *Cần chốt* 3 |
| Lỗi học phí sai dạng (âm, chữ, thập phân) | Học phí phải là số nguyên đồng, không âm. | `trungTam.classes.validation.fee.invalid` | CH-TB-07 · LH-AC-02.4 |
| Toast thêm · sửa xong | Đã thêm lớp {{name}}. · Đã lưu thay đổi của lớp {{name}}. | `trungTam.classes.toast.created` · `.updated` | CH-TB-01 · CH-TB-02 |
| `aria-label` và tooltip nút quay lại ở đầu trang Thêm · Sửa | Quay lại | `trungTam.classes.form.back` | — |
| Khối lỗi tải lớp để sửa — tiêu đề (nút "Thử lại" là `chung.thuLai`) | Không tải được lớp học | `trungTam.classes.error.loadOneFailed` | — |
| Nút tải lại khi lớp đã bị sửa nơi khác (bản ghi cũ, 409) | Tải lại | `trungTam.classes.form.reload` | — |
| Hộp hỏi bỏ thay đổi | Câu của khoá chung | `chung.roiBieuMau.*` | CH-TB-08 |

### Trạng thái

- **mặc định:** Thêm — mọi ô trống, Ngày bắt đầu trống, không dòng lịch, học phí trống, không lỗi. Sửa — điền sẵn từ bản ghi gồm các dòng lịch, không phần *Học phí*.
- **đang tải:** chỉ ở Sửa mở thẳng bằng địa chỉ — lớp phủ bận ba chấm trên thân khi tải quá một giây ([BusyIndicator.md](../Components/BusyIndicator.md)), `PageHeader` và nút quay lại hiện ngay, [Lưu] vô hiệu tới khi có dữ liệu. Ba ô chọn tải danh mục của chúng: `Combobox` hiện `loading`, các ô khác dùng được.
- **đang lưu:** [Lưu] `loading`, [Huỷ] `disabled`, các ô giữ nguyên.
- **rỗng:** không áp dụng — form luôn có ô; lịch học trống là hợp lệ (LH-BR-02). Sửa mà lớp không còn (đã xoá): thân trang là `EmptyState` `record-not-found`, `PageHeader` giữ nút quay lại, không thanh chân.
- **lỗi:** lỗi tải bản ghi để Sửa và 403, 429 đi đường chung của interceptor. Lỗi lưu từ máy chủ vào đúng ô (ví dụ Ngày kết thúc); lỗi không gắn được ô vào hộp thông báo chung.
- **kiểm tra dữ liệu:** lỗi hiện dưới từng ô khi rời ô đã chạm và khi bấm [Lưu]; nút thông báo của thanh chân đếm lỗi; focus về ô lỗi đầu. Bắt buộc: Tên lớp, Môn, Ngày bắt đầu, và Học phí ban đầu khi Thêm (LH-BR-01); giáo viên, ngày kết thúc, lịch học không bắt buộc. Không kiểm trùng giáo viên giữa các lớp, không cảnh báo.
- **sau khi lưu:** về chỗ đã mở form (danh sách giữ truy vấn, hay chi tiết với dữ liệu mới) và hiện toast; thêm xong thì về danh sách.

### Responsive

| Khung nhìn | Hành vi |
| --- | --- |
| 1440 | Lưới hai cột trong phần *Thông tin lớp*; "Tên lớp" và "Ghi chú" trải cả hàng; dòng lịch xếp ngang một hàng; thanh neo một hàng |
| 1024 | Dải điều hướng thu hẹp; lưới hai cột theo bề rộng của chính lưới ([Layout.md](../Components/Layout.md)), về một cột khi vùng chứa hẹp |
| 749 | Một cột; dòng lịch xuống thành hai hàng (Thứ trên, hai ô giờ dưới); thanh neo cuộn ngang |
| 390 | Một cột; mỗi ô giờ một hàng; nhóm nút thanh chân xuống dòng, nút chính vẫn ngoài cùng phải; ngăn kéo điều hướng |

Không ô nào ẩn vì hẹp, nên không thông tin nào mất. Thanh chân dính đáy vùng cuộn ở mọi khổ ([ActionBar.md](../Components/ActionBar.md)).

### Icon

Dùng bảng [Icons.md](../Icons.md) §5: `nav-back` (quay lại), `calendar` (ô ngày), `slim-arrow-down` (mở danh sách của `Combobox`, mũi tên của ô Thứ), `add` (Thêm dòng lịch), `delete` (Xoá dòng lịch), `decline` (nút xoá giá trị của ô chọn), `error` và `alert` (thanh chân). Không icon riêng của màn.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

Hai chỗ **Core chưa có component**; tệp chọn cách đơn giản nhất đang có và ghi ra để người dựng không tự bịa:

1. **Ô nhập giờ.** `FormField` chỉ khai ô native `input`, `textarea`, `select` ([FormField.md](../Components/FormField.md)); `DatePicker` chỉ chọn ngày; không có `TimePicker`. Spec dùng `<input coreInput type="time">` native trong `FormField` (bước một phút), hiển thị chữ ở nơi khác bằng `coreTimeRange`. Hình giờ 24 hay 12 của ô phụ thuộc trình duyệt và hệ điều hành, chưa kiểm. Muốn định dạng cố định `HH:mm` thì thêm component `TimePicker` — việc của `design-expert` (spec `Components/`) rồi `frontend-expert`; không chặn bản đầu.
2. **Ô nhập số tiền.** `FormField.md` hàng 13 bỏ biến thể `number` "tới khi có nơi dùng đầu tiên"; Học phí là nơi dùng đầu tiên. Spec dùng `<input coreInput numeric inputmode="numeric">` nhận chữ số, giá trị gửi là số nguyên; chưa có dấu phân cách hàng nghìn **trong ô**, nên dưới ô có dòng định dạng `coreMoney` ("{{amount}} mỗi tháng"). Lỗi ở ca âm, chữ, thập phân là CH-TB-07; số 0 hợp lệ (CH-BR-01). Muốn phân cách ngay trong ô thì mở rộng `FormField` — `design-expert`, rồi `frontend-expert`; không chặn bản đầu.

Đã chốt ngày 2026-11-21 theo cách đơn giản nhất:

3. **Hai dòng lịch trùng thứ và giờ bắt đầu** vi phạm ràng buộc duy nhất của `class_schedule` nhưng chưa có mã `TB`. Spec đặt một câu ở dòng đó (bảng *Câu chữ*); `ba-analyst` thêm mã `TB` nếu muốn.
4. **Quyền Thêm và quyền đặt học phí.** LH-BR-01 bắt buộc học phí ban đầu khi Thêm, LH-BR-07 đòi quyền riêng để đặt học phí. Spec cho nút Thêm mới theo quyền Thêm, ô học phí ban đầu luôn hiện bắt buộc; máy chủ từ chối thì đi đường 403 chung. Vai trò gợi ý ở README §6 không cấp Thêm lớp cho vai trò nào ngoài Quản trị, nên chỗ này chỉ có hiệu lực khi vai trò tự tạo có Thêm mà thiếu đặt học phí. `ba-analyst` xác nhận.
5. **Giáo viên hiện tại đã nghỉ khi Sửa** (LH-AC-01.9): mục đó vẫn có trong ô chọn kèm chú thích; các giáo viên khác đã nghỉ thì không có.

---

## Chi tiết lớp học (`/trung-tam/classes/:id`)

Nơi xem một lớp và **học phí lớp theo tháng** (LH-US-02). Vào từ liên kết tên lớp ở danh sách, hay sau khi lưu form Sửa. Nguồn nghiệp vụ: LH-US-02, LH-BR-04…07, §5 `class_fee`.

### Sơ đồ bố cục

```text
- Khung ứng dụng — 00-khung-ung-dung.md
  - main — cuộn dọc bình thường (không phải màn danh sách)
    - PageHeader (placement content)
      - [corePageBack] → /trung-tam/classes kèm queryParamsHandling preserve — về đúng danh sách cũ, không history.back
      - đường dẫn: "Đào tạo" (không liên kết) › "Lớp học" (về danh sách, preserve) › {tên lớp}
      - tiêu đề = tên lớp
      - [corePageActions] — Button danger "Xoá" icon `delete` · Button primary "Sửa…" — cuối hàng (thiếu quyền thì không vẽ nút đó)
    - ObjectPage navigation "anchors" — thanh neo bốn phần
      - [coreObjectPageHeader] — hộp tóm tắt: các cặp nhãn–giá trị Môn · Giáo viên
      - phần "Thông tin" — Descriptions (dl[coreDescriptions]), chỉ đọc, columns auto: Môn · Giáo viên · Ngày bắt đầu (coreDate) · Ngày kết thúc (coreDate) · Ghi chú (multiline); giá trị trống → "—" (coreText)
      - phần "Lịch học" — Descriptions mỗi dòng "Thứ" → giờ (coreTimeRange); chưa xếp lịch → một dòng chữ "Lớp chưa có lịch học."
      - phần "Học phí"
        - khối tra cứu theo tháng — hai FormField select[coreInput] "Tháng" · "Năm" (mặc định tháng hiện tại), rồi kết quả:
            - có mức → nhãn "Học phí tháng {{month}}", giá trị coreMoney; nếu mức đặt cho tháng khác thì thêm dòng phụ "Kế thừa từ mức đặt cho tháng {{from}}" (LH-AC-02.1)
            - chưa có mức → "Chưa có mức học phí" (LH-AC-02.5), không lấy mức của tháng sau
        - khối "Các mức đã đặt" — Descriptions: mỗi mức một cặp "Từ tháng {{month}}" → coreMoney, theo thứ tự thời gian; không mức nào → "Chưa đặt mức học phí nào."
        - Button secondary "Đặt mức học phí…" icon `money-bills` — chỉ khi có quyền đặt học phí; mở hộp "Đặt mức học phí" (dưới)
      - phần "Học sinh" — một câu và liên kết Button dạng liên kết "Xem học sinh của lớp" → /trung-tam/enrollments đã lọc theo lớp này; chỉ khi có quyền Xem ghi danh
  - lớp nổi (tầng 5) — Dialog "Đặt mức học phí", Dialog xác nhận xoá, Dialog thông báo "đang được dùng", Toast
```

**Hộp "Đặt mức học phí"** — `Dialog` cỡ `md` (K3 của tệp 40), thân `<form>`:

```text
- Dialog md — tiêu đề "Đặt mức học phí"
  - core-grid hai cột:
    - FormField required "Tháng" — select[coreInput], 12 mục "Tháng {{n}}"
    - FormField required "Năm" — select[coreInput]; từ năm bắt đầu của lớp tới năm hiện tại cộng một (Cần chốt 1)
    - FormField required "Học phí mỗi tháng" — ô số tiền như form lớp, span cả hàng; hướng dẫn dưới ô: dòng định dạng "{{amount}} mỗi tháng"
  - dòng chú thích: khoản phải thu đã tạo giữ nguyên số cũ, mức mới áp cho khoản tạo sau (LH-BR-06, LH-AC-02.3)
  - chân: [Huỷ] · [Lưu]
```

Nhập mức cho một tháng đã có mức thì ghi đè mức của tháng đó (mỗi lớp một mức cho mỗi tháng nhập, `business-rules.md` §5); các tháng trước đó giữ nguyên (LH-AC-02.2).

**Accessibility — focus và thứ tự Tab.**

- Mở trang: focus vào tiêu đề trang (`PageHeader.focusTitle()`), như màn chi tiết của Core.
- Thứ tự Tab: nút quay lại → đường dẫn → "Xoá" → "Sửa…" → thanh neo → ô "Tháng" → ô "Năm" → "Đặt mức học phí…" → liên kết "Xem học sinh của lớp". Phần chỉ đọc không có phần tử nhận Tab.
- Đổi "Tháng" hay "Năm" thì kết quả tra cứu đổi ngay và được đọc lên qua vùng `aria-live` `polite` của khối kết quả; không dời focus.
- Hộp "Đặt mức học phí": focus lúc mở vào ô "Tháng"; Lưu xong thì hộp đóng, focus về nút "Đặt mức học phí…", khối tra cứu và danh sách mức tải lại. Hộp xác nhận xoá theo K4 của tệp 40: **[Huỷ] rồi [Xoá]**, focus vào Huỷ, xoá xong về danh sách.

### Câu chữ

Khoá của tiêu đề cột, tên thứ, hộp xác nhận xoá, toast xoá và hộp "đang được dùng" ở bảng của danh sách không lặp lại.

| Phần tử | Câu hiển thị | Khoá i18n | Nguồn |
| --- | --- | --- | --- |
| `aria-label` nút quay lại | Quay lại danh sách lớp học | `trungTam.classes.detail.back` | — |
| Tên bốn phần (thanh neo, tiêu đề phần) | Thông tin · Lịch học · Học phí · Học sinh | `trungTam.classes.detail.section.info` · `.schedule` · `.fee` · `.students` | — |
| Nhãn hộp tóm tắt và ô thông tin | Môn · Giáo viên · Ngày bắt đầu · Ngày kết thúc · Ghi chú | dùng `trungTam.classes.column.subject` · `.teacher` · `.startDate` · `.endDate` · `trungTam.classes.form.field.note` | `business-rules.md` §5 |
| Lịch học chưa có | Lớp chưa có lịch học. | dùng `trungTam.classes.form.schedule.empty` | LH-BR-02 |
| Nhãn tra cứu tháng · năm | Tháng · Năm | `trungTam.classes.fee.lookup.month` · `.year` | — |
| Mục ô Tháng | Tháng {{n}} | `trungTam.classes.fee.monthOption` | — |
| Kết quả tra cứu — có mức · kế thừa · chưa có | Học phí tháng {{month}} · Kế thừa từ mức đặt cho tháng {{from}} · Chưa có mức học phí | `trungTam.classes.fee.result.label` · `.inherited` · `.none` | LH-AC-02.1 · LH-AC-02.5 · LH-BR-05 |
| Tên khối các mức · nhãn một mức · khi chưa có mức nào | Các mức đã đặt · Từ tháng {{month}} · Chưa đặt mức học phí nào. | `trungTam.classes.fee.list.title` · `.from` · `.empty` | LH-BR-05 |
| Nút mở hộp | Đặt mức học phí… | `trungTam.classes.fee.action.set` | LH-BR-07 |
| Tiêu đề hộp · nhãn ba ô | Đặt mức học phí · Tháng · Năm · Học phí mỗi tháng | `trungTam.classes.fee.dialog.title` · `.month` · `.year` · `.amount` | — |
| Dòng chú thích dưới ô | Khoản phải thu đã tạo giữ nguyên số tiền cũ; mức mới áp cho khoản tạo sau. | `trungTam.classes.fee.dialog.note` | LH-BR-06 · LH-AC-02.3 |
| Lỗi học phí sai dạng hay để trống | Học phí phải là số nguyên đồng, không âm. | dùng `trungTam.classes.validation.fee.invalid` | CH-TB-07 · LH-AC-02.4 |
| Toast đặt mức xong | Đã đặt học phí {{amount}} từ tháng {{month}}. | `trungTam.classes.fee.toast.saved` | CH-TB-02 |
| Phần Học sinh — câu · liên kết | Xem danh sách ghi danh của lớp này. · Xem học sinh của lớp | `trungTam.classes.detail.students.text` · `.link` | — |
| Không tìm thấy lớp — tiêu đề · mô tả · liên kết về danh sách | Không tìm thấy lớp học. · Có thể lớp đã bị xoá. · Về danh sách lớp học | `trungTam.classes.notFound.title` · `.description` · `.back` | — |
| Tiêu đề tab trình duyệt khi chưa có tên lớp (đang tải) | Chi tiết lớp học | `trungTam.classes.detail.tabTitle` | — |
| Khối lỗi tải lớp — tiêu đề (nút "Thử lại" là `chung.thuLai`) | Không tải được lớp học | `trungTam.classes.error.loadOneFailed` | — |
| Khối lỗi tải mức học phí của lớp — tiêu đề (nút "Thử lại" là `chung.thuLai`) | Không tải được học phí của lớp | `trungTam.classes.fee.error.loadFailed` | — |

### Trạng thái

- **mặc định:** đầu trang đủ tên lớp và các nút "Xoá", "Sửa…" (theo quyền); bốn phần hiện ngay; khối tra cứu ở tháng hiện tại.
- **đang tải:** lớp phủ bận ba chấm trên thân khi lần tải đầu quá một giây ([BusyIndicator.md](../Components/BusyIndicator.md)); nút quay lại hiện ngay; nhóm hành động ẩn tới khi có lớp. **Không** hiện câu "không tìm thấy" lúc này. Tra cứu tháng khác chỉ làm mờ khối kết quả.
- **rỗng:** không áp dụng cho cả trang; ô thông tin trống hiện "—", lịch trống có câu riêng, chưa có mức học phí có câu riêng (LH-AC-02.5).
- **lỗi — không tìm thấy** (lớp đã xoá): thân trang là `EmptyState` `record-not-found` cỡ md kèm liên kết về danh sách; `PageHeader` giữ nút quay lại, không nhóm hành động. Không bao giờ trang trắng.
- **lỗi — tải hỏng, 403, 429:** đường chung của interceptor.
- **kiểm tra dữ liệu:** chỉ ở hộp "Đặt mức học phí" — Tháng, Năm, Học phí đều bắt buộc; lỗi dưới từng ô, [Lưu] không gửi khi sai, focus về ô lỗi đầu. Trang chỉ đọc không có form khác.
- **thiếu quyền đặt học phí:** vẫn thấy mức học phí và danh sách mức; không có nút "Đặt mức học phí…" (LH-AC-02.6).

### Responsive

| Khung nhìn | Hành vi |
| --- | --- |
| 1440, 1024 | Tiêu đề, "Xoá" và "Sửa…" cùng hàng; hộp tóm tắt xếp ngang; `Descriptions` tự chia cột theo bề rộng của chính nó; hai ô Tháng, Năm cùng hàng với kết quả |
| 749 | Nhóm hành động xuống hàng dưới tiêu đề; `Descriptions` giảm cột; ô Tháng, Năm cùng hàng, kết quả xuống dưới |
| 390 | Một cột; hộp tóm tắt xuống dòng; mỗi ô Tháng, Năm một hàng; ngăn kéo điều hướng. Hộp "Đặt mức học phí" rộng bằng khung nhìn trừ hai lề, lưới về một cột |

Không thông tin nào ẩn vì hẹp — mọi giá trị nằm trong các phần.

### Icon

Dùng bảng [Icons.md](../Icons.md) §5: `nav-back`, `edit` (Sửa…), `delete` (Xoá), `money-bills` (Đặt mức học phí…), `calendar`, `slim-arrow-down` (mũi tên ô chọn). Thân trang không tìm thấy dùng hình mặc định của `record-not-found`.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

Không còn câu chờ người dùng. Đã chốt ngày 2026-11-21 theo cách đơn giản nhất:

1. **Danh sách năm của hai ô chọn tháng.** Core chưa có ô chọn tháng; spec dùng hai ô `select` native (Tháng, Năm). Năm chạy từ năm bắt đầu của lớp tới năm hiện tại cộng một, đủ cho ví dụ LH-AC-02.2 (đổi mức sang tháng đầu năm sau). Muốn ô chọn tháng riêng hay biên khác thì thêm component — `design-expert`, không chặn.
2. **Nhập mức cho tháng trước tháng bắt đầu của lớp:** nghiệp vụ không cấm; ô Năm bắt đầu từ năm bắt đầu của lớp nên tháng trước đó cùng năm vẫn chọn được. Máy chủ quyết có từ chối không.
3. **Mức học phí trên danh sách:** không có (chỉ ở trang chi tiết).
4. **Liên kết sang Ghi danh:** tên tham số lọc theo lớp là tên dây của card hợp đồng danh sách ghi danh, `backend-expert` đặt.

---

## Danh sách ghi danh (`/trung-tam/enrollments`)

Nguồn nghiệp vụ: [`ghi-danh/business-rules.md`](../../../spec/trung-tam-day-them/ghi-danh/business-rules.md) — GD-US-01, GD-BR-01…06, §5 *Dữ liệu*, GD-TB-01…03. Danh sách theo K1 của tệp 40; Thêm và Sửa trong hộp thoại (K3), huỷ ghi danh qua hộp xác nhận (K4). Mỗi dòng là một ghi danh của một học sinh vào một lớp: một học sinh có thể có nhiều dòng, và có hai dòng ở cùng một lớp nếu đã ra rồi vào lại (GD-BR-02).

### Sơ đồ bố cục

```text
- PageHeader — tiêu đề "Ghi danh" + mô tả một dòng
- khối danh sách = core-data-grid fill
  - Toolbar
    - nhóm trái:
      - ô tìm — tìm theo tên học sinh hoặc tên lớp
      - nút "Bộ lọc" — core-filter; panel có hai trường, mỗi trường là FormField có nhãn thật (danh sách ghi danh theo lớp, theo học sinh):
        - "Lớp" — Combobox single, searchMode local, clearable
        - "Học sinh" — Combobox single, searchMode server, clearable; không giới hạn trạng thái học sinh (xem cả ghi danh cũ của học sinh đã nghỉ)
        - chân panel: "Xoá hết" · "Huỷ" · "Áp dụng" (chữ của chính Filter)
      - chip điều kiện — mỗi tiêu chí một chip gỡ được, thêm chip từ khoá tìm; từ hai chip có "Xoá bộ lọc"; KHÔNG chip đơn vị
    - nhóm phải: vạch ngăn · nút chính "Ghi danh" icon `add` — mở hộp Ghi danh
  - cột:
    - studentName "Học sinh" — identifier, grow, sortable; ô: core-avatar chữ cái đầu rồi tên
    - className "Lớp" — sortable; chữ
    - startDate "Ngày vào" — sortable (mặc định giảm dần); coreDate
    - endDate "Ngày ra" — coreDate; trống → "—"
    - status "Tình trạng" — core-tag: Đang học (chưa có ngày ra) tông `success` · Đã ra (có ngày ra) tông `none`
    - note "Ghi chú" — chữ cắt "…" kèm Tooltip; trống → "—"
    - cột hành động (K2 của tệp 40) — `edit` "Ghi ngày ra / sửa" · `delete` "Huỷ ghi danh"
```

**Hộp "Ghi danh"** (Thêm) — `Dialog` cỡ `md`, K3 của tệp 40:

```text
- Dialog md — tiêu đề "Ghi danh học sinh"
  - core-grid hai cột:
    - FormField required "Học sinh" — Combobox single, searchMode server, span cả hàng; chỉ học sinh Đang học, chưa xoá (GD-BR-03); mỗi mục có description là ngày sinh và lớp phổ thông để phân biệt trùng họ tên; hướng dẫn dưới ô nêu chỉ hiện học sinh đang học
    - FormField required "Lớp" — Combobox single, searchMode local, span cả hàng; mọi lớp chưa xoá, kể cả lớp đã có ngày kết thúc (Q-31); mỗi mục có description là tên môn
    - FormField required "Ngày vào" — DatePicker, mặc định hôm nay
    - FormField "Ngày ra" — DatePicker, min = Ngày vào; trống = đang học
    - FormField "Ghi chú" — textarea[coreInput], counter, span cả hàng
  - chân: [Huỷ] · [Lưu]
```

Không chặn theo sĩ số: chọn lớp đã đông không có cảnh báo nào (GD-BR-04, GD-AC-01.3). Ghi danh vào lớp khác của học sinh đang học một lớp là hợp lệ (GD-AC-01.2).

**Hộp "Ghi ngày ra / sửa"** (Sửa) — `Dialog` cỡ `md`: **Học sinh và Lớp chỉ đọc** (`readonly`, vẫn nằm trong thứ tự Tab) vì đổi lớp là đóng ghi danh cũ và mở ghi danh mới (GD-BR-05); Ngày vào, Ngày ra, Ghi chú sửa được. Mở từ nút `edit` thì focus vào ô "Ngày ra", ô hay phải điền nhất.

**Accessibility.**

- Mở màn: focus vào ô tìm; mở từ liên kết đã mang điều kiện (liên kết từ chi tiết lớp) thì focus vùng cuộn của lưới.
- Thứ tự Tab: ô tìm → Bộ lọc → nút gỡ chip → Ghi danh → vùng cuộn của lưới (nút `edit`, `delete` của từng hàng, tên nút nêu học sinh và lớp) → Pagination.
- Hộp Ghi danh: thứ tự Tab theo thứ tự đọc rồi tới chân; focus lúc mở vào ô "Học sinh". Hộp theo K3, K4 của tệp 40.
- Lỗi GD-TB-01, GD-TB-03 và GD-TB-04 do máy chủ trả hiện dưới ô nó nói tới (GD-TB-04: ô Ngày vào hay ô Ngày ra, theo bảng *Câu chữ*); bấm [Lưu] không hợp lệ thì focus về ô lỗi đầu.

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n | Nguồn |
| --- | --- | --- | --- |
| Tiêu đề màn, tab trình duyệt, mục menu | Ghi danh | `trungTam.enrollments.title` · `menu.trung-tam-enrollments` | `business-rules.md` §1 |
| Mô tả dưới tiêu đề | Xếp học sinh vào lớp, ghi ngày ra khi học sinh thôi học lớp đó. | `trungTam.enrollments.description` | — |
| Nút chính (và nút của rỗng lần đầu) | Ghi danh | `trungTam.enrollments.action.add` | GD-US-01 |
| Ô tìm | Tìm theo tên học sinh hoặc tên lớp | `trungTam.enrollments.search.label` | — |
| Tiêu đề panel lọc · nhãn hai trường lọc | Lọc ghi danh · Lớp · Học sinh | `trungTam.enrollments.filter.title` · `.class` · `.student` | `business-rules.md` §1 |
| Tiêu đề cột | Học sinh · Lớp · Ngày vào · Ngày ra · Tình trạng · Ghi chú | `trungTam.enrollments.column.student` · `.class` · `.startDate` · `.endDate` · `.status` · `.note` | `business-rules.md` §5 |
| Nhãn tình trạng | Đang học · Đã ra | `trungTam.enrollments.status.open` · `.closed` | `business-rules.md` §1 (ghi danh mở) |
| `caption` của bảng | Danh sách ghi danh | `trungTam.enrollments.table.caption` | — |
| `aria-label` nút sửa · nút huỷ của dòng | Ghi ngày ra hoặc sửa ghi danh của {{student}} ở lớp {{class}} · Huỷ ghi danh của {{student}} ở lớp {{class}} | `trungTam.enrollments.row.editLabel` · `.deleteLabel` | — |
| Tooltip hai nút dòng | Ghi ngày ra… · Huỷ ghi danh | `trungTam.enrollments.action.edit` · `.delete` | GD-US-01 |
| Tiêu đề hộp Ghi danh · hộp Sửa | Ghi danh học sinh · Sửa ghi danh | `trungTam.enrollments.form.titleCreate` · `.titleEdit` | — |
| Nhãn ô của form | Học sinh · Lớp · Ngày vào · Ngày ra · Ghi chú | `trungTam.enrollments.form.field.student` · `.class` · `.startDate` · `.endDate` · `.note` | `business-rules.md` §5 |
| Hướng dẫn dưới ô Học sinh · placeholder hai ô chọn | Chỉ hiện học sinh đang học. · Gõ tên học sinh để tìm · Gõ tên lớp để tìm | `trungTam.enrollments.form.studentHint` · `.studentPlaceholder` · `.classPlaceholder` | GD-BR-03 |
| Lỗi ô bắt buộc trống | Vui lòng chọn học sinh. · Vui lòng chọn lớp. · Vui lòng chọn ngày vào. | `trungTam.enrollments.validation.required.student` · `.class` · `.startDate` | CH-TB-04 |
| Lỗi ngày ra trước ngày vào — hiện ở ô Ngày ra (cũng dùng ở hộp Sửa học sinh) | Ngày ra phải không trước ngày vào. | `trungTam.enrollments.validation.endBeforeStart` | GD-TB-02 · GD-AC-01.5 |
| Lỗi ghi danh trùng — hiện ở ô Lớp, từ máy chủ; chỉ hộp Ghi danh, hộp Sửa không có mã này | Học sinh còn một ghi danh mở ở lớp này. | `loi.TRUNGTAM.ENROLLMENT.DUPLICATE_OPEN` | GD-TB-01 · GD-AC-01.4 |
| Lỗi học sinh không ở Đang học — hiện ở ô Học sinh, từ máy chủ | Phải chuyển học sinh về trạng thái Đang học trước khi ghi danh. | `loi.TRUNGTAM.ENROLLMENT.STUDENT_NOT_STUDYING` | GD-TB-03 · GD-AC-01.8 |
| Lỗi khoảng ngày ghi danh chồng ghi danh khác của cùng học sinh, cùng lớp — từ máy chủ. Hiện ở ô Ngày vào khi Ghi danh mới hay sửa Ngày vào; ở ô Ngày ra khi mở lại hay dời Ngày ra mà Ngày vào không đổi. Ngày của ghi danh kia theo dạng `dd/MM/yyyy`: ghi danh kia đứng trước thì nêu ngày ra của nó, ngược lại nêu ngày vào | Ngày vào phải sau hẳn ngày ra của lần ghi danh trước ở lớp này, bằng ngày ra cũng không được. Lần ghi danh trước ra ngày {{OtherEndDate}}. — hoặc, thay câu thứ hai: Ghi danh kia vào ngày {{OtherStartDate}}. | `loi.TRUNGTAM.ENROLLMENT.START_DATE_OVERLAP` (hai khối `[[ … ]]` của câu dịch; tham số do `enrollment-overlap.ts` dựng) | GD-TB-04 · GD-AC-01.12, 01.13, 01.19, 01.20 |
| Toast ghi danh · sửa · huỷ xong | Đã ghi danh {{student}} vào lớp {{class}}. · Đã lưu thay đổi ghi danh của {{student}}. · Đã huỷ ghi danh của {{student}} khỏi lớp {{class}}. | `trungTam.enrollments.toast.created` · `.updated` · `.deleted` | CH-TB-01 · CH-TB-02 · CH-TB-03 |
| Hộp xác nhận huỷ — tiêu đề · mô tả hậu quả (nút xác nhận dùng khoá `action.delete`) | Huỷ ghi danh của {{student}} khỏi lớp {{class}}? · Ghi danh sẽ biến khỏi danh sách. Chỉ dùng khi ghi danh nhầm; nếu học sinh thôi học thì ghi ngày ra. | `trungTam.enrollments.delete.confirmTitle` · `.confirmMessage` | CH-TB-05 · GD-AC-01.9 |
| Hộp "đang được dùng" — tiêu đề · câu nêu tên · dòng nơi dùng · gợi ý | Không huỷ được ghi danh · Ghi danh của {{student}} ở lớp {{class}} đã có điểm danh hoặc khoản phải thu. · {{count}} lượt điểm danh · {{count}} khoản phải thu · Hãy ghi ngày ra thay vì huỷ. | `trungTam.enrollments.inUse.title` · `.message` · `.byAttendance` · `.byReceivables` · `.hint` | CH-TB-06 · GD-AC-01.10 · GD-BR-06 |
| Rỗng — chưa có ghi danh: tiêu đề · mô tả · nút | Chưa có ghi danh. · Chưa học sinh nào được xếp vào lớp. · Ghi danh | `trungTam.enrollments.empty.title` · `.description` · `trungTam.enrollments.action.add` | CH-TB-09 |
| Rỗng — không có kết quả: tiêu đề · mô tả · nút | Không có ghi danh phù hợp. · Đổi từ khoá hoặc bộ lọc để xem lại danh sách. · Xoá tìm kiếm và bộ lọc | `trungTam.enrollments.noResults.title` · `.description` · `.clear` | CH-TB-10 |
| Khối lỗi tải danh sách — tiêu đề | Không tải được danh sách ghi danh | `trungTam.enrollments.error.loadFailed` | — |

### Trạng thái

Như K5 của tệp 40. Riêng màn này:

- **mặc định:** tối đa 20 dòng, sắp theo ngày vào giảm dần; thao tác dòng luôn hiện (theo quyền).
- **rỗng — chưa có ghi danh:** nút "Ghi danh" chỉ khi có quyền Ghi danh. **Rỗng — tìm hay lọc không ra:** nút xoá bỏ cả từ khoá lẫn hai chip.
- **hộp form — đang tải nguồn ô chọn:** `Combobox` hiện `loading` khi tìm học sinh trên máy chủ; các ô khác dùng được. Ô Học sinh dưới số ký tự tối thiểu của `searchMode="server"` hiện dòng "Gõ ít nhất {n} ký tự" ([Combobox.md](../Components/Combobox.md)).
- **hộp form — kiểm tra dữ liệu:** bắt buộc Học sinh, Lớp, Ngày vào (GD-BR-01); Ngày ra không trước Ngày vào. Ngày vào sau ngày kết thúc của lớp, hay trước ngày bắt đầu của lớp, **không** cảnh báo, không chặn (Q-31; khoản phải thu ngoài thời gian chạy của lớp do menu Học phí xử lý).
- **huỷ ghi danh:** nút `loading` trong lúc xoá; xoá xong thì lưới tải lại giữ trang.

### Responsive

Như K6 của tệp 40. Sáu cột, ở 1440 vừa khung; từ 1024 trở xuống cuộn ngang với cột "Học sinh" ghim trái. Hộp Ghi danh hẹp hơn cỡ `md` thì rộng bằng khung nhìn trừ hai lề, lưới về một cột. Không cột nào ẩn.

### Icon

Dùng bảng [Icons.md](../Icons.md) §5: `add`, `search`, `filter`, `clear-filter`, `decline` (gỡ chip, xoá giá trị ô chọn), `edit`, `delete`, `refresh`, `calendar`, `slim-arrow-down`, `overflow` (menu "…" của Toolbar khi hẹp). Menu: `add-employee`, `open-folder`. Icon trạng thái do `core-tag` tự mang.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

Không còn câu chờ người dùng. Đã chốt ngày 2026-11-21 theo cách đơn giản nhất:

1. **Chồng khoảng ngày ghi danh.** Luật kiểm ở ứng dụng (ngày vào sau hẳn ngày ra của ghi danh trước, cả khi sửa hay mở lại) nay có mã `GD-TB-04` ở `business-rules.md`; câu và ô hiện nó ở bảng *Câu chữ*. Sửa cả hai ngày cùng lúc thì lỗi gắn ô Ngày vào (`overlapControl` ở `enrollment-overlap.ts` chọn, spec nghiệp vụ không nói ô nào).
2. **Ô tìm và các cột sắp xếp được:** nghiệp vụ không nêu; tìm theo tên học sinh hoặc tên lớp; sắp xếp được theo Học sinh, Lớp, Ngày vào.
3. **Danh sách mở không theo thời điểm:** không có bộ lọc "đang học" hay "tại ngày D" — nghiệp vụ chỉ nêu danh sách theo lớp và theo học sinh. Cột Tình trạng cho thấy ghi danh còn mở hay đã ra. Sĩ số và danh sách hiệu lực tại một ngày thuộc menu Báo cáo.
4. **Ô chọn Học sinh dùng `searchMode="server"`:** số học sinh có thể lên hàng trăm; trang gọi API theo chữ gõ ([Combobox.md](../Components/Combobox.md)). `backend-expert` cấp endpoint tìm học sinh Đang học theo họ tên.
5. **Khối đóng ghi danh ở hộp Sửa học sinh:** [40-trung-tam-danh-muc-goc.md](./40-trung-tam-danh-muc-goc.md), màn Học sinh, đọc danh sách ghi danh mở của học sinh từ menu này; lệnh đóng nằm trong lệnh Sửa học sinh (xem *Cần chốt* 6 ở đó).

---

## Cần chốt chung — cả bốn màn

Một câu chờ người dùng, từ lượt 2026-11-23: nhãn môn ở danh sách lớp (mục 4 *Cần chốt* của màn đó); còn lại chi tiết ở *Cần chốt* của từng màn. Hai chỗ Core chưa có component (ô giờ, ô số tiền) và một chỗ ô chọn tháng ghi ở màn Thêm / Sửa lớp và chi tiết lớp; tệp chọn cách đơn giản nhất và đi tiếp, không chặn.

## Ngoại lệ so với khuôn danh sách của Core

Không có. Hai danh sách theo khuôn sáu vùng; chỗ bỏ bớt (chế độ xem, Cài đặt bảng, cột chọn) là chỗ khuôn cho phép bỏ ([ListScreen.md](../Templates/ListScreen.md) §3).

## Phân quyền theo nút — cả bốn màn

Thiếu quyền thì **không vẽ** phần tử, không vẽ nút mờ. Hành động gọi đúng tên ở mục *Quyền* của từng tệp menu; khoá không chép sang đây.

| Phần tử | Hành động (mục *Quyền* của tệp menu) |
| --- | --- |
| Mục menu, tuyến của mọi màn Lớp học | Xem (Lớp học) |
| Nút chính "Thêm mới", tuyến trang Thêm | Thêm lớp |
| Nút `edit` ở danh sách, nút "Sửa…" ở chi tiết, tuyến trang Sửa | Sửa lớp, lịch học |
| Nút `delete` ở danh sách, nút "Xoá" ở chi tiết | Xoá lớp |
| Nút Xuất ở danh sách lớp | Xuất danh sách lớp |
| Nút "Đặt mức học phí…" (khối Học phí ở chi tiết); ô học phí ban đầu cần có để lưu khi Thêm | Đặt/đổi học phí lớp |
| Phần *Học phí* ở chi tiết (xem mức, danh sách mức) | Xem (kể cả lịch, mức học phí) |
| Phần *Học sinh*, liên kết "Xem học sinh của lớp" ở chi tiết lớp | Xem danh sách ghi danh (Ghi danh) |
| Mục menu, tuyến màn Ghi danh | Xem danh sách ghi danh |
| Nút chính "Ghi danh" (Toolbar, trạng thái rỗng lần đầu) | Ghi danh (Thêm) |
| Nút `edit` ở cột hành động (hộp Ghi ngày ra / sửa) | Ghi ngày ra / sửa (Sửa) |
| Nút `delete` ở cột hành động | Huỷ ghi danh nhầm (Xoá) |

Tuyến form của lớp gác thêm hành động của chính nó, như màn mẫu: gõ địa chỉ thẳng không mở được trang Thêm hay Sửa mà nút đã ẩn; thiếu thì đưa tới trang Không có quyền ([02-trang-loi.md](./02-trang-loi.md)). Ngoài quyền, vô hiệu chỉ theo trạng thái dữ liệu: Xuất khi 0 dòng; [Lưu] khi đang lưu hay đang tải bản ghi; [Xoá] khi đang xoá.

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: bốn màn là màn Module do dự án sở hữu, không có seam `CORE_SCREEN_EXT`.
