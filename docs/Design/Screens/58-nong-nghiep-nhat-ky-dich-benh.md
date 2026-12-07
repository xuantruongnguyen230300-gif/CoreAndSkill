---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green — Nhật ký dịch bệnh, dịch hại (danh sách, ghi nhật ký, hộp xem, yêu cầu cấp phát) — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28, Pha 2 của module `nong-nghiep`. Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; bảng dưới khai phần đã mở source ra so (2026-12-02), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). Khi nông hộ phát hiện **dịch bệnh, dịch hại** trên vườn trong một mùa vụ, một bản **nhật ký** ghi lại lúc nào, bệnh gì, ở vườn nào; nếu cần thuốc, nhật ký dẫn tới **yêu cầu cấp phát vật tư** (Pha 3) và cho thấy yêu cầu đó đang ở đâu. **Nhật ký không sửa, không xoá** (nguồn chỉ có quyền Thêm mới và Xem). **Nông hộ tự ghi nhật ký** (người dùng chốt 28/11/2026); người của nhóm ghi thay. Nguồn mỏng: trường của nhật ký là giả định `GĐ P2-Q26` (README §7.3). Theo [52-nong-nghiep-pha2-khung-menu-khuon-chung.md](./52-nong-nghiep-pha2-khung-menu-khuon-chung.md) (C1–C10) và [44-nong-nghiep-khuon-man-danh-muc.md](./44-nong-nghiep-khuon-man-danh-muc.md) (K1–K15, gọi tắt "K<n>"): danh sách theo khuôn, ghi nhật ký là **hộp** (`md`), xem là **hộp** (`lg`); **khác** khuôn ở chỗ không Sửa, không Xoá, không Nhập/Xuất. Phần việc riêng của tài khoản Nông hộ: [60-nong-nghiep-man-nong-ho-pha2.md](./60-nong-nghiep-man-nong-ho-pha2.md).

| Có thật hôm nay (đối chiếu 2026-12-02) | Sẽ thành / chưa khớp |
| --- | --- |
| Một tuyến danh sách, hộp ghi nhật ký, hộp xem; không sửa, không xoá, không nhập/xuất: `src/FE/src/app/modules/nong-nghiep/disease-diaries/disease-diaries.routes.ts` — `path: ''`; `src/FE/src/app/modules/nong-nghiep/disease-diaries/services/disease-diaries.service.ts` — `KHÔNG nhập/xuất, KHÔNG tệp đính kèm ở bản đầu` | Câu chữ, bảng nhập tệp, responsive, accessibility, trạng thái từng ca: chưa đối chiếu từng câu |
| **Lệch** — hộp ghi nhật ký chưa có tệp đính kèm: `src/FE/src/app/modules/nong-nghiep/disease-diaries/state/disease-diary-form.store.ts` — `Tệp đính kèm CHƯA có` | Spec vẽ *Tệp đính kèm* ở hộp ghi nhật ký; code chưa có vì card chưa có hợp đồng tệp. Chờ người dùng và `architect` |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp; bảng trên chỉ phủ phần đã mở.

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); mục menu *Nhật ký dịch bệnh, dịch hại* ở nhóm *Vận hành sản xuất* (tệp 52)
> **Quyền:** mục *Quyền* của [`nhat-ky-dich-benh/business-rules.md`](../../../spec/nong-nghiep/nhat-ky-dich-benh/business-rules.md) (Xem kèm Xem chi tiết, Ghi nhật ký; **không có Sửa, Xoá**) và, cho nút *Yêu cầu cấp phát*, quyền Thêm phiếu yêu cầu cấp phát của Pha 3. Bảng *Phân quyền theo nút* cuối tệp

**Nguồn nghiệp vụ:** NKDB-US-01…05, NKDB-BR-01…08, NKDB-TB-01, NKDB-TB-02. Giả định áp: `GĐ P2-Q01`, `Q02`, `Q04`, `Q25` (quy định chỉ tham khảo), `Q26`, `Q27` (nhật ký ↔ phiếu cấp phát) (README §7.3). **Ngoài phạm vi bản đầu:** duyệt yêu cầu cấp phát (Pha 3), tự sinh công việc phát sinh, tự chẩn đoán từ ảnh, cảnh báo dịch bệnh theo vùng, mức độ, tác nhân, vị trí gây hại, diện tích ảnh hưởng.

