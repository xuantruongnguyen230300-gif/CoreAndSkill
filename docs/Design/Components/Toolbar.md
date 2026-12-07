---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Toolbar

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Mã đã về (đọc 2026-11-16, lô lưới của đợt đổi giao diện). Spec viết đè ngày 2026-11-13 theo [ADR-0145](../../adr/0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md) quyết định 10, 15 và [ADR-0149](../../adr/0149-dot-nay-chi-component-dung-chung-datagrid-moi-chua-go-table-data-table-be-hang-loat-va-xuat-theo-id-tam-hoan-bo-cuc-prototype-da-duyet.md) quyết định 2, 6. Nhãn giữ `🚧` vì chưa ai mở tệp này ra đối chiếu trọn từng mục với mã; bảng dưới khai phần đã neo. Spec cũ cùng tên đã rút ngày 2026-11-10 (ô tìm sang [`Search.md`](./Search.md), nút lọc sang [`Filter.md`](./Filter.md)); `Toolbar` mới là thanh cấu hình khai báo, không kế thừa hình dạng cũ. Phần nối máy chủ của hành động hàng loạt và xuất theo id đã chọn ghi 📐 — hoãn tới lượt chuyển màn (ADR-0149 quyết định 4); **màn Người dùng hết hoãn từ 2026-11-17** ([ADR-0154](../../adr/0154-ngung-hoat-dong-la-khoa-do-quan-tri-xoa-nguoi-dung-la-xoa-mem-giu-ten-dang-nhap-mo-hang-loat-man-nguoi-dung.md) quyết định 7, 8, 10; BE đã về — đọc mã 2026-11-18, `UsersController.cs` chuỗi `[HttpPost("bulk-delete")]`, `ExportUsersCommand.cs` chuỗi `IReadOnlyList<Guid>? Ids = null`; chưa chạy với BE thật), màn khác còn hoãn; phía `Toolbar` (phạm vi `keys`, nhãn *Xuất N*) đã về. **Khung cao 52, đệm dọc 10 (người dùng duyệt bằng mắt 2026-11-23 một bản xem trước chụp từ màn thật, qua phiên chính; chỉ trên nhánh dự án) — bảng token đã đổi, mã chưa:** hàng *Chiều cao khung 52* cuối bảng dưới.

| Mục trong spec | Có thật hôm nay (đường dẫn dưới `src/FE/src/app/shared/components/toolbar/`) | Còn nợ |
| --- | --- | --- |
| Selector, output, kiểu cấu hình | `toolbar.component.ts`, chuỗi `selector: 'core-toolbar'`, chuỗi `readonly actionTriggered = output<ToolbarActionEvent>();`; `toolbar.types.ts`, chuỗi `export interface ToolbarConfig {` | — |
| Luật trạng thái hành động, phạm vi | `toolbar-actions.ts`, chuỗi `export function hanhDongKhiChon(`, chuỗi `export function phamViChon(` | — |
| Khung, hai chế độ, ô tìm, nhóm phải | `toolbar.component.html`, chuỗi `role="search"`, chuỗi `data-role="clear-selection"`, chuỗi `data-role="all-results-on"`, chuỗi `data-role="overflow"` | — |
| Gộp theo vùng chứa | `toolbar.component.scss`, chuỗi `@container (max-width: 980px)`, chuỗi `@container (max-width: 700px)` | — |
| Cài đặt cột | `toolbar-columns.component.html`, chuỗi `chung.thanhCongCu.cotLuonHien`; `column-layout.ts`, chuỗi `export function resolveColumnLayout(` | — |
| Chip tràn `+n` do `Filter` vẽ | `toolbar.component.html`, chuỗi `<div class="vung-chip"><ng-container [ngTemplateOutlet]="t" /></div>` — `Toolbar` chỉ giữ chỗ cho `chipsTemplate`, không còn phép đếm chip hay `+n` riêng (`chip-overflow.ts` đã xoá); `+n` bấm được ở [`Filter.md`](./Filter.md); ca `toolbar.component.spec.ts`, chuỗi `chip tràn không xuống hàng; Toolbar không tự vẽ +n — Filter làm chủ` | — |
| Chiều cao chip *gồm N dòng ở trang khác* | `_token.scss`, chuỗi `$chip-height: var(--core-toolbar-chip-height, 1.5rem);`; `toolbar.component.scss`, chuỗi `block-size: tp.$chip-height;`; ca `toolbar.component.spec.ts`, chuỗi `chip ở trang khác cao --core-toolbar-chip-height, mặc định 1.5rem (DESIGN.md §12.4)` | — |
| `ToolbarSelection.keys?` | `toolbar.types.ts`, chuỗi `readonly keys?: readonly (string \| number)[];` | — |
| Token tầng component | `_token.scss`, chuỗi `--core-toolbar-padding-inline` | — |
| Vùng chế độ xem: tên ngắn hiện đủ chữ, tên dài cắt `…` ở trần token | `toolbar.component.scss`, chuỗi `max-inline-size: tp.$view-max-width;`; `_token.scss`, chuỗi `$view-max-width: var(--core-toolbar-view-max-width,`; `view-manager/src/view-manager.css`, chuỗi `Nút KHÔNG đặt` (nút không còn `max-inline-size: 100%` — phần trăm vòng với lề đầu âm cắt tên ngắn thành "Tiêu ch…"); ca `toolbar.che-do-xem.spec.ts`, chuỗi `tên ngắn "Tiêu chuẩn" hiển thị đủ chữ, không bị cắt` | — |
| Harness | `toolbar.harness.ts`, chuỗi `export class ToolbarHarness` | — |
| Khoá dịch | `src/FE/public/i18n/vi.json`, chuỗi `"ghiChuTatCa"`, chuỗi `"hangLoatVuotTran"` | Câu chưa ai duyệt riêng — `Cần chốt` 4 |
| Ca kiểm | `toolbar.component.spec.ts`, chuỗi `'chế độ chọn theo khoá: đổi nội dung, ô tìm ẩn, Xuất N mang khoá'` | — |
| Liên kết phụ `config.links` trong menu `…` (người dùng chốt 2026-11-16) | `toolbar.types.ts`, chuỗi `export interface ToolbarLink {`, chuỗi `readonly links?: readonly ToolbarLink[];`; `toolbar.component.html`, chuỗi `[routerLink]="l.route"`, chuỗi `<div coreMenu [attr.aria-label]="'chung.thanhCongCu.menu' \| translate">`, chuỗi `@if (phu().length && lienKet().length) {` (vạch ngăn chỉ khi cả hai nhóm có mục); `toolbar.component.ts`, chuỗi `protected readonly coNutTran = computed(`; `toolbar.component.scss`, chuỗi `.nut-tran--gop {` (chỉ có mục gộp thì nút `…` hiện khi ≤ 980px); `toolbar.harness.ts`, chuỗi `async getOverflowLinks()`, chuỗi `async clickLink(id: string)`, chuỗi `async isOverflowVisible()`; ca `toolbar.component.spec.ts`, chuỗi `nút … đứng sau Cài đặt cột, ngay trước vạch ngăn dẫn tới nút chính`, chuỗi `chọn liên kết là điều hướng thật của router, không phát actionTriggered` | — |
| Nhãn truy cập của ô tìm | `toolbar.types.ts`, chuỗi `readonly search?: { readonly placeholderKey: string; readonly labelKey?: string };`; `toolbar.component.html`, chuỗi `tim.labelKey ?? tim.placeholderKey`; ca `toolbar.component.spec.ts`, chuỗi `nhãn truy cập của ô tìm: labelKey, thiếu thì placeholderKey` | — |
| Khổ hẹp: vùng chế độ xem co lại, ≤ 520px chỉ còn mũi tên; ô tìm giữ sàn (mục *Responsive*; viết 2026-11-17) | Có một phần (đọc mã 2026-11-17): `toolbar.component.scss`, chuỗi `flex: 0 10 auto;` ở `.vung-xem {` — vùng chế độ xem co được, sửa sau lần đo 2026-11-16 thấy ở 390px nó đè nút Cài đặt bảng; sàn ô tìm `min-inline-size: tp.$search-min-width;` đọc `--core-toolbar-search-min-width` (`_token.scss`, chuỗi `$search-min-width: var(--core-toolbar-search-min-width, 6.25rem);`) — token có hàng ở `DESIGN.md` §12.4 (`toolbar-search-min-width`, thêm 2026-11-17; chưa duyệt bằng mắt); nút chế độ xem chỉ còn mũi tên ở ≤ 520px đã có — `view-manager/src/view-manager.css` (cạnh thư mục `toolbar/`), chuỗi `@container core-toolbar (max-width: 520px)` (đọc mã 2026-11-17). **Chưa có:** vùng chip co về chỉ còn `+n` ở ≤ 520px — `toolbar.component.scss`, chuỗi `.vung-chip {` chỉ co và cắt (`overflow: hidden`). Nợ đo 2026-11-17 là chip chỉ đọc `core-chip-khoa` của đơn vị bị cắt còn chữ đầu ở 390px (vùng chip rộng 19px); chip đó **đã bỏ khỏi hai màn danh sách ngày 2026-11-17** (mục *Biến thể*, đoạn *Chip đơn vị*), nên vùng chip chỉ còn chip gỡ được của `Filter`. **Nợ còn nguyên:** đo 390px 2026-11-17 với một điều kiện lọc, chip gỡ được vẫn lộ một mảnh bị cắt cạnh nút Cài đặt bảng, chưa gộp thành `+n` | Vùng chip ≤ 520px theo mục *Responsive* khi có chip gỡ được (chip do `Filter` vẽ, gộp `+n`); ca e2e 390px "không phần tử nào của thanh chồng lên nhau" — `frontend-expert`, `test-engineer` |
| Hộp Cài đặt bảng dùng ô tick, cột ô tick thẳng hàng (mục *API*, dòng `columnLayout`; viết 2026-11-17) | Có (đọc mã 2026-11-17): `toolbar-columns.component.html`, chuỗi `<core-checkbox` trong chuỗi `<div class="danh-sach">`, không còn `core-switch` — sửa sau lần đo 2026-11-16 thấy cột công tắc răng cưa | Chưa đo lại bằng trình duyệt; cột `locked` là ô đã chọn `readonly` — `test-engineer` kiểm |
| Nhãn mở thêm bước kết thúc `…` (bảng dịch hàng 42; người dùng chốt 2026-11-16) | `src/FE/public/i18n/vi.json`, chuỗi `"nhap": "Nhập",` — khoá mặc định không có `…`; nút chính của ba màn đọc `"Thêm mới"` — không `…`, ngoại lệ có tên của hàng 42 (người dùng chốt 2026-11-17, mục *Nhãn mở thêm bước kết thúc bằng `…`*): `src/FE/public/i18n/vi.json`, chuỗi `"them": "Thêm mới"` (cho `nguoiDung.hanhDong`, `vaiTro.hanhDong`), chuỗi `"tao": "Thêm mới"` (`donVi.hanhDong`); ca `platform/config/nhan-nut-hop-nhap.spec.ts`, chuỗi `nút chính của ba màn là "Thêm mới"` | Không còn nợ: nút Nhập chỉ icon dùng `chung.thanhCongCu.nhap` "Nhập" (không `…`) cho tooltip, tên truy cập; mục gộp ở menu `…` dùng khoá riêng `chung.thanhCongCu.nhapGop` "Nhập…" (`src/FE/public/i18n/vi.json`, chuỗi `"nhapGop": "Nhập…"`; đọc mã 2026-11-18) |
| Xuất, Nhập hiển thị chỉ icon hay chữ — `display` (người dùng chốt 2026-11-17; mục *Biến thể*, *API*) | `toolbar.types.ts`, chuỗi `export interface ToolbarSecondaryAction extends ToolbarAction {`, chuỗi `readonly display?: 'icon' | 'label';`; `toolbar-actions.ts`, chuỗi `iconOnly`; `toolbar.component.html`, chuỗi `data-display="icon"`; ca `toolbar-actions.spec.ts`, chuỗi `display: Xuất mặc định chỉ icon, Nhập mặc định chữ`; ca `toolbar.component.spec.ts`, chuỗi `Xuất chỉ icon: tên truy cập và tooltip là nhãn` | Đã xem ảnh chụp 1440 và 390, sáng và tối (lượt 2026-11-17, ảnh không lưu trong git); người dùng chưa duyệt bằng mắt — người dùng, rồi `test-engineer` đo lại khi có đợt kiểm kế. Mặc định của `import` đổi sang `'icon'` (người dùng chốt 2026-11-18) — ca *Nhập mặc định chữ* phải viết lại — `frontend-expert` |
| Xuất N vượt trần `bulkLimit` thì vô hiệu (ADR-0154 quyết định 10; viết 2026-11-17) 🚧 | Có (đọc mã 2026-11-17): `toolbar-actions.ts`, hàm `hanhDongKhiChon` — chuỗi `chung.thanhCongCu.xuatVuotTran` ở nhánh `export` chọn theo khoá, điều kiện `ctx.bulkLimit !== null && s.count > ctx.bulkLimit`; nhánh `allResults` không áp trần; ca `toolbar-actions.spec.ts`, chuỗi `Xuất N vượt bulkLimit: vô hiệu, lý do xuatVuotTran mang trần; đúng trần thì dùng được`, chuỗi `allResults không áp trần: Xuất theo bộ lọc dù count vượt bulkLimit`; ca `toolbar.component.spec.ts`, chuỗi `Xuất N vượt bulkLimit: vô hiệu kèm lý do; bấm không phát; allResults thì dùng được`; khoá `src/FE/public/i18n/vi.json`, chuỗi `"xuatVuotTran":` | Nơi dùng nối `bulkLimit` thật cho màn có `bySelection` — màn Người dùng (BE chưa về) — `frontend-expert` khi BE về |
| Hộp xác nhận hàng loạt: tiêu đề + mô tả hậu quả, mức hộp suy từ `variant`, dùng `DialogService.confirm` chung (người dùng chốt 2026-11-17; mục *Biến thể*, *API*; viết 2026-11-17) 🚧 | Có (đọc mã 2026-11-17): `toolbar.component.ts`, chuỗi `private readonly hopThoai = inject(DialogService);`, chuỗi `severity: a.confirmSeverity ?? 'warning',`, chuỗi `message: a.confirmMessageKey ? this.i18n.instant(a.confirmMessageKey, { n }) : '',` (không còn `CoreDialog`, `tone`); `toolbar-actions.ts`, chuỗi `confirmSeverity: bulk?.confirmKey ? (bulk.variant === 'danger' ? 'danger' : 'warning') : null,`; `toolbar.types.ts`, chuỗi `readonly confirmMessageKey?: string;`; ca `toolbar-actions.spec.ts`, chuỗi `danger có confirmKey → danger; neutral có confirmKey → warning; neutral không confirmKey → không hỏi`; ca `toolbar.component.spec.ts`, chuỗi `neutral có confirmKey: hộp warning, mô tả hậu quả từ confirmMessageKey nhận {{n}}, nút xác nhận primary; xác nhận thì phát`, chuỗi `hộp xác nhận danger: mức danger, mô tả rỗng khi không khai confirmMessageKey`, chuỗi `neutral không confirmKey: gửi ngay, không hộp` | Phía `Toolbar` xong. Nơi dùng chưa khai `confirmMessageKey` thật — màn Người dùng (BE chưa về). `Dialog.md` còn mô tả `DialogService.confirm` là hộp sinh `tone` trong khi mã đã nhận `severity` (đọc mã 2026-11-17: `dialog-host/dialog.service.ts`, chuỗi `confirm(cauHinh: DialogConfirmConfig)`) — `design-expert` |
| `export.bySelection`: cột chọn và *Xuất N* cho màn chỉ có Xuất (người dùng chốt 2026-11-17; mục *Biến thể*, *API*; viết 2026-11-17) 🚧 | Có (đọc mã 2026-11-17): `toolbar.types.ts`, chuỗi `readonly bySelection?: boolean;`; `toolbar-actions.ts`, chuỗi `if (x && !x.hidden && x.bySelection) {` (chế độ chọn chỉ vẽ `export` khi bật); `data-grid/data-grid-columns.ts`, chuỗi `config.export.bySelection === true` trong hàm `coCotChon`; ca `toolbar-actions.spec.ts`, chuỗi `không bật bySelection (mặc định): chế độ chọn KHÔNG vẽ export, hàng loạt vẫn có`; ca `toolbar.component.spec.ts`, chuỗi `chế độ chọn không vẽ Xuất khi export.bySelection tắt; chế độ thường vẫn có Xuất`; ca `data-grid.component.spec.ts`, chuỗi `chỉ export.bySelection (không bulk): có cột chọn`; ca `data-grid-columns.spec.ts`, chuỗi `coCotChon: bulk có mục hiện, hoặc export hiện kèm bySelection`; trưng bày `platform/trung-bay/components/mau-data-grid/mau-data-grid.component.ts`, chuỗi `toolbarChiXuat` | Màn Người dùng (có `export`, chưa có hành động hàng loạt) **chưa khai** `bySelection` — chờ BE nhận phạm vi khoá cho Xuất; màn Vai trò, Đơn vị không khai |
| Chọn định dạng Xuất từ `formats` (ADR-0158 quyết định 33; mục *Biến thể*, đoạn *Chọn định dạng Xuất*; viết 2026-11-17) 🚧 **có mã, test chưa chạy** | **Có** (đọc mã 2026-11-17): `toolbar.types.ts`, chuỗi `export interface ToolbarExportFormat {`, chuỗi `readonly format?: string;`; mục gộp ở menu `…`: `toolbar-actions.ts`, chuỗi `gopKey: 'chung.thanhCongCu.xuatDinhDang',`; mũi tên ▾: `toolbar.component.html`, chuỗi `<core-icon name="slim-arrow-down" size="sm" class="mui-ten" />`; harness: `toolbar.harness.ts`, chuỗi `async chooseExportFormat(id: string)` | Chạy test, đo 1440 và 390 — `test-engineer`; lật ✅ khi đối chiếu trọn |
| Nút Nhập chỉ icon mở `ImportDialog` (người dùng chốt 2026-11-18; mục *Biến thể*, đoạn *Nút Nhập chỉ icon*) 🚧 **có mã, test chưa chạy** | **Có** (đọc mã 2026-11-18): icon `toolbar-actions.ts`, chuỗi `import: 'upload',`; nhãn mục gộp riêng `toolbar-actions.ts`, chuỗi `const KHOA_NHAP_GOP = 'chung.thanhCongCu.nhapGop';`, trường `ToolbarActionView.labelGop` — chuỗi `readonly labelGop: KhoaDich;`; câu ở `src/FE/public/i18n/vi.json`, chuỗi `"nhapGop": "Nhập…"`. Không còn `importAction` (không chuỗi `importAction` nào dưới `toolbar/` ngoài tệp ca). Luồng: `src/FE/src/app/shared/services/nhap-tep.service.ts`, chuỗi `export class NhapTepService`; hộp: [`ImportDialog.md`](./ImportDialog.md) | Chạy test — `test-engineer`; lật ✅ khi đối chiếu trọn |
| Bộ Pastel — `attached` không vẽ nền (mục *Trạng thái*, dòng `default`) | **Có** (đọc mã 2026-11-23): `toolbar/_token.scss`, chuỗi `$attached-bg: var(--core-toolbar-attached-bg, var(--core-color-bg-transparent));`; `toolbar.component.scss`, chuỗi `:host([data-placement='attached']) .khung {` mang `background-color: tp.$attached-bg;`; `standalone` giữ `$bg` | Chưa chạy test — `test-engineer` |
| Chiều cao khung 52, đệm dọc 10, cả hai chế độ (người dùng duyệt 2026-11-23; mục *Kích thước*) | **Chưa** (đọc mã 2026-11-23): CSS sinh `src/FE/src/styles/sinh-ngu-nghia.css`, chuỗi `--core-layout-toolbar-height: var(--core-size-44);`; khung không đệm dọc, control căn giữa — `toolbar.component.scss`, chuỗi `padding-inline: tp.$padding-inline;` ở khối `.khung {`, không có `padding-block`; `_token.scss` chưa có `--core-toolbar-padding-block`. Ca đo chiều cao đọc token, không ghim số: `toolbar.component.spec.ts`, chuỗi `ổn định bố cục: khung cao cố định bằng --core-layout-toolbar-height ở cả hai chế độ, kể cả có chip` | Phát lại CSS sinh (`--core-size-52`); thêm `$padding-block` đọc `--core-toolbar-padding-block` (mặc định `0.625rem`, [`../DESIGN.md`](../DESIGN.md) §12.4) — `frontend-expert`; đo lại 1440 và 390 ở hai chế độ — `test-engineer` |

