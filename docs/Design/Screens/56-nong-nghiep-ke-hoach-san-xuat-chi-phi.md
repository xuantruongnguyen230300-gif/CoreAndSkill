---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green — Kế hoạch sản xuất và Kế hoạch chi phí (chỉ xem) — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28, Pha 2 của module `nong-nghiep`. Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; bảng dưới khai phần đã mở source ra so (2026-12-02), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). Hai màn **chỉ đọc**, cùng khuôn: mỗi mùa vụ khi **Khởi chạy** sinh ra đúng một kế hoạch sản xuất và một kế hoạch chi phí; người dùng chỉ **xem** danh sách có thẻ tổng và mở chi tiết. Nguồn nghiệp vụ mỏng (danh sách rỗng, chỉ có quyền Xem Danh sách và Xem chi tiết — `GĐ P2-Q22`, `Q23`, `Q24` là giả định chưa duyệt). Theo [52-nong-nghiep-pha2-khung-menu-khuon-chung.md](./52-nong-nghiep-pha2-khung-menu-khuon-chung.md) (C1–C10) và [44-nong-nghiep-khuon-man-danh-muc.md](./44-nong-nghiep-khuon-man-danh-muc.md) (K1–K15, gọi tắt "K<n>"). Khác khuôn danh mục: **không** nút Thêm mới, không cột hành động, không Nhập/Xuất, **lối vào chi tiết là liên kết ở ô tên** sang **trang** chi tiết (không hộp).

| Có thật hôm nay (đối chiếu 2026-12-02) | Sẽ thành / chưa khớp |
| --- | --- |
| Hai màn chỉ đọc, mỗi màn danh sách và chi tiết `:id`: `src/FE/src/app/modules/nong-nghiep/production-plans/production-plans.routes.ts` — `path: ':id'`; `src/FE/src/app/modules/nong-nghiep/cost-plans/cost-plans.routes.ts` — `path: ':id'` | Dải tổng, bảng chi tiết, tông nhãn, câu chữ, trạng thái từng ca: chưa đối chiếu |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp; bảng trên chỉ phủ phần đã mở.

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); mục menu *Kế hoạch sản xuất* và *Kế hoạch chi phí* ở nhóm *Kế hoạch* (tệp 52)
> **Quyền:** mục *Quyền* của [`ke-hoach-san-xuat/business-rules.md`](../../../spec/nong-nghiep/ke-hoach-san-xuat/business-rules.md) và [`ke-hoach-chi-phi/business-rules.md`](../../../spec/nong-nghiep/ke-hoach-chi-phi/business-rules.md): mỗi menu **chỉ** có *Xem* (danh sách và chi tiết). Xem chi phí là quyền **riêng**, tách khỏi Xem kế hoạch sản xuất và Xem mùa vụ. Bảng *Phân quyền theo nút* cuối tệp

**Nguồn nghiệp vụ:** KHSX-US-01…03, KHSX-BR-01…05; KHCP-US-01…03, KHCP-BR-01…07, KHCP-TB-01. Giả định áp: `GĐ P2-Q22` (kế hoạch sinh từ đâu, cách xét lọc ngày), `Q23`, `Q24` (công thức dự toán), `Q06`, `Q01` (README §7.3). **Không có trạng thái riêng** của kế hoạch (`KHSX-BR-04`). **Ngoài phạm vi bản đầu:** chi phí thực tế, so sánh dự toán với thực tế, hạch toán, lập kế hoạch thu mua.

---

## Kế hoạch sản xuất (`/nong-nghiep/production-plans`, chi tiết `/:id`)

Nguồn nghiệp vụ: KHSX-US-01…03, KHSX-AC-01.1…08, KHSX-AC-02.1…05, KHSX-AC-03.1…03.

### Sơ đồ bố cục

**Danh sách** — khung K1 và C1, thêm dải tổng (C2):

