---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green — Dự báo sản lượng thu hoạch (danh sách, kỳ dự báo, nhập số của nông hộ, đóng kỳ) — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28, Pha 2 của module `nong-nghiep`. Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; bảng dưới khai phần đã mở source ra so (2026-12-02), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). Một mùa vụ thu hoạch nhiều đợt. **Kỳ dự báo** là một khoảng ngày trong mùa vụ (Tháng, Tuần, Quý hoặc Tự chọn); mỗi **nông hộ nhập một số** sản lượng dự báo của mình cho kỳ, tổng của kỳ là cộng các hộ; người của nhóm nhập thay được. Nguồn chỉ cho thấy form tạo **kỳ**, **không thấy ô nhập số** — toàn bộ phần nhập là giả định `GĐ P2-Q29` (README §7.3), người dùng nên xem lại khi thử tay. Theo [52-nong-nghiep-pha2-khung-menu-khuon-chung.md](./52-nong-nghiep-pha2-khung-menu-khuon-chung.md) (C1–C10) và [44-nong-nghiep-khuon-man-danh-muc.md](./44-nong-nghiep-khuon-man-danh-muc.md) (K1–K15, gọi tắt "K<n>"). Danh sách có **dải tổng** (C2); thêm/sửa kỳ là **hộp** `lg`; chi tiết kỳ là **trang** có bảng *Dự báo theo nông hộ*. Phần việc riêng của tài khoản Nông hộ: [60-nong-nghiep-man-nong-ho-pha2.md](./60-nong-nghiep-man-nong-ho-pha2.md).

| Có thật hôm nay (đối chiếu 2026-12-02) | Sẽ thành / chưa khớp |
| --- | --- |
| Danh sách kỳ và chi tiết `:id`; thẻ sản lượng khác đơn vị tính hiện "-" kèm chữ phụ; mỗi hộ một hộp nhập: `src/FE/src/app/modules/nong-nghiep/yield-forecasts/yield-forecasts.routes.ts` — `path: ':id'`; `src/FE/src/app/modules/nong-nghiep/yield-forecasts/pages/yield-forecast-list/yield-forecast-list.page.ts` — `Nhiều đơn vị tính`; `src/FE/src/app/modules/nong-nghiep/yield-forecasts/components/yield-entries/yield-entries.component.ts` — `mỗi hộ một hộp nhập` | Câu chữ, bảng nhập tệp, responsive, accessibility, trạng thái từng ca: chưa đối chiếu từng câu |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp; bảng trên chỉ phủ phần đã mở.

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); mục menu *Dự báo sản lượng* ở nhóm *Vận hành sản xuất* (tệp 52)
> **Quyền:** mục *Quyền* của [`du-bao-san-luong/business-rules.md`](../../../spec/nong-nghiep/du-bao-san-luong/business-rules.md) (Xem, Thêm kỳ, Sửa kỳ, **Nhập dự báo** — nông hộ nhập của mình, người nhóm nhập thay —, **Đóng kỳ**; **không có Xoá**). Bảng *Thao tác theo trạng thái* và *Phân quyền theo nút* cuối tệp

**Nguồn nghiệp vụ:** DBSL-US-01…04, DBSL-BR-01…09, DBSL-TB-01, DBSL-TB-02. Giả định áp: `GĐ P2-Q09`, `Q28` (kỳ, ngày, tên tự sinh), `Q29` (ai nhập, mức, đơn vị, thẻ tổng), `Q30` (trạng thái, đóng kỳ), `Q34` (README §7.3). **Ngoài phạm vi bản đầu:** *Nhắc nhở nông hộ cập nhật*, kế hoạch thu mua và thu hoạch thực tế (Pha 4), so sánh dự báo với thực tế, dự báo tự động, **xoá kỳ**.

---

## Danh sách kỳ dự báo (`/nong-nghiep/yield-forecasts`)

Nguồn nghiệp vụ: DBSL-US-03, DBSL-AC-03.1…09. Khuôn C1 có dải tổng (C2).

### Sơ đồ bố cục

