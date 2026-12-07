---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green — Bộ câu hỏi — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28 cho Pha 6 của module `nong-nghiep`. Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; bảng dưới khai phần đã mở source ra so (2026-12-03), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). **Ngoài câu chữ (người dùng duyệt 2026-12-04), người dùng chưa duyệt gì trong tệp này**; lựa chọn là mặc định đơn giản nhất của `design-expert` theo lời giao "không dừng hỏi", chỗ cần nhìn lại ở *Cần chốt*. Chỉ dùng token ngữ nghĩa.

| Có thật hôm nay (đối chiếu 2026-12-03) | Sẽ thành / chưa khớp |
| --- | --- |
| Danh sách bộ câu hỏi dùng trang danh sách của khuôn danh mục; form Thêm, Sửa là trang riêng: `src/FE/src/app/modules/nong-nghiep/question-sets/question-sets.routes.ts` — `import('./pages/question-set-form/question-set-form.page')`; `src/FE/src/app/modules/nong-nghiep/question-sets/pages/question-set-form/question-set-form.page.html` — `<core-object-page navigation="anchors">` | Hộp xem, khối cấu trúc nhóm và câu, câu chữ: chưa đối chiếu từng câu |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp; bảng trên chỉ phủ phần đã mở.

**Bộ câu hỏi** là bảng đánh giá: cây **nhóm → câu hỏi** kèm loại kiểm soát, ngưỡng đạt (%) và cách tính điểm. Danh sách bám khuôn danh mục Pha 1 ([44](./44-nong-nghiep-khuon-man-danh-muc.md), K1–K15, gọi tắt "K<n>"); **form là trang riêng** (K4) với khối cấu trúc cây hai cấp cố định **dùng lại mẫu của trình dựng cấu trúc quy trình** ([53](./53-nong-nghiep-quy-trinh-san-xuat.md) mục *Trình dựng cấu trúc*: `<ol>` lồng nhau, nút thu/mở kiểu *disclosure*, nút lên/xuống, không kéo thả, không `role="tree"`). Nhóm và câu hỏi được **chọn** từ ngân hàng lập ở [74](./74-nong-nghiep-nhom-cau-hoi-cau-hoi.md). Menu: bảng *Khung menu Pha 6* ở tệp 74.

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); mục menu *Bộ câu hỏi* ở trạng thái đang chọn
> **Quyền:** mục *Quyền* của [`bo-cau-hoi`](../../../spec/nong-nghiep/bo-cau-hoi/business-rules.md) — `CH-BR-08`. Bảng *Phân quyền theo nút* cuối tệp

**Nguồn nghiệp vụ:** `BCH-US-01…05`, `BCH-BR-01…07`, `BCH-TB-01…02`; luật chung `CH-BR-01…12`, `CH-TB-01…17`; giả định `P6-Q01`, `P6-Q03…Q06`, `P1-Q09…10`. **Tên không gian dịch:** `nongNghiep.questionSets.*`; câu chung `nongNghiep.chung.*`.

---

## Danh sách bộ câu hỏi (`/nong-nghiep/question-sets`)

### Sơ đồ bố cục

Đúng K1; khác ở bộ lọc, cột và Toolbar:

```text
- core-data-grid fill
  - Toolbar attached
    - nhóm trái: ô tìm "Mã hoặc tên bộ câu hỏi" · nút "Bộ lọc" + chip — trường: Loại kiểm soát (chọn nhiều, bốn giá trị) · Trạng thái
    - nhóm phải: Xuất (chỉ icon `download`; chỉ khi có `export`) · vạch ngăn · Button primary "Thêm mới" icon `add` → đi tới /new   (KHÔNG Nhập)
  - cột: Mã (ghim trái, sắp xếp được) · Tên (grow, sắp xếp được) · Loại kiểm soát · Số câu hỏi (căn phải) · Ngày tạo (coreDate, sắp xếp được) · Trạng thái (core-tag) · hành động (show · edit · delete)
```

