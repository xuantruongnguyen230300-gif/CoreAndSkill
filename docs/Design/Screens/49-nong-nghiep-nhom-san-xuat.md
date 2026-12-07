---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Manager Green — Nhóm sản xuất (danh sách, chi tiết, form), Ban quản lý và khối địa chỉ — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Viết 2026-11-28, Pha 1 của module `nong-nghiep`. Mã đã về ở `src/FE/src/app/modules/nong-nghiep/`; bảng dưới khai phần đã mở source ra so (2026-12-02), mọi câu khác của tệp vẫn là đích đến ([`../CLAUDE.md`](../CLAUDE.md) §2). **Màn cần thiết kế kỹ** của Pha 1: nhóm sản xuất là chủ thể của mùa vụ, thu mua, kho ở các pha sau; chi tiết nhóm gồm **thẻ số**, **khối thông tin** và **ba tab** (Nông hộ, Ban quản lý, Vườn). Danh sách theo khuôn của [44-nong-nghiep-khuon-man-danh-muc.md](./44-nong-nghiep-khuon-man-danh-muc.md) (K1–K15, gọi tắt "K<n>"), **khác** khuôn danh mục: không *Nguồn dữ liệu*, không *Thêm từ hệ thống*, không Nhập/Xuất ở bản đầu, chi tiết là **trang** (không hộp xem). Tệp này cũng là chủ của **khối địa chỉ Tỉnh → Xã** mà nông hộ và vườn dùng lại ([50](./50-nong-nghiep-nong-ho-vuon.md)).

| Có thật hôm nay (đối chiếu 2026-12-02) | Sẽ thành / chưa khớp |
| --- | --- |
| Bốn tuyến: danh sách, `new`, chi tiết, `:id/edit`; hai trang form chặn rời khi chưa lưu: `src/FE/src/app/modules/nong-nghiep/production-groups/production-groups.routes.ts` — `path: ':id/edit'`; `src/FE/src/app/modules/nong-nghiep/production-groups/production-groups.routes.ts` — `canDeactivate: [unsavedChangesGuard]` | Câu chữ, bảng nhập tệp, responsive, accessibility, trạng thái từng ca: chưa đối chiếu từng câu |
| Chi tiết: ba thẻ số, ba tab trên URL `?tab=`: `src/FE/src/app/modules/nong-nghiep/production-groups/pages/production-group-detail/production-group-detail.page.ts` — `const TABS: readonly GroupTab[] = ['households', 'board', 'plots'];`; `src/FE/src/app/modules/nong-nghiep/production-groups/pages/production-group-detail/production-group-detail.page.html` — `<core-tabs`; `src/FE/src/app/modules/nong-nghiep/production-groups/pages/production-group-detail/production-group-detail.page.html` — `nongNghiep.productionGroups.stat.householdCount` | — |
| Tab Ban quản lý: chỉ `edit`, `delete`, không `show`: `src/FE/src/app/modules/nong-nghiep/management-boards/components/board-tab/board-tab.component.html` — `nongNghiep.managementBoards.row.removeLabel` | — |
| Danh sách: cột *Số lượng nông hộ* căn phải: `src/FE/src/app/modules/nong-nghiep/production-groups/pages/production-group-list/production-group-list.page.ts` — `{ key: 'householdCount', labelKey: k('column.householdCount'), align: 'end', width: '9rem' }` | — |
| **Lệch** — chưa có khối *Hình ảnh* (spec bắt buộc ít nhất một ảnh, NSX-BR-11): `src/FE/src/app/modules/nong-nghiep/production-groups/pages/production-group-form/production-group-form.page.ts` — `🚧 Chưa khối Hình ảnh` | Chờ hợp đồng tải tệp (tệp 44, *Cần chốt chung* 7). Chờ người dùng và `architect` |
| **Lệch** — trạng thái tải của ba thẻ số: `src/FE/src/app/modules/nong-nghiep/production-groups/pages/production-group-detail/production-group-detail.page.ts` — `Ngoại lệ so với spec: ba thẻ dùng chung MỘT trạng thái tải` | Spec nói mỗi thẻ có `state` riêng để một thẻ hỏng không kéo cả trang; code dùng chung một trạng thái. Chờ người dùng chọn bên |