```text
- trang — [coreFill]; khe giữa các khối --core-space-section-sm
  - PageHeader — tiêu đề "Dự báo sản lượng thu hoạch" + mô tả một dòng; KHÔNG đường dẫn, KHÔNG nút
  - dải tổng theo bộ lọc (C2) — core-card role="group" "Tổng theo bộ lọc đang xem"
    - core-stat "Tổng kỳ dự báo" — icon `appointment-2`
    - core-stat "Tổng nông hộ" — icon `people-connected` (số nông hộ khác nhau có dòng dự báo trong các kỳ đang lọc — DBSL-AC-03.5)
    - core-stat "Sản lượng dự kiến" — icon `bar-chart`, coreUnit; "-" khi chưa có hay nhiều đơn vị
    - core-stat "Sản lượng dự báo hiện tại" — icon `trend-up`, coreUnit; tổng dự báo của các kỳ ĐANG DIỄN RA trong bộ lọc (DBSL-AC-03.6); "-" khi chưa có
  - khối danh sách = core-data-grid fill
    - Toolbar
      - nhóm trái: ô tìm — tên mùa vụ hoặc tên kỳ · nút "Bộ lọc" + chip
          panel lọc: Nhóm sản xuất (Combobox) · Thời gian (khoảng ngày, C4) · Mùa vụ (Combobox) · Loại chu kỳ (Checkbox group: Tháng · Tuần · Quý · Tự chọn) · Trạng thái (Checkbox group: Chưa diễn ra · Đang diễn ra · Đã đóng)
      - nhóm phải: vạch ngăn không vẽ (không Nhập, Xuất, "…") · Button primary "Thêm kỳ dự báo…" icon `add` (mở hộp, mục dưới)
    - cột (sáu + hành động): name "Tên đợt dự báo sản lượng" (định danh, liên kết sang chi tiết, sắp xếp được, grow) · cycle "Loại chu kỳ" · startDate "Ngày bắt đầu" (sắp xếp được, mặc định GIẢM dần)
           · endDate "Ngày kết thúc" · forecast "Dự báo sản lượng" (căn phải, coreUnit; "—" khi chưa có số nào) · status "Trạng thái" (tag, C3) · hành động (hai nút: edit · close)
    - hành động: `edit` "Sửa…" (theo trạng thái, mục *Thao tác theo trạng thái*) · `locked` "Đóng kỳ…" (Chưa diễn ra, Đang diễn ra)
    - emptyTemplate, errorTemplate, Pagination — như C1
```

- **Dải tổng, tài khoản liên kết nông hộ** (`DBSL-AC-03.9`): chỉ kỳ của mùa vụ **có vườn của hộ**; cột *Dự báo sản lượng* và các thẻ chỉ tính **phần của hộ**; chip chỉ đọc (C8).
- **Tên kỳ tự sinh** (`DBSL-AC-01.10`): "<tên mùa vụ> – <loại kỳ> <ngày bắt đầu> – <ngày kết thúc>", do máy chủ đặt (form không có ô tên); FE chỉ hiện.
- **Trạng thái kỳ** *Chưa diễn ra* / *Đang diễn ra* tính theo ngày, *Đã đóng* do bấm "Đóng kỳ" (`DBSL-BR-06`): FE hiện trạng thái máy chủ trả, không tự so ngày.

### Câu chữ

Danh từ `{{doiTuong}}` = *kỳ dự báo*. Câu mẫu K15 áp (không có dòng cho xoá, nhập, xuất), trừ các dòng ghi đè.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề màn · mục menu | Dự báo sản lượng thu hoạch · Dự báo sản lượng | `nongNghiep.yieldForecasts.title` · `menu.nong-nghiep-yield-forecasts` |
| Mô tả (ghi đè) | Chia thời gian thu hoạch của mùa vụ thành các kỳ và nhập sản lượng dự báo của từng nông hộ. | `nongNghiep.yieldForecasts.description` |
| Ô tìm (ghi đè) | Tìm theo tên mùa vụ hoặc tên kỳ | `nongNghiep.yieldForecasts.search.label` |
| Nút chính (ghi đè `…action.add`) | Thêm kỳ dự báo… | `nongNghiep.yieldForecasts.action.add` |
| Tiêu đề cột | Tên đợt dự báo sản lượng · Loại chu kỳ · Ngày bắt đầu · Ngày kết thúc · Dự báo sản lượng | `nongNghiep.yieldForecasts.column.name` · `.cycle` · `.startDate` · `.endDate` · `.forecast` |
| Nhãn trường lọc riêng | Nhóm sản xuất · Thời gian · Mùa vụ · Loại chu kỳ · Trạng thái | `nongNghiep.yieldForecasts.filter.group` · `.period` · `.season` · `.cycle` · `.status` |
| Bốn giá trị loại kỳ | Tháng · Tuần · Quý · Tự chọn | `nongNghiep.yieldForecasts.cycle.month` · `.week` · `.quarter` · `.custom` |
| Ba giá trị trạng thái | Chưa diễn ra · Đang diễn ra · Đã đóng | `nongNghiep.yieldForecasts.status.upcoming` · `.running` · `.closed` |
| Dải tổng — tên nhóm · bốn nhãn | Tổng theo bộ lọc đang xem · Tổng kỳ dự báo · Tổng nông hộ · Sản lượng dự kiến · Sản lượng dự báo hiện tại | `nongNghiep.yieldForecasts.stat.group` · `.periods` · `.households` · `.expectedYield` · `.currentForecast` |
| `aria-label` · tooltip nút sửa · đóng kỳ | Sửa kỳ {{name}} · Đóng kỳ {{name}} · Sửa… · Đóng kỳ… | `nongNghiep.yieldForecasts.row.editLabel` · `.closeLabel` · `.edit` · `.close` |
| Rỗng — chưa có · mô tả | Chưa có kỳ dự báo nào. · Hãy chia thời gian thu hoạch của mùa vụ thành các kỳ để nhập dự báo. | `nongNghiep.yieldForecasts.empty.title` · `.empty.description` |
| Rỗng của hộ — tiêu đề · mô tả | Chưa có kỳ dự báo cho mùa vụ của bạn. · Kỳ dự báo xuất hiện khi nhóm thiết lập kỳ cho mùa vụ có vườn của bạn. | `nongNghiep.yieldForecasts.empty.householdTitle` · `.empty.householdDescription` |

