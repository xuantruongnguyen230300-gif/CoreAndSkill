---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green — Nhóm câu hỏi và Câu hỏi (ngân hàng câu hỏi kiểm soát) — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28 cho Pha 6 của module `nong-nghiep` (nhánh `projects/manager-green/dev`). Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; bảng dưới khai phần đã mở source ra so (2026-12-03), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). **Người dùng đã chốt** Thêm, Sửa câu hỏi là trang riêng (2026-12-03), focus sau khi rời trang form, nút quay lại chỉ-icon, khoá tiêu đề theo mã và duyệt toàn bộ câu chữ (2026-12-04) — mục *Lịch sử quyết định* cuối tệp; mọi lựa chọn khác là mặc định đơn giản nhất của `design-expert` theo lời giao "không dừng hỏi", chỗ cần nhìn lại ở các mục *Cần chốt*. Chỉ dùng token ngữ nghĩa, không nêu giá trị màu.

| Có thật hôm nay (đối chiếu 2026-12-03) | Sẽ thành / chưa khớp |
| --- | --- |
| Nhóm câu hỏi, Câu hỏi: danh sách dùng trang danh sách của khuôn danh mục: `src/FE/src/app/modules/nong-nghiep/question-groups/question-groups.routes.ts` — `import('../shared/catalog/pages/catalog-list/catalog-list.page')`; `src/FE/src/app/modules/nong-nghiep/questions/questions.routes.ts` — `import('../shared/catalog/pages/catalog-list/catalog-list.page')` | Cột, bộ lọc, nhập tệp, câu chữ: chưa đối chiếu từng câu |
| Thêm, Sửa câu hỏi là trang riêng, chặn rời trang khi chưa lưu: `src/FE/src/app/modules/nong-nghiep/questions/questions.routes.ts` — `import('./pages/question-form/question-form.page')`, `canDeactivate: [unsavedChangesGuard]`; `src/FE/src/app/modules/nong-nghiep/questions/pages/question-form/question-form.page.html` — `<core-object-page navigation="anchors">`, `coreObjectPageFooter` | Khớp — mục *Trang thêm / sửa câu hỏi* sửa theo quyết định của người dùng 2026-12-03 (*Lịch sử quyết định*). Ô, khối đáp án, xem trước, câu chữ: chưa đối chiếu từng câu |
| Khoá tiêu đề form và hộp xem; nút quay lại chỉ-icon ở đầu trang form (đối chiếu 2026-12-04): `src/FE/src/app/modules/nong-nghiep/shared/catalog/state/catalog-form.store.ts` — `'form.titleEdit' : 'form.titleCreate'`; `src/FE/src/app/modules/nong-nghiep/shared/catalog/pages/catalog-list/catalog-list.page.html` — `k('detail.title')`; `src/FE/src/app/modules/nong-nghiep/questions/state/question-form.store.ts` — `'nongNghiep.questions.form.titleCreate'`; `src/FE/src/app/modules/nong-nghiep/questions/pages/question-form/question-form.page.html` — `corePageBack`, `'nongNghiep.chung.form.quayLai'` | Khớp — spec sửa theo mã, người dùng chốt 2026-12-04 (*Lịch sử quyết định*) |
| Câu khoá hiện ở hint của ô Nội dung; focus khi về danh sách (đối chiếu 2026-12-06): `src/FE/src/app/modules/nong-nghiep/questions/pages/question-form/question-form.page.html` — `store.locked() ? ('nongNghiep.questions.form.locked' | translate) : ''`; `src/FE/src/app/modules/nong-nghiep/shared/catalog/state/catalog-return-focus.ts` — `catalogReturnFocusState`, `data-row-action`, `focusVungCuonLuoi(host)`; `src/FE/src/app/modules/nong-nghiep/questions/pages/question-form/question-form.page.ts` — `private openerFocus(): CatalogReturnFocus` | Khớp — spec sửa theo mã (*Lịch sử quyết định*) |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp; bảng trên chỉ phủ phần đã mở.

Hai màn danh mục của kiểm soát nội bộ, **bám khuôn danh mục Pha 1** ([44-nong-nghiep-khuon-man-danh-muc.md](./44-nong-nghiep-khuon-man-danh-muc.md), mục K1–K15, gọi tắt "K<n>"): tệp này chỉ nêu chỗ khác. Hai màn nối với bộ câu hỏi ([75-nong-nghiep-bo-cau-hoi.md](./75-nong-nghiep-bo-cau-hoi.md)): nhóm và câu hỏi lập ở đây rồi được **chọn** vào bộ.

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); mục menu của màn ở trạng thái đang chọn
> **Quyền:** mục *Quyền* của [`nhom-cau-hoi`](../../../spec/nong-nghiep/nhom-cau-hoi/business-rules.md) và [`cau-hoi`](../../../spec/nong-nghiep/cau-hoi/business-rules.md); cơ chế ẩn nút theo `CH-BR-08` ở [`README.md`](../../../spec/nong-nghiep/README.md) §4. Bảng *Phân quyền theo nút* cuối tệp

**Nguồn nghiệp vụ:** `NCH-US-01`, `NCH-BR-01…02` và `CQ-US-01…05`, `CQ-BR-01…06` ở hai tệp trên; luật chung `CH-BR-01…12`, `CH-TB-01…17`; giả định `P6-Q02`, `P6-Q05`, `P6-Q06`, `P1-Q10…12`. Ảnh VNPT Green chỉ để tham khảo bố cục, không chép.

