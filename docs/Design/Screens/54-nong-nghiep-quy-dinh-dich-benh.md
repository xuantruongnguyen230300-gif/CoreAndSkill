---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green — Quy định xử lý dịch bệnh, dịch hại (danh sách, hộp form, hộp xem) — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28, Pha 2 của module `nong-nghiep`. Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; bảng dưới khai phần đã mở source ra so (2026-12-02), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). Quy định xử lý là **văn bản hướng dẫn** xử lý một loại dịch bệnh cho một loài, kèm tệp đính kèm bắt buộc; mùa vụ có thể chọn một quy định để tra cứu. Màn **theo khuôn danh mục** của [44-nong-nghiep-khuon-man-danh-muc.md](./44-nong-nghiep-khuon-man-danh-muc.md) (K1–K15, gọi tắt "K<n>") và [52-nong-nghiep-pha2-khung-menu-khuon-chung.md](./52-nong-nghiep-pha2-khung-menu-khuon-chung.md) (C1–C10): hộp thêm/sửa `lg`, hộp xem, xoá; **khác** khuôn ở chỗ không có Nguồn dữ liệu, không Nhập/Xuất/Thêm từ hệ thống, có quyền riêng **bật/tắt Hoạt động**.

| Có thật hôm nay (đối chiếu 2026-12-02) | Sẽ thành / chưa khớp |
| --- | --- |
| Hộp `lg`, không nguồn dữ liệu, không Xuất, đổi trạng thái bằng lệnh riêng theo quyền `update-status`: `src/FE/src/app/modules/nong-nghiep/disease-regulations/disease-regulations.screen.ts` — `dialogSize: 'lg'`; `src/FE/src/app/modules/nong-nghiep/disease-regulations/disease-regulations.screen.ts` — `hasSource: false`; `src/FE/src/app/modules/nong-nghiep/disease-regulations/disease-regulations.screen.ts` — `statusCommand: { permission: nongNghiepPermission('disease-regulations', 'update-status') }` | Câu chữ, bảng nhập tệp, responsive, accessibility, trạng thái từng ca: chưa đối chiếu từng câu |
| Ô *Hoạt động* chỉ ở hộp Thêm và chỉ khi có quyền; nơi dùng là mùa vụ: `src/FE/src/app/modules/nong-nghiep/disease-regulations/disease-regulations.screen.ts` — `...(canSetStatus ? [activeField] : [])`; `src/FE/src/app/modules/nong-nghiep/disease-regulations/disease-regulations.screen.ts` — `inUseSeasons: true` | — |
| Khối tệp đính kèm chưa có (spec tự ghi là thiết kế đích, card chưa có `attachments`): `src/FE/src/app/modules/nong-nghiep/disease-regulations/disease-regulations.screen.ts` — `🚧 Chưa khối` | Khớp với spec; vẫn là việc chờ hợp đồng tải tệp |
| **Lệch** — nhóm menu: `src/FE/src/app/modules/nong-nghiep/disease-regulations/disease-regulations.screen.ts` — `menuGroupKey: 'menu.nong-nghiep-technical'` | Cùng điểm với tệp 52: spec nói nhóm *Quy trình, quy định*, code khai *Kỹ thuật canh tác*. Chờ người dùng chọn bên |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp; bảng trên chỉ phủ phần đã mở.

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); mục menu *Quy định xử lý dịch bệnh, dịch hại* ở nhóm *Quy trình, quy định* (tệp 52)
> **Quyền:** mục *Quyền* của [`quy-dinh-dich-benh/business-rules.md`](../../../spec/nong-nghiep/quy-dinh-dich-benh/business-rules.md) (Xem kèm tải tệp, Thêm, Sửa nội dung, Cập nhật trạng thái, Xoá). Bảng *Phân quyền theo nút* cuối tệp

**Hợp đồng API:** card [`disease-regulations.md`](../../contracts/du-an/disease-regulations.md) (`Status: DRAFT`) — bậc nguồn cao hơn spec màn ([`../CLAUDE.md`](../CLAUDE.md) §5); tệp này theo card ở trường, bộ lọc, mã lỗi, **trạng thái đổi bằng lệnh riêng**, và ở chỗ card **chưa có tệp đính kèm** (🛑 lệch `QD-BR-01`): khối tệp dưới đây là **thiết kế đích**, chưa vẽ khi dựng cho tới khi card có `attachments`, và trong lúc đó **không bắt buộc** (mục *Hộp thêm / sửa quy định*).