```text
- trang — [coreFill]; khe giữa các khối --core-space-section-sm
  - PageHeader — tiêu đề "Kế hoạch sản xuất" + mô tả một dòng; KHÔNG đường dẫn, KHÔNG nút
  - dải tổng theo bộ lọc (C2) — core-card role="group" "Tổng theo bộ lọc đang xem"
    - core-stat "Tổng kế hoạch" — icon `list` · "Tổng nông hộ" — `people-connected` · "Tổng vườn" — `map-fill` · "Tổng sản lượng dự kiến" — `bar-chart`, coreUnit; "-" khi chưa có hay nhiều đơn vị
  - khối danh sách = core-data-grid fill
    - Toolbar
      - nhóm trái: ô tìm — tên kế hoạch hoặc tên mùa vụ (KHSX-AC-01.3) · nút "Bộ lọc" + chip; panel lọc: Thời gian (khoảng ngày, C4)
      - nhóm phải: không nút nào (không Thêm mới — KHSX-AC-01.6, không Nhập, Xuất)
    - cột (tám, KHÔNG cột hành động): name "Tên kế hoạch sản xuất" (định danh, liên kết sang chi tiết, sắp xếp được, grow) · season "Tên mùa vụ" · process "Quy trình sản xuất"
           · startDate "Ngày bắt đầu" (sắp xếp được, mặc định GIẢM dần) · expectedEnd "Ngày kết thúc dự kiến" · householdCount "Số nông hộ" (căn phải) · plotCount "Số vườn" (căn phải) · area "Diện tích" (căn phải, coreUnit ha)
    - emptyTemplate, errorTemplate, Pagination — như C1
```

**Chi tiết** — trang đọc, không `ObjectPage` (không phần sửa cuộn liền):

```text
- Khung ứng dụng
  - main — cuộn theo nội dung; khe giữa các khối --core-space-section-sm
    - PageHeader — breadcrumb "Kế hoạch sản xuất / {tên}" (mục đầu quay về danh sách giữ nguyên bộ lọc); tiêu đề = tên kế hoạch; KHÔNG [corePageMeta] (không có trạng thái), KHÔNG [corePageActions]
    - Alert tone="info" — "Kế hoạch chỉ để xem. Muốn đổi, hãy sửa ở mùa vụ hoặc công việc." kèm liên kết "Mở mùa vụ" (chỉ khi có quyền Xem mùa vụ)
    - dải thẻ số — core-grid columns="12" gap="md"; mỗi thẻ [coreSpan] { base: 12, sm: 6, lg: 4 }
      - core-card → core-stat "Số nông hộ" — `people-connected` · "Số vườn" — `map-fill` · "Diện tích" — `map-2`, coreUnit ha
    - Tabs label "Kế hoạch sản xuất: thông tin, nông hộ và vườn, công việc" (panels bật; value trên URL ?tab=info|plots|tasks)
      - tab "Thông tin" → core-card — dl[coreDescriptions] columns="auto": Tên kế hoạch · Mùa vụ (liên kết) · Quy trình sản xuất (kèm "Phiên bản {n}") · Ngày bắt đầu · Ngày kết thúc dự kiến
      - tab "Nông hộ và vườn" → DataGrid không fill: Toolbar chỉ ô tìm; cột Nông hộ · Vườn (định danh) · Địa chỉ · Diện tích (ha); không cột hành động
      - tab "Công việc theo giai đoạn" → cây CHỈ ĐỌC của quy trình đã chốt (cùng cây chỉ đọc ở [53](./53-nong-nghiep-quy-trinh-san-xuat.md), mục *Chi tiết quy trình*): Giai đoạn › Công đoạn › Công việc; mỗi hàng công việc thêm "Ngày dự kiến {{từ}} – {{đến}}" (ngày thật, máy chủ tính từ ngày bắt đầu mùa vụ); nút "Mở rộng tất cả" · "Thu gọn tất cả"
```

- **Kế hoạch tự xuất hiện khi mùa vụ khởi chạy** (`KHSX-AC-02.1…05`): mùa vụ còn Khởi tạo thì **không có** kế hoạch trong danh sách; mùa vụ bị Đã huỷ thì kế hoạch **còn để xem**. Tên mặc định = tên mùa vụ; ngày kết thúc dự kiến đổi theo mùa vụ (`KHSX-AC-02.4`): FE chỉ hiện giá trị máy chủ trả.
- **Số nông hộ, số vườn, diện tích là số tính** từ vườn của mùa vụ (`KHSX-BR-02`); FE không tự cộng.
- **Chọn hàng công việc** trong tab *Công việc theo giai đoạn* mở hộp công việc mẫu chỉ đọc (cùng hộp ở [53](./53-nong-nghiep-quy-trinh-san-xuat.md)).

