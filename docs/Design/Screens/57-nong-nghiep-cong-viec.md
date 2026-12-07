---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green — Công việc (danh sách, báo hoàn thành, duyệt, làm lại, công việc phát sinh) — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28, Pha 2 của module `nong-nghiep`. Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; bảng dưới khai phần đã mở source ra so (2026-12-02), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). Mỗi việc cụ thể ở **một vườn của một nông hộ trong một mùa vụ** là một dòng công việc: sinh khi mùa vụ khởi chạy (**theo quy trình**) hoặc thêm ngoài quy trình (**phát sinh**, kèm lý do). Việc làm xong được **đánh giá chất lượng**: duyệt hoặc yêu cầu làm lại. **Nông hộ tự đăng nhập** (người dùng chốt 28/11/2026) để xem việc của vườn mình, báo hoàn thành và tạo việc phát sinh cho vườn mình; người của nhóm duyệt và có thể báo thay. Nghiệp vụ nói luồng duyệt **hoàn toàn chưa thấy ở nguồn** (`GĐ P2-Q12`…`Q17` là giả định chưa duyệt, README §7.3). Theo [52-nong-nghiep-pha2-khung-menu-khuon-chung.md](./52-nong-nghiep-pha2-khung-menu-khuon-chung.md) (C1–C10) và [44-nong-nghiep-khuon-man-danh-muc.md](./44-nong-nghiep-khuon-man-danh-muc.md) (K1–K15, gọi tắt "K<n>"). Phần việc riêng của tài khoản Nông hộ: [60-nong-nghiep-man-nong-ho-pha2.md](./60-nong-nghiep-man-nong-ho-pha2.md).

| Có thật hôm nay (đối chiếu 2026-12-02) | Sẽ thành / chưa khớp |
| --- | --- |
| Dải lọc nhanh trên danh sách: `Segmented` nguồn công việc và `Tabs` trạng thái: `src/FE/src/app/modules/nong-nghiep/tasks/pages/task-list/task-list.page.html` — `<core-segmented`; `src/FE/src/app/modules/nong-nghiep/tasks/pages/task-list/task-list.page.html` — `<core-tabs` | Câu chữ, bảng nhập tệp, responsive, accessibility, trạng thái từng ca: chưa đối chiếu từng câu |
| Không xoá, không nhập/xuất công việc ở bản đầu: `src/FE/src/app/modules/nong-nghiep/tasks/services/tasks.service.ts` — `KHÔNG tệp đính kèm ở bản đầu` | — |
| **Lệch** — hộp Báo hoàn thành chưa có tệp đính kèm: `src/FE/src/app/modules/nong-nghiep/tasks/state/task-report.store.ts` — `Tệp đính kèm CHƯA có` | Spec vẽ *Tệp đính kèm* ở hộp Báo hoàn thành; code chưa có vì card chưa có hợp đồng tệp. Chờ người dùng và `architect` |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp; bảng trên chỉ phủ phần đã mở.

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); mục menu *Công việc* ở nhóm *Vận hành sản xuất* (tệp 52)
> **Quyền:** mục *Quyền* của [`cong-viec/business-rules.md`](../../../spec/nong-nghiep/cong-viec/business-rules.md) (Xem, Thêm công việc phát sinh, Sửa, **Báo hoàn thành**, **Duyệt** và Yêu cầu làm lại; **không có Xoá**). Bảng *Hành động theo trạng thái* và *Phân quyền theo nút* cuối tệp

**Nguồn nghiệp vụ:** CV-US-01…05, CV-BR-01…15, CV-TB-01…04. Giả định áp: `GĐ P2-Q01`, `Q02`, `Q04`, `Q11`…`Q17`, `Q19`, `Q24` (README §7.3). **Ngoài phạm vi bản đầu:** sinh phiếu cấp phát hay xuất kho từ công việc (Pha 3, `GĐ P2-Q16`), chi phí thực tế, chấm điểm kiểm soát nội bộ, thông báo nhắc việc, xoá công việc, ứng dụng di động cho nông hộ.

---

## Danh sách công việc (`/nong-nghiep/tasks`)

Nguồn nghiệp vụ: CV-US-01, CV-AC-01.1…11. Khuôn C1; có **dải lọc nhanh** trên khối danh sách (ngoại lệ 2 ở tệp 52).

### Sơ đồ bố cục

