---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Nhật ký hoạt động — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Spec viết 2026-11-18 theo [ADR-0161](../../adr/0161-man-nhat-ky-hoat-dong-chi-doc-khoang-thoi-gian-bat-buoc-loc-don-vi-tuong-minh-them-ghi-sua-nguoi-dung-va-bo-co.md); người dùng chốt cùng ngày tuyến, nhóm menu, quyền, bốn cột, ba bộ lọc, khoảng mặc định và trần, xem chi tiết, chỉ đọc, không xuất. Mã của hai màn đã về ngày 2026-11-18 (đọc mã, chưa chạy ứng dụng, chưa chạy test, chưa chạy với BE thật); chưa ai mở source ra so trọn từng mục nên `verified:` giữ `chua-doi-chieu`. Hình thức theo HIG đã dịch ([DESIGN.md](../DESIGN.md) §1.2); bố cục danh sách theo [ListScreen.md](../Templates/ListScreen.md).

| Khoản | Có thật hôm nay | Sẽ thành |
| --- | --- | --- |
| Tuyến, quyền | Có (đọc mã 2026-11-18) — `src/FE/src/app/platform/quan-tri/nhat-ky-hoat-dong/nhat-ky-hoat-dong.routes.ts`: hai tuyến (`''`, `':id'`), cả hai chuỗi `permissionGuard('core.audit.read')` | Chưa so tiền tố `/quan-tri/nhat-ky-hoat-dong` ở tuyến cha |
| Danh sách: khối lưới, bộ lọc, chip | Có (đọc mã 2026-11-18) — `pages/danh-sach/danh-sach-nhat-ky.page.html`: chuỗi `<core-data-grid`, `<core-filter`, `<core-date-range-picker`, chuỗi `<core-chip-khoa [chips]="loc.chipCoDinh()" />` rồi `<core-filter-chips`; `state/loc-nhat-ky.store.ts` giữ điều kiện lọc | Chưa so từng câu chữ, thứ tự cột, ca khoảng thời gian quá trần với mục *Danh sách* |
| Chi tiết | Có (đọc mã 2026-11-18) — `pages/chi-tiet/chi-tiet-nhat-ky.page.html`: chuỗi `<core-object-page navigation="anchors">`, chuỗi `variant="record-not-found"`; `chi-tiet-nhat-ky.page.ts`: chuỗi `const MA_KHONG_TIM_THAY = 'CORE.AUDIT_LOG.NOT_FOUND';`; khối giá trị trước, sau ở `components/khoi-gia-tri-nhat-ky/` | Chưa so từng câu chữ và ca lỗi tải |
| Nhãn thao tác, loại đối tượng; câu lỗi | Có khoá (đọc `src/FE/public/i18n/vi.json` 2026-11-18): chuỗi `"enter": "Vào làm việc trong đơn vị"`, chuỗi `"NOT_FOUND": "Không tìm thấy dòng nhật ký này."` dưới `AUDIT_LOG` | Câu mới còn *Chờ duyệt:* — người dùng duyệt khi thử tay |
| BE: hai endpoint | Có (đọc mã 2026-11-18) — `src/BE/Core/CoreAndSkill.Core.Web/Controllers/AuditLogsController.cs`, chuỗi `[RequirePermission(CorePermissions.AuditRead)]`; thẻ hợp đồng [audit-logs.md](../../contracts/audit-logs.md) | Chưa gọi thử thật |