---

## Danh sách nhật ký (`/nong-nghiep/disease-diaries`)

Nguồn nghiệp vụ: NKDB-US-01, NKDB-AC-01.1…08. Khuôn C1, **không** dải tổng.

### Sơ đồ bố cục

```text
- PageHeader — tiêu đề "Nhật ký dịch bệnh, dịch hại" + mô tả một dòng; KHÔNG đường dẫn, KHÔNG nút
- khối danh sách = core-data-grid fill
  - Toolbar
    - nhóm trái: ô tìm — nông hộ, vườn hoặc dịch bệnh · nút "Bộ lọc" + chip
        panel lọc: Nông hộ (Combobox; KHÔNG vẽ cho tài khoản liên kết nông hộ) · Dịch bệnh, dịch hại (Combobox) · Mùa vụ (Combobox) · Vườn (Combobox; "Tất cả" = bỏ chọn)
                   · Thời gian ghi nhận (khoảng ngày, C4) · Trạng thái yêu cầu cấp phát (Checkbox group bốn giá trị; HOẶC)
    - nhóm phải: vạch ngăn không vẽ (không Nhập, Xuất, "…") · Button primary "Ghi nhật ký…" icon `add` (mở hộp, mục dưới)
  - cột (sáu + hành động): recordedAt "Thời gian ghi nhận" (định danh, liên kết mở hộp xem, sắp xếp được, mặc định GIẢM dần) · household "Tên nông hộ" (KHÔNG vẽ cho tài khoản liên kết nông hộ)
         · disease "Dịch bệnh, dịch hại" (grow) · plot "Vườn" · season "Mùa vụ" · requisitionStatus "Trạng thái yêu cầu cấp phát nguyên vật liệu" (tag, C3) · hành động (hai nút: show · request)
  - hành động: `show` "Xem chi tiết" · `paper-plane` "Yêu cầu cấp phát vật tư…" (chỉ khi trạng thái Không yêu cầu hay Từ chối và có quyền)
  - emptyTemplate — EmptyState cỡ md, hai ca (K12); errorTemplate — EmptyState error cỡ md, nút "Thử lại"; Pagination — như C1
- lớp nổi (tầng 5) — hộp ghi nhật ký, hộp xem, Toast
```

Bốn lựa chọn riêng của màn:

- **Không `edit`, không `delete`** (`NKDB-AC-05.1`, `05.2`): ghi sai thì ghi bản mới; cột hành động chỉ có `show` và nút yêu cầu cấp phát.
- **Lối vào hộp xem là liên kết ở ô *Thời gian ghi nhận*** (ô định danh) **cộng** nút `show` ở cột hành động — hai đường cùng một việc; nút để người dùng bàn phím và trình đọc màn hình thấy tên hành động rõ (`aria-label` "Xem chi tiết nhật ký {{ngày}}"). Một trong hai nếu người dùng thấy thừa — *Cần chốt* 3.
- **Ô lọc *Vườn*** liệt kê vườn mà người xem được thấy (toàn đơn vị cho nhân viên; vườn của hộ cho tài khoản liên kết).
- **Nông hộ liên kết** (C8, `NKDB-AC-01.8`): chip chỉ đọc "Chỉ dữ liệu của nông hộ tôi"; không cột *Tên nông hộ*, không ô lọc *Nông hộ*; mở nhật ký của hộ khác theo địa chỉ như không tồn tại.

### Câu chữ