```text
- Khung ứng dụng
  - main — màn danh sách lấp đúng chiều cao nên main không cuộn
    - trang — [coreFill]; khe giữa các khối --core-space-section-sm
      - PageHeader — tiêu đề "Đánh giá chất lượng công việc" + mô tả một dòng; KHÔNG đường dẫn, KHÔNG nút
      - dải lọc nhanh — core-inline, xuống dòng khi hẹp (ngoại lệ 2)
        - Segmented "Nguồn công việc" — "Công việc theo quy trình" · "Công việc phát sinh" (mặc định theo quy trình; CV-AC-01.1)
        - Tabs panels tắt, label "Trạng thái công việc" (tab lọc có số đếm) — "Tất cả" · "Chờ duyệt (n)" · "Yêu cầu làm lại (n)" · "Quá hạn (n)" · "Hoàn thành (n)" (CV-AC-01.4)
      - khối danh sách = core-data-grid fill
        - Toolbar
          - nhóm trái: ô tìm — tên công việc hoặc tên nông hộ (hộ liên kết: chỉ tên công việc) · nút "Bộ lọc" + chip
              panel lọc: Mùa vụ (Combobox) · Ngày dự kiến (khoảng ngày, C4) · Ngày thực hiện (khoảng ngày, C4)
          - nhóm phải: vạch ngăn không vẽ (không Nhập, Xuất, "…") · Button primary "Thêm công việc phát sinh…" icon `add` (mở hộp, mục dưới)
        - cột (mười + hành động): name "Tên công việc" (định danh, liên kết mở hộp xem, sắp xếp được, grow) · household "Nông hộ" (KHÔNG vẽ cho tài khoản liên kết nông hộ)
               · plot "Tên vườn" · season "Mùa vụ" · plannedDate "Ngày dự kiến" ("dd/MM/yyyy – dd/MM/yyyy", sắp xếp được theo ngày kết thúc, mặc định TĂNG dần)
               · doneDate "Ngày thực hiện" ("—" khi chưa có) · techCheck "Cần kỹ thuật kiểm tra" ("Có" · "—") · required "Bắt buộc" ("Có" · "—") · status "Trạng thái" (tag, C3) · hành động (hai nút: nút theo trạng thái · overflow)
        - hành động: nút 1 — `accept` "Báo hoàn thành…" hay `employee-approvals` "Duyệt…" (theo trạng thái, mục *Hành động theo trạng thái*) · `overflow` (Menu): "Yêu cầu làm lại…" (Chờ duyệt) · "Sửa…" (theo quyền và trạng thái)
        - emptyTemplate — EmptyState cỡ md, hai ca (K12), câu theo nguồn đang chọn; errorTemplate — EmptyState error cỡ md, nút "Thử lại"; Pagination — như C1
  - lớp nổi (tầng 5) — hộp xem, hộp báo hoàn thành, hộp lý do làm lại, hộp xác nhận duyệt, hộp công việc phát sinh/sửa (các mục dưới), Toast
```

- **Dải lọc nhanh (ngoại lệ 2):** `Segmented` chọn **nguồn**, `Tabs` tab lọc chọn **trạng thái**; hai thứ **cộng** với panel lọc (HOẶC trong cùng tiêu chí, VÀ giữa các tiêu chí). Số trên mỗi tab là số việc **khớp nguồn đang chọn và bộ lọc**, trừ chính tiêu chí trạng thái (`CV-AC-01.4`, `01.6`: đổi tab nguồn thì số đổi theo); do máy chủ tính; bấm tab "Chờ duyệt (3)" thì bảng chỉ có 3 việc đó (`CV-AC-01.5`). Đổi nguồn hay trạng thái thì về trang 1 và đọc lên kết quả (vùng báo kết quả của lưới). Tab lọc là ngoại lệ có chủ đích của `Tabs` ([Tabs.md](../Components/Tabs.md) mục *Biến thể*, *Cần chốt* 1: `panels` tắt, lệch APG).
- **Tab "Chờ duyệt"** gộp cả việc *Chờ duyệt* (đã báo xong) lẫn *Chờ duyệt phát sinh* (nông hộ tạo, chưa được làm); nhãn trạng thái trong hàng phân biệt hai loại (C3, *Cần chốt* 2).
- **Quá hạn** là nhãn tính (C3): đếm vào tab "Quá hạn" mọi việc *Chưa thực hiện* hay *Yêu cầu làm lại* có ngày dự kiến đã qua (`CV-AC-03.9`).
- **Ngày dự kiến** là khoảng [bắt đầu, kết thúc] của việc (`CV-AC-01.2` chỉ nói "Ngày dự kiến"; xem *Cần chốt* 3).
- **URL:** `source=process|extra`, `status=all|pending|rework|overdue|done`, `season`, `searchText`, khoảng ngày; giá trị mặc định (`process`, `all`) không lên URL. Liên kết từ chi tiết mùa vụ mang `?season=<id>`; khi có `season` thì chip "Mùa vụ: {{tên}}" hiện trong hàng chip.
- **Không cột chọn, không hành động hàng loạt, không Xuất** (nguồn không có).
- **Tài khoản liên kết nông hộ** (C8, `CV-AC-01.10`, `01.11`): chip chỉ đọc "Chỉ dữ liệu của nông hộ tôi"; **không cột Nông hộ**, ô tìm chỉ theo tên công việc; thẻ trạng thái chỉ đếm việc của hộ; không có "Duyệt…" và "Yêu cầu làm lại…"; mở việc của hộ khác theo địa chỉ như không tồn tại.

### Câu chữ

