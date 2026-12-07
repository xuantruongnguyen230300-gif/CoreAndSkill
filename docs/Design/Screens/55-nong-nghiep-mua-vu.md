---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green — Mùa vụ (danh sách, form, chi tiết, Khởi chạy, Hoàn thành, Huỷ, gắn vườn) — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28, Pha 2 của module `nong-nghiep`. Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; bảng dưới khai phần đã mở source ra so (2026-12-02), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). **Menu trung tâm của pha:** kế hoạch, công việc, nhật ký, dự báo đều bám vào mùa vụ; nghiệp vụ ghi rõ mọi luật về Khởi chạy, gắn vườn, vòng đời là **giả định chưa duyệt** (`GĐ P2-Q02`, `Q04`…`Q10`, README §7.3) và người dùng nên xem lại khi thử tay. Mùa vụ là **một vụ canh tác của một nhóm sản xuất**: trồng loài nào, theo quy trình nào, từ ngày nào, những vườn nào tham gia; **Khởi chạy** đưa mùa vụ sang chạy thật và ra việc cho từng vườn. Danh sách theo [52-nong-nghiep-pha2-khung-menu-khuon-chung.md](./52-nong-nghiep-pha2-khung-menu-khuon-chung.md) (C1–C10) và [44-nong-nghiep-khuon-man-danh-muc.md](./44-nong-nghiep-khuon-man-danh-muc.md) (K1–K15, gọi tắt "K<n>"); form và chi tiết là **trang riêng** (K4); chuyển trạng thái dùng hộp chung C6.

| Có thật hôm nay (đối chiếu 2026-12-02) | Sẽ thành / chưa khớp |
| --- | --- |
| Bốn tuyến, lọc khoảng ngày, sắp xếp mặc định *Ngày bắt đầu* giảm dần, menu hàng Khởi chạy: `src/FE/src/app/modules/nong-nghiep/seasons/seasons.routes.ts` — `path: ':id/edit'`; `src/FE/src/app/modules/nong-nghiep/seasons/pages/season-list/season-list.page.ts` — `protected readonly defaultSort = 'startDate';`; `src/FE/src/app/modules/nong-nghiep/seasons/pages/season-list/season-list.page.ts` — `kind: 'dateRange'`; `src/FE/src/app/modules/nong-nghiep/seasons/pages/season-list/season-list.page.ts` — `const MENU_LAUNCH = 'launch';` | Câu chữ, bảng nhập tệp, responsive, accessibility, trạng thái từng ca: chưa đối chiếu từng câu |
| Mục *Xoá…* (spec đánh dấu 📐, chờ quyền Xoá) không có trong code, bản đầu chỉ Huỷ: `src/FE/src/app/modules/nong-nghiep/seasons/services/seasons.service.ts` — `P2-Q54` | Khớp với spec; mở khi người dùng duyệt thêm quyền Xoá (*Cần chốt* 3 của màn) |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp; bảng trên chỉ phủ phần đã mở.

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); mục menu *Mùa vụ* ở nhóm *Vận hành sản xuất* (tệp 52)
> **Quyền:** mục *Quyền* của [`mua-vu/business-rules.md`](../../../spec/nong-nghiep/mua-vu/business-rules.md) (Xem, Thêm, Sửa, **Khởi chạy**, **Chuyển trạng thái** gồm Hoàn thành và Huỷ, **Gán vườn**, Xoá nếu nghiệp vụ mở). Bảng *Thao tác theo trạng thái* và *Phân quyền theo nút* cuối tệp

**Nguồn nghiệp vụ:** MV-US-01…06, MV-BR-01…12, MV-TB-01…05; thông báo chung `P2-TB-01…05` (tệp 52, *Cần chốt chung* 2); `KHCP-TB-01` (dự toán thiếu đơn giá, hiện trong hộp Khởi chạy). Giả định áp: `GĐ P2-Q01`, `Q02`, `Q04`…`Q10`, `Q31`, `Q34` (README §7.3). **Ngoài phạm vi bản đầu** (`P2-Q34`): tạm dừng/tiếp tục theo nông hộ, nhắc nhở nông hộ, hoàn thành thu hoạch, lịch sử khảo sát.

---

## Danh sách mùa vụ (`/nong-nghiep/seasons`)

Nguồn nghiệp vụ: MV-US-06, MV-AC-06.1…09. Khuôn C1; có **dải tổng** (C2).

### Sơ đồ bố cục

```text
- Khung ứng dụng
  - main — màn danh sách lấp đúng chiều cao nên main không cuộn
    - trang — [coreFill]; khe giữa các khối --core-space-section-sm
      - PageHeader — tiêu đề "Quản lý mùa vụ" + mô tả một dòng; KHÔNG đường dẫn, KHÔNG nút
      - dải tổng theo bộ lọc (C2) — core-card role="group" "Tổng theo bộ lọc đang xem"
        - core-stat "Tổng mùa vụ" — icon `appointment-2`
        - core-stat "Tổng nông hộ" — icon `people-connected`
        - core-stat "Tổng diện tích" — icon `map-2`, coreUnit ha
        - core-stat "Tổng sản lượng dự kiến" — icon `bar-chart`, coreUnit theo đơn vị của sản phẩm; "-" khi chưa có hay nhiều đơn vị
      - khối danh sách = core-data-grid fill
        - Toolbar
          - nhóm trái: ô tìm — tên mùa vụ · nút "Bộ lọc" + chip
              panel lọc: Nhóm sản xuất (Combobox) · Thời gian (khoảng ngày, C4) · Trạng thái (Checkbox group bốn giá trị: Khởi tạo · Trong mùa vụ · Hoàn thành · Đã huỷ; HOẶC)
          - nhóm phải: vạch ngăn không vẽ (không Nhập, Xuất, "…") · Button primary "Thêm mới" icon `add` (đi tới /new)
        - cột (mười + hành động): group "Tên nhóm sản xuất" · name "Tên mùa vụ" (định danh, liên kết sang chi tiết, sắp xếp được, grow)
               · cropSpecies "Loài cây trồng" · process "Quy trình sản xuất" · startDate "Ngày bắt đầu" (sắp xếp được, mặc định GIẢM dần) · expectedEnd "Ngày kết thúc dự kiến"
               · householdCount "Số nông hộ" (căn phải) · area "Diện tích" (căn phải, coreUnit ha) · expectedYield "Sản lượng dự kiến" (căn phải, coreUnit; "—" khi chưa có)
               · status "Trạng thái" (tag, C3) · hành động (hai nút: edit · overflow)
        - hành động: `edit` "Sửa…" (Khởi tạo, Trong mùa vụ) · `overflow` (Menu): "Khởi chạy…" (Khởi tạo) · "Hoàn thành…" (Trong mùa vụ) · "Huỷ mùa vụ…" (Khởi tạo, Trong mùa vụ) · "Xoá…" (Khởi tạo; chỉ khi nghiệp vụ mở quyền Xoá — *Cần chốt* 3)
        - emptyTemplate, errorTemplate, Pagination — như C1
  - lớp nổi (tầng 5) — hộp Khởi chạy, Hoàn thành, Huỷ (mục dưới), xoá và "đang được dùng" (K9), Toast
```