**Nguồn nghiệp vụ:** QD-US-01…03, QD-BR-01…07, QD-TB-01, QD-TB-02. Giả định áp: `GĐ P2-Q25` (chỉ tra cứu, giới hạn tệp, xoá khi đang dùng, mặc định Hoạt động), `Q31` (trùng tên), `Q01` (nông hộ xem, README §7.3).

---

## Danh sách quy định (`/nong-nghiep/disease-regulations`)

### Sơ đồ bố cục

Khung K1 và C1. Riêng màn này:

```text
- PageHeader — tiêu đề "Quy định xử lý dịch bệnh, dịch hại" + mô tả một dòng
- khối danh sách = core-data-grid fill
  - Toolbar
    - nhóm trái: ô tìm — tên quy định (áp ngay khi gõ) · nút "Bộ lọc" + chip
        panel lọc: Loài cây trồng (Combobox) · Dịch bệnh, dịch hại (Combobox) · Tiêu chuẩn (Combobox) · Trạng thái (Hoạt động · Ngừng hoạt động)
    - nhóm phải: vạch ngăn không vẽ (không Nhập, Xuất, "…") · Button primary "Thêm mới" icon `add`
  - cột (tám + hành động): name "Tên quy định" (định danh, sắp xếp được, grow) · field "Lĩnh vực" · disease "Dịch bệnh, dịch hại" ("—" khi trống)
         · cropSpecies "Loài cây trồng" (sắp xếp được) · standard "Tiêu chuẩn" ("—" khi trống; sắp xếp được) · updatedAt "Cập nhật lần cuối" (coreDate { time: true }, sắp xếp được)
         · status "Trạng thái" (tag Hoạt động `success`, Ngừng hoạt động `none`; sắp xếp được) · hành động
         (cột *Dịch bệnh, dịch hại* cũng sắp xếp được — allowlist của card §1: tên, loài, dịch bệnh, tiêu chuẩn, cập nhật lần cuối, trạng thái)
  - hành động (ba nút): `show` · `edit` · `overflow` (Menu: "Ngừng hoạt động…" / "Kích hoạt lại" — hộp xác nhận `warning`, quyền Cập nhật trạng thái; "Xoá…" — hộp `danger`, quyền Xoá)
  - emptyTemplate — EmptyState cỡ md, hai ca (K12); ca *chưa có* chỉ nút "Thêm mới"
  - errorTemplate — EmptyState error cỡ md, nút "Thử lại"
```

Màn này giữ nút `show` mở **hộp xem** (K8) vì mô tả và tệp đính kèm không nằm trên lưới; cột *Tên quy định* là chữ thuần (cùng Ngoại lệ 1 của tệp 44, chỉ cho màn có hộp xem). Ba nút ở cột hành động nên màn gán lại `--core-data-grid-actions-width` theo K2. Không dải tổng, không `Alert`. Sắp xếp mặc định **Tên tăng dần** (mặc định của card §1, `sortBy=name`; *Cần chốt* 1); ô tìm nhận tối đa 100 ký tự. Các bộ lọc **giao** với nhau (card §1).

### Câu chữ

Danh từ `{{doiTuong}}` = *quy định xử lý*. Câu mẫu K15 áp, trừ các dòng ghi đè.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề màn, mục menu | Quy định xử lý dịch bệnh, dịch hại | `nongNghiep.diseaseRegulations.title` · `menu.nong-nghiep-disease-regulations` |
| Mô tả (ghi đè) | Văn bản hướng dẫn xử lý dịch bệnh, dịch hại theo loài để tra cứu khi làm mùa vụ. | `nongNghiep.diseaseRegulations.description` |
| Ô tìm (ghi đè) | Tìm theo tên quy định | `nongNghiep.diseaseRegulations.search.label` |
| Tiêu đề cột | Tên quy định · Lĩnh vực · Dịch bệnh, dịch hại · Loài cây trồng · Tiêu chuẩn · Cập nhật lần cuối | `nongNghiep.diseaseRegulations.column.name` · `.field` · `.disease` · `.cropSpecies` · `.standard` · `.updatedAt` |
| Nhãn trường lọc riêng | Loài cây trồng · Dịch bệnh, dịch hại · Tiêu chuẩn | `nongNghiep.diseaseRegulations.filter.cropSpecies` · `.disease` · `.standard` |
| Mục menu `…` của hàng | Ngừng hoạt động… · Kích hoạt lại · Xoá… | `nongNghiep.diseaseRegulations.row.deactivate` · `.activate` · `.delete` |
| Hộp xác nhận ngừng — tiêu đề · mô tả · nút | Ngừng hoạt động quy định {{name}}? · Quy định không còn hiện ở ô chọn của mùa vụ mới; mùa vụ đã chọn từ trước vẫn giữ. · Ngừng hoạt động | `nongNghiep.diseaseRegulations.deactivate.confirmTitle` · `.confirmMessage` · `.confirmAction` |
| Hộp kích hoạt lại — tiêu đề | Kích hoạt lại quy định {{name}}? | `nongNghiep.diseaseRegulations.activate.confirmTitle` |
| Toast ngừng · kích hoạt | Đã ngừng hoạt động quy định {{name}}. · Đã kích hoạt lại quy định {{name}}. | `nongNghiep.diseaseRegulations.toast.deactivated` · `.activated` |
| Hộp "đang được dùng" — dòng nơi dùng · dòng còn lại · gợi ý (ghi đè `nongNghiep.chung.inUse.hint`) | Mùa vụ {{name}} · Còn {{count}} mùa vụ khác. · Hãy chuyển quy định sang Ngừng hoạt động. | `nongNghiep.diseaseRegulations.inUse.bySeason` · `.inUse.byMore` · `.inUse.hint` |
| Rỗng — chưa có (mô tả ghi đè) | Chưa có quy định nào. Hãy thêm văn bản hướng dẫn xử lý dịch bệnh đầu tiên. | `nongNghiep.diseaseRegulations.empty.description` |