**Tên không gian dịch:** `nongNghiep.questionGroups.*`, `nongNghiep.questions.*`; câu giống Pha 1 dùng `nongNghiep.chung.*` (tệp 44).

## Khung menu Pha 6 (nhóm *Kiểm soát nội bộ*)

Một nhóm mới ở menu, gồm các mục của tệp 74–77; đường dẫn `/nong-nghiep/<khoá-tài-nguyên>`, khoá nhãn `menu.nong-nghiep-<khoá-tài-nguyên>`. Icon lấy từ [Icons.md](../Icons.md) §5, **không thêm icon**; vài hình mượn lại của nhóm khác (gượng) ghi ở *Cần chốt chung Pha 6* cuối tệp [79](./79-nong-nghiep-trang-chu-nong-nghiep.md).

| Nhóm (khoá nhãn) | Mục menu | Đường dẫn | Icon | Khoá nhãn menu |
| --- | --- | --- | --- | --- |
| Kiểm soát nội bộ (`menu.nong-nghiep-internal-control`) | Nhóm câu hỏi | `/nong-nghiep/question-groups` | `tags` | `menu.nong-nghiep-question-groups` |
| | Câu hỏi | `/nong-nghiep/questions` | `form` | `menu.nong-nghiep-questions` |
| | Bộ câu hỏi | `/nong-nghiep/question-sets` | `document-text` | `menu.nong-nghiep-question-sets` |
| | Kế hoạch kiểm soát nội bộ | `/nong-nghiep/control-plans` | `employee-approvals` | `menu.nong-nghiep-control-plans` |
| Thông báo (`menu.nong-nghiep-notices`) | Thông báo hệ thống | `/nong-nghiep/system-notices` | `paper-plane` | `menu.nong-nghiep-system-notices` |
| | Lịch sử thông báo | `/nong-nghiep/notice-history` | `history` | `menu.nong-nghiep-notice-history` |

*Thực hiện đánh giá* và *Trang chủ* không có mục menu riêng ([76](./76-nong-nghiep-ke-hoach-kiem-soat-thuc-hien-danh-gia.md), [79](./79-nong-nghiep-trang-chu-nong-nghiep.md)). Thiếu quyền `read` của một tài nguyên thì không thấy mục và địa chỉ bị chặn; nhóm không còn con nhìn thấy thì không vẽ (`CH-BR-08`).

---

## Danh sách nhóm câu hỏi (`/nong-nghiep/question-groups`)

### Sơ đồ bố cục

Đúng K1: sáu vùng, một khối `core-data-grid fill`, không chế độ xem, không Cài đặt bảng, không cột chọn, không dải `Alert`/tổng. Khác Pha 1 ở bốn điểm:

```text
- trang — [coreFill]; khe giữa các khối --core-space-section-sm
  - PageHeader — tiêu đề "Nhóm câu hỏi" + mô tả một dòng; không đường dẫn, không nút
  - core-data-grid fill
    - Toolbar attached
      - nhóm trái: ô tìm "Mã hoặc tên nhóm câu hỏi" · nút "Bộ lọc" + chip (CHIP "Trạng thái: Hoạt động" BẬT SẴN, gỡ được)
      - nhóm phải: vạch ngăn · Button primary "Thêm mới" icon `add`   (KHÔNG Nhập, KHÔNG Xuất, KHÔNG "Thêm từ hệ thống…")
    - cột: Mã (ghim trái, sắp xếp được) · Tên (grow, sắp xếp được) · Mô tả (chữ cắt "…" kèm Tooltip uỷ quyền) · Trạng thái (core-tag) · cột hành động (K2: show · edit · delete)
    - emptyTemplate / errorTemplate / Pagination — như K1
```

- **Không cột Nguồn dữ liệu, không trường lọc Nguồn** (menu không có nguồn dữ liệu — tệp nghiệp vụ §Phạm vi): bộ lọc chỉ có trường **Trạng thái**.
- **Bộ lọc Trạng thái bật sẵn *Hoạt động*** (`NCH-AC-01.1`, nguồn): chip hiện từ đầu, gỡ được; **giá trị mặc định không lên URL** (K1), nên gỡ chip thì URL mới mang `status`. Chip bật sẵn **có đếm** vào số trên nút Bộ lọc (một điều kiện).
- Tìm theo Mã hoặc Tên (`CH-BR-09`); sắp mặc định **Mã tăng dần**.
- Tông `core-tag` Trạng thái như K1 (*Hoạt động* `success`, *Ngừng hoạt động* `none`).

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề · mô tả màn | Nhóm câu hỏi · Các nhóm gom câu hỏi cùng chủ đề để lập bộ câu hỏi. | `nongNghiep.questionGroups.title` · `.description` |
| Nhãn ô tìm | Mã hoặc tên nhóm câu hỏi | `nongNghiep.questionGroups.search` |
| Tiêu đề cột | Mã · Tên nhóm câu hỏi · Mô tả · Trạng thái | `nongNghiep.questionGroups.col.code` · `.name` · `.description` · `.status` |
| Rỗng — chưa có bản ghi | Chưa có nhóm câu hỏi nào. Hãy thêm nhóm đầu tiên để lập bộ câu hỏi. | `nongNghiep.questionGroups.empty.firstUse` |
| Rỗng — tìm hay lọc không ra | Không có nhóm câu hỏi nào khớp. Hãy bỏ bớt từ khoá hoặc bộ lọc. | `nongNghiep.questionGroups.empty.noResults` |
| Tiêu đề hộp thêm · sửa · xem | Thêm nhóm câu hỏi · Sửa nhóm câu hỏi · Nhóm câu hỏi | `nongNghiep.questionGroups.form.titleCreate` · `.form.titleEdit` · `nongNghiep.questionGroups.detail.title` |
| Nhãn ô | Mã nhóm câu hỏi · Tên nhóm câu hỏi · Mô tả · Hoạt động | `nongNghiep.questionGroups.form.field.code` · `.name` · `.description` · `.active` |
| Xoá — tiêu đề · mô tả | Xoá nhóm câu hỏi "{{name}}"? · Nhóm bị xoá khỏi danh mục. Không hoàn tác được. | `nongNghiep.questionGroups.delete.title` · `.message` |
| Đang được dùng — mô tả · dòng nơi dùng | Không xoá được nhóm "{{name}}" vì đang được dùng. · {{count}} bộ câu hỏi: {{names}} | `nongNghiep.questionGroups.inUse.message` · `.sets` |
| Toast thêm · sửa · xoá | `CH-TB-01…03` — Đã thêm nhóm câu hỏi "{{name}}". · Đã lưu thay đổi. · Đã xoá nhóm câu hỏi "{{name}}". | `nongNghiep.questionGroups.toast.created` · `.updated` · `.deleted` |

