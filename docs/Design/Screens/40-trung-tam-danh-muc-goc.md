---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Trung tâm dạy thêm — ba danh mục gốc (Học sinh, Giáo viên, Môn học) — màn hình

📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Viết 2026-11-21 cho lượt 1/3 của module `trung-tam-day-them` (nhánh `projects/trung-tam-day-them/dev`, bộ màu theo [ADR-0165](../../adr/0165-nhanh-du-an-dat-navy-dong-nen-vua-lam-mac-dinh-bang-token-core-them-token-nhan-va-phan-loai-cho-tag-badge-avatar-the-so-lieu-khong-gop-ve-main.md)). Mã module đã có trên đĩa (đọc 2026-11-22; lệnh `ls src/FE/src/app/modules/trung-tam`) nhưng chưa ai đối chiếu với tệp này, nên nhãn và `verified` giữ nguyên tới lúc đối chiếu. Người dùng duyệt ngày 2026-11-21 toàn bộ lựa chọn mặc định của tệp này (câu chữ và các điểm ở mục *Cần chốt*). **Lượt 2026-11-23** thêm ba thay đổi người dùng chốt cùng ngày ([`README.md`](../../../spec/trung-tam-day-them/README.md) §8 mục G và H): bỏ trường "Trường" của Học sinh; hộp chi tiết chỉ đọc cho cả ba màn (K9); nhập từ tệp cho cả ba màn (K10). Người dùng duyệt cùng ngày toàn bộ câu chữ mới và các điểm *Cần chốt chung* 8–12, nên tệp không còn câu mang tiền tố chờ duyệt ([`../CLAUDE.md`](../CLAUDE.md) §8); chỉ còn mở *Cần chốt chung* 7 (đo khi dựng) và 13 (việc của `ba-analyst`). Tệp không có bảng *có thật hôm nay → sẽ thành* vì chưa đối chiếu mã, và mọi câu trong tệp là đích đến, không phải hiện trạng ([`../CLAUDE.md`](../CLAUDE.md) §2).

Ba màn cùng một khuôn: danh sách dựng bằng `DataGrid` ([ListScreen.md](../Templates/ListScreen.md)), xem chi tiết trong hộp thoại chỉ đọc, thêm và sửa trong hộp thoại, xoá qua hộp xác nhận, nhập hàng loạt từ tệp qua hộp nhập dùng chung. Người dùng vào từ ba mục menu của module; mỗi màn độc lập, không màn nào dẫn sang màn khác ở lượt này. Phần dùng chung của ba màn nằm ở mục *Khuôn chung*, mỗi màn chỉ khai chỗ riêng.

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); mục menu của màn ở trạng thái đang chọn
> **Quyền:** mục *Quyền* của từng tệp menu — [Học sinh](../../../spec/trung-tam-day-them/hoc-sinh/business-rules.md), [Giáo viên](../../../spec/trung-tam-day-them/giao-vien/business-rules.md), [Môn học](../../../spec/trung-tam-day-them/mon-hoc/business-rules.md); cơ chế ẩn nút theo `CH-BR-04` ở [`README.md`](../../../spec/trung-tam-day-them/README.md) §5. Bảng *Phân quyền theo nút* cuối tệp

**Nguồn nghiệp vụ của cả tệp:** `business-rules.md` của ba menu (mục *User Story*, *Business Rule*, *Dữ liệu*, *Thông báo riêng*) và luật chung `CH-` ở [`README.md`](../../../spec/trung-tam-day-them/README.md) §5 — riêng hộp chi tiết là `CH-US-02` (`CH-AC-02.1…02.10`, `CH-BR-06…08`), nhập tệp là `CH-US-03` (`CH-AC-03.1…03.15`, `CH-BR-09…17`, `CH-TB-11…16`), hai nhóm này người dùng chốt chi tiết ở `Q-45…Q-52` ngày 2026-11-23 (§8 mục H). **Ba menu chưa có `ui-spec.md`**, nên dữ liệu hiện và thao tác có lấy thẳng từ các mục vừa nêu; chỗ đó không đủ để quyết thì tệp chọn cách đơn giản nhất và ghi ở *Cần chốt* của màn. Người dùng cũng duyệt ngày 2026-11-21 mọi đề xuất mặc định gắn `Q-nn` ở ba tệp menu; tệp này trỏ theo mã `BR`, `AC`, `TB`.