Mười cột nên từ 1440 trở xuống cuộn ngang trong vùng lưới. Cột *Số nông hộ*, *Diện tích*, *Sản lượng dự kiến* là số **tính** từ vườn của mùa vụ (`MV-BR-10`, spec nghiệp vụ mục *Dữ liệu*): FE không tự cộng. Sắp xếp mặc định **Ngày bắt đầu giảm dần** (mùa vụ mới nhất trước).

**Lọc "Thời gian"** theo C4: mùa vụ khớp khi khoảng [bắt đầu, kết thúc dự kiến] của nó **giao** khoảng lọc (nghiệp vụ chỉ nói "Từ ngày – Đến ngày", cách xét là suy diễn — *Cần chốt* 2).

### Câu chữ

Danh từ `{{doiTuong}}` = *mùa vụ*. Câu mẫu K15 áp, trừ các dòng ghi đè.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề màn, mục menu | Quản lý mùa vụ · Mùa vụ | `nongNghiep.seasons.title` · `menu.nong-nghiep-seasons` |
| Mô tả (ghi đè) | Các vụ canh tác của nhóm sản xuất: lập, khởi chạy và theo dõi từ khởi tạo tới hoàn thành. | `nongNghiep.seasons.description` |
| Ô tìm (ghi đè) | Tìm theo tên mùa vụ | `nongNghiep.seasons.search.label` |
| Tiêu đề cột | Tên nhóm sản xuất · Tên mùa vụ · Loài cây trồng · Quy trình sản xuất · Ngày bắt đầu · Ngày kết thúc dự kiến · Số nông hộ · Diện tích · Sản lượng dự kiến | `nongNghiep.seasons.column.group` · `.name` · `.cropSpecies` · `.process` · `.startDate` · `.expectedEnd` · `.householdCount` · `.area` · `.expectedYield` |
| Nhãn trường lọc riêng | Nhóm sản xuất · Thời gian | `nongNghiep.seasons.filter.group` · `.period` |
| Giá trị trạng thái | Khởi tạo · Trong mùa vụ · Hoàn thành · Đã huỷ | `nongNghiep.seasons.status.created` · `.running` · `.completed` · `.cancelled` |
| Dải tổng — tên nhóm · bốn nhãn | Tổng theo bộ lọc đang xem · Tổng mùa vụ · Tổng nông hộ · Tổng diện tích · Tổng sản lượng dự kiến | `nongNghiep.seasons.stat.group` · `.seasons` · `.households` · `.area` · `.expectedYield` |
| Bốn mục menu `…` của hàng | Khởi chạy… · Hoàn thành… · Huỷ mùa vụ… · Xoá… | `nongNghiep.seasons.row.launch` · `.complete` · `.cancel` · `.delete` |
| Hộp "đang được dùng" — dòng nơi dùng · gợi ý (ghi đè `nongNghiep.chung.inUse.hint`) | {{count}} công việc · {{count}} nhật ký dịch bệnh · {{count}} kỳ dự báo · Hãy dùng Huỷ mùa vụ thay vì xoá. | `nongNghiep.seasons.inUse.byTasks` · `.byDiaries` · `.byForecasts` · `.inUse.hint` |
| Rỗng — chưa có (mô tả ghi đè) | Chưa có mùa vụ nào. Hãy lập mùa vụ đầu tiên cho nhóm sản xuất. | `nongNghiep.seasons.empty.description` |

### Trạng thái

Như K12 và C2. Riêng màn này:

- **dải tổng** theo C2: `state="loading"` lần đầu, giữ số cũ ở lần sau, `error` riêng kèm nút thử lại; số "-" khi chưa có dữ liệu.
- **rỗng — chưa có:** chỉ nút "Thêm mới" (không *Thêm từ hệ thống*, không nhập); dải tổng hiện "0", "0", "0 ha", "-" (`MV-AC-06.1`).
- **rỗng — không ra:** chip và ô tìm giữ nguyên, nút "Xoá tìm kiếm và bộ lọc"; dải tổng hiện số của kết quả rỗng.
- **nơi dùng khi xoá** (`MV-AC-05.5`): công việc, nhật ký, kỳ dự báo của mùa vụ; **mùa vụ Trong mùa vụ không xoá được** — mục "Xoá…" không vẽ (chỉ Huỷ).
- Mã lỗi theo C10.

### Responsive

Như K13. Dải tổng: bốn thẻ một hàng ở 1440; hai hàng hai thẻ ở 1024; một cột ở 749 trở xuống (`minItem="md"`). Mười cột cuộn ngang trong vùng lưới, cột *Tên mùa vụ* ghim trái, cột hành động ghim phải. Không cột nào ẩn.

### Icon

Bảng [Icons.md](../Icons.md) §5: `add`, `search`, `filter`, `clear-filter`, `edit`, `delete`, `overflow`, `media-play` (Khởi chạy), `status-completed` (Hoàn thành), `sys-cancel` (Huỷ mùa vụ), `appointment-2`, `people-connected`, `map-2`, `bar-chart`, `refresh`. Menu: `appointment-2`, nhóm cha `folder`.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Sản lượng dự kiến ở thẻ tổng và đơn vị:** các mùa vụ khác loài có đơn vị khác nhau; thẻ hiện "-" kèm "Nhiều đơn vị tính" khi dòng khớp bộ lọc khác đơn vị (tệp 52, C2). *Ai trả lời:* `backend-expert`, người dùng.
2. **Cách xét lọc thời gian:** giao khoảng [bắt đầu, kết thúc dự kiến] hay theo ngày bắt đầu. *Ai trả lời:* `ba-analyst`.
3. **Xoá mùa vụ:** nguồn **không có quyền Xoá** (`GĐ P2-Q07`); spec chừa mục "Xoá…" cho mùa vụ Khởi tạo, chỉ vẽ khi người dùng duyệt thêm quyền. *Ai trả lời:* người dùng.
4. **Câu chữ:** đã duyệt (người dùng 2026-12-04).

---

## Form Thêm / Sửa mùa vụ (`/nong-nghiep/seasons/new`, `/:id/edit`)

Nguồn nghiệp vụ: MV-US-01, MV-US-02, MV-US-05, MV-AC-01.1…11, MV-AC-02.1…06, MV-AC-05.1…03, MV-BR-01…03, MV-BR-06…09, MV-BR-11. Mười bốn ô nhập nên **trang riêng** (K4). Có **bốn khối**: ba khối của nguồn cùng khối *Nông hộ và vườn* (xem *Cần chốt* 1).

### Sơ đồ bố cục