Sắp mặc định **Mã tăng dần**; không bật sẵn bộ lọc (`BCH-AC-01.1`). `edit` là liên kết tới trang `/:id/edit` (K4). `show` mở hộp xem (mục sau). Số câu hỏi do máy chủ tính (`BCH-BR-05`).

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề · mô tả màn | Bộ câu hỏi · Bộ câu hỏi gồm các nhóm và câu hỏi, dùng để lập kế hoạch kiểm soát nội bộ. | `nongNghiep.questionSets.title` · `.description` |
| Nhãn ô tìm | Mã hoặc tên bộ câu hỏi | `nongNghiep.questionSets.search` |
| Tiêu đề cột | Mã · Tên bộ câu hỏi · Loại kiểm soát · Số câu hỏi · Ngày tạo · Trạng thái | `nongNghiep.questionSets.col.code` · `.name` · `.controlType` · `.questionCount` · `.createdAt` · `.status` |
| Bốn loại kiểm soát | Khảo sát nông hộ · Kiểm tra, giám sát · Đánh giá rủi ro · Thanh tra nội bộ | `nongNghiep.questionSets.controlType.survey` · `.inspection` · `.riskAssessment` · `.audit` |
| Rỗng — chưa có · không ra | Chưa có bộ câu hỏi nào. Hãy lập bộ đầu tiên từ các nhóm và câu hỏi đã có. · Không có bộ câu hỏi nào khớp. Hãy bỏ bớt từ khoá hoặc bộ lọc. | `nongNghiep.questionSets.empty.firstUse` · `.noResults` |
| Xoá — tiêu đề · mô tả | Xoá bộ câu hỏi "{{name}}"? · Bộ bị xoá. Các nhóm và câu hỏi gốc vẫn còn trong ngân hàng. | `nongNghiep.questionSets.delete.title` · `.message` |
| Đang được dùng — dòng nơi dùng | {{count}} kế hoạch kiểm soát: {{names}} | `nongNghiep.questionSets.inUse.plans` |
| Toast thêm · sửa · xoá | Đã thêm bộ câu hỏi "{{name}}". · Đã lưu thay đổi. · Đã xoá bộ câu hỏi "{{name}}". | `nongNghiep.questionSets.toast.created` · `.updated` · `.deleted` |

### Trạng thái

- **mặc định · đang tải · lỗi:** K12.
- **rỗng — chưa có bản ghi:** `EmptyState` `first-use`, nút `primary` "Thêm mới" **chỉ khi có quyền Thêm**; **rỗng — lọc/tìm không ra:** `no-results`, nút "Xoá tìm kiếm và bộ lọc", không mời thêm.
- **kiểm tra dữ liệu:** không áp dụng ở danh sách (thuộc trang form).
- **không quyền:** không `read` → không thấy menu, địa chỉ bị chặn; thiếu thao tác nào thì nút đó không vẽ; chỉ `read` → chỉ `show` (K2).

### Responsive

K13: Xuất gộp vào menu `…` dưới 980px; "Thêm mới" chỉ còn icon dưới `$bp-md`. Không cột ẩn; cuộn ngang trong vùng lưới.

### Icon

`add`, `download`, `show`, `edit`, `delete` ([Icons.md](../Icons.md) §5.1).

### Ảnh màn hình

chưa có — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

Không còn riêng cho danh sách; xem mục cuối tệp.

---

## Hộp xem bộ câu hỏi

Mở từ `show` (K8): `Dialog` `lg`, thân `Descriptions` `columns="2"` — Mã · Tên · Loại kiểm soát · Ngưỡng đạt (`{{n}}%`) · Cách thức tính điểm (kèm trọng số: theo nhóm → hiện ở khối cấu trúc; theo mức độ → mức độ hiện ở từng dòng câu của khối cấu trúc) · Ghi chú (`full`, `multiline`) · Trạng thái; rồi khối **Danh sách câu hỏi** là `<ol>` lồng chỉ đọc (nhóm → câu: số `1`, `1.1`, mã, nội dung cắt kèm Tooltip, loại bằng `core-tag none`); 0 nhóm hiện "Không có dữ liệu"; rồi *Thông tin hệ thống* (K8). Chân [Đóng] · [Sửa…] (chỉ khi có quyền Sửa; **đi tới trang `/:id/edit`**, không form trong hộp). Focus lúc mở vào chính hộp; Esc, [Đóng] đóng, focus về nút `show` (K8).