Danh từ `{{doiTuong}}` = *nhật ký dịch bệnh*. Câu mẫu K15 áp (không có dòng cho sửa, xoá, nhập, xuất), trừ các dòng ghi đè.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề màn · mục menu | Nhật ký dịch bệnh, dịch hại · Nhật ký dịch bệnh, dịch hại | `nongNghiep.diseaseDiaries.title` · `menu.nong-nghiep-disease-diaries` |
| Mô tả (ghi đè) | Ghi nhận dịch bệnh, dịch hại trên vườn trong mùa vụ và theo dõi yêu cầu cấp phát vật tư. | `nongNghiep.diseaseDiaries.description` |
| Ô tìm (ghi đè) | Tìm theo nông hộ, vườn hoặc dịch bệnh | `nongNghiep.diseaseDiaries.search.label` |
| Nút chính (ghi đè `…action.add`) | Ghi nhật ký… | `nongNghiep.diseaseDiaries.action.add` |
| Tiêu đề cột | Thời gian ghi nhận · Tên nông hộ · Dịch bệnh, dịch hại · Vườn · Mùa vụ · Trạng thái yêu cầu cấp phát nguyên vật liệu | `nongNghiep.diseaseDiaries.column.recordedAt` · `.household` · `.disease` · `.plot` · `.season` · `.requisitionStatus` |
| Nhãn trường lọc riêng | Nông hộ · Dịch bệnh, dịch hại · Mùa vụ · Vườn · Thời gian ghi nhận · Trạng thái yêu cầu cấp phát | `nongNghiep.diseaseDiaries.filter.household` · `.disease` · `.season` · `.plot` · `.recordedAt` · `.requisitionStatus` |
| Bốn giá trị trạng thái yêu cầu cấp phát | Không yêu cầu · Chờ phê duyệt · Đã phê duyệt · Từ chối | `nongNghiep.diseaseDiaries.requisition.none` · `.pending` · `.approved` · `.rejected` |
| `aria-label` · tooltip nút xem · nút yêu cầu cấp phát | Xem chi tiết nhật ký {{date}} · Xem chi tiết · Yêu cầu cấp phát vật tư… | `nongNghiep.diseaseDiaries.row.viewLabel` · `nongNghiep.chung.hanhDong.xem` (K15) · `nongNghiep.diseaseDiaries.row.request` |
| Rỗng — chưa có · mô tả | Chưa có nhật ký nào. · Khi phát hiện dịch bệnh trên vườn, hãy ghi nhật ký để có hồ sơ và xin thuốc kịp thời. | `nongNghiep.diseaseDiaries.empty.title` · `.empty.description` |
| Rỗng của hộ — tiêu đề · mô tả | Bạn chưa ghi nhật ký nào. · Hãy ghi nhật ký khi phát hiện dịch bệnh trên vườn của bạn. | `nongNghiep.diseaseDiaries.empty.householdTitle` · `.empty.householdDescription` |

### Trạng thái

Như K12 và C1. Riêng màn này: ca *chưa có* có nút "Ghi nhật ký…" (có quyền Ghi nhật ký); không quyền thì không nút. Không "nơi dùng khi xoá" (không xoá). Mã lỗi theo C10.

### Responsive

Như K13. Bảy cột cuộn ngang trong vùng lưới; cột *Thời gian ghi nhận* ghim trái, cột hành động ghim phải; không cột nào ẩn. Nút chính dưới 749px chỉ còn icon `add` giữ tên truy cập đầy đủ.

### Icon

Bảng [Icons.md](../Icons.md) §5: `add`, `search`, `filter`, `clear-filter`, `show`, `paper-plane` (Yêu cầu cấp phát), `refresh`. Menu: `notes`, nhóm cha `folder`.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Ô tìm:** nghiệp vụ nói tìm theo *Tên nông hộ* (`NKDB-AC-01.2`) và có ô lọc riêng; spec gộp ô tìm theo nông hộ, vườn hoặc dịch bệnh (ô tìm bắt buộc có nghĩa với hộ, không thấy ô *Nông hộ*). *Ai trả lời:* người dùng.
2. **Nút yêu cầu cấp phát ở hàng:** hiện khi *Không yêu cầu* hay *Từ chối* (`NKDB-AC-04.1`, `04.3`); với *Đã phê duyệt* nghiệp vụ chưa nói có yêu cầu thêm được không — spec không vẽ. *Ai trả lời:* `ba-analyst` (cùng Pha 3).
3. **Hai lối vào hộp xem** (liên kết ở ô đầu và nút `show`): bỏ một nếu thừa. *Ai trả lời:* người dùng.
4. **Câu chữ:** đã duyệt (người dùng 2026-12-04).

---

## Hộp ghi nhật ký

Nguồn nghiệp vụ: NKDB-US-02, NKDB-AC-02.1…10, NKDB-BR-01, 03, 05, 08; `GĐ P2-Q26`. Bảy ô → **hộp** `md` (K3). Mở từ nút "Ghi nhật ký…" và trạng thái rỗng.

