---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Trung tâm dạy thêm — Trang chủ doanh thu — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-27, thay mục *Báo cáo nhanh* của [42-trung-tam-diem-danh-hoc-phi-bao-cao.md](./42-trung-tam-diem-danh-hoc-phi-bao-cao.md) (đã bỏ — Q-66, Q-67). **Mã đã về 2026-11-27** (`frontend-expert`; đọc mã 2026-11-27, bảng *Có thật hôm nay → sẽ thành* ngay dưới): trang chủ ở `src/FE/src/app/modules/trung-tam/home/`, cùng component `core-chart` ([Chart.md](../Components/Chart.md), theo [ADR-0174](../../adr/0174-bieu-do-core-boc-echarts-nap-dong-chi-canvas.md)). Chưa chạy test, chưa xem bằng mắt, chưa đối chiếu trọn từng mục, nên `verified:` giữ `chua-doi-chieu`. Người dùng đã chốt 2026-11-27 bảng màu biểu đồ (tông đậm, ≥ 3:1), chuyển động, một cỡ chiều cao, nút "Xem bảng số" — *Cần chốt* 1. Mục nào không có tên trong bảng thì chưa ai đối chiếu với mã.

**Có thật hôm nay → sẽ thành** (đọc mã 2026-11-27, đường dẫn dưới `src/FE/src/app/modules/trung-tam/home/` trừ khi ghi khác; neo bằng chuỗi tìm được trong tệp):

| Mục trong spec | Có thật hôm nay | Sẽ thành |
| --- | --- | --- |
| Nối vào `CORE_HOME`; chọn dashboard hay trang chào Core lúc dựng component | `src/FE/src/app/app.config.ts`, chuỗi `provideCoreHome(TRANG_CHU_DU_AN),`; `pages/home/home.page.ts`, chuỗi `selector: 'app-trung-tam-home',`, chuỗi `this.auth.laVanHanhHeThong() && this.auth.nguoiDung()?.workingTenant !== true` | — |
| Địa chỉ cũ `/trung-tam/reports` chuyển hướng về `/trang-chu` | `src/FE/src/app/modules/trung-tam/trung-tam.routes.ts`, chuỗi `{ path: 'reports', pathMatch: 'full', redirectTo: '/trang-chu' }` | — |
| Đầu trang, chọn tháng ở `[corePageActions]`, hai nút `coreIconButton` có `aria-disabled` | `pages/home-dashboard/home-dashboard.page.html`, chuỗi `<core-page-header`, chuỗi `<div corePageActions>`; `components/home-month-picker/home-month-picker.component.html`, chuỗi `coreIconButton`, chuỗi `[attr.aria-disabled]="canPrev() ? null : 'true'"` | Chưa đo focus chuyển sang nút còn lại ở biên (*Cần chốt* 8) — `test-engineer` |
| Dải năm thẻ `core-card` + `core-stat`, `core-grid` 10 cột | `components/home-stat-grid/home-stat-grid.component.html`, chuỗi `<core-grid [columns]="10" gap="md">`, chuỗi `[fullValue]="card?.fullValue ?? null"` | — |
| Số tiền rút gọn, `fullValue` | `state/home-stats.ts`, chuỗi `export function moneyParts(`: dưới 1 triệu đủ đồng, từ 1 triệu `displayNumber` một chữ số thập phân cộng nhãn `chung.dinhDang.soGon.*`, từ 1 tỷ "tỷ" | Chưa đo ca nửa (204,65) và ngưỡng 999.999, 1 tỷ — spec `state/home-stats.spec.ts` có, chưa chạy |
| Bốn biểu đồ trong `core-card` có `title`, `core-grid` 12 cột; khối nợ chỉ vẽ khi có quyền | `pages/home-dashboard/home-dashboard.page.html`, chuỗi `<core-grid [columns]="12" gap="md">`, chuỗi `@if (canViewDebts()) {`; `components/home-chart-card/home-chart-card.component.html`, chuỗi `<core-chart` | — |
| Ánh xạ màu môn theo `subjects[]` | `state/home-colors.ts`, chuỗi `export function subjectToneMap(`, chuỗi `export const UNKNOWN_SUBJECT_TONE: ChartTone = 'neutral';` | — |
| Chú giải môn của khối theo lớp do màn dựng | `components/home-subject-legend/home-subject-legend.component.ts`, chuỗi `selector: 'app-home-subject-legend',`; `state/home-charts.ts`, chuỗi `legend: 'none',` | — (quyết 2026-11-27; `Chart.md` mục API dòng `legend`) |
| Bảng nợ: `DataGrid` không Toolbar, mười dòng một trang, "Xem tất cả" ở hàng đầu khối | `components/home-debt-block/home-debt-block.component.html`, chuỗi `[toolbarConfig]="null"`, chuỗi `[pageSize]="20"`, chuỗi `<a coreButton variant="ghost" size="sm"`; không bọc `core-card` | Sàn chiều cao vùng cuộn chưa xem bằng mắt (*Cần chốt* 10) |
| Khung ngoài đặt lại ba đệm | `pages/home/home.page.scss`, chuỗi `padding-block-start: var(--core-page-header-padding-block-start`, chuỗi `padding-inline: var(--core-layout-page-padding-inline);` | Mục *Quyết định bố cục*, dòng *Khung ngoài*; đề xuất sửa Core ở *Cần chốt* 11 |
| Câu chữ `trungTam.trangChu.*` | `src/FE/public/i18n-app/vi.json`, chuỗi `"trangChu": {`, chuỗi `"moneyFull": "{{soTien}} đồng",` | Câu còn `*Chờ duyệt:*`; câu mã tự viết nay có ở bảng *Câu chữ* |

**Bố cục theo bản xem trước người dùng đã xem 2026-11-27** (không lưu trong git — chỉ là đầu vào bố cục, không phải nguồn). Nhiều chi tiết của bản đó đã bỏ theo nghiệp vụ: cột "Quá hạn", đường mục tiêu đi học, bảng theo lớp, xuất tệp. **Nghiệp vụ thắng bản xem trước** khi hai bên khác nhau; chỗ spec khác bản xem trước nằm ở *Cần chốt*.

Một màn, chỉ đọc: trang chủ của trung tâm — chọn tháng, năm thẻ số liệu, bốn biểu đồ, một bảng học sinh còn nợ. **Mọi người dùng của đơn vị trung tâm** thấy màn này ngay sau đăng nhập, không cần quyền riêng (người dùng đổi Q-53 2026-11-27); riêng bảng nợ cần quyền xem học phí. Tài khoản vận hành khi chưa làm việc trong một đơn vị không có dữ liệu trung tâm nào để hiện nên thấy **trang chào của Core** ([04-trang-chu.md](./04-trang-chu.md)) — Q-73, người dùng duyệt 2026-11-27; cơ chế ghép ở [ADR-0175](../../adr/0175-nhanh-du-an-tong-quan-trang-chu-mo-cho-moi-nguoi-dung-don-vi-bang-authenticated-only-go-khoa-reports.md). Màn không có màn con, không ghi gì, không bảng riêng (`TC-BR-01`); lối ra duy nhất là liên kết "Xem tất cả" sang danh sách nợ ở Học phí ([42-…](./42-trung-tam-diem-danh-hoc-phi-bao-cao.md) mục Học phí).

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); đường dẫn `/trang-chu` — chỗ của trang chào Core, dự án thay bằng seam `CORE_HOME` ([fe-architecture.md](../../quy-uoc/fe-architecture.md) §2.5). Mục menu của trang chủ không có (lối tắt về chỗ đang đứng vô nghĩa — [04-trang-chu.md](./04-trang-chu.md))
> **Quyền** (theo [ADR-0175](../../adr/0175-nhanh-du-an-tong-quan-trang-chu-mo-cho-moi-nguoi-dung-don-vi-bang-authenticated-only-go-khoa-reports.md)): trang chủ doanh thu (thẻ, biểu đồ) **không xét khoá nào** — mọi người dùng của đơn vị thấy (Q-53 đổi 2026-11-27; quyền `trung-tam.reports` gỡ hẳn). Khối học sinh còn nợ hiện khi phiên có hành động *Xem khoản phải thu và công nợ* của menu Học phí — tên khoá ở [`hoc-phi/business-rules.md`](../../../spec/trung-tam-day-them/hoc-phi/business-rules.md), không chép ở đây. Trang chào Core chỉ cho tài khoản vận hành chưa vào đơn vị. Bảng *Phân quyền theo hành động* cuối tệp