Câu giống Pha 1 (nút, chip, "Đã hiểu", bộ đếm, lỗi bắt buộc, rời biểu mẫu): `chung.*`, `nongNghiep.chung.*` ở tệp 44. Ngày duyệt: 2026-12-04.

### Trạng thái

- **mặc định:** K12 — tối đa 20 dòng, Pagination.
- **đang tải:** K12 (lần đầu thân lưới trống cùng chiều cao, hàng giữ chỗ sau khoảng trễ LW14; các lần sau giữ dòng cũ, làm mờ).
- **rỗng — chưa có bản ghi:** `EmptyState` `first-use`, nút `primary` "Thêm mới", **chỉ khi có quyền Thêm**. Vì chip *Hoạt động* bật sẵn, ca này được coi là đúng khi **chip còn nguyên mặc định, ô tìm trống và danh sách rỗng**; đơn vị chỉ có nhóm *Ngừng hoạt động* cũng rơi vào ca này (chấp nhận, *Cần chốt* 1).
- **rỗng — tìm hay lọc không ra:** `EmptyState` `no-results`, nút `secondary` "Xoá tìm kiếm và bộ lọc" (xoá luôn chip mặc định). Không mời thêm.
- **lỗi:** K12 `errorTemplate`, nút "Thử lại".
- **kiểm tra dữ liệu:** ở hộp form — lỗi dưới từng ô như K3: Mã, Tên bắt buộc (`CH-TB-04`), Mô tả quá 1.000 ký tự (`maxlength` 1.000, bộ đếm); mã trùng gắn vào ô Mã (`CH-TB-12`).
- **không quyền:** không `read` → không thấy menu, địa chỉ bị chặn (đường chung 403). Có `read` mà thiếu thao tác thì nút tương ứng **không vẽ** (K2); chỉ `read` thì chỉ còn `show` (`NCH-AC-01.8`).

### Responsive

Đúng K13. Không cột nào ẩn; cột Mô tả cuộn ngang cùng các cột khác trong vùng lưới, nên không mất thông tin.

### Icon

Icon của menu ở bảng đầu tệp; nút hành động dùng `show`, `edit`, `delete`, `add` đã có ở [Icons.md](../Icons.md) §5.1. Không thêm icon.

### Ảnh màn hình

chưa có — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Chip mặc định *Hoạt động* làm ca rỗng mơ hồ** (đơn vị chỉ có nhóm ngừng). Mặc định: coi là `first-use`. Phương án chính xác cần máy chủ trả "đơn vị có bản ghi nào không". *Ai trả lời:* `backend-expert`.
2. **Câu chữ:** đã duyệt (người dùng 2026-12-04).

---

## Hộp thêm / sửa / xem nhóm câu hỏi

Theo K3 (hộp `md`, thân `core-grid` hai cột về một cột khi hẹp) và K8 (hộp xem `Descriptions`). Bốn ô: **Mã\*** (≤ 50, nhập tay — `CH-BR-05`, `NCH-BR-01`), **Tên\*** (≤ 200), **Mô tả** (`textarea[coreInput]`, ≤ 1.000, bộ đếm `n/1000`, span cả hàng), **Hoạt động** (`Checkbox` tick sẵn khi Thêm). Chân hộp Thêm: [Huỷ] · [Lưu và tạo mới] · [Lưu] (K3; "Lưu & Thêm mới" của nguồn). Hộp Sửa: [Huỷ] · [Lưu]. Hộp xem: [Đóng] · [Sửa…] (chỉ khi có quyền Sửa); nhóm *Thông tin hệ thống* như K8.

- **Sửa tên, mô tả nhóm đang dùng** (`NCH-BR-02`): lưu được; bộ chưa khoá hiện tên mới; hộp có chữ phụ `nongNghiep.questionGroups.form.inUseHint` — Nhóm đang nằm trong bộ câu hỏi; đổi tên sẽ hiện ở các bộ chưa khoá.
- **Ô Mã khi Sửa:** nguồn không nói có khoá hay không; mặc định **sửa được** (`CH-BR-05`, mã trùng vẫn bị chặn) — *Cần chốt* 3.
- Focus, đóng, đang lưu, lỗi máy chủ: đúng K3.

