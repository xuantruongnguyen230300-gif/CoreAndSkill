---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green — Trang chủ nông nghiệp (đơn vị và Nông hộ) — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28 cho Pha 6 của module `nong-nghiep`. Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; bảng dưới khai phần đã mở source ra so (2026-12-03), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). **Mười một chỉ số, trang riêng cho Nông hộ, không chọn tháng đã được BA chốt 2026-11-28** (`trang-chu/business-rules.md` `TC-US-02`, `TC-US-03`, `TC-BR-03`…`TC-BR-06`; giả định `P6-Q22`), tệp này chỉ cụ thể hoá hình dạng; hình thức, tông màu, icon, câu chữ vẫn là đề xuất của `design-expert` chưa người dùng duyệt. Chỉ gồm chỉ số **đã có dữ liệu ở Pha 1–5**, mỗi chỉ số ghi pha và tài nguyên nguồn. Chỉ dùng token ngữ nghĩa.

| Có thật hôm nay (đối chiếu 2026-12-03) | Sẽ thành / chưa khớp |
| --- | --- |
| Trang chủ của module gắn ở trang chủ ứng dụng, hai biến thể đơn vị và nông hộ: `src/FE/src/app/app.config.ts` — `m.NongNghiepHomePage`; `src/FE/src/app/modules/nong-nghiep/home/pages/home-dashboard/home-dashboard.page.ts` — `selector: 'app-nong-nghiep-home-dashboard'`; `src/FE/src/app/modules/nong-nghiep/home/pages/home-farmer/home-farmer.page.ts` — `selector: 'app-nong-nghiep-home-farmer'` | Các khối, thẻ số, biểu đồ, phân quyền theo khối, câu chữ: chưa đối chiếu từng câu |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp; bảng trên chỉ phủ phần đã mở.

Trang đầu tiên sau đăng nhập (`/trang-chu`), **nối qua seam `CORE_HOME`** (`provideCoreHome`) đúng như trang chủ của dự án trước (module `trung-tam` đã gỡ; spec ở `ea5f502:docs/Design/Screens/43-trung-tam-trang-chu-doanh-thu.md`, gọi *tệp 43* ở dưới; cơ chế ở [`../../quy-uoc/fe-architecture.md`](../../quy-uoc/fe-architecture.md) §2.5, ADR-0175): module cấp một **hàm nạp lười** component trang chủ của mình, không sửa route, không sửa khung. Component **chọn giữa ba hình** lúc dựng: **dashboard của đơn vị**, **trang của tài khoản Nông hộ**, và **trang chào của Core** ([04-trang-chu.md](./04-trang-chu.md)). Ghép từ component có sẵn, **không component mới**: `Card` + `core-stat`, `Chart`, `DataGrid`, `Layout`, `PageHeader`, `EmptyState` (như tệp 43). Quyền xem từng khối là **quyền xem dữ liệu nguồn của khối đó** (`TC-BR-02`, `P6-Q15`: cố định theo vai trò, không cấu hình theo tài khoản).

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); đường dẫn `/trang-chu` — chỗ của trang chào Core, module thay bằng `CORE_HOME`. Mục menu của trang chủ không có (lối tắt về chỗ đang đứng vô nghĩa — [04](./04-trang-chu.md))
> **Quyền:** **trang không xét khoá riêng** (`TC` mục *Quyền*: không có khoá riêng) — mọi người dùng của đơn vị mở được, kể cả người không có quyền ở menu nào (`TC-AC-01.2`: vẫn mở, không báo lỗi). **Mỗi khối** chỉ vẽ khi người xem có quyền Xem tài nguyên nguồn của khối (cột *Cần* ở bảng chỉ số); khối thiếu quyền **không vẽ**, không khối trống, không lỗi. Bảng *Phân quyền theo khối* cuối tệp

**Nguồn nghiệp vụ:** [`trang-chu/business-rules.md`](../../../spec/nong-nghiep/trang-chu/business-rules.md) (`TC-US-01…03`, `TC-AC-…`, `TC-BR-01…06`); [`README.md`](../../../spec/nong-nghiep/README.md) §5 (vai trò gợi ý), `CH-BR-13` (phạm vi Nông hộ); nguồn từng chỉ số ở các tệp menu Pha 1–5 (cột *Nguồn* dưới). Giả định `P6-Q14`, `P6-Q15`, `P6-Q22`. Ảnh VNPT Green: menu *Trang chủ 2* báo "Chưa có Dashboard được thiết lập", *Trang chủ NH* chưa đọc được — **không có hình để tham khảo**. **Tên không gian dịch:** `nongNghiep.trangChu.*`; câu chung `nongNghiep.chung.*`.

## Chỉ số của trang chủ — pha nào, tài nguyên nào, ai thấy

Chỉ dùng chỉ số **đã có dữ liệu** ở Pha 1–5. Số do **máy chủ tính** (một lời đọc tổng hợp của module, `backend-expert` thi công — không đặt tên trường ở đây) trên đúng đơn vị; tài khoản liên kết nông hộ chỉ đếm bản ghi **của hộ mình** (C8, `CH-BR-13`). **Không có tồn kho thấp:** Pha 3, 5 **không có ngưỡng tồn tối thiểu** nên chưa có chỉ số đó — thay bằng *Phiếu nhập chờ kho nhận duyệt* (*Cần chốt* 2).