**Nguồn nghiệp vụ của cả tệp:** [`trang-chu/business-rules.md`](../../../spec/trung-tam-day-them/trang-chu/business-rules.md) (`TC-US-01…07`, `TC-BR-01…10`), các quyết định Q-53…Q-68 ở [`README.md`](../../../spec/trung-tam-day-them/README.md) §8 mục J, luật chung `CH-`. Định nghĩa số liệu không chép lại: `BC-BR-02`, `BC-BR-04`, `BC-BR-05` ở [`bao-cao/`](../../../spec/trung-tam-day-them/bao-cao/business-rules.md), `HP-BR-05`, `HP-BR-13` ở [`hoc-phi/`](../../../spec/trung-tam-day-them/hoc-phi/business-rules.md). Tệp `ui-spec.md` của menu này chưa có; dữ liệu hiện và thao tác lấy thẳng từ các mục trên, chỗ không đủ để quyết giao diện ghi ở *Cần chốt*.

**Hợp đồng API:** card [`docs/contracts/du-an/reports.md`](../../contracts/du-an/reports.md) — một lời đọc `overview` cho thẻ và biểu đồ (kèm `subjects[]`: mọi môn chưa xoá, đã sắp theo tên rồi id) và lời đọc riêng của khối nợ, giữ quyền xem học phí; `subjects[]` chưa có ở mã (📐). Spec này không đặt tên trường; `backend-expert` thi công theo card.

---

## Lựa chọn giao diện đề xuất cho lượt này

Các lựa chọn không hiển nhiên, gom một chỗ để người dựng và người review thấy. Chưa lựa chọn nào có lời duyệt riêng của người dùng ngoài việc đã xem bản xem trước; lựa chọn nào lệch bản xem trước hay nghiệp vụ thì có hàng ở *Cần chốt*.

- **Không dựng component mới.** Thẻ số liệu là `core-card` không `title` chứa một `core-stat` ([Card.md](../Components/Card.md), mục *`core-stat`*); khối biểu đồ là `core-card` có `title` chứa `Chart`; chọn tháng ghép từ nút `coreIconButton` của [Button.md](../Components/Button.md) và một nhãn chữ trong `[corePageActions]`; lưới là `core-grid` cộng `[coreSpan]` ([Layout.md](../Components/Layout.md)). Chọn tháng **không** dùng `select[coreInput]` như ô Tháng cũ của Báo cáo: nghiệp vụ nói *lùi, tiến từng tháng* (`TC-US-02`) và chỉ có điều khiển này đổi dữ liệu (`TC-AC-02.6`).
- **Chọn tháng đặt ở hành động của `PageHeader`**: từ 600px nằm trong thẻ thanh đầu, trước nút giao diện; dưới 600px đầu trang về vùng nội dung ([AppShell.md](../Components/AppShell.md) mục *Thẻ thanh đầu*). Đúng khuôn màn không danh sách ([PageHeader.md](../Components/PageHeader.md) bảng *Khi nào dùng*, dòng *Màn chi tiết, hồ sơ, cấu hình*).
- **Màn là tập khối độc lập**, mỗi khối có trạng thái riêng — khối biểu đồ, thẻ số liệu, biểu đồ bằng `state` của `core-card`; khối bảng nợ bằng `state` của `DataGrid`. Lý do: khối công nợ có quyền riêng và có thể hỏng hay ẩn riêng (Q-54); khối nào chưa có dữ liệu không được kéo cả trang theo.
- **Mọi biểu đồ có bảng số liệu tương đương** cho công nghệ trợ giúp và cho người cần đọc số chính xác; cách vẽ và hiện bảng ở spec [`Chart`](../Components/Chart.md): bảng ẩn cho trình đọc màn hình và nút "Xem bảng số" mở bảng nhìn thấy ở mọi bề rộng (người dùng chốt 2026-11-27). Màu chuỗi là tông đậm đạt 3:1 ([`Chart.md`](../Components/Chart.md) mục *Bảng màu biểu đồ*), vẫn không đứng một mình: mọi phần đi kèm tên và số bằng chữ.
- **Số liệu của tháng M ở mọi khối là một con số** (`TC-BR-02`): thẻ Đã thu và cột Đã thu của tháng M trong biểu đồ 12 tháng, tổng các lát cơ cấu theo môn cùng đọc một nguồn; màn không tự cộng lại ở FE.

---

## Trang chủ doanh thu (`/trang-chu`)

### Sơ đồ bố cục