### Câu chữ

Danh từ `{{doiTuong}}` = *kế hoạch sản xuất*. Câu mẫu K15 áp (không có dòng cho nút Thêm, hộp form, xoá, nhập, xuất), trừ các dòng ghi đè.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề màn, mục menu | Kế hoạch sản xuất | `nongNghiep.productionPlans.title` · `menu.nong-nghiep-production-plans` |
| Mô tả (ghi đè) | Kế hoạch của từng mùa vụ đã khởi chạy: quy mô nông hộ, vườn và công việc. Chỉ để xem. | `nongNghiep.productionPlans.description` |
| Ô tìm (ghi đè) | Tìm theo tên kế hoạch hoặc mùa vụ | `nongNghiep.productionPlans.search.label` |
| Tiêu đề cột | Tên kế hoạch sản xuất · Tên mùa vụ · Quy trình sản xuất · Ngày bắt đầu · Ngày kết thúc dự kiến · Số nông hộ · Số vườn · Diện tích | `nongNghiep.productionPlans.column.name` · `.season` · `.process` · `.startDate` · `.expectedEnd` · `.householdCount` · `.plotCount` · `.area` |
| Nhãn trường lọc riêng | Thời gian | `nongNghiep.productionPlans.filter.period` |
| Dải tổng — tên nhóm · bốn nhãn | Tổng theo bộ lọc đang xem · Tổng kế hoạch · Tổng nông hộ · Tổng vườn · Tổng sản lượng dự kiến | `nongNghiep.productionPlans.stat.group` · `.plans` · `.households` · `.plots` · `.expectedYield` |
| Rỗng — chưa có · mô tả | Chưa có kế hoạch sản xuất. · Kế hoạch xuất hiện khi một mùa vụ được khởi chạy. | `nongNghiep.productionPlans.empty.title` · `.empty.description` |
| Đường dẫn · tiêu đề chi tiết | Kế hoạch sản xuất / {{name}} | `nongNghiep.productionPlans.detail.breadcrumb` |
| Dải thông tin · liên kết | Kế hoạch chỉ để xem. Muốn đổi, hãy sửa ở mùa vụ hoặc công việc. · Mở mùa vụ | `nongNghiep.productionPlans.detail.readonlyNotice` · `.openSeason` |
| Nhãn ba thẻ số | Số nông hộ · Số vườn · Diện tích | `nongNghiep.productionPlans.detail.stat.households` · `.plots` · `.area` |
| Tên `Tabs` · ba tab | Kế hoạch sản xuất: thông tin, nông hộ và vườn, công việc · Thông tin · Nông hộ và vườn · Công việc theo giai đoạn | `nongNghiep.productionPlans.detail.tabs.label` · `.tabs.info` · `.tabs.plots` · `.tabs.tasks` |
| Nhãn mục thông tin | Tên kế hoạch · Mùa vụ · Quy trình sản xuất · Ngày bắt đầu · Ngày kết thúc dự kiến | `nongNghiep.productionPlans.detail.field.name` · `.season` · `.process` · `.startDate` · `.expectedEnd` |
| Ngày dự kiến của công việc · mở/thu tất cả | Ngày dự kiến {{from}} – {{to}} · Mở rộng tất cả · Thu gọn tất cả | `nongNghiep.productionPlans.detail.taskDates` · dùng `nongNghiep.productionProcesses.structure.expandAll` · `.collapseAll` |
| Không còn tồn tại | Kế hoạch không còn tồn tại. | `nongNghiep.productionPlans.detail.notFound` |

### Trạng thái