### Sơ đồ bố cục

```text
- Dialog md — tiêu đề "Ghi nhật ký dịch bệnh"; thân bọc <form>; core-grid hai cột (một cột khi hộp hẹp)
  - FormField required "Mùa vụ" — Combobox; chỉ mùa vụ Trong mùa vụ (NKDB-AC-02.4); hộ liên kết: chỉ mùa vụ có vườn của hộ; span cả hàng
  - FormField required "Nông hộ" — Combobox; chỉ hộ có vườn trong mùa vụ đã chọn; disabled tới khi chọn mùa vụ ("Chọn mùa vụ trước."); hộ liên kết: readonly, cố định là hộ mình (NKDB-AC-02.8)
  - FormField required "Vườn" — Combobox; chỉ vườn của hộ đó trong mùa vụ đó (NKDB-AC-02.3, BR-03); disabled tới khi chọn nông hộ ("Chọn nông hộ trước.")
  - FormField required "Dịch bệnh, dịch hại" — Combobox (dịch bệnh Hoạt động), span cả hàng
  - FormField required "Thời gian ghi nhận" — core-date-picker; max = hôm nay (không ở tương lai — NKDB-AC-02.5); min = ngày bắt đầu mùa vụ đã chọn (NKDB-AC-02.6); mặc định hôm nay
  - FormField "Mô tả" — textarea[coreInput] span cả hàng, counter n/1000 (khởi điểm)
  - FormField "Tệp đính kèm" — khối tệp K6 (ảnh JPG, PNG hoặc tệp PDF, mỗi tệp tối đa 50 MB), tuỳ chọn; span cả hàng
  - chân dồn phải: [Huỷ] (secondary) · [Lưu và tạo mới] (secondary; giữ Mùa vụ và Nông hộ) · [Lưu] (primary)
```

- **Chuỗi phụ thuộc** theo C5: Mùa vụ → Nông hộ → Vườn; đổi ô cha thì xoá ô con và đọc lên (K7). Hộ liên kết: *Nông hộ* cố định nên chuỗi chỉ còn Mùa vụ → Vườn.
- **Trạng thái yêu cầu cấp phát không phải ô nhập:** lưu xong luôn là *Không yêu cầu* (`NKDB-AC-02.7`, `NKDB-BR-02`).
- **Mùa vụ đã đóng:** không có trong ô Mùa vụ (`NKDB-AC-02.4`, `05.4`); nếu mùa vụ đổi trạng thái giữa chừng thì máy chủ từ chối (`…INVALID_STATE`) — hộp thông báo `warning` (C6), hộp ghi nhật ký giữ nguyên nội dung.
- **Lưu xong:** hộp đóng, toast `success`, danh sách tải lại **về trang 1** (nhật ký mới nhất đứng đầu); [Lưu và tạo mới] giữ hộp, làm trắng form (giữ Mùa vụ, Nông hộ), focus vào ô Vườn.
- **Đóng, đang lưu, lỗi máy chủ, focus** theo K3; mất kết nối khi lưu: C9 (không bản ghi nửa vời, `NKDB-AC-02.9`).
- **Gửi thẳng cho hộ khác** (`NKDB-AC-02.10`): máy chủ từ chối như bản ghi không tồn tại; giao diện không thể gây ra vì ô Nông hộ cố định.

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề hộp ghi nhật ký | Ghi nhật ký dịch bệnh | `nongNghiep.diseaseDiaries.form.titleCreate` |
| Nhãn ô | Mùa vụ · Nông hộ · Vườn · Dịch bệnh, dịch hại · Thời gian ghi nhận · Mô tả · Tệp đính kèm | `nongNghiep.diseaseDiaries.form.field.season` · `.household` · `.plot` · `.disease` · `.recordedAt` · `.description` · `.attachments` |
| Hướng dẫn ô phụ thuộc | Chọn mùa vụ trước. · Chọn nông hộ trước. | `nongNghiep.diseaseDiaries.form.hint.pickSeasonFirst` · `.hint.pickHouseholdFirst` |
| Hướng dẫn khối tệp | Ảnh JPG, PNG hoặc tệp PDF, mỗi tệp tối đa 50 MB. | `nongNghiep.diseaseDiaries.form.attachmentsHint` |
| Lỗi thời gian ở tương lai | Thời gian ghi nhận không được sau hôm nay. | `nongNghiep.diseaseDiaries.validation.recordedAtFuture` |
| Lỗi thời gian trước ngày bắt đầu mùa vụ | Thời gian ghi nhận không được trước ngày bắt đầu mùa vụ ({{date}}). | `nongNghiep.diseaseDiaries.validation.beforeSeasonStart` |
| Toast ghi nhật ký | Đã ghi nhật ký dịch bệnh. | `nongNghiep.diseaseDiaries.toast.created` |
| Lỗi ô trống bắt buộc | dùng `nongNghiep.chung.validation.required` · `.requiredSelect` (K15) | — |