```text
- Khung ứng dụng — 00-khung-ung-dung.md
  - main — vùng nội dung: đệm ngang --core-layout-page-padding-inline; đệm dọc --core-space-section-md cả trên lẫn dưới
           (AppShell.md mục Kích thước); cuộn theo nội dung (màn nhiều khối, không phải màn danh sách lấp chiều cao)
    - PageHeader — title "Trang chủ" + description; hành động [corePageActions] là chọn tháng
        (từ 600px hiện trong thẻ thanh đầu; dưới 600px ở đầu vùng nội dung — AppShell.md mục Thẻ thanh đầu)
      - [corePageActions] — chọn tháng, một nhóm role="group" có tên:
          nút coreIconButton ghost "Tháng trước" (icon slim-arrow-left) — nhãn tháng "Tháng {MM/yyyy}" (chữ, không bấm được,
          --core-typography-label-md-*, số đều chữ) — nút coreIconButton ghost "Tháng sau" (icon slim-arrow-right)
          "Tháng trước" không bấm được ở tháng cũ nhất (24 tháng trước tháng hiện tại); "Tháng sau" không bấm được ở tháng hiện tại (Q-59)
    - vùng báo trạng thái ẩn thị giác (aria-live="polite") — đọc tháng đang xem sau mỗi lần đổi tháng
    - trang — cột, khe giữa các khối --core-space-section-sm
      - dải thẻ số liệu — core-grid columns="10" gap="md"; mỗi thẻ [coreSpan] { base: 10, sm: 5, lg: 2 }
          (một cột → hai cột → năm cột theo bề rộng lưới)
        - core-card (không title) → core-stat "Đã thu" — icon wallet, iconTone brand; value tiền theo Q-71 (người dùng chốt 2026-11-27) — từ 1 triệu rút gọn: số chia cho một triệu (từ 1 tỷ, hay khi làm tròn chạm 1.000 triệu: cho một tỷ) và **luôn một chữ số thập phân** — "10,0 triệu ₫", "204,6 triệu ₫", "1,2 tỷ ₫" (`TC-AC-01.1`) — ghép bằng `Format` `displayNumber` cộng nhãn `chung.dinhDang.soGon.*`, **không** dùng `displayMoney` kiểu gọn vì nó cắt số 0 cuối ("10 triệu"); **dưới 1 triệu hiện đủ đồng** bằng `displayMoney` thường ("850.000 ₫"), khi đó không cần `fullValue`; số đủ đồng ở lời chú khi rê chuột và trong tên truy cập (Cần chốt 4); delta + trend; caption
        - core-card (không title) → core-stat "Phải thu" — icon receipt, iconTone cat-2; value tiền rút gọn như trên; deltaTone luôn neutral
        - core-card (không title) → core-stat "Còn nợ" — icon expense-report, iconTone danger; value tiền rút gọn như trên; tăng là xấu (deltaTone negative)
        - core-card (không title) → core-stat "Học sinh đang học" — icon group, iconTone cat-3; KHÔNG delta; caption nói đó là số hiện tại
        - core-card (không title) → core-stat "Tỉ lệ đi học" — icon accept, iconTone cat-4; value phần trăm; delta bằng điểm phần trăm
      - lưới biểu đồ — core-grid columns="12" gap="md"
        - core-card headingLevel 2, title "Doanh thu 12 tháng", subtitle  — [coreSpan] { base: 12, lg: 8 }
          - Chart loại cột đôi: mỗi tháng hai cột — Đã thu tông `series-1`, Phải thu tông `neutral` (một `series-<n>` cộng một `neutral`, Chart.md quy tắc d); 12 tháng kết thúc ở tháng đang chọn (cửa sổ trượt);
              tháng đang chọn phân biệt với các tháng còn lại không chỉ bằng màu (TC-AC-04.5); tháng không có khoản phải thu
              hiện 0, không mất, không lệch tháng khác (TC-AC-04.3)
        - core-card headingLevel 2, title "Cơ cấu doanh thu theo môn", subtitle — [coreSpan] { base: 12, lg: 4 }
          - Chart loại `pie` (luôn vòng rỗng): mỗi môn có đã thu > 0 một phần, giảm dần, KHÔNG gộp "Khác" (Q-61); nhóm theo môn, không theo tên;
              tông của từng phần theo ÁNH XẠ MÀU MÔN chung của trang (dưới sơ đồ, `series-1…6`); nhãn giữa vòng (HTML) là tổng Đã thu của tháng
          - chú giải `legend="list"` — danh sách mọi môn: chấm màu + tên môn + số tiền + phần trăm; đây là chỗ đọc chính xác khi nhiều môn (Cần chốt 2)
        - core-card headingLevel 2, title "Doanh thu theo lớp", subtitle — [coreSpan] { base: 12, md: 6 }
          - Chart loại `bar` + `horizontal`: tối đa 10 lớp, đã thu giảm dần, hoà nhau thì tên lớp tăng dần; lớp đã thu 0 không hiện;
              không "xem tất cả" (Q-62); cột của lớp mang tông của MÔN của lớp, cùng ánh xạ màu môn với khối cơ cấu (Q-44, TC-AC-05.8);
              hàng phụ của chú thích nổi: tên môn; `Chart` đặt `legend="none"`; chú giải môn do màn dựng (`app-home-subject-legend`: chấm màu tông cộng tên môn bằng chữ, mỗi tên một lần, chỉ các môn có mặt trong mười lớp) — `Chart` không nhóm chú giải theo điểm ([Chart.md](../Components/Chart.md) mục API, dòng `legend`)
        - core-card headingLevel 2, title "Tỉ lệ đi học theo tháng", subtitle — [coreSpan] { base: 12, md: 6 }
          - Chart loại đường tông `series-3`: 12 tháng cùng cửa sổ; tháng chưa có lượt điểm danh KHÔNG có điểm — đường đứt, không về 0 (TC-AC-04.4);
              KHÔNG đường mục tiêu hay mức nào (TC-AC-04.6)
      - khối bảng nợ — CHỈ khi có quyền xem công nợ; thiếu thì không vẽ khối (không khối trống, không lỗi — TC-AC-06.8)
        - hàng đầu khối — core-inline: bên trái tiêu đề <h2> "Học sinh còn nợ nhiều nhất" và phụ đề "Cộng dồn mọi tháng"
            (chữ như đầu thẻ: --core-typography-heading-xs-*, --core-typography-caption-*, màu --core-color-text-subtle cho phụ đề);
            bên phải liên kết "Xem tất cả" — a[coreButton] variant="ghost" size="sm", routerLink tới danh sách nợ của Học phí,
            icon slim-arrow-right sau chữ; ẩn khi bảng rỗng (không còn gì để xem tất cả)
        - core-data-grid — KHÔNG bọc trong core-card (DataGrid tự có khung bóng, bọc nữa là hộp trong hộp); toolbarConfig = null
            nên KHÔNG Toolbar, KHÔNG cột chọn; KHÔNG cột hành động, KHÔNG sắp xếp, KHÔNG đổi cột; label = tiêu đề khối
          - cột (DataGrid.md mục API): Học sinh (identifier, grow — ghim trái) · Lớp ("Nhiều lớp" khi còn nợ ở hai lớp trở lên) ·
              Nợ từ tháng · Số tháng nợ (align end) · Còn nợ (align end, tiền)
          - rows = tối đa 10 dòng; totalCount = số dòng đang hiện (không phải tổng số học sinh còn nợ); page = 1, pageSize = 20 (cỡ nhỏ nhất)
          - Pagination do DataGrid ghép — vẫn vẽ, mười dòng là MỘT trang (mục Trạng thái, dòng *một trang*)
          - emptyTemplate: EmptyState "Không có khoản nợ"; errorTemplate: khối lỗi + "Thử lại"
- trang chào của Core (04-trang-chu.md) — thay TOÀN BỘ nội dung trên **chỉ** khi phiên không thuộc một đơn vị trung tâm: tài khoản vận hành chưa làm việc trong đơn vị nào (Q-73, người dùng duyệt 2026-11-27; cơ chế ghép: ADR-0175)
```

Số đo: mọi khoảng cách là token — khe giữa khối `--core-space-section-sm`, đệm vùng nội dung theo [AppShell.md](../Components/AppShell.md), khe lưới theo `gap` của [Layout.md](../Components/Layout.md); màn không thêm số đo. Chiều cao vùng vẽ của biểu đồ do spec `Chart` quyết (token `--core-chart-*` chưa có); chiều cao đó cố định theo khổ, không đổi theo dữ liệu hay trạng thái (mục *Trạng thái*).

**Ánh xạ màu môn — bản đầu** (người dùng chốt 2026-11-27: *theo tên môn, để một môn giữ màu giữa các tháng*; Q-72 duyệt cùng ngày; `TC-BR-11`, `TC-AC-05.8`, `TC-AC-05.11`). Hai khối *Cơ cấu doanh thu theo môn* và *Doanh thu theo lớp* dùng **một ánh xạ chung** môn → tông `series-<n>` ([Chart.md](../Components/Chart.md) mục *Bảng màu biểu đồ*). **Nguồn thứ tự là `subjects[]` của lời đọc `overview`** ([card `reports.md`](../../contracts/du-an/reports.md) §1): mọi môn chưa xoá của đơn vị, kể cả môn chưa thu đồng nào, **đã sắp theo tên rồi theo id** — FE **không tự sắp lại**. Màn gán `series-1`, `series-2`, … theo đúng thứ tự xuất hiện đầu tiên của từng **tên môn** trong mảng, quay vòng sau `series-6` — nên hai môn trùng tên cùng màu (Q-72; khối cơ cấu vẫn tách hai phần riêng — Q-61). Cột của một lớp mang tông của môn của lớp. Một `subjectId` của khối khác **không có trong `subjects[]`** (môn đã xoá) dùng tông **trung tính** `neutral`. Thứ tự **không** phụ thuộc tháng đang chọn hay đã thu, nên một môn **cùng màu ở cả hai khối, ở mọi tháng và mọi lần mở trang** — chừng nào danh sách môn không đổi. Các khối vẫn **xếp theo đã thu**. Đây là màu **tạm**: khi làm lượt *Màu môn học* (MH-BR-04…) thì thay bằng màu lưu trên môn. Hai điều đã biết: thêm hay đổi tên một môn có thể làm các môn đứng sau nó theo tên đổi màu; hơn sáu môn thì trùng màu. Vì thế mỗi phần luôn kèm tên và số ở chú giải, chú thích nổi, bảng số, không bằng màu một mình.