```text
- Khung ứng dụng
  - main — cuộn theo nội dung
    - PageHeader — breadcrumb "Mùa vụ / Thêm mới mùa vụ" · "Mùa vụ / {tên}"; tiêu đề "Thêm mới mùa vụ" · "Sửa mùa vụ"
      - [corePageMeta] — core-tag trạng thái (Khởi tạo khi thêm)
    - Alert tone="info" (chỉ khi mùa vụ Trong mùa vụ) — "Mùa vụ đang chạy: chỉ sửa được Ngày kết thúc dự kiến, Thời gian thu hoạch dự kiến và Ghi chú." (MV-AC-05.2)
    - Alert tone="warning" (chỉ khi xung đột đồng thời) — C9
    - core-object-page navigation="anchors"
      - section "Thông tin chung" — core-grid hai cột (một cột khi hẹp); FormField có nhãn thật:
          - Nhóm sản xuất*  — Combobox (nhóm Hoạt động); đổi nhóm thì điền lại Lĩnh vực, Loài, Sản phẩm chính và xoá Giống, Quy trình, Tiêu chuẩn, Quy định, Vườn (K7, đọc lên)
          - Tên mùa vụ*     — coreInput (≤ 200, khởi điểm); trùng tên trong nhóm bị chặn (GĐ P2-Q31)
          - Lĩnh vực*       — FormField readonly (theo nhóm, MV-AC-01.2)
          - Loài cây trồng* — FormField readonly (theo nhóm)
          - Giống cây trồng — Combobox clearable; giống của loài
          - Khu vực         — Combobox một giá trị (tỉnh/thành) clearable
          - Loại thời vụ    — select[coreInput] "Chính vụ" · "Trái vụ" (MV-AC-01.5), có mục trống
          - Sản phẩm nông nghiệp chính — Combobox clearable, điền sẵn theo nhóm
      - section "Quy trình và tiêu chuẩn" — core-grid hai cột
          - Quy trình sản xuất áp dụng*  — Combobox; chỉ quy trình Hoạt động, cùng loài (và cùng giống, khu vực nếu quy trình có); disabled tới khi chọn nhóm
          - Tiêu chuẩn sản xuất*         — FormField readonly (lấy từ quy trình, MV-AC-01.6)
          - Quy định xử lý bệnh hại, dịch hại — Combobox clearable; quy định Hoạt động cùng loài; hướng dẫn "Chỉ để tra cứu."
      - section "Thời gian mùa vụ" — core-grid hai cột
          - Ngày bắt đầu*                       — core-date-picker
          - Ngày kết thúc dự kiến*              — core-date-picker, min = ngày bắt đầu
          - Thời gian thu hoạch dự kiến*        — core-date-range-picker, min/max = [ngày bắt đầu, ngày kết thúc dự kiến]
          - Ngày cuối cùng được phép khởi chạy* — core-date-picker, min/max = [ngày bắt đầu, ngày kết thúc dự kiến]
          - Ghi chú                             — textarea[coreInput] span cả hàng, counter n/1000 (khởi điểm)
      - section "Nông hộ và vườn" — CHỈ vẽ khi có quyền Gán vườn (mục dưới)
      - [coreObjectPageFooter] — [Huỷ] (secondary) · [Khởi chạy mùa vụ…] (secondary, icon `media-play`; chỉ khi Khởi tạo và có quyền Khởi chạy) · [Lưu] (primary, ngoài cùng phải)
```

- **Ô phụ thuộc** theo K7 và C5: Quy trình, Giống, Vườn `disabled` kèm hướng dẫn "Chọn nhóm sản xuất trước." / "Chọn loài trước."; đổi ô cha thì xoá ô con và đọc lên "Đã xoá {{truongCon}} vì đổi {{truongCha}}". Ô chọn chỉ liệt kê bản ghi *Hoạt động*; form **Sửa** mùa vụ trỏ tới quy trình đã Dừng hoạt động vẫn hiện giá trị cũ kèm tag "Ngừng hoạt động" (K7; `MV-AC-03.4`).
- **Ngày** (`MV-BR-09`, `MV-AC-01.8`, `01.9`): ô ngày chặn trên lịch bằng `min`/`max`, **gõ ngoài khoảng** báo lỗi dưới ô ("Ngày kết thúc dự kiến phải sau hoặc bằng ngày bắt đầu.", "Thời gian thu hoạch dự kiến phải nằm trong khoảng từ {{from}} đến {{to}}."); ngày bắt đầu bằng ngày kết thúc **hợp lệ**. Đổi ngày bắt đầu hay kết thúc làm các ô ngày phụ thuộc có thể ra ngoài khoảng: ô đó **hiện lỗi** (không tự xoá giá trị).
- **Sản lượng dự kiến không có ô** ở form: là số tự tính (`MV-BR-10`), hiện ở chi tiết và danh sách sau khi lưu.
- **Mùa vụ Trong mùa vụ** (`MV-AC-05.2`, `GĐ P2-Q07`): chỉ ba ô sửa được — *Ngày kết thúc dự kiến*, *Thời gian thu hoạch dự kiến*, *Ghi chú*; mọi ô còn lại `readonly` (nét đứt, [FormField.md](../Components/FormField.md)); khối *Nông hộ và vườn* chỉ đọc; không [Khởi chạy mùa vụ…]. Mở `:id/edit` của mùa vụ **Hoàn thành** hay **Đã huỷ** thì chuyển về chi tiết (`replaceUrl`) kèm `Alert` `info` "Mùa vụ đã đóng, chỉ xem."
- **Lưu xong:** Thêm → đi tới **chi tiết** của mùa vụ vừa lưu kèm toast (mùa vụ ở trạng thái Khởi tạo — `MV-AC-01.4`); Sửa → về chi tiết. (Khác K4 vì từ chi tiết mới khởi chạy tiếp; *Cần chốt* 5.) [Huỷ] về danh sách, còn thay đổi thì hỏi bỏ (K3). Không [Lưu và tạo mới].
- **[Khởi chạy mùa vụ…]** (`MV-AC-03.2`): kiểm form như [Lưu]; hợp lệ thì **lưu trước** rồi mở hộp *Khởi chạy mùa vụ* ở mục dưới; nếu hộp bị chặn (thiếu vườn, quá hạn) mùa vụ **vẫn đã được lưu** ở Khởi tạo. Cả hai việc trong một lượt máy chủ khi xác nhận (nếu bước nào lỗi thì không ghi gì — `MV-AC-03.2`), nên FE chỉ lưu thật khi người dùng bấm [Khởi chạy] trong hộp (*Cần chốt* 6).

#### Khối "Nông hộ và vườn"

Nguồn nghiệp vụ có quyền **Gán vườn** riêng và nói gắn vườn là thao tác sau khi tạo mùa vụ; spec **đưa khối vào form** để [Khởi chạy mùa vụ…] ở form Thêm có nghĩa (khởi chạy cần ≥ 1 vườn — `MV-BR-05`). Chỉ vẽ khi có quyền Gán vườn và mùa vụ **Khởi tạo** (Trong mùa vụ: chỉ đọc, `GĐ P2-Q06`).