### Trạng thái

Như K12, C1 và C2. Riêng màn này: ca *chưa có* có nút "Thêm kỳ dự báo…" (khi có quyền Thêm); hộ không có quyền Thêm kỳ thì không nút. Dải tổng hiện "0", "0", "-", "-" khi rỗng. Không "nơi dùng khi xoá" (không xoá kỳ). Mã lỗi theo C10 (`…PERIOD_OVERLAP`, `…PERIOD_OUT_OF_SEASON`).

### Responsive

Như K13. Dải tổng: bốn thẻ một hàng ở 1440; hai hàng hai thẻ ở 1024; một cột ở 749 trở xuống. Bảy cột cuộn ngang trong vùng lưới; cột *Tên đợt dự báo sản lượng* ghim trái, cột hành động ghim phải; không cột nào ẩn.

### Icon

Bảng [Icons.md](../Icons.md) §5: `add`, `search`, `filter`, `clear-filter`, `edit`, `locked` (Đóng kỳ), `appointment-2`, `people-connected`, `bar-chart`, `trend-up`, `refresh`. Menu: `trend-up`, nhóm cha `folder`.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Thẻ "Sản lượng dự kiến" và "Sản lượng dự báo hiện tại" khi nhiều đơn vị:** hiện "-" kèm "Nhiều đơn vị tính" (tệp 52, C2; `DBSL-AC-02.7`). *Ai trả lời:* `backend-expert`, người dùng.
2. **Thẻ "Tổng nông hộ":** là số hộ khác nhau **có dòng dự báo** (`DBSL-AC-03.5`), không phải số hộ của mùa vụ. *Ai trả lời:* `ba-analyst`.
3. **Nút `locked` "Đóng kỳ…" ở hàng:** thêm một nút cạnh `edit` để đóng nhanh từ danh sách; bỏ nếu người dùng chỉ muốn đóng ở chi tiết. *Ai trả lời:* người dùng.
4. **Câu chữ:** đã duyệt (người dùng 2026-12-04).

---

## Hộp thêm / sửa kỳ dự báo

Nguồn nghiệp vụ: DBSL-US-01, DBSL-US-04, DBSL-AC-01.1…12, DBSL-AC-04.4…06, DBSL-BR-01…04, 08, DBSL-TB-01, 02; `GĐ P2-Q28`, `Q30`. Bốn ô nhập cộng sáu ô chỉ đọc lấy từ mùa vụ → **hộp** `lg` (K3).

### Sơ đồ bố cục