**Tên không gian dịch.** Khoá màn là `trungTam.<tài-nguyên>.*`, đoạn tài nguyên là tiếng Anh camelCase trùng khoá tài nguyên của quyền: `students`, `teachers`, `subjects`; chữ hiển thị tiếng Việt ([`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §5.3). Khoá của module thuộc tầng dự án — `public/i18n-app/vi.json` ([`../../wiki-core/fe/08-i18n.md`](../../wiki-core/fe/08-i18n.md) §2.3). Một ngoại lệ có chủ đích: câu giống hệt ở cả ba hộp chi tiết khai **một lần** ở `trungTam.chiTiet.*` (K9), không lặp ba bản. Khoá `menu.<code>` và `permission.<code>` mang đúng dạng backend gửi (cùng §5.3): ba mã menu dưới đây là mã người dùng đã duyệt, `backend-expert` đặt đúng chuỗi đó ở script seed. Câu có từ trước lượt 2026-11-23 được người dùng duyệt ngày 2026-11-21, câu của lượt đó ngày 2026-11-23 ([`../CLAUDE.md`](../CLAUDE.md) §8: ô không còn tiền tố là câu đã chốt).

**Mục menu của ba màn** (đã chốt 2026-11-21, *Cần chốt chung* 2): nhóm *Danh mục* (icon `folder`) chứa ba mục, thứ tự theo yêu cầu người dùng.

| Mục menu | Đường dẫn | Icon | Khoá nhãn menu |
| --- | --- | --- | --- |
| Học sinh | `/trung-tam/students` | `education` | `menu.trung-tam-students` |
| Giáo viên | `/trung-tam/teachers` | `address-book` | `menu.trung-tam-teachers` |
| Môn học | `/trung-tam/subjects` | `course-book` | `menu.trung-tam-subjects` |
| Nhóm cha *Danh mục* | — | `folder` | `menu.trung-tam-catalog` |

Cả bốn icon lấy từ bảng icon Core ([Icons.md](../Icons.md) §5), không thêm icon.

---

## Khuôn chung của ba màn

Mục này là chủ của mọi thứ ba màn dùng chung; các màn bên dưới chỉ trỏ về đây.

### K1. Bố cục danh sách

Theo [ListScreen.md](../Templates/ListScreen.md): sáu vùng, một khối `DataGrid`, chỉ thân lưới cuộn, focus vào ô tìm lúc mở màn. Ba lựa chọn của spec màn, vì danh mục ít dùng và nghiệp vụ không đòi (ListScreen §3):

- **Không chế độ xem** ([ViewManager.md](../Components/ViewManager.md)) và **không Cài đặt bảng**: mọi cột luôn hiện, nên không thông tin nào bị ẩn.
- **Không cột chọn, không hành động hàng loạt:** nghiệp vụ chỉ có xoá từng bản ghi. Nhập tệp **có** từ 2026-11-23 (K10) nhưng là việc của Toolbar và hộp nhập, không cần cột chọn.
- **Không dải `Alert`, không dải tổng.**

```text
- Khung ứng dụng — 00-khung-ung-dung.md
  - main — màn danh sách lấp đúng chiều cao nên main không cuộn (ListScreen.md §4)
    - trang — [coreFill]; khe giữa các khối --core-space-section-sm
      - PageHeader — tiêu đề + mô tả một dòng; KHÔNG đường dẫn, KHÔNG nút (nút chính ở Toolbar); vị trí và dáng của hàng tiêu đề trong vùng nội dung theo AppShell.md, tệp này chỉ khai nội dung
      - khối danh sách = core-data-grid fill — một khung chỉ bóng
        - Toolbar placement="attached"
          - nhóm trái: ô tìm (config.search, áp ngay khi gõ) · nút "Bộ lọc" + chip (chỉ màn có trường lọc — màn Học sinh)
          - nhóm phải: Nhập (config.import, K10; chỉ khi có cả quyền Nhập và Thêm) · Xuất (chỉ màn Học sinh) · vạch ngăn · nút chính Button primary "Thêm mới" icon `add`
        - vùng cuộn — thẻ <table> thật; cột định danh ghim trái, cột hành động ghim phải; hàng một dòng, chữ dài cắt "…" kèm MỘT Tooltip uỷ quyền cho cả thân; không rowClick
        - emptyTemplate — EmptyState cỡ md, hai ca (K5)
        - errorTemplate — EmptyState error cỡ md, nút "Thử lại"
        - Pagination — do DataGrid ghép: cỡ trang 20 · 50 · 100 (mặc định 20), dòng "a–b / N"
  - lớp nổi (tầng 5) — Dialog chi tiết chỉ đọc (K9), Dialog form (K3), Dialog xác nhận xoá, Dialog thông báo "đang được dùng" (K4), Dialog nhập tệp (K10), Toast
```

Mặc định danh sách: sắp xếp theo cột định danh tăng dần (*Cần chốt chung* 4, đã chốt), cỡ trang 20, không bộ lọc bật sẵn. Trạng thái lưới trên URL do `ListStateStore` giữ như màn Core: `page`, `pageSize`, `sortBy`, `sortDescending`, `searchText`; tham số lọc (nếu có) mang tên dây của card hợp đồng endpoint danh sách, không khai ở đây ([`../../OWNERSHIP.md`](../../OWNERSHIP.md) §7); giá trị mặc định không lên URL; đổi tìm, lọc, sắp xếp hay cỡ trang thì về trang 1. Ô tìm không phân biệt hoa thường và dấu (HS-AC-01.4, GV-AC-01.5); việc so khớp do máy chủ làm.

### K2. Cột hành động

Cột ghim phải, **luôn hiện**, tối đa ba nút chỉ-icon `ghost` ([Button.md](../Components/Button.md)), xếp trái sang phải đúng thứ tự dưới đây; mỗi nút có `aria-label` nói hành động kèm tên dòng và `coreTooltip`:

- `show` (hình mắt) — mở hộp chi tiết chỉ đọc của dòng (K9); đứng **ngay trước** nút Sửa (`CH-AC-02.1`);
- `edit` — mở hộp Sửa của dòng (K3);
- `delete` — mở hộp xác nhận xoá (K4).

Không nút tràn và không chế độ "bấm cả dòng" (không `rowClick`): lối vào chi tiết là nút `show`, không phải trang riêng — nghiệp vụ không có màn chi tiết dạng trang (*Cần chốt* 4 của Học sinh, đã chốt). Thiếu quyền của nút nào thì **không vẽ** nút đó. Nút `show` cần quyền Xem — đúng quyền để vào màn — nên người thấy màn này luôn thấy nút `show`, cột hành động luôn có và màn không còn ca truyền `rowActionsTemplate` là `null` (`CH-AC-02.2`; [DataGrid.md](../Components/DataGrid.md) mục `rowActionsTemplate`). Tên ẩn của cột do `DataGrid` đặt (`chung.luoi.thaoTac`). Bề rộng cột đủ cho ba nút: xem *Cần chốt chung* 7.

### K3. Hộp thoại Thêm / Sửa

`Dialog` cỡ `md` ([Dialog.md](../Components/Dialog.md)), thân bọc trong `<form>`; nút chính là `type="submit"` gắn `form` nên Enter trong ô một dòng gửi form. Thân dùng `core-grid` hai cột theo bề rộng của chính nó, về một cột khi hộp hẹp ([Layout.md](../Components/Layout.md)); ô một dòng dùng `FormField` có nhãn thật nhìn thấy, ô nhiều dòng là `textarea[coreInput]` kèm bộ đếm.

- **Chân** dồn phải: [Huỷ] (`secondary`) rồi [Lưu] (`primary`, ngoài cùng phải), theo luật chân hộp của Dialog.md. Nhãn `chung.huy`, `chung.luu`.
- **Focus lúc mở:** ô nhập đầu tiên (`initialFocus` mặc định `first-field`); khi đóng, focus về nút đã mở hộp — nút "Thêm mới" ở Toolbar, nút `edit` của dòng, hay nút `show` của dòng khi hộp Sửa chuyển ra từ hộp chi tiết (K9).
- **Đóng:** `Esc` và [Huỷ]; bấm nền không đóng. Form chưa đổi thì đóng ngay. Form đã đổi (`dirty`) thì hộp ở lại, phát `dismissAttempted`, màn mở hộp xác nhận mức `ask` với chữ chung `chung.roiBieuMau.*` — "ở lại hay bỏ" của `CH-TB-08`, cùng câu với màn Người dùng và Đơn vị.
- **Đang lưu:** [Lưu] `loading`, [Huỷ] `disabled`, `loadingBlocksClose` bật; bấm lặp chỉ gửi một lần.
- **Kiểm tra dữ liệu:** lỗi hiện dưới từng ô (icon cộng chữ, không chỉ viền đỏ) khi rời ô đã chạm và khi bấm [Lưu]; bấm [Lưu] không hợp lệ thì không gửi và focus về ô lỗi đầu. Lỗi từ máy chủ gắn vào đúng ô và biến mất khi người dùng sửa ô đó.
- **Độ dài:** mỗi ô chữ đặt `maxlength` bằng độ dài cột ở mục *Dữ liệu* của tệp menu (khởi điểm, chốt khi thi công — Q-24). Ô `note` có bộ đếm.
- **Lưu xong:** hộp đóng, hiện toast `success`, danh sách tải lại — thêm thì về trang 1, sửa thì giữ trang đang xem (cùng cách màn Đơn vị).
- **Thêm không có ô Trạng thái** ở màn có trạng thái: bản ghi mới mặc định `Đang học` (HS-BR-01) hay `Đang dạy` (GV-BR-02); ô chỉ có khi Sửa.

### K4. Xoá và "đang được dùng"

**Hộp xác nhận xoá** (`CH-TB-05`) — `DialogService.confirm` mức `danger` ([Dialog.md](../Components/Dialog.md)): tiêu đề nêu đúng đối tượng, mô tả nêu hậu quả; chân [Huỷ] rồi [Xoá] (`danger`, nền đặc); focus lúc mở vào Huỷ; `Esc` = Huỷ; bấm nền không đóng. Đang xoá thì [Xoá] `loading`, [Huỷ] `disabled`. Xoá xong: toast `success` (`CH-TB-03`), danh sách tải lại giữ trang; trang vượt trang cuối thì lùi về trang cuối còn dòng.

**Không xoá được vì đang được dùng** (`CH-TB-06`; HS-BR-03, GV-BR-04, MH-BR-03): máy chủ từ chối, màn mở **hộp thông báo** mức `warning` ([Dialog.md](../Components/Dialog.md) `DialogService.notify`), một nút "Đã hiểu" (`chung.daHieu`). Lý do chọn hộp thay toast: câu phải nêu dùng ở đâu và gợi ý cách thay thế, người dùng cần đọc hết, mà toast tự tắt và không lấy focus ([Toast.md](../Components/Toast.md)). Request xoá mang cờ `MAN_TU_HIEN_LOI` để interceptor không mở hộp chồng ([`../../quy-uoc/fe-api-client.md`](../../quy-uoc/fe-api-client.md) §1). Hộp có tiêu đề, một câu nêu tên, các dòng *nơi dùng* (mỗi nơi chỉ một dòng, **bỏ dòng có số 0**), một câu gợi ý. Tham số của câu do `messageParams` của mã lỗi cấp — *Cần chốt chung* 3.

### K5. Trạng thái chung

`DataGrid` giữ trạng thái trong biến `state` ([DataGrid.md](../Components/DataGrid.md) mục *Trạng thái*); không ca nào đổi kích thước hay vị trí khung lưới, Toolbar, Pagination.

- **mặc định** (`ready`): tối đa 20 dòng, Pagination báo tổng và số trang; thao tác dòng luôn hiện (khi có quyền).
- **đang tải:** *lần đầu* — thân lưới trống cùng chiều cao vùng cuộn, tiêu đề cột giữ, `aria-busy`, hàng giữ chỗ chỉ hiện khi tải quá khoảng trễ của LW14 ([Skeleton.md](../Components/Skeleton.md) mục *Thời gian*); không bao giờ hiện câu "chưa có" lúc này. *Các lần sau* (đổi trang, cỡ trang, sắp xếp, tìm, lọc) — giữ dòng cũ, mờ, nút Pagination `aria-disabled`.
- **rỗng — chưa có bản ghi nào** (`CH-TB-09`; HS-AC-01.6, GV-AC-01.6): `EmptyState` `first-use` cỡ md, câu nói danh sách chưa có gì; nút `primary` "Thêm mới" mở hộp Thêm — **chỉ khi người xem có quyền Thêm**, không thì không nút.
- **rỗng — tìm hay lọc không ra** (`CH-TB-10`): `EmptyState` `no-results`, câu khác hẳn, nhắc điều kiện (chip và ô tìm vẫn hiện), nút `secondary` đưa về mặc định. **Không** mời thêm mới ở ca này.
- **lỗi:** `errorTemplate` — `EmptyState` `error` cỡ md, nút "Thử lại" (giữ trang đang xem), tiêu đề cột giữ, Pagination giữ khung và vô hiệu. Lỗi nặng và 403, 429 theo đường chung của interceptor ([`../../quy-uoc/fe-api-client.md`](../../quy-uoc/fe-api-client.md) §2.2).
- **kiểm tra dữ liệu:** ở màn danh sách không áp dụng — ô tìm nhận mọi ký tự, không báo lỗi; kiểm tra thuộc hộp form (K3).
- **sửa bản ghi đã bị xoá** (dữ liệu đổi giữa lúc mở danh sách và lúc bấm Lưu): lỗi không tìm thấy từ máy chủ đi đường chung của interceptor; hộp đóng sau khi người dùng đọc, danh sách tải lại.
- **xem bản ghi đã bị xoá** (`CH-AC-02.9`, `CH-TB-11`): hộp chi tiết **không mở**; lỗi không tìm thấy đi đường chung của interceptor (K7), danh sách tải lại để dòng đã xoá biến mất. Chi tiết ở K9.

### K6. Responsive chung

Toolbar và Pagination gộp theo truy vấn **vùng chứa** của chính chúng ([Toolbar.md](../Components/Toolbar.md), [Pagination.md](../Components/Pagination.md) mục *Responsive*); cột *Hành vi* là suy diễn từ ngưỡng đó cộng bề rộng vùng nội dung của khung, chưa đo trên bản chạy.

| Khung nhìn | Hành vi |
| --- | --- |
| 1440 | Dải điều hướng mở đủ. Toolbar một hàng đủ nhóm. Mọi cột hiện vừa khung; cột định danh lấp phần dư |
| 1024 | Dải điều hướng tự thu hẹp dưới `$bp-nav` ([DESIGN.md](../DESIGN.md) §6.3). Nhập và Xuất (nếu có) gộp vào menu "…" (mục Nhập đọc "Nhập…", [Toolbar.md](../Components/Toolbar.md)); ô tìm, Bộ lọc, "Thêm mới" ở lại. Cột vừa hoặc vượt khung thì cuộn ngang trong vùng lưới |
| 749 | Dưới `$bp-md`. "Thêm mới" chỉ còn icon `add`, giữ tên truy cập đầy đủ; ô tìm co lại; chip tràn thì "+n". Cột định danh ghim trái, cột hành động ghim phải, cột còn lại cuộn ngang. Hộp form hẹp hơn cỡ `md` thì rộng bằng khung nhìn trừ hai lề, lưới form về một cột. Hộp chi tiết và hộp nhập cùng luật bề rộng; chữ trong hộp chi tiết xuống dòng, không cắt (K9) |
| 390 | Dải điều hướng thành ngăn kéo ([AppShell.md](../Components/AppShell.md)). Pagination bỏ ô cỡ trang (hành vi của Core). Cuộn ngang trong vùng lưới, không phần tử Toolbar nào chồng nhau |

🛑 **"Ẩn" đi đâu:** không cột nào bị ẩn vì hẹp — màn nhỏ cuộn ngang trong vùng lưới, nên không thông tin nào mất.

### K7. Mã lỗi → chỗ hiện

Màn gọi API nên có bảng này ([Screen.md](../Templates/Screen.md) §4). Mã riêng của module lấy từ ba card [`students.md`](../../contracts/du-an/students.md), [`teachers.md`](../../contracts/du-an/teachers.md), [`subjects.md`](../../contracts/du-an/subjects.md) ở `docs/contracts/du-an/`; khoá dịch `loi.<mã>`. Cột *Cờ* = request có mang `MAN_TU_HIEN_LOI` không.

| Tình huống | Mã | Chỗ hiện | Cờ |
| --- | --- | --- | --- |
| Ô bắt buộc trống, sai kiểu (`CH-TB-04`) | `CORE.VALIDATION.FAILED` kèm `fieldErrors` | Dưới ô tương ứng của hộp form | Có — lệnh Thêm, Sửa |
| Xoá vì đang được dùng (`CH-TB-06`) | `TRUNGTAM.STUDENT.IN_USE` · `TRUNGTAM.TEACHER.IN_USE` · `TRUNGTAM.SUBJECT.IN_USE` (khoá dịch `loi.<mã>` của từng mã) | Hộp thông báo `warning` (K4) | Có — lệnh Xoá |
| Mở chi tiết bản ghi đã bị xoá (`CH-TB-11`) | `TRUNGTAM.STUDENT.NOT_FOUND` · `TRUNGTAM.TEACHER.NOT_FOUND` · `TRUNGTAM.SUBJECT.NOT_FOUND` (khoá dịch `loi.<mã>`; câu có thật ở `src/FE/public/i18n-app/vi.json`, chuỗi `"NOT_FOUND": "Không tìm thấy học sinh.`) | Đường chung của interceptor; hộp chi tiết không mở, danh sách tải lại (K5, K9) | Không — lệnh đọc một bản ghi |
| Nhập tệp: lỗi cả tệp (`CH-TB-14`) | `CORE.FILE.TOO_LARGE` · `CORE.IMPORT.TOO_MANY_ROWS` · `CORE.IMPORT.COLUMNS_MISMATCH` · `CORE.VALIDATION.FAILED` trên `File` | Dưới ô Tệp của hộp nhập, hộp ở lại — do `ImportDialog` xử lý, màn không khai ([ImportDialog.md](../Components/ImportDialog.md) mục *Luồng trong hộp*) | Có — nguồn nhập của luồng dùng chung đã mang cờ (`src/FE/src/app/core/nhap-tep/nguon-nhap-http.spec.ts`, chuỗi `mang MAN_TU_HIEN_LOI (form hiện lỗi)`), màn không đặt |
| Nhập tệp: lỗi từng dòng (`CH-TB-16`, `HS-TB-02`, `GV-TB-01…03`, `CH-TB-04`) | Không có mã ở FE — chữ nằm trong cột Lỗi của tệp dòng lỗi do máy chủ dựng | Tệp dòng lỗi, qua nút *Tải dòng lỗi* của toast kết quả (K10) | — |
| 403 `CORE.AUTH.FORBIDDEN` | `CORE.AUTH.FORBIDDEN` | Đường chung ([`../../quy-uoc/fe-routing-guard.md`](../../quy-uoc/fe-routing-guard.md) §8) | Không |
| 409 `CORE.CONCURRENCY.CONFLICT`, 429 | như Core | Toast cảnh báo của interceptor | Không |
| Lỗi tải danh sách | như Core | `errorTemplate` trong thân lưới; câu theo mã ở interceptor | Không |

### K8. Câu chữ của Core mà ba màn dùng lại

Màn chỉ truyền tham số, không khai lại: [Lưu] `chung.luu`; [Huỷ] `chung.huy`; "Thử lại" `chung.thuLai`; "Đã hiểu" `chung.daHieu`; hộp hỏi bỏ thay đổi chưa lưu `chung.roiBieuMau.*`; tên ẩn cột hành động `chung.luoi.thaoTac`; câu đọc của lưới và phân trang `chung.luoi.*`, `chung.phanTrang.*`; nút Bộ lọc, "Xoá hết", "Áp dụng", chip, "Xuất", "Nhập" (tooltip, tên truy cập, mục "Nhập…" ở menu gộp) do `Filter`, `Toolbar` khai ở khoá `chung.*`; nút "Đóng" của hộp chi tiết `chung.dong`; mọi chữ của hộp nhập và của toast kết quả nhập `chung.nhapTep.*` (gồm nhãn cột *Lỗi* `chung.nhapTep.cotLoi`). Các khoá này khai ở spec component chủ của chúng.

### K9. Hộp chi tiết chỉ đọc (`CH-US-02`)

Mở từ nút `show` ở cột hành động (K2). Dữ liệu, trường và luật quyền: `CH-AC-02.1…02.10`, `CH-BR-06…08`, và tệp menu (`HS-US-02`, `GV-US-02`, `MH-US-03`). Phần riêng của từng màn (trường nào, theo thứ tự nào) nằm ở mục *Hộp chi tiết* của màn đó; mục này là chủ của mọi thứ dùng chung.

**Mở.** Bấm nút `show` của dòng X: màn đọc **một** bản ghi bằng endpoint chi tiết sẵn có của tài nguyên — mục §2 của card [`students.md`](../../contracts/du-an/students.md), [`teachers.md`](../../contracts/du-an/teachers.md), [`subjects.md`](../../contracts/du-an/subjects.md), không endpoint mới (`CH-BR-08`). Trong lúc chờ, nút `show` của dòng đó `loading` (các nút khác của hàng không bị khoá; bấm lặp chỉ gửi một lần); có dữ liệu thì mới mở hộp. Không mở hộp trống rồi đóng lại khi bản ghi đã bị xoá, vì `CH-AC-02.9` đòi *không mở hộp*: lỗi không tìm thấy đi đường chung của interceptor (K7), danh sách tải lại.

**Khung.** `Dialog` ([Dialog.md](../Components/Dialog.md)) **cùng cỡ với hộp Thêm / Sửa của chính màn** (`md` ở Học sinh và Giáo viên, `sm` ở Môn học), để chuyển sang Sửa không đổi bề rộng hộp. Thân là `Descriptions` ([Descriptions.md](../Components/Descriptions.md)) — nhãn đứng trên giá trị, chỉ đọc, chữ chọn được để chép —, **không** phải `FormField` ở `readonly`: [FormField.md](../Components/FormField.md) và [DatePicker.md](../Components/DatePicker.md) chỉ định `Descriptions` cho việc hiện giá trị của một bản ghi. Nhờ vậy không có ô nào gõ, chọn hay đổi được (`CH-AC-02.3`).

**Bố cục — cùng form Sửa của màn.** Thứ tự mục, nhãn mục và khoá nhãn lấy đúng các ô của hộp Sửa (`form.field.*`, không khai khoá nhãn thứ hai); ô span cả hàng ở form thì mục `full`; `columns="2"` ở Học sinh và Giáo viên (*Cần chốt chung* 12), `columns="1"` ở Môn học (form một ô, cỡ `sm`). Hai khác biệt có chủ đích so với form: mục **Trạng thái luôn hiện** (form Thêm không có ô này), và có thêm một **nhóm *Thông tin hệ thống*** đứng dưới, chỉ mang mục Ngày tạo (`CH-AC-02.4`, `Q-51`) — nhóm này không bao giờ có ở form Thêm hay Sửa. Nhóm là một `Descriptions` thứ hai dưới một tiêu đề nhóm kiểu `--core-typography-heading-sm-*` (vai "tiêu đề nhóm" của [DESIGN.md](../DESIGN.md) §12.3), khe giữa hai nhóm `--core-space-gap-lg`.

**Cách hiện từng loại giá trị** (cùng cách với ô tương ứng ở lưới, để một dữ liệu không có hai hình dạng):

- **Trống:** ký hiệu rỗng "—" bằng `coreText` ([Format.md](../Components/Format.md)) — không bao giờ chữ `null`, `undefined`, `0` (`CH-AC-02.7`).
- **Họ tên, Tên môn:** chữ thuần, không `core-avatar` (khác ô lưới). Xuống dòng khi dài, không cắt "…".
- **Ngày sinh:** `coreDate`.
- **Trạng thái:** `core-tag` đúng tông của bảng tông ở màn (Học sinh, Giáo viên).
- **Ghi chú:** `full` và `multiline` (giữ chỗ xuống dòng người dùng gõ).
- **Môn dạy (Giáo viên):** tên các môn nối bằng dấu phẩy, sắp theo `Intl.Collator('vi')`, `full`, không cắt — cùng cách cột "Môn dạy" của lưới. Người xem thiếu quyền Xem môn học vẫn thấy tên môn (`GV-AC-02.4`), vì tên đến cùng bản ghi giáo viên. Hình thức nhãn màu theo môn chờ `Q-44` (*Cần chốt chung* 8).
- **Ngày tạo:** `coreDate` với `{ time: true }`; trống (`createdAt` trống ở card) thì "—". Định dạng ngày giờ và múi giờ: *Cần chốt chung* 9.

**Chân.** [Đóng] (`secondary`, `chung.dong`) rồi [Sửa…] (`primary`, ngoài cùng phải) theo luật chân hộp của Dialog.md. [Sửa…] **chỉ vẽ khi có quyền Sửa** (`CH-BR-07`, `CH-AC-02.6`); thiếu thì chân chỉ có [Đóng]. Không có [Lưu] (`CH-AC-02.3`). Nhãn "Sửa…" kết thúc bằng `…` vì nút có chữ này mở form cần nhập thêm (luật nhãn của [Button.md](../Components/Button.md)).

**Đóng khi đang xem** (`CH-AC-02.8`): [Đóng] hay `Esc`; không hiện câu hỏi bỏ thay đổi (hộp không có gì để mất); bấm nền không đóng (luật chung của Dialog.md). Focus về nút `show` của dòng.

**Chuyển sang Sửa** (`CH-AC-02.5`). Bấm [Sửa…]: **cùng hộp đổi nội dung** — không mở hộp thứ hai (Dialog.md cấm hộp trong hộp). Tiêu đề thành tiêu đề hộp Sửa của màn; thân thành form Sửa của màn (K3), các ô điền sẵn từ **bản ghi đã tải lúc mở chi tiết**, không gọi lại endpoint đọc; chân thành [Huỷ] [Lưu]; focus vào ô nhập đầu tiên của form. Từ đây mọi luật Sửa là K3 cộng phần riêng của màn (khối ghi danh của Học sinh, ô Môn dạy của Giáo viên). Bản ghi bị người khác sửa trong lúc xem thì lệnh Sửa nhận lỗi xung đột (`CORE.CONCURRENCY.CONFLICT`, K7). **Huỷ hay `Esc` ở form Sửa đóng cả hộp và về lưới** (`CH-AC-02.10`, `Q-52`): không quay lại chi tiết; form đã đổi (`dirty`) thì hỏi `chung.roiBieuMau.*` như K3, chọn bỏ thì về lưới. Lưu xong: K3 (đóng, toast, tải lại giữ trang). Ở mọi nhánh đóng, focus về nút `show` của dòng — nút đã mở hộp.

**Accessibility.**

- `role="dialog"`, tên là tiêu đề hộp (Dialog.md). Focus lúc mở: **chính hộp** (`initialFocus="container"`, `tabindex="-1"`), vì thân không có ô nhập và Dialog.md cấm đưa focus vào nút đóng lúc mở; trình đọc màn hình đọc tên hộp rồi nội dung. Đây là suy diễn của spec, chưa ai chạy với trình đọc màn hình.
- Thứ tự Tab: [Đóng] → [Sửa…]. `Enter` ở [Đóng] đóng hộp; không phím nào khác làm gì.
- Nhãn là `dt`, giá trị là `dd` của `dl` hợp lệ (Descriptions.md mục *Accessibility*); tag trạng thái đọc bằng chữ lẫn tông, không chỉ bằng màu.
- Ký hiệu "—" cho ô trống giống ô lưới; không thêm chữ ẩn "chưa có" (Descriptions.md để việc đó cho nơi dùng; một màn danh mục không đòi hơn ô lưới).
- Khi chuyển sang Sửa, focus vào ô đầu của form; tên hộp đổi theo tiêu đề mới.

**Trạng thái.** `hover`, `active`, `disabled`: không áp dụng ở mức hộp — hộp chỉ có hai nút ở chân, trạng thái của chúng theo [Button.md](../Components/Button.md). `loading`: nằm ở nút `show` trước khi hộp mở, hộp không có trạng thái tải. `error`: bản ghi không còn thì hộp không mở (K5, K7). `empty`: một giá trị trống là "—", không phải trạng thái của hộp. Không ca nào đổi kích thước hay vị trí khung lưới, Toolbar, Pagination (hộp là lớp nổi).

**Ổn định bố cục.** Bề rộng hộp không đổi khi chuyển Xem → Sửa (cùng cỡ). Chiều cao thân có thể đổi (form có dòng lỗi giữ chỗ, khối ghi danh của Học sinh): hộp căn giữa và thân cuộn riêng, nên không đẩy phần tử nào ngoài hộp.

| Phần tử | Câu hiển thị | Khoá i18n | Nguồn |
| --- | --- | --- | --- |
| Tiêu đề nhóm cuối hộp | Thông tin hệ thống | `trungTam.chiTiet.heThong` | `CH-AC-02.4` |
| Nhãn mục Ngày tạo | Ngày tạo | `trungTam.chiTiet.ngayTao` | `Q-51` |
| Nút chuyển sang Sửa ở chân | Sửa… | `trungTam.chiTiet.sua` | `CH-BR-07` |
| Nút Đóng (câu của Core, màn không khai) | Đóng | `chung.dong` | `CH-AC-02.8` |

Tiêu đề hộp, tooltip và `aria-label` của nút `show` khai ở bảng *Câu chữ* của từng màn.

### K10. Nhập từ tệp (`CH-US-03`)

Khuôn là luồng nhập dùng chung của Core theo [ADR-0158](../../adr/0158-nhap-tep-dung-chung-dinh-nghia-anh-xa-dong-sang-lenh-tao-co-san-them-tep-mau-va-kiem-truoc-khong-ghi-thuc-hien-van-chay-nen-chi-them-moi-hop-nhap-chung-nhan-nguon-qua-ham.md) hiện hành: chọn tệp rồi bấm Nhập là **nhập ngay**; dòng đúng được ghi, dòng lỗi không ghi và trả về bằng tệp `.xlsx` có thêm cột *Lỗi*; **không có bước kiểm trước, không ghi** (`Q-45`, người dùng chốt 2026-11-23). Màn chỉ khai cấu hình; nút, hộp và toast do [Toolbar.md](../Components/Toolbar.md) (đoạn *Nút Nhập chỉ icon*, *Nhập từ tệp — luồng của nơi dùng*) và [ImportDialog.md](../Components/ImportDialog.md) làm chủ. Màn Người dùng của Core chưa khai Nhập (chưa có BE, [10-nguoi-dung.md](./10-nguoi-dung.md) ngoại lệ 6), nên khuôn nút Nhập lấy ở hai tệp component vừa nêu; chỗ đứng trong nhóm phải của Toolbar cùng thứ tự cố định mà màn Người dùng xếp Xuất.

**Nút Nhập.** `config.import` của `Toolbar`, `display` mặc định `'icon'`: nút chỉ icon `upload`, kiểu `ghost`, tooltip và tên truy cập là `chung.thanhCongCu.nhap`. Đứng ở nhóm phải, **trước** Xuất (màn Học sinh) và trước vạch ngăn cùng nút chính "Thêm mới". Dưới 980px gộp vào menu "…" thành mục "Nhập…" (`chung.thanhCongCu.nhapGop`).

**Hiện hay ẩn.** Chỉ khi người dùng có **cả** `trung-tam.<tài-nguyên>.import` **và** `trung-tam.<tài-nguyên>.create` (`CH-BR-15`, `Q-50`); thiếu một trong hai thì không vẽ nút, cả mục "Nhập…" ở menu gộp (`CH-AC-03.2`). Không nút mờ.

**Hộp nhập.** `ImportDialog` cỡ `md`, mở khi nút phát `actionTriggered`. Cấu hình màn khai:

- **Tiêu đề hộp** riêng của màn (`titleKey`, bảng *Câu chữ* của màn) — hộp mở từ nút chỉ icon, người dùng cần thấy mình đang nhập danh mục nào.
- **Đuôi nhận** `.xlsx`, `.csv` (`Q-49`). Màn **không khai `limits`**: giới hạn 50.000 dòng và 20 MB là mặc định của Core ở máy chủ (`Q-49`), lỗi vượt giới hạn hiện dưới ô Tệp bằng câu `loi.*` (K7).
- **Cột của tệp mẫu = các ô của form Thêm** (`CH-BR-10`), theo thứ tự của form. **Tiêu đề cột là nhãn ô của form** (đúng khoá `form.field.*`, không khoá nhãn thứ hai) đi vào `presentation.labels` ([`exports.md`](../../contracts/exports.md) §2 *Phần trình bày*); thiếu bản dịch thì tiêu đề rơi về khoá cột, nên khoá phải có. `dateFormat` giữ mặc định của Core `dd/MM/yyyy`; nhãn cột lỗi là `chung.nhapTep.cotLoi` ("Lỗi", câu của Core).

| Màn | Cột của tệp mẫu, theo thứ tự | Bắt buộc | Ghi chú riêng |
| --- | --- | --- | --- |
| Học sinh | Họ tên · Ngày sinh · Lớp phổ thông · Phụ huynh · SĐT phụ huynh · Ghi chú | Họ tên | Không cột Trạng thái (học sinh nhập vào luôn `Đang học`) và không cột Trường (`HS-BR-05`) — `Q-48` |
| Giáo viên | Họ tên · SĐT · Môn dạy · Ghi chú | Họ tên | Không cột Trạng thái (luôn `Đang dạy`). Ô Môn dạy ghi **tên** các môn, ngăn bằng dấu phẩy (`GV-BR-07`) — `Q-47`, `Q-48` |
| Môn học | Tên môn | Tên môn | Không cột Màu: máy chủ tự gán (`MH-BR-05`) — `Q-48` |

Tên tệp mẫu (`hoc-sinh-mau-nhap.xlsx`…) và tệp dòng lỗi do máy chủ đặt (`CH-AC-03.4`), màn không khai.

**Kết quả — câu của Core, màn không khai lại.** Map từ thông báo nghiệp vụ sang chỗ hiện của Core:

| Thông báo | Chỗ hiện | Khoá của Core |
| --- | --- | --- |
| Xong, mọi dòng hợp lệ (`CH-TB-12`) | Hộp đóng; lưới tải lại giữ trang; toast thành công | `chung.nhapTep.daThem` |
| Xong, có dòng lỗi (`CH-TB-13`) | Hộp đóng; toast cảnh báo nêu số dòng đã thêm và số dòng lỗi, kèm nút tải tệp dòng lỗi (`.xlsx`, `CH-AC-03.7`) | `chung.nhapTep.ketQua` · nút `chung.nhapTep.taiDongLoi` |
| Tệp có cột lạ (`CH-TB-15`) | Dòng thêm trong toast, nêu tên đúng chữ các cột bị bỏ qua | `chung.nhapTep.cotBoQua` |
| Lỗi cả tệp (`CH-TB-14`) | Trong hộp, dưới ô Tệp; hộp ở lại để chọn tệp khác | Nhánh `loi.*`, `chung.nhapTep.matTheoDoi` |
| Dòng trùng, dòng thiếu cột bắt buộc, ngày sinh ở tương lai, tên môn sai (`CH-TB-16`, `CH-TB-04`, `HS-TB-02`, `GV-TB-01…03`) | Cột *Lỗi* của tệp dòng lỗi, không ở giao diện | Câu do máy chủ dựng — K7 |

Toast kết quả tự tắt sau mười giây theo Core ([Toast.md](../Components/Toast.md)) — đã chốt, *Cần chốt chung* 10. Lưới tải lại **giữ trang đang xem** theo Core, nên dòng mới thêm có thể nằm ở trang khác — đã chốt, *Cần chốt chung* 11.

**Accessibility.** Thứ tự Tab của Toolbar: ô tìm → Bộ lọc (màn Học sinh) → nút gỡ chip → **Nhập** → Xuất (màn Học sinh) → Thêm mới. Hộp nhập theo [ImportDialog.md](../Components/ImportDialog.md) mục *Accessibility*: focus lúc mở vào *Chọn tệp…*, đóng thì focus về nút Nhập (hay nút "…" khi Nhập đang gộp). Toast kết quả không lấy focus.

**Trạng thái.** Theo ImportDialog.md mục *Trạng thái* (chờ, lỗi cả tệp, nhập xong). Nhập không đổi kích thước hay vị trí khung lưới, Toolbar, Pagination; lưới tải lại theo K5 (lần tải sau, giữ dòng cũ mờ).

| Phần tử | Câu hiển thị | Khoá i18n | Nguồn |
| --- | --- | --- | --- |
| Tên nút Nhập, mục gộp (câu của Core) | Nhập · Nhập… | `chung.thanhCongCu.nhap` · `.nhapGop` | Core |
| Toast, nút tải dòng lỗi, nhãn cột Lỗi (câu của Core) | Câu của các khoá ở bảng *Kết quả* | `chung.nhapTep.*` | Core |

Tiêu đề hộp nhập khai ở bảng *Câu chữ* của từng màn.

---

## Danh sách học sinh (`/trung-tam/students`)

Nguồn nghiệp vụ: [`hoc-sinh/business-rules.md`](../../../spec/trung-tam-day-them/hoc-sinh/business-rules.md) — HS-US-01, HS-US-02, HS-US-03, HS-BR-01…07, §5 *Dữ liệu*, HS-TB-01, HS-TB-02. Màn gồm danh sách, hộp chi tiết chỉ đọc (K9), hộp Thêm / Sửa và hộp nhập tệp (K10). Hồ sơ **không có trường "Trường"** (trường phổ thông; `HS-BR-05`, người dùng chốt 2026-11-23): không ở cột, form, hộp chi tiết, tệp xuất, tệp nhập.

### Sơ đồ bố cục

Khung theo K1. Riêng màn này:

```text
- PageHeader — tiêu đề "Học sinh" + mô tả một dòng
- khối danh sách = core-data-grid fill
  - Toolbar
    - nhóm trái:
      - ô tìm — tìm theo họ tên (HS-AC-01.4)
      - nút "Bộ lọc" — config.filter + filterTemplate: core-filter, số trên nút đếm điều kiện trong panel (không đếm từ khoá)
        - panel: tiêu đề; MỘT trường, FormField có nhãn thật:
          - "Trạng thái" — Checkbox group ba giá trị, chọn nhiều, trong cùng tiêu chí là HOẶC (HS-AC-01.5)
        - chân panel: "Xoá hết" · "Huỷ" · "Áp dụng" (chữ của chính Filter)
      - chip điều kiện — chipsTemplate: core-filter-chips, mỗi giá trị đã chọn một chip gỡ được, thêm chip từ khoá tìm; từ hai chip có "Xoá bộ lọc"; KHÔNG chip đơn vị (ListScreen.md §3 điều 2)
    - nhóm phải: Nhập — config.import (K10), CHỈ ICON `upload`, chữ ở tooltip; chỉ khi có cả quyền Nhập và Thêm
                 · Xuất — config.export, CHỈ ICON `download`, chữ ở tooltip; ẩn khi thiếu quyền Xuất; vô hiệu khi 0 dòng (lý do là câu chung của Toolbar)
                 · vạch ngăn · nút chính "Thêm mới" icon `add`
  - cột (bảy; không còn cột "Trường"):
    - fullName "Họ tên" — identifier, grow, sortable (mặc định tăng); ô: core-avatar chữ cái đầu rồi tên
    - birthDate "Ngày sinh" — sortable; coreDate; trống → "—"
    - schoolClass "Lớp phổ thông" — chữ; trống → "—"
    - parentName "Phụ huynh" — chữ; trống → "—"
    - parentPhone "SĐT phụ huynh" — chữ; trống → "—"
    - status "Trạng thái" — core-tag, tông theo bảng dưới
    - note "Ghi chú" — chữ cắt "…" kèm Tooltip; trống → "—"
    - cột hành động (K2) — `show`, `edit`, `delete`
```

Tông nhãn trạng thái (`core-tag`; phân biệt được bằng chữ lẫn tông, không chỉ bằng màu; luật một trạng thái một tông ở [Tag.md](../Components/Tag.md)):

| Trạng thái | Tông | Ghi chú |
| --- | --- | --- |
| Đang học | `success` | |
| Bảo lưu | `warning` | Tạm dừng, còn quay lại được |
| Nghỉ | `none` | Trung tính: nghỉ học là một trạng thái, không phải lỗi |

**Hộp Thêm / Sửa học sinh** (K3), cỡ `md`, `core-grid` hai cột:

```text
- Dialog md — tiêu đề "Thêm học sinh" · "Sửa học sinh"
  - FormField required "Họ tên" — coreInput text, span cả hàng; focus lúc mở
  - FormField "Ngày sinh" — DatePicker một ngày (dd/mm/yyyy), max = hôm nay (HS-BR-02)
  - FormField "Lớp phổ thông" — coreInput text, gõ tự do (ví dụ 9A2), KHÔNG danh sách chọn (Q-12)
  - RadioGroup required "Trạng thái" — Đang học · Bảo lưu · Nghỉ, orientation horizontal, span cả hàng; CHỈ khi Sửa (K3)
  - FormField "Phụ huynh" — coreInput text (một người liên hệ, Q-14)
  - FormField "SĐT phụ huynh" — coreInput text, inputmode tel; không kiểm dạng (nghiệp vụ không có luật dạng số)
  - FormField "Ghi chú" — textarea[coreInput], bộ đếm, span cả hàng
  - khối "ghi danh đang mở" — CHỈ khi Sửa và Trạng thái đang chọn là Bảo lưu hay Nghỉ và học sinh còn ghi danh mở (HS-BR-04, HS-TB-01); nguồn danh sách ghi danh mở: [41-trung-tam-lop-hoc-ghi-danh.md](./41-trung-tam-lop-hoc-ghi-danh.md), Cần chốt 6:
    - Alert tone warning — nêu các lớp còn ghi danh mở
    - RadioGroup required — "Đóng các ghi danh đang mở" · "Giữ nguyên ghi danh"; KHÔNG chọn sẵn, buộc người dùng trả lời
    - FormField "Ngày ra" — DatePicker, mặc định hôm nay, sửa được; min = ngày vào muộn nhất của các ghi danh đang mở (GD-BR-01); CHỈ khi chọn "Đóng"; lỗi GD-TB-02 dùng câu `trungTam.enrollments.validation.endBeforeStart` của màn Ghi danh
  - chân: [Huỷ] · [Lưu]
```

Không `Dialog` thứ hai cho câu hỏi đóng ghi danh: Dialog.md cấm hộp trong hộp trừ ba ca và đây không thuộc ba ca, nên câu hỏi là khối trong chính hộp form. Khoản phải thu đã tạo giữ nguyên (HS-BR-04), nên khối không nói gì về tiền.

**Lượt 2026-11-23 — bỏ ô Trường.** Thứ tự các ô còn lại giữ nguyên. Bỏ ô khiến cặp hai cột lệch (Lớp phổ thông sẽ ngồi cạnh Trạng thái, Phụ huynh cạnh ô trống), nên ô **Trạng thái span cả hàng**: các cặp *Ngày sinh · Lớp phổ thông* và *Phụ huynh · SĐT phụ huynh* thẳng hàng ở cả hộp Thêm (sáu ô) lẫn hộp Sửa (bảy ô). Đây là quyết định bố cục của lượt này, không có nguồn nghiệp vụ; đổi lại thì sửa dòng này và sơ đồ trên.

**Hộp chi tiết học sinh** (K9), cỡ `md`, `Descriptions` `columns="2"`:

```text
- Dialog md — tiêu đề "Chi tiết học sinh"; thân là hai Descriptions liền nhau; focus lúc mở vào chính hộp
  - nhóm trường (thứ tự và nhãn của hộp Sửa, nhãn khoá form.field.*):
    - "Họ tên" — full; chữ thuần
    - "Ngày sinh" — coreDate; trống → "—"
    - "Lớp phổ thông" — chữ; trống → "—"
    - "Trạng thái" — full; core-tag, tông theo bảng tông ở trên
    - "Phụ huynh" — chữ; trống → "—"
    - "SĐT phụ huynh" — chữ; trống → "—"
    - "Ghi chú" — full, multiline; trống → "—"
  - nhóm "Thông tin hệ thống" (tiêu đề nhóm heading-sm):
    - "Ngày tạo" — coreDate { time: true }; trống → "—"
  - chân: [Đóng] · [Sửa…] (chỉ khi có quyền Sửa)
```

Hộp **không** hiện lớp đang học hay công nợ của học sinh (`hoc-sinh/business-rules.md` §1: thuộc menu Ghi danh và Học phí). Học sinh chỉ có Họ tên và Trạng thái thì mọi ô còn lại là "—" (`HS-AC-02.2`); trạng thái `Bảo lưu` hiện bằng nhãn tiếng Việt, không mã `on_hold` (`HS-AC-02.1`). Thiếu quyền Sửa thì chân chỉ có [Đóng] (`HS-AC-02.3`). Khi chuyển sang Sửa, khối ghi danh đang mở (HS-TB-01) hoạt động như K3, không như một phần của hộp chi tiết.

**Accessibility — focus và thứ tự Tab.**

- Mở màn: focus vào ô tìm; mở từ liên kết đã mang điều kiện (tải lại với URL có điều kiện) thì focus vùng cuộn của lưới.
- Thứ tự Tab = thứ tự nhìn: ô tìm → nút Bộ lọc → nút gỡ chip → Nhập → Xuất → Thêm mới → vùng cuộn của lưới (nút `show`, `edit`, `delete` của từng hàng) → Pagination. Tên nút trong hàng nêu tên học sinh (`aria-label` có `{{name}}`).
- Hộp form: thứ tự Tab theo thứ tự đọc rồi tới chân; nhóm "Trạng thái" và khối ghi danh chỉ vào thứ tự Tab khi đang hiện. Chọn "Bảo lưu"/"Nghỉ" làm khối hiện ra ngay dưới nhóm, không dời focus.
- Phần còn lại theo K3, K4.

### Câu chữ

Mã `TB` ghi ở cột *Nguồn* là mã của tệp nghiệp vụ; mã chỉ cho ý, câu do spec soạn và người dùng đã duyệt ngày 2026-11-21. Chữ của nhãn trạng thái và tên cột lấy theo từ vựng ở `business-rules.md` §1, §5; không có tiền tố là chữ lấy thẳng từ đó.

| Phần tử | Câu hiển thị | Khoá i18n | Nguồn |
| --- | --- | --- | --- |
| Tiêu đề màn, tab trình duyệt, mục menu | Học sinh | `trungTam.students.title` · `menu.trung-tam-students` | `business-rules.md` §1 |
| Mô tả dưới tiêu đề | Hồ sơ học sinh của trung tâm: tìm, lọc theo trạng thái, thêm và cập nhật. | `trungTam.students.description` | — |
| Nút chính | Thêm mới | `trungTam.students.action.add` | — |
| Ô tìm — một khoá cho placeholder và tên truy cập | Tìm theo họ tên | `trungTam.students.search.label` | HS-AC-01.4 |
| Tiêu đề panel lọc · nhãn trường lọc | Lọc học sinh · Trạng thái | `trungTam.students.filter.title` · `.status` | HS-AC-01.5 |
| Tiêu đề cột | Họ tên · Ngày sinh · Lớp phổ thông · Phụ huynh · SĐT phụ huynh · Trạng thái · Ghi chú | `trungTam.students.column.fullName` · `.birthDate` · `.schoolClass` · `.parentName` · `.parentPhone` · `.status` · `.note` | `business-rules.md` §5 |
| Nhãn trạng thái (danh sách, lọc, form) | Đang học · Bảo lưu · Nghỉ | `trungTam.students.status.studying` · `.onHold` · `.left` | HS-BR-01 |
| `caption` của bảng (ẩn thị giác) | Danh sách học sinh | `trungTam.students.table.caption` | — |
| `aria-label` nút sửa · nút xoá của dòng | Sửa học sinh {{name}} · Xoá học sinh {{name}} | `trungTam.students.row.editLabel` · `.deleteLabel` | — |
| `aria-label` nút xem của dòng | Xem chi tiết học sinh {{name}} | `trungTam.students.row.viewLabel` | `CH-AC-02.1` |
| Tooltip hai nút dòng | Sửa… · Xoá | `trungTam.students.action.edit` · `.delete` | — |
| Tooltip nút xem của dòng — không `…`: hộp chỉ đọc không xin nhập gì | Xem chi tiết | `trungTam.students.action.view` | `CH-AC-02.1` |
| Tiêu đề hộp chi tiết | Chi tiết học sinh | `trungTam.students.detail.title` | `HS-US-02` |
| Tiêu đề hộp nhập tệp (câu còn lại của hộp là của Core, K10) | Nhập học sinh từ tệp | `trungTam.students.import.title` | `HS-US-03` |
| Tên Xuất ở tooltip — câu của Core, màn không khai | Câu của khoá chung | `chung.thanhCongCu.xuat` | — |
| Tiêu đề hộp Thêm · Sửa | Thêm học sinh · Sửa học sinh | `trungTam.students.form.titleCreate` · `.titleEdit` | — |
| Nhãn ô của form — cũng là nhãn mục của hộp chi tiết và tiêu đề cột của tệp nhập (K9, K10) | Họ tên · Ngày sinh · Lớp phổ thông · Trạng thái · Phụ huynh · SĐT phụ huynh · Ghi chú | `trungTam.students.form.field.fullName` · `.birthDate` · `.schoolClass` · `.status` · `.parentName` · `.parentPhone` · `.note` | `business-rules.md` §5; tiêu đề tệp nhập `Q-48` |
| Lỗi Họ tên trống | Vui lòng nhập họ tên. | `trungTam.students.validation.required.fullName` | CH-TB-04 · HS-AC-01.2 |
| Lỗi ngày sinh ở tương lai | Ngày sinh không được ở tương lai. | `trungTam.students.validation.birthDateFuture` | HS-BR-02 — luật chưa có mã `TB`, *Cần chốt* 7 (câu đã chốt) |
| Khối ghi danh đang mở — tiêu đề · mô tả có tên lớp | Học sinh còn đang ghi danh · {{name}} còn ghi danh ở: {{classNames}}. Đóng các ghi danh này khi chuyển sang trạng thái mới? | `trungTam.students.closeEnrollment.title` · `.message` | HS-TB-01 |
| Hai lựa chọn · nhãn ngày ra | Đóng các ghi danh đang mở · Giữ nguyên ghi danh · Ngày ra | `trungTam.students.closeEnrollment.choice.close` · `.choice.keep` · `.exitDate` | HS-AC-01.7 |
| Lỗi chưa trả lời câu hỏi đóng ghi danh | Vui lòng chọn đóng hay giữ ghi danh. | `trungTam.students.validation.required.closeEnrollment` | HS-TB-01 |
| Toast thêm · sửa · xoá xong | Đã thêm học sinh {{name}}. · Đã lưu thay đổi của học sinh {{name}}. · Đã xoá học sinh {{name}}. | `trungTam.students.toast.created` · `.updated` · `.deleted` | CH-TB-01 · CH-TB-02 · CH-TB-03 |
| Hộp xác nhận xoá — tiêu đề · mô tả hậu quả (nút xác nhận dùng khoá `action.delete`) | Xoá học sinh {{name}}? · Học sinh sẽ biến khỏi danh sách và các ô chọn học sinh. Không thể hoàn tác. | `trungTam.students.delete.confirmTitle` · `.confirmMessage` | CH-TB-05 · HS-AC-01.8 |
| Hộp "đang được dùng" — tiêu đề · câu nêu tên · dòng nơi dùng · gợi ý | Không xoá được học sinh · Học sinh {{name}} đã có ghi danh nên không thể xoá. · {{count}} lượt ghi danh · Hãy chuyển học sinh sang trạng thái Nghỉ. | `trungTam.students.inUse.title` · `.message` · `.byEnrollments` · `.hint` | CH-TB-06 · HS-AC-01.9 |
| Rỗng — chưa có học sinh: tiêu đề · mô tả · nút (dùng khoá nút chính) | Chưa có học sinh. · Danh sách học sinh đang trống. · Thêm mới | `trungTam.students.empty.title` · `.description` · `trungTam.students.action.add` | CH-TB-09 |
| Rỗng — không có kết quả: tiêu đề · mô tả · nút | Không có học sinh phù hợp. · Đổi từ khoá hoặc bộ lọc để xem lại danh sách. · Xoá tìm kiếm và bộ lọc | `trungTam.students.noResults.title` · `.description` · `.clear` | CH-TB-10 |
| Khối lỗi tải danh sách — tiêu đề (nút là `chung.thuLai`) | Không tải được danh sách học sinh | `trungTam.students.error.loadFailed` | — |

### Trạng thái

Như K5. Riêng màn này:

- **rỗng — chưa có học sinh:** câu và nút theo bảng trên; nút "Thêm mới" chỉ khi có quyền Thêm.
- **rỗng — tìm hay lọc không ra:** nút xoá điều kiện bỏ cả từ khoá lẫn chip trạng thái.
- **hộp form — kiểm tra dữ liệu:** lỗi bắt buộc duy nhất của form Thêm là Họ tên (HS-BR-02). Khối ghi danh đang mở thêm một ô bắt buộc (lựa chọn đóng/giữ) khi nó hiện. Quy tắc từng ô ở `business-rules.md` §3, không lặp ở đây.
- **hộp form — đổi trạng thái:** chọn Bảo lưu hay Nghỉ mà học sinh không còn ghi danh mở thì không có khối nào, lưu thẳng. Chọn lại Đang học thì khối ẩn và giá trị đã chọn bị bỏ.
- **sửa không đổi gì:** bấm [Lưu] khi form không `dirty` thì đóng hộp như [Huỷ], không gọi lệnh.

### Responsive

Như K6. Bảy cột, ở 1440 vừa khung; từ 1024 trở xuống cuộn ngang trong vùng lưới với cột "Họ tên" ghim trái.

### Icon

Dùng bảng [Icons.md](../Icons.md) §5: `add` (Thêm mới), `search`, `filter`, `clear-filter`, `decline` (gỡ chip), `upload` (Nhập), `download` (Xuất), `overflow` (menu "…" của Toolbar khi hẹp), `show` (xem chi tiết; Lucide `eye`), `edit`, `delete`, `refresh` (Thử lại), `calendar` (ô ngày). Icon trong hộp nhập (`upload`, `document`, `decline`, `download`, `error`) do `ImportDialog` mang. Menu: `education`, `folder`. Icon sắp xếp do `DataGrid`, icon trang do `Pagination`, icon trạng thái do `core-tag` tự mang. Không icon riêng của màn.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

Không còn câu chờ người dùng ở chín điểm dưới đây: người dùng duyệt ngày 2026-11-21 lựa chọn của spec cho cả chín; chỗ nào hỏng khi test tay thì sửa sau. Câu chữ và các điểm mới của lượt 2026-11-23 đã được duyệt, ghi ở *Cần chốt chung*.

1. **Thứ tự sắp xếp mặc định — đã chốt:** họ tên tăng dần theo collation `core.vi_vn` của cột `full_name` ([`business-rules.md`](../../../spec/trung-tam-day-them/hoc-sinh/business-rules.md) §5), tức theo chữ đầu của chuỗi; không đặt cách sắp theo tên (chữ cuối).
2. **Phạm vi ô tìm — đã chốt:** chỉ họ tên (HS-AC-01.4).
3. **Cột sắp xếp được — đã chốt:** Họ tên và Ngày sinh; các cột còn lại không.
4. **Màn chi tiết — đã chốt:** không có trang chi tiết riêng. Từ 2026-11-23 có **hộp** chi tiết chỉ đọc mở từ nút `show` (K9; người dùng chốt, `CH-US-02`).
5. **Hộp thoại hay trang riêng — đã chốt:** hộp thoại (Thêm sáu ô, Sửa bảy ô sau khi bỏ "Trường" ngày 2026-11-23, hai cột).
6. **Khối ghi danh đang mở (HS-BR-04, HS-TB-01) — đã chốt, bỏ `📐`.** Nguồn là danh sách ghi danh có `end_date` trống của học sinh kèm tên lớp, lấy từ menu Ghi danh ([41-trung-tam-lop-hoc-ghi-danh.md](./41-trung-tam-lop-hoc-ghi-danh.md)). Việc giao `backend-expert`: endpoint đọc ghi danh mở theo học sinh, và một lệnh Sửa học sinh mang tuỳ chọn đóng ghi danh (ngày ra) trong cùng một giao dịch, để không có trạng thái học sinh đã Bảo lưu mà ghi danh chưa đóng.
7. **Ngày sinh ở tương lai (HS-BR-02) — đã chốt:** `DatePicker` đặt `max` là hôm nay; câu ở bảng *Câu chữ* áp cho ca gõ tay. Mã `TB` do `ba-analyst` thêm vào `business-rules.md` nếu muốn; không chặn.
8. **Xuất — đã chốt:** nút chỉ icon, không `formats`, định dạng `csv` mặc định ([`../../contracts/exports.md`](../../contracts/exports.md) §1), xuất theo bộ lọc đang xem với đúng các cột của danh sách, không `bySelection`. Việc giao `backend-expert`: card hợp đồng endpoint xuất của học sinh.
9. **Nhãn "Nghỉ" (học sinh) và "Đã nghỉ" (giáo viên) — đã chốt:** giữ đúng từng tệp nghiệp vụ.

---

## Danh sách giáo viên (`/trung-tam/teachers`)

Nguồn nghiệp vụ: [`giao-vien/business-rules.md`](../../../spec/trung-tam-day-them/giao-vien/business-rules.md) — GV-US-01, GV-US-02, GV-US-03, GV-BR-01…08, §5 *Dữ liệu*, GV-TB-01…03. Màn gồm danh sách, hộp chi tiết chỉ đọc (K9), hộp Thêm / Sửa và hộp nhập tệp (K10). Cột liên kết tài khoản đăng nhập (GV-BR-05) 📐 không có trên màn.

### Sơ đồ bố cục

Khung theo K1. Riêng màn này:

```text
- PageHeader — tiêu đề "Giáo viên" + mô tả một dòng
- khối danh sách = core-data-grid fill
  - Toolbar
    - nhóm trái: ô tìm — tìm theo họ tên (GV-AC-01.5); KHÔNG nút Bộ lọc (Cần chốt 1)
    - nhóm phải: Nhập — config.import (K10), CHỈ ICON `upload`; chỉ khi có cả quyền Nhập và Thêm · vạch ngăn · nút chính "Thêm mới" icon `add`; KHÔNG Xuất (nghiệp vụ không khai)
  - cột:
    - fullName "Họ tên" — identifier, grow, sortable (mặc định tăng); ô: core-avatar chữ cái đầu rồi tên
    - phone "SĐT" — chữ; trống → "—"
    - subjects "Môn dạy" — tên các môn nối bằng dấu phẩy, sắp theo Intl.Collator('vi'); chữ dài cắt "…" kèm Tooltip liệt kê đủ; không có môn → "—"
    - status "Trạng thái" — core-tag, tông theo bảng dưới
    - note "Ghi chú" — chữ cắt "…" kèm Tooltip; trống → "—"
    - cột hành động (K2) — `show`, `edit`, `delete`
```

Cột "Môn dạy" là chữ chứ không là chuỗi `core-tag`: hàng lưới chỉ một dòng, mà số môn của một giáo viên không giới hạn (GV-BR-03); nhãn màu theo môn là phân loại cần một bảng *giá trị → tông* mà dữ liệu môn do người dùng tạo không có sẵn.

| Trạng thái | Tông | Ghi chú |
| --- | --- | --- |
| Đang dạy | `success` | |
| Đã nghỉ | `none` | Trung tính: không phải lỗi; giáo viên vẫn hiện ở lớp cũ (GV-BR-02) |

**Hộp Thêm / Sửa giáo viên** (K3), cỡ `md`, `core-grid` hai cột:

```text
- Dialog md — tiêu đề "Thêm giáo viên" · "Sửa giáo viên"
  - FormField required "Họ tên" — coreInput text, span cả hàng; focus lúc mở
  - FormField "SĐT" — coreInput text, inputmode tel
  - RadioGroup required "Trạng thái" — Đang dạy · Đã nghỉ; CHỈ khi Sửa (K3)
  - FormField "Môn dạy" — Combobox multiple, searchMode local, span cả hàng; nguồn = danh mục Môn học (GV-BR-03); không bắt buộc
  - FormField "Ghi chú" — textarea[coreInput], bộ đếm, span cả hàng
  - chân: [Huỷ] · [Lưu]
```

Ô "Môn dạy" chỉ là thông tin: chọn môn nào cũng không ảnh hưởng việc gán giáo viên vào lớp (GV-BR-03). Danh mục môn rỗng thì ô hiện dòng "Không có kết quả phù hợp" của `Combobox`, vẫn lưu được giáo viên không môn.

**Hộp chi tiết giáo viên** (K9), cỡ `md`, `Descriptions` `columns="2"`:

```text
- Dialog md — tiêu đề "Chi tiết giáo viên"; thân là hai Descriptions liền nhau; focus lúc mở vào chính hộp
  - nhóm trường (thứ tự và nhãn của hộp Sửa, nhãn khoá form.field.*):
    - "Họ tên" — full; chữ thuần
    - "SĐT" — chữ; trống → "—"
    - "Trạng thái" — core-tag, tông theo bảng tông ở trên
    - "Môn dạy" — full; tên các môn nối bằng dấu phẩy, sắp theo Intl.Collator('vi'), không cắt; không có môn → "—"
    - "Ghi chú" — full, multiline; trống → "—"
  - nhóm "Thông tin hệ thống": "Ngày tạo" — coreDate { time: true }; trống → "—"
  - chân: [Đóng] · [Sửa…] (chỉ khi có quyền Sửa)
```

Tên môn hiện từ dữ liệu của chính bản ghi giáo viên nên người chỉ có quyền Xem giáo viên vẫn thấy đủ, không cần quyền Xem môn học (`GV-AC-02.4`). Môn vừa đổi tên thì hộp hiện tên mới (`GV-AC-02.2`, `MH-BR-02`). Hộp **không** hiện lớp đang dạy (`giao-vien/business-rules.md` §1). Khi chuyển sang Sửa, ô "Môn dạy" nạp lựa chọn như K3 và *Cần chốt* 2 bên dưới.

**Accessibility.** Mở màn: focus vào ô tìm. Thứ tự Tab: ô tìm → Nhập → Thêm mới → vùng cuộn của lưới (nút `show`, `edit`, `delete` của từng hàng, tên nút nêu tên giáo viên) → Pagination. Hộp form theo K3, hộp chi tiết theo K9, hộp nhập theo K10; `Combobox` theo [Combobox.md](../Components/Combobox.md).

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n | Nguồn |
| --- | --- | --- | --- |
| Tiêu đề màn, tab trình duyệt, mục menu | Giáo viên | `trungTam.teachers.title` · `menu.trung-tam-teachers` | `business-rules.md` §1 |
| Mô tả dưới tiêu đề | Danh sách giáo viên của trung tâm: họ tên, số điện thoại, môn dạy và trạng thái. | `trungTam.teachers.description` | — |
| Nút chính | Thêm mới | `trungTam.teachers.action.add` | — |
| Ô tìm | Tìm theo họ tên | `trungTam.teachers.search.label` | GV-AC-01.5 |
| Tiêu đề cột | Họ tên · SĐT · Môn dạy · Trạng thái · Ghi chú | `trungTam.teachers.column.fullName` · `.phone` · `.subjects` · `.status` · `.note` | `business-rules.md` §5 |
| Nhãn trạng thái | Đang dạy · Đã nghỉ | `trungTam.teachers.status.active` · `.inactive` | GV-BR-02 |
| `caption` của bảng | Danh sách giáo viên | `trungTam.teachers.table.caption` | — |
| `aria-label` nút sửa · nút xoá của dòng | Sửa giáo viên {{name}} · Xoá giáo viên {{name}} | `trungTam.teachers.row.editLabel` · `.deleteLabel` | — |
| `aria-label` nút xem của dòng | Xem chi tiết giáo viên {{name}} | `trungTam.teachers.row.viewLabel` | `CH-AC-02.1` |
| Tooltip hai nút dòng | Sửa… · Xoá | `trungTam.teachers.action.edit` · `.delete` | — |
| Tooltip nút xem của dòng | Xem chi tiết | `trungTam.teachers.action.view` | `CH-AC-02.1` |
| Tiêu đề hộp chi tiết | Chi tiết giáo viên | `trungTam.teachers.detail.title` | `GV-US-02` |
| Tiêu đề hộp nhập tệp (câu còn lại của hộp là của Core, K10) | Nhập giáo viên từ tệp | `trungTam.teachers.import.title` | `GV-US-03` |
| Tiêu đề hộp Thêm · Sửa | Thêm giáo viên · Sửa giáo viên | `trungTam.teachers.form.titleCreate` · `.titleEdit` | — |
| Nhãn ô của form — cũng là nhãn mục của hộp chi tiết và tiêu đề cột của tệp nhập (K9, K10) | Họ tên · SĐT · Trạng thái · Môn dạy · Ghi chú | `trungTam.teachers.form.field.fullName` · `.phone` · `.status` · `.subjects` · `.note` | `business-rules.md` §5; tiêu đề tệp nhập `Q-48` |
| Placeholder ô Môn dạy | Gõ tên môn để tìm | `trungTam.teachers.form.subjectsPlaceholder` | — |
| Lỗi Họ tên trống | Vui lòng nhập họ tên. | `trungTam.teachers.validation.required.fullName` | CH-TB-04 · GV-AC-01.2 |
| Toast thêm · sửa · xoá xong | Đã thêm giáo viên {{name}}. · Đã lưu thay đổi của giáo viên {{name}}. · Đã xoá giáo viên {{name}}. | `trungTam.teachers.toast.created` · `.updated` · `.deleted` | CH-TB-01 · CH-TB-02 · CH-TB-03 |
| Hộp xác nhận xoá — tiêu đề · mô tả hậu quả | Xoá giáo viên {{name}}? · Giáo viên sẽ biến khỏi danh sách và các ô chọn giáo viên. Không thể hoàn tác. | `trungTam.teachers.delete.confirmTitle` · `.confirmMessage` | CH-TB-05 |
| Hộp "đang được dùng" — tiêu đề · câu nêu tên · dòng nơi dùng · gợi ý | Không xoá được giáo viên · Giáo viên {{name}} đang được gán cho lớp học nên không thể xoá. · Các lớp đang dạy: {{classNames}} · Hãy đổi giáo viên của các lớp đó, hoặc chuyển giáo viên sang trạng thái Đã nghỉ. | `trungTam.teachers.inUse.title` · `.message` · `.byClasses` · `.hint` | CH-TB-06 · GV-AC-01.4 |
| Rỗng — chưa có giáo viên: tiêu đề · mô tả · nút | Chưa có giáo viên. · Danh sách giáo viên đang trống. · Thêm mới | `trungTam.teachers.empty.title` · `.description` · `trungTam.teachers.action.add` | CH-TB-09 |
| Rỗng — không có kết quả: tiêu đề · mô tả · nút | Không có giáo viên phù hợp. · Đổi từ khoá để xem lại danh sách. · Xoá tìm kiếm | `trungTam.teachers.noResults.title` · `.description` · `.clear` | CH-TB-10 |
| Khối lỗi tải danh sách — tiêu đề | Không tải được danh sách giáo viên | `trungTam.teachers.error.loadFailed` | — |

### Trạng thái

Như K5. Riêng màn này:

- **rỗng — tìm không ra:** nút chỉ xoá từ khoá (màn không có bộ lọc).
- **hộp form — đang tải nguồn Môn dạy:** `Combobox` hiện `loading` trong lúc tải danh mục môn; các ô khác dùng được, [Lưu] không bị khoá chờ danh mục.
- **hộp form — kiểm tra dữ liệu:** lỗi bắt buộc duy nhất là Họ tên (GV-BR-01). Không có luật dạng số điện thoại.
- **hộp form — thiếu quyền đọc môn học:** xem *Cần chốt* 2.
- **hộp chi tiết:** như K9; mục "Môn dạy" không phụ thuộc quyền đọc môn học (`GV-AC-02.4`).
- **nhập tệp:** như K10; không đòi quyền đọc môn học (`Q-50`) — máy chủ tra tên môn trong tệp (`GV-BR-07`), màn không nạp danh mục môn cho việc này.

### Responsive

Như K6. Năm cột, ở 1440 vừa khung; từ 1024 trở xuống cuộn ngang với cột "Họ tên" ghim trái. Cột "Môn dạy" không ẩn ở khổ nào, nên danh sách môn luôn xem được ở lưới và ở Tooltip.

### Icon

Dùng bảng [Icons.md](../Icons.md) §5: `add`, `search`, `upload` (Nhập), `show` (xem chi tiết), `edit`, `delete`, `refresh`, `slim-arrow-down` (mở danh sách của `Combobox`). Icon trong hộp nhập do `ImportDialog` mang. Menu: `address-book`, `folder`. Không icon riêng của màn.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

Không còn câu chờ người dùng. Đã chốt ngày 2026-11-21:

1. **Bộ lọc theo trạng thái:** giáo viên không có bộ lọc, chỉ ô tìm.
2. **Quyền đọc danh mục môn khi sửa giáo viên:** ô "Môn dạy" nạp lựa chọn từ danh mục môn; người thiếu quyền Xem môn học thì ô không có lựa chọn nào. Vai trò gợi ý Giáo vụ có cả hai quyền nên ca này chỉ gặp ở vai trò tự tạo. Cơ chế khác (nếu cần) là việc của `architect`, không chặn.
3. **Cột sắp xếp được, ô tìm, thứ tự mặc định:** như *Cần chốt* 1, 2, 3 của màn Học sinh.
4. **Hiển thị nhiều môn dạy:** nối tên trong một ô cắt "…" kèm Tooltip liệt kê đủ.

---

## Danh sách môn học (`/trung-tam/subjects`)

Nguồn nghiệp vụ: [`mon-hoc/business-rules.md`](../../../spec/trung-tam-day-them/mon-hoc/business-rules.md) — MH-US-01, MH-US-03, MH-US-04, MH-BR, §5 *Dữ liệu*. Màn gồm danh sách, hộp chi tiết chỉ đọc (K9), hộp Thêm / Sửa và hộp nhập tệp (K10). Danh mục mà tệp này đã vẽ chỉ có một thuộc tính (tên); **tên được trùng** ở form, còn đường nhập chặn trùng tên (`MH-BR-12`). Spec nghiệp vụ nay còn thêm thuộc tính **Màu** (MH-US-02, MH-BR-04…09) mà màn này **chưa vẽ** — xem *Cần chốt chung* 8.

### Sơ đồ bố cục

Khung theo K1. Riêng màn này:

```text
- PageHeader — tiêu đề "Môn học" + mô tả một dòng
- khối danh sách = core-data-grid fill
  - Toolbar
    - nhóm trái: ô tìm — tìm theo tên môn; KHÔNG nút Bộ lọc (không có trường lọc)
    - nhóm phải: Nhập — config.import (K10), CHỈ ICON `upload`; chỉ khi có cả quyền Nhập và Thêm · vạch ngăn · nút chính "Thêm mới" icon `add`; KHÔNG Xuất
  - cột:
    - name "Tên môn" — identifier, grow, sortable (mặc định tăng); chữ
    - cột hành động (K2) — `show`, `edit`, `delete`
```

**Hộp Thêm / Sửa môn học** (K3), cỡ `sm` (một ô; [Dialog.md](../Components/Dialog.md) mục *Kích thước*):

```text
- Dialog sm — tiêu đề "Thêm môn học" · "Sửa môn học"
  - FormField required "Tên môn" — coreInput text; focus lúc mở
  - chân: [Huỷ] · [Lưu]
```

Đổi tên môn là đổi **cùng một môn** ở mọi lớp và giáo viên đang dùng nó (MH-BR-02, MH-AC-01.4): hộp Sửa không nói thêm gì vì không có thao tác khác để chọn; hậu quả nói ở toast.

**Hộp chi tiết môn học** (K9), cỡ `sm` như hộp form, `Descriptions` `columns="1"`:

```text
- Dialog sm — tiêu đề "Chi tiết môn học"; thân là hai Descriptions liền nhau; focus lúc mở vào chính hộp
  - nhóm trường (nhãn khoá form.field.*):
    - "Tên môn" — chữ thuần, xuống dòng khi dài
  - nhóm "Thông tin hệ thống": "Ngày tạo" — coreDate { time: true }; trống → "—"
  - chân: [Đóng] · [Sửa…] (chỉ khi có quyền Sửa)
```

Hộp **không** hiện lớp hay giáo viên đang dùng môn (`mon-hoc/business-rules.md` §1; người dùng chốt 2026-11-23). Ô Màu của môn (`MH-AC-03.1`) chưa có trong hộp này vì chưa có trong màn — *Cần chốt chung* 8.

**Accessibility.** Mở màn: focus vào ô tìm. Thứ tự Tab: ô tìm → Nhập → Thêm mới → vùng cuộn của lưới (nút `show`, `edit`, `delete` của từng hàng, tên nút nêu tên môn) → Pagination. Hộp form một ô: focus vào ô Tên, Enter gửi. Hộp chi tiết theo K9, hộp nhập theo K10.

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n | Nguồn |
| --- | --- | --- | --- |
| Tiêu đề màn, tab trình duyệt, mục menu | Môn học | `trungTam.subjects.title` · `menu.trung-tam-subjects` | `business-rules.md` §1 |
| Mô tả dưới tiêu đề | Danh mục môn học dùng chung cho lớp học và giáo viên. | `trungTam.subjects.description` | — |
| Nút chính | Thêm mới | `trungTam.subjects.action.add` | — |
| Ô tìm | Tìm theo tên môn | `trungTam.subjects.search.label` | — |
| Tiêu đề cột | Tên môn | `trungTam.subjects.column.name` | `business-rules.md` §5 |
| `caption` của bảng | Danh sách môn học | `trungTam.subjects.table.caption` | — |
| `aria-label` nút sửa · nút xoá của dòng | Sửa môn {{name}} · Xoá môn {{name}} | `trungTam.subjects.row.editLabel` · `.deleteLabel` | — |
| `aria-label` nút xem của dòng | Xem chi tiết môn {{name}} | `trungTam.subjects.row.viewLabel` | `CH-AC-02.1` |
| Tooltip hai nút dòng | Sửa… · Xoá | `trungTam.subjects.action.edit` · `.delete` | — |
| Tooltip nút xem của dòng | Xem chi tiết | `trungTam.subjects.action.view` | `CH-AC-02.1` |
| Tiêu đề hộp chi tiết | Chi tiết môn học | `trungTam.subjects.detail.title` | `MH-US-03` |
| Tiêu đề hộp nhập tệp (câu còn lại của hộp là của Core, K10) | Nhập môn học từ tệp | `trungTam.subjects.import.title` | `MH-US-04` |
| Tiêu đề hộp Thêm · Sửa | Thêm môn học · Sửa môn học | `trungTam.subjects.form.titleCreate` · `.titleEdit` | — |
| Nhãn ô của form — cũng là nhãn mục của hộp chi tiết và tiêu đề cột duy nhất của tệp nhập (K9, K10) | Tên môn | `trungTam.subjects.form.field.name` | `business-rules.md` §5; tiêu đề tệp nhập `Q-48` — spec nghiệp vụ ghi cột `Tên`, xem *Cần chốt chung* 13 |
| Lỗi Tên trống | Vui lòng nhập tên môn. | `trungTam.subjects.validation.required.name` | CH-TB-04 |
| Toast thêm · sửa · xoá xong | Đã thêm môn {{name}}. · Đã lưu thay đổi của môn {{name}}. · Đã xoá môn {{name}}. | `trungTam.subjects.toast.created` · `.updated` · `.deleted` | CH-TB-01 · CH-TB-02 · CH-TB-03 |
| Hộp xác nhận xoá — tiêu đề · mô tả hậu quả | Xoá môn {{name}}? · Môn sẽ biến khỏi danh mục và các ô chọn môn. Không thể hoàn tác. | `trungTam.subjects.delete.confirmTitle` · `.confirmMessage` | CH-TB-05 |
| Hộp "đang được dùng" — tiêu đề · câu nêu tên · hai dòng nơi dùng · gợi ý | Không xoá được môn học · Môn {{name}} đang được dùng nên không thể xoá. · {{count}} lớp học · {{count}} giáo viên · Hãy đổi môn của các lớp, hoặc bỏ môn khỏi các giáo viên đó trước. | `trungTam.subjects.inUse.title` · `.message` · `.byClasses` · `.byTeachers` · `.hint` | CH-TB-06 · MH-AC-01.5 |
| Rỗng — chưa có môn: tiêu đề · mô tả · nút | Chưa có môn học. · Danh mục môn học đang trống. · Thêm mới | `trungTam.subjects.empty.title` · `.description` · `trungTam.subjects.action.add` | CH-TB-09 |
| Rỗng — không có kết quả: tiêu đề · mô tả · nút | Không có môn học phù hợp. · Đổi từ khoá để xem lại danh sách. · Xoá tìm kiếm | `trungTam.subjects.noResults.title` · `.description` · `.clear` | CH-TB-10 |
| Khối lỗi tải danh sách — tiêu đề | Không tải được danh sách môn học | `trungTam.subjects.error.loadFailed` | — |

### Trạng thái

Như K5. Riêng màn này:

- **rỗng — tìm không ra:** nút chỉ xoá từ khoá.
- **hộp form — kiểm tra dữ liệu:** chỉ có một luật: Tên bắt buộc (CH-TB-04). Tên môn được trùng nên màn không có lỗi trùng tên và máy chủ không so trùng.

### Responsive

Như K6. Một cột dữ liệu cộng cột hành động nên không khổ nào phải cuộn ngang.

- **hộp chi tiết, hộp nhập:** như K9, K10. Nhập môn chặn trùng tên (`MH-BR-12`) dù form Thêm vẫn cho trùng; dòng trùng nằm ở cột *Lỗi* của tệp dòng lỗi (K10).

### Icon

Dùng bảng [Icons.md](../Icons.md) §5: `add`, `search`, `upload` (Nhập), `show` (xem chi tiết), `edit`, `delete`, `refresh`. Icon trong hộp nhập do `ImportDialog` mang. Menu: `course-book`, `folder`. Không icon riêng của màn.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

Đã chốt ngày 2026-11-21: danh sách chỉ một cột (không thêm số lớp, số giáo viên đang dùng); ô tìm theo tên môn; thứ tự theo tên môn tăng dần. Ô Màu: lượt riêng sau (*Cần chốt chung* 8).

---

## Cần chốt chung — cả ba màn

Các điểm 1–6 người dùng đã duyệt ngày 2026-11-21; việc còn lại của chúng thuộc `backend-expert` khi thi công. Các điểm 7–13 của lượt 2026-11-23: 8–12 người dùng đã chốt cùng ngày (ghi quyết định), 7 còn mở tới lúc dựng, 13 là việc đồng bộ của `ba-analyst`.

1. **Câu chữ — đã duyệt:** người dùng duyệt ngày 2026-11-23 các câu mới của lượt đó (tiêu đề hộp chi tiết, tooltip và `aria-label` nút xem, tiêu đề hộp nhập ở ba màn, ba khoá `trungTam.chiTiet.*`); tệp không còn câu mang tiền tố chờ duyệt.
2. **Cấu trúc menu — đã chốt:** nhóm *Danh mục* chứa ba mục, mã menu `trung-tam-<tài-nguyên>`, icon như bảng đầu tệp. Nhóm của các menu còn lại khai ở tệp của chúng. `backend-expert` đặt mã menu và nhãn hàng bảng quyền ở script seed.
3. **Tham số của hộp "đang được dùng" (CH-TB-06) — đã chốt dạng câu:** số lượng `{{count}}`; riêng giáo viên thêm `{{classNames}}` vì GV-AC-01.4 đòi nêu lớp; dòng nơi dùng có số 0 thì bỏ (K4). `messageParams` của mã lỗi đã có ở card: học sinh `Name`, `EnrollmentCount`; giáo viên `Name`, `ClassCount`, `ClassNames` (tối đa 5 tên lớp đầu); môn `Name`, `ClassCount`, `TeacherCount`. Câu hiển thị dùng tham số của khoá `trungTam.<tài-nguyên>.inUse.*` theo `vi.json` (`{{name}}`, `{{count}}`, `{{classNames}}`).
4. **Thứ tự mặc định của ba danh sách:** theo cột định danh tăng dần.
5. **Mã lỗi riêng của module:** "đang được dùng" — đã có ở ba card hợp đồng, mã và khoá dịch ghi ở K7.
6. **Ô chọn Môn, Giáo viên, Học sinh ở các màn sau:** quyết ở [41-trung-tam-lop-hoc-ghi-danh.md](./41-trung-tam-lop-hoc-ghi-danh.md).
7. **Bề rộng cột hành động cho ba nút — đã chốt 2026-11-23 (người dùng).** Cột có tối đa ba nút chỉ-icon (`show`, `edit`, `delete`). Đo trên Chromium: ba nút cần 88px, token `--core-data-grid-actions-width` ([`../DESIGN.md`](../DESIGN.md) §12.4) chỉ 4.75rem (76px) nên nút cuối bị cắt. Quyết định: **chỉ ba màn này** gán `--core-data-grid-actions-width` = 5.5rem ở stylesheet của màn (gán token tầng component, [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §3.7); token chung của Core giữ nguyên. Phương án loại: nâng token chung (dư chỗ ở lưới hai nút); dời Xoá vào menu ⋯ (thêm một cú bấm).
8. **Ô Màu của Môn học — đã chốt 2026-11-23: làm lượt riêng sau.** Spec nghiệp vụ có thuộc tính Màu (`MH-US-02`, `MH-BR-04…09`, `MH-AC-03.1`) nhưng màn Môn học ở tệp này chưa vẽ Màu ở form lẫn lưới; `Q-41…Q-44` còn mở. Hộp chi tiết Môn học tạm chỉ có Tên môn và Ngày tạo; khi Màu vào màn thì hộp chi tiết thêm mục Màu cùng cách hiện với lưới. Nhập tệp không có cột Màu (`Q-48`) nên K10 không bị ảnh hưởng.
9. **Định dạng Ngày tạo — đã chốt 2026-11-23:** dùng `coreDate { time: true }` của Core ([Format.md](../Components/Format.md)), không thêm định dạng riêng; khai `timeZone` `'Asia/Ho_Chi_Minh'` ở tầng dự án qua `provideFormat` (việc của `frontend-expert`). `ba-analyst` đổi chữ của `Q-51` cho khớp.
10. **Toast kết quả nhập — đã chốt 2026-11-23:** tự tắt sau mười giây như Core ([Toast.md](../Components/Toast.md)); `ba-analyst` sửa `CH-TB-13` (đang "ở lại tới khi đóng"). Người dùng bỏ lỡ nút *Tải dòng lỗi* thì phải nhập lại tệp để có lại tệp dòng lỗi.
11. **Sau khi nhập — đã chốt 2026-11-23:** giữ trang đang xem như Core ([Toolbar.md](../Components/Toolbar.md) đoạn *Nhập từ tệp*); số bản ghi đã thêm do toast nêu (`CH-TB-12`); `ba-analyst` nới `CH-AC-03.5`.
12. **Hộp chi tiết hai cột — đã chốt 2026-11-23:** `Descriptions` `columns="2"` cố định ở Học sinh và Giáo viên, chữ xuống dòng không cắt ([Descriptions.md](../Components/Descriptions.md) mục *Responsive*). Chưa đo ở 390px; nếu chật thì thêm cách đặt cột vào `Descriptions` — việc của chủ tệp component.
13. **Tiêu đề cột của tệp nhập — đã chốt 2026-11-23.** Tiêu đề tệp nhập = nhãn ô của form của màn (`Q-48`); spec nghiệp vụ đã đồng bộ cùng ngày: Môn học dùng "Tên môn" (`MH-AC-04.1`, `MH-BR-11`), Học sinh dùng "Phụ huynh" (`HS-AC-01.1`).

## Ngoại lệ so với khuôn danh sách của Core

Spec không thêm component và không đổi khuôn sáu vùng. Các chỗ bỏ bớt (chế độ xem, Cài đặt bảng, cột chọn) là chỗ khuôn đã cho phép bỏ ([ListScreen.md](../Templates/ListScreen.md) §3), không phải ngoại lệ. Có **một** ngoại lệ, từ lượt 2026-11-23:

| # | Chỗ | Khuôn danh sách của Core | Ba màn này | Lý do | Vì sao |
| --- | --- | --- | --- | --- | --- |
| 1 | Lối vào xem chi tiết | Vùng 4 của [ListScreen.md](../Templates/ListScreen.md) §2: lối vào chi tiết là liên kết ở ô định danh | Nút `show` ở cột hành động, đứng trước `edit`; ô định danh vẫn là chữ thuần, không liên kết | `nghiep-vu` | Người dùng chốt 2026-11-23 (`G-2`): icon xem hình mắt đứng trước nút Sửa, mở hộp chỉ đọc; chi tiết là hộp thoại, không có đường dẫn để liên kết tới |

## Phân quyền theo nút — cả ba màn

Thiếu quyền thì **không vẽ** phần tử, không vẽ nút mờ ([ListScreen.md](../Templates/ListScreen.md) §2, `CH-BR-04`). Hành động gọi đúng tên ở mục *Quyền* của từng tệp menu; khoá không chép sang đây.

| Phần tử | Hành động (mục *Quyền* của tệp menu) |
| --- | --- |
| Mục menu, tuyến của màn | Xem |
| Nút `show` ở cột hành động và hộp chi tiết (`CH-BR-06`: không cần quyền mới) | Xem |
| Nút chính "Thêm mới" (Toolbar, trạng thái rỗng lần đầu) | Thêm |
| Nút `edit` ở cột hành động; nút [Sửa…] trong hộp chi tiết (`CH-BR-07`); ô Trạng thái và ô Môn dạy trong hộp Sửa | Sửa (kể cả đổi trạng thái, môn dạy) |
| Nút `delete` ở cột hành động | Xoá |
| Nút Xuất (chỉ màn Học sinh) | Xuất danh sách |
| Nút Nhập (Toolbar, mục "Nhập…" ở menu gộp) — cần **cả hai** (`CH-BR-15`, `Q-50`) | Nhập từ tệp **và** Thêm |

Người có quyền Xem luôn thấy nút `show`, nên cột hành động luôn có (K2); thiếu Sửa thì không [Sửa…] trong hộp chi tiết; thiếu Thêm thì Toolbar không có nút chính và trạng thái rỗng không có nút; thiếu một trong hai quyền của Nhập thì không nút Nhập. Khoá nhập của Giáo viên và của Môn học là khoá mới, `backend-expert` thêm ở script seed (`Q-50`); tên khoá do mục *Quyền* của tệp menu giữ, không chép sang đây. Ngoài quyền, vô hiệu chỉ theo trạng thái dữ liệu: Xuất khi 0 dòng; nút `show` khi đang tải bản ghi; [Lưu] khi đang lưu; [Xoá] khi đang xoá.

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: ba màn là màn Module do dự án sở hữu, không là màn Core, nên không có seam `CORE_SCREEN_EXT`.