```text
- section "Nông hộ và vườn"
  - hàng — core-inline: chữ phụ role="status" "Đã chọn {{plots}} vườn của {{households}} nông hộ" · Button secondary icon `add` "Chọn vườn…" (disabled tới khi chọn nhóm, aria-describedby trỏ hướng dẫn "Chọn nhóm sản xuất trước.")
  - bảng đã chọn — <table> thật cùng lớp coreTable, <caption> ẩn: cột Nông hộ · Vườn · Địa chỉ · Diện tích (ha, căn phải) · nút `delete` "Gỡ vườn {{tên}}"; 0 dòng chữ phụ "Chưa chọn vườn nào." (không EmptyState)
  - lỗi cả khối — dòng lỗi dưới bảng khi máy chủ báo vườn đang thuộc mùa vụ khác (PLOT_HELD, C10), nêu mùa vụ đang giữ
```

[Chọn vườn…] mở hộp **C7** (`Dialog lg`, `ValueHelp` nhiều giá trị, `Segmented` *Có thể chọn* / *Không chọn được*); [Chọn] đưa lựa chọn vào bảng, lưu cùng [Lưu]. Số nông hộ trong chữ phụ là đếm số hộ khác nhau của các vườn đang chọn (hiển thị tạm); số chính thức do máy chủ tính sau khi lưu (`MV-AC-02.2`). Gỡ vườn: dòng biến khỏi bảng, focus vào nút gỡ của dòng kế (hết thì vào "Chọn vườn…"), đọc lên "Đã gỡ vườn {{tên}}".

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề trang · đường dẫn | Thêm mới mùa vụ · Sửa mùa vụ · Mùa vụ / {{name}} | `nongNghiep.seasons.form.titleCreate` · `.titleEdit` · `.breadcrumb` |
| Dải thông tin Trong mùa vụ · mùa vụ đã đóng | Mùa vụ đang chạy: chỉ sửa được Ngày kết thúc dự kiến, Thời gian thu hoạch dự kiến và Ghi chú. · Mùa vụ đã đóng, chỉ xem. | `nongNghiep.seasons.form.runningNotice` · `.closedNotice` |
| Tiêu đề bốn khối | Thông tin chung · Quy trình và tiêu chuẩn · Thời gian mùa vụ · Nông hộ và vườn | `nongNghiep.seasons.form.section.general` · `.section.process` · `.section.time` · `.section.plots` |
| Nhãn ô — thông tin chung | Nhóm sản xuất · Tên mùa vụ · Lĩnh vực · Loài cây trồng · Giống cây trồng · Khu vực · Loại thời vụ · Sản phẩm nông nghiệp chính | `nongNghiep.seasons.form.field.group` · `.name` · `.field` · `.cropSpecies` · `.variety` · `.region` · `.seasonType` · `.mainProduct` |
| Nhãn ô — quy trình, thời gian | Quy trình sản xuất áp dụng · Tiêu chuẩn sản xuất · Quy định xử lý bệnh hại, dịch hại · Ngày bắt đầu · Ngày kết thúc dự kiến · Thời gian thu hoạch dự kiến · Ngày cuối cùng được phép khởi chạy · Ghi chú | `nongNghiep.seasons.form.field.process` · `.standard` · `.regulation` · `.startDate` · `.expectedEnd` · `.harvestRange` · `.launchDeadline` · `.note` |
| Hai giá trị loại thời vụ | Chính vụ · Trái vụ | `nongNghiep.seasons.seasonType.main` · `.offSeason` |
| Hướng dẫn ô Quy trình · ô Quy định | Phiên bản của quy trình được chốt khi khởi chạy. · Chỉ để tra cứu; không tự tạo công việc. | `nongNghiep.seasons.form.hint.process` · `.hint.regulation` |
| Ba nút chân | Khởi chạy mùa vụ… · Lưu | `nongNghiep.seasons.form.action.launch` · `chung.luu` (nút Huỷ là `chung.huy`) |
| Lỗi ngày kết thúc trước ngày bắt đầu | Ngày kết thúc dự kiến phải sau hoặc bằng ngày bắt đầu. | `nongNghiep.seasons.validation.endBeforeStart` |
| Lỗi thu hoạch ngoài khoảng | Thời gian thu hoạch dự kiến phải nằm trong khoảng từ {{from}} đến {{to}}. | `nongNghiep.seasons.validation.harvestOutOfRange` |
| Lỗi hạn khởi chạy ngoài khoảng | Ngày cuối cùng được phép khởi chạy phải nằm trong khoảng từ {{from}} đến {{to}}. | `nongNghiep.seasons.validation.deadlineOutOfRange` |
| Lỗi trùng tên trong nhóm | Nhóm này đã có mùa vụ tên {{name}}. | `nongNghiep.seasons.validation.nameDuplicate` |
| Khối vườn — chữ phụ đã chọn · nút chọn · chưa chọn · bảng | Đã chọn {{plots}} vườn của {{households}} nông hộ · Chọn vườn… · Chưa chọn vườn nào. · Danh sách vườn của mùa vụ | `nongNghiep.seasons.form.plots.summary` · `.plots.choose` · `.plots.empty` · `.plots.caption` |
| Cột bảng vườn · nút gỡ · đọc lên khi gỡ | Nông hộ · Vườn · Địa chỉ · Diện tích (ha) · Gỡ vườn {{name}} · Đã gỡ vườn {{name}} | `nongNghiep.seasons.form.plots.column.household` · `.column.plot` · `.column.address` · `.column.area` · `.plots.remove` · `.plots.announceRemoved` |
| Lỗi vườn đang thuộc mùa vụ khác | Vườn {{plot}} đang thuộc mùa vụ {{season}}, chạy tới {{date}}. | `nongNghiep.seasons.form.plots.held` |
| Toast thêm · sửa · xoá | Đã thêm mùa vụ {{name}}. · Đã lưu thay đổi của mùa vụ {{name}}. · Đã xoá mùa vụ {{name}}. | `nongNghiep.seasons.toast.created` · `.updated` · `.deleted` |
| Lỗi ô trống bắt buộc | dùng `nongNghiep.chung.validation.required` · `.requiredSelect` (K15) | — |

### Trạng thái

- **mặc định:** form theo mục *Sơ đồ bố cục*; thêm mới — các ô trống, ô phụ thuộc `disabled` kèm hướng dẫn.
- **đang tải** (mở `:id/edit`): `PageHeader` `loading`; các section giữ chỗ bằng `Skeleton`; [Lưu], [Khởi chạy mùa vụ…] `disabled` tới khi có dữ liệu.
- **rỗng:** không áp dụng cho trang form. Ca *nhóm chưa có nông hộ hay vườn nào* (`MV-US-01` ca biên): ô chọn vẫn lưu được mùa vụ; [Chọn vườn…] mở hộp với `EmptyState` cỡ gọn (C7); [Khởi chạy] bị chặn ở hộp.
- **lỗi:** tải mùa vụ hỏng — `EmptyState` `error` cỡ md nút "Thử lại"; mùa vụ đã xoá hay không còn — `EmptyState` "Mùa vụ không còn tồn tại" kèm nút về danh sách (`CH-TB-11`); xung đột đồng thời — `Alert` `warning` đầu trang và tải lại (C9).
- **kiểm tra dữ liệu:** lỗi dưới từng ô (icon cộng chữ) khi rời ô đã chạm và khi bấm [Lưu], bấm không hợp lệ thì không gửi và focus vào ô lỗi đầu; lỗi ngày (ba ô ngày) gắn dưới đúng ô; lỗi trùng tên dưới ô Tên; lỗi vườn đang bị giữ dưới bảng vườn. Lỗi máy chủ biến mất khi sửa ô đó.
- **đang lưu:** [Lưu] `loading`, [Huỷ] và [Khởi chạy mùa vụ…] `disabled`, bấm lặp chỉ gửi một lần.