Danh từ `{{doiTuong}}` = *công việc*. Câu mẫu K15 áp, trừ các dòng ghi đè.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề màn · mục menu | Đánh giá chất lượng công việc · Công việc | `nongNghiep.tasks.title` · `menu.nong-nghiep-tasks` |
| Mô tả (ghi đè) | Việc của từng vườn trong mùa vụ: báo hoàn thành, duyệt và yêu cầu làm lại. | `nongNghiep.tasks.description` |
| Ô tìm (ghi đè) · ô tìm của hộ | Tìm theo tên công việc hoặc nông hộ · Tìm theo tên công việc | `nongNghiep.tasks.search.label` · `.search.labelHousehold` |
| `Segmented` — nhãn nhóm · hai mục | Nguồn công việc · Công việc theo quy trình · Công việc phát sinh | `nongNghiep.tasks.source.label` · `.source.process` · `.source.extra` |
| `Tabs` lọc — tên · năm tab | Trạng thái công việc · Tất cả · Chờ duyệt · Yêu cầu làm lại · Quá hạn · Hoàn thành | `nongNghiep.tasks.statusTabs.label` · `.all` · `.pending` · `.rework` · `.overdue` · `.done` |
| Nút chính (ghi đè `…action.add`) | Thêm công việc phát sinh… | `nongNghiep.tasks.action.add` |
| Tiêu đề cột | Tên công việc · Nông hộ · Tên vườn · Mùa vụ · Ngày dự kiến · Ngày thực hiện · Cần kỹ thuật kiểm tra · Bắt buộc | `nongNghiep.tasks.column.name` · `.household` · `.plot` · `.season` · `.plannedDate` · `.doneDate` · `.techCheck` · `.required` |
| Giá trị ô cờ | Có | `nongNghiep.tasks.flag.yes` |
| Nhãn trường lọc riêng | Mùa vụ · Ngày dự kiến · Ngày thực hiện | `nongNghiep.tasks.filter.season` · `.plannedDate` · `.doneDate` |
| Giá trị trạng thái | Chưa thực hiện · Chờ duyệt · Chờ duyệt phát sinh · Yêu cầu làm lại · Quá hạn · Hoàn thành | `nongNghiep.tasks.status.todo` · `.pending` · `.pendingExtra` · `.rework` · `.overdue` · `.done` |
| `aria-label` nút theo trạng thái · mục menu | Báo hoàn thành {{name}} · Duyệt {{name}} · Yêu cầu làm lại {{name}} · Sửa {{name}} | `nongNghiep.tasks.row.reportLabel` · `.approveLabel` · `.reworkLabel` · `.editLabel` |
| Tooltip nút theo trạng thái · mục menu | Báo hoàn thành… · Duyệt… · Yêu cầu làm lại… · Sửa… | `nongNghiep.tasks.row.report` · `.approve` · `.rework` · `.edit` |
| Rỗng theo quy trình — tiêu đề · mô tả | Chưa có công việc theo quy trình. · Công việc theo quy trình xuất hiện khi mùa vụ được khởi chạy. | `nongNghiep.tasks.empty.processTitle` · `.empty.processDescription` |
| Rỗng phát sinh — tiêu đề · mô tả | Chưa có công việc phát sinh. · Thêm công việc khi có việc ngoài quy trình. | `nongNghiep.tasks.empty.extraTitle` · `.empty.extraDescription` |
| Rỗng của hộ — tiêu đề · mô tả | Chưa có công việc nào cho vườn của bạn. · Công việc xuất hiện khi mùa vụ có vườn của bạn được khởi chạy. | `nongNghiep.tasks.empty.householdTitle` · `.empty.householdDescription` |
| Chip mùa vụ từ chi tiết mùa vụ | Mùa vụ: {{name}} | `nongNghiep.tasks.filter.seasonChip` |

### Trạng thái

Như K12 và C1. Riêng màn này:

- **đang tải:** thân lưới như K12; **tab lọc** giữ số cũ (mờ) tới khi số mới về, lần đầu hiện số `—`; không bao giờ hiện số "0" lúc đang tải.
- **rỗng — chưa có:** câu theo **nguồn đang chọn** (bảng *Câu chữ*); nút chính "Thêm công việc phát sinh…" **chỉ** ở ca *phát sinh* và khi có quyền Thêm; ca *theo quy trình* không nút (không tạo tay); hộ chưa có việc: câu riêng, không nút.
- **rỗng — lọc không ra** (`CV-AC-01.9`): `no-results`, các tab lọc hiện 0, nút "Xoá tìm kiếm và bộ lọc" (xoá panel lọc và ô tìm, **giữ** nguồn và tab trạng thái).
- **lỗi:** `errorTemplate` "Không tải được danh sách công việc" kèm "Thử lại"; lỗi riêng của số đếm — tab hiện `—` và không chặn lưới.
- **kiểm tra dữ liệu:** không áp dụng ở danh sách (thuộc các hộp).
- **công việc của mùa vụ đã đóng** (mùa vụ Hoàn thành/Đã huỷ): dòng hiện đủ nhưng **không nút hành động** (`CV-AC-03.12`, `CV-BR-12`).

### Responsive

Như K13. **Dải lọc nhanh:** từ 1440 `Segmented` và `Tabs` một hàng; ở 1024 `Tabs` hết chỗ thì tab cuối vào "Xem thêm" ([Tabs.md](../Components/Tabs.md) mục *Responsive*); dưới `$bp-md` hai thứ **xếp dọc**, `Segmented` giữ hai mục (rộng hết hàng). Mười cột cuộn ngang trong vùng lưới, cột *Tên công việc* ghim trái, cột hành động ghim phải. Nút chính dưới 749px chỉ còn icon `add` giữ tên truy cập đầy đủ. Không cột nào ẩn.

### Icon

Bảng [Icons.md](../Icons.md) §5: `add`, `search`, `filter`, `clear-filter`, `accept` (Báo hoàn thành), `employee-approvals` (Duyệt), `undo` (Yêu cầu làm lại), `edit`, `overflow`, `refresh`. Menu: `task`, nhóm cha `folder`.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **`Segmented` + `Tabs` lọc** thay hai tab và năm thẻ của nguồn (`CV-AC-01.1`, `01.4`): thẻ trạng thái có số đếm là dạng tab lọc của `Tabs`; hai tab nguồn là chế độ của cùng khối nên dùng `Segmented`. Phương án khác: năm `core-card` bấm được. *Ai trả lời:* người dùng.
2. **"Chờ duyệt" gộp hai loại** (`GĐ P2-Q12`, `Q14`): việc *Chờ duyệt* (báo xong, cần duyệt hoàn thành) và *Chờ duyệt phát sinh* (nông hộ tạo, cần duyệt trước khi làm) cùng tab, khác nhãn hàng. Tách tab riêng nếu người duyệt cần. *Ai trả lời:* `ba-analyst`.
3. **Ngày dự kiến** là khoảng hay một ngày: dữ liệu có hai đầu (`Công việc` mục *Dữ liệu*); spec hiện khoảng và sắp xếp theo ngày kết thúc. *Ai trả lời:* `ba-analyst`.
4. **Ô tìm:** nghiệp vụ chỉ nói tìm theo tên nông hộ (`CV-AC-01.3`); spec tìm cả tên công việc (ô tìm bắt buộc có nghĩa với hộ). *Ai trả lời:* người dùng.
5. **Quá hạn đè lên *Chờ duyệt*:** nghiệp vụ nói "chưa Hoàn thành, ngày dự kiến đã qua → Quá hạn" (`CV-AC-03.9`); spec chỉ hiện Quá hạn cho *Chưa thực hiện* và *Yêu cầu làm lại*, giữ *Chờ duyệt* vì người làm đã báo. *Ai trả lời:* `ba-analyst`.
6. **Nút theo trạng thái ở cột hành động:** hai nút (một nút theo trạng thái + `overflow`) thay vì ba — theo luật tối đa hai nút của `DataGrid`. *Ai trả lời:* người dùng.
7. **Câu chữ:** đã duyệt (người dùng 2026-12-04).