### Trạng thái

- **mặc định:** hộp ở trạng thái đã nhập; mở ra các ô phụ thuộc `disabled` kèm hướng dẫn.
- **đang tải:** ô *Mùa vụ* `loading` khi tải danh sách; các ô phụ thuộc `loading` khi tải theo ô cha; hộp không đổi cỡ.
- **rỗng:** ô chọn không có mục — "Không có dữ liệu" (`chung.khongCoDuLieu`); hộ chưa có mùa vụ Trong mùa vụ nào có vườn của mình: ô Mùa vụ rỗng kèm hướng dẫn "Chưa có mùa vụ đang chạy cho vườn của bạn." (`nongNghiep.diseaseDiaries.form.noSeason`).
- **lỗi:** như K3 — lỗi từng ô gắn đúng ô; trạng thái đổi — hộp thông báo `warning`; hộp không đổi cỡ.
- **kiểm tra dữ liệu:** năm ô `*` và hai ràng buộc ngày; lỗi dưới ô (icon cộng chữ) khi rời ô đã chạm và khi bấm [Lưu]; bấm không hợp lệ thì không gửi và focus vào ô lỗi đầu.

### Responsive

Như K13: hộp `md` hẹp hơn cỡ thì rộng bằng khung nhìn trừ hai lề `--core-layout-gutter-md`, lưới hai cột về một.

### Icon

Bảng [Icons.md](../Icons.md) §5: `add`, `calendar`, `document`, `delete` (gỡ tệp), `attachment`.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **"Thời gian ghi nhận" có giờ hay chỉ ngày** (`GĐ P2-Q26`): spec dùng ngày (ô `DatePicker`); thêm giờ cần một ô giờ mà bộ component chưa có ô ngày-giờ. *Ai trả lời:* `ba-analyst`, người dùng.
2. **Trường của nhật ký** (mức độ, tác nhân, vị trí gây hại, diện tích ảnh hưởng): nghiệp vụ chưa rõ có không; spec chỉ bảy ô trên. *Ai trả lời:* người dùng.
3. **[Lưu và tạo mới]:** nghiệp vụ không nhắc cho nhật ký; spec giữ theo K3 vì nông hộ có thể ghi nhiều vườn liền nhau. *Ai trả lời:* người dùng.
4. **Câu chữ:** đã duyệt (người dùng 2026-12-04).

---

## Hộp xem nhật ký và yêu cầu cấp phát vật tư

Nguồn nghiệp vụ: NKDB-US-03, NKDB-US-04, NKDB-US-05, NKDB-AC-03.1…03, 04.1…06, 05.3, NKDB-BR-04, 06, 07; `GĐ P2-Q25`, `Q27` (liên Pha 3). Mở từ liên kết ở ô đầu hay nút `show`. `Dialog` cỡ `lg`, thân `Descriptions columns="2"` (K8).

### Sơ đồ bố cục