---

## Form Thêm / Sửa bộ câu hỏi (`/nong-nghiep/question-sets/new`, `/:id/edit`)

Trang riêng K4: `ObjectPage` `navigation="anchors"` + thanh chân `[coreObjectPageFooter]`; không header tóm tắt; đóng khi còn thay đổi chưa lưu qua `unsavedChangesGuard` (`CH-TB-08`, `BCH-AC-02.13`).

### Sơ đồ bố cục

```text
- main — cuộn theo nội dung
  - PageHeader — đường dẫn "Bộ câu hỏi / Thêm mới" hay "Bộ câu hỏi / <Tên>"; tiêu đề "Thêm bộ câu hỏi" · "Sửa bộ câu hỏi"
  - Alert tone="warning" (chỉ khi bộ đã khoá — BCH-AC-04.2) — ngoài ObjectPage, trên nó
  - core-object-page navigation="anchors"
    - section "Thông tin chung" — core-grid hai cột (một cột khi hẹp)
      - core-inline: FormField "Mã bộ câu hỏi" (grow, ≤ 50, bắt buộc) + Button secondary "Đặt mã tự động" (căn đáy với ô, không phải nút lưu)
      - FormField "Tên bộ câu hỏi" (≤ 200, bắt buộc)
      - FormField "Loại kiểm soát" — select[coreInput] bốn giá trị, bắt buộc
      - FormField "Ngưỡng đạt (%)" — input[coreInput] inputmode="numeric", hậu tố "%", số nguyên 0–100, bắt buộc
      - FormField "Cách thức tính điểm" — select[coreInput] ba giá trị, bắt buộc; hint khi chưa chọn: "Công thức tính điểm sẽ hiển thị sau khi chọn."
      - khối công thức — span cả hàng; Alert tone="info" không nút, tiêu đề = tên cách tính, thân = công thức (chữ của nguồn); vùng aria-live="polite" đọc công thức mới khi đổi
      - FormField "Ghi chú" — textarea[coreInput], span cả hàng, bộ đếm n/1000
      - Checkbox "Hoạt động" (tick sẵn khi Thêm)
    - section "Danh sách câu hỏi" — trình dựng cấu trúc hai cấp (mục sau)
    - [coreObjectPageFooter] — [Huỷ] (secondary; = "Quay lại" của nguồn) · [Lưu bộ câu hỏi] (primary, ngoài cùng phải); KHÔNG [Lưu và tạo mới] (nguồn không có)
```

Số đo: khe giữa các khối là token của `ObjectPage`/`core-grid`; spec không thêm số đo.

#### Trình dựng cấu trúc hai cấp

```text
- section "Danh sách câu hỏi"
  - hàng điều khiển (core-inline, xuống dòng khi hẹp): chữ phụ role="status" "{{g}} nhóm · {{q}} câu hỏi" · Button secondary icon `add` "Thêm nhóm câu hỏi…" (ngoài cùng phải)
  - Alert tone="danger" (chỉ khi Lưu bị chặn bởi BCH-TB-01) — "Cấu trúc bộ câu hỏi chưa hợp lệ", danh sách chỗ sai; mỗi mục là liên kết đưa focus tới nhóm hay nút thiếu
  - <ol> nhóm — mỗi <li>:
      nút thu/mở (IconButton `navigation-down-arrow` / `navigation-right-arrow`, aria-expanded, aria-controls) · số "1" · tên nhóm (chữ) kèm mã (chữ phụ)
      · (chỉ "Trọng số theo nhóm") FormField "Trọng số (%)" số nguyên 0–100 · core-tag none "{{n}} câu"
      · IconButton `arrow-top` "Đưa lên" · `arrow-bottom` "Đưa xuống" · `delete` "Gỡ nhóm {{số}} khỏi bộ"
    - <ol> câu — mỗi <li>: số "1.1" · mã + nội dung (cắt "…" kèm Tooltip) · core-tag none loại câu · (câu không chấm điểm) core-tag none "Không chấm điểm"
        · (chỉ "Trọng số theo mức độ") FormField "Mức độ" select Chính yếu · Thứ yếu, mặc định "Thứ yếu" (BCH-AC-02.14, BCH-BR-08); đổi sang cách tính khác thì ô ẨN và giá trị được giữ, không dùng (BCH-AC-02.15)
        · IconButton `arrow-top` · `arrow-bottom` · `delete` "Gỡ câu {{số}} khỏi nhóm"
    - Button secondary icon `add` "Thêm câu hỏi…" — cuối danh sách câu của nhóm
  - 0 nhóm: chữ phụ "Hãy thêm nhóm câu hỏi đầu tiên. Sau khi có nhóm, bạn có thể thêm các câu hỏi bên trong nhóm đó." (lời mời của nguồn), không EmptyState
```