Lật `✅ ĐÃ ĐỐI CHIẾU` khi có người mở source ra so trọn tệp; bảng trên chỉ phủ phần đã mở.

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md)); mục menu *Nhóm sản xuất* ở nhóm *Vận hành sản xuất* (tệp 44)
> **Quyền:** mục *Quyền* của [`nhom-san-xuat/business-rules.md`](../../../spec/nong-nghiep/nhom-san-xuat/business-rules.md) (Xem, Thêm, Sửa, Xoá) và [`ban-quan-ly/business-rules.md`](../../../spec/nong-nghiep/ban-quan-ly/business-rules.md) (Xem, Thêm = gán, Sửa, Xoá = gỡ). Ba tab con theo quyền Xem của tài nguyên riêng (`management-boards`, `households`, `plots`). Bảng *Phân quyền theo nút* cuối tệp

**Nguồn nghiệp vụ:** `business-rules.md` của [Nhóm sản xuất](../../../spec/nong-nghiep/nhom-san-xuat/business-rules.md) (NSX-US-01…05, NSX-BR-01…11), [Ban quản lý](../../../spec/nong-nghiep/ban-quan-ly/business-rules.md) (BQL-US-01, 02, BQL-BR-01…05), [Địa chỉ hành chính](../../../spec/nong-nghiep/dia-chi-hanh-chinh/business-rules.md) (DCH-US-01, 02, DCH-BR-01…05) và luật chung `CH-` ở [`README.md`](../../../spec/nong-nghiep/README.md) §4. Giả định áp: P1-Q07, Q09, Q10, Q12, Q20, Q21, Q22, Q23, Q24 (README §7). Chưa menu nào có `ui-spec.md`.

**Ngoài phạm vi bản đầu** (spec nghiệp vụ, P1-Q21, Q23): *Mã QR liên kết*, *Mời nông hộ*, khảo sát thực địa, nhập tệp nhóm, bản đồ và *Lấy toạ độ* (Bản đồ số). Thẻ **Mùa vụ đang chạy** do Pha 2 định nghĩa nên **chưa vẽ**.

---

## Khối địa chỉ Tỉnh → Xã (dùng chung)

Hai ô chọn nối tiếp và một ô chữ, dùng ở form nhóm sản xuất, nông hộ, vườn; ở các nơi hiển thị địa chỉ thì hiện một chuỗi. Dữ liệu là danh mục hành chính nằm trong **mã module**, chỉ đọc, dùng chung mọi đơn vị (DCH-BR-02) — **không có màn quản lý**. Cấp quận, huyện không có.

```text
- khối địa chỉ — core-grid hai cột, trong section "Địa chỉ" của trang form (hay thân hộp)
  - FormField required "Tỉnh/Thành phố" — Combobox, ba mươi bốn giá trị, sắp theo thứ tự chữ cái tiếng Việt, gõ không dấu (DCH-AC-01.1)
  - FormField required "Phường/Xã" — Combobox; disabled tới khi chọn tỉnh, kèm hướng dẫn "Chọn tỉnh/thành phố trước."; chỉ xã của tỉnh đã chọn; đổi tỉnh thì xoá xã và đọc lên (K7; DCH-AC-01.4)
  - FormField "Địa chỉ chi tiết" — coreInput (≤ 200), span cả hàng; bắt buộc ở nhóm sản xuất (NSX-BR-11), tuỳ chọn ở nông hộ, vườn
```

- **Hiển thị:** một chuỗi `<địa chỉ chi tiết>, <xã>, <tỉnh>` (bỏ phần đầu khi chi tiết trống) ở lưới, `Descriptions` (DCH-AC-01.6). Địa chỉ là **văn bản đã lưu** (mã và tên tại lúc lưu — DCH-BR-04): danh mục đổi thì địa chỉ cũ **không đổi**. Xã không còn trong bản danh mục mới thì hiện tên đã lưu kèm `core-tag` tông `none` "Không còn trong danh mục" (DCH-AC-02.1); form Sửa của bản ghi đó hiện xã cũ trong ô và buộc chọn lại xã khi đổi tỉnh.
- **Lỗi:** xã không thuộc tỉnh (gửi thẳng, DCH-AC-01.7) — dưới ô *Phường/Xã*; ô bắt buộc trống — `CH-TB-04` đúng ô.
- **Lọc theo địa chỉ** ở danh sách nhóm: `Combobox` *Tỉnh/Thành phố* ở panel lọc (một cấp).
- **Accessibility:** theo `Combobox` ([Combobox.md](../Components/Combobox.md)); hai ô là hai `FormField` có nhãn thật; ô xã `disabled` có `aria-describedby` trỏ hướng dẫn.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Nhãn ba ô | Tỉnh/Thành phố · Phường/Xã · Địa chỉ chi tiết | `nongNghiep.chung.diaChi.tinh` · `.xa` · `.chiTiet` |
| Hướng dẫn ô xã chưa chọn tỉnh | Chọn tỉnh/thành phố trước. | `nongNghiep.chung.diaChi.chonTinhTruoc` |
| Tag xã không còn trong danh mục | Không còn trong danh mục | `nongNghiep.chung.diaChi.khongConTrongDanhMuc` |
| Lỗi xã không thuộc tỉnh | Phường/xã không thuộc tỉnh/thành phố đã chọn. | `nongNghiep.chung.diaChi.xaKhongThuocTinh` |