- **mặc định** (danh sách): tối đa 20 dòng, dải tổng hiện bốn số của toàn bộ kết quả khớp bộ lọc. *Chi tiết:* ba thẻ số và tab theo `?tab=`.
- **đang tải:** như K12 và C2 (lưới trống cùng chiều cao, dải tổng `state="loading"`). Chi tiết: `PageHeader` `loading`, ba thẻ `state="loading"`, tab giữ chỗ bằng `Skeleton`.
- **rỗng — chưa có:** `EmptyState` `first-use` **không nút** (không có thao tác tạo — `KHSX-AC-01.6`); dải tổng hiện 0 hay "-" (`KHSX-AC-01.5`).
- **rỗng — lọc không ra:** `EmptyState` `no-results`, nút "Xoá tìm kiếm và bộ lọc". Tab *Nông hộ và vườn* của chi tiết rỗng: `EmptyState` cỡ gọn của lưới.
- **lỗi:** `errorTemplate` như K12; chi tiết — `EmptyState` `error` cỡ md nút "Thử lại" thay phần dưới `PageHeader`; kế hoạch không còn (mùa vụ bị xoá sau khi tải, `KHSX-AC-03.3`) — `EmptyState` "Kế hoạch không còn tồn tại" kèm nút về danh sách; địa chỉ chi tiết thiếu quyền Xem — chặn như Core.
- **kiểm tra dữ liệu:** không áp dụng — màn không có form và ô tìm nhận mọi ký tự.

### Responsive

Như K13. Tám cột nên từ 1440 trở xuống cuộn ngang trong vùng lưới; cột *Tên kế hoạch sản xuất* ghim trái; không cột hành động; không cột nào ẩn. Dải tổng: bốn thẻ một hàng ở 1440, hai hàng hai thẻ ở 1024, một cột ở 749 trở xuống. Chi tiết: ba thẻ số một cột dưới `sm`, hai đến `lg`, ba; `Tabs` hết chỗ thì "Xem thêm"; cây công việc giữ độ thụt `--core-space-inset-lg`, hàng công việc xuống hai dòng dưới `$bp-md`; không dữ liệu nào bị ẩn.

### Icon

Bảng [Icons.md](../Icons.md) §5: `search`, `filter`, `clear-filter`, `refresh`, `list`, `people-connected`, `map-fill`, `map-2`, `bar-chart`, `navigation-down-arrow`, `navigation-right-arrow`, `information`. Menu: `list`, nhóm cha `folder`.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Chi tiết là trang, không hộp:** nghiệp vụ nói "hộp/trang chỉ đọc" (`KHSX-AC-03.1`); spec chọn trang vì có lưới nông hộ–vườn và cây công việc. *Ai trả lời:* người dùng.
2. **Cách xét lọc Thời gian** (`GĐ P2-Q22`): giao khoảng [bắt đầu, kết thúc dự kiến] (C4). *Ai trả lời:* `ba-analyst`.
3. **Ngày dự kiến theo công việc mẫu** (không theo từng vườn): nghiệp vụ nói chi tiết có "danh sách công việc theo giai đoạn kèm ngày dự kiến"; spec hiện cây quy trình đã chốt kèm ngày thật, không phải từng dòng công việc đã sinh (màn Công việc có). *Ai trả lời:* người dùng.
4. **Kế hoạch có thể chỉ là "cách nhìn"** của mùa vụ, không bảng riêng (`GĐ P2-Q22`); không ảnh hưởng giao diện. *Ai trả lời:* `architect`.
5. **Câu chữ:** đã duyệt (người dùng 2026-12-04).

---

## Kế hoạch chi phí (`/nong-nghiep/cost-plans`, chi tiết `/:id`)

Nguồn nghiệp vụ: KHCP-US-01…03, KHCP-AC-01.1…08, KHCP-AC-02.1…08, KHCP-AC-03.1…03, KHCP-BR-01…07, KHCP-TB-01. Dự toán **chốt lúc Khởi chạy** (`GĐ P2-Q23`): đơn giá đổi hay việc phát sinh sau đó **không** đổi tổng (`KHCP-AC-02.6`, `02.7`). Tiền là đồng, số nguyên, không âm (`KHCP-BR-02`): hiển thị bằng `coreMoney` (dấu phân cách hàng nghìn, không số lẻ).

### Sơ đồ bố cục

**Danh sách** — khung K1 và C1, thêm dải tổng (C2):