| # | Chỉ số (hình) | Pha · tài nguyên nguồn | Cần quyền Xem | Đích khi bấm |
| --- | --- | --- | --- | --- |
| 1 | **Mùa vụ đang chạy** — thẻ số (trạng thái *Trong mùa vụ*) | Pha 2 · `seasons` | Mùa vụ | Danh sách mùa vụ lọc *Trong mùa vụ* |
| 2 | **Công việc quá hạn** — thẻ số, tông `danger` | Pha 2 · `tasks` (nhãn tính *Quá hạn*, tệp 52 C3) | Công việc | Danh sách công việc lọc *Quá hạn* |
| 3 | **Công việc chờ duyệt** — thẻ số (*Chờ duyệt* + *Chờ duyệt phát sinh*) | Pha 2 · `tasks` | Công việc | Danh sách công việc lọc *Chờ duyệt* |
| 4 | **Yêu cầu cấp phát chờ phê duyệt** — thẻ số | Pha 3 · `material-requisitions` | Yêu cầu cấp phát | Danh sách yêu cầu lọc *Chờ phê duyệt* |
| 5 | **Phiếu nhập chờ kho nhận duyệt** — thẻ số | Pha 5 · `produce-receipts` (*Chờ duyệt kho nhận*) | Phiếu nhập nông sản | Danh sách phiếu nhập lọc *Chờ duyệt kho nhận* |
| 6 | **Nông hộ đang hoạt động** — thẻ số kèm chữ phụ "{{n}} nhóm sản xuất" | Pha 1 · `households`, `production-groups` | Nông hộ | Danh sách nông hộ lọc *Hoạt động* |
| 7 | **Tổng diện tích vườn (ha)** — thẻ số | Pha 1 · `plots` | Vườn | Danh sách vườn |
| 8 | **Công việc theo trạng thái** — biểu đồ tròn | Pha 2 · `tasks` | Công việc | — |
| 9 | **Mùa vụ theo trạng thái** — biểu đồ cột | Pha 2 · `seasons` | Mùa vụ | — |
| 10 | **Nhật ký dịch bệnh 12 tháng** — biểu đồ đường (số lần ghi mỗi tháng) | Pha 2 · `disease-diaries` | Nhật ký dịch bệnh | — |
| 11 | **Công việc quá hạn nhiều nhất** — bảng mười dòng | Pha 2 · `tasks` | Công việc | Danh sách công việc lọc *Quá hạn* |

- Tham số lọc của "Đích khi bấm" mang **tên dây của card hợp đồng danh sách** của từng tài nguyên; hợp đồng Pha 2–5 **chưa có card** (tệp 52 mục C1), nên tên chưa chốt — việc của `backend-expert` (*Cần chốt* 4). Hôm nay đích là tuyến danh sách của màn kèm trạng thái lọc đã mô tả.
- **Không chỉ số nào của Pha 6** (kiểm soát nội bộ, thông báo) trên dashboard đơn vị: ngoài lời giao ("chỉ chỉ số đã có dữ liệu ở pha 1–5"); thêm khi dữ liệu Pha 6 có (*Cần chốt* 3).
- **Không có bộ lọc thời gian, không chọn tháng** (đơn giản nhất): thẻ và biểu đồ 8, 9 là **hiện trạng hôm nay**; biểu đồ 10 là cửa sổ cố định **12 tháng kết thúc ở tháng hiện tại**. Lý do khác tệp 43: nguồn không nêu "theo tháng" (*Cần chốt* 5).

---

## Dashboard của đơn vị (`/trang-chu`)

### Sơ đồ bố cục