---

## Danh sách nhóm sản xuất (`/nong-nghiep/production-groups`)

Nguồn nghiệp vụ: NSX-US-01, NSX-US-04, NSX-BR-01…11. Lối vào chi tiết là **liên kết ở ô Mã** (đúng [ListScreen.md](../Templates/ListScreen.md) §2) — không nút `show` vì chi tiết là trang, không hộp (khác ngoại lệ 1 của tệp 44, chỉ áp cho hộp xem).

### Sơ đồ bố cục

Khung K1. Riêng màn này:

```text
- PageHeader — tiêu đề "Nhóm sản xuất" + mô tả một dòng
- khối danh sách = core-data-grid fill
  - Toolbar
    - nhóm trái: ô tìm — Mã, Tên hoặc Địa chỉ (NSX-AC-01.3)
                 · nút "Bộ lọc" — Loài nuôi trồng (Combobox) · Tiêu chuẩn (Combobox) · Tỉnh/Thành phố (Combobox) · Chế độ công khai (Công khai · Riêng tư) · Trạng thái
    - nhóm phải: vạch ngăn không vẽ (không Nhập, Xuất, "…") · "Thêm mới" (đi tới /new)
  - cột (mười hai + hành động): code "Mã nhóm sản xuất" (định danh, liên kết sang chi tiết) · name "Tên nhóm sản xuất" (grow)
         · field "Lĩnh vực" ("Trồng trọt") · cropSpecies "Loài nuôi trồng" · standard "Tiêu chuẩn" · address "Địa chỉ" (cắt "…" kèm Tooltip; khối địa chỉ)
         · plantingAreaCode "Mã số vùng trồng" ("—" khi trống) · householdCount "Số lượng nông hộ" (căn phải)
         · productionCapacity "Năng lực sản xuất" (căn phải; `coreUnit` "15 tấn/ha"; chưa có thì chữ "Đang cập nhật")
         · visibility "Chế độ công khai" (tag: Công khai `info`, Riêng tư `none`) · status "Trạng thái" (tag) · hành động (edit, delete)
```

Không cột *Nguồn dữ liệu* (nhóm là bản ghi của đơn vị). Sắp xếp được: Mã, Tên. Số lượng nông hộ, tổng diện tích, năng lực là **số tính ra** (NSX-BR-04…06): chỉ nông hộ, vườn *Hoạt động* được tính; FE không tự cộng. Cột hành động có **hai** nút (`edit`, `delete`) nên không cần gán lại `--core-data-grid-actions-width`.

### Câu chữ

Danh từ `{{doiTuong}}` = *nhóm sản xuất*. Câu mẫu K15 áp, trừ các dòng ghi đè.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề màn, mục menu | Nhóm sản xuất | `nongNghiep.productionGroups.title` · `menu.nong-nghiep-production-groups` |
| Mô tả (ghi đè) | Nhóm các nông hộ cùng trồng một loài theo cùng tiêu chuẩn: xem, lập nhóm và cập nhật. | `nongNghiep.productionGroups.description` |
| Ô tìm (ghi đè) | Tìm theo mã, tên hoặc địa chỉ | `nongNghiep.productionGroups.search.label` |
| Tiêu đề cột | Mã nhóm sản xuất · Tên nhóm sản xuất · Lĩnh vực · Loài nuôi trồng · Tiêu chuẩn · Địa chỉ · Mã số vùng trồng · Số lượng nông hộ · Năng lực sản xuất · Chế độ công khai | `nongNghiep.productionGroups.column.code` · `.name` · `.field` · `.cropSpecies` · `.standard` · `.address` · `.plantingAreaCode` · `.householdCount` · `.productionCapacity` · `.visibility` |
| Chữ khi chưa có năng lực | Đang cập nhật | `nongNghiep.chung.nangLuc.dangCapNhat` |
| Nhãn trường lọc riêng | Loài nuôi trồng · Tiêu chuẩn · Tỉnh/Thành phố · Chế độ công khai | `nongNghiep.productionGroups.filter.cropSpecies` · `.standard` · `.province` · `.visibility` |
| Giá trị chế độ công khai | Công khai · Riêng tư | `nongNghiep.productionGroups.visibility.public` · `.private` |
| Hộp xoá — gợi ý (ghi đè `nongNghiep.chung.inUse.hint`) | Hãy chuyển nông hộ sang nhóm khác hoặc chuyển nhóm sang Ngừng hoạt động. | `nongNghiep.productionGroups.inUse.hint` |
| Dòng nơi dùng (Pha 1) | {{count}} nông hộ | `nongNghiep.productionGroups.inUse.byHouseholds` |