| Quyết định bố cục | Căn cứ |
| --- | --- |
| Tô màu môn bản đầu: một ánh xạ chung môn → tông theo tên môn (mọi môn của trung tâm, tăng dần), dùng cho cả cột của lớp ở khối theo lớp; một môn giữ màu giữa các tháng; thay bằng màu lưu trên môn ở lượt *Màu môn học* | Người dùng chốt 2026-11-27; Q-44 (phần báo cáo), Q-61; `TC-BR-11` |
| Địa chỉ cũ `/trung-tam/reports` chuyển hướng về `/trang-chu`: không trang lỗi, không màn Báo cáo cũ | Người dùng chốt 2026-11-27; J-2; `TC-AC-07.7`, `TC-BR-12` |
| **Khung ngoài của trang chủ** (đối chiếu mã 2026-11-27): luật đệm của trang có `PageHeader` ở đầu — `main > :has(> .core-page-header)`, [PageHeader.md](../Components/PageHeader.md) — chỉ bám khi `PageHeader` là con **trực tiếp** của `main`; ở đây component trang chủ chọn giữa dashboard và trang chào Core nên `PageHeader` nằm sâu một lớp, luật không bám. Component trang chủ **tự đặt lại ba đệm** (trên `--core-page-header-padding-block-start`, dưới `--core-space-section-md`, hai bên `--core-layout-page-padding-inline`) cùng token — ghi nhận là cách của module, không sửa Core; có nên sửa selector của Core cho bám cả khi bọc một lớp: *Cần chốt* 11 | Mã `pages/home/home.page.scss`; [AppShell.md](../Components/AppShell.md) mục *Kích thước* |
| **Chú giải môn của khối theo lớp do màn dựng**: `Chart` đặt `legend="none"`, màn dựng `app-home-subject-legend` — chấm tông cộng tên môn, mỗi tên một lần | Quyết 2026-11-27; [Chart.md](../Components/Chart.md) mục API, dòng `legend` |
| Biểu đồ bản đầu không thu phóng, không kéo chọn vùng; chỉ xem giá trị từng điểm | Người dùng chốt 2026-11-27; J-3; `TC-AC-04.7`; [Chart.md](../Components/Chart.md) *Trạng thái*, dòng `active` |
| Thứ tự năm thẻ: Đã thu · Phải thu · Còn nợ · Học sinh đang học · Tỉ lệ đi học; thẻ nhãn "Đã thu", tên trang "doanh thu" | `TC` §1 *Năm thẻ số liệu*; Q-55 |
| Biến động trên thẻ: Đã thu, Phải thu, Còn nợ bằng phần trăm làm tròn số nguyên; Tỉ lệ đi học bằng điểm phần trăm một chữ số thập phân; tháng trước bằng 0 hay chưa có dữ liệu thì không hiện; Học sinh đang học không có | Q-58; `TC-AC-03.1…03.7` |
| `deltaTone`: Đã thu và Tỉ lệ đi học tăng là `positive`, giảm là `negative`; Còn nợ tăng là `negative`, giảm là `positive`; Phải thu luôn `neutral` | Q-58; `TC-AC-03.4`; [Card.md](../Components/Card.md) bảng `trend` × `deltaTone` |
| Thẻ Học sinh đang học: số hiện tại, không đổi theo tháng, thẻ nói rõ — `caption` của `core-stat` | Q-56; `TC-AC-01.6`, `TC-AC-03.5` |
| Thẻ Còn nợ: "tháng trước" là số **hôm nay** của tháng trước, thẻ có chú thích nói rõ — `caption` | `TC-AC-03.8` |
| Cửa sổ biểu đồ 12 tháng và tháng đang chọn: biểu đồ đổi cùng lúc với thẻ khi đổi tháng | Q-60; `TC-AC-02.2`, `TC-AC-04.2`, `TC-AC-04.5` |
| Mọi khối có "theo tháng" hay không: thẻ Phải thu · Đã thu · Còn nợ · Tỉ lệ đi học, cơ cấu theo môn, doanh thu theo lớp **có**; thẻ Học sinh đang học và bảng nợ **không** (cộng dồn mọi tháng) | `TC-BR-03` bảng *Khối nào theo tháng đang chọn* |
| Bảng nợ năm cột, 10 dòng, hoà nhau thì họ tên tăng dần; không cột "Quá hạn"; là `DataGrid` không `Toolbar` (người dùng chốt 2026-11-27, `architect` đã kiểm: `toolbarConfig = null` thì không vẽ Toolbar) | Q-63, Q-64; `TC-AC-06.6…06.11`; [DataGrid.md](../Components/DataGrid.md) bảng API, dòng `toolbarConfig` |
| Liên kết "Xem tất cả" của bảng nợ nằm ở **hàng đầu khối**, bên phải tiêu đề, là `a[coreButton]` ghost cỡ `sm` tới danh sách nợ của Học phí — không ở chân thẻ vì khối không bọc trong `core-card` (DataGrid tự có khung) | Q-54; `TC-AC-06.12`; [Button.md](../Components/Button.md) (selector `a[coreButton]`) |
| Không bảng theo lớp, không sĩ số, không ô Ngày xem, không ô tìm, không bộ lọc, không nút Xuất ở bất kỳ khối nào | Q-66, Q-67, Q-68; `TC-AC-02.6`, `TC-AC-07.5`, `TC-AC-07.6` |

### Câu chữ

Mọi câu có khoá i18n ở `public/i18n-app/vi.json` ([fe-ui-conventions.md](../../quy-uoc/fe-ui-conventions.md) §5.3, [08-i18n.md](../../wiki-core/fe/08-i18n.md) §2.3), dạng `trungTam.trangChu.*`. Nghiệp vụ chỉ cho ý, không cho câu (`business-rules.md` §7: *câu chữ và khoá dịch: design-expert*), nên mọi câu đề xuất mang `*Chờ duyệt:*`; câu có sẵn ở nơi khác ghi nguồn. Tiền, phần trăm, số đi qua `Format` ([Format.md](../Components/Format.md)): giá trị truyền cho `core-stat` là chuỗi đã định dạng.