```text
- Khung ứng dụng — 00-khung-ung-dung.md
  - main — vùng nội dung: đệm theo AppShell.md mục Kích thước; cuộn theo nội dung (màn nhiều khối, không phải màn danh sách)
    - PageHeader — tiêu đề "Trang chủ" + mô tả một dòng (lời chào + tên đơn vị: dùng lại `trangChu.loiChao` của Core, 04); KHÔNG hành động
    - trang — cột, khe giữa các khối --core-space-section-sm
      - dải thẻ số (chỉ số 1–7) — core-grid columns="12" gap="md"; mỗi thẻ [coreSpan] { base: 12, sm: 6, lg: 4 }
        - core-card link (một đích, KHÔNG phần tử tương tác bên trong → `clickable`, Card.md bảng "Cả thẻ bấm được") → core-stat: label · value (chuỗi đã định dạng) · unit · icon + iconTone (mục dưới); KHÔNG delta, KHÔNG trend
        — thẻ thiếu quyền Xem nguồn: KHÔNG vẽ (grid xếp lại); thiếu quyền tới đích thì bỏ `link` (Card.md: đích không có quyền thì bỏ `link`)
      - lưới biểu đồ (chỉ số 8–10) — core-grid columns="12" gap="md"
        - core-card headingLevel 2, title "Công việc theo trạng thái" — [coreSpan] { base: 12, md: 6, lg: 4 } → Chart `pie` (vòng rỗng), tối đa năm phần theo trạng thái công việc, tông theo C3 (một phần một tông, không trùng); chú giải `legend="list"` chấm màu + tên + số
        - core-card headingLevel 2, title "Mùa vụ theo trạng thái" — [coreSpan] { base: 12, md: 6, lg: 4 } → Chart `bar`: bốn cột (Khởi tạo · Trong mùa vụ · Hoàn thành · Đã huỷ)
        - core-card headingLevel 2, title "Nhật ký dịch bệnh 12 tháng" — [coreSpan] { base: 12, lg: 4 } → Chart `line` tông `series-3`: 12 tháng; tháng không có nhật ký là 0 (số đếm, khác tệp 43 "không có điểm")
      - khối bảng quá hạn (chỉ số 11) — CHỈ khi có quyền Xem công việc
        - hàng đầu khối — core-inline: <h2> "Công việc quá hạn nhiều nhất" + phụ đề "Theo số ngày quá hạn" (chữ như đầu thẻ, tệp 43) · liên kết a[coreButton] ghost size sm "Xem tất cả" + icon `slim-arrow-right` (ẨN khi bảng rỗng)
        - core-data-grid — KHÔNG bọc `core-card`; toolbarConfig = null (không Toolbar, không cột chọn, không cột hành động, không sắp xếp); label = tiêu đề khối
            cột: Công việc (identifier, grow, ghim trái) · Mùa vụ · Vườn (cột Nông hộ do máy chủ gộp vào chữ phụ dưới tên vườn khi tài khoản không liên kết nông hộ) · Ngày dự kiến (coreDate) · Quá hạn (số ngày, căn phải)
            rows tối đa 10; totalCount = số dòng đang hiện; page = 1; pageSize = 20 (cỡ nhỏ nhất); Pagination do DataGrid ghép — vẫn vẽ ở trạng thái "một trang" như tệp 43
- trang chào của Core (04-trang-chu.md) — thay TOÀN BỘ nội dung trên khi: tài khoản vận hành chưa làm việc trong đơn vị nào (ADR-0175), HOẶC không khối nào vẽ được (thiếu quyền mọi nguồn — TC-AC-01.2)
```

Số đo: khoảng cách là token — khe giữa khối `--core-space-section-sm`, khe lưới theo `gap` của [Layout.md](../Components/Layout.md); màn không thêm số đo. Chiều cao vùng vẽ biểu đồ do `Chart` quyết (`--core-chart-height`, một cỡ — [Chart.md](../Components/Chart.md)), không đổi theo dữ liệu hay trạng thái.

**Icon và tông ô biểu tượng** (`iconTone`, chọn theo **nhóm** của chỉ số — Card.md mục *Tông ô biểu tượng*, chín tông; chưa duyệt bằng mắt): 1 `appointment-2` `brand`; 2 `alert` `danger`; 3 `task` `cat-2`; 4 `paper-plane` `cat-3`; 5 `receipt` `cat-4`; 6 `business-card` `cat-5`; 7 `map-2` `cat-6`. Tên icon lấy từ [Icons.md](../Icons.md) §5; không thêm icon.

### Câu chữ