```text
- trang — [coreFill]; khe giữa các khối --core-space-section-sm
  - PageHeader — tiêu đề "Kế hoạch chi phí" + mô tả một dòng; KHÔNG đường dẫn, KHÔNG nút
  - dải tổng theo bộ lọc (C2) — core-card role="group"
    - core-stat "Tổng kế hoạch" — icon `list` · "Tổng dự toán" — icon `wallet`, coreMoney (đơn vị đồng) · "Nông hộ" — `people-connected` · "Vườn" — `map-fill`
  - khối danh sách = core-data-grid fill
    - Toolbar
      - nhóm trái: ô tìm — tên kế hoạch chi phí hoặc tên mùa vụ (KHCP-AC-01.3) · nút "Bộ lọc" + chip; panel lọc: Thời gian (khoảng ngày, C4) · Nhóm sản xuất (Combobox) · Mùa vụ (Combobox)
      - nhóm phải: không nút nào
    - cột (chín, KHÔNG cột hành động): group "Nhóm sản xuất" · name "Tên kế hoạch chi phí" (định danh, liên kết sang chi tiết, sắp xếp được, grow) · season "Mùa vụ"
           · startDate "Ngày bắt đầu" (sắp xếp được, mặc định GIẢM dần) · expectedEnd "Ngày kết thúc dự kiến" · totalBudget "Tổng dự toán" (căn phải, coreMoney, sắp xếp được)
           · householdCount "Số nông hộ" · plotCount "Số vườn" · area "Diện tích" (căn phải, coreUnit ha)
    - emptyTemplate, errorTemplate, Pagination — như C1
```

**Chi tiết:**

```text
- Khung ứng dụng
  - main — cuộn theo nội dung
    - PageHeader — breadcrumb "Kế hoạch chi phí / {tên}"; tiêu đề = tên kế hoạch; KHÔNG meta, KHÔNG actions
    - Alert tone="warning" (chỉ khi có khoản thiếu đơn giá) — KHCP-TB-01: "{{count}} khoản vật tư chưa có đơn giá trong Ngân hàng giá nên đang tính 0; tổng dự toán thấp hơn thực tế." kèm liên kết "Mở Ngân hàng giá" (chỉ khi có quyền Xem)
    - Alert tone="info" — "Dự toán đã chốt lúc khởi chạy mùa vụ; không đổi theo đơn giá hay công việc phát sinh sau đó."
    - dải thẻ số — core-grid columns="12" gap="md"; mỗi thẻ [coreSpan] { base: 12, sm: 6, lg: 4 }
      - core-card → core-stat "Tổng dự toán" — icon `wallet` · "Dự toán nhân công" — icon `account` · "Dự toán vật tư" — icon `product`; cả ba coreMoney
    - Tabs label "Kế hoạch chi phí: thông tin, chi tiết dự toán" (panels bật; value trên URL ?tab=info|items)
      - tab "Thông tin" → core-card — dl[coreDescriptions] columns="auto": Tên kế hoạch · Nhóm sản xuất · Mùa vụ (liên kết) · Ngày bắt đầu · Ngày kết thúc dự kiến · Số nông hộ · Số vườn · Diện tích
      - tab "Chi tiết dự toán" →
          - Segmented "Loại chi phí" — "Tất cả" · "Nhân công" · "Vật tư" (ba chế độ loại trừ của cùng khối; đặt trên khối lưới, trong tab)
          - DataGrid không fill (phân trang số phía máy chủ): Toolbar chỉ ô tìm (tên công việc hoặc vườn); cột Công việc (định danh) · Vườn · Loại (tag: Nhân công `none`, Vật tư `none`) · Số tiền (căn phải, coreMoney) · Ghi chú ("Thiếu đơn giá" bằng core-tag `warning` khi dòng thiếu); không cột hành động
```

- **Tổng dự toán bằng tổng các dòng chi tiết** (`KHCP-AC-03.3`): do máy chủ bảo đảm, FE hiện đúng số trả về, không tự cộng lại.
- **Mùa vụ chưa khởi chạy** không có kế hoạch chi phí trong danh sách (`KHCP-AC-02.8`).
- **Tài khoản liên kết nông hộ:** **không có quyền xem** (`KHCP-BR-07`, `KHCP-AC-01.8`): không thấy mục menu; mở địa chỉ thì bị chặn như tuyến thiếu quyền; không có phạm vi theo hộ cho màn này.