---

## Hộp xem công việc

Mở từ liên kết ở ô tên. `Dialog` cỡ `lg` (có bảng con), thân `Descriptions columns="2"` (K8); bản ghi đã xoá hay ngoài phạm vi thì **không mở** (K12, `CH-TB-11`).

```text
- Dialog lg — tiêu đề "Chi tiết công việc"; mô tả = tên công việc
  - Alert tone="warning" (chỉ khi trạng thái Yêu cầu làm lại) — "Cần làm lại: {{lyDo}}" (lý do người duyệt nêu — CV-AC-03.5, CV-TB-02); đứng trên Descriptions
  - dl[coreDescriptions] columns="2": Tên công việc (full) · Nông hộ · Tên vườn · Mùa vụ · Nguồn (tag: "Theo quy trình" none · "Phát sinh" none) · Lý do phát sinh (chỉ việc phát sinh)
        · Ngày dự kiến · Ngày thực hiện ("—" khi chưa có) · Hướng dẫn thực hiện (full, multiline) · Bắt buộc · Cần kỹ thuật kiểm tra · Cần phê duyệt (chữ "Có"/"Không")
        · Loại chi phí nhân công · Định mức (giờ/{{unit}}) · Trạng thái (tag) · Người báo hoàn thành · Người duyệt · Lúc duyệt · Ghi chú khi báo hoàn thành (full) · Tệp đính kèm (full, liên kết tệp K6)
        · nhóm "Thông tin hệ thống" (ngày tạo, người tạo, ngày sửa, người sửa)
  - khối "Nguyên vật liệu" — <table> thật cùng lớp coreTable, <caption> ẩn: cột Nguyên vật liệu · Đơn vị tính · Định mức (trên {{unit}}) · Nhu cầu (định mức × diện tích vườn, số do máy chủ tính); 0 dòng "Không có dữ liệu" (CV-BR-13)
  - chân dồn phải: [Đóng] (secondary) rồi tối đa hai nút theo trạng thái (mục *Hành động theo trạng thái*): [Yêu cầu làm lại…] (secondary) · [Duyệt] (primary) · [Báo hoàn thành…] (primary) · [Sửa…] (secondary)
```

Mục chỉ có khi có giá trị mới hiện trong `Descriptions` (người báo, người duyệt, lúc duyệt, ghi chú, tệp, lý do phát sinh); giá trị trống còn lại "—". Nút chân đóng hộp xem **rồi** mở hộp tương ứng (như [Sửa…] của K8). Focus lúc mở vào chính hộp (`initialFocus="container"`); `Esc` và [Đóng] đóng hộp, không hỏi; focus về liên kết đã mở. Mã lỗi và trạng thái theo K8, K12 và C10.

## Hộp Báo hoàn thành

Nguồn nghiệp vụ: CV-AC-03.1…03, 03.8, 03.10, 03.12, 03.14; `GĐ P2-Q13`, `Q15`. Mở từ nút `accept` của hàng hay [Báo hoàn thành…] của hộp xem. `Dialog` cỡ `md`, thân là `<form>`:

```text
- Dialog md — tiêu đề "Báo hoàn thành công việc"; mô tả = tên công việc
  - dòng ngữ cảnh (chỉ khi người của nhóm báo thay) — "Báo thay nông hộ {{household}}" (role="note")
  - FormField required "Ngày thực hiện" — core-date-picker, max = hôm nay (không báo làm xong ở tương lai — CV-AC-03.3); mặc định hôm nay
  - FormField "Ghi chú" — textarea[coreInput], counter n/500 (khởi điểm)
  - FormField "Tệp đính kèm" — khối tệp K6, tuỳ chọn; hướng dẫn "Ảnh JPG, PNG hoặc tệp PDF, mỗi tệp tối đa 50 MB."
  - chân dồn phải: [Huỷ] (secondary) · [Báo hoàn thành] (primary)
```

- **Kết quả theo cờ *Cần phê duyệt*** (`CV-AC-03.1`, `03.8`): việc có cờ → **Chờ duyệt** (toast "Đã gửi {{name}} chờ duyệt."); không có cờ → **Hoàn thành** ngay (toast "Đã báo hoàn thành {{name}}."). FE chọn câu theo trạng thái máy chủ trả về, không tự suy ra từ cờ.
- **Việc Quá hạn** vẫn báo được (`CV-AC-03.10`). Mùa vụ đã đóng hay việc đã Hoàn thành: nút không vẽ; nếu trạng thái đổi sau khi mở hộp thì hộp thông báo `warning` (C6, C10).
- Đóng, đang gửi, focus, lỗi theo K3: dirty thì hỏi bỏ thay đổi; đang gửi [Báo hoàn thành] `loading`.

## Hộp Duyệt và hộp Yêu cầu làm lại

Nguồn nghiệp vụ: CV-AC-03.4…07, 03.11, 03.13, 03.15, CV-BR-08, CV-TB-01…03; `GĐ P2-Q13`.