### Trạng thái

Như K12. Riêng màn này: ca rỗng lần đầu chỉ có nút "Thêm mới" (không *Thêm từ hệ thống*, không nhập). **Nơi dùng khi xoá** (NSX-BR-09): nông hộ chưa xoá; mùa vụ, kế hoạch, phiếu, kho (các pha khác) thêm dòng khi BA pha đó khai.

### Responsive

Như K13. Mười hai cột nên từ 1440 trở xuống cuộn ngang trong vùng lưới; cột *Mã* ghim trái, cột hành động ghim phải. Không cột nào ẩn.

### Icon

Bảng [Icons.md](../Icons.md) §5: `add`, `search`, `filter`, `clear-filter`, `decline`, `edit`, `delete`, `refresh`. Menu: `people-connected`, nhóm cha `folder`.

### Ảnh màn hình

Chưa có ảnh nào — khu Design chưa có thư mục `Assets/` ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Mười hai cột:** theo nguồn (NSX-AC-01.1); nếu thấy rộng thì bỏ *Lĩnh vực* (chỉ một giá trị) và *Mã số vùng trồng*. *Ai trả lời:* người dùng.
2. **Chế độ công khai chỉ là nhãn** (NSX-BR-03, P1-Q20): tag tông `info` / `none` chỉ để phân biệt, không nói nghĩa tốt xấu. *Ai trả lời:* người dùng.

---

## Chi tiết nhóm sản xuất (`/nong-nghiep/production-groups/:id`)

Nguồn nghiệp vụ: NSX-US-03, NSX-US-05, NSX-BR-04…08; BQL-US-01. Trang đọc, không ObjectPage (không có phần sửa cuộn liền): đầu trang, dải thẻ số, khối thông tin, rồi `Tabs`. Đây là lối vào hằng ngày của cán bộ quản lý.

### Sơ đồ bố cục

```text
- Khung ứng dụng
  - main — vùng nội dung: cuộn theo nội dung (không phải màn danh sách lấp chiều cao); khe giữa các khối --core-space-section-sm
    - PageHeader — breadcrumb "Nhóm sản xuất / {tên nhóm}" (mục đầu quay về danh sách giữ nguyên bộ lọc); tiêu đề = tên nhóm
      - [corePageMeta] — core-tag Trạng thái (Hoạt động `success` · Ngừng hoạt động `none`) · core-tag Chế độ công khai
      - [corePageActions] — Button secondary icon `edit` "Sửa…" (chỉ khi có quyền Sửa; đi tới /:id/edit) · Button chỉ icon `overflow` mở Menu: "Ngừng hoạt động" / "Kích hoạt lại" (hộp xác nhận `warning`; quyền Sửa) · "Xoá" (hộp xác nhận `danger`; quyền Xoá)
    - dải thẻ số — core-grid columns="12" gap="md"; mỗi thẻ [coreSpan] { base: 12, sm: 6, lg: 4 }
      - core-card (không title) → core-stat "Số lượng nông hộ" — icon `people-connected`; giá trị số nguyên; tính từ nông hộ Hoạt động (NSX-BR-04)
      - core-card → core-stat "Tổng diện tích" — icon `map-2`; `coreUnit` ha; tổng diện tích vườn Hoạt động của nông hộ Hoạt động (NSX-BR-05)
      - core-card → core-stat "Năng lực sản xuất" — icon `bar-chart`; `coreUnit` tấn/ha, hay chữ "Đang cập nhật" khi chưa vườn nào có (NSX-BR-06)
      (thẻ "Mùa vụ đang chạy" thêm ở Pha 2: một thẻ nữa, chuyển lưới thành bốn cột)
    - core-card heading "Thông tin nhóm" — dl[coreDescriptions] columns="auto":
        Mã nhóm · Tên nhóm · Lĩnh vực · Loài nuôi trồng · Sản phẩm chính · Tiêu chuẩn · Mã số vùng trồng · Địa chỉ (khối địa chỉ) · Kinh độ · Vĩ độ · Chế độ công khai
        · Hình ảnh (full — liên kết tệp, K6) ; giá trị trống "—"
    - Tabs label "Nhóm sản xuất: nông hộ, ban quản lý, vườn" (panels bật; tab mặc định "Nông hộ"; chỉ vẽ tab mà người xem có quyền Xem của tài nguyên tương ứng)
      - tab "Nông hộ" → DataGrid của nông hộ trong nhóm — tệp 50, mục *Danh sách nông hộ*
      - tab "Ban quản lý" → DataGrid ban quản lý — mục dưới
      - tab "Vườn" → DataGrid vườn trong nhóm — tệp 50, mục *Danh sách vườn*
```