### Mã lỗi → chỗ hiện

Theo K14 với `<TÀI_NGUYÊN>` = `QUESTION_GROUP` (số ít, đúng quy ước tệp 52 mục C10); card hợp đồng **chưa có** — mã là đề xuất cho `backend-expert`.

| Tình huống | Mã | Chỗ hiện | Cờ |
| --- | --- | --- | --- |
| Ô bắt buộc trống, quá độ dài | `CORE.VALIDATION.FAILED` + `fieldErrors` | Dưới ô | Có — Thêm, Sửa |
| Mã trùng (`CH-TB-12`) | `NONGNGHIEP.QUESTION_GROUP.CODE_DUPLICATE` | Dưới ô Mã | Có — Thêm, Sửa |
| Xoá khi nằm trong bộ (`CH-TB-06`) | `NONGNGHIEP.QUESTION_GROUP.IN_USE` (kèm số bộ, tối đa 5 tên) | Hộp thông báo `warning` (K9) | Có — Xoá |
| Mở bản ghi đã xoá | `NONGNGHIEP.QUESTION_GROUP.NOT_FOUND` | K12 | Không |
| 403, 409, 429 | như Core | Đường chung (K14) | Không |

### Cần chốt (hộp)

3. **Có cho sửa Mã không** — nguồn chỉ nói nhập tay (`NCH-BR-01`); mặc định sửa được. *Ai trả lời:* `ba-analyst`.

---

## Danh sách câu hỏi (`/nong-nghiep/questions`)

### Sơ đồ bố cục

Đúng K1, khác ở:

```text
- core-data-grid fill
  - Toolbar attached
    - nhóm trái: ô tìm "Mã hoặc nội dung câu hỏi" · nút "Bộ lọc" + chip (Loại câu hỏi · Trạng thái)
    - nhóm phải: Nhập (chỉ icon `upload`; chỉ khi có cả `import` và `create`) · Xuất (chỉ icon `download`; chỉ khi có `export`) · vạch ngăn · Button primary "Thêm mới"
  - cột: Mã (ghim trái) · Nội dung (grow, cắt "…" kèm Tooltip) · Loại câu hỏi (chữ thuần) · Trạng thái (core-tag) · hành động (show · edit · delete)
```