Mọi câu có khoá i18n ở `public/i18n-app/vi.json`, dạng `nongNghiep.trangChu.*` (`fe-ui-conventions.md` §5.3). Số, diện tích qua `Format` ([Format.md](../Components/Format.md)): giá trị truyền cho `core-stat` là chuỗi đã định dạng. Câu lời chào dùng lại khoá của Core (`trangChu.loiChao`).

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề màn | Trang chủ | `nongNghiep.trangChu.title` |
| Mô tả dưới tiêu đề | Tình hình sản xuất, công việc và kho của đơn vị. | `nongNghiep.trangChu.description` |
| Nhãn bảy thẻ | Mùa vụ đang chạy · Công việc quá hạn · Công việc chờ duyệt · Yêu cầu cấp phát chờ phê duyệt · Phiếu nhập chờ kho nhận duyệt · Nông hộ đang hoạt động · Tổng diện tích vườn | `nongNghiep.trangChu.stat.seasons` · `.overdueTasks` · `.pendingTasks` · `.pendingRequisitions` · `.pendingReceipts` · `.households` · `.plotArea` |
| Chữ phụ thẻ nông hộ | {{count}} nhóm sản xuất | `nongNghiep.trangChu.stat.householdsNote` |
| Đơn vị thẻ diện tích | ha | `nongNghiep.trangChu.stat.areaUnit` |
| Tên truy cập thẻ bấm được | {{label}}: {{value}}. Xem danh sách. | `nongNghiep.trangChu.stat.ariaLink` |
| Giá trị thẻ khi chưa có dữ liệu | 0 | — (số `0` qua `Format`, không "-") |
| Tiêu đề · phụ đề ba biểu đồ | Công việc theo trạng thái · Tình hình hôm nay · Mùa vụ theo trạng thái · Tình hình hôm nay · Nhật ký dịch bệnh 12 tháng · Số lần ghi theo tháng | `nongNghiep.trangChu.tasksChart.title` · `.subtitle` · `nongNghiep.trangChu.seasonsChart.title` · `.subtitle` · `nongNghiep.trangChu.diaryChart.title` · `.subtitle` |
| Câu tóm tắt (`summary`) — công việc | {{total}} công việc: {{done}} hoàn thành, {{overdue}} quá hạn, {{waiting}} chờ duyệt. | `nongNghiep.trangChu.tasksChart.summary` |
| Câu tóm tắt — mùa vụ | {{total}} mùa vụ: {{running}} đang chạy, {{done}} hoàn thành, {{cancelled}} đã huỷ. | `nongNghiep.trangChu.seasonsChart.summary` |
| Câu tóm tắt — nhật ký dịch bệnh | Tháng {{thang}} có {{count}} lần ghi; cao nhất trong 12 tháng là {{thangCao}} với {{cao}} lần. | `nongNghiep.trangChu.diaryChart.summary` |
| Tiêu đề · phụ đề khối bảng quá hạn | Công việc quá hạn nhiều nhất · Theo số ngày quá hạn | `nongNghiep.trangChu.overdue.title` · `.subtitle` |
| Cột bảng quá hạn | Công việc · Mùa vụ · Vườn · Ngày dự kiến · Quá hạn (ngày) | `nongNghiep.trangChu.overdue.col.task` · `.season` · `.plot` · `.dueDate` · `.daysOver` |
| Liên kết "Xem tất cả" | Xem tất cả | `nongNghiep.trangChu.overdue.viewAll` |
| Rỗng — biểu đồ chưa có dữ liệu | Chưa có dữ liệu để vẽ biểu đồ. | `nongNghiep.trangChu.empty.chart` |
| Rỗng — bảng quá hạn | Không có công việc quá hạn. | `nongNghiep.trangChu.empty.overdue` |
| Lỗi tải một khối (thân thẻ; nút `chung.thuLai`) | Không tải được số liệu của khối này. Hãy thử lại. | `nongNghiep.trangChu.error.block` |
| Tên hàng phụ chú thích nổi biểu đồ | Số lượng | `nongNghiep.trangChu.chart.valueRow` |
| Chữ ẩn đang tải · xu hướng | `chung.dangTai` (có sẵn, Card.md) | — |

Tên chuỗi của biểu đồ (tên phần, chú giải, bảng tương đương, nút "Xem bảng số") thuộc spec [`Chart`](../Components/Chart.md), khoá `chung.chart.*`. Tên trạng thái trong biểu đồ dùng khoá của tệp 52 (C3) — Mùa vụ, Công việc — không khai bản thứ hai.

### Trạng thái

Mỗi khối là một `core-card` (hay `DataGrid`) với `state` riêng ([Card.md](../Components/Card.md): `ready` · `loading` · `empty` · `error`). **Không có ô nhập, không bộ lọc** → **không có ca "không có kết quả sau khi lọc"**; hai ca rỗng của khuôn danh sách không áp dụng.

- **mặc định:** mọi khối người xem được phép hiện số hiện tại; biểu đồ vẽ đủ; bảng quá hạn tối đa mười dòng.
- **đang tải:** lần đầu — mọi `core-card` ở `state="loading"` giữ chỗ **cùng chiều cao** với lúc có dữ liệu (luật `delay`, `minDuration` của Card.md), đầu thẻ hiện ngay; `DataGrid` theo K12. **Quyền quyết khối nào vẽ** nên chưa biết quyền thì chưa vẽ khối nào (một khung chờ chung ở đầu trang), tránh vẽ rồi bỏ; sau đó mỗi khối tự tải. Các lần sau (tải lại một khối): giữ nội dung cũ, làm mờ `--core-opacity-busy`, `aria-busy="true"`.
- **rỗng** (mỗi khối một ca, đều là *chưa có dữ liệu*, **không mời làm gì**): thẻ số hiện `0` (không lỗi, không "-"); biểu đồ tròn/cột tổng bằng 0 → `state="empty"` câu `empty.chart`; biểu đồ đường 12 tháng toàn 0 → `state="empty"` câu `empty.chart`; bảng quá hạn không dòng → `DataGrid` `state="empty"` với `emptyTemplate` câu `empty.overdue`, tiêu đề cột giữ, "Xem tất cả" ẩn, Pagination giữ khung và vô hiệu (như tệp 43).
- **lỗi:** theo từng khối — `state="error"`, thân thẻ hiện `error.block` kèm nút "Thử lại" ở `[coreCardStateAction]` tải lại đúng phạm vi đã hỏng (một khối, hay cả lô khi cùng một lời gọi — *Cần chốt* 4); đầu thẻ giữ nguyên; các khối khác vẫn hiện. Lời đọc mang cờ `MAN_TU_HIEN_LOI` ([`../../quy-uoc/fe-api-client.md`](../../quy-uoc/fe-api-client.md) §1).
- **kiểm tra dữ liệu:** không áp dụng — không trường nhập.
- **không quyền:** (1) **khối** thiếu quyền Xem nguồn → **không vẽ**, không khối trống, không lỗi, lưới xếp lại; (2) **đích** thiếu quyền → thẻ bỏ `link` (số vẫn hiện nếu có quyền Xem nguồn); (3) **không khối nào vẽ được** → trang chào Core; (4) tài khoản vận hành **chưa làm việc trong đơn vị** → trang chào Core; vào đơn vị thì dashboard của đơn vị đó; (5) `CORE.AUTH.FORBIDDEN` giữa phiên → đường chung ([`../../quy-uoc/fe-routing-guard.md`](../../quy-uoc/fe-routing-guard.md) §8): làm mới tập quyền rồi dựng lại theo quyền mới; tài khoản toàn quyền của đơn vị thấy mọi khối.