- **Duyệt…** — hộp xác nhận C6 mức `ask`: "Duyệt công việc {{name}}?" / "Công việc chuyển sang Hoàn thành; ghi người duyệt và lúc duyệt." [Huỷ] · [Duyệt]. Với việc **Chờ duyệt phát sinh**: "Duyệt công việc phát sinh {{name}}?" / "Sau khi duyệt, nông hộ mới được thực hiện công việc này."
- **Yêu cầu làm lại…** — hộp nhập lý do C6: "Yêu cầu làm lại {{name}}" · ô *Lý do* bắt buộc (`CV-AC-03.6`) · [Huỷ] · [Yêu cầu làm lại] (primary). Lý do hiện cho người làm ở hộp xem (alert `warning`).
- **Người duyệt khác người báo** (`CV-AC-03.7`): FE **không vẽ** "Duyệt…" và "Yêu cầu làm lại…" cho người dùng chính là người báo của việc đó; máy chủ vẫn từ chối (`…SELF_APPROVAL`).
- **Hai người cùng duyệt** (`CV-AC-03.13`): C9 — toast cảnh báo, tải lại; việc không đổi hai lần.

## Hộp thêm / sửa công việc phát sinh

Nguồn nghiệp vụ: CV-US-04, CV-US-05, CV-AC-04.1…13, CV-AC-05.1…05, CV-BR-01…05, CV-BR-11…15. Mười ô nhập ở tab đầu cộng hai tab nữa, nhưng người dùng chốt **hộp** (`lg`) như nguồn — ngoại lệ **có tên** của K3 (*Cần chốt* 8). Mở từ nút "Thêm công việc phát sinh…" và "Sửa…".

### Sơ đồ bố cục

```text
- Dialog lg — tiêu đề "Thêm công việc phát sinh" · "Sửa công việc phát sinh"; thân bọc <form>
  - Tabs panels bật, label "Công việc phát sinh" — "Thông tin công việc" · "Danh sách nguyên vật liệu" · "Danh sách nông hộ" (tab có lỗi mang số lỗi ở `count`)
    - tab "Thông tin công việc" — core-grid hai cột (một cột khi hộp hẹp)
      - FormField required "Mùa vụ" — Combobox; chỉ mùa vụ Trong mùa vụ (CV-AC-04.5); hộ liên kết: chỉ mùa vụ có vườn của hộ; Sửa: readonly
      - FormField required "Lý do phát sinh" — select[coreInput], mười bốn giá trị cố định (CV-AC-04.2); chọn "Khác" thì "Hướng dẫn thực hiện" thành bắt buộc (CV-AC-04.9)
      - FormField required "Tên công việc" — coreInput (≤ 200), span cả hàng
      - FormField "Hướng dẫn thực hiện" — textarea[coreInput] span cả hàng, counter n/1000
      - nhóm "Phân loại công việc" — Checkbox "Bắt buộc" · Checkbox "Cần kỹ thuật kiểm tra" (mặc định bỏ tick; KHÔNG vẽ cho tài khoản liên kết nông hộ — C8, [60](./60-nong-nghiep-man-nong-ho-pha2.md))
      - nhóm "Thời điểm thực hiện" — FormField required "Ngày bắt đầu thực hiện" (core-date-picker) · FormField required "Ngày kết thúc" (core-date-picker, min = ngày bắt đầu; CV-AC-04.4)
      - nhóm "Chi phí nhân công" — FormField "Loại chi phí nhân công" (coreInput chữ tự do ≤ 100, như quy trình) · FormField "Định mức (giờ/{{unit}})" (số ≥ 0) · FormField readonly "Đơn vị cơ sở" (theo loài của mùa vụ)
    - tab "Danh sách nguyên vật liệu" — khối dòng lặp K5; mỗi dòng: Combobox "Nguyên vật liệu" · FormField "Định mức (trên {{unit}})" · FormField readonly "Đơn vị tính" · FormField readonly "Đơn vị cơ sở" (theo loài của mùa vụ) · nút `delete`; nút "Thêm nguyên vật liệu"; 0 dòng "Chưa có dòng nào." (không bắt buộc — CV-AC-04.8)
    - tab "Danh sách nông hộ" — tên đầy đủ "Danh sách giao việc cho nông hộ":
      - chữ phụ role="status" "Đã chọn {{plots}} vườn của {{households}} nông hộ"
      - ValueHelp multiple searchMode="local" trong tab — cột Tên vườn · Tên nông hộ · Địa chỉ · Diện tích (ha); ô tìm theo tên nông hộ, tên vườn (CV-AC-04.6); nguồn là vườn của mùa vụ đã chọn ở tab đầu
      - chưa chọn mùa vụ: hướng dẫn "Chọn mùa vụ ở tab Thông tin công việc trước." thay lưới
  - chân dồn phải: [Huỷ] (secondary) · [Lưu] (primary); không [Lưu và tạo mới]
```