### Câu chữ

Danh từ `{{doiTuong}}` = *kế hoạch chi phí*. Câu mẫu K15 áp (trừ các dòng không có), trừ các dòng ghi đè.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề màn, mục menu | Kế hoạch chi phí | `nongNghiep.costPlans.title` · `menu.nong-nghiep-cost-plans` |
| Mô tả (ghi đè) | Tổng dự toán của từng mùa vụ đã khởi chạy: nhân công và vật tư. Chỉ để xem. | `nongNghiep.costPlans.description` |
| Ô tìm (ghi đè) | Tìm theo tên kế hoạch hoặc mùa vụ | `nongNghiep.costPlans.search.label` |
| Tiêu đề cột | Nhóm sản xuất · Tên kế hoạch chi phí · Mùa vụ · Ngày bắt đầu · Ngày kết thúc dự kiến · Tổng dự toán · Số nông hộ · Số vườn · Diện tích | `nongNghiep.costPlans.column.group` · `.name` · `.season` · `.startDate` · `.expectedEnd` · `.totalBudget` · `.householdCount` · `.plotCount` · `.area` |
| Nhãn trường lọc riêng | Thời gian · Nhóm sản xuất · Mùa vụ | `nongNghiep.costPlans.filter.period` · `.group` · `.season` |
| Dải tổng — tên nhóm · bốn nhãn | Tổng theo bộ lọc đang xem · Tổng kế hoạch · Tổng dự toán · Nông hộ · Vườn | `nongNghiep.costPlans.stat.group` · `.plans` · `.totalBudget` · `.households` · `.plots` |
| Rỗng — chưa có · mô tả | Chưa có kế hoạch chi phí. · Kế hoạch xuất hiện khi một mùa vụ được khởi chạy. | `nongNghiep.costPlans.empty.title` · `.empty.description` |
| Đường dẫn · tiêu đề chi tiết | Kế hoạch chi phí / {{name}} | `nongNghiep.costPlans.detail.breadcrumb` |
| Dải thiếu đơn giá · liên kết | {{count}} khoản vật tư chưa có đơn giá trong Ngân hàng giá nên đang tính 0; tổng dự toán thấp hơn thực tế. · Mở Ngân hàng giá | `nongNghiep.costPlans.detail.missingPriceNotice` · `.openPriceBank` |
| Dải thông tin dự toán đã chốt | Dự toán đã chốt lúc khởi chạy mùa vụ; không đổi theo đơn giá hay công việc phát sinh sau đó. | `nongNghiep.costPlans.detail.frozenNotice` |
| Nhãn ba thẻ số | Tổng dự toán · Dự toán nhân công · Dự toán vật tư | `nongNghiep.costPlans.detail.stat.total` · `.labor` · `.material` |
| Tên `Tabs` · hai tab | Kế hoạch chi phí: thông tin, chi tiết dự toán · Thông tin · Chi tiết dự toán | `nongNghiep.costPlans.detail.tabs.label` · `.tabs.info` · `.tabs.items` |
| Nhãn mục thông tin | Tên kế hoạch · Nhóm sản xuất · Mùa vụ · Ngày bắt đầu · Ngày kết thúc dự kiến · Số nông hộ · Số vườn · Diện tích | `nongNghiep.costPlans.detail.field.name` · `.group` · `.season` · `.startDate` · `.expectedEnd` · `.householdCount` · `.plotCount` · `.area` |
| `Segmented` — nhãn nhóm · ba mục | Loại chi phí · Tất cả · Nhân công · Vật tư | `nongNghiep.costPlans.items.kindLabel` · `.kind.all` · `.kind.labor` · `.kind.material` |
| Tiêu đề cột chi tiết · tag thiếu đơn giá | Công việc · Vườn · Loại · Số tiền · Ghi chú · Thiếu đơn giá | `nongNghiep.costPlans.items.column.task` · `.column.plot` · `.column.kind` · `.column.amount` · `.column.note` · `.missingPrice` |
| Ô tìm chi tiết · lưới chi tiết rỗng · không còn tồn tại | Tìm theo công việc hoặc vườn · Kế hoạch chưa có khoản dự toán nào. · Kế hoạch không còn tồn tại. | `nongNghiep.costPlans.items.search` · `.items.empty` · `nongNghiep.costPlans.detail.notFound` |