- Trường lọc: **Loại câu hỏi** (chọn nhiều, bốn giá trị cố định: Chọn 1 đáp án · Chọn nhiều đáp án · Văn bản tự do · Thang điểm — `select`/`Combobox` nhiều, K7) và **Trạng thái**. **Không** bật sẵn điều kiện nào (khác nhóm câu hỏi, `CQ-AC-01.1`). Không cột Nguồn dữ liệu.
- Tìm theo Mã **hoặc Nội dung** (`CQ-AC-01.2`), khớp một phần, không phân biệt dấu.
- **Nhập** theo K11: cột tệp mẫu = *Mã câu hỏi, Nội dung, Loại, Hướng dẫn chấm, Đáp án 1…Đáp án 10, Đáp án đúng* (`CQ-AC-05.1`; đáp án đúng ghi số thứ tự, nhiều đáp án cách bằng `;`; ô Loại ghi bằng **nhãn tiếng Việt** — K11); **Xuất** theo bộ lọc, cùng cột (`CQ-AC-05.7`). Cột ngoại lệ so với K11 "chỉ ô vô hướng": đáp án 1…10 là cột phẳng vì nguồn nghiệp vụ khai vậy (`P6-Q06`) — *Cần chốt* 4.

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề · mô tả màn | Câu hỏi · Ngân hàng câu hỏi dùng để lập bộ câu hỏi kiểm soát. | `nongNghiep.questions.title` · `.description` |
| Nhãn ô tìm | Mã hoặc nội dung câu hỏi | `nongNghiep.questions.search` |
| Tiêu đề cột | Mã · Nội dung câu hỏi · Loại câu hỏi · Trạng thái | `nongNghiep.questions.col.code` · `.content` · `.type` · `.status` |
| Bốn loại | Chọn 1 đáp án · Chọn nhiều đáp án · Văn bản tự do · Thang điểm | `nongNghiep.questions.type.single` · `.multiple` · `.freeText` · `.scale` |
| Rỗng — chưa có · không ra | Chưa có câu hỏi nào. Hãy thêm câu hỏi đầu tiên hoặc nhập từ tệp. · Không có câu hỏi nào khớp. Hãy bỏ bớt từ khoá hoặc bộ lọc. | `nongNghiep.questions.empty.firstUse` · `.noResults` |
| Tiêu đề trang thêm · trang sửa · hộp xem | Thêm câu hỏi · Sửa câu hỏi · Câu hỏi | `nongNghiep.questions.form.titleCreate` · `.form.titleEdit` · `nongNghiep.questions.detail.title` |
| Tiêu đề phần thứ nhất của trang form (phần thứ hai dùng nhãn nhóm "Danh sách đáp án" ở dòng khối đáp án) | Thông tin chung | `nongNghiep.questions.form.section.general` |
| Tên truy cập và lời chú của nút quay lại chỉ-icon ở đầu trang form (câu chung của các trang form module) | Quay lại danh sách | `nongNghiep.chung.form.quayLai` |
| Nhãn ô | Mã câu hỏi · Loại câu hỏi · Nội dung câu hỏi · Hướng dẫn chấm điểm · Hoạt động | `nongNghiep.questions.form.field.code` · `.type` · `.content` · `.scoringGuide` · `.active` |
| Nhãn công tắc đáp án đúng · hướng dẫn | Cấu hình đáp án đúng cho câu hỏi · Bật nếu đây là câu hỏi có đáp án đúng hoặc sai. Câu không bật sẽ không được chấm điểm. | `nongNghiep.questions.form.hasCorrect` · `.hasCorrectHint` |
| Khối đáp án — nhãn nhóm · nhãn từng dòng · nhãn "đúng" · nút thêm · dòng trống | Danh sách đáp án · Đáp án {{n}} · Đáp án đúng · Thêm đáp án khác · Chưa có đáp án nào. | `nongNghiep.questions.form.options` · `.option` · `.optionCorrect` · `.addOption` · `.optionsEmpty` |
| Thang điểm — dòng giải thích | Loại câu hỏi Thang điểm được tính theo thang điểm từ 1 đến 10. | `nongNghiep.questions.form.scaleHint` |
| Văn bản tự do — dòng giải thích | Câu trả lời bằng chữ, không tính điểm. | `nongNghiep.questions.form.freeTextHint` |
| Nút xem trước · nút đóng xem trước · tiêu đề khối | Xem trước · Ẩn xem trước · Người đánh giá sẽ thấy câu hỏi như sau | `nongNghiep.questions.preview.open` · `.close` · `.title` |
| Xác nhận đổi loại — tiêu đề · mô tả · nút | Đổi loại câu hỏi? · Các đáp án đã nhập sẽ bị bỏ. · Đổi loại và bỏ đáp án | `nongNghiep.questions.changeType.title` · `.message` · `.confirm` |
| Câu khoá khi đã dùng — chữ phụ dưới ô Nội dung | Câu hỏi nằm trong bộ đã gắn kế hoạch đã chốt nên chỉ sửa được Hướng dẫn chấm điểm và Hoạt động. | `nongNghiep.questions.form.locked` |
| Lỗi đáp án — thiếu · thừa · trùng · đáp án đúng sai số | Cần ít nhất 2 đáp án. · Tối đa 10 đáp án. · Đáp án này trùng đáp án khác. · Câu "Chọn 1 đáp án" cần đúng một đáp án đúng. · Cần ít nhất một đáp án đúng. | `nongNghiep.questions.error.optionsMin` · `.optionsMax` · `.optionDuplicate` · `.correctOne` · `.correctMin` |
| Đang được dùng — dòng nơi dùng | {{count}} bộ câu hỏi: {{names}} | `nongNghiep.questions.inUse.sets` |
| Xoá — tiêu đề · mô tả | Xoá câu hỏi "{{code}}"? · Câu hỏi bị xoá khỏi ngân hàng. Không hoàn tác được. | `nongNghiep.questions.delete.title` · `.message` |
| Hộp nhập | Nhập câu hỏi từ tệp | `nongNghiep.questions.import.title` |
| Toast | Đã thêm câu hỏi "{{code}}". · Đã lưu thay đổi. · Đã xoá câu hỏi "{{code}}". | `nongNghiep.questions.toast.created` · `.updated` · `.deleted` |

### Trạng thái

- **mặc định · đang tải · lỗi:** như nhóm câu hỏi (K12).
- **rỗng — chưa có bản ghi:** `EmptyState` `first-use`, nút `primary` "Thêm mới" và, khi có quyền Nhập, nút `secondary` "Nhập từ tệp…" — chỉ nút có quyền. **rỗng — lọc/tìm không ra:** `no-results`, nút "Xoá tìm kiếm và bộ lọc", không mời thêm.
- **kiểm tra dữ liệu:** xem trang form ngay dưới.
- **không quyền:** như nhóm câu hỏi; nút Nhập chỉ khi có cả `import` và `create`; Xuất chỉ khi có `export`.

### Responsive

K13: Nhập, Xuất gộp vào menu `…` dưới 980px (mục "Nhập…"). Không cột ẩn; cột Nội dung cuộn ngang cùng cột khác.

### Icon

Như tệp 44 K1; thêm `upload`, `download` đã có. Không thêm icon.

### Ảnh màn hình

chưa có — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

4. **Cột đáp án phẳng ở tệp nhập** trái K11 ("bảng con không có cột") nhưng nguồn nghiệp vụ khai rõ (`CQ-AC-05.1`). Mặc định theo nghiệp vụ. *Ai trả lời:* người dùng.

---

## Trang thêm / sửa câu hỏi (`/nong-nghiep/questions/new`, `/nong-nghiep/questions/:id/edit`) và hộp xem

Thêm, Sửa là **trang riêng** theo K4 — `ObjectPage` `navigation="anchors"`, thanh chân `[coreObjectPageFooter]`; người dùng chốt 2026-12-03 vì form có hai phần: thông tin câu hỏi và khối đáp án nhiều dòng kèm xem trước (*Lịch sử quyết định*). Một trang cho cả hai tuyến; tuyến `new` cần quyền Thêm, `:id/edit` cần quyền Sửa — gõ thẳng địa chỉ thiếu quyền thì bị chặn như nút đã ẩn (`CH-BR-08`). **Xem vẫn là hộp** (K8, gạch *Hộp xem* dưới).