- **Tab *Danh sách nông hộ*** dùng cách **C7** (`ValueHelp` nhiều giá trị, không phân trang); vườn không chọn được không có ở đây (mọi vườn của mùa vụ đều giao được). Phải chọn **≥ 1 vườn** (`CV-AC-04.7`): thiếu thì lỗi dưới lưới và `count` của tab; Lưu sinh dòng công việc cho **đúng các vườn đã chọn** (`CV-AC-04.6`).
- **Hộ liên kết nông hộ** (`CV-AC-04.13`): ô *Mùa vụ* chỉ liệt kê mùa vụ Trong mùa vụ có vườn của hộ; tab *Danh sách nông hộ* chỉ có vườn của hộ; không chọn được vườn hộ khác. Hộ **không** thấy hai ô cờ (mặc định tắt, ảnh hưởng hoàn thành mùa vụ).
- **Việc chờ duyệt phát sinh** (`CV-AC-04.10`, `GĐ P2-Q14`): người tạo là nông hộ và quy trình của mùa vụ **bật** cờ duyệt phát sinh → việc ở *Chờ duyệt phát sinh* và toast "Đã gửi công việc {{name}} chờ duyệt."; người quản lý tạo không cần duyệt. FE chọn câu theo trạng thái máy chủ trả.
- **Sửa** (`CV-AC-05.1`…`05.3`, `GĐ P2-Q17`): việc **phát sinh chưa Hoàn thành** sửa tên, hướng dẫn, ngày, vật tư; *Mùa vụ* và tab *Danh sách nông hộ* `readonly`. Việc **theo quy trình** chỉ sửa **Ngày dự kiến** — hộp `md` riêng: `Descriptions` chỉ đọc (Tên công việc, Nông hộ, Tên vườn, Mùa vụ) rồi hai ô *Ngày bắt đầu dự kiến*, *Ngày kết thúc dự kiến*. Việc **Hoàn thành** không sửa (nút không vẽ). **Không có Xoá công việc** (`CV-AC-05.4`, `05.5`).
- Đóng, đang lưu, lỗi, focus theo K3: dirty thì hỏi bỏ; đang lưu [Lưu] `loading`; lỗi dưới từng ô, `count` của tab chứa lỗi; bấm [Lưu] có lỗi thì không gửi, **mở tab chứa lỗi đầu** và focus vào ô lỗi.

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Hộp xem — tiêu đề · alert làm lại | Chi tiết công việc · Cần làm lại: {{reason}} | `nongNghiep.tasks.detail.title` · `.reworkAlert` |
| Nhãn mục hộp xem | Tên công việc · Nông hộ · Tên vườn · Mùa vụ · Nguồn · Lý do phát sinh · Ngày dự kiến · Ngày thực hiện · Hướng dẫn thực hiện · Bắt buộc · Cần kỹ thuật kiểm tra · Cần phê duyệt · Loại chi phí nhân công · Định mức (giờ/{{unit}}) · Trạng thái · Người báo hoàn thành · Người duyệt · Lúc duyệt · Ghi chú khi báo hoàn thành · Tệp đính kèm | `nongNghiep.tasks.detail.field.name` · `.household` · `.plot` · `.season` · `.source` · `.reason` · `.plannedDate` · `.doneDate` · `.instructions` · `.required` · `.techCheck` · `.needApproval` · `.laborType` · `.laborNorm` · `.status` · `.reportedBy` · `.approvedBy` · `.approvedAt` · `.reportNote` · `.attachments` |
| Hai giá trị nguồn · có/không | Theo quy trình · Phát sinh · Có · Không | `nongNghiep.tasks.source.tag.process` · `.tag.extra` · `nongNghiep.tasks.flag.yes` · `.flag.no` |
| Khối vật tư — tên · cột | Nguyên vật liệu · Nguyên vật liệu · Đơn vị tính · Định mức (trên {{unit}}) · Nhu cầu | `nongNghiep.tasks.detail.materials.title` · `.materials.column.item` · `.column.unit` · `.column.norm` · `.column.need` |
| Nút chân hộp xem | Báo hoàn thành… · Duyệt · Yêu cầu làm lại… · Sửa… | `nongNghiep.tasks.detail.action.report` · `.approve` · `.rework` · `.edit` |
| Hộp báo hoàn thành — tiêu đề · dòng báo thay · nút | Báo hoàn thành công việc · Báo thay nông hộ {{household}} · Báo hoàn thành | `nongNghiep.tasks.report.title` · `.onBehalf` · `.confirmAction` |
| Nhãn ô báo hoàn thành | Ngày thực hiện · Ghi chú · Tệp đính kèm | `nongNghiep.tasks.report.field.doneDate` · `.note` · `.attachments` |
| Hướng dẫn khối tệp | Ảnh JPG, PNG hoặc tệp PDF, mỗi tệp tối đa 50 MB. | `nongNghiep.tasks.report.attachmentsHint` |
| Lỗi ngày thực hiện ở tương lai | Ngày thực hiện không được sau hôm nay. | `nongNghiep.tasks.report.validation.doneDateFuture` |
| Toast báo xong — chờ duyệt · hoàn thành · duyệt · làm lại | Đã gửi công việc {{name}} chờ duyệt. · Đã báo hoàn thành công việc {{name}}. · Đã duyệt công việc {{name}}. · Đã yêu cầu làm lại công việc {{name}}. | `nongNghiep.tasks.toast.reportedPending` · `.reportedDone` · `.approved` · `.reworkRequested` |
| Hộp duyệt — tiêu đề · mô tả · nút | Duyệt công việc {{name}}? · Công việc chuyển sang Hoàn thành; ghi người duyệt và lúc duyệt. · Duyệt | `nongNghiep.tasks.approve.confirmTitle` · `.confirmMessage` · `.confirmAction` |
| Hộp duyệt phát sinh — tiêu đề · mô tả | Duyệt công việc phát sinh {{name}}? · Sau khi duyệt, nông hộ mới được thực hiện công việc này. | `nongNghiep.tasks.approve.extraTitle` · `.extraMessage` |
| Hộp làm lại — tiêu đề · nhãn lý do · nút | Yêu cầu làm lại {{name}} · Lý do · Yêu cầu làm lại | `nongNghiep.tasks.rework.title` · `.reason` · `.confirmAction` |
| Hộp công việc phát sinh — tiêu đề thêm · sửa · hộp sửa ngày | Thêm công việc phát sinh · Sửa công việc phát sinh · Sửa ngày dự kiến | `nongNghiep.tasks.form.titleCreate` · `.titleEdit` · `.titleEditDates` |
| `Tabs` — tên · ba tab | Công việc phát sinh · Thông tin công việc · Danh sách nguyên vật liệu · Danh sách nông hộ | `nongNghiep.tasks.form.tabs.label` · `.tabs.info` · `.tabs.materials` · `.tabs.households` |
| Nhãn ô — thông tin | Mùa vụ · Lý do phát sinh · Tên công việc · Hướng dẫn thực hiện · Bắt buộc · Cần kỹ thuật kiểm tra · Ngày bắt đầu thực hiện · Ngày kết thúc · Loại chi phí nhân công · Định mức (giờ/{{unit}}) · Đơn vị cơ sở | `nongNghiep.tasks.form.field.season` · `.reason` · `.name` · `.instructions` · `.required` · `.techCheck` · `.startDate` · `.endDate` · `.laborType` · `.laborNorm` · `.baseUnit` |
| Tên nhóm ô · hai ô ngày dự kiến khi sửa việc theo quy trình | Phân loại công việc · Thời điểm thực hiện · Chi phí nhân công · Ngày bắt đầu dự kiến · Ngày kết thúc dự kiến | `nongNghiep.tasks.form.group.flags` · `.group.timing` · `.group.labor` · `.field.plannedStart` · `.field.plannedEnd` |
| Mười bốn lý do phát sinh | Dịch bệnh, dịch hại · Thiên tai, thời tiết · Mở rộng quy mô · Thu hẹp quy mô · Biến động sinh trưởng · Thoát nước / chống úng · Sửa chữa hạ tầng VAC · Vệ sinh, khử trùng bổ sung · Yêu cầu kỹ thuật từ BQL · Chậm tiến độ / bù công việc · Xử lý sự cố · Biến pháp khắc phục · Khai báo bắt đầu · Khác | `nongNghiep.tasks.reason.diseasePest` · `.weather` · `.scaleUp` · `.scaleDown` · `.growthVariation` · `.drainage` · `.infrastructure` · `.sanitation` · `.technicalRequest` · `.catchUp` · `.incident` · `.remedy` · `.startDeclaration` · `.other` |
| Hướng dẫn khi chọn "Khác" | Hãy ghi rõ lý do ở Hướng dẫn thực hiện. | `nongNghiep.tasks.form.hint.otherReason` |
| Tab nông hộ — dòng đếm · chưa chọn mùa vụ · ô tìm | Đã chọn {{plots}} vườn của {{households}} nông hộ · Chọn mùa vụ ở tab Thông tin công việc trước. · Tìm theo tên vườn hoặc nông hộ | `nongNghiep.tasks.form.households.summary` · `.households.pickSeasonFirst` · `.households.search` |
| Cột tab nông hộ | Tên vườn · Tên nông hộ · Địa chỉ · Diện tích (ha) | `nongNghiep.tasks.form.households.column.plot` · `.column.household` · `.column.address` · `.column.area` |
| Lỗi chưa chọn vườn | Vui lòng chọn ít nhất một vườn. | `nongNghiep.tasks.form.validation.plotsRequired` |
| Lỗi ngày kết thúc trước ngày bắt đầu | Ngày kết thúc phải sau hoặc bằng ngày bắt đầu thực hiện. | `nongNghiep.tasks.form.validation.endBeforeStart` |
| Lỗi chọn "Khác" mà thiếu ghi chú | Lý do "Khác" cần ghi rõ ở Hướng dẫn thực hiện. | `nongNghiep.tasks.form.validation.otherNeedsNote` |
| Dòng vật tư — nhãn ô · nút thêm | Nguyên vật liệu · Định mức (trên {{unit}}) · Đơn vị tính · Đơn vị cơ sở · Thêm nguyên vật liệu | `nongNghiep.tasks.form.material.item` · `.material.norm` · `.material.unit` · `.material.baseUnit` · `.material.add` |
| Toast thêm · sửa | Đã thêm công việc phát sinh {{name}}. · Đã lưu thay đổi của công việc {{name}}. | `nongNghiep.tasks.toast.created` · `.updated` |
| Tên hộp xem công việc đã xoá · không tồn tại | Công việc không còn tồn tại. | `nongNghiep.tasks.detail.notFound` |