```text
- Dialog lg — tiêu đề "Thiết lập kỳ dự báo sản lượng thu hoạch theo đợt" (Thêm) · "Sửa kỳ dự báo"; thân bọc <form>; core-grid hai cột (một cột khi hộp hẹp)
  - FormField required "Mùa vụ" — Combobox; chỉ mùa vụ Khởi tạo và Trong mùa vụ (DBSL-AC-01.9); Sửa: readonly; span cả hàng
  - FormField required "Loại kỳ" — select[coreInput]: "Tháng" · "Tuần" · "Quý" · "Tự chọn" (DBSL-AC-01.2); chỉ là nhãn, không ép độ dài kỳ (DBSL-BR-04)
  - (ô trống giữ chỗ trên lưới hai cột — không phần tử)
  - FormField required "Ngày bắt đầu" — core-date-picker; min/max = khoảng của mùa vụ đã chọn (DBSL-BR-03)
  - FormField required "Ngày kết thúc" — core-date-picker; min = ngày bắt đầu; max = ngày kết thúc dự kiến của mùa vụ
  - nhóm "Thông tin từ mùa vụ" (role="group", tiêu đề kiểu --core-typography-heading-sm-*, khe --core-space-gap-lg) — sáu FormField readonly (nét đứt), "—" tới khi chọn mùa vụ:
      Loài cây trồng · Giống cây trồng · Sản phẩm nông nghiệp chính · Quy trình sản xuất áp dụng · Tiêu chuẩn sản xuất · Sản lượng dự kiến (coreUnit)
  - chân dồn phải: [Huỷ] (secondary) · [Lưu và thêm mới] (secondary; chỉ hộp Thêm; giữ Mùa vụ — DBSL-AC-01.11) · [Lưu] (primary)
```

- **Mùa vụ chọn xong** thì sáu ô chỉ đọc điền theo mùa vụ, **không gõ được** (`DBSL-AC-01.3`); các giá trị này **không lưu ở kỳ**, đọc từ mùa vụ (spec nghiệp vụ mục *Dữ liệu*).
- **Ràng buộc ngày** (`DBSL-AC-01.5`…`01.7`, `DBSL-TB-01`, `DBSL-TB-02`): ngày kết thúc sớm hơn bắt đầu bị chặn ở ô; kỳ **vượt khoảng** [bắt đầu, kết thúc dự kiến] của mùa vụ bị từ chối, lỗi dưới ô nêu khoảng hợp lệ; kỳ **chồng** kỳ đã có của mùa vụ bị từ chối, lỗi nêu kỳ bị chồng. Khoảng ngày hợp lệ chặn sẵn trên lịch bằng `min`/`max`; gõ ngoài khoảng báo lỗi dưới ô.
- **Sửa theo trạng thái** (`GĐ P2-Q30`, `DBSL-AC-04.4`…`04.6`): kỳ **Chưa diễn ra** sửa được Loại kỳ, Ngày bắt đầu, Ngày kết thúc; kỳ **Đang diễn ra** chỉ sửa Ngày kết thúc (các ô còn lại `readonly`); kỳ **Đã đóng** không có nút sửa. *Mùa vụ* luôn `readonly` khi sửa.
- **Lưu xong:** hộp đóng, toast `success`, danh sách tải lại — thêm thì về trang 1, sửa thì giữ trang; [Lưu và thêm mới] giữ hộp, làm trắng form giữ **Mùa vụ**, focus vào ô Loại kỳ (`DBSL-AC-01.11`).
- **Đóng, đang lưu, lỗi, focus** theo K3.

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề hộp thêm · sửa | Thiết lập kỳ dự báo sản lượng thu hoạch theo đợt · Sửa kỳ dự báo | `nongNghiep.yieldForecasts.form.titleCreate` · `.titleEdit` |
| Nhãn ô nhập | Mùa vụ · Loại kỳ · Ngày bắt đầu · Ngày kết thúc | `nongNghiep.yieldForecasts.form.field.season` · `.cycle` · `.startDate` · `.endDate` |
| Tên nhóm ô chỉ đọc · sáu nhãn | Thông tin từ mùa vụ · Loài cây trồng · Giống cây trồng · Sản phẩm nông nghiệp chính · Quy trình sản xuất áp dụng · Tiêu chuẩn sản xuất · Sản lượng dự kiến | `nongNghiep.yieldForecasts.form.group.fromSeason` · `.field.cropSpecies` · `.field.variety` · `.field.mainProduct` · `.field.process` · `.field.standard` · `.field.expectedYield` |
| Lỗi kỳ vượt khoảng mùa vụ | Kỳ dự báo phải nằm trong khoảng từ {{from}} đến {{to}} của mùa vụ. | `nongNghiep.yieldForecasts.validation.outOfSeason` |
| Lỗi kỳ chồng kỳ khác | Kỳ này chồng lên kỳ {{name}}. | `nongNghiep.yieldForecasts.validation.overlap` |
| Lỗi ngày kết thúc trước ngày bắt đầu | dùng `nongNghiep.chung.khoangNgay.sai` (tệp 52) | — |
| Toast thêm · sửa | Đã thêm kỳ dự báo {{name}}. · Đã lưu thay đổi của kỳ dự báo {{name}}. | `nongNghiep.yieldForecasts.toast.created` · `.updated` |
| Lỗi ô trống bắt buộc | dùng `nongNghiep.chung.validation.required` · `.requiredSelect` (K15) | — |