- **Hai cấp cố định** (nhóm → câu), không `Segmented` đổi cấp. Số thứ tự là chữ do màn tính, đánh lại sau mỗi lần thêm, gỡ, đổi chỗ, nằm trong tên truy cập ("Câu 1.2: {{nội dung}}").
- **Thêm nhóm** (`BCH-AC-02.2`): mở **hộp chọn nhóm**; **Thêm câu**: mở **hộp chọn câu** của nhóm đó (mục dưới). Nhóm, câu mới **mở sẵn**; chọn nhiều thì đọc lên "Đã thêm {{n}} nhóm" qua `aria-live="polite"`; focus vào nhóm/câu đầu vừa thêm.
- **Đổi thứ tự** (`BCH-AC-02.3`): hai nút `arrow-top`, `arrow-bottom` đổi chỗ với phần tử **cùng cha** liền kề; nút đầu/cuối `aria-disabled`; focus ở lại nút bấm; đọc "Đã đưa {{tên}} lên vị trí {{n}}". **Không kéo thả** ở bản đầu (nguồn có "kéo hoặc nút lên/xuống"; kéo thả của CDK không có phím — như tệp 53, *Cần chốt* 2).
- **Gỡ** (`BCH-AC-02.4`): nhóm rỗng hay câu gỡ ngay; nhóm đang có câu mở hộp xác nhận mức `danger` (C6, tệp 52): "Gỡ nhóm {{số}} khỏi bộ?" — "{{n}} câu hỏi trong nhóm cũng bị gỡ khỏi bộ. Nhóm và câu hỏi gốc vẫn còn trong ngân hàng." Gỡ xong focus vào phần tử kế (không còn thì nút "Thêm …"), đọc "Đã gỡ {{loại}} {{số}}". Phần tử gỡ **không bị xoá khỏi ngân hàng**.
- **Thu/mở:** nhánh thu gọn không có trong DOM (ngân sách ADR-0146); mở `:id/edit` thì chỉ nhóm đầu mở. Nhóm thu gọn vẫn hiện tag "n câu".
- **Giới hạn kích thước cây** không ghi ở nghiệp vụ; khởi điểm không đặt (*Cần chốt* 3).
- **Cây đã khoá** (bộ gắn kế hoạch đã chốt, `BCH-AC-04.2`): không vẽ nút thêm, gỡ, lên/xuống, ô trọng số, ô mức độ; hàng chỉ đọc; `Alert` `warning` đầu trang.

#### Hộp chọn nhóm / chọn câu

`Dialog` `lg`, theo cách K10 (`ValueHelp multiple searchMode="local"`, ô tìm theo mọi cột, ô đánh dấu từng hàng, dòng "Đã chọn n", "Bỏ chọn tất cả"):

