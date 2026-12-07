---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green — Thông báo hệ thống và Lịch sử thông báo — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28 cho Pha 6 của module `nong-nghiep`. Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; bảng dưới khai phần đã mở source ra so (2026-12-03), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). **Ngoài câu chữ (người dùng duyệt 2026-12-04), người dùng chưa duyệt gì trong tệp này**; lựa chọn là mặc định đơn giản nhất của `design-expert` theo lời giao "không dừng hỏi". Phạm vi theo [ADR-0181](../../adr/0181-nhanh-du-an-thong-bao-he-thong-gui-ngay-qua-inotificationpublisher-cung-giao-dich-khong-outbox-hen-gio-de-sau-khu-thong-bao-fe-a16-dung-o-core.md): **gửi ngay**, không hẹn giờ, không định kỳ; nội dung **chữ thuần ≤ 1.000 ký tự**; **không đính kèm**; **không chọn kênh** (chỉ trong ứng dụng). Chỉ dùng token ngữ nghĩa.

| Có thật hôm nay (đối chiếu 2026-12-03) | Sẽ thành / chưa khớp |
| --- | --- |
| Thông báo hệ thống: một tuyến danh sách, hộp soạn và hộp xem: `src/FE/src/app/modules/nong-nghiep/system-notices/system-notices.routes.ts` — `import('./pages/system-notice-list/system-notice-list.page')`; `src/FE/src/app/modules/nong-nghiep/system-notices/components/system-notice-form-dialog/system-notice-form-dialog.component.ts` — `selector: 'app-system-notice-form-dialog'`; `src/FE/src/app/modules/nong-nghiep/system-notices/components/system-notice-detail-dialog/system-notice-detail-dialog.component.ts` — `selector: 'app-system-notice-detail-dialog'` | Ô hộp soạn, gửi, cột, câu chữ: chưa đối chiếu từng câu |
| Lịch sử thông báo: `src/FE/src/app/modules/nong-nghiep/notice-history/notice-history.routes.ts` — `import('./pages/notice-history-list/notice-history-list.page')` | Cột, bộ lọc: chưa đối chiếu từng câu |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp; bảng trên chỉ phủ phần đã mở.

Hai màn của người quản trị đơn vị: soạn và gửi thông báo; xem lại các lần gửi. Người nhận đọc thông báo ở **khu thông báo của Core** ([78-nong-nghiep-khu-thong-bao-trong-ung-dung.md](./78-nong-nghiep-khu-thong-bao-trong-ung-dung.md)). Danh sách bám khuôn danh mục Pha 1 ([44](./44-nong-nghiep-khuon-man-danh-muc.md), "K<n>") và Pha 2 ([52](./52-nong-nghiep-pha2-khung-menu-khuon-chung.md), "C<n>"). Menu: bảng *Khung menu Pha 6* ở [74](./74-nong-nghiep-nhom-cau-hoi-cau-hoi.md).

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); mục menu của màn ở trạng thái đang chọn
> **Quyền:** mục *Quyền* của [`thong-bao-he-thong`](../../../spec/nong-nghiep/thong-bao-he-thong/business-rules.md) và [`lich-su-thong-bao`](../../../spec/nong-nghiep/lich-su-thong-bao/business-rules.md) — `CH-BR-08`. Bảng *Phân quyền theo nút* cuối tệp

**Nguồn nghiệp vụ:** `THT-US-01…04`, `THT-BR-01…09`, `THT-TB-01…03`; `LSTB-US-01…02`, `LSTB-BR-01…04`; ADR-0181; luật chung `CH-BR-01…12`; giả định `P6-Q12`, `P6-Q13`, `P6-Q16`, `P6-Q17`. **Tên không gian dịch:** `nongNghiep.systemNotices.*`, `nongNghiep.noticeHistory.*`; câu chung `nongNghiep.chung.*`.

---

## Danh sách thông báo hệ thống (`/nong-nghiep/system-notices`)

### Sơ đồ bố cục

Đúng K1; khác ở Toolbar, cột, hành động:

```text
- PageHeader — tiêu đề "Thông báo hệ thống" + mô tả một dòng; KHÔNG đường dẫn, KHÔNG nút
- core-data-grid fill
  - Toolbar attached
    - nhóm trái: ô tìm "Mã hoặc tiêu đề thông báo" · nút "Bộ lọc" + chip
        panel lọc: Trạng thái gửi (Nháp · Đã gửi) · Hoạt động (Hoạt động · Ngừng hoạt động)   — chip "Hoạt động: Hoạt động" BẬT SẴN, gỡ được (THT-AC-04.1)
    - nhóm phải: vạch ngăn · Button primary "Thêm mới" icon `add`   (KHÔNG Nhập, KHÔNG Xuất, KHÔNG "Thêm từ hệ thống…", KHÔNG lọc Kênh — chỉ một kênh)
  - cột: Mã (ghim trái, sắp xếp được) · Tiêu đề (grow, sắp xếp được, cắt "…" kèm Tooltip) · Người nhận (chữ thuần, mục dưới) · Trạng thái (core-tag; thêm core-tag none "Ngừng hoạt động" nếu đã tắt) · Ngày gửi (coreDate { time: true }, sắp xếp được; "—" ở bản nháp) · hành động
  - hành động theo trạng thái (tối đa hai icon + `overflow`; mục không áp dụng thì KHÔNG vẽ — C1): `show` · `edit` (nháp, hay đã gửi để đổi Hoạt động) · `overflow`: "Gửi…" (nháp, có quyền Gửi) · "Xoá…" (nháp, có quyền Xoá)
  - emptyTemplate (hai ca) · errorTemplate "Thử lại" · Pagination do DataGrid ghép
```

- **Cột Người nhận** hiện: "Tất cả người dùng của đơn vị" · "Theo vai trò ({{n}})" · "Theo người dùng ({{n}})"; danh sách tên đủ ở hộp xem, **không** ở Tooltip lưới (có thể dài).
- **Tông nhãn (C3, chưa duyệt bằng mắt):** Nháp `info` · Đã gửi `success`.
- Sắp mặc định **Mã tăng dần** (K1). Tìm theo Mã hoặc Tiêu đề (`THT-AC-01.2`). Chip bật sẵn có đếm vào nút Bộ lọc, giá trị mặc định không lên URL (K1).

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề · mô tả màn | Thông báo hệ thống · Soạn và gửi thông báo cho người dùng trong đơn vị. Người nhận xem thông báo trong ứng dụng. | `nongNghiep.systemNotices.title` · `.description` |
| Nhãn ô tìm | Mã hoặc tiêu đề thông báo | `nongNghiep.systemNotices.search` |
| Tiêu đề cột | Mã thông báo · Tiêu đề thông báo · Người nhận · Trạng thái · Ngày gửi | `nongNghiep.systemNotices.col.code` · `.title` · `.recipients` · `.status` · `.sentAt` |
| Hai trạng thái gửi | Nháp · Đã gửi | `nongNghiep.systemNotices.status.draft` · `.sent` |
| Ba kiểu người nhận | Tất cả người dùng của đơn vị · Theo vai trò · Theo người dùng | `nongNghiep.systemNotices.recipient.all` · `.role` · `.user` |
| Ô người nhận ở lưới | Theo vai trò ({{count}}) · Theo người dùng ({{count}}) | `nongNghiep.systemNotices.recipient.roleCount` · `.userCount` |
| Rỗng — chưa có · không ra | Chưa có thông báo nào. Hãy soạn thông báo đầu tiên. · Không có thông báo nào khớp. Hãy bỏ bớt từ khoá hoặc bộ lọc. | `nongNghiep.systemNotices.empty.firstUse` · `.noResults` |
| Mục menu hành động | Gửi… · Xoá… | `nongNghiep.systemNotices.action.send` · `.delete` |
| Xoá — tiêu đề · mô tả | Xoá thông báo "{{title}}"? · Bản nháp bị xoá. Không hoàn tác được. | `nongNghiep.systemNotices.delete.title` · `.message` |
| Thông báo đã gửi không xoá được | Thông báo đã gửi không xoá được vì còn trong lịch sử. Hãy ngừng hoạt động thay vì xoá. | `nongNghiep.systemNotices.delete.sent` |
| Toast lưu nháp · gửi · xoá | Đã lưu nháp thông báo "{{title}}". · Đã gửi thông báo "{{title}}". · Đã xoá thông báo "{{title}}". | `nongNghiep.systemNotices.toast.saved` · `.sent` · `.deleted` |