### Trạng thái

- **mặc định:** hộp ở trạng thái đã nhập; mở ra các ô ngày `disabled` tới khi chọn mùa vụ (hướng dẫn "Chọn mùa vụ trước." — `nongNghiep.chung.chon.chonTruoc`).
- **đang tải:** ô *Mùa vụ* `loading`; sáu ô chỉ đọc hiện giữ chỗ tới khi mùa vụ đọc xong; hộp không đổi cỡ.
- **rỗng:** ô *Mùa vụ* không có mục — "Không có dữ liệu" (không có mùa vụ Khởi tạo hay Trong mùa vụ nào).
- **lỗi:** lỗi từng ô gắn đúng ô (ngày, chồng kỳ); trạng thái đã đổi (mùa vụ đã đóng sau khi mở hộp — `P2-TB-05`) — hộp thông báo `warning` (C6).
- **kiểm tra dữ liệu:** bốn ô `*`; lỗi dưới ô (icon cộng chữ) khi rời ô đã chạm và khi bấm [Lưu]; bấm không hợp lệ thì không gửi và focus vào ô lỗi đầu.

### Responsive

Như K13: hộp `lg` hẹp hơn cỡ thì rộng bằng khung nhìn trừ hai lề `--core-layout-gutter-md`, lưới hai cột về một; nhóm *Thông tin từ mùa vụ* về một cột.

### Icon

Bảng [Icons.md](../Icons.md) §5: `add`, `calendar` (nút lịch của ô ngày, do `DatePicker`).

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Tên kỳ tự sinh** (`GĐ P2-Q28`): form không có ô tên nên máy chủ đặt tên "<tên mùa vụ> – <loại kỳ> <bắt đầu> – <kết thúc>"; muốn người dùng tự đặt tên thì thêm một ô. *Ai trả lời:* người dùng.
2. **Sáu ô chỉ đọc là "chụp lại lúc tạo" hay đọc từ mùa vụ** (`GĐ P2-Q28`, spec nghiệp vụ mục *Dữ liệu*): spec đọc từ mùa vụ (đổi theo mùa vụ). *Ai trả lời:* `ba-analyst`.
3. **Câu chữ:** đã duyệt (người dùng 2026-12-04).

---

## Chi tiết kỳ dự báo và nhập sản lượng (`/nong-nghiep/yield-forecasts/:id`)

Nguồn nghiệp vụ: DBSL-US-02, DBSL-US-04, DBSL-AC-02.1…10, 04.1…08, DBSL-BR-05…09; toàn bộ nhập số là `GĐ P2-Q29`. Trang **đọc** có bảng *Dự báo theo nông hộ*, nơi nhập số.

### Sơ đồ bố cục

```text
- Khung ứng dụng
  - main — cuộn theo nội dung; khe giữa các khối --core-space-section-sm
    - PageHeader — breadcrumb "Dự báo sản lượng / {tên kỳ}" (mục đầu quay về danh sách giữ nguyên bộ lọc); tiêu đề = tên kỳ
      - [corePageMeta] — core-tag trạng thái (C3) · core-tag none loại kỳ
      - [corePageActions] — Button secondary icon `edit` "Sửa…" (theo trạng thái; mở hộp thêm/sửa) · Button secondary icon `locked` "Đóng kỳ…" (Chưa diễn ra, Đang diễn ra; quyền Đóng kỳ; hộp xác nhận C6 mức `warning`)
    - Alert tone="info" (chỉ khi kỳ Đã đóng) — "Kỳ đã đóng, chỉ xem."
    - Alert tone="warning" (chỉ khi mùa vụ Đã huỷ) — "Mùa vụ đã huỷ nên không nhập thêm dự báo." (DBSL-AC-04.8)
    - dải thẻ số — core-grid columns="12" gap="md"; mỗi thẻ [coreSpan] { base: 12, sm: 6, lg: 4 }
      - core-card → core-stat "Dự báo của kỳ" — icon `trend-up`, coreUnit (tổng các nông hộ; "-" khi chưa có) · "Nông hộ đã dự báo" — icon `people-connected` · "Sản lượng dự kiến của mùa vụ" — icon `bar-chart`, coreUnit
    - core-card heading "Thông tin kỳ" — dl[coreDescriptions] columns="auto": Mùa vụ (liên kết sang chi tiết mùa vụ nếu có quyền Xem) · Loại kỳ · Ngày bắt đầu · Ngày kết thúc · Loài cây trồng · Giống cây trồng · Sản phẩm nông nghiệp chính · Quy trình sản xuất · Tiêu chuẩn sản xuất · Sản lượng dự kiến
    - khối "Dự báo theo nông hộ" — core-data-grid (không fill; trang cuộn theo main)
      - Toolbar — ô tìm theo tên nông hộ (KHÔNG vẽ cho tài khoản liên kết nông hộ); không nút nào khác
      - cột (ba + hành động): household "Nông hộ" (định danh) · forecast "Dự báo sản lượng" (căn phải, coreUnit; "—" khi hộ chưa nhập) · updatedAt "Cập nhật lần cuối" (coreDate { time: true }; "—" khi chưa) · hành động: `edit` "Nhập dự báo…" · "Sửa dự báo…" (khi đã có số)
      - Pagination 20 · 50 · 100; liệt kê MỌI nông hộ có vườn trong mùa vụ, kể cả hộ chưa nhập
```