### Trạng thái

- **mặc định:** hộp ở trạng thái đã nhập.
- **đang tải:** nút `loading` ở chỗ đã mở hộp trước khi hộp mở (K8); hộp công việc phát sinh — ô *Mùa vụ* `loading` khi tải danh sách; tab *Danh sách nông hộ* `loading` (hàng giữ chỗ sau khoảng trễ LW14) khi tải vườn của mùa vụ vừa chọn; hộp không đổi cỡ.
- **rỗng:** tab *Danh sách nông hộ* — mùa vụ chưa có vườn nào: chữ phụ "Mùa vụ chưa có vườn nào." (không `EmptyState`); tab vật tư 0 dòng: "Chưa có dòng nào."
- **lỗi:** lỗi từng ô gắn đúng ô; trạng thái đã đổi (mùa vụ đóng, việc đã hoàn thành — `P2-TB-05`) — hộp thông báo `warning` nêu trạng thái hiện tại và vì sao (`CV-TB-03`), danh sách tải lại; xung đột đồng thời — C9.
- **kiểm tra dữ liệu:** như K3 và mục *Sơ đồ bố cục* — năm ô `*` (mùa vụ, lý do, tên, hai ngày) và vườn; lỗi hiện dưới ô (icon cộng chữ) khi rời ô đã chạm và khi bấm [Lưu]; lỗi chuyển tab báo ở `count` của tab.

### Responsive

Như K13: hộp `lg` hẹp hơn cỡ thì rộng bằng khung nhìn trừ hai lề `--core-layout-gutter-md`, lưới hai cột về một; `Tabs` hết chỗ thì "Xem thêm"; khối dòng lặp xếp ô của một dòng thành một cột; `ValueHelp` trong tab cuộn trong khung. Hộp báo hoàn thành và hộp xem theo K13.