- **Chọn nhóm** (tiêu đề "Chọn nhóm câu hỏi từ danh mục"): cột Mã · Tên · Mô tả; **chỉ nhóm *Hoạt động* và chưa có trong bộ** (lọc ở nguồn — `ValueHelp` không có mục xám; `BCH-AC-02.5`, `BCH-AC-02.7`); chân [Huỷ] · [Thêm vào bộ câu hỏi] (primary, vô hiệu khi chọn 0, `aria-describedby` trỏ dòng "Đã chọn 0").
- **Chọn câu:** cột Mã · Nội dung · Loại; **chỉ câu *Hoạt động* và chưa có ở nhóm nào của bộ** (`BCH-AC-02.6`); cùng chân.
- [Thêm …] **đưa lựa chọn vào form của màn**, không gọi máy chủ; lưu cùng [Lưu bộ câu hỏi]. Thứ tự thêm = thứ tự đã chọn (`BCH-AC-02.2`) — `ValueHelp` có giữ thứ tự chọn hay không chưa rõ (*Cần chốt* 4).
- Không còn gì để chọn: `EmptyState` cỡ gọn "Đã dùng hết nhóm câu hỏi hiện có." / "Đã dùng hết câu hỏi hiện có." (không nút). Ngân hàng chưa có nhóm nào: "Chưa có nhóm câu hỏi nào. Hãy lập nhóm ở menu Nhóm câu hỏi." kèm liên kết về `/nong-nghiep/question-groups` (chỉ khi có quyền Xem nhóm).

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề trang thêm · sửa | Thêm bộ câu hỏi · Sửa bộ câu hỏi | `nongNghiep.questionSets.form.titleNew` · `.titleEdit` |
| Nhãn ô | Mã bộ câu hỏi · Tên bộ câu hỏi · Loại kiểm soát · Ngưỡng đạt (%) · Cách thức tính điểm · Ghi chú · Hoạt động | `nongNghiep.questionSets.form.field.code` · `.name` · `.controlType` · `.passThreshold` · `.scoringMethod` · `.note` · `.active` |
| Tên khối | Thông tin chung · Danh sách câu hỏi | `nongNghiep.questionSets.form.section.general` · `.structure` |
| Nút đặt mã tự động | Đặt mã tự động | `nongNghiep.questionSets.form.autoCode` |
| Ba cách tính điểm | Không áp dụng trọng số · Trọng số theo nhóm · Trọng số theo mức độ | `nongNghiep.questionSets.scoring.none` · `.byGroup` · `.byLevel` |
| Hướng dẫn khi chưa chọn cách tính | Công thức tính điểm sẽ hiển thị sau khi chọn cách thức tính điểm. | `nongNghiep.questionSets.scoring.hint` |
| Công thức — không trọng số | Tỷ lệ đạt tổng = (Tổng câu đạt) / (Tổng câu − Không áp dụng) × 100%. Khuyến cáo dùng cho đánh giá nhanh. | `nongNghiep.questionSets.scoring.formula.none` |
| Công thức — theo nhóm | Tỷ lệ đạt tổng = Tổng (Tỷ lệ đạt của nhóm × Trọng số nhóm). Nếu một nhóm toàn bộ là Không áp dụng, trọng số nhóm đó được chia đều cho các nhóm còn lại. | `nongNghiep.questionSets.scoring.formula.byGroup` |
| Công thức — theo mức độ | Tỷ lệ đạt = Σ(điểm câu × trọng số mức) ÷ Σ(điểm tối đa × trọng số mức) × 100%. Trọng số mức cố định: Chính yếu 2, Thứ yếu 1. | `nongNghiep.questionSets.scoring.formula.byLevel` |
| Nhãn trọng số nhóm · dòng tổng | Trọng số (%) · Tổng trọng số: {{total}}% (cần đúng 100%) | `nongNghiep.questionSets.form.groupWeight` · `.groupWeightTotal` |
| Nhãn mức độ của câu · hai giá trị | Mức độ · Chính yếu · Thứ yếu | `nongNghiep.questionSets.form.level` · `.levelMajorValue` · `.levelMinorValue` |
| Đếm cấu trúc | {{groups}} nhóm · {{questions}} câu hỏi | `nongNghiep.questionSets.form.count` |
| Lời mời khi chưa có nhóm | Hãy thêm nhóm câu hỏi đầu tiên. Sau khi có nhóm, bạn có thể thêm các câu hỏi bên trong nhóm đó. | `nongNghiep.questionSets.form.structureEmpty` |
| Nút thêm nhóm · thêm câu | Thêm nhóm câu hỏi… · Thêm câu hỏi… | `nongNghiep.questionSets.form.addGroup` · `.addQuestion` |
| Tên truy cập nút nhóm · câu | Nhóm {{n}}: {{name}} · Câu {{n}}: {{content}} · Đưa lên · Đưa xuống · Gỡ nhóm {{n}} khỏi bộ · Gỡ câu {{n}} khỏi nhóm | `nongNghiep.questionSets.form.groupLabel` · `.questionLabel` · `.moveUp` · `.moveDown` · `.removeGroup` · `.removeQuestion` |
| Tag câu không chấm | Không chấm điểm | `nongNghiep.questionSets.form.notScored` |
| Câu đọc lên: thêm · đổi chỗ · gỡ | Đã thêm {{count}} {{loai}}. · Đã đưa {{name}} lên vị trí {{n}}. · Đã gỡ {{loai}} {{n}}. | `nongNghiep.questionSets.form.announceAdded` · `.announceMoved` · `.announceRemoved` |
| Xác nhận gỡ nhóm — tiêu đề · mô tả · nút | Gỡ nhóm {{n}} khỏi bộ? · {{count}} câu hỏi trong nhóm cũng bị gỡ khỏi bộ. Nhóm và câu hỏi gốc vẫn còn trong ngân hàng. · Gỡ nhóm | `nongNghiep.questionSets.removeGroup.title` · `.message` · `.confirm` |
| Hộp chọn nhóm — tiêu đề · nút · dòng đếm | Chọn nhóm câu hỏi từ danh mục · Thêm vào bộ câu hỏi · Đã chọn {{count}} | `nongNghiep.questionSets.pickGroup.title` · `.confirm` · `.selected` |
| Hộp chọn câu — tiêu đề · nút | Chọn câu hỏi từ danh mục · Thêm vào nhóm | `nongNghiep.questionSets.pickQuestion.title` · `.confirm` |
| Hộp chọn rỗng | Đã dùng hết nhóm câu hỏi hiện có. · Đã dùng hết câu hỏi hiện có. · Chưa có nhóm câu hỏi nào. Hãy lập nhóm ở menu Nhóm câu hỏi. | `nongNghiep.questionSets.pickGroup.exhausted` · `.pickQuestion.exhausted` · `.pickGroup.none` |
| Bộ đã khoá | Bộ câu hỏi đang dùng trong kế hoạch đã chốt nên chỉ sửa được Tên, Ghi chú và Hoạt động. | `nongNghiep.questionSets.form.locked` |
| Lỗi cấu trúc — tiêu đề · không nhóm · nhóm trống · không câu chấm được · tổng trọng số | Cấu trúc bộ câu hỏi chưa hợp lệ · Bộ cần ít nhất một nhóm. · Nhóm {{n}} chưa có câu hỏi. · Bộ cần ít nhất một câu hỏi chấm được điểm. · Tổng trọng số phải bằng 100%. | `nongNghiep.questionSets.error.title` · `.noGroup` · `.emptyGroup` · `.noScorable` · `.weightSum` |
| Lỗi ngưỡng đạt | Ngưỡng đạt phải là số nguyên từ 0 đến 100. | `nongNghiep.questionSets.error.threshold` |
| Nút chân trang · nút huỷ | Lưu bộ câu hỏi · Huỷ | `nongNghiep.questionSets.form.save` · `chung.huy` |