- **Nhập số** (`DBSL-AC-02.2`…`02.9`): mỗi (kỳ, nông hộ) một số ≥ 0, **ghi đè** số cũ (người sửa và lúc sửa ghi theo nhật ký hoạt động của Core — `DBSL-AC-02.5`); nhập 0 hợp lệ (`02.4`); đơn vị là đơn vị tính của sản phẩm chính (`02.7`). Nút `edit` ở hàng **chỉ khi** kỳ chưa Đã đóng, mùa vụ Khởi tạo hay Trong mùa vụ và người dùng có quyền Nhập; tài khoản liên kết nông hộ chỉ có nút ở **dòng của hộ mình**.
- **Tài khoản liên kết nông hộ** (`DBSL-AC-02.8`, `02.10`): chỉ thấy **một dòng — của mình**; thẻ *Dự báo của kỳ* và *Nông hộ đã dự báo* chỉ tính phần của hộ; hộ không có vườn trong mùa vụ của kỳ thì không thấy kỳ (mở địa chỉ như không tồn tại). Nhập số của chính hộ: mục dưới.
- **Người của nhóm nhập thay** (`DBSL-AC-02.9`): bấm `edit` ở dòng của hộ B, hộp nhập nêu "Dự báo của {{tên hộ}}"; tổng của kỳ tăng tương ứng sau khi lưu.
- **Kỳ Đã đóng** (`DBSL-AC-02.6`, `04.6`): không `[corePageActions]` Sửa/Đóng, không nút nhập ở hàng; chỉ xem.
- **Không nhập nhiều hộ cùng lúc** ở bản đầu (lưới sửa tại chỗ `EditableGrid` đã rút, mỗi hộ một hộp nhập) — *Cần chốt* 2.

### Hộp nhập dự báo của một nông hộ