```text
- Dialog lg — tiêu đề "Chi tiết nhật ký dịch bệnh"; mô tả = "{{dịch bệnh}} — {{vườn}}"
  - dl[coreDescriptions] columns="2": Thời gian ghi nhận · Nông hộ · Vườn · Mùa vụ · Dịch bệnh, dịch hại · Mô tả (full, multiline) · Tệp đính kèm (full, liên kết tệp K6)
        · Trạng thái yêu cầu cấp phát (tag, C3; kèm liên kết "Xem phiếu {{mã}}" chỉ khi có phiếu và người xem có quyền Xem phiếu — Pha 3)
        · nhóm "Thông tin hệ thống" (ngày tạo, người tạo)
  - khối "Quy định xử lý" — core-card nhẹ (không title) trong thân hộp, heading-sm "Quy định xử lý":
      - có quy định khớp (mùa vụ có chọn quy định R; R cùng bệnh hoặc không gắn bệnh cụ thể — NKDB-AC-03.1, 03.3): tên quy định · mô tả (cắt, nút "Xem thêm" mở rộng tại chỗ) · liên kết tệp đính kèm; dòng nhỏ "Chỉ để tham khảo."
      - mùa vụ không chọn quy định: chữ phụ "Mùa vụ chưa chọn quy định xử lý." (NKDB-AC-03.2; không lỗi)
      - mùa vụ có chọn nhưng khác bệnh: chữ phụ "Không có quy định phù hợp với dịch bệnh này."
  - chân dồn phải: [Đóng] (secondary) · [Yêu cầu cấp phát vật tư…] (primary, icon `paper-plane`; chỉ khi Không yêu cầu hay Từ chối và có quyền)
```

- **Yêu cầu cấp phát vật tư** (`NKDB-AC-04.1`, `GĐ P2-Q27`): [Yêu cầu cấp phát vật tư…] **đi tới phiếu yêu cầu cấp phát của Pha 3**, điền sẵn nông hộ, vườn, mùa vụ và gắn nhật ký này (`/nong-nghiep/material-requisitions/new?diary=<id>`; tuyến và khoá do spec Pha 3 chốt). Phiếu gửi thì trạng thái nhật ký thành **Chờ phê duyệt**; được duyệt thành **Đã phê duyệt**; bị từ chối thành **Từ chối**, cho yêu cầu lại (`04.2`, `04.3`). Hộp xem **không** tạo phiếu tại chỗ.
- **Đã có phiếu Chờ phê duyệt:** nút không vẽ; nếu người dùng vẫn gửi (hai tab) thì máy chủ từ chối `…REQUISITION_PENDING` — hộp thông báo `warning` "Nhật ký này đã có yêu cầu cấp phát chờ duyệt." (`NKDB-AC-04.4`, `NKDB-TB-01`, C6). Câu "Yêu cầu đã gửi: phiếu nào, chờ ai duyệt" (`NKDB-TB-01`) hiện ở **màn phiếu Pha 3** sau khi gửi và như liên kết "Xem phiếu {{mã}}" ở đây.
- **Không Sửa, không Xoá** (`NKDB-AC-05.1`…`05.3`): chân không có [Sửa…]; không có ô sửa nào.
- **Accessibility, bản ghi đã xoá hay ngoài phạm vi:** theo K8 (`CH-TB-11`); focus lúc mở vào chính hộp; Tab: liên kết tệp quy định → liên kết tệp nhật ký → "Xem phiếu" → [Đóng] → [Yêu cầu cấp phát vật tư…]; focus về nút `show` hay liên kết đã mở.

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề hộp xem | Chi tiết nhật ký dịch bệnh | `nongNghiep.diseaseDiaries.detail.title` |
| Nhãn mục hộp xem | Thời gian ghi nhận · Nông hộ · Vườn · Mùa vụ · Dịch bệnh, dịch hại · Mô tả · Tệp đính kèm · Trạng thái yêu cầu cấp phát | dùng `nongNghiep.diseaseDiaries.form.field.*` và `.column.requisitionStatus` (không khoá nhãn thứ hai) |
| Liên kết xem phiếu | Xem phiếu {{code}} | `nongNghiep.diseaseDiaries.detail.viewRequisition` |
| Khối quy định — tiêu đề · ghi chú | Quy định xử lý · Chỉ để tham khảo. | `nongNghiep.diseaseDiaries.detail.regulation.title` · `.regulation.note` |
| Quy định — không chọn · không phù hợp | Mùa vụ chưa chọn quy định xử lý. · Không có quy định phù hợp với dịch bệnh này. | `nongNghiep.diseaseDiaries.detail.regulation.none` · `.regulation.noMatch` |
| Mở rộng · thu gọn mô tả quy định | Xem thêm · Thu gọn | `nongNghiep.diseaseDiaries.detail.regulation.more` · `.regulation.less` |
| Nút chân | Yêu cầu cấp phát vật tư… | `nongNghiep.diseaseDiaries.detail.action.request` |
| Hộp thông báo đã có phiếu chờ duyệt — tiêu đề · mô tả | Đã có yêu cầu cấp phát chờ duyệt · Nhật ký này đã có yêu cầu cấp phát đang chờ phê duyệt, nên chưa thể gửi thêm. | `nongNghiep.diseaseDiaries.requisition.pendingTitle` · `.pendingMessage` |
| Không còn tồn tại | Nhật ký không còn tồn tại. | `nongNghiep.diseaseDiaries.detail.notFound` |