- **Mỗi thẻ số là `core-card` + `core-stat`** ([Card.md](../Components/Card.md)); không dựng component mới. Số do **máy chủ** tính một lần cho cả trang (cùng cách trang chủ của dự án khác); thẻ có `state` riêng (`loading`, `error` kèm nút thử lại) nên một thẻ hỏng không kéo cả trang.
- **Tab giữ trạng thái:** `value` của `Tabs` nằm trên URL (`?tab=households|board|plots`); lưới của **tab đang mở** giữ `page`, `pageSize`, `sortBy`, `searchText`, bộ lọc trên URL; đổi tab thì lưới tab mới về mặc định (một `ListStateStore` đang hoạt động mỗi lúc). Lưới trong tab **không `fill`**: trang cuộn theo `main`, lưới cao theo số dòng (tối đa một trang); mỗi lưới vẫn có Toolbar và Pagination của `DataGrid`.
- **Tài khoản liên kết nông hộ** (NSX-AC-05.1…3): chỉ mở được nhóm **của mình**, chỉ đọc — không `[corePageActions]`, tab *Nông hộ* chỉ có hộ của mình; chi tiết ở [51](./51-nong-nghiep-ho-so-nong-ho-cua-toi.md).
- **Trạng thái:** `đang tải` — `PageHeader` `loading`, ba thẻ `state="loading"`, thẻ thông tin và tab giữ chỗ (Skeleton); `lỗi` — `EmptyState` `error` cỡ md nút "Thử lại" thay toàn bộ phần dưới `PageHeader`; nhóm đã xoá hay ngoài phạm vi — `EmptyState` `error` "Nhóm sản xuất không còn tồn tại" kèm nút về danh sách (`CH-TB-11`); `rỗng` — nhóm chưa có nông hộ: thẻ số hiện 0, "0 ha", "Đang cập nhật" (NSX-AC-03.5), lưới trong tab hiện `EmptyState` của nó.
- **Responsive:** thẻ số xếp một cột (< `sm`), hai (đến `lg`), ba; khối thông tin tự chia cột theo bề rộng của chính nó; `Tabs` hết chỗ thì tab cuối vào "Xem thêm" ([Tabs.md](../Components/Tabs.md) mục *Responsive*); `[corePageActions]` dưới 600px về đầu vùng nội dung ([AppShell.md](../Components/AppShell.md) mục *Thẻ thanh đầu*). Không dữ liệu nào bị ẩn.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Đường dẫn · tiêu đề trang chi tiết | Nhóm sản xuất / {{name}} | `nongNghiep.productionGroups.detail.breadcrumb` |
| Nút sửa · hai mục menu `…` · tên nút `…` | Sửa… · Ngừng hoạt động · Kích hoạt lại · Xoá · Thao tác khác | `nongNghiep.productionGroups.detail.action.edit` · `.deactivate` · `.activate` · `.delete` · `.more` |
| Hộp xác nhận ngừng · kích hoạt lại | Ngừng hoạt động nhóm {{name}}? · Nhóm không còn hiện ở ô chọn của chứng từ mới; nông hộ của nhóm giữ nguyên. · Kích hoạt lại nhóm {{name}}? | `nongNghiep.productionGroups.detail.deactivateTitle` · `.deactivateMessage` · `.activateTitle` |
| Nhãn ba thẻ số | Số lượng nông hộ · Tổng diện tích · Năng lực sản xuất | `nongNghiep.productionGroups.stat.householdCount` · `.totalArea` · `.productionCapacity` |
| Tiêu đề khối thông tin · nhãn các mục | Thông tin nhóm · Mã nhóm · Tên nhóm · Lĩnh vực · Loài nuôi trồng · Sản phẩm chính · Tiêu chuẩn · Mã số vùng trồng · Địa chỉ · Kinh độ · Vĩ độ · Chế độ công khai · Hình ảnh | `nongNghiep.productionGroups.detail.info` · `nongNghiep.productionGroups.form.field.<code|name|field|cropSpecies|mainProduct|standard|plantingAreaCode|…>` |
| Tên `Tabs` · ba tab | Nông hộ, ban quản lý và vườn của nhóm · Nông hộ · Ban quản lý · Vườn | `nongNghiep.productionGroups.tabs.label` · `.tabs.households` · `.tabs.board` · `.tabs.plots` |
| Nhóm không còn tồn tại | Nhóm sản xuất không còn tồn tại. | `nongNghiep.productionGroups.detail.notFound` |