### Trạng thái

Như K12. Riêng màn này: ca *chưa có* chỉ có nút "Thêm mới" (không *Thêm từ hệ thống*, không nhập); **nơi dùng khi xoá** (`QD-AC-03.2`; card §6 `IN_USE` mang `SeasonNames` tối đa năm tên và `SeasonCount`): mỗi mùa vụ đang chọn quy định này một dòng, rồi "Còn n mùa vụ khác"; quy định đang được mùa vụ chọn **vẫn đổi được sang Ngừng hoạt động** (card §5). Mã lỗi theo C10 và card (`NONGNGHIEP.DISEASE_REGULATION.*`). Tài khoản liên kết nông hộ gọi lệnh ghi bị `NONGNGHIEP.SCOPE.LINKED_ACCOUNT_READ_ONLY` (403) — giao diện không vẽ nút nên chỉ xảy ra khi gọi thẳng.

### Responsive

Như K13. Tám cột nên từ 1440 trở xuống cuộn ngang trong vùng lưới; cột *Tên quy định* ghim trái, cột hành động ghim phải; không cột nào ẩn.

### Icon

Bảng [Icons.md](../Icons.md) §5: `add`, `search`, `filter`, `clear-filter`, `show`, `edit`, `delete`, `overflow`, `media-pause`, `media-play`, `document`, `attachment`. Menu: `document-text`, nhóm cha `folder`.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Sắp xếp mặc định** theo Tên tăng dần (mặc định của card; bản ghi không có mã). *Ai trả lời:* người dùng.
2. **Bật/tắt Hoạt động có quyền riêng** (nguồn: *Cập nhật trạng thái*; card §5 là lệnh `PUT …/status` riêng, `PUT` sửa **không nhận** `isActive`) nên đặt ở menu `…` của hàng; ô *Hoạt động* chỉ ở form **Thêm** và chỉ khi người dùng có quyền này (mục *Hộp thêm/sửa*). *Ai trả lời:* người dùng.

---

## Hộp thêm / sửa quy định

Nguồn nghiệp vụ: QD-US-01, QD-US-03, QD-AC-01.1…09, QD-AC-03.4, QD-AC-03.5. Tám ô và một khối tệp → **hộp** `lg` (K3, vì có khối tệp).

### Sơ đồ bố cục

```text
- Dialog lg — tiêu đề "Thêm quy định xử lý" · "Sửa quy định xử lý"; thân bọc <form>; core-grid hai cột (một cột khi hộp hẹp)
  - FormField required "Tên quy định" — coreInput (≤ 200, khởi điểm), span cả hàng
  - FormField required "Lĩnh vực" — select[coreInput], một mục "Trồng trọt" chọn sẵn (K7)
  - FormField required "Loài cây trồng" — Combobox (loài Hoạt động)
  - FormField "Dịch bệnh, dịch hại" — Combobox clearable (dịch bệnh Hoạt động)
  - FormField "Tiêu chuẩn" — Combobox clearable, hai mươi hai giá trị cố định (nguồn ở 49)
  - FormField required "Mô tả quy định" — textarea[coreInput] span cả hàng, counter n/1000 (QD-BR-04); không nhận chuỗi chỉ toàn khoảng trắng (card §3)
  - FormField required "Tệp đính kèm" — khối tệp K6 với hướng dẫn riêng; span cả hàng — 📐 THIẾT KẾ ĐÍCH: chưa vẽ và không bắt buộc cho tới khi card thêm `attachments` (mục dưới)
  - Checkbox "Hoạt động" — CHỈ ở hộp THÊM, tick sẵn (QD-AC-01.9); CHỈ vẽ khi người dùng có quyền Cập nhật trạng thái; hộp SỬA không có ô này (card §4: PUT không nhận trạng thái)
  - chân dồn phải: [Huỷ] (secondary) · [Lưu và tạo mới] (secondary; chỉ hộp Thêm; giữ Loài cây trồng và Lĩnh vực) · [Lưu] (primary)
```

