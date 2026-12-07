---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Quản trị đơn vị (khu hệ thống) — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Mục *Danh sách đơn vị* viết lại ngày 2026-11-16 theo [ADR-0152](../../adr/0152-mo-luot-chuyen-man-ba-danh-sach-sang-datagrid-phan-trang-so-toolbar-chi-hanh-dong-co-be-go-data-table-roi-table-cuoi-luot.md), cùng khuôn với [11-vai-tro.md](./11-vai-tro.md): `DataGrid`, `Toolbar`, `Pagination` theo [ListScreen.md](../Templates/ListScreen.md), phân trang số, `page` và `pageSize` trên URL. Mã ở `src/FE` đã chuyển sang `DataGrid` với phân trang số (đọc mã 2026-11-16, lượt chuyển màn của ADR-0152) — bảng "Có thật hôm nay → sẽ thành" ngay dưới ghi từng khoản và neo của nó. Ba hộp thoại (tạo đơn vị, khôi phục quản trị, tạo quản trị mới) giữ spec đã dựng (đọc mã 2026-11-12). Chưa ai chạy ứng dụng, chưa ai mở source ra so trọn từng mục nên `verified:` giữ `chua-doi-chieu`. Lộ trình: khu này dựng sau F3 và đóng khi pha B3 xong ([00-lo-trinh-tong-the.md](../../wiki-core/fe/trien-khai/00-lo-trinh-tong-the.md) §1).

**Viết lại theo Fiori Horizon 1.154 ngày 2026-11-11 (lô 0b; người dùng duyệt Q1–Q4).** Fiori quyết hình thức; **nghiệp vụ giữ nguyên** — xem, tìm đơn vị, tạo đơn vị cùng tài khoản quản trị đầu tiên, ngưng và bật lại, khôi phục quản trị, tạo quản trị mới, mọi kiểm lỗi (khuôn mã đơn vị, gõ lại mã), điều kiện quyền (`isSystemOperator`), câu thông báo và hợp đồng API ([ADR-0141](../../adr/0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md) quyết định 42). Đổi hình thức: bảng là `DataGrid` phân trang số (ADR-0152); hai form "Tạo đơn vị", "Tạo quản trị mới" từ ngăn kéo sang **hộp thoại** (Q2 — form ngắn, không thêm tuyến mới); thao tác dòng luôn hiện qua nút tràn `overflow`; hộp thoại không nút ✕, nút nhấn mạnh **trước**, Huỷ **sau**; "Ngưng hoạt động" theo `ObjectStatus` tông **None** (Q4), "Đang hoạt động" Success; mục menu "Ngưng hoạt động" không đỏ; chế độ xem đã sửa "\*"; đang tải là lớp phủ bận; icon SAP-icons — "Ngưng" `media-pause`, "Bật lại" `media-play` (người dùng duyệt 2026-11-11). **Luật đọc cho cả tệp:** toast cho **lỗi hay cảnh báo** đọc là hộp thông báo của [Dialog.md](../Components/Dialog.md) theo Q3 — câu, `traceId`, hành động giữ; `Toast` `success` giữ là toast.

Tài khoản vận hành hệ thống xem, tìm đơn vị; tạo đơn vị ([V2](../../luong/V2-tao-don-vi-moi.md)); ngưng và bật lại ([V3](../../luong/V3-ngung-va-bat-lai-don-vi.md)); khôi phục tài khoản quản trị của một đơn vị và, khi không còn ai đủ điều kiện, tạo tài khoản quản trị mới ([V4](../../luong/V4-khoi-phuc-quan-tri-don-vi.md)). Màn này không có màn chi tiết, không có danh sách người dùng của đơn vị; muốn xem, sửa dữ liệu bên trong một đơn vị, người vận hành vào **làm việc trong đơn vị đó** (ADR-0159 quyết định 19) — từ đó mọi màn của khung chạy trên dữ liệu đơn vị đó. Một màn, hai `Drawer` (tạo đơn vị, tạo quản trị mới), một hộp thoại (khôi phục quản trị), các hộp xác nhận. Nghiệp vụ: [tenants.md](../../contracts/tenants.md) — không chép lại. Bố cục theo [ListScreen.md](../Templates/ListScreen.md); chế độ xem đã lưu theo [ViewManager.md](../Components/ViewManager.md) và [list-views.md](../../contracts/list-views.md).