**Nền:** tự dựng, HTML thuần; `@angular/cdk/testing` cho harness; menu `…` là [`Menu.md`](./Menu.md), hộp xác nhận là [`Dialog.md`](./Dialog.md), ô tìm là [`Search.md`](./Search.md) — không hành vi khó nào phải tự viết.

**Mốc nguồn:** HIG `toolbars` (đọc 2026-11-16), `pull-down-buttons` cho nút Xuất mở menu định dạng (đọc 2026-11-17); giá trị: bản xem trước đã duyệt 2026-11-13, khối "Toolbar core-toolbar"; token: `--core-toolbar-*`.

---

## Mục đích

Một thanh công cụ cao cố định, nhận cấu hình khai báo trung tính nghiệp vụ, gom tìm, lọc, chế độ xem, cài đặt cột, hành động chính, Nhập, Xuất và hành động hàng loạt của một danh sách.

## Khi nào dùng / khi nào KHÔNG dùng

| Dùng | Không dùng |
| --- | --- |
| Đầu khung [`DataGrid.md`](./DataGrid.md) — `DataGrid` ghép nó | 🛑 Tiêu đề, đường dẫn, mô tả trang → [`PageHeader.md`](./PageHeader.md); nút chính của màn danh sách nằm ở `Toolbar`, không ở đầu trang |
| Dải điều khiển của một danh sách khác cần cùng bộ hành động, đứng độc lập (`placement="standalone"`) | 🛑 Chuyển giữa các phần nội dung → [`Tabs.md`](./Tabs.md); chuyển chế độ hiển thị loại trừ nhau → [`Segmented.md`](./Segmented.md) |
| Hành động hàng loạt khi đang chọn nhiều dòng | 🛑 Đổi trang → [`Pagination.md`](./Pagination.md); thanh đầu ứng dụng → [`AppShell.md`](./AppShell.md); hành động trên **một** dòng → cột hành động của [`DataGrid.md`](./DataGrid.md) |
| | 🛑 Ô tìm đứng riêng ngoài danh sách → [`Search.md`](./Search.md) |
| Một lối tắt phụ sang trang khác có liên quan tới danh sách — `config.links`, trong menu `…` | 🛑 Điều hướng chính của ứng dụng → [`AppShell.md`](./AppShell.md); hành động trên dữ liệu của danh sách → `primary`, `import`, `export`, `bulk` — liên kết không phát `actionTriggered` |

## Biến thể

Không có biến thể. Một khung cao cố định, hai chế độ nội dung — chế độ chỉ **đổi nội dung bên trong**, không thêm hàng (ADR-0145 quyết định 15).

| Chế độ | Nội dung, trái → phải |
| --- | --- |
| Thường | Ô tìm · nút Bộ lọc (kèm số điều kiện) · chế độ xem · chip điều kiện — rồi nhóm phải: Nhập · Xuất · hành động hàng loạt · Cài đặt cột · nút `…` · vạch ngăn · **nút chính** |
| Chọn | *Bỏ chọn* · "N đã chọn" · chip *gồm N dòng ở trang khác* · dải *Chọn tất cả N kết quả* hay ghi chú — rồi nhóm phải: Xuất (chỉ khi `export.bySelection` bật) · hành động hàng loạt. Ô tìm ẩn tới khi bỏ chọn; nền `--core-color-bg-selected` |