### Responsive

Như K13 và form nông hộ ([50](./50-nong-nghiep-nong-ho-vuon.md)). Dưới `$bp-md` bốn khối về một cột; ba ô ngày xếp dọc; bảng vườn cuộn ngang trong khung bảng (cột *Nông hộ* ghim trái); thanh neo của `ObjectPage` cuộn ngang; thanh chân giữ ba nút, hẹp quá thì [Khởi chạy mùa vụ…] chỉ còn icon `media-play` giữ tên truy cập đầy đủ. Hộp *Chọn vườn…* theo C7 và K13.

### Icon

Bảng [Icons.md](../Icons.md) §5: `add`, `delete`, `media-play`, `calendar` (nút lịch của ô ngày, do `DatePicker`), `alert`, `information`. Không icon riêng của màn.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Khối *Nông hộ và vườn* trong form** — lệch nghiệp vụ: `MV-US-02` nói form Thêm không có ô gắn vườn, gắn là thao tác riêng sau khi tạo; nhưng `MV-AC-03.2` cho khởi chạy ngay từ form Thêm, mà khởi chạy cần ≥ 1 vườn. Spec chọn đưa khối vào form (đơn giản nhất, một chỗ). Phương án khác: form Thêm không có [Khởi chạy mùa vụ…] và gắn vườn từ chi tiết. *Ai trả lời:* người dùng; `ba-analyst` đồng bộ `MV-AC-03.2`.
2. **Ô nào điền theo nhóm:** `MV-AC-01.2` chỉ nói "điền sẵn"; spec để Lĩnh vực, Loài `readonly` (`MV-BR-06`: khớp nhóm), Sản phẩm chính điền sẵn nhưng sửa được. *Ai trả lời:* `ba-analyst`.
3. **Quy trình có chọn giống hay khu vực:** ô Quy trình lọc thêm theo giống và khu vực của mùa vụ khi quy trình có khai (`GĐ P2-Q08`); khu vực của mùa vụ là **một** tỉnh còn của quy trình là nhiều. Nghiệp vụ nói "khu vực mùa vụ nằm trong đó". *Ai trả lời:* `ba-analyst`.
4. **Độ dài tên, ghi chú:** khởi điểm 200, 1.000 ký tự (không nêu ở spec nghiệp vụ). *Ai trả lời:* `ba-analyst`.
5. **Lưu xong về chi tiết** (không về danh sách như K4) để khởi chạy tiếp từ chi tiết. *Ai trả lời:* người dùng.
6. **Khởi chạy ngay từ form:** spec chỉ lưu thật khi người dùng xác nhận trong hộp Khởi chạy; muốn mùa vụ luôn được lưu trước khi hộp mở thì đổi thành "lưu rồi mở hộp". *Ai trả lời:* người dùng.
7. **Ngân sách DOM bảng vườn:** tối đa bao nhiêu vườn một mùa vụ chưa nêu; `ValueHelp` giới hạn 200 hàng, bảng đã chọn không phân trang. Nhóm lớn hơn thì phải chia mùa vụ hay thêm phân trang. *Ai trả lời:* `test-engineer`, người dùng.
8. **Câu chữ:** đã duyệt (người dùng 2026-12-04).

---

## Chi tiết mùa vụ (`/nong-nghiep/seasons/:id`)

Nguồn nghiệp vụ: MV-US-02…05, MV-AC-02.x, MV-BR-04…12; thấy dữ liệu liên quan ở Kế hoạch, Công việc, Nhật ký, Dự báo. Trang **đọc**, lối vào hằng ngày của quản lý nhóm.

### Sơ đồ bố cục

```text
- Khung ứng dụng
  - main — cuộn theo nội dung; khe giữa các khối --core-space-section-sm
    - PageHeader — breadcrumb "Mùa vụ / {tên}" (mục đầu quay về danh sách giữ nguyên bộ lọc); tiêu đề = tên mùa vụ
      - [corePageMeta] — core-tag trạng thái (C3)
      - [corePageActions] — theo trạng thái (bảng *Thao tác theo trạng thái*):
            Khởi tạo: Button primary icon `media-play` "Khởi chạy mùa vụ…" · Button secondary icon `edit` "Sửa…"
            Trong mùa vụ: Button primary icon `status-completed` "Hoàn thành…" · Button secondary icon `edit` "Sửa…"
            Hoàn thành, Đã huỷ: không nút
            Button chỉ icon `overflow` mở Menu: "Huỷ mùa vụ…" (Khởi tạo, Trong mùa vụ) · "Xoá…" (Khởi tạo; 📐 chờ quyền Xoá)
    - dải thẻ số — core-grid columns="12" gap="md"; mỗi thẻ [coreSpan] { base: 12, sm: 6, lg: 3 }
      - core-card → core-stat "Số nông hộ" — icon `people-connected`
      - core-card → core-stat "Số vườn" — icon `map-fill`
      - core-card → core-stat "Diện tích" — icon `map-2`, coreUnit ha
      - core-card → core-stat "Sản lượng dự kiến" — icon `bar-chart`, coreUnit; "—" khi chưa có
    - Tabs label "Mùa vụ: tổng quan, nông hộ và vườn" (panels bật; tab mặc định "Tổng quan"; value trên URL ?tab=overview|plots)
      - tab "Tổng quan" → core-grid hai cột:
          - core-card heading "Thông tin chung" — dl[coreDescriptions] columns="auto": Nhóm sản xuất · Lĩnh vực · Loài cây trồng · Giống cây trồng · Khu vực · Loại thời vụ · Sản phẩm nông nghiệp chính
          - core-card heading "Quy trình và tiêu chuẩn" — Quy trình sản xuất (liên kết sang chi tiết quy trình nếu có quyền Xem; phiên bản đã chốt hay "Sẽ chốt khi khởi chạy") · Tiêu chuẩn sản xuất · Quy định xử lý bệnh hại, dịch hại
          - core-card heading "Thời gian mùa vụ" — Ngày bắt đầu · Ngày kết thúc dự kiến · Thời gian thu hoạch dự kiến · Ngày cuối cùng được phép khởi chạy · Ghi chú (full)
          - core-card heading "Lịch sử trạng thái" — core-timeline: Tạo (người, ngày) → Khởi chạy (ngày) → Hoàn thành hoặc Huỷ (ngày; lý do huỷ)
          - core-card heading "Liên quan" — liên kết (chỉ vẽ khi có quyền Xem tài nguyên đích; mỗi liên kết mang ?season=<id>): "Kế hoạch sản xuất" · "Kế hoạch chi phí" (hai mục này chỉ khi đã khởi chạy) · "Công việc" · "Nhật ký dịch bệnh" · "Dự báo sản lượng"
          - nhóm "Thông tin hệ thống" (full) — ngày tạo, người tạo, ngày sửa, người sửa
      - tab "Nông hộ và vườn" → DataGrid của vườn thuộc mùa vụ (không fill; trang cuộn theo main): Toolbar chỉ ô tìm; cột Nông hộ · Vườn (định danh) · Địa chỉ · Diện tích (ha) ; Pagination 20 · 50 · 100; không cột hành động (gắn vườn ở form)
```