| Phần tử | Câu hiển thị | Khoá i18n | Nguồn |
| --- | --- | --- | --- |
| Tiêu đề màn, tab trình duyệt | *Chờ duyệt:* Trang chủ | `trungTam.trangChu.title` | Q-53 |
| Mô tả dưới tiêu đề | *Chờ duyệt:* Doanh thu, công nợ và đi học của trung tâm theo tháng. | `trungTam.trangChu.description` | `TC` §1 |
| Tên nhóm chọn tháng (`aria-label`) | *Chờ duyệt:* Chọn tháng | `trungTam.trangChu.month.label` | `TC-US-02` |
| Hai nút chọn tháng (`ariaLabel`) | *Chờ duyệt:* Tháng trước · Tháng sau | `trungTam.trangChu.month.prev` · `.next` | `TC-AC-02.2`, `TC-AC-02.3`, `TC-AC-02.4` |
| Nhãn tháng đang chọn | *Chờ duyệt:* Tháng {{thang}} — `{{thang}}` là `MM/yyyy` | `trungTam.trangChu.month.current` | Q-59; định dạng tháng: *Cần chốt* 5 |
| Câu đọc lên sau khi đổi tháng | *Chờ duyệt:* Đang xem tháng {{thang}}. | `trungTam.trangChu.month.announce` | — |
| Nhãn năm thẻ | *Chờ duyệt:* Đã thu · Phải thu · Còn nợ · Học sinh đang học · Tỉ lệ đi học | `trungTam.trangChu.stat.paid` · `.receivable` · `.debt` · `.studying` · `.attendance` | `TC` §1; Q-55 |
| Lời chú và tên truy cập của thẻ tiền rút gọn — số đủ đồng | *Chờ duyệt:* {{soTien}} đồng — `{{soTien}}` là số đủ, có phân cách nghìn | `trungTam.trangChu.stat.moneyFull` | Người dùng chốt 2026-11-27; truyền vào `fullValue` của `core-stat` ([Card.md](../Components/Card.md)) — *Cần chốt* 4 |
| Chú thích kỳ so sánh — Đã thu, Phải thu, Tỉ lệ đi học | *Chờ duyệt:* so với tháng trước | `trungTam.trangChu.stat.vsPrev` | Q-58 |
| Chú thích kỳ so sánh — Còn nợ | *Chờ duyệt:* so với số hôm nay của tháng trước | `trungTam.trangChu.stat.debtVsPrev` | `TC-AC-03.8` |
| Chú thích thẻ Học sinh đang học | *Chờ duyệt:* Số hiện tại, không đổi theo tháng chọn | `trungTam.trangChu.stat.studyingNote` | Q-56; `TC-AC-01.6` |
| Biến động của Tỉ lệ đi học | *Chờ duyệt:* {{diem}} điểm phần trăm | `trungTam.trangChu.stat.deltaPoints` | Q-58; `TC-AC-03.2` |
| Giá trị Tỉ lệ đi học khi tháng chưa có lượt điểm danh | *Chờ duyệt:* Chưa có dữ liệu | `trungTam.trangChu.stat.noData` | `TC-AC-01.8`; không 0% |
| Tiêu đề · phụ đề khối 12 tháng | *Chờ duyệt:* Doanh thu 12 tháng · Phải thu và đã thu theo tháng học phí | `trungTam.trangChu.revenue.title` · `.subtitle` | Q-60 |
| Tiêu đề · phụ đề khối cơ cấu theo môn | *Chờ duyệt:* Cơ cấu doanh thu theo môn · Đã thu của tháng đang chọn | `trungTam.trangChu.bySubject.title` · `.subtitle` | Q-61 |
| Tiêu đề · phụ đề khối theo lớp | *Chờ duyệt:* Doanh thu theo lớp · 10 lớp đã thu cao nhất tháng đang chọn | `trungTam.trangChu.byClass.title` · `.subtitle` | Q-62 |
| Tiêu đề · phụ đề khối đi học | *Chờ duyệt:* Tỉ lệ đi học theo tháng · Lượt có mặt trên tổng lượt điểm danh | `trungTam.trangChu.attendance.title` · `.subtitle` | Q-57, Q-60 |
| Nhãn đánh dấu tháng đang chọn trong biểu đồ | *Chờ duyệt:* Tháng đang chọn | `trungTam.trangChu.chart.selectedMonth` | `TC-AC-04.5` |
| Tiêu đề · phụ đề khối bảng nợ | *Chờ duyệt:* Học sinh còn nợ nhiều nhất · Cộng dồn mọi tháng | `trungTam.trangChu.debt.title` · `.subtitle` | Q-63 |
| Tiêu đề năm cột bảng nợ | *Chờ duyệt:* Học sinh · Lớp · Nợ từ tháng · Số tháng nợ · Còn nợ | `trungTam.trangChu.debt.col.student` · `.class` · `.since` · `.months` · `.amount` | Q-63; `TC-AC-06.7` |
| Ô Lớp khi còn nợ ở hai lớp trở lên | *Chờ duyệt:* Nhiều lớp | `trungTam.trangChu.debt.multiClass` | `TC-AC-06.9` |
| Chữ liên kết ở hàng đầu khối bảng nợ | *Chờ duyệt:* Xem tất cả | `trungTam.trangChu.debt.viewAll` | `TC-AC-06.12` |
| Rỗng — khối cơ cấu theo môn, theo lớp (tháng chưa thu khoản nào) | *Chờ duyệt:* Tháng này chưa thu khoản nào. | `trungTam.trangChu.empty.revenue` | `TC-AC-05.6`; `CH-TB-09` |
| Rỗng — khối tỉ lệ đi học (cả 12 tháng chưa có lượt điểm danh) | *Chờ duyệt:* Chưa có dữ liệu điểm danh. | `trungTam.trangChu.empty.attendance` | `TC-AC-04.4`; `CH-TB-09` |
| Rỗng — bảng nợ | *Chờ duyệt:* Không có khoản nợ | `trungTam.trangChu.empty.debt` | `TC-AC-06.5`, `HP-AC-04.4` |
| Lỗi tải một khối (chữ thân thẻ; nút là `chung.thuLai`) | *Chờ duyệt:* Không tải được số liệu của khối này. Hãy thử lại. | `trungTam.trangChu.error.block` | — |
| Câu tóm tắt (`summary`) của biểu đồ 12 tháng — tính từ dữ liệu | *Chờ duyệt:* Tháng {{thang}} đã thu {{daThu}} trên {{phaiThu}} phải thu; tháng thu cao nhất trong 12 tháng là {{thangCao}} với {{cao}}. | `trungTam.trangChu.revenue.summary` | [Chart.md](../Components/Chart.md) mục *Accessibility*, dòng *Câu tóm tắt*; mã tự viết 2026-11-27 |
| Câu tóm tắt — cơ cấu theo môn | *Chờ duyệt:* Tháng {{thang}}, môn thu nhiều nhất là {{mon}} với {{soTien}}, chiếm {{phanTram}} trong {{soMon}} môn. | `trungTam.trangChu.bySubject.summary` | như trên |
| Câu tóm tắt — doanh thu theo lớp | *Chờ duyệt:* Tháng {{thang}}, lớp thu nhiều nhất là {{lop}} với {{soTien}}. | `trungTam.trangChu.byClass.summary` | như trên |
| Câu tóm tắt — tỉ lệ đi học | *Chờ duyệt:* Tỉ lệ đi học tháng {{thang}} là {{tyLe}}; thấp nhất trong 12 tháng là {{thap}} ở tháng {{thangThap}}. | `trungTam.trangChu.attendance.summary` | như trên |
| Câu tóm tắt — tỉ lệ đi học khi tháng chưa có điểm danh | *Chờ duyệt:* Tháng {{thang}} chưa có dữ liệu điểm danh. | `trungTam.trangChu.attendance.summaryNone` | `TC-AC-01.8`; mã tự viết |
| Nhãn hàng phụ "Môn" của chú thích nổi khối theo lớp | *Chờ duyệt:* Môn | `trungTam.trangChu.byClass.subjectRow` | `tooltipRows` của [Chart.md](../Components/Chart.md); mã tự viết |
| Chữ ẩn đang tải | Đang tải… | `chung.dangTai` | có sẵn ([Card.md](../Components/Card.md)) |
| Chữ ẩn xu hướng của thẻ | Tăng · Giảm · Không đổi | `chung.stat.tang` · `.giam` · `.khongDoi` | có sẵn ([Card.md](../Components/Card.md) mục *Khoá i18n*) |

Tên chuỗi của biểu đồ (tên phần, chú giải, câu của lời chú, bảng tương đương, nút "Xem bảng số") thuộc spec [`Chart`](../Components/Chart.md), khoá `chung.chart.*`. Tên môn, tên lớp, tên học sinh là dữ liệu — không qua khoá.

### Trạng thái

Mỗi khối là một `core-card` với `state` riêng ([Card.md](../Components/Card.md) mục *Trạng thái*): `ready` · `loading` · `empty` · `error`. Không có ô nhập chữ, không có bộ lọc: **không có ca "không có kết quả sau khi lọc"**; hai ca rỗng của khuôn danh sách (`Templates/Screen.md`) không áp dụng — chỉ có "chưa có dữ liệu" của từng khối.

- **mặc định:** đủ năm thẻ, bốn biểu đồ, bảng nợ (khi có quyền). Tháng đang chọn là tháng hiện tại khi vừa mở (Q-59; `TC-AC-02.1`). Tháng đang chọn nằm ở nhãn của chọn tháng; mọi khối "theo tháng" đang hiện đúng tháng đó và không khối nào còn số của tháng khác.
- **đang tải:**
  - *Lần đầu vào trang:* mọi `core-card` ở `state="loading"` — thẻ số liệu giữ chỗ chữ, khối biểu đồ và bảng giữ chỗ **cùng chiều cao** với lúc có dữ liệu để khi dữ liệu về không dời khối nào (luật chờ `delay`, `minDuration` của [Card.md](../Components/Card.md) mục *Trạng thái*, dòng `loading`). Đầu thẻ (tiêu đề, phụ đề) hiện ngay.
  - *Đổi tháng:* nhãn tháng đổi ngay; các khối **theo tháng** giữ nội dung cũ, làm mờ `--core-opacity-busy`, `aria-busy="true"`; hai khối không theo tháng (Học sinh đang học, bảng nợ) **không tải lại**. Bấm tháng liên tiếp thì **chỉ kết quả của tháng đang chọn được áp**: kết quả của tháng đã bỏ tới muộn thì bị bỏ, không khối nào hiện số của tháng khác (`TC-AC-02.2`, `TC-AC-02.5`). Các khối đã về cùng lô thì đổi cùng lúc.
- **rỗng** (mỗi khối một ca, đều là *chưa có dữ liệu*, không mời làm gì):
  - Tháng chưa có khoản phải thu: thẻ Phải thu · Đã thu · Còn nợ hiện **0**, không lỗi (`TC-AC-01.4`); biểu đồ 12 tháng vẫn vẽ, tháng đó cao 0.
  - Tháng chưa có lượt điểm danh: thẻ Tỉ lệ đi học hiện "Chưa có dữ liệu", không 0% (`TC-AC-01.8`); điểm của tháng đó không vẽ trên biểu đồ đường (`TC-AC-04.4`). Chỉ có lượt vắng thì **0%**, có dữ liệu (`TC-AC-01.9`).
  - Tháng Đã thu = 0: khối cơ cấu theo môn và khối theo lớp ở `state="empty"` với câu `trungTam.trangChu.empty.revenue`; không biểu đồ rỗng không giải thích (`TC-AC-05.6`).
  - Cả 12 tháng không có lượt điểm danh nào: khối tỉ lệ đi học ở `state="empty"`.
  - Không học sinh nào còn nợ: `DataGrid` ở `state="empty"` với `emptyTemplate` mang câu `trungTam.trangChu.empty.debt` ([EmptyState.md](../Components/EmptyState.md)), tiêu đề cột giữ, không bảng trống không giải thích (`TC-AC-06.5`); liên kết "Xem tất cả" ẩn. Thanh phân trang vẫn **giữ khung**, mọi nút `aria-disabled`, dòng *chung.phanTrang.khoangTrong* ([Pagination.md](../Components/Pagination.md) dòng `empty`).
  - Không có biến động khi tháng trước bằng 0 hay chưa có dữ liệu: thẻ không có dòng biến động, không "vô cực", "NaN", "100%" (`TC-AC-03.3`, `TC-BR-04`).