### Trạng thái

- **mặc định · đang tải · lỗi:** K12.
- **rỗng — chưa có bản ghi:** `EmptyState` `first-use`, nút `primary` "Thêm mới" **chỉ khi có quyền Thêm** (ca được coi là đúng khi chip mặc định còn nguyên, ô tìm trống, danh sách rỗng — như tệp 74 *Cần chốt* 1); **rỗng — lọc/tìm không ra:** `no-results`, nút "Xoá tìm kiếm và bộ lọc", không mời thêm.
- **kiểm tra dữ liệu:** không áp dụng ở danh sách.
- **không quyền:** không `read` → không thấy menu, địa chỉ bị chặn (`THT-AC-01.6`); chỉ `read` → chỉ `show` (`THT-AC-02.12`); thiếu quyền Gửi → bản nháp có `edit` mà **không** mục "Gửi…" (`THT-AC-03.9`).

### Responsive

K13. Không cột ẩn; cuộn ngang trong vùng lưới, cột Mã ghim trái, cột hành động ghim phải.

### Icon

`add`, `show`, `edit`, `overflow`, `delete` ([Icons.md](../Icons.md) §5.1); menu: `paper-plane` (đã có trong bảng ánh xạ). Không thêm icon.

### Ảnh màn hình

chưa có — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Chip mặc định "Hoạt động"** diễn giải câu "ẩn khỏi bộ lọc mặc định" (`THT-AC-04.1`, `⏳ P6-Q13`); nghiệp vụ không nói rõ. Mặc định: bật sẵn như nhóm câu hỏi. *Ai trả lời:* `ba-analyst`.

---

## Hộp soạn / gửi / xem thông báo

### Sơ đồ bố cục (hộp soạn)

Theo K3: `Dialog` cỡ `lg` (thân có ô nhập nhiều dòng và ô chọn nhiều), thân `<form>`. Nguồn dùng hộp (`THT-AC-02.1`); **không** có thẻ "Cấu hình lịch gửi", **không** ô Kênh, **không** ô tải tệp.

```text
- Dialog lg — "Thêm thông báo" · "Sửa thông báo"; thân bọc <form>; cột, khe --core-space-gap-lg
  - core-grid hai cột (một cột khi hộp hẹp)
    - FormField "Mã thông báo" (≤ 50, bắt buộc)
    - FormField "Tiêu đề thông báo" (≤ 200, bắt buộc)
    - FormField "Nội dung" — textarea[coreInput], span cả hàng, bắt buộc, bộ đếm n/1000; hint "Chỉ nhập chữ thuần, không định dạng."
    - FormField "Đối tượng nhận" — select[coreInput] ba giá trị, mặc định "Tất cả người dùng của đơn vị", bắt buộc
    - FormField "Vai trò" — Combobox chọn nhiều, vai trò của đơn vị, bắt buộc ≥ 1 — CHỈ khi "Theo vai trò"
    - FormField "Người dùng" — Combobox chọn nhiều, người dùng Hoạt động của đơn vị, bắt buộc ≥ 1 — CHỈ khi "Theo người dùng"
  - Checkbox "Hoạt động" (tick sẵn khi Thêm)
  - chân dồn phải: [Huỷ] (secondary) · [Lưu nháp] (secondary) · [Gửi…] (primary, ngoài cùng phải; CHỈ khi có quyền Gửi)
```