---

## Form Thêm / Sửa nhóm sản xuất (`/nong-nghiep/production-groups/new`, `/:id/edit`)

Nguồn nghiệp vụ: NSX-US-02, NSX-BR-01, 02, 03, 07, 08, 11. Mười sáu ô cộng địa chỉ và ảnh: **trang riêng** (K4).

```text
- ObjectPage anchors
  - section "Thông tin cơ bản" — core-grid hai cột
    - FormField required "Mã nhóm sản xuất" — coreInput (≤ 50); focus lúc mở trang; Sửa: readonly (nền trong suốt, viền nét đứt), hướng dẫn "Mã không đổi được sau khi tạo." (NSX-BR-02)
    - FormField required "Tên nhóm sản xuất"
    - FormField required "Lĩnh vực" — select một mục "Trồng trọt", chọn sẵn (K7)
    - FormField required "Tiêu chuẩn" — Combobox, hai mươi hai giá trị cố định (NSX-BR-01)
    - FormField required "Loài nuôi trồng" — Combobox, loài Hoạt động của lĩnh vực đã chọn (NSX-AC-02.4)
    - FormField required "Sản phẩm nông nghiệp chính" — Combobox phụ thuộc loài; chưa chọn loài: disabled "Chọn loài nuôi trồng trước."; đổi loài xoá sản phẩm (K7; NSX-AC-02.7)
    - FormField "Mã số vùng trồng" — coreInput (≤ 50, không kiểm dạng — NSX-BR-07)
    - Checkbox "Công khai nhóm sản xuất" — tick sẵn; hướng dẫn "Bỏ chọn là chế độ Riêng tư." (NSX-BR-03)
    - Checkbox "Hoạt động" — tick sẵn
  - section "Địa chỉ" — khối địa chỉ (ở đầu tệp) · FormField required "Kinh độ" · FormField required "Vĩ độ" — coreInput inputmode decimal, hai số nhập tay (không bản đồ, không "Lấy toạ độ" — NSX-BR-11); lỗi "Kinh độ phải là số từ −180 đến 180" / "Vĩ độ … từ −90 đến 90"
  - section "Hình ảnh" — khối tệp K6, required, ít nhất một tệp jpg/jpeg/png ≤ 50 MB (NSX-BR-11)
  - [coreObjectPageFooter] — [Huỷ] · [Lưu và tạo mới] (chỉ /new) · [Lưu]
```

- **Không có khối chọn thành viên ban quản lý** ở form Thêm (nguồn có, NSX-AC-02.7f): ban quản lý là nông hộ **của nhóm** (BQL-BR-01) mà nhóm vừa lập chưa có nông hộ nào, nên khối không có gì để chọn; gán ở tab *Ban quản lý* sau khi có nông hộ. *Cần chốt* 1.
- **Đổi loài ở form Sửa** khi nhóm đã có nông hộ: lưu được, nông hộ không đổi (NSX-AC-02.8); không cảnh báo.
- Mã trùng: dưới ô Mã (`CH-TB-12`). Lưu xong: về danh sách, toast; mở chi tiết nhóm vừa tạo là việc của người dùng (không tự chuyển).

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề trang Thêm · Sửa | Thêm nhóm sản xuất · Sửa nhóm sản xuất | `nongNghiep.productionGroups.form.titleCreate` · `.titleEdit` |
| Tiêu đề section | Thông tin cơ bản · Địa chỉ · Hình ảnh | `nongNghiep.productionGroups.form.section.basic` · `.section.address` · `.section.images` |
| Nhãn ô | Mã nhóm sản xuất · Tên nhóm sản xuất · Lĩnh vực · Tiêu chuẩn · Loài nuôi trồng · Sản phẩm nông nghiệp chính · Mã số vùng trồng · Công khai nhóm sản xuất · Kinh độ · Vĩ độ · Hình ảnh | `nongNghiep.productionGroups.form.field.code` · `.name` · `.field` · `.standard` · `.cropSpecies` · `.mainProduct` · `.plantingAreaCode` · `.isPublic` · `.longitude` · `.latitude` · `.images` |
| Hướng dẫn mã khoá · công khai · chọn loài trước | Mã không đổi được sau khi tạo. · Bỏ chọn là chế độ Riêng tư. · Chọn loài nuôi trồng trước. | `nongNghiep.productionGroups.form.hint.codeLocked` · `.hint.isPublic` · `.hint.chooseSpeciesFirst` |
| Lỗi kinh độ · vĩ độ | Kinh độ phải là số từ −180 đến 180. · Vĩ độ phải là số từ −90 đến 90. | `nongNghiep.productionGroups.validation.longitude` · `.latitude` |
| Lỗi chưa có ảnh | Vui lòng thêm ít nhất một hình ảnh. | `nongNghiep.productionGroups.validation.imagesRequired` |