- **Khối tệp** (📐 thiết kế đích; hợp đồng tệp chưa có nên giai đoạn đầu **không vẽ khối và không bắt buộc ≥ 1 tệp** — card, ghi chú đầu tệp) theo K6 (`<input type="file" multiple>` ẩn về hình + nút "Chọn tệp…", danh sách tệp kèm dung lượng, nút Gỡ): **định dạng `jpg`, `jpeg`, `png`, `docx`, `pdf`, tối đa 50 MB** (QD-BR-03; "mỗi tệp hay tổng" là `GĐ P2-Q25` — spec áp **mỗi tệp**). Tệp sai định dạng hay quá cỡ bị từ chối riêng tệp đó, lỗi dưới khối nêu tên tệp và lý do (`QD-AC-01.5`, `QD-TB-01`); tệp hợp lệ khác vẫn nhận. Chọn nhiều tệp cùng lúc được, gỡ từng tệp trước khi Lưu (`QD-AC-01.6`). **Bắt buộc ≥ 1 tệp**: thiếu thì lỗi dưới khối (`QD-AC-01.3`, `QD-TB-02`), kể cả khi sửa mà gỡ hết (`QD-AC-03.5`).
- **Đóng, đang lưu, lưu xong, lỗi máy chủ, focus** theo K3. Trùng tên (`GĐ P2-Q31`, `NAME_TAKEN`) gắn dưới ô Tên; loài hay dịch bệnh đã ngừng (`CROP_SPECIES_INACTIVE`, `DISEASE_INACTIVE`) gắn dưới ô tương ứng — chỉ bị từ chối khi **đổi sang** bản ngừng, giữ nguyên thì lưu được (card §4). Sửa gửi kèm `version`; lệch thì xung đột đồng thời (C9). Lưu xong, "Cập nhật lần cuối" của dòng đổi.
- **Sửa quy định đang được mùa vụ chọn:** cho sửa nội dung (`QD-AC-03.4`); mùa vụ chỉ tra cứu nên không ảnh hưởng.
- Việc tải tệp lên máy chủ khi nào do `backend-expert`, `architect` quyết (tệp 44, *Cần chốt chung* 7).

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề hộp thêm · sửa | Thêm quy định xử lý · Sửa quy định xử lý | `nongNghiep.diseaseRegulations.form.titleCreate` · `.titleEdit` |
| Nhãn ô (Tệp đính kèm là 📐 đích, chưa vẽ) | Tên quy định · Lĩnh vực · Loài cây trồng · Dịch bệnh, dịch hại · Tiêu chuẩn · Mô tả quy định · Tệp đính kèm · Hoạt động | `nongNghiep.diseaseRegulations.form.field.name` · `.field` · `.cropSpecies` · `.disease` · `.standard` · `.description` · `.attachments` · `.isActive` |
| Hướng dẫn khối tệp | Tệp JPG, PNG, DOCX hoặc PDF, mỗi tệp tối đa 50 MB. | `nongNghiep.diseaseRegulations.form.attachmentsHint` |
| Lỗi thiếu tệp | Vui lòng đính kèm ít nhất một tệp. | `nongNghiep.diseaseRegulations.validation.attachmentRequired` |
| Lỗi trùng tên | Đã có quy định tên {{name}} trong đơn vị. | `nongNghiep.diseaseRegulations.validation.nameDuplicate` |
| Lỗi tệp sai định dạng · quá cỡ | dùng `nongNghiep.chung.tep.loiDinhDang` · `.loiQuaCo` (K15) | — |
| Toast thêm · sửa · xoá | Đã thêm quy định {{name}}. · Đã lưu thay đổi của quy định {{name}}. · Đã xoá quy định {{name}}. | `nongNghiep.diseaseRegulations.toast.created` · `.updated` · `.deleted` |

### Trạng thái

