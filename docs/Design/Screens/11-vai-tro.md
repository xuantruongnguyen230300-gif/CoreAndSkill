---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Quản trị vai trò — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Mục *Danh sách vai trò* viết lại ngày 2026-11-16 theo [ADR-0152](../../adr/0152-mo-luot-chuyen-man-ba-danh-sach-sang-datagrid-phan-trang-so-toolbar-chi-hanh-dong-co-be-go-data-table-roi-table-cuoi-luot.md): `DataGrid` cùng `Toolbar`, `Pagination` theo [ListScreen.md](../Templates/ListScreen.md), phân trang số, `page` và `pageSize` trên URL, toolbar chỉ khai thứ có BE hôm nay. Mã danh sách ở `src/FE` đã chuyển sang `DataGrid` ở lượt chuyển màn 2026-11-16 (đọc mã và chạy unit test, e2e với API giả; chưa chạy với BE thật) — bảng "Có thật hôm nay → sẽ thành" ngay dưới ghi từng khoản và phần còn nợ. Hộp thoại và hộp xác nhận giữ spec đã dựng (đọc mã 2026-11-12). Chưa ai chạy ứng dụng, chưa ai mở source ra so trọn từng mục nên `verified:` giữ `chua-doi-chieu`.

**Viết lại theo Fiori Horizon 1.154 ngày 2026-11-11 (lô 0b; người dùng duyệt Q1, Q3).** Fiori quyết hình thức; **nghiệp vụ giữ nguyên** — xem, tìm, tạo, đổi tên, xoá vai trò, lý do khoá từng thao tác (vai trò hệ thống, vai trò đang dùng), xung đột đồng thời, mọi câu thông báo và hợp đồng API ([ADR-0141](../../adr/0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md) quyết định 42). Đổi hình thức: bảng là `DataGrid` phân trang số (ADR-0152); thao tác dòng luôn hiện qua **nút tràn** `overflow`; hộp thoại không nút ✕, nút nhấn mạnh **trước**, Huỷ **sau**; hộp xác nhận xoá dùng nút **nhấn mạnh**, không đỏ; nhãn "Vai trò hệ thống" theo `ObjectStatus`; chế độ xem đã sửa mang "\*"; đang tải là lớp phủ bận; icon SAP-icons. **Luật đọc cho cả tệp:** "toast của interceptor" cho lỗi đọc là hộp thông báo lỗi (`MessageBox.error`) theo Q3 — câu, `traceId` giữ; `Toast` thành công giữ là toast.