- **Đổi Đối tượng nhận** thì **xoá lựa chọn của kiểu cũ** (vai trò hay người dùng) và đọc lên qua `aria-live="polite"` "Đã xoá người nhận đã chọn vì đổi đối tượng nhận" (như K7, ô phụ thuộc). Ô chọn mới chưa có giá trị mở ra là danh sách đầy đủ (chỉ bản ghi hoạt động — `CH-BR-02`).
- **Nội dung chữ thuần:** không thanh định dạng; chuỗi gõ `<b>x</b>` lưu và hiện **nguyên chuỗi** (`THT-AC-02.7`); xuống dòng được lưu và giữ ở nơi hiển thị (khu thông báo dùng `white-space: pre-wrap`). Bộ đếm tính ký tự; vượt 1.000 thì lỗi dưới ô khi rời ô và khi bấm (`maxlength` 1.000 không chặn gõ dán — bộ đếm chuyển tông lỗi, như FormField).
- **[Lưu nháp]:** lưu, giữ `Nháp`, **đóng hộp**, toast, danh sách tải lại (thêm về trang 1, sửa giữ trang) — K3; **chưa ai nhận gì** (`THT-AC-02.8`).
- **[Gửi…]:** hộp xác nhận mức `warning` (C6); **từ hộp soạn: lưu rồi gửi** trong cùng thao tác sau khi xác nhận (lưu hỏng thì không gửi). Hộp xác nhận chỉ là **xác nhận** (một lớp cho phép chồng lên hộp form, như hộp "bỏ thay đổi" của K3). Câu: "Gửi thông báo "{{title}}"?" — "Thông báo được gửi ngay tới người nhận đã chọn, không hẹn giờ và không rút lại được." (`THT-AC-03.10`); chân [Huỷ] (focus lúc mở) · [Gửi] (`warning`, nền đặc). Đang gửi: [Gửi] `loading`, [Huỷ] `disabled`, hộp form không đóng được. Xong: đóng cả hai, toast `success`, danh sách tải lại; dòng chuyển `Đã gửi`.
- **Gửi bị chặn:** `NO_RECIPIENT` (`THT-TB-01`) → hộp thông báo `warning` "Không có người nhận…" một nút "Đã hiểu"; hộp soạn ở lại, thông báo vẫn nháp (đã lưu). `ALREADY_SENT` (`THT-TB-03`) → hộp thông báo `warning` "Thông báo này đã được gửi lúc {{time}}…" rồi **tải lại** bản ghi (dòng thành `Đã gửi`, hộp soạn đóng). Lỗi giữa chừng (`THT-AC-03.7`, bên gửi từ chối): lỗi đường chung (toast/hộp theo C10/K14), **không ai nhận, thông báo vẫn nháp**; mất kết nối không nhận được đáp ứng → hộp "Không xác nhận được kết quả" kèm "Tải lại" (C9), vì không biết đã gửi chưa — **không tự gửi lại**.
- **Hộp soạn của thông báo Đã gửi** (chỉ để đổi Hoạt động, `THT-AC-03.6`, `THT-AC-04.1`): mọi ô nội dung `readonly` (chữ chọn được); chân [Huỷ] · [Lưu] (không [Lưu nháp], không [Gửi…]); hint đầu thân `nongNghiep.systemNotices.form.sentLocked`.
- **Hộp xem** (K8): `Dialog` `md`, `Descriptions` `columns="2"` — Mã · Tiêu đề · Nội dung (`full`, `multiline`, giữ xuống dòng) · Đối tượng nhận (kiểu; `full`) · danh sách vai trò/người nhận khi theo vai trò/theo người dùng (`full`, các mục phân cách bằng dấu phẩy, đủ danh sách) · Trạng thái (`core-tag`) · Ngày gửi · Hoạt động · *Thông tin hệ thống* (K8). Chân [Đóng] · [Sửa…] (chỉ khi có quyền Sửa).
- **Đóng khi đã sửa:** `Esc`/[Huỷ] hỏi bỏ thay đổi (K3, `CH-TB-08`); bấm nền không đóng.

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề hộp thêm · sửa · xem | Thêm thông báo · Sửa thông báo · Thông báo | `nongNghiep.systemNotices.form.titleNew` · `.titleEdit` · `.titleView` |
| Nhãn ô | Mã thông báo · Tiêu đề thông báo · Nội dung · Đối tượng nhận · Vai trò · Người dùng · Hoạt động | `nongNghiep.systemNotices.form.field.code` · `.title` · `.content` · `.recipientType` · `.roles` · `.users` · `.active` |
| Hướng dẫn nội dung | Chỉ nhập chữ thuần, không định dạng. Tối đa 1.000 ký tự. | `nongNghiep.systemNotices.form.contentHint` |
| Đọc lên khi đổi đối tượng nhận | Đã xoá người nhận đã chọn vì đổi đối tượng nhận. | `nongNghiep.systemNotices.form.recipientCleared` |
| Nút chân hộp | Lưu nháp · Gửi… · Lưu | `nongNghiep.systemNotices.form.saveDraft` · `.send` · `chung.luu` |
| Khoá khi đã gửi | Thông báo đã gửi nên chỉ đổi được Hoạt động. | `nongNghiep.systemNotices.form.sentLocked` |
| Gửi — tiêu đề · mô tả · nút | Gửi thông báo "{{title}}"? · Thông báo được gửi ngay tới người nhận đã chọn, không hẹn giờ và không rút lại được. · Gửi | `nongNghiep.systemNotices.send.title` · `.message` · `.confirm` |
| Gửi bị chặn — không người nhận (THT-TB-01) | Không có người nhận. Hãy chọn lại vai trò hoặc người dùng có tài khoản đang hoạt động. Chưa gửi gì. | `nongNghiep.systemNotices.error.noRecipient` |
| Gửi bị chặn — đã gửi (THT-TB-03) | Thông báo này đã được gửi lúc {{time}}. Không gửi lại. | `nongNghiep.systemNotices.error.alreadySent` |
| Nội dung quá dài (THT-TB-02) | Nội dung tối đa 1.000 ký tự. Hãy rút gọn. | `nongNghiep.systemNotices.error.contentTooLong` |
| Hộp xem — nhãn thêm | Ngày gửi · Danh sách người nhận | `nongNghiep.systemNotices.view.sentAt` · `.recipientList` |