Người có quyền xem nhật ký đọc **ai đã làm gì, lúc nào, trên đối tượng nào** trong đơn vị đang làm việc — chỉ đọc. Hai màn: **danh sách** lọc theo khoảng thời gian, người làm, loại thao tác; **chi tiết** một dòng với giá trị trước và sau, địa chỉ IP, mã truy vết. Vào chi tiết từ liên kết ở ô *Thời điểm*, quay lại bằng nút quay lại về đúng danh sách cũ. Nghiệp vụ: ADR-0161, [N6](../../luong/N6-nhat-ky-kiem-toan.md), cột của bảng nhật ký ở [schema-core.md](../../database/schema-core.md) §9.4 — không chép lại. Thẻ hợp đồng của hai endpoint do lô tài liệu của ADR-0161 viết; tới khi có thẻ, tên tham số và trường đọc ở ADR-0161 quyết định 1–2.

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md))
> **Quyền:** `core.audit.read` cho cả hai màn — một khoá nối mục menu, tuyến và hai endpoint (ADR-0161 quyết định 7; khoá khai ở [ADR-0159](../../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 3). Không khoá ghi nào: màn chỉ đọc. Guard theo [fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §1. Tài khoản vận hành vào được khi đang làm việc ở một đơn vị (ADR-0161 quyết định 3).

**Mục menu:** nhóm *Quản trị*, đứng sau *Vai trò*; mã mục `quan-tri-nhat-ky-hoat-dong`; tuyến `/quan-tri/nhat-ky-hoat-dong`; nhãn là khoá `menu.quan-tri-nhat-ky-hoat-dong`; icon tên ổn định `history` (mục *Icon*). Menu là dữ liệu máy chủ seed ([meta-menu.md](../../contracts/meta-menu.md) §1.3) — spec này cấp tên icon và câu nhãn, không dựng menu.

---

## Danh sách (`/quan-tri/nhat-ky-hoat-dong`)

### Sơ đồ bố cục

```text
- Khung ứng dụng — 00-khung-ung-dung.md
  - main — màn lấp đúng chiều cao main nên main không cuộn — chỉ thân lưới cuộn; màn quá thấp thì main cuộn (ListScreen.md §4)
    - trang [coreFill]; khe giữa các khối --core-space-section-sm
      - PageHeader — title + description; KHÔNG nút, KHÔNG đường dẫn (danh sách cấp một)
      - core-data-grid fill — khối danh sách, một khung (DataGrid.md); KHÔNG cột chọn, KHÔNG cột hành động
        - Toolbar placement="attached" — một hàng cao cố định, chỉ chế độ thường
          - nhóm trái, theo thứ tự:
            - ô tìm — config.search → searchText; gửi lên API là tham số actor (mục *Quyết định bố cục* hàng 1); Esc xoá
            - nút Bộ lọc — filterTemplate: core-filter, số trên nút = số điều kiện người dùng đặt; panel:
                - FormField bắt buộc "Khoảng thời gian" — core-date-range-picker, max = hôm nay
                - FormField "Loại thao tác" — core-combobox một giá trị, clearable, searchMode local
                - chân panel: "Xoá hết" · "Áp dụng" (Filter.md)
            - chip — chipsTemplate: core-chip-khoa "Thời gian: …" LUÔN có, không gỡ được;
                rồi core-filter-chips: "Thao tác: …" khi đã chọn loại thao tác
          - nhóm phải: TRỐNG — không nút chính, không Nhập, Xuất, Cài đặt cột, chế độ xem, hành động hàng loạt
        - vùng cuộn — thẻ <table> thật, vùng cuộn DUY NHẤT; tiêu đề dính; cột Thời điểm ghim trái;
            hàng một dòng, chữ dài cắt "…" kèm MỘT Tooltip ủy quyền cho cả thân
          - cột:
            - Thời điểm — occurredAt, identifier, KHÔNG sortable; coreDate { time: true }, bề rộng cố định;
                ô là <a routerLink> → /quan-tri/nhat-ky-hoat-dong/:id, queryParamsHandling preserve
            - Người làm — actorDisplay nguyên chữ; isCrossTenant → Tag tông none (không icon) "Đơn vị khác" sau tên
            - Thao tác — nhãn dịch của actionCode; thiếu nhãn → mã thô
            - Đối tượng — targetDisplay; null → targetId; grow
        - emptyTemplate: EmptyState no-results cỡ sm — hai ca (mục Trạng thái)
        - errorTemplate: EmptyState error cỡ sm, nút "Thử lại" trong khe [coreEmptyActions]
        - đang tải: lần đầu hàng giữ chỗ sau khoảng trễ LW14, các lần sau dòng cũ mờ; không dời khung
        - Pagination — đáy khung: số trang, cỡ trang 20 · 50 · 100 (mặc định 20), dòng "a–b / N"; cao cố định
```

Thứ tự gọi API: `GET /api/v1/core/audit-logs` với `page`, `pageSize`, `sortBy=occurredAt`, `sortDescending=true`, `from`, `to` luôn có; `actor` khi ô tìm có chữ; `actionCode` khi đã chọn loại thao tác (ADR-0161 quyết định 1). Request **không** mang `MAN_TU_HIEN_LOI` — như danh sách ở [11-vai-tro.md](./11-vai-tro.md): interceptor hiện hộp thông báo lỗi, lưới vào `error`.

| Quyết định bố cục | Căn cứ |
| --- | --- |
| 1 · **Ô tìm mang bộ lọc *người làm*.** API không có `searchText`; tham số `actor` khớp một phần, không phân biệt hoa thường, trên tên đăng nhập lúc ghi — đúng hành vi của một ô tìm, và khuôn danh sách đòi ô tìm luôn có. Ô tìm áp ngay khi gõ; khoảng thời gian và loại thao tác ở panel, áp bằng nút — không trộn hai kiểu trên một trường. Gợi ý trong ô nói rõ tìm theo tên đăng nhập, không theo họ tên — *Cần chốt* 2 | ADR-0161 quyết định 1, 4; [ListScreen.md](../Templates/ListScreen.md) §3 dòng *Ô tìm* và điều 6; bảng dịch hàng 33 |
| 2 · **Khoảng thời gian luôn hiện thành chip chỉ đọc**, kể cả khi đang là khoảng mặc định: nó luôn chặn dữ liệu và không gỡ được — API bắt buộc. Đổi khoảng trong panel; chip mang lý do không gỡ được. Số trên nút Bộ lọc đếm khoảng **chỉ khi** khác mặc định (người dùng đã đặt) — không đếm khoảng mặc định do hệ thống áp | ADR-0161 quyết định 1; [ListScreen.md](../Templates/ListScreen.md) §3 điều 1, 2, 4; [Filter.md](../Components/Filter.md) mục *Chip chỉ đọc của Filter*, `FilterState.activeCount` |
| 3 · **Không sắp xếp do người dùng; luôn mới nhất trước.** Màn luôn gửi `sortBy=occurredAt&sortDescending=true`; cột *Thời điểm* không `sortable`. Chu trình ba bước của lưới (tăng → giảm → bỏ) có bước *bỏ* trùng thứ tự mặc định của màn, nên mở sắp xếp ra sẽ có một cú bấm không đổi gì trên màn — *Cần chốt* 4 | ADR-0161 quyết định 1; [DataGrid.md](../Components/DataGrid.md) mục *Accessibility*, dòng *Sắp xếp* |
| 4 · **Không cột chọn, không cột hành động, không nút chính, không Nhập, không Xuất.** Màn chỉ đọc và không xuất. Mục *đúng một nút chính* của danh sách kiểm ở [ListScreen.md](../Templates/ListScreen.md) §6 không áp: màn không có thao tác tạo nào — bảng §2 của khuôn chỉ đặt trần *tối đa một* | ADR-0161 quyết định 8, 10; [DataGrid.md](../Components/DataGrid.md) mục *Chọn nhiều dòng* |
| 5 · **Không chế độ xem, không Cài đặt cột.** Màn mở khi cần tra một việc, không phải màn làm hằng ngày; bốn cột cố định. Chế độ xem đã lưu sẽ phải mang một khoảng thời gian tương đối — hợp đồng chế độ xem không có kiểu đó | [ListScreen.md](../Templates/ListScreen.md) §3 dòng *Chế độ xem*, *Cài đặt cột* |
| 6 · **Lối vào chi tiết là liên kết ở ô *Thời điểm*** — ô định danh của dòng. Người dùng nói *bấm một dòng thì xem chi tiết*; `DataGrid` hôm nay chỉ có liên kết ở ô định danh, không bấm cả dòng — cùng câu hỏi với [11-vai-tro.md](./11-vai-tro.md) *Cần chốt* 7, không mở câu thứ hai | [DataGrid.md](../Components/DataGrid.md) mục *Do / Don't*; [Icons.md](../Icons.md) §2 |
| 7 · **Chi tiết là trang riêng, không hộp thoại.** Một dòng có chín trường thông tin cộng hai khối giá trị dài không có trần (mỗi khoá đã ghi là một mục) — quá ngưỡng *khoảng bảy trường* của hộp thoại; HIG `sheets` khuyên việc dài dùng cách khác, bảng dịch dịch thành *trang riêng, không ngăn kéo*; `Drawer` đã rút khỏi Core. Trang riêng còn có địa chỉ: gửi đường dẫn một dòng nhật ký cho người khác khi điều tra, và nút quay lại về đúng danh sách đã lọc | Bảng dịch hàng 66; [Dialog.md](../Components/Dialog.md) mục *Khi nào dùng*; [ObjectPage.md](../Components/ObjectPage.md) mục *Khi nào dùng*; [COMPONENTS.md](../COMPONENTS.md) §2.4 |
| 8 · Cột *Đối tượng* là cột `grow` — chữ dài nhất và hay đổi độ dài; *Thời điểm* rộng cố định vì định dạng cố định. Loại đối tượng không có cột riêng: nhãn thao tác đã nói loại ("Khoá tài khoản"); loại đầy đủ ở trang chi tiết | Người dùng chốt bốn cột 2026-11-18; [DataGrid.md](../Components/DataGrid.md) mục *Vai cột* |
| 9 · *Người làm* là tên đăng nhập lúc ghi, hiện **nguyên chữ** — kể cả dòng do hệ thống ghi mang chữ `system`; không tra họ tên. Người làm thuộc đơn vị khác (tài khoản vận hành làm hộ) mang `Tag` "Đơn vị khác" ngay sau tên | ADR-0161 quyết định 3, 4; [schema-core.md](../../database/schema-core.md) §9.4, cột `actor_display` |
| 10 · **Nhãn thao tác và nhãn loại đối tượng là khoá dịch theo mã**; thiếu khoá thì hiện mã thô — dòng của module chưa khai nhãn vẫn đọc được. Danh sách chọn của ô *Loại thao tác* dựng từ chính nhánh nhãn đã nạp: mỗi khoá lá dưới `nhatKy.thaoTac` là một mục, nhãn là câu dịch, `keywords` là mã, sắp theo nhãn bằng `Intl.Collator('vi')` — không danh mục mã thứ hai | ADR-0161 quyết định 9; [Combobox.md](../Components/Combobox.md) mục *API*, dòng `options` |
| 11 · Vào màn thì focus vào ô tìm; mở từ liên kết đã mang điều kiện (Back từ trang chi tiết, liên kết dán) thì focus vùng cuộn của lưới | [ListScreen.md](../Templates/ListScreen.md) §4; bảng dịch hàng 31, LW13 |

**Khoảng thời gian** — luật của bộ lọc bắt buộc, chung cho panel, chip và URL:

| Khoản | Quy tắc |
| --- | --- |
| Mặc định | 7 ngày gần nhất **tính cả hôm nay** theo giờ máy: ngày đầu là hôm nay lùi 6 ngày, ngày cuối là hôm nay. Tính lại mỗi lần mở màn; khoảng mặc định không lên URL (người dùng chốt 2026-11-18, ADR-0161 Q3) |
| Trần | Tối đa 366 ngày tính cả hai đầu (người dùng chốt 2026-11-18). Muốn xem lâu hơn thì xem từng khoảng |
| Đổi sang tham số API | `from` = 00:00 ngày đầu, `to` = 00:00 ngày **sau** ngày cuối, theo giờ máy, ISO 8601 kèm độ lệch múi giờ — khớp `from ≤ occurredAt < to` của ADR-0161 quyết định 1. Số ngày tính cả hai đầu không quá 366 tương đương `to − from` không quá 366 ngày, nên kiểm ở FE và ở máy chủ cho cùng một kết quả |
| Kiểm ở panel | Bấm "Áp dụng": thiếu một đầu → lỗi bắt buộc dưới ô; quá trần → lỗi quá trần dưới ô. Panel giữ mở, focus về ô, không áp, không gọi API. Ngày đầu sau ngày cuối không xảy ra: ô khoảng tự đảo hai đầu ([DatePicker.md](../Components/DatePicker.md) bảng hành vi hàng 2). Ngày sau hôm nay bị chặn trên lịch bằng `max` |
| Khoảng trên URL sai | URL mang khoảng thiếu một đầu, ngày không đọc được, đảo hay quá trần (sửa tay, liên kết cũ) → màn **không** gọi API với khoảng đó: dùng khoảng mặc định và thay URL tại chỗ — cùng cách với trang vượt trang cuối ([DataGrid.md](../Components/DataGrid.md) mục *URL*), không trang lỗi |
| "Xoá hết" trong panel · "Xoá bộ lọc" | Đưa khoảng về mặc định, bỏ loại thao tác. "Xoá bộ lọc" của khối rỗng còn xoá chữ ô tìm. Chip *Thời gian* ở lại — nó chỉ đọc |

Tham số URL: `page`, `pageSize`, từ khoá ô tìm (tên do `ListStateStore` giữ; gửi lên API là `actor`), `from`, `to` (ngày lịch `yyyy-MM-dd`, tính cả ngày cuối — đổi sang mốc giờ theo bảng trên khi gọi API), `actionCode`. Giá trị mặc định không lên URL. Đổi khoảng, loại thao tác, từ khoá hay cỡ trang thì về trang 1; "Thử lại" giữ trang đang xem; trang vượt trang cuối thì store tải trang cuối có dữ liệu một lần và `replaceUrl` ([fe-architecture.md](../../quy-uoc/fe-architecture.md) §2.8).

### Câu chữ

Mọi câu mới mang *Chờ duyệt:* ([../CLAUDE.md](../CLAUDE.md) §8). Câu không mang tiền tố: tên màn và tên bốn cột người dùng chốt 2026-11-18; khoá dùng chung đã duyệt.

| Phần tử | Câu hiển thị | Khoá i18n | Nguồn |
| --- | --- | --- | --- |
| Mục menu · tiêu đề màn · tiêu đề tab | Nhật ký hoạt động | `menu.quan-tri-nhat-ky-hoat-dong` · `nhatKy.tieuDe` | ADR-0161. Khoá menu theo dạng BE cấp ([fe-ui-conventions.md](../../quy-uoc/fe-ui-conventions.md) §5.3) |
| Mô tả dưới tiêu đề | *Chờ duyệt:* Ai đã làm gì, lúc nào, trên đối tượng nào trong đơn vị. Nhật ký chỉ xem, không sửa được. | `nhatKy.moTa` | ADR-0161 *Bối cảnh* |
| Nhãn ô tìm · placeholder (cùng một câu) | *Chờ duyệt:* Tìm theo tên đăng nhập người làm | `nhatKy.timKiem.nhan` | ADR-0161 quyết định 4 |
| Tiêu đề panel lọc (`title` của `core-filter`) | *Chờ duyệt:* Lọc nhật ký hoạt động | `nhatKy.loc.tieuDe` | [Filter.md](../Components/Filter.md) mục *API*, dòng `title` |
| Nhãn hai trường lọc | *Chờ duyệt:* Khoảng thời gian · Loại thao tác | `nhatKy.loc.khoangThoiGian` · `nhatKy.loc.loaiThaoTac` | ADR-0161 quyết định 8 |
| Placeholder ô *Loại thao tác* | *Chờ duyệt:* Gõ tên thao tác để tìm | `nhatKy.loc.loaiThaoTacGoiY` | [Combobox.md](../Components/Combobox.md) mục *API*, dòng `placeholder` |
| Chip khoảng thời gian — hai ngày qua `coreDate` | *Chờ duyệt:* Thời gian: {{tu}} – {{den}} | `nhatKy.loc.chipThoiGian` | [Filter.md](../Components/Filter.md) — nhãn chip "Tên điều kiện: giá trị" |
| Lý do chip khoảng không gỡ được (`lockReason`) | *Chờ duyệt:* Nhật ký luôn lọc theo khoảng thời gian. Đổi khoảng trong Bộ lọc. | `nhatKy.loc.lyDoChipThoiGian` | ADR-0161 quyết định 1 |
| Chip loại thao tác | *Chờ duyệt:* Thao tác: {{nhan}} | `nhatKy.loc.chipThaoTac` | — |
| Lỗi quá trần — ở panel và từ máy chủ; tham số trùng tên `messageParams` | *Chờ duyệt:* Khoảng thời gian dài tối đa {{MaxDays}} ngày. | `loi.CORE.VALIDATION.DATE_RANGE_TOO_LONG` | ADR-0161 quyết định 1 — mã dùng chung cho mọi bộ lọc khoảng ngày về sau |
| Lỗi khoảng đảo — chỉ từ máy chủ | *Chờ duyệt:* Ngày cuối phải sau ngày đầu. | `loi.CORE.VALIDATION.DATE_RANGE_INVALID` | ADR-0161 quyết định 1 |
| Lỗi thiếu khoảng | Câu của validator bắt buộc | `loi.CORE.CLIENT.VALIDATION_REQUIRED` | [fe-ui-conventions.md](../../quy-uoc/fe-ui-conventions.md) §5.3 |
| Tên truy cập của bảng (`label` của `DataGrid`) | *Chờ duyệt:* Nhật ký hoạt động của đơn vị | `nhatKy.bang.caption` | — |
| Cột | Thời điểm · Người làm · Thao tác · Đối tượng | `nhatKy.cot.thoiDiem` · `nhatKy.cot.nguoiLam` · `nhatKy.cot.thaoTac` · `nhatKy.cot.doiTuong` | Người dùng chốt 2026-11-18 |
| `Tag` người làm thuộc đơn vị khác | *Chờ duyệt:* Đơn vị khác | `nhatKy.nguoiLam.donViKhac` | ADR-0161 quyết định 3 |
| Nhãn thao tác — ô *Thao tác*, chip, ô chọn, tiêu đề trang chi tiết | Bảng *Nhãn thao tác* dưới | `nhatKy.thaoTac.<mã>` | ADR-0161 quyết định 9 |
| Nhãn loại đối tượng — trang chi tiết | Bảng *Nhãn loại đối tượng* dưới | `nhatKy.doiTuong.<loại>` | ADR-0161 quyết định 9 |
| Rỗng — khoảng mặc định, không điều kiện nào khác (tiêu đề · mô tả) | *Chờ duyệt:* Không có hoạt động nào trong {{soNgay}} ngày gần nhất · Mở Bộ lọc để chọn khoảng thời gian khác. | `nhatKy.trong.tieuDe` · `nhatKy.trong.moTa` | — |
| Rỗng — có điều kiện người dùng đặt (tiêu đề · mô tả) | *Chờ duyệt:* Không có hoạt động nào khớp điều kiện · Đổi điều kiện, hoặc xoá bộ lọc để về {{soNgay}} ngày gần nhất. | `nhatKy.khongKetQua.tieuDe` · `nhatKy.khongKetQua.moTa` | — |
| Nút xoá bộ lọc · nút thử lại | Xoá bộ lọc · Thử lại | `chung.xoaBoLoc` · `chung.thuLai` | Khoá dùng chung đã có |
| Tiêu đề khối lỗi tải danh sách | *Chờ duyệt:* Không tải được nhật ký hoạt động | `nhatKy.loi.taiThatBai` | — |
| Thân khối lỗi | Không có — interceptor hiện hộp thông báo lỗi kèm `traceId` | — | Như [11-vai-tro.md](./11-vai-tro.md) §Câu chữ |
| Nút Bộ lọc, "Xoá hết", "Áp dụng", tên nhóm chip, nút gỡ chip | Do `Filter` đọc từ khoá dùng chung — màn không khai lại | `chung.loc.*` · `chung.locChip.*` | [Filter.md](../Components/Filter.md) mục *Khoá i18n* |
| Câu đọc lên của lưới và thanh phân trang | Do `core-data-grid`, `core-pagination` đọc; màn không đặt vùng `aria-live` nào | `chung.luoi.*` · `chung.phanTrang.*` | [DataGrid.md](../Components/DataGrid.md) mục *Khoá i18n* |

`{{soNgay}}` là số ngày của khoảng mặc định — tham số, không viết số vào câu, để đổi khoảng mặc định là đổi một hằng.

**Nhãn thao tác.** Khoá là `nhatKy.thaoTac.` nối thêm **nguyên** mã thao tác; dấu chấm của mã thành tầng của khoá, như nhánh `loi` của mã lỗi — trong tệp JSON khoá lồng theo từng đoạn, đoạn đuôi giữ đúng dạng mã, không đổi sang camelCase ([fe-ui-conventions.md](../../quy-uoc/fe-ui-conventions.md) §5.3). Chữ ở cột *Nhãn* dùng lại tên hành động đã duyệt ở màn gây ra dòng đó khi có.

| Mã | Nhãn | Ghi chú |
| --- | --- | --- |
| `core.user.login` | *Chờ duyệt:* Đăng nhập | Mã mới, ADR-0161 quyết định 11 — người dùng chốt ghi đăng nhập thành công |
| `core.user.logout` | *Chờ duyệt:* Đăng xuất | Mã mới, ADR-0161 quyết định 11 |
| `core.user.session_revoke` | *Chờ duyệt:* Buộc đăng xuất | [ADR-0160](../../adr/0160-dang-xuat-xoay-security-stamp-huy-moi-phien-quan-tri-buoc-dang-xuat-mot-nguoi-khong-them-bang-phien.md); cùng chữ mục menu ở [10-nguoi-dung.md](./10-nguoi-dung.md), bỏ `…` |
| `core.user.create` | *Chờ duyệt:* Tạo người dùng | |
| `core.user.update` | *Chờ duyệt:* Sửa thông tin người dùng | Mã mới, ADR-0161 quyết định 12 |
| `core.user.delete` | *Chờ duyệt:* Xoá người dùng | |
| `core.user.lock` | *Chờ duyệt:* Khoá tài khoản | Cùng chữ nút ở [10-nguoi-dung.md](./10-nguoi-dung.md) |
| `core.user.unlock` | *Chờ duyệt:* Mở khoá tài khoản | |
| `core.user.password_change` | *Chờ duyệt:* Đổi mật khẩu | Sinh khi mật khẩu đổi, ai đổi cũng vậy — người làm cho biết tự đổi hay quản trị đặt lại |
| `core.user.role_assign` | *Chờ duyệt:* Đổi vai trò của người dùng | Gán và gỡ cùng một mã |
| `core.user.permission_bypass_renounce` | *Chờ duyệt:* Từ bỏ cờ đặc quyền | Mã mới, ADR-0161 quyết định 13; cùng chữ nút ở [03-ho-so-ca-nhan.md](./03-ho-so-ca-nhan.md) |
| `core.user.export` | *Chờ duyệt:* Xuất danh sách người dùng | |
| `core.role.create` | *Chờ duyệt:* Tạo vai trò | |
| `core.role.rename` | *Chờ duyệt:* Đổi tên vai trò | |
| `core.role.delete` | *Chờ duyệt:* Xoá vai trò | |
| `core.permission.matrix_update` | *Chờ duyệt:* Sửa quyền của vai trò | |
| `core.tenant.create` | *Chờ duyệt:* Tạo đơn vị | |
| `core.tenant.activate` | *Chờ duyệt:* Bật lại hoạt động đơn vị | Cùng chữ mục menu ở [20-don-vi.md](./20-don-vi.md) |
| `core.tenant.deactivate` | *Chờ duyệt:* Ngưng hoạt động đơn vị | Cùng chữ mục menu ở [20-don-vi.md](./20-don-vi.md) |
| `core.tenant.admin_recovery_reset` | *Chờ duyệt:* Khôi phục quản trị đơn vị | |
| `core.tenant.admin_create` | *Chờ duyệt:* Tạo quản trị đơn vị | |
| `core.tenant.seed_defaults` | *Chờ duyệt:* Bổ sung dữ liệu mặc định | |
| `core.tenant.enter` | *Chờ duyệt:* Vào làm việc trong đơn vị | [ADR-0159](../../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 19; mã đã có ở `AuditActionCodes.cs`, chuỗi `"core.tenant.enter"`. Cùng chữ mục menu ở [20-don-vi.md](./20-don-vi.md) |
| `core.tenant.leave` | *Chờ duyệt:* Thoát khỏi đơn vị đang làm việc | Như hàng trên, chuỗi `"core.tenant.leave"` |
| `core.outbox.replay` | *Chờ duyệt:* Phát lại sự kiện | |

Bảng phải phủ mọi mã thao tác của Core. Liệt kê mã đang có trong mã BE — PASS khi mọi mã in ra có một hàng ở bảng trên (mã mới của ADR-0161 chưa vào mã BE nên chỉ có ở bảng):

```bash
grep -hoE '"core\.[a-z_]+\.[a-z_]+"' src/BE/Core/CoreAndSkill.Core.Infrastructure/Persistence/Interceptors/AuditActionCodes.cs src/BE/Core/CoreAndSkill.Core.Application/Audit/IAuditTrail.cs | sort -u
```

Mã thao tác do module ghi — kể cả loại việc nhập tệp mà lệnh nhập ghi làm mã — mang nhãn trong tệp dịch của chính module, dưới cùng nhánh `nhatKy.thaoTac` (ADR-0161 quyết định 9); spec này không khai nhãn của module.

**Nhãn loại đối tượng** — khoá `nhatKy.doiTuong.` nối nguyên giá trị `targetType`, cùng luật với nhãn thao tác; thiếu khoá thì hiện giá trị thô:

| `targetType` | Nhãn |
| --- | --- |
| `core.user` | *Chờ duyệt:* Người dùng |
| `core.role` | *Chờ duyệt:* Vai trò |
| `core.tenant` | *Chờ duyệt:* Đơn vị |
| `core.job` | *Chờ duyệt:* Việc chạy nền |
| `core.outbox_message` | *Chờ duyệt:* Sự kiện chờ gửi |

Mã lỗi → chỗ hiện (câu sống ở `loi.<mã>`). Request danh sách **không** mang `MAN_TU_HIEN_LOI`; request chi tiết **mang** — trang tự hiện, lớp lỗi xuyên suốt giữ đường chung ([fe-api-client.md](../../quy-uoc/fe-api-client.md) §2.2).

| Mã | Endpoint | Hiện ở |
| --- | --- | --- |
| `CORE.VALIDATION.REQUIRED` · `CORE.VALIDATION.DATE_RANGE_INVALID` · `CORE.VALIDATION.DATE_RANGE_TOO_LONG` · `CORE.VALIDATION.FAILED` (khoá `From`, `To`, `Actor`, `ActionCode`) | danh sách | Hộp thông báo của interceptor, lưới vào `error`. Không kỳ vọng: màn kiểm khoảng trước khi gọi và thay khoảng sai trên URL bằng khoảng mặc định |
| `CORE.RATE_LIMIT.EXCEEDED` (429) | danh sách | Hộp thông báo của interceptor kèm số giây từ `Retry-After`; lưới vào `error`, thử lại được |
| Mã khác, mất kết nối | danh sách | Hộp thông báo của interceptor kèm `traceId`; lưới vào `error`, nút "Thử lại" |
| `CORE.AUDIT_LOG.NOT_FOUND` (404) — dòng không có hay thuộc đơn vị khác, một mã cho hai ca | chi tiết | Thân trang là `EmptyState` `record-not-found`; câu không phân biệt hai ca (ADR-0161 quyết định 2) |
| `CORE.RATE_LIMIT.EXCEEDED` (429) · mã khác · mất kết nối | chi tiết | Thân trang là `EmptyState` `error` cỡ md, nút "Thử lại"; `PageHeader` giữ nút quay lại |
| `CORE.AUTH.FORBIDDEN` (403) | mọi endpoint | Đường chung ở [fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §8: hộp thông báo lỗi kèm `traceId`, làm mới tập quyền; mục menu biến mất khi tập quyền mới về |

### Trạng thái

- **mặc định** (`ready`): lưới có dòng của trang, mới nhất trước; chip *Thời gian* mang khoảng đang áp; `Pagination` hiện số trang, cỡ trang, dòng "a–b / N".
- **đang tải:** lần đầu — `loading-first`: `aria-busy`, thân lưới trống cùng chiều cao vùng cuộn, hàng giữ chỗ chỉ hiện khi tải quá khoảng trễ LW14, tiêu đề cột giữ. Các lần sau (đổi trang, cỡ trang, gõ ô tìm, áp bộ lọc) — `loading`: dòng cũ giữ và mờ; khung không dời ([DataGrid.md](../Components/DataGrid.md) mục *Trạng thái*).
- **rỗng — khoảng mặc định, không điều kiện nào khác** (`empty`): `EmptyState` `no-results` cỡ sm, câu nói khoảng mặc định, **không nút** — nút Bộ lọc ngay trên. Ca *chưa có bản ghi nào* của khuôn không có ở màn này: nhật ký luôn lọc theo một khoảng thời gian, nên lưới trống luôn là *không có gì trong khoảng này*; không mời tạo mới — màn chỉ đọc.
- **rỗng — có điều kiện người dùng đặt** (`empty-filtered`: khoảng khác mặc định, chữ ở ô tìm, hay loại thao tác): `EmptyState` `no-results`, câu khác hẳn ca trên, nút secondary "Xoá bộ lọc" — xoá chữ ô tìm, bỏ loại thao tác, đưa khoảng về mặc định.
- **lỗi (lỗi tải)** (`error`): `errorTemplate` — `EmptyState` `error` cỡ sm, tiêu đề cột giữ, nút "Thử lại" tải lại đúng truy vấn cũ, giữ trang; `Pagination` giữ khung, vô hiệu. Hết phiên (401) đi đường chung.
- **trang vượt trang cuối:** store tải trang cuối có dữ liệu một lần và `replaceUrl`; không lỗi.
- **khoảng trên URL sai:** dùng khoảng mặc định, thay URL tại chỗ — bảng *Khoảng thời gian*.
- **403:** thiếu `core.audit.read` — `permissionGuard` đưa tới trang Không có quyền ([02-trang-loi.md](./02-trang-loi.md)), màn không dựng. Mất quyền giữa phiên — theo bảng mã lỗi.
- **kiểm tra dữ liệu:** chỉ ở panel lọc — lỗi dưới ô *Khoảng thời gian* theo bảng *Khoảng thời gian*, hiện khi bấm "Áp dụng"; không khối tóm tắt lỗi. Ô *Loại thao tác* không có lỗi: chữ gõ không khớp mục nào thì ô trở về giá trị đang có ([Combobox.md](../Components/Combobox.md) đoạn *Chặn giá trị tự nhập*).

### Responsive

Lưới không ẩn cột và không dồn cột xuống dòng con: tổng bề rộng cột vượt khung thì cuộn ngang trong vùng lưới, cột *Thời điểm* ghim trái ([DataGrid.md](../Components/DataGrid.md) mục *Responsive*). `Toolbar`, `Pagination` gộp theo truy vấn vùng chứa của chính chúng ([DESIGN.md](../DESIGN.md) §6.3).

| Điều kiện | Hành vi |
| --- | --- |
| Toolbar rộng | Trái: ô tìm, nút Bộ lọc, chip; phải trống — một hàng |
| Toolbar hẹp | Ô tìm co lại; ô tìm và nút Bộ lọc không bao giờ ẩn; chip tràn gộp thành chip "+N" bấm mở được, chip *Thời gian* đứng đầu nên luôn thấy ([Filter.md](../Components/Filter.md) mục *Responsive*) |
| Tổng bề rộng cột vượt khung | Cuộn ngang trong vùng lưới; không cột nào bị ẩn |
| Khung thấp hơn sàn vùng cuộn | `main` cuộn, vùng cuộn của lưới giữ sàn ([ListScreen.md](../Templates/ListScreen.md) §4) |
| Panel lọc | Lớp nổi neo dưới nút Bộ lọc theo [Filter.md](../Components/Filter.md); lịch của ô khoảng và danh sách của ô loại thao tác mở trong lớp nổi riêng, không chiếm chỗ |

**Ẩn đi đâu:** không thứ gì bị ẩn. Loại đối tượng, mã thao tác, mã đối tượng, IP, mã truy vết, giá trị trước và sau không có cột ở danh sách — chúng ở trang chi tiết.

### Icon

Theo [Icons.md](../Icons.md); màn không thêm tên mới vào bảng §5.2.

| Chỗ | Icon |
| --- | --- |
| Mục menu "Nhật ký hoạt động" | `history` (Lucide `rotate-ccw-clock`) — quy ước ngành cho lịch sử, nhật ký ([Icons.md](../Icons.md) §2 bước 2); dòng *Nhật ký hoạt động* ở §5.1. Chưa duyệt bằng mắt — *Cần chốt* 6 |
| Ô tìm · nút Bộ lọc · gỡ chip | `search` · `filter` · `decline` — do `Toolbar`, `Filter` tự mang |
| Nút lịch của ô khoảng · mở danh sách của ô loại thao tác | `calendar` · `slim-arrow-down` — do `DatePicker`, `Combobox` tự mang |
| "Thử lại" ở `errorTemplate` | Do `EmptyState` tự mang |
| Nút của thanh phân trang | Do `Pagination` tự mang |

Liên kết ở ô *Thời điểm* không có icon — lối vào bản ghi từ danh sách là liên kết chữ ([Icons.md](../Icons.md) §2).

### Ảnh màn hình

Chưa có — màn chưa dựng ở `src/FE`, không có gì để chụp.

### Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Duyệt mọi câu mang *Chờ duyệt:* của cả tệp — gồm bảng *Nhãn thao tác*, *Nhãn loại đối tượng*; lệnh tìm ở [../CLAUDE.md](../CLAUDE.md) §8 | Người dùng |
| 2 | Lọc *người làm* đặt ở **ô tìm** của thanh công cụ (áp ngay khi gõ, khớp một phần tên đăng nhập), không phải một trường trong panel Bộ lọc — mục *Quyết định bố cục* hàng 1. Giữ, hay chuyển vào panel và màn không có ô tìm (khi đó cần một hàng ngoại lệ ở [ListScreen.md](../Templates/ListScreen.md) §3)? Khuyến nghị: giữ | Người dùng |
| 3 | Bấm cả dòng để mở chi tiết — cùng câu hỏi với [11-vai-tro.md](./11-vai-tro.md) *Cần chốt* 7, trả lời một lần cho mọi màn | Người dùng (hình dạng thư viện) |
| 4 | Có cần xem **cũ trước** trong một khoảng không? Hôm nay cột *Thời điểm* không sắp xếp được, luôn mới nhất trước. Cần thì cột thành `sortable` và bước *bỏ sắp xếp* của lưới trả về mới nhất trước | Người dùng |
| 5 | Thời điểm hiện tới phút (`HH:mm dd/MM/yyyy` của `coreDate`); hai hoạt động cùng phút chỉ phân biệt bằng thứ tự dòng. Có cần giây — ít nhất ở trang chi tiết? Cần thì [Format.md](../Components/Format.md) phải có tuỳ chọn giây trước | Người dùng; `design-expert` giữ `Format.md` |
| 6 | Icon `history` (Lucide `rotate-ccw-clock`) chưa có trong nhóm hình đã duyệt bằng mắt ([Icons.md](../Icons.md) §5.2) — xem hình khi mục menu dựng | Người dùng |
| 7 | Dòng do hệ thống ghi hiện chữ `system` ở cột *Người làm*, nguyên như đã ghi. Có dịch chữ đó (ví dụ "Hệ thống") không? Dịch thì ô tìm vẫn tìm theo chữ gốc | Người dùng |

---

## Chi tiết một dòng (`/quan-tri/nhat-ky-hoat-dong/:id`)

Vào từ liên kết ở ô *Thời điểm* của danh sách, hay từ một đường dẫn dán. Mục menu *Nhật ký hoạt động* vẫn là mục đang chọn. Chỉ đọc, không hành động nào.

### Sơ đồ bố cục

```text
- Khung ứng dụng — 00-khung-ung-dung.md
  - main — cuộn dọc bình thường (không phải màn danh sách)
    - PageHeader placement="content"
      - [corePageBack] → /quan-tri/nhat-ky-hoat-dong kèm truy vấn cũ của danh sách (tuyến cha, không history.back)
      - đường dẫn "Nhật ký hoạt động" › {nhãn thao tác} — mục đầu về danh sách cũ
      - title = nhãn thao tác của dòng (thiếu nhãn → mã thô)
      - KHÔNG [corePageMeta], KHÔNG [corePageActions] — chỉ đọc
    - ObjectPage navigation="anchors" — không khối tóm tắt, không thanh chân; thanh neo: "Thông tin" · "Giá trị trước và sau"
      - ObjectPageSection id="thong-tin" "Thông tin" — Descriptions chỉ đọc, columns auto
        - Thời điểm — occurredAt, coreDate { time: true }
        - Người làm — actorDisplay nguyên chữ; isCrossTenant → Tag tông none "Đơn vị khác" sau tên
        - Thao tác — nhãn dịch; thiếu → mã thô
        - Mã thao tác — actionCode
        - Loại đối tượng — nhãn dịch của targetType; thiếu → giá trị thô
        - Đối tượng — targetDisplay; null → "—" (coreText)
        - Mã đối tượng — targetId
        - Địa chỉ IP — ipAddress; null → "—"
        - Mã truy vết — traceId; null → "—"
      - ObjectPageSection id="gia-tri" "Giá trị trước và sau"
        - core-grid columns="auto" — hai khối cạnh nhau khi đủ rộng, xếp dọc "Trước" rồi "Sau" khi hẹp
          - khối "Trước" — tiêu đề <h3>; beforeValue
              có giá trị → Descriptions columns=1: mỗi khoá cấp một là một mục, theo thứ tự trong dữ liệu
              null      → một dòng chữ --core-color-text-subtle "Không ghi giá trị trước."
          - khối "Sau" — như khối "Trước", với afterValue
```

Dữ liệu lúc mở trang: `GET /api/v1/core/audit-logs/{id}` mang `MAN_TU_HIEN_LOI` (ADR-0161 quyết định 2). Không lời gọi nào khác; nhãn đến từ tệp dịch đã nạp.

**Giá trị trước và sau hiện thế nào** — một cách chung cho mọi mã, không bộ vẽ riêng cho từng mã, đúng như đã ghi, không che, không dịch (ADR-0161 quyết định 5, 8):

| Giá trị JSON | Hiện |
| --- | --- |
| Đối tượng ở gốc | Mỗi khoá cấp một là một mục của `Descriptions`; nhãn mục là **tên khoá nguyên chữ** — dữ liệu, không qua khoá dịch |
| Chuỗi | Nguyên chữ; chuỗi rỗng → "—" (`coreText`) |
| Số, `true`, `false`, `null` | Chữ JSON của nó — `42`, `true`, `false`, `null`; không định dạng số, không đổi thành "Có/Không" |
| Mảng, đối tượng lồng | Chữ JSON gọn trên một dòng; giá trị dài xuống dòng ở mọi vị trí như mọi giá trị của `Descriptions` |
| Gốc không phải đối tượng (mảng, chuỗi, số) | Một mục duy nhất, nhãn "Giá trị", chữ JSON |

| Quyết định | Căn cứ |
| --- | --- |
| `ObjectPage` hai phần có thanh neo — một dòng nhật ký có hai phần đọc khác nhau (thông tin của lần làm, dữ liệu đã ghi); cùng khuôn với trang chi tiết người dùng, vai trò. Không thanh chân, không hành động: chỉ đọc | [ObjectPage.md](../Components/ObjectPage.md) mục *Khi nào dùng*, *Biến thể* |
| Hai khối "Trước", "Sau" cạnh nhau bằng `core-grid` `auto` để mắt so được hai giá trị của cùng một khoá; mỗi khối một `Descriptions` một cột. Không dựng bảng so sánh ba cột *Khoá · Trước · Sau*: `DataGrid` dành cho danh sách phía máy chủ, Core không có component bảng nhỏ — so sánh theo khoá là việc của một bộ vẽ riêng, ngoài bản tối giản | ADR-0161 quyết định 8, hàng *Chi tiết hiện JSON chung* của *Hệ quả*; [Descriptions.md](../Components/Descriptions.md); [Layout.md](../Components/Layout.md) |
| Hôm nay hầu hết dòng không có giá trị trước — chưa đường ghi nào điền; khối "Trước" hiện câu *không ghi*, không ẩn, để người đọc biết đó là dữ liệu chứ không phải lỗi tải | ADR-0161 *Hiện trạng*, hàng `before_value` |
| Câu *không tìm thấy* không nói dòng có tồn tại ở đơn vị khác hay không | ADR-0161 quyết định 2 |

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề tab | *Chờ duyệt:* Chi tiết hoạt động | `nhatKy.chiTiet.tieuDeTab` |
| Tiêu đề trang · mục cuối của đường dẫn | Nhãn thao tác của dòng — bảng *Nhãn thao tác* ở mục Danh sách | `nhatKy.thaoTac.<mã>` |
| `aria-label` nút quay lại · mục đầu của đường dẫn | *Chờ duyệt:* Quay lại nhật ký hoạt động · Nhật ký hoạt động | `nhatKy.chiTiet.quayLai` · `nhatKy.tieuDe` |
| Tiêu đề hai phần, nhãn hai neo | *Chờ duyệt:* Thông tin · Giá trị trước và sau | `nhatKy.chiTiet.phanThongTin` · `nhatKy.chiTiet.phanGiaTri` |
| Nhãn trường dùng lại tên cột | Thời điểm · Người làm · Thao tác · Đối tượng | `nhatKy.cot.thoiDiem` · `nhatKy.cot.nguoiLam` · `nhatKy.cot.thaoTac` · `nhatKy.cot.doiTuong` |
| Nhãn trường mới | *Chờ duyệt:* Mã thao tác · Loại đối tượng · Mã đối tượng · Địa chỉ IP · Mã truy vết | `nhatKy.chiTiet.maThaoTac` · `nhatKy.chiTiet.loaiDoiTuong` · `nhatKy.chiTiet.maDoiTuong` · `nhatKy.chiTiet.diaChiIp` · `nhatKy.chiTiet.maTruyVet` |
| `Tag` người làm thuộc đơn vị khác | Như mục Danh sách | `nhatKy.nguoiLam.donViKhac` |
| Tiêu đề hai khối giá trị | *Chờ duyệt:* Trước · Sau | `nhatKy.chiTiet.truoc` · `nhatKy.chiTiet.sau` |
| Khối không có giá trị | *Chờ duyệt:* Không ghi giá trị trước. · Không ghi giá trị sau. | `nhatKy.chiTiet.khongCoTruoc` · `nhatKy.chiTiet.khongCoSau` |
| Nhãn mục khi gốc không phải đối tượng | *Chờ duyệt:* Giá trị | `nhatKy.chiTiet.giaTri` |
| Không tìm thấy — tiêu đề · mô tả · liên kết | *Chờ duyệt:* Không tìm thấy dòng nhật ký này · Dòng không có trong nhật ký của đơn vị đang làm việc. · Về nhật ký hoạt động | `nhatKy.chiTiet.khongTimThay` · `nhatKy.chiTiet.khongTimThayMoTa` · `nhatKy.chiTiet.veDanhSach` |
| Lỗi tải — tiêu đề · nút | *Chờ duyệt:* Không tải được dòng nhật ký · Thử lại | `nhatKy.chiTiet.loiTai` · `chung.thuLai` |
| Câu của mã `CORE.AUDIT_LOG.NOT_FOUND` — câu dùng chung của mã, khai ở nhánh `loi` ([fe-ui-conventions.md](../../quy-uoc/fe-ui-conventions.md) §5.3); thân trang khi không tìm thấy dùng hai khoá `nhatKy.chiTiet.khongTimThay*` ở hàng trên | *Chờ duyệt:* Không tìm thấy dòng nhật ký này. | `loi.CORE.AUDIT_LOG.NOT_FOUND` |
| Tên khoá trong giá trị trước, sau | Dữ liệu, **không** qua khoá dịch | — |

Mã lỗi → chỗ hiện: bảng ở mục Danh sách, hàng *chi tiết*.

### Trạng thái

- **mặc định:** đầu trang đủ; phần *Thông tin* chín mục; phần *Giá trị trước và sau* hai khối — mỗi khối là `Descriptions` hay câu *không ghi*.
- **đang tải:** `PageHeader` hiện nút quay lại ngay, tiêu đề chờ (`loading` của [PageHeader.md](../Components/PageHeader.md)); thân trang dưới `BusyIndicator` `overlay`, chỉ hiện khi chờ quá khoảng trễ LW14 ([BusyIndicator.md](../Components/BusyIndicator.md)). Không skeleton: hình dạng hai khối giá trị không biết trước.
- **rỗng:** không áp dụng cho trang — một dòng nhật ký luôn có thời điểm, người làm, thao tác. Khối giá trị trống không phải trạng thái rỗng của trang: nó hiện câu *không ghi*.
- **lỗi:** theo bảng mã lỗi — không tìm thấy thay cả thân trang bằng `EmptyState` `record-not-found` cỡ md kèm liên kết "Về nhật ký hoạt động" (`<a coreButton routerLink>` về danh sách cũ); lỗi tải là `EmptyState` `error` cỡ md, nút "Thử lại" tải lại đúng dòng đó. `PageHeader` giữ nút quay lại; tiêu đề là tiêu đề tab.
- **kiểm tra dữ liệu:** không áp dụng — trang không có form.
- **403:** thiếu `core.audit.read` — `permissionGuard` đưa tới trang Không có quyền, trang không dựng; mất quyền giữa phiên — đường chung.

### Responsive

| Điều kiện | Hành vi |
| --- | --- |
| Rộng | Đầu trang một hàng; phần *Thông tin* chia cột theo bề rộng của chính `Descriptions`; hai khối "Trước", "Sau" cạnh nhau |
| Hẹp | Thanh neo cuộn ngang; `Descriptions` một cột; khối "Trước" xếp trên khối "Sau" — `core-grid` `auto` quyết theo bề rộng của chính nó, không theo điểm ngắt viewport ([Layout.md](../Components/Layout.md) mục *Biến thể*) |
| Giá trị dài | Xuống dòng ở mọi vị trí, không cuộn ngang, không cắt |

**Ẩn đi đâu:** không thứ gì bị ẩn.

### Icon

Theo [Icons.md](../Icons.md); trang không thêm tên mới. Nút quay lại `nav-back` do `PageHeader` mang; hình của `EmptyState` do chính nó mang.

### Ảnh màn hình

Chưa có — màn chưa dựng ở `src/FE`, không có gì để chụp.

### Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Câu *Chờ duyệt:* của mục này — gom ở *Cần chốt* 1 của mục Danh sách | Người dùng |
| 2 | Hiện giây ở *Thời điểm* — *Cần chốt* 5 của mục Danh sách | Người dùng |

---

## Ngoại lệ so với nguồn hình thức

Không có. Chuẩn đo là các trang HIG của khuôn danh sách — `lists-and-tables`, `toolbars`, `search-fields` — đã dịch theo bảng dịch; ba chỗ khác HIG (ô tìm đứng đầu thanh công cụ, phân trang ở đáy khung, focus vào ô tìm lúc vào màn) là luật web LW13 ([DESIGN.md](../DESIGN.md) §1.1), không lặp ở đây ([ListScreen.md](../Templates/ListScreen.md) §8).

## Lịch sử quyết định

| Quyết định | Nội dung |
| --- | --- |
| Viết spec (2026-11-18, ADR-0161; người dùng chốt tuyến, quyền, cột, bộ lọc, khoảng 7 ngày, trần 366 ngày, xem chi tiết, chỉ đọc, không xuất) | Danh sách theo khuôn danh sách; chi tiết là trang riêng — lý do ở mục *Quyết định bố cục* hàng 7; icon menu `history` |
| 2026-11-18 (lượt dọn sau thi công) | Nhãn `📐` cấp tệp → `🚧`; thêm bảng *Có thật hôm nay*; thêm hai nhãn thao tác `core.tenant.enter`, `core.tenant.leave` và câu `loi.CORE.AUDIT_LOG.NOT_FOUND`, đều *Chờ duyệt:* | Mã hai màn đã về (đọc mã 2026-11-18); mã `core.tenant.enter`, `core.tenant.leave` đã có ở `AuditActionCodes.cs` nên bảng *Nhãn thao tác* phải phủ chúng |