- **Mỗi thẻ số là `core-card` + `core-stat`** ([Card.md](../Components/Card.md)); số do máy chủ tính một lần cho cả trang; thẻ có `state` riêng (`loading`, `error` kèm nút thử lại).
- **Tab giữ trạng thái trên URL** (`?tab=`); lưới trong tab giữ `page`, `pageSize`, `sortBy`, `searchText` (cùng cách chi tiết nhóm sản xuất, [49](./49-nong-nghiep-nhom-san-xuat.md)).
- **Mùa vụ Khởi tạo, chưa có vườn:** tab *Nông hộ và vườn* hiện `EmptyState` `first-use` "Mùa vụ chưa có vườn nào." kèm nút `secondary` "Chọn vườn…" (chỉ khi có quyền Gán vườn; đi tới `/:id/edit#plots`).
- **Mùa vụ Đã huỷ:** `Alert` `warning` đầu trang "Mùa vụ đã huỷ{{lyDo}}; công việc chưa xong không còn thực hiện được." (`MV-AC-04.5`); công việc giữ để xem ở màn Công việc.
- **Tài khoản liên kết nông hộ** (C8, `MV-AC-06.7`): chỉ mở được mùa vụ **có vườn của hộ**; không `[corePageActions]`; thẻ *Số nông hộ* hiện 1 và *Diện tích* là diện tích vườn của hộ trong mùa vụ này (số của hộ khác không lộ); tab *Nông hộ và vườn* chỉ có vườn của hộ; liên kết *Liên quan* chỉ tới màn hộ được xem; mở mùa vụ khác theo địa chỉ như không tồn tại.

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Đường dẫn · tiêu đề trang chi tiết | Mùa vụ / {{name}} | `nongNghiep.seasons.detail.breadcrumb` |
| Nút · menu `…` · tên nút `…` | Khởi chạy mùa vụ… · Hoàn thành… · Sửa… · Huỷ mùa vụ… · Xoá… · Thao tác khác | `nongNghiep.seasons.detail.action.launch` · `.complete` · `.edit` · `.cancel` · `.delete` · `.more` |
| Nhãn bốn thẻ số | Số nông hộ · Số vườn · Diện tích · Sản lượng dự kiến | `nongNghiep.seasons.detail.stat.households` · `.plots` · `.area` · `.expectedYield` |
| Tên `Tabs` · hai tab | Mùa vụ: tổng quan, nông hộ và vườn · Tổng quan · Nông hộ và vườn | `nongNghiep.seasons.detail.tabs.label` · `.tabs.overview` · `.tabs.plots` |
| Tiêu đề năm thẻ | Thông tin chung · Quy trình và tiêu chuẩn · Thời gian mùa vụ · Lịch sử trạng thái · Liên quan | `nongNghiep.seasons.detail.card.general` · `.card.process` · `.card.time` · `.card.history` · `.card.related` |
| Phiên bản quy trình đã chốt · chưa chốt | Phiên bản {{version}} · Sẽ chốt khi khởi chạy | `nongNghiep.seasons.detail.processVersion` · `.processVersionPending` |
| Mục lịch sử | Tạo mùa vụ · Khởi chạy · Hoàn thành · Huỷ mùa vụ — {{reason}} | `nongNghiep.seasons.detail.history.created` · `.launched` · `.completed` · `.cancelled` |
| Năm liên kết liên quan | Kế hoạch sản xuất · Kế hoạch chi phí · Công việc · Nhật ký dịch bệnh · Dự báo sản lượng | `nongNghiep.seasons.detail.related.productionPlan` · `.costPlan` · `.tasks` · `.diaries` · `.forecasts` |
| Tab vườn rỗng — tiêu đề · mô tả · nút | Mùa vụ chưa có vườn nào. · Hãy chọn vườn để có thể khởi chạy. · Chọn vườn… | `nongNghiep.seasons.detail.plots.emptyTitle` · `.plots.emptyDescription` · `nongNghiep.seasons.form.plots.choose` |
| Dải thông tin mùa vụ đã huỷ | Mùa vụ đã huỷ; công việc chưa xong không còn thực hiện được. | `nongNghiep.seasons.detail.cancelledNotice` |
| Không còn tồn tại | Mùa vụ không còn tồn tại. | `nongNghiep.seasons.detail.notFound` |

Nhãn mục `Descriptions` dùng lại `form.field.*` (không khoá nhãn thứ hai); nhóm *Thông tin hệ thống* dùng `nongNghiep.chung.heThong.*`.

### Trạng thái

- **mặc định:** dải thẻ, tab *Tổng quan* hay *Nông hộ và vườn* theo `?tab=`.
- **đang tải:** `PageHeader` `loading`; bốn thẻ `state="loading"`; năm thẻ thông tin và lưới giữ chỗ bằng `Skeleton`; nút ở `[corePageActions]` chưa vẽ tới khi có trạng thái (tránh nút nhảy).
- **rỗng:** mùa vụ chưa có vườn (trên); chưa có dữ liệu liên quan thì liên kết *Liên quan* không đếm.
- **lỗi:** `EmptyState` `error` cỡ md nút "Thử lại" thay phần dưới `PageHeader`; mùa vụ đã xoá hay ngoài phạm vi — `EmptyState` "Mùa vụ không còn tồn tại" kèm nút về danh sách (`CH-TB-11`); một thẻ số lỗi riêng không kéo cả trang.
- **kiểm tra dữ liệu:** không áp dụng ở trang đọc (kiểm tra thuộc form và các hộp).
- **Thao tác theo trạng thái và quyền:** bảng cuối tệp.

### Responsive

Như K13 và chi tiết nhóm ([49](./49-nong-nghiep-nhom-san-xuat.md)): bốn thẻ số một cột dưới `sm`, hai đến `lg`, bốn; lưới `core-grid` hai cột của tab *Tổng quan* về một cột dưới `$bp-md`; `Tabs` hết chỗ thì tab cuối vào "Xem thêm"; `[corePageActions]` dưới 600px về đầu vùng nội dung; lưới trong tab cuộn ngang. Không dữ liệu nào bị ẩn.

### Icon