### Trạng thái

- **mặc định:** Thêm — Đối tượng nhận "Tất cả", `Hoạt động` tick sẵn; Sửa — điền sẵn.
- **đang tải:** nút `edit`/`show` của dòng `loading` trước khi hộp mở (K8); danh sách vai trò, người dùng tải khi mở ô (`Combobox` chờ).
- **rỗng:** ô Vai trò, Người dùng không có bản ghi → "Không có dữ liệu" (`chung.khongCoDuLieu`); không `EmptyState` trong hộp.
- **lỗi:** lỗi máy chủ gắn vào ô hay hiện theo mục *Gửi bị chặn*; bản ghi không còn (`CH-TB-11`) → hộp không mở, danh sách tải lại.
- **kiểm tra dữ liệu:** lỗi dưới ô (icon cộng chữ) khi rời ô và khi bấm [Lưu nháp]/[Gửi…]; bấm không hợp lệ thì không gửi, focus vào ô lỗi đầu (K3). Bắt buộc: Mã, Tiêu đề, Nội dung, và ≥ 1 vai trò hay người dùng theo kiểu (`THT-AC-02.5`); [Gửi…] kiểm đủ như [Lưu nháp] **trước khi** mở hộp xác nhận.
- **không quyền:** như danh sách; thiếu Gửi thì hộp soạn chỉ có [Huỷ] · [Lưu nháp].

### Responsive

K13. Dưới `$bp-md`: hộp rộng bằng khung nhìn trừ hai gutter, lưới một cột; chân hộp xuống hai hàng (nút chính ở hàng dưới). Không gì ẩn.

### Icon

`paper-plane` cho mục menu; nút dùng `add`, `edit`, `delete`, `show` ([Icons.md](../Icons.md) §5.1). Không thêm icon.

### Ảnh màn hình

chưa có — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

2. **Đếm người nhận ở hộp xác nhận Gửi** ("sẽ gửi cho {{n}} người") hữu ích nhưng cần lời đọc xem trước; spec **không** có số đếm. *Ai trả lời:* `backend-expert`, người dùng.
3. **Gửi từ hộp soạn là "lưu rồi gửi"** — nguồn chỉ nói form có hai nút lưu *Lưu nháp*, *Gửi* (`THT-US-02`); cách ghép là đề xuất. *Ai trả lời:* người dùng.
4. **Mã thông báo nhập tay** (nguồn `Mã*`; `THT-AC-02.1`), không "Đặt mã tự động" (khác bộ câu hỏi). *Ai trả lời:* `ba-analyst` (`P1-Q09`).
5. **Câu chữ:** đã duyệt (người dùng 2026-12-04).