Ở chế độ chọn, Xuất áp đúng các dòng đã chọn — nhãn *Xuất N*, phạm vi `keys`; không chọn, hay đã bấm *Chọn tất cả N kết quả* (`allResults`), thì Xuất theo bộ lọc hiện tại. Người dùng chốt: [ADR-0148](../../adr/0148-co-dong-chon-thi-xuat-dung-cac-id-da-chon-khong-chon-thi-xuat-theo-bo-loc-chon-tat-ca-n-ket-qua-van-theo-bo-loc.md) quyết định 1 sửa ADR-0145 quyết định 8; nối máy chủ 🚧 — màn Người dùng theo [ADR-0154](../../adr/0154-ngung-hoat-dong-la-khoa-do-quan-tri-xoa-nguoi-dung-la-xoa-mem-giu-ten-dang-nhap-mo-hang-loat-man-nguoi-dung.md) quyết định 10 (BE đã về, đọc mã 2026-11-18, chưa chạy với BE thật), màn khác còn hoãn. **Trần (🚧 mã đã về 2026-11-17):** chọn theo khoá vượt `bulkLimit` thì *Xuất N* vô hiệu, lý do `chung.thanhCongCu.xuatVuotTran` mang `{{tran}}` = `bulkLimit`; ở `allResults` không áp — xuất theo bộ lọc, không gửi `ids`. Hôm nay hai trần (hàng loạt, xuất) cùng 100 nên dùng chung một input; có ngày khác nhau thì thêm input riêng.

**`export.bySelection`** (người dùng chốt 2026-11-17; 🚧 mã đã về): xuất theo dòng chọn là tuỳ chọn của màn, mặc định `false` — màn không khai thì `export` chỉ ở chế độ thường (theo bộ lọc) và không vào chế độ chọn nhờ Xuất. `bySelection: true` làm hai việc: chế độ chọn vẽ *Xuất N* (phạm vi `keys`, luật trần ở trên), và `DataGrid` dựng **cột chọn** dù không có hành động hàng loạt nào hiện — để người chỉ có quyền Xuất vẫn chọn dòng được ([`DataGrid.md`](./DataGrid.md) mục *Chọn nhiều dòng*). `export.hidden` thiếu quyền thì `bySelection` không có tác dụng: không `export` hiện thì không *Xuất N*, không cột chọn từ vế này. Nơi dùng khai cờ này chỉ khi BE nhận phạm vi theo khoá cho Xuất.

**Nút Xuất chỉ icon** (người dùng chốt 2026-11-17): ở chế độ thường, `export` hiện **chỉ icon** `download` cỡ `--core-size-control-md`, kiểu `ghost` cùng họ với Cài đặt bảng và nút `…`; chữ "Xuất" hiện ở [`Tooltip.md`](./Tooltip.md) khi rê và khi focus (LW2, bảng dịch hàng 43). Nút mang `aria-label` và `coreTooltip` **cùng chữ** — nhãn `labelKey`; khi vô hiệu, tooltip là nhãn rồi lý do ("Xuất — Không có dòng nào để xuất."). Cấu hình được: `export.display` (và `import.display`) nhận `'icon'` hay `'label'` — mặc định `export` là `'icon'`, `import` cũng `'icon'` từ 2026-11-18; `'label'` là nút chữ kiểu `secondary` như trước. Chế độ chọn **luôn có chữ** cho `export` — nhãn *Xuất N* mang số lượng, icon một mình không nói được. Hẹp (≤ 980px) vẫn gộp vào menu `…` như cũ, mục menu luôn có chữ. Nút chính (`primary`) và hành động hàng loạt không có `display`: chữ đầy đủ (hàng 39, 45).

**Chọn định dạng Xuất** (ADR-0158 quyết định 33; 🚧 có mã, test chưa chạy — bảng đầu tệp). `export.formats` là danh sách `ToolbarExportFormat` (`id`, `labelKey`) theo thứ tự nơi dùng khai.

| Số định dạng khai | Nút Xuất ở > 980px, và ở chế độ chọn ở mọi bề rộng | Ở ≤ 980px, chế độ thường (Xuất gộp vào menu `…`) |
| --- | --- | --- |
| Không khai, hay một | Như hôm nay: bấm là phát ngay | Một mục *Xuất*, như hôm nay |
| Từ hai | Bấm, `Enter`, `Space`, `↓` mở [`Menu.md`](./Menu.md) neo vào nút. Mỗi định dạng một mục, nhãn từ `labelKey`, theo thứ tự `formats`; không icon, không vạch ngăn, không dấu chọn — đây là menu lệnh, không phải lựa chọn được nhớ. Chọn một mục thì menu đóng, focus về nút Xuất, rồi `actionTriggered` phát với `format` là `id` của mục đó | **Mỗi định dạng một mục**, nhãn `chung.thanhCongCu.xuatDinhDang` (*Xuất {{dinhDang}}*), đứng liền nhau đúng chỗ của Xuất trong nhóm gộp, theo thứ tự `formats`. Không menu con: [`Menu.md`](./Menu.md) cấm menu nhiều cấp (hàng 61 bảng dịch) |

- **Từ hai định dạng**, nút Xuất vẫn chỉ icon `download`, `ghost`, chữ ở `Tooltip` (`display: 'icon'` mặc định), và **thêm một mũi tên nhỏ** `slim-arrow-down` bên phải icon: nút kéo xuống báo trước là bấm sẽ mở menu, không tải ngay (người dùng chốt 2026-11-17, *Cần chốt* 11). **Không khai hay một định dạng**: nút vuông chỉ icon như hôm nay, không mũi tên. Tooltip đóng khi menu mở. Chế độ chọn giữ nút chữ *Xuất N*; khi có từ hai định dạng, nút đó cũng mang mũi tên ▾ sau chữ và mở cùng menu. **Mọi nút mở menu định dạng có cùng dấu hiệu ▾**, có chữ hay chỉ icon (phiên chính chấp nhận 2026-11-17, theo mã `frontend-expert` đã dựng).
- Áp như nhau cho Xuất theo bộ lọc, *Xuất N* (`keys`) và *Xuất* ở `allResults`. `scope` vẫn suy như hôm nay; `format` đi kèm.
- Mục định dạng chạy ngay nên **không** `…` (hàng 42). Ở menu `…`, nhãn mục ghép động từ với tên định dạng qua một khoá có tham số, không ghép chuỗi trong mã.

**Nút Nhập chỉ icon** (người dùng chốt 2026-11-18 sau khi thử tay; 🚧 có mã, test chưa chạy — hàng *Nút Nhập chỉ icon mở `ImportDialog`* của bảng đầu tệp). `import` vẽ như Xuất một định dạng: **chỉ icon** `upload`, kiểu `ghost`, cỡ `--core-size-control-md`; `aria-label` và [`Tooltip.md`](./Tooltip.md) cùng chữ nhãn `labelKey` (mặc định `chung.thanhCongCu.nhap` — "Nhập", không `…` vì nút chỉ icon, hàng 42). Không menu, không ▾. Bấm thì `actionTriggered` `{ id: import.id, scope: { kind: 'none' } }`; nơi dùng mở [`ImportDialog.md`](./ImportDialog.md) qua luồng nhập. `display` mặc định của `import` là `'icon'`; `'label'` vẫn khai được.

- ≤ 980px: một mục *Nhập…* trong menu `…` đúng chỗ của Nhập trong nhóm gộp — mục có chữ mở một hộp nhập nên mang `…` (hàng 42). Nhãn mục gộp là khoá riêng `chung.thanhCongCu.nhapGop`, đi qua trường `labelGop` của khung nhìn hành động (`ToolbarActionView`) — nút chỉ icon và mục gộp cần hai chữ khác nhau.
- `Toolbar` không giữ ô chọn tệp, không biết đuôi tệp nhận: ô chọn tệp là phần riêng của `ImportDialog`.

#### Nhập từ tệp — luồng của nơi dùng

Không phải mã của `Toolbar`: đây là luồng nhập dùng chung (ADR-0158 quyết định 19), `NhapTepService` ở `shared/services/`, đặt ở đây vì nó bắt đầu từ nút Nhập. Trang chỉ khai cấu hình — khai báo trường, nguồn (kèm `limits` tuỳ chọn), đuôi nhận — cộng lệnh tải lại lưới giữ trang.

| Bước | Giao diện |
| --- | --- |
| Bấm Nhập | Mở [`ImportDialog.md`](./ImportDialog.md). Chọn tệp, tải tệp mẫu, lỗi cả tệp, chờ trong lúc nhập: đều trong hộp |
| Xong, không dòng lỗi | Hộp đóng; lưới tải lại, giữ trang. Toast `thanhCong` `chung.nhapTep.daThem`. Tệp có cột bị bỏ qua thì dùng toast có dòng `details` thay toast này (hàng dưới) để tên cột nằm trong toast |
| Xong, có dòng lỗi hay có cột bị bỏ qua | Hộp đóng; lưới tải lại nếu có dòng được thêm. Toast `canhBao` khi có dòng lỗi, `thongTin` khi chỉ có cột bị bỏ qua (có thật, `src/FE/src/app/shared/services/nhap-tep.service.ts`, chuỗi `this.toast.canhBao(tieuDe, tuyChon)`), có dòng `details` và nút hành động, không lấy focus: `summary` `chung.nhapTep.ketQua` (*Đã thêm N · M dòng lỗi*) khi có dòng lỗi, `chung.nhapTep.daThem` khi chỉ có cột bị bỏ qua; `details` `chung.nhapTep.cotBoQua` khi `ignoredColumns` không rỗng; nút hành động `chung.nhapTep.taiDongLoi` khi có dòng lỗi **và** kết quả có `resultFileId` **và** nguồn có `downloadResultFile`. Tải hay không do người dùng; **từ 2026-11-18 toast tự tắt sau 10 giây** (mọi toast có nút hành động), không còn ở lại tới khi đóng — [`Toast.md`](./Toast.md) *Cần chốt* 15 |
| Huỷ | Hộp đóng, không gì đổi |

Lỗi cả tệp hiện dưới ô Tệp của `ImportDialog`, không bằng hộp thông báo; câu `loi.CORE.IMPORT.COLUMNS_MISMATCH` dùng khối tuỳ chọn `[[ … ]]` (`src/FE/src/app/core/http/dich-loi.ts`, chuỗi `export function giaiKhoiTuyChon(cau: string): string {`; cú pháp ở [`../../wiki-core/fe/08-i18n.md`](../../wiki-core/fe/08-i18n.md) §5.1). Tệp dòng lỗi gồm đúng các cột của tệp mẫu cộng cột *Lỗi*; định dạng và tên tệp do kiến trúc sư chốt (ADR-0158). Câu của hộp ở `ImportDialog.md` *Khoá i18n*; câu của toast kết quả:

| Khoá | Câu | Dùng ở |
| --- | --- | --- |
| `chung.thanhCongCu.nhap` · `.nhapGop` | Nhập (có sẵn) · Nhập… | Tooltip, tên truy cập của nút Nhập chỉ icon · mục Nhập ở menu `…` |
| `chung.nhapTep.daThem` | Đã thêm {{n}} dòng. | Toast xong, không dòng lỗi |
| `chung.nhapTep.ketQua` | Đã thêm {{n}} dòng · {{m}} dòng lỗi | `summary` toast có nút hành động |
| `chung.nhapTep.cotBoQua` | Bỏ qua các cột không nhận ra: {{cot}}. | `details` toast có nút hành động; `cot` là `ignoredColumns` đúng chữ trong tệp, nối bằng hàm danh sách của [`Format.md`](./Format.md) |
| `chung.nhapTep.taiDongLoi` | Tải dòng lỗi | Nút hành động của toast |

**Chip đơn vị** (người dùng chốt 2026-11-17): `Toolbar` của hai màn Người dùng và Vai trò **không còn** chip chỉ đọc "Đơn vị: …" — tên đơn vị đã ở thanh trên cùng ([`AppShell.md`](./AppShell.md), thương hiệu). Khe `chipsTemplate` chỉ chứa chip điều kiện gỡ được do `Filter` vẽ, và nơi dùng truyền `null` khi không có điều kiện nào.