Bảng [Icons.md](../Icons.md) §5: `media-play`, `status-completed`, `sys-cancel`, `edit`, `delete`, `overflow`, `people-connected`, `map-fill`, `map-2`, `bar-chart`, `alert`.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Tab và thẻ liên quan:** nguồn nghiệp vụ không nói chi tiết mùa vụ có gì ngoài thông tin và vườn; "Lịch sử trạng thái" và "Liên quan" là bố cục của spec (dữ liệu có sẵn từ nhật ký hoạt động và các tài nguyên Pha 2). Muốn thu gọn thì bỏ hai thẻ. *Ai trả lời:* người dùng.
2. **Ngày khởi chạy và lý do huỷ** có được lưu để hiện ở Timeline: nghiệp vụ nói Huỷ **kèm lý do** (`MV-AC-04.2`) nhưng không nói lưu ngày chuyển trạng thái; mặc định lưu (cột kiểm toán). *Ai trả lời:* `backend-expert`.
3. **Câu chữ:** đã duyệt (người dùng 2026-12-04).

---

## Hộp Khởi chạy, Hoàn thành, Huỷ mùa vụ

Nguồn nghiệp vụ: MV-US-03, MV-US-04, MV-AC-03.1…07, MV-AC-04.1…06, MV-TB-01…05; `GĐ P2-Q04`, `Q05`. Mở từ [corePageActions] của chi tiết, thanh chân form (chỉ Khởi chạy), hay menu `…` của hàng. Dùng hộp chung **C6**.

### Sơ đồ bố cục

```text
- Dialog md — hộp KHỞI CHẠY; mở ra là loading, rồi một trong hai nội dung
  - nội dung ĐỦ ĐIỀU KIỆN — tiêu đề "Khởi chạy mùa vụ {{name}}?" (nêu rõ sinh gì):
      - chữ dẫn "Khi khởi chạy, hệ thống sẽ:"
      - <ul> bốn dòng:
          "Chuyển mùa vụ sang Trong mùa vụ."
          "Chốt quy trình {{process}}, phiên bản {{version}}."
          "Tạo {{tasks}} công việc theo quy trình cho {{plots}} vườn của {{households}} nông hộ."
          "Tạo kế hoạch sản xuất và kế hoạch chi phí của mùa vụ; dự toán chốt theo đơn giá hiện có trong Ngân hàng giá."
      - Alert tone="warning" (chỉ khi có vật tư thiếu đơn giá) — "{{count}} khoản vật tư chưa có đơn giá nên đang tính 0 trong dự toán." (KHCP-TB-01)
      - chữ lưu ý — "Sau khi khởi chạy không đổi được quy trình và vườn; chỉ sửa được Ngày kết thúc dự kiến, Thời gian thu hoạch dự kiến và Ghi chú. Không hoàn tác."
      - chân dồn phải: [Huỷ] (secondary, focus lúc mở) · [Khởi chạy] (primary, icon `media-play`)
  - nội dung CHƯA ĐỦ ĐIỀU KIỆN — tiêu đề "Chưa thể khởi chạy mùa vụ", <ul> điều kiện còn thiếu (MV-TB-02): "Mùa vụ chưa có vườn nào." · "Đã quá hạn khởi chạy ({{date}}). Hãy sửa Ngày cuối cùng được phép khởi chạy." · "Chưa chọn quy trình."; chân chỉ [Đã hiểu]
- Dialog sm (DialogService.confirm mức `ask`) — hộp HOÀN THÀNH: "Hoàn thành mùa vụ {{name}}?" / "Mùa vụ chuyển sang Hoàn thành, không sinh thêm công việc và không quay lại trạng thái cũ." · [Huỷ] · [Hoàn thành mùa vụ] (primary)
- Dialog sm (hộp nhập lý do, C6) — hộp HUỶ: "Huỷ mùa vụ {{name}}?" / "Công việc chưa xong sẽ không thực hiện được nữa. Không hoàn tác." · FormField required "Lý do" (textarea, counter) · [Đóng] · [Huỷ mùa vụ] (`danger` nền đặc)
```

- **Số trong hộp Khởi chạy** (số công việc, vườn, nông hộ, số vật tư thiếu đơn giá, ngày hạn): lấy từ **một lời đọc "xem trước khởi chạy"** do máy chủ trả khi mở hộp (FE không tự nhân số công việc mẫu với số vườn, vì công thức sinh việc là luật `GĐ P2-Q11`). Đang tải: ba dòng số là `Skeleton`; **hộp không đổi cỡ khi nội dung về** (mỗi dòng giữ chỗ một dòng chữ). Lời đọc hỏng: hộp hiện `Alert` `danger` "Không tải được thông tin khởi chạy." kèm nút "Thử lại" và [Khởi chạy] `disabled`.
- **Khởi chạy từ form Thêm:** hộp mở sau khi form hợp lệ; xác nhận thì máy chủ lưu và khởi chạy **trong một giao dịch** (`MV-AC-03.2`): thành công đi tới chi tiết mùa vụ. Từ chi tiết hay danh sách: hộp đóng, mùa vụ tải lại, toast.
- **Hoàn thành bị chặn** (`MV-AC-04.4`, `MV-TB-05`): máy chủ trả `…REQUIRED_TASKS_OPEN` kèm số việc; hộp thông báo `warning` "Chưa thể hoàn thành mùa vụ: còn {{count}} công việc bắt buộc chưa hoàn thành." kèm liên kết "Xem công việc" tới `/nong-nghiep/tasks?season=<id>` và nút "Đã hiểu" (không đóng mùa vụ). Nếu lời đọc chi tiết trả sẵn số việc bắt buộc còn lại thì chặn **trước** khi xác nhận (*Cần chốt* 1).
- **Huỷ mùa vụ:** [Huỷ mùa vụ] `danger` nền đặc; lý do trống thì không gửi (`chung.validation.required`); sau Huỷ, mùa vụ **Đã huỷ**, toast và tải lại. Hai người cùng bấm: C9 (công việc **không** sinh hai lần).
- **Focus:** lúc mở vào [Huỷ] (Khởi chạy, Hoàn thành) hay ô *Lý do* (Huỷ); khi đóng về nút đã mở (nút biến mất vì đổi trạng thái thì về tiêu đề trang).
- **Accessibility:** `role="dialog"` (Khởi chạy: danh sách `<ul>` đọc đủ từng dòng); `aria-busy` lúc xem trước; `Esc` = Huỷ/Đóng; bấm nền không đóng; hộp đang gửi không đóng được.

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Hộp Khởi chạy — tiêu đề · chữ dẫn | Khởi chạy mùa vụ {{name}}? · Khi khởi chạy, hệ thống sẽ: | `nongNghiep.seasons.launch.title` · `.intro` |
| Bốn dòng sẽ làm | Chuyển mùa vụ sang Trong mùa vụ. · Chốt quy trình {{process}}, phiên bản {{version}}. · Tạo {{tasks}} công việc theo quy trình cho {{plots}} vườn của {{households}} nông hộ. · Tạo kế hoạch sản xuất và kế hoạch chi phí của mùa vụ; dự toán chốt theo đơn giá hiện có trong Ngân hàng giá. | `nongNghiep.seasons.launch.step.status` · `.step.process` · `.step.tasks` · `.step.plans` |
| Cảnh báo thiếu đơn giá | {{count}} khoản vật tư chưa có đơn giá nên đang tính 0 trong dự toán. | `nongNghiep.seasons.launch.missingPrice` |
| Lưu ý sau khởi chạy | Sau khi khởi chạy không đổi được quy trình và vườn; chỉ sửa được Ngày kết thúc dự kiến, Thời gian thu hoạch dự kiến và Ghi chú. Không hoàn tác. | `nongNghiep.seasons.launch.afterNotice` |
| Nút hộp | Khởi chạy | `nongNghiep.seasons.launch.confirmAction` |
| Hộp chưa đủ điều kiện — tiêu đề · ba dòng | Chưa thể khởi chạy mùa vụ · Mùa vụ chưa có vườn nào. · Đã quá hạn khởi chạy ({{date}}). Hãy sửa Ngày cuối cùng được phép khởi chạy. · Chưa chọn quy trình. | `nongNghiep.seasons.launch.blockedTitle` · `.blocked.noPlots` · `.blocked.expired` · `.blocked.noProcess` |
| Lỗi tải xem trước | Không tải được thông tin khởi chạy. | `nongNghiep.seasons.launch.previewFailed` |
| Toast khởi chạy | Đã khởi chạy mùa vụ {{name}}. Đã tạo công việc cho {{plots}} vườn. | `nongNghiep.seasons.toast.launched` |
| Hộp Hoàn thành — tiêu đề · mô tả · nút | Hoàn thành mùa vụ {{name}}? · Mùa vụ chuyển sang Hoàn thành, không sinh thêm công việc và không quay lại trạng thái cũ. · Hoàn thành mùa vụ | `nongNghiep.seasons.complete.confirmTitle` · `.confirmMessage` · `.confirmAction` |
| Hoàn thành bị chặn — tiêu đề · mô tả · liên kết | Chưa thể hoàn thành mùa vụ · Còn {{count}} công việc bắt buộc chưa hoàn thành. · Xem công việc | `nongNghiep.seasons.complete.blockedTitle` · `.blockedMessage` · `.blockedLink` |
| Toast hoàn thành | Đã hoàn thành mùa vụ {{name}}. | `nongNghiep.seasons.toast.completed` |
| Hộp Huỷ — tiêu đề · mô tả · nút | Huỷ mùa vụ {{name}}? · Công việc chưa xong sẽ không thực hiện được nữa. Không hoàn tác. · Huỷ mùa vụ | `nongNghiep.seasons.cancel.title` · `.message` · `.confirmAction` |
| Toast huỷ | Đã huỷ mùa vụ {{name}}. | `nongNghiep.seasons.toast.cancelled` |