### Mã lỗi → chỗ hiện

Theo K14, C10; `<TÀI_NGUYÊN>` = `SYSTEM_NOTICE`; tên `ALREADY_SENT`, `NO_RECIPIENT` **đã có** ở ADR-0181 quyết định 2; còn lại là đề xuất. Card hợp đồng chưa có.

| Tình huống | Mã | Chỗ hiện | Cờ |
| --- | --- | --- | --- |
| Ô bắt buộc trống, nội dung > 1.000 (`THT-TB-02`), thiếu người nhận kiểu vai trò/người dùng | `CORE.VALIDATION.FAILED` + `fieldErrors` | Dưới ô | Có — Lưu nháp, Gửi, Sửa |
| Mã trùng (`CH-TB-12`) | `NONGNGHIEP.SYSTEM_NOTICE.CODE_DUPLICATE` | Dưới ô Mã | Có — Lưu nháp, Gửi, Sửa |
| Không có người nhận (`THT-TB-01`) | `NONGNGHIEP.SYSTEM_NOTICE.NO_RECIPIENT` | Hộp thông báo `warning` | Có — Gửi |
| Đã gửi rồi (`THT-TB-03`, hai người cùng gửi) | `NONGNGHIEP.SYSTEM_NOTICE.ALREADY_SENT` | Hộp thông báo `warning`, rồi tải lại | Có — Gửi |
| Sửa nội dung, xoá thông báo đã gửi | `NONGNGHIEP.SYSTEM_NOTICE.INVALID_STATE` (đề xuất) | Hộp thông báo `warning`, tải lại | Có — Sửa, Xoá |
| Người nhận đã bị xoá/khoá lúc gửi (id vai trò hay người dùng không còn hợp lệ) | `NONGNGHIEP.SYSTEM_NOTICE.RECIPIENT_INVALID` (đề xuất) | `Alert` `danger` đầu hộp | Có — Lưu nháp, Gửi |
| Gửi lỗi giữa chừng (bên gửi từ chối) | mã của bên gửi theo đường chung | Hộp/toast lỗi chung; thông báo vẫn nháp | Không |
| Mở bản ghi đã xoá | `NONGNGHIEP.SYSTEM_NOTICE.NOT_FOUND` | K12 | Không |
| 403, 409, 429 | như Core | Đường chung (K14, C9) | Không |

---

## Lịch sử thông báo (`/nong-nghiep/notice-history`)

Nhật ký **chỉ đọc**: mỗi lần gửi tới **một** người là **một** dòng (`LSTB-BR-02`). **Bản đầu** mọi dòng `IN_APP`, `SUCCESS`, loại `SYSTEM`; thẻ *Thất bại* luôn `0` (ADR-0181 quyết định 7).

### Sơ đồ bố cục

```text
- main — màn danh sách lấp đúng chiều cao nên main không cuộn (K1)
  - trang — [coreFill]; khe giữa các khối --core-space-section-sm
    - PageHeader — tiêu đề "Lịch sử thông báo" + mô tả một dòng; KHÔNG nút
    - dải tổng (C2, NGOÀI, phía trên khối danh sách — ngoại lệ 1 của tệp 52) — core-card role="group" aria-label "Tổng hợp lần gửi theo bộ lọc thời gian"
        core-grid columns="auto" minItem="md" gap="md": core-stat "Đã gửi" (iconTone brand) · "Thành công" (iconTone cat-2) · "Thất bại" (iconTone danger)
    - core-data-grid fill
      - Toolbar attached
        - nhóm trái: ô tìm "Tiêu đề hoặc đối tượng" · nút "Bộ lọc" + chip — panel: Thời gian (một FormField chứa core-date-range-picker, C4) · Loại thông báo (Thông báo hệ thống · Thông báo nghiệp vụ) · Trạng thái (Thành công · Thất bại)
        - nhóm phải: (trống) — KHÔNG nút Thêm, KHÔNG Nhập, KHÔNG Xuất (nguồn không có nút)
      - cột: Thời gian gửi (coreDate { time: true }, ghim trái, sắp xếp được) · Đối tượng (tên người nhận, grow) · Tiêu đề (cắt "…" kèm Tooltip) · Kênh gửi (chữ thuần "Hệ thống") · Trạng thái (core-tag: Thành công `success` · Thất bại `danger`)
      - KHÔNG cột hành động (bản đầu không có dòng Thất bại để xem chi tiết; chỗ giữ ở *Cần chốt* 6)
      - emptyTemplate (hai ca) · errorTemplate · Pagination
```