### Responsive

Lưới đáp ứng theo **bề rộng của chính lưới** (container query của `core-grid` — [Layout.md](../Components/Layout.md)), không theo khung nhìn; màn không dùng `$bp-*` cho phần thân; `sm`, `md`, `lg` là ngưỡng vùng chứa của Core (không chép số).

| Bề rộng lưới | Cái gì đổi |
| --- | --- |
| Dưới `sm` | Thẻ số một cột; mọi biểu đồ một cột; bảng quá hạn cuộn ngang trong khung `DataGrid`, cột Công việc ghim trái |
| Từ `sm` | Thẻ số hai cột (hàng cuối có thể một thẻ); biểu đồ vẫn một cột |
| Từ `md` | Hai biểu đồ đầu nằm cạnh nhau (nửa hàng), biểu đồ đường một hàng riêng |
| Từ `lg` | Thẻ số ba cột (hai hàng); ba biểu đồ một hàng, mỗi biểu đồ một phần ba; bảng quá hạn trọn hàng |

**Ẩn đi đâu:** không khối nào ẩn theo bề rộng — chỉ đổi số cột. Biểu đồ **vẫn vẽ ở mọi bề rộng**, nhãn trục thưa đi khi hẹp; nút "Xem bảng số" ở chân mỗi biểu đồ mở bảng nhìn thấy ([Chart.md](../Components/Chart.md) mục *Responsive*). Bảng quá hạn không ẩn cột: hẹp thì cuộn ngang. Thanh phân trang tự bỏ nút theo bề rộng ([Pagination.md](../Components/Pagination.md)); ở khối một trang các nút bị ẩn đều đang `aria-disabled`, nên không mất thao tác nào.

### Accessibility

Mỗi thẻ số bấm được là liên kết có tên truy cập nêu nhãn và giá trị (`stat.ariaLink`); thứ tự `Tab` theo thứ tự DOM: thẻ → liên kết "Xem tất cả" → nút "Xem bảng số" của từng biểu đồ. Mỗi biểu đồ có bảng số tương đương cho công nghệ trợ giúp và câu tóm tắt tính từ dữ liệu ([Chart.md](../Components/Chart.md) mục *Accessibility*); màu chuỗi không đứng một mình (luôn kèm tên và số ở chú giải, chú thích nổi, bảng số); tông trạng thái luôn kèm chữ. Không `aria-live` ở dashboard (không tự đổi giữa phiên). Tiêu đề khối biểu đồ `<h2>`, tiêu đề trang `<h1>`.

### Icon

Bảy icon của thẻ ở trên và `slim-arrow-right` (liên kết "Xem tất cả"), đều có ở [Icons.md](../Icons.md) §5. Không thêm icon.

### Ảnh màn hình

chưa có — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Danh sách 11 chỉ số — đã chốt** (BA 2026-11-28, `TC-US-02`, `TC-BR-04`); bỏ hay thêm chỉ số thì sửa bảng đầu tệp theo BA. *Ai trả lời:* đã trả lời.
2. **Không có "tồn kho thấp":** cần ngưỡng tồn tối thiểu theo sản phẩm hay kho, Pha 3/5 chưa có (`P3-Q…`); thay bằng chỉ số 5. Nếu người dùng muốn chỉ số này thì `ba-analyst` thêm ngưỡng vào cấu hình kho. *Ai trả lời:* người dùng; `ba-analyst`.
3. **Thêm chỉ số Pha 6** (kế hoạch kiểm soát đang đánh giá, phiếu không đạt, thông báo đã gửi) khi dữ liệu có — hiện ngoài lời giao. *Ai trả lời:* người dùng.
4. **Lời đọc tổng hợp và tham số lọc của "Đích khi bấm"**: chưa có card hợp đồng cho Pha 2–5; một lời đọc cho cả dashboard hay mỗi khối một lời quyết cách "Thử lại" (một khối hay cả lô, như tệp 43 *Cần chốt* 6). *Ai trả lời:* `backend-expert`.
5. **Không chọn tháng, không bộ lọc thời gian — đã chốt** (BA 2026-11-28, `TC-BR-03`; biểu đồ 10 là 12 tháng cố định, tháng trống = 0). *Ai trả lời:* đã trả lời.
6. **Tông `iconTone` và icon của bảy thẻ** chưa duyệt bằng mắt; `appointment-2`, `alert`, `task`, `paper-plane`, `receipt`, `business-card`, `map-2` mượn từ bảng icon sẵn có, vài hình gượng. *Ai trả lời:* người dùng.
7. **Tài khoản Nông hộ — đã chốt** (BA 2026-11-28, `TC-AC-01.3`): mở trang của tài khoản Nông hộ, không phải dashboard đơn vị. *Ai trả lời:* đã trả lời.
8. **Câu chữ:** đã duyệt (người dùng 2026-12-04).