```text
- Khung ứng dụng
  - main — cuộn theo nội dung (K4)
    - PageHeader — đường dẫn "Kiểm soát nội bộ / Câu hỏi / <tiêu đề trang>" ("Câu hỏi" là liên kết về danh sách, giữ bộ lọc — K4); tiêu đề "Thêm câu hỏi" · "Sửa câu hỏi"
      - [corePageBack] — IconButton `ghost` cỡ `sm`, chỉ icon `nav-back`, là liên kết về danh sách, giữ truy vấn; `aria-label` và Tooltip "Quay lại danh sách" (cố ý — người dùng chốt 2026-12-04; luật nút quay lại ở [PageHeader.md](../Components/PageHeader.md))
    - Alert đầu trang — chỉ khi lỗi cả form (K4)
    - <form> bọc core-object-page navigation="anchors" — không header tóm tắt
      - section "Thông tin chung" — core-grid hai cột (một cột khi hẹp), khe --core-space-gap-lg
          - FormField "Mã câu hỏi" (≤ 50)    - FormField "Loại câu hỏi" — select[coreInput] 4 giá trị, mặc định "Chọn 1 đáp án"
          - FormField "Nội dung câu hỏi" — textarea[coreInput], span cả hàng, bắt buộc
          - FormField "Hướng dẫn chấm điểm" — textarea[coreInput], span cả hàng, bộ đếm n/1000
          - Checkbox "Hoạt động" (tick sẵn khi Thêm), span cả hàng — ô cuối của phần (K3)
      - section "Danh sách đáp án"
          - Checkbox "Cấu hình đáp án đúng cho câu hỏi" + hint — CHỈ khi loại là Chọn 1 / Chọn nhiều
          - khối đáp án — K5: <fieldset> + <ul>; mỗi dòng <li role="group" aria-label="Đáp án n">:
              FormField "Đáp án n" (grow) · điều khiển "Đáp án đúng" (chỉ khi bật cấu hình đáp án đúng) · IconButton `delete` "Xoá đáp án n"
              Button secondary `add` "Thêm đáp án khác" (aria-disabled + hint ở 10 dòng); dưới 2 dòng chữ phụ cảnh báo thiếu khi Lưu
            — CHỈ khi loại là Chọn 1 / Chọn nhiều; Văn bản tự do và Thang điểm KHÔNG có khối này, hiện một dòng giải thích thay
          - khối "Xem trước" — gập/mở, cuối phần, không phải Dialog (xem dưới)
      - [coreObjectPageFooter] — [Xem trước] (ghost, bật/tắt khối) · [Huỷ] (secondary) · [Lưu và tạo mới] (secondary; chỉ Thêm) · [Lưu] (primary, type="submit", ngoài cùng phải)
```

- **Mở trang:** focus vào ô nhập đầu tiên sửa được, một lần, khi form đã sẵn sàng (Sửa: sau khi bản ghi về) — ô Mã; câu đã khoá thì ô Hướng dẫn chấm điểm.
- **Lưu:** về danh sách, giữ trạng thái lưới trên URL, toast `success` (K4); focus vào nút Xem (`show`) của dòng vừa lưu; dòng không còn trên trang đang xem thì focus vùng cuộn của lưới. **[Lưu và tạo mới]** (chỉ Thêm): ở lại trang, làm trắng form, focus về ô Mã (K4).
- **Huỷ, rời trang:** [Huỷ] khi chưa đổi gì thì về danh sách ngay; đã đổi thì hộp xác nhận mức `ask` câu `chung.roiBieuMau.*` (`CH-TB-08`). Rời bằng đường dẫn, menu hay nút lùi của trình duyệt khi còn đổi: `unsavedChangesGuard` hỏi (K4). Huỷ về danh sách thì focus trả về nút đã mở trang — "Thêm mới" hay nút `edit` của dòng; nút không còn trên trang đang xem thì focus vùng cuộn của lưới (*Cần chốt* 8, đã chốt).