### Trạng thái

- **mặc định:** Thêm — form trống, `Hoạt động` tick sẵn, cây trống kèm lời mời; Sửa — điền sẵn, chỉ nhóm đầu mở.
- **đang tải:** trang Sửa lần đầu — `ObjectPage` hiện khung chờ cùng chiều cao, `aria-busy`, không nút Lưu cho tới khi có dữ liệu; Thêm không tải gì (danh sách chọn tải khi mở hộp chọn: `ValueHelp` ở trạng thái chờ).
- **rỗng:** cây 0 nhóm là chữ mời ở trên, không `EmptyState`; **không có ca "tìm không ra"** ở form. Hộp chọn rỗng ở trên.
- **lỗi:** tải bản ghi hỏng → `EmptyState` `error` kèm "Thử lại"; bản ghi không còn/ngoài phạm vi (`CH-TB-11`) → `EmptyState` `error` "Bản ghi không còn tồn tại" + nút về danh sách (K12). Lỗi lưu: gắn vào ô hay vào khối cấu trúc; 409 → `Alert` `warning` đầu trang (K4). Hộp chọn tải hỏng: `EmptyState` `error` nhỏ + "Thử lại" trong hộp.
- **kiểm tra dữ liệu:** lỗi dưới từng ô (icon cộng chữ) khi rời ô đã chạm và khi bấm [Lưu bộ câu hỏi]; bấm không hợp lệ thì không gửi, focus vào ô lỗi đầu (hay `Alert` cấu trúc nếu lỗi cấu trúc). Kiểm sớm ở FE: ô bắt buộc trống (`CH-TB-04`, `BCH-AC-02.9`), ngưỡng 0–100 (`BCH-AC-02.10`), tổng trọng số 100 (`BCH-AC-03.7`), mỗi nhóm ≥ 1 câu và bộ ≥ 1 nhóm (`BCH-AC-02.8`); **máy chủ vẫn là nơi quyết**, kể cả "≥ 1 câu chấm được" (`BCH-AC-03.10`) — FE đếm theo cờ chấm điểm của câu nhưng không chặn thay máy chủ.
- **không quyền:** thiếu `read` → bị chặn; thiếu `create`/`update` → không vào được `/new`, `/:id/edit` (đường chung 403); chỉ `read` thì dùng hộp xem.
- **bộ đã khoá:** mục *Cây đã khoá* ở trên.