- **Số trên ba thẻ** do máy chủ tính trên **mọi dòng khớp bộ lọc thời gian** (`LSTB-AC-01.4`), đổi theo bộ lọc, không cộng từ trang; "Đã gửi" = Thành công + Thất bại (`LSTB-BR-03`). Chưa gửi gì: ba thẻ `0` (`LSTB-AC-01.7`); không "-". Thẻ *Thất bại* hiện `0` ở bản đầu và **vẫn vẽ** (giữ nguyên nghĩa của nguồn; ADR-0181 ghi nhận "một ô không mang thông tin").
- Sắp mặc định **Thời gian gửi giảm dần**. Tìm theo **tiêu đề hoặc tên đối tượng** (`LSTB-AC-01.3`), không phân biệt dấu. **Không** trường lọc *Kênh gửi* (chỉ một giá trị `Hệ thống`), *Doanh nghiệp liên kết*, *Nhóm sản xuất* (`P6-Q17`). Lọc *Loại thông báo = nghiệp vụ* trả 0 dòng ở bản đầu (`LSTB-AC-01.6`) — rơi vào ca rỗng "không ra" (câu riêng ở dưới).
- Nút phụ trợ: không. Dải tổng, lưới dùng chung `fieldset` bộ lọc thời gian ⇒ khi gỡ chip thì cả dải và lưới tải lại một lượt; chỉ một lời gọi lỗi riêng dải (`state="error"` của `Card`, nút thử lại tải lại cả hai — C2).

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề · mô tả màn | Lịch sử thông báo · Các lần gửi thông báo cho từng người dùng trong đơn vị. | `nongNghiep.noticeHistory.title` · `.description` |
| Nhãn dải tổng · ba thẻ | Tổng hợp lần gửi theo bộ lọc thời gian · Đã gửi · Thành công · Thất bại | `nongNghiep.noticeHistory.stat.group` · `.sent` · `.success` · `.failed` |
| Nhãn ô tìm | Tiêu đề hoặc đối tượng | `nongNghiep.noticeHistory.search` |
| Tiêu đề cột | Thời gian gửi · Đối tượng · Tiêu đề thông báo · Kênh gửi · Trạng thái | `nongNghiep.noticeHistory.col.sentAt` · `.recipient` · `.title` · `.channel` · `.status` |
| Giá trị kênh · hai trạng thái | Hệ thống · Thành công · Thất bại | `nongNghiep.noticeHistory.channel.inApp` · `.status.success` · `.status.failed` |
| Hai loại thông báo | Thông báo hệ thống · Thông báo nghiệp vụ | `nongNghiep.noticeHistory.type.system` · `.type.business` |
| Nhãn lọc thời gian · lỗi lệch | `nongNghiep.chung.khoangNgay.nhan` · `.sai` (tệp 52, C10) | — |
| Rỗng — chưa gửi gì · không ra | Chưa có lần gửi nào. Thông báo đã gửi sẽ hiện ở đây. · Không có lần gửi nào khớp. Hãy bỏ bớt từ khoá hoặc bộ lọc. | `nongNghiep.noticeHistory.empty.firstUse` · `.noResults` |
| Lỗi tải dải tổng (chữ thân thẻ; nút `chung.thuLai`) | Không tải được số liệu tổng hợp. Hãy thử lại. | `nongNghiep.noticeHistory.stat.error` |

### Trạng thái