- **Điều khiển "Đáp án đúng" của dòng:** *Chọn 1 đáp án* → một **nhóm radio gốc cùng `name`** (đúng một dòng đúng, `CQ-AC-02.2`); *Chọn nhiều* → `Checkbox` mỗi dòng (≥ 1, `CQ-AC-02.4`). Khi tắt công tắc đáp án đúng, điều khiển biến mất và giá trị đúng bị bỏ (câu không chấm — `CQ-BR-03`). Tên truy cập mỗi điều khiển nêu số đáp án ("Đáp án 2 là đáp án đúng").
- **Đổi loại khi đã có đáp án:** sang *Văn bản tự do*/*Thang điểm* mở hộp xác nhận mức `warning` (C6 tệp 52; `CQ-AC-03.3`); huỷ thì loại giữ nguyên, focus về ô Loại. Chuyển *Chọn 1* ↔ *Chọn nhiều* không hỏi, nhưng nếu đang có hơn một đáp án đúng thì khi sang *Chọn 1* chỉ **giữ đáp án đúng đầu tiên** và đọc lên qua `aria-live`: `nongNghiep.questions.form.keptFirstCorrect` — Đã giữ đáp án đúng đầu tiên.
- **Thêm đáp án:** focus vào ô dòng mới; **xoá**: focus sang ô dòng kế (hay nút "Thêm đáp án khác"), đọc "Đã xoá đáp án {{n}}" (K5). Đạt 10 dòng: nút `aria-disabled` kèm hướng dẫn `nongNghiep.chung.dongLap.toiDa` ("Đã đủ số lượng tối đa."). Dưới 2 dòng: lỗi khi Lưu, không chặn trước (`CQ-AC-02.5`). Đáp án trùng chữ: lỗi gắn vào ô dòng sau (`CQ-AC-02.7`; so không phân biệt hoa thường — suy diễn, *Cần chốt* 5).
- **Xem trước** (`CQ-AC-02.9`): nút bật/tắt (`aria-expanded`, `aria-controls`) một **khối xem trước nằm trong chính trang**, cuối phần *Danh sách đáp án*, hiện câu như người đánh giá thấy: nội dung câu, rồi tuỳ loại — nhóm radio (Chọn 1), nhóm checkbox (Chọn nhiều), `textarea` (Văn bản tự do), nhóm radio 1–10 (Thang điểm); các điều khiển trong khối là **mẫu không lưu** (`disabled`-ẩn không dùng — để đọc được: dùng `aria-disabled` và `tabindex="-1"`). **Không mở Dialog** — khác nguồn (mở hộp riêng); giữ nguyên lựa chọn khối trong form từ khi form còn là hộp. Đáp án đúng **không** hiện ở khối xem trước (người đánh giá không thấy). Cập nhật theo dữ liệu đang nhập; mở xem trước không gửi gì.
- **Câu đã khoá** (`CQ-AC-04.2`, `CQ-BR-05`): ô Loại, Nội dung, Đáp án, công tắc đáp án đúng ở trạng thái chỉ đọc (`readonly` — chữ chọn được, không `disabled`) kèm hint `nongNghiep.questions.form.locked` **ở ô Nội dung** (chữ phụ dưới ô, không `Alert`); Hướng dẫn chấm và Hoạt động sửa được. Khối xem trước vẫn dùng được.
- **Hộp xem:** `Descriptions` `columns="2"` — Mã · Loại · Nội dung (`full`, `multiline`) · Hướng dẫn chấm (`full`) · Trạng thái; rồi khối **Đáp án** là `<table>` gốc cùng lớp `coreTable` có `<caption>` ẩn, cột Đáp án · Đúng ("Đúng" bằng chữ + icon `accept`, không chỉ màu) khi câu có cấu hình đáp án đúng; 0 dòng "Không có dữ liệu" (`chung.khongCoDuLieu`); rồi *Thông tin hệ thống* (K8). [Sửa…] đóng hộp xem rồi đi tới trang `/:id/edit` (K8).

### Mã lỗi → chỗ hiện

| Tình huống | Mã | Chỗ hiện | Cờ |
| --- | --- | --- | --- |
| Ô bắt buộc trống, quá độ dài | `CORE.VALIDATION.FAILED` + `fieldErrors` (`REQUIRED`, `MAX_LENGTH`) | Dưới ô; dòng đáp án gắn vào ô của dòng | Có — Thêm, Sửa |
| Đáp án sai luật: < 2, > 10, trùng, đáp án đúng sai số (`CQ-TB-01`) | `CORE.VALIDATION.FAILED` với `fieldErrors` mang `NONGNGHIEP.QUESTION.OPTIONS_MIN` · `.OPTIONS_MAX` · `.OPTION_DUPLICATE` · `.CORRECT_COUNT` (đề xuất) | Dưới khối đáp án (`Alert` `danger` trong khối) và dưới ô dòng | Có — Thêm, Sửa |
| Mã trùng | `NONGNGHIEP.QUESTION.CODE_DUPLICATE` | Dưới ô Mã | Có — Thêm, Sửa |
| Sửa trường đã khoá | `NONGNGHIEP.QUESTION.LOCKED` (đề xuất) | Hộp thông báo `warning`; trang form tải lại bản ghi | Có — Sửa |
| Xoá khi nằm trong bộ | `NONGNGHIEP.QUESTION.IN_USE` | Hộp thông báo `warning` (K9) | Có — Xoá |
| Nhập tệp: lỗi cả tệp · lỗi dòng | như K14 (do `ImportDialog`); dòng lỗi gồm "cần ≥ 2 đáp án", "loại không hợp lệ", "mã trùng" (`CQ-AC-05.4…05.6`) trong cột Lỗi của tệp dòng lỗi | Dưới ô Tệp · tệp dòng lỗi | Luồng nhập mang cờ |
| 403, 409, 429, không tìm thấy | như K14 | Đường chung | Không |

### Câu chữ, Trạng thái, Responsive, Icon, Ảnh màn hình (trang form, hộp xem)

- **Câu chữ:** bảng *Câu chữ* của màn danh sách ở trên bao cả trang form và hộp xem (khoá `nongNghiep.questions.form.*`, `.preview.*`, `.error.*`).
- **Trạng thái:** *mặc định* form trống (Thêm) hay đã điền (Sửa); *đang tải* (Sửa) — hai phần ở trạng thái bận, chỉ báo hiện sau khoảng trễ LW14 ([Skeleton.md](../Components/Skeleton.md) mục *Thời gian*), thanh chân chưa vẽ tới khi bản ghi về; *rỗng* khối đáp án 0 dòng hiện chữ phụ, không `EmptyState`; *lỗi* tải hỏng — `Alert` `danger` đầu trang kèm "Thử lại", bản ghi đã xoá hay ngoài phạm vi — như bản ghi không tồn tại (K4), `EmptyState` kèm nút về danh sách, lỗi máy chủ khi lưu gắn vào ô, `…LOCKED` theo bảng mã lỗi trên; *kiểm tra dữ liệu* lỗi dưới ô (icon cộng chữ), bấm [Lưu] không hợp lệ thì không gửi và focus vào ô lỗi đầu (K3, K4); *đang lưu* [Lưu] `loading`, [Huỷ] và [Lưu và tạo mới] `disabled`, bấm lặp chỉ gửi một lần; *không quyền* thiếu `update` thì không nút `edit`, không [Sửa…], tuyến `:id/edit` bị chặn — chỉ còn hộp xem.
- **Responsive:** dưới `$bp-md` lưới form một cột; ô của một dòng đáp án xếp thành một cột; thanh neo của `ObjectPage` cuộn ngang (K13); thanh chân không đủ chỗ thì xuống hai hàng, nút chính ở hàng dưới cùng. Không gì ẩn.
- **Icon:** `add`, `delete`, `accept`, `show` đã có ở [Icons.md](../Icons.md) §5.1.
- **Ảnh màn hình:** chưa có ảnh trang form câu hỏi — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt (trang form)

5. **Đáp án trùng:** so không phân biệt hoa thường và khoảng trắng hai đầu — suy diễn của spec; `CQ-AC-02.7` chỉ nói "cùng chữ". *Ai trả lời:* `ba-analyst`.
6. **Thang điểm 1–10 — đã chốt** (BA 2026-11-28, `DG-AC-02.5`: điểm câu = số chọn ÷ 10 × điểm tối đa; 0 hay 11 không nhận). *Ai trả lời:* đã trả lời.
7. **Điều khiển "đáp án đúng" của *Chọn 1*** là nhóm radio gốc rải theo dòng — `RadioGroup` hiện chưa lắp theo dòng lặp ([RadioGroup.md](../Components/RadioGroup.md)); `frontend-expert` báo nếu phải tách.
8. **Focus sau khi rời trang form về danh sách — đã chốt** (người dùng 2026-12-04): sau Lưu, focus vào nút Xem của dòng vừa lưu; sau Huỷ, focus về nút đã mở trang ("Thêm mới" hay nút `edit` của dòng); không còn dòng hay nút trên trang đang xem thì focus rơi về vùng cuộn của lưới (đã có mã). *Ai trả lời:* đã trả lời.

---

## Phân quyền theo nút — Nhóm câu hỏi, Câu hỏi

Thiếu quyền thì **không vẽ** phần tử (`CH-BR-08`). Hành động gọi đúng tên ở mục *Quyền* của từng tệp nghiệp vụ; khoá không chép sang đây ([`../../OWNERSHIP.md`](../../OWNERSHIP.md) §7).

| Phần tử | Nhóm câu hỏi | Câu hỏi |
| --- | --- | --- |
| Menu, vào màn | Xem | Xem |
| Nút `show`, hộp xem | Xem | Xem |
| "Thêm mới", [Lưu và tạo mới] | Thêm | Thêm |
| Nút `edit`, [Sửa…] ở hộp xem | Sửa | Sửa |
| Nút `delete` | Xoá | Xoá |
| Nhập (icon) | — (không có) | Nhập **và** Thêm |
| Xuất (icon) | — (không có) | Xuất |

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: màn Module do dự án sở hữu, không có seam `CORE_SCREEN_EXT`.

## Cần chốt chung của tệp

Các mục 1–8 ở trên.

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-12-03 | Thêm, Sửa câu hỏi là hộp `Dialog` cỡ `lg` (K3) → trang riêng `/nong-nghiep/questions/new`, `/nong-nghiep/questions/:id/edit` (K4, `ObjectPage` `navigation="anchors"`, thanh chân, `unsavedChangesGuard`); xem vẫn là hộp (K8) | Người dùng chốt: form nhiều phần — thông tin câu hỏi và khối đáp án nhiều dòng kèm xem trước |
| 2026-12-04 | Khoá tiêu đề hộp thêm · sửa · xem (nhóm câu hỏi) và trang thêm · trang sửa · hộp xem (câu hỏi) `.form.titleNew` · `.titleEdit` · `.titleView` → `.form.titleCreate` · `.form.titleEdit` · `.detail.title` (spec theo mã: `catalog-form.store.ts`, `catalog-list.page.html`, `question-form.store.ts`) | Người dùng chốt spec theo mã; khuôn danh mục dùng chung một bộ khoá cho mọi màn |
| 2026-12-04 | Cây thành phần trang form: không có nút quay lại → thêm nút quay lại chỉ-icon `[corePageBack]` trong `PageHeader`, khoá `nongNghiep.chung.form.quayLai` (spec theo mã: `question-form.page.html`) | Người dùng chốt: nút trong mã là cố ý, giữ |
| 2026-12-04 | Focus sau khi rời trang form: *Cần chốt* 8 mở → sau Lưu vào dòng vừa lưu trên danh sách; sau Huỷ về nút đã mở trang | Người dùng chốt |
| 2026-12-04 | Câu chữ của tệp: mang tiền tố chờ duyệt → đã duyệt, tiền tố đã gỡ, câu giữ nguyên | Người dùng duyệt toàn bộ |
| 2026-12-06 | Focus sau Lưu: "dòng vừa lưu" → nút Xem của dòng vừa lưu; thêm: không còn dòng hay nút trên trang đang xem thì focus vùng cuộn của lưới. Câu đã khoá: hint chung → hint ở ô Nội dung (`nongNghiep.questions.form.locked`) | Spec theo mã (`frontend-expert` báo 2026-12-04): `catalog-return-focus.ts`, `question-form.page.html` |