### Responsive

K13. Dưới `$bp-md`: lưới "Thông tin chung" một cột; hàng "Mã + Đặt mã tự động" xuống hai dòng; dòng nhóm/câu của cây xuống dòng — nút thu/mở, số, tên ở hàng trên, tag, ô trọng số/mức độ và nhóm nút lên/xuống/gỡ ở hàng dưới; thanh neo của `ObjectPage` cuộn ngang; thanh chân giữ hai nút. **Không gì ẩn:** nội dung câu cắt "…" ở dòng hẹp vẫn đọc đủ ở Tooltip (rê chuột hay focus) và ở hộp xem.

### Icon

`add`, `delete`, `edit`, `show`, `download`, `arrow-top`, `arrow-bottom`, `navigation-down-arrow`, `navigation-right-arrow` — đã có ở [Icons.md](../Icons.md) §5.1. Không thêm icon.

### Ảnh màn hình

chưa có — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Mức độ của câu hỏi — đã chốt** (BA 2026-11-28, `BCH-AC-02.14…02.15`, `BCH-BR-08`): ô "Mức độ" ở **dòng câu trong bộ**, mặc định Thứ yếu, chỉ hiện khi cách tính là "Trọng số theo mức độ"; trọng số mức cố định 2 và 1, **hai ô % của nguồn bỏ**. *Ai trả lời:* đã trả lời.
2. **Câu *Thang điểm* có chấm — đã chốt** (BA 2026-11-28, thang 1–10, điểm câu = số chọn ÷ 10 × điểm tối đa, `DG-AC-02.5`); tag "Không chấm điểm" chỉ cho *Văn bản tự do* và câu tắt đáp án đúng. *Ai trả lời:* đã trả lời.
3. **Giới hạn kích thước cây** (số nhóm, số câu trong một bộ): nghiệp vụ chưa nêu; ngân sách DOM ADR-0146 đáng lo nếu hàng trăm câu. *Ai trả lời:* `ba-analyst`, `architect`.
4. **Thứ tự thêm theo thứ tự chọn:** `ValueHelp` chưa nói có giữ thứ tự chọn không ([ValueHelp.md](../Components/ValueHelp.md)); nếu không, thứ tự thêm theo thứ tự danh mục. *Ai trả lời:* `frontend-expert` báo khi dựng.
5. **Nút "Đặt mã tự động"** (`BCH-AC-02.11`): quy ước sinh mã chưa biết (`P1-Q09`); màn gọi máy chủ xin một mã chưa dùng, điền vào ô, người dùng sửa được; lỗi không lấy được thì toast `warning` của interceptor. *Ai trả lời:* `backend-expert`.
6. **Trình dựng cấu trúc là khối ghép của màn**, dùng lại mẫu tệp 53 — tệp 52 *Cần chốt chung* 3(b) đã đề xuất nâng thành `StructureBuilder` dùng chung vì bộ câu hỏi và quy trình cùng cần; spec **chưa** thêm component. *Ai trả lời:* người dùng.
7. **Câu chữ:** đã duyệt (người dùng 2026-12-04).