### Trạng thái

- **mặc định:** hộp có dữ liệu; khối quy định theo ba ca ở *Sơ đồ bố cục*.
- **đang tải:** nút `show` của dòng `loading` trước khi hộp mở (K8); khối quy định **tải cùng** nhật ký, không trạng thái tải riêng trong hộp.
- **rỗng:** một giá trị trống là "—", không phải trạng thái hộp; ca quy định rỗng ở trên.
- **lỗi:** nhật ký không còn thì hộp không mở, danh sách tải lại (K12, `CH-TB-11`); gửi yêu cầu bị chặn: hộp thông báo `warning` (C6).
- **kiểm tra dữ liệu:** không áp dụng (không ô nhập).

### Responsive

Như K13: hộp `lg` hẹp hơn cỡ thì rộng bằng khung nhìn trừ hai lề `--core-layout-gutter-md`; `Descriptions` về một cột; chân giữ hai nút (hẹp quá thì nút chính xuống dưới). Không dữ liệu nào bị ẩn.

### Icon

Bảng [Icons.md](../Icons.md) §5: `show`, `paper-plane`, `document`, `attachment`, `information`.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Phiếu Pha 3 chưa có spec màn:** nút "Yêu cầu cấp phát vật tư…" cần tuyến và tham số (`diary`) của phiếu yêu cầu cấp phát, cùng đường quay lại nhật ký sau khi gửi; spec màn Pha 3 phải khớp. *Ai trả lời:* `design-expert` ở lượt Pha 3, `ba-analyst` Pha 3–5.
2. **"Phản chiếu" hay "sinh" phiếu** (`GĐ P2-Q27`): spec chọn mở phiếu Pha 3 điền sẵn (nhật ký không tự sinh phiếu). *Ai trả lời:* `ba-analyst`.
3. **Quy định hiện trong hộp:** chỉ quy định cùng bệnh hoặc không gắn bệnh của mùa vụ (`NKDB-AC-03.3`, đề xuất); không hiện quy định không thuộc mùa vụ. *Ai trả lời:* `ba-analyst`.
4. **Câu chữ:** đã duyệt (người dùng 2026-12-04).

---

## Phân quyền theo nút — Nhật ký dịch bệnh

| Phần tử | Hành động (mục *Quyền*) |
| --- | --- |
| Mục menu, tuyến danh sách, liên kết ở ô đầu, nút `show`, hộp xem | Xem (kèm Xem chi tiết) |
| Nút "Ghi nhật ký…" (Toolbar, trạng thái rỗng), [Lưu và tạo mới] | Ghi nhật ký (Thêm mới) |
| Nút `paper-plane` ở hàng và [Yêu cầu cấp phát vật tư…] ở hộp xem | Thêm phiếu yêu cầu cấp phát (Pha 3) — trạng thái Không yêu cầu hay Từ chối |
| Liên kết "Xem phiếu …" | Xem phiếu yêu cầu cấp phát (Pha 3) |

Không có Sửa, Xoá. Người chỉ có Xem thấy lưới và hộp xem, không nút nào khác. **Tài khoản liên kết nông hộ:** thấy và ghi nhật ký **của hộ mình** (`NKDB-BR-08`); ô nào sửa được, chip phạm vi, hộ Ngừng hoạt động: [60](./60-nong-nghiep-man-nong-ho-pha2.md).

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: màn Module, không có seam `CORE_SCREEN_EXT`.