**Lượt 2026-11-18 — [ADR-0159](../../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 19 (người dùng chốt cùng ngày, đổi một điểm cùng ngày).** Tài khoản vận hành (*super admin*) có thêm hành động **"Làm việc trong đơn vị này"** ở menu hàng: vào làm việc trong đơn vị đó với toàn quyền, cho tới khi bấm "Thoát" ở thanh đầu (đổi 2026-11-27: trước đó ở dải dưới thanh đầu, nay bỏ dải — [00-khung-ung-dung.md](./00-khung-ung-dung.md)). Khu này vẫn **chỉ của tài khoản vận hành** — người dùng đổi 2026-11-18: *admin nào thì quản lý đơn vị của admin đó, chỉ có superadmin là toàn quyền ở tất cả đơn vị*; quản trị đơn vị không thấy mục menu, không vào được tuyến. Câu "người vận hành không thấy dữ liệu bên trong đơn vị" của tệp này không còn đúng ở chế độ làm việc; chỗ đã sửa ghi ở từng mục. Mục menu "Làm việc trong đơn vị này" đã có mã (đọc mã 2026-11-18, hàng đầu bảng "Có thật hôm nay" bên dưới); các khoản khác của lượt này chưa ai đối chiếu với mã.

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md))
> **Quyền:** cờ `isSystemOperator` qua `systemOperatorGuard` — **không** phải permission ([fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §1, §4). Mọi endpoint mang `[RequireSystemOperator]` ([tenants.md](../../contracts/tenants.md)). Không phân quyền theo nút: vào được màn là dùng được mọi thao tác. Cơ chế gác sau ADR-0159 (giữ cờ, hay khoá đặc quyền chỉ đến qua cờ vận hành) chờ bản sửa của ADR — [00-khung-ung-dung.md](./00-khung-ung-dung.md) *Cần chốt* 6; spec chỉ chốt *ai* vào được: tài khoản vận hành, không ai khác. Chế độ xem đã lưu chỉ cần đăng nhập ([list-views.md](../../contracts/list-views.md) §1).
> **Đường vào:** mục **cấp một "Đơn vị"** (icon `building`) ở `core-sidenav`, đứng cuối cây — **chỉ đơn vị hệ thống có mục này** (người dùng chốt 2026-10-08). Cơ chế: [ADR-0122](../../adr/0122-don-vi-he-thong-duoc-seed-mot-muc-menu-toi-he-thong-don-vi-moi-tai-khoan-cua-no-mang-co-van-hanh.md) — đơn vị hệ thống, và chỉ nó, được seed đúng một mục menu tới tuyến này; mọi tài khoản của nó mang cờ vận hành nên mục hiện đúng người. Nhãn, khoá, icon, vị trí và lý do chọn: [00-khung-ung-dung.md](./00-khung-ung-dung.md), bảng Quyết định bố cục. URL gõ thẳng vẫn vào được; `systemOperatorGuard` vẫn là chỗ chặn thật. Bản cài đã bootstrap cần người dùng chạy script bù dữ liệu trước khi mục hiện ở `core-sidenav`.

## Có thật hôm nay → sẽ thành

Đối chiếu 2026-11-10, chỉ bằng đọc mã (không chạy ứng dụng). `.html` và `.ts` dưới đây là `danh-sach-don-vi.page.html` và `danh-sach-don-vi.page.ts` ở `src/FE/src/app/platform/he-thong/don-vi/pages/danh-sach/`. Neo bằng chuỗi tìm được trong tệp. Hàng của **danh sách** đọc lại 2026-11-16 sau lượt chuyển màn của ADR-0152: mã đã là `DataGrid`; ảnh chụp màn thật dựng bằng API giả cho thấy bố cục (chưa chạy với BE thật).

| Khoản | Có thật hôm nay | Sẽ thành |
| --- | --- | --- |
| Tuyến và guard | `src/FE/src/app/platform/he-thong/don-vi/don-vi.routes.ts`: chuỗi `systemOperatorGuard` | Giữ |
| Mục menu hàng "Làm việc trong đơn vị này" (ADR-0159 quyết định 19) 🚧 *(viết 2026-11-18, mã về 2026-11-18)* | Có (đọc mã 2026-11-18, chưa chạy test, chưa chạy với BE thật): `.ts`, hàm `mucLamViec` — chỉ khi `this.auth.laVanHanhHeThong()`; icon `building` (chuỗi `icon: 'building',`); **khoá kèm lý do, không ẩn** khi đơn vị ngưng (`lyDoNgungLamViec`) hoặc đang làm việc đúng đơn vị đó (`lyDoDangLamViec`, so `nd.workingTenant === true && nd.tenantCode === dv.code`) — chuỗi `disabledReason: lyDo ? this.translate.instant(lyDo) : undefined,`; đứng **đầu** menu: hàm `mucMenu`, chuỗi `...this.mucLamViec(dv, dangXuLy),` đứng trước `mucTrangThai`; **không hỏi xác nhận**: hàm `vaoLamViec` gọi `this.auth.vaoDonVi(dv.id)` ngay, xong thì `navigateByUrl(this.routes.sauDangNhap`, lỗi thì `this.list.reload({ keepPage: true })` | Khớp mục *Hành động dòng* ở trên. Câu `donVi.menu.lamViec`, `lyDoNgungLamViec`, `lyDoDangLamViec` người dùng duyệt 2026-12-04; chưa đo trên bản chạy; chưa so ca chuyển thẳng từ đơn vị này sang đơn vị khác (*Cần chốt* 9) |
| Ô "Mật khẩu tạm": hai nút phụ "Tạo mật khẩu", "Sao chép" — ba hộp (người dùng chốt 2026-11-18) 🚧 *(viết 2026-11-18, mã về 2026-11-18)* | Có (đọc mã 2026-11-18, chưa chạy test, chưa chạy với BE thật): ba hộp dùng `<core-temp-password-field` — `src/FE/src/app/platform/he-thong/don-vi/components/hop-tao-don-vi/hop-tao-don-vi.component.html` (một chỗ) và `hop-quan-tri-don-vi/hop-quan-tri-don-vi.component.html` (hai chỗ: khôi phục, tạo quản trị mới); hành vi ở [FormField.md](../Components/FormField.md) khối *Ô mật khẩu tạm* | Component chưa có ca kiểm; ba điểm còn chờ ở [FormField.md](../Components/FormField.md) *Cần chốt* 8 |
| Focus lúc mở màn (viết 2026-11-17) | Có (đọc mã 2026-11-17): `.ts`, chuỗi `import { focusKhiMoDanhSach }` từ `shared/components/list-view/list-view-focus` — thêm sau lần đo 2026-11-16 thấy focus đứng ở `<body>` | Chưa đo lại bằng trình duyệt — `test-engineer` |
| Khối rỗng và lỗi tải | Có (đọc mã 2026-11-12) — `.html`: `<core-empty-state` với chuỗi `variant="error"`, `variant="first-use"` và chuỗi `coreEmptyActions` (không còn `size="sm"` — cỡ tự chọn theo bề rộng) | Giữ — [EmptyState.md](../Components/EmptyState.md) |
| Đầu trang, khối danh sách | Có (đọc mã 2026-11-16) — `.html`: chuỗi `<core-page-header [title]` rồi `<core-data-grid`, kèm `[rowActionsTemplate]`; `.scss` không còn khối `core-data-grid` (host của lưới tự ăn phần còn lại của cột `[coreFill]`). Không còn `core-table` | — |
| Danh sách: chữ trong ô, cột phụ khi hẹp | Có (đọc mã 2026-11-16) — `danh-sach-don-vi.page.ts`: chuỗi `const KHOA_COT_CORE = ['code', 'name', 'trangThai', 'createdAt'] as const;`, chuỗi `function cotCore(): CotCore<KhoaCotCore>[] {` với `grow: true` ở cột `name` và `identifier: true` ở cột `code`; không còn `popinBelow`. Ô một dòng, cắt `…`, một Tooltip ủy quyền do `DataGrid` làm (`data-grid.component.html`, chuỗi `coreTooltipDelegate="td.o, th.o"`) | — |
| Thanh công cụ trong khung | Có (đọc mã 2026-11-16) — `.ts`: chuỗi `protected readonly toolbar: ToolbarConfig = {` với `search: { placeholderKey: 'donVi.timKiem.nhan' },`, `views: true,`, `primary: { id: 'tao', labelKey: 'donVi.hanhDong.tao', icon: 'add' },`; `.html`: chuỗi `[toolbarConfig]="toolbar"`, `[viewsTemplate]="tplXem"`. Không `columns`, `filter`, `bulk`, `import`, `export` | — |
| Chế độ xem đã lưu | Có (đọc mã 2026-11-16) — `.html`: chuỗi `<core-view-manager [views]="xem" />` trong `<ng-template #tplXem>` (không `count`, không `itemLabel`); `.ts`: chuỗi `const KHOA_DANH_SACH = 'core.tenants'`, chuỗi `taoCheDoXem({`, chuỗi `...listViewTargets(this.store),`; `shared/components/list-view/list-view-targets.ts`, chuỗi `pageSize: q.pageSize,` (chế độ xem mang `pageSize`). Việc kiểm với BE thật ([list-views.md](../../contracts/list-views.md)) chưa chạy — phụ thuộc môi trường | — |
| Menu hàng | Có (đọc mã 2026-11-12) — `.ts`: chuỗi `key: 'ngung'`, `key: 'bat-lai'`, `key: 'khoi-phuc'`, `key: 'tao-quan-tri'`; chuỗi `icon: 'media-pause'`, `icon: 'media-play'`, `icon: 'key'`, `icon: 'add'` (icon SAP-icons; không còn `power`, `plus`); chuỗi `danger: true` ở mục ngưng — chỉ dồn cuối, không đỏ ([Menu.md](../Components/Menu.md)) | Giữ |
| Thông báo trong hộp thoại | `hop-tao-don-vi.component.html` và `hop-quan-tri-don-vi.component.html`: chuỗi `<core-alert tone="danger">`; hộp khôi phục thêm chuỗi `<core-alert tone="info">` | Giữ — đã là `core-alert` ([Alert.md](../Components/Alert.md)) |
| Hộp xác nhận ngưng; bật lại không hỏi | `.html`: chuỗi `<core-dialog-confirm` với `severity="warning"`; `.ts`: chuỗi `xuLyDatTrangThai(dv, true)` | Giữ |
| Ngày tạo | Có (đọc mã 2026-11-16) — `.html`: chuỗi `coreDataGridCell="createdAt"` rồi `dv.createdAt \| coreDate` (pipe `coreDate` của [Format.md](../Components/Format.md)); `.ts`: chuỗi `align: 'end',` ở cột `createdAt`. Ảnh chụp API giả 2026-11-16 cho thấy cột căn cuối | Không còn nợ. Chưa kiểm trên bản chạy với BE thật |
| `CORE.TENANT.NOT_FOUND` — tải lại danh sách | `.ts`: chuỗi `if (laKhongTimThay(err)) this.list.reload({ keepPage: true });`; nhánh bật lại gọi `dichLoiHoacMatKetNoi` rồi `this.list.reload({ keepPage: true })`; hai callback NOT_FOUND của hộp khôi phục, tạo quản trị cũng `reload({ keepPage: true })` | Giữ — sau thao tác trên một dòng thì giữ trang đang xem; chỉ thao tác Tạo dùng `reload()` mặc định (về trang 1) |
| Hộp "Tạo đơn vị" | `hop-tao-don-vi.component.html`: chuỗi `<fieldset class="don-vi-form-nhom__khoi">` với `donVi.form.nhomDonVi` và `donVi.form.nhomQuanTri`; `state/tao-don-vi.store.ts` (thư mục `state/` của miền đơn vị): chuỗi `MA_DON_VI_PATTERN` | Giữ nội dung. Banner thành `core-alert` |
| Hai khung quản trị trong một component; ô "Gõ lại mã đơn vị" kiểm ở FE, không gửi | Có (đọc mã 2026-11-12) — `hop-quan-tri-don-vi.component.html`: **hai** `<core-dialog` — "Khôi phục quản trị" (chuỗi `form="hop-khoi-phuc-quan-tri-form"`) và "Tạo quản trị mới" (chuỗi `form="hop-tao-quan-tri-form"`); `state/khoi-phuc-tao-quan-tri.store.ts`: chuỗi `kiemKhopMa` | Giữ |
| Form tạo đơn vị: khung | Có (đọc mã 2026-11-12) — `components/hop-tao-don-vi/hop-tao-don-vi.component.html`: chuỗi `<core-dialog` kèm `size="md"`, `[dirty]="form().dirty"`, `[loadingBlocksClose]="dangLuu()"`, `(dismissAttempted)="dismissAttempted.emit()"`; hai `<fieldset class="don-vi-form-nhom__khoi">`; nút chính `type="submit"` kèm `form="hop-tao-don-vi-form"` (chuỗi `coreDialogFooter`) đứng **trước** nút Huỷ; hộp hỏi rời `<core-dialog-confirm` `severity="ask"` | Giữ |
| Form tạo quản trị mới: khung | Có (đọc mã 2026-11-12) — `components/hop-quan-tri-don-vi/hop-quan-tri-don-vi.component.html`: chuỗi `<core-dialog` thứ hai (hộp "Tạo quản trị mới", `size="md"`); năm `core-form-field` trong `<form`; nút chính `type="submit"` kèm `form="hop-tao-quan-tri-form"`, nút Huỷ `(click)="huyTaoQuanTri()"` đứng sau | Giữ |
| Ca lỗi không kèm `fieldErrors` | Hai store: chuỗi `applyFormFailure(`; `shared/forms/apply-form-failure.ts`; câu do [fe-ui-conventions.md](../../quy-uoc/fe-ui-conventions.md) §6.2 quyết | Giữ |
| Phân trang số, `page` và `pageSize` trên URL (ADR-0152 quyết định 4) | Có (đọc mã 2026-11-16) — `danh-sach-don-vi.page.html`: chuỗi `(pageStateChange)="list.setPaging($event)"`, `[page]="list.page()"`, `[pageSize]="list.pageSize()"`; `src/FE/src/app/core/list/list-state.store.ts`, chuỗi `setPaging(change: ListPagingChange): void {`; không còn `loadMore`, `KHOA_PHAN_TRANG_CU`. Ca kiểm: `e2e/man/20-don-vi.spec.ts` khối `test.describe('đơn vị — danh sách — phân trang số'` và `danh-sach-don-vi.giu-hanh-vi-bang.spec.ts` khối `describe('phân trang số phía máy chủ'` | — |
| Seam cột dự án; cột chọn | Có (đọc mã 2026-11-16) — `src/FE/src/app/platform/config/cot-mo-rong.ts`, chuỗi `export function sangCotDataGrid<T>(`; `danh-sach-don-vi.page.ts`, chuỗi `...sangCotDataGrid(this.cotMoRong),`; `.html`, chuỗi `@for (c of cotMoRong; track c.key) {` (một mẫu `coreDataGridCell` lặp, ô là `c.value(dv)`); `src/FE/src/app/shared/components/data-grid/data-grid.component.ts`, chuỗi `protected readonly coCotChon = computed(() => coCotChon(this.toolbarConfig()));` — màn không khai `bulk` nên không cột chọn ([DataGrid.md](../Components/DataGrid.md) mục *Chọn nhiều dòng*) | — |
| Hai form tạo: `Drawer` → `Dialog` (Fiori, Q2) | **Có** — xem hai hàng *Form tạo …: khung* | — |
| "Ngưng hoạt động" None, icon `media-pause` / `media-play` (Fiori, Q4) | Có (đọc mã 2026-11-12) — `pages/danh-sach/danh-sach-don-vi.page.html`, chuỗi `<core-tag tone="none">` (ngưng) và chuỗi `<core-tag tone="success">` (hoạt động); icon: hàng *Menu hàng* | Không còn nợ |

---

## Danh sách đơn vị (`/he-thong/don-vi`)

### Sơ đồ bố cục

```text
- Khung ứng dụng — 00-khung-ung-dung.md; `core-sidenav` có mục cấp một "Đơn vị" (chỉ đơn vị hệ thống) → tuyến này
  - main — màn lấp đúng chiều cao main nên main không cuộn — chỉ thân bảng cuộn; màn quá thấp thì main cuộn (ListScreen.md §4)
    - PageHeader — title + description; KHÔNG nút (nút chính ở Toolbar)
    - core-data-grid fill — khối danh sách, một khung (DataGrid.md); KHÔNG cột chọn
      - Toolbar placement="attached" — một hàng cao cố định, chỉ có chế độ thường
        - nhóm trái, theo thứ tự:
          - ô tìm — config.search → searchText: tìm theo mã hoặc tên đơn vị; Esc xoá; không nút Bộ lọc
          - chế độ xem — config.views + viewsTemplate: core-view-manager — tên + "*" khi đã sửa + mũi tên
              (listKey core.tenants; không cột tuỳ biến, không bộ lọc); KHÔNG câu đếm — không truyền count,
              itemLabel; số bản ghi chỉ ở dòng "a–b / N" của Pagination
          - KHÔNG chip: đơn vị hệ thống không bị giới hạn theo đơn vị, và danh sách không có điều kiện hệ thống tự áp
        - nhóm phải: nút chính — config.primary: Button primary "Thêm mới", icon add, nhãn đầy đủ, không "…"
        - KHÔNG khai: Nhập, Xuất, Cài đặt bảng, bộ lọc, bulk (ADR-0149 quyết định 5, ADR-0152 quyết định 6)
      - vùng cuộn — thẻ <table> thật, vùng cuộn DUY NHẤT: tiêu đề dính; cột "Mã đơn vị" ghim trái, cột hành động ghim phải;
          hàng một dòng, chữ dài cắt "…" kèm MỘT Tooltip ủy quyền cho cả thân; KHÔNG rowClick (không có màn chi tiết)
        - cột (theo response GET /system/tenants):
          - Mã đơn vị — code, identifier, sortable; ô định danh, không liên kết
          - Tên đơn vị — name, sortable, grow
          - Trạng thái — Tag kiểu ObjectStatus: isActive → success "Đang hoạt động" / none "Ngưng hoạt động"
          - Ngày tạo — createdAt, sortable, align end, pipe coreDate
        - cột hành động (rowActionsTemplate) — ghim phải, LUÔN HIỆN
          - nút tràn chỉ-icon ghost overflow → core-menu-list, không tiêu đề, không mục đỏ
              isActive = true  → mục "Ngưng hoạt động" (icon media-pause; dồn cuối sau vạch ngăn, hình như mục thường)
              isActive = false → mục "Bật lại hoạt động" (icon media-play)
              mục "Khôi phục quản trị" (icon key)
              mục "Tạo quản trị mới" (icon add)
              mục "Làm việc trong đơn vị này" (MỚI, ADR-0159 quyết định 19; icon building) — đứng ĐẦU menu, trước vạch ngăn;
                isActive = false → mục khoá kèm lý do (enter trả CORE.TENANT.INACTIVE); dòng là đơn vị đang làm việc → mục khoá kèm lý do
      - emptyTemplate: EmptyState cỡ sm — hai ca, nút trong khe [coreEmptyActions] (mục Trạng thái)
      - errorTemplate: EmptyState variant="error" cỡ sm, nút "Thử lại" trong khe [coreEmptyActions]
      - đang tải: lần đầu hàng giữ chỗ, các lần sau dòng cũ mờ; không dời khung (mục Trạng thái)
      - Pagination — đáy khung: số trang, cỡ trang 20 · 50 · 100 (mặc định 20), dòng "a–b / N"; cao cố định
```

Người vận hành không có hành động hàng loạt nào (ADR-0149 quyết định 5), nên `DataGrid` không vẽ cột chọn và `Toolbar` không có chế độ chọn ([DataGrid.md](../Components/DataGrid.md) mục *Chọn nhiều dòng*). Bốn thao tác của một đơn vị đều là thao tác trên **một** dòng, nằm ở menu của nút tràn.

**"Làm việc trong đơn vị này"** — mục ở menu hàng, gửi ngay, không hỏi xác nhận (vào không ghi gì vào dữ liệu đơn vị; thoát được bất cứ lúc nào). Trước khi gửi: màn này không có form dở nên không hỏi rời trang. Gửi `POST /api/v1/core/system/tenants/{id}/enter` ([tenants.md](../../contracts/tenants.md) §7); mục `loading` không có — menu đóng, vùng nội dung bận. Thành công: khung làm mới phiên và menu, về trang đầu sau đăng nhập của đơn vị đó, hiện nút "Thoát" ở thanh đầu (dải "Đang làm việc trong đơn vị" bỏ 2026-11-27) — hành vi của khung ở [00-khung-ung-dung.md](./00-khung-ung-dung.md). Đang làm việc trong một đơn vị mà mở lại màn này (mục "Đơn vị" vẫn có cho tài khoản vận hành) thì chọn mục ở dòng đơn vị khác là chuyển thẳng sang đơn vị đó — khung coi như thoát rồi vào (*Cần chốt* 9).

Tham số URL: `page`, `pageSize`, `sortBy` (`code` · `name` · `createdAt`), `sortDescending`, `searchText` — đúng tên trên dây. `page` đếm từ 1; `pageSize` chọn trong `20`, `50`, `100`; giá trị mặc định (`page` = 1, `pageSize` = 20, sắp theo `name` tăng dần) không lên URL. Đổi trang, đổi cỡ trang thêm một bước lịch sử; gõ ô tìm thay URL tại chỗ. Đổi từ khoá, sắp xếp, cỡ trang hay chế độ xem — và sau khi **tạo** một đơn vị — thì về trang 1; sau thao tác ghi trên một dòng (Ngưng/Bật lại, Khôi phục mật khẩu, Tạo quản trị) và nút **Thử lại** thì danh sách tải lại và giữ trang đang xem (`reload({ keepPage: true })`); trang vượt trang cuối thì store tải trang cuối có dữ liệu một lần và `replaceUrl` ([fe-architecture.md](../../quy-uoc/fe-architecture.md) §2.8 luật 9, [ADR-0152](../../adr/0152-mo-luot-chuyen-man-ba-danh-sach-sang-datagrid-phan-trang-so-toolbar-chi-hanh-dong-co-be-go-data-table-roi-table-cuoi-luot.md)). Chế độ xem mặc định chỉ áp khi URL không mang tham số truy vấn nào. Đơn vị hệ thống không có trong kết quả (card §1) nên không cần khoá thao tác nào cho nó.

| Quyết định | Căn cứ |
| --- | --- |
| Vào màn thì focus vào ô tìm của `Toolbar`; mở từ liên kết đã mang điều kiện (URL có từ khoá, sắp xếp, trang, chế độ xem) thì focus vùng cuộn của lưới. Khung lưới dừng cách đáy khung nhìn đúng đệm dưới của vùng nội dung | [ListScreen.md](../Templates/ListScreen.md) §4; LW13, bảng dịch hàng 31; [AppShell.md](../Components/AppShell.md) mục *Kích thước* |
| **Khung của form: `Dialog` cho cả ba form** — tạo đơn vị (sáu trường, hai nhóm), tạo quản trị mới (năm trường), khôi phục quản trị (ba trường). Người dùng duyệt Q2 ngày 2026-11-11: Fiori không có ngăn kéo; form ngắn → hộp thoại, form dài → trang riêng; cả ba form không cuộn ở desktop nên là hộp thoại — không thêm tuyến mới. Nghiệp vụ không đổi | [Dialog.md](../Components/Dialog.md) mục *Khi nào dùng* · ADR-0141 quyết định 40, 42 |
| Cùng khuôn bố cục với [11-vai-tro.md](./11-vai-tro.md): `Toolbar` `attached` do `DataGrid` vẽ, ô tìm và chế độ xem trong một hàng cao cố định; không bộ lọc, Xuất, Cài đặt bảng, Nhập, hành động hàng loạt — tìm, sắp xếp, phân trang có ở BE; lọc mới và xuất đơn vị vượt phạm vi (dòng 2026-11-10 về danh sách tính năng BE pha 5); hành động hàng loạt chưa có BE | [nhat-ky-quyet-dinh.md](../../adr/nhat-ky-quyet-dinh.md) dòng pha 5; [ListScreen.md](../Templates/ListScreen.md) §3; ADR-0152 quyết định 6 |
| Cột hành động luôn hiện (mọi màn): màn không có trang chi tiết, năm thao tác của hàng (bốn của quản trị đơn vị cộng "Làm việc trong đơn vị này") nằm ở menu của nút tràn, luôn nhìn thấy nên không cần đường thứ hai | [DataGrid.md](../Components/DataGrid.md) mục *Vai cột* |
| `PageHeader` giữ `placement="content"` và mô tả, như màn vai trò; câu mô tả nói rõ ranh giới của người vận hành nên không bỏ | [PageHeader.md](../Components/PageHeader.md) §Biến thể |
| Ngưng hoạt động và bật lại là **hai** icon: `media-pause` cho "Ngưng hoạt động", `media-play` cho "Bật lại hoạt động" (người dùng duyệt 2026-11-11 — SAP-icons không có icon nút nguồn riêng; `log` là icon Đăng xuất). Mục "Ngưng" không tô đỏ — Fiori `sap.m.Menu` không có mục đỏ; trạng thái hiện tại đọc ở cột "Trạng thái" | [Icons.md](../Icons.md) · [Menu.md](../Components/Menu.md) |
| "Ngưng hoạt động" là `Tag` tông **none** (Fiori `ObjectStatus` `None`); "Đang hoạt động" tông success | Người dùng duyệt Q4 2026-11-11 · [V3](../../luong/V3-ngung-va-bat-lai-don-vi.md) bước 5 · [Tag.md](../Components/Tag.md) §Biến thể |
| **Không câu đếm ở hàng chế độ xem.** `ViewManager` đứng trong `viewsTemplate` của `Toolbar` không nhận `count`, `itemLabel`; số bản ghi chỉ ở dòng *a–b / N* của `Pagination` ở đáy khung (người dùng chốt 2026-11-16, *Cần chốt* 8) | [ViewManager.md](../Components/ViewManager.md) §Mục đích; [Pagination.md](../Components/Pagination.md) |
| **Ô tìm dùng một khoá cho nhãn và placeholder.** Màn khai `search.placeholderKey` và không khai `search.labelKey` (tuỳ chọn, thiếu thì `Toolbar` dùng `placeholderKey`); cùng khoá `donVi.timKiem.nhan` làm nhãn truy cập — nhãn đã nói tìm theo gì ("Tìm theo mã hoặc tên đơn vị") nên placeholder trùng chữ không thiếu thông tin, đạt WCAG 2.5.3 | [Toolbar.md](../Components/Toolbar.md) mục *API*; [Search.md](../Components/Search.md) mục *Nhãn*; *Cần chốt* 7 |
| Chế độ xem chỉ lưu `query`, `sort` và `pageSize` — `20`, `50` hay `100`, thiếu khoá hay ngoài ba cỡ thì `20` (ADR-0145 quyết định 5); chế độ xem chuẩn "Tiêu chuẩn" khai trong mã: không tìm kiếm, sắp xếp rỗng (không gửi `sortBy` — thứ tự là mặc định của máy chủ, `name` tăng dần, [tenants.md](../../contracts/tenants.md) §1), `pageSize` mặc định. `listKey` là `core.tenants` | [ViewManager.md](../Components/ViewManager.md); [list-views.md](../../contracts/list-views.md) §1 |
| Ô "Mật khẩu tạm" có nút hiện/ẩn (`revealable` bật sẵn), **không** có ô nhập lại — ở mọi hộp có ô này; cùng quyết định với [10-nguoi-dung.md](./10-nguoi-dung.md) | [FormField.md](../Components/FormField.md) §API |
| 🚧 Ô "Mật khẩu tạm" mang thêm hai nút "Tạo mật khẩu", "Sao chép" — ở cả ba hộp có ô này: Tạo đơn vị (nhóm "Tài khoản quản trị đầu tiên"), Khôi phục quản trị, Tạo quản trị mới (người dùng chốt 2026-11-18). Hệ thống chỉ giữ bản băm, không hiện mật khẩu cũ; quên thì người vận hành đặt lại bằng mật khẩu sinh ngẫu nhiên, chép gửi người nhận, người nhận đổi ở lần đăng nhập đầu. Hành vi, chữ, accessibility, bố cục: một chỗ, ở FormField.md — màn không đặt lại. Toast thành công của màn vẫn nhắc chuyển mật khẩu, không đổi | [FormField.md](../Components/FormField.md) khối *Ô mật khẩu tạm* · [10-nguoi-dung.md](./10-nguoi-dung.md) |
| Khuôn mã đơn vị kiểm ở FE trước khi gửi, cùng khuôn với card (tập ký tự, ký tự đầu, độ dài tối đa sống ở card — màn không chép biểu thức); FE **chuyển chuỗi về chữ HOA** trước khi kiểm và gửi, ô đổi sang chữ hoa khi rời ô. Sai khuôn → `CORE.CLIENT.VALIDATION_PATTERN`; quá dài → `CORE.CLIENT.VALIDATION_MAXLENGTH`; máy chủ vẫn kiểm lại, trả `CORE.VALIDATION.FAILED` khoá `Code` | [tenants.md](../../contracts/tenants.md) §2 |
| Ô "Mã đơn vị" **không** đặt `maxlength` — độ dài tối đa chỉ do validator báo lỗi (`CORE.CLIENT.VALIDATION_MAXLENGTH`), không chặn lúc gõ. Ba lý do: (1) `maxlength` gốc của trình duyệt **cắt im lặng** cả chuỗi dán; mã đơn vị là thứ người dùng của đơn vị gõ lúc đăng nhập, nên một mã dài dán vào bị cắt vẫn ra chuỗi hợp khuôn nhưng **sai**, và đơn vị được tạo với mã sai mà không ai thấy lỗi — báo lỗi thì người vận hành thấy; (2) con số tối đa sống ở card, thuộc tính `maxlength` là nguồn thứ hai cho cùng con số; (3) câu `VALIDATION_MAXLENGTH` và cách báo sau-khi-gõ đã là khuôn chung của mọi ô có độ dài tối đa (vd [03-ho-so-ca-nhan.md](./03-ho-so-ca-nhan.md)), không riêng ô này. Đánh đổi chấp nhận: mất việc ngừng nhận phím ở ký tự thứ 51 | [FormField.md](../Components/FormField.md) §API dự kiến — không có `maxlength`, có ghi lý do |
| Hộp "Ngưng hoạt động" là `core-dialog-confirm` mức `warning` (hậu quả rộng nhưng khắc phục được bằng bật lại); tiêu đề nêu **tên và mã**; xác nhận → `PUT .../active` với `isActive` = `false`. Không thay bằng "Hoàn tác" của NXT: [V3](../../luong/V3-ngung-va-bat-lai-don-vi.md) bước 5 chốt bước xác nhận vì ngưng chặn đăng nhập của mọi tài khoản của đơn vị | [V3](../../luong/V3-ngung-va-bat-lai-don-vi.md) bước 5 · [tenants.md](../../contracts/tenants.md) §3 |
| "Bật lại hoạt động" không hỏi xác nhận (thao tác khôi phục); gửi ngay `isActive` = `true`; `Toast` `success`; tải lại danh sách và giữ trang đang xem | [Dialog.md](../Components/Dialog.md) §Khi nào dùng — hộp xác nhận không dùng cho thao tác khôi phục |
| Hộp khôi phục và hộp tạo quản trị có ô "Gõ lại mã đơn vị": so với `code` của hàng, kiểm ở FE, **không** gửi lên (card §4 nhận đúng hai trường); so không phân biệt hoa thường; chưa khớp → lỗi dưới ô `CORE.CLIENT.VALIDATION_MISMATCH`, focus về ô, không gọi API | [tenants.md](../../contracts/tenants.md) §2, §4 |
| Toast khôi phục **không** nêu gì về tài khoản đích (phản hồi không mang dữ liệu đó); xác minh người yêu cầu và kênh chuyển mật khẩu tạm là quy trình ngoài phần mềm, hộp không có trường cho việc đó | [tenants.md](../../contracts/tenants.md) §4 · [ADR-0029](../../adr/0029-dat-lai-mat-khau-ho-va-khoi-phuc-xuyen-don-vi.md) |

**Hộp thoại "Tạo đơn vị"** — `core-dialog` ([Dialog.md](../Components/Dialog.md); nơi dùng giữ `[open]` là giá trị dẫn xuất của store) cỡ `md`, sáu trường chia hai nhóm có tiêu đề (`<fieldset>` cộng `<legend>`), một cột; khe giữa hai nhóm `--core-space-section-md`; focus vào ô "Mã đơn vị" lúc mở. Theo Q2 thay `Drawer` cỡ `md`; **trường, nhóm, kiểm lỗi, câu chữ và luật hỏi khi bỏ form đã đổi giữ nguyên**:

```text
- core-dialog size="md" — title donVi.form.tieuDe; không description; dirty khi form đã đổi; loadingBlocksClose khi đang gửi
  - đầu: <h2> tiêu đề — KHÔNG nút ✕ (Fiori)
  - thân (cuộn riêng; cột hẹp hơn 600 nên nhãn ở trên ô, có ":" và "*" bắt buộc)
    - core-alert tone="danger" cỡ nhỏ (lỗi không gắn được vào ô, gồm CORE.TENANT.SEED_FAILED) — đầu thân
    - nhóm "Đơn vị"
      - core-form-field required "Mã đơn vị" — input[coreInput] text, khuôn và độ dài tối đa theo tenants.md §2 (kiểm bằng validator, không đặt maxlength — bảng Quyết định), FE kiểm cùng khuôn trước khi gửi; gợi ý: câu tĩnh nêu khuôn bằng lời
      - core-form-field required "Tên đơn vị" — input[coreInput] text
    - nhóm "Tài khoản quản trị đầu tiên"
      - core-form-field required "Tên đăng nhập" — input[coreInput] text, autocomplete off
      - core-form-field required "Email" — input[coreInput] text, inputmode email, autocomplete off
      - core-form-field required "Họ tên" — input[coreInput] text
      - core-form-field required "Mật khẩu tạm" — input[coreInput] password, revealable (mặc định), autocomplete new-password; không có ô nhập lại; gợi ý: câu chính sách tĩnh
          + hai nút phụ ghost nhỏ "Tạo mật khẩu" · "Sao chép" (MỚI 🚧, component `core-temp-password-field` — FormField.md khối "Ô mật khẩu tạm")
  - chân [coreDialogFooter] (cố định, dồn phải): button primary "Tạo đơn vị" (loading khi đang gửi) · button "Huỷ" — nhấn mạnh TRƯỚC, Huỷ SAU
```

| Khoản | Quyết định | Căn cứ |
| --- | --- | --- |
| Cỡ | `md`; sáu trường, hai nhóm, một cột. Thân tự cuộn khi khung nhìn thấp, đầu và chân vẫn hiện | [Dialog.md](../Components/Dialog.md) mục *Kích thước* |
| Tiêu đề, mô tả | `title` là khoá `donVi.form.tieuDe` — khoá có sẵn. Không `description` | Nghiệp vụ không đổi |
| Chân | "Tạo đơn vị" `primary` **trước**, "Huỷ" **sau**, dồn phải. Nút primary là `type="submit"` gắn `form` để Enter trong một ô cũng gửi | [Dialog.md](../Components/Dialog.md) mục *Biến thể* (chân hộp), mục *Hộp thoại có form* |
| Focus lúc mở | `initialFocus` `first-field`: "Mã đơn vị" (`Alert` đầu thân không nhận focus). Thứ tự Tab: thân theo thứ tự đọc → chân | [Dialog.md](../Components/Dialog.md) mục *Accessibility* |
| Focus lúc đóng | Về nút "Thêm mới" ở hàng công cụ của khung lưới — phần tử giữ focus lúc mở; không còn trong DOM thì về `main` | [Dialog.md](../Components/Dialog.md) mục *Accessibility* |
| Đóng khi chưa lưu | Hai đường: Escape và "Huỷ"; bấm nền **không** đóng (Fiori). Form chưa đổi → đóng ngay; form đã đổi (`dirty`) → hộp ở lại, phát `dismissAttempted`, màn mở hộp xác nhận mức `ask` với chữ `chung.roiBieuMau.*` — **giữ nguyên câu**, dùng chung với [10-nguoi-dung.md](./10-nguoi-dung.md) | [Dialog.md](../Components/Dialog.md) mục *Hành vi khi người dùng đóng* |
| Đang gửi | `loadingBlocksClose` bật: Escape và "Huỷ" không đóng; nút "Tạo đơn vị" `loading`, bấm hai lần chỉ gửi một lần | [Dialog.md](../Components/Dialog.md) mục *Trạng thái* |
| Lỗi máy chủ | Như hôm nay: lỗi gắn được vào ô → thông điệp trạng thái của ô; lỗi còn lại, kể cả 429 và `CORE.TENANT.SEED_FAILED` → `Alert` `danger` đầu thân, hộp giữ mở, nội dung giữ nguyên; bấm gửi khi form sai → focus về ô sai đầu tiên | Bảng mã lỗi — không đổi |
| Lưu thành công | Nơi dùng đặt `open` về `false` — hộp đóng, trả focus, **không** phát `closed`; rồi `Toast` `success`, tải lại danh sách (tạo thì về trang 1, thao tác dòng thì giữ trang đang xem) | [Dialog.md](../Components/Dialog.md) mục *Hành vi khi người dùng đóng* |
| Khung nhìn hẹp | Hộp rộng bằng khung nhìn trừ hai lề, căn giữa | [Dialog.md](../Components/Dialog.md) mục *Responsive* |

Khoá `fieldErrors` của `POST /system/tenants` trùng tên field request, PascalCase (card §2): `Code` → "Mã đơn vị", `Name` → "Tên đơn vị", `AdminUserName` → "Tên đăng nhập", `AdminEmail` → "Email", `AdminFullName` → "Họ tên", `AdminTempPassword` → "Mật khẩu tạm". Tạo xong: đóng hộp, `Toast` `success`, tải lại danh sách về trang 1; phản hồi **không** mang mật khẩu, màn không hiện lại mật khẩu vừa gõ. `SEED_FAILED` giữ nguyên hộp và nội dung — mã vẫn trống nên gửi lại được.

**Hộp thoại "Khôi phục quản trị"** — `Dialog` cỡ `sm`, **giữ hộp thoại** (ba trường, thuộc ngưỡng 1–3 trường → `Dialog`; việc cần dứt điểm kèm bước gõ lại mã xác nhận):

```text
- core-dialog size="sm" — tiêu đề nêu tên đơn vị
  - thân
    - core-alert tone="info" cỡ nhỏ — ai là đích hợp lệ
    - core-alert tone="danger" cỡ nhỏ (lỗi không gắn được vào ô)
    - core-form-field required "Tên đăng nhập" — input[coreInput] text, autocomplete off
    - core-form-field required "Mật khẩu tạm" — input[coreInput] password, revealable (mặc định), autocomplete new-password; không có ô nhập lại; gợi ý: câu chính sách tĩnh
        + hai nút phụ ghost nhỏ "Tạo mật khẩu" · "Sao chép" (MỚI 🚧, component `core-temp-password-field` — FormField.md khối "Ô mật khẩu tạm")
    - core-form-field required "Gõ lại mã đơn vị" — input[coreInput] text, autocomplete off; gợi ý nêu mã cần gõ
  - đầu: tiêu đề — KHÔNG nút ✕ (Fiori)
  - chân (dồn phải): button primary "Đặt mật khẩu tạm" type="submit" form="hop-khoi-phuc-quan-tri-form" · button "Huỷ" — nhấn mạnh TRƯỚC, Huỷ SAU
      (loading; hộp không đóng được khi đang gửi)
```

Thân bọc trong `<form id="hop-khoi-phuc-quan-tri-form">`; Enter trong một ô gửi form — [Dialog.md](../Components/Dialog.md) mục *Hộp thoại có form* (người dùng chốt 2026-11-11). Có (đọc mã 2026-11-11): `src/FE/src/app/platform/he-thong/don-vi/components/hop-quan-tri-don-vi/hop-quan-tri-don-vi.component.html`, chuỗi `form="hop-khoi-phuc-quan-tri-form"` trên nút chính `type="submit"`; `ngSubmit` là đường gửi duy nhất. Không còn nợ FE.

Xong: đóng hộp, `Toast` `success`.

**Hộp thoại "Tạo quản trị mới"** — `core-dialog` cỡ `md` (thay `Drawer` theo Q2), mở từ menu hàng khi không còn tài khoản nào đủ điều kiện khôi phục ([V4](../../luong/V4-khoi-phuc-quan-tri-don-vi.md)). Năm trường, một cột: bốn ô như nhóm "Tài khoản quản trị đầu tiên" của hộp "Tạo đơn vị" (không có `<fieldset>`), thêm ô "Gõ lại mã đơn vị" cùng luật hộp khôi phục; gửi `POST /api/v1/core/system/tenants/{id}/admins`, khoá `fieldErrors`: `UserName`, `Email`, `FullName`, `TempPassword`. Xong: đóng drawer, `Toast` `success`; phản hồi không mang mật khẩu.

```text
- core-dialog size="md" — title donVi.taoQuanTri.tieuDe (tham số: tên đơn vị); không description; dirty khi form đã đổi; loadingBlocksClose khi đang gửi; KHÔNG nút ✕
  - thân
    - core-alert tone="danger" cỡ nhỏ (lỗi không gắn được vào ô) — đầu thân
    - core-form-field required "Tên đăng nhập" · "Email" · "Họ tên" · "Mật khẩu tạm" — như nhóm "Tài khoản quản trị đầu tiên", kể cả hai nút phụ của ô mật khẩu (🚧)
    - core-form-field required "Gõ lại mã đơn vị" — input[coreInput] text, autocomplete off; gợi ý nêu mã cần gõ
  - chân [coreDialogFooter] (dồn phải): button primary "Tạo tài khoản" (loading) · button "Huỷ" — nhấn mạnh TRƯỚC, Huỷ SAU
```

Khung **như hộp "Tạo đơn vị"** (bảng trên), trừ các dòng sau: focus lúc mở vào ô "Tên đăng nhập"; focus lúc đóng về nút tràn của hàng — nơi Menu hàng trả focus khi đóng — hay `main` khi hàng không còn trong DOM (**chưa đo trên bản chạy**: mục menu đóng ngay lúc chọn nên phần tử giữ focus lúc mở tấm do `Menu` quyết, [Menu.md](../Components/Menu.md)); `title` dùng lại khoá `donVi.taoQuanTri.tieuDe`; nút chân dùng lại `donVi.taoQuanTri.xacNhan`. Ô "Gõ lại mã đơn vị" chưa khớp mã của hàng → lỗi dưới ô `CORE.CLIENT.VALIDATION_MISMATCH`, focus về ô, không gọi API — không đổi.

### Câu chữ

Câu không ghi nguồn: người dùng duyệt 2026-09-15 ([Screen.md](../Templates/Screen.md) §2). Câu mới của lượt viết lại ngày 2026-11-10 (danh từ đếm, 429) người dùng duyệt chung cùng ngày ([nhat-ky-quyet-dinh.md](../../adr/nhat-ky-quyet-dinh.md), dòng về phạm vi lời duyệt chung).

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề màn, tiêu đề tab | Đơn vị | `donVi.tieuDe` |
| Mô tả dưới tiêu đề | Các đơn vị dùng hệ thống. Muốn xem, sửa dữ liệu của một đơn vị, chọn "Làm việc trong đơn vị này". — câu cũ "Người vận hành không xem được dữ liệu bên trong đơn vị." sai từ ADR-0159 quyết định 19 | `donVi.moTa` |
| Mục menu hàng · lý do khoá khi đơn vị ngưng · lý do khoá khi đang làm việc trong chính đơn vị đó | Làm việc trong đơn vị này · Đơn vị đang ngưng hoạt động — bật lại trước khi vào làm việc. · Bạn đang làm việc trong đơn vị này. | `donVi.menu.lamViec` · `donVi.menu.lyDoNgungLamViec` · `donVi.menu.lyDoDangLamViec` |
| Nút chính — "Thêm mới" không `…` (ngoại lệ có tên của bảng dịch hàng 42, người dùng chốt 2026-11-17); hộp thoại nó mở nêu "Tạo đơn vị" ở tiêu đề. Cùng khoá cho nút của trạng thái rỗng lần đầu | Thêm mới | `donVi.hanhDong.tao` |
| Ô tìm — một khoá cho `search.placeholderKey` của `Toolbar`, đồng thời là tên truy cập · tên truy cập của bảng (`caption`, input `label` của `DataGrid`) | Tìm theo mã hoặc tên đơn vị · Danh sách đơn vị | `donVi.timKiem.nhan` · `donVi.bang.caption` |
| Nút, menu, hộp "Lưu / Quản lý chế độ xem", câu đọc lên | Toàn bộ do `ViewManager` đọc từ khoá dùng chung, màn không khai lại | `chung.cheDoXem.*` ([ViewManager.md](../Components/ViewManager.md) §Khoá i18n) |
| Cột (`labelKey`) | Mã đơn vị · Tên đơn vị · Trạng thái · Ngày tạo | `donVi.cot.ma` · `donVi.cot.ten` · `donVi.cot.trangThai` · `donVi.cot.ngayTao` |
| Tên cột hành động (ẩn thị giác) — do `DataGrid` đặt | Thao tác | `chung.luoi.thaoTac` |
| `Tag` trạng thái | Đang hoạt động · Ngưng hoạt động | `donVi.trangThai.hoatDong` · `donVi.trangThai.ngung` |
| `aria-label` nút mở menu hàng | Hành động cho đơn vị {{ten}} | `donVi.menu.moMenu` |
| Mục menu | Ngưng hoạt động · Bật lại hoạt động · Khôi phục quản trị · Tạo quản trị mới | `donVi.menu.ngung` · `donVi.menu.batLai` · `donVi.menu.khoiPhuc` · `donVi.menu.taoQuanTri` |
| Tiêu đề hộp tạo (`title` của `core-dialog`; khoá có sẵn) | Tạo đơn vị | `donVi.form.tieuDe` |
| Nhãn nhóm | Đơn vị · Tài khoản quản trị đầu tiên | `donVi.form.nhomDonVi` · `donVi.form.nhomQuanTri` |
| Nhãn trường | Mã đơn vị · Tên đơn vị · Tên đăng nhập · Email · Họ tên · Mật khẩu tạm | `donVi.form.ma` · `donVi.form.ten` · `donVi.form.tenDangNhap` · `donVi.form.email` · `donVi.form.hoTen` · `donVi.form.matKhauTam` |
| Gợi ý ô mã (nêu khuôn bằng lời; khuôn máy kiểm sống ở [tenants.md](../../contracts/tenants.md) §2, đổi khuôn thì đổi câu) | Chữ in hoa, chữ số, dấu gạch ngang và gạch dưới; bắt đầu bằng chữ hoặc số. Người dùng của đơn vị gõ mã này khi đăng nhập. | `donVi.form.goiYMa` |
| Lỗi ô mã — sai khuôn · quá dài | Câu của validator khuôn, validator độ dài | `loi.CORE.CLIENT.VALIDATION_PATTERN` · `loi.CORE.CLIENT.VALIDATION_MAXLENGTH` |
| Gợi ý ô mật khẩu tạm (mọi hộp có ô này; dùng chung với [10-nguoi-dung.md](./10-nguoi-dung.md)) | Như màn người dùng | `xacThuc.matKhauTam.goiY` |
| Nút hiện/ẩn mật khẩu tạm (mọi hộp có ô này; dùng chung với [01-dang-nhap.md](./01-dang-nhap.md)) | Hiện mật khẩu ↔ Ẩn mật khẩu | `xacThuc.matKhau.hien` · `xacThuc.matKhau.an` |
| Hai nút phụ của ô mật khẩu tạm (mọi hộp có ô này; dùng chung với [10-nguoi-dung.md](./10-nguoi-dung.md)) | Tạo mật khẩu · Sao chép · Đã sao chép | `chung.matKhauTam.tao` · `chung.matKhauTam.saoChep` · `chung.matKhauTam.daSaoChep` |
| Nút ở chân hộp tạo — "Tạo đơn vị" đứng trước | Tạo đơn vị · Huỷ | `donVi.form.xacNhan` · `chung.huy` |
| Hộp xác nhận rời hộp tạo khi form đã đổi (chữ `chung.roiBieuMau.*`, giữ nguyên; cả hai hộp tạo, dùng chung với [10-nguoi-dung.md](./10-nguoi-dung.md)) | Rời khỏi biểu mẫu khi chưa lưu? · Thay đổi của bạn sẽ mất nếu rời đi. · Rời khỏi · Ở lại | `chung.roiBieuMau.tieuDe` · `chung.roiBieuMau.moTa` · `chung.roiBieuMau.roi` · `chung.roiBieuMau.o` |
| Hộp xác nhận rời hộp "Khôi phục quản trị" khi form đã đổi (hộp thoại — giữ chữ của hộp cũ) | Rời trang? · Thay đổi chưa lưu sẽ mất. · Rời đi | `chung.roiTrang.tieuDe` · `chung.roiTrang.moTa` · `chung.roiTrang.xacNhan` |
| Toast tạo thành công (nhắc bước 8 của [V2](../../luong/V2-tao-don-vi-moi.md)) | Đã tạo đơn vị {{ten}}. Chuyển mật khẩu tạm cho quản trị của đơn vị. | `donVi.thongBao.taoThanhCong` |
| Tiêu đề xác nhận ngưng | Ngưng hoạt động đơn vị {{ten}} ({{ma}})? | `donVi.ngung.tieuDe` |
| Mô tả xác nhận ngưng (nói cả hai hiệu lực) · nút | Mọi tài khoản của đơn vị sẽ không đăng nhập được, và phiên đang mở bị chặn ở thao tác kế tiếp. Bật lại được bất cứ lúc nào. · Ngưng hoạt động | `donVi.ngung.moTa` · `donVi.ngung.xacNhan` |
| Toast ngưng / bật lại thành công | Đơn vị {{ten}} đã ngưng hoạt động. · Đơn vị {{ten}} hoạt động trở lại. | `donVi.thongBao.ngungThanhCong` · `donVi.thongBao.batLaiThanhCong` |
| Tiêu đề hộp khôi phục | Khôi phục quản trị — {{ten}} | `donVi.khoiPhuc.tieuDe` |
| `Alert` đích hợp lệ | Chỉ đặt được mật khẩu tạm cho tài khoản đang mang cờ đặc quyền hoặc đang giữ vai trò hệ thống của đơn vị này. | `donVi.khoiPhuc.ghiChu` |
| Nhãn trường khôi phục · nhãn ô gõ lại mã | Tên đăng nhập · Mật khẩu tạm · Gõ lại mã đơn vị để xác nhận | `donVi.khoiPhuc.tenDangNhap` · `donVi.khoiPhuc.matKhauTam` · `donVi.khoiPhuc.goLaiMa` |
| Gợi ý ô gõ lại mã | Gõ mã {{ma}} của đơn vị này. | `donVi.khoiPhuc.goiYGoLaiMa` |
| Lỗi ô gõ lại mã — không khớp | Câu chung của mã, như ô nhập lại ở [01-dang-nhap.md](./01-dang-nhap.md) | `loi.CORE.CLIENT.VALIDATION_MISMATCH` |
| Nút xác nhận khôi phục · toast khôi phục thành công (không nêu gì về tài khoản đích) | Đặt mật khẩu tạm · Đã đặt mật khẩu tạm. | `donVi.khoiPhuc.xacNhan` · `donVi.thongBao.khoiPhucThanhCong` |
| Tiêu đề hộp tạo quản trị (`title` của `core-dialog`; khoá có sẵn) | Tạo quản trị mới — {{ten}} | `donVi.taoQuanTri.tieuDe` |
| Nhãn trường hộp tạo quản trị | Như nhóm "Tài khoản quản trị đầu tiên" của hộp tạo; ô gõ lại mã như hộp khôi phục | `donVi.form.tenDangNhap` · `donVi.form.email` · `donVi.form.hoTen` · `donVi.form.matKhauTam` · `donVi.khoiPhuc.goLaiMa` |
| Nút xác nhận tạo quản trị | Tạo tài khoản | `donVi.taoQuanTri.xacNhan` |
| Toast tạo quản trị thành công | Đã tạo tài khoản quản trị {{tenDangNhap}}. Chuyển mật khẩu tạm cho người nhận. | `donVi.thongBao.taoQuanTriThanhCong` |
| Rỗng — chưa có đơn vị | Chưa có đơn vị nào · Tạo đơn vị đầu tiên cùng tài khoản quản trị của nó. | `donVi.trong.tieuDe` · `donVi.trong.moTa` |
| Rỗng — tìm không ra | Không có đơn vị nào khớp "{{tuKhoa}}" · Thử từ khoá khác hoặc xoá từ khoá đang tìm. | `donVi.khongKetQua.tieuDe` · `donVi.khongKetQua.moTa` |
| Tiêu đề khối lỗi tải danh sách | Không tải được danh sách đơn vị | `donVi.loi.taiThatBai` |
| Thân khối lỗi | Không có: `danhSach` không mang `MAN_TU_HIEN_LOI`, nên câu theo mã nằm ở interceptor: lỗi nặng và `traceId` ở hộp thông báo, lỗi thường ở toast đỏ (ADR-0142, đổi một phần 2026-11-18) | — |
| Nút thử lại · nút xoá bộ lọc (xoá từ khoá tìm) | Thử lại · Xoá bộ lọc | `chung.thuLai` · `chung.xoaBoLoc` |
| Câu đọc lên của lưới (vùng báo kết quả duy nhất) và thanh phân trang | Do `core-data-grid` đọc từ `chung.luoi.*`, `core-pagination` từ `chung.phanTrang.*`; màn không đặt vùng `aria-live` nào | `chung.luoi.ketQua` · `chung.luoi.khongCoKetQua` · `chung.luoi.khongTaiDuoc` · `chung.phanTrang.*` |
| Gọi quá nhanh (429) | Bạn thao tác quá nhanh. Thử lại sau {{RetryAfterSeconds}} giây. — câu dùng chung của mã | `loi.CORE.RATE_LIMIT.EXCEEDED` |

Mã lỗi → chỗ hiện (câu sống ở `loi.<mã>`). Mọi request ghi mang `MAN_TU_HIEN_LOI` (màn tự hiện, interceptor không mở hộp lỗi chồng — trừ lớp lỗi xuyên suốt); request danh sách **không** mang cờ đó. ✅ Đã đổi tên cờ và kênh (đọc mã 2026-11-12): `src/FE/src/app/core/http/api-result.model.ts`, chuỗi `export const MAN_TU_HIEN_LOI`; lỗi xuyên suốt hiện bằng hộp thông báo ([ADR-0142](../../adr/0142-loi-tu-tang-core-fe-hien-bang-hop-thong-bao-khong-bang-toast-co-bo-qua-toast-loi-doi-ten-man-tu-hien-loi.md)).

| Mã | Endpoint | Hiện ở |
| --- | --- | --- |
| `CORE.VALIDATION.FAILED` — khoá tham số danh sách, gồm `SearchText` | danh sách | `errorTemplate` của `core-data-grid` |
| `CORE.VALIDATION.FAILED` | tạo | Dòng lỗi dưới ô theo khoá `fieldErrors` ở trên; khoá không khớp hoặc không kèm `fieldErrors` → `Alert` trong hộp (quy tắc dưới bảng) |
| `CORE.TENANT.CODE_DUPLICATE` | tạo | Dòng lỗi dưới ô "Mã đơn vị" (FE tự gắn mã vào ô) |
| `CORE.TENANT.ADMIN_CREATE_FAILED` | tạo | Theo `fieldErrors`; lỗi không vào được ô nào → `Alert` trong hộp (quy tắc dưới bảng) |
| `CORE.TENANT.SEED_FAILED` | tạo | `Alert` `danger` trong hộp; hộp và nội dung giữ nguyên |
| `CORE.TENANT.NOT_FOUND` | ngưng/bật, khôi phục, tạo quản trị | `Alert` `danger` trong hộp đang mở; ca bật lại (không có hộp) → toast đỏ (2026-11-18; trước đó hộp thông báo lỗi); tải lại danh sách |
| `CORE.TENANT.NOT_FOUND` · `CORE.TENANT.INACTIVE` | làm việc trong đơn vị (`POST …/{id}/enter`, [tenants.md](../../contracts/tenants.md) §7) | Toast đỏ (2026-11-18; trước đó hộp thông báo lỗi; không có hộp form); tải lại danh sách giữ trang. `INACTIVE` không kỳ vọng vì mục khoá khi đơn vị ngưng |
| `CORE.TENANT.SYSTEM_IMMUTABLE` | ngưng/bật | `Alert` `danger` trong `core-dialog-confirm` — không kỳ vọng xảy ra vì danh sách không chứa đơn vị hệ thống |
| `CORE.VALIDATION.FAILED` — `fieldErrors["UserName"]` / `["TempPassword"]` | khôi phục | Dòng lỗi dưới ô tương ứng |
| `CORE.TENANT.RECOVERY_TARGET_NOT_ELIGIBLE` | khôi phục | `Alert` `danger` trong hộp — **một câu cho cả hai ca** (card gộp mã có chủ đích); **không** gắn vào ô "Tên đăng nhập" |
| `CORE.TENANT.RECOVERY_RESET_FAILED` | khôi phục | Theo `fieldErrors`, thường là ô "Mật khẩu tạm"; không kèm `fieldErrors` hoặc khoá không khớp → `Alert` `danger` trong hộp (quy tắc dưới bảng) |
| `CORE.VALIDATION.FAILED` — `UserName` / `Email` / `FullName` / `TempPassword` | tạo quản trị | Dòng lỗi dưới ô tương ứng |
| `CORE.USER.USERNAME_RESERVED` — trong `fieldErrors` của `CORE.VALIDATION.FAILED`, khoá `AdminUserName` (tạo) / `UserName` (tạo quản trị) | tạo, tạo quản trị | Dòng lỗi dưới ô "Tên đăng nhập" |
| Mã còn lại của endpoint ([tenants.md](../../contracts/tenants.md)) | tạo quản trị | Theo `fieldErrors`; khoá không khớp hoặc không kèm `fieldErrors` → `Alert` `danger` trong hộp, hộp và nội dung giữ nguyên (quy tắc dưới bảng) |
| `CORE.RATE_LIMIT.EXCEEDED` (429) | tạo, khôi phục, tạo quản trị, ngưng | `Alert` `danger` trong hộp đang mở, câu mang số giây chờ; hộp giữ mở, nội dung giữ nguyên |
| `CORE.RATE_LIMIT.EXCEEDED` (429) | bật lại (không có hộp) | toast vàng (2026-11-18; trước đó hộp thông báo lỗi do màn mở qua `BEN_HIEN_LOI`), câu mang số giây chờ |
| `CORE.RATE_LIMIT.EXCEEDED` (429) | danh sách | Interceptor hiện toast vàng (2026-11-18; trước đó hộp thông báo lỗi) kèm số giây từ `Retry-After`; bảng vào `error`, thử lại được |
| `CORE.AUTH.FORBIDDEN` (403) · `CORE.AUTH.CSRF_REJECTED` | mọi endpoint | Đường chung ở [fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §8: hộp thông báo lỗi chung kèm `traceId`, màn không điều hướng, không `Alert` |
| `CORE.LIST_VIEW.LIMIT_REACHED` · `CORE.CONCURRENCY.CONFLICT` · mã khác của `PUT` chế độ xem | lưu chế độ xem | Vùng `role="status"` của `ViewManager`, câu `chung.cheDoXem.khongLuuDuoc`; danh sách hoàn về bản đã lưu. Câu riêng chưa có — `Cần chốt` 2 |

**Lỗi từ máy chủ không bao giờ được im lặng — quy tắc chung của cả ba hộp có ô nhập.** Theo [tenants.md](../../contracts/tenants.md) §2, §4, §6, chỉ ba mã khai `fieldErrors`: `CORE.VALIDATION.FAILED` (mọi endpoint ghi), `CORE.TENANT.ADMIN_CREATE_FAILED` (§2, §6), `CORE.TENANT.RECOVERY_RESET_FAILED` (§4). Các mã còn lại của màn (`CODE_DUPLICATE`, `SEED_FAILED`, `NOT_FOUND`, `SYSTEM_IMMUTABLE`, `RECOVERY_TARGET_NOT_ELIGIBLE`) không khai `fieldErrors` và đã có chỗ hiện riêng ở bảng trên. Nhưng ngay cả ba mã kia vẫn có thể đến **không kèm `fieldErrors`**: card §6 ghi `ADMIN_CREATE_FAILED` gộp mọi ca thất bại, "không nêu nguyên nhân liên quan `userName`" — chỉ lý do chính sách mật khẩu mới ra ở `fieldErrors["TempPassword"]`; một tên đăng nhập trùng vì thế cho ra 422 trần. Xử lý: lỗi nào không vào được ô — `fieldErrors` vắng, rỗng, hoặc còn khoá không khớp control — hiện ở `Alert` `danger` đầu thân hộp; hộp và nội dung giữ nguyên để gửi lại. **Câu nào** trong `Alert` do [fe-ui-conventions.md](../../quy-uoc/fe-ui-conventions.md) §6.2 quyết; màn này không khai lại. Ca bị cấm: nút gửi hết xoay mà không `Alert`, không lỗi ô, không `Toast` — vi phạm [09-forms-validation.md](../../wiki-core/fe/09-forms-validation.md) §4.3.

### Trạng thái

Mỗi trạng thái một mục; cái nào không áp dụng ghi lý do.

- **mặc định** (`ready`): bảng có các dòng của trang đang xem, kèm thanh phân trang "a–b / N"; `ViewManager` nêu tên chế độ xem đang dùng (không câu đếm; số đơn vị ở dòng "a–b / N").
- **đang tải:** lần đầu (`loading-first`) — bảng mang `aria-busy`, vùng cuộn đầy hàng giữ chỗ, tiêu đề cột đứng yên. Mọi lần tải lại sau đó (`loading`: đổi trang, cỡ trang, sắp xếp, tìm, chế độ xem) — dòng cũ ở nguyên và mờ đi, không skeleton; nút của Pagination `aria-disabled`, số trang giữ trang cũ tới khi dữ liệu mới về; khung lưới không nhúc nhích.
- **rỗng (chưa có đơn vị nào)** (`empty`): `EmptyState` `first-use` cỡ `sm`, nút primary "Thêm mới". Pagination giữ khung.
- **rỗng (tìm không ra kết quả)** (`empty-filtered`): `EmptyState` `no-results`, nhắc lại từ khoá, nút secondary "Xoá bộ lọc" xoá từ khoá; **không** mời tạo mới.
- **lỗi (lỗi tải)** (`error`): tải danh sách hỏng → `errorTemplate`, tiêu đề cột giữ nguyên, nút "Thử lại" (phát `retry`) tải lại đúng truy vấn cũ và giữ trang đang xem; dòng cũ biến mất, Pagination giữ khung, vô hiệu.
- **trang vượt trang cuối:** URL mang `page` lớn hơn số trang hiện có (số đơn vị co lại, hay URL sửa tay) — store tải trang cuối còn dữ liệu đúng một lần rồi `replaceUrl`; người vận hành không gặp lỗi hay trang trống.
- **403:** thiếu cờ `isSystemOperator` → `systemOperatorGuard` đưa tới trang Không có quyền ([02-trang-loi.md](./02-trang-loi.md)), màn không dựng. Mất cờ vận hành giữa phiên → request trả 403, interceptor hiện hộp thông báo lỗi; guard áp ở lần điều hướng kế tiếp; hộp đang mở giữ nguyên.
- **429:** theo bảng mã lỗi: ở hộp thoại là `Alert` đầu thân hộp; ở danh sách là toast của interceptor cộng `errorTemplate`; ở "Bật lại" là toast do màn bắn. Số giây chờ lấy từ `Retry-After` hoặc `messageParams.RetryAfterSeconds`.
- **kiểm tra dữ liệu (`fieldErrors`):** trong các hộp — lỗi từng ô dưới ô theo bảng khoá `fieldErrors` ở trên, lỗi còn lại ở `Alert` đầu thân hộp; bấm gửi khi còn lỗi thì focus về ô lỗi đầu tiên theo thứ tự trên trang (ô "Gõ lại mã đơn vị" chưa khớp cũng là ô lỗi); bấm gửi hai lần chỉ gửi một lần. Hộp khôi phục và tạo quản trị: ô gõ lại mã phải khớp mã của hàng trước khi gửi.
- **chế độ xem đã sửa:** như [11-vai-tro.md](./11-vai-tro.md) — dấu "\*" sau tên chế độ xem, "Lưu" khoá với chế độ chuẩn, báo kết quả qua vùng `role="status"` của `ViewManager`, màn không toast thêm.

### Responsive

Bảng không ẩn cột và không dồn cột xuống dòng con: tổng bề rộng cột vượt khung thì cuộn ngang trong vùng lưới ([DataGrid.md](../Components/DataGrid.md) mục *Responsive*); cột "Mã đơn vị" ghim trái, cột hành động ghim phải. Toolbar và Pagination gộp theo truy vấn **vùng chứa** của chính chúng, không theo viewport.

| Điều kiện | Hành vi |
| --- | --- |
| Toolbar rộng | Trái: ô tìm, chế độ xem; phải: nút "Thêm mới" — một hàng |
| Toolbar hẹp | Ô tìm co lại; nút "Thêm mới" không bao giờ bị ẩn, hẹp nhất thì chỉ còn icon, giữ tên truy cập đầy đủ ([Toolbar.md](../Components/Toolbar.md) mục *Responsive*) |
| Tổng bề rộng cột vượt khung | Cuộn ngang trong vùng lưới; không cột nào bị ẩn |
| Khung thấp hơn sàn vùng cuộn | `main` cuộn, vùng cuộn của lưới giữ sàn ([ListScreen.md](../Templates/ListScreen.md) §4) |
| < `$bp-md` | Hộp tạo đơn vị xếp hai nhóm liên tiếp một cột; khi khung nhìn hẹp hơn bề rộng cỡ `md` thì hộp rộng bằng khung nhìn trừ hai lề, căn giữa ([Dialog.md](../Components/Dialog.md) mục *Responsive*) |
| < `$bp-xs` | Ba hộp thoại rộng bằng khung nhìn trừ hai lề, căn giữa |
| Thiết bị không rê chuột | Như mọi thiết bị — cột hành động luôn hiện |

### Icon

Tên SAP-icons theo [Icons.md](../Icons.md) (ADR-0140 quyết định 26).

| Chỗ | Icon |
| --- | --- |
| "Thêm mới" · "Tạo quản trị mới" | `add` |
| Nút tràn của hàng | `overflow` |
| "Ngưng hoạt động" · "Bật lại hoạt động" | `media-pause` · `media-play` — người dùng duyệt 2026-11-11 |
| "Khôi phục quản trị" | `key` |
| Nút hiện/ẩn ô "Mật khẩu tạm" | `show` · `hide` — do `FormField` tự mang |
| Nút tìm ở cuối ô · nút xoá nội dung | `search` · `decline` — do `Search` tự mang |
| "Thử lại" ở `errorTemplate` · sắp xếp ở `th`, nút của thanh phân trang | `refresh` · do `DataGrid` và `Pagination` tự mang |

### Ảnh màn hình

Chưa có ảnh nào.

### Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Cột `grow` là "Tên đơn vị"; bề rộng từng cột do mã đặt theo nội dung, người dùng xem lại khi có màn thật | `design-expert` với người dùng |
| 2 | Câu riêng cho `CORE.LIST_VIEW.LIMIT_REACHED` và cho 429 khi lưu chế độ xem: hôm nay cả hai ra câu chung `chung.cheDoXem.khongLuuDuoc` | `design-expert` với `frontend-expert`, khi viết adapter chế độ xem |
| 3 | **Đã trả lời 2026-11-10:** `ListStateStore.applyQuery` ghi nguyên một lượt; màn nối `ViewSet` bằng `listViewTargets(list)` — không truyền `columns` vì màn không có cột tuỳ biến ([ViewManager.md](../Components/ViewManager.md) *Cần chốt* 1, [fe-architecture.md](../../quy-uoc/fe-architecture.md) §2.8 luật 11, 12) | Đã trả lời |
| 4 | Focus riêng ô "Gõ lại mã đơn vị" khi ô khác cũng sai: hôm nay focus đi tới ô sai **đầu tiên** theo thứ tự trên trang, nên ô khác được focus trước | `design-expert` quyết khi dựng lại hộp |
| 5 | **Hết nghĩa 2026-11-11 (Q2): ba form đều `Dialog`.** Câu cũ — **Khôi phục quản trị: `Dialog` hay `Drawer`.** Lệnh giao việc ghi hộp quản trị "tám trường → `Drawer`" nhưng tám là tổng của khôi phục (3) và tạo quản trị mới (5). Quy tắc người dùng chốt (1–3 trường → `Dialog`) cho khôi phục ở lại `Dialog`; spec này theo quy tắc. Nếu người dùng muốn cả hai thành `Drawer`: đổi dòng khung của hộp khôi phục và nợ FE, không đổi nghiệp vụ | Đã chốt 2026-11-11: **khôi phục giữ `Dialog`** — quy tắc người dùng chốt áp theo từng form (dòng nhật ký cùng ngày) |
| 6 | **Chữ của hộp xác nhận rời biểu mẫu** (giữ nguyên khi khung đổi sang `Dialog`). Đã chốt 2026-11-11: **dùng chữ `chung.roiBieuMau.*`** (chữ từng đặt ở spec `Drawer`, nay đã rút) — "Rời khỏi biểu mẫu khi chưa lưu?", nút "Rời khỏi" và "Ở lại" — vì người dùng không rời trang (lời duyệt chung câu chữ). Khoá `chung.roiBieuMau.*` đã có ở `src/FE/public/i18n/vi.json` (đọc mã 2026-11-11); hộp thoại "Khôi phục quản trị" không phải Drawer nên giữ `chung.roiTrang.*` | Đã trả lời — không còn nợ |
| 7 | `pageSize` của chế độ xem mặc định khi URL đã mang truy vấn: cùng câu hỏi với [10-nguoi-dung.md](./10-nguoi-dung.md) *Cần chốt* của mục *Danh sách*; màn này theo cùng lựa chọn — URL thắng. **Phần ô tìm đã trả lời 2026-11-16:** `Toolbar` đã có `search.labelKey` tuỳ chọn (`src/FE/src/app/shared/components/toolbar/toolbar.types.ts`, chuỗi `readonly labelKey?: string`), màn không khai nên giữ một khoá `donVi.timKiem.nhan` | Người dùng (phần `pageSize`) |
| 8 | **Đã trả lời 2026-11-16:** bỏ câu đếm — `ViewManager` không truyền `count`, `itemLabel`; chỉ giữ dòng *a–b / N* của `Pagination` | Đã trả lời |
| 9 | `enter` khi đang làm việc trong một đơn vị khác: [tenants.md](../../contracts/tenants.md) §7 chưa nói `enter` thay claim đơn vị đang làm việc hay đòi `leave` trước. Spec giả định thay thẳng | `architect` |
| 10 | Cơ chế gác khu này sau lời người dùng 2026-11-18 (*chỉ superadmin*) — giữ cờ `isSystemOperator`, hay khoá đặc quyền `core.tenant.manage` chỉ đến qua cờ vận hành: cùng câu với [00-khung-ung-dung.md](./00-khung-ung-dung.md) *Cần chốt* 6 | `architect` |
| 11 | Hai nút phụ của ô "Mật khẩu tạm" (2026-11-18): icon do mã chọn chưa duyệt bằng mắt; việc khi bộ nhớ tạm bị từ chối — cùng câu với [FormField.md](../Components/FormField.md) *Cần chốt* 8 | Người dùng |
| 11 | ~~Duyệt các câu chờ duyệt của lượt 2026-11-18 (mô tả màn, mục "Làm việc trong đơn vị này", hai lý do khoá)~~ **Đã trả lời 2026-12-04 (người dùng): duyệt toàn bộ, tiền tố đã gỡ** | Đã trả lời |

## Điểm mở rộng cho dự án hạ nguồn

Theo [ListScreen.md](../Templates/ListScreen.md) §5 và seam `CORE_SCREEN_EXT` khoá `tenants` ([fe-architecture.md](../../quy-uoc/fe-architecture.md) §2.7): màn nhận thêm **cột dạng chữ** — tiêu đề là khoá i18n, ô là chuỗi đã định dạng, không sắp xếp được — nối **sau** "Ngày tạo" và **trước** cột hành động, vì cột hành động do `DataGrid` vẽ và luôn ghim cuối ([DataGrid.md](../Components/DataGrid.md) mục *Biến thể*); cột thêm không chứa liên kết hay `Tag`. Màn nối chúng thành `DataGridColumn` cùng một mẫu ô đọc `value(row)` ([DataGrid.md](../Components/DataGrid.md) mục *API*); hợp đồng `ScreenExtColumn` không đổi trường nào. `hideBelow`, `priority` vẫn nhận, lưới không làm gì — hẹp thì cuộn ngang. Trường lọc, mục thêm vào menu hàng, nút vào Toolbar: **chưa có** điểm mở rộng, hoãn theo [ADR-0057](../../adr/0057-seam-fe-chi-mang-gia-tri-dung-duoc-o-composition-root.md). Không bớt cột nào.

## Ngoại lệ so với Fiori List Report

Bảng chỉ ghi phần riêng của màn đơn vị; ngoại lệ chung của khuôn nằm ở [ListScreen.md](../Templates/ListScreen.md) §8. Mã lý do: ADR-0141 quyết định 39.

| # | Chỗ | Fiori | Màn này | Lý do | Vì sao |
| --- | --- | --- | --- | --- | --- |
| 1 | Không trang chi tiết; mọi thao tác ở nút tràn | List Report thường có Object Page | Người vận hành không xem dữ liệu bên trong đơn vị | `nghiep-vu` | Phạm vi tính năng đang có |
| 2 | Bước "Gõ lại mã đơn vị" trong hộp khôi phục và hộp tạo quản trị | Fiori không định nghĩa | Ô gõ lại mã, kiểm ở FE, không gửi lên | `nghiep-vu` | Chức năng đang có — xác nhận đúng đơn vị trước thao tác rủi ro cao |
| 3 | Hộp xác nhận rời biểu mẫu khi bỏ hộp tạo đã đổi | `sap.m.Dialog` không tự hỏi | Hỏi bằng hộp xác nhận, chữ `chung.roiBieuMau.*` | `nghiep-vu` | Chức năng đang có, đã ghim bằng ca |
| 4 | Toolbar thiếu Nhập, Xuất, hành động hàng loạt | Bản xem trước: Nhập, Xuất, hành động hàng loạt | Chỉ tìm, chế độ xem, Tạo | `nghiep-vu` | Chưa có endpoint hàng loạt hay xuất đơn vị; màn đơn vị không có hành động hàng loạt (ADR-0149 quyết định 5, ADR-0152 quyết định 6) |
| 5 | Không cột chọn | Bản xem trước: cột chọn đầu bảng | Không vẽ | `nghiep-vu` | Màn không có hành động hàng loạt — ADR-0152 quyết định 7 |

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-11 | Hộp "Khôi phục quản trị" gửi bằng `(click)` trên nút chính, Enter trong ô không gửi → `<form id="hop-khoi-phuc-quan-tri-form">`, nút chính `type="submit"` gắn `form`, một đường gửi, Enter trong ô gửi | Người dùng chốt luật chung cho mọi hộp thoại có form — [Dialog.md](../Components/Dialog.md) mục *Hộp thoại có form*. Hai `Drawer` của màn đã gửi bằng Enter |
| 2026-11-11 | Bảng một dòng, cuộn ngang, cột ghim, phân trang số; thao tác dòng nút ⋯ `always`; hai form tạo `Drawer` `md`; hộp thoại nút ✕, nút chính cuối; "Ngưng hoạt động" `Tag` `danger`, mục menu đỏ, icon `power`; "Đã sửa"; hàng giữ chỗ; icon Tabler → Responsive Table, dòng con, tải thêm; nút tràn `overflow` luôn hiện; ba form `Dialog`; không ✕, nhấn mạnh trước Huỷ sau; "Ngưng" `ObjectStatus` None, mục không đỏ, `media-pause` / `media-play`; "\*"; lớp phủ bận; SAP-icons | Fiori Horizon; người dùng duyệt Q1–Q4 và icon ngưng/bật lại (lô 0b) |
| 2026-11-11 | Mục *Độ lệch so với mẫu List Report của NXT* → *Ngoại lệ so với Fiori List Report* | Thứ bậc Fiori → NXT |
| 2026-11-11 | `pageSize` của chế độ xem đổi nghĩa thành ngưỡng → **bị bỏ qua**, ngưỡng cố định 20; nút "Thêm" → **"Tải thêm"**; tải lại sau ghi → **về lô đầu**; sắp xếp → menu cột | Người dùng trả lời sau cùng về `pageSize` (ADR-0141 quyết định 40); còn lại phiên chính chốt theo uỷ quyền 11/11 |
| 2026-11-12 | "Tham số URL và dây: `page`, `pageSize`, …" → URL **không** mang `page`, `pageSize`, dây vẫn mang; hàng *Responsive Table* ghi phần đã có ở mã và chỗ còn lệch | [fe-architecture.md](../../quy-uoc/fe-architecture.md) §2.8 luật 2; mã lô 2 đọc 2026-11-12. Phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-12 | Bảng *có thật hôm nay* sau lô 3a: hai form tạo `Drawer` → `Dialog` (đơn vị, quản trị mới), `popinBelow`, icon `power`/`plus` → `media-pause`/`media-play`/`add`, tag ngưng tông `none`, lỗi bật lại và 429 → hộp thông báo thay toast; bỏ `rowActionsReveal`, `wrap`, `maxWidth`, `sticky` | Mã lô 3a đã về; phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-16 | Danh sách: `core-table` Responsive, "Tải thêm [ n / N ]" ngưỡng 20, `pageSize` của chế độ xem bị bỏ qua, URL không mang `page`, `pageSize` → `DataGrid` một dòng mỗi hàng, `Pagination` số trang (20, 50, 100), URL và chế độ xem mang `page`, `pageSize`; `Toolbar` khai Tìm, Chế độ xem, Tạo; không Xuất, Nhập, hành động hàng loạt, cột chọn | Người dùng chốt "sửa toàn bộ code sang component mới" 2026-11-16 — [ADR-0152](../../adr/0152-mo-luot-chuyen-man-ba-danh-sach-sang-datagrid-phan-trang-so-toolbar-chi-hanh-dong-co-be-go-data-table-roi-table-cuoi-luot.md) |
| 2026-11-16 | Hàng chế độ xem: `ViewManager` vẫn truyền `count`, `itemLabel` ("12 đơn vị") → không câu đếm; số bản ghi chỉ ở dòng "a–b / N" của `Pagination`. Bảng *có thật hôm nay* sau lượt chuyển màn: `core-table` → `core-data-grid`, `popinBelow` → bỏ, `(loadMore)` → `(pageStateChange)`, `TableColumnDef` → `DataGridColumn` qua `sangCotDataGrid` | Người dùng chốt bỏ câu đếm 2026-11-16 (*Cần chốt* 8); mã lượt chuyển màn của [ADR-0152](../../adr/0152-mo-luot-chuyen-man-ba-danh-sach-sang-datagrid-phan-trang-so-toolbar-chi-hanh-dong-co-be-go-data-table-roi-table-cuoi-luot.md) đã về |
| 2026-11-16 | Sau thao tác ghi trên một dòng (Ngưng/Bật lại, Khôi phục mật khẩu, Tạo quản trị) và nút "Thử lại": "sau một thao tác ghi thì về trang 1" → tải lại và giữ trang đang xem (`reload({ keepPage: true })`); chỉ thao tác Tạo đơn vị về trang 1 | [fe-architecture.md](../../quy-uoc/fe-architecture.md) §2.8 luật 9; [ADR-0152](../../adr/0152-mo-luot-chuyen-man-ba-danh-sach-sang-datagrid-phan-trang-so-toolbar-chi-hanh-dong-co-be-go-data-table-roi-table-cuoi-luot.md); mã `danh-sach-don-vi.page.ts` chuỗi `this.list.reload({ keepPage: true });` |
| 2026-11-17 | Nút chính trên thanh công cụ "Tạo đơn vị…" → "Thêm mới" (không `…`); tiêu đề và nút xác nhận của hộp thoại giữ "Tạo đơn vị" | Người dùng chốt 2026-11-17: một nhãn cho nút chính ở mọi màn danh sách (bảng dịch hàng 42, ngoại lệ có tên) |
| 2026-11-18 | Người vận hành không thấy dữ liệu bên trong đơn vị; menu hàng bốn mục → thêm mục "Làm việc trong đơn vị này" (đầu menu, khoá khi đơn vị ngưng hay đang làm việc trong chính nó); câu mô tả màn đổi theo. Khu vẫn chỉ của tài khoản vận hành | Người dùng chốt 2026-11-18 — [ADR-0159](../../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 19; người dùng đổi cùng ngày: quản trị đơn vị không vào khu Đơn vị |
| 2026-11-18 (lượt dọn sau thi công) | Thêm hàng *Có thật hôm nay* cho mục menu "Làm việc trong đơn vị này" (khoá kèm lý do, đầu menu, icon `building`, không hỏi xác nhận) | Mã đã dựng đúng spec (đọc mã 2026-11-18); không đổi nội dung quyết định |
| 2026-11-18 (lượt sau) | Ô "Mật khẩu tạm" của hộp Tạo đơn vị, Khôi phục quản trị, Tạo quản trị mới: chỉ ô + nút hiện/ẩn → thêm hai nút phụ "Tạo mật khẩu", "Sao chép" (component `core-temp-password-field`, mã đã về); hàng *Có thật hôm nay* và dòng quyết định mới | Người dùng chốt 2026-11-18 — hệ thống không lưu, không hiện mật khẩu cũ; đặt lại bằng mật khẩu ngẫu nhiên chép gửi người nhận; hành vi ở [FormField.md](../Components/FormField.md) |
| 2026-11-18 | Lỗi thường (bật lại, làm việc trong đơn vị), 429 → toast đỏ, vàng thay hộp thông báo lỗi; lỗi nặng giữ hộp | Người dùng chốt 2026-11-18 (quyết định 3) — [`fe-api-client.md`](../../quy-uoc/fe-api-client.md) §2.2, đoạn *Kênh hiện lỗi* |