**Chip khoá** 🚧 *(đọc mã 2026-11-18, chưa chạy test)*: bỏ chip đơn vị không có nghĩa khe `chipsTemplate` hết chỗ cho chip chỉ đọc — điều kiện hệ thống áp mà người dùng không gỡ được vẫn hiện thành chip khoá, `Toolbar` chỉ giữ chỗ, không vẽ. Mã đã có: `core-chip-khoa` ở `src/FE/src/app/shared/components/list-view/chip-khoa.component.ts`, chuỗi `selector: 'core-chip-khoa'`, đứng trước `core-filter-chips`; nơi dùng đầu tiên là màn Nhật ký hoạt động, chip khoảng thời gian — `src/FE/src/app/platform/quan-tri/nhat-ky-hoat-dong/pages/danh-sach/danh-sach-nhat-ky.page.html`, chuỗi `<core-chip-khoa [chips]="loc.chipCoDinh()" />`. Luật của chip (phần tử, lý do khoá, thứ tự, "Xoá bộ lọc" không gỡ nó) ở [`Filter.md`](./Filter.md) mục *Chip chỉ đọc của Filter*.

Mục nào của cấu hình không khai, hay `hidden`, thì **không vẽ** và nhóm co lại — không để lỗ trống. Nút `…` cũng theo luật đó: không còn mục nào để đặt trong menu thì không vẽ nút, không giữ khe.

### Menu `…` và liên kết phụ

Một menu `…` làm hai việc — gộp hành động khi hẹp và mang liên kết phụ — thay vì hai nút. Liên kết phụ (`config.links`) là lối tắt sang một **trang khác có liên quan** tới danh sách (ví dụ từ danh sách đối tượng sang trang cấu hình đi kèm của nó): không phải hành động trên dữ liệu của danh sách, không đổi trạng thái danh sách, nên không thuộc `primary`, `import`, `export`, `bulk`. Menu là [`Menu.md`](./Menu.md) lớp theo template; mục liên kết là kiểu *mục liên kết* của spec đó.

| Bề rộng vùng chứa | Nút `…` | Nội dung menu |
| --- | --- | --- |
| > 980px | Chỉ vẽ khi có ít nhất một liên kết không `hidden` | Liên kết phụ, theo thứ tự mảng `links` |
| ≤ 980px | Vẽ khi có mục gộp (Nhập, Xuất, hành động hàng loạt đang hiện) hay có liên kết hiện | Mục gộp theo thứ tự nhóm phải — Nhập là một mục *Nhập…*; Xuất khai từ hai định dạng thì thành một mục mỗi định dạng (mục *Biến thể*); rồi — **chỉ khi cả hai nhóm đều có mục** — một vạch ngăn; rồi liên kết phụ |

- **Một chỗ ở mọi bề rộng:** nút `…` đứng sau Cài đặt cột, ngay trước vạch ngăn dẫn tới nút chính, nên nó không nhảy chỗ khi bề rộng vượt 980px. Vạch ngăn trước nút chính vẽ khi nhóm phải có mục nào khác ngoài nút chính — kể cả khi mục đó chỉ là nút `…`.
- Chế độ chọn không vẽ nút `…` và không mang liên kết phụ: lối đi sang trang khác không liên quan tới dòng đang chọn, và dải chọn đã đủ chật.
- Mục liên kết chỉ mang nhãn (`labelKey`), không icon: chưa màn nào đặt hành động và liên kết chung một menu; có `icon` khi có nơi dùng.

### Nhãn mở thêm bước kết thúc bằng `…`

Hàng 42 của bảng dịch (`buttons`, `menus`; người dùng chốt 2026-11-16): nhãn nút hay mục menu mở một hộp thoại, hay cần người dùng nhập, chọn thêm trước khi thao tác chạy xong, kết thúc bằng dấu `…` — **ngay trong giá trị khoá dịch**.

- `Toolbar` không nối `…` vào chữ: nó không biết hành động của màn mở gì. Nơi dùng ghi `…` vào giá trị khoá của `labelKey` — `primary`, `export`, `bulk` — khi hành động mở hộp thoại nhập, chọn tệp hay chọn thêm — trừ nút chính (dòng dưới). Nút Nhập chỉ icon nên `chung.thanhCongCu.nhap` là "Nhập", không `…`; mục Nhập ở menu `…` có chữ và mở hộp nhập nên dùng khoá riêng `chung.thanhCongCu.nhapGop` "Nhập…".
- **Ngoại lệ có tên của hàng 42 (người dùng chốt 2026-11-17): nút chính (`primary`) mang nhãn "Thêm mới", không `…`**, ở mọi màn danh sách — một nhãn một nghĩa; hộp thoại nó mở nêu đối tượng ở tiêu đề ("Thêm người dùng", "Thêm vai trò", "Tạo đơn vị"). Mục Nhập ở menu `…` giữ `…` (`chung.thanhCongCu.nhapGop`).
- Không áp cho hành động chạy ngay: Xuất theo bộ lọc hay theo dòng chọn, Bỏ chọn; không áp cho nút chỉ icon không có nhãn thấy được (Cài đặt cột, nút `…` của menu). Mục liên kết phụ điều hướng sang trang khác không mang `…` — chúng không là thao tác chờ nhập.
- Chữ `…` là một ký tự (U+2026) như các khoá đã có, không ba dấu chấm. Nút chính thu về icon ở ≤ 700px giữ `aria-label` đầy đủ — cùng khoá.
- Hộp xác nhận một hành động `danger` ([Huỷ][Xác nhận], `confirmKey`) có tính là "mở hộp thoại" không — `Cần chốt` 7.

### Màu trên thanh

Hàng 45: chỉ nút chính mang màu chủ đạo (`primary`, nền `--core-color-bg-primary`). Nút hành động hàng loạt `danger` mang màu nguy hiểm theo vai `danger` của [`Button.md`](./Button.md) (hàng 41) — một màu một nghĩa (hàng 12), không phải tô thêm màu chủ đạo; `neutral` không tô. Chế độ chọn không có nút chính, nên không có hai nhóm tô màu cùng lúc.

## Kích thước

Một cỡ.

| Khoản | Token |
| --- | --- |
| Chiều cao khung | `--core-toolbar-height` ← `--core-layout-toolbar-height` — cố định ở cả hai chế độ; **tính cả** vạch ngăn dưới do khung `DataGrid` vẽ ở chế độ `attached`, không cộng thêm (`box-sizing: border-box`). 🚧 Giá trị 44 → 52 (người dùng duyệt 2026-11-23; [`../DESIGN.md`](../DESIGN.md) §11) |
| 🚧 Đệm dọc | `--core-toolbar-padding-block` ([`../DESIGN.md`](../DESIGN.md) §12.4) — trên và dưới bằng nhau, ở cả chế độ thường lẫn chế độ chọn: khung = đệm + `--core-size-control-md` + đệm. Vạch ngăn dưới (ở `attached`) nằm trong đệm dưới, không đè control |
| Control con | `--core-size-control-md` |
| Chip *gồm N dòng ở trang khác* | `--core-toolbar-chip-height` (§12.4) |
| Nút Xuất có từ hai định dạng | Cao `--core-size-control-md`; không vuông — rộng theo nội dung của nút `ghost` ([`Button.md`](./Button.md)): icon `download` `--core-size-icon-md`, khe `--core-space-gap-xs`, mũi tên `slim-arrow-down` `--core-size-icon-sm` cùng màu chữ của nút. Nút chữ *Xuất N* ở chế độ chọn: chữ, khe `--core-space-gap-xs`, cùng mũi tên. Bề rộng chỉ đổi theo cấu hình và số N, không đổi khi mở menu |
| Chip điều kiện, chip `+n` | `--core-filter-chip-height` ([`Filter.md`](./Filter.md) vẽ) |
| Ô tìm | Rộng cố định `--core-layout-toolbar-search-width`; hẹp thì co theo truy vấn vùng chứa, **không dưới sàn** — sàn là một token tầng component chưa có hàng ở [`../DESIGN.md`](../DESIGN.md) §12.4 (bảng đầu tệp) |
| Vùng chế độ xem | Rộng theo tên chế độ xem, trần `--core-toolbar-view-max-width` ← `--core-layout-toolbar-search-width`; tên dài hơn trần cắt `…` một dòng ([`ViewManager.md`](./ViewManager.md)). Khi thanh hẹp, vùng này co trước ô tìm — mục *Responsive* |
| Đệm ngang, khe | `--core-toolbar-padding-inline` (§12.4); `--core-toolbar-gap` ← `--core-space-gap-md` |

## Trạng thái

| Trạng thái | Xử lý | Áp dụng |
| --- | --- | --- |
| `default` | `attached` (trong khung `DataGrid`): nền `--core-toolbar-bg` ← `--core-color-bg-surface`, không viền, không bo, không bóng — khung vẽ đường bao và vạch ngăn dưới. 🚧 Bộ Pastel ([ADR-0170](../../adr/0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md); chỉ trên nhánh dự án): `attached` **không vẽ nền** — `--core-toolbar-attached-bg` ← `--core-color-bg-transparent` — nền phía sau là nền đặc của khung lưới (khung lưới quay về nền đặc, người dùng chốt 2026-11-23; [`DataGrid.md`](./DataGrid.md) mục *Trạng thái*); thanh không mang `backdrop-filter`; chế độ chọn giữ nền đặc `--core-toolbar-selected-bg`. `standalone`: nền `--core-toolbar-bg` đặc như cũ — không phải bề mặt thẻ nên không kính (ADR-0171 quyết định 2), thêm viền `--core-border-width-default` màu `--core-color-border-default`, bo `--core-radius-container`, bóng `--core-elevation-card` | Có |
| `hover` | Không áp dụng cho chính khung — không bấm được; hover thuộc từng control. Đổi nền **tức thì** | — |
| `focus-visible` | Khung không nhận focus. Thứ tự `Tab` = thứ tự nhìn thấy: ô tìm → nút lọc → chế độ xem → nút gỡ chip → nhóm phải (Nhập, Xuất, hàng loạt, Cài đặt cột, nút `…`) → nút chính. Vòng focus của control con theo `--core-focus-ring-width`, `--core-focus-ring-color` | Có |
| `active` | Không áp dụng — cùng lý do `hover` | — |
| `disabled` | `disabled` của khung truyền xuống mọi control. Mục có `disabled` kèm lý do dùng `aria-disabled="true"` — **giữ focus** để lý do còn tới được: hiện ở [`Tooltip.md`](./Tooltip.md), nối bằng `aria-describedby`. Không lớp phủ chặn cả dải | Có |
| `loading` | Mục có `busy[id]`: spinner thay icon dẫn, nhãn giữ nguyên, bề rộng nút không đổi, `aria-busy="true"`, bỏ qua cú bấm lặp. Ô tìm **không** khoá — khoá nuốt ký tự đang gõ | Có |
| `error` | Không áp dụng — lỗi tải thuộc trạng thái của [`DataGrid.md`](./DataGrid.md) | — |
| `empty` | Cấu hình không khai mục nào ngoài ô tìm: khung vẫn cao cố định. Không có điều kiện lọc: vùng chip trống nhưng không đổi chiều cao; badge nút lọc ẩn, không hiện số 0. Menu `…` không có mục nào (mọi liên kết `hidden`, và không có mục gộp): không vẽ nút `…`, không để khe | Có |

Mỗi mục có ba trạng thái do nơi dùng truyền: **ẩn** (`hidden` — thiếu quyền, tính từ quyền; không vẽ nút mờ), **vô hiệu** (`disabled` kèm `disabledReasonKey`), **đang chạy** (`busy`). Hành động hàng loạt luôn hiện ở chế độ thường nhưng vô hiệu, lý do `chung.thanhCongCu.hangLoatChonTruoc` (ADR-0149 quyết định 6). Liên kết phụ chỉ có **ẩn**: điều hướng không có trạng thái đang chạy, và lối đi không được dùng thì màn không khai (`hidden`), không vẽ mục mờ. Nút `…` theo `disabled` của khung như mọi control.

Xuất có từ hai định dạng theo cùng ba trạng thái. Khi **vô hiệu**, nút không mở menu, lý do ở tooltip như hôm nay; trong menu `…`, mỗi mục định dạng là mục khoá mang cùng lý do ([`Menu.md`](./Menu.md) mục *Trạng thái*, dòng `disabled`). Khi **đang chạy** (`busy[export.id]`), nút xoay spinner và không mở menu; trong menu `…`, các mục định dạng khoá không lời chú, và cú bấm bị bỏ qua như cú bấm lặp.

