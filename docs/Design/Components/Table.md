---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Table

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Spec viết đè ngày 2026-11-10 cho lượt thay hàng `table` của [`../COMPONENTS.md`](../COMPONENTS.md) §3.1 ([ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 9, 10): một entry point `table` thay **cả hai** component cũ, `Table` (bảng tĩnh) và `DataTable` (lưới bọc PrimeNG). Mã lô 2 đọc ngày 2026-11-12 (bảng dưới): **cấu kiện bảng** là tệp sinh từ bản chụp NXT bằng công cụ chép, thư mục `table/`; **`core-table`** (mã riêng, thư mục `data-table/`) đã gỡ 2026-11-16. Nhãn giữ `🚧`: spec chưa mở source ra đối chiếu trọn từng mục, và còn các chỗ mã lệch ở cột *Còn lại*.

**Bị thay bởi [`DataGrid.md`](./DataGrid.md) — gỡ theo [ADR-0149](../../adr/0149-dot-nay-chi-component-dung-chung-datagrid-moi-chua-go-table-data-table-be-hang-loat-va-xuat-theo-id-tam-hoan-bo-cuc-prototype-da-duyet.md).** Spec này mô tả `table[coreTable]` còn trong mã (`core-table` đã gỡ 2026-11-16); lớp còn lại nhận token mới như mọi component, không nhận tính năng mới. Màn mới dùng `DataGrid`. Điều kiện gỡ và hàng thay thế: [`../COMPONENTS.md`](../COMPONENTS.md) §3.1.

**Sẽ gỡ theo [ADR-0152](../../adr/0152-mo-luot-chuyen-man-ba-danh-sach-sang-datagrid-phan-trang-so-toolbar-chi-hanh-dong-co-be-go-data-table-roi-table-cuoi-luot.md) quyết định 8, 9 — không viết lại.** Ba màn danh sách đã dùng `DataGrid`; `core-table` (thư mục `data-table/`) đã gỡ 2026-11-16 khi lệnh A của ADR-0152 trống, `table[coreTable]` (thư mục `table/`) gỡ sau đó khi lệnh B không in gì. Từ nay các câu dưới đây về *tải thêm* (`growingThreshold`, `loadMore`, `hasMore`, `canLoadMore()` của store), hàng *Ngưỡng tải thêm* ("`pageSize` ... bị bỏ qua") và hàng 1–3 của *Danh sách hành vi của bản cũ* chỉ tả `core-table` đã gỡ, **không là đích**. Đích: phân trang số ở [`Pagination.md`](./Pagination.md); chế độ xem đã lưu **mang** `pageSize` ([`ViewManager.md`](./ViewManager.md), ADR-0145 quyết định 5, ADR-0152 quyết định 4); `ListStateStore` không còn `loadMore`, `canLoadMore`.

**Viết lại theo Fiori Horizon 1.154 ngày 2026-11-11 (lô 0b).** Thứ bậc nguồn: nghiệp vụ hiện có → Fiori 1.154 → NXT → CoreAndSkill ([ADR-0139](../../adr/0139-fiori-1-154-tren-nxt-chep-nguyen-ma-nxt-bang-cong-cu-tat-dinh-tep-sinh-cam-sua-tay-bo-do-hai-tang-so-nxt-va-fiori.md) quyết định 16, [ADR-0140](../../adr/0140-fiori-horizon-nguyen-ban-quyet-ca-thi-giac-token-sinh-tu-tham-so-horizon-phong-72-icon-sap-tang-2-so-fiori-thanh-cong-chinh.md) quyết định 21, [ADR-0141](../../adr/0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md) quyết định 42). Người dùng duyệt Q1: bảng danh sách theo **Responsive Table** của `sap.m` — chữ xuống dòng, căn giữa dọc, tiêu đề cột xuống dòng, cột phụ dồn xuống **dòng con** khi hẹp, **tải thêm** "Tải thêm [ n / N ]" thay phân trang số. Neo Fiori trong file này đọc là *OpenUI5 1.154.0, gói `sap.m` hay theme `sap_horizon`, đường dẫn tính từ `src/` của gói* — bản ghim ở ADR-0140 quyết định 22. Phần nào tả hình thức Fiori mà bảng dưới chưa ghi "có ở mã" là **đích đến**. Nghiệp vụ, hợp đồng API và tham số trên dây giữ nguyên.

| Mục trong spec | Có thật hôm nay (đọc mã 2026-11-12) | Còn lại |
| --- | --- | --- |
| Cấu kiện bảng trên `<table>` gốc — tệp sinh | `src/FE/src/app/shared/components/table/src/table.ts`, chuỗi `TỆP SINH — KHÔNG SỬA TAY`, chuỗi `selector: 'table[coreTable]'`, chuỗi `export class CoreTableScroll`, chuỗi `@Directive({ selector: '[coreSort]' })`, chuỗi `selector: 'th[coreSortHeader]'`, chuỗi `selector: 'th[coreRowActions], td[coreRowActions]'`, chuỗi `export class CoreSelection<K = string>` | `tbody[coreTablePlaceholder]` (chuỗi `export class CoreTablePlaceholder`) còn ở cấu kiện — nơi dùng duy nhất hôm nay là trang trưng bày: `src/FE/src/app/platform/trung-bay/components/mau-table-cau-kien/mau-table-cau-kien.component.html`, chuỗi `<tbody coreTablePlaceholder`. `core-table` đã gỡ (2026-11-16); ma trận phân quyền, `ValueHelp` và hộp quản lý chế độ xem dùng `table[coreTable]` — chuỗi `<table coreTable` ở `src/FE/src/app/platform/quan-tri/phan-quyen/pages/ma-tran/ma-tran-phan-quyen.page.html`, `src/FE/src/app/shared/components/value-help/src/value-help.ts`, `src/FE/src/app/shared/components/view-manager/src/view-manage-dialog.ts` (đọc mã 2026-11-16) |
| Sắp xếp bằng menu cột | `src/FE/src/app/shared/components/table/src/table.ts`, chuỗi `[corePopoverTriggerFor]="menu"`, chuỗi `setSort(key: string, direction: CoreSortDirection)`, chuỗi `readonly disableClear = input(false`, chuỗi `{ alias: 'coreSortLabels' }` | — |
| Thao tác trên hàng luôn hiện | `src/FE/src/app/shared/components/table/src/table.ts`, chuỗi `Always visible, in the last column`; không còn input `reveal` (`grep -c reveal` trên tệp in `0`) | Nút tràn khi quá hai nút do màn vẽ trong `rowActionsTemplate` — chưa đối chiếu ở từng màn |
| Hộp tuỳ biến cột — tệp sinh | `src/FE/src/app/shared/components/table/src/columns.ts`, chuỗi `export class CoreColumnsState`, chuỗi `selector: 'core-table-columns'`, chuỗi `selector: '[coreTableColumnsFor]'` | Chưa nơi dùng |
| `core-table` — lưới danh sách, mã riêng, thư mục `data-table/` | Đã gỡ 2026-11-16 khi lệnh A của ADR-0152 quyết định 8 trống: thư mục `data-table` không còn dưới `shared/components/` của `src/FE`. Ba màn danh sách dựng `<core-data-grid` — [`DataGrid.md`](./DataGrid.md). Mọi câu dưới đây tả `core-table` — tải thêm, dòng con, ô định danh, bề rộng cột thao tác, lớp bọc lớp phủ bận, kiểu `TableColumnDef`, harness `table.harness.ts` — là lịch sử của mã đã gỡ, không là đích và không còn neo | — |
| Ô xuống dòng, tiêu đề cột xuống dòng và cỡ chữ ô | `src/FE/src/app/shared/components/table/src/table.scss`, chuỗi `white-space: normal;` và chuỗi `vertical-align: middle;` | Tiêu đề cột cỡ `--core-typography-label-md` theo spec; mã đọc `--core-typography-label-sm-size` (cùng tệp, khối `.core-table thead th`). Cột `.core-table__wrap` của cấu kiện còn ở cấu kiện, không còn nghĩa ở `core-table` |
| Tên ẩn của cột thao tác | `src/FE/src/app/shared/components/table/src/table.ts`, chuỗi `readonly label = input<string \| null>(null);`, chuỗi `this.i18n.instant('chung.bang.thaoTac')` — `null` thì đọc khoá qua `TranslateService` tiêm tuỳ chọn (không có dịch vụ thì hiện chính khoá); `label` do nơi gọi truyền thắng khoá | Không còn nợ |
| Khoá dịch `chung.bang.*` | `src/FE/public/i18n/vi.json` dưới `chung` › `bang`: `taiThem`, `taiThemDem`, `taiThemTen`, `sapXep`, `chonTatCa` "Chọn tất cả dòng đã tải" (đọc 2026-11-12) | — |
| Bản cũ — lưới bọc PrimeNG, bảng tĩnh, `app-break-text` | Gỡ: thư mục `shared/ui/` không còn; `break-text.component.ts`, `natural-breaks.ts` không còn (`grep -rn break-text src/FE/src/app` không in dòng mã nào) | — |

Mục không có tên trong bảng thì chưa ai đối chiếu với mã.

**Nền:** tự dựng, không thư viện UI — **bảng gốc** `<table>` được tạo hình, cộng một vài directive và component nhỏ cho sắp xếp, vùng cuộn, thao tác trên hàng, chọn dòng, dòng con khi hẹp và nút tải thêm; tiêu đề dính là CSS (`position: sticky`). Không ảo hoá hàng: mỗi lần chỉ nạp một lô, dữ liệu lớn hơn thì tải thêm từ máy chủ theo lô (Fiori growing). Bản cũ bọc `primeng/table` cho lưới danh sách theo tiêu chí nhóm "khó" của [`../COMPONENTS.md`](../COMPONENTS.md) §4 — ảo hoá dòng, cột ghim, sắp xếp, phân trang máy chủ; ở đây không ảo hoá, sắp xếp là một directive, và tải thêm là phần của `core-table`. Thư mục `src/FE/src/app/shared/components/table/` ([`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §1.5).

**Mốc nguồn:** HIG `lists-and-tables` (đọc 2026-11-16) cho phần danh sách dữ liệu; component cũ, 🚧 sẽ gỡ theo ADR-0152 — không viết lại theo HIG, hình đích là [`DataGrid.md`](./DataGrid.md) và [`Pagination.md`](./Pagination.md); giá trị: tự dựng, theo bảng token DESIGN.md

**Nguồn gốc:** NXT Design, bản chụp `nxt-2026-11-11` — HEAD `d7471a7e30171eb0c74ee953318c0479a0e9a45b` cộng thay đổi chưa commit lúc chụp, sha256 manifest `0ad357bdd782149be4686436d247f5dd11c0150494c5ffa3e9b138f369ac517d`; entry point `packages/ui/table`; ngày chép: 2026-11-12; API deprecated đã bỏ: `.nxt-table__actions`. `SPEC.md` của entry point ghi cập nhật 2026-11-06; entry point gồm cả sắp xếp, vùng cuộn, chọn dòng và tuỳ biến cột, đều chép. Entry point **không** có định nghĩa cột, trạng thái, phân trang, khung và vùng báo kết quả: phần `core-table` ở mục *Biến thể* là phần riêng của CoreAndSkill — bảng *Độ lệch*.

**Mốc Fiori:** `sap.m.Table`, `sap.m.Column`, `sap.m.ColumnListItem`, `sap.m.ObjectIdentifier`, `sap.m.ListItemAction` OpenUI5 1.154.0; số đo Demo Kit 2026-11-11 — đo một lần, chưa có manifest.

---

## Mục đích

Trình bày một tập bản ghi dạng hàng và cột để người dùng đọc, so sánh, sắp xếp và chọn hàng để thao tác — từ bảng tĩnh vài dòng tới danh sách tải thêm theo lô từ máy chủ.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Danh sách bản ghi từ máy chủ có tải thêm, sắp xếp và hành động trên một dòng — người dùng, vai trò, đơn vị: `core-table` | 🛑 Bố cục trang hay form nhiều cột → lưới bố cục và [`FormField.md`](./FormField.md). Dùng `<table>` để dàn trang là lỗi ngữ nghĩa: trình đọc màn hình đọc thành một bảng dữ liệu vô nghĩa |
| Bảng tĩnh đã có đủ dữ liệu, vài dòng đến vài chục dòng — dòng chi tiết của một đơn, bảng cấu hình, bảng đối chiếu: cấu kiện bảng trên `<table>` gốc. Bảng tick quyền là [`CheckMatrix.md`](./CheckMatrix.md) | 🛑 Lưới sửa trực tiếp trong ô, điều hướng ô bằng phím mũi tên (APG grid) → chưa có component nào: lưới sửa tại chỗ đã rút theo TK-D8, chờ thiết kế bên NXT |
| Bảng đứng trong [`Dialog.md`](./Dialog.md) hay một khối khác | 🛑 Vài cặp nhãn–giá trị của một bản ghi → entry point `descriptions` của NXT (pha 3, chưa có spec) |
| Chọn nhiều dòng để thao tác hàng loạt — `selection` | 🛑 Mỗi mục là một khối ít thuộc tính — hộp duyệt đơn, thông báo → danh sách thẻ. Một bảng một cột không có quan hệ hàng–cột nào để mô tả → `<ul>` |
| | 🛑 Dữ liệu phân cấp (cây đơn vị) → chưa có tree table; biểu đồ → chưa có (đã rút theo TK-D8); dòng thời gian sự kiện → [`Timeline.md`](./Timeline.md) |

**Ranh giới `Table` ↔ `DataTable` cũ hết.** Bản cũ giữ một biên cứng — bảng tĩnh không sắp xếp, không phân trang, không cột ghim; mọi thứ khó thuộc `DataTable`. NXT không chia như vậy: một entry point, sắp xếp và cột cố định là thuộc tính tuỳ chọn trên cùng một `<table>`. Biên mới nằm ở **`core-table` ↔ cấu kiện bảng**: `core-table` mang khung, trạng thái, tải thêm và cột khai bằng mảng — dùng khi có danh sách lấy từ máy chủ theo từng lô; cấu kiện bảng là phần dưới, dùng khi nơi dùng tự vẽ hàng và ô.

## Biến thể

Không có biến thể thị giác. Hai lớp trong cùng thư mục:

| Lớp | Là gì | Dùng khi |
| --- | --- | --- |
| **Cấu kiện bảng** (chép từ NXT) | `table[coreTable]`, `core-table-scroll`, `[coreSort]` cộng `th[coreSortHeader]`, `th[coreRowActions]` cộng `td[coreRowActions]`, lớp `CoreSelection`, và nhóm tuỳ biến cột `CoreColumnsState`, `core-table-columns`, `[coreTableColumnsFor]`. Nơi dùng tự vẽ `<thead>`, `<tbody>` bằng `@for` | Bảng tĩnh, ma trận, bảng cần nhóm hàng — mọi thứ `core-table` chưa phủ |
| **`core-table`** (CoreAndSkill) | Responsive Table của Fiori dựng trên cấu kiện: khung, chỗ cắm đầu khung, vùng cuộn, tiêu đề dính, cột khai bằng `columns`, dòng con khi hẹp, `state` một biến, hai slot rỗng và lỗi, lớp phủ bận, cột hành động luôn hiện, **nút tải thêm** ở đáy, vùng báo kết quả duy nhất | **Màn danh sách** ([`../Templates/ListScreen.md`](../Templates/ListScreen.md)) — tải thêm và sắp xếp phía máy chủ |

Cách dùng cấu kiện bảng:

| Việc | Cấu hình |
| --- | --- |
| Bảng cơ bản | `<table coreTable>` với `<caption>` hay `aria-label` |
| Sắp xếp | `[(coreSort)]` trên `<table>` cộng `<th coreSortHeader="khoá">`: tiêu đề cột là **nút mở menu cột** (Fiori `sap.m.Column` § `headerMenu`, `sap.m.table.columnmenu.Menu`), trong menu có hàng **"Sắp xếp theo"** ba lựa chọn "Không sắp xếp" · "Tăng dần" · "Giảm dần" (`sap/m/table/columnmenu/QuickSortItem.js` — `SegmentedButton` khoá `None`, `Ascending`, `Descending`) |
| Tiêu đề dính | `stickyHeader` trên `<table>`, đặt bảng trong `core-table-scroll` — Fiori `sap/m/ListBase.js` § `sticky` |
| Chọn hàng | Cột `.table__select` chứa `Checkbox` ẩn nhãn, `tr[aria-selected]`, và một `CoreSelection` — Fiori chế độ `MultiSelect` của `sap.m.ListBase` |
| Thao tác trên hàng | `<th scope="col" coreRowActions>` cộng `<td coreRowActions>` chứa nút — mục *Cột hành động* |
| Số căn phải | Lớp `.table__num` trên `th` và `td`: căn cuối, `tabular-nums` — số, tiền, ngày giờ (Fiori `sap/m/Column.js` § `hAlign`) |
| Đang tải | `loading` trên `<table>`: `aria-busy`, lớp phủ bận của mục *Trạng thái* |
| Nhóm hàng | Mỗi nhóm một `<tbody>`; hàng tiêu đề nhóm là một `<tr>` với **đúng một** `<th scope="rowgroup">` mang `colspan` — nơi dùng tự vẽ (Fiori `sap.m.GroupHeaderListItem`) |
| Tuỳ biến cột | `CoreColumnsState` cộng nút `[coreTableColumnsFor]` ở cuối nhóm công cụ của hàng công cụ trong `[tableTop]` ([`../Templates/ListScreen.md`](../Templates/ListScreen.md) §2) |

Hai loại bảng của Fiori, hai chỗ dùng: **`core-table`** là Responsive Table (`sap.m.Table`) — không cột ghim, không cuộn ngang, cột phụ dồn xuống dòng con. **Cấu kiện bảng** dùng cho bảng kiểu Grid Table (`sap.ui.table.Table`) khi quan hệ hàng–cột phải giữ nguyên ở mọi bề rộng — ma trận phân quyền: ô một dòng, cột đầu **ghim** khi cuộn ngang (lớp `.table__sticky`). Dải tô sáng đầu hàng (`tr[data-highlight]`) và hàng đang mở (`tr[aria-current]`) không màn Core nào dùng — hàng không mở ngăn kéo (spec `Drawer` rút 2026-11-12 — Fiori không có ngăn kéo); hai lớp còn ở tệp sinh của cấu kiện (NXT có), không màn nào đặt.

## Kích thước

**Không có cỡ để chọn.** Một mật độ — Horizon **Compact** ([ADR-0140](../../adr/0140-fiori-horizon-nguyen-ban-quyet-ca-thi-giac-token-sinh-tu-tham-so-horizon-phong-72-icon-sap-tang-2-so-fiori-thanh-cong-chinh.md) quyết định 24): hàng dữ liệu sàn bằng cao hàng Compact cộng vạch ngăn (đo trên Demo Kit 1.154: hàng 32, vạch 1 — `sapMLIBShowSeparator`); ô đệm `.25rem .5rem`, ô đầu đệm trái `1rem` (`sap/m/themes/base/Table.less` § `.sapMListTblCell`); tiêu đề cột đệm dọc `.5rem` ở Compact (§ `.sapUiSizeCompact .sapMColumnHeader`).

| Khoản | Token | Đích ánh xạ Horizon (bảng ánh xạ vai, ADR-0140 quyết định 23) |
| --- | --- | --- |
| Chiều cao hàng dữ liệu — **sàn**, hàng giãn theo ô cao nhất | `--core-table-row-height` | Số đo Compact của bản chụp chuẩn Fiori, `sap.m.ColumnListItem` |
| Chiều cao hàng tiêu đề — **sàn**, tiêu đề xuống dòng thì giãn | `--core-table-header-height` | Số đo Compact, `sapMListTblHeader` |
| Cột chọn | Rộng bằng đệm `--core-space-inset-md` cộng icon `--core-size-icon-lg` (biến nội bộ `--_select-size`) | Số đo Compact, `sapMListTblSelCol` |

Bảng rộng 100% vùng chứa, bố cục cột **cố định** (`table-layout: fixed` — `sap/m/themes/base/Table.less` § `.sapMListTbl`): cột khai `width` giữ đúng bề rộng đó, cột không khai chia đều phần còn lại. Bảng **không cuộn ngang**: khi hẹp, cột phụ dồn xuống dòng con (mục *Responsive*).

## Cột — xuống dòng, định danh, nhãn trạng thái

Theo Fiori `sap.m.Text`: thuộc tính `wrapping` mặc định `true`, `wrappingType` mặc định `Normal` (`sap/m/Text.js`); chữ ngắt ở khoảng trắng, đoạn liền dài hơn ô bẻ theo `word-wrap: break-word` (`sap/m/themes/base/Text.less` § `.sapMText`). Không cắt "…".

| Khoản | Quy định | Neo Fiori |
| --- | --- | --- |
| Ô dữ liệu | **Mọi** ô chữ xuống dòng — kể cả cột định danh và cột ngắn. Hàng giãn theo ô cao nhất | `sap/m/Text.js` § `wrapping` |
| Căn dọc | Mọi ô thân bảng — kể cả ô chọn và ô thao tác — căn **giữa** | `sap/m/themes/base/Table.less` § `.sapMListTblCell` (`vertical-align: middle`) |
| Tiêu đề cột | Nền `--core-table-header-bg` (trắng), chữ **đậm vừa**; vạch đáy `--core-table-row-border`; tiêu đề dài **xuống dòng**, không cắt | `sap/m/themes/base/Table.less` § `.sapMTableTH`; `sap_horizon/Text.less` § `.sapMColumnHeader .sapMText` |
| Ô định danh — cột đầu | Theo `sap.m.ObjectIdentifier`: dòng 1 là **tiêu đề đậm** (liên kết mở chi tiết khi màn có trang chi tiết — `titleActive`); dòng 2, khi màn khai, là **mã chữ thường**, màu `--core-color-text-subtle`, cùng cỡ chữ, **không** phông đơn cách | `sap/m/themes/base/ObjectIdentifier.less` § `.sapMListTbl .sapMObjectIdentifierTitle .sapMText`; lớp `sapMObjectIdentifierTextBellow` |
| Liên kết trong ô (`a` trong `tbody`, không phải `a[coreButton]`) | Chữ `--core-table-link-text`, **đậm vừa**, **không gạch chân**; gạch chân khi rê chuột hoặc focus bàn phím (hover không đổi màu — `--core-color-text-link-hover` trùng `text-link`). Chuỗi `.core-table tbody :is(td, th) a:not(.core-button)` ở `table/src/table.scss` (đọc mã 2026-11-16). `core-data-grid` có bộ style riêng, không thuộc hàng này | — |
| Nhãn trạng thái | [`Tag.md`](./Tag.md) — kiểu `ObjectStatus`: chữ màu kèm icon, không viên thuốc | `sap/m/ObjectStatus.js` § `state`, § `icon` |
| Số, tiền, ngày giờ | `align: 'end'`, chữ số đều bề rộng | `sap/m/Column.js` § `hAlign` |
| Bề rộng cột | `width` tuỳ chọn trên cột; cột không khai chia đều phần còn lại. Màn không đặt trần bề rộng riêng | `sap/m/Column.js` § `width`; `Table.less` § `.sapMListTbl` |

**Vì sao xuống dòng mọi ô thay vì chỉ cột chữ tự do:** Responsive Table của Fiori không có ô một dòng — bề rộng cột cố định, nội dung xuống dòng, và khi bảng hẹp thì cột phụ dồn xuống dòng con thay vì cuộn ngang. Giữ một số cột một dòng là giữ lý do cuộn ngang mà Fiori đã bỏ. Cái giá: hàng cao thấp không đều; đổi lại người dùng đọc trọn mọi giá trị mà không cuộn.

Không có điểm ngắt riêng cho chuỗi liền: `app-break-text` và `<wbr>` **bỏ** — phần thêm ngoài Fiori; Responsive Table tự xuống dòng bằng `word-wrap: break-word` của `sap.m.Text` (*Cần chốt* 14, phiên chính chốt theo uỷ quyền 11/11).

## Khung — khối danh sách liền một viền — định nghĩa gốc

Chốt 2026-10-08 (người dùng), viết lại theo Fiori 2026-11-11: dải đầu khung (`[tableTop]`), bảng và **nút tải thêm** là **một khối**. Fiori không định nghĩa máy đọc được đường viền ngoài của khối danh sách trong List Report, nên viền và bo theo NXT (ADR-0141 quyết định 39: chỗ Fiori không định nghĩa thì NXT đứng, không phải ngoại lệ).

```text
┌ khung — viền, bo, nền bề mặt ──────────────────────────────────────┐
│ chỗ cắm đầu khung — [tableTop]: hàng chế độ xem · hàng công cụ · chip │
├─ vạch ngăn ────────────────────────────────────────────────────────┤
│ vùng cuộn — core-table-scroll: tiêu đề cột dính đỉnh + thân bảng     │
│             (hàng, dòng con khi hẹp, cột hành động)                  │
│             nút tải thêm "Tải thêm  [ 20 / 57 ]" — dòng cuối của thân  │
└────────────────────────────────────────────────────────────────────┘
```

| Khoản | Quy định |
| --- | --- |
| Đường viền ngoài | Một viền `--core-border-width-default` màu `--core-color-border-default`, bo `--core-radius-container`, nền `--core-table-bg`, bao mọi dải. Lớp nổi mở từ trong khung — `Menu` của dòng, popup `Combobox` — dựng ở lớp phủ nên không bị cắt |
| Vạch ngăn | `--core-table-row-border` giữa hai dải liền nhau. Dải nào vắng thì vạch của nó vắng theo |
| Chỗ cắm đầu khung | Slot `[tableTop]` — hàng chế độ xem ([`ViewManager.md`](./ViewManager.md)), hàng công cụ (Fiori `sap.m.OverflowToolbar` làm `headerToolbar` của bảng: [`Search.md`](./Search.md), [`Filter.md`](./Filter.md), nút của màn), hàng chip — theo [`../Templates/ListScreen.md`](../Templates/ListScreen.md) §2. Slot trống thì không vẽ dải lẫn vạch |
| Nút tải thêm | **Dòng cuối của thân bảng**, trong vùng cuộn, căn giữa, vạch trên `--core-table-row-border` (`sap/m/themes/base/ListBase.less` § `.sapMGrowingListTrigger`). Chữ **"Tải thêm"** — Fiori cho ứng dụng đặt chữ riêng qua `growingTriggerText` (`sap/m/ListBase.js`); chữ mặc định `LOAD_MORE_DATA` bản tiếng Việt là "Thêm", dễ nhầm với nút tạo "Thêm …" của hàng công cụ (phiên chính chốt theo uỷ quyền 11/11). Dòng phụ `[ n / N ]` — số đã tải trên tổng sau lọc, định dạng số theo ngôn ngữ (`sap/m/GrowingEnablement.js` § `_getListItemInfo`). Hiện khi số đã tải **nhỏ hơn** tổng; đủ thì nút biến mất. Đang tải lô kế: chữ và dòng phụ ẩn (`visibility: hidden`), ba chấm bận trong nút (§ `.sapMGrowingListBusyIndicatorVisible`). Không tải tự động khi cuộn tới đáy (`growingScrollToLoad` mặc định `false`) |
| Ngưỡng tải thêm | Số dòng mỗi lô, **cố định 20** (`sap/m/ListBase.js` § `growingThreshold : {type : "int", group : "Misc", defaultValue : 20}`). Người dùng **không** chọn số dòng mỗi lô; `pageSize` trong tài liệu chế độ xem đã lưu bị **bỏ qua** — đọc tài liệu cũ thì không dùng, lưu mới thì không ghi; hợp đồng BE không đổi (ADR-0141 quyết định 40; phiên chính chốt theo uỷ quyền 11/11). 🚧 **Chỉ đúng với `core-table` sắp gỡ:** chế độ xem đã lưu nay **mang** `pageSize` ([`ViewManager.md`](./ViewManager.md)) |
| Chiều cao | Khung **lấp chiều cao vùng chứa** do trang cấp bằng chuỗi flex ở [`../Templates/ListScreen.md`](../Templates/ListScreen.md) §4: màn truyền `fill`, vùng cuộn ăn phần còn lại sau các dải, không thấp hơn `--core-table-scroll-min-height`. Lớp bọc của lớp phủ bận (`.table__vung`) giữ cỡ tối thiểu `auto`, **không** `0`: sàn đó phải đi qua lớp bọc lên khung rồi lên trang — đặt `0` thì lớp bọc co dưới sàn, khung (`overflow: clip`) cắt mất vùng cuộn và `main` không còn gì để cuộn khi màn thấp ([`../Templates/ListScreen.md`](../Templates/ListScreen.md) §4: `main` là đường lui duy nhất) |
| Vùng cuộn | Vùng cuộn **duy nhất** của khung — **chỉ cuộn dọc**; hàng tiêu đề dính đỉnh (Fiori `sticky: ColumnHeaders`). Tên truy cập và khả năng nhận focus: mục *Accessibility* |

**Tải thêm gọi BE thế nào — hợp đồng không đổi.** Lô thứ `k` là `page = k`, `pageSize = ngưỡng` trên đúng tham số đang có ([`../../contracts/README.md`](../../contracts/README.md) §8); dòng của lô mới **nối sau** dòng đã có. Đổi sắp xếp, tìm, lọc hay chế độ xem thì **về lô đầu**. Tải lại sau một thao tác ghi (khoá, sửa, xoá một dòng) cũng **về lô đầu** — không giữ số dòng đã tải, nên không chạm trần 200 của `pageSize` ở API (*Cần chốt* 15, phiên chính chốt theo uỷ quyền 11/11).

**Vì sao khung thuộc `core-table` chứ không thuộc màn:** màn tự vẽ viền quanh các dải thì mỗi màn vẽ một kiểu — đúng lỗi "một khung bảng định nghĩa hai lần" mà [`../COMPONENTS.md`](../COMPONENTS.md) §1 cấm.

## Cột hành động — hợp đồng dùng chung — định nghĩa gốc

Chốt 2026-10-08 (người dùng), viết lại theo Fiori 2026-11-11: thao tác trên một dòng **luôn hiện**, tối đa hai nút, phần còn lại vào **nút tràn** — Fiori `sap/m/ListBase.js` § `itemActionCount` (*"If the number of item actions exceeds the itemActionCount property value, an overflow button will appear"*), nút là `sap.m.ListItemAction` kiểu `Transparent` (`sap/m/ListItemAction.js`). **Lớp bảng lo vị trí; màn lo nút nào**, đưa vào qua `rowActionsTemplate`. Màn không khai cột hành động như một cột thường trong `columns`.

| Khoản | Quy định |
| --- | --- |
| Có mặt khi | `rowActionsTemplate` khác `null`. Người xem không có quyền nào cho bất kỳ hành động dòng nào → màn truyền `null`, cột không vẽ, kể cả `th` |
| Vị trí | Cột **cuối**, luôn hiện ở mọi khổ, mọi thiết bị; không nổi đè lên dữ liệu, không ẩn bằng `opacity`. Bảng không cuộn ngang nên cột luôn trong tầm nhìn |
| Tiêu đề cột | `th scope="col"` mang `rowActionsLabel`, **ẩn thị giác** |
| Khuôn nút trong ô | [`Button.md`](./Button.md) chỉ-icon, kiểu `Transparent` (vai `ghost`). Nhiều nhất **hai** nút nhìn thấy; nhiều hơn thì nút thứ hai là **nút tràn** — icon `overflow` của SAP-icons ([`../Icons.md`](../Icons.md)) mở [`Menu.md`](./Menu.md) gồm phần còn lại. Mỗi nút mang `aria-label` nêu **hành động và bản ghi** ("Sửa người dùng nva") |
| Lối vào chi tiết | **Không** là nút trong cột này — là liên kết ở ô định danh (`ObjectIdentifier` `titleActive`). Không có nút "xem" |
| Bề rộng cột | Theo **số nút nhìn thấy**, màn khai bằng `rowActionCount` — `1` hoặc `2`, mặc định `2` (Fiori `ListBase.itemActionCount`); bố cục cột cố định nên cột không co theo nội dung. Bề rộng = hai lề của dải nút `--core-space-gap-sm` + mỗi nút `--core-size-control-lg` + khe giữa hai nút `--core-space-gap-xs` — đích Fiori Compact `sap/m/themes/base/Table.less` § `.sapUiSizeCompact .sapMTable1ActionsCol` (2.5rem), `.sapMTable2ActionsCol` (4.625rem). Ô không đệm ngang; nút rộng tối thiểu `--core-size-control-lg`, cao tối thiểu `--core-size-control-md`, không co. Màn mà mỗi dòng chỉ một nút (nút tràn ⋯) truyền `1` |
| Dưới `$bp-xs` | Như mọi khổ — tối đa hai nút; cột không gom thêm |

**Vì sao luôn hiện thay vì hiện khi rê chuột:** Fiori đặt thao tác dòng là nút luôn thấy, đếm bằng `itemActionCount`, phần dư vào nút tràn. Luật hiện/ẩn theo rê chuột của bản NXT — và mọi ngoại lệ đi kèm (focus trong dòng, lớp nổi đang mở, `Esc`, thiết bị cảm ứng, đường thứ hai) — hết. Cái giá: một cột nút lặp trên mọi dòng; giới hạn hai nút giữ nó hẹp.

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | Nền hàng `--core-table-bg`; tiêu đề cột theo mục *Cột*; vạch ngăn hàng `--core-table-row-border` một lớp. Ô xuống dòng, căn giữa dọc. Ô không có giá trị ghi "—" — một ký hiệu duy nhất; "—" mang nghĩa riêng thì thêm chữ ẩn cho trình đọc màn hình | Có |
| `hover` | Hàng **không** đổi nền: Fiori chỉ đổi nền hàng tương tác được (`sapMLIBHoverable` — loại `Active`, `Navigation`), còn hàng danh sách Core là loại không tương tác — lối vào chi tiết là liên kết trong ô (`sap/m/themes/base/ListItemBase.less` § `.sapMLIBHoverable`). Nút, liên kết trong ô có hover riêng — đổi **tức thì**, không transition (ADR-0140, *Theo Fiori* — hover đổi tức thì) | Có |
| `focus-visible` | Vòng focus Horizon: viền liền `--core-focus-ring-width` màu `--core-focus-ring-color`, **vẽ bên trong** phần tử (đo Demo Kit: `outline-offset` âm cho hàng; nút vẽ bằng lớp giả `::before` lùi 1px) — nút sắp xếp, control trong ô, vùng cuộn, nút tải thêm. Phần tử focus không bị tiêu đề dính che: `scroll-margin-block-start` bằng chiều cao tiêu đề (WCAG 2.4.11) | Có |
| `active` | **Không áp dụng cho hàng** — hàng không phải nút. Nút trong ô theo [`Button.md`](./Button.md) | — |
| `disabled` | **Không áp dụng cho bảng** — bảng không phải control | — |
| `loading` | `<table>` mang `aria-busy="true"` ngay khi tải bắt đầu. **Lớp phủ bận** phủ thân bảng — component dùng chung [`BusyIndicator.md`](./BusyIndicator.md) (`core-busy-indicator`): nền mờ, **ba chấm** chuyển động ở giữa (`sap/ui/core/themes/base/BusyIndicator.less` § `.sapUiLocalBusyIndicatorAnimation`), chặn thao tác với hàng — chỉ hiện khi tải kéo dài quá **1000 ms** (`sap/ui/core/Control.js` § `"busyIndicatorDelay" : {type: "int", defaultValue: 1000}`; `sap/m/ListBase.js` § `enableBusyIndicator`). Áp cho lần đầu và mọi lần tải lại (sắp xếp, tìm, lọc, đổi chế độ xem): hàng cũ **giữ nguyên** dưới lớp phủ; lần đầu thân bảng trống dưới lớp phủ. Tải **lô kế** không phủ bảng — chỉ nút tải thêm bận (mục *Khung*). **Không** khung giữ chỗ trong bảng: khung giữ chỗ chỉ dùng ở [`Card.md`](./Card.md) ([`Skeleton.md`](./Skeleton.md)) | Có |
| `error` | `state = 'error'`: thân bảng là slot `errorTemplate`, các dòng của lần tải trước **biến mất**; tiêu đề cột **giữ nguyên**. Lỗi tải **lô kế**: dòng đã tải giữ nguyên, nút tải thêm hiện lại để thử lại, lỗi báo bằng [`Dialog.md`](./Dialog.md) dạng hộp thông điệp (Fiori `sap.m.MessageBox.error`) — [`Toast.md`](./Toast.md) không mang lỗi | Có |
| `empty` | `state = 'empty'` hay `'empty-filtered'`: thân bảng là slot `emptyTemplate` nhận ca rỗng; tiêu đề cột giữ nguyên; không nút tải thêm (Fiori `sap/m/ListBase.js` § `showNoData`) | Có |

| Trạng thái riêng | Xử lý |
| --- | --- |
| Hàng đang chọn | `aria-selected="true"`, nền `--core-table-row-bg-selected`, **vạch đáy** `--core-color-border-selected` một lớp — hàng chọn cuối bảng hai lớp (`sap_horizon/ColumnListItem.less` § `.sapMLIBSelected`). Dòng con của hàng chọn mang vạch đáy thay hàng. Trạng thái chọn thực tế đọc được qua ô đánh dấu trong hàng |
| Cột đang sắp xếp | Icon chiều sắp xếp cạnh chữ tiêu đề (`--core-table-sort-icon-active`), `aria-sort` trên `th`; trong menu cột, lựa chọn đang áp được chọn sẵn. Cột sắp xếp được nhưng chưa dùng: không icon, `aria-sort="none"` |

**Hai ca `empty` trộn làm một là lỗi hay gặp nhất ở màn danh sách.** Người dùng vừa gõ một bộ lọc mà thấy màn hình mời "Thêm bản ghi đầu tiên" sẽ tưởng dữ liệu đã mất.

**Vì sao lớp phủ bận thay vì làm mờ hàng hay khung giữ chỗ:** Fiori dùng một chỉ báo bận cho danh sách, trễ một giây — tải nhanh thì người dùng không thấy gì nhấp nháy, tải chậm thì thấy rõ bảng đang bận và không bấm nhầm hàng cũ. Khung giữ chỗ của Fiori chỉ có ở thẻ (`sap/f/cards/loading/ListPlaceholder.js`).

Nội dung ô đổi sau khi lọc thì **đổi ngay, không transition** — [`../DESIGN.md`](../DESIGN.md) §7.

## Token dùng

Tầng component — [`../DESIGN.md`](../DESIGN.md) §12.5 `table`, không chép giá trị.

| Nhóm | Token |
| --- | --- |
| Nền | `--core-table-bg` |
| Tiêu đề cột | `--core-table-header-bg`, `--core-table-header-text` |
| Vạch hàng | `--core-table-row-border` |
| Hàng chọn | `--core-table-row-bg-selected` |
| Cột ghim của cấu kiện (Grid Table) | `--core-table-sticky-divider` |
| Kích thước | `--core-table-row-height`, `--core-table-header-height`, `--core-table-scroll-min-height` |
| Sắp xếp | `--core-table-sort-icon`, `--core-table-sort-icon-active` |
| Liên kết trong ô | `--core-table-link-text` (`--core-color-text-link`), `--core-table-link-text-hover` (`--core-color-text-link-hover`) |

Nút tải thêm, dòng con, ô định danh là phần của mã riêng `core-table` (thư mục `data-table`, đã gỡ 2026-11-16).

Token **không còn ở `core-table`**: `--core-table-loading-opacity`, `--core-table-col-max-md`, `--core-table-col-max-lg` — mã đã gỡ (đọc 2026-11-12: `grep -rn` ba tên trên `src/FE/src` không in dòng nào), [`../DESIGN.md`](../DESIGN.md) §12.5 không còn hàng. Token mà CSS sinh của **cấu kiện bảng** còn đọc, mặc định bí danh NXT tại chỗ đọc, không có hàng ở §12.5: `--core-table-row-bg-hover`, `--core-table-row-bg-current`, `--core-table-row-current-indicator`, `--core-table-row-highlight-*`, `--core-table-row-indicator-width`, `--core-table-placeholder-bg` — phục vụ `tr[data-highlight]`, `tr[aria-current]`, `tbody[coreTablePlaceholder]` của cấu kiện, không màn danh sách nào dùng.

## Responsive

Theo Responsive Table: cột phụ **dồn xuống dòng con** (pop-in) khi bảng hẹp, thay vì ẩn cột hay cuộn ngang — Fiori `sap/m/Column.js` § `demandPopin`, § `minScreenWidth`; dòng con trình bày dạng khối — nhãn cột ở trên, giá trị ở dưới (`sap/m/Column.js` § `popinDisplay`, mặc định `Block`; `sap/m/Table.js` § `popinLayout`, mặc định `Block`). Ngưỡng đo trên **bề rộng của bảng**, không trên bề rộng cửa sổ (`sap/m/Table.js` § `contextualWidth`) — bảng nằm cạnh dải điều hướng nên bề rộng cửa sổ nói sai.

| Điều kiện | Hành vi |
| --- | --- |
| Bảng rộng hơn ngưỡng của mọi cột | Mọi cột ở hàng chính |
| Bảng hẹp hơn `$bp-<bậc>` của một cột khai `popinBelow` | Cột đó rời hàng chính, hiện trong **dòng con** ngay dưới hàng — `<tr>` một ô trải mọi cột, mỗi cột dồn xuống là một cặp nhãn cột / giá trị. Tiêu đề cột đó rời hàng tiêu đề |
| Cột không khai `popinBelow` | Không bao giờ dồn: cột định danh, cột hành động, cột chọn |
| Rất hẹp, mọi cột phụ đã dồn | Hàng chính chỉ còn cột định danh, nhãn trạng thái nếu màn giữ, cột hành động |

Màn khai `popinBelow` cho từng cột ở bảng cột của spec màn; thứ tự dồn là thứ tự bậc — cột kém quan trọng dồn trước.

## Accessibility

APG pattern *Table* (ví dụ bảng sắp xếp được): [APG Table](https://www.w3.org/WAI/ARIA/apg/patterns/table/). Panel tuỳ biến cột theo [APG Checkbox](https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/) và [APG Dialog (Modal)](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).

| Khoản | Yêu cầu |
| --- | --- |
| Thẻ | `<table>` thật với `<thead>`, `<tbody>`, `<th>`. Ngữ nghĩa bảng gốc, **không gắn `role`**. 🛑 Không dựng bảng bằng `<div role="table">` hay `role="grid"` khi dữ liệu là bảng thật — bảng này không phải grid, nên không có điều hướng ô bằng mũi tên |
| Tên truy cập của bảng | `<table>` **phải có** tên: cấu kiện bảng — `<caption>` hay `aria-label`, nơi dùng chọn; ma trận phân quyền giữ `<caption>` ẩn thị giác. `core-table` đặt `aria-label` **thẳng trên `<table>`** lấy từ `caption`. Không dùng `display: none` để ẩn tên — thứ bị `display: none` biến mất khỏi cả cây accessibility |
| Vùng cuộn | `core-table-scroll` mang `role="region"`, `aria-label` (input `label` **bắt buộc**), `tabindex="0"`. Thiếu `tabindex="0"`, người dùng bàn phím **không cuộn được** — họ không đưa con trỏ vào một vùng không nhận focus. `tabindex` đặt **luôn**, không đo lúc chạy: một điểm dừng Tab thừa rẻ hơn một phép đo bố cục chạy lại ở mỗi lần đổi cỡ cửa sổ |
| Tiêu đề cột | `<th scope="col">` cho mọi cột. Cột định danh dùng `<th scope="row">` — để trình đọc màn hình đọc "Nguyễn Văn A, Trạng thái, Hoạt động" thay vì "Hoạt động" |
| Sắp xếp | Tiêu đề cột sắp xếp được là `<button>` **bên trong** `th`, tên nút là tên cột, `aria-haspopup="dialog"`, `aria-expanded`; bấm mở menu cột (lớp nổi theo [`Popover.md`](./Popover.md)), focus vào hàng "Sắp xếp theo". Ba lựa chọn là nhóm nút một lựa chọn ([`Segmented.md`](./Segmented.md)); chọn xong menu đóng, focus về tiêu đề. `aria-sort` = `ascending` / `descending` / `none` trên `th`. Cột không sắp xếp được: tiêu đề là chữ, không nút |
| Chọn dòng | Ô đánh dấu là [`Checkbox.md`](./Checkbox.md) với nhãn **nêu bản ghi nào**: "Chọn {{ten}}", không phải "Chọn". Không khoá ô đánh dấu của hàng không thao tác được |
| Chọn tất cả | Ô ở `th` mang `indeterminate` khi chỉ chọn một phần. **Phạm vi là các dòng đã tải** — nhãn nói rõ điều đó, vì người dùng luôn hiểu nhầm thành toàn bộ kết quả; chọn toàn bộ kết quả sau lọc cần hợp đồng phía máy chủ, không có ở v1 |
| Tô sáng | Gợi ý thị giác, **không mang nghĩa một mình** (WCAG 1.4.1): hàng luôn có chữ nói vấn đề — "Sắp hết hạn", "Lỗi: thiếu mã" |
| Dòng con | `<tr>` của dòng con nằm ngay sau hàng của nó; mỗi giá trị trong dòng con đi kèm **nhãn cột hiển thị** — trình đọc màn hình đọc "Email: …" thay vì một giá trị trôi. Cột đã dồn xuống thì rời hàng tiêu đề |
| Đang tải | `aria-busy="true"` trên `<table>` đặt ngay khi tải bắt đầu, không đợi lớp phủ hiện (lớp phủ hiện sau 1000 ms); lớp phủ `aria-hidden="true"`. Kết quả báo qua vùng báo kết quả duy nhất. Nút tải thêm đang bận mang `aria-busy="true"` và giữ focus |
| Cột hành động | `th` mang tên cột ẩn thị giác. Nút luôn hiện, luôn trong thứ tự Tab. Mỗi nút có `aria-label` nêu hành động **và** bản ghi. Nút tràn mang `aria-haspopup="menu"` và `aria-expanded` |
| Nút tải thêm | `<button>` thật, dòng cuối của thân bảng; tên truy cập là câu đầy đủ "Tải thêm hàng. Hiện {0} của {1} hàng khả dụng." (`LOAD_MORE_ROWS_ACC_WITH_COUNT` của bản tiếng Việt OpenUI5) — chữ "Thêm" một mình không đủ nghĩa. Bấm xong, focus ở lại nút nếu còn lô; hết lô thì focus sang hàng đầu tiên vừa tải |
| Panel cột | Danh sách `ul` có tên "Cột của bảng"; mỗi mục một `Checkbox` mang tên cột. Nút "Lên" / "Xuống" có tên đầy đủ ("Đưa cột Phòng ban lên") và `aria-disabled` khi không dời được. Dời cột không dùng kéo thả (WCAG 2.5.7 không đòi đường thay thế). Cột khoá: ô đã chọn, bị khoá, kèm chữ "Luôn hiện" |
| Tooltip | Không đặt trên cả hàng; cột chỉ có icon không có tiêu đề hiển thị thì có **tên ẩn** |
| Chữ | Mọi chuỗi mặc định — tên cột hành động, nhãn ô chọn, panel cột, câu báo kết quả — đến từ khoá dịch; bảng khoá bên dưới |

### Bản đồ phím

Bảng không phải grid; không bắt phím mũi tên ở dải hay ở thân.

| Phím | Hành vi |
| --- | --- |
| `Tab` / `Shift+Tab` | Đi qua nút sắp xếp và control trong ô theo thứ tự DOM; vùng cuộn là một điểm dừng riêng |
| `Enter` / `Space` trên tiêu đề cột sắp xếp được | Mở menu cột; `←` `→` chọn "Không sắp xếp" · "Tăng dần" · "Giảm dần", `Enter` áp và đóng; `Esc` đóng, không đổi |
| `Enter` / `Space` trên nút tải thêm | Tải lô kế; số `[ n / N ]` và vùng báo kết quả cập nhật khi lô về |
| `Enter` / `Space` trên nút "Cài đặt bảng" | Mở hộp tuỳ biến cột, focus vào ô tìm cột |
| `Space` trên ô một cột (panel) | Hiện / ẩn cột trong bản nháp |
| `Alt+↑` / `Alt+↓` trên ô một cột | Dời cột lên / xuống một vị trí; focus ở lại cột đó; vị trí mới đọc qua `role="status"` |
| Gõ trong ô tìm cột | Lọc danh sách cột ngay, không phân biệt dấu; `Esc` xoá |
| `Enter` trên "Áp dụng" · `Esc` / "Huỷ" | Áp dụng thứ tự và cột hiện, đóng, focus về nút "Cài đặt bảng" · đóng và bỏ bản nháp |

### Vùng báo kết quả — định nghĩa gốc

Chốt 2026-10-08 (người dùng): `core-table` giữ việc đọc to kết quả của danh sách cho trình đọc màn hình, **kể cả khi không có kết quả**. Đây là vùng **duy nhất** báo kết quả của một màn danh sách: nút tải thêm, [`Filter.md`](./Filter.md), dải đầu khung `[tableTop]` của màn, [`EmptyState.md`](./EmptyState.md) và màn đều **không** đặt vùng `aria-live` nào cho kết quả — hai vùng cùng báo một kết quả là trình đọc màn hình đọc hai lần. Trình báo của `LiveAnnouncer` ở `Combobox` đọc thao tác chọn, không đọc kết quả danh sách, nên không thuộc luật này.

| Khoản | Quy định |
| --- | --- |
| Phần tử | Một phần tử ẩn thị giác (`sr-only`) mang `role="status"` — ngầm định `aria-live="polite"` và `aria-atomic="true"`, nên mỗi lần đổi là đọc trọn câu. Nằm trong khung và **luôn có mặt** từ lần vẽ đầu: không nằm trong nhánh nào phụ thuộc `state` hay `totalRecords`. Vùng sinh ra cùng lúc với câu của nó thì trình đọc màn hình thường bỏ qua — vì vậy chuỗi "x–y trên tổng z" của `Pagination`, vốn biến mất khi tổng bằng 0, không gánh được vai này |
| Khi nào đổi câu | Khi một lần tải kết thúc — `state` rời `'loading'` hay lô kế đã về. Mọi đường dẫn tới một lần tải đều đi qua đây: tải thêm, sắp xếp, tìm, áp hoặc xoá bộ lọc, gỡ chip, đổi chế độ xem. Trong lúc đang tải giữ nguyên câu cũ, không đọc "đang tải" — `aria-busy` đã báo |
| `'idle'` | Câu "có kết quả"; `tu` là `1`, `den` là số dòng đã tải, `tong` là `totalRecords` |
| `'empty'`, `'empty-filtered'` | Câu "không có kết quả". Khối `EmptyState` trong `emptyTemplate` vẫn hiện và không tự báo |
| `'error'` | Câu lỗi tải chung (chốt 2026-10-08, người dùng) — câu của lần tải trước đã không còn đúng nên bị thay. Đây là đường **duy nhất** đọc to lỗi tải: khối lỗi trong `errorTemplate` **không** mang `aria-live` hay `role="status"`/`"alert"`. Câu chung không nêu nguyên nhân; nguyên nhân và nút "Thử lại" nằm trong khối lỗi nhìn thấy được |

| Câu đọc lên | Câu | Khoá i18n |
| --- | --- | --- |
| Có kết quả | Đang hiện {{tu}} đến {{den}} trên tổng {{tong}} | `chung.bang.ketQua` |
| Không có kết quả | Không có kết quả | `chung.bang.khongCoKetQua` |
| Lỗi tải | Không tải được danh sách. | `chung.bang.khongTaiDuoc` |

Ba câu do người dùng duyệt 2026-10-08, khoá **đã có** trong `vi.json`. Câu đọc lên viết chữ, không dùng ký hiệu: dấu gạch giữa hai số được trình đọc màn hình đọc tuỳ cấu hình — có khi thành "gạch ngang", có khi bỏ qua — nên câu đọc lên viết chữ "đến". Ở cấu kiện bảng, nơi dùng đặt vùng này theo cùng luật.

### Slot nội dung trạng thái — định nghĩa gốc

`core-table` không import component tự dựng của nơi dùng để vẽ khối trống hay khối lỗi; hai khối đó là slot `TemplateRef` do màn cấp. Màn quyết **hiện gì**; `core-table` quyết **khi nào** hiện và giữ tiêu đề cột quanh nó. Nút trong slot gọi thẳng hàm của màn nên `core-table` **không** có output riêng cho "Thử lại" — bản cũ có `retry` ở `Table` và không ở `DataTable`; bản mới theo cách của `DataTable`.

| Slot | Input | Hiện khi | Màn ghép gì |
| --- | --- | --- | --- |
| trống | `emptyTemplate` | `state` là `'empty'` hay `'empty-filtered'`; context mang ca rỗng | [`EmptyState.md`](./EmptyState.md): `'empty'` → biến thể `first-use`, mời tạo mới; `'empty-filtered'` → biến thể `no-results`, nút "Xoá bộ lọc", **không** mời tạo mới |
| lỗi | `errorTemplate` | `state` là `'error'` | [`EmptyState.md`](./EmptyState.md) biến thể `error` kèm nút "Thử lại" gọi việc tải lại của màn |

Không có slot "đang tải": đang tải là lớp phủ bận do bảng vẽ (mục *Trạng thái*). Slot `loadingTemplate` của `DataTable` bỏ — hàng 13.

## API dự kiến

Tên lớp của **cấu kiện bảng** là tên của tệp sinh — khuôn `Core*` của công cụ chép (ADR-0139 quyết định 8; luật đặt tên của mã riêng nhường tệp sinh): `CoreTable` (`table[coreTable]`), `CoreTableScroll` (`core-table-scroll`), `CoreSort` (`[coreSort]`), `CoreSortHeader` (`th[coreSortHeader]`), `CoreRowActions` (`th[coreRowActions], td[coreRowActions]`), `CoreTablePlaceholder` (`tbody[coreTablePlaceholder]`), `CoreTableColumns` (`core-table-columns`), `CoreTableColumnsTrigger` (`[coreTableColumnsFor]`); lớp thuần `CoreSelection<K>`, `CoreColumnsState`; kiểu `CoreSortState`, `CoreSortDirection`, `CoreSortLabels`, `CoreRowHighlight`, `CoreColumnDef`, `CoreColumnsValue` — xuất từ `src/FE/src/app/shared/components/table/public-api.ts`. **`core-table`** là mã riêng ở thư mục `data-table/`, lớp `CoreDataTable<T>` theo cùng khuôn `Core*` — xuất từ `src/FE/src/app/shared/components/data-table/table.component.ts`. Selector thuộc tính trên phần tử gốc của bảng — [ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 7. Lọc không dấu trong panel cột dùng `matchesQuery` của [`Search.md`](./Search.md).

### Cấu kiện bảng

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `table[coreTable]` › `stickyHeader` | `input` | `boolean` | `false` | Tiêu đề dính đầu khi cuộn trong container; phản ánh ra `data-sticky` |
| `table[coreTable]` › `loading` | `input` | `boolean` | `false` | `aria-busy`, `data-loading`: chặn thao tác với hàng; hàng giữ độ đậm. Lớp phủ bận sau 1000 ms do `core-table` vẽ, không do cấu kiện — mục *Trạng thái* |
| `core-table-scroll` › `label` | `input.required` | `string` | — | Tên vùng cuộn (`role="region"`, `aria-label`); host `tabindex="0"` |
| `core-table-scroll` › `fill` | `input` | `boolean` | `false` | Lấp đầy chiều cao còn lại của cha dạng cột; không thấp hơn `--core-table-scroll-min-height`. Chỉ cuộn dọc |
| `[coreSort]` › `coreSort` | `model` | `CoreSortState` = `{ active: string; direction: 'asc' \| 'desc' \| '' }` | `{ active: '', direction: '' }` | Hai chiều: `[(coreSort)]`. Nên khởi tạo bằng thứ tự mặc định có nghĩa để icon và `aria-sort` cho biết bảng đang theo thứ tự nào |
| `[coreSort]` › `disableClear` | `input` | `boolean` | `false` | `true`: menu cột không có lựa chọn "Không sắp xếp" — chỉ "Tăng dần", "Giảm dần" (Fiori `QuickSortItem` bỏ được nút `None`) |
| `[coreSort]` › `coreSortLabels` | `input` | `CoreSortLabels` = `{ title; none; asc; desc }` | chữ tiếng Việt trần của tệp sinh | Chữ của menu cột, **nơi dùng truyền chữ đã dịch** — `core-table` truyền từ khoá `chung.bang.sapXep.*`. |
| `[coreSort]` › `setSort(khoá, chiều)` | method | `(key: string, dir: 'asc' \| 'desc' \| '') => void` | — | Gọi từ menu cột; `''` là "Không sắp xếp" — thứ tự mặc định của máy chủ. Thay `toggle` (vòng ba trạng thái bằng bấm tiêu đề). `disableClear` = `true` thì menu không có "Không sắp xếp" |
| `th[coreSortHeader]` › `coreSortHeader` | `input.required` | `string` | — | Khoá cột. Phải nằm trong phần tử có `[coreSort]` |
| `th[coreRowActions]`, `td[coreRowActions]` › `reveal` | — | — | — | **Đã gỡ** theo Fiori — thao tác dòng luôn hiện (mục *Cột hành động*) |
| `th[coreRowActions]` › `label` | `input` | `string \| null` | `null` | Tên cột, ẩn; `null` thì khoá `chung.bang.thaoTac`. Chỉ trên `th`. **Mã sinh lệch:** kiểu `string`, mặc định chữ trần `'Thao tác'` (chuỗi `readonly label = input('Thao tác');` ở `src/FE/src/app/shared/components/table/src/table.ts`); `core-table` luôn truyền chữ đã dịch nên chỉ nơi dùng cấu kiện chịu |
| `tbody[coreTablePlaceholder]` › `columns`, `rows` | `input.required`, `input` | `number` | —, `5` | **Không dùng ở `core-table`** theo Fiori — danh sách không dùng khung giữ chỗ. Còn ở cấu kiện: ma trận phân quyền vẽ hàng chờ lần đầu bằng nó |

Kiểu trạng thái sắp xếp mang tên `CoreSortState` của tệp sinh. Thuộc tính hàng `tr[data-highlight]` (`'danger' \| 'warning' \| 'success' \| 'info'`) và `tr[aria-current="true"]` là thuộc tính của nơi dùng, không phải input.

**`CoreSelection<K>`** — lớp signal, không phụ thuộc DOM: `selected`, `count`, `has(key)`, `select(key, checked, { range, order })` (`Shift` áp trạng thái mới cho cả dải từ hàng vừa chọn tới hàng này), `setMany(keys, checked)`, `allSelected(keys)`, `someSelected(keys)`, `retain(keys)` (trả số khoá đã bỏ), `clear()`. Dùng với `Checkbox` — sự kiện `toggled` mang `shiftKey`.

**`CoreColumnsState`** — lớp signal, khởi tạo `new CoreColumnsState(defs)` với `CoreColumnDef` = `{ key: string; label: string; locked?: boolean; hidden?: boolean }` (`locked`: cột định danh, luôn hiện, luôn đứng đầu, không dời được; `hidden`: ẩn mặc định). `CoreColumnsValue` = `{ order: string[]; hidden: string[] }`. Đọc: `defs`, `defaults`, `value`, `visible`, `visibleKeys`, `isVisible(key)`, `modified`, `draft`, `draftColumns`. Ghi: `set(value)` (chuẩn hoá: bỏ khoá lạ, thêm cột thiếu, cột khoá luôn hiện và đứng đầu), `reset()`, `edit()`, `toggle(key, visible)`, `setAll(visible)`, `move(key, -1 \| 1)`, `resetDraft()`, `apply()`. `core-table-columns` (input `state`, `labels`) sửa **bản nháp**; `[coreTableColumnsFor]` (input `coreTableColumnsFor`, `coreTableColumnsLabels`; output `coreTableColumnsApplied`) mở hộp có "Huỷ" / "Áp dụng". Cấu kiện **không** tự vẽ cột theo `ColumnsState`: nơi dùng lặp `visible()` trong `thead` và `tbody`. Component không tự sắp xếp, lọc hay phân trang dữ liệu.

### `core-table`

Generic `CoreDataTable<T>`. Component **dumb** ([`../COMPONENTS.md`](../COMPONENTS.md) §5): nó **phát** yêu cầu tải lô kế và đổi sắp xếp; trang cha gọi API rồi truyền mọi dòng đã tải xuống. Sắp xếp, từ khoá tìm và bộ lọc sống trên URL, do tầng trạng thái danh sách của màn giữ; số lô đã tải chỉ sống trong store, không lên URL — [`../../quy-uoc/fe-architecture.md`](../../quy-uoc/fe-architecture.md) §2.8. `core-table` không đọc và không ghi URL.

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `rows` | `input` | `readonly T[]` | `[]` | **Mọi dòng đã tải**, nối theo từng lô — không phải chỉ lô cuối |
| `columns` | `input.required` | `readonly TableColumnDef<T>[]` | — | **Điểm mở rộng chính**: dự án hạ nguồn thêm hay đổi cột qua đây (seam `CORE_SCREEN_EXT`), không sửa tệp Core |
| `caption` | `input.required` | `string` | — | Tên truy cập của bảng và vùng cuộn, **đã dịch** — `aria-label` thẳng trên `<table>`; không hiện ra hình |
| `rowKey` | `input.required` | `string` | — | Tên trường khoá định danh hàng; dùng cho `@for … track`. Không có nó, mọi lần dữ liệu đổi là dựng lại toàn bộ DOM và mất focus |
| `state` | `input` | `'idle' \| 'loading' \| 'error' \| 'empty' \| 'empty-filtered'` | `'idle'` | **Một biến**, không phải bốn cờ — bốn cờ cho biểu diễn những tổ hợp vô nghĩa (`loading` và `error` cùng `true`), một biến kiểu liệt kê thì trình biên dịch bắt được ca thiếu |
| `totalRecords` | `input` | `number` | `0` | Tổng số bản ghi phía máy chủ **sau khi lọc** — số `N` của `[ n / N ]`. Bằng số dòng đã tải thì không vẽ nút tải thêm |
| `growingThreshold` | `input` | `number` | `20` | Ngưỡng tải thêm — số dòng mỗi lô (Fiori `growingThreshold`). Màn Core để mặc định 20; không đọc từ chế độ xem |
| `loadingMore` | `input` | `boolean` | `false` | Đang tải lô kế: nút tải thêm bận, bảng không phủ |
| `hasMore` | `input` | `boolean \| null` | `null` | Còn lô kế hay không. `null`: suy từ số dòng đã tải nhỏ hơn `totalRecords`. 🚧 Store danh sách đã bỏ `canLoadMore()` (ADR-0152 quyết định 4) — câu này chỉ còn tả `core-table` sắp gỡ. Trước đó: màn truyền `canLoadMore()` của store danh sách — store ẩn nút khi lô cuối thiếu dòng dù tổng lớn hơn ([`../../quy-uoc/fe-architecture.md`](../../quy-uoc/fe-architecture.md) §2.8 luật 9) |
| `page`, `pageSize`, `pageSizeOptions`, `paginationLabel`, `pageChange` | — | — | — | **Đã gỡ** theo Q1 — không còn phân trang số, không chọn số dòng |
| `sortBy` | `input` | `string \| null` | `null` | Đúng tên tham số trên dây ở [`../../contracts/README.md`](../../contracts/README.md) §8 |
| `sortDescending` | `input` | `boolean` | `false` | Như trên |
| `disableClear` | `input` | `boolean` | `false` | Menu cột không có "Không sắp xếp" — dòng `[coreSort]` › `disableClear` |
| `selection` | `input` | `CoreSelection<string> \| null` | `null` | `null`: không cột chọn. Khác `null`: vẽ cột chọn và ô "chọn tất cả" của **các dòng đã tải** |
| `rowLabel` | `input` | `((row: T) => string) \| null` | `null` | Chữ nêu bản ghi, đặt vào nhãn ô chọn. **Bắt buộc khác `null`** khi `selection` khác `null` |
| `emptyTemplate` | `input` | `TemplateRef<{ $implicit: 'empty' \| 'empty-filtered' }> \| null` | `null` | Màn danh sách luôn truyền — thiếu thì thân bảng trống trơn |
| `errorTemplate` | `input` | `TemplateRef<unknown> \| null` | `null` | Gồm cả nút "Thử lại". Màn danh sách luôn truyền |
| `rowActionsTemplate` | `input` | `TemplateRef<{ $implicit: T; compact: boolean }> \| null` | `null` | Nội dung ô cột hành động, một lần mỗi dòng. `null` = không có cột — mục *Cột hành động* |
| `rowActionsLabel` | `input` | `string \| null` | `null` | Tên cột hành động đã dịch; `null` thì khoá `chung.bang.thaoTac`. Bản cũ bắt buộc, thiếu thì ném lỗi |
| `rowActionCount` | `input` | `1 \| 2` | `2` | Số nút nhìn thấy trong ô hành động (Fiori `itemActionCount`) — định bề rộng cột, mục *Cột hành động* dòng *Bề rộng cột*. Màn khai đúng số nút mà template vẽ |
| `rowActionsReveal` | — | — | — | **Đã gỡ** — thao tác dòng luôn hiện |
| `fill` | `input` | `boolean` | `false` | Khung lấp chiều cao vùng chứa. Màn danh sách truyền `fill` và cấp chuỗi flex |
| `loadMore` | `output` | `void` | — | Người dùng bấm nút tải thêm. Trang cha gọi lô kế (`page = số lô đã tải + 1`, `pageSize = growingThreshold`) rồi nối dòng. Thay `pageChange` |
| `sortChange` | `output` | `{ sortBy: string \| null; sortDescending: boolean }` | — | Phát đúng tên trên dây; `sortBy` là `null` khi người dùng bỏ sắp xếp (hàng 5). Màn đổi `string` thành `string \| null` ở chỗ nhận |
| `[tableTop]` | slot | nội dung chiếu | — | Chỗ cắm đầu khung — dải đầu khung của màn danh sách ([`../Templates/ListScreen.md`](../Templates/ListScreen.md) §2); `Toolbar` đã rút |

`TableColumnDef<T>` — **một kiểu** thay `DataColumnDef` và `TableColumnDef` cũ:

| Trường | Kiểu | Ghi chú |
| --- | --- | --- |
| `key` | `string` | Bắt buộc. Khoá cột; cũng là khoá trong `sortBy` khi cột sắp xếp được |
| `header` | `string` | Bắt buộc. Chữ tiêu đề, **đã dịch** |
| `width` | `string` | Tuỳ chọn. Bề rộng cột; không khai thì cột chia đều phần còn lại (`table-layout: fixed`) |
| `wrap`, `maxWidth` | — | **Đã gỡ** khỏi kiểu theo Fiori — mọi ô chữ xuống dòng; bề rộng cột do `width` hay chia đều (mục *Cột*) |
| `align` | `'start' \| 'end'` | Tuỳ chọn. `'end'`: căn phải, chữ số đều bề rộng — số, tiền, ngày giờ; `th` của cột cũng căn phải |
| `sortable` | `boolean` | Tuỳ chọn. Có nút sắp xếp |
| `popinBelow` | `'sm' \| 'md' \| 'lg' \| 'xl'` | Tuỳ chọn. Bảng hẹp hơn `$bp-<bậc>` thì cột dồn xuống dòng con (Fiori `minScreenWidth` cộng `demandPopin`). Không khai thì cột không bao giờ dồn. Thay `sticky` — bảng không cuộn ngang |
| `cell` | `TemplateRef<{ $implicit: T }>` | **Đúng một trong `cell` / `value`** — thiếu cả hai hay có cả hai thì ném lỗi lúc dựng cột |
| `value` | `(row: T) => string` | Chuỗi **đã định dạng**, vẽ thành chữ; cột của seam `CORE_SCREEN_EXT` ([`../../quy-uoc/fe-architecture.md`](../../quy-uoc/fe-architecture.md) §2.7). Đọc signal thì ô tự cập nhật |
| `hideBelow`, `priority` | — | **Hết nghĩa.** Kiểu còn nhận hai trường, không làm gì, để cột của seam `CORE_SCREEN_EXT` không đỏ. `sticky` **đã gỡ** — bảng không cuộn ngang |

Chữ ký đầy đủ của kiểu cột nằm ở [`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §9 — mục đó sửa theo bảng này ở lượt dựng.

### `BreakTextComponent` — bỏ

**Bỏ ngày 2026-11-11** (phiên chính chốt theo uỷ quyền 11/11, *Cần chốt* 14): `app-break-text` và hàm `splitAtNaturalBreaks` là phần thêm ngoài Fiori. Ô của cột chữ là chữ trần, xuống dòng theo `sap.m.Text`. **Đã gỡ** (đọc mã 2026-11-12): `break-text.component.ts`, `natural-breaks.ts` không còn dưới `src/FE/src/app/`; ô mặc định vẽ chuỗi của `value` trực tiếp. Ca ghim nghiệp vụ (email null → "—") giữ.

### Điểm mở rộng

- **Cột:** mảng `columns` với `cell` và `value` — nơi dùng đưa ô vào qua `ng-template`, không qua chuỗi HTML.
- **Trạng thái:** `emptyTemplate`, `errorTemplate`.
- **Thao tác trên hàng:** `rowActionsTemplate`.
- **Đầu khung:** `[tableTop]`.
- **Chuỗi:** khoá dịch.
- **Hình thức:** token tầng component.
- **Cấu kiện bảng:** bảng native — mọi hình dạng không phải danh sách tải thêm nơi dùng tự vẽ.

### Checklist API — [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §6.1, luật F70

| # | Mục | Ở `Table` |
| --- | --- | --- |
| 1 | Bốn quy ước | Có: `input()`, `output()` dạng hàm; `input.required` cho `columns`, `caption`, `rowKey`; tên trung tính nghiệp vụ; truy vấn phần tử bằng hàm `viewChild()`, không decorator `ViewChild` |
| 2 | Điểm mở rộng | **Có** — mục *Điểm mở rộng*: `cell`, `emptyTemplate`, `errorTemplate`, `rowActionsTemplate`, `[tableTop]` |
| 3 | `ControlValueAccessor` | Không áp dụng: bảng không phải control biểu mẫu. Lựa chọn dòng đi qua `CoreSelection` |
| 4 | `input()`, `model()`, `output()` | Có: `model` cho `coreSort` ở cấu kiện; `core-table` dùng `input()` cho trạng thái do trang giữ (`sortBy`, `loadingMore`, `hasMore`) và `output()` cho yêu cầu (`loadMore`, `sortChange`) — trạng thái sống ở store danh sách nên không hai chiều |
| 5 | Chuỗi ghi đè qua khoá dịch | Có — bảng khoá bên dưới |
| 6 | Token tầng component | Có: các token `--core-table-*` |
| 7 | Harness | Có — mục dưới |
| 8 | API công khai ổn định | Đổi tên hay kiểu của một input, output, slot, khoá dịch, hay chữ ký `TableColumnDef` là thay đổi phá vỡ: mục *Dự án phải làm gì* trong `CHANGELOG.md` ([`../../quy-uoc/repo-artifact.md`](../../quy-uoc/repo-artifact.md) §15.2). **Đổi từ `DataTable` sang `Table` là thay đổi phá vỡ** — `app-data-table` thành `core-table`, `DataColumnDef` thành `TableColumnDef`, `dataTableTop` thành `tableTop`, `loadingTemplate` hết |

### Khoá i18n

Dưới `chung.bang` — dùng ở mọi miền có bảng ([`../../quy-uoc/fe-ui-conventions.md`](../../quy-uoc/fe-ui-conventions.md) §5.3). Nhánh `thuVienUi` › `aria` — `selectAll`, `unselectAll`, `selectRow`, `unselectRow` — hết đối tượng cùng phần PrimeNG.

| Khoá | Câu | Tham số | Dùng ở |
| --- | --- | --- | --- |
| `chung.bang.ketQua` | Đang hiện {{tu}} đến {{den}} trên tổng {{tong}} | `tu`, `den`, `tong` | Vùng báo kết quả. **Đã có** |
| `chung.bang.khongCoKetQua` | Không có kết quả | — | Vùng báo kết quả. **Đã có** |
| `chung.bang.khongTaiDuoc` | Không tải được danh sách. | — | Vùng báo kết quả. **Đã có** |
| `chung.nhom.trong` | (Trống) | — | Nhãn nhóm không có giá trị gom — nơi dùng tự vẽ nhóm. **Đã có** |
| `chung.bang.thaoTac` | Thao tác | — | Tên ẩn của cột hành động khi nơi dùng không truyền `rowActionsLabel`. Chữ chép từ NXT; bản cũ để màn truyền, và `Screens/10` ghi "Hành động" |
| `chung.bang.chonTatCa` | Chọn tất cả dòng đã tải | — | Nhãn ô ở `th` khi có `selection`; nói rõ phạm vi là các dòng đã tải. Câu hôm nay "Chọn tất cả dòng trên trang này" hết đúng khi bỏ phân trang |
| `chung.bang.chonDong` | Chọn {{ten}} | `ten` | Nhãn ô đánh dấu của một dòng, `ten` là kết quả `rowLabel` |
| `chung.bang.taiThem` | Tải thêm | — | Chữ nút tải thêm (`growingTriggerText`) — phiên chính chốt theo uỷ quyền 11/11; không dùng "Thêm" của `LOAD_MORE_DATA` vì dễ nhầm nút tạo. **Thêm** |
| `chung.bang.taiThemDem` | [ {{daTai}} / {{tong}} ] | `daTai`, `tong` | Dòng phụ của nút — khuôn của `_getListItemInfo`, số định dạng theo ngôn ngữ. **Thêm** |
| `chung.bang.taiThemTen` | Tải thêm hàng. Hiện {{daTai}} của {{tong}} hàng khả dụng. | `daTai`, `tong` | Tên truy cập của nút — `LOAD_MORE_ROWS_ACC_WITH_COUNT` bản tiếng Việt OpenUI5. **Thêm** |
| `chung.bang.sapXep.tieuDe` | Sắp xếp theo | — | Nhãn hàng sắp xếp trong menu cột — `table.COLUMNMENU_QUICK_SORT_TITLE` bản tiếng Việt OpenUI5. **Thêm** |
| `chung.bang.sapXep.khong` · `chung.bang.sapXep.tang` · `chung.bang.sapXep.giam` | Không sắp xếp · Tăng dần · Giảm dần | — | Ba lựa chọn — `table.COLUMNMENU_SORT_NONE`, `_ASCENDING`, `_DESCENDING` bản tiếng Việt OpenUI5. **Thêm** |

Panel tuỳ biến cột — mười tám khoá dưới `chung.bang.cot`, câu chép nguyên từ NXT; "Huỷ" dùng khoá `chung.huy` **đã có**:

| Khoá | Câu | Khoá | Câu |
| --- | --- | --- | --- |
| `chung.bang.cot.tieuDe` | Cài đặt bảng | `chung.bang.cot.lenCot` | Đưa cột {{cot}} lên |
| `chung.bang.cot.moTa` | Chọn cột hiển thị và thứ tự cột. Cột định danh luôn hiện. | `chung.bang.cot.xuongCot` | Đưa cột {{cot}} xuống |
| `chung.bang.cot.tim` | Tìm cột | `chung.bang.cot.luonHien` | Luôn hiện |
| `chung.bang.cot.goiYTim` | Tên cột | `chung.bang.cot.daDoi` | {{cot}}: vị trí {{viTri}} trên {{tong}} |
| `chung.bang.cot.hienTatCa` | Hiện tất cả cột | `chung.bang.cot.khongKhop` | Không có cột phù hợp |
| `chung.bang.cot.danhSach` | Cột của bảng | `chung.bang.cot.dem` | Đang hiện {{hien}} trên {{tong}} cột |
| `chung.bang.cot.len` | Lên | `chung.bang.cot.khoiPhuc` | Khôi phục mặc định |
| `chung.bang.cot.xuong` | Xuống | `chung.bang.cot.daKhoiPhuc` | Đã khôi phục cột mặc định |
| `chung.bang.cot.apDung` | Áp dụng | `chung.huy` | Huỷ |

### Harness

| Lớp | `hostSelector` | Thành viên |
| --- | --- | --- |
| `TableHarness` | `core-table` | `with({ caption? })`; `getCaption()`, `getHeaderTexts()`, `getRowCount()`, `getRows()` (chữ từng ô), `isBusy()`, `getResultText()` (vùng báo kết quả); `getSort()`; `sortBy(tiêu đề, chiều = 'asc')` — mở menu cột rồi chọn; `selectRow(i)`, `selectAllLoaded()`, `isRowSelected(i)`; `getRowActions(i)`; `getGrowingInfo()` (`{ daTai, tong } \| null`), `loadMore()`, `getPopin(i)` (cặp nhãn–giá trị của dòng con) |
| `SortHeaderHarness` | `th[aria-sort]` — selector thuộc tính của Angular không ra DOM | `getText()`, `getSort()` (`'ascending' \| 'descending' \| 'none' \| null`), `openMenu()`, `chooseSort('asc' \| 'desc' \| 'none')` |

`sortBy`, `selectRow`, `getRowActions`, `loadMore` làm đúng như người dùng. `getResultText()` đọc vùng `role="status"` duy nhất của khung; harness không đọc `aria-live` nào khác.

## Do / Don't

- ✅ Luôn truyền `rowKey` và `caption`.
- ✅ Tải theo lô **phía máy chủ**, nối dòng; đổi sắp xếp, tìm, lọc thì về lô đầu.
- ✅ Tách hai ca `empty` — chưa có bản ghi nào mời tạo mới, lọc không ra kết quả cho xoá bộ lọc.
- ✅ Đang tải lại: giữ dòng cũ dưới lớp phủ bận trễ một giây; đừng thay bằng khung giữ chỗ.
- ✅ Hành động trên một dòng đi qua `rowActionsTemplate`, tối đa hai nút, phần dư vào nút tràn; lối vào chi tiết là liên kết ở ô định danh.
- ✅ Ô định danh theo `ObjectIdentifier`: tiêu đề đậm, mã ở dòng 2 chữ thường; nhãn trạng thái theo [`Tag.md`](./Tag.md).
- ✅ Khai `popinBelow` cho cột phụ để bảng hẹp dồn cột xuống dòng con.
- ✅ Ở màn danh sách: dải đầu khung vào `[tableTop]`; nút tải thêm do bảng vẽ; chỉ vùng cuộn cuộn; màn truyền `fill`.
- ❌ Không đặt `Pagination` cạnh bảng, không cho người dùng chọn số dòng mỗi lô.
- ❌ Không ẩn thao tác dòng chờ rê chuột.
- ❌ Không cắt chữ ô bằng "…"; không cuộn ngang bảng danh sách.
- ❌ Không khung giữ chỗ, không làm mờ hàng cũ trong bảng.
- ❌ Không `role="grid"` cho bảng không có điều hướng ô bằng phím.
- ❌ Không đặt chiều cao cố định bên trong component — chiều cao là quyết định của trang.
- ❌ Không đặt vùng `aria-live` nào khác cho kết quả của danh sách.
- ❌ Không kẻ sọc hàng (Fiori `alternateRowColors` mặc định `false`), không dùng `<table>` để dàn trang.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | **Đã trả lời 2026-11-10 (lời duyệt chung về giao diện và hành vi tương tác):** sắp xếp ba trạng thái (hàng 5) và bỏ `hideBelow`/`priority` khỏi seam `ScreenExtColumn` (hàng 10) theo NXT; ca ghim của hai hàng đó đổi giá trị mong đợi theo spec mới, không xoá ca | Đã trả lời |
| 2 | **Hết nghĩa 2026-11-11 theo Fiori** — mục *Cột hành động* thay. **Đã trả lời 2026-11-10, theo lời duyệt chung (pha 6):** `reveal="always"` cho màn **không có** trang chi tiết — vai trò ([`../Screens/11-vai-tro.md`](../Screens/11-vai-tro.md)) và đơn vị ([`../Screens/20-don-vi.md`](../Screens/20-don-vi.md)): thao tác của dòng chỉ nằm ở menu hàng nên cột luôn hiện, không cần đường thứ hai. `reveal="hover"` (mặc định) cho màn **có** trang chi tiết — người dùng ([`../Screens/10-nguoi-dung.md`](../Screens/10-nguoi-dung.md)): cả bốn thao tác của dòng (Sửa, Khoá/Mở khoá, Đặt lại mật khẩu, Gán vai trò) có ở trang chi tiết, đã đối chiếu với sơ đồ màn chi tiết. Màn danh sách mới: chọn `reveal` theo phép thử này và ghi ở spec màn | Đã trả lời |
| 3 | Khung của `core-table` đọc hai token ngữ nghĩa — viền `--core-color-border-default` theo thẻ NXT, bo `--core-radius-container` — vì không token tầng component nào của bảng giữ vai khung, và `Card` (nơi NXT đặt khung) là entry point pha 3. Bản cũ dùng viền đậm hơn vì khung bảng là vùng tương tác. Có thêm token tầng component cho khung — đó là mở rộng hệ token — hay đợi `Card` | Người dùng, cho phần thêm token; `design-expert` khi viết spec `Card` |
| 4 | **Hết nghĩa 2026-11-11 theo Fiori** — mục *Trạng thái* thay. Số hàng giữ chỗ tối đa: `SPEC.md` NXT ghi 10, mã cắt ở 50, mà số dòng mỗi trang có thể là 100. Bản cũ vẽ đúng số dòng mỗi trang | `frontend-expert`, ở lượt dựng — chọn giữa theo mã và theo spec NXT. **Đã chọn 2026-11-10:** theo mã, cắt ở 50 |
| 5 | Khi tập kết quả đổi do tìm kiếm, lọc hay đổi chế độ xem, `selection.retain(khoá còn khớp)` bỏ chọn hàng bị khuất và **cần báo** "Đã bỏ chọn N dòng không còn trong kết quả". Vùng báo kết quả duy nhất do `core-table` giữ — nơi dùng không được đặt vùng thứ hai. Cần một cách báo đi qua vùng đó. Hôm nay chưa nơi dùng nào chọn dòng | `design-expert`, khi có màn đầu tiên bật `selection` |
| 6 | `th[coreSortHeader]` đặt ngoài phần tử `[coreSort]` thì lỗi tiêm phụ thuộc lúc chạy, không câu báo rõ — NXT ghi là việc còn mở | `frontend-expert`, ở lượt dựng — thêm câu báo lỗi nói rõ nguyên nhân. **Đã làm 2026-11-10:** `SortHeaderComponent` ném lỗi nêu rõ |
| 7 | Hàng tô sáng (`data-highlight`) và hàng đang mở (`aria-current`) có ở cấu kiện bảng, **không** có trên `core-table` — chưa nơi dùng. Ngăn kéo "xem nhanh" (biến thể `inspect` của spec `Drawer`, rút 2026-11-12) không còn là nơi dùng dự kiến. Thêm input chọn hàng đang mở và hàm tô sáng khi có nơi dùng đầu tiên | Khi có màn đầu tiên cần |
| 8 | **Đã trả lời 2026-11-10:** các ô từng mang tiền tố chờ duyệt đều thuộc giao diện, hành vi tương tác, accessibility, token hay câu chữ hiển thị; người dùng đã duyệt chung (dòng 2026-11-10 về lời duyệt chung ở [`../../adr/nhat-ky-quyet-dinh.md`](../../adr/nhat-ky-quyet-dinh.md)) và tiền tố đã gỡ | Đã trả lời |
| 9 | **Hết nghĩa 2026-11-11 theo Fiori** — mục *Trạng thái* thay. ~~Tương phản của hàng cũ khi tải lại~~ **Đã chốt B 2026-11-11 và đã dựng (đọc mã 2026-11-11); mô tả và số đo dưới đây giữ làm bằng chứng.** Trạng thái `loading` làm mờ `tbody` bằng `opacity: 0.5` — tệp `table-native.component.scss` của bản chép trước (đã xoá), chuỗi `&[data-loading] tbody:not([coreTablePlaceholder])`; giống NXT, `packages/ui/table/src/table.css`, chuỗi `opacity: 0.5`. Axe `color-contrast` báo 3,41:1 ở theme sáng (đo trên trang trưng bày) — dưới 4,5:1 của WCAG 1.4.3 cho chữ cỡ thường. Hai phương án: **(A)** giữ như NXT, ghi một ngoại lệ axe có tên (cặp *color-contrast × tbody đang tải*) vào `src/FE/e2e/ha-tang/ngoai-le-axe.ts` với lý do "trạng thái tạm, dữ liệu cũ sắp bị thay" — F57 cho phép nhưng đòi căn cứ ở một dòng spec Design (chính dòng này) và ngoại lệ mồ côi thì đỏ; trang trưng bày không phải màn nên cột `man` của ngoại lệ chưa có giá trị hợp lệ để khai. **(B)** đạt 4,5:1 ở cả hai theme: tăng độ mờ (đo giá trị nhỏ nhất đạt 4,5:1 với ô xấu nhất — chữ mặc định, liên kết, `Badge`) hoặc đổi cách báo đang tải thành thứ không giảm tương phản chữ (chữ giữ nguyên, báo bằng `cursor: progress`, `aria-busy` và `loading` của `Pagination` đã có, thêm vạch tiến độ ở đỉnh khung). Cả hai giữ `pointer-events: none` và `aria-busy`. **Khuyến nghị của `design-expert`: B bằng cách tăng độ mờ** — không cần ngoại lệ nào, không để chữ người dùng còn đọc được dưới ngưỡng (hàng cũ không phải chữ vô hiệu: WCAG 1.4.3 chỉ miễn cho control vô hiệu, mà axe cũng chỉ bỏ qua phần tử mang thuộc tính vô hiệu), ít lệch NXT nhất; cái giá — tín hiệu "đang tải" yếu hơn, bù bằng `cursor: progress`. Thành *Độ lệch so với NXT* một hàng nếu chọn B. **Đã chốt B** 2026-11-11 (phiên chính, theo uỷ quyền duyệt chung a11y — người dùng xem lại ở báo cáo cuối): hàng cũ là dữ liệu đọc được, không có căn cứ miễn tương phản; A không khai được ngoại lệ cho trang trưng bày (không phải *màn*). **Đã làm 2026-11-11:** độ mờ đã đo và sửa ở `table-native.component.scss`; hàng *Độ lệch so với NXT* "Độ mờ hàng cũ khi tải lại" đã thêm. Đo của phiên chính (axe, ô xấu nhất là chữ `Tag` sắc `success`) — tệp này chưa tự chạy lại phép đo | Đã trả lời |
| 10 | **Hết nghĩa 2026-11-11 theo Fiori** — mục *Trạng thái* thay. ~~Độ mờ khi tải lại là giá trị thô không có token~~ **Đã chốt B 2026-11-11 (người dùng): thêm `--core-table-loading-opacity`** vào bảng `table` ở [`../DESIGN.md`](../DESIGN.md) §12.5, giá trị số `0.9` — hàng đầu tiên của §12.5 không là bí danh, vì hệ không có tầng độ trong suốt; dòng *Token dùng* đã thêm; mã đã theo (đọc mã 2026-11-11: `table/_token.scss`, chuỗi `$loading-opacity: var(--core-table-loading-opacity, 0.9);`; `table-native.component.scss`, chuỗi `opacity: tp.$loading-opacity;` — bảng đầu tệp, hàng *Độ mờ hàng cũ khi tải lại*). Khuyến nghị A dưới đây không được chọn; mô tả giữ làm bằng chứng. **Câu hỏi lúc mở:** ([`../CLAUDE.md`](../CLAUDE.md) §6 buộc ghi ở đây). Hàng cũ mờ bằng biến nội bộ `--_loading-opacity` ở `table-native.component.scss` (giá trị: hàng *Độ lệch so với NXT*). Hệ token không có tầng độ trong suốt — `grep -rniE 'core-opacity\|--opacity' src/FE/src/styles` không in dòng nào — và cách NXT đổi độ trong suốt của control khoá sang token màu ([`../DESIGN.md`](../DESIGN.md) §12.5, đoạn *Chỗ CSS của NXT đọc ngoài luật mà không cần token mới*) không áp được: ở đây mờ phủ cả chữ lẫn `Tag` nhiều màu. Hai hướng: **(A) để nguyên** làm biến nội bộ, không thêm hàng ở §12.5; **(B) thêm `--core-table-loading-opacity`** vào bảng `table`. **Khuyến nghị của `design-expert`: A.** Lý do: hàng ở §12.5 là bí danh `var()` tới token ngữ nghĩa, mà độ mờ không có token nào để trỏ — (B) phải đặt một bậc mới vào hệ, tức mở rộng hệ token và phải hỏi; giá trị không phải lựa chọn thẩm mỹ mà là ngưỡng đo từ cặp màu xấu nhất, đổi khi màu `Tag` đổi, nên đặt cho nó một token tên ổn định dễ bị hiểu là chỉnh được tuỳ ý; và mới một nơi dùng. Đổi sang (B) khi có từ hai component cần cùng độ mờ "đang tải" | Đã trả lời — người dùng chốt B. `test-engineer`: ca axe của trang trưng bày vẫn là bộ canh khi màu `Tag` hay độ mờ đổi |
| 11 | **Hết nghĩa 2026-11-11 theo Fiori** — mục *Cột* thay. **Token cho sàn và trần bề rộng cột xuống dòng.** Hôm nay không thiếu giá trị: sàn và hai bậc trần đọc thẳng `--core-layout-item-min-sm`, `-md`, `-lg` ([`../DESIGN.md`](../DESIGN.md) §12.4). Chỗ vướng là **tên**: nhóm đó khai nghĩa "bề rộng tối thiểu của item trong lưới", nay dùng làm bề rộng *tối đa* của cột. Hai hướng: **(A) đọc thẳng** như hiện tại, không thêm hàng nào ở §12.5; **(B) thêm hai token tầng `table`** — trần `md` và trần `lg`, bí danh tới `--core-layout-item-min-md` và `--core-layout-item-min-lg`, cộng một token sàn tới `--core-layout-item-min-sm` — theo tiền lệ `--core-tooltip-max-width` → `--core-layout-item-min-lg`. Thêm token là mở rộng hệ token nên **không tự thêm**: tệp này không khai tên token mới nào cho tới khi người dùng chọn B. **Khuyến nghị của `design-expert`: A** — tên token tầng component chỉ đổi cách gọi, không đổi giá trị; một nơi dùng; chọn B khi có component thứ hai cần cùng bậc trần. Nợ FE dù chọn A hay B: `wrap`, `maxWidth` ở `TableColumnDef` | Đã chốt **B** 2026-11-11 (phiên chính, nhật ký cùng ngày): token trần riêng tầng `table` — FE khai khi dựng. **Đã dựng 2026-11-11 (đọc mã):** hai token `--core-table-col-max-md`, `--core-table-col-max-lg` ở `src/FE/src/app/shared/components/table/_token.scss`, hai hàng ở [`../DESIGN.md`](../DESIGN.md) §12.5 `table`. Chỉ **hai** token trần, **không** token sàn — sàn đọc thẳng `--core-layout-item-min-sm` |
| 12 | **Hết nghĩa 2026-11-11 theo Fiori** — mục *Cột* thay. ~~Cột Email ở khổ 1440 còn bị bẻ không?~~ **Đã chốt 2026-11-11 (phiên chính, theo uỷ quyền giao diện của người dùng): KHÔNG thêm bậc trần thứ ba; giữ `'lg'`.** Ba việc ở lượt trước (điểm ngắt tự nhiên, Vai trò `'md'`, Email `'lg'`, không cắt "…") đã về mã và đã đo — ca `ĐO ở khổ 1440…` ở `src/FE/e2e/man/10-nguoi-dung.spec.ts` (chỉ báo số, không ghim). Số đo ở khổ 1440: bảng rộng 1150,0 px; cột Email 237,2 px trong khi trần `lg` là 320 px — cột bị giới hạn bởi bề rộng còn lại của bảng, **không** bởi trần, nên một bậc trần rộng hơn không đổi gì. Email thường `nguoi.dung.1@don-vi-mau.example` xuống 2 dòng («nguoi.dung.1@don-vi-mau.» / «example»), không cắt giữa chữ; cần ≈255–259 px để vừa một dòng. Email dài xuống 4 dòng, ngắt đều sau `.` `-` `@`, không cắt giữa chữ. Kết luận: cột có bề rộng định sẵn, chữ xuống dòng ở điểm ngắt tự nhiên là hành vi đúng theo SAP (*Wrapping and Truncation*); không việc FE, không mở rộng hệ token. Dữ liệu đo là dữ liệu thử của e2e, không phải dữ liệu thật — nếu dự án hạ nguồn có email dài hơn thường gặp thì họ đặt `maxWidth` của riêng cột đó | Đã trả lời |
| 13 | **Hết nghĩa 2026-11-11 theo Fiori** — mục *Cột* thay. ~~`1lh` và dải trình duyệt hỗ trợ~~ **Đã chốt C 2026-11-11 (kiến trúc sư, theo uỷ quyền của người dùng — dòng *`1lh` dưới sàn Firefox của `.browserslistrc`* ở [`../../adr/nhat-ky-quyet-dinh.md`](../../adr/nhat-ky-quyet-dinh.md)): để nguyên** — không siết dải, không thêm dự phòng; không việc FE. Hậu quả chấp nhận: ở Firefox 112–119 (`src/FE/.browserslistrc` khai `Firefox >= 112`, đọc 2026-11-11) ô thân bảng mất đệm trên **và** dưới, chữ dính vạch hàng; bảng vẫn dùng được, không mất nội dung hay thao tác. Tự hết khi lần nâng Angular đưa sàn Firefox lên từ 120 — `grep -E '^Firefox ' src/FE/.browserslistrc`. Câu hỏi lúc mở, giữ làm bằng chứng, **mô tả phương án B đã sửa**: `table-native.component.scss` bù đệm trên của ô bằng `1lh` đi qua custom property — `--_pad-start: calc((... - 1lh) / 2)` rồi `padding-block: var(--_pad-start) ...`; `lh` có từ Chrome 109, Safari 16.4, **Firefox 120**. Ba hướng: **(A)** siết `.browserslistrc` lên `Firefox >= 120`; **(B)** viết trước một dòng `padding-block` không dùng `1lh` làm dự phòng — **không chạy**: dòng `padding-block: var(--_pad-start) …` hợp lệ lúc phân tích nên đè dòng dự phòng, và khi `var()` hỏng lúc tính giá trị thì thuộc tính về `unset` chứ không về dòng trước; dự phòng đúng phải bọc `@supports not (block-size: 1lh)`, và chỉ chạy ở trình duyệt mà lưới giao diện không có; **(C)** để nguyên, ghi rủi ro. Khuyến nghị B của `design-expert` lúc mở dựa trên mô tả sai đó | Đã trả lời |
| 14 | **Đã chốt 2026-11-11 (phiên chính chốt theo uỷ quyền 11/11): bỏ** `app-break-text` và `<wbr>` — mục *Cột*, mục *`BreakTextComponent` — bỏ*. **Điểm ngắt tự nhiên `<wbr>` cho chuỗi liền** (`app-break-text`, có ở mã) là phần CoreAndSkill thêm trên Fiori — Fiori chỉ có `word-wrap: break-word`. Giữ thì là một ngoại lệ mới cần người dùng duyệt từng mục (lý do gần nhất `tro-nang` — ADR-0141 quyết định 39); bỏ thì email bẻ ở bất kỳ ký tự nào khi chật. Khuyến nghị: **bỏ, theo Fiori** — bảng không còn trần bề rộng nên email hiếm khi phải bẻ | Người dùng |
| 15 | **Đã chốt 2026-11-11 (phiên chính chốt theo uỷ quyền 11/11): về lô đầu** — mục *Khung*. **Tải lại sau một thao tác ghi** (khoá, sửa, xoá một dòng) khi đã tải nhiều lô: tải lại đủ số dòng đang hiện bằng một lời gọi (`page = 1`, `pageSize = số dòng đang hiện`, trần 200 của API — [`../../contracts/README.md`](../../contracts/README.md) §8), hay về lô đầu. Fiori tải lại mọi mục đã tải. Khuyến nghị: tải lại đủ số dòng đang hiện, vượt trần thì về lô đầu; nghiệp vụ "dòng rời danh sách thì focus về vùng cuộn" của màn giữ nguyên | Kiến trúc sư (chạm cách gọi BE, không đổi hợp đồng) |
| 16 | **Đã chốt 2026-11-11 (phiên chính chốt theo uỷ quyền 11/11): theo Fiori — menu cột**, bỏ nút đổi chiều ngay trên tiêu đề; nghiệp vụ sắp xếp giữ (cùng cột, cùng tham số `sortBy`, `sortDescending` gửi BE) — mục *Biến thể*, *Accessibility*, *API dự kiến*. **Sắp xếp:** Fiori 1.154 sắp xếp bằng **menu cột** mở từ tiêu đề (`sap/m/Column.js` § `headerMenu`, `sap/m/table/columnmenu/`), không bằng nút đổi chiều ngay trên tiêu đề như hôm nay. Đổi thì ca ghim sắp xếp của ba màn đổi bộ chọn (không xoá — ADR-0141 quyết định 42). Lượt này **giữ** nút sắp xếp trên tiêu đề và icon tô màu cột đang sắp xếp — chưa có danh mục tầng 2 cho menu cột | Người dùng, khi lô 0a có số đo menu cột |
| 17 | **Đã chốt 2026-11-11 (phiên chính chốt theo uỷ quyền 11/11): chấp nhận** "Chọn tất cả dòng đã tải". Câu từng chờ duyệt ở bảng *Khoá i18n* (`chung.bang.chonTatCa` — "Chọn tất cả dòng đã tải"): câu hôm nay nói "trên trang này", hết đúng khi bỏ phân trang. Ba câu của nút tải thêm lấy nguyên bản tiếng Việt của OpenUI5, không chờ duyệt | Người dùng |



## Danh sách hành vi của bản cũ và phân loại

**Đợt Fiori 2026-11-11:** các hàng phân trang (1, 2, 3, 7, 19), hàng giữ chỗ (12, 13, 31), cột hành động hiện khi rê (20, 21, 24), cột ghim (26), dạng thẻ dưới `$bp-xs` (28), tô sáng hàng và sắp xếp bằng bấm tiêu đề (4, 5 — nay là menu cột) đổi theo các mục ở trên — mục ở trên thắng bảng này. Ca ghim **nghiệp vụ** của ba màn không xoá; chỉ đổi bộ chọn và phép đo hình thức (ADR-0141 quyết định 42).

[ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 17, [`../../wiki-core/fe/05-component-library.md`](../../wiki-core/fe/05-component-library.md) §11.2. Nguồn: spec `DataTable` cũ (đã rút) và `Table.md` cũ, unit test của hai component cũ, các spec ghim `*.giu-hanh-vi-bang.spec.ts` của bốn màn, spec của store danh sách, lưới giao diện, khảo sát API 2026-11-09. Hành vi của **dải phân trang** — đếm trang, đổi số dòng, nút Trang đầu/Trang cuối, chỉ báo — từng nằm ở bảng *Danh sách hành vi* của spec `Pagination` — spec đó rút 2026-11-12 cùng mã của nó, giữ làm tài liệu lịch sử cùng thư mục; các hàng dưới trỏ số hàng của bảng đó.

Viết tắt tệp ca, đường dẫn tính từ `src/FE/src/app/` trừ khi ghi khác: **[DT]** = `shared/ui/data-table/data-table.component.spec.ts` — tệp ca của bản cũ, đã xoá cùng bản cũ 2026-11-10; tên ca ở bảng giữ làm nguồn gốc hành vi; **[DK]** = `shared/ui/data-table/data-table.khung.spec.ts` — tệp ca của bản cũ, đã xoá cùng bản cũ 2026-11-10; tên ca ở bảng giữ làm nguồn gốc hành vi; **[TB]** = `shared/components/table/table.component.spec.ts`; **[ND]** = `platform/quan-tri/nguoi-dung/pages/danh-sach/danh-sach-nguoi-dung.giu-hanh-vi-bang.spec.ts`; **[VR]** = `platform/quan-tri/vai-tro/pages/danh-sach/danh-sach-vai-tro.giu-hanh-vi-bang.spec.ts`; **[DV]** = `platform/he-thong/don-vi/pages/danh-sach/danh-sach-don-vi.giu-hanh-vi-bang.spec.ts`; **[MT]** = `platform/quan-tri/phan-quyen/pages/ma-tran/ma-tran-phan-quyen.giu-hanh-vi-bang.spec.ts`; **[MP]** = `platform/quan-tri/phan-quyen/pages/ma-tran/ma-tran-phan-quyen.page.spec.ts`; **[CE]** = `platform/config/cot-mo-rong.spec.ts`; **[LS]** = `core/list/list-state.store.spec.ts`; **[EK]** = `src/FE/e2e/man/ca-khoi-danh-sach.ts`. Nơi dùng hôm nay: `<core-table` ở ba màn danh sách người dùng, vai trò, đơn vị; cấu kiện `table[coreTable]` ở ma trận phân quyền.

| # | Hành vi của bản cũ | Phân loại | Ca đang ghim |
| --- | --- | --- | --- |
| 1 | Phân trang phía máy chủ: trang đếm từ 1; bấm số trang thì tải lại với `page`, giữ `pageSize`; bấm lại trang đang đứng thì không tải; mở thẳng `?page=3` thì tải trang 3; Back về trang trước | **Giữ**, qua `pageChange`; hợp đồng của dải ở hàng 1–4 bảng hành vi của spec `Pagination` (đã rút) — không viết lại ở đây | [ND] `bấm số trang 2 → tải lại với page=2 và giữ pageSize=20; URL mang page=2` · `bấm lại trang đang đứng → KHÔNG tải thêm` · `mở thẳng ?page=3 → tải trang 3…` · `đổi số dòng sang 50 khi đang ở trang 3 → …về trang 1` · `đổi trang thêm một bước lịch sử: Back từ trang 2 → tải lại trang 1`; [VR], [DV] cùng ý |
| 2 | Dải phân trang ở đáy khung, **không** vẽ khi tổng bằng 0 hay đang tải lần đầu; đang tải trang kế thì nút điều hướng không nhận thao tác nhưng thanh vẫn còn | **Giữ**; `loading` truyền xuống `Pagination` — hàng 5, 7 bảng hành vi của spec `Pagination` (đã rút) | [ND] `không có bản ghi → không có thanh điều hướng phân trang` · `đang tải lần đầu → chưa có thanh điều hướng phân trang` · `đang tải trang kế (chưa về) → nút điều hướng KHÔNG nhận thao tác; thanh vẫn còn đó`; [VR], [DV] |
| 3 | Tổng giảm mà trang đứng còn hợp lệ thì không tải thêm; trang đứng vượt trang cuối thì về trang cuối bằng đúng một lần tải; tổng về 0 ở trang 2 thì URL giữ `page=2`, không tự lùi | **Đổi theo tải thêm** — [`../../quy-uoc/fe-architecture.md`](../../quy-uoc/fe-architecture.md) §2.8 luật 9: lô đầu `page = 1`, *Tải thêm* lấy `page` = số lô đã tải + 1 cùng `pageSize` `20`; lô tải thêm hỏng giữ dòng đã có, nút còn để thử lại; về lô đầu khi đổi truy vấn và sau mỗi lệnh ghi. Không còn khái niệm trang đứng vượt trang cuối. Nơi dùng tự lo — store danh sách `core/list/list-state.store.ts`; `Table` không tự tải | Ca luật cũ đã gỡ (đọc 2026-11-12: `grep -rn 'vượt trang cuối'` trên các tệp ca dưới `src/FE/src/app` không in dòng nào); [LS] ghim luật mới — `src/FE/src/app/core/list/list-state.store.spec.ts`, chuỗi `'lô cuối thiếu dòng → hết lô'` |
| 4 | Sắp xếp phía máy chủ: bấm tiêu đề lần đầu → tăng dần, lần hai cùng cột → giảm dần; đổi sang cột khác → cột mới tăng dần, cột cũ về `aria-sort="none"`; mở thẳng `?sortBy=…&sortDescending=true` thì cột đó hiện đúng chiều; tên tham số trên dây `sortBy`, `sortDescending` | **Giữ**. Quy đổi `1`/`-1` của PrimeNG hết đối tượng | [ND] `bấm tiêu đề lần 1 → tải lại sortBy=userName tăng dần; aria-sort="ascending"` · `bấm lần 2 cùng cột → giảm dần; aria-sort="descending"; URL mang sortDescending=true` · `đang giảm dần ở cột A, bấm cột B → B tăng dần, A trở về aria-sort="none"` · `mở thẳng ?sortBy=fullName&sortDescending=true…`; [VR] `bấm lần 1 → name tăng dần; lần 2 → giảm dần…` · [DV] cùng ý |
| 5 | Bấm **lần ba** cùng cột thì **về tăng dần** — bản cũ **không có** trạng thái "không sắp xếp" | **Bỏ có chủ đích.** theo NXT, ba trạng thái — tăng → giảm → **thứ tự mặc định của máy chủ** (`sortBy: null`); store danh sách đã nhận `setSort(null, …)`. Không có tài liệu hay hợp đồng nào chốt "hai trạng thái" — nó chỉ là hành vi của mã, nay được ghim bằng ca. **Nếu người dùng không duyệt:** ba màn truyền `disableClear` — một dòng mỗi màn, và ca không đổi | [ND] `bấm lần 3 cùng cột → VỀ TĂNG DẦN, không có trạng thái "không sắp xếp" (sortBy vẫn là userName)` · [VR] `bấm lần 1 → name tăng dần; lần 2 → giảm dần; lần 3 → VỀ tăng dần (không có "không sắp xếp")` · [DV] `bấm lần 1 → code tăng dần; lần 2 → giảm dần; lần 3 → VỀ tăng dần…` — **ca không đổi trước khi người dùng duyệt** |
| 6 | Cột sắp xếp được mang `aria-sort="none"` khi chưa dùng; cột không sắp xếp được không có nút sắp xếp | **Giữ** `aria-sort="none"` — thuộc tính hợp lệ của ARIA, ba màn ghim. Lệch NXT, vốn chỉ đặt `aria-sort` trên cột đang sắp xếp — bảng *Độ lệch* | [ND] `cột sắp xếp được có aria-sort="none" khi chưa sắp xếp` · `cột không sắp xếp được (Vai trò) không có nút sắp xếp`; [VR], [DV] |
| 7 | Sắp xếp lại **có** đưa về trang 1 không | **Nơi dùng tự lo**: store danh sách — hàng 17 bảng hành vi của spec `Pagination` (đã rút). `Table` không biết gì về trang khi sắp xếp | *chưa có ca* — Pagination.md hàng 17 |
| 8 | Dòng được **track theo khoá** `rowKey`: tải lại trả object mới cùng khoá thì mọi `<tr>` giữ nguyên phần tử, nút đang focus giữ focus; xoá một dòng thì chỉ `<tr>` đó rời DOM | **Giữ**: `rowKey` bắt buộc, `@for … track` theo khoá — luật F13 | [DT] `tải lại trả object MỚI cùng khoá → mọi <tr> giữ nguyên phần tử, nút đang focus vẫn giữ focus` · `xoá một dòng rồi tải lại → chỉ <tr> của dòng đó rời DOM…` — chuyển sang unit test của component mới; *chưa có ca* ở mức màn |
| 9 | Cột khai bằng mảng: `key`, `header`, `width`, `align`, `sortable`, và **đúng một** trong `cell` / `value` (thiếu cả hai hay có cả hai thì ném lỗi); `value` đọc signal thì ô tự cập nhật; cột thêm từ seam `CORE_SCREEN_EXT` đi qua `value` | **Giữ**; hợp nhất `DataColumnDef` và `TableColumnDef` cũ thành `TableColumnDef` — thay đổi phá vỡ cho seam và ba màn. Thêm `sticky`; ô số `align: 'end'` thành `tabular-nums` | [DT] bốn ca `cột value` · [CE] `cot-mo-rong.spec.ts` (ca chuyển `ScreenExtColumn` thành cột) |
| 10 | `hideBelow` và `priority` — khai trên cột, template phát `data-priority`; **không quy tắc CSS nào đọc**, `hideBelow` không được đọc ở đâu, nên hai cột của màn người dùng khai `hideBelow` vẫn **không** ẩn ở màn hẹp | **Bỏ có chủ đích.** **đây là lỗi của bản cũ — spec đòi, mã không làm.** Theo NXT bảng cuộn ngang trong vùng cuộn, cột định danh cố định; NXT ghi ẩn cột theo bề rộng là P2. Không hành vi nào đang chạy mất. Gỡ trường khỏi `TableColumnDef` và seam `ScreenExtColumn` là thay đổi phá vỡ cho dự án hạ nguồn — `CHANGELOG.md`, mục *Dự án phải làm gì*. Chừng nào chưa duyệt, kiểu nhận hai trường và không làm gì | [CE] `cot.hideBelow`, `cot.priority` — ca chuyển trường qua mapper; **ca không đổi trước khi người dùng duyệt** |
| 11 | `width` gắn vào ô; `align: 'end'` căn phải | **Giữ** | *chưa có ca* |
| 12 | Trạng thái tải: **lần đầu** (chưa có dòng) → `aria-busy="true"`, không dòng dữ liệu, thân là khe chờ; **tải lại trên dữ liệu cũ** → giữ dòng cũ, `aria-busy="true"`, không dựng lại khung chờ; tải xong → hết `aria-busy` | **Giữ.** Khe chờ lần đầu là hàng giữ chỗ do bảng vẽ — đúng số cột và số dòng của trang | [ND] `đang tải lần đầu → aria-busy="true" trong bảng, thân là khe đang tải (không dòng dữ liệu)` · `tải xong → bảng không còn aria-busy` · `đang tải lại trên dữ liệu cũ → GIỮ dòng cũ, aria-busy="true", không dựng lại skeleton`; [VR], [DV]; [DT] `loading lần đầu → slot đang tải` · `loading khi đã có dòng → giữ dòng cũ, không slot đang tải` |
| 13 | Khe chờ lần đầu **do màn ghép** (`loadingTemplate` cộng `SkeletonLoader`, số vạch bằng số dòng mỗi trang); tải lại **phủ lớp mờ cộng vòng quay**, chặn click xuống nút của dữ liệu cũ | **Bỏ có chủ đích.** theo NXT — input `loadingTemplate` hết, bảng tự vẽ hàng giữ chỗ; tải lại thì hàng cũ **mờ đi và không bấm được**, không vòng quay phủ. Lý do giữ ý: khung vẫn ổn định, người dùng vẫn thấy mình đang ở đâu. Ca bộ chọn `tbody .skeleton-loader` đổi theo | [ND] `…không dựng lại skeleton` (đếm `tbody .skeleton-loader` bằng 0 — vẫn đúng); [DK] `đang tải lại: lớp phủ có spinner, chặn click xuống nút của dữ liệu cũ, không bẫy focus` — thuộc component bị xoá, viết lại ở unit test mới theo hàng mờ |
| 14 | Tải trang kế **lỗi**: thân bảng là khe lỗi — dòng của trang trước **biến mất** — kèm nút "Thử lại"; bấm thì tải lại **đúng truy vấn cũ** (trang 2) rồi hiện dòng | **Giữ**: `state = 'error'` → `errorTemplate`; nút trong template gọi hàm tải lại của màn | [ND] `tải trang kế LỖI → thân bảng là khe lỗi: dòng của trang trước biến mất, có nút Thử lại` · `bấm Thử lại ở khe lỗi → tải lại ĐÚNG truy vấn cũ (trang 2), rồi hiện dòng`; [VR], [DV]; [DT] `F2 — đã có dòng trang 1, sang trang 2 API lỗi → thân bảng là slot lỗi, KHÔNG còn dòng trang 1` · `error khi chưa có dòng nào → slot lỗi` |
| 15 | Hai ca rỗng: chưa có bản ghi nào (`'empty'`, khe "lần đầu dùng", **không** nút "Xoá bộ lọc") và lọc không ra kết quả (`'empty-filtered'`, khe "không có kết quả" kèm "Xoá bộ lọc") | **Giữ**: `emptyTemplate` nhận ca rỗng; màn ghép `EmptyState` | [ND] `rỗng và KHÔNG có điều kiện → khe "lần đầu dùng" (tiêu đề nguoiDung.trong), không nút "Xoá bộ lọc"` · `rỗng vì có từ khoá → khe "không có kết quả" với nút "Xoá bộ lọc"; bấm → tải lại không còn searchText`; [VR], [DV]; [DT] `empty-filtered → slot trống nhận đúng state` |
| 16 | Tiêu đề cột **giữ nguyên** khi tải, lỗi, rỗng — cấu trúc bảng là thông tin, không phải dữ liệu | **Giữ** — cả `core-table` lẫn cấu kiện | [MT] `tải lần đầu → aria-busy="true", tiêu đề cột vẫn có, thân là 5 hàng chờ, chưa ô tick nào`; [DT] bảy ca ở khối `DataTableComponent` giữ `#header` luôn vẽ (đọc từ ba ca slot) |
| 17 | **Vùng báo kết quả duy nhất**: đúng **một** `role="status"` trong bảng và dải phân trang; không phần tử `aria-live` nào khác; câu có kết quả mang `tu`/`den`/`tong` của trang đang đứng; đang tải trang kế thì **giữ câu cũ**, không đọc "đang tải"; rỗng → "Không có kết quả"; lỗi → "Không tải được danh sách." | **Giữ** — mục *Vùng báo kết quả* | [ND] `đúng MỘT vùng role="status" trong bảng, kể cả khi tải xong có dòng` · `không phần tử aria-live nào trong bảng và dải phân trang` · `tải xong có dòng → câu kết quả mang tu/den/tong…` · `đang tải trang kế → GIỮ câu cũ…` · `rỗng → câu "không có kết quả"` · `lỗi tải → câu "không tải được danh sách"`; [VR], [DV]; [DT] sáu ca `vùng báo kết quả` |
| 18 | Tên truy cập: `<table>` mang tên bằng chính `caption`, `<nav>` phân trang cùng tên đó, vùng cuộn `role="region"` cộng `aria-label` cộng `tabindex="0"`; không `<caption>` lạc ngoài `<table>` | **Giữ**: `caption` bắt buộc, `aria-label` thẳng trên `<table>`; tên `<nav>` mặc định lấy `caption` — input `paginationAriaLabel` bắt buộc của bản cũ hết | [ND] `tên truy cập: <nav> phân trang và <table> cùng mang caption dịch từ khoá của màn`; [VR], [DV]; [DT] `<table> mang tên truy cập bằng chính caption, không có <caption> lạc ngoài <table>` |
| 19 | Chuỗi hiển thị của bảng và phân trang qua khoá dịch; nhãn nút phân trang lấy từ nhánh `thuVienUi` | **Giữ**; nhãn nút đổi sang `chung.phanTrang.*` — hàng 9 bảng hành vi của spec `Pagination` (đã rút) | [ND] `chỉ báo khoảng lấy từ khoá chung.phanTrang.khoang với trang đang đứng` · `nút số trang mang tên "Trang {page}" từ thuVienUi.aria.pageLabel` · `ô chọn số dòng mang tên từ thuVienUi.aria.rowsPerPageLabel` — ca đổi khoá, không đổi ý |
| 20 | Cột hành động: luôn là cột **cuối**, `th scope="col"` mang tên cột **ẩn thị giác**; ô ẩn bằng `opacity` — nút **vẫn** trong thứ tự Tab; `Tab` vào nút thì `:focus-within` làm nó hiện; nút giữ lớp nổi mở (`aria-expanded="true"`) thì ô **vẫn hiện** dù focus đã rời dòng; thiết bị không rê chuột thì luôn hiện; dưới `$bp-xs` `compact: true` gom về **một** nút ⋯ | **Giữ**, qua `rowActionsTemplate` và `rowActionsReveal`. Lệch: bản cũ **luôn** là cột dính mép phải; NXT mặc định không chiếm cột mà là thanh nổi ở mép phải phần đang thấy — hai cách cùng không bắt cuộn ngang. `rowActionsLabel` hết bắt buộc | [DK] chín ca `cột hành động dùng chung (rowActionsTemplate)` (chuyển sang unit test mới) · [ND] `khổ hẹp → mỗi dòng chỉ MỘT nút trong ô hành động: nút ⋯ mở menu` · `khổ rộng → mỗi dòng hai nút: Sửa riêng và ⋯` · [EK] `ghim phải; nghỉ ẩn bằng opacity…` · `Focus ở phần tử KHÁC trong dòng (liên kết ô đầu) cũng làm nút của dòng hiện` |
| 21 | Cột hành động hiện và ẩn **tức thì**, không transition — để rê chuột dọc bảng không để lại vệt nút mờ trên những dòng vừa đi qua; cột **ghim mép phải** ở mọi chế độ | **Bỏ có chủ đích.** theo NXT, mờ dần `--core-motion-duration-fast`; và với `reveal="hover"` thanh nổi thay cho cột ghim. Cái giá của vệt mờ ngắn đã nêu; NXT chọn nó để thanh không giật | [DK] `không transition: hiện/ẩn tức thì` — thuộc component bị xoá; [EK] `ghim phải…` đo vị trí — đổi phép đo theo thanh nổi |
| 22 | Khung một viền bao dải đầu khung `[tableTop]` (bản cũ: `Toolbar` attached, đã rút), vùng cuộn và dải phân trang; **chỉ** vùng cuộn cuộn dọc, trang không tràn; khung lấp chiều cao vùng chứa nhưng không thấp hơn sàn; trang không cấp chiều cao thì khung cao theo nội dung | **Giữ** — mục *Khung*. Sàn đổi sang `--core-table-scroll-min-height` | [DK] bảy ca `khung một viền, vùng cuộn duy nhất` — chuyển sang unit test mới · [EK] `kiemKhoiLien` (`app-data-table .data-table` đổi sang `core-table`) |
| 23 | Chỗ cắm đầu khung `[dataTableTop]`: có nội dung thì dải đầu cộng vạch ngăn; trống thì không vẽ gì | **Giữ**, đổi tên `[tableTop]` — thay đổi phá vỡ ở ba màn | [DK] `slot [dataTableTop] có nội dung → dải đầu + vạch ngăn; trống → không vẽ dải lẫn vạch` |
| 24 | Hàng đổi nền khi rê chuột (bọc `@media (hover: hover)`); tiêu đề cột dính đỉnh vùng cuộn; `Tab` tới phần tử bất kỳ trong dòng thì nút hành động hiện | **Giữ**; thêm `scroll-margin` để phần tử focus không bị tiêu đề dính che (WCAG 2.4.11) | [DK] `dòng thân bảng có quy tắc đổi nền khi rê chuột…` · `tiêu đề cột dính đỉnh vùng cuộn…` · `Tab tới phần tử bất kỳ trong dòng (ô đầu) → nút hành động của dòng hiện` |
| 25 | Chọn dòng — công tắc `selectable`: cột ô đánh dấu, "chọn tất cả" **trang hiện tại**, `selection` cộng `selectionChange` — spec cũ khai, mã chưa dựng | **Giữ ý, dựng theo NXT**: `selection` là `TableSelection`, ô "chọn tất cả" cho trang hiện tại với `indeterminate`, `Shift`+bấm chọn dải. Hôm nay không nơi dùng | *chưa có ca* — viết ở unit test của component mới |
| 26 | Cột ghim — công tắc `frozen`: ghim cột đầu khi cuộn ngang — spec cũ khai, mã chưa dựng | **Giữ ý**: `TableColumnDef.sticky` và lớp `.table__sticky` ở cấu kiện — tối đa cột chọn cộng một cột | *chưa có ca* |
| 27 | `variant = 'scroll'` (cuộn vô hạn); công tắc `tree`, `grouped`, `expandable`, `summary` (dòng tổng); trạng thái dòng `disabled` — spec cũ khai, mã chưa dựng | **Bỏ có chủ đích.** NXT không có; không nơi dùng nào hôm nay; không hành vi đang chạy mất. Bảng cây và dòng tổng nếu cần về sau là thiết kế bên NXT trước rồi chép; gom nhóm có thể thu gọn không có đường nào ngoài cấu kiện bảng | *chưa có ca* |
| 28 | Dạng thẻ dưới `$bp-xs` — mỗi bản ghi một khối, nhãn cột thành nhãn trường; cột bị ẩn phải nói rõ thông tin đi đâu — spec cũ đòi, mã cũ chưa dựng | **Bỏ có chủ đích.** theo NXT, bảng cuộn ngang trong vùng cuộn, không đổi sang thẻ; vì không cột nào bị ẩn nên ràng buộc "nói rõ đi đâu" hết đối tượng. Phần còn lại của dạng thẻ đã dựng — nút ⋯ gom hành động — **giữ** ở hàng 20 | *chưa có ca* |
| 29 | Ma trận: `groupBy` — mỗi nhóm một `<th scope="rowgroup">` trải **hết số cột**, nhãn là tên nhóm (khoá không dịch được thì dùng `resourceKey`); nhóm tên rỗng → nhãn khoá `chung.nhom.trong`; số hàng dữ liệu (không tính hàng nhóm) bằng số quyền | **Nơi dùng tự lo**: ma trận phân quyền (màn đã bỏ 2026-11-18; nhóm hàng nay do [`CheckMatrix.md`](./CheckMatrix.md) vẽ) vẽ nhóm bằng cấu kiện bảng — mỗi nhóm một `<tbody>`, hàng nhóm `<th scope="rowgroup" colspan>`. Hàng nhóm không chọn được, không đổi nền khi rê chuột, không nhận focus | [MT] `groupBy`: `mỗi nhóm một <th scope="rowgroup"> trải hết số cột…` · `nhóm có tên rỗng → nhãn là khoá chung.nhom.trong` · `số hàng dữ liệu (không tính hàng nhóm) bằng số quyền của ma trận` |
| 30 | Ma trận: ô vai trò nhận ngữ cảnh `column`, nhãn ô nêu quyền của **hàng** và vai trò của **cột**; tiêu đề cột "Quyền" rồi mỗi vai trò một cột, vai trò hệ thống kèm nhãn loại; mỗi tiêu đề là `<th scope="col">` | **Nơi dùng tự lo**: màn viết ô bằng template của mình trên bảng gốc — cấu kiện không có khái niệm "cột" | [MT] `tiêu đề cột: "Quyền" rồi mỗi vai trò một cột; vai trò hệ thống kèm nhãn loại` · `mỗi tiêu đề cột là <th scope="col">` · `ô vai trò nhận đúng ngữ cảnh column…` |
| 31 | Ma trận: tải lần đầu → `aria-busy`, tiêu đề cột vẫn có, **năm hàng chờ**, chưa ô đánh dấu nào; tải lại trên dữ liệu cũ → **giữ** hàng và ô, `aria-busy`, không quay lại hàng chờ; mọi ô đánh dấu **khoá** tới khi tải xong | **Giữ** hàng giữ chỗ (`rows` mặc định 5 — hằng của bảng, không phải hợp đồng của màn) và `loading`. **Nơi dùng tự lo:** khoá ô đánh dấu khi tải lại | [MT] `tải lần đầu → aria-busy="true", tiêu đề cột vẫn có, thân là 5 hàng chờ, chưa ô tick nào` · `tải xong → không còn aria-busy` · `tải lại trên dữ liệu cũ (sau xung đột) → GIỮ nguyên hàng và ô, aria-busy="true", không quay lại hàng chờ` · `tải lại trên dữ liệu cũ → mọi ô tick bị khoá tới khi tải xong` |
| 32 | Ma trận: `<table>` mang tên chính là `caption`; vùng cuộn bao bảng cũng mang tên đó và focus được bằng bàn phím | **Giữ**: `core-table-scroll` có `label` bắt buộc, tên bảng bằng `<caption>` ẩn thị giác hay `aria-label` do màn chọn — ma trận giữ `<caption>` để ca không đổi | [MT] `<table> mang tên là chính caption dịch từ phanQuyen.bang.caption` · `vùng cuộn bao bảng cũng mang tên caption (focus được bằng bàn phím)` |
| 33 | Ma trận: lỗi tải — một hàng `colspan` chứa `NoticeBanner` vai `danger` (bản cũ đã rút; tiêu đề `errorHeading`, thân `errorMessage`) kèm nút thử lại, `<thead>` giữ nguyên; `emptyLabel` cho ca rỗng | **Nơi dùng tự lo**: màn đặt [`Alert.md`](./Alert.md) vai `danger` trong hàng `colspan` hoặc phía trên bảng; input `errorHeading`, `errorMessage`, `retryLabel`, `emptyLabel` và output `retry` của bản cũ **bỏ** | [MP] ca hành vi lỗi và thứ tự nhóm của `ma-tran-phan-quyen.page.spec.ts`; [TB] sáu ca `trạng thái error (errorHeading / errorMessage)` — thuộc component bị xoá, hành vi chuyển lên [MP] |
| 34 | `variant` (`default`, `bordered`, `zebra`), `size` (`sm`, `md`, `lg`), `stickyHeader`, `cardLayout` của `Table` cũ — ma trận dùng `bordered`, `sm`, `stickyHeader`, tắt `cardLayout` | **Giữ** `stickyHeader` (input của `table[coreTable]`). **Bỏ có chủ đích.** `size` — một mật độ gọn duy nhất (TK-D5); `zebra` — NXT cấm kẻ sọc; `bordered` — khung do màn hay `Card` quyết; `cardLayout` — hàng 28. Ma trận dùng bảng mật độ gọn mặc định | *chưa có ca* — hình thức thuần CSS |
| 35 | Biên cứng `Table` ↔ `DataTable`: bảng tĩnh **không** sắp xếp, không phân trang, không cột ghim; muốn ba thứ đó thì dùng `DataTable`. `Table` cũ có `aria-live="polite"` khi số hàng đổi do lọc | **Hết nghĩa**: hai gộp thành một entry point, sắp xếp và cột cố định là thuộc tính tuỳ chọn. Biên mới ở mục *Khi nào dùng*. Việc đọc to kết quả chuyển về vùng báo kết quả của `core-table`; cấu kiện bảng tự đặt `role="status"` theo cùng luật | *chưa có ca* |

Việc cho `test-engineer` ở lượt thay: viết các ca *chưa có ca* ở mức màn (hàng 7, 11) và ở unit test của component mới (hàng 8, 25, 26); chuyển các ca của [DT], [DK], [TB] sang unit test của `core-table` theo bảng; đổi bộ chọn của ca [ND], [VR], [DV], [MT], [EK] — `[SỬA KHI THAY]` đã đánh dấu trong spec — **không** đổi giá trị mong đợi; ca hàng 5 và hàng 10 **không đổi trước khi người dùng duyệt**.

## Ngoại lệ so với Fiori

> Thân spec `Table` còn vài chỗ trỏ "*Độ lệch* hàng N" — đó là bảng *Độ lệch so với NXT* đã bỏ ngày 2026-11-11 khi tệp chuyển sang thứ bậc Fiori; bảng cũ đọc ở lịch sử git. Quyết định còn hiệu lực của bảng đó đã nằm trong thân spec hay trong bảng dưới; chỗ trỏ sẽ được gỡ dần khi mở mục đó ra sửa.

Chỗ CoreAndSkill khác Fiori 1.154 có chủ đích. Lý do theo bảng của [ADR-0141](../../adr/0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md) quyết định 39. Chỗ Fiori không định nghĩa mà NXT có (khung viền của khối danh sách) **không** là ngoại lệ.

| # | Chỗ | Fiori (neo) | CoreAndSkill | Lý do | Vì sao |
| --- | --- | --- | --- | --- | --- |
| 1 | Vùng báo kết quả cho trình đọc màn hình | `sap.m.Table` báo số dòng qua tên truy cập của nút tải thêm (`GrowingEnablement.js` § `LOAD_MORE_ROWS_ACC_WITH_COUNT`) | `core-table` giữ thêm **một** vùng `role="status"` báo kết quả sau mỗi lần tải — mục *Vùng báo kết quả* | `nghiep-vu` | Hành vi đã ghim bằng ca ở ba màn (hàng 17); giữ chức năng đang có — ADR-0141 quyết định 42 |

## Ngoại lệ so với NXT

Công cụ chép NXT đã gỡ theo ADR-0143. `core-table` không có hàng: nó là mã riêng, entry point NXT không có định nghĩa cột, trạng thái, tải thêm, khung (dòng *Nguồn gốc*).

| # | Chỗ | NXT ở bản chụp | CoreAndSkill | Lý do | Vì sao |
| --- | --- | --- | --- | --- | --- |
| 1 | Sắp xếp | Bấm tiêu đề đổi chiều ngay, vòng không → tăng → giảm | Tiêu đề mở menu cột, hàng "Sắp xếp theo" ba lựa chọn; `setSort` thay `toggle`, input `disableClear`, `coreSortLabels` | `fiori` | `sap.m.Column` § `headerMenu`, `QuickSortItem`; *Cần chốt* 16 |
| 2 | Thao tác trên hàng | `reveal="hover"`: thanh nổi mép phải, ẩn bằng `opacity`, `Esc` ẩn lại | Luôn hiện ở cột cuối; bỏ `reveal`, `data-reveal`, `Esc`, khối `@media (hover: hover)` | `fiori` | `sap.m.ListBase` § `itemActionCount`; mục *Cột hành động* |
| 3 | Chữ trong ô và tiêu đề cột | Ô thân và tiêu đề một dòng (`white-space: nowrap`), tiêu đề cỡ `label-sm` | Mọi ô và tiêu đề xuống dòng; tiêu đề cột `--core-typography-label-md` — lớp `core.fiori` | `fiori` | `sap.m.Text` § `wrapping`; mục *Cột* |
| 4 | Hàng chọn, hàng khi rê | Mọi hàng đổi nền khi rê hay giữ focus; hàng chọn chỉ đổi nền | Hàng không đổi nền khi rê, khi giữ focus; hàng chọn thêm vạch đáy `--core-color-border-selected` — lớp `core.fiori` | `fiori` | Horizon `ColumnListItem.less`; mục *Trạng thái* |
| 5 | Hàng cũ khi tải lại | Thân bảng mờ `opacity: 0.5` | Giữ nguyên độ đậm (`opacity: 1`) dưới lớp phủ bận của `core-table`; chặn chuột và `cursor: progress` giữ — lớp `core.fiori` | `fiori` | `sap.m.ListBase` § `enableBusyIndicator`; dòng `loading` của mục *Trạng thái* |
| 6 | Cao hàng | Ô cao đúng `--core-table-row-height`, vạch nằm trong đó — hàng đo 32px | Ô thân, ô tiêu đề và ô hàng giữ chỗ cao bằng token cộng độ dày vạch — hàng đo 33px như Fiori — lớp `core.fiori` | `fiori` | `Table.less` § `.sapUiSizeCompact .sapMListTblRow`; mục *Kích thước* |
| 7 | Chữ tên ẩn cột thao tác | Chữ trần `"Thao tác"` | `label` `null` mặc định, đọc khoá `chung.bang.thaoTac` | `nghiep-vu` | Luật F8: mọi câu hiển thị đến từ i18n |
| 8 | Nền hàng đổi | `transition: background-color 100ms` | Đổi tức thì, không chuyển động (chuyển động độ mờ khi tải lại giữ) | `fiori` | Số đo `table/seleccionar-fila`: không animation nào |
| 9 | Ô thao tác trên hàng | Ô đệm ngang `--nxt-space-inset-sm`, nút co theo ô | Ô không đệm ngang; dải nút lùi `--core-space-gap-sm` hai bên; nút không co, rộng tối thiểu `--core-size-control-lg`, cao tối thiểu `--core-size-control-md` — lớp `core.fiori`. Bề rộng cột theo `rowActionCount` là việc của `core-table` (mã riêng) | `fiori` | `Table.less` § `.sapMListTblActionsCol`, `.sapUiSizeCompact .sapMTable1ActionsCol`, `.sapMTable2ActionsCol`; `ListItemBase.less` § `.sapMLIBActions`; mục *Cột hành động* |

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-11 | Ô dữ liệu không xuống dòng, bảng cuộn ngang; xuống dòng chỉ ở cột tự gắn `.table__wrap` → cột chữ tự do xuống dòng trong trần bề rộng (`wrap`, `maxWidth`), cột định danh và cột ngắn một dòng, ô thân bảng căn đầu, hàng giãn theo nội dung | Người dùng chốt, sau khi so với SAP Fiori (*Wrapping and Truncation*; bảng responsive): xuống dòng là mặc định, cắt "…" chỉ khi có thao tác xem đủ. Chỗ chốt trong spec: mục *Cột — một dòng hay xuống dòng, bề rộng tối đa*; hàng *Chữ trong ô* ở *Độ lệch so với NXT*. Dòng nhật ký quyết định do phiên chính ghi |
| 2026-11-11 | Trần cột `wrap` đặt bằng `max-inline-size` trên ô → `inline-size` **bằng** trần (kèm sàn `min-inline-size`). Hệ quả chấp nhận: đủ chỗ thì cột `wrap` luôn rộng đúng trần, kể cả nội dung ngắn; không bọc nội dung ô | Đo trên Chrome (báo của `frontend-expert`): bảng `inline-size: 100%` làm ô Họ tên rộng 910px dù `max-inline-size` là 240px — CSS 2.1 không định nghĩa `max-width` của ô bảng. Chọn theo SAP Fiori (cột có bề rộng định sẵn là bình thường; bề rộng ổn định giữa các trang) thay vì bọc nội dung mỗi ô, vốn thêm một phần tử vào mọi ô kể cả ô `cell` của màn. Chỗ chốt: mục *Cột — một dòng hay xuống dòng, bề rộng tối đa*, dòng *Cách đạt trần* |
| 2026-11-11 | Chuỗi liền bẻ ngay bằng `overflow-wrap: anywhere` → thêm điểm ngắt tự nhiên bằng `<wbr>` sau `@`, `.`, `-`, `_`, `/`, `anywhere` còn lại làm lối cuối. Cột Vai trò của màn người dùng hạ `'lg'` → `'md'`; Email giữ `'lg'`. Không cắt "…" cho Email | Ảnh sau wrap ở khổ 1440: email rất dài bị bẻ giữa chữ (`phuon`/`g`), email thường tách hai dòng, vì ba cột `wrap` co về ~191/222/222px. Ưu tiên đọc được theo SAP. Chọn điểm ngắt vì sửa đúng chỗ xấu nhất mà không đổi chữ; chọn `<wbr>` chứ không U+200B vì U+200B bị chép theo vào bộ nhớ tạm và dán email hỏng. Hạ Vai trò vì chữ nhiều từ xuống dòng đẹp ở mọi bề rộng còn email thì không — nhường chỗ cho Email. Bỏ cắt "…": cần thao tác xem đủ mà tooltip không đủ (cảm ứng, bàn phím). Hiệu quả của hai thay đổi chưa đo — *Cần chốt* 12; điểm ngắt không làm email thường bớt tách ở dấu `-` của tên miền, chỉ bậc rộng làm được điều đó |
| 2026-11-11 | Độ mờ hàng cũ khi tải lại là biến nội bộ `--_loading-opacity` của `table-native.component.scss`, không token → token tầng `table` `--core-table-loading-opacity`, giá trị `0.9` không đổi ([`../DESIGN.md`](../DESIGN.md) §12.5) | Người dùng chốt phương án B của *Cần chốt* 10: dự án hạ nguồn chỉnh được độ mờ đang tải mà không sửa SCSS của Core. Cái giá: hàng duy nhất của §12.5 mang giá trị số thay bí danh; ghi đè nhỏ hơn `0.9` thì chữ hàng cũ có thể xuống dưới 4,5:1 |
| 2026-11-11 | Dải phân trang ẩn chỉ khi tải lần đầu (`firstLoad`, chưa có dòng) → ẩn thêm suốt khoảng hàng giữ chỗ còn hiện (`hienKhungCho`), kể cả phần giữ `minDuration` sau khi dữ liệu đã về | `frontend-expert` thêm khi dựng luật chờ một giây (`Cần chốt` 4 của `Skeleton.md`), phiên chính báo 2026-11-11: cho khớp ca tải lần đầu. Không đổi luật nào khác; hàng 2 của *Danh sách hành vi* (dải không vẽ khi đang tải lần đầu) vẫn đúng |
| 2026-11-11 | Phần tử dựng điểm ngắt `<wbr>` chưa có tên, chưa có chỗ → `BreakTextComponent` (`app-break-text`) cùng hàm `splitAtNaturalBreaks`, trong `shared/components/table/`; ô mặc định (nhánh `value`) của cột `wrap` do `core-table` tự vẽ qua nó | Kiến trúc sư chốt chỗ và tên (dòng nhật ký cùng ngày): hôm nay chỉ cột `wrap` cần, tên trung tính để dời được mà không đổi selector. `design-expert` chốt việc tự áp cho nhánh `value`: chuỗi liền ở cột `wrap` bẻ giữa chữ nếu nơi dùng quên, và nhánh `value` là đường của cột seam — nơi dùng không có template để tự đặt. Cái giá: dấu chấm, gạch nối trong chữ thường của cột `wrap` cũng thành điểm ngắt có thể dùng — chỉ dùng khi dòng đã chật, sau khoảng trắng |
| 2026-11-11 | `Cần chốt` 13 để ngỏ ba hướng cho `1lh` dưới sàn Firefox, khuyến nghị B (dòng dự phòng viết trước) → **C**, để nguyên, không việc FE; mô tả B sửa thành *không chạy* | Kiến trúc sư chốt theo uỷ quyền của người dùng (dòng nhật ký cùng ngày): dòng `var(--_pad-start)` hợp lệ lúc phân tích nên đè dự phòng, hỏng lúc tính thì về `unset`; siết dải không sửa gì cho người dùng bản cũ. Cái giá: Firefox 112–119 thấy chữ ô bảng dính vạch hàng |
| 2026-11-11 | `Cần chốt` 12 để ngỏ việc đo lại cột Email ở khổ 1440 và khả năng thêm bậc trần thứ ba rộng hơn `lg` → **không thêm bậc thứ ba**; giữ `'lg'`; đóng câu 12 | Phiên chính chốt theo uỷ quyền giao diện của người dùng, sau số đo e2e ở khổ 1440: bảng 1150,0 px, cột Email 237,2 px so với trần `lg` 320 px — cột bị bề rộng còn lại của bảng giới hạn, không phải trần, nên bậc rộng hơn không đổi gì. Email thường 2 dòng (cần ≈255–259 px để vừa một), email dài 4 dòng, cả hai ngắt sau `.` `-` `@`, không cắt giữa chữ. Xuống dòng ở điểm ngắt tự nhiên là hành vi đúng theo SAP. Cái giá: email thường còn tách hai dòng ở khổ 1440 |
| 2026-11-11 | Phân trang số (`Pagination` trong khung, chọn số dòng 10/20/50/100) → **tải thêm** "Thêm [ n / N ]", ngưỡng 20, `pageSize` của chế độ xem thành ngưỡng | Fiori Responsive Table, người dùng duyệt Q1 (lô 0b, ADR-0141 quyết định 40) |
| 2026-11-11 | Ô một dòng trừ cột `wrap`, trần `maxWidth`, căn đầu, tiêu đề một dòng, bảng cuộn ngang, cột ghim → mọi ô xuống dòng, căn giữa dọc, tiêu đề xuống dòng, bảng không cuộn ngang, cột phụ dồn xuống **dòng con** (`popinBelow`) | Fiori `sap.m.Text` `wrapping`, `sap.m.Column` `demandPopin` — Q1 |
| 2026-11-11 | Thao tác dòng hiện khi rê chuột (`reveal="hover"`), gom về ⋯ dưới `$bp-xs` → **luôn hiện**, tối đa hai nút, phần dư vào nút tràn | Fiori `ListBase.itemActionCount` |
| 2026-11-11 | Đang tải: hàng giữ chỗ lần đầu, hàng cũ mờ `--core-table-loading-opacity` khi tải lại → lớp phủ bận ba chấm trễ 1000 ms; khung giữ chỗ chỉ ở `Card` | Fiori `enableBusyIndicator`, `busyIndicatorDelay` |
| 2026-11-11 | Hàng đổi nền khi rê; hàng chọn chỉ đổi nền; tiêu đề cột kiểu `label-sm` → hàng không đổi nền; hàng chọn thêm vạch đáy; tiêu đề nền trắng chữ đậm vừa; ô định danh theo `ObjectIdentifier` | Horizon `ColumnListItem.less`, `Text.less`, `ObjectIdentifier.less` |
| 2026-11-11 | Bảng *Độ lệch so với NXT* → bảng *Ngoại lệ so với Fiori* | ADR-0139 bảng chuyển tiếp; thứ bậc Fiori → NXT |
| 2026-11-11 | Ngưỡng tải thêm là `pageSize` của chế độ xem → **cố định 20**; `pageSize` trong tài liệu chế độ xem bị bỏ qua, BE không đổi | Người dùng trả lời sau cùng: bỏ chọn số dòng, theo Fiori — khớp ADR-0141 quyết định 40 |
| 2026-11-11 | Chữ nút "Thêm" (`LOAD_MORE_DATA`) → **"Tải thêm"** qua `growingTriggerText`; tải lại sau ghi giữ số dòng → về lô đầu; `app-break-text` → bỏ; sắp xếp bấm tiêu đề đổi chiều → **menu cột** ba lựa chọn; câu "Chọn tất cả dòng đã tải" chấp nhận; lớp phủ bận là `core-busy-indicator` | Phiên chính chốt theo uỷ quyền 11/11 — thứ bậc nghiệp vụ > Fiori > NXT |
| 2026-11-12 | Tên lớp `TableNativeComponent`, `TableScrollComponent`, `SortDirective`, `SortHeaderComponent`, `RowActionsComponent`, `TablePlaceholderComponent`, `TableColumnsComponent`, `TableColumnsTriggerDirective`, `TableSelection`, `ColumnsState`, `SortState` → tên của tệp sinh `CoreTable`, `CoreTableScroll`, `CoreSort`, `CoreSortHeader`, `CoreRowActions`, `CoreTablePlaceholder`, `CoreTableColumns`, `CoreTableColumnsTrigger`, `CoreSelection`, `CoreColumnsState`, `CoreSortState`; `TableComponent<T>` → `CoreDataTable<T>` ở thư mục `data-table/`. API `core-table` thêm `hasMore`, cấu kiện thêm `coreSortLabels`; bảng ngoại lệ thêm mục *Ngoại lệ so với NXT* | Mã lô 2 nhóm Bảng đã về: cấu kiện là tệp sinh, luật đặt tên của mã riêng nhường tệp sinh (ADR-0139 quyết định 8); `hasMore` để store ẩn nút khi lô cuối thiếu dòng ([`../../quy-uoc/fe-architecture.md`](../../quy-uoc/fe-architecture.md) §2.8 luật 9). Phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-12 | Nền hàng chọn đổi có chuyển tiếp ngắn → đổi tức thì; tên ẩn cột thao tác chữ trần → khoá `chung.bang.thaoTac`; ma trận phân quyền không còn dùng `tbody[coreTablePlaceholder]` | Mã đã về (đợt 1 component); phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-12 | Cột thao tác không khai bề rộng, ô đệm theo NXT → bề rộng theo `rowActionCount` (`1` \| `2`), đích Fiori Compact 2.5rem / 4.625rem; ô không đệm, nút không co. Lớp bọc `.table__vung` cỡ tối thiểu `0` → `auto`. Trỏ tới spec `Drawer`, `Pagination` → chữ trần, hai spec đã rút | Mã đã về (FE đợt 2–3); thủ tục rút ở [`../COMPONENTS.md`](../COMPONENTS.md) §8; phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-13 | `Table` là spec của lưới danh sách duy nhất → **bị `DataGrid` thay**, chưa gỡ; nhận token mới, không nhận tính năng mới | Người dùng chốt — ADR-0145 quyết định 1, ADR-0149 quyết định 3 |