Như K3 (hộp form). Riêng màn này: **đang lưu** — [Lưu] `loading`, khối tệp `readonly` tạm thời; **kiểm tra dữ liệu** — bốn ô `*` hiện có (Tên, Lĩnh vực, Loài, Mô tả; thêm khối tệp khi hợp đồng tệp có) lỗi dưới ô/khối, focus vào lỗi đầu; **lỗi** — `Alert` `danger` đầu thân khi lưu hỏng không gắn được vào ô; hộp không đổi cỡ khi có lỗi (mỗi ô giữ một dòng thông điệp).

### Responsive

Như K13: hộp `lg` hẹp hơn cỡ thì rộng bằng khung nhìn trừ hai lề `--core-layout-gutter-md`, lưới hai cột về một. Khối tệp xếp nút "Chọn tệp…" trên danh sách tệp ở mọi bề rộng.

### Icon

Bảng [Icons.md](../Icons.md) §5: `add`, `document`, `delete` (gỡ tệp), `attachment`, `upload`.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Giới hạn 50 MB là mỗi tệp hay tổng** (`GĐ P2-Q25`): spec áp mỗi tệp. *Ai trả lời:* `ba-analyst`.
2. **Tệp đính kèm chưa có ở hợp đồng** (card, 🛑 lệch `QD-BR-01`): giai đoạn đầu form **không có khối tệp** và hộp xem **không có mục tệp**; khi card thêm `attachments` thì vẽ khối như thiết kế đích (đa định dạng jpg, jpeg, png, docx, pdf — `docx` ngoài hai nhóm ảnh/pdf của K6 nên có hướng dẫn riêng) và đặt lại bắt buộc ≥ 1 tệp. *Ai trả lời:* `architect`, `backend-expert`.
3. **Ô *Dịch bệnh* có nên lọc theo loài đã chọn:** nghiệp vụ không nói; spec liệt kê mọi dịch bệnh Hoạt động. Dịch bệnh có "loài mắc bệnh" (Pha 1) nên lọc được nếu người dùng muốn. *Ai trả lời:* người dùng.
4. **Câu chữ:** đã duyệt (người dùng 2026-12-04).

---

## Hộp xem quy định

Mở từ nút `show` (K8). `Dialog` cỡ `lg`, thân `Descriptions columns="2"`: Tên quy định · Lĩnh vực · Loài cây trồng · Dịch bệnh, dịch hại · Tiêu chuẩn · Trạng thái (`core-tag`) · Mô tả quy định (`full`, `multiline`) · **Tệp đính kèm** (`full`; liên kết `<a target="_blank" rel="noopener">` với tên tệp và dung lượng, K6 — 📐 chỉ vẽ khi hợp đồng tệp có) · nhóm *Thông tin hệ thống* (Ngày tạo, Người tạo, Ngày sửa cuối, Người sửa cuối); không *Nguồn dữ liệu*. Chân [Đóng] rồi [Sửa…] (chỉ khi có quyền Sửa; đóng hộp xem rồi mở hộp Sửa). Trạng thái, accessibility, "bản ghi đã xoá thì không mở hộp" theo K8.

**Tài khoản Nông hộ** (`QD-AC-02.5`, `QD-BR-07`): thấy danh sách và hộp xem, **tải được tệp**; không có Thêm, Sửa, Cập nhật trạng thái, Xoá (không vẽ). Quy định là dữ liệu chung của đơn vị nên **không** có chip phạm vi nông hộ và không bị lọc theo hộ.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề hộp xem | Chi tiết quy định xử lý | `nongNghiep.diseaseRegulations.detail.title` |

Nhãn mục dùng lại `form.field.*`; nhóm *Thông tin hệ thống* dùng `nongNghiep.chung.heThong.*` (K15).

## Phân quyền theo nút — Quy định xử lý

| Phần tử | Hành động (mục *Quyền*) |
| --- | --- |
| Mục menu, tuyến danh sách, nút `show`, hộp xem, tải tệp | Xem (kèm tải tệp) |
| Nút "Thêm mới" (Toolbar, trạng thái rỗng), [Lưu và tạo mới] | Thêm |
| Nút `edit`, nút [Sửa…] ở hộp xem | Sửa nội dung |
| Mục "Ngừng hoạt động…" / "Kích hoạt lại" ở menu `…`, ô *Hoạt động* trong hộp Thêm | Cập nhật trạng thái |
| Mục "Xoá…" | Xoá |

Người chỉ có Xem thấy lưới và hộp xem, không nút nào khác (cột hành động chỉ còn `show`).

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: màn Module, không có seam `CORE_SCREEN_EXT`.