### Icon

Bảng [Icons.md](../Icons.md) §5: `add`, `delete`, `accept`, `employee-approvals`, `undo`, `edit`, `calendar`, `attachment`, `alert`.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Báo hoàn thành:** nghiệp vụ chỉ khai ngày + ghi chú + tệp (`GĐ P2-Q15`), không khai vật tư thực dùng hay giờ công thực tế; spec đúng như vậy. *Ai trả lời:* `ba-analyst`.
2. **Duyệt/từ chối việc phát sinh của hộ:** nghiệp vụ chỉ nói "duyệt" (`CV-AC-04.10`); chưa có "từ chối" (không làm) cho việc phát sinh — hộp chỉ có [Duyệt]. Thêm từ chối thì dùng hộp lý do của C6. *Ai trả lời:* `ba-analyst`.
3. **Mười bốn lý do phát sinh** theo nguyên văn nguồn, gồm hai chữ đáng ngờ ("Biến pháp khắc phục", "Khai báo bắt đầu" — `GĐ P2-Q14`); danh sách cố định hay sửa được chưa rõ. Câu chữ chờ duyệt, có thể đổi. *Ai trả lời:* người dùng.
4. **Loại chi phí nhân công, nguyên vật liệu, đơn vị cơ sở:** theo cách quy trình ở card `production-processes.md` — loại chi phí nhân công là chữ tự do ≤ 100, nguyên vật liệu chọn trong năm nhóm vật tư Pha 1, **đơn vị cơ sở lấy theo loài của mùa vụ** (card quy trình: `cay`, `cong`, `goc`, `ha`, `m2`) trong khi nghiệp vụ công việc nói cố định "ha" (`CV-BR-05`). Công việc chưa có card; xem [53](./53-nong-nghiep-quy-trinh-san-xuat.md) *Cần chốt* 5. *Ai trả lời:* `ba-analyst`.
5. **Cờ *Bắt buộc* và *Cần kỹ thuật kiểm tra* cho hộ:** nghiệp vụ chưa nói hộ có đặt được hai cờ không; spec **không vẽ** cho tài khoản liên kết (mặc định tắt). *Ai trả lời:* người dùng.
6. **Người báo thay:** nghiệp vụ nói người của nhóm báo thay được (`CV-AC-03.1`); spec thêm dòng "Báo thay nông hộ …" trong hộp. *Ai trả lời:* người dùng.
7. **Mở rộng sang Pha 3:** công việc có vật tư nhưng chưa sinh phiếu cấp phát (`GĐ P2-Q16`); hộp xem chỉ hiện nhu cầu. *Ai trả lời:* BA Pha 3.
8. **Hộp thay vì trang cho công việc phát sinh:** theo K3, mười ô và hai bảng con lẽ ra là **trang riêng**; người dùng yêu cầu hộp như nguồn. Ngoại lệ có tên (lý do `nghiep-vu`): thao tác ngay trên danh sách, mở/đóng nhanh cho nông hộ trên điện thoại. Đổi sang trang `/tasks/new` thì dùng `ObjectPage` với ba section cùng nội dung. *Ai trả lời:* người dùng.
9. **Câu chữ:** đã duyệt (người dùng 2026-12-04).

---

## Hành động theo trạng thái — Công việc

Mỗi nút còn cần **quyền** và **mùa vụ Trong mùa vụ** (`CV-BR-12`). `—` = không vẽ. Hành động theo **trạng thái vòng đời**, không theo nhãn Quá hạn.

| Trạng thái vòng đời | Báo hoàn thành… | Duyệt… | Yêu cầu làm lại… | Sửa… |
| --- | --- | --- | --- | --- |
| Chưa thực hiện (kể cả Quá hạn) | Có | — | — | Có — việc phát sinh: mọi ô; theo quy trình: chỉ Ngày dự kiến |
| Chờ duyệt phát sinh (hộ tạo, quy trình bật cờ) | — (chưa được làm) | Có — mở khoá cho hộ làm | — | Có — như trên |
| Chờ duyệt (đã báo xong, có cờ *Cần phê duyệt*) | — | Có — **trừ người đã báo** | Có — trừ người đã báo | Có — như trên |
| Yêu cầu làm lại (kể cả Quá hạn) | Có — báo lại | — | — | Có — như trên |
| Hoàn thành | — | — | — | — |

## Phân quyền theo nút — Công việc

| Phần tử | Hành động (mục *Quyền*) |
| --- | --- |
| Mục menu, tuyến danh sách, liên kết ở ô tên, hộp xem, `Segmented`, `Tabs` lọc | Xem |
| Nút "Thêm công việc phát sinh…" (Toolbar, trạng thái rỗng) | Thêm công việc phát sinh |
| Nút "Sửa…" (menu hàng, hộp xem), hộp sửa | Sửa |
| Nút `accept` "Báo hoàn thành…", [Báo hoàn thành…] ở hộp xem | Báo hoàn thành |
| Nút `employee-approvals` "Duyệt…", mục "Yêu cầu làm lại…", [Duyệt], [Yêu cầu làm lại…] ở hộp xem | Duyệt (gồm Yêu cầu làm lại) |

Không có Xoá. Người chỉ có Xem thấy lưới và hộp xem, không nút nào khác. **Tài khoản liên kết nông hộ** (`CV-AC-03.15`, `CV-BR-15`): chỉ vườn của hộ; có Báo hoàn thành và Thêm công việc phát sinh cho vườn của hộ (theo vai trò); không Duyệt, không Yêu cầu làm lại; chi tiết ở [60](./60-nong-nghiep-man-nong-ho-pha2.md).

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: màn Module, không có seam `CORE_SCREEN_EXT`.