### Mã lỗi → chỗ hiện

Mọi lời đọc của màn mang cờ `MAN_TU_HIEN_LOI`: màn tự hiện lỗi trong khối, interceptor không mở hộp lỗi chồng; mã cụ thể chờ hợp đồng.

| Tình huống | Hiện ở |
| --- | --- |
| Mất kết nối, `5xx` không envelope, mã lỗi khác khi đọc một khối | Khối đó `state="error"` kèm "Thử lại" |
| `CORE.RATE_LIMIT.EXCEEDED` (429) | Khối `state="error"`, câu mang số giây chờ (`fe-api-client.md` §2.2); "Thử lại" bấm lại được |
| `CORE.AUTH.FORBIDDEN` (403) | Đường chung (hộp thông báo lỗi, làm mới tập quyền, dựng lại theo quyền mới) |
| Hết phiên (401) | Đường chung về đăng nhập, không thông điệp ở màn |

---

## Trang chủ của tài khoản Nông hộ (`/trang-chu`, tài khoản liên kết nông hộ)

Cùng đường dẫn và cùng component trang chủ; **hình khác** khi phiên có tài khoản liên kết một nông hộ (`CH-BR-13`, `CH-BR-14`; cách FE biết: lời đọc "hồ sơ của tôi" ở [51](./51-nong-nghiep-ho-so-nong-ho-cua-toi.md) *Cần chốt* 1). **Mọi số chỉ đếm bản ghi của hộ mình** (C8). Nông hộ **không thấy menu Pha 6** (gợi ý vai trò *Nông hộ* ở README §5 không cấp `read` các tài nguyên kiểm soát nội bộ, thông báo hệ thống) nên ngoài chuông thông báo ([78](./78-nong-nghiep-khu-thong-bao-trong-ung-dung.md)), trang này là **nơi đầu tiên** họ thấy việc của mình.

### Sơ đồ bố cục

```text
- main
  - PageHeader — tiêu đề "Trang chủ"; mô tả = tên nông hộ · nhóm sản xuất (chữ; "Chưa thuộc nhóm nào" khi bị loại khỏi nhóm — tệp 51)
  - Alert tone="warning" (chỉ khi nông hộ Ngừng hoạt động) — như tệp 51 ("chưa tạo được chứng từ mới")
  - trang — cột, khe --core-space-section-sm
    - dải thẻ số của hộ — core-grid columns="12" gap="md"; mỗi thẻ [coreSpan] { base: 12, sm: 6, lg: 3 }; mỗi thẻ chỉ vẽ khi có quyền Xem nguồn
        "Vườn của tôi" (Pha 1 · `plots`; chữ phụ "{{ha}} ha") · "Mùa vụ tôi tham gia" (Pha 2 · `seasons`, trạng thái Trong mùa vụ có vườn của hộ) · "Công việc cần làm" (Pha 2 · `tasks`: Chưa thực hiện + Yêu cầu làm lại) · "Công việc quá hạn" (Pha 2 · `tasks`, tông `danger`)
        — thẻ thêm khi có quyền: "Yêu cầu cấp phát đang chờ" (Pha 3 · `material-requisitions` của hộ, Chờ phê duyệt)
    - khối việc cần làm (CHỈ khi có quyền Xem công việc) — hàng đầu: <h2> "Việc cần làm của tôi" + liên kết "Xem tất cả"; core-data-grid toolbarConfig = null, tối đa 10 dòng:
        cột Công việc (ghim trái, grow) · Vườn · Ngày dự kiến · Trạng thái (core-tag, C3); sắp theo ngày dự kiến tăng dần, quá hạn lên đầu
    - khối lối tắt — core-card không title: hai liên kết a[coreButton] ghost: "Hồ sơ nông hộ của tôi" (→ tệp 51) · "Nhật ký dịch bệnh" (→ danh sách của hộ, khi có quyền Xem) — KHÔNG phần tử nào có quyền thì KHÔNG vẽ khối
    - khối kết quả kiểm tra (CHỈ khi vai trò có quyền Xem kết quả đánh giá) — core-card title "Kết quả kiểm tra gần nhất": DataGrid không Toolbar, tối đa 5 dòng: Kế hoạch · Ngày hoàn thành · Điểm (%) · Kết quả (tag Đạt/Không đạt); bấm kế hoạch mở phiếu chỉ đọc ([76](./76-nong-nghiep-ke-hoach-kiem-soat-thuc-hien-danh-gia.md) — DG-AC-03.2); KHÔNG hành động khắc phục (DG-AC-03.3)
```