Trạng thái, Responsive, Icon, Ảnh màn hình: như K4, K12, K13; `upload`/`document`/`delete` ở khối tệp (K6).

### Cần chốt

1. **Khối thành viên ban quản lý ở form Thêm nhóm** bỏ khỏi bản đầu (lý do trên) — lệch NSX-AC-02.7f (giả định P1-Q22). *Ai trả lời:* người dùng; `ba-analyst` sửa AC.
2. **Hai mươi hai giá trị của *Tiêu chuẩn*:** spec nghiệp vụ chỉ nói "22 giá trị cố định" (NSX-BR-01), chưa liệt kê. *Ai trả lời:* `ba-analyst` liệt kê; khoá dịch `nongNghiep.productionGroups.standard.*`.
3. **Số tính ra (số nông hộ, diện tích, năng lực)** theo công thức giả định P1-Q20; thẻ hiện số máy chủ trả. *Ai trả lời:* người dùng.
4. **Kinh độ, vĩ độ nhập tay**, không bản đồ (Bản đồ số ngoài phạm vi). Dấu thập phân: theo `Format` của ngôn ngữ hiện hành, gửi lên bằng số. *Ai trả lời:* `frontend-expert`.

---

## Tab Ban quản lý (trong chi tiết nhóm)

Nguồn nghiệp vụ: [`ban-quan-ly/business-rules.md`](../../../spec/nong-nghiep/ban-quan-ly/business-rules.md) — BQL-US-01, 02, BQL-BR-01…05, §4, §5. Một dòng = một **nông hộ của nhóm** + Loại vai trò + Vai trò; **không sinh quyền hệ thống** (BQL-BR-03). Không mục menu riêng.

### Sơ đồ bố cục

```text
- panel của tab "Ban quản lý" — core-data-grid (không fill) ghép Toolbar placement="attached" và Pagination
  - Toolbar
    - nhóm trái: ô tìm — tên thành viên · nút "Bộ lọc" — một trường: Vai trò (Combobox, các vai trò đang có trong ban quản lý của nhóm)
    - nhóm phải: vạch ngăn không vẽ · nút chính "Thêm thành viên" (Button primary icon `add`; quyền Thêm)
  - cột: member "Tên thành viên" (định danh, tên nông hộ) · roleType "Loại vai trò" · roleName "Vai trò" · hành động (edit, delete — chỉ vẽ khi có quyền; không `show`: dòng chỉ có ba trường, đã thấy đủ)
  - emptyTemplate — EmptyState first-use "Nhóm chưa có ban quản lý" nút "Thêm thành viên" (chỉ khi có quyền Thêm); no-results như K12
```

**Hộp Thêm / Sửa thành viên** (K3), `Dialog` cỡ `sm`/`md`:

```text
- Dialog md — "Thêm thành viên ban quản lý" · "Sửa thành viên ban quản lý"
  - FormField required "Nông hộ" — Combobox: nông hộ Hoạt động của ĐÚNG nhóm này, chưa nằm trong ban quản lý (BQL-AC-02.2); Sửa: readonly (tên nông hộ), không đổi người
  - FormField required "Loại vai trò" — coreInput (≤ 50)
  - FormField required "Vai trò" — coreInput (≤ 50)
  - chân: [Huỷ] · [Lưu]
```