- **mặc định:** ba thẻ có số, lưới tối đa 20 dòng.
- **đang tải:** lần đầu — `Card` dải tổng `state="loading"` (cùng chiều cao); lưới theo K12. Các lần sau (đổi bộ lọc): giữ số cũ và dòng cũ, làm mờ `--core-opacity-busy`, `aria-busy`; số mới về cùng lúc dòng mới.
- **rỗng — chưa gửi gì (không bộ lọc, không từ khoá):** ba thẻ `0`, `EmptyState` `first-use` **không nút** (`CH-TB-09`; người xem không tạo lịch sử ở đây); **rỗng — lọc/tìm không ra:** `no-results` + nút "Xoá tìm kiếm và bộ lọc"; ba thẻ theo bộ lọc thời gian (có thể `0`).
- **lỗi:** lưới `errorTemplate` + "Thử lại"; dải tổng `state="error"` + "Thử lại" riêng (C2). Hai khối lỗi độc lập, không dời nhau.
- **kiểm tra dữ liệu:** không áp dụng; lệch khoảng ngày chặn ngay ở ô (C4).
- **không quyền:** không `read` của lịch sử → không thấy menu, địa chỉ bị chặn (`LSTB-AC-01.9`); không dữ liệu của đơn vị khác (`LSTB-AC-01.8`: máy chủ lọc, giao diện không có điều kiện đơn vị).

### Responsive

K13 cho lưới; dải tổng `minItem="md"`: ba thẻ → hai → một cột (C2). Không cột ẩn; cuộn ngang trong vùng lưới, cột Thời gian ghim trái.

### Icon

`history` (menu), `calendar`, `filter` ([Icons.md](../Icons.md) §5.1). Thẻ dùng `core-stat` `icon` `paper-plane`, `accept`, `error` (cũng có sẵn). Không thêm icon.

### Ảnh màn hình

chưa có — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

6. **Chi tiết một dòng Thất bại** (`LSTB-US-02`, hộp xem lý do và nội dung đã gửi, không "Gửi lại") **chưa thiết kế**: bản đầu không có dòng Thất bại nên cột hành động không vẽ; khi kênh ngoài về, thêm hộp xem chỉ đọc theo K8. *Ai trả lời:* `ba-analyst` khi có kênh ngoài.
7. **Thẻ *Thất bại* luôn `0`** vẫn vẽ như nguồn; người dùng có thể muốn ẩn đến khi có kênh ngoài. *Ai trả lời:* người dùng.
8. **Tông thẻ:** `brand` · `cat-2` · `danger` chọn theo nhóm nghĩa trong chín tông của `iconTone` ([Card.md](../Components/Card.md) mục *Tông ô biểu tượng*); chưa duyệt bằng mắt. *Ai trả lời:* người dùng.
9. **Câu chữ:** đã duyệt (người dùng 2026-12-04).

### Mã lỗi → chỗ hiện

| Tình huống | Hiện ở | Cờ |
| --- | --- | --- |
| Mất kết nối, 5xx khi đọc lưới hay dải tổng | Khối đó `error` + "Thử lại" | Có — hai lời đọc |
| `CORE.RATE_LIMIT.EXCEEDED` (429) | Khối `error`, câu mang số giây chờ (K12) | Có |
| 403 `CORE.AUTH.FORBIDDEN`, hết phiên 401 | Đường chung | Không |

---

## Phân quyền theo nút — Thông báo hệ thống, Lịch sử thông báo

Thiếu quyền thì **không vẽ** (`CH-BR-08`); tên hành động ở mục *Quyền* của hai tệp nghiệp vụ; không chép khoá ([`../../OWNERSHIP.md`](../../OWNERSHIP.md) §7).

| Phần tử | Cần | Trạng thái |
| --- | --- | --- |
| Menu, danh sách, `show` thông báo | Xem thông báo hệ thống | — |
| "Thêm mới" | Thêm | — |
| `edit` | Sửa | Nháp (mọi ô); Đã gửi (chỉ Hoạt động) |
| [Lưu nháp] | Thêm hay Sửa | Nháp |
| "Gửi…", [Gửi…] ở hộp soạn | Gửi (thao tác riêng, `P6-Q13` d) | Nháp |
| "Xoá…" | Xoá | Nháp |
| Menu, dải tổng, lưới lịch sử | Xem lịch sử thông báo | — |

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: màn Module do dự án sở hữu, không có seam `CORE_SCREEN_EXT`.