### Trạng thái

- **mặc định:** nội dung theo mục *Sơ đồ bố cục*.
- **đang tải:** hộp Khởi chạy — nội dung `Skeleton` trong lúc xem trước, nút chân `disabled`; hộp Hoàn thành, Huỷ — không tải (không dữ liệu); khi đang gửi nút hành động `loading`, [Huỷ] `disabled`.
- **rỗng:** không áp dụng.
- **lỗi:** xem trước hỏng — `Alert` `danger` trong hộp kèm "Thử lại"; xác nhận hỏng — hộp ở lại, `Alert` `danger` "Không xác nhận được kết quả." kèm "Tải lại" (C9); trạng thái đã đổi do người khác (`P2-TB-04`, `P2-TB-05`) — toast cảnh báo, hộp đóng, mùa vụ tải lại.
- **kiểm tra dữ liệu:** chỉ hộp Huỷ — ô *Lý do* trống thì lỗi dưới ô, focus vào ô.

### Responsive

Như K13: ba hộp rộng bằng khung nhìn trừ hai lề `--core-layout-gutter-md` khi hẹp hơn cỡ; chân giữ hai nút (hẹp quá thì xuống hàng, nút hành động ở dưới).

### Icon

Bảng [Icons.md](../Icons.md) §5: `media-play`, `status-completed`, `sys-cancel`, `alert`, `information`.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Lời đọc "xem trước khởi chạy"** (số việc, vườn, nông hộ, vật tư thiếu đơn giá, điều kiện còn thiếu) và số việc bắt buộc còn lại cho Hoàn thành là **hợp đồng mới** chưa có. Không có thì hộp Khởi chạy bỏ số, giữ bốn câu không số và chỉ chặn khi máy chủ từ chối. *Ai trả lời:* `backend-expert`, `architect`.
2. **Huỷ có tới được từ danh sách:** spec cho (menu `…`); người dùng có thể chỉ muốn ở chi tiết. *Ai trả lời:* người dùng.
3. **Hoàn thành khi còn việc không bắt buộc** (`MV-AC-04.4` chỉ nói bắt buộc): cho hoàn thành, việc còn lại không thực hiện được nữa — spec không cảnh báo; thêm dòng cảnh báo nếu muốn. *Ai trả lời:* `ba-analyst`.
4. **Câu chữ:** đã duyệt (người dùng 2026-12-04).

---

## Thao tác theo trạng thái — Mùa vụ

Mỗi nút còn cần **quyền** (bảng dưới). `—` = không vẽ.

| Trạng thái | Sửa… | Khởi chạy… | Hoàn thành… | Huỷ mùa vụ… | Xoá… | Chọn vườn… |
| --- | --- | --- | --- | --- | --- | --- |
| Khởi tạo | Có — mọi ô | Có | — | Có | Có nếu nghiệp vụ mở quyền Xoá (📐) và chưa có dữ liệu liên quan | Có |
| Trong mùa vụ | Có — chỉ Ngày kết thúc dự kiến, Thời gian thu hoạch dự kiến, Ghi chú | — | Có (chặn khi còn việc bắt buộc) | Có | — (chỉ Huỷ) | — (không đổi sau khởi chạy) |
| Hoàn thành | — (chỉ xem) | — | — | — | — | — |
| Đã huỷ | — (chỉ xem) | — | — | — | — | — |

## Phân quyền theo nút — Mùa vụ

| Phần tử | Hành động (mục *Quyền*) |
| --- | --- |
| Mục menu, tuyến danh sách, chi tiết, tab *Nông hộ và vườn* | Xem |
| Nút "Thêm mới", tuyến `new` | Thêm |
| Nút `edit`, nút "Sửa…", tuyến `:id/edit`, [Lưu] ở form Sửa | Sửa |
| Nút "Khởi chạy mùa vụ…", mục "Khởi chạy…" ở menu hàng, nút [Khởi chạy mùa vụ…] ở form | Khởi chạy |
| Nút "Hoàn thành…", mục "Huỷ mùa vụ…" (menu hàng và `[corePageActions]`) | Chuyển trạng thái |
| Khối *Nông hộ và vườn* của form, nút "Chọn vườn…" | Gán vườn |
| Mục "Xoá…" | Xoá (📐 nghiệp vụ chưa có quyền này, `GĐ P2-Q07`) |

Người chỉ có Xem thấy lưới, chi tiết, không nút nào khác. **Tài khoản liên kết nông hộ** (`MV-AC-06.8`): vai trò gợi ý chỉ `read` nên không có Thêm, Sửa, Khởi chạy, Hoàn thành, Huỷ; phạm vi dữ liệu theo C8 và [60](./60-nong-nghiep-man-nong-ho-pha2.md).

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: màn Module, không có seam `CORE_SCREEN_EXT`.