**Lượt 2026-11-18 — [ADR-0159](../../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 1–3, 10, 11, 16 (người dùng chốt cùng ngày).** Màn ma trận phân quyền chung đã bỏ; quyền của **một** vai trò sửa ở mục mới *Chi tiết vai trò* (`/quan-tri/vai-tro/:id`) — tên, mô tả, bảng quyền màn hình × thao tác ([CheckMatrix.md](../Components/CheckMatrix.md)), danh sách người dùng thuộc vai trò. Danh sách: tên vai trò là lối vào trang chi tiết; "Thêm mới" tạo xong thì mở trang chi tiết của vai trò vừa tạo; mục menu "Ma trận phân quyền" của Toolbar bỏ; mục "Đổi tên" của menu hàng thành "Sửa…" mở cùng hộp với trang chi tiết (tên và mô tả). Khoá quyền theo bảng quyết định 3: `core.role.write` tách thành `core.role.create`, `core.role.update`, `core.role.delete`; `core.permission.write` thành `core.role.grant`. Mã đã về cho danh sách và trang chi tiết (đọc mã 2026-11-18, chưa chạy test, chưa chạy với BE thật) — bảng "Có thật hôm nay" ghi từng khoản đã neo; mục nào chưa có hàng ở đó thì chưa ai đối chiếu với mã.

**Lượt 2026-11-27 — "tích tất cả" ở bảng quyền** (người dùng chốt cùng ngày, qua phiên chính). 🚧 Bảng quyền của trang chi tiết có ô tổng đủ ba kiểu — ô "Chọn tất cả" cho cả bảng, ô đầu mỗi cột (một thao tác cho mọi màn hình), ô đầu mỗi hàng và mỗi nhóm menu (mọi thao tác của một màn hay một nhóm); trạng thái hỗn hợp; tôn trọng ô khoá và luật *Xem* — hình và luật ở [CheckMatrix.md](../Components/CheckMatrix.md) mục *Ô tổng*, màn này chỉ ghi chỗ ghép (mục *Chi tiết vai trò*). Mã đã về (đọc mã 2026-11-27: ô tổng nằm trong `core-check-matrix`, màn không truyền gì thêm); test chưa chạy, chưa ai đối chiếu trọn.

**Lượt 2026-11-23 — màu của vai trò** (người dùng chọn cùng ngày, rồi **tạm dừng**, chưa bỏ). 📐 Đích đến đang tạm dừng: vai trò mang một tông phân loại lưu trên bản ghi ([DESIGN.md](../DESIGN.md) §2, đoạn *Chọn `n`*), để nhãn vai trò ở màn Người dùng tô cùng một màu ở mọi nơi ([10-nguoi-dung.md](./10-nguoi-dung.md)); hộp "Thêm vai trò" / "Sửa vai trò" thêm nhóm "Màu". **Không dựng** phần này tới khi hướng mở lại ([DESIGN.md](../DESIGN.md) §2, đoạn *Chọn `n`*; trong lúc tạm dừng nhãn vai trò tông `none`); chưa có ADR, chưa có trường trong hợp đồng. Danh sách và trang chi tiết vai trò không đổi ở lượt này (*Cần chốt* 10).

Quản trị đơn vị xem, tìm vai trò của đơn vị hiện hành; tạo, sửa tên và mô tả, xoá vai trò — bước 1–2 của [P1](../../luong/P1-tao-vai-tro-va-gan-quyen.md); cấp quyền ở trang chi tiết vai trò (bước 3–5). Hai màn — danh sách và chi tiết —, một hộp thoại dùng chung (thêm, sửa), hai hộp xác nhận, thanh chân lưu quyền. Nghiệp vụ: [roles.md](../../contracts/roles.md), [permissions.md](../../contracts/permissions.md) — không chép lại. Bố cục danh sách theo [ListScreen.md](../Templates/ListScreen.md); chế độ xem đã lưu theo [ViewManager.md](../Components/ViewManager.md) và [list-views.md](../../contracts/list-views.md).

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md))
> **Quyền:** `core.role.read` để vào cả hai màn; `core.role.create` cho "Thêm mới", `core.role.update` cho "Sửa…", `core.role.delete` cho "Xoá", `core.role.grant` để sửa và lưu bảng quyền; khu người dùng thuộc vai trò cần thêm `core.user.read` — dòng `Quyền:` từng endpoint ở [roles.md](../../contracts/roles.md), [permissions.md](../../contracts/permissions.md) §4, §6. Guard theo [fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §1. Chế độ xem đã lưu chỉ cần đăng nhập ([list-views.md](../../contracts/list-views.md) §1) — ai vào được màn đều lưu được chế độ xem của chính mình.

## Có thật hôm nay → sẽ thành

Đối chiếu 2026-11-10, chỉ bằng đọc mã (không chạy ứng dụng). Tệp `.html` và `.ts` dưới đây là `danh-sach-vai-tro.page.html` và `danh-sach-vai-tro.page.ts` ở `src/FE/src/app/platform/quan-tri/vai-tro/pages/danh-sach/`. Neo bằng chuỗi tìm được trong tệp. Hàng của **danh sách** đọc lại 2026-11-16 sau lượt chuyển màn sang `DataGrid` theo ADR-0152: vế *Có thật hôm nay* là mã đã về, vế *Sẽ thành* chỉ còn khoản chưa làm hay chưa kiểm với BE thật.

| Khoản | Có thật hôm nay | Sẽ thành |
| --- | --- | --- |
| Focus lúc mở màn (viết 2026-11-17) | Có (đọc mã 2026-11-17): `.ts`, chuỗi `import { focusKhiMoDanhSach }` từ `shared/components/list-view/list-view-focus` — thêm sau lần đo 2026-11-16 thấy focus đứng ở `<body>` | Chưa đo lại bằng trình duyệt — `test-engineer` |
| Đầu trang, khối danh sách | Có (đọc mã 2026-11-16) — `.html`: chuỗi `<core-page-header [title]` rồi `<core-data-grid`, `.ts`: chuỗi `hanhDongDong = computed(` (cột hành động chỉ khi có `core.role.write`); không cột chọn vì Toolbar không khai `bulk` (`data-grid-columns.ts` ở `shared/components/data-grid/`, chuỗi `config?.bulk?.some`). `.scss` không còn khối `core-data-grid` — host của lưới tự ăn phần còn lại và mang sàn chiều cao (`data-grid.component.scss`, chuỗi `min-block-size: tp.$min-height;`), màn thấp hơn sàn thì `main` cuộn | Có đủ; chưa kiểm trên khung ứng dụng thật ở mọi cỡ |
| Danh sách: chữ trong ô, cột phụ khi hẹp | Có (đọc mã 2026-11-16) — `.ts`: chuỗi `identifier: true,` và `grow: true,` ở cột `name`; `KHOA_COT_CORE = ['name', 'isSystem', 'userCount', 'createdAt'] as const;`; không còn `popinBelow`. `shared/components/data-grid/data-grid.component.scss`: chuỗi `text-overflow: ellipsis`; `data-grid.component.html`: chuỗi `coreTooltipDelegate="td.o, th.o"` | Có đủ |
| Thanh công cụ trong khung | Có (đọc mã 2026-11-16) — `.html`: chuỗi `[toolbarConfig]="toolbarConfig()"`, `[viewsTemplate]="tplXem"`, không còn chuỗi `chipsTemplate` (chip đơn vị đã bỏ 2026-11-17); `.ts`: chuỗi `search: { placeholderKey: 'vaiTro.timKiem.nhan' },`, `views: true,`, `primary: {` | Có đủ. Không `count`, `itemLabel` (xem *Cần chốt* 6) |
| Chế độ xem đã lưu | Có (đọc mã 2026-11-16) — `.html`: chuỗi `<core-view-manager [views]="xem" />`; `.ts`: chuỗi `const KHOA_DANH_SACH = 'core.roles'`, chuỗi `...listViewTargets(this.store),`; `shared/components/list-view/list-view-targets.ts`: chuỗi `pageSize: q.pageSize,` (chế độ xem mang `pageSize`) | 📐 Việc kiểm với BE thật (hai endpoint ở [list-views.md](../../contracts/list-views.md)) chưa chạy — phụ thuộc môi trường |
| Liên kết sang ma trận, nút chính, tạo xong mở chi tiết (ADR-0159) 🚧 | Có (đọc mã 2026-11-18, chưa chạy test): `.ts`: chuỗi `hidden: !this.auth.coQuyen('core.role.create'),` trong `primary`; không còn khối `links` (chú thích `Không khai \`links\``); tạo xong — `ketThucHop`, chuỗi `daTao: (id) =>` rồi `this.router.navigate([id], {` kèm `queryParamsHandling: 'preserve',` | Chưa chạy với BE thật |
| Menu hàng, mục khoá; ô tên là liên kết (ADR-0159) 🚧 | Có (đọc mã 2026-11-18, chưa chạy test) — `.ts`, hàm `mucMenu`: chuỗi `if (this.coSua()) {` (mục `sua`, chuỗi `icon: 'edit'`, không khoá theo `isSystem`), chuỗi `if (this.coXoa()) {` (chuỗi `icon: 'delete',`, chuỗi `danger: true,`, chuỗi `disabledReason: vt.isSystem ? lyDoHeThong : vt.userCount > 0 ? lyDoDangDung : undefined`); `coSua` đọc `core.role.update`, `coXoa` đọc `core.role.delete`; `.html`: chuỗi `[routerLink]="[vt.id]" queryParamsHandling="preserve"` ở ô `name`; menu hàng không tiêu đề, mục `danger` dồn cuối sau vạch ngăn nhưng không đỏ ([Menu.md](../Components/Menu.md)) | Chưa so nhãn "Sửa…" với khoá `vaiTro.menu.sua` (câu đã duyệt 2026-12-04) |
| Thông báo trong hộp thoại; khối rỗng và lỗi | `.html`: chuỗi `<core-alert` (hai chỗ), chuỗi `tone="warning"`, chuỗi `coreAlertActions`; `<core-empty-state` với chuỗi `size="sm"` và chuỗi `coreEmptyActions` | Không còn nợ — đã là `core-alert` ([Alert.md](../Components/Alert.md)) và `core-empty-state` ([EmptyState.md](../Components/EmptyState.md)) |
| Ngày tạo | `.html`: chuỗi `vt.createdAt \| coreDate` | Không còn nợ — pipe `coreDate` của [Format.md](../Components/Format.md). Chưa kiểm cột căn cuối trên bản chạy |
| Hộp xoá, hộp xác nhận bỏ thay đổi chưa lưu | `.html`: chuỗi `<core-dialog-confirm` với `severity="danger"` và `severity="ask"` | Giữ |
| Hộp thêm / đổi tên: Enter gửi | Có (đọc mã 2026-11-12) — `.html`: chuỗi `form="hop-vai-tro-form"` trên nút chính `type="submit"` (chuỗi `coreDialogFooter`, `variant="primary"`), nút Huỷ `(click)="hop.huy()"` đứng **sau**; không còn `(click)="hop.gui(xongHop)"` | Không còn nợ ([Dialog.md](../Components/Dialog.md) mục *Hộp thoại có form*) |
| Ca xung đột đồng thời khi đổi tên | `.html`: chuỗi `hop.taiLaiSauXungDot(`; `hop-vai-tro.store.ts` (thư mục `state/` của miền vai trò): chuỗi `CORE.CONCURRENCY.CONFLICT` | Giữ — hành vi ở mục Trạng thái |
| Hộp thoại và hộp xác nhận theo Fiori | Có (đọc mã 2026-11-12) — hộp `<core-dialog` có chân nút nhấn mạnh trước, Huỷ sau và **không nút ✕** ([Dialog.md](../Components/Dialog.md)); `hop.huy()` khi form đã gõ dở thì hỏi rời (`this.form.dirty` ở `state/hop-vai-tro.store.ts`); hộp xác nhận `<core-dialog-confirm` `severity="danger"` — nút xác nhận nhấn mạnh, không đỏ | Không còn nợ |
| Phân trang số, `page` và `pageSize` trên URL (ADR-0152 quyết định 4) | Có (đọc mã 2026-11-16) — `danh-sach-vai-tro.page.html`: chuỗi `(pageStateChange)="list.setPaging($event)"` và chuỗi `(retry)="list.reload({ keepPage: true })"`; `src/FE/src/app/core/list/list-state.store.ts`: chuỗi `setPaging(change: ListPagingChange): void {`; không còn `loadMore`. `danh-sach-vai-tro.page.ts`: tạo xong gọi `this.list.reload()` (về trang 1), đổi tên và xoá gọi `this.list.reload({ keepPage: true })` — xem đoạn *Tham số URL* | Có đủ; chưa chạy với BE thật |
| Ô "Màu" của hộp Thêm / Sửa vai trò — tông lưu trên vai trò (lượt 2026-11-23) | Chưa có (đọc mã 2026-11-23): hộp có hai trường — `src/FE/src/app/platform/quan-tri/vai-tro/components/hop-vai-tro/hop-vai-tro.component.html`, chuỗi `id="hop-vai-tro-form"`, chuỗi `vaiTro.form.moTa`; không có `core-radio-group` | 📐 Tạm dừng — nhóm chọn tông theo [Tag.md](../Components/Tag.md) mục *Ô chọn tông phân loại trong form*; không dựng tới khi hướng tông lưu trên bản ghi mở lại ([DESIGN.md](../DESIGN.md) §2, đoạn *Chọn `n`*) |
| Seam cột dự án; cột chọn | Có (đọc mã 2026-11-16) — `src/FE/src/app/platform/config/cot-mo-rong.ts`: chuỗi `export function sangCotDataGrid`; `danh-sach-vai-tro.page.html`: chuỗi `@for (c of cotMoRong; track c.key) {` — một mẫu `coreDataGridCell` lặp theo danh sách, in `c.value(vt)`; `danh-sach-vai-tro.page.ts`: chuỗi `...sangCotDataGrid(this.cotMoRong),`. Cột chọn chỉ vẽ khi `toolbarConfig.bulk` có mục (`data-grid-columns.ts`: chuỗi `export function coCotChon`) — màn này không khai | Có đủ |

---

## Danh sách vai trò (`/quan-tri/vai-tro`)

### Sơ đồ bố cục

```text
- Khung ứng dụng — 00-khung-ung-dung.md
  - main — màn lấp đúng chiều cao main nên main không cuộn — chỉ thân bảng cuộn; màn quá thấp thì main cuộn (ListScreen.md §4)
    - PageHeader — title + description; KHÔNG nút (nút chính ở Toolbar)
    - core-data-grid fill — khối danh sách, một khung (DataGrid.md); KHÔNG cột chọn
      - Toolbar placement="attached" — một hàng cao cố định, chỉ có chế độ thường
        - nhóm trái, theo thứ tự:
          - ô tìm — config.search → searchText: tìm theo tên vai trò; Esc xoá; không nút Bộ lọc
          - chế độ xem — config.views + viewsTemplate: core-view-manager — tên + "*" khi đã sửa + mũi tên
              (listKey core.roles; không cột tuỳ biến, không bộ lọc); KHÔNG số bản ghi — tổng nằm ở dòng "a–b / N"
              của Pagination (người dùng chốt bỏ câu đếm 2026-11-16)
          - KHÔNG chip: màn không có điều kiện lọc, và chip đơn vị đã bỏ (người dùng chốt 2026-11-17 — tên đơn vị đã ở thanh trên cùng)
        - nhóm phải:
          - nút chính — config.primary: Button primary "Thêm mới", icon add, nhãn đầy đủ, không "…"; chỉ khi có core.role.create
        - KHÔNG khai: links (mục "Ma trận phân quyền" đã bỏ cùng màn ma trận — ADR-0159), Nhập, Xuất, Cài đặt bảng, bộ lọc, bulk (Xoá hàng loạt)
      - vùng cuộn — thẻ <table> thật, vùng cuộn DUY NHẤT: tiêu đề dính; cột "Tên vai trò" ghim trái, cột hành động ghim phải;
          hàng một dòng, chữ dài cắt "…" kèm MỘT Tooltip ủy quyền cho cả thân
        - cột (theo response GET /roles):
          - Tên vai trò — name, identifier, sortable, grow; ô là <a routerLink> → /quan-tri/vai-tro/:id kèm truy vấn
              của danh sách (queryParamsHandling preserve) — lối vào trang chi tiết (DataGrid.md: lối vào chi tiết là
              liên kết ở ô định danh; bấm cả dòng — Cần chốt 7)
          - Loại — isSystem → Tag tông none (không icon) "Vai trò hệ thống"; false → "—"
          - Số người dùng — userCount, align end, không sortable (không có trong allowlist)
          - Ngày tạo — createdAt, sortable, align end, pipe coreDate
        - cột hành động (rowActionsTemplate) — ghim phải, LUÔN HIỆN; chỉ vẽ khi có core.role.update hoặc core.role.delete
          - nút tràn chỉ-icon ghost overflow → core-menu-list, không tiêu đề, không mục đỏ
              mục "Sửa…"     (icon edit; core.role.update) — mở hộp "Sửa vai trò", cùng hộp với trang chi tiết
              mục "Xoá"      (icon delete; core.role.delete; dồn cuối sau vạch ngăn, hình như mục thường)
              menu không còn mục nào → không vẽ nút tràn
      - emptyTemplate: EmptyState cỡ sm — hai ca, nút trong khe [coreEmptyActions] (mục Trạng thái)
      - errorTemplate: EmptyState variant="error" cỡ sm, nút "Thử lại" trong khe [coreEmptyActions]
      - đang tải: lần đầu hàng giữ chỗ, các lần sau dòng cũ mờ; không dời khung (mục Trạng thái)
      - Pagination — đáy khung: số trang, cỡ trang 20 · 50 · 100 (mặc định 20), dòng "a–b / N"; cao cố định
```

Vai trò chỉ xoá từng dòng qua menu của nút tràn, nên màn không khai hành động hàng loạt: `DataGrid` không vẽ cột chọn, `Toolbar` không có chế độ chọn ([DataGrid.md](../Components/DataGrid.md) mục *Chọn nhiều dòng*). Xoá hàng loạt còn hoãn cùng ADR-0147; khi BE về, cột chọn và nút hàng loạt thêm vào và bố cục đổi lần thứ hai (ADR-0152 quyết định 7).

| Quyết định bố cục | Căn cứ |
| --- | --- |
| Vào màn thì focus vào ô tìm của `Toolbar`; mở từ liên kết đã mang điều kiện (URL có từ khoá, sắp xếp, trang, chế độ xem) thì focus vùng cuộn của lưới. Khung lưới dừng cách đáy khung nhìn đúng đệm dưới của vùng nội dung | [ListScreen.md](../Templates/ListScreen.md) §4; LW13, bảng dịch hàng 31; [AppShell.md](../Components/AppShell.md) mục *Kích thước* |
| Thanh công cụ là `Toolbar` `attached` do `DataGrid` vẽ — ô tìm, chế độ xem, nút chính trong **một** hàng cao cố định, không còn ba hàng bố cục tay | [Toolbar.md](../Components/Toolbar.md) mục *Biến thể*; [ListScreen.md](../Templates/ListScreen.md) §2 |
| Cột hành động luôn hiện: "Sửa…", "Xoá" ở menu của nút tràn. "Sửa…" có đường thứ hai ở trang chi tiết (nút đầu trang); "Xoá" chỉ ở danh sách — trang chi tiết chưa có "Xoá" (*Cần chốt* 8) | [DataGrid.md](../Components/DataGrid.md) mục *Vai cột*; ADR-0159 quyết định 11 |
| `PageHeader` giữ `placement="content"` và mô tả: câu mô tả là câu người dùng đã duyệt, và `placement="topbar"` chưa đo trên khung thật ([PageHeader.md](../Components/PageHeader.md) *Cần chốt* 2). Ba màn danh sách của Core cùng một chỗ đặt | [PageHeader.md](../Components/PageHeader.md) §Biến thể; [00-khung-ung-dung.md](./00-khung-ung-dung.md) |
| `Toolbar` chỉ khai `search`, `views`, `primary`: không bộ lọc (roles không có tiêu chí lọc), không Cài đặt bảng (không cột tuỳ biến), không Xuất, không Nhập, không hành động hàng loạt — Xuất, Nhập, Xoá hàng loạt chưa có BE (ADR-0152 quyết định 6). Chip đơn vị chỉ đọc đã bỏ (người dùng chốt 2026-11-17): tên đơn vị đã ở thanh trên cùng | [ListScreen.md](../Templates/ListScreen.md) §3; ADR-0152 quyết định 6 |
| Chế độ xem chỉ lưu `query`, `sort` (`filters` rỗng, không `columns`) và `pageSize` — `20`, `50` hay `100`, thiếu khoá hay ngoài ba cỡ thì `20` (ADR-0145 quyết định 5). Chế độ xem chuẩn "Tiêu chuẩn" khai trong mã: không tìm kiếm, sắp xếp rỗng (không gửi `sortBy` — thứ tự là mặc định của máy chủ, `name` tăng dần, [roles.md](../../contracts/roles.md) §1), `pageSize` mặc định | [ViewManager.md](../Components/ViewManager.md) §`ViewState<F>`; [list-views.md](../../contracts/list-views.md) §Ghi chú |
| `listKey` là `core.roles` — khớp quy ước `<khu>.<danh sách>`; BE không hiểu nghĩa chuỗi | [list-views.md](../../contracts/list-views.md) §1 |
| Bảng không ẩn cột, không dồn cột xuống dòng con: hẹp thì cuộn ngang trong vùng lưới; ô một dòng, chữ dài cắt `…` kèm một Tooltip ủy quyền cho cả thân | [DataGrid.md](../Components/DataGrid.md) mục *Kích thước*, *Responsive* |
| **Không câu đếm ở hàng chế độ xem** (người dùng chốt 2026-11-16, *Cần chốt* 6): `ViewManager` đứng trong `viewsTemplate` của `Toolbar` và **không** nhận `count`, `itemLabel`; tổng số bản ghi chỉ ở dòng *a–b / N* của `Pagination` và là vùng báo kết quả duy nhất của `DataGrid`. Một hàng `Toolbar` cố định chiều cao đã chật (ô tìm, chế độ xem, chip, nhóm phải) | [ViewManager.md](../Components/ViewManager.md) §Mục đích, *API dự kiến* (`count`, `itemLabel` tuỳ chọn); [Pagination.md](../Components/Pagination.md) |
| **Ô tìm dùng một khoá cho nhãn và placeholder.** Màn khai `search.placeholderKey` và **không** khai `search.labelKey` (tuỳ chọn, thiếu thì `Toolbar` dùng `placeholderKey`): cùng khoá `vaiTro.timKiem.nhan` làm nhãn truy cập — nhãn đã nói tìm theo gì ("Tìm theo tên vai trò") nên placeholder trùng chữ không thiếu thông tin và đạt WCAG 2.5.3. Màn người dùng, đơn vị cũng một khoá | [Toolbar.md](../Components/Toolbar.md) mục *API*; [Search.md](../Components/Search.md) mục *Nhãn* |

Tham số URL: `page`, `pageSize`, `sortBy` (`name` · `createdAt`), `sortDescending`, `searchText` — đúng tên trên dây ([contracts/README.md](../../contracts/README.md) §8). `page` đếm từ 1; `pageSize` chọn trong `20`, `50`, `100`; giá trị mặc định (`page` = 1, `pageSize` = 20, sắp theo `name` tăng dần) không lên URL. Đổi trang, đổi cỡ trang thêm một bước lịch sử; gõ ô tìm thay URL tại chỗ. Đổi từ khoá, sắp xếp, cỡ trang hay chế độ xem — và sau khi **tạo** một vai trò — thì về trang 1; **đổi tên**, **xoá** và nút **Thử lại** giữ trang đang xem ([fe-architecture.md](../../quy-uoc/fe-architecture.md) §2.8 luật 9: `reload({ keepPage: true })`); xoá dòng cuối của trang thì store tự lùi về trang cuối có dữ liệu. Trang vượt trang cuối thì store tải trang cuối có dữ liệu một lần và `replaceUrl`. Chế độ xem mặc định chỉ áp khi URL không mang tham số truy vấn nào ([ViewManager.md](../Components/ViewManager.md) §"Nối với `ListStateStore`").

**Mục menu bị khoá vẫn hiện, nhận focus, kèm `disabledReason`** ([Menu.md](../Components/Menu.md)):

| Ca | Mục khoá | Lý do hiện |
| --- | --- | --- |
| `isSystem = true` (`CORE.ROLE.SYSTEM_IMMUTABLE`) | Xoá. "Sửa…" **không** khoá — mô tả của vai trò hệ thống đổi được; ô "Tên vai trò" trong hộp chỉ đọc ([roles.md](../../contracts/roles.md) §3, ADR-0159 quyết định 16) | `vaiTro.menu.lyDoHeThong` |
| `userCount > 0` (`CORE.ROLE.IN_USE`; card cho `userCount` để cảnh báo **trước** khi bấm) | Xoá | `vaiTro.menu.lyDoDangDung` — tham số `soNguoi` từ `userCount` |

**Hộp thoại "Thêm vai trò" / "Sửa vai trò"** — `Dialog` cỡ `sm`, hai trường — trường thứ ba "Màu" là đích đến đang tạm dừng (📐, lượt 2026-11-23) —, một cột; dùng chung cho danh sách (nút chính, mục "Sửa…" của hàng) và trang chi tiết (nút "Sửa…" đầu trang):

```text
- core-dialog size="sm" — tiêu đề theo ca; dirty khi đã gõ
  - thân
    - core-alert tone="warning" + button secondary cỡ sm "Tải lại" (chỉ hộp sửa, chỉ khi 409 xung đột đồng thời)
      hoặc core-alert tone="danger" (chỉ khi có lỗi không gắn được vào ô) — không bao giờ hiện cả hai
    - core-form-field required "Tên vai trò"
      - input[coreInput] text, autocomplete off
      - hộp sửa, vai trò isSystem: readonly (hình chỉ đọc chung của FormField), hint "Vai trò hệ thống không đổi tên được."
    - core-form-field "Mô tả" — không bắt buộc; textarea[coreInput], bộ đếm ký tự trần 500 (roles.md §2, §3)
    - core-radio-group "Màu" — 📐 TẠM DỪNG (lượt 2026-11-23; không dựng tới khi hướng tông lưu trên bản ghi mở lại — DESIGN.md §2 *Chọn n*):
        nhóm chọn tông theo Tag.md mục *Ô chọn tông phân loại trong form* —
        dọc, sáu core-radio, nhãn mỗi phương án là core-tag cat-<n> mang tên màu;
        hộp tạo: không chọn sẵn, không bắt buộc, gợi ý "để trống thì hệ thống tự chọn"; hộp sửa: chọn sẵn tông đang lưu;
        vai trò isSystem: sửa được như "Mô tả" (Cần chốt 10)
  - đầu: tiêu đề — KHÔNG nút ✕
  - chân (dồn phải): theo luật chân hộp hiện hành của Dialog.md — nút chính "Lưu" type="submit" form="hop-vai-tro-form" · "Huỷ"
      (loading khi đang gửi; hộp không đóng được khi đang gửi)
```

Thân bọc trong `<form id="hop-vai-tro-form">`; Enter trong ô "Tên vai trò" gửi form, Enter trong ô "Mô tả" xuống dòng — [Dialog.md](../Components/Dialog.md) mục *Hộp thoại có form* (người dùng chốt 2026-11-11). Hộp sửa **luôn gửi cả hai trường** cùng `version` của dòng (hay của trang chi tiết): card ghi `description` vắng là ghi `null` ([roles.md](../../contracts/roles.md) §3), nên một hộp chỉ gửi tên sẽ xoá mất mô tả. 📐 Tạm dừng cùng nhóm "Màu" (DESIGN.md §2 *Chọn n*): khi hướng mở lại, hộp sửa gửi thêm tông đang chọn, hộp tạo gửi tông khi người dùng chọn, để trống thì máy chủ cấp — tên trường và cách máy chủ xử lý trường vắng chưa có ADR. Thứ tự `Tab` hôm nay: Tên vai trò → Mô tả → chân hộp; khi có nhóm Màu thì nó đứng sau Mô tả (một điểm dừng, mũi tên đổi màu).

Tạo xong: đóng hộp, `Toast` `success`, **mở trang chi tiết** của vai trò vừa tạo (`/quan-tri/vai-tro/:id`, `id` từ `data.id` của response 201 — [roles.md](../../contracts/roles.md) §2), mang theo truy vấn của danh sách để nút quay lại về đúng chỗ. Sửa xong ở danh sách: đóng hộp, `Toast` `success`, tải lại danh sách giữ trang đang xem (`reload({ keepPage: true })`). Vai trò mới **không có quyền nào** — `Toast` tạo nhắc bước tick quyền, và trang chi tiết đưa người dùng tới đúng bảng đó. Đóng hộp khi đã gõ dở: hộp xác nhận mức `ask` dùng chung (`chung.roiTrang.*`), màn không tự dựng.

**Hộp xác nhận "Xoá vai trò"** — `core-dialog-confirm` mức `danger` (không hoàn tác được; mức chỉ đổi icon — nút xác nhận **nhấn mạnh**, không đỏ, đứng trước "Huỷ"); nhãn nút xác nhận nói hành động; chỉ mở được khi mục "Xoá" không bị khoá. Lỗi từ máy chủ hiện trong chính hộp, hộp giữ mở.

### Câu chữ

Câu không ghi nguồn: người dùng duyệt 2026-09-15 ([Screen.md](../Templates/Screen.md) §2). Câu mới của lượt viết lại ngày 2026-11-10 (hàng chế độ xem, danh từ đếm, 429) người dùng duyệt chung cùng ngày ([nhat-ky-quyet-dinh.md](../../adr/nhat-ky-quyet-dinh.md), dòng về phạm vi lời duyệt chung).

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề màn, tiêu đề tab | Vai trò | `vaiTro.tieuDe` |
| Mô tả dưới tiêu đề | Vai trò gom các quyền để gán cho người dùng của đơn vị. | `vaiTro.moTa` |
| Nút chính (`config.primary`) | Thêm mới (không `…` — ngoại lệ có tên của bảng dịch hàng 42, người dùng chốt 2026-11-17; hộp thoại nêu "Thêm vai trò" ở tiêu đề). Khoá `vaiTro.hanhDong.moMaTran` đã bỏ cùng màn ma trận | `vaiTro.hanhDong.them` |
| Nhãn ô tìm · placeholder ô tìm (cùng một câu) | Tìm theo tên vai trò | `vaiTro.timKiem.nhan` |
| ~~Danh từ đứng sau số bản ghi (`itemLabel` của `ViewManager`)~~ — màn không còn truyền; khoá không còn dùng ở màn này | vai trò | `vaiTro.danhTu` |
| Nút, menu, hộp "Lưu / Quản lý chế độ xem", câu đọc lên | Toàn bộ do `ViewManager` đọc từ khoá dùng chung, màn không khai lại | `chung.cheDoXem.*` ([ViewManager.md](../Components/ViewManager.md) §Khoá i18n) |
| ~~Chip đơn vị hiện hành · lý do không gỡ được~~ — màn không còn vẽ (người dùng chốt 2026-11-17) | Như [10-nguoi-dung.md](./10-nguoi-dung.md) | `chung.loc.donViHienHanh` · `chung.loc.lyDoDonVi` — không dùng |
| Tên truy cập của bảng (`caption`, input `label` của `DataGrid`) | Danh sách vai trò | `vaiTro.bang.caption` |
| Cột (`labelKey`) | Tên vai trò · Loại · Số người dùng · Ngày tạo | `vaiTro.cot.ten` · `vaiTro.cot.loai` · `vaiTro.cot.soNguoiDung` · `vaiTro.cot.ngayTao` |
| Tên cột hành động (ẩn thị giác) — do `DataGrid` đặt | Thao tác | `chung.luoi.thaoTac` |
| `Tag` loại | Vai trò hệ thống | `vaiTro.loai.heThong` |
| `aria-label` nút mở menu hàng | Hành động cho vai trò {{ten}} | `vaiTro.menu.moMenu` |
| Mục menu | Sửa… · Xoá | `vaiTro.menu.sua` · `vaiTro.menu.xoa` |
| Lý do khoá — vai trò hệ thống (chỉ còn mục "Xoá" dùng) | Vai trò hệ thống không đổi tên hay xoá được. | `vaiTro.menu.lyDoHeThong` |
| Lý do khoá — còn người dùng | Còn {{soNguoi}} người dùng mang vai trò này. | `vaiTro.menu.lyDoDangDung` |
| Tiêu đề hộp thoại tạo · sửa | Thêm vai trò · Sửa vai trò {{ten}} | `vaiTro.form.tieuDeTao` · `vaiTro.form.tieuDeSua` |
| Nhãn trường | Tên vai trò · Mô tả | `vaiTro.form.ten` · `vaiTro.form.moTa` |
| Gợi ý ô tên chỉ đọc (vai trò hệ thống, hộp sửa) | Vai trò hệ thống không đổi tên được. | `vaiTro.form.tenHeThong` |
| 📐 Tạm dừng — nhãn nhóm "Màu", tên sáu màu, gợi ý hộp tạo (lượt 2026-11-23) | Câu của khoá chung — [Tag.md](../Components/Tag.md) mục *Ô chọn tông phân loại trong form*; màn không khai lại | `chung.mauPhanLoai.*` |
| Nút hộp thoại | Huỷ · Lưu | `chung.huy` · `chung.luu` |
| Thân `Alert` xung đột đồng thời (hộp đổi tên) | Câu dùng chung của mã — không có câu riêng cho vai trò | `loi.CORE.CONCURRENCY.CONFLICT` |
| Nút ở `Alert` xung đột đồng thời | Tải lại — cùng câu, cùng vai với nút ở [03-ho-so-ca-nhan.md](./03-ho-so-ca-nhan.md) §Câu chữ; tách khỏi `chung.thuLai` vì đây là tải lại dữ liệu sau xung đột, không phải thử lại yêu cầu đã hỏng | `vaiTro.hanhDong.taiLai` |
| Toast tạo thành công | Đã tạo vai trò {{ten}}. Vai trò mới chưa có quyền nào — tick quyền ở bảng Quyền rồi bấm Lưu quyền. | `vaiTro.thongBao.taoThanhCong` |
| Toast sửa thành công (danh sách và trang chi tiết) | Đã lưu vai trò {{ten}}. | `vaiTro.thongBao.suaThanhCong` |
| Tiêu đề xác nhận xoá | Xoá vai trò {{ten}}? | `vaiTro.xoa.tieuDe` |
| Mô tả · nút xác nhận xoá | Không khôi phục được vai trò sau khi xoá. · Xoá vai trò | `vaiTro.xoa.moTa` · `vaiTro.xoa.xacNhan` |
| Toast xoá thành công | Đã xoá vai trò {{ten}}. | `vaiTro.thongBao.xoaThanhCong` |
| Rỗng — chưa có vai trò | Chưa có vai trò nào · Tạo vai trò đầu tiên để bắt đầu cấp quyền cho người dùng. | `vaiTro.trong.tieuDe` · `vaiTro.trong.moTa` |
| Rỗng — tìm không ra | Không có vai trò nào khớp "{{tuKhoa}}" · Thử từ khoá khác hoặc xoá từ khoá đang tìm. | `vaiTro.khongKetQua.tieuDe` · `vaiTro.khongKetQua.moTa` |
| Tiêu đề khối lỗi tải danh sách | Không tải được danh sách vai trò | `vaiTro.loi.taiThatBai` |
| Thân khối lỗi | Không có. Request danh sách để interceptor hiện lỗi: lỗi nặng bằng hộp thông báo kèm `traceId`, lỗi thường bằng toast đỏ, cảnh báo thường toast vàng (2026-11-18, [`fe-api-client.md`](../../quy-uoc/fe-api-client.md) §2.2, đoạn *Kênh hiện lỗi*) | — |
| Nút thử lại · nút xoá bộ lọc (xoá từ khoá tìm) | Thử lại · Xoá bộ lọc | `chung.thuLai` · `chung.xoaBoLoc` |
| Câu đọc lên của lưới (vùng báo kết quả duy nhất) và thanh phân trang | Do `core-data-grid` đọc từ `chung.luoi.*`, `core-pagination` từ `chung.phanTrang.*`; màn không đặt vùng `aria-live` nào | `chung.luoi.ketQua` · `chung.luoi.khongCoKetQua` · `chung.luoi.khongTaiDuoc` · `chung.phanTrang.*` |
| Gọi quá nhanh (429) trong hộp thoại | Bạn thao tác quá nhanh. Thử lại sau {{RetryAfterSeconds}} giây. — câu dùng chung của mã, như [01-dang-nhap.md](./01-dang-nhap.md) | `loi.CORE.RATE_LIMIT.EXCEEDED` |

Mã lỗi → chỗ hiện (câu sống ở `loi.<mã>`, [fe-ui-conventions.md](../../quy-uoc/fe-ui-conventions.md) §5.3). Request tạo, đổi tên, xoá mang `MAN_TU_HIEN_LOI`: màn tự hiện, interceptor không mở hộp lỗi chồng — trừ lớp lỗi xuyên suốt ([fe-api-client.md](../../quy-uoc/fe-api-client.md) §2.2). Request danh sách **không** mang cờ đó. ✅ Đã đổi tên cờ và kênh (đọc mã 2026-11-12): `src/FE/src/app/core/http/api-result.model.ts`, chuỗi `export const MAN_TU_HIEN_LOI`; lỗi xuyên suốt hiện bằng hộp thông báo ([ADR-0142](../../adr/0142-loi-tu-tang-core-fe-hien-bang-hop-thong-bao-khong-bang-toast-co-bo-qua-toast-loi-doi-ten-man-tu-hien-loi.md)).

| Mã | Endpoint | Hiện ở |
| --- | --- | --- |
| `CORE.VALIDATION.FAILED` — `fieldErrors["Name"]` · `fieldErrors["Description"]` | tạo, sửa | Dòng lỗi dưới ô "Tên vai trò" · dưới ô "Mô tả" |
| `CORE.VALIDATION.FAILED` — khoá tham số danh sách, gồm `SearchText` | danh sách | `errorTemplate` của `core-data-grid` |
| `CORE.ROLE.NAME_DUPLICATE` | tạo, sửa | Dòng lỗi dưới ô "Tên vai trò" — card không khai `fieldErrors`, FE tự gắn mã vào ô |
| `CORE.ROLE.SYSTEM_IMMUTABLE` | sửa (tên khác tên hiện tại của vai trò hệ thống — không kỳ vọng vì ô chỉ đọc), xoá | `Alert` `danger` trong hộp đang mở |
| `CORE.ROLE.IN_USE` | xoá | `Alert` `danger` trong `core-dialog-confirm`; hộp không tự đóng. Câu mang **số người** từ `messageParams` của lỗi ([roles.md](../../contracts/roles.md) §4) — số của máy chủ lúc xoá, không phải `userCount` có thể đã cũ |
| `CORE.CONCURRENCY.CONFLICT` (409) | đổi tên — request gửi `version` của `GET` gần nhất ([roles.md](../../contracts/roles.md) §3) | `Alert` `warning` trong hộp đổi tên + nút **Tải lại**; hộp giữ mở, không toast. Hành vi của nút ở mục Trạng thái. Không tự gửi lại, không gửi lại `version` cũ — cùng ca với [03-ho-so-ca-nhan.md](./03-ho-so-ca-nhan.md) §Trạng thái và [10-nguoi-dung.md](./10-nguoi-dung.md) bảng mã lỗi màn chi tiết |
| `CORE.ROLE.NOT_FOUND` | đổi tên, xoá | `Alert` `danger` trong hộp; đóng hộp thì tải lại danh sách |
| `CORE.RATE_LIMIT.EXCEEDED` (429) | tạo, đổi tên, xoá | `Alert` `danger` trong hộp đang mở, câu mang số giây chờ; hộp giữ mở, không hộp thông báo của interceptor |
| `CORE.RATE_LIMIT.EXCEEDED` (429) | danh sách | Interceptor hiện toast vàng (2026-11-18; trước đó hộp thông báo lỗi) kèm số giây từ `Retry-After`; bảng vào `error`, thử lại được |
| `CORE.AUTH.FORBIDDEN` (403) | mọi endpoint | Đường chung ở [fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §8: interceptor hiện hộp thông báo lỗi kèm `traceId` rồi làm mới tập quyền; màn không điều hướng, không `Alert` |
| `CORE.LIST_VIEW.LIMIT_REACHED` · `CORE.CONCURRENCY.CONFLICT` · mã khác của `PUT` chế độ xem | lưu chế độ xem | Vùng `role="status"` của `ViewManager`, câu `chung.cheDoXem.khongLuuDuoc`; danh sách hoàn về bản đã lưu ([ViewManager.md](../Components/ViewManager.md) §Trạng thái `error`). Câu riêng cho từng mã chưa có — `Cần chốt` 2 |

### Trạng thái

Mỗi trạng thái một mục; cái nào không áp dụng ghi lý do.

- **mặc định** (`ready`): `core-data-grid` có các dòng của trang; Pagination hiện số trang, cỡ trang, dòng "a–b / N"; `ViewManager` hiện tên chế độ xem đang dùng (không câu đếm).
- **đang tải:** lần đầu — `loading-first`: `aria-busy`, hàng giữ chỗ trong vùng cuộn, tiêu đề cột giữ nguyên. Các lần sau (đổi trang, đổi cỡ trang, sắp xếp, tìm, đổi chế độ xem) — `loading`: dòng cũ giữ và mờ, không skeleton; nút Pagination `aria-disabled`, chỉ số trang giữ trang cũ tới khi dữ liệu mới về; khung không dời.
- **rỗng (chưa có vai trò nào)** (`empty`): `EmptyState` `first-use` cỡ `sm`, nút primary "Thêm mới" (chỉ khi có `core.role.write`; không có quyền thì không vẽ nút). Pagination giữ khung.
- **rỗng (tìm không ra kết quả)** (`empty-filtered`): `EmptyState` `no-results`, nhắc lại từ khoá, nút secondary "Xoá bộ lọc" xoá từ khoá; **không** mời tạo mới.
- **lỗi (lỗi tải)** (`error`): tải danh sách hỏng → `errorTemplate` của `core-data-grid`, tiêu đề cột giữ nguyên, dòng của lần tải trước biến mất, nút "Thử lại" (phát `retry`) tải lại đúng truy vấn cũ và giữ trang đang xem; Pagination giữ khung, vô hiệu. Lưới đọc câu lỗi chung qua vùng báo kết quả. Hết phiên (401) đi đường chung.
- **trang vượt trang cuối:** `page` trên URL quá số trang (dữ liệu co lại, URL sửa tay) — store tải trang cuối có dữ liệu một lần và `replaceUrl`; không lỗi, không trang rỗng.
- **403:** hai ca. Thiếu `core.role.read` — `permissionGuard` đưa tới trang Không có quyền ([02-trang-loi.md](./02-trang-loi.md)), màn không dựng. Mất quyền giữa phiên — request trả 403, interceptor hiện hộp thông báo lỗi và làm mới quyền, nút "Thêm mới" và từng mục của cột hành động ẩn theo khoá của nó khi tập quyền mới về; hộp đang mở giữ nguyên để người dùng không mất chữ đã gõ.
- **429:** theo bảng mã lỗi: ở hộp thoại là `Alert` đầu thân hộp; ở danh sách là toast vàng của interceptor (2026-11-18) cộng `errorTemplate`. Số giây chờ lấy từ header `Retry-After` hoặc `messageParams.RetryAfterSeconds`.
- **kiểm tra dữ liệu (`fieldErrors`):** trong hộp tạo/đổi tên — lỗi từng ô theo bảng mã lỗi (`fieldErrors["Name"]`, `CORE.ROLE.NAME_DUPLICATE`); lỗi không gắn được vào ô → `Alert` đầu thân hộp ([Dialog.md](../Components/Dialog.md) trạng thái `error`); bấm gửi khi còn lỗi thì focus về ô lỗi đầu tiên. Bấm Lưu hai lần chỉ gửi một lần: nút `loading`, hộp không đóng được trong lúc gửi. Tham số danh sách sai (`fieldErrors` của `GET`) vào `errorTemplate`.
- **xung đột đồng thời (hộp đổi tên, 409 `CORE.CONCURRENCY.CONFLICT`):** `Alert` `warning` thay chỗ `Alert` `danger` ở đầu thân hộp; ô giữ tên đang nhập **cho tới khi người dùng bấm Tải lại** — hộp không tự làm gì. Bấm **Tải lại**:
  1. `Alert` rời đi; nút Lưu `loading` và hộp không đóng được trong lúc chờ;
  2. `GET /core/roles/{id}` lấy vai trò mới, kèm `version` mới ([roles.md](../../contracts/roles.md) §5); song song tải lại danh sách phía sau hộp;
  3. **ô "Tên vai trò" nạp tên mới từ máy chủ**, tên đang nhập bị bỏ; form về trạng thái chưa sửa (không `dirty`); focus về ô "Tên vai trò";
  4. người dùng nhập lại rồi bấm Lưu — lần này gửi `version` mới.

  `GET` hỏng → theo bảng mã lỗi (`CORE.ROLE.NOT_FOUND` → `Alert` `danger`, đóng hộp thì tải lại danh sách; không có mã → câu mất kết nối), ô giữ nguyên giá trị đang có. Cùng hướng với [03-ho-so-ca-nhan.md](./03-ho-so-ca-nhan.md) §Trạng thái và [10-nguoi-dung.md](./10-nguoi-dung.md) — "nạp giá trị mới, người dùng nhập lại" — và với [fe-api-client.md](../../quy-uoc/fe-api-client.md) §2.2: màn tải lại bản ghi, cho người dùng **xem bản mới** rồi mới lưu lần nữa. Lý do không giữ tên đang nhập: hộp chỉ có một ô, và ô đó chính là thứ người kia vừa đổi; giữ tên cũ kèm `version` mới thì một cú bấm Lưu ghi đè thay đổi của người kia mà người dùng chưa từng thấy nó (bảng phía sau bị lớp phủ của hộp che), đúng thứ token đồng thời tồn tại để chặn ([06-concurrency-control.md](../../wiki-core/be/06-concurrency-control.md) §6.1). Giá phải trả là gõ lại hai ô — rẻ; mức "giữ thay đổi rồi áp lại" chỉ đáng cho bảng dài, như bảng quyền ở mục *Chi tiết vai trò*. Hộp sửa có hai ô: bấm **Tải lại** thì cả "Tên vai trò" lẫn "Mô tả" nạp giá trị mới.
- **chế độ xem đã sửa:** tìm kiếm, sắp xếp hay cỡ trang lệch chế độ xem đang dùng → tên chế độ xem mang dấu "\*"; "Lưu" khoá với chế độ chuẩn, kèm lý do ([ViewManager.md](../Components/ViewManager.md) §Biến thể). Áp một chế độ xem là một lần ghi URL, trang về 1. `ViewManager` tự báo "Đã lưu chế độ xem …" qua vùng `role="status"` của nó; màn không toast thêm để trình đọc màn hình không đọc hai lần.

### Responsive

Bảng không ẩn cột và không dồn cột xuống dòng con: tổng bề rộng cột vượt khung thì cuộn ngang trong vùng lưới ([DataGrid.md](../Components/DataGrid.md) mục *Responsive*); cột "Tên vai trò" ghim trái, cột hành động ghim phải. Toolbar và Pagination gộp theo truy vấn **vùng chứa** của chính chúng, không theo viewport.

| Điều kiện | Hành vi |
| --- | --- |
| Toolbar rộng | Trái: ô tìm, chế độ xem; phải: nút "Thêm mới" — một hàng |
| Toolbar hẹp | Ô tìm co lại; nút "Thêm mới" không bao giờ bị ẩn, hẹp nhất thì chỉ còn icon, giữ tên truy cập đầy đủ ([Toolbar.md](../Components/Toolbar.md) mục *Responsive*) |
| Tổng bề rộng cột vượt khung | Cuộn ngang trong vùng lưới; không cột nào bị ẩn |
| Khung thấp hơn sàn vùng cuộn | `main` cuộn, vùng cuộn của lưới giữ sàn ([ListScreen.md](../Templates/ListScreen.md) §4) |
| < `$bp-xs` | Hộp thoại rộng bằng khung nhìn trừ hai lề, căn giữa |
| Thiết bị không rê chuột | Như mọi thiết bị — cột hành động luôn hiện |

### Icon

Tên SAP-icons theo [Icons.md](../Icons.md) (ADR-0140 quyết định 26); màn không thêm tên mới.

| Chỗ | Icon |
| --- | --- |
| "Thêm mới" | `add` |
| Nút tràn của hàng | `overflow` |
| Mục "Sửa…" · mục "Xoá" | `edit` · `delete` |
| Nút tìm ở cuối ô · nút xoá nội dung ô tìm | `search` · `decline` — do `Search` tự mang |
| "Thử lại" ở `errorTemplate` | `refresh` — hình minh hoạ của trang lỗi do `EmptyState` tự mang |
| Sắp xếp ở `th` · nút của thanh phân trang | Do `DataGrid` và `Pagination` tự mang |

### Ảnh màn hình

Chưa có ảnh nào.

### Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | **Đã bỏ 2026-11-18** cùng màn ma trận (ADR-0159): liên kết "Ma trận phân quyền" trong menu "…" của `Toolbar` không còn; `config.links` của [Toolbar.md](../Components/Toolbar.md) vẫn là API chung | Đã trả lời |
| 2 | Câu riêng cho `CORE.LIST_VIEW.LIMIT_REACHED` (vượt trần số danh sách có chế độ xem) và cho 429 khi lưu chế độ xem: hôm nay cả hai ra câu chung `chung.cheDoXem.khongLuuDuoc` | `design-expert` với `frontend-expert`, khi viết adapter chế độ xem |
| 3 | **Đã trả lời 2026-11-10:** `ListStateStore.applyQuery` ghi nguyên một lượt; màn nối `ViewSet` bằng `listViewTargets(list)` — không truyền `columns` vì màn không có cột tuỳ biến ([ViewManager.md](../Components/ViewManager.md) *Cần chốt* 1, [fe-architecture.md](../../quy-uoc/fe-architecture.md) §2.8 luật 11, 12) | Đã trả lời |
| 4 | Cột `grow` là "Tên vai trò" — đồng thời là cột định danh ghim trái; [DataGrid.md](../Components/DataGrid.md) không nói cấm cột định danh `grow`. Cấm thì `grow` chuyển sang "Loại". Bề rộng từng cột do mã đặt theo nội dung, người dùng xem lại khi có màn thật | `design-expert` với người dùng |
| 5 | `pageSize` của chế độ xem mặc định khi URL đã mang truy vấn: cùng câu hỏi với [10-nguoi-dung.md](./10-nguoi-dung.md) *Cần chốt* của mục *Danh sách*; màn này theo cùng lựa chọn — URL thắng. **Phần ô tìm đã giải quyết 2026-11-16:** `Toolbar` có `search.labelKey` tuỳ chọn, thiếu thì dùng `placeholderKey`; màn không khai nên giữ một khoá `vaiTro.timKiem.nhan` | Người dùng (phần `pageSize`) |
| 6 | **Đã trả lời 2026-11-16 (người dùng): BỎ câu đếm.** `ViewManager` không truyền `count`, `itemLabel`; khoá `vaiTro.danhTu` hết dùng ở màn này; tổng số bản ghi chỉ ở dòng *a–b / N* của `Pagination`. Cùng câu trả lời cho [10-nguoi-dung.md](./10-nguoi-dung.md), [20-don-vi.md](./20-don-vi.md) | Đã trả lời |
| 7 | Người dùng nói *bấm vào dòng là mở trang chi tiết*. `DataGrid` hôm nay chỉ có lối vào chi tiết là liên kết ở ô định danh, không có bấm cả dòng ([DataGrid.md](../Components/DataGrid.md) mục *Do / Don't*); spec đặt liên kết ở ô "Tên vai trò". Thêm bấm cả dòng là một biến thể mới của `DataGrid` (đụng cả nút tràn và ô chọn trong dòng) — có làm không? | Người dùng (hình dạng thư viện) |
| 8 | Trang chi tiết có cần mục "Xoá" ở đầu trang không? Nguồn chỉ nêu tên, mô tả, bảng quyền, thành viên; spec để "Xoá" chỉ ở danh sách | Người dùng |
| 9 | Mục "Đổi tên" của menu hàng thành "Sửa…" mở cùng hộp tên + mô tả với trang chi tiết — `design-expert` chọn để không có hộp chỉ gửi tên (card ghi `description` vắng là ghi `null`). Giữ, hay bỏ hẳn sửa ở danh sách? | Người dùng |
| 10 | **Ô "Màu" (lượt 2026-11-23) — 📐 tạm dừng cùng hướng tông lưu trên bản ghi ([DESIGN.md](../DESIGN.md) §2, đoạn *Chọn `n`*); các câu dưới chỉ trả lời khi hướng mở lại.** (a) Vai trò hệ thống đổi được màu không — spec cho đổi như "Mô tả", vì màu chỉ là trình bày; khoá ở máy chủ thì nhóm thành chỉ đọc theo `RadioGroup.md`. (b) Tên trường tông, hộp tạo gửi trường vắng thì máy chủ cấp — chưa có ADR, hướng đang tạm dừng. (c) Câu chữ chờ duyệt và trần sáu phương án: [Tag.md](../Components/Tag.md) *Cần chốt* 9. (d) Danh sách vai trò có nên hiện tên vai trò bằng nhãn màu để người dùng thấy màu đã chọn không — spec chưa đổi danh sách | (a), (d) người dùng; (b) `architect` |

## Chi tiết vai trò (`/quan-tri/vai-tro/:id`)

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG — có mã, test chưa chạy.** Mục viết 2026-11-18 theo [ADR-0159](../../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 1–3, 10, 11, 16, 17; mã về cùng ngày ở `src/FE/src/app/platform/quan-tri/vai-tro/pages/chi-tiet/` (đọc mã 2026-11-18; chưa chạy test, chưa chạy với BE thật; chưa ai so trọn từng dòng sơ đồ với mã). Thay màn ma trận phân quyền chung (đã bỏ — tệp lịch sử [12-ma-tran-phan-quyen.md](./12-ma-tran-phan-quyen.md)); quyết định hành vi giữ lại từ màn đó ghi lại ở đây, không trỏ sang.

Ba phần: **Thông tin** (tên, mô tả), **Quyền** (bảng màn hình × thao tác của riêng vai trò này, tick rồi Lưu), **Người dùng** (người mang vai trò). Vào từ liên kết ở ô "Tên vai trò" của danh sách, hay ngay sau khi tạo vai trò.

**Có thật hôm nay → sẽ thành** của mục này (đọc mã 2026-11-18, chưa chạy test; đường dẫn dưới `src/FE/src/app/platform/quan-tri/vai-tro/`):

| Khoản | Có thật hôm nay | Sẽ thành |
| --- | --- | --- |
| Tuyến, guard | `vai-tro.routes.ts`: tuyến `path: ':id'` với chuỗi `canDeactivate: [unsavedChangesGuard],` và `permissionGuard('core.role.read')` | Chưa so tiền tố `/quan-tri/vai-tro` ở tuyến cha |
| Khung trang, ba phần, thanh chân | `pages/chi-tiet/chi-tiet-vai-tro.page.html`: chuỗi `<core-page-header`, chuỗi `<core-object-page navigation="anchors">`, ba chuỗi `id="thong-tin"`, `id="quyen"`, `id="nguoi-dung"`, chuỗi `<core-action-bar coreObjectPageFooter>` bọc trong `@if (coGrant()) {`; không nút primary ở đầu trang | Chưa so từng dòng sơ đồ |
| Bảng quyền | cùng `.html`, chuỗi `<core-check-matrix` với `[requiredColumn]="cotXem"`, `[readonly]="!coGrant()"`, `[invalid]="ct.oLoi()"`; dựng `groups` ở `state/bang-quyen-vai-tro.ts`, ô khoá riêng chuỗi `lockedReason: laHeThong && a.code === MA_KHOA_PHAN_QUYEN`; nhãn cột chuỗi `permission.action.` | Component: [CheckMatrix.md](../Components/CheckMatrix.md) |
| Ô tổng của bảng quyền ("tích tất cả", người dùng chốt 2026-11-27) 🚧 | Màn **không truyền gì thêm**: `<core-check-matrix` ở `.html` không có input nào cho ô tổng (đọc mã 2026-11-27); ô tổng nằm trong component — `shared/components/check-matrix/src/check-matrix.html`, chuỗi `data-bulk="all"`; ca của component `check-matrix.o-tong.spec.ts`; chưa có ca ở mức trang chi tiết vai trò, chưa chạy test | Chạy test, so từng khoản mục *Ô tổng* của component với bản chạy; ca đo trên vai trò hệ thống, vai trò thiếu `core.role.grant`, tải lại sau 409 — `test-engineer` |
| Xác nhận gỡ quyền, lỗi lưu, xung đột | cùng `.html`: chuỗi `<core-dialog-confirm` kèm `severity="warning"`, chuỗi `coreLiveRegion="assertive"` chứa `core-alert` xung đột; `state/chi-tiet-vai-tro.store.ts` giữ luồng | Chưa so luồng lưu, áp lại sau 409 với hai bảng của mục *Luồng lưu quyền* |
| Khu Người dùng | cùng `.html`: chuỗi `<app-khu-nguoi-dung-vai-tro`; thiếu quyền thì chuỗi `chi-tiet-vai-tro__khong-quyen`; liên kết chuỗi `routerLink="/quan-tri/nguoi-dung"` kèm `[queryParams]="{ roleId: id }"`; `state/thanh-vien-vai-tro.store.ts` | Chưa so cột, trang và cỡ trang không lên URL |
| Hộp "Sửa vai trò", không tìm thấy | cùng `.html`: chuỗi `<app-hop-vai-tro`; chuỗi `variant="record-not-found"` | Chưa so ca 409 trong hộp |

### Sơ đồ bố cục

```text
- Khung ứng dụng — 00-khung-ung-dung.md
  - main — cuộn dọc bình thường (không phải màn danh sách); bảng quyền có vùng cuộn riêng hai chiều
    - PageHeader placement="content"
      - [corePageBack] → /quan-tri/vai-tro kèm truy vấn cũ của danh sách (tuyến cha, không history.back)
      - đường dẫn "Vai trò" › {name} — mục "Vai trò" về danh sách cũ
      - tiêu đề = name; [corePageMeta] Tag tông none "Vai trò hệ thống" khi isSystem
      - [corePageActions]: Button secondary "Sửa…" icon edit (core.role.update) → hộp "Sửa vai trò" của mục Danh sách
          — KHÔNG nút primary ở đầu trang: hành động kết thúc của trang là "Lưu quyền" ở thanh chân
    - Alert tone info — chỉ khi THIẾU core.role.grant: bảng quyền chỉ đọc
    - vùng [coreLiveRegion]="assertive" luôn có mặt — chứa Alert lỗi lưu quyền và Alert xung đột (409) khi có
    - ObjectPage navigation="anchors" — không khối tóm tắt; thanh neo: "Thông tin" · "Quyền" · "Người dùng"
      - ObjectPageSection id="thong-tin" "Thông tin" — Descriptions chỉ đọc, columns auto
        - Tên vai trò — name
        - Mô tả — description; null hay rỗng → "—" (coreText); giữ xuống dòng
        - Loại — isSystem → "Vai trò hệ thống"; false → "—"
        - Số người dùng — userCount
        - Ngày tạo — createdAt (coreDate); null → "—"
      - ObjectPageSection id="quyen" "Quyền"
        - thân: core-check-matrix (CheckMatrix.md), không khung riêng — section là bề mặt
            label "Quyền của vai trò {name}"; rowHeaderLabel "Màn hình"; extraColumnLabel "Khác"
            columns = thao tác chuẩn (isStandard) theo thứ tự đầu tiên xuất hiện trong actions của response;
                      nhãn cột là bản dịch permission.action.<action> (khoá chung của card permissions.md §1)
            groups  = gom screens theo moduleKey, giữ thứ tự response; nhãn nhóm = bản dịch permission.group.<moduleKey>,
                      moduleKey null → permission.group.core; thiếu bản dịch → moduleKey
            rows    = mỗi screen một hàng; nhãn = bản dịch nameKey, thiếu → resourceKey
              cells  — action isStandard → ô ở cột của nó; cột chuẩn mà màn không khai → ô vắng "—"
              extras — action không isStandard → ô có nhãn ở cột "Khác", nhãn = bản dịch nameKey của action, thiếu → code
              cell.key = permissionId; baseline = granted
            requiredColumn "read"
            ô tổng (CheckMatrix.md mục Ô tổng) — màn không truyền gì thêm: ô "Chọn tất cả" ở ô góc; một ô đầu mỗi cột
                chuẩn (không cột "Khác"); một ô đầu mỗi nhóm moduleKey và mỗi hàng màn hình; chỉ chạm ô đổi được
            readonly khi thiếu core.role.grant — readonlyReason vaiTro.quyen.lyDoChiXem
            ô khoá riêng: isSystem × ô core.role.grant — lockedReason vaiTro.quyen.lyDoKhoaHeThong
                (CheckMatrix tự khoá ô Xem cùng hàng, cùng câu)
            invalid = [messageParams.PermissionId] khi lưu nhận CORE.PERMISSION.NOT_FOUND
      - ObjectPageSection id="nguoi-dung" "Người dùng"
        - [coreSectionActions]: liên kết "Mở trong màn Người dùng" → /quan-tri/nguoi-dung?roleId={id} — chỉ khi có core.user.read
        - có core.user.read: core-data-grid (không fill, không Toolbar — toolbarConfig null; không cột chọn, không cột hành động)
            cột: Tên đăng nhập (identifier; <a routerLink> → /quan-tri/nguoi-dung/:id) · Họ tên (grow) · Email · Trạng thái (Tag như 10-nguoi-dung.md)
            Pagination ở đáy khung, cỡ trang 20 · 50 · 100; trang và cỡ trang của khu này KHÔNG lên URL
            emptyTemplate: EmptyState first-use cỡ sm, không nút · errorTemplate: EmptyState error cỡ sm, nút "Thử lại"
        - thiếu core.user.read: một dòng chữ --core-color-text-subtle nêu số người (userCount) và lý do không thấy danh sách
    - ActionBar dính đáy — [coreObjectPageFooter]; CHỈ vẽ khi có core.role.grant
      - [coreActionBarStatus]: "Có thay đổi chưa lưu" khi có ô đổi; trống khi chưa
      - nút dồn phải: Button secondary "Huỷ thay đổi" · Button primary "Lưu quyền" — huỷ trước, nút chính cuối ở mép cuối
          (bảng dịch hàng 35, 39; ActionBar.md); cả hai khoá kèm lý do khi chưa có ô đổi; "Lưu quyền" loading khi đang gửi
- lớp nổi: hộp "Sửa vai trò" (mục Danh sách), hộp xác nhận gỡ quyền (core-dialog-confirm warning),
  hộp rời trang của unsavedChangesGuard (dùng chung, màn không dựng)
```

Dữ liệu lúc mở trang: `GET /api/v1/core/roles/{id}` ([roles.md](../../contracts/roles.md) §5) và `GET /api/v1/core/roles/{id}/permissions` ([permissions.md](../../contracts/permissions.md) §4) chạy song song; khu Người dùng gọi `GET /api/v1/core/users?roleId={id}` ([users.md](../../contracts/users.md) §3) khi có `core.user.read`. **Một token cho cả trang:** hai lời đọc đầu đều trả `version` của vai trò. Bằng nhau → trang giữ token đó. Khác nhau nghĩa là có lượt ghi xen giữa hai lời đọc → trang đọc lại cả hai một lần; vẫn khác → trạng thái lỗi tải (*Cần chốt* 10). Mỗi lượt ghi thành công — `PUT /roles/{id}` ([roles.md](../../contracts/roles.md) §3, `data.version`) hay `PUT …/permissions` (`data.version`) — thay token ngay; lượt ghi kế tiếp dùng token mới. Vì vậy sửa tên khi bảng quyền còn ô chưa lưu không làm lượt lưu quyền sau đó nhận 409.

| Quyết định | Căn cứ |
| --- | --- |
| Bố cục `ObjectPage` ba phần có thanh neo — đúng ngưỡng *Dùng* của [ObjectPage.md](../Components/ObjectPage.md): nhiều phần, thao tác đầu trang, thanh chân khi sửa | [ObjectPage.md](../Components/ObjectPage.md) mục *Biến thể* |
| Tên, mô tả sửa qua hộp "Sửa vai trò" (form ngắn → `Dialog`), **không** sửa tại chỗ: hai đường ghi tách nhau theo card — `PUT /roles/{id}` cho tên, mô tả; `PUT …/permissions` cho quyền — nên mỗi nút lưu là đúng một lời gọi, không có ca nửa lưu được nửa hỏng | [roles.md](../../contracts/roles.md) §2 (*hai bước tách nhau*), §3; [Dialog.md](../Components/Dialog.md) *Khi nào dùng* |
| Bảng quyền là `CheckMatrix`, hàng dựng từ **danh mục** trong response — kể cả màn chưa tick ô nào; không dựng từ menu | [permissions.md](../../contracts/permissions.md) §2 điểm 2; ADR-0159 quyết định 1 |
| Tick một thao tác tự tick *Xem* cùng màn; bỏ *Xem* bỏ cả hàng — chỉ ở FE, qua `requiredColumn` | ADR-0159 quyết định 2, Q7; [permissions.md](../../contracts/permissions.md) §6 |
| **Tích tất cả** (người dùng chốt 2026-11-27): ô tổng đủ ba kiểu — cả bảng, mỗi cột, mỗi hàng và nhóm — đều của `CheckMatrix`, trang không dựng ô nào. Bật ô tổng của một thao tác hay một hàng tự bật *Xem* cùng hàng, đúng luật dòng trên; tắt ô tổng của *Xem* bỏ cả hàng của mọi màn. Ô `core.role.grant` của vai trò hệ thống đứng ngoài phạm vi (khoá), nên "Chọn tất cả" ở vai trò hệ thống không đụng nó. Ô tổng không có khoá, không vào `entries` — `PUT` vẫn gửi mọi ô đã tải như cũ; "Huỷ thay đổi" đưa mọi ô về mốc, ô tổng tự đổi theo | ADR-0159 quyết định 2; [CheckMatrix.md](../Components/CheckMatrix.md) mục *Ô tổng*; [permissions.md](../../contracts/permissions.md) §3 luật 3 |
| Ô `core.role.grant` của vai trò hệ thống khoá kèm lý do, thay vì cho bỏ tick rồi nhận 422 `CORE.PERMISSION.SYSTEM_ROLE_CANNOT_LOSE_GRANT`; mã vẫn có chỗ hiện ở bảng lỗi phòng dữ liệu lệch | ADR-0159 quyết định 16; [permissions.md](../../contracts/permissions.md) §6 |
| Thanh lưu là `ActionBar` dính đáy ở khe `[coreObjectPageFooter]`, không ở `PageHeader`: bảng dài, người dùng ở hàng cuối vẫn thấy nút kết thúc và chữ báo còn thay đổi. Thanh dính đáy giữ dù `windows`, `layout` — macOS khuyên tránh hành động ở đáy cửa sổ: mặc định theo đề xuất, như màn ma trận cũ, người dùng chưa duyệt riêng ([DESIGN.md](../DESIGN.md) §10 câu 4) | [ActionBar.md](../Components/ActionBar.md); [ObjectPage.md](../Components/ObjectPage.md) biến thể *Có thanh chân* |
| Khu Người dùng là `DataGrid` không Toolbar, trang không lên URL: đây là khu phụ của một trang chi tiết; tìm, lọc đầy đủ ở màn Người dùng qua liên kết "Mở trong màn Người dùng" (lọc sẵn `roleId`) | [DataGrid.md](../Components/DataGrid.md) `toolbarConfig` `null`; [10-nguoi-dung.md](./10-nguoi-dung.md) tham số URL `roleId` |
| Thiếu `core.user.read`: khu Người dùng vẫn có mặt (neo không biến mất), chỉ nêu số người từ `userCount` và lý do — không ẩn lặng lẽ | ADR-0159 quyết định 11, *Tiêu cực* hàng *Thành viên vai trò đòi thêm `core.user.read`* |
| Gán, gỡ vai trò cho người dùng **không** làm ở trang này — ở form Thêm, Sửa người dùng | ADR-0159 quyết định 12; [10-nguoi-dung.md](./10-nguoi-dung.md) |

**Luồng lưu quyền** — giữ hành vi đã duyệt của màn ma trận cũ (hỏi khi gỡ, giữ thay đổi khi 409, áp lại sau tải); khác ở chỗ `PUT` trả `version` mới nên **không** cần `GET` lại sau khi lưu:

```text
bấm "Lưu quyền"
   ├─ không ô nào chuyển từ có → không ─────────────▶ gửi PUT
   └─ có ít nhất một ô gỡ ─▶ core-dialog-confirm warning, câu mang SỐ ô bị gỡ
                                 ├─ huỷ → giữ nguyên thay đổi trên trang
                                 └─ xác nhận → gửi PUT
PUT /roles/{id}/permissions — version = token của trang; entries = MỌI ô đã tải (permissionId, granted) — phủ đủ (permissions.md §3 luật 3)
   ├─ 200 → token = data.version; mốc = tập vừa gửi; toast thành công
   │        ô người dùng tick thêm trong lúc PUT chạy, khác tập vừa gửi → vẫn mang dấu "đã đổi"
   ├─ 409 CORE.CONCURRENCY.CONFLICT → GIỮ thay đổi, Alert danger "dữ liệu đã thay đổi" + nút "Tải lại"
   │        └─ bấm → GET hai lời đọc (token mới) → áp lại ô đã đổi theo bảng dưới → người dùng xem rồi bấm "Lưu quyền" lần nữa
   └─ lỗi khác → giữ thay đổi, Alert danger theo bảng mã lỗi
```

**Áp lại sau 409.** *Giá trị đích* chỉ là những ô người dùng đã đổi so với mốc; tải lại **không** bỏ giá trị đích, **không** tự lưu:

| Ca trên dữ liệu mới | Trang làm gì |
| --- | --- |
| Ô người dùng không chạm | Lấy giá trị máy chủ mới; không dấu "đã đổi" |
| Ô còn, giá trị mới khác giá trị đích | Đặt về giá trị đích, giữ dấu "đã đổi" |
| Ô còn, giá trị mới đã bằng giá trị đích | Bỏ dấu "đã đổi" |
| Màn hay thao tác không còn trong danh mục | Thay đổi đó rơi |
| Ô khoá riêng (vai trò hệ thống × `core.role.grant`) | Không áp — giữ giá trị máy chủ |

"Huỷ thay đổi" đưa mọi ô về mốc, không gọi máy chủ, không hỏi. Rời trang khi còn ô chưa lưu → `unsavedChangesGuard` ([fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §4.1), câu `chung.roiTrang.*`.

**Sửa tên, mô tả ở trang này:** nút "Sửa…" mở hộp "Sửa vai trò" của mục *Danh sách vai trò* với giá trị và token của trang; lưu xong: đóng hộp, `Toast` `success`, tiêu đề trang, đường dẫn, phần Thông tin nhận dữ liệu trong `data` của response — không `GET` lại; bảng quyền giữ nguyên ô chưa lưu. 409 trong hộp: hành vi *xung đột đồng thời* của mục Danh sách — bấm "Tải lại" thì đọc lại `GET /roles/{id}` và thay token của trang.

### Câu chữ

Câu không ghi nguồn là câu đã duyệt ở màn ma trận cũ hay ở mẫu bảng quyền người dùng duyệt 2026-11-18; câu đổi chữ hay mới mang ([../CLAUDE.md](../CLAUDE.md) §8).

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề tab | Chi tiết vai trò | `vaiTro.chiTiet.tieuDeTab` |
| Tiêu đề trang | {{name}} — dữ liệu | — |
| `aria-label` nút quay lại · đường dẫn | Quay lại danh sách vai trò · Vai trò | `vaiTro.chiTiet.quayLai` · `vaiTro.tieuDe` |
| `Tag` vai trò hệ thống | Vai trò hệ thống | `vaiTro.loai.heThong` |
| Nút đầu trang | Sửa… | `vaiTro.hanhDong.sua` |
| Tiêu đề ba phần, nhãn ba neo | Thông tin · Quyền · Người dùng | `vaiTro.chiTiet.phanThongTin` · `vaiTro.chiTiet.phanQuyen` · `vaiTro.chiTiet.phanNguoiDung` |
| Nhãn trường chỉ đọc | Tên vai trò · Mô tả · Loại · Số người dùng · Ngày tạo | `vaiTro.form.ten` · `vaiTro.form.moTa` · `vaiTro.cot.loai` · `vaiTro.cot.soNguoiDung` · `vaiTro.cot.ngayTao` |
| Tên bảng quyền (`label`) | Quyền của vai trò {{ten}} | `vaiTro.quyen.nhanBang` |
| Tiêu đề cột đầu · cột "Khác" | Màn hình · Khác | `vaiTro.quyen.cotManHinh` · `vaiTro.quyen.cotKhac` |
| Tiêu đề sáu cột chuẩn — khoá chung của card [permissions.md](../../contracts/permissions.md) §1, không khoá riêng của màn | Xem · Thêm · Sửa · Xoá · Xuất · Nhập | `permission.action.read` · `.create` · `.update` · `.delete` · `.export` · `.import` |
| Nhãn nhóm Core | Quản trị — chữ của mẫu đã duyệt cho nhóm các màn Core | `permission.group.core` |
| Nhãn nhóm của module, nhãn hàng, nhãn ô riêng | Bản dịch khoá **đến từ dữ liệu**: `permission.group.<moduleKey>`, `nameKey` của màn, `nameKey` của thao tác; thiếu bản dịch thì hiện `moduleKey`, `resourceKey`, `code`. Module `trung-tam-day-them` không còn hàng tài nguyên `trung-tam.reports` (quyền gỡ hẳn 2026-11-27, người dùng đổi Q-53 — [43-trung-tam-trang-chu-doanh-thu.md](./43-trung-tam-trang-chu-doanh-thu.md)) | `permission.*`, `resource.*` |
| `Alert` chỉ đọc | Bạn đang xem bảng quyền ở chế độ chỉ đọc. Cần quyền sửa phân quyền để thay đổi. | `vaiTro.quyen.chiXem` |
| Lý do ô khoá — thiếu quyền sửa | Cần quyền sửa phân quyền để thay đổi ô này. | `vaiTro.quyen.lyDoChiXem` |
| Lý do ô khoá — vai trò hệ thống | Vai trò hệ thống luôn giữ quyền sửa phân quyền. | `vaiTro.quyen.lyDoKhoaHeThong` |
| Nút thanh chân — "Huỷ thay đổi" trước, "Lưu quyền" cuối | Huỷ thay đổi · Lưu quyền | `vaiTro.quyen.huyThayDoi` · `vaiTro.quyen.luu` |
| Tên thanh chân (landmark) | Thanh thao tác | `chung.thanhThaoTac.nhan` |
| Chữ trạng thái thanh chân · lý do hai nút khoá | Có thay đổi chưa lưu · Chưa có thay đổi nào. | `vaiTro.quyen.coThayDoi` · `vaiTro.quyen.chuaDoi` |
| Xác nhận gỡ quyền — tiêu đề | Gỡ {{soLuong}} quyền đã cấp? | `vaiTro.quyen.xacNhanGo.tieuDe` |
| Xác nhận gỡ quyền — mô tả · nút | Người dùng mang vai trò này mất quyền tương ứng từ thao tác kế tiếp của họ. · Lưu và gỡ quyền | `vaiTro.quyen.xacNhanGo.moTa` · `vaiTro.quyen.xacNhanGo.xacNhan` |
| Toast lưu quyền | Đã lưu quyền của vai trò {{ten}}. | `vaiTro.thongBao.luuQuyenThanhCong` |
| `Alert` 409 — tiêu đề · thân · nút | Dữ liệu đã thay đổi · Người khác vừa sửa vai trò này. Tải lại để xem dữ liệu mới; các ô bạn đã đổi được áp lại để bạn xem trước khi lưu lần nữa. · Tải lại | `vaiTro.quyen.xungDot.tieuDe` · `vaiTro.quyen.xungDot.noiDung` · `vaiTro.hanhDong.taiLai` |
| Khu Người dùng — liên kết | Mở trong màn Người dùng | `vaiTro.chiTiet.moManNguoiDung` |
| Khu Người dùng — tên lưới · cột | Người dùng mang vai trò {{ten}} · Tên đăng nhập · Họ tên · Email · Trạng thái | `vaiTro.chiTiet.bangNguoiDung` · `nguoiDung.cot.tenDangNhap` · `nguoiDung.cot.hoTen` · `nguoiDung.cot.email` · `nguoiDung.cot.trangThai` |
| Khu Người dùng — rỗng | Chưa có người dùng nào mang vai trò này. · Gán vai trò ở form Thêm hay Sửa người dùng. | `vaiTro.chiTiet.nguoiDungTrong.tieuDe` · `vaiTro.chiTiet.nguoiDungTrong.moTa` |
| Khu Người dùng — thiếu `core.user.read` | {{soNguoi}} người dùng mang vai trò này. Cần quyền xem người dùng để thấy danh sách. | `vaiTro.chiTiet.nguoiDungKhongQuyen` |
| Khu Người dùng — lỗi tải · nút | Không tải được danh sách người dùng · Thử lại | `vaiTro.chiTiet.nguoiDungLoi` · `chung.thuLai` |
| Lỗi tải trang · không tìm thấy (tiêu đề · mô tả · nút) | Không tải được vai trò · Không tìm thấy vai trò này. · Vai trò có thể đã bị xoá. Quay lại danh sách để tìm vai trò. · Về danh sách vai trò | `vaiTro.chiTiet.loiTai` · `vaiTro.chiTiet.khongTimThay` · `vaiTro.chiTiet.khongTimThayMoTa` · `vaiTro.chiTiet.veDanhSach` |
| Câu hỏi khi rời trang | Rời trang? Thay đổi chưa lưu sẽ mất. · nút Rời đi | `chung.roiTrang.*` |
| Chữ của bảng: ô vắng, "đã đổi", câu đọc khi tự bật, tự bỏ; tên truy cập và câu đọc của ô tổng ("Chọn tất cả các ô", "Chọn cột … cho mọi hàng", "Chọn mọi ô của nhóm …", "Chọn mọi ô của …", "Đã chọn … ô (…)") | Do `CheckMatrix` đọc từ `chung.bangDanhDau.*` — trang không khai lại; câu của ô tổng còn ở bảng khoá của component | [CheckMatrix.md](../Components/CheckMatrix.md) mục *Khoá i18n* |

Mã lỗi → chỗ hiện (câu sống ở `loi.<mã>`). Hai lời đọc đầu trang, `PUT …/permissions` và lời đọc của khu Người dùng mang `MAN_TU_HIEN_LOI`; lớp lỗi xuyên suốt giữ đường chung ([fe-api-client.md](../../quy-uoc/fe-api-client.md) §2.2).

| Mã | Endpoint | Hiện ở |
| --- | --- | --- |
| `CORE.ROLE.NOT_FOUND` (404) | đọc trang | Thân trang là `EmptyState` `record-not-found` cỡ md, nút liên kết "Về danh sách vai trò"; `PageHeader` giữ nút quay lại, tiêu đề là tiêu đề tab |
| `CORE.ROLE.NOT_FOUND` (404) | lưu quyền | `Alert` `danger`; thanh chân khoá; vai trò đã bị xoá nơi khác |
| `CORE.CONCURRENCY.CONFLICT` (409) | lưu quyền | `Alert` `danger` + nút "Tải lại" — luồng lưu ở trên |
| `CORE.PERMISSION.NOT_FOUND` (422, `messageParams.PermissionId`) | lưu quyền | `Alert` `danger`, **và** viền lỗi đúng ô của `PermissionId` (`invalid` của `CheckMatrix`) — một vai trò nên `PermissionId` chỉ đúng một ô |
| `CORE.PERMISSION.SYSTEM_ROLE_CANNOT_LOSE_GRANT` (422) | lưu quyền | `Alert` `danger` — không kỳ vọng vì ô đó khoá |
| `CORE.PERMISSION.ENTRIES_INCOMPLETE` · `CORE.PERMISSION.DUPLICATE_ENTRY` · `CORE.VALIDATION.FAILED` (`Entries`) | lưu quyền | `Alert` `danger` — lỗi dựng payload của FE, không phải lỗi người dùng |
| `CORE.RATE_LIMIT.EXCEEDED` (429) | lưu quyền | `Alert` `danger` câu mang số giây; thay đổi giữ, bấm lại được |
| `CORE.RATE_LIMIT.EXCEEDED` (429) · mã khác, mất kết nối | đọc trang | Khối lỗi tải trong phần Thông tin và phần Quyền (`errorTemplate` của `CheckMatrix`), nút "Thử lại"; `PageHeader` giữ |
| Mọi mã | đọc khu Người dùng | `errorTemplate` của lưới khu Người dùng, nút "Thử lại"; hai phần trên không bị ảnh hưởng |
| Mã của hộp "Sửa vai trò" | sửa | Bảng mã lỗi của mục *Danh sách vai trò* |
| `CORE.AUTH.FORBIDDEN` (403) | mọi endpoint | Đường chung ở [fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §8: hộp thông báo lỗi, làm mới tập quyền; nút, thanh chân, khu Người dùng đổi theo tập quyền mới; ô đã đổi giữ nguyên |

### Trạng thái

- **mặc định:** đầu trang đủ; ba phần có dữ liệu; thanh chân (khi có `core.role.grant`) hai nút khoá, không chữ trạng thái cho tới khi có ô đổi.
- **đang tải:** lần đầu — `PageHeader` hiện nút quay lại ngay, tiêu đề chờ; phần Thông tin dưới lớp phủ bận sau khoảng trễ LW14; bảng quyền theo `loading` của [CheckMatrix.md](../Components/CheckMatrix.md) (thân trống, tiêu đề cột giữ). 🛑 Không cho tick khi còn đang tải. Tải lại sau "Tải lại" (409): giữ ô cũ, mờ, khoá mọi ô. Khu Người dùng tải theo lưới của nó, không chặn hai phần trên.
- **rỗng:** cả trang không áp dụng — một vai trò luôn có tên. Bảng quyền rỗng (danh mục không có màn nào cấp được — không kỳ vọng): `emptyTemplate` của `CheckMatrix`, `EmptyState` `not-configured` không nút. Khu Người dùng rỗng: `EmptyState` `first-use` cỡ sm, không nút. Không có ca "lọc không ra".
- **lỗi:** theo bảng mã lỗi — không tìm thấy thay thân trang; tải hỏng là khối lỗi trong phần; lưu hỏng là `Alert` ở đầu trang, thay đổi giữ nguyên.
- **kiểm tra dữ liệu:** bảng quyền không có ô nhập chữ nên không có lỗi phía client; `PermissionId` lạ tô viền đúng ô. Hộp "Sửa vai trò": theo mục Danh sách.
- **403:** thiếu `core.role.read` — `permissionGuard` đưa tới trang Không có quyền ([02-trang-loi.md](./02-trang-loi.md)), trang không dựng. Có quyền đọc, thiếu `core.role.grant` — `Alert` `info`, bảng `readonly`, **không vẽ thanh chân**. Mất quyền ghi giữa phiên — `PUT` trả 403, đường chung; ô đã đổi giữ, thanh chân biến mất khi tập quyền mới về.
- **đang lưu:** "Lưu quyền" `loading`; ô không khoá; bấm hai lần chỉ gửi một lần.
- **ô tổng của bảng quyền** (🚧, 2026-11-27): ô nào cũng theo trạng thái ô tổng của [CheckMatrix.md](../Components/CheckMatrix.md). Trên trang này: lần đầu đang tải — chưa vẽ; có hàng nhưng thiếu `core.role.grant` — vẽ `readonly`, lý do `vaiTro.quyen.lyDoChiXem`; tải lại sau "Tải lại" (409) — `readonly` kèm `chung.bangDanhDau.dangTaiLai`; vai trò hệ thống — vẽ bình thường, ô `core.role.grant` đứng ngoài phạm vi. Ô tổng không nằm trong bảng *Áp lại sau 409*: chỉ ô riêng lẻ được áp lại, ô tổng tính lại từ ô. Bỏ cả hàng, cả cột *Xem*, hay "Chọn tất cả" rồi bỏ tất cả có thể gỡ nhiều quyền cùng lúc — hộp xác nhận gỡ quyền vẫn đếm đúng số ô chuyển từ có → không khi bấm "Lưu quyền"; chấm "đã đổi" hiện ở từng ô đổi.

### Responsive

| Ngưỡng | Hành vi |
| --- | --- |
| ≥ `$bp-lg` | Đầu trang một hàng; `Descriptions` chia cột theo bề rộng của chính nó; bảng quyền chiếm hết bề rộng phần, cuộn ngang khi cột "Khác" dài |
| `$bp-md` … `$bp-lg` | Nút "Sửa…" xuống hàng dưới tiêu đề khi hẹp (`PageHeader`); bảng như trên |
| < `$bp-md` | Thanh neo cuộn ngang; `Descriptions` một cột khi hẹp; bảng quyền cuộn ngang, cột "Màn hình" ghim; thanh chân: chữ trạng thái xuống dòng trên hai nút |
| < `$bp-xs` | Hai nút thanh chân giãn hết bề rộng; hộp thoại rộng bằng khung nhìn trừ hai lề. Không chế độ xem riêng cho khổ nhỏ |

**Ẩn đi đâu:** không thứ gì bị ẩn. Khu Người dùng không cột nào ẩn — hẹp thì lưới cuộn ngang ([DataGrid.md](../Components/DataGrid.md) mục *Responsive*).

### Icon

Theo [Icons.md](../Icons.md); trang không thêm tên mới.

| Chỗ | Icon |
| --- | --- |
| Nút quay lại · "Sửa…" | `nav-back` · `edit` |
| `Alert` theo tông · hộp xác nhận gỡ quyền (`warning`) | Do `Alert`, `Dialog` tự mang |
| Ô tick, ô khoá, lý do khoá | Do `CheckMatrix`, `Checkbox`, `Tooltip` tự mang; ô khoá không có icon khoá riêng |
| "Huỷ thay đổi", "Lưu quyền", "Tải lại", liên kết "Mở trong màn Người dùng" | Không icon |
| Thân trang khi không tìm thấy | Mặc định của biến thể `record-not-found` của `EmptyState` |

### Ảnh màn hình

Chưa có ảnh nào.

### Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 10 | Hai lời đọc đầu trang (`GET /roles/{id}`, `GET …/permissions`) cùng trả `version`; trang so hai giá trị để không ghép tên của lần đọc cũ với token mới. Card có nên cho `GET …/permissions` trả luôn `name`, `description` để trang đọc một lần? | `architect` |
| 11 | Thứ tự sáu cột chuẩn: spec lấy theo thứ tự đầu tiên xuất hiện của các `action` mang `isStandard` trong response. [permissions.md](../../contracts/permissions.md) §4 chưa nói `actions[]` của một màn được sắp theo thứ tự chuẩn. Card có chốt thứ tự đó, hay trả thêm danh sách thao tác chuẩn kèm khoá nhãn? Nhãn cột đã chốt là khoá chung `permission.action.<action>` theo [permissions.md](../../contracts/permissions.md) §1 (mã đã dùng khoá này — `bang-quyen-vai-tro.ts`, chuỗi ``dich(`permission.action.${action}`, action)``); còn lại câu hỏi thứ tự của `actions[]` | `architect` |
| 12 | Nhãn nhóm Core — mẫu đã duyệt ghi "Quản trị"; một nhóm cho mọi màn Core (người dùng, vai trò, nhật ký hoạt động) theo ADR-0159 quyết định 1 | Người dùng |
| 13 | ~~Duyệt các câu chờ duyệt của cả tệp~~ **Đã trả lời 2026-12-04 (người dùng): duyệt toàn bộ, tiền tố đã gỡ** | Đã trả lời |
| 14 | Thanh chân dính đáy mang "Lưu quyền" — mặc định theo đề xuất như màn ma trận cũ, người dùng chưa duyệt riêng ([DESIGN.md](../DESIGN.md) §10 câu 4) | Người dùng |
| 15 | ~~Ô "Chọn tất cả" bật cả cột "Khác" và quyền nhạy cảm bằng một cú bấm, không hỏi~~ **Đã trả lời 2026-11-27 (người dùng, qua phiên chính): giữ nguyên, không hỏi.** Ô tổng cả bảng, nhóm, hàng gồm cả cột "Khác"; không hộp xác nhận khi bật hàng loạt. Lưới an toàn: chưa lưu cho tới khi bấm "Lưu quyền", và nút "Huỷ thay đổi" ([CheckMatrix.md](../Components/CheckMatrix.md) *Cần chốt* 6 cùng đóng). Hộp xác nhận chỉ khi **gỡ** quyền lúc lưu, như cũ | Đã trả lời |

## Điểm mở rộng cho dự án hạ nguồn

Theo [ListScreen.md](../Templates/ListScreen.md) §5 và seam `CORE_SCREEN_EXT` khoá `roles` ([fe-architecture.md](../../quy-uoc/fe-architecture.md) §2.7): màn nhận thêm **cột dạng chữ** — tiêu đề là khoá i18n, ô là chuỗi đã định dạng, không sắp xếp được — nối **sau** "Ngày tạo" và **trước** cột hành động, vì cột hành động do `DataGrid` vẽ và luôn ghim cuối ([DataGrid.md](../Components/DataGrid.md) mục *Biến thể*); cột thêm không chứa liên kết hay `Tag`. Màn nối chúng thành `DataGridColumn` cùng một mẫu ô đọc `value(row)` ([DataGrid.md](../Components/DataGrid.md) mục *API*); hợp đồng `ScreenExtColumn` không đổi trường nào. `hideBelow`, `priority` vẫn nhận, lưới không làm gì — hẹp thì cuộn ngang. Chế độ xem đã lưu không lưu cột thêm này: màn không có Cài đặt bảng. Trường lọc, mục thêm vào menu hàng, nút vào Toolbar: **chưa có** điểm mở rộng, hoãn theo [ADR-0057](../../adr/0057-seam-fe-chi-mang-gia-tri-dung-duoc-o-composition-root.md). Không bớt cột nào.

## Ngoại lệ so với Fiori List Report

Ngoài ngoại lệ chung của khuôn ở [ListScreen.md](../Templates/ListScreen.md) §8. Lý do theo ADR-0141 quyết định 39.

| # | Chỗ | Fiori | Màn này | Lý do | Vì sao |
| --- | --- | --- | --- | --- | --- |
| 1 | Lý do khoá thao tác hiện trong menu | Mục `MenuItem` khoá (`enabled: false`) không kèm câu lý do | Mục khoá kèm câu lý do (`vaiTro.menu.lyDoHeThong`, `vaiTro.menu.lyDoDangDung`) | `nghiep-vu` | Chức năng đang có — cảnh báo **trước** khi bấm; giữ — ADR-0141 quyết định 42 |
| 2 | ~~Không trang chi tiết~~ — hàng đã bỏ 2026-11-18: vai trò có trang chi tiết (ADR-0159 quyết định 3, 11) | — | — | — | Giữ số hàng để các hàng sau không đổi số |
| 3 | Toolbar thiếu Nhập, Xuất, hành động hàng loạt | Bản xem trước: Nhập, Xuất, Xoá hàng loạt | Chỉ tìm, chế độ xem, Thêm | `nghiep-vu` | Chưa có endpoint hàng loạt hay xuất vai trò (ADR-0147, 0148 tạm hoãn; xuất vai trò vượt phạm vi) — ADR-0152 quyết định 6 |
| 4 | Không cột chọn | Bản xem trước: cột chọn đầu bảng | Không vẽ | `nghiep-vu` | Màn không có hành động hàng loạt thật — ADR-0152 quyết định 7 |

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-11 | Hộp thêm / đổi tên vai trò gửi bằng `(click)` trên nút "Lưu" → `<form id="hop-vai-tro-form">`, nút "Lưu" `type="submit"` gắn `form`, một đường gửi, Enter trong ô gửi | Người dùng chốt luật chung cho mọi hộp thoại có form — [Dialog.md](../Components/Dialog.md) mục *Hộp thoại có form* |
| 2026-11-11 | Bảng một dòng, cuộn ngang, cột ghim, phân trang số; thao tác dòng `reveal="always"` nút ⋯; hộp thoại nút chính cuối, nút ✕; xoá nút đỏ; "Vai trò hệ thống" `Tag` viên thuốc; "Đã sửa"; hàng giữ chỗ; icon Tabler → Responsive Table, dòng con, tải thêm; nút tràn `overflow` luôn hiện; hộp thoại không ✕, nhấn mạnh trước Huỷ sau; xoá nút nhấn mạnh; `ObjectStatus` tông none; "\*"; lớp phủ bận; SAP-icons | Fiori Horizon, người dùng duyệt Q1, Q3 (lô 0b) |
| 2026-11-11 | Mục *Độ lệch so với mẫu List Report của NXT* → *Ngoại lệ so với Fiori List Report* | Thứ bậc Fiori → NXT |
| 2026-11-11 | `pageSize` của chế độ xem đổi nghĩa thành ngưỡng → **bị bỏ qua**, ngưỡng cố định 20; nút "Thêm" → **"Tải thêm"**; tải lại sau ghi → **về lô đầu**; sắp xếp → menu cột | Người dùng trả lời sau cùng về `pageSize` (ADR-0141 quyết định 40); còn lại phiên chính chốt theo uỷ quyền 11/11 |
| 2026-11-12 | "Tham số URL và dây: `page`, `pageSize`, …" → URL **không** mang `page`, `pageSize`, dây vẫn mang; phần bảng của hàng *Responsive Table* thành có ở mã | [fe-architecture.md](../../quy-uoc/fe-architecture.md) §2.8 luật 2; mã lô 2 đọc 2026-11-12. Phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-12 | Bảng *có thật hôm nay* sau lô 3b: Enter gửi form hộp thêm/đổi tên "Chưa" → có (`form="hop-vai-tro-form"`); bỏ `rowActionsReveal`, `wrap`, `maxWidth`; icon "Xoá" `trash` → `delete`; hộp thoại không nút ✕, nút chân đảo thứ tự; lỗi tầng `core/` → hộp thông báo thay toast | Mã lô 3b đã về; phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-16 | Liên kết "Ma trận phân quyền": chờ chốt (ADR-0152 *Câu hỏi mở* 2, lựa chọn của `design-expert` là menu "…") → đặt trong menu "…" của `Toolbar` qua `config.links`, `hidden` khi thiếu `core.permission.read`; nút "…" hiện ở mọi bề rộng khi có mục, không mục thì không vẽ. Ô tìm: một khoá cho nhãn và placeholder giữ nguyên, `Toolbar` nhận thêm `search.labelKey` tuỳ chọn | Người dùng chốt phương án (a) 2026-11-16; API ở [Toolbar.md](../Components/Toolbar.md), [Menu.md](../Components/Menu.md) |
| 2026-11-16 | Danh sách: `core-table` Responsive, "Tải thêm [ n / N ]" ngưỡng 20, `pageSize` của chế độ xem bị bỏ qua, URL không mang `page`, `pageSize`, liên kết "Ma trận phân quyền" là nút ở nhóm hành động → `DataGrid` một dòng mỗi hàng, `Pagination` số trang (20, 50, 100), URL và chế độ xem mang `page`, `pageSize`; `Toolbar` khai Tìm, Chế độ xem, Thêm; không Xuất, Nhập, hành động hàng loạt, cột chọn; liên kết ma trận vào menu "…" của Toolbar (chờ duyệt) | Người dùng chốt "sửa toàn bộ code sang component mới" 2026-11-16 — [ADR-0152](../../adr/0152-mo-luot-chuyen-man-ba-danh-sach-sang-datagrid-phan-trang-so-toolbar-chi-hanh-dong-co-be-go-data-table-roi-table-cuoi-luot.md) |
| 2026-11-16 | Mã danh sách chuyển sang `DataGrid`, `Toolbar`, `Pagination` (bảng *Có thật hôm nay* cập nhật). Bỏ câu đếm "{{n}} vai trò" ở hàng chế độ xem (*Cần chốt* 6 đã trả lời). Sau thao tác ghi: tạo về trang 1, đổi tên và xoá giữ trang đang xem | Người dùng chốt bỏ câu đếm 2026-11-16; hai khoản còn lại theo luật 9 của `ListStateStore` ([fe-architecture.md](../../quy-uoc/fe-architecture.md) §2.8) — lượt chuyển màn 2 của [ADR-0152](../../adr/0152-mo-luot-chuyen-man-ba-danh-sach-sang-datagrid-phan-trang-so-toolbar-chi-hanh-dong-co-be-go-data-table-roi-table-cuoi-luot.md) |
| 2026-11-17 | Nút chính "Thêm vai trò…" → "Thêm mới" (không `…`); bỏ chip chỉ đọc "Đơn vị: …" khỏi thanh công cụ; màn không còn `chipsTemplate` | Người dùng chốt 2026-11-17 sau khi tự kiểm màn Người dùng: một nhãn cho nút chính ở mọi màn danh sách (bảng dịch hàng 42, ngoại lệ có tên); tên đơn vị đã ở thanh trên cùng |
| 2026-11-18 | Vai trò không có trang chi tiết; quyền cấp ở màn ma trận chung; menu "…" của Toolbar có liên kết "Ma trận phân quyền"; menu hàng "Đổi tên" một ô; một khoá `core.role.write` → mục *Chi tiết vai trò* (tên, mô tả, bảng quyền `CheckMatrix`, người dùng thuộc vai trò); tên vai trò là liên kết sang chi tiết; "Thêm mới" tạo xong mở chi tiết; liên kết ma trận bỏ; "Đổi tên" thành "Sửa…" hai ô (tên, mô tả); khoá `core.role.create`, `core.role.update`, `core.role.delete`, `core.role.grant` | Người dùng chốt 2026-11-18 — [ADR-0159](../../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 1–3, 10, 11, 16; "Sửa…" hai ô là lựa chọn của `design-expert` để không có hộp chỉ gửi tên (*Cần chốt* 9) |
| 2026-11-18 (lượt dọn sau thi công) | Nhãn sáu cột chuẩn ghi `vaiTro.quyen.thaoTac.<action>` → khoá chung `permission.action.<action>`; mục *Chi tiết vai trò* `📐` → `🚧` có bảng *Có thật hôm nay*; hai hàng danh sách (nút chính, menu hàng) khớp mã sau ADR-0159 | Card [permissions.md](../../contracts/permissions.md) §1 quy định khoá chung (bậc nguồn 1) và mã đã dùng nó; mã chi tiết vai trò đã về (đọc mã 2026-11-18) |
| 2026-11-18 | Lỗi thường, 429 ở danh sách: hộp thông báo lỗi của interceptor → toast đỏ, vàng; lỗi nặng giữ hộp | Người dùng chốt 2026-11-18 (quyết định 3) — [`fe-api-client.md`](../../quy-uoc/fe-api-client.md) §2.2, đoạn *Kênh hiện lỗi* |
| 2026-11-23 | Hộp "Thêm vai trò" / "Sửa vai trò" hai trường → ba trường, thêm nhóm "Màu" chọn tông `cat-<n>` lưu trên vai trò: hộp tạo để trống thì máy chủ cấp, hộp sửa chọn sẵn tông đang lưu | Người dùng chốt 2026-11-23 tông của vai trò lưu trên bản ghi, đổi ở form ([DESIGN.md](../DESIGN.md) §2, đoạn *Chọn `n`*); nhãn vai trò tô màu ở màn Người dùng ([10-nguoi-dung.md](./10-nguoi-dung.md)) |
| 2026-11-23 (sau) | Nhóm "Màu" của hộp vai trò, đã chốt → **tạm dừng**, chưa bỏ: đánh dấu 📐, không dựng; hộp giữ hai trường | Người dùng tạm dừng hướng tông lưu trên bản ghi cùng ngày (qua phiên chính); [DESIGN.md](../DESIGN.md) §2, đoạn *Chọn `n`* |
| 2026-11-27 | Bảng quyền bật từng ô → thêm ô tổng đủ ba kiểu của `CheckMatrix` ("Chọn tất cả" cả bảng, ô đầu cột, ô đầu hàng và nhóm), hỗn hợp, bỏ qua ô khoá, theo luật *Xem*; màn không truyền thêm gì; *Cần chốt* 15 mở | Người dùng chốt 2026-11-27 (qua phiên chính); hình và luật ở [CheckMatrix.md](../Components/CheckMatrix.md) mục *Ô tổng*. Mã đã về cùng ngày (đọc mã 2026-11-27) — test chưa chạy, chưa đối chiếu trọn |
| 2026-11-27 (sau) | *Cần chốt* 15 mở → **đóng**: "Chọn tất cả" giữ nguyên, gồm cả cột "Khác", không hộp xác nhận khi bật hàng loạt; hộp xác nhận chỉ khi gỡ quyền lúc lưu như cũ | Người dùng chốt 2026-11-27 (qua phiên chính): lưới an toàn là chưa lưu cho tới khi bấm "Lưu quyền" và nút "Huỷ thay đổi" |
| 2026-11-27 (sau) | Dòng ví dụ ở bảng *Câu chữ*: hàng tài nguyên `trung-tam.reports` mang nhãn "Trang chủ doanh thu" (đổi từ "Báo cáo nhanh") → **không còn hàng đó**: người dùng đổi Q-53, quyền `trung-tam.reports` gỡ hẳn | Người dùng 2026-11-27 (qua phiên chính) |