- **một trang** (bảng nợ; khuôn [Pagination.md](../Components/Pagination.md), [DataGrid.md](../Components/DataGrid.md)): mười dòng cùng cỡ trang 20 là **một trang**, nên thanh phân trang **không ẩn** (luật *không ẩn thanh*) mà hiện ở trạng thái trang duy nhất: dòng *a–b / N* là "1–10 / 10" (hay "1–k / k" khi ít hơn mười, vì `totalCount` là số dòng đang hiện — mục *Sơ đồ bố cục*); dãy số chỉ một nút "1" đang chọn; *Trang đầu*, *Trước*, *Sau*, *Trang cuối* đều `aria-disabled="true"`, mờ `--core-opacity-disabled`, vẫn nhận focus; ô chọn cỡ trang (20 · 50 · 100) và ô *Tới trang* vẫn vẽ. Màn **không nghe** `pageStateChange`: số dòng luôn tối đa mười nên đổi cỡ trang hay trang không đổi dữ liệu và không gọi API — hai điều khiển đó thành vô nghĩa ở khối này (*Cần chốt* 10, người dùng chốt giữ đầy đủ). Bề rộng hẹp: Pagination gộp theo truy vấn vùng chứa của chính nó (*Responsive*). Vùng báo kết quả `role="status"` của `DataGrid` đọc "đang hiện 1 đến 10 trên tổng 10".
- **lỗi:** theo từng khối — `state="error"`, thân thẻ hiện `trungTam.trangChu.error.block` kèm nút "Thử lại" ở `[coreCardStateAction]` tải lại đúng phạm vi đã hỏng (một khối, hoặc cả lô khi cùng một lời gọi — *Cần chốt* 6). Đầu thẻ giữ nguyên; thẻ không đổi nền hay bóng theo lỗi. Các khối còn lại vẫn hiện. Lỗi **đổi tháng** giữ tháng đang chọn và nhãn tháng; các khối hỏng ở `error`, khối đã về thì hiện số của tháng mới.
- **kiểm tra dữ liệu:** không áp dụng — màn không có trường nhập; chọn tháng bị giới hạn bằng chính hai nút, không có giá trị sai nhập vào.
- **không quyền** (sau khi người dùng đổi Q-53 2026-11-27 chỉ còn một ca — công nợ):
  - Địa chỉ cũ `/trung-tam/reports` chuyển hướng về `/trang-chu` (người dùng chốt 2026-11-27, `TC-AC-07.7`): không trang lỗi, không màn Báo cáo cũ.
  - **Thiếu quyền xem khoản phải thu và công nợ** (Q-54): khối "Học sinh còn nợ nhiều nhất" **không vẽ** — cả hàng đầu khối, liên kết "Xem tất cả" và bảng; không khối trống, không lỗi. Mọi khối khác hiện bình thường, kể cả thẻ Phải thu, Còn nợ (`TC-AC-06.8`). Khối là khối cuối trang nên không để chỗ trống.
  - **Không còn ca "thiếu quyền xem trang chủ"**: thẻ, biểu đồ hiện với mọi người dùng của đơn vị; không có hành động *Xem trang chủ doanh thu*, không có trang chào Core dành cho người thiếu quyền.
  - **Tài khoản vận hành chưa làm việc trong đơn vị** (phiên thuộc đơn vị hệ thống, không có dữ liệu trung tâm): thấy **trang chào của Core** ([04-trang-chu.md](./04-trang-chu.md)) trên cùng đường dẫn `/trang-chu` — không số tiền, không trang trắng, không lỗi. Quyết định **trước khi vẽ** khối nào có số tiền. Khi vào làm việc trong một đơn vị ([00-khung-ung-dung.md](./00-khung-ung-dung.md) mục *Trạng thái*, dòng *làm việc trong một đơn vị*) thì trang chủ doanh thu của đơn vị đó hiện. Q-73, người dùng duyệt 2026-11-27. Cơ chế ghép: ADR-0175.
  - Tài khoản toàn quyền của đơn vị thấy mọi khối, kể cả bảng nợ (`TC-AC-07.3`).