## Token dùng

| Nhóm | Token |
| --- | --- |
| Tầng component | `--core-toolbar-height`, `-bg` (`standalone`), `-attached-bg` ← `--core-color-bg-transparent` (🚧 token mới, bộ Pastel — `attached`), `-selected-bg` ← `--core-color-bg-selected`, `-gap`, `-padding-inline`, `-padding-block` (§12.4; 🚧 mới 2026-11-23, chưa có ở mã), `-chip-height` (§12.4), `-view-max-width` ← `--core-layout-toolbar-search-width` |
| Màu, chữ | `--core-color-text-default`, `--core-color-text-subtle`, `--core-color-border-default`, `--core-typography-label-md-*`, `--core-typography-caption-*` (dải, ghi chú) |
| Hình khối | `--core-radius-container`, `--core-elevation-card`, `--core-border-width-default` |
| Kích thước | `--core-size-control-md`, `--core-size-icon-md`, `--core-layout-toolbar-search-width` |
| Focus | `--core-focus-ring-width`, `--core-focus-ring-color` |
| Menu `…`, menu định dạng Xuất, mục liên kết | Không token mới: hộp và mục theo nhóm `--core-menu-*` của [`Menu.md`](./Menu.md); nút `…` cỡ `--core-size-control-md` |

Icon mặc định ([`../Icons.md`](../Icons.md) §5.1): `search`, `filter`, `add` (nút chính), `upload` (Nhập), `download` (Xuất), `table-column` (Cài đặt cột), `overflow` (menu `…`), `decline` (Bỏ chọn, gỡ chip).

## Responsive

Theo **truy vấn vùng chứa**, không theo viewport — hằng của component ([`../DESIGN.md`](../DESIGN.md) §6.3), không phải token.

| Bề rộng vùng chứa | Hành vi |
| --- | --- |
| > 980px | Đủ nhóm. Nút `…` chỉ có khi có liên kết phụ hiện; menu chỉ chứa liên kết |
| ≤ 980px | Nhập, Xuất, hành động hàng loạt gộp vào menu `…` (`overflow`, `aria-label` `chung.thanhCongCu.menu`), đứng **trước** liên kết phụ, ngăn bằng một vạch khi cả hai nhóm có mục — mục *Menu `…` và liên kết phụ*; ô tìm, Bộ lọc, Cài đặt cột, nút chính ở lại. Xuất khai từ hai định dạng: một mục *Xuất {{dinhDang}}* mỗi định dạng, không menu con (mục *Biến thể*, đoạn *Chọn định dạng Xuất*). Nhập: một mục *Nhập…*. Chế độ chọn không gộp: *Xuất N* giữ nút riêng và mở menu định dạng của nó ở mọi bề rộng |
| ≤ 700px | Nút chính chỉ còn icon, giữ `aria-label` đầy đủ; ô tìm co lại nhưng không dưới sàn (mục *Kích thước*); vùng chế độ xem **co được**, tên cắt `…` một dòng; chế độ chọn: nút chỉ icon, ghi chú ẩn |
| ≤ 520px | Nút chế độ xem chỉ còn mũi tên mở, vuông `--core-size-control-md`: tên chế độ xem ẩn thị giác nhưng vẫn là tên truy cập, và hiện ở [`Tooltip.md`](./Tooltip.md) khi rê **và** khi focus (LW2). Vùng chip co về chỉ còn `+n` do [`Filter.md`](./Filter.md) gộp |

Ô tìm và Bộ lọc không bao giờ bị ẩn khi hẹp. **Thứ tự co khi thiếu chỗ:** vùng chip trước, rồi vùng chế độ xem, rồi ô tìm tới sàn; nút Bộ lọc, Cài đặt cột, nút `…`, nút chính giữ cỡ `--core-size-control-md`. Ở mọi bề rộng, kể cả khổ điện thoại hẹp nhất mà lưới giao diện đo, **không phần tử nào của thanh chồng lên phần tử khác** — đo bằng ca e2e (bảng đầu tệp).

## Accessibility

| Khoản | Yêu cầu |
| --- | --- |
| Thẻ | Khối ngoài không mang vai trò — không `role="toolbar"` vì không có điều hướng bằng phím mũi tên (ADR-0145 quyết định 14); khu tìm là phần tử con `role="search"` |
| Ô tìm | Nhãn `<label>` thật theo [`Search.md`](./Search.md), chữ đọc từ `search.labelKey`, thiếu thì từ `search.placeholderKey`; `Escape` xoá nội dung. Hai khoá cùng chữ thì tên truy cập chứa đúng chữ đang thấy (WCAG SC 2.5.3); đặt hai chữ khác nhau thì nhãn phải chứa chữ placeholder |
| Nút lọc | `<button type="button">`; `aria-expanded`, `aria-controls` theo [`Filter.md`](./Filter.md). Số điều kiện đang bật nằm trong tên đọc lên, badge `aria-hidden="true"` |
| Chip | Nút gỡ có `aria-label` nói cả tên điều kiện — `chung.thanhCongCu.boChip` |
| Chip `+n` | Do [`Filter.md`](./Filter.md) vẽ: `<button type="button">`, tên đọc lên `chung.loc.conLai`; bấm mở danh sách chip còn lại, mỗi chip gỡ được; `Escape` đóng, trả focus về `+n` |
| Hành động | `<button type="button">` thật; nút chỉ icon có `aria-label` nói hành động. Xuất chỉ icon (`display: 'icon'`): `aria-label` = `coreTooltip` = nhãn `labelKey`; vô hiệu thì tooltip nối thêm lý do, `aria-disabled` giữ focus |
| Hộp xác nhận | Hành động có `confirmKey` (bắt buộc với `danger`, tuỳ chọn với `neutral`) mở [`Dialog.md`](./Dialog.md) hộp xác nhận chung `DialogService.confirm` [Huỷ][Xác nhận], tiêu đề có **số lượng**, mô tả hậu quả (khi có `confirmMessageKey`) là mô tả truy cập, focus vào Huỷ, `Esc` = huỷ; sự kiện chỉ phát sau khi xác nhận |
| Vùng đọc to | `Toolbar` **không** mang `aria-live`; số đã chọn đọc ở vùng báo kết quả duy nhất của [`DataGrid.md`](./DataGrid.md) |
| Menu, panel | `Escape` đóng và trả focus về nút đã mở |
| Nút `…` | `<button type="button">` thật, `aria-label` `chung.thanhCongCu.menu`, `aria-haspopup="menu"`, `aria-expanded` do CDK ghi ([`Menu.md`](./Menu.md)); `Enter`, `Space`, `↓` mở và trỏ mục đầu |
| Hộp menu `…` | `role="menu"` mang `aria-label` cùng khoá `chung.thanhCongCu.menu` — [`Menu.md`](./Menu.md) mục *Accessibility*, hàng *Tên của hộp* |
| Nút Nhập chỉ icon | Như Xuất chỉ icon: `<button type="button">`, `aria-label` = tooltip = nhãn `labelKey`. Bấm mở `ImportDialog` — focus vào hộp, đóng hộp thì về nút Nhập ([`ImportDialog.md`](./ImportDialog.md) *Accessibility*). Toast kết quả không lấy focus ([`Toast.md`](./Toast.md)) |
| Menu định dạng Xuất (từ hai định dạng) | Nút Xuất vẫn là `<button type="button">`, `aria-label` và tooltip là nhãn như hôm nay, thêm `aria-haspopup="menu"`; icon và mũi tên ▾ là trang trí (`aria-hidden`) — `aria-haspopup` mới là kênh cho trình đọc màn hình; `aria-expanded`, `aria-controls` do CDK ghi. `Enter`, `Space`, `↓` mở và trỏ mục đầu; `↑` mở và trỏ mục cuối. Hộp `role="menu"` mang `aria-label` là nhãn nút đang hiện (*Xuất*, *Xuất N*) — không khoá mới. Mục `role="menuitem"`, không `menuitemradio`. Chọn mục hay `Escape` thì menu đóng, focus về nút Xuất; `Escape` không phát gì. Ở menu `…`, mỗi mục *Xuất {{dinhDang}}* là `menuitem` thường của menu đó |
| Mục liên kết phụ | `<a>` thật có `href` (từ `routerLink`), vai `menuitem` — kiểu *mục liên kết* của [`Menu.md`](./Menu.md). `Enter` và `Space` đều điều hướng và đóng menu. Tên đọc lên là nhãn `labelKey`; không `aria-label` riêng |
| Focus sau khi chọn liên kết | Menu đóng và focus về nút `…`; điều hướng thành công thì việc đưa focus lên trang mới không thuộc `Toolbar`; điều hướng bị chặn hay huỷ thì focus ở lại nút `…` |
| Chữ | Mọi chuỗi qua i18n — bảng khoá dưới |

## API

| # | Mục | Có / không áp dụng | Tên input, output, slot, khoá dịch, token hoặc lý do |
| --- | --- | --- | --- |
| 1 | Bốn quy ước | Có | `input()` dạng hàm; `input.required` cho `config`; khoá cấu hình trung tính, tiếng Anh, không từ nghiệp vụ; không `ViewChild` |
| 2 | Điểm mở rộng | Có | `filterTemplate`, `chipsTemplate`, `viewsTemplate` — nội dung do [`Filter.md`](./Filter.md), [`ViewManager.md`](./ViewManager.md) vẽ; hành động và liên kết phụ khai trong `config`, không qua slot |
| 3 | `ControlValueAccessor` | Không áp dụng | Không phải control biểu mẫu; ô tìm đi `model()` |
| 4 | `input()`, `model()`, `output()` | Có | `model`: `searchText`, `columnLayout`; `output`: `actionTriggered`, `clearSelection`, `allResultsToggled`; còn lại `input()` |
| 5 | Chuỗi ghi đè qua khoá dịch | Có | Nhóm `chung.thanhCongCu.*` — bảng dưới |
| 6 | Token tầng component | Có | `--core-toolbar-*` |
| 7 | Harness | Có | `ToolbarHarness` — dưới |
| 8 | API công khai ổn định | Có | Đổi tên khoá cấu hình, input, output, khoá dịch là thay đổi phá vỡ: mục *Dự án phải làm gì* ở `CHANGELOG.md`. 🚧 `export.formats` đổi kiểu từ danh sách chuỗi sang danh sách `ToolbarExportFormat` (ADR-0158 quyết định 33). Không nơi dùng nào khai `formats` nên không màn nào gãy, nhưng vẫn ghi mục *Dự án phải làm gì*. Trường `format` của `actionTriggered` là phần thêm. Thêm `links`, `search.labelKey`, `import.display`, `export.display`, `export.bySelection`, `confirmMessageKey` là thêm tuỳ chọn, không phá vỡ kiểu — nhưng 🚧 hai đổi hành vi (mã đã về 2026-11-17, ghi `CHANGELOG.md`): chế độ chọn chỉ vẽ `export` khi `export.bySelection` bật (trước: luôn vẽ), và hành động `neutral` có `confirmKey` hỏi xác nhận mức `warning` (ghi `CHANGELOG.md`); **mặc định hiển thị của `export` đổi** từ chữ sang chỉ icon (2026-11-17) — nơi dùng muốn giữ chữ khai `display: 'label'`; ghi ở `CHANGELOG.md` |