- **Không biểu đồ** ở trang Nông hộ (ít dữ liệu mỗi hộ; đơn giản nhất).
- **Thẻ, bảng, khối** đều theo luật chung của dashboard đơn vị: không vẽ khi thiếu quyền nguồn, `0` khi chưa có, `state` riêng từng khối, lỗi từng khối kèm "Thử lại". **Không** chip "Chỉ dữ liệu của nông hộ tôi" ở trang này (không có Toolbar); phạm vi nói bằng mô tả đầu trang `nongNghiep.trangChu.farmer.scope`.
- **Trang chào Core** thay toàn bộ khi không khối nào vẽ được (như dashboard đơn vị).

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Mô tả đầu trang (phạm vi + hộ) | Số liệu của nông hộ {{household}}. · Chưa thuộc nhóm nào | `nongNghiep.trangChu.farmer.scope` · `.noGroup` |
| Nhãn năm thẻ | Vườn của tôi · Mùa vụ tôi tham gia · Công việc cần làm · Công việc quá hạn · Yêu cầu cấp phát đang chờ | `nongNghiep.trangChu.farmer.stat.plots` · `.seasons` · `.todoTasks` · `.overdueTasks` · `.pendingRequisitions` |
| Chữ phụ thẻ vườn | {{ha}} ha | `nongNghiep.trangChu.farmer.stat.plotsNote` |
| Khối việc cần làm — tiêu đề · cột | Việc cần làm của tôi · Công việc · Vườn · Ngày dự kiến · Trạng thái | `nongNghiep.trangChu.farmer.todo.title` · `.col.task` · `.col.plot` · `.col.dueDate` · `.col.status` |
| Rỗng — việc cần làm | Bạn chưa có việc nào cần làm. | `nongNghiep.trangChu.farmer.empty.todo` |
| Lối tắt | Hồ sơ nông hộ của tôi · Nhật ký dịch bệnh | `nongNghiep.trangChu.farmer.shortcut.profile` · `.shortcut.diary` |
| Khối kết quả kiểm tra — tiêu đề · cột · rỗng | Kết quả kiểm tra gần nhất · Kế hoạch · Ngày hoàn thành · Điểm (%) · Kết quả · Chưa có kết quả kiểm tra nào. | `nongNghiep.trangChu.farmer.assess.title` · `.assess.col.plan` · `.assess.col.date` · `.assess.col.score` · `.assess.col.result` · `.empty.assess` |

Câu dùng chung với dashboard đơn vị (lỗi khối, "Xem tất cả", tên trạng thái) khai một lần ở `nongNghiep.trangChu.*` hay `nongNghiep.chung.*`.

### Trạng thái

- **mặc định:** các khối người xem được phép; số của hộ.
- **đang tải:** như dashboard đơn vị (khung chờ chung tới khi biết quyền và hộ; sau đó mỗi khối tự tải, giữ chỗ cùng chiều cao).
- **rỗng:** thẻ `0`; "Việc cần làm" 0 dòng → `empty.todo` (không mời tạo gì — hộ không tự tạo việc ở đây); "Kết quả kiểm tra" 0 dòng → `empty.assess`; **không có ca tìm/lọc**.
- **lỗi:** từng khối `state="error"` + "Thử lại"; hồ sơ nông hộ không đọc được → `EmptyState` `error` cỡ md thay cả trang, nút "Thử lại" (không biết hộ nào thì không vẽ số liệu của hộ).
- **kiểm tra dữ liệu:** không áp dụng.
- **không quyền:** khối thiếu quyền Xem nguồn → không vẽ; không khối nào vẽ được → trang chào Core; nông hộ **không liên kết hồ sơ** (đã gỡ) → coi như tài khoản thường, thấy dashboard của đơn vị theo vai trò (`CH-BR-13`: gỡ liên kết không khoá vai trò).

### Responsive

Như dashboard đơn vị: thẻ một → hai → bốn cột theo bề rộng lưới; bảng cuộn ngang, cột Công việc ghim trái; không khối nào ẩn. Hai liên kết lối tắt xuống dòng khi hẹp.

### Icon

`business-card` (hồ sơ), `notes` (nhật ký), `slim-arrow-right`, `accept`, `error` (Đạt, Không đạt kèm chữ) — đã có ở [Icons.md](../Icons.md) §5. Không thêm icon.

### Ảnh màn hình

chưa có — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

9. **Trang riêng cho Nông hộ — đã chốt** (BA 2026-11-28, `TC-US-03`); cùng component, chọn hình lúc dựng. *Ai trả lời:* đã trả lời.
10. **Khối "Kết quả kiểm tra gần nhất"** cần vai trò *Nông hộ* có quyền Xem kết quả đánh giá — gợi ý README §5 **không** cấp; nếu người dùng muốn hộ tự xem kết quả thì thêm quyền cho vai trò đó. *Ai trả lời:* người dùng; `ba-analyst`.

---

## Phân quyền theo khối — Trang chủ

Thiếu quyền Xem nguồn thì **không vẽ khối** (không khối trống, không lỗi); tên hành động ở mục *Quyền* của từng tệp nghiệp vụ, không chép khoá ([`../../OWNERSHIP.md`](../../OWNERSHIP.md) §7). Trang không có khoá riêng.