Loại vai trò và Vai trò là **chữ tự do** ≤ 50 cho tới khi biết danh sách giá trị (BQL-BR-01, P1-Q22); bộ lọc *Vai trò* liệt kê các vai trò đang có. Một nông hộ tối đa một vai trò trong nhóm (BQL-BR-02): ô chọn loại người đã có; gửi trùng thì `CH-TB-12` dưới ô Nông hộ. **Gỡ** (`delete`): hộp xác nhận mức `warning` — "Gỡ {{name}} khỏi ban quản lý?" với mô tả "Nông hộ vẫn thuộc nhóm." (BQL-AC-02.6); xong toast, lưới tải lại. Nông hộ Ngừng hoạt động hay chuyển nhóm thì dòng bị gỡ khỏi ban quản lý (BQL-BR-04) — lưới chỉ hiện dòng còn hiệu lực. Thiếu quyền Thêm/Sửa/Xoá thì không vẽ nút tương ứng; chỉ có Xem thì lưới không nút hành động nào (BQL-AC-02.8). **Gán từ dòng nông hộ** — mục menu `…` "Gán vai trò ban quản lý…" ở tab Nông hộ ([50](./50-nong-nghiep-nong-ho-vuon.md)) mở **cùng hộp này** với ô Nông hộ điền sẵn.

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Nút chính · ô tìm | Thêm thành viên · Tìm theo tên thành viên | `nongNghiep.managementBoards.action.add` · `.search.label` |
| Tiêu đề cột | Tên thành viên · Loại vai trò · Vai trò | `nongNghiep.managementBoards.column.member` · `.roleType` · `.roleName` |
| Nhãn lọc | Vai trò | `nongNghiep.managementBoards.filter.roleName` |
| Tiêu đề hộp Thêm · Sửa | Thêm thành viên ban quản lý · Sửa thành viên ban quản lý | `nongNghiep.managementBoards.form.titleCreate` · `.titleEdit` |
| Nhãn ô | Nông hộ · Loại vai trò · Vai trò | `nongNghiep.managementBoards.form.field.household` · `.roleType` · `.roleName` |
| Rỗng — chưa có · không kết quả | Nhóm chưa có ban quản lý. · Không có thành viên phù hợp. | `nongNghiep.managementBoards.empty.title` · `.noResults.title` |
| Xác nhận gỡ — tiêu đề · mô tả | Gỡ {{name}} khỏi ban quản lý? · Nông hộ vẫn thuộc nhóm. | `nongNghiep.managementBoards.remove.confirmTitle` · `.confirmMessage` |
| Toast thêm · sửa · gỡ | Đã thêm {{name}} vào ban quản lý. · Đã lưu vai trò của {{name}}. · Đã gỡ {{name}} khỏi ban quản lý. | `nongNghiep.managementBoards.toast.created` · `.updated` · `.removed` |

Trạng thái, Responsive, Icon, Ảnh màn hình: như K12, K13; icon `add`, `search`, `filter`, `edit`, `delete`. Chưa có ảnh nào ([`../CLAUDE.md`](../CLAUDE.md) §3).

### Cần chốt

1. **Danh sách giá trị Loại vai trò, Vai trò** (P1-Q22): tạm chữ tự do. Có danh sách thì đổi hai ô thành `select` (K7). *Ai trả lời:* người dùng.
2. **Dòng thành viên khi nông hộ ngừng hay chuyển nhóm:** gỡ hẳn (spec) hay đánh dấu (BQL-AC-02.7 để mở). *Ai trả lời:* `ba-analyst`.

---

## Phân quyền theo nút — Nhóm sản xuất và Ban quản lý

Thiếu quyền thì **không vẽ** phần tử ([ListScreen.md](../Templates/ListScreen.md) §2). Tên khoá ở mục *Quyền* của từng tệp menu, không chép sang đây.

| Phần tử | Hành động (mục *Quyền*) |
| --- | --- |
| Mục menu, tuyến danh sách, trang chi tiết | Xem nhóm sản xuất |
| Nút "Thêm mới", tuyến `new` | Thêm nhóm sản xuất |
| Nút `edit` ở lưới, nút "Sửa…" ở trang chi tiết, tuyến `:id/edit`, ô Hoạt động, mục "Ngừng hoạt động / Kích hoạt lại" | Sửa nhóm sản xuất |
| Nút `delete` ở lưới, mục "Xoá" ở trang chi tiết | Xoá nhóm sản xuất |
| Tab "Ban quản lý" | Xem ban quản lý |
| Nút "Thêm thành viên", mục "Gán vai trò ban quản lý…" ở tab Nông hộ | Thêm (gán) ban quản lý |
| Nút `edit` ở tab Ban quản lý | Sửa ban quản lý |
| Nút `delete` (gỡ) ở tab Ban quản lý | Xoá (gỡ) ban quản lý |
| Tab "Nông hộ", tab "Vườn" | Xem nông hộ, Xem vườn ([50](./50-nong-nghiep-nong-ho-vuon.md)) |

Thiếu quyền Xem của cả ba tài nguyên con thì không vẽ khối `Tabs`. Chỉ có quyền Xem nhóm thì thấy thẻ số, khối thông tin, không nút nào ở `PageHeader`.

## Điểm mở rộng cho dự án hạ nguồn

Không áp dụng: các màn là màn Module, không có seam `CORE_SCREEN_EXT`.