| Tên | Chiều | Kiểu | Mặc định | Ghi chú |
| --- | --- | --- | --- | --- |
| `config` | `input.required` | `ToolbarConfig` | — | Bảng cấu hình dưới |
| `placement` | `input` | `'standalone' \| 'attached'` | `'standalone'` | `DataGrid` truyền `'attached'`. Mặc định tự vẽ bề mặt — sai theo hướng an toàn |
| `searchText` | `model` | `string` | `''` | Phát mỗi lần đổi, **không** chờ ngừng gõ; nhịp chờ, bỏ trùng, huỷ đáp cũ ở tầng trạng thái danh sách |
| `selection` | `input` | `{ count: number; otherPagesCount: number; offerAllResults: boolean; allResults: boolean; keys?: ReadonlyArray<string \| number> }` | `{ count: 0, otherPagesCount: 0, offerAllResults: false, allResults: false }` | `count > 0` hay `allResults` thì vào chế độ chọn. `keys` (mới, ngoài spec cũ): `Toolbar` không giữ lựa chọn nên cần khoá để dựng phạm vi `keys`; `DataGrid` truyền, nơi dùng đứng riêng truyền nếu có hành động hàng loạt |
| `totalCount` | `input` | `number` | `0` | Cho dải *Chọn tất cả N kết quả* |
| `bulkLimit` | `input` | `number \| null` | `null` | Vượt thì hành động hàng loạt vô hiệu, lý do nêu trần; cũng vô hiệu *Xuất N* ở chế độ chọn theo khoá (mục *Biến thể*) |
| `busy` | `input` | `Readonly<Record<string, boolean>>` | `{}` | Theo `id` hành động |
| `columns` | `input` | `ReadonlyArray<{ key: string; labelKey: string; locked?: boolean }>` | `[]` | Cho hộp Cài đặt cột; cột `locked` luôn hiện |
| `columnLayout` | `model` | `ReadonlyArray<{ key: string; visible: boolean }>` | mọi cột hiện | Hiện/ẩn và thứ tự. Hộp Cài đặt bảng dùng **ô tick** [`Checkbox.md`](./Checkbox.md), không công tắc: mỗi hàng ô tick đứng đầu, nhãn cột sau, nên ô tick thẳng một cột; cột `locked` là ô đã chọn `readonly` kèm chú thích `chung.thanhCongCu.cotLuonHien`. Căn cứ: `toggles` — macOS, không thay ô tick bằng công tắc (bảng dịch hàng 54); mặc định theo đề xuất, người dùng chưa duyệt riêng |
| `filterTemplate`, `chipsTemplate`, `viewsTemplate` | `input` | `TemplateRef<void> \| null` | `null` | |
| `disabled` | `input` | `boolean` | `false` | Truyền xuống mọi control con |
| `actionTriggered` | `output` | `{ id: string; scope: ToolbarScope; format?: string }` | — | **Một** sự kiện cho mọi hành động. `importAction` (thêm 2026-11-17) đã gỡ 2026-11-18 khi Nhập thôi là nút kéo xuống — ghi `CHANGELOG.md`. `format` chỉ có ở Xuất khi `export.formats` có ít nhất một mục. Nó mang `id` của định dạng đã chọn; khai một định dạng thì mang `id` đó, nên nơi dùng không phải tự nhớ. Không khai `formats` thì vắng `format` |
| `clearSelection` | `output` | `void` | — | *Bỏ chọn* |
| `allResultsToggled` | `output` | `boolean` | — | Bấm dải *Chọn tất cả N kết quả* / *Bỏ chọn tất cả kết quả* |

| Kiểu | Trường |
| --- | --- |
| `ToolbarConfig` | `search?: { placeholderKey: string; labelKey?: string }` · `filter?: boolean` · `views?: boolean` · `columns?: boolean` · `primary?: ToolbarAction` · `import?: ToolbarSecondaryAction` · `export?: ToolbarSecondaryAction & { formats?: ReadonlyArray<ToolbarExportFormat>; bySelection?: boolean }` — `bySelection` mặc định `false`, `formats` vắng là một định dạng như hôm nay (mục *Biến thể*) · `bulk?: ReadonlyArray<ToolbarBulkAction>` · `links?: ReadonlyArray<ToolbarLink>`. Không khai = không có. Không khoá nào mang tên nghiệp vụ |
| `ToolbarLink` | `id: string` · `labelKey: string` · `route: string` · `hidden?: boolean`. `route` là đường dẫn tuyệt đối trong ứng dụng, đưa thẳng vào `routerLink`; **đúng một** cách điều hướng — chưa có `href` ra ngoài ứng dụng, chưa nơi dùng nào cần. `id` để harness và `track` nhận mục. Không `permission`, không `disabled`, không `icon` — lý do ở các mục *Trạng thái* và *Menu `…` và liên kết phụ* |
| `ToolbarAction` | `id: string` · `labelKey: string` · `icon?: string` (tên ổn định, [`../Icons.md`](../Icons.md) §5) · `hidden?: boolean` · `disabled?: boolean` · `disabledReasonKey?: string` — bắt buộc khi `disabled` |
| `ToolbarSecondaryAction` | `ToolbarAction` cộng `display?: 'icon' \| 'label'` — `import` và `export` dùng; mặc định cả hai `'icon'` (Nhập đổi từ `'label'` 2026-11-18). Chế độ chọn bỏ qua cho `export` (luôn chữ). Không có ở `primary`, `bulk` |
| `ToolbarBulkAction` | `ToolbarAction` cộng `variant: 'danger' \| 'neutral'` (không mặc định — phải khai) · `confirmKey?: string` — **bắt buộc** khi `variant = 'danger'`, tuỳ chọn khi `neutral` (có thì hỏi xác nhận, không có thì gửi ngay) · `confirmMessageKey?: string` — khoá dịch dòng mô tả hậu quả, chỉ có nghĩa khi có `confirmKey`, nhận `{{n}}` như `confirmKey`, `Toolbar` chuyển thẳng thành `message` của `DialogService.confirm` dùng chung, không component mới. **Không có trường mức hộp riêng:** `Toolbar` suy từ `variant` — `danger` → hộp `danger`, `neutral` có `confirmKey` → hộp `warning` ([`Dialog.md`](./Dialog.md) bảng *Ba mức*). Hành động gỡ được cần hỏi (ví dụ Khoá) khai `neutral` + `confirmKey`; hành động không lấy lại được khai `danger`. Cần mức `ask` hay tách mức khỏi `variant` thì thêm `confirmSeverity?` sau — hôm nay chưa nơi dùng nào cần |
| `ToolbarScope` | `{ kind: 'none' }` · `{ kind: 'keys'; keys: ReadonlyArray<string \| number> }` · `{ kind: 'all-results' }`. Hành động chính và Nhập luôn `none` |
| `ToolbarExportFormat` | 🚧 `id: string` · `labelKey: string`. `id` là giá trị nơi dùng gửi đi — với khuôn xuất có máy chủ là giá trị `format` của [`../../contracts/exports.md`](../../contracts/exports.md) §1 (`csv`, `xlsx`). `labelKey` là tên định dạng, không kèm động từ (*CSV (.csv)*), vì `Toolbar` ghép động từ qua `chung.thanhCongCu.xuatDinhDang` ở menu `…`. Không `icon`, không `hidden`, không `disabled` riêng: định dạng theo trạng thái của chính `export`. Hai mục trùng `id` là lỗi của nơi dùng |

`Toolbar` không biết quyền: nơi dùng tính quyền và điều kiện rồi truyền `hidden`, `disabled` (luật F11). `Toolbar` không gọi API.

`ToolbarLink` theo cùng luật: quyền cụ thể do màn tính, `Toolbar` chỉ nhận `hidden` — nên không có trường `permission` (Core không biết tên quyền nào). Chọn mục liên kết là điều hướng thật của router: **không** phát `actionTriggered`, màn không phải nghe gì. `links` rỗng hay mọi mục `hidden` thì không có phần liên kết trong menu.

**Ánh xạ tên khoá từ bản xem trước** (đầu vào một lần; spec là chủ):

| Bản xem trước | CoreAndSkill |
| --- | --- |
| `tim` | `search` — bỏ khoá chờ ngừng gõ: nhịp chờ ở tầng trạng thái danh sách |
| `loc.truong[]` | Không nằm trong `config`: trường lọc do [`Filter.md`](./Filter.md) khai; `filter: true` chỉ bật nút |
| `hanhDong.chinh`, `.nhapTep`, `.xuatTep`, `.hangLoat` | `primary`, `import`, `export`, `bulk` — `bulk` là mảng (ADR-0145 quyết định 10) |
| `quyen`, `an`, `voHieu{khi, lyDo}` | `hidden`, `disabled`, `disabledReasonKey` — nơi dùng tính giá trị |
| `bienThe`, `xacNhan` | `variant`, `confirmKey` |
| `tuyChon.cot`; `tuyChon.matDo` | `columns`; bỏ — một mật độ, công tắc mật độ không thuộc sản phẩm (ADR-0149 quyết định 6) |
| `cheDoChon.hanhDong[]` | Bỏ — chế độ chọn hiện `bulk` và `export` (`export` chỉ khi `export.bySelection`) |

### Khoá i18n

| Khoá | Câu | Dùng ở |
| --- | --- | --- |
| `chung.thanhCongCu.nhap` · `.xuat` | Nhập · Xuất | Nhãn mặc định của `import`, `export` |
| `chung.thanhCongCu.xuatN` | Xuất {{n}} | `export` ở chế độ chọn |
| `chung.thanhCongCu.xuatGoiYBoLoc` | Xuất theo bộ lọc hiện tại | Chú giải `export` khi không chọn |
| `chung.thanhCongCu.xuatGoiYDaChon` | Xuất {{n}} dòng đã chọn | Chú giải `export` khi có chọn |
| `chung.thanhCongCu.xuatTrong` | Không có dòng nào để xuất. | Lý do `export` vô hiệu |
| `chung.thanhCongCu.hangLoatChonTruoc` | Chọn ít nhất một dòng. | Lý do hành động hàng loạt vô hiệu |
| `chung.thanhCongCu.hangLoatTatCa` | Chỉ áp cho các dòng đã chọn theo mã, không áp cho tất cả kết quả. | Lý do khi `allResults` |
| `chung.thanhCongCu.hangLoatVuotTran` | Chọn tối đa {{tran}} dòng cho mỗi lần xử lý. | Lý do khi vượt `bulkLimit` |
| `chung.thanhCongCu.xuatVuotTran` | Chỉ xuất được tối đa {{tran}} dòng đã chọn. Bỏ bớt dòng, hoặc chọn tất cả kết quả để xuất theo bộ lọc. | Lý do `export` vô hiệu khi chọn theo khoá vượt `bulkLimit` (ADR-0154 quyết định 10) |
| `chung.thanhCongCu.xuatDinhDang` | Xuất {{dinhDang}} | Mục định dạng ở menu `…` khi ≤ 980px; `dinhDang` là chữ đã dịch của `formats[].labelKey` (ADR-0158 quyết định 33) |
| `chung.thanhCongCu.daChon` · `.tatCa` · `.boChon` · `.trangKhac` | {{n}} đã chọn · Tất cả {{n}} kết quả · Bỏ chọn · gồm {{n}} dòng ở trang khác | Chế độ chọn |
| `chung.thanhCongCu.chonTatCaKetQua` · `.boChonTatCaKetQua` | Chọn tất cả {{n}} kết quả · Bỏ chọn tất cả kết quả | Dải ở chế độ chọn |
| `chung.thanhCongCu.ghiChuTatCa` | Chỉ áp cho xuất tệp; xử lý hàng loạt chỉ áp cho các dòng đã chọn theo mã. | Ghi chú cạnh dải, ẩn ở ≤ 700px |
| `chung.thanhCongCu.cotLuonHien` | Luôn hiện | Chú thích ô tick của cột `locked` |
| `chung.loc.conLai` | Xem thêm {{soLuong}} điều kiện đang áp dụng | Tên đọc lên của chip `+n` do `Filter` vẽ — khoá của nhóm `chung.loc.*` ([`Filter.md`](./Filter.md)) |
| `chung.thanhCongCu.menu` | Thêm thao tác | `aria-label` nút `…` và hộp menu `…` — *Cần chốt* 5 |
| `chung.thanhCongCu.cot` | Cài đặt bảng | Nút và hộp Cài đặt cột |
| `chung.thanhCongCu.boChip` | Bỏ {{nhan}} | `aria-label` nút gỡ chip |
| `chung.thanhCongCu.xacNhan.huy` | Huỷ | Hộp xác nhận |

Nhãn, câu xác nhận, mô tả hậu quả của hành động chính, hàng loạt đến từ `labelKey`, `confirmKey`, `confirmMessageKey` do nơi dùng khai; nhãn liên kết phụ từ `links[].labelKey`; tên định dạng Xuất từ `export.formats[].labelKey`; nhãn truy cập của ô tìm từ `search.labelKey` (thiếu thì `search.placeholderKey`).

### Harness