### Trạng thái

- **mặc định** (danh sách): tối đa 20 dòng, dải tổng hiện bốn số của toàn bộ kết quả; ví dụ hai kế hoạch 10.000.000 và 5.000.000 thì *Tổng dự toán* 15.000.000 (`KHCP-AC-01.4`).
- **đang tải:** như K12 và C2; chi tiết: `PageHeader` `loading`, ba thẻ `state="loading"`, tab giữ chỗ bằng `Skeleton`.
- **rỗng — chưa có:** `EmptyState` `first-use` **không nút**; dải tổng hiện 0 hay "-". *Lọc không ra:* `no-results` kèm nút xoá lọc (`KHCP-AC-01.7`). Tab chi tiết rỗng (kế hoạch không khoản nào): `EmptyState` cỡ gọn.
- **lỗi:** như K12; chi tiết như kế hoạch sản xuất; mất một thẻ số không kéo cả trang.
- **kiểm tra dữ liệu:** không áp dụng.

### Responsive

Như K13. Chín cột cuộn ngang trong vùng lưới; cột *Tên kế hoạch chi phí* ghim trái; không cột hành động. Dải tổng như kế hoạch sản xuất. Chi tiết: ba thẻ số một cột dưới `sm`; `Segmented` giữ ba mục ở mọi bề rộng; lưới chi tiết cuộn ngang trong khung, cột *Công việc* ghim trái.

### Icon

Bảng [Icons.md](../Icons.md) §5: `search`, `filter`, `clear-filter`, `refresh`, `list`, `wallet`, `people-connected`, `map-fill`, `account`, `product`, `alert`, `information`. Menu: `wallet`, nhóm cha `folder`.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Đơn vị tiền ở thẻ và cột:** nguồn hiện "VNĐ" cạnh tiêu đề; spec dùng `coreMoney` (đơn vị đồng) và đặt đơn vị ở nhãn thẻ khi cần. *Ai trả lời:* người dùng.
2. **Chi tiết dự toán theo công việc × vườn** (`KHCP-AC-03.1`): spec hiện mỗi dòng một cặp công việc–vườn–loại; gộp theo công việc nếu danh sách quá dài (nhiều vườn). *Ai trả lời:* người dùng sau khi thử với dữ liệu thật.
3. **Cờ "Thiếu đơn giá" ở cấp dòng:** nghiệp vụ chỉ nói đánh dấu (`KHCP-AC-02.4`); spec dùng `core-tag` `warning` kèm chữ. *Ai trả lời:* người dùng.
4. **Công thức dự toán** (`GĐ P2-Q24`) và nhân công theo "loại chi phí nhân công" chưa có danh mục — màn chỉ hiện số máy chủ trả. *Ai trả lời:* `ba-analyst`.
5. **Câu chữ:** đã duyệt (người dùng 2026-12-04).

---

## Phân quyền theo nút — Kế hoạch sản xuất và Kế hoạch chi phí

| Phần tử | Hành động (mục *Quyền*) |
| --- | --- |
| Mục menu, tuyến danh sách, liên kết ở ô tên, trang chi tiết, mọi tab | Xem (của chính menu đó) |
| Liên kết "Mở mùa vụ", "Mở Ngân hàng giá" | Xem của tài nguyên đích (không có quyền thì không vẽ liên kết) |

Không có nút nào khác để phân quyền: hai màn không Thêm, Sửa, Xoá, Nhập, Xuất. **Tài khoản liên kết nông hộ:** vai trò gợi ý không có Xem hai menu (`KHSX-BR-05`, `KHCP-BR-07`) nên không thấy mục menu và địa chỉ bị chặn; nếu vai trò vẫn được cấp, màn **không** lọc theo hộ (dữ liệu của cả mùa vụ) — chỉ là cấu hình vai trò, ngoài giao diện (*Cần chốt* ở [60](./60-nong-nghiep-man-nong-ho-pha2.md)).

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: màn Module, không có seam `CORE_SCREEN_EXT`.