`Dialog` cỡ `sm`, thân là `<form>` (K3): tiêu đề "Dự báo của {{tên hộ}}"; mô tả = "Kỳ {{tên kỳ}}"; một `FormField` required "Sản lượng dự báo ({{đơn vị}})" — `coreInput` `inputmode="decimal"`, số ≥ 0 (`DBSL-AC-02.3`: số âm hay chữ bị từ chối), hướng dẫn "Nhập 0 nếu không có hàng. Lưu sẽ ghi đè số đã nhập; lịch sử thao tác ở Nhật ký hoạt động."; focus lúc mở vào ô số; chân [Huỷ] · [Lưu] (primary). Đã có số thì ô điền sẵn số hiện tại. Lưu xong: hộp đóng, toast, bảng và thẻ số tải lại giữ trang.

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Đường dẫn · tiêu đề chi tiết | Dự báo sản lượng / {{name}} | `nongNghiep.yieldForecasts.detail.breadcrumb` |
| Hai nút `[corePageActions]` | Sửa… · Đóng kỳ… | `nongNghiep.yieldForecasts.detail.action.edit` · `.close` |
| Dải thông tin — đã đóng · mùa vụ đã huỷ | Kỳ đã đóng, chỉ xem. · Mùa vụ đã huỷ nên không nhập thêm dự báo. | `nongNghiep.yieldForecasts.detail.closedNotice` · `.seasonCancelledNotice` |
| Nhãn ba thẻ số | Dự báo của kỳ · Nông hộ đã dự báo · Sản lượng dự kiến của mùa vụ | `nongNghiep.yieldForecasts.detail.stat.forecast` · `.households` · `.expectedYield` |
| Tiêu đề thẻ thông tin · nhãn mục | Thông tin kỳ · Mùa vụ · Loại kỳ · Ngày bắt đầu · Ngày kết thúc | `nongNghiep.yieldForecasts.detail.card.info` · dùng `nongNghiep.yieldForecasts.form.field.*` · `.form.field.cropSpecies` … (không khoá nhãn thứ hai) |
| Khối bảng — tiêu đề · ô tìm · tên bảng | Dự báo theo nông hộ · Tìm theo tên nông hộ · Dự báo sản lượng của từng nông hộ trong kỳ | `nongNghiep.yieldForecasts.detail.households.title` · `.households.search` · `.households.caption` |
| Cột bảng | Nông hộ · Dự báo sản lượng · Cập nhật lần cuối | `nongNghiep.yieldForecasts.detail.households.column.household` · `.column.forecast` · `.column.updatedAt` |
| Nút hàng — nhập · sửa · `aria-label` | Nhập dự báo… · Sửa dự báo… · Nhập dự báo của {{household}} · Sửa dự báo của {{household}} | `nongNghiep.yieldForecasts.detail.row.enter` · `.row.edit` · `.row.enterLabel` · `.row.editLabel` |
| Hộp nhập — tiêu đề · mô tả · nhãn ô · hướng dẫn | Dự báo của {{household}} · Kỳ {{period}} · Sản lượng dự báo ({{unit}}) · Nhập 0 nếu không có hàng. Lưu sẽ ghi đè số đã nhập; lịch sử thao tác ở Nhật ký hoạt động. | `nongNghiep.yieldForecasts.enter.title` · `.description` · `.field.amount` · `.hint` |
| Lỗi số không hợp lệ | Sản lượng dự báo phải là số không âm. | `nongNghiep.yieldForecasts.enter.validation.nonNegative` |
| Toast nhập | Đã lưu dự báo của {{household}}. | `nongNghiep.yieldForecasts.toast.forecastSaved` |
| Hộp đóng kỳ — tiêu đề · mô tả · nút | Đóng kỳ {{name}}? · Kỳ đã đóng không mở lại được và không sửa được dự báo. · Đóng kỳ | `nongNghiep.yieldForecasts.close.confirmTitle` · `.confirmMessage` · `.confirmAction` |
| Toast đóng kỳ | Đã đóng kỳ {{name}}. | `nongNghiep.yieldForecasts.toast.closed` |
| Bảng rỗng — tiêu đề · mô tả | Mùa vụ chưa có nông hộ nào. · Hãy chọn vườn cho mùa vụ trước khi nhập dự báo. | `nongNghiep.yieldForecasts.detail.households.emptyTitle` · `.households.emptyDescription` |
| Không còn tồn tại | Kỳ dự báo không còn tồn tại. | `nongNghiep.yieldForecasts.detail.notFound` |

### Trạng thái

- **mặc định:** ba thẻ số, thẻ thông tin, bảng có dữ liệu.
- **đang tải:** `PageHeader` `loading`; ba thẻ `state="loading"`; thẻ thông tin và bảng giữ chỗ bằng `Skeleton`; nút ở `[corePageActions]` chưa vẽ tới khi có trạng thái kỳ (tránh nút nhảy). Bảng ở lần tải sau giữ dòng cũ, mờ.
- **rỗng:** mùa vụ chưa có nông hộ nào — `EmptyState` `first-use` cỡ gọn không nút; ô tìm không ra — `no-results` kèm nút xoá tìm. Hộ chưa nhập: ô dự báo "—", không phải ca rỗng.
- **lỗi:** `EmptyState` `error` cỡ md nút "Thử lại" thay phần dưới `PageHeader`; kỳ không còn hay ngoài phạm vi — `EmptyState` "Kỳ dự báo không còn tồn tại" kèm nút về danh sách (`CH-TB-11`); lỗi tải riêng bảng — `errorTemplate` của lưới, thẻ số vẫn hiện.
- **kiểm tra dữ liệu:** chỉ hộp nhập — ô số trống, âm hay chữ thì lỗi dưới ô (icon cộng chữ), không gửi, focus vào ô; trạng thái đã đổi (kỳ vừa đóng, `P2-TB-05`) — hộp thông báo `warning` (C6), trang tải lại.
- **Đóng kỳ:** hộp xác nhận C6; hai người cùng đóng — C9; kỳ **không mở lại**.