| Khối | Cần Xem | Phạm vi |
| --- | --- | --- |
| Thẻ 1, biểu đồ 9 | Mùa vụ | Đơn vị; tài khoản liên kết nông hộ: mùa vụ có vườn của hộ |
| Thẻ 2, 3, biểu đồ 8, bảng 11 | Công việc | Như trên: công việc của vườn hộ |
| Thẻ 4 | Yêu cầu cấp phát | Như trên: yêu cầu của hộ |
| Thẻ 5 | Phiếu nhập nông sản | Đơn vị (màn kho thường, không cấp nông hộ — CT10 tệp 61) |
| Thẻ 6 | Nông hộ | Đơn vị |
| Thẻ 7 | Vườn | Đơn vị; tài khoản liên kết: vườn của hộ |
| Biểu đồ 10 | Nhật ký dịch bệnh | Đơn vị; tài khoản liên kết: nhật ký của hộ |
| Khối "Kết quả kiểm tra gần nhất" (Nông hộ) | Xem kết quả đánh giá (`control-assessments`) | Phiếu của hộ |
| "Xem tất cả", "Hồ sơ…", "Nhật ký…" | Xem tài nguyên đích | — |

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: màn Module do dự án sở hữu, không có seam `CORE_SCREEN_EXT`. Trang nối vào Core bằng seam `CORE_HOME` có sẵn ([`../../quy-uoc/fe-architecture.md`](../../quy-uoc/fe-architecture.md) §2.5).

---

## Cần chốt chung Pha 6

Người dùng **chưa duyệt** điểm nào; mặc định của `design-expert` dùng được để dựng, đổi thì sửa tệp tương ứng. Nhìn lại trước theo thứ tự quan trọng: 1, 2, 3, 5, 4.

1. **Mức độ, thang điểm — đã chốt** (BA 2026-11-28): ô "Mức độ" ở dòng câu trong bộ, bỏ hai ô % ([75](./75-nong-nghiep-bo-cau-hoi.md)); thang 1–10 ([74](./74-nong-nghiep-nhom-cau-hoi-cau-hoi.md)).
2. **Màn Thực hiện đánh giá là đề xuất** ([76](./76-nong-nghiep-ke-hoach-kiem-soat-thuc-hien-danh-gia.md) *Cần chốt* 9): nguồn không có màn; có thể bỏ nếu làm trên ứng dụng di động.
3. **Khu thông báo A16 chạm Core FE** ([78](./78-nong-nghiep-khu-thong-bao-trong-ung-dung.md); ADR-0181 quyết định 6): tệp 00 và `AppShell.md` **đã cập nhật 2026-11-28** (khe `[coreTopbarEnd]`, hàng *Hành động toàn cục*); khoá `khuThongBao.*` vào bảng dịch của Core khi dựng; **chưa có spec component riêng** (panel là khối ghép của khu) — *Cần chốt* 8 của tệp 78.
4. **Nhóm menu Pha 6 và icon:** hai nhóm *Kiểm soát nội bộ*, *Thông báo* theo nguồn VNPT ([74](./74-nong-nghiep-nhom-cau-hoi-cau-hoi.md) bảng *Khung menu Pha 6*); icon mượn có sẵn (`tags`, `form`, `document-text`, `employee-approvals`, `paper-plane`, `history`), vài hình trùng nhóm khác. Lucide có `clipboard-list`, `circle-help`, `shield-check`, `megaphone`, `bell-ring`; thêm theo [Icons.md](../Icons.md) §6 rồi đổi bảng menu. *Ai trả lời:* người dùng.
5. **Tông nhãn trạng thái** (kế hoạch, phiếu, kết quả, thông báo) mặc định theo nguyên tắc C3, chưa duyệt bằng mắt; đáng xem là *Chờ đánh giá* `warning` và *Đang làm* `warning`. *Ai trả lời:* người dùng.
6. **Khối ghép chưa là component Core:** trình dựng cấu trúc hai cấp của bộ câu hỏi (dùng lại mẫu tệp 53, đề xuất `StructureBuilder` ở tệp 52 *Cần chốt chung* 3); hộp chọn nhiều có lọc ở ValueHelp; panel thông báo. `design-expert` **chưa** viết spec component và **chưa** sửa [COMPONENTS.md](../COMPONENTS.md). *Ai trả lời:* người dùng; `frontend-expert` báo khi dựng.
7. **Câu chữ:** đã duyệt (người dùng 2026-12-04).
8. **Bộ màu:** chờ người dùng duyệt `DESIGN.md` §2, §12 (ADR-0176); mọi màn dùng token ngữ nghĩa, nên đổi bảng màu không sửa tệp nào ở đây.
9. **Mã lỗi, hợp đồng, quyền Pha 6:** chưa card hợp đồng nào; mã ở các tệp 74–79 là đề xuất dạng `NONGNGHIEP.<TÀI_NGUYÊN>.<ĐIỀU_KIỆN>`; khoá quyền theo spec nghiệp vụ là gợi ý. *Ai trả lời:* `backend-expert`.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).