### Mã lỗi → chỗ hiện

Theo K14 và tệp 52 C10; `<TÀI_NGUYÊN>` = `QUESTION_SET`; card hợp đồng **chưa có** — mã là đề xuất cho `backend-expert`.

| Tình huống | Mã | Chỗ hiện | Cờ |
| --- | --- | --- | --- |
| Ô bắt buộc trống, ngưỡng ngoài 0–100 (`BCH-TB-02`), quá độ dài | `CORE.VALIDATION.FAILED` + `fieldErrors` | Dưới ô | Có — Thêm, Sửa |
| Cấu trúc sai (`BCH-TB-01`): không nhóm, nhóm trống, trùng nhóm/câu, không câu chấm được, tổng trọng số ≠ 100 | `CORE.VALIDATION.FAILED` với `fieldErrors` mang `NONGNGHIEP.QUESTION_SET.NO_GROUP` · `.EMPTY_GROUP` · `.DUPLICATE_GROUP` · `.DUPLICATE_QUESTION` · `.NO_SCORABLE_QUESTION` · `.WEIGHT_SUM` (đề xuất; trả mọi chỗ sai một lượt, khoá có chỉ số) | `Alert` `danger` đầu khối cấu trúc (liên kết tới nút) và lỗi dưới nhóm/câu | Có — Thêm, Sửa |
| Nhóm hay câu đã *Ngừng hoạt động* hay đã xoá lúc lưu | `NONGNGHIEP.QUESTION_SET.INACTIVE_REFERENCE` (đề xuất; kèm mã nhóm/câu) | `Alert` `danger` đầu khối cấu trúc | Có — Thêm, Sửa |
| Mã trùng (`CH-TB-12`) | `NONGNGHIEP.QUESTION_SET.CODE_DUPLICATE` | Dưới ô Mã | Có — Thêm, Sửa |
| Sửa trường đã khoá (`BCH-AC-04.2`) | `NONGNGHIEP.QUESTION_SET.LOCKED` (đề xuất) | Hộp thông báo `warning`, màn tải lại bản ghi | Có — Sửa |
| Xoá khi gắn kế hoạch (`CH-TB-06`) | `NONGNGHIEP.QUESTION_SET.IN_USE` (kèm số kế hoạch, tối đa 5 tên) | Hộp thông báo `warning` (K9) | Có — Xoá |
| Mở bản ghi đã xoá | `NONGNGHIEP.QUESTION_SET.NOT_FOUND` | K12 | Không |
| Xin mã tự động hỏng | `CORE.*` chung | Toast `warning` | Không |
| 403, 409, 429 | như K14 | Đường chung; 409 thêm `Alert` `warning` đầu trang (K4) | Không |

---

## Phân quyền theo nút — Bộ câu hỏi

Thiếu quyền thì **không vẽ** (`CH-BR-08`); tên hành động ở mục *Quyền* của `bo-cau-hoi`, không chép khoá ([`../../OWNERSHIP.md`](../../OWNERSHIP.md) §7).

| Phần tử | Cần |
| --- | --- |
| Menu, danh sách, `show` | Xem |
| "Thêm mới", vào `/new`, [Lưu bộ câu hỏi] ở trang Thêm | Thêm |
| `edit`, [Sửa…] ở hộp xem, vào `/:id/edit`, [Lưu bộ câu hỏi] ở trang Sửa | Sửa |
| `delete` | Xoá |
| Xuất (icon) | Xuất |
| Hộp chọn nhóm, chọn câu | Cùng quyền Thêm hay Sửa của form; đọc danh sách nhóm/câu cần quyền Xem của `question-groups`, `questions` — thiếu thì nút "Thêm nhóm câu hỏi…", "Thêm câu hỏi…" không vẽ (*Cần chốt* 8) |

8. **Quyền đọc ngân hàng khi lập bộ:** người có quyền Thêm bộ nhưng không có Xem nhóm/câu — nghiệp vụ chưa nói. Mặc định: ẩn hai nút, cây chỉ còn đọc. *Ai trả lời:* `ba-analyst`.

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: màn Module do dự án sở hữu, không có seam `CORE_SCREEN_EXT`.