### Responsive

Như K13 và chi tiết nhóm sản xuất ([49](./49-nong-nghiep-nhom-san-xuat.md)): ba thẻ số một cột dưới `sm`, hai đến `lg`, ba; `Descriptions` tự chia cột; `[corePageActions]` dưới 600px về đầu vùng nội dung; bảng *Dự báo theo nông hộ* cuộn ngang trong khung, cột *Nông hộ* ghim trái, cột hành động ghim phải. Hộp nhập rộng bằng khung nhìn trừ hai lề `--core-layout-gutter-md` khi hẹp hơn cỡ. Không dữ liệu nào bị ẩn.

### Icon

Bảng [Icons.md](../Icons.md) §5: `edit`, `locked`, `search`, `trend-up`, `people-connected`, `bar-chart`, `refresh`, `information`, `alert`.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Chỗ nhập số** (`GĐ P2-Q29`): nguồn không cho thấy chỗ nhập; spec đặt ở bảng *Dự báo theo nông hộ* của trang chi tiết kỳ, mỗi hộ một hộp nhập. *Ai trả lời:* người dùng; `ba-analyst`.
2. **Nhập nhiều hộ cùng lúc:** chưa có component lưới sửa tại chỗ; nếu nhóm có hàng chục hộ, nhập từng hộp là chậm. Đề xuất nhập hàng loạt qua nhập tệp (khuôn ADR-0158) hoặc nâng `EditableGrid` sau. *Ai trả lời:* người dùng.
3. **"Đóng kỳ" khi kỳ Chưa diễn ra:** nghiệp vụ nói bấm Đóng kỳ được cho cả Đang diễn ra và Chưa diễn ra (`DBSL-AC-04.3`), điều kiện chi tiết ⏳; spec cho cả hai. *Ai trả lời:* `ba-analyst`.
4. **Kỳ của mùa vụ Đã huỷ:** còn xem, không nhập (`DBSL-AC-04.8`, đề xuất). *Ai trả lời:* `ba-analyst`.
5. **Nhắc nhở nông hộ cập nhật** chưa làm (`GĐ P2-Q34`); không nút nào chừa chỗ. *Ai trả lời:* người dùng.
6. **Câu chữ:** đã duyệt (người dùng 2026-12-04).

---

## Thao tác theo trạng thái — Kỳ dự báo

Mỗi nút còn cần **quyền** và (với nhập số) **mùa vụ Khởi tạo hay Trong mùa vụ**. `—` = không vẽ.

| Trạng thái | Sửa… (hộp kỳ) | Đóng kỳ… | Nhập dự báo… (từng hộ) |
| --- | --- | --- | --- |
| Chưa diễn ra | Có — Loại kỳ, Ngày bắt đầu, Ngày kết thúc | Có | Có |
| Đang diễn ra | Có — chỉ Ngày kết thúc | Có | Có |
| Đã đóng | — (chỉ xem) | — | — |

Không có Xoá kỳ ở mọi trạng thái (`DBSL-AC-04.7`).

## Phân quyền theo nút — Dự báo sản lượng

| Phần tử | Hành động (mục *Quyền*) |
| --- | --- |
| Mục menu, tuyến danh sách, liên kết ở ô tên, trang chi tiết | Xem |
| Nút "Thêm kỳ dự báo…" (Toolbar, trạng thái rỗng), [Lưu và thêm mới] | Thêm kỳ |
| Nút `edit` ở hàng, nút "Sửa…" ở chi tiết, hộp sửa kỳ | Sửa kỳ |
| Nút `edit` "Nhập dự báo…" / "Sửa dự báo…" trong bảng *Dự báo theo nông hộ*, hộp nhập | Nhập dự báo |
| Nút `locked` "Đóng kỳ…" (hàng và `[corePageActions]`) | Đóng kỳ |

Không có Xoá. Người chỉ có Xem thấy lưới, trang chi tiết và bảng, không nút nào khác. **Tài khoản liên kết nông hộ** (`DBSL-BR-09`): chỉ kỳ của mùa vụ có vườn của hộ; chỉ dòng của hộ trong bảng; có Nhập dự báo cho dòng của mình; không Thêm kỳ, Sửa kỳ, Đóng kỳ (vai trò gợi ý); chi tiết ở [60](./60-nong-nghiep-man-nong-ho-pha2.md).

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: màn Module, không có seam `CORE_SCREEN_EXT`.