- **đang chờ quyền mới:** `CORE.AUTH.FORBIDDEN` giữa phiên đi đường chung ([fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §8): làm mới tập quyền, rồi màn dựng lại theo tập quyền mới — mất quyền công nợ thì khối nợ biến mất; trang chủ doanh thu không phụ thuộc quyền nào nên không biến mất.

Mã lỗi → chỗ hiện (bắt buộc khi màn gọi API). Mọi lời đọc của màn mang cờ `MAN_TU_HIEN_LOI` ([fe-api-client.md](../../quy-uoc/fe-api-client.md) §1): màn tự hiện lỗi trong khối, interceptor không mở hộp lỗi chồng; mã cụ thể chờ hợp đồng (Q-70).

| Tình huống | Hiện ở |
| --- | --- |
| Mất kết nối, `5xx` không envelope, mã lỗi khác khi đọc một khối | Khối đó `state="error"` kèm "Thử lại" |
| `CORE.RATE_LIMIT.EXCEEDED` (429) | Khối `state="error"`, câu mang số giây chờ theo [fe-api-client.md](../../quy-uoc/fe-api-client.md) §2.2; "Thử lại" bấm lại được |
| `CORE.AUTH.FORBIDDEN` (403) | Đường chung (hộp thông báo lỗi, làm mới tập quyền, màn dựng lại theo quyền mới) — không khối lỗi riêng |
| Hết phiên (401) | Đường chung về đăng nhập, không thông điệp ở màn |

### Responsive

Lưới đáp ứng theo **bề rộng của chính lưới** (container query của `core-grid` — [Layout.md](../Components/Layout.md) mục *Responsive*), không theo khung nhìn; màn không dùng `$bp-*` cho phần thân. Khoá `sm`, `lg`, `md` của `coreSpan` là ngưỡng vùng chứa của Core — spec không chép số.

| Bề rộng lưới | Cái gì đổi |
| --- | --- |
| Dưới `sm` | Dải thẻ một cột, năm thẻ xếp dọc; mọi khối biểu đồ một cột, xếp theo thứ tự DOM: 12 tháng, cơ cấu theo môn, theo lớp, đi học, rồi bảng nợ |
| Từ `sm` | Dải thẻ hai cột (thẻ thứ năm đứng một mình ở hàng cuối); biểu đồ vẫn một cột |
| Từ `md` | Khối theo lớp và khối đi học nằm cạnh nhau, mỗi khối nửa hàng; khối 12 tháng và cơ cấu theo môn vẫn một cột mỗi hàng |
| Từ `lg` | Dải thẻ năm cột một hàng; khối 12 tháng chiếm hai phần ba hàng, khối cơ cấu theo môn một phần ba; hai khối dưới nửa hàng; bảng nợ trọn hàng |
| Chọn tháng | Từ 600px trong thẻ thanh đầu, trước nút giao diện; dưới 600px ở đầu vùng nội dung như mọi `PageHeader` ([AppShell.md](../Components/AppShell.md) mục *Responsive*, dòng *Thẻ thanh đầu theo khổ*). Hai nút và nhãn tháng không bao giờ ẩn |

**Ẩn đi đâu:** không khối nào ẩn theo bề rộng — chỉ đổi số cột. Bảng nợ không ẩn cột: bề rộng hẹp thì cuộn ngang trong khung của `DataGrid`, cột Học sinh ghim trái ([DataGrid.md](../Components/DataGrid.md) mục *Responsive*). Thanh phân trang tự bỏ bớt nút theo bề rộng (từ ≤ 820px ẩn *Trang đầu*, *Trang cuối*, dãy số, ô *Tới trang*; từ ≤ 520px ẩn thêm ô chọn cỡ trang — [Pagination.md](../Components/Pagination.md) mục *Responsive*): ở khối một trang, các nút bị ẩn đều đang `aria-disabled` nên không mất thao tác nào. Biểu đồ **vẫn vẽ ở mọi bề rộng** (người dùng chốt 2026-11-27), nhãn trục thưa đi khi hẹp; nút "Xem bảng số" ở chân mỗi biểu đồ mở bảng nhìn thấy ([Chart.md](../Components/Chart.md) mục *Responsive*). Chữ "Chưa có dữ liệu" của thẻ Tỉ lệ đi học xuống dòng ở thẻ hẹp, không cắt.

### Icon

Theo [Icons.md](../Icons.md) §5, màn không thêm tên mới:

| Chỗ | Icon |
| --- | --- |
| Thẻ Đã thu · Phải thu · Còn nợ · Học sinh đang học · Tỉ lệ đi học | `wallet` · `receipt` · `expense-report` · `group` · `accept` — trang trí (`aria-hidden`); `expense-report` là hàng *gần* của bảng ánh xạ (cột *Khớp* `~`), cần mắt xem khi dựng |
| Xu hướng trên thẻ | Do `core-stat` tự mang (`trend-up`, `trend-down`, `less`) |
| Nút Tháng trước · Tháng sau | `slim-arrow-left` · `slim-arrow-right` |
| Liên kết "Xem tất cả" của khối bảng nợ | `slim-arrow-right` sau chữ, trang trí (`aria-hidden`) |
| Trạng thái rỗng, lỗi của khối | Do `core-card` tự mang (`inbox`, `error`) |

### Ảnh màn hình

Chưa có — màn chưa dựng ở `src/FE` (không có tệp màn nào của trang chủ doanh thu), nên không có gì để chụp.

### Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | ~~Component `Chart`: ba thứ chờ duyệt~~ **Đã trả lời 2026-11-27 (người dùng, qua phiên chính):** bảng màu — tông đậm, mỗi tông ≥ 3:1 ở cả hai theme, dựng từ token có sẵn, luật `cat-<n>` không đổi; chuyển động — duyệt (vào 280 ms, nảy nhẹ, lần lượt 25 ms, đổi tháng 200 ms); chiều cao — một cỡ gần bản xem trước. [Chart.md](../Components/Chart.md) mang số; **chưa có mã** — `frontend-expert` dựng `core-chart` rồi màn này | Đã trả lời |
| 2 | ~~Màu môn (Q-61) và Q-44 phần còn mở~~ **Đã trả lời 2026-11-27 (người dùng, qua phiên chính):** bản đầu tô tạm **theo tên môn** (thứ tự ổn định theo tên), một ánh xạ chung cho cơ cấu theo môn và top 10 lớp — cột của lớp mang màu môn của lớp, một môn giữ màu giữa các tháng; khối vẫn xếp theo đã thu; donut kèm danh sách đủ mọi môn, không gộp "Khác"; thay bằng màu lưu trên môn khi làm lượt *Màu môn học* (mục *Ánh xạ màu môn — bản đầu*). Còn lại là hệ quả đã ghi: hơn sáu môn trùng màu, thêm môn có thể đổi màu các môn đứng sau theo tên | Đã trả lời |
| 3 | ~~Component cho bảng nợ~~ **Đã trả lời 2026-11-27 (người dùng, qua phiên chính; `architect` đã kiểm):** dùng `DataGrid` của Core như hiện có; `toolbarConfig = null` thì không vẽ Toolbar — câu *DataGrid luôn ghép Toolbar* ở bản trước của dòng này chưa đúng. Phân trang vẫn có; mười dòng là một trang, hiện như mục *Trạng thái*, dòng *một trang*. Không còn nhắc `Table` | Đã trả lời |
| 4 | ~~Số tiền trên thẻ: đủ đồng hay rút gọn~~ **Đã trả lời 2026-11-27 (người dùng, qua phiên chính):** rút gọn ("204,6 triệu ₫", `Format` `displayMoney` compact); số đủ đồng hiện ở lời chú khi rê chuột và nằm trong tên truy cập cho trình đọc màn hình. **Câu của `fullValue`:** theo spec này — "{{soTien}} đồng" (mã đã theo); `TC-AC-01.10` viết "204.612.345 ₫" — một ký hiệu mà trình đọc màn hình đọc không đều, nên spec giữ chữ "đồng"; `ba-analyst` sửa AC cho khớp. **Chỗ nhận đã có:** input `fullValue` của `core-stat` ([Card.md](../Components/Card.md) mục `core-stat`, thêm 2026-11-27) nhận chuỗi đủ đồng đã định dạng ("7.500.000 ₫") — màn truyền `trungTam.trangChu.stat.moneyFull`; `core-stat` đặt lời chú và nối vào tên truy cập | Đã trả lời |
| 5 | ~~Định dạng của `Format`: số tiền rút gọn~~ **Đã trả lời 2026-11-27 (người dùng chốt dùng bộ định dạng sẵn có, không sửa `Format.md`; đối chiếu mã):** màn ghép số tiền thẻ từ `displayNumber` (đúng một chữ số thập phân) cộng nhãn `chung.dinhDang.soGon.*` — vì `displayMoney` kiểu gọn cắt số 0 cuối ("10 triệu") trong khi `TC-AC-01.1` đòi "10,0 triệu ₫", và không hiện đủ đồng dưới 1 triệu ("850 nghìn ₫"); dưới 1 triệu màn dùng `displayMoney` thường. Cách làm tròn theo `Intl` của `displayNumber`; từ 1.000 triệu sau làm tròn thì "tỷ" (`state/home-stats.ts`, hàm `moneyParts`). Ca đo ở ngưỡng 1 triệu, 999.999, 1 tỷ, số nửa 204,65 do `test-engineer` chạy.  **Định dạng tháng `MM/yyyy`:**
| 6 | ~~Hợp đồng API (Q-70) quyết cách tải và lỗi; danh sách đủ môn~~ **Đã trả lời 2026-11-27 (`architect`, nhật ký quyết định):** thẻ và biểu đồ **một lời đọc** `overview`, nên cùng đổi trạng thái (tải, lỗi) và nút "Thử lại" tải lại cả lô; khối nợ **một lời đọc riêng** — hỏng, ẩn riêng. `overview` thêm `subjects[]` — mọi môn chưa xoá, đã sắp theo tên rồi id — cho màu môn (mục *Ánh xạ màu môn*). Chữ của dòng *lỗi* ở mục *Trạng thái* đã theo hai lời đọc đó | Đã trả lời |
| 7 | ~~Cơ chế ghép trang chủ (Q-53)~~ **Đã trả lời 2026-11-27 (`architect`; [ADR-0175](../../adr/0175-nhanh-du-an-tong-quan-trang-chu-mo-cho-moi-nguoi-dung-don-vi-bang-authenticated-only-go-khoa-reports.md), nhật ký quyết định):** trang chủ của dự án là component của module `trung-tam`, nối bằng `provideCoreHome(…)` ở `app.config.ts` (seam `CORE_HOME`); Core không đổi tệp nào. Thẻ, biểu đồ không xét khoá nào; khối nợ hiện khi phiên có quyền xem công nợ; trang chào Core chỉ cho tài khoản vận hành chưa vào đơn vị. Component chọn **lúc dựng**, không trong hàm nạp, vì tài khoản vận hành vào, ra đơn vị trong cùng phiên trình duyệt | Đã trả lời |
| 8 | **Suy diễn của lượt spec, người dùng xem lại:** (a) hai nút tháng không dùng `disabled` thật khi chạm biên — nút `disabled` rời thứ tự Tab ([Button.md](../Components/Button.md), dạng `coreIconButton`), nên khi nút đang focus thành không bấm được thì focus **chuyển sang nút còn lại** (spec chưa viết vào mục *Accessibility* của `Button`); (b) dải thẻ hai cột trước `lg` rồi năm cột, vì `core-grid` không có bậc ba cột như bản xem trước — thêm bậc hay chấp nhận thẻ thứ năm đứng một mình ở hàng cuối; (c) thẻ Phải thu mang `iconTone` `cat-2` theo bản xem trước, trong khi `cat-2` đang tạm trộn ([DESIGN.md](../DESIGN.md) §2, dòng *Phân loại*) | Người dùng |
| 10 | ~~Hai điều khiển thừa ở thanh phân trang của bảng nợ~~ **Đã trả lời 2026-11-27 (người dùng, qua phiên chính): "hiện tại cứ cho hiện đầy đủ đi"** — bản đầu giữ nguyên thanh phân trang đầy đủ của `DataGrid`, kể cả ô chọn cỡ trang và ô *Tới trang* (vô nghĩa ở bảng cố định mười dòng); không thêm cờ ẩn cho `DataGrid`. Lưu ý còn nguyên: sàn chiều cao của vùng cuộn ([DataGrid.md](../Components/DataGrid.md) mục *Kích thước*) có thể cao hơn mười dòng — kiểm khi dựng, có chỗ trống dưới dòng cuối thì ghi lại | Đã trả lời |
| 11 | **Luật đệm của `PageHeader` chỉ bám con trực tiếp của `main`** (`main > :has(> .core-page-header)`): màn bọc `PageHeader` thêm một lớp — như trang chủ của module — phải tự đặt lại ba đệm. Đề xuất sửa Core: selector bám cả khi bọc một lớp (ví dụ `:has(.core-page-header)` ở phần tử chủ của màn), hoặc một token chung cho ba đệm. Là việc **Core**, không của module: báo, không tự làm — `frontend-expert`, `architect` quyết | `architect`, `frontend-expert` |
| 9 | **Duyệt các câu `*Chờ duyệt:*` của tệp:** `grep -n '\*Chờ duyệt:\*' docs/Design/Screens/43-trung-tam-trang-chu-doanh-thu.md`; PASS trước khi dựng = không in dòng nào | Người dùng |

---

## Phân quyền theo hành động

Màn Module ghi tên **hành động**, không ghi khoá — khoá ở [`trang-chu/business-rules.md`](../../../spec/trung-tam-day-them/trang-chu/business-rules.md) §5; cơ chế ẩn theo `CH-BR-04` ([`README.md`](../../../spec/trung-tam-day-them/README.md) §5).

| Phần tử | Hành động cần có | Thiếu thì |
| --- | --- | --- |
| Cả trang chủ doanh thu (thẻ, biểu đồ) | Không cần hành động nào — mọi người dùng của đơn vị | — (người dùng đổi Q-53 2026-11-27) |
| Khối "Học sinh còn nợ nhiều nhất" và liên kết "Xem tất cả" | Xem khoản phải thu và công nợ — của menu Học phí | Cả khối không vẽ (`TC-AC-06.8`) |
| Nút Xuất | Không có ở trang này | — (`TC-AC-07.5`) |

Ngoài quyền, vô hiệu chỉ theo trạng thái dữ liệu: "Tháng trước" ở tháng cũ nhất, "Tháng sau" ở tháng hiện tại (Q-59).

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: đây là màn Module do dự án sở hữu, không là màn Core, nên không có seam `CORE_SCREEN_EXT`.

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-27 | Menu *Báo cáo nhanh* (`/trung-tam/reports`): hai ô chọn kỳ, dải số liệu hai thẻ, bảng theo lớp, Xuất → **trang chủ doanh thu** thay trang chào Core: chọn tháng lùi tiến, năm thẻ, bốn biểu đồ, bảng nợ; không bảng theo lớp, Ngày xem, tìm, lọc, Xuất | Người dùng yêu cầu 2026-11-27, duyệt Q-53…Q-68 cùng ngày; bố cục theo bản xem trước đã xem; nghiệp vụ ở [`trang-chu/business-rules.md`](../../../spec/trung-tam-day-them/trang-chu/business-rules.md). Mục cũ ở [42-…](./42-trung-tam-diem-danh-hoc-phi-bao-cao.md) mang banner lịch sử |
| 2026-11-27 (người dùng chốt, qua phiên chính) | Số tiền thẻ đủ đồng → rút gọn "triệu ₫", số đủ ở lời chú và tên truy cập; màu môn theo thứ hạng đã thu của tháng → theo tên môn (mọi môn của trung tâm, tăng dần), một môn giữ màu giữa các tháng; Đã thu `series-1` cạnh Phải thu `neutral` ở cột đôi, đi học `series-3`; `pie` luôn vòng rỗng, không `donut`; biểu đồ hẹp vẫn vẽ kèm nút "Xem bảng số"; *Cần chốt* 1, 2, 4 đóng | Người dùng trả lời; bảng màu, chuyển động, chiều cao ở [Chart.md](../Components/Chart.md) |
| 2026-11-27 (người dùng chốt, qua phiên chính) | Bảng nợ: component chưa chốt, bảng tĩnh không phân trang → `DataGrid` không Toolbar, mười dòng là một trang hiện thanh phân trang ở trạng thái trang duy nhất; khối không bọc `core-card`, liên kết "Xem tất cả" chuyển từ chân thẻ lên hàng đầu khối (`a[coreButton]` ghost); thêm *Cần chốt* 10 | Người dùng chốt dùng `DataGrid`; `architect` kiểm `toolbarConfig = null` |
| 2026-11-27 (người dùng đổi Q-53, qua phiên chính) | Trang chủ doanh thu chỉ hiện với người có quyền xem, người thiếu quyền thấy trang chào Core → hiện với **mọi người dùng của đơn vị**, không cần quyền; chỉ bảng nợ cần quyền xem học phí; trang chào Core còn cho tài khoản vận hành chưa làm việc trong đơn vị; quyền `trung-tam.reports` gỡ hẳn nên bỏ hàng nhãn "Trang chủ doanh thu" ở bảng quyền màn Vai trò | Người dùng đổi 2026-11-27. [`trang-chu/business-rules.md`](../../../spec/trung-tam-day-them/trang-chu/business-rules.md) (`TC-US-07`, `TC-BR-07`, `TC-AC-07.1`, `07.2`, `07.7`, `07.8`) còn viết luật cũ — `ba-analyst` cập nhật |
| 2026-11-27 (người dùng trả lời, qua phiên chính) | *Cần chốt* 10 đóng: bảng nợ giữ thanh phân trang đầy đủ của `DataGrid`, không cờ ẩn. Q-71, Q-72, Q-73 duyệt theo đề xuất BA: số tiền dưới 1 triệu hiện đủ đồng, từ 1 triệu luôn "triệu" kể cả trên 1.000 triệu; màu môn theo tên, môn trùng tên cùng màu, quay vòng khi quá sáu; trang chào Core chỉ cho tài khoản vận hành ngoài đơn vị — bỏ chữ chờ ở các chỗ tả ba điểm đó | Người dùng trả lời 2026-11-27. Còn nợ `Format`: tuỳ chọn cố định đơn vị triệu (*Cần chốt* 5) |
| 2026-11-27 (người dùng chốt, qua phiên chính) | Số tiền trên thẻ: "từ 1 triệu luôn triệu kể cả trên 1.000 triệu", cần tuỳ chọn cố định đơn vị triệu ở `Format` → dùng bộ định dạng sẵn có, **không sửa `Format.md`**: từ 1 triệu `displayMoney` kiểu gọn, từ 1 tỷ hiện "tỷ", dưới 1 triệu đủ đồng bằng kiểu thường — màn chọn kiểu theo ngưỡng 1 triệu; cách làm tròn theo `Format` hiện có, người dựng kiểm | Người dùng chốt phần còn lại của Q-71; `Format.md` không ghi hành vi dưới 1 triệu và cách làm tròn nên có hai việc kiểm ở *Cần chốt* 5 |
| 2026-11-27 (`architect` chốt, qua phiên chính) | Quyền theo [ADR-0175](../../adr/0175-nhanh-du-an-tong-quan-trang-chu-mo-cho-moi-nguoi-dung-don-vi-bang-authenticated-only-go-khoa-reports.md): thẻ, biểu đồ không xét khoá; khối nợ theo quyền xem công nợ; trang chào Core chỉ cho tài khoản vận hành chưa vào đơn vị. Màu môn: nguồn thứ tự là `subjects[]` của `overview` (mọi môn chưa xoá, sắp theo tên rồi id), FE gán `series-1…6` theo thứ tự xuất hiện đầu tiên của tên môn, quay vòng; môn không có trong mảng dùng `neutral`. *Cần chốt* 6, 7 đóng. Ngoại lệ của bảng nợ ghi ở `DataGrid.md` hàng *Không dùng* | `architect`, nhật ký quyết định 2026-11-27 |
| 2026-11-27 (đối chiếu mã trang chủ) | `📐` → `🚧` kèm bảng *Có thật hôm nay → sẽ thành*; số tiền thẻ: màn ghép `displayNumber` một chữ số thập phân cộng nhãn `chung.dinhDang.soGon.*`, thay `displayMoney` kiểu gọn (*Cần chốt* 5 đóng); chú giải môn của khối theo lớp do màn dựng (`Chart` `legend="none"`); thêm sáu câu mã tự viết (bốn `summary`, `attendance.summaryNone`, `byClass.subjectRow`) `*Chờ duyệt:*`; ghi khung ngoài của trang chủ tự đặt lại ba đệm; thêm *Cần chốt* 11; câu `fullValue` giữ "{{soTien}} đồng" | Mã `frontend-expert` đã dựng; `displayMoney` kiểu gọn cắt số 0 cuối trái `TC-AC-01.1`; chú giải của `Chart` không biết nhóm của điểm |