| Lớp | `hostSelector` | Thành viên |
| --- | --- | --- |
| `ToolbarHarness` | `core-toolbar` | `search(text)`, `openFilter()`, `clickAction(id)`, `isActionHidden(id)`, `isActionDisabled(id)`, `getActionDisabledReason(id)`, `isActionBusy(id)`, `getSelectionLabel()`, `isSelectionMode()`, `clearSelection()`, `openOverflowMenu()`, `isOverflowVisible()`, `getOverflowLinks()` (mỗi mục `{ id, text, href }`), `clickLink(id)`; 🚧 `getExportFormats()` (mỗi mục `{ id, text }`, đọc từ menu định dạng hay từ menu `…` tuỳ bề rộng), `chooseExportFormat(id)` |

## Ngoại lệ so với nguồn hình thức

Không có hàng đã chốt. Chuẩn đo là `toolbars` đã dịch ([`../DESIGN.md`](../DESIGN.md) §1.2, hàng 39, 42, 44, 45, 60, 68).

- **Đã có hàng `luật web`, không lặp:** ô tìm đứng đầu thanh công cụ của lưới, trong khi `search-fields` — macOS đặt ở mép cuối thanh (hàng 32, LW13; người dùng giữ 2026-11-16). Nút `…` không thay menu tràn của hệ thống — trình duyệt không có menu tràn tự động, nên `Toolbar` tự gộp theo truy vấn vùng chứa (hàng 44, dịch).
- **Đã có hàng `suy diễn`, không lặp:** `toolbars` — macOS đòi mọi mục của thanh có cả lệnh ở thanh menu; web không có thanh menu, thanh không ẩn được (hàng 78) — `Cần chốt` 8 đã có hàng, còn chờ người dùng duyệt riêng.
- **Hộp Cài đặt bảng dùng ô tick, không công tắc** — theo `toggles` — macOS (hàng 54), không phải ngoại lệ.
- **Menu định dạng Xuất** theo `pull-down-buttons` (đọc 2026-11-17): menu liệt kê lệnh liên quan trực tiếp tới hành động của nút, chọn một mục thì menu đóng và lệnh chạy; lựa chọn loại trừ không phải lệnh thì là ô chọn, không phải nút kéo xuống; không tiêu đề menu khi tiêu đề không thêm nghĩa; icon trong mục chỉ khi giúp hiểu. Mục macOS không có điều gì thêm. Spec đã theo, cùng `menus` (hàng 42, 61). Ở menu `…` mỗi định dạng một mục thay cho menu con, vì [`Menu.md`](./Menu.md) cấm menu nhiều cấp.
- **Mũi tên ▾ của nút Xuất** — *suy diễn*: trang `pull-down-buttons` không nói bằng chữ về dấu hiệu trên nút; người dùng chốt thêm mũi tên theo hình nút kéo xuống (*Cần chốt* 11).
- **Menu chỉ hai mục** khác lời khuyên của `pull-down-buttons`: trang gợi ý menu từ ba mục, một hai mục thì cân nhắc nút riêng. Người dùng chốt menu kèm ▾ từ hai định dạng (*Cần chốt* 12). Trang chỉ nói *cân nhắc*, nên không thành hàng ngoại lệ.
- **Ba hàng cũ đã gỡ** vì chúng đo khác bản xem trước, không đo khác HIG: Xuất khi có dòng chọn (`nghiep-vu`), vùng đọc to chỉ ở `DataGrid` (`tro-nang`), liên kết sang trang khác trong menu `…` (`nghiep-vu`). Nội dung giữ nguyên ở mục *Biến thể* (đoạn Xuất ở chế độ chọn), *Accessibility* (dòng *Vùng đọc to*), *Menu `…` và liên kết phụ*.

## Ổn định bố cục, hiệu năng

| Trạng thái | Dời bố cục? | Vì sao |
| --- | --- | --- |
| Vào, ra chế độ chọn | Không | Cùng khung `--core-toolbar-height`; chỉ đổi nội dung; dải, đếm, chip *ở trang khác*, ghi chú nằm trong khung |
| Có, hết điều kiện lọc | Không | Chip nằm trong chỗ giữ sẵn; tràn thì `Filter` gộp `+n` (bấm được, mở danh sách lớp nổi), không xuống hàng |
| Hành động `busy` | Không | Spinner thay icon, bề rộng nút giữ |
| Mở menu `…`, menu định dạng Xuất, panel lọc, hộp xác nhận, tooltip lý do | Không | Lớp nổi, không chiếm chỗ. Nút Xuất có từ hai định dạng rộng hơn nút một định dạng vì mũi tên ▾, nhưng bề rộng đó cố định theo cấu hình — mở, đóng menu không đổi nó |
| Hẹp vùng chứa | Chiều cao không đổi | Gộp vào menu `…` theo truy vấn vùng chứa, không xuống hàng |
| Nút `…` xuất hiện hay mất (`hidden` của liên kết đổi) | Có, nhưng chỉ khi tập quyền đổi giữa phiên — không do tương tác với `Toolbar`. Chiều cao không đổi; nút chính, vạch ngăn và vùng bảng không dời; các nút nằm bên trái nút `…` dịch một bề rộng nút, vùng chip co giãn hấp thụ phần dư | Không giữ khe: khe trống là lỗ vĩnh viễn ở mọi màn không bao giờ có liên kết. Nút `…` đứng ở một chỗ cố định ở mọi bề rộng nên không nhảy khi vùng chứa vượt 980px |

Hiệu năng: DOM của Toolbar nằm trong ngân sách của `DataGrid` ([`DataGrid.md`](./DataGrid.md) mục *Ổn định bố cục, hiệu năng*). Luật CSS ADR-0146: không `backdrop-filter`; `box-shadow` tối đa hai lớp; chuyển động chỉ `transform`, `opacity`; hover đổi nền tức thì.

## Do / Don't

- ✅ Khai hành động bằng `config` với `id` trung tính; nhãn từ khoá dịch.
- ✅ `danger` luôn có `confirmKey`; câu xác nhận nêu số lượng. Hậu quả nói ở `confirmMessageKey`, không nhồi vào tiêu đề.
- ✅ Hành động gỡ được mà vẫn cần hỏi: `neutral` + `confirmKey` (hộp `warning`); không lấy lại được: `danger`.
- ✅ Thiếu quyền thì `hidden`; sai trạng thái thì `disabled` kèm lý do.
- ✅ Đúng một nút chính `primary`, nhãn đầy đủ, ngoài cùng bên phải; nhãn "Thêm mới" ở mọi màn danh sách, không `…`.
- ✅ Xuất chỉ icon kèm `aria-label` và tooltip cùng chữ; cần chữ thấy được thì `display: 'label'`.
- ✅ Nhiều định dạng Xuất khai ở `export.formats`, `labelKey` là tên định dạng không kèm động từ; đọc định dạng đã chọn từ `format` của `actionTriggered`. Từ hai định dạng thì nút mang mũi tên ▾; một định dạng thì không.
- ✅ Lối tắt sang trang liên quan khai ở `config.links`, `hidden` tính từ quyền; không dựng nút điều hướng ngoài `Toolbar`.
- ❌ Không từ nghiệp vụ trong khoá cấu hình, trong khoá dịch mặc định.
- ❌ Không debounce, không gọi API, không biết quyền trong `Toolbar`.
- ❌ Không thêm hàng khi vào chế độ chọn; không đặt ô lọc thẳng vào dải.
- ❌ Không khoá cả dải bằng lớp phủ; không khoá ô tìm khi `loading`.
- ❌ Không dùng `links` cho hành động trên dữ liệu của danh sách, và không đặt điều hướng chính của ứng dụng ở đó.
- ❌ Không giữ khe trống cho nút `…` khi không có mục.
- ❌ Không vẽ chip chỉ đọc của đơn vị trên `Toolbar` — tên đơn vị đã ở thanh trên cùng.

## Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Vai [`Button.md`](./Button.md) cho hành động hàng loạt: bản xem trước dùng nền nhạt cho `neutral` và `danger`; `Button` chưa viết lại. Khuyến nghị: `neutral` → vai phụ, `danger` → vai `danger`, `Button.md` quyết hình — mã đã làm theo khuyến nghị | `design-expert` khi viết `Button.md` |
| 2 | **Đã chốt (người dùng 2026-11-16), mã đã về:** `+n` bấm được, mở danh sách chip còn lại; [`Filter.md`](./Filter.md) làm chủ `+n`, `Toolbar` bỏ phép đếm riêng | Đã trả lời |
| 3 | Bảng lọc là popover không modal neo vào nút (người dùng đã duyệt 2026-11-16, mã đã làm) — hình thức do [`Filter.md`](./Filter.md) quyết; spec này chỉ khai nút và slot | Không còn |
| 4 | Hai câu `chung.thanhCongCu.hangLoatVuotTran` và `chung.thanhCongCu.xuatVuotTran` **đã duyệt 2026-11-17** (người dùng, "sửa sau khi xem trên màn"); các câu còn lại lấy từ bản xem trước đã duyệt, chưa ai duyệt riêng | Người dùng |
| 5 | Nhãn `chung.thanhCongCu.menu` "Thêm thao tác" là tên của nút và hộp `…`; khi menu chỉ chứa liên kết điều hướng, "thao tác" nói hơi lệch. Đề xuất giữ — một nhãn chung cho cả hai nội dung, đổi câu là đổi cả bản đã duyệt từ bản xem trước | Người dùng |
| 6 | **Đã chốt 2026-11-16 (người dùng):** liên kết sang trang khác đặt trong menu `…` của `Toolbar`, chỉ hiện khi màn không `hidden` mục đó; **đã giải quyết bằng API:** `search.labelKey` tuỳ chọn, thiếu thì dùng `placeholderKey` — màn đang dùng một khoá cho cả hai giữ nguyên | Đã trả lời |
| 7 | Hàng 42 viết "mở hộp thoại hay cần nhập thêm" nhưng không phân biệt hộp **xác nhận** ([Huỷ][Xác nhận]) với hộp **nhập liệu**. Hành động hàng loạt `danger` mở hộp xác nhận: nhãn có `…` không (nhãn đứng trước một câu hỏi có/không, không thu thêm thông tin)? Đề xuất: không `…` cho hộp xác nhận, có `…` cho hộp nhập hay chọn thêm — nhãn đã nói rõ thao tác, hộp xác nhận chỉ chốt lại | Người dùng |
| 8 | `toolbars` — macOS đòi mọi mục của thanh công cụ có lệnh ở thanh menu; web không có thanh menu. **Đã có hàng 78 (`suy diễn`) ở bảng dịch:** không áp trên web. Còn chờ người dùng duyệt riêng hàng đó | Người dùng |
| 9 | **Đã chốt (người dùng 2026-11-17):** hộp xác nhận hàng loạt dùng component chung `DialogService.confirm`, chỉ đổi câu — `confirmMessageKey` tuỳ chọn cho dòng mô tả hậu quả; mức hộp suy từ `variant` (`danger` → `danger`, `neutral` có `confirmKey` → `warning`), không trường mức riêng; Khoá hàng loạt khai `neutral`. Mã đã theo 2026-11-17 (hàng *Hộp xác nhận hàng loạt* ở bảng đầu tệp) | Đã trả lời |
| 10 | **Đã chốt (người dùng 2026-11-17):** cột chọn hiện cả khi màn chỉ có Xuất theo dòng chọn — tuỳ chọn `export.bySelection` (mục *Biến thể*); đóng [`DataGrid.md`](./DataGrid.md) *Cần chốt* 9 | Đã trả lời |
| 11 | **Đã chốt (người dùng 2026-11-17):** khai từ hai định dạng thì nút Xuất vẫn chỉ icon kèm tooltip, thêm mũi tên nhỏ ▾ (`slim-arrow-down`) bên phải; một định dạng giữ nguyên. Không token mới: bề rộng theo nội dung nút `ghost` (mục *Kích thước*). `pull-down-buttons` (đọc 2026-11-17) không nói về dấu hiệu trên nút — mũi tên là suy diễn, mục *Ngoại lệ so với nguồn hình thức*. Câu `chung.thanhCongCu.xuatDinhDang` còn | Đã trả lời |
| 12 | **Đã chốt (người dùng 2026-11-17):** từ hai định dạng, nút Xuất mở menu và mang mũi tên ▾ — kể cả khi chỉ có hai, như màn có máy chủ hôm nay (`csv`, `xlsx`). Không tách thành hai nút Xuất cạnh nhau: thanh sẽ chật hơn (hàng 44) | Đã trả lời |
| 13 | **Không còn.** Cú pháp khối tuỳ chọn `[[ … ]]` (`giaiKhoiTuyChon` trong `dichLoi`) đã vào quy ước dịch — [`../../wiki-core/fe/08-i18n.md`](../../wiki-core/fe/08-i18n.md) §5.1, kiến trúc sư ghi 2026-11-17 kèm một dòng nhật ký quyết định | Đã trả lời |

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-16 | `ToolbarConfig` không có chỗ cho liên kết phụ; nút `…` chỉ là nơi gộp Nhập, Xuất, hàng loạt khi ≤ 980px, đứng trước Cài đặt cột → `config.links` (`ToolbarLink`), nút `…` vẽ ở mọi bề rộng khi có mục, đứng sau Cài đặt cột ngay trước vạch ngăn; không phát `actionTriggered` | Người dùng chốt đặt liên kết sang trang phụ trong menu `…` của `Toolbar` ([ADR-0152](../../adr/0152-mo-luot-chuyen-man-ba-danh-sach-sang-datagrid-phan-trang-so-toolbar-chi-hanh-dong-co-be-go-data-table-roi-table-cuoi-luot.md) *Câu hỏi mở* 2) |
| 2026-11-16 | Ô tìm chỉ có `search.placeholderKey`, nhãn truy cập là câu chung của mã → thêm `search.labelKey` tuỳ chọn, thiếu thì `placeholderKey` | Màn danh sách dùng một khoá cho cả nhãn và placeholder; thêm tuỳ chọn không bắt màn nào đổi, mà cho dự án muốn placeholder ngắn tách nhãn |
| 2026-11-17 | Vùng chế độ xem `flex: none` ở mọi bề rộng → co được từ ≤ 700px, chỉ còn mũi tên ở ≤ 520px; ô tìm co không sàn → co tới sàn token (tên chờ bảng token mới); hộp Cài đặt bảng dùng công tắc → ô tick, cột thẳng hàng | Kiểm HIG-web 2026-11-16: ở khổ điện thoại vùng chế độ xem đè nút Cài đặt bảng (bảng dịch hàng 44, LW7); `toggles` — macOS không thay ô tick bằng công tắc (hàng 54). Ô tick: mặc định theo đề xuất 2026-11-17, người dùng chưa duyệt riêng |
| 2026-11-17 | Nút chính của ba màn: "Thêm người dùng…", "Thêm vai trò…", "Tạo đơn vị…" → "Thêm mới" không `…`; Xuất: nút chữ `secondary` → chỉ icon `ghost`, chữ ở tooltip, cấu hình được qua `display` (mặc định `export` `'icon'`, `import` `'label'`, chế độ chọn luôn chữ); chip chỉ đọc "Đơn vị: …" bỏ khỏi `Toolbar` hai màn Người dùng, Vai trò | Người dùng chốt 2026-11-17 sau khi tự kiểm màn `/quan-tri/nguoi-dung`: ba nhãn cho cùng một việc; chữ Xuất chiếm chỗ thanh; tên đơn vị đã ở thanh trên cùng. Ngoại lệ có tên của bảng dịch hàng 42, không thêm luật web |
| 2026-11-16 | Dòng *Mốc nguồn* trỏ bản xem trước → HIG `toolbars`; bảng ngoại lệ ba hàng đo khác bản xem trước → gỡ, nội dung giữ ở thân spec; thêm mục *Nhãn mở thêm bước kết thúc bằng `…`* (hàng 42, người dùng chốt) và mục *Màu trên thanh* (hàng 45); nêu rõ Xuất ở chế độ chọn | ADR-0153 quyết định 11, 12; bảng dịch hàng 42, 45 |
| 2026-11-17 (lượt ADR-0154) | Nút *Xuất N* ở chế độ chọn không có trần; màn Người dùng chưa có hành động hàng loạt → *Xuất N* vô hiệu khi chọn theo khoá vượt `bulkLimit` (lý do `chung.thanhCongCu.xuatVuotTran`), không áp ở `allResults`; màn Người dùng hết hoãn hành động hàng loạt và xuất theo id (BE vẫn 📐) | Người dùng chốt 2026-11-17 *Xuất N* vô hiệu trên 100 kèm lý do — [ADR-0154](../../adr/0154-ngung-hoat-dong-la-khoa-do-quan-tri-xoa-nguoi-dung-la-xoa-mem-giu-ten-dang-nhap-mo-hang-loat-man-nguoi-dung.md) quyết định 10 |
| 2026-11-17 (sau lượt ADR-0154) | Hộp xác nhận hàng loạt: chỉ tiêu đề, mức hộp buộc theo `variant` (`danger` → `danger`; `neutral` không hỏi) → thêm `confirmMessageKey?` (mô tả hậu quả), `neutral` có `confirmKey` hỏi xác nhận mức `warning`, vẫn `DialogService.confirm` chung, không trường mức riêng. Xuất theo dòng chọn: chế độ chọn luôn vẽ `export` → chỉ khi `export.bySelection` bật (mặc định `false`), và `bySelection` cũng làm `DataGrid` dựng cột chọn khi không có hành động hàng loạt. Hai câu `hangLoatVuotTran`, `xuatVuotTran` đã duyệt | Người dùng chốt 2026-11-17: "warning hay error dùng component chung, chỉ đổi message"; Khoá hàng loạt mức `warning` như Khoá từng dòng (lệch ADR-0154 quyết định 8); người chỉ có `core.user.export` vẫn dùng *Xuất N*. Mã còn 📐 |
| 2026-11-17 (lượt ADR-0158) | `export.formats` là danh sách chuỗi, `Toolbar` không vẽ gì từ nó → danh sách `ToolbarExportFormat` (`id`, `labelKey`); từ hai định dạng nút Xuất (vẫn chỉ icon) mở `Menu` một mục mỗi định dạng; ≤ 980px mỗi định dạng một mục *Xuất {{dinhDang}}* trong menu `…`, không menu con; `actionTriggered` thêm `format`. 📐 chưa có mã | [ADR-0158](../../adr/0158-nhap-tep-dung-chung-dinh-nghia-anh-xa-dong-sang-lenh-tao-co-san-them-tep-mau-va-kiem-truoc-khong-ghi-thuc-hien-van-chay-nen-chi-them-moi-hop-nhap-chung-nhan-nguon-qua-ham.md) quyết định 33 giao `design-expert` chốt cách vẽ ở khổ hẹp; menu con bị `Menu.md` cấm (hàng 61). Mang `format` cả khi khai một định dạng: nơi dùng không phải tự nhớ định dạng duy nhất |
| 2026-11-17 (người dùng chốt) | Nút Xuất có từ hai định dạng: vuông chỉ icon như nút một định dạng → chỉ icon kèm mũi tên nhỏ `slim-arrow-down` bên phải, không vuông; *Xuất N* thêm cùng mũi tên sau chữ | Người dùng chốt kiểu nút kéo xuống (*Cần chốt* 11), và menu kèm ▾ cả khi chỉ có hai định dạng (*Cần chốt* 12): người dùng chuột biết trước là bấm sẽ mở menu, không tải ngay. Mũi tên trên *Xuất N* có chữ do `frontend-expert` dựng, phiên chính chấp nhận để mọi nút mở menu định dạng cùng một dấu hiệu. Đối chiếu `pull-down-buttons` 2026-11-17 |
| 2026-11-18 (mã về) | Một khoá `chung.thanhCongCu.nhap` "Nhập…" cho cả tooltip lẫn mục gộp → `nhap` "Nhập" cho nút chỉ icon, `nhapGop` "Nhập…" cho mục ở menu `…`, qua trường `labelGop` | Mã đã chọn tách hai khoá; khớp hàng 42 — nút chỉ icon không `…`, mục có chữ mở hộp thì có. Đọc mã 2026-11-18 |
| 2026-11-18 (người dùng thử tay) | Nút Nhập kéo xuống hai mục, luồng chọn tệp là nhập ngay (toast bắt đầu, ô chọn tệp tạm) → nút Nhập **chỉ icon** `upload` kèm tooltip như Xuất, mở `ImportDialog` (form chọn tệp + tải tệp mẫu, chờ trong lúc nhập rồi đóng); gỡ `importAction`, hai mục, toast bắt đầu; `import.display` mặc định `'icon'`; ≤ 980px mục *Nhập…* | Người dùng: *"Nút import cũng chỉ cần có icon như export. Khi click ra 1 form để chọn tệp đính kèm + 1 nút tải file mẫu chứ không phải dropdown"* |
| 2026-11-17 (luồng nhập) | Nhập là nút bấm thường, nhãn mặc định chờ thêm `…`, mở hộp nhập của màn → nút kéo xuống "Nhập" ▾ hai mục *Nhập từ tệp…*, *Tải tệp mẫu*; `actionTriggered` thêm `importAction`; ô chọn tệp không ở `Toolbar`; luồng sau khi chọn: toast bắt đầu, `busy`, toast kết quả hay toast ở lại, lỗi cả tệp bằng hộp thông báo | Người dùng chốt bỏ hộp nhập: *"import thì import file rồi load lại lưới"*; có dòng lỗi thì *"có thông báo + nút tải"*. ADR-0158 sửa lần bốn |
| 2026-11-17 (mã về) | Hộp xác nhận hàng loạt mở bằng `CoreDialog` (`tone`, `message` rỗng) → `DialogService.confirm` chung (`severity` suy từ `variant`, `message` từ `confirmMessageKey`); chế độ chọn luôn vẽ `export` → chỉ khi `export.bySelection`; `coCotChon` đọc thêm `export.bySelection`; *Xuất N* vô hiệu khi vượt `bulkLimit` | Thi công quyết định 2026-11-17 ở trên; ghi `CHANGELOG.md` (⚠️ hai đổi hành vi) |
| 2026-11-18 | Luồng nhập: toast **ở lại** (`giuLai`) tới khi người dùng đóng → toast có nút hành động tự tắt sau 10 giây; tên phương thức chờ chốt | Người dùng chốt 2026-11-18 (quyết định 2: không nút ×, mọi toast tự tắt); hệ quả ghi ở [`Toast.md`](./Toast.md) *Cần chốt* 12, 15 |
| 2026-11-23 (thẻ thanh đầu) | Khung `--core-layout-toolbar-height` 44, không đệm dọc, control căn giữa → 52, đệm dọc `--core-toolbar-padding-block` (`0.625rem`, bằng đệm ngang) trên và dưới, cố định ở cả hai chế độ | Người dùng duyệt bằng mắt bản xem trước chụp từ màn Người dùng 2026-11-23, qua phiên chính; chỉ trên nhánh dự án; giá trị ở [`../DESIGN.md`](../DESIGN.md) §11, §12 |
| 2026-11-23 | Thanh `attached` nền `--core-toolbar-bg` ← `--core-color-bg-surface` → không vẽ nền, token mới `--core-toolbar-attached-bg` ← `--core-color-bg-transparent`; `standalone` giữ nền đặc. Chỉ trên nhánh dự án | Khung `DataGrid` thành bề mặt thẻ có kính (người dùng chốt 2026-11-23; [ADR-0170](../../adr/0170-nhanh-du-an-thay-navy-dong-bang-bo-pastel-hai-che-do-nen-chu-trang-6e4efb-nen-trang-co-trang-tri-thanh-ben-chuyen-sac-vien-thuoc-component-giu-api.md) quyết định 6): thanh tô nền đặc thì che kính ở đầu khung; bản xem trước để thanh trong suốt |
| 2026-11-23 (lùi khung lưới) | Lý do `attached` không vẽ nền "để kính của khung lưới lộ qua" → nền phía sau nay là nền đặc của khung lưới; thanh vẫn trong suốt, token và mã không đổi | Người dùng chốt khung lưới quay về nền đặc sau phép đo sớm ([`DataGrid.md`](./DataGrid.md) *Lịch sử quyết định*); thanh trong suốt trên nền đặc cùng màu không đổi hình |
