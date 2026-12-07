---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Quản trị người dùng — màn hình

🚧 **ĐÃ CHỐT — ĐANG THI CÔNG.** Spec viết đè ngày 2026-11-10, pha 6 của đợt NXT ([ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) *Việc thi công*): danh sách theo khuôn **List Report**, chi tiết theo khuôn **Object Page** của NXT ([ListScreen.md](../Templates/ListScreen.md)). Hai màn đã dựng ở `src/FE` theo khuôn đứng trước, nên phần lớn file này là **đích đến**: bảng "Có thật hôm nay → sẽ thành" ngay dưới nói mục nào code đã theo, mục nào chưa, mục nào chưa ai so. `verified: chua-doi-chieu` giữ nguyên — chưa ai mở source ra so trọn file.

**Viết lại theo Fiori Horizon 1.154 ngày 2026-11-11 (lô 0b, ADR-0139/0140/0141; người dùng duyệt Q1–Q4).** Fiori quyết **hình thức**; **nghiệp vụ giữ nguyên** — mọi chức năng, điều kiện quyền, luật nghiệp vụ, câu thông báo nghiệp vụ và hợp đồng API của hai màn ([ADR-0141](../../adr/0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md) quyết định 42). Bảng đối chiếu từng chức năng ở mục *Theo Fiori — đổi hình thức, giữ nghiệp vụ* ngay dưới bảng hiện trạng. **Luật đọc cho cả tệp:** chỗ nào ghi **toast cho lỗi hay cảnh báo** — toast của interceptor, `Toast` `danger`, `Toast` `warning` — đọc là **hộp thông báo** của [Dialog.md](../Components/Dialog.md) (`DialogService.notify`, Fiori `MessageBox.error` / `MessageBox.warning`) theo Q3, giữ nguyên câu, mã theo dõi (`traceId`, vào phần chi tiết của hộp), điều kiện hiện và hành động kèm theo; `Toast` `success` giữ là toast ([Toast.md](../Components/Toast.md)).

Quản trị đơn vị tìm, lọc, mở người dùng của đơn vị hiện hành; tạo tài khoản ([N1](../../luong/N1-tao-nguoi-dung-moi.md)); xuất danh sách theo bộ lọc và cột đang xem, hoặc đúng các dòng đã chọn ([N3](../../luong/N3-xuat-du-lieu.md)); khoá, mở khoá, xoá nhiều người dùng một lượt trên các dòng đã chọn; xoá một người dùng. Từ màn chi tiết: sửa hồ sơ cùng vai trò ([P2](../../luong/P2-gan-vai-tro-cho-nguoi-dung.md)), khoá/mở khoá, buộc đăng xuất ([D5](../../luong/D5-khoa-va-mo-khoa-tai-khoan.md)), đặt lại mật khẩu tạm ([D4](../../luong/D4-quan-tri-dat-lai-mat-khau.md)), xoá. Danh sách → liên kết ở ô tên đăng nhập → chi tiết → nút quay lại về đúng danh sách cũ (trạng thái giữ trên URL). Nghiệp vụ: [users.md](../../contracts/users.md) (trường, mã lỗi, sáu luật bảo vệ tài khoản quản trị ở §2) — không chép lại. Bố cục danh sách theo [ListScreen.md](../Templates/ListScreen.md) §2.

**Lượt 2026-11-17 — [ADR-0154](../../adr/0154-ngung-hoat-dong-la-khoa-do-quan-tri-xoa-nguoi-dung-la-xoa-mem-giu-ten-dang-nhap-mo-hang-loat-man-nguoi-dung.md) quyết định 8–10 (người dùng chốt cùng ngày).** *Ngừng hoạt động* là *Khoá* đang có: nhãn "Khoá", "Mở khoá" và cách hiển thị trạng thái **giữ nguyên**, không trạng thái mới. Thêm: cột chọn, ba hành động hàng loạt Khoá · Mở khoá · Xoá (tối đa 100 dòng đã chọn), *Xuất N* theo các dòng đã chọn, mục "Xoá" (xoá mềm, xoá thẳng sau xác nhận, không đòi khoá trước) ở menu từng dòng và menu đầu trang chi tiết. BE (`DELETE`, `bulk-*`, `ids` của xuất) và FE đã có mã (đọc mã 2026-11-17) — hàng *Hàng loạt…*, *Xoá một người dùng*, *Xuất theo id* ở bảng "Có thật hôm nay" bên dưới khai neo và phần còn nợ, mục *Hành động hàng loạt, Xoá và Xuất theo dòng đã chọn* khai chi tiết. Người dùng đã duyệt hết câu chữ mới và bảy điểm H1–H7 cùng ngày, "sửa sau khi xem trên màn" (mục *Cần chốt*); Khoá hàng loạt lệch ADR-0154 quyết định 8 — mức `warning`, không `danger` (người dùng chốt 2026-11-17, mục *Lịch sử quyết định*).

**Lượt 2026-11-18 — [ADR-0159](../../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 3, 12, 14 và [ADR-0160](../../adr/0160-dang-xuat-xoay-security-stamp-huy-moi-phien-quan-tri-buoc-dang-xuat-mot-nguoi-khong-them-bang-phien.md) quyết định 3 (người dùng chốt cùng ngày).** Hộp *Thêm người dùng* và hộp *Sửa người dùng* đều mang ô "Vai trò" chọn nhiều, **bắt buộc ít nhất một**; người thiếu quyền gán vai trò thấy ô đó **chỉ đọc**; tài khoản mang cờ quản trị đơn vị hiện "Toàn quyền — quản trị đơn vị" thay cho ô. **Bỏ** hộp *Gán vai trò* — mục menu dòng, nút ở phần Vai trò của trang chi tiết, endpoint riêng. Thêm thao tác **Buộc đăng xuất** một người ở menu dòng và menu đầu trang chi tiết, chung quyền và luật với Khoá. Khoá đổi theo bảng quyết định 3 của ADR-0159: `core.user.write` tách thành `core.user.create`, `core.user.update`; `core.user.role.assign` thành `core.user.assign-role`. Hai khoản đã có mã (đọc mã 2026-11-18, hai hàng *Buộc đăng xuất: hộp xác nhận* và *Hộp tạo: `Alert` đơn vị chưa có vai trò* của bảng "Có thật hôm nay" bên dưới): hộp xác nhận Buộc đăng xuất và `Alert` đơn vị chưa có vai trò ở hộp tạo; các hàng còn lại của bảng vẫn tả mã trước lượt này, và các mục khác viết lại ở lượt này chưa ai đối chiếu với mã nên vẫn là đích đến.

**Lượt 2026-11-23 — nhãn vai trò theo dải phân loại** (người dùng chốt *tô màu như bản xem trước*; luật dùng ở [DESIGN.md](../DESIGN.md) §2). Nguồn: bản xem trước bộ màu Navy + Đồng đã duyệt 2026-11-19, khối *Màn Người dùng — xem tổng thể* — cột Vai trò là một `core-tag` `cat-<n>` không icon mỗi người; cột Trạng thái giữ `success` / `warning`; avatar thanh trên theo tông băm tên (đã có, [AppShell.md](../Components/AppShell.md)). Đổi: cột Vai trò của danh sách và, vì một giá trị một tông ở mọi màn, phần Vai trò của trang chi tiết. Người dùng chốt cùng ngày: dòng từ hai vai trò hiện nhãn đầu kèm "+n", rê chuột hiện đủ; nhãn dài xuống dòng; trạng thái giữ tông trạng thái. **Tông của nhãn vai trò:** hướng *tông lưu trên vai trò, máy chủ cấp, đổi ở hộp vai trò* người dùng chọn cùng ngày rồi **tạm dừng**, chưa bỏ; trong lúc tạm dừng nhãn vai trò mang tông `none` (người dùng chốt 2026-11-23 — [DESIGN.md](../DESIGN.md) §2, đoạn *Chọn `n`*; *Cần chốt* của danh sách, mục *Bộ màu*). Câu chữ còn chờ của lượt: người dùng duyệt 2026-12-04. Tệp spec Core này và mã màn Người dùng thành thêm chỗ nhánh lệch `main`, chưa có tên ở mục *Tiêu cực* của [ADR-0165](../../adr/0165-nhanh-du-an-dat-navy-dong-nen-vua-lam-mac-dinh-bang-token-core-them-token-nhan-va-phan-loai-cho-tag-badge-avatar-the-so-lieu-khong-gop-ve-main.md).

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md))
> **Quyền:** `core.user.read` để vào cả hai màn ([fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §1, §2.2). Từng thao tác cần khoá riêng — "Thêm mới" cần `core.user.create` **và** `core.user.assign-role` ([users.md](../../contracts/users.md) §5), "Sửa" cần `core.user.update`, ô "Vai trò" sửa được cần thêm `core.user.assign-role`; Khoá, Mở khoá, Buộc đăng xuất cần `core.user.lock`; Xoá cần `core.user.delete` —, phần chọn vai trò cần thêm `core.role.read`, nút Xuất cần `core.user.export` — bảng "Phân quyền theo nút" cuối file. Chế độ xem đã lưu chỉ cần đăng nhập ([list-views.md](../../contracts/list-views.md) §1, §2).

**Dấu trong file này.** **MỚI** — thành phần chưa có ở màn hiện tại; `frontend-expert` dựng theo dấu này. **ĐỔI** — màn hiện tại có thành phần cùng vai nhưng khác component hay khác API; đổi theo spec của component mới. Không dấu — giữ nguyên.

**Dấu MỚI, ĐỔI ở hai sơ đồ bố cục** ghi việc phải làm lúc viết spec. Hàng nào của bảng dưới đã `Không còn nợ` thì dấu tương ứng không còn nghĩa là việc chờ dựng; chưa gỡ dấu trong sơ đồ vì chưa ai đối chiếu trọn từng dòng sơ đồ với mã.

## Có thật hôm nay → sẽ thành

Đối chiếu lại 2026-11-12 sau lô 3a (chỉ bằng đọc mã, không chạy ứng dụng) với các tệp dưới `src/FE/src/app/platform/quan-tri/nguoi-dung/`; hàng không ghi ngày khác là đọc 2026-11-10 và chưa đọc lại. Neo bằng chuỗi tìm được trong tệp, không bằng số dòng. Hai trang danh sách và chi tiết đã dựng lại theo khuôn mới (hàng đã `Không còn nợ` là hiện trạng đã đối chiếu); mục nào chưa có tên trong bảng thì chưa ai đối chiếu. Hàng của **danh sách** đọc lại 2026-11-16 sau lượt chuyển màn của [ADR-0152](../../adr/0152-mo-luot-chuyen-man-ba-danh-sach-sang-datagrid-phan-trang-so-toolbar-chi-hanh-dong-co-be-go-data-table-roi-table-cuoi-luot.md): *Có thật hôm nay* là `core-data-grid` — đọc mã, chạy test đơn vị của thư mục màn và lưới giao diện `e2e/man/10-nguoi-dung.spec.ts` trên API giả; chưa đối chiếu trọn từng dòng của mục *Danh sách người dùng*.

| Khoản | Có thật hôm nay | Sẽ thành |
| --- | --- | --- |
| Focus lúc mở màn danh sách (viết 2026-11-17) | Có (đọc mã 2026-11-17) — `pages/danh-sach/danh-sach-nguoi-dung.page.ts`, chuỗi `this.focusVao(this.list.isDefaultQuery() ? O_TIM_LUOI : VUNG_CUON_LUOI);` — truy vấn mặc định thì ô tìm, mang điều kiện thì vùng cuộn | Giữ; cơ chế dùng chung đã có: `src/FE/src/app/shared/components/list-view/list-view-focus.ts`, chuỗi `export function focusKhiMoDanhSach(` (đọc mã 2026-11-17) — màn nối vào đó ([ListScreen.md](../Templates/ListScreen.md) §4) |
| Tuyến và guard | Có — `nguoi-dung.routes.ts`: hai tuyến, cả hai chuỗi `permissionGuard('core.user.read')`; `title` là `nguoiDung.tieuDe` và `nguoiDung.chiTiet`. Tiền tố `/quan-tri/nguoi-dung` do tuyến cha gắn, **chưa so** | — |
| Danh sách: bảng | Có (đọc mã 2026-11-16) — `pages/danh-sach/danh-sach-nguoi-dung.page.html`: chuỗi `<core-data-grid`, `[state]="list.gridState()"`, `[emptyTemplate]="tplRong"`, `[errorTemplate]="tplLoi"`, `[rowActionsTemplate]="hanhDongDong.mauHanhDong()"`; cột Core ở `danh-sach-nguoi-dung.page.ts`, chuỗi `const COT_CORE: readonly CotCore<KhoaCotCore>[] = [` — sáu khoá `userName` (`identifier: true`), `fullName` (`grow: true`), `email`, `vaiTro`, `trangThai`, `createdAt`; không còn chuỗi `<core-table` dưới `pages/danh-sach/` | Không còn nợ về khung. Bề rộng từng cột đặt theo nội dung (*Cần chốt* 5) — người dùng xem lại trên màn thật |
| Danh sách: chữ trong ô, cột phụ khi hẹp | Có (đọc mã 2026-11-16) — ô một dòng cắt `…` do lưới vẽ: `src/FE/src/app/shared/components/data-grid/data-grid.component.scss`, chuỗi `text-overflow: ellipsis;`; một Tooltip ủy quyền cho cả thân: `data-grid.component.html` cùng thư mục, chuỗi `coreTooltipDelegate="td.o, th.o"`; màn không còn chuỗi `popinBelow`; ca e2e `e2e/man/10-nguoi-dung.spec.ts`, chuỗi `ô một dòng, cắt "…"` | Không còn nợ |
| Danh sách: dải công cụ và lọc | Có (đọc mã 2026-11-16) — `.page.html`: chuỗi `[toolbarConfig]="cauHinhToolbar()"`, `[filterTemplate]="tplLoc"`, `[viewsTemplate]="tplXem"`; mẫu `<ng-template #tplLoc>` chứa `<core-filter`, mẫu `<ng-template #tplChip>` chỉ chứa `<core-filter-chips` (chip chỉ đọc của đơn vị đã bỏ 2026-11-17: không còn chuỗi `core-chip-khoa` ở `.page.html`); ô tìm: `.page.ts`, chuỗi `search: { placeholderKey: 'nguoiDung.timKiem.nhan' },`; panel lọc giữ `<core-combobox` `searchMode="server"` (trong `@if (loc.coQuyenXemVaiTro())`) cùng `<select` mang `coreInput`; `state/loc-nguoi-dung.store.ts`: `chips` chỉ gồm điều kiện gỡ được — không còn chuỗi `removable: false` | Không còn nợ về chỗ đặt. Chưa so từng câu chữ và thứ tự chip với bảng *Câu chữ* |
| Danh sách: chế độ xem, Cài đặt bảng, Xuất | Có (đọc mã 2026-11-16, khối `export`, `bulk` đọc lại 2026-11-17) — `.page.ts`: chuỗi `views: true,`, `columns: true,`, chuỗi `bySelection: true,` trong khối `export` (id `HANH_DONG_XUAT`, `hidden: !this.coXuat()`), chuỗi `bulk: mucHangLoat({ khoa: this.coKhoa(), xoa: this.coXoa() }),`, `primary: { id: HANH_DONG_THEM, labelKey: 'nguoiDung.hanhDong.them', hidden: !this.coGhi() },` (nhãn "Thêm mới", không `…` — người dùng chốt 2026-11-17; `export` chỉ icon, `display` mặc định) — không `import`; đang xuất: chuỗi `protected readonly toolbarBan = computed(`; cột theo chế độ xem: chuỗi `columnLayoutSource(this.boCucCot, this.cotCaiDat)`; chuỗi `const KHOA_DANH_SACH = 'core.users'`, chuỗi `luuTepXuat`; `.page.html`: chuỗi `<ng-template #tplXem><core-view-manager [views]="xem" /></ng-template>` — không truyền `count`, `itemLabel`; `services/nguoi-dung.service.ts`: đường `/export` | Không còn nợ về khai báo. Chưa so từng khoản của hai bảng *Chế độ xem đã lưu* và *Xuất theo cột* — việc của lượt đối chiếu trọn |
| Danh sách: lấp chiều cao | Có (đọc mã 2026-11-16) — `.page.ts`: chuỗi `hostDirectives: [CoreFill],`; `.page.html`: `<core-data-grid` không mang `coreFill`; host của `core-data-grid` tự ăn phần còn lại và mang sàn — `shared/components/data-grid/data-grid.component.scss`, chuỗi `min-block-size: tp.$min-height;`; `.page.scss` không còn khối `core-data-grid` | — |
| Hành động dòng | Có (đọc mã 2026-11-16) — `pages/danh-sach/hanh-dong-dong-nguoi-dung.component.html`: chuỗi `<ng-template #mau let-nd>`, nút `coreIconButton` icon `name="edit"`, chuỗi `coreMenuTriggerFor`, chuỗi `<core-menu-list`; như nhau ở mọi bề rộng — không còn chuỗi `let-compact`; `.page.html`: chuỗi `[rowActionsTemplate]="hanhDongDong.mauHanhDong()"` | Không còn nợ; *đường thứ hai* ở trang chi tiết giữ (mục Hành động dòng). Mục "Xoá" ở menu dòng — hàng *Xoá một người dùng* bên dưới |
| Hành động dòng: focus khi dòng rời danh sách | Có (đọc mã 2026-11-16) — `hanh-dong-dong-nguoi-dung.component.ts`: chuỗi `readonly daGhi = output<string`; `danh-sach-nguoi-dung.page.html`: chuỗi `(daGhi)="sauKhiGhi($event)"`; `danh-sach-nguoi-dung.page.ts`: hàm `sauKhiGhi` nhớ dòng rồi tải lại giữ trang (chuỗi `this.list.reload({ keepPage: true });`), một `effect` đưa focus về vùng cuộn của lưới (chuỗi `const VUNG_CUON_LUOI = 'core-data-grid [role="region"]';`) khi dòng không còn trong danh sách và focus đang ở `<body>`; ba ca `danh-sach-nguoi-dung.hanh-dong-dong.spec.ts`, chuỗi `focus khi dòng rời danh sách` | Không còn nợ so với dòng *Đóng hộp thì focus về nút đã mở nó…* của bảng *Quyết định cho hành động dòng*. Ba ca là test đơn vị — chưa đo trên bản chạy |
| Chi tiết: khung trang | Có (đọc mã 2026-11-12) — `pages/chi-tiet/chi-tiet-nguoi-dung.page.html`: `<core-page-header` có `[breadcrumb]` và `[loading]="quaNguongTai()"`; liên kết `corePageBack` có `routerLink=".."` và `queryParamsHandling="preserve"`; `<span corePageMeta>` mang `<core-tag tone="warning" inverted>` / `<core-tag tone="success" inverted>`; `<div corePageActions>` chứa nút "Sửa" `variant="primary"` (`*coreHasPermission="'core.user.write'"`) và nút ⋯ (hàng dưới); `<core-alert tone="warning">` cho `mustChangePassword`; `<core-object-page navigation="anchors">` | Giữ |
| Chi tiết: menu ⋯ ở đầu trang | Có — cùng `.page.html`: `<button coreIconButton` kèm `variant="ghost"` mở `[coreMenuTriggerFor]="menuHanhDong"` → `<core-menu-list`, đứng **trước** nút `coreButton` `variant="primary"` "Sửa" trong cùng `<div corePageActions>`; mục dựng ở `.page.ts`, hàm `mucMenu`: `dat-lai`, `khoa`, `mo-khoa`, `xoa` (đọc mã 2026-11-17) | Không còn nợ; mục "Xoá" cuối menu — hàng *Xoá một người dùng* bên dưới. Đã chốt `ghost`, đứng trước "Sửa" (2026-11-10, phiên chính theo lời duyệt chung — UI theo NXT, nghiệp vụ giữ nguyên): mẫu *Vị trí hành động* của bản chụp NXT (`apps/docs/src/generated/pages/patterns/action-placement.ts`, hàng "Page header, trang chi tiết": "Menu ⋯ (Nhân bản, Xuất, Xoá) · Sửa", "⋯ là ghost"); mã đã theo (đọc mã 2026-11-10). Chưa đo trên bản chạy |
| Chi tiết: tải chậm — lớp phủ bận | Có (đọc mã 2026-11-12) — `chi-tiet-nguoi-dung.page.ts`, chuỗi `protected readonly quaNguongTai = coreDeferredLoading(this.dangTaiLanDau);` làm tín hiệu `[loading]` của `core-page-header`; thân trang phủ `<core-busy-indicator [busy]="dangTaiLanDau()" />` (`chi-tiet-nguoi-dung.page.html`, chuỗi `<core-busy-indicator`). Không còn khung giữ chỗ trong hai phần — luật *đang tải* của Fiori (3 chấm, trễ 1 giây) thay luật khung giữ chỗ của 2026-11-11 | Giữ — [BusyIndicator.md](../Components/BusyIndicator.md); tải lại sau thao tác: `Cần chốt` cuối mục chi tiết |
| Chi tiết → Danh sách: giữ bộ lọc | Có (đọc mã 2026-11-12) — cả ba chỗ trong vòng đi và về mang truy vấn: liên kết ở ô tên đăng nhập của danh sách, `danh-sach-nguoi-dung.page.html`, chuỗi `class="danh-sach-nguoi-dung__lien-ket"` kèm `queryParamsHandling="preserve"`; nút quay lại `corePageBack`, `chi-tiet-nguoi-dung.page.html`, chuỗi `queryParamsHandling="preserve"`; mục "Người dùng" của đường dẫn, `chi-tiet-nguoi-dung.page.ts`, chuỗi `queryParamsHandling: 'preserve',` — nay có tác dụng vì `CoreBreadcrumbItem` đã có trường đó ([PageHeader.md](../Components/PageHeader.md)) | Giữ |
| Hộp tạo, sửa, gán, đặt lại; banner lỗi hộp | Có — `components/hop-tao-nguoi-dung/hop-tao-nguoi-dung.component.html`: chuỗi `<core-form-field`, chuỗi `<core-alert tone="danger">`; `components/banner-loi-hop/banner-loi-hop.component.html`: chuỗi `<core-alert tone="warning"` kèm nút thử lại; chuỗi `nguoiDung.hanhDong.taiLai` ở `banner-loi-hop.component.html` (nút "Tải lại", khoá có ở `vi.json`); ô vai trò dùng `Combobox` — chuỗi `<core-combobox` ở `hop-gan-vai-tro.component.html` và `hop-tao-nguoi-dung.component.html` | Không còn nợ về **khoá nút banner** và **có mặt** của `Combobox`. Chưa đối chiếu từng hộp (thứ tự focus, câu chữ, ca lỗi). ADR-0159: gỡ hộp gán; hộp sửa thành `md` mang ô "Vai trò"; ô "Vai trò" của hộp tạo bắt buộc |
| Form tạo người dùng: khung | Có (đọc mã 2026-11-12) — `components/hop-tao-nguoi-dung/hop-tao-nguoi-dung.component.html`: chuỗi `<core-dialog` kèm `size="md"`, `[dirty]="form().dirty"`, `[loadingBlocksClose]="dangLuu()"`, `(dismissAttempted)="dismissAttempted.emit()"`; nút Huỷ đứng **trước**, nút chính `type="submit"` kèm `form="hop-tao-nguoi-dung-form"` đứng sau (chân hộp [Huỷ][nút chính], [Dialog.md](../Components/Dialog.md); đọc mã 2026-11-17, chú thích `Huỷ TRƯỚC, nút chính SAU` ở cùng tệp); hộp hỏi rời `<core-dialog-confirm` khai trong cùng template. Không còn chuỗi `<core-drawer`. Chân hộp: chuỗi `coreDialogFooter` | Giữ |
| Hộp thoại có form: Enter gửi | Có (đọc mã 2026-11-12): hộp sửa, đặt lại mật khẩu, gán vai trò, tạo đều mang `<form>` có `id` và nút chính `type="submit"` gắn `form` — `components/hop-sua-nguoi-dung/hop-sua-nguoi-dung.component.html`, chuỗi `form="hop-sua-nguoi-dung-form"`; `components/hop-dat-lai-mat-khau/hop-dat-lai-mat-khau.component.html`, chuỗi `form="hop-dat-lai-mat-khau-form"`; `components/hop-gan-vai-tro/hop-gan-vai-tro.component.html`, chuỗi `form="hop-gan-vai-tro-form"`; không còn chuỗi `(click)="submitted.emit()"` ở hai hộp đầu | Giữ ([Dialog.md](../Components/Dialog.md) mục *Hộp thoại có form*); ca `enterTrongO` của hộp tạo: `test-engineer` |
| Hộp xác nhận (khoá, gỡ vai trò, rời hộp) | Có — chuỗi `core-dialog-confirm` ở `chi-tiet-nguoi-dung.page.html` và `hanh-dong-dong-nguoi-dung.component.html` | Giữ |
| BE: tìm, lọc, sắp xếp, phân trang, value help vai trò | Có — [users.md](../../contracts/users.md) §3, [roles.md](../../contracts/roles.md) §1 | — |
| BE: chế độ xem đã lưu | Có — `src/BE/Core/CoreAndSkill.Core.Web/Controllers/ListViewsController.cs`, chuỗi `[Route(CoreRoutes.ListViews)]`; card [list-views.md](../../contracts/list-views.md) | Adapter FE gọi hai endpoint, khoá danh sách `core.users` — `frontend-expert`, [ADR-0134](../../adr/0134-che-do-xem-va-tuy-bien-cot-luu-o-may-chu-mot-tai-lieu-json-mo-moi-nguoi-dung-moi-danh-sach-ghi-de-ca-tai-lieu.md) *Việc thi công* 4 |
| BE: xuất theo cột | Có — `src/BE/Core/CoreAndSkill.Core.Web/Controllers/UsersController.cs`, chuỗi `[HttpGet("export")]`, chuỗi `[RequirePermission(CorePermissions.UserExport)]`; card [users.md](../../contracts/users.md) §12, [exports.md](../../contracts/exports.md) §1 | Phương thức xuất ở `nguoi-dung.service.ts` dùng tiện ích tải tệp `src/FE/src/app/core/http/tai-tep.ts`, chuỗi `export function luuTepXuat(` |
| Khoá i18n | Cột *vi.json* của các bảng Câu chữ dưới đây — kiểm bằng script, đối chiếu 2026-11-10: **Có** là khoá đã nằm ở `src/FE/public/i18n/vi.json`, **Thêm** là khoá `frontend-expert` thêm cùng lượt dựng. Chỉ kiểm **sự tồn tại của khoá**, chưa so từng câu | — |
| Danh sách: phân trang số, `page` và `pageSize` trên URL (ADR-0152 quyết định 4) | Có (đọc mã 2026-11-16) — `pages/danh-sach/danh-sach-nguoi-dung.page.html`: chuỗi `(pageStateChange)="list.setPaging($event)"`, chuỗi `[page]="list.page()"`, chuỗi `[pageSize]="list.pageSize()"`; `src/FE/src/app/core/list/list-state.store.ts`, chuỗi `setPaging(change: ListPagingChange): void {`; chế độ xem mang cỡ trang: `src/FE/src/app/shared/components/list-view/list-view-targets.ts`, chuỗi `pageSize: q.pageSize,`; ca e2e `e2e/man/10-nguoi-dung.spec.ts`, chuỗi `đổi trang, đổi cỡ trang: một request mỗi lần` | Không còn nợ |
| Seam cột dự án | Có (đọc mã 2026-11-16) — `src/FE/src/app/platform/config/cot-mo-rong.ts`, chuỗi `export function sangCotDataGrid<T>(`; ô của cột dự án: `.page.html`, chuỗi `<ng-template [coreDataGridCell]="c.key"` trong `@for (c of cotMoRong; track c.key)`, in `c.value(nd)` | Không còn nợ |
| Cột chọn | Có (đọc mã 2026-11-17) — lưới vẽ cột chọn khi `bulk` có mục hiện **hoặc** `export.bySelection` bật và `export` hiện: `src/FE/src/app/shared/components/data-grid/data-grid-columns.ts`, hàm `coCotChon`, chuỗi `config.export.bySelection === true;`; màn khai cả hai (hàng *Danh sách: chế độ xem, Cài đặt bảng, Xuất*); ca `danh-sach-nguoi-dung.hang-loat.spec.ts`, chuỗi `chỉ core.user.export: CÓ cột chọn` | Không còn nợ |
| Hàng loạt Khoá · Mở khoá · Xoá, cột chọn (ADR-0154 quyết định 7, 8) 🚧 *(viết 2026-11-17, mã về 2026-11-17)* | Có (đọc mã 2026-11-17, unit test thư mục màn và lưới giao diện `e2e/man/10-nguoi-dung.spec.ts` trên API giả — chưa chạy với BE thật): ba mục ở `state/hang-loat-nguoi-dung.store.ts`, hàm `mucHangLoat` (Khoá `neutral` kèm chuỗi `confirmMessageKey: 'nguoiDung.hangLoat.khoa.moTa',`, Mở khoá `neutral` không hỏi, Xoá `danger` kèm chuỗi `confirmMessageKey: 'nguoiDung.hangLoat.xoa.moTa',`); `.page.html`: chuỗi `[bulkLimit]="tranHangLoat"`, chuỗi `[selectionScope]="phamViChon()"`, chuỗi `[selectionSnapshot]="chupDong"`, chuỗi `(selectionReset)="daBoChon($event)"`; `.page.ts`, hàm `onToolbar`, chuỗi `this.hangLoat.chay(e.id, e.scope.keys.map(String), this.luaChon(), {`; kết quả: `state/hang-loat-nguoi-dung.store.ts`, hàm `baoKetQua` (toast khi không mục hỏng, chuỗi `.notify({` khi có); mất kết nối, hết hạn chờ: hàm `chay`, chuỗi `err.body === null && err.status === 0`; BE: `src/BE/Core/CoreAndSkill.Core.Web/Controllers/UsersController.cs`, chuỗi `[HttpPost("bulk-delete")]` | Người dùng xem trên màn thật với BE thật ("sửa sau khi xem trên màn"); ca *dòng request 100 id* và *thời gian lô 100 mục* chưa đo (ADR-0154) |
| Chỗ đọc `failedCount` dùng chung dưới `core/` (ADR-0147 quyết định 3) 🚧 *(viết 2026-11-17, mã về 2026-11-17)* | Có (đọc mã 2026-11-17): `src/FE/src/app/core/http/hang-loat.ts`, hàm `docKetQuaHangLoat` — phán quyết theo `failedCount` (chuỗi `kq.failedCount <= 0 ? 'het'`), `items[].error` thành `hong`, id `error` `null` thành `idThanhCong`; `guiHangLoat` gửi `{ items }`, timeout chuỗi `export const TIMEOUT_HANG_LOAT = 120_000;`; trần chuỗi `export const TRAN_HANG_LOAT = 100;`; ca `hang-loat.spec.ts`, chuỗi `failedCount khác 0 mà không mục nào mang error` | Không còn nợ phía FE |
| Xoá một người dùng: mục menu dòng, menu đầu trang chi tiết (ADR-0154 quyết định 9) 🚧 *(viết 2026-11-17, mã về 2026-11-17)* | Có (đọc mã 2026-11-17): `pages/danh-sach/hanh-dong-dong-nguoi-dung.component.ts` và `pages/chi-tiet/chi-tiet-nguoi-dung.page.ts`, chuỗi `ds.push({ key: 'xoa', label: t('nguoiDung.hanhDong.xoa'), icon: 'delete', danger: true });` (không vẽ cho chính mình); hộp: hai tệp `.html` cùng nơi, chuỗi `[open]="hop.hienThiXacNhanXoa()"` kèm `severity="danger"`; luồng: `state/hop-chi-tiet-nguoi-dung.store.ts`, hàm `xacNhanXoa`, `huyXacNhanXoa`; chi tiết xong về danh sách: `chi-tiet-nguoi-dung.page.ts`, chuỗi `relativeTo: this.route,` kèm `queryParamsHandling: 'preserve'`; `services/nguoi-dung.service.ts`, hàm `xoa`, timeout chuỗi `timeout(TIMEOUT_MAC_DINH),`; BE: `UsersController.cs`, chuỗi `[HttpDelete("{id:guid}")]` | Người dùng xem trên màn thật với BE thật |
| Xuất theo các dòng đã chọn, nhãn *Xuất N* (ADR-0154 quyết định 10; ADR-0148 hết hoãn) 🚧 *(viết 2026-11-17, mã về 2026-11-17)* | Có (đọc mã 2026-11-17): `services/nguoi-dung.service.ts`, hàm `xuat`, chuỗi `params = params.append('ids', id);` — có `ids` thì bỏ `searchText` và tham số lọc; `.page.ts`, hàm `xuat`, chuỗi `const ids = phamVi.kind === 'keys' ? phamVi.keys.map(String) : undefined;`; `NO_SELECTED_ROWS`: chuỗi `const MA_LOI_KHONG_CON_DONG_CHON = 'CORE.EXPORT.NO_SELECTED_ROWS';`; trần 100: `Toolbar` tính từ `bulkLimit` ([Toolbar.md](../Components/Toolbar.md) hàng *Xuất N vượt trần*); BE: `src/BE/Core/CoreAndSkill.Core.Application/Users/ExportUsersCommand.cs`, chuỗi `IReadOnlyList<Guid>? Ids = null) : ICommand<ExportFile>;` | Dòng request 100 id cộng `columns` qua Caddy, Kestrel chưa đo (ADR-0154 quyết định 10) |
| Buộc đăng xuất: hộp xác nhận (ADR-0160 quyết định 3) 🚧 *(viết 2026-11-18, mã về 2026-11-18)* | Có (đọc mã 2026-11-18, chưa chạy test, chưa chạy với BE thật): `core-dialog-confirm` **khai báo** ở hai nơi, không qua `DialogService.confirm` để hộp giữ mở và hiện lỗi trong hộp — `pages/chi-tiet/chi-tiet-nguoi-dung.page.html` và `pages/danh-sach/hanh-dong-dong-nguoi-dung.component.html`, chuỗi `[open]="hop.hienThiXacNhanBuocDangXuat()"` kèm `severity="warning"`, `[error]="hop.loiHop()"`; luồng: `state/hop-chi-tiet-nguoi-dung.store.ts`, hàm `moXacNhanBuocDangXuat`, `xacNhanBuocDangXuat`, `huyXacNhanBuocDangXuat`; mục menu: chuỗi `key: 'buoc-dang-xuat'` ở `chi-tiet-nguoi-dung.page.ts` và `hanh-dong-dong-nguoi-dung.component.ts`, icon `log` | Chưa so từng câu chữ, thứ tự focus, ca lỗi với spec — người dùng duyệt các câu khi thử tay |
| Hộp tạo: `Alert` đơn vị chưa có vai trò (ADR-0159 quyết định 15) 🚧 *(viết 2026-11-18, mã về 2026-11-18)* | Có (đọc mã 2026-11-18, chưa chạy test, chưa chạy với BE thật): `components/hop-tao-nguoi-dung/hop-tao-nguoi-dung.component.html`, chuỗi `@if (chuaCoVaiTro()) {` chứa `<core-alert tone="info">`, liên kết `coreAlertActions` `routerLink="/quan-tri/vai-tro"` với khoá `nguoiDung.form.themVaiTro`, chỉ vẽ khi `coQuyenTaoVaiTro()`; `state/tao-nguoi-dung.store.ts`, hàm `kiemTraCoVaiTro`, chuỗi `next: (tong) => this._chuaCoVaiTro.set(tong === 0),` (lỗi coi như có vai trò) | Chưa so với sơ đồ hộp tạo; câu `nguoiDung.form.chuaCoVaiTro` vẫn |
| Ô "Mật khẩu tạm": hai nút phụ "Tạo mật khẩu", "Sao chép" — hộp tạo và hộp đặt lại (người dùng chốt 2026-11-18) 🚧 *(viết 2026-11-18, mã về 2026-11-18)* | Có (đọc mã 2026-11-18, chưa chạy test, chưa chạy với BE thật): hai hộp dùng `<core-temp-password-field` — `components/hop-tao-nguoi-dung/hop-tao-nguoi-dung.component.html` và `components/hop-dat-lai-mat-khau/hop-dat-lai-mat-khau.component.html`; hành vi và bảng đối chiếu từng khoản ở [FormField.md](../Components/FormField.md) khối *Ô mật khẩu tạm* | Component chưa có ca kiểm; ba điểm còn chờ ở [FormField.md](../Components/FormField.md) *Cần chốt* 8 |
| Menu ⋯ dòng và đầu trang chi tiết: ẩn Khoá, Buộc đăng xuất…, Đặt lại mật khẩu, Xoá cho đích mang cờ quản trị đơn vị, trừ khi `workingTenant` (ADR-0159 quyết định 19) *(viết 2026-11-18, mã về 2026-11-18)* | Có (đọc mã 2026-11-18, chưa chạy test, chưa chạy với BE thật): hàm `mucMenu` ở `pages/danh-sach/hanh-dong-dong-nguoi-dung.component.ts` và `pages/chi-tiet/chi-tiet-nguoi-dung.page.ts`, chuỗi `this.auth.nguoiDung()?.workingTenant === true` | Ca ghim `danh-sach-nguoi-dung.hanh-dong-dong.spec.ts` còn tả riêng vế ẩn — người xem là tài khoản vận hành chưa có ca; `test-engineer` |
| Khoá i18n của lượt 2026-11-17 | Có (đọc `src/FE/public/i18n/vi.json` 2026-11-17): mọi khoá cột *vi.json* của các hàng mục *Hành động hàng loạt, Xoá và Xuất theo dòng đã chọn* — cột đó đã lật sang **Có**; cổng F8 vế 2 xanh | Không còn nợ; người dùng sửa chữ sau khi xem trên màn |
| Form tạo: `Drawer` → `Dialog` (Fiori, Q2) | **Có** — xem hàng *Form tạo người dùng: khung* | — |
| Lỗi, cảnh báo: toast → hộp thông báo (Fiori, Q3) | Có (đọc mã 2026-11-12) — không còn lời gọi `toast.loi`, `toast.canhBao` ở màn; lỗi tầng `core/` qua `BEN_HIEN_LOI`: `state/hop-chi-tiet-nguoi-dung.store.ts`, chuỗi `this.injector.get(BEN_HIEN_LOI).hien({`; cảnh báo 409 của khoá, mở khoá: chuỗi `muc: 'canh-bao',` (hộp cảnh báo `MessageBox.warning`, M3). Mở khoá `NOT_FOUND` → hộp lỗi, **không** tải lại danh sách: nhánh `error` của `moKhoa` không gọi `xong()` (trừ 409) — giữ hành vi hiện tại, spec theo đó | **Đổi 2026-11-18:** lỗi thường, cảnh báo 409 đi toast đỏ, vàng khi màn không tự hiện tại chỗ; lỗi nặng giữ hộp — [`fe-api-client.md`](../../quy-uoc/fe-api-client.md) §2.2, đoạn *Kênh hiện lỗi*; `frontend-expert` |
| Nhãn trạng thái "Đã khoá" `warning`, "Hoạt động" `success` theo `ObjectStatus` (Fiori, Q4) | Có (đọc mã 2026-11-12) — danh sách: `pages/danh-sach/danh-sach-nguoi-dung.page.html`, chuỗi `<core-tag tone="warning">` và chuỗi `<core-tag tone="success">`; chi tiết: chuỗi `<core-tag tone="warning" inverted>` | Giữ |
| Thao tác dòng luôn hiện; hộp thoại không nút ✕, chân hộp [Huỷ][nút chính]; chế độ xem đã sửa "\*"; chi tiết đang tải là lớp phủ bận (Fiori) | Có một phần (đọc mã 2026-11-12, riêng thứ tự nút đọc lại 2026-11-17) — thao tác dòng luôn hiện ([Table.md](../Components/Table.md)); hộp thoại: `components/hop-tao-nguoi-dung/hop-tao-nguoi-dung.component.html`, chuỗi `coreDialogFooter` — nút Huỷ trước, nút chính sau, cả bốn hộp dưới `components/` cùng thứ tự; chi tiết đang tải: hàng *Chi tiết: tải chậm — lớp phủ bận*. Chế độ xem đã sửa "\*": chưa đối chiếu lại ở [ViewManager.md](../Components/ViewManager.md) | Đối chiếu ViewManager khi mở mục đó |
| Nhãn vai trò theo dải phân loại — cột Vai trò, phần Vai trò ở chi tiết (lượt 2026-11-23) | Chữ ở danh sách (đọc mã 2026-11-23): `pages/danh-sach/danh-sach-nguoi-dung.page.html`, chuỗi `<ng-template coreDataGridCell="vaiTro"`, chuỗi `{{ tenVaiTro(nd) }}`; tag tông mặc định `none` ở chi tiết: `components/the-vai-tro-nguoi-dung/the-vai-tro-nguoi-dung.component.html`, chuỗi `<core-tag>{{ vt.name }}</core-tag>` | Danh sách: nhãn vai trò đầu `core-tag` `cat-<n>` kèm "+n", cột `wrap`; chi tiết: mỗi vai trò một `core-tag` `cat-<n>`; trong lúc hướng tông lưu trên vai trò tạm dừng, mọi nhãn vai trò tông `none` thay `cat-<n>` (người dùng chốt 2026-11-23 — [DESIGN.md](../DESIGN.md) §2, đoạn *Chọn `n`*) |

**Chưa đối chiếu (lỗ mù):** hình thức thật của mọi thành phần mới, kể cả `DataGrid`, `Toolbar`, `Pagination` trên màn này (chưa nối); `state/` (điều kiện "xem chính mình", chuẩn hoá payload, thứ tự lỗi và focus, hành vi sau 409/422); tuyến cha `/quan-tri`; token trong SCSS; giá trị từng câu ở `vi.json`; mọi thứ chỉ thấy khi chạy ứng dụng.

---

## Theo Fiori — đổi hình thức, giữ nghiệp vụ

Mỗi chức năng của hai màn: hình thức hôm nay → hình thức đích (danh sách theo ADR-0152, phần còn lại theo Fiori); cột cuối nói phần nghiệp vụ giữ nguyên và chỗ định nghĩa nó trong tệp này. Không chức năng nào bị bỏ.

| Chức năng | Hôm nay | Hình thức đích | Nghiệp vụ giữ nguyên |
| --- | --- | --- | --- |
| Danh sách | Responsive Table (`core-table`): ô xuống dòng, cột phụ dồn xuống dòng con, "Tải thêm [ n / N ]" ngưỡng 20 | `DataGrid`: một dòng mỗi hàng, tiêu đề dính, cột định danh ghim trái, cột hành động ghim phải, cuộn ngang trong vùng lưới; `Pagination` số trang, cỡ trang 20, 50, 100 | Sáu cột, quyền, sắp xếp, `GET /users` với `page`/`pageSize` — mục *Sơ đồ bố cục*, đoạn *URL và dây* |
| Tìm, lọc | Ô tìm `SearchField`; panel lọc và chip giữ tạm (Q7) | Ô tìm là mục `search` của `Toolbar`; panel lọc và chip giữ tạm (Q7), vào `filterTemplate`, `chipsTemplate` | `searchText`, `roleId`, `status`, luật gỡ giá trị lạ và "Xoá bộ lọc" — bảng *Quyết định cho bảng và ô lọc* |
| Chế độ xem đã lưu | Dấu "\*" sau tên (`VariantManagement`); `pageSize` bị bỏ qua | Dấu "\*" sau tên, trong `viewsTemplate` của `Toolbar`; `pageSize` được lưu theo ADR-0145 quyết định 5 | Khoá `core.users`, lưu ở máy chủ, điều kiện, cột và `pageSize` — mục *Chế độ xem đã lưu* |
| Tuỳ biến cột | Hộp Cài đặt bảng; nút icon `action-settings` | Giữ hộp; mục `columns` của `Toolbar`, icon `table-column` | Cột đi theo chế độ xem; `userName` khoá — cùng mục |
| Xuất theo cột | Nút icon `excel-attachment`; lỗi đi hộp thông báo | Mục `export` của `Toolbar`, chỉ icon `download` (chữ "Xuất" ở tooltip); có dòng chọn thì nhãn *Xuất N* và xuất đúng các dòng đó; lỗi thường đi toast đỏ, lỗi nặng đi hộp thông báo (2026-11-18) | Phạm vi đang xem, cột đang hiện, quyền `core.user.export` — mục *Xuất theo cột*; xuất theo dòng chọn — mục *Hành động hàng loạt, Xoá và Xuất theo dòng đã chọn* |
| Tạo | `Drawer` cạnh phải cỡ `md` | `Dialog` cỡ `md` (năm trường — form ngắn, Q2) | Năm trường (bốn khi thiếu quyền vai trò), kiểm lỗi, hỏi khi bỏ form đã đổi, câu chữ — mục *Hộp thoại "Thêm người dùng"* |
| Sửa · Đặt lại mật khẩu · Gán vai trò | `Dialog`, nút ✕, nút chính đứng cuối | `Dialog` không nút ✕, chân hộp [Huỷ][nút chính] — nút chính ngoài cùng phải ([Dialog.md](../Components/Dialog.md)) | Trường, quyền, điều kiện "xem chính mình", luồng sau lưu — mục *Chi tiết người dùng* |
| Khoá · Mở khoá | Hộp xác nhận nút đỏ; mở khoá gửi ngay; lỗi mở khoá đi toast | Hộp xác nhận mức `warning`, nút xác nhận `primary` (không đỏ); mở khoá gửi ngay; lỗi đi toast đỏ (2026-11-18; trước đó hộp thông báo) | Điều kiện, câu xác nhận, mã lỗi — mục *Chi tiết người dùng* |
| Xoá một người dùng | Chưa có | Mục "Xoá" `danger` cuối menu dòng và menu đầu trang chi tiết; hộp xác nhận, nút xác nhận `danger` | Xoá mềm, không đòi khoá trước, luật 6, `core.user.delete` — mục *Hành động hàng loạt, Xoá và Xuất theo dòng đã chọn* (ADR-0154 quyết định 2, 5, 9) |
| Hành động hàng loạt | Chưa có; không cột chọn | Cột chọn + chế độ chọn của `Toolbar`: Khoá `neutral` (hộp xác nhận mức `warning`, như Khoá từng dòng), Mở khoá `neutral`, Xoá `danger`, tối đa 100 dòng đã chọn | Mỗi mục chạy đúng lệnh đơn lẻ, mục hỏng không huỷ mục khác (ADR-0147, ADR-0154 quyết định 7, 8) — cùng mục |
| Hành động dòng | Luôn hiện: "Sửa" và nút tràn `overflow` | Giữ, ở cột hành động ghim phải của `DataGrid` | Năm hành động (thêm "Xoá"), quyền từng mục, đường thứ hai ở trang chi tiết — mục *Hành động dòng* |
| Thông báo thành công | `Toast` `success` | Toast kiểu `MessageToast` — 3 giây, nền tối, đáy giữa | Câu của từng thao tác — bảng *Câu chữ* |
| Thông báo lỗi, cảnh báo | Toast `danger`/`warning`, khối `Alert` trong hộp | Toast đỏ, vàng cho lỗi, cảnh báo thường (2026-11-18); hộp thông báo (`MessageBox`) cho lỗi nặng; khối trong hộp giữ là `Alert` (`MessageStrip`) | Câu, `traceId`, mã lỗi → chỗ hiện — bảng *Mã lỗi → chỗ hiện* |
| Trạng thái tài khoản | `Tag` viên thuốc: "Đã khoá" `danger` | `ObjectStatus`: "Đã khoá" **Warning**, "Hoạt động" Success, chữ màu kèm icon | Điều kiện `isLocked` |
| Chi tiết | Khung giữ chỗ khi tải quá một giây | Lớp phủ bận ba chấm khi tải quá một giây | Hai phần, thao tác đầu trang, quyền — mục *Chi tiết người dùng* |

## Danh sách người dùng (`/quan-tri/nguoi-dung`)

### Sơ đồ bố cục

```text
- Khung ứng dụng — 00-khung-ung-dung.md
  - main — cột flex, cuộn dọc riêng (AppShell.md); màn danh sách lấp đúng chiều cao nên main không cuộn,
           màn quá thấp thì main cuộn (ListScreen.md §4)
    - trang — [coreFill]; khe giữa các khối --core-space-section-sm
      - PageHeader — tiêu đề + mô tả trong nội dung; KHÔNG đường dẫn, KHÔNG nút (nút chính ở Toolbar);
            cùng chỗ đặt với 11-vai-tro.md và 20-don-vi.md
      - khối danh sách = core-data-grid fill — một khung, ăn toàn bộ chiều cao còn lại (DataGrid.md);
          cột chọn ghim đầu — MỚI (ADR-0154): DataGrid tự vẽ khi toolbarConfig.bulk có mục hiện HOẶC export.bySelection bật
          và export hiện, tức khi người xem có core.user.lock, core.user.delete hoặc core.user.export; ô tiêu đề chọn/bỏ trang đang xem; chọn theo id, giữ qua trang
        - Toolbar placement="attached" — một hàng cao cố định; hai chế độ nội dung: thường, và chọn (MỚI) khi có dòng được chọn
          - chế độ thường — nhóm trái, theo thứ tự:
            - ô tìm — config.search → searchText (card §3: userName, fullName, email; tối đa 200 ký tự)
            - nút "Bộ lọc" — config.filter + filterTemplate: core-filter, kèm số điều kiện người dùng đặt trong panel
                (vai trò, trạng thái) — GIỮ TẠM theo Q7
              - panel neo dưới nút (Filter.md): tiêu đề "Lọc người dùng"; chân "Áp dụng" (nhấn mạnh) · "Xoá hết" · "Huỷ"
                - FormField "Vai trò:" + Combobox single, server, clearable → roleId — CHỈ khi có core.role.read
                - FormField "Trạng thái:" + coreInput select → status: Tất cả · Hoạt động · Đã khoá
            - chế độ xem — config.views + viewsTemplate: core-view-manager — tên + "*" khi đã sửa + mũi tên; KHÔNG câu đếm (số bản ghi ở dòng "a–b / N" của Pagination)
            - chip điều kiện — chipsTemplate: core-filter-chips, chỉ khi có điều kiện; tràn thì "+n", không xuống hàng
              - KHÔNG chip đơn vị (người dùng chốt 2026-11-17): tên đơn vị đã ở thanh trên cùng (AppShell.md, Thương hiệu)
              - một chip cho mỗi điều kiện đang bật: từ khoá tìm, vai trò, trạng thái; từ hai chip gỡ được có "Xoá bộ lọc"
          - chế độ thường — nhóm phải, theo thứ tự:
            - Xuất — config.export (bySelection: true), chỉ khi có core.user.export; CHỈ ICON `download`, chữ "Xuất" ở tooltip khi rê (display mặc định, cấu hình được); xuất theo bộ lọc hiện tại; vô hiệu khi 0 dòng
            - Khoá · Mở khoá · Xoá hàng loạt — config.bulk, MỚI; luôn hiện ở chế độ thường nhưng vô hiệu (lý do "Chọn ít nhất
                một dòng.", Toolbar.md); mỗi mục chỉ vẽ khi có khoá của nó; ≤ 980px gộp vào menu "…" (Toolbar.md)
            - Cài đặt bảng — config.columns; hộp ô tick cột, ô tick thẳng một cột
            - vạch ngăn — chỉ vẽ khi có nút chính
            - nút chính — config.primary: Button primary "Thêm mới", nhãn đầy đủ, không "…"; chỉ khi có core.user.create,
                core.user.assign-role VÀ core.role.read (ô "Vai trò" bắt buộc — ADR-0159 quyết định 12)
          - chế độ chọn — MỚI, cùng chiều cao khung, chỉ đổi nội dung, nền --core-color-bg-selected:
            - trái: "Bỏ chọn" · "N đã chọn" · chip "gồm N dòng ở trang khác" · dải "Chọn tất cả N kết quả" (chỉ cho Xuất)
            - phải: Xuất — nhãn chữ "Xuất N" (N = số dòng đã chọn), áp đúng các dòng đó; vô hiệu khi N > 100, kèm lý do
                · Khoá (neutral, hộp xác nhận warning) · Mở khoá (neutral) · Xoá (danger) — mỗi mục chỉ vẽ khi có khoá của nó;
                người chỉ có core.user.export thấy đúng Xuất N, không nút hàng loạt
            - ô tìm và nút chính ẩn tới khi bỏ chọn (Toolbar.md, mục Biến thể)
          - KHÔNG khai: Nhập — chưa có BE (ADR-0152 quyết định 6, ADR-0154 không mở nhập)
        - vùng cuộn — thẻ <table> thật, vùng cuộn DUY NHẤT của màn: tiêu đề cột dính đỉnh; cột định danh ghim trái,
          cột hành động ghim phải; hàng một dòng, chữ dài cắt "…" kèm MỘT Tooltip ủy quyền cho cả thân; không rowClick
          - cột (theo response GET /users) — khoá cột là khoá trong ColumnsState và trong chế độ xem:
            - userName "Tên đăng nhập" — identifier, sortable, locked ở Cài đặt bảng; ô là <a routerLink> →
                /quan-tri/nguoi-dung/:id (lối vào chi tiết DUY NHẤT — không rowClick, không nút xem riêng)
            - fullName "Họ tên" — sortable; cột grow (đúng một cột co giãn theo khung)
            - email "Email" — sortable; email null → "—" (coreText)
            - vaiTro "Vai trò" — ĐỔI (lượt 2026-11-23, người dùng chốt): cột khai wrap (DataGrid.md, đoạn *Ngoại lệ — cột wrap*):
                - vai trò sắp theo tên (Intl.Collator('vi')); vai trò đầu là một core-tag không icon — tên dài xuống dòng trong viên;
                  tông none trong lúc hướng tông lưu trên vai trò tạm dừng (DESIGN.md §2 *Chọn n*, người dùng chốt 2026-11-23)
                - từ hai vai trò: sau nhãn đầu, khe --core-space-gap-xs, chữ "+n" (n = số vai trò còn lại), vai chữ
                  --core-typography-label-xs-*, màu --core-color-text-subtle, aria-hidden="true", mang
                  data-core-tooltip-text = mọi vai trò nối bằng coreList → rê chuột hiện đủ danh sách qua lời chú ủy quyền
                  của lưới (Tooltip.md, nguồn chữ thứ hai); kèm chữ ẩn thị giác "và {các vai trò còn lại}" cho trình đọc
                - roles rỗng → "Chưa có vai trò" chữ --core-color-text-subtle, không tag
            - trangThai "Trạng thái" — Tag kiểu ObjectStatus: isLocked → warning "Đã khoá" / success "Hoạt động"
            - createdAt "Ngày tạo" — sortable, align end; coreDate; createdAt null → "—" (coreText)
            - cột của dự án hạ nguồn (seam CORE_SCREEN_EXT) — nối sau "Ngày tạo", trước cột hành động; chữ thuần, không sortable
          - cột hành động (rowActionsTemplate) — ghim phải, LUÔN HIỆN; tên ẩn do DataGrid đặt;
            chỉ vẽ khi người xem có ít nhất một khoá của bảng "Hành động dòng" dưới đây
            - nút chỉ-icon ghost edit "Sửa" → mở hộp "Sửa người dùng" của dòng (core.user.update) — hộp mang cả ô "Vai trò"
            - nút tràn chỉ-icon ghost overflow → Menu (không tiêu đề):
                "Khoá tài khoản" khi isLocked = false · "Mở khoá" khi isLocked = true (core.user.lock)
                "Buộc đăng xuất…" (core.user.lock; ADR-0160) — không vẽ khi dòng là chính mình
                "Đặt lại mật khẩu" (core.user.reset-password)
                (không còn mục "Gán vai trò" — ADR-0159 quyết định 12)
                — vạch ngăn, chỉ khi có mục "Xoá" —
                "Xoá" (core.user.delete) — MỚI, mục `danger` (icon delete, chữ --core-color-text-danger), Menu tự dồn cuối;
                  không vẽ khi dòng là chính mình
                Bốn mục Khoá, Buộc đăng xuất…, Đặt lại mật khẩu, Xoá còn KHÔNG vẽ khi dòng mang hasPermissionBypass, TRỪ KHI người xem là
                  tài khoản vận hành đang làm việc trong đơn vị (workingTenant = true) — bảng "Hành động dòng" dưới đây
              Menu của dòng không còn mục nào → không vẽ nút tràn
            - KHÔNG nút xem. Xoá không có nút riêng ở dòng — chỉ trong menu; "vô hiệu hoá" vẫn đi qua Khoá (ADR-0154 quyết định 1, users.md §10)
        - emptyTemplate: EmptyState cỡ md — biến thể theo ca (mục Trạng thái)
        - errorTemplate: EmptyState cỡ md — biến thể theo mã lỗi (mục Trạng thái)
        - đang tải: lần đầu hàng giữ chỗ trong vùng cuộn, các lần sau dòng cũ mờ; không dời khung (mục Trạng thái)
        - Pagination — đáy khung: nút trang số, chọn cỡ trang 20 · 50 · 100 (mặc định 20), dòng "a–b / N"; cao cố định, giữ khung ở mọi trạng thái
```

`toolbarConfig` khai `bulk` ba mục (Khoá, Mở khoá, Xoá — [ADR-0154](../../adr/0154-ngung-hoat-dong-la-khoa-do-quan-tri-xoa-nguoi-dung-la-xoa-mem-giu-ten-dang-nhap-mo-hang-loat-man-nguoi-dung.md) quyết định 8), nên `DataGrid` vẽ cột chọn và `Toolbar` có chế độ chọn ([DataGrid.md](../Components/DataGrid.md) mục *Chọn nhiều dòng*); đây là lần đổi bố cục thứ hai mà [ADR-0152](../../adr/0152-mo-luot-chuyen-man-ba-danh-sach-sang-datagrid-phan-trang-so-toolbar-chi-hanh-dong-co-be-go-data-table-roi-table-cuoi-luot.md) quyết định 6, 7 đã báo trước. Nhập vẫn chưa có BE nên chưa khai. Màn còn khai `export.bySelection: true` nên người chỉ có `core.user.export` vẫn có cột chọn; cột chọn tắt khi người xem không có khoá nào của ba mục hàng loạt lẫn `core.user.export` (người dùng chốt 2026-11-17).

**Khung của form.** Theo Fiori, người dùng duyệt Q2 ngày 2026-11-11: form ngắn → [Dialog.md](../Components/Dialog.md); form dài (quá khoảng bảy trường, chia nhóm) → trang riêng ([ObjectPage.md](../Components/ObjectPage.md) ở chế độ sửa); không ngăn kéo. Áp vào màn này:

| Form | Số trường | Khung |
| --- | --- | --- |
| Thêm người dùng | 5, "Vai trò" bắt buộc | **`Dialog` cỡ `md`** — định nghĩa ở mục *Hộp thoại "Thêm người dùng"* |
| Sửa người dùng | 3 ô sửa được — Email, Họ tên, Vai trò (Vai trò chỉ đọc khi thiếu quyền gán) — cộng ô "Tên đăng nhập" chỉ đọc | `Dialog` **`md`** — ô "Vai trò" là `Combobox` nhiều giá trị, cùng cỡ với hộp tạo |
| Đặt lại mật khẩu | 1 | `Dialog` `sm` — giữ |

Hộp *Gán vai trò* đã bỏ (ADR-0159 quyết định 12): vai trò sửa trong hộp *Sửa người dùng*. Khoá, Buộc đăng xuất và gỡ vai trò (khi lưu hộp sửa bỏ ít nhất một vai trò) là hộp xác nhận (`core-dialog-confirm`) mức `warning`, nút xác nhận **nhấn mạnh**, không đỏ. **Xoá là hộp xác nhận mức `danger`, nút xác nhận `danger` (đỏ nhạt theo [Button.md](../Components/Button.md))** — thao tác không lấy lại được; cũng là mức của hộp xác nhận Khoá hàng loạt (mục *Hành động hàng loạt, Xoá và Xuất theo dòng đã chọn*). Hai hộp sửa, đặt lại và hộp xác nhận Buộc đăng xuất dùng chung với màn chi tiết — định nghĩa ở mục màn chi tiết, màn danh sách chỉ mở chúng. Mọi hộp: không nút ✕ ở đầu, chân dồn phải, nút nhấn mạnh **trước**, Huỷ **sau**, bấm nền không đóng ([Dialog.md](../Components/Dialog.md)). **Nghiệp vụ của form tạo không đổi** — trường, bắt buộc, kiểm lỗi, quyền, câu lỗi, luồng sau khi lưu; chỉ đổi khung. Trong các bảng *Câu chữ*, *Mã lỗi* và *Trạng thái* bên dưới, "hộp tạo" nghĩa là hộp thoại "Thêm người dùng".

**Chế độ xem đã lưu** — `core-view-manager` (**MỚI**), BE ở [list-views.md](../../contracts/list-views.md):

| Khoản | Quyết định | Căn cứ |
| --- | --- | --- |
| Dùng hay không | Có dùng. Người quản trị quay lại danh sách thường xuyên với cách lọc khác nhau, và bảng có tuỳ biến cột — đúng mục *Dùng* của [ViewManager.md](../Components/ViewManager.md) | [ADR-0134](../../adr/0134-che-do-xem-va-tuy-bien-cot-luu-o-may-chu-mot-tai-lieu-json-mo-moi-nguoi-dung-moi-danh-sach-ghi-de-ca-tai-lieu.md) quyết định 8: spec màn quyết |
| Khoá danh sách | `core.users` — đúng quy ước `<khu>.<danh sách>` | [list-views.md](../../contracts/list-views.md) §1 |
| Chế độ xem chuẩn | Một "Tiêu chuẩn" khai trong mã: từ khoá trống, không bộ lọc, sắp xếp rỗng (không gửi `sortBy` — thứ tự là mặc định của máy chủ, `userName` tăng, [users.md](../../contracts/users.md) §3), đủ sáu cột theo thứ tự trên, `pageSize` mặc định. Không lưu ở BE, không đổi tên, không xoá | [ViewManager.md](../Components/ViewManager.md) §Biến thể |
| Thứ lưu trong một chế độ xem | Từ khoá, bộ lọc (`roleId`, `status` — tên trên dây), sắp xếp, cột (thứ tự và cột ẩn), `pageSize` — `20`, `50` hay `100`; tài liệu thiếu khoá hay giá trị ngoài ba cỡ thì dùng `20` (ADR-0145 quyết định 5; hợp đồng BE không đổi). **Không** lưu trang đang xem, độ rộng cột đã kéo, hàng đang chọn | [ViewManager.md](../Components/ViewManager.md) §API · [DataGrid.md](../Components/DataGrid.md) mục *Đổi cỡ cột* |
| Áp một chế độ xem | Đi qua tầng trạng thái danh sách bằng **một** lần ghi URL — từ khoá, bộ lọc, sắp xếp, cỡ trang —, về trang 1. Thiếu `core.role.read` thì bỏ `roleId` khỏi chế độ xem khi áp và không gửi lên | [ViewManager.md](../Components/ViewManager.md) §"Nối với `ListStateStore`" · mục Quyết định dưới |
| Mở trang | URL không mang truy vấn nào → áp chế độ xem mặc định của người dùng (nếu khác chuẩn) **trước** lần tải danh sách đầu, để không tải hai lần; `ready` luôn kết thúc kể cả khi `GET` hỏng. URL mang truy vấn (Back từ chi tiết, liên kết chia sẻ) → URL thắng điều kiện dữ liệu; chỉ phần `columns` của chế độ xem mặc định áp (`pageSize` đi cùng điều kiện dữ liệu: URL không có `pageSize` nghĩa là `20` — *Cần chốt* của mục *Danh sách*), chế độ xem mặc định là chế độ xem đang dùng và mang dấu "\*" nếu điều kiện trên URL lệch nó | [ViewManager.md](../Components/ViewManager.md) §"Nối với `ListStateStore`" · [fe-architecture.md](../../quy-uoc/fe-architecture.md) §2.8 luật 12 |
| Chế độ xem mang `roleId` đã bị xoá | Áp xong, máy chủ trả `CORE.USER.ROLE_NOT_FOUND` → khối lỗi nút "Xoá bộ lọc" (mục Trạng thái); chế độ xem mang dấu "\*" sau khi xoá | [users.md](../../contracts/users.md) §3 |
| Nạp (`GET`) hỏng | Nút vẫn hiện "Tiêu chuẩn" và danh sách vẫn dùng được; request mang `MAN_TU_HIEN_LOI` — riêng 5xx và 403 `CORE.AUTH.*` luôn mở hộp thông báo lỗi ([ADR-0094](../../adr/0094-lop-loi-xuyen-suot-luon-toast-ke-ca-khi-man-tat-toast.md)) | [fe-api-client.md](../../quy-uoc/fe-api-client.md) §2.2 | ✅ Đã đổi tên cờ và kênh (đọc mã 2026-11-12): `src/FE/src/app/core/http/api-result.model.ts`, chuỗi `export const MAN_TU_HIEN_LOI`; lỗi xuyên suốt hiện bằng hộp thông báo ([ADR-0142](../../adr/0142-loi-tu-tang-core-fe-hien-bang-hop-thong-bao-khong-bang-toast-co-bo-qua-toast-loi-doi-ten-man-tu-hien-loi.md)).
| Lưu (`PUT`) hỏng | Câu `chung.cheDoXem.khongLuuDuoc` trong vùng `role="status"` của component, danh sách hoàn về bản đã lưu; request mang `MAN_TU_HIEN_LOI`. Hai tab lưu cùng khoá: **người ghi sau thắng**, không có lỗi — hợp đồng đã chấp nhận | [list-views.md](../../contracts/list-views.md) §2 *Ghi chú* |
| Tuỳ biến cột | Mục `columns` của `Toolbar` mở hộp Cài đặt bảng, mỗi cột một ô tick ([Toolbar.md](../Components/Toolbar.md) mục *API*, dòng `columnLayout`). Cột đổi → chế độ xem mang dấu "\*". Cột `userName` luôn hiện (`locked`), là cột định danh ghim đầu. Cột của dự án hạ nguồn có trong hộp và đi theo chế độ xem | [Toolbar.md](../Components/Toolbar.md) mục *API* |
| Cột nằm ở đâu | Cột đang hiện **không** nằm trên URL — nó thuộc chế độ xem. Điều kiện dữ liệu (tìm, lọc, sắp xếp), `page` và `pageSize` trên URL | [ListScreen.md](../Templates/ListScreen.md) §6 |

**Xuất theo cột** — mục `export` của `Toolbar`, BE ở [users.md](../../contracts/users.md) §12 và [exports.md](../../contracts/exports.md) §1:

| Khoản | Quyết định | Căn cứ |
| --- | --- | --- |
| Hiện khi | Người xem có `core.user.export`. Thiếu quyền thì `hidden` — **không vẽ** nút | [exports.md](../../contracts/exports.md) §1 *Ghi chú* |
| Xuất gì | Đúng cái đang xem: `searchText`, `roleId`, `status`, `sortBy`, `sortDescending` như request danh sách (không `page`, `pageSize`), tất cả các trang. **Khi có dòng chọn theo id** (không phải *chọn tất cả N kết quả*): đúng các dòng đó — `ids` thay `searchText`, `roleId`, `status`; mục *Hành động hàng loạt, Xoá và Xuất theo dòng đã chọn* | [N3](../../luong/N3-xuat-du-lieu.md) §3 bước 1 · [users.md](../../contracts/users.md) §12 |
| Cột | `columns` = các cột **đang hiện** trong bảng, theo thứ tự đang hiện, giao với allowlist cột xuất. Ánh xạ khoá cột của màn sang khoá xuất: `userName` → `userName`, `fullName` → `fullName`, `email` → `email`, `vaiTro` → `roles`, `trangThai` → `status`, `createdAt` → `createdAt`. Cột của dự án hạ nguồn không có khoá xuất nên không vào tệp. `userName` luôn hiện nên giao không bao giờ rỗng | [users.md](../../contracts/users.md) §12 · [ADR-0135](../../adr/0135-endpoint-xuat-nhan-columns-theo-thu-tu-trong-allowlist-cot-xuat-vang-thi-du-cot-nhat-ky-ghi-cot-da-xuat.md) quyết định 5 |
| Định dạng | `format=xlsx` — một nút, không chọn định dạng trên màn; tệp CSV không có đường từ màn này | Theo NXT (xuất ra Excel) |
| Gọi thế nào | Qua `HttpClient` thành blob, kèm `X-XSRF-TOKEN` — không mở bằng URL, không `<a href>`; tên tệp lấy từ `Content-Disposition` | [fe-api-client.md](../../quy-uoc/fe-api-client.md) §6.4 |
| Nhãn và chú giải | **Nút chỉ icon** (người dùng chốt 2026-11-17, `Toolbar.md` mục *Biến thể*): tên truy cập và tooltip là nhãn "Xuất" (`chung.thanhCongCu.xuat`); gộp vào menu `…` khi hẹp thì mục có chữ. Chú giải "Xuất theo bộ lọc hiện tại" (`chung.thanhCongCu.xuatGoiYBoLoc`) không hiện ở nút chỉ icon — phạm vi theo bộ lọc là mặc định. Ở chế độ chọn nút có chữ và mang số lượng: *Xuất N* (ADR-0154 quyết định 10, thay vế *không kèm số lượng* của ADR-0152 quyết định 6) | [Toolbar.md](../Components/Toolbar.md) mục *Khoá i18n* |
| Khi danh sách rỗng | `disabled` kèm lý do "Không có dòng nào để xuất." (`chung.thanhCongCu.xuatTrong`); mục giữ focus để lý do tới được | [Toolbar.md](../Components/Toolbar.md) mục *Trạng thái* |
| Đang xuất | `toolbarBusy` của mục `export`: spinner thay icon, nhãn và bề rộng nút giữ, bấm lặp bị bỏ qua; xong thì `Toast` `success` | — |
| Hỏng | Không có hộp nào: `CORE.EXPORT.TOO_MANY_ROWS` (422, kèm `RowCount`, `MaxRows`) đi toast đỏ, 429 toast vàng, `CORE.AUTH.FORBIDDEN` hộp thông báo, các mã khác theo [`fe-api-client.md`](../../quy-uoc/fe-api-client.md) §2.2, đoạn *Kênh hiện lỗi* (2026-11-18); request xuất **không** mang `MAN_TU_HIEN_LOI` | [fe-api-client.md](../../quy-uoc/fe-api-client.md) §2.2 |

URL mang `page`, `pageSize`, `sortBy` (`userName` · `fullName` · `email` · `createdAt`), `sortDescending`, `searchText`, `roleId`, `status` — đúng tên trên dây ([contracts/README.md](../../contracts/README.md) §8). `page` đếm từ 1; `pageSize` chọn trong `20`, `50`, `100`; giá trị mặc định (`page` = 1, `pageSize` = 20, sắp xếp mặc định) không lên URL. Đổi trang, đổi cỡ trang thêm một bước lịch sử; gõ ô tìm thay URL tại chỗ (`replaceUrl`). Đổi tìm, lọc, sắp xếp, cỡ trang, chế độ xem — và sau thao tác Tạo — thì về trang 1; sau thao tác ghi trên một dòng (Sửa, Khoá, Mở khoá, Buộc đăng xuất, Đặt lại mật khẩu, Xoá), sau hành động hàng loạt và nút "Thử lại" thì danh sách tải lại và giữ trang đang xem (trang vượt trang cuối thì lùi về trang cuối có dữ liệu — mục *Trạng thái*). Mở đường dẫn, Back từ chi tiết, tải lại đều ra đúng trang đó. Sắp xếp một cột bằng nút ở tiêu đề: tăng → giảm → bỏ; "bỏ" thì `sortBy` về `null` và máy chủ dùng mặc định `userName` tăng — tham số gửi BE không đổi. Cột đang hiện và độ rộng cột không lên URL.

**Hành động dòng** — mỗi mục chỉ vẽ khi người xem có khoá của nó (bảng "Phân quyền theo nút" cuối file); mỗi mục mở **đúng** hộp của màn chi tiết, cùng sơ đồ, câu chữ và bảng mã lỗi ở mục màn chi tiết bên dưới:

| Mục | Mở gì | Không vẽ khi |
| --- | --- | --- |
| Sửa | Hộp "Sửa người dùng" — kể cả ô "Vai trò"; xem chính mình thì vai trò hệ thống đang giữ đứng ngoài ô chọn, như màn chi tiết | — |
| Khoá tài khoản · Mở khoá | `core-dialog-confirm` "Khoá tài khoản" · gửi ngay, không hỏi | Dòng là **chính mình** hoặc **mang cờ quản trị đơn vị**, ngoại lệ ở dưới bảng (chỉ mục Khoá; Mở khoá không bị chặn gì — [users.md](../../contracts/users.md) §2 *Mở khoá*) |
| Buộc đăng xuất… *(ADR-0160)* | `core-dialog-confirm` "Buộc đăng xuất" mức `warning`, khai báo trong template (không qua `DialogService.confirm`) — mục *Buộc đăng xuất* ở màn chi tiết | Dòng là **chính mình** hoặc **mang cờ quản trị đơn vị**, ngoại lệ ở dưới bảng |
| Đặt lại mật khẩu | Hộp "Đặt lại mật khẩu" | Dòng là **chính mình** hoặc **mang cờ quản trị đơn vị**, ngoại lệ ở dưới bảng |
| Xoá *(MỚI, ADR-0154)* | `core-dialog-confirm` "Xoá tài khoản" mức `danger` — mục *Hành động hàng loạt, Xoá và Xuất theo dòng đã chọn* | Dòng là **chính mình** hoặc **mang cờ quản trị đơn vị** (ngoại lệ ở dưới bảng); thiếu `core.user.delete` |

**Dòng mang cờ quản trị đơn vị** (`hasPermissionBypass = true` ở phần tử `items`, [users.md](../../contracts/users.md) §3) — bốn mục Khoá, Buộc đăng xuất…, Đặt lại mật khẩu, Xoá **không vẽ**: luật 4, 5, 6 ở [users.md](../../contracts/users.md) §2 chặn chúng với đích đó. **Ngoại lệ:** người xem là tài khoản vận hành đang làm việc trong đơn vị (`/auth/me` trả `workingTenant = true`, [auth.md](../../contracts/auth.md) §5) — khi đó bốn mục hiện đủ, cùng điều kiện quyền như mọi dòng; luật *chính mình* không áp vì tài khoản vận hành không thuộc đơn vị đó ([users.md](../../contracts/users.md) §2 luật 4, [ADR-0159](../../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 19). Mã đã có (đọc mã 2026-11-18): `pages/danh-sach/hanh-dong-dong-nguoi-dung.component.ts` và `pages/chi-tiet/chi-tiet-nguoi-dung.page.ts`, hàm `mucMenu`, chuỗi `this.auth.nguoiDung()?.workingTenant === true`; ca ghim `danh-sach-nguoi-dung.hanh-dong-dong.spec.ts`, chuỗi `dòng mang cờ quản trị đơn vị (hasPermissionBypass)`. Chưa chạy với BE thật.

| Quyết định cho hành động dòng | Căn cứ |
| --- | --- |
| Dữ liệu và `version` của hộp lấy từ **dòng** danh sách — response danh sách đã mang `version`, `isLocked`, `roles[].isSystem` (card §3); không gọi `GET` chi tiết trước khi mở hộp | [users.md](../../contracts/users.md) §3 |
| Thao tác xong (Sửa, Khoá, Mở khoá, Buộc đăng xuất, Đặt lại mật khẩu, Xoá): đóng hộp, `Toast` `success` — câu như màn chi tiết — rồi **tải lại danh sách và giữ trang đang xem** (`reload({ keepPage: true })`), giữ cả sắp xếp, lọc, cỡ trang, chế độ xem ([fe-architecture.md](../../quy-uoc/fe-architecture.md) §2.8 luật 9, [ADR-0152](../../adr/0152-mo-luot-chuyen-man-ba-danh-sach-sang-datagrid-phan-trang-so-toolbar-chi-hanh-dong-co-be-go-data-table-roi-table-cuoi-luot.md)); chỉ thao tác **Tạo** về trang 1 | [users.md](../../contracts/users.md) §6–§9 |
| `CORE.CONCURRENCY.CONFLICT`: như màn chi tiết — `Alert` `warning` + nút **Tải lại** trong hộp, `GET` chi tiết lấy `version` mới; song song tải lại danh sách phía sau hộp. Ca Mở khoá và ca Khoá (không có chỗ cho banner `warning`) → hộp thông báo cảnh báo (`MessageBox.warning`, Q3), cùng câu, rồi tải lại danh sách | [users.md](../../contracts/users.md) §6–§9 |
| `CORE.USER.NOT_FOUND`: như màn chi tiết — `Alert` `danger` trong hộp; đóng hộp thì tải lại danh sách. Ca Mở khoá → toast đỏ (2026-11-18; trước đó hộp thông báo lỗi), cùng câu; **không** tải lại danh sách — giữ hành vi hiện tại (phiên chính chốt theo uỷ quyền 2026-11-12: nghiệp vụ hiện tại thắng spec) | [users.md](../../contracts/users.md) §6–§9 |
| Đóng hộp thì focus về nút đã mở nó (`Dialog`). Sau khi tải lại mà dòng **rời** danh sách — ví dụ đang lọc "Hoạt động" rồi khoá chính dòng đó — thì focus về vùng cuộn của `DataGrid`, không rơi về `<body>` | [Dialog.md](../Components/Dialog.md) · [DataGrid.md](../Components/DataGrid.md) mục *Accessibility* |
| Không có hành động "xem" (lối vào chi tiết là liên kết ở ô tên đăng nhập). "Xoá" **có** từ 2026-11-17 (ADR-0154 quyết định 9), chỉ trong menu "⋯" của dòng; thay câu *card không có endpoint xoá* của 2026-10-08 | [users.md](../../contracts/users.md) §10 · người dùng 2026-10-08, 2026-11-17 |
| **Đường thứ hai** (giữ dù thao tác dòng nay luôn hiện): mọi hành động dòng đều có ở trang chi tiết — nút "Sửa" và menu ⋯ của đầu trang cho Khoá, Mở khoá, Buộc đăng xuất, Đặt lại mật khẩu, Xoá. Vai trò sửa trong hộp "Sửa", không còn nút riêng ở phần Vai trò | Mục Chi tiết người dùng |

**Hành động hàng loạt, Xoá và Xuất theo dòng đã chọn** — 🚧 **ĐÃ CHỐT — ĐANG THI CÔNG**, mã về 2026-11-17 — neo ở bảng "Có thật hôm nay" đầu tệp ([ADR-0154](../../adr/0154-ngung-hoat-dong-la-khoa-do-quan-tri-xoa-nguoi-dung-la-xoa-mem-giu-ten-dang-nhap-mo-hang-loat-man-nguoi-dung.md) quyết định 7–10; BE ở [users.md](../../contracts/users.md) §10, §12, §13). Câu chữ của mục này ở bảng *Câu chữ* bên dưới, mã lỗi ở bảng *Mã lỗi → chỗ hiện*; mục này chỉ gọi tên khoá, không chép câu.

*Cấu hình `toolbarConfig.bulk`* — ba mục, theo thứ tự này; `Toolbar` đặt thứ tự hiện đúng thứ tự mảng ([Toolbar.md](../Components/Toolbar.md) mục *API*):

| `id` (trung tính) | Nhãn — khoá | `variant` | Khoá quyền (thiếu thì `hidden`) | Icon | Hỏi xác nhận | Endpoint |
| --- | --- | --- | --- | --- | --- | --- |
| `khoa` | "Khoá tài khoản" — `nguoiDung.hanhDong.khoa` (nhãn đã duyệt, dùng chung với menu dòng và màn chi tiết) | `neutral` — lệch ADR-0154 quyết định 8 (`danger`), người dùng chốt 2026-11-17 | `core.user.lock` | `locked` | Có — `confirmKey` `nguoiDung.hangLoat.khoa.tieuDe`, `confirmMessageKey` `nguoiDung.hangLoat.khoa.moTa`; hộp mức `warning` (suy từ `variant` `neutral`), như Khoá từng dòng | `bulk-lock` |
| `mo-khoa` | "Mở khoá" — `nguoiDung.hanhDong.moKhoa` | `neutral` | `core.user.lock` | `unlocked` | Không — gửi ngay, như Mở khoá từng dòng | `bulk-unlock` |
| `xoa` | "Xoá" — `nguoiDung.hanhDong.xoa` (mới, nhãn người dùng chốt 2026-11-17) | `danger` | `core.user.delete` | `delete` | Có — `confirmKey` `nguoiDung.hangLoat.xoa.tieuDe`, `confirmMessageKey` `nguoiDung.hangLoat.xoa.moTa`; hộp mức `danger` | `bulk-delete` |

Mỗi mục mang icon vì ở ≤ 700px nút của chế độ chọn chỉ còn icon, chữ giữ làm tên truy cập ([Toolbar.md](../Components/Toolbar.md) mục *Responsive*); icon cùng tên với mục menu dòng ([Icons.md](../Icons.md)). Cột chọn **không** chỉ phụ thuộc `bulk`: màn còn khai `export.bySelection: true`, nên mọi mục `bulk` `hidden` mà `export` còn hiện (người chỉ có `core.user.export`) thì vẫn có cột chọn, chế độ chọn chỉ còn *Xuất N* ([DataGrid.md](../Components/DataGrid.md) mục *Chọn nhiều dòng*, [Toolbar.md](../Components/Toolbar.md) mục *Biến thể*; người dùng chốt 2026-11-17). Chỉ khi cả `bulk` lẫn `export` đều ẩn thì không cột chọn.

*Tham số của lưới* ([DataGrid.md](../Components/DataGrid.md) mục *API*, *Chọn nhiều dòng*):

| Tham số | Giá trị | Vì sao |
| --- | --- | --- |
| `rowKey` | `id` của người dùng | Chọn theo khoá, giữ qua trang, đổi sắp xếp |
| `bulkLimit` | 100 | Bằng trần `items` của `bulk-*` và cỡ trang tối đa ([users.md](../../contracts/users.md) §13); lấy từ một hằng, không gõ lại số ở câu chữ — câu mang tham số `{{tran}}` |
| `selectionScope` | Chuỗi ghép `searchText`, `roleId`, `status` đang áp; **không** gồm sắp xếp, `page`, `pageSize` | Đổi từ khoá hay bộ lọc (kể cả áp chế độ xem) thì lưới bỏ chọn và phát `selectionReset`, màn hiện toast `chung.luoi.daBoChon` (ADR-0145 quyết định 7) |
| `selectionSnapshot` | `version` và tên đăng nhập của dòng lúc chọn | `version` cho `bulk-lock`, `bulk-unlock` (`bulk-delete` không mang). Tên đăng nhập là thứ **thêm** so với ADR-0154 quyết định 8, chỉ để hộp kết quả nêu tên mục hỏng ở trang khác — BE không nhận (người dùng duyệt 2026-11-17) |

*Trạng thái các nút* — do `Toolbar` tính, màn chỉ truyền `bulkLimit` và `hidden` ([Toolbar.md](../Components/Toolbar.md) mục *Trạng thái*):

| Ca | Nút hàng loạt | Lý do (khoá) |
| --- | --- | --- |
| Chưa chọn dòng nào (chế độ thường) | Hiện, vô hiệu | `chung.thanhCongCu.hangLoatChonTruoc` |
| Chọn 1 tới 100 dòng theo id | Dùng được | — |
| Chọn trên 100 dòng | Vô hiệu | `chung.thanhCongCu.hangLoatVuotTran`, `{{tran}}` = `bulkLimit` |
| *Chọn tất cả N kết quả* (`allResults`) | Vô hiệu | `chung.thanhCongCu.hangLoatTatCa` — hàng loạt chỉ chạy trên dòng đã chọn theo id (ADR-0154 quyết định 8) |
| Đang chạy | `busy` của đúng nút: spinner, bề rộng giữ, bấm lặp bị bỏ qua | — |

Màn **không** tính trước theo từng dòng (dòng đã khoá, là chính mình, mang cờ đặc quyền): mỗi mục tự trả mã lỗi của nó, và hộp kết quả liệt kê. Lý do: luật bảo vệ ở BE (users.md §2), FE chép lại luật là nhân đôi nguồn.

*Hộp xác nhận hàng loạt* — `Toolbar` tự mở trước khi phát `toolbarAction`, qua `DialogService.confirm`; nút [Huỷ][Xác nhận] theo luật chân hộp của [Dialog.md](../Components/Dialog.md) (Huỷ trước, nút xác nhận cuối và ngoài cùng phải), focus lúc mở vào Huỷ, `Esc` là huỷ và **không** gọi API. Câu hỏi mang **số lượng** (`{{n}}` = số dòng đã chọn) ở tiêu đề — khoá `confirmKey`; nhãn nút xác nhận chính là nhãn của nút hàng loạt. Hộp là **cùng một component** với mọi hộp xác nhận khác (`DialogService.confirm`, [Dialog.md](../Components/Dialog.md)); chỉ khác câu — người dùng chốt 2026-11-17 "warning hay error dùng component chung, chỉ đổi message". `Toolbar` đưa `confirmKey` vào tiêu đề, `confirmMessageKey` vào phần mô tả hậu quả (`{{n}}` cũng điền được), và **suy mức từ `variant`**: `danger` → hộp `danger`, nút xác nhận `danger` ([Button.md](../Components/Button.md)); `neutral` có `confirmKey` → hộp `warning`, nút xác nhận `primary`. Nên Xoá là hộp `danger` (không lấy lại được); Khoá là hộp `warning` như Khoá từng dòng (khoá gỡ được bằng Mở khoá; lệch ADR-0154 quyết định 8). Mô tả của Khoá: `nguoiDung.hangLoat.khoa.moTa`; của Xoá: `nguoiDung.hangLoat.xoa.moTa` — bảng *Câu chữ*.

*Kết quả* — request `bulk-*` là một lần gọi, trả 200 kèm `succeeded`, `failedCount`, `items[]` ([users.md](../../contracts/users.md) §13). Chỗ đọc `failedCount` là **một** chỗ dùng chung dưới `core/` (ADR-0147 quyết định 3); màn chỉ dựng giao diện từ kết quả đó. Luật theo ADR-0145 quyết định 9:

| Kết quả | Hiện gì | Lựa chọn sau đó |
| --- | --- | --- |
| `failedCount` = 0 | `Toast` `success` — một câu có số mục | Bỏ chọn mọi mục đã gửi |
| 0 < `failedCount` < số mục gửi | Hộp thông báo (`DialogService.notify`) tone `warning`: tiêu đề nêu `thành công/tổng`; thân nêu số mục hỏng và lý do; chi tiết liệt kê từng tài khoản hỏng kèm lý do và mã theo dõi | Mục thành công bỏ chọn; mục hỏng **giữ** trong lựa chọn |
| `failedCount` = số mục gửi | Hộp thông báo tone `danger`: tiêu đề "không … được tài khoản nào"; phần còn lại như dòng trên | Giữ nguyên toàn bộ lựa chọn |

Cả ba ca đều **tải lại danh sách và giữ trang đang xem** (`reload({ keepPage: true })`, luật 9 — [fe-architecture.md](../../quy-uoc/fe-architecture.md) §2.8), sau khi hộp thông báo đóng ở hai ca có lỗi. Trang vượt trang cuối sau xoá thì lùi về trang cuối có dữ liệu — việc của store, như dòng *trang vượt trang cuối* ở mục *Trạng thái*. Với Xoá, mọi id đã xoá thành công rời lựa chọn **kể cả khi** dòng đang ở trang khác. Lý do ghi ở hộp: nhóm theo mã lỗi, câu từ `loi.<mã>` (có `messageParams` thì điền); một nhóm → câu lý do nằm luôn ở thân; nhiều nhóm → thân nói số nhóm, từng nhóm ở chi tiết. Chi tiết: mỗi dòng một tài khoản, tên đăng nhập lấy từ ảnh chụp lúc chọn. Focus: hộp thông báo đóng thì về nút hàng loạt đã bấm nếu còn trong DOM; nút không còn (mọi mục đã xong, chế độ chọn kết thúc) thì về ô tìm của `Toolbar`, như *Bỏ chọn* ([Toolbar.md](../Components/Toolbar.md) mục *Accessibility*).

*Lỗi của cả request* (không mục nào chạy): 400 `CORE.VALIDATION.FAILED` (`Items`), 403, 429, mất kết nối — hộp thông báo lỗi của interceptor (request `bulk-*` **không** mang `MAN_TU_HIEN_LOI`); lựa chọn giữ nguyên, nút hết `busy`, không tải lại — trừ **mất kết nối** (người dùng duyệt 2026-11-17): request có thể đã chạy một phần hay hết mà FE không nhận kết quả, nên sau hộp lỗi của interceptor màn **tải lại danh sách giữ trang** và **giữ lựa chọn**, để người dùng thấy trạng thái thật rồi tự quyết gửi lại; không gửi lại tự động. 400 không gặp qua giao diện vì màn chặn trước (≥ 1 dòng, ≤ 100, khoá duy nhất do lưới bảo đảm).

*Xoá một người dùng* — mục "Xoá" ở menu "⋯" của dòng và menu đầu trang chi tiết (thứ tự ở sơ đồ hai màn), `danger`, chữ `--core-color-text-danger`, icon `delete`; quyền `core.user.delete`; không vẽ khi dòng (hay trang) là chính mình. Mở `core-dialog-confirm` mức `danger`: tiêu đề `nguoiDung.xoa.tieuDe` nêu tên đăng nhập, mô tả `nguoiDung.xoa.moTa` nêu hậu quả theo [users.md](../../contracts/users.md) §10 (đăng nhập không được, mất mọi vai trò, tên đăng nhập không dùng lại, email dùng lại được, không khôi phục qua giao diện), nút xác nhận `nguoiDung.xoa.xacNhan` kiểu `danger`, nút "Huỷ" `chung.huy`; **không** đòi khoá trước (người dùng chốt 2026-11-17). Focus lúc mở vào "Huỷ"; đóng thì về nút đã mở nó. Lỗi hiện trong chính hộp, hộp không tự đóng (`error` của `core-dialog-confirm`) — bảng *Mã lỗi → chỗ hiện*. Thành công: đóng hộp, `Toast` `success` (`nguoiDung.thongBao.xoaThanhCong`); **từ danh sách** — tải lại giữ trang, id đó rời lựa chọn nếu đang được chọn, focus theo dòng *Đóng hộp thì focus…* của bảng *Quyết định cho hành động dòng*; **từ trang chi tiết** — về `/quan-tri/nguoi-dung` giữ truy vấn (`queryParamsHandling: 'preserve'`), focus theo luật mở màn danh sách (ô tìm khi không mang điều kiện, vùng cuộn khi có).

*Xuất theo dòng đã chọn* — phần mở rộng của mục *Xuất theo cột*; không đổi quyền, cột, định dạng, cách gọi:

| Khoản | Quyết định |
| --- | --- |
| Khi nào | Có dòng chọn theo id và **không** ở `allResults`: phạm vi `keys`, gửi `ids` (lặp khoá). **Không** gửi `searchText`, `roleId`, `status` — gửi cả hai là 400. `sortBy`, `sortDescending`, `columns`, `format` vẫn gửi. Màn khai `export.bySelection: true` nên người chỉ có `core.user.export` vẫn có cột chọn để dùng *Xuất N* (người dùng chốt 2026-11-17) |
| Không chọn, hay *Chọn tất cả N kết quả* | Như hôm nay: xuất theo bộ lọc, không `ids` |
| Nhãn | Chế độ chọn: nút có chữ, "Xuất N" (`chung.thanhCongCu.xuatN`), chú giải `chung.thanhCongCu.xuatGoiYDaChon` |
| Trần | N > 100: nút vô hiệu, lý do `chung.thanhCongCu.xuatVuotTran` ([Toolbar.md](../Components/Toolbar.md) hàng *Xuất N vượt trần* — chưa có mã); không áp ở `allResults` |
| Tệp | Chứa các dòng còn đọc được, theo thứ tự sắp xếp. Tài khoản bị xoá giữa lúc chọn và lúc xuất bị bỏ qua, **không báo**: tệp có thể ít dòng hơn N — cái giá ADR-0154 đã ghi |
| Không dòng nào còn | 422 `CORE.EXPORT.NO_SELECTED_ROWS` → toast đỏ; rồi bỏ chọn tất cả (mọi dòng đã chọn đều không còn) và tải lại giữ trang |
| Đang xuất, xong | Như *Xuất theo cột*: `busy`, rồi `Toast` `nguoiDung.xuat.thanhCong` |
| Chưa đo | Dòng request 100 id cộng `columns` qua Caddy và Kestrel ([ADR-0154](../../adr/0154-ngung-hoat-dong-la-khoa-do-quan-tri-xoa-nguoi-dung-la-xoa-mem-giu-ten-dang-nhap-mo-hang-loat-man-nguoi-dung.md) quyết định 10) |

**Quyết định cho bảng và ô lọc:**

| Quyết định | Căn cứ |
| --- | --- |
| Vào màn thì focus vào ô tìm của `Toolbar`; mở từ liên kết đã mang điều kiện (Back từ chi tiết, URL có từ khoá, bộ lọc, sắp xếp, trang, chế độ xem) thì focus vùng cuộn của lưới. Khung lưới dừng cách đáy khung nhìn đúng đệm dưới của vùng nội dung | [ListScreen.md](../Templates/ListScreen.md) §4; LW13, bảng dịch hàng 31; [AppShell.md](../Components/AppShell.md) mục *Kích thước* |
| Ô "Vai trò" trong bảng không đánh dấu `isSystem`, không phân biệt "chưa có quyền"; vai trò hệ thống đánh dấu ở màn chi tiết. Hình của ô — nhãn vai trò đầu kèm "+n" — ở dòng `vaiTro` của sơ đồ (lượt 2026-11-23) | [users.md](../../contracts/users.md) §3 · [Tag.md](../Components/Tag.md) mục *Khi nào dùng*: nhiều tag một ô là danh sách bị nén — vì vậy chỉ một nhãn, phần còn lại thu thành "+n" (người dùng chốt 2026-11-23) |
| Thiếu `core.role.read` → ẩn trường lọc "Vai trò" trong panel; **ẩn nút "Thêm mới"** (ô "Vai trò" của hộp tạo bắt buộc mà không tìm được vai trò nào); ô "Vai trò" của hộp sửa **chỉ đọc**, hiện tên vai trò từ `roles[]` của dòng (ADR-0159 quyết định 12); URL hay chế độ xem mang `roleId` thì màn **bỏ tham số** khỏi URL khi vào và không gửi lên. **Hành vi đã chấp nhận (2026-09-24):** gỡ bằng `setFilters` thêm một bước lịch sử, nên phải Back hai lần mới rời màn; ở URL còn `roleId` sau Back, không có chip nhưng danh sách rỗng có thể hiện `EmptyState` `no-results`; `roleId` vẫn không gửi lên. Xét lại khi màn thứ hai cần gỡ tham số lọc không hợp lệ: thêm setter `replaceUrl` có tên cho `ListStateStore` (cần ADR). Cột "Vai trò" trong bảng và phần "Vai trò" ở màn chi tiết vẫn hiện (tên có sẵn trong response) | [roles.md](../../contracts/roles.md) §1 (cả `GET /api/v1/core/roles/{id}`) |
| Mọi tiêu chí lọc nằm trong **một** panel áp bằng nút; ô tìm áp ngay. Ô "Trạng thái" có lựa chọn "Tất cả" (giá trị trống) — đây là cách bỏ lọc từng trường; "Xoá hết" gỡ cả hai trường cùng lúc rồi áp | [Filter.md](../Components/Filter.md) (giữ tạm theo Q7) · [ListScreen.md](../Templates/ListScreen.md) §3 |
| Ô chọn vai trò là [Combobox](../Components/Combobox.md) gọi máy chủ, không tải hết danh sách: ô lọc chọn một; hộp tạo và hộp sửa chọn nhiều, không bao giờ trùng khoá | Bảng dưới |
| Ô "Mật khẩu tạm" có nút hiện/ẩn (`revealable` mặc định bật, màn không tắt), **không** có ô nhập lại — ở cả hộp tạo và hộp đặt lại | [FormField.md](../Components/FormField.md) §API |
| 🚧 Ô "Mật khẩu tạm" mang thêm hai nút "Tạo mật khẩu", "Sao chép" — ở cả hộp tạo và hộp đặt lại (người dùng chốt 2026-11-18): hệ thống chỉ giữ bản băm nên không hiện mật khẩu cũ; quên mật khẩu thì quản trị bấm **Tạo mật khẩu** sinh mật khẩu ngẫu nhiên, **Sao chép** để gửi người dùng, người đó đổi ở lần đăng nhập đầu. Hành vi, chữ, accessibility, bố cục: một chỗ, ở FormField.md — màn không đặt lại | [FormField.md](../Components/FormField.md) khối *Ô mật khẩu tạm* · [auth.md](../../contracts/auth.md) §7 |
| Điều kiện đang áp sống trên URL; `FilterState` dựng với `source` đọc `query().filters` — thiếu `core.role.read` thì bỏ `roleId`, `status` ngoài `active` · `locked` thì bỏ `status` — và `commit` gọi `setFilters`, nên "Áp dụng", "Xoá hết", gỡ chip mỗi việc **một** lần ghi URL. `status` ngoài `active` · `locked` (liên kết sửa tay, chế độ xem cũ) coi như không lọc: màn gỡ nó khỏi URL cùng `roleId` không hợp lệ bằng một lần ghi lúc vào, không chip, không gửi lên kể cả khi Back đưa lại URL đó (người dùng chốt 2026-11-11). "Xoá bộ lọc" gỡ cả `roleId` còn trên URL khi thiếu `core.role.read`, vẫn một lần ghi | [Filter.md](../Components/Filter.md) mục `FilterState` · [fe-architecture.md](../../quy-uoc/fe-architecture.md) §2.8 luật 12 |

**Ô chọn vai trò:**

| Khoản | Hành vi | Căn cứ |
| --- | --- | --- |
| Khi `query` phát | `GET /api/v1/core/roles` với `searchText` là chuỗi đang gõ, trang đầu theo phân trang mặc định; `options` = `items` | [roles.md](../../contracts/roles.md) §1 |
| Dòng phụ kết quả | "Vai trò hệ thống" (`description` của mục) khi `isSystem` | [Combobox.md](../Components/Combobox.md) §API dự kiến |
| Ngưỡng ký tự, chờ ngừng gõ | `minChars` 0 (người dùng chốt 2026-11-18: ngưỡng 2 cũ làm ô mở ra trống, trông như không tải được) — mở ô với chuỗi rỗng là gọi máy chủ và hiện danh sách vai trò ngay, gõ thì lọc tiếp; áp cho cả ba ô (lọc, hộp tạo, hộp sửa/chi tiết); `debounce` theo component — màn truyền `minChars`, không đặt lại `debounce`. Bỏ kết quả của lời tìm cũ và huỷ yêu cầu đang bay là việc của màn (`TraCuuVaiTroStore`) | [Combobox.md](../Components/Combobox.md) §API dự kiến, hàng 17 |
| Request tìm hỏng | Mang `MAN_TU_HIEN_LOI`, trừ 5xx và 403 `CORE.AUTH.*` luôn mở hộp thông báo lỗi kèm `traceId` ([ADR-0094](../../adr/0094-lop-loi-xuyen-suot-luon-toast-ke-ca-khi-man-tat-toast.md)); ô nhận `error`, popup không hiện "không có kết quả", và **màn** đặt cạnh ô một câu lỗi `role="alert"` kèm nút "Thử lại" phát lại lời tìm gần nhất; ô giữ chuỗi đang gõ | [fe-api-client.md](../../quy-uoc/fe-api-client.md) §2.2 · [Combobox.md](../Components/Combobox.md) §Trạng thái, hàng 16 |
| Nhãn chip lọc "Vai trò" | Tên mục vừa chọn. URL mở sẵn `roleId` mà chưa chọn gì (tải lại, liên kết chia sẻ, chế độ xem đã lưu): `GET /api/v1/core/roles/{id}` lấy `name` cho chip và ô lọc — song song request danh sách, cùng quyền `core.role.read`. Chip chỉ vẽ khi đã có tên; tra hỏng → không vẽ chip, request tra tắt toast | [roles.md](../../contracts/roles.md), endpoint `GET /api/v1/core/roles/{id}` |

**Hộp thoại "Thêm người dùng"** — `core-dialog` ([Dialog.md](../Components/Dialog.md); nơi dùng giữ `[open]` là giá trị dẫn xuất của store) cỡ `md`; focus vào ô "Tên đăng nhập" lúc mở. Theo Q2 thay `Drawer` cỡ `md`; **trường, điều kiện, kiểm lỗi, câu chữ và luật hỏi khi bỏ form đã đổi giữ nguyên**:

```text
- Dialog md — title nguoiDung.form.tieuDeTao; không description; dirty khi form đã đổi; loadingBlocksClose khi đang gửi
  - đầu: <h2> tiêu đề — KHÔNG nút ✕ (Fiori)
  - thân (cuộn riêng; form một cột — cột hẹp hơn 600 nên nhãn ở trên ô, có ":" và "*" bắt buộc)
    - Alert tone danger (lỗi không gắn được vào ô) — đầu thân
    - FormField required "Tên đăng nhập" — coreInput text, autocomplete off
    - FormField required "Email" — coreInput text, inputmode email, autocomplete off
    - FormField required "Họ tên" — coreInput text
    - FormField required "Mật khẩu tạm" — coreInput password, revealable (mặc định), autocomplete new-password;
        không có ô nhập lại; hint: câu chính sách tĩnh
        + hai nút phụ ghost nhỏ "Tạo mật khẩu" · "Sao chép" (MỚI 🚧, component `core-temp-password-field` — FormField.md khối "Ô mật khẩu tạm")
    - FormField required "Vai trò" — Combobox multiple, server, minChars 0 (mục "Ô chọn vai trò"); ít nhất một vai trò
        luôn có mặt: nút "Thêm mới" chỉ hiện khi có core.user.create, core.user.assign-role VÀ core.role.read (card §5)
    - Alert tone info + liên kết "Thêm vai trò" → /quan-tri/vai-tro (liên kết chỉ khi có core.role.create) —
        CHỈ khi đơn vị chưa có vai trò nào: hộp mở thì gọi GET /api/v1/core/roles?pageSize=1, totalCount = 0
        (ADR-0159 quyết định 15); nút "Tạo người dùng" vẫn bấm được, gửi thì lỗi "bắt buộc" dưới ô Vai trò
  - chân [coreDialogFooter] (cố định, dồn phải): Button "Huỷ" · Button primary "Tạo người dùng" (loading) — Huỷ TRƯỚC, nút chính SAU, ngoài cùng phải
```

Ô "Vai trò" bắt buộc (luật S34, [users.md](../../contracts/users.md) §5, §7): bấm gửi khi ô rỗng → lỗi phía máy khách dưới ô (`chung.batBuoc` theo luật của [FormField.md](../Components/FormField.md)), focus về ô; FE vẫn hiện `fieldErrors["RoleIds"]` của máy chủ ở cùng chỗ nếu lỗi đó tới.

| Khoản | Quyết định | Căn cứ |
| --- | --- | --- |
| Cỡ | `md`. Năm trường một cột; thân tự cuộn khi khung nhìn thấp, đầu và chân vẫn hiện | [Dialog.md](../Components/Dialog.md) mục *Kích thước* |
| Tiêu đề, mô tả | `title` là khoá `nguoiDung.form.tieuDeTao` — khoá có sẵn. Không `description` | Nghiệp vụ không đổi |
| Chân | "Tạo người dùng" `primary` **trước**, "Huỷ" **sau**, dồn phải; đúng một nút primary. Nút primary là `type="submit"` gắn `form` để Enter trong một ô cũng gửi | [Dialog.md](../Components/Dialog.md) mục *Biến thể* (chân hộp), mục *Hộp thoại có form* |
| Focus lúc mở | `initialFocus` `first-field`: "Tên đăng nhập" (`Alert` đầu thân không nhận focus). Thứ tự Tab: thân theo thứ tự đọc → chân | [Dialog.md](../Components/Dialog.md) mục *Accessibility* |
| Focus lúc đóng | Về nút "Thêm mới" ở hàng công cụ — phần tử giữ focus lúc mở; không còn trong DOM thì về `main`. Áp cho mọi đường đóng, kể cả sau khi lưu thành công | [Dialog.md](../Components/Dialog.md) mục *Accessibility* |
| Đóng khi chưa lưu | Hai đường: Escape và nút "Huỷ"; bấm nền **không** đóng (Fiori). Form **chưa đổi** → đóng ngay; form **đã đổi** (`dirty`: đã gõ bất kỳ ô nào) → hộp ở lại, phát `dismissAttempted`, màn mở hộp xác nhận mức `ask` với chữ `chung.roiBieuMau.*` — "Rời khỏi biểu mẫu khi chưa lưu?", "Rời khỏi", "Ở lại" — **giữ nguyên câu**; "Rời khỏi" thì đóng, "Ở lại" (hay Escape của chính hộp xác nhận) thì hộp tạo ở lại và focus về nó. Hộp hỏi do màn đặt bằng `core-dialog-confirm` — `src/FE/src/app/platform/quan-tri/nguoi-dung/components/hop-tao-nguoi-dung/hop-tao-nguoi-dung.component.html`, chuỗi `'chung.roiBieuMau.tieuDe'`; hàm `canCloseKhiDaDoi` gỡ cùng mã `Drawer` (đọc mã 2026-11-12) | [Dialog.md](../Components/Dialog.md) mục *Hành vi khi người dùng đóng* |
| Đang gửi | `loadingBlocksClose` bật: Escape và "Huỷ" không đóng; nút "Tạo người dùng" `loading`, bấm hai lần chỉ tạo một bản ghi | [Dialog.md](../Components/Dialog.md) mục *Trạng thái* |
| Lỗi máy chủ | Như hôm nay: lỗi gắn được vào ô → thông điệp trạng thái của ô (`FormField` `error` — popup dưới ô khi focus); lỗi còn lại, kể cả 429 và `CORE.USER.ROLE_ESCALATION_FORBIDDEN` → `Alert` `danger` đầu thân, hộp giữ mở, nội dung giữ nguyên; bấm gửi khi form sai → focus về ô sai đầu tiên | Bảng *Mã lỗi → chỗ hiện* — không đổi |
| Lưu thành công | Nơi dùng đặt `open` về `false` — hộp đóng, trả focus, **không** phát `closed`; rồi `Toast` `success` và tải lại danh sách, như hôm nay | [Dialog.md](../Components/Dialog.md) mục *Hành vi khi người dùng đóng* |
| Khung nhìn hẹp | Hộp rộng bằng khung nhìn trừ hai lề, vẫn căn giữa | [Dialog.md](../Components/Dialog.md) mục *Responsive* |
| Người quyết | Người dùng duyệt Q2 ngày 2026-11-11 (Fiori); nghiệp vụ không đổi | ADR-0141 quyết định 40, 42 |

Tạo xong: đóng hộp, `Toast` `success`, tải lại danh sách. Mật khẩu tạm không hiện lại ở đâu (card §5). Tài khoản mới mang `tenant_id` của người tạo — **không** có ô chọn đơn vị ([N1](../../luong/N1-tao-nguoi-dung-moi.md) §5).

### Câu chữ

Câu không ghi nguồn: người dùng duyệt 2026-09-15 ([Screen.md](../Templates/Screen.md) §2). Câu của hàng khai khoá `chung.*` do component chủ sở hữu — [Filter.md](../Components/Filter.md), [ViewManager.md](../Components/ViewManager.md), [DataGrid.md](../Components/DataGrid.md), [Toolbar.md](../Components/Toolbar.md), [Pagination.md](../Components/Pagination.md), [Search.md](../Components/Search.md) — màn chỉ truyền tham số; khoá mới của màn đã duyệt theo lời duyệt chung 2026-11-10 ([nhat-ky-quyet-dinh.md](../../adr/nhat-ky-quyet-dinh.md)).

| Phần tử | Câu hiển thị | Khoá i18n | vi.json |
| --- | --- | --- | --- |
| Tiêu đề màn, tiêu đề tab | Người dùng | `nguoiDung.tieuDe` | Có |
| Mô tả dưới tiêu đề | Tài khoản của đơn vị: tạo mới, gán vai trò, khoá và đặt lại mật khẩu. | `nguoiDung.moTa` | Có |
| Nút chính — "Thêm mới" không `…`: ngoại lệ có tên của bảng dịch hàng 42 (người dùng chốt 2026-11-17); hộp thoại nó mở nêu "Thêm người dùng" ở tiêu đề. Cùng khoá cho nút của trạng thái rỗng lần đầu | Thêm mới | `nguoiDung.hanhDong.them` | Có |
| Ô tìm — một khoá cho `search.placeholderKey` của `Toolbar`, đồng thời là tên truy cập | Tìm theo tên đăng nhập, họ tên hoặc email | `nguoiDung.timKiem.nhan` | Có |
| Nhãn hai trường lọc trong `Filter` — nhìn thấy, `<label>` thật | Vai trò · Trạng thái | `nguoiDung.loc.vaiTro` · `nguoiDung.loc.trangThai` | Có |
| Nút lọc · nhãn đọc lên khi có điều kiện (dùng chung mọi màn danh sách có lọc) | Bộ lọc · Bộ lọc, {{soLuong}} điều kiện đang bật | `chung.loc.nutLoc` · `chung.loc.nutLocCoDieuKien` | Có |
| Tiêu đề `Filter` | Lọc người dùng | `nguoiDung.loc.tieuDe` | Có |
| Ba nút chân `Filter` — chữ của chính component | Xoá hết · Huỷ · Áp dụng | `chung.loc.xoaHet` · `chung.huy` · `chung.loc.apDung` | Có |
| Mục Cài đặt bảng — tên truy cập, tooltip, tiêu đề hộp; chữ trong hộp theo [Toolbar.md](../Components/Toolbar.md) §Khoá i18n | Cài đặt bảng | `chung.thanhCongCu.cot` | Có |
| Mục Xuất — nhãn (tên truy cập, tooltip của nút chỉ icon, mục trong menu `…`) · chú giải (chế độ chọn) · lý do vô hiệu khi 0 dòng (nối sau nhãn ở tooltip) | Xuất · Xuất theo bộ lọc hiện tại · Không có dòng nào để xuất. | `chung.thanhCongCu.xuat` · `chung.thanhCongCu.xuatGoiYBoLoc` · `chung.thanhCongCu.xuatTrong` | Có |
| Toast xuất xong | Đã xuất danh sách người dùng. | `nguoiDung.xuat.thanhCong` | Có |
| Tên cột hành động (ẩn thị giác) — do `DataGrid` đặt | Thao tác | `chung.luoi.thaoTac` | Có |
| `aria-label` nút Sửa ở dòng | Sửa người dùng {{tenDangNhap}} | `nguoiDung.hanhDong.suaDong` | Có |
| `aria-label` nút ⋯ ở dòng | Hành động khác cho người dùng {{tenDangNhap}} | `nguoiDung.menu.moMenu` | Có |
| Mục menu dòng — cùng câu với menu ở màn chi tiết | Khoá tài khoản · Mở khoá · Buộc đăng xuất… · Đặt lại mật khẩu. Khoá `nguoiDung.hanhDong.ganVaiTro` bỏ cùng hộp gán (ADR-0159) | `nguoiDung.hanhDong.khoa` · `nguoiDung.hanhDong.moKhoa` · `nguoiDung.hanhDong.buocDangXuat` · `nguoiDung.hanhDong.datLaiMatKhau` | Thêm (`buocDangXuat`) |
| Mục "Xoá" — menu dòng, menu đầu trang chi tiết, và nhãn nút hàng loạt Xoá (kiêm nhãn nút xác nhận hàng loạt). Nhãn người dùng chốt 2026-11-17 | Xoá | `nguoiDung.hanhDong.xoa` | Có |
| Nhãn nút hàng loạt Khoá · Mở khoá (kiêm nhãn nút xác nhận) — dùng lại hai khoá có sẵn của hàng trên, không khoá mới | Khoá tài khoản · Mở khoá | `nguoiDung.hanhDong.khoa` · `nguoiDung.hanhDong.moKhoa` | Có |
| Placeholder ô chọn vai trò (ô lọc, hộp tạo, hộp sửa) | Gõ tên vai trò để tìm | `nguoiDung.vaiTro.goiYTim` | Có |
| `Alert` hộp tạo khi đơn vị chưa có vai trò · liên kết | Đơn vị chưa có vai trò nào. Tạo vai trò và tick quyền trước, rồi mới tạo người dùng. · Thêm vai trò | `nguoiDung.form.chuaCoVaiTro` · `nguoiDung.form.themVaiTro` | Thêm |
| Ô "Vai trò" của tài khoản mang cờ quản trị đơn vị (hộp sửa, phần Vai trò của trang chi tiết) | Toàn quyền — quản trị đơn vị — câu của [users.md](../../contracts/users.md) §7, ADR-0159 quyết định 14 | `nguoiDung.vaiTro.toanQuyen` | Thêm |
| Dòng phụ kết quả tìm — vai trò hệ thống | Vai trò hệ thống | `vaiTro.loai.heThong` | Có |
| Khối lỗi cạnh ô chọn vai trò — lỗi tìm thuộc lớp xuyên suốt (chi tiết và `traceId` ở toast) · nút | Không tìm được vai trò. · Thử lại | `vaiTro.tim.loi` · `chung.thuLai` | Có |
| ~~Chip đơn vị hiện hành~~ và ~~lý do không gỡ được~~ — màn không còn vẽ chip này (người dùng chốt 2026-11-17); hai khoá còn trong `vi.json` cho chip chỉ đọc của dự án hạ nguồn | Đơn vị: {{tenDonVi}} · Danh sách chỉ gồm dữ liệu của đơn vị bạn đang đăng nhập. | `chung.loc.donViHienHanh` · `chung.loc.lyDoDonVi` | Không dùng |
| Lựa chọn lọc trạng thái | Tất cả · Hoạt động · Đã khoá | `nguoiDung.trangThai.tatCa` · `nguoiDung.trangThai.hoatDong` · `nguoiDung.trangThai.daKhoa` | Có |
| `caption` bảng (ẩn) — truyền vào input `label` của `DataGrid` | Danh sách người dùng | `nguoiDung.bang.caption` | Có |
| Câu đọc lên của lưới (vùng báo kết quả duy nhất) và của thanh phân trang | Do `core-data-grid` đọc từ `chung.luoi.*`, `core-pagination` từ `chung.phanTrang.*`; màn không khai lại, không đặt vùng `aria-live` | `chung.luoi.ketQua` · `chung.luoi.khongCoKetQua` · `chung.luoi.khongTaiDuoc` · `chung.phanTrang.*` | Có |
| Cột | Tên đăng nhập · Họ tên · Email · Vai trò · Trạng thái · Ngày tạo | `nguoiDung.cot.tenDangNhap` · `nguoiDung.cot.hoTen` · `nguoiDung.cot.email` · `nguoiDung.cot.vaiTro` · `nguoiDung.cot.trangThai` · `nguoiDung.cot.ngayTao` | Có |
| Ô vai trò rỗng | Chưa có vai trò | `nguoiDung.vaiTro.chuaCo` | Có |
| Ô vai trò từ hai vai trò — chữ thu gọn sau nhãn đầu (nhìn thấy; trình đọc bỏ qua) · chữ ẩn thị giác cho trình đọc màn hình (`{{conLai}}` là các vai trò còn lại, nối bằng `coreList`) (lượt 2026-11-23) | +{{n}} · và {{conLai}} | `nguoiDung.vaiTro.themN` · `nguoiDung.vaiTro.conLaiDoc` | Thêm |
| Liên kết ở ô tên đăng nhập | {{tenDangNhap}} — dữ liệu, tự mô tả; không `aria-label` riêng | — | — |
| Tiêu đề hộp tạo (`title` của `core-dialog`; khoá có sẵn) | Thêm người dùng | `nguoiDung.form.tieuDeTao` | Có |
| Nhãn trường | Tên đăng nhập · Email · Họ tên · Mật khẩu tạm · Vai trò | `nguoiDung.form.tenDangNhap` · `nguoiDung.form.email` · `nguoiDung.form.hoTen` · `nguoiDung.form.matKhauTam` · `nguoiDung.form.vaiTro` | Có |
| Gợi ý mật khẩu tạm (dùng chung với [20-don-vi.md](./20-don-vi.md)) | Mật khẩu tạm phải đạt chính sách mật khẩu của hệ thống. Người nhận phải đổi nó ở lần đăng nhập đầu. — câu tĩnh, không chép số của chính sách | `xacThuc.matKhauTam.goiY` | Có |
| Nút hiện/ẩn mật khẩu tạm (hộp tạo, hộp đặt lại; dùng chung với [01-dang-nhap.md](./01-dang-nhap.md)) | Hiện mật khẩu ↔ Ẩn mật khẩu | `xacThuc.matKhau.hien` · `xacThuc.matKhau.an` | Có |
| Hai nút phụ của ô mật khẩu tạm (hộp tạo, hộp đặt lại; dùng chung với [20-don-vi.md](./20-don-vi.md)) | Tạo mật khẩu · Sao chép · Đã sao chép (nhãn của "Sao chép" khoảng 2 giây sau khi bấm); câu cho trình đọc màn hình: Đã sao chép mật khẩu | `chung.matKhauTam.tao` · `chung.matKhauTam.saoChep` · `chung.matKhauTam.daSaoChep` · `chung.matKhauTam.daSaoChepThongBao` | Có |
| Nút ở chân hộp tạo — "Tạo người dùng" đứng trước | Huỷ · Tạo người dùng | `chung.huy` · `nguoiDung.form.xacNhanTao` | Có |
| Hộp xác nhận rời hộp tạo khi form đã đổi (chữ `chung.roiBieuMau.*`, giữ nguyên) | Rời khỏi biểu mẫu khi chưa lưu? · Thay đổi của bạn sẽ mất nếu rời đi. · Rời khỏi · Ở lại | `chung.roiBieuMau.tieuDe` · `chung.roiBieuMau.moTa` · `chung.roiBieuMau.roi` · `chung.roiBieuMau.o` | Có |
| Toast tạo thành công (nhắc bước chuyển mật khẩu của [N1](../../luong/N1-tao-nguoi-dung-moi.md)) | Đã tạo tài khoản {{tenDangNhap}}. Chuyển mật khẩu tạm cho người dùng. — vế "gán vai trò nếu chưa gán" bỏ vì vai trò nay bắt buộc lúc tạo | `nguoiDung.thongBao.taoThanhCong` | Có — đổi câu |
| Rỗng — chưa có người dùng | Chưa có người dùng nào · Thêm người dùng đầu tiên của đơn vị. | `nguoiDung.trong.tieuDe` · `nguoiDung.trong.moTa` | Có |
| Rỗng — lọc không ra (điều kiện đang lọc vẫn hiện ở vùng chip của Toolbar) | Không có người dùng nào khớp bộ lọc hiện tại · Đổi từ khoá hoặc xoá bộ lọc để xem lại toàn bộ danh sách. | `nguoiDung.khongKetQua.tieuDe` · `nguoiDung.khongKetQua.moTa` | Có |
| Tiêu đề khối lỗi tải danh sách | Không tải được danh sách người dùng | `nguoiDung.loi.taiThatBai` | Có |
| Thân khối lỗi tải | Không có — request danh sách không mang `MAN_TU_HIEN_LOI`, câu và `traceId` ở hộp thông báo lỗi của interceptor | — | — |
| Nút thử lại · nút xoá bộ lọc | Thử lại · Xoá bộ lọc | `chung.thuLai` · `chung.xoaBoLoc` | Có |
| Không có quyền xem danh sách — tiêu đề · mô tả | Bạn không có quyền xem danh sách người dùng. · Liên hệ quản trị đơn vị để được cấp quyền xem người dùng. | `nguoiDung.loi.khongCoQuyen` · `nguoiDung.loi.khongCoQuyenMoTa` | Có |
| Hộp xác nhận Khoá hàng loạt — tiêu đề (`confirmKey`; `{{n}}` do `Toolbar` điền) | Khoá {{n}} tài khoản đã chọn? | `nguoiDung.hangLoat.khoa.tieuDe` | Có |
| Hộp xác nhận Khoá hàng loạt — mô tả hậu quả (`confirmMessageKey`; chuyển thẳng vào `message` của `DialogService.confirm`; người dùng chốt 2026-11-17) | Tài khoản bị khoá không đăng nhập được tới khi được mở khoá. | `nguoiDung.hangLoat.khoa.moTa` | Có |
| Hộp xác nhận Xoá hàng loạt — tiêu đề (`confirmKey`; bỏ cụm "Không khôi phục được." — nay ở mô tả) | Xoá {{n}} tài khoản đã chọn? | `nguoiDung.hangLoat.xoa.tieuDe` | Có |
| Hộp xác nhận Xoá hàng loạt — mô tả hậu quả (`confirmMessageKey`; người dùng chốt 2026-11-17) | Tài khoản bị xoá không khôi phục được; tên đăng nhập không dùng lại được. | `nguoiDung.hangLoat.xoa.moTa` | Có |
| Từ chỉ việc, điền vào `{{viec}}` của các câu kết quả bên dưới (chữ thường) | khoá · mở khoá · xoá | `nguoiDung.hangLoat.viec.khoa` · `nguoiDung.hangLoat.viec.moKhoa` · `nguoiDung.hangLoat.viec.xoa` | Có |
| Toast — mọi mục hàng loạt thành công | Đã {{viec}} {{n}} tài khoản. | `nguoiDung.hangLoat.thanhCong` | Có |
| Hộp kết quả, một phần — tiêu đề (`{{thanhCong}}/{{tong}}`) | Đã {{viec}} {{thanhCong}}/{{tong}} tài khoản | `nguoiDung.hangLoat.motPhan.tieuDe` | Có |
| Hộp kết quả, không mục nào — tiêu đề | Không {{viec}} được tài khoản nào | `nguoiDung.hangLoat.khongMuc.tieuDe` | Có |
| Hộp kết quả — thân khi mọi mục hỏng cùng một lý do (`{{loi}}` = số mục hỏng; `{{lyDo}}` = câu `loi.<mã>`) | {{loi}} tài khoản không {{viec}} được: {{lyDo}} | `nguoiDung.hangLoat.loi.motLyDo` | Có |
| Hộp kết quả — thân khi có nhiều lý do (`{{soLyDo}}` = số mã lỗi khác nhau) | {{loi}} tài khoản không {{viec}} được, với {{soLyDo}} lý do khác nhau. Xem chi tiết bên dưới. | `nguoiDung.hangLoat.loi.nhieuLyDo` | Có |
| Hộp kết quả — một dòng ở phần chi tiết (mã theo dõi dùng `chung.thongBao.maTheoDoi`) | {{tenDangNhap}} — {{lyDo}} | `nguoiDung.hangLoat.loi.dong` | Có |
| Hộp xác nhận Xoá một người dùng — tiêu đề | Xoá tài khoản {{tenDangNhap}}? | `nguoiDung.xoa.tieuDe` | Có |
| Hộp xác nhận Xoá — mô tả hậu quả (theo [users.md](../../contracts/users.md) §10) | Tài khoản sẽ không đăng nhập được, mất mọi vai trò và biến khỏi danh sách; phiên đang mở bị chấm dứt ở thao tác kế tiếp của người đó. Tên đăng nhập không dùng lại được, email thì dùng lại được. Không khôi phục được qua giao diện. | `nguoiDung.xoa.moTa` | Có |
| Hộp xác nhận Xoá — nút xác nhận (nút `danger`); nút Huỷ dùng `chung.huy` | Xoá tài khoản | `nguoiDung.xoa.xacNhan` | Có |
| Toast — xoá một người dùng thành công (danh sách và chi tiết) | Đã xoá tài khoản {{tenDangNhap}}. | `nguoiDung.thongBao.xoaThanhCong` | Có |
| Lý do vô hiệu của *Xuất N* khi chọn trên 100 dòng — câu do [Toolbar.md](../Components/Toolbar.md) giữ (mục *Khoá i18n*), màn không khai lại | Câu ở Toolbar.md | `chung.thanhCongCu.xuatVuotTran` | Có |
| Câu của mã lỗi mới, trong catalog `loi.<mã>` — `CORE.USER.CANNOT_DELETE_SELF` | Không thể tự xoá tài khoản của chính mình. | `loi.CORE.USER.CANNOT_DELETE_SELF` | Có |
| — `CORE.USER.DELETE_TARGET_FORBIDDEN` | Bạn không đủ quyền để xoá tài khoản này. | `loi.CORE.USER.DELETE_TARGET_FORBIDDEN` | Có |
| — `CORE.USER.DELETE_FAILED` | Thao tác xoá thất bại. | `loi.CORE.USER.DELETE_FAILED` | Có |
| — `CORE.VALIDATION.DUPLICATE_ITEMS` (không gặp qua giao diện: lưới giữ khoá duy nhất) | Danh sách có mục trùng lặp. | `loi.CORE.VALIDATION.DUPLICATE_ITEMS` | Có |
| — `CORE.EXPORT.NO_SELECTED_ROWS` | Các dòng đã chọn không còn trong danh sách nên không có gì để xuất. | `loi.CORE.EXPORT.NO_SELECTED_ROWS` | Có |

Chữ của `ViewManager` (nút "Tiêu chuẩn", dấu "\*" của chế độ xem đã sửa, ba mục menu, hộp "Lưu", hộp "Quản lý", câu trạng thái) nằm ở bảng khoá của spec đó; chữ của hộp Cài đặt bảng ở [Toolbar.md](../Components/Toolbar.md) — màn không viết lại chữ nào, không truyền `count`, `itemLabel` (*Cần chốt* 4).

**Từ 2026-11-18** ô nào của hai bảng *Mã lỗi → chỗ hiện* ghi "hộp thông báo lỗi" hay "hộp cảnh báo" **của interceptor** cho lỗi hay cảnh báo thường đọc theo [fe-api-client.md](../../quy-uoc/fe-api-client.md) §2.2, đoạn *Kênh hiện lỗi*: toast đỏ cho lỗi thường, toast vàng cho xung đột ghi, quá tần suất; hộp thông báo chỉ còn cho lỗi nặng; 401 không hiện gì. Ô đã sửa cụ thể thì ghi 2026-11-18; ô chưa sửa (kết quả hàng loạt một phần, `VALIDATION.FAILED` không gặp qua giao diện) đọc theo câu này.

Mã lỗi → chỗ hiện (câu sống ở `loi.<mã>`; lỗi của hộp không vào được ô nào → `Alert` `danger` đầu thân hộp, câu nào do [fe-ui-conventions.md](../../quy-uoc/fe-ui-conventions.md) §6.2 quyết):

| Mã | Endpoint | Hiện ở |
| --- | --- | --- |
| `CORE.VALIDATION.FAILED` — `Page` / `PageSize` / `SortBy` / `SearchText` / `Status` | danh sách, xuất | Danh sách: `errorTemplate` của `core-data-grid`. Lỗi tham số truy vấn không gắn vào ô nào: ô tìm và panel chỉ sinh giá trị hợp lệ, nên chỉ gặp khi URL bị sửa tay hay ô tìm quá 200 ký tự (*Cần chốt*). Xuất: toast của interceptor |
| `CORE.USER.ROLE_NOT_FOUND` | danh sách, xuất (`roleId` trên URL hay trong chế độ xem) | `errorTemplate`, nút "Xoá bộ lọc" thay cho "Thử lại" |
| `CORE.AUTH.FORBIDDEN` | danh sách | `errorTemplate` biến thể `no-permission`, không nút; đường chung vẫn chạy — toast, làm mới tập quyền và menu ([fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §8) |
| `CORE.AUTH.FORBIDDEN` | xuất | Toast của interceptor; làm mới tập quyền nên nút Xuất biến mất |
| `CORE.RATE_LIMIT.EXCEEDED` (429) | danh sách | `errorTemplate` như lỗi tải chung, nút "Thử lại"; câu "Thử lại sau {{RetryAfterSeconds}} giây" ở toast của interceptor — số giây từ header `Retry-After` |
| `CORE.RATE_LIMIT.EXCEEDED` (429) | xuất, ghi, tra vai trò | Xuất: toast. Hộp form: `Alert` `danger` đầu thân hộp mang số giây (request tắt toast, không toast chồng), hộp giữ mở. Tra vai trò: khối lỗi cạnh ô |
| `CORE.EXPORT.TOO_MANY_ROWS` | xuất | Toast `danger` của interceptor, câu nêu `RowCount` và `MaxRows` và gợi ý siết bộ lọc |
| `CORE.ROLE.NOT_FOUND` · mọi mã khác, kể cả mất kết nối | tra tên vai trò theo `roleId` | Không vẽ chip; không toast — cùng sự cố, request danh sách nhận `CORE.USER.ROLE_NOT_FOUND` và đi dòng trên |
| Mọi mã, kể cả mất kết nối | nạp chế độ xem (`GET /list-views/…`) | Không báo gì: nút vẫn "Tiêu chuẩn", danh sách dùng được; chỉ lớp xuyên suốt toast |
| `CORE.LIST_VIEW.LIMIT_REACHED` · `CORE.CONCURRENCY.CONFLICT` · `CORE.VALIDATION.FAILED` · mọi mã khác | lưu chế độ xem (`PUT /list-views/…`) | Vùng `role="status"` của `ViewManager`, câu `chung.cheDoXem.khongLuuDuoc`; trùng tên hay tên trống thì lỗi hiện tại ô tên của hộp "Lưu" |
| `CORE.VALIDATION.FAILED` — `UserName` / `Email` / `FullName` / `TempPassword` / `RoleIds` | tạo | Dòng lỗi dưới ô tương ứng (`FormField` `error`) |
| `CORE.USER.USERNAME_RESERVED` — trong `fieldErrors["UserName"]` của `CORE.VALIDATION.FAILED` | tạo | Dòng lỗi dưới ô "Tên đăng nhập" |
| `CORE.USER.USERNAME_DUPLICATED` · `CORE.USER.EMAIL_DUPLICATED` | tạo | Dòng lỗi dưới ô "Tên đăng nhập" / "Email" — card khai `messageParams`, không khai `fieldErrors`; FE tự gắn mã vào ô |
| `CORE.USER.CREATE_FAILED` | tạo | Theo `fieldErrors`; khoá không khớp → `Alert` trong hộp ([09-forms-validation.md](../../wiki-core/fe/09-forms-validation.md) §4.3) |
| `CORE.VALIDATION.FAILED` — `fieldErrors["RoleIds"]` mã `CORE.VALIDATION.REQUIRED` · `CORE.VALIDATION.MAX_ITEMS` | tạo | Dòng lỗi dưới ô "Vai trò" ([users.md](../../contracts/users.md) §5) |
| `CORE.USER.DUPLICATE_ROLE_ENTRY` | tạo | `Alert` `danger` — lỗi dựng payload của FE (`Combobox` không cho trùng khoá), không gắn vào ô |
| `CORE.USER.ROLE_NOT_FOUND` | tạo | `Alert` `danger` trong hộp (không kèm `fieldErrors`) |
| `CORE.USER.ROLE_ESCALATION_FORBIDDEN` | tạo | `Alert` `danger` trong hộp, hộp giữ nguyên. Mã 403 nghiệp vụ: interceptor không toast, màn tự hiện ([fe-api-client.md](../../quy-uoc/fe-api-client.md) §2.2) |
| Mọi mã, kể cả mất kết nối | tìm vai trò (ô chọn) | Khối lỗi cạnh ô: câu `dichLoiChoMan` (mất kết nối → `loi.CORE.CLIENT.NO_CONNECTION`); lớp xuyên suốt → `vaiTro.tim.loi` |
| `CORE.AUTH.FORBIDDEN` | mọi endpoint khác | Đường chung: toast, làm mới tập quyền và menu ([fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §8) |
| `CORE.USER.NOT_FOUND` · `CORE.USER.CANNOT_LOCK_SELF` · `CORE.USER.SYSTEM_ROLE_LOCK_FORBIDDEN` · `CORE.USER.LOCK_FAILED` · `CORE.USER.CANNOT_DELETE_SELF` · `CORE.USER.DELETE_TARGET_FORBIDDEN` · `CORE.USER.DELETE_FAILED` · `CORE.CONCURRENCY.CONFLICT` — trong `items[].error` | `bulk-lock`, `bulk-unlock`, `bulk-delete` (mã của mục, [users.md](../../contracts/users.md) §13) | Không phải lỗi HTTP: gom vào hộp thông báo kết quả (mục *Hành động hàng loạt, Xoá và Xuất theo dòng đã chọn*), nhóm theo mã, câu `loi.<mã>`; mục hỏng giữ trong lựa chọn |
| `CORE.VALIDATION.FAILED` — `Items`: `CORE.VALIDATION.REQUIRED` · `MAX_ITEMS` · `DUPLICATE_ITEMS` | `bulk-*` | Hộp thông báo lỗi của interceptor; không mục nào chạy. Không gặp qua giao diện — màn chặn trước (≥ 1 dòng, ≤ 100, khoá duy nhất) |
| `CORE.AUTH.FORBIDDEN` · `CORE.RATE_LIMIT.EXCEEDED` (429) · mọi mã khác kể cả mất kết nối | `bulk-*` | `FORBIDDEN` hộp thông báo, 429 toast vàng (câu kèm số giây), mọi mã khác theo [`fe-api-client.md`](../../quy-uoc/fe-api-client.md) §2.2, đoạn *Kênh hiện lỗi* (2026-11-18); lựa chọn giữ nguyên, nút hết `busy`, không tải lại — trừ mất kết nối: tải lại giữ trang, giữ lựa chọn (mục *Hành động hàng loạt…*, đoạn *Lỗi của cả request*). `FORBIDDEN` còn đường chung: làm mới tập quyền, nút biến mất ở lần vẽ sau |
| `CORE.VALIDATION.FAILED` — `Ids`: `CORE.VALIDATION.MAX_ITEMS` · `DUPLICATE_ITEMS` · `FORMAT` | xuất có `ids` | Hộp thông báo lỗi của interceptor (request xuất không mang `MAN_TU_HIEN_LOI`). Không gặp qua giao diện — nút *Xuất N* vô hiệu trên 100, lưới giữ khoá duy nhất, `ids` không đi cùng tham số lọc |
| `CORE.EXPORT.NO_SELECTED_ROWS` | xuất có `ids` | Toast đỏ, câu `loi.CORE.EXPORT.NO_SELECTED_ROWS`; rồi bỏ chọn tất cả và tải lại giữ trang — mục *Xuất theo dòng đã chọn* |
| `CORE.USER.NOT_FOUND` | xoá một dòng (danh sách) | Lỗi trong `core-dialog-confirm` (`error`), hộp không tự đóng; đóng hộp thì tải lại danh sách giữ trang và bỏ id đó khỏi lựa chọn — tài khoản đã bị xoá nơi khác, kết quả đã đạt |
| `CORE.USER.CANNOT_DELETE_SELF` · `CORE.USER.DELETE_TARGET_FORBIDDEN` · `CORE.USER.DELETE_FAILED` | xoá một dòng (danh sách) | Lỗi trong `core-dialog-confirm`, hộp không tự đóng. `CANNOT_DELETE_SELF` chỉ gặp khi `id` phiên lệch dòng — mục không vẽ cho chính mình |
| `CORE.CONCURRENCY.CONFLICT` (409) | xoá một dòng (danh sách) | Toast vàng (2026-11-18; trước đó hộp cảnh báo `MessageBox.warning`) — cùng câu —, đóng hộp xác nhận, tải lại danh sách giữ trang; xoá không mang `version`, gửi lại được ([users.md](../../contracts/users.md) §10) |
| `CORE.RATE_LIMIT.EXCEEDED` (429) | xoá một dòng (danh sách) | Lỗi trong `core-dialog-confirm` mang số giây (request tắt toast), hộp giữ mở |

### Trạng thái

Màn danh sách có đủ chỗ hiện cho từng ca; mỗi ca nói rõ **hiện gì** và **ai báo cho trình đọc màn hình**. Vùng `role="status"` duy nhất báo kết quả danh sách là của `core-data-grid`; màn không đặt vùng `aria-live` nào cho kết quả. Lưới giữ trạng thái trong một biến `state` ([DataGrid.md](../Components/DataGrid.md) mục *Trạng thái*): `loading-first` · `loading` · `ready` · `empty` · `empty-filtered` · `error`; không ca nào đổi kích thước hay vị trí của khung lưới, Toolbar và Pagination.

- **mặc định** (`ready`): bảng có các dòng của trang; Pagination hiện số trang, cỡ trang, dòng "a–b / N"; thao tác dòng luôn hiện; `ViewManager` hiện tên chế độ xem đang dùng, không câu đếm.
- **đang tải:**
  - *lần đầu* — `loading-first`: `<table>` mang `aria-busy="true"`; hàng giữ chỗ ([Skeleton.md](../Components/Skeleton.md)) trong vùng cuộn; tiêu đề cột giữ nguyên. Toolbar bấm và gõ được; nút chế độ xem hiện ngay. URL không mang truy vấn thì lần tải chờ chế độ xem mặc định áp xong.
  - *đổi trang, đổi cỡ trang, sắp xếp, tìm, lọc, đổi chế độ xem* — `loading`: giữ dòng cũ, mờ tới `--core-opacity-busy`, không skeleton; nút của Pagination `aria-disabled`, chỉ số trang giữ trang cũ tới khi dữ liệu mới về; bảng không nhảy.
  - *ô chọn vai trò trong panel chờ kết quả* — `Combobox` `loading` của riêng trường đó, ô **không** bị khoá.
  - *đang xuất* — mục Xuất `busy`, không khoá phần còn lại.
- **rỗng — chưa có người dùng nào** (`empty`): `EmptyState` `first-use` cỡ md, nút primary "Thêm mới" (cùng điều kiện với nút chính của Toolbar); Pagination giữ khung. Trên dữ liệu hợp lệ ca này không xảy ra (người xem luôn là một người dùng của đơn vị) — vẫn khai để màn không trắng khi dữ liệu lệch.
- **rỗng — lọc không ra kết quả** (`empty-filtered`, máy chủ lọc, 0 dòng): `EmptyState` `no-results`, nút secondary "Xoá bộ lọc"; **không** mời tạo mới. Vùng chip của Toolbar giữ nguyên để người dùng thấy điều kiện nào đang chặn.
- **lỗi — tải hỏng chung** (`error`): `errorTemplate`: `EmptyState` `error` cỡ md, tiêu đề `nguoiDung.loi.taiThatBai`, nút secondary "Thử lại" (phát `retry`; tải lại giữ trang đang xem — `reload({ keepPage: true })`); các dòng của lần tải trước biến mất, tiêu đề cột giữ nguyên; Pagination giữ khung, vô hiệu. Câu nguyên nhân và `traceId` ở hộp thông báo lỗi của lớp xuyên suốt (Q3).
- **lỗi — `ROLE_NOT_FOUND`:** như trên nhưng nút là "Xoá bộ lọc" — thử lại cùng điều kiện sẽ lỗi mãi.
- **lỗi — không có quyền (403):** `EmptyState` `no-permission` cỡ md, câu nói không có quyền xem và xin quyền ở đâu, không nút. Hết phiên đi đường chung ([00-khung-ung-dung.md](./00-khung-ung-dung.md)).
- **lỗi — quá tần suất (429):** khối lỗi chung nút "Thử lại"; câu thử lại kèm số giây ở hộp thông báo của lớp xuyên suốt (Q3).
- **trang vượt trang cuối:** URL mang `page` quá số trang (dữ liệu co lại giữa hai lần xem, hay URL sửa tay) — store tải trang cuối có dữ liệu một lần, ghi URL bằng `replaceUrl`; người dùng không thấy lỗi hay trang rỗng (ADR-0145 quyết định 4).
- **kiểm tra dữ liệu:** trong hộp tạo — lỗi từng ô ở thông điệp trạng thái của ô, lỗi còn lại ở `Alert` đầu thân hộp; sửa ô đang lỗi thì lỗi server của ô đó biến mất; bấm "Tạo người dùng" hai lần chỉ tạo một bản ghi. Ô tên của hộp "Lưu chế độ xem" báo trống hay trùng tại ô. Ô tìm và panel lọc không có lỗi theo ô — hai nơi chỉ sinh giá trị hợp lệ.
- **chế độ xem:** dấu "\*" khi điều kiện, sắp xếp, cột hay cỡ trang lệch chế độ xem đã lưu; "Lưu" khoá kèm lý do khi đang xem chế độ xem chuẩn hay chưa sửa gì.
- **chọn dòng và hành động hàng loạt** *(🚧, ADR-0154)* — mục *Hành động hàng loạt, Xoá và Xuất theo dòng đã chọn* nói chi tiết; mỗi ca nói rõ lưới, Toolbar và lựa chọn thế nào, không ca nào đổi cỡ hay vị trí khung lưới, Toolbar, Pagination:
  - *chưa chọn* — cột chọn hiện, ô chọn trống; ba nút hàng loạt hiện nhưng vô hiệu kèm lý do; Toolbar ở chế độ thường.
  - *đang chọn* — Toolbar đổi nội dung sang chế độ chọn, **cùng chiều cao**; số đã chọn đọc ở vùng `role="status"` duy nhất của lưới; chọn giữ qua đổi trang, đổi cỡ trang, đổi sắp xếp; đổi từ khoá hay bộ lọc thì bỏ chọn kèm toast `chung.luoi.daBoChon`.
  - *đang chạy* — `busy` của đúng nút đã bấm (hộp xác nhận đã đóng): spinner, bề rộng nút giữ, bấm lặp bị bỏ qua; lưới, lựa chọn và Pagination không khoá; thay đổi lựa chọn lúc này không ảnh hưởng request đã gửi. Một request nên không có tiến độ từng mục; thời gian một lô 100 mục chưa đo (ADR-0154), lô chậm thì nút `busy` lâu hơn.
  - *thành công hết* — toast; chế độ chọn kết thúc (không còn dòng chọn); danh sách tải lại giữ trang — dòng vừa khoá, mở khoá có thể rời trang nếu đang lọc theo trạng thái (dòng *Đóng hộp thì focus…* của bảng *Quyết định cho hành động dòng* áp dụng), dòng vừa xoá biến khỏi danh sách; trang trống thì lùi về trang cuối có dữ liệu (mục *trang vượt trang cuối* ở trên).
  - *thành công một phần, hay không mục nào* — hộp thông báo kết quả; mục hỏng ở lại trong lựa chọn nên chế độ chọn **còn** (đếm đúng số mục hỏng); danh sách tải lại giữ trang.
  - *lỗi cả request* — hộp thông báo lỗi; lựa chọn giữ, không tải lại — trừ mất kết nối: tải lại giữ trang, lựa chọn vẫn giữ.
  - *danh sách rỗng, đang tải lần đầu, lỗi tải* — không có dòng để chọn nên không vào chế độ chọn; ba nút hàng loạt vô hiệu như ca *chưa chọn*; `empty`, `empty-filtered`, `error` của lưới giữ nguyên như đã mô tả ở trên.
  - *người xem chỉ có `core.user.export`* — cột chọn **có** (`export.bySelection`), không nút hàng loạt; chế độ chọn chỉ còn *Xuất N* (người dùng chốt 2026-11-17).
  - *người xem không có khoá nào của ba mục hàng loạt và không có `core.user.export`* — không cột chọn, không nút hàng loạt; bố cục như trước lượt này.

### Responsive

| Điều kiện | Hành vi |
| --- | --- |
| Mọi bề rộng | Tiêu đề và mô tả ở đầu vùng nội dung (`placement="content"`). Toolbar và Pagination gộp theo truy vấn **vùng chứa** của chính chúng, không theo viewport ([Toolbar.md](../Components/Toolbar.md) và [Pagination.md](../Components/Pagination.md) mục *Responsive*) |
| Toolbar rộng | Trái: ô tìm, Bộ lọc, chế độ xem, chip điều kiện (không chip đơn vị); phải: Xuất (chỉ icon), Cài đặt bảng, vạch ngăn, nút "Thêm mới" — một hàng, không xuống dòng |
| Toolbar hẹp | Xuất và ba nút hàng loạt (chế độ thường) gộp vào menu "…"; ô tìm, Bộ lọc, Cài đặt bảng, nút chính ở lại. Hẹp hơn nữa: nút "Thêm mới" chỉ còn icon, giữ tên truy cập đầy đủ; ô tìm co lại; chip tràn thì "+n", không xuống hàng |
| Toolbar ở chế độ chọn *(🚧)* | Một hàng, không xuống dòng ([Toolbar.md](../Components/Toolbar.md) mục *Responsive*): ≤ 700px nút của chế độ chọn chỉ còn icon (`locked`, `unlocked`, `delete`, `download`), chữ giữ làm tên truy cập — nên *Xuất N* và ba nút hàng loạt đều có icon; ghi chú của dải ẩn |
| Tổng bề rộng cột vượt khung | Cuộn ngang **trong vùng lưới**: cột "Tên đăng nhập" ghim trái, cột hành động ghim phải. Không cột nào bị ẩn, không dồn cột xuống dòng con. Người dùng muốn gọn thì bỏ cột ở Cài đặt bảng |
| Khung thấp hơn sàn vùng cuộn | `main` cuộn, vùng cuộn của lưới giữ sàn ([ListScreen.md](../Templates/ListScreen.md) §4) |
| < `$bp-xs` | Hộp thoại, kể cả hộp tạo, rộng bằng khung nhìn trừ hai lề |

Mọi thông tin trong dòng luôn nằm trong bảng; thông tin chỉ có ở màn chi tiết — chỉ trạng thái khoá chi tiết (`lockoutEnd`, `lockedByAdmin`), cờ buộc đổi mật khẩu và `isSystem` của vai trò. Không có thông tin nào của màn danh sách bị ẩn đi.

### Icon

Theo [Icons.md](../Icons.md) — tên ổn định (ADR-0144): `add` (Thêm), `search` (nút tìm ở ô tìm), `filter` (nút lọc), `decline` (gỡ chip), `clear-filter` (xoá bộ lọc), `refresh` (thử lại), `download` (Xuất), `table-column` (Cài đặt bảng), `show` · `hide` (hiện/ẩn "Mật khẩu tạm"). Cột hành động: `edit` (Sửa), `overflow` (nút tràn); mục menu dòng `locked` · `unlocked` · `key` như nút cùng tên ở màn chi tiết, "Gán vai trò" `role`, "Xoá" `delete`. Ba nút hàng loạt ở chế độ chọn: Khoá `locked`, Mở khoá `unlocked`, Xoá `delete`; *Xuất N* giữ `download`. Cột chọn do `DataGrid` tự vẽ, không icon. Icon sắp xếp ở tiêu đề do `DataGrid` tự mang, icon trang đầu, trang cuối, trước, sau do `Pagination` tự mang. Icon trạng thái của `Tag` do [Tag.md](../Components/Tag.md) tự mang. Icon đang tải của ô chọn vai trò do [Combobox.md](../Components/Combobox.md) tự mang.

### Ảnh màn hình

Chưa có ảnh nào.

### Cần chốt

- **Đã trả lời 2026-11-10 — kiến trúc sư** (dòng nhật ký *cầu nối trạng thái danh sách* và *`maxLength` của `Search`* ở [nhat-ky-quyet-dinh.md](../../adr/nhat-ky-quyet-dinh.md)): cầu nối `FilterState` ↔ `ListStateStore` và áp chế độ xem bằng một lần ghi URL — [fe-architecture.md](../../quy-uoc/fe-architecture.md) §2.8 luật 11, 12, [Filter.md](../Components/Filter.md) *Cần chốt* 2, [ViewManager.md](../Components/ViewManager.md) *Cần chốt* 1; cột khi URL mang truy vấn — chế độ xem mặc định vẫn áp phần `columns`, hàng *Mở trang* ở mục *Chế độ xem đã lưu*; giới hạn độ dài ô tìm — input `maxLength` của [Search.md](../Components/Search.md), mặc định 200, màn này để mặc định.
- **Đã thay bằng Q2 2026-11-11 (Fiori) — khung form tạo:** form tạo nay là `Dialog` `md` (mục *Hộp thoại "Thêm người dùng"*). Câu trả lời trước đó: form tạo người dùng chuyển từ `Dialog` sang `Drawer` `md` theo quy tắc NXT 1–3 trường → `Dialog`, vừa phải → `Drawer`, dài → trang riêng; form sửa, gán vai trò, đặt lại mật khẩu giữ `Dialog`. Nghiệp vụ không đổi. Hàng *Form tạo người dùng: khung* của bảng đầu tệp đã dựng (đọc mã 2026-11-11); dòng ghi vào [nhat-ky-quyet-dinh.md](../../adr/nhat-ky-quyet-dinh.md) do phiên chính.
- **Đã chốt 2026-11-11 — chữ của hộp xác nhận rời biểu mẫu** (giữ nguyên khi khung đổi sang `Dialog`) (phiên chính, theo lời duyệt chung câu chữ và nguyên tắc component mới là nguồn; dòng nhật ký cùng ngày): dùng chữ từng đặt ở spec `Drawer` (nay đã rút) mục *Hành vi khi người dùng đóng* — tiêu đề "Rời khỏi biểu mẫu khi chưa lưu?", nút "Rời khỏi" và "Ở lại" — không dùng `chung.roiTrang.*` (người dùng không rời trang). Khoá `chung.roiBieuMau.*` đã có ở `src/FE/public/i18n/vi.json`; hộp tạo đọc nó qua `core-dialog-confirm` (đọc mã 2026-11-12) — không còn nợ.
- **Đã trả lời theo lời duyệt chung 2026-11-10** (không còn việc chờ): màn chọn `placement="content"` cho `PageHeader`, có mô tả — cùng chỗ đặt với [11-vai-tro.md](./11-vai-tro.md) và [20-don-vi.md](./20-don-vi.md) vì `topbar` chưa đo trên khung thật và mô tả là câu đã duyệt ([PageHeader.md](../Components/PageHeader.md) *Cần chốt* 2, [00-khung-ung-dung.md](./00-khung-ung-dung.md) *Cần chốt* 4); cả màn chi tiết cũng `content`; đường thứ hai của mọi hành động dòng có ở trang chi tiết ([Table.md](../Components/Table.md) *Cần chốt* 2 — mục Hành động dòng); ô "Trạng thái" có lựa chọn "Tất cả" (khoá `nguoiDung.trangThai.tatCa`); chỉ xuất `xlsx`; ca Khoá gặp `CONFLICT` → toast rồi tải lại, như ca Mở khoá.
- **Đã chốt 2026-11-12 (phiên chính chốt theo uỷ quyền) — Mở khoá `CORE.USER.NOT_FOUND`: không tải lại danh sách sau hộp lỗi.** Giữ hành vi hiện tại của mã (`state/hop-chi-tiet-nguoi-dung.store.ts`, nhánh `error` của `moKhoa`); vế "tải lại" bỏ khỏi spec — nghiệp vụ hiện tại thắng spec (ADR-0141 quyết định 42). Không còn việc chờ.
- **Chờ duyệt — lượt chuyển màn ADR-0152 (2026-11-16):**
  1. `pageSize` của chế độ xem mặc định khi URL đã mang truy vấn: ADR-0145 quyết định 5 không nói. Spec chọn URL thắng — `pageSize` đi cùng điều kiện dữ liệu, URL không có `pageSize` nghĩa là `20` (hàng *Mở trang* ở mục *Chế độ xem đã lưu*).
  2. **Đã giải quyết 2026-11-16:** `Toolbar` có `search.labelKey` tuỳ chọn, thiếu thì dùng `search.placeholderKey` ([Toolbar.md](../Components/Toolbar.md) mục *API*). Màn không khai `labelKey`, giữ một khoá `nguoiDung.timKiem.nhan` cho cả hai; `nguoiDung.timKiem.goiY` hết dùng. Muốn placeholder ngắn tách khỏi nhãn thì khai thêm `labelKey` và một khoá mới — không đổi API nữa.
  3. Nhãn và chú giải Xuất chuyển sang `chung.thanhCongCu.*`; hai câu có số lượng `nguoiDung.xuat.tatCa`, `nguoiDung.xuat.dangLoc` hết dùng — `Toolbar` không có chỗ cho nhãn mang số, chú giải nói phạm vi bằng chữ (ADR-0152 quyết định 6).
  4. **Đã trả lời 2026-11-16 — người dùng:** bỏ câu đếm ở hàng chế độ xem; `ViewManager` không nhận `count`, `itemLabel` — số bản ghi chỉ ở dòng *a–b / N* của `Pagination`.
  5. Cột `grow` là "Họ tên" (cùng cột co giãn với mẫu trưng bày của `DataGrid`); bề rộng từng cột do `frontend-expert` đặt theo nội dung, người dùng xem lại khi có màn thật.
  6. Lượt chuyển màn không thêm câu chữ mới: mọi khoá của mục *Danh sách* đã có ở `vi.json` (kiểm 2026-11-16), nên không ô nào mang tiền tố chờ duyệt. *(Nay không còn đúng — lượt ADR-0154 dưới đây thêm câu mới.)*
- **Đã chốt 2026-11-17 — lượt ADR-0154: hàng loạt, Xoá, Xuất theo dòng chọn.** Người dùng duyệt hết ("sửa sau khi xem trên màn"); H1–H7 đóng, không còn việc chờ. Nơi ghi từng điểm:
  - **H1 — câu chữ mới:** duyệt hết câu còn tiền tố chờ duyệt của lượt (hai tiêu đề xác nhận hàng loạt, câu kết quả, hộp xác nhận Xoá, toast xoá, năm câu mã lỗi mới, `chung.thanhCongCu.xuatVuotTran`) — tiền tố đã gỡ ở bảng *Câu chữ* và [Toolbar.md](../Components/Toolbar.md). Người dùng sửa chữ sau khi xem trên màn thật.
  - **H2 — nhãn nút hàng loạt:** "Khoá tài khoản" · "Mở khoá" · "Xoá" (dùng lại `nguoiDung.hanhDong.*`).
  - **H3 — mức hộp Khoá hàng loạt:** `warning` như Khoá từng dòng, không `danger`; chỉ Xoá là `danger`. Lệch ADR-0154 quyết định 8, ghi ở *Lịch sử quyết định* và [nhat-ky-quyet-dinh.md](../../adr/nhat-ky-quyet-dinh.md). Cách làm: `variant` của Khoá là `neutral`, `Toolbar` suy mức hộp từ `variant` ([Toolbar.md](../Components/Toolbar.md) mục *API*).
  - **H4 — hộp xác nhận có mô tả hậu quả:** `confirmMessageKey` của `ToolbarBulkAction`, hộp vẫn là component chung `DialogService.confirm`; câu của Khoá và Xoá ở bảng *Câu chữ*.
  - **H5 — `selectionSnapshot` mang tên đăng nhập:** giữ (mục *Tham số của lưới*).
  - **H6 — mất kết nối giữa lúc chạy `bulk-*`:** hộp lỗi của interceptor, tải lại danh sách giữ trang, giữ lựa chọn, không gửi lại tự động (đoạn *Lỗi của cả request*).
  - **H7 — người chỉ có `core.user.export`:** có cột chọn để dùng *Xuất N*: cột chọn hiện khi màn có hành động hàng loạt **hoặc** `export.bySelection` ([DataGrid.md](../Components/DataGrid.md) mục *Chọn nhiều dòng*, bảng phân quyền cuối tệp).
- **Bộ màu — lượt 2026-11-23, nhãn vai trò.** Ba câu đã chốt, một hướng tạm dừng (người dùng, 2026-11-23); việc chờ (câu chữ) người dùng duyệt 2026-12-04:
  1. 📐 **Tạm dừng — cách suy `n`:** người dùng chọn tông lưu trên vai trò, máy chủ cấp khi tạo, đổi ở hộp "Thêm vai trò" / "Sửa vai trò" ([11-vai-tro.md](./11-vai-tro.md)), rồi tạm dừng hướng đó cùng ngày, chưa bỏ — [DESIGN.md](../DESIGN.md) §2, đoạn *Chọn `n`*. Chưa có ADR, chưa có trường trong `roles[]` của [users.md](../../contracts/users.md) §3, §4. **Đã chốt (người dùng 2026-11-23):** trong lúc tạm dừng, nhãn vai trò tông `none` — [DESIGN.md](../DESIGN.md) §2, đoạn *Chọn `n`*.
  2. **Đã chốt — dòng từ hai vai trò:** nhãn vai trò đầu kèm chữ "+n"; rê chuột lên "+n" hiện đủ danh sách — qua lời chú ủy quyền của lưới với nguồn chữ `data-core-tooltip-text` ([Tooltip.md](../Components/Tooltip.md)), không gắn Tooltip vào từng ô. Người dùng bàn phím không mở được lời chú (ô lưới không nhận focus — cùng giới hạn với ô bị cắt, [DataGrid.md](../Components/DataGrid.md) *Cần chốt* 3); danh sách đủ có ở trang chi tiết, và trình đọc màn hình đọc chữ ẩn thị giác. Thứ tự: theo tên.
  3. **Đã chốt — tên vai trò dài:** xuống dòng trong viên, hàng lưới cao lên; cột Vai trò khai `wrap` ([DataGrid.md](../Components/DataGrid.md) mục *Kích thước*).
  4. **Đã duyệt 2026-12-04 (người dùng) — câu chữ:** chữ ẩn thị giác `nguoiDung.vaiTro.conLaiDoc` ở bảng *Câu chữ*.

## Chi tiết người dùng (`/quan-tri/nguoi-dung/:id`)

### Sơ đồ bố cục

```text
- Khung ứng dụng — 00-khung-ung-dung.md
  - main — đệm theo AppShell.md; cuộn dọc bình thường (không phải màn danh sách)
    - PageHeader placement="content" (mặc định) — đường dẫn, nút quay lại, tiêu đề, meta, hành động ở đầu vùng nội dung
      - [corePageBack] nút quay lại → /quan-tri/nguoi-dung kèm query param cũ (tuyến cha, không history.back)
      - đường dẫn "Người dùng" › {fullName} — mục "Người dùng" bấm được, trở về danh sách cũ; mục cuối là trang hiện tại
      - tiêu đề = fullName; [corePageMeta] Tag kiểu ObjectStatus cạnh tiêu đề, inverted (warning "Đã khoá" / success "Hoạt động")
      - [corePageActions]:
          nút tràn chỉ-icon ghost overflow → Menu, không tiêu đề (không vẽ khi không còn mục nào) — đứng TRƯỚC "Sửa":
            "Đặt lại mật khẩu" (core.user.reset-password) — không vẽ khi xem chính mình
            "Khoá tài khoản" khi isLocked = false (core.user.lock) — không vẽ khi xem chính mình
            "Mở khoá" khi isLocked = true (core.user.lock)
            "Buộc đăng xuất…" (core.user.lock; ADR-0160) — không vẽ khi xem chính mình
            — vạch ngăn, chỉ khi có mục "Xoá" —
            "Xoá" (core.user.delete) — MỚI, mục `danger` (icon delete, chữ --core-color-text-danger), Menu tự dồn cuối;
              không vẽ khi xem chính mình
            Bốn mục Đặt lại mật khẩu, Khoá, Buộc đăng xuất…, Xoá còn KHÔNG vẽ khi tài khoản đang xem mang hasPermissionBypass,
              TRỪ KHI người xem là tài khoản vận hành đang làm việc trong đơn vị (workingTenant = true); "Mở khoá" thì không bị chặn
          Button primary "Sửa" (core.user.update) — cuối hàng; hộp mang cả ô "Vai trò"
    - Alert tone warning — chỉ khi mustChangePassword = true; tối đa một thông báo cấp đối tượng, ngay dưới PageHeader
    - ObjectPage (MỚI) navigation="anchors" — không khối tóm tắt, không thanh chân, không ghim
      - thanh neo: "Thông tin tài khoản" · "Vai trò" (dính lại khi cuộn)
      - ObjectPageSection id="thong-tin" "Thông tin tài khoản" — Descriptions (MỚI), chỉ đọc, columns auto
        - Tên đăng nhập — userName
        - Email — email; null → "—" (coreText)
        - Họ tên — fullName
        - Trạng thái — Tag như ở tiêu đề
        - Khoá — chỉ hiện khi isLocked = true: lockedByAdmin = true → "Quản trị khoá";
            false → "Tự khoá tới {{lockoutEnd}}" (coreDate kèm giờ)
        - Buộc đổi mật khẩu — mustChangePassword: Có / Không
        - Ngày tạo — createdAt (coreDate); null → "—"
      - ObjectPageSection id="vai-tro" "Vai trò"
        - KHÔNG [coreSectionActions] — nút "Gán vai trò" đã bỏ (ADR-0159 quyết định 12); vai trò sửa trong hộp "Sửa"
        - thân: roles[] — mỗi vai trò một dòng: Tag không icon, cùng tông với cột Vai trò của danh sách — ĐỔI
                (lượt 2026-11-23; DESIGN.md §2: một giá trị một tông ở mọi màn); tông none trong lúc hướng tông lưu trên vai trò tạm dừng (DESIGN.md §2 *Chọn n*); đủ mọi vai trò, không thu "+n";
                isSystem kèm chữ "Vai trò hệ thống" tông none (nhãn loại, không phải vai trò — không đổi);
                tài khoản mang cờ quản trị đơn vị → một dòng chữ "Toàn quyền — quản trị đơn vị" thay danh sách (Cần chốt của mục này);
                roles rỗng (tài khoản cũ, giữ tới lần sửa kế tiếp — ADR-0159 quyết định 14) → EmptyState first-use cỡ sm,
                câu "Chưa có vai trò" (N1 §4), không nút
```

Dữ liệu từ `GET /api/v1/core/users/{id}` — cùng hình dạng một phần tử của danh sách (card §4). **Xoá** (ADR-0154 quyết định 9, 🚧 mã về 2026-11-17 — hàng *Xoá một người dùng* ở bảng đầu tệp): mục "Xoá" ở menu ⋯ mở hộp xác nhận mức `danger` — định nghĩa ở mục *Xoá một người dùng* của màn danh sách, cùng câu chữ; vô hiệu hoá không xoá vẫn đi qua Khoá. Xoá xong thì **về danh sách giữ truy vấn**, không ở lại trang chi tiết. **Focus lúc mở trang:** tiêu đề trang (`PageHeader.focusTitle()`). Mọi thao tác xong: đóng hộp, `Toast` `success`, tải lại chi tiết — giữ dữ liệu cũ cho tới khi có dữ liệu mới, kể cả khi tải quá một giây: không chuyển sang khung giữ chỗ, không phủ lớp mờ. *Luật một giây áp cho lần tải đầu (chốt 2026-11-11); tải lại giữ dữ liệu cũ (chốt 2026-11-11, phiên chính theo uỷ quyền chung).*

**Vì sao `ObjectPage` cho màn này.** Hai phần (thông tin, vai trò) và thao tác đầu trang đúng ngưỡng *Dùng* của [ObjectPage.md](../Components/ObjectPage.md); thanh neo cho nhảy thẳng tới phần Vai trò khi tài khoản có nhiều vai trò. Sửa không đổi bố cục thành form toàn trang: hồ sơ chỉ có hai trường sửa được (email, họ tên) nên đi hộp thoại — form ngắn → `Dialog` ([Dialog.md](../Components/Dialog.md) *Khi nào dùng*); form tạo ở màn danh sách cũng là `Dialog` (Q2).

**Hộp thoại "Sửa người dùng"** — `Dialog` cỡ **`md`** (ô "Vai trò" là `Combobox` nhiều giá trị); focus vào ô "Email" (ô sửa được đầu tiên) lúc mở. Một nút Lưu, **một** lời gọi `PUT /api/v1/core/users/{id}` mang `email`, `fullName`, `roleIds`, `version` ([users.md](../../contracts/users.md) §6) — gửi **toàn bộ** tập vai trò mong muốn, không gửi thêm/bớt (card §7):

```text
- Dialog md — tiêu đề nêu userName; dirty khi đã đổi ô (kể cả tập vai trò); loadingBlocksClose khi đang gửi
  - thân
    - Alert tone danger (lỗi không gắn được vào ô) hoặc tone warning kèm nút "Tải lại" (xung đột đồng thời)
    - FormField "Tên đăng nhập" — coreInput text readonly (không nằm trong request, card §6)
    - FormField required "Email" — coreInput text, inputmode email
    - FormField required "Họ tên" — coreInput text
    - FormField required "Vai trò" — theo ca, đúng MỘT trong ba:
        (a) có core.user.assign-role VÀ core.role.read: Combobox multiple, server, minChars 0 (mục "Ô chọn vai trò" ở màn danh sách);
            giá trị ban đầu = roles[] hiện có, trừ phần đứng riêng ở dòng dưới; không bao giờ chọn trùng; ít nhất một vai trò
        (b) thiếu một trong hai khoá: Combobox multiple readonly — hình chỉ đọc chung của FormField, token là roles[] hiện có;
            hint "Cần quyền gán vai trò để đổi."; request gửi lại đúng tập hiện có (card §6)
        (c) đích mang cờ quản trị đơn vị: không Combobox — chữ chỉ đọc "Toàn quyền — quản trị đơn vị" (ADR-0159 quyết định 14);
            request gửi tập hiện có, rỗng được (card §6) — Cần chốt của mục này về cách FE biết đích mang cờ
    - CHỈ ở ca (a), khi xem chính mình và roles[] có vai trò isSystem:
        nhóm role="group" + aria-labelledby trỏ nhãn "Vai trò hệ thống của bạn" — Tag neutral cỡ sm mỗi vai trò đó;
        không gỡ được, không nằm trong ô chọn; **không** phải FormField vì không có control
  - chân (dồn phải): Button "Huỷ" · Button primary "Lưu" (loading) — Huỷ TRƯỚC, nút chính SAU, ngoài cùng phải; đầu hộp không nút ✕
```

| Quyết định | Căn cứ |
| --- | --- |
| "Lưu" mà tập vai trò mới **bỏ ít nhất một vai trò** đang có → `core-dialog-confirm` `warning` trên hộp sửa, câu mang **số** vai trò bị gỡ; không bỏ → gửi ngay. Hành vi giữ nguyên từ hộp gán vai trò đã bỏ | Luồng lưu của bảng quyền ở [11-vai-tro.md](./11-vai-tro.md) mục *Chi tiết vai trò* — cùng luật "hỏi khi gỡ" |
| Ô "Vai trò" rỗng (ca a) → lỗi bắt buộc phía máy khách dưới ô, không gửi; tài khoản cũ không vai trò mở hộp sửa thì ô rỗng và **phải** chọn ít nhất một mới lưu được — kể cả khi chỉ sửa email | Luật S34; [users.md](../../contracts/users.md) §6, §7; ADR-0159 quyết định 14 |
| Ca (b): ô chỉ đọc, **không** ẩn — người dùng vẫn thấy người này mang vai trò gì | ADR-0159 quyết định 12 (*người thiếu quyền gán vai trò thấy ô chỉ đọc, không bị ẩn*) |
| Xem chính mình: vai trò hệ thống đang giữ đứng **ngoài** ô chọn, chỉ đọc, không có nút gỡ. Tập gửi = ô chọn + vai trò đứng ngoài; kết quả tìm bỏ các vai trò đứng ngoài để không chọn trùng (`CORE.USER.DUPLICATE_ROLE_ENTRY`). "Chính mình" định nghĩa ở mục Phân quyền theo nút | [users.md](../../contracts/users.md) §2 luật 2, §7 |
| Dòng "Vai trò hệ thống của bạn" không phải `FormField`: không có control để gắn nhãn, nên là nhóm `role="group"` với `aria-labelledby` trỏ nhãn của chính dòng | Đã duyệt theo lời duyệt chung 2026-11-10 ([nhat-ky-quyet-dinh.md](../../adr/nhat-ky-quyet-dinh.md)); mã hôm nay ở hộp gán: `src/FE/src/app/platform/quan-tri/nguoi-dung/components/hop-gan-vai-tro/hop-gan-vai-tro.component.html`, chuỗi `aria-labelledby="ndgan-he-thong-nhan"` — chuyển sang hộp sửa khi gỡ hộp gán |
| Lưu xong: một `Toast` `success` — câu sửa; không thêm câu riêng cho đổi vai trò (nhật ký vẫn ghi hai dòng, card §7) | [users.md](../../contracts/users.md) §6, §7 |

**Buộc đăng xuất** *(ADR-0160 quyết định 3)* — mục "Buộc đăng xuất…" ở menu ⋯ của dòng và của đầu trang chi tiết; quyền `core.user.lock`; không vẽ khi dòng (hay trang) là chính mình. Mở `core-dialog-confirm` mức `warning` **khai báo trong template**, không qua `DialogService.confirm` — hộp phải giữ mở để hiện lỗi trong chính hộp (`[error]` của hộp): tiêu đề nêu tên đăng nhập, mô tả nói hậu quả — mọi phiên của tài khoản hết hiệu lực ở thao tác kế tiếp, tài khoản **không** bị khoá, đăng nhập lại được ngay; nút xác nhận nhấn mạnh (không đỏ), "Huỷ" trước, focus lúc mở vào "Huỷ", `Esc` là huỷ. Xác nhận → `POST /api/v1/core/users/{id}/revoke-sessions` (không body, không `version`). Thành công: đóng hộp, `Toast` `success`; **tải lại** danh sách giữ trang, hay tải lại trang chi tiết — thao tác đổi `version` của tài khoản. Lỗi hiện trong chính hộp, hộp không tự đóng — bảng mã lỗi của màn chi tiết. Tài khoản đích mang cờ quản trị đơn vị: luật 4 của Khoá chặn ở máy chủ (403), nên FE **không vẽ** mục khi `hasPermissionBypass = true` — trừ khi người xem là tài khoản vận hành đang làm việc trong đơn vị (`workingTenant = true`), khi đó mục hiện (bảng *Hành động dòng* ở mục danh sách).
| "Khoá tài khoản" → `core-dialog-confirm` `warning` (khắc phục được bằng mở khoá). Câu nêu đúng nhịp: phiên đang mở của người bị khoá bị chấm dứt **ở request kế tiếp** — không viết như thể đã đăng xuất ngay | [users.md](../../contracts/users.md) §8 · [07-auth-identity.md](../../wiki-core/fe/07-auth-identity.md) §7.4 |
| "Mở khoá" không hỏi xác nhận (thao tác khôi phục); gửi ngay, `Toast` `success` | — |
| "Đặt lại mật khẩu" là `Dialog` cỡ `sm`, không phải hộp xác nhận `core-dialog-confirm` vì cần nhập liệu; chấm dứt phiên người bị đặt lại cùng nhịp với khoá | [users.md](../../contracts/users.md) §9 |
| Hành động ở `[corePageActions]` của `PageHeader`: một nút `primary` ("Sửa"), phần còn lại vào menu của nút tràn `overflow` — theo quy tắc *tối đa một primary, phần phụ gom vào menu* của [PageHeader.md](../Components/PageHeader.md). Vai trò sửa trong hộp "Sửa" (ADR-0159 quyết định 12), nên phần Vai trò không còn hành động riêng | [ObjectPage.md](../Components/ObjectPage.md) *Hành động trên đối tượng* |

**Hộp thoại "Đặt lại mật khẩu"** — `Dialog` cỡ `sm`; focus vào ô "Mật khẩu tạm":

```text
- Dialog sm — tiêu đề nêu userName; loadingBlocksClose khi đang gửi
  - thân
    - Alert tone warning — hệ quả với người bị đặt lại
    - Alert tone danger (lỗi không gắn được vào ô) hoặc tone warning kèm nút "Tải lại" (xung đột đồng thời)
    - FormField required "Mật khẩu tạm" — coreInput password, revealable (mặc định), autocomplete new-password;
        không có ô nhập lại; hint: câu chính sách tĩnh
        + hai nút phụ ghost nhỏ "Tạo mật khẩu" · "Sao chép" (MỚI 🚧, component `core-temp-password-field` — FormField.md khối "Ô mật khẩu tạm")
  - chân (dồn phải): Button "Huỷ" · Button primary "Đặt mật khẩu tạm" (loading) — Huỷ TRƯỚC, nút chính SAU, ngoài cùng phải; đầu hộp không nút ✕
```

**Enter gửi form ở hai hộp thoại** "Sửa người dùng", "Đặt lại mật khẩu" (hộp "Gán vai trò" đã bỏ — ADR-0159) (người dùng chốt 2026-11-11, [Dialog.md](../Components/Dialog.md) mục *Hộp thoại có form*): thân bọc trong `<form>` có `id` — `hop-sua-nguoi-dung-form`, `hop-gan-vai-tro-form`, `hop-dat-lai-mat-khau-form`; nút chính ở chân `type="submit"` gắn `form` tới `id` đó, không `(click)` gửi riêng; Enter trong một ô gửi form. Hộp sửa: ô vai trò là `Combobox` — có mục đang tô thì Enter chọn mục, không gửi; popup đóng thì Enter gửi như bấm "Lưu", kể cả bước hỏi xác nhận khi bỏ vai trò.

### Câu chữ

| Phần tử | Câu hiển thị | Khoá i18n | vi.json |
| --- | --- | --- | --- |
| Tiêu đề tab | Chi tiết người dùng | `nguoiDung.chiTiet` | Có |
| Tiêu đề trang | {{fullName}} — dữ liệu | — | — |
| `aria-label` nút quay lại | Quay lại danh sách người dùng | `nguoiDung.chiTietTrang.quayLai` | Có |
| Đường dẫn phân cấp | Người dùng | `nguoiDung.tieuDe` | Có |
| Nút | Sửa · Đặt lại mật khẩu · Khoá tài khoản · Mở khoá · Buộc đăng xuất… | `nguoiDung.hanhDong.sua` · `nguoiDung.hanhDong.datLaiMatKhau` · `nguoiDung.hanhDong.khoa` · `nguoiDung.hanhDong.moKhoa` · `nguoiDung.hanhDong.buocDangXuat` | Thêm (`buocDangXuat`) |
| Mục "Xoá" ở menu ⋯ đầu trang; hộp xác nhận, toast xoá và câu mã lỗi dùng chung với màn danh sách | Xoá — các câu khác ở bảng *Câu chữ* của mục *Danh sách người dùng* | `nguoiDung.hanhDong.xoa` · `nguoiDung.xoa.*` · `nguoiDung.thongBao.xoaThanhCong` · `loi.CORE.USER.CANNOT_DELETE_SELF` · `loi.CORE.USER.DELETE_TARGET_FORBIDDEN` · `loi.CORE.USER.DELETE_FAILED` | Có |
| `aria-label` nút ⋯ ở đầu trang | Hành động khác cho người dùng {{tenDangNhap}} | `nguoiDung.menu.moMenu` | Có |
| Thông báo buộc đổi mật khẩu | Người dùng này phải đổi mật khẩu ở lần đăng nhập kế tiếp. | `nguoiDung.chiTietTrang.bannerDoiMatKhau` | Có |
| Tiêu đề hai phần (và nhãn hai neo) | Thông tin tài khoản · Vai trò | `nguoiDung.chiTietTrang.theThongTin` · `nguoiDung.chiTietTrang.theVaiTro` | Có |
| Nhãn trường chỉ đọc | Tên đăng nhập · Email · Họ tên · Trạng thái · Khoá · Buộc đổi mật khẩu · Ngày tạo | `nguoiDung.cot.tenDangNhap` · `nguoiDung.cot.email` · `nguoiDung.cot.hoTen` · `nguoiDung.cot.trangThai` · `nguoiDung.chiTietTrang.khoa` · `nguoiDung.chiTietTrang.buocDoiMatKhau` · `nguoiDung.cot.ngayTao` | Có |
| Giá trị ô "Khoá" theo `lockedByAdmin` ([users.md](../../contracts/users.md)) | Quản trị khoá · Tự khoá tới {{lockoutEnd}} | `nguoiDung.khoa.boiQuanTri` · `nguoiDung.khoa.tuDong` | Có |
| Giá trị cờ | Có · Không | `chung.co` · `chung.khong` | Có |
| `Tag` vai trò hệ thống (dùng chung với [11-vai-tro.md](./11-vai-tro.md)) · không có vai trò | Vai trò hệ thống · Chưa có vai trò | `vaiTro.loai.heThong` · `nguoiDung.vaiTro.chuaCo` | Có |
| Đang tải — câu đọc lên | Đang tải… | `chung.dangTai` | Có |
| Tiêu đề khối lỗi tải chi tiết | Không tải được thông tin người dùng | `nguoiDung.chiTietTrang.loiTai` | Có |
| Không có quyền xem người dùng này — tiêu đề · mô tả | Bạn không có quyền xem người dùng này. · Liên hệ quản trị đơn vị để được cấp quyền xem người dùng. | `nguoiDung.chiTietTrang.khongCoQuyen` · `nguoiDung.chiTietTrang.khongCoQuyenMoTa` | Có |
| Tiêu đề hộp sửa | Sửa người dùng {{tenDangNhap}} | `nguoiDung.form.tieuDeSua` | Có |
| Tiêu đề, nút hộp gán — `nguoiDung.ganVaiTro.tieuDe`, `nguoiDung.ganVaiTro.xacNhan` | Đã bỏ cùng hộp gán (ADR-0159) | — | Gỡ khi mã về |
| Nút hộp sửa | Huỷ · Lưu | `chung.huy` · `chung.luu` | Có |
| Nhãn ô "Vai trò" của hộp sửa · gợi ý khi ô chỉ đọc vì thiếu quyền | Vai trò · Cần quyền gán vai trò để đổi. | `nguoiDung.form.vaiTro` · `nguoiDung.form.vaiTroChiDoc` | Có · Thêm |
| Nhãn dòng vai trò hệ thống đứng ngoài ô chọn (hộp sửa) — câu giữ, khoá giữ tên cũ tới khi mã đổi | Vai trò hệ thống của bạn | `nguoiDung.ganVaiTro.vaiTroHeThongCuaBan` | Có |
| Nút ở banner xung đột đồng thời (hộp sửa, đặt lại) | Tải lại — tách khỏi nút thử lại chung, cùng mẫu [03-ho-so-ca-nhan.md](./03-ho-so-ca-nhan.md) | `nguoiDung.hanhDong.taiLai` | Có |
| Xác nhận gỡ vai trò — tiêu đề | Gỡ {{soLuong}} vai trò của {{tenDangNhap}}? | `nguoiDung.goVaiTro.tieuDe` | Có |
| Xác nhận gỡ vai trò — mô tả · nút | Người dùng mất quyền của các vai trò bị gỡ từ thao tác kế tiếp của họ. · Lưu và gỡ vai trò | `nguoiDung.goVaiTro.moTa` · `nguoiDung.goVaiTro.xacNhan` | Có |
| Xác nhận khoá — tiêu đề | Khoá tài khoản {{tenDangNhap}}? | `nguoiDung.khoa.tieuDe` | Có |
| Xác nhận khoá — mô tả · nút | Tài khoản sẽ không đăng nhập được. Phiên đang mở của tài khoản bị chấm dứt ở thao tác kế tiếp của người đó. Mở khoá được bất cứ lúc nào. · Khoá tài khoản | `nguoiDung.khoa.moTa` · `nguoiDung.khoa.xacNhan` | Có |
| Xác nhận buộc đăng xuất — tiêu đề *(ADR-0160)* | Buộc {{tenDangNhap}} đăng xuất? | `nguoiDung.buocDangXuat.tieuDe` | Thêm |
| Xác nhận buộc đăng xuất — mô tả · nút | Mọi phiên đang mở của tài khoản này hết hiệu lực ở thao tác kế tiếp của người đó, trên mọi máy. Tài khoản không bị khoá — người đó đăng nhập lại được ngay. · Buộc đăng xuất | `nguoiDung.buocDangXuat.moTa` · `nguoiDung.buocDangXuat.xacNhan` | Thêm |
| Toast buộc đăng xuất | Đã buộc {{tenDangNhap}} đăng xuất khỏi mọi phiên. | `nguoiDung.thongBao.buocDangXuatThanhCong` | Thêm |
| Tiêu đề hộp đặt lại | Đặt lại mật khẩu cho {{tenDangNhap}} | `nguoiDung.datLai.tieuDe` | Có |
| Banner hệ quả đặt lại | Phiên đang mở của {{tenDangNhap}} bị chấm dứt ở thao tác kế tiếp của người đó. Người dùng phải đổi mật khẩu tạm ở lần đăng nhập đầu. | `nguoiDung.datLai.canhBao` | Có |
| Gợi ý mật khẩu tạm · nút hộp đặt lại | Như màn danh sách · Đặt mật khẩu tạm | `xacThuc.matKhauTam.goiY` · `nguoiDung.datLai.xacNhan` | Có |
| Toast sửa · khoá · mở khoá · đặt lại (toast gán `nguoiDung.thongBao.ganVaiTroThanhCong` đã bỏ cùng hộp gán) | Đã lưu thông tin người dùng. · Đã khoá tài khoản {{tenDangNhap}}. · Đã mở khoá tài khoản {{tenDangNhap}}. · Đã đặt mật khẩu tạm cho {{tenDangNhap}}. | `nguoiDung.thongBao.suaThanhCong` · `nguoiDung.thongBao.khoaThanhCong` · `nguoiDung.thongBao.moKhoaThanhCong` · `nguoiDung.thongBao.datLaiThanhCong` | Có |
| Không tìm thấy người dùng — tiêu đề thân · mô tả · đường đi tiếp | Không tìm thấy người dùng này. · Đường dẫn có thể đã cũ. Quay lại danh sách để tìm người dùng. · Về danh sách người dùng | `nguoiDung.chiTietTrang.khongTimThay` · `nguoiDung.chiTietTrang.khongTimThayMoTa` · `nguoiDung.chiTietTrang.veDanhSach` | Có |

Mã lỗi → chỗ hiện (câu sống ở `loi.<mã>`; lỗi của hộp không vào được ô → như màn danh sách):

| Mã | Endpoint | Hiện ở |
| --- | --- | --- |
| `CORE.USER.NOT_FOUND` | xem | Thay thân trang — mục Trạng thái, dòng lỗi |
| `CORE.AUTH.FORBIDDEN` | xem | Thay thân trang bằng `EmptyState` `no-permission` — mục Trạng thái; đường chung vẫn chạy (toast, làm mới quyền) |
| `CORE.RATE_LIMIT.EXCEEDED` (429) | xem | `Alert` `danger` trong hai phần kèm nút "Thử lại" (khối lỗi tải); câu kèm số giây ở toast của interceptor |
| `CORE.USER.NOT_FOUND` | sửa, khoá, mở khoá, buộc đăng xuất, đặt lại | `Alert` `danger` trong hộp đang mở; ca mở khoá (không có hộp) → toast đỏ (2026-11-18; trước đó hộp thông báo lỗi), không tải lại danh sách — hàng *Lỗi, cảnh báo* ở bảng đầu tệp |
| `CORE.CONCURRENCY.CONFLICT` (409) | sửa, đặt lại — request gửi `version` của `GET` chi tiết gần nhất ([users.md](../../contracts/users.md) §6, §7, §9) | `Alert` `warning` trong hộp đang mở + nút **Tải lại**: `GET` chi tiết lấy `version` mới, hộp nạp giá trị mới, người dùng xác nhận lại. Không tự gộp, không gửi lại `version` cũ — cùng ca với [03-ho-so-ca-nhan.md](./03-ho-so-ca-nhan.md) §Trạng thái |
| `CORE.CONCURRENCY.CONFLICT` (409) | khoá, mở khoá ([users.md](../../contracts/users.md) §8) | Toast vàng (2026-11-18; trước đó hộp cảnh báo `MessageBox.warning`) — cùng câu —, đóng hộp xác nhận (ca khoá), rồi tải lại trang chi tiết — hộp xác nhận chỉ có chỗ cho một khối lỗi `danger` ([Dialog.md](../Components/Dialog.md) `core-dialog-confirm`), nên không có banner xung đột trong hộp |
| `CORE.VALIDATION.FAILED` — `Email` / `FullName` | sửa | Dòng lỗi dưới ô (`FormField` `error`) |
| `CORE.USER.EMAIL_DUPLICATED` | sửa | Dòng lỗi dưới ô "Email" (FE tự gắn mã vào ô) |
| `CORE.USER.UPDATE_FAILED` | sửa | Theo `fieldErrors`; khoá không khớp → `Alert` trong hộp |
| `CORE.VALIDATION.FAILED` — `fieldErrors["RoleIds"]` (`CORE.VALIDATION.REQUIRED`, `CORE.VALIDATION.MAX_ITEMS`) | sửa | Dòng lỗi dưới ô "Vai trò" |
| `CORE.USER.DUPLICATE_ROLE_ENTRY` | sửa | `Alert` `danger` — lỗi dựng payload của FE, không gắn vào ô |
| `CORE.USER.ROLE_NOT_FOUND` | sửa | `Alert` `danger`, hộp giữ nguyên — một vai trò trong tập vừa gửi không còn tồn tại |
| `CORE.USER.ROLE_ESCALATION_FORBIDDEN` · `CORE.USER.SELF_SYSTEM_ROLE_REMOVAL_FORBIDDEN` | sửa (khi tập vai trò đổi) | `Alert` `danger` trong hộp sửa, hộp giữ nguyên. Mã 403 nghiệp vụ, màn tự hiện ([fe-api-client.md](../../quy-uoc/fe-api-client.md) §2.2) |
| `CORE.USER.CANNOT_LOCK_SELF` · `CORE.USER.SYSTEM_ROLE_LOCK_FORBIDDEN` · `CORE.USER.LOCK_FAILED` | khoá | Khối lỗi `danger` trong `core-dialog-confirm`, hộp không tự đóng |
| `CORE.USER.CANNOT_LOCK_SELF` · `CORE.USER.SYSTEM_ROLE_LOCK_FORBIDDEN` (mã của luật 3, luật 4 — ADR-0160 quyết định 3) · `CORE.USER.NOT_FOUND` · `CORE.RATE_LIMIT.EXCEEDED` | buộc đăng xuất | Khối lỗi `danger` trong hộp xác nhận, hộp không tự đóng. Mã luật 4 với đích mang cờ quản trị đơn vị chỉ còn gặp khi cờ trên màn đã cũ (FE ẩn mục theo `hasPermissionBypass`, trừ người xem là tài khoản vận hành đang làm việc trong đơn vị) |
| `CORE.USER.LOCK_FAILED` | mở khoá | Toast đỏ (2026-11-18; trước đó hộp thông báo lỗi `MessageBox.error`) — không có hộp form |
| `CORE.VALIDATION.FAILED` — `TempPassword` · `CORE.USER.RESET_PASSWORD_FAILED` | đặt lại | Dòng lỗi dưới ô "Mật khẩu tạm" theo `fieldErrors` |
| `CORE.USER.RESET_PASSWORD_TARGET_FORBIDDEN` · `CORE.USER.CANNOT_RESET_OWN_PASSWORD` | đặt lại | `Alert` `danger` trong hộp. Mã 403 nghiệp vụ, màn tự hiện |
| `CORE.RATE_LIMIT.EXCEEDED` (429) | sửa, đặt lại, khoá, mở khoá, buộc đăng xuất | Hộp đang mở: `Alert` `danger` đầu thân hộp mang số giây (request tắt toast), hộp giữ mở. Ca mở khoá (không hộp) → toast của interceptor |
| `CORE.AUTH.FORBIDDEN` | các endpoint ghi | Đường chung ở [fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §8: toast, làm mới tập quyền; nút và mục menu tương ứng biến mất ở lần vẽ sau |
| `CORE.USER.NOT_FOUND` | xoá | Lỗi trong `core-dialog-confirm` (`error`), hộp không tự đóng; đóng hộp thì tải lại chi tiết — kết quả là `EmptyState` `record-not-found` (tài khoản đã bị xoá nơi khác) |
| `CORE.USER.CANNOT_DELETE_SELF` · `CORE.USER.DELETE_TARGET_FORBIDDEN` · `CORE.USER.DELETE_FAILED` | xoá | Lỗi trong `core-dialog-confirm`, hộp không tự đóng. `CANNOT_DELETE_SELF` chỉ gặp khi `id` phiên lệch trang — mục không vẽ cho chính mình |
| `CORE.CONCURRENCY.CONFLICT` (409) | xoá | Hộp thông báo cảnh báo (`MessageBox.warning`, Q3) — cùng câu —, đóng hộp xác nhận, tải lại trang chi tiết; xoá không mang `version`, gửi lại được ([users.md](../../contracts/users.md) §10) |
| `CORE.RATE_LIMIT.EXCEEDED` (429) | xoá | Lỗi trong `core-dialog-confirm` mang số giây (request tắt toast), hộp giữ mở |

### Trạng thái

- **mặc định:** tiêu đề, `Tag` trạng thái, hai phần có dữ liệu; nút theo quyền.
- **đang tải:** lớp phủ bận ba chấm trên thân trang khi lần tải đầu quá 1000 ms (Fiori `BusyIndicator`, [ObjectPage.md](../Components/ObjectPage.md)); nút quay lại hiện ngay; nhóm hành động ẩn cho tới khi biết `isLocked`. Tải lại sau thao tác: giữ dữ liệu cũ dưới lớp phủ — không khung giữ chỗ (Q: khung giữ chỗ chỉ ở thẻ, [Skeleton.md](../Components/Skeleton.md)).
- **rỗng:** không áp dụng cho cả màn — một bản ghi luôn có trường bắt buộc. Phần "Vai trò" rỗng hiện "Chưa có vai trò" như sơ đồ. Không có ca "lọc không ra".
- **lỗi — không tìm thấy (`NOT_FOUND`):** thân trang là `EmptyState` biến thể **`record-not-found`** ([EmptyState.md](../Components/EmptyState.md) §Biến thể — **không** phải `not-found`, biến thể đó nói về đường dẫn), cỡ md, `headingLevel` 2, câu riêng ở bảng Câu chữ; `actionRoute` trỏ về danh sách nên đường đi tiếp là liên kết. `PageHeader` giữ nút quay lại, tiêu đề là tiêu đề tab, không có nhóm hành động. Cùng quyết định phần thân với [02-trang-loi.md](./02-trang-loi.md), khác biến thể.
- **lỗi — không có quyền (403):** thân trang là `EmptyState` `no-permission` cỡ md, `headingLevel` 2, câu riêng ở bảng Câu chữ, không nút; `PageHeader` như ca không tìm thấy.
- **lỗi — quá tần suất (429) và tải hỏng lý do khác:** khối lỗi tải trong **cả hai phần**: `Alert` `danger` với tiêu đề `nguoiDung.chiTietTrang.loiTai` luôn có; thân là câu `dichLoiChoMan` (lớp xuyên suốt thì không có thân — chi tiết và `traceId` ở toast); nút "Thử lại"; `PageHeader` vẫn hiện để quay lại được.
- **kiểm tra dữ liệu:** trong hai hộp thoại sửa, đặt lại (hộp gán đã bỏ) — lỗi từng ô dưới ô, lỗi còn lại ở `Alert` đầu thân hộp; gửi hai lần chỉ gửi một lần; đóng hộp khi `dirty` thì hỏi xác nhận rời hộp (`chung.roiTrang.*`). Lỗi từng ô hiện ở thông điệp trạng thái của ô (popup khi focus); ô lỗi có vạch đáy 2px và nền lỗi.
- **xoá** *(🚧, ADR-0154)*: hộp xác nhận mức `danger` — nút xác nhận `danger`, `loading` khi đang gửi, lỗi trong chính hộp, bấm hai lần chỉ gửi một lần. Thành công: đóng hộp, toast, **rời trang** về danh sách giữ truy vấn — không có trạng thái "đã xoá" ở lại trên trang chi tiết.

### Responsive

| Ngưỡng | Hành vi |
| --- | --- |
| ≥ `$bp-lg` | Tiêu đề, `Tag`, nút "Sửa" và ⋯ ở đầu trang, cùng hàng khi đủ chỗ; `Descriptions` chia cột theo bề rộng của chính nó |
| `$bp-md` … `$bp-lg` | Nhóm hành động xuống hàng dưới tiêu đề khi hẹp (`flex-wrap` của `PageHeader`); thanh neo và hộp thoại không đổi |
| < `$bp-md` | `Descriptions` tự giảm số cột theo bề rộng của chính nó, một cột khi hẹp; thanh neo cuộn ngang, neo hiện tại tự vào tầm nhìn |
| < `$bp-xs` | Hộp thoại rộng bằng khung nhìn trừ hai lề. Không thao tác nào mất: "Sửa" và ⋯ vẫn ở đầu trang, mọi thao tác còn lại ở trong menu |

### Icon

Theo [Icons.md](../Icons.md) — tên SAP-icons; hình trang trống, trang lỗi theo [EmptyState.md](../Components/EmptyState.md).

| Chỗ | Icon |
| --- | --- |
| Nút quay lại · "Sửa" · "Đặt lại mật khẩu" | `nav-back` · `edit` · `key` |
| Nút tràn ở đầu trang | `overflow` |
| "Khoá tài khoản" · "Mở khoá" | `locked` · `unlocked` |
| "Xoá" — mục ở menu ⋯ | `delete` |
| Nút hiện/ẩn ô "Mật khẩu tạm" | `show` · `hide` |
| Thân trang khi không tìm thấy người dùng | Hình minh hoạ của biến thể — mặc định của biến thể `record-not-found`, màn không truyền `icon` |
| Thân trang khi không có quyền | Hình minh hoạ của biến thể — mặc định của biến thể `no-permission` |
| "Buộc đăng xuất…" — mục ở menu ⋯ (ADR-0160) | `log` — cùng hình với "Đăng xuất" của menu tài khoản |

### Ảnh màn hình

Chưa có ảnh nào.

### Cần chốt

- **Đã trả lời theo lời duyệt chung 2026-11-10 (không còn việc chờ):** màn chi tiết là `ObjectPage` hai phần, không khối tóm tắt, không thanh chân; giá trị trống của trường chỉ đọc là "—" bằng `coreText` ([Descriptions.md](../Components/Descriptions.md) *Cần chốt* 2); phần Vai trò rỗng là `EmptyState` `first-use` cỡ sm không nút; ca `CONFLICT` của hộp khoá đi như ca mở khoá (toast rồi tải lại); "Lưu" ở hộp sửa và nhãn "Vai trò hệ thống của bạn" ở hộp gán đã có dòng ở bảng Câu chữ; nút ở banner xung đột là "Tải lại" với khoá riêng `nguoiDung.hanhDong.taiLai`.
- **Đã xong (đọc `src/FE/public/i18n/vi.json` 2026-11-10):** khoá `nguoiDung.hanhDong.taiLai` và các khoá trạng thái không có quyền (`nguoiDung.loi.khongCoQuyen`, `nguoiDung.chiTietTrang.khongCoQuyen` cùng khoá mô tả) đã có; cột *vi.json* ở bảng Câu chữ đã lật `Thêm` → `Có` cho mọi hàng mà mọi khoá của hàng đều tìm thấy.
- **Đã thay bằng Fiori 2026-11-11 — đang tải là lớp phủ bận trễ một giây, không khung giữ chỗ** (mục *Trạng thái* của màn chi tiết). Câu chốt trước đó: **khung giữ chỗ của màn chi tiết hiện sau một giây**, theo NXT ([Skeleton.md](../Components/Skeleton.md) *Cần chốt* 1): `frontend-expert` áp `deferredLoading` cho `PageHeader` và hai phần, `test-engineer` dùng đồng hồ giả — nợ ở bảng đầu tệp, hàng *Chi tiết: tải chậm — khung giữ chỗ*. Danh sách không dính: nó dùng hàng giữ chỗ của `core-table` ([Skeleton.md](../Components/Skeleton.md) *Cần chốt* 4).
- **Đã chốt 2026-11-11 (phiên chính, theo uỷ quyền chung duyệt hành vi theo NXT) — tải lại sau thao tác kéo dài quá một giây: giữ dữ liệu cũ.** Khớp [Skeleton.md](../Components/Skeleton.md) hàng 11 của bảng hành vi, ca [CT-DT] `tải lại sau thao tác khi đã có dữ liệu → giữ nguyên hai thẻ, không thay bằng skeleton` và mã hôm nay (`.page.html` chuỗi `[loading]="dangTai() && !nd"` chỉ bật khi chưa có dữ liệu). Hai câu spec màn (đoạn *Dữ liệu từ*, dòng *đang tải* ở *Trạng thái*) đã sửa theo; không nợ FE, không đổi hàng 11 hay ca [CT-DT].
- **Đã xong (đọc mã 2026-11-10) — nút quay lại giữ bộ lọc:** liên kết ô tên đăng nhập, nút quay lại và mục "Người dùng" của đường dẫn đều mang truy vấn của danh sách (bảng đầu tệp, hàng *Chi tiết → Danh sách: giữ bộ lọc*). Không còn nợ FE nào ở mục này; câu còn chờ người dùng là câu khung giữ chỗ ở trên.
- **Đã trả lời 2026-11-18 — FE biết đích mang cờ quản trị đơn vị bằng `hasPermissionBypass`** ở phần tử `items` ([users.md](../../contracts/users.md) §3, §4), nên chọn được ca (c) của ô "Vai trò" và ẩn Khoá, Buộc đăng xuất…, Đặt lại mật khẩu, Xoá cho đích mang cờ — trừ người xem là tài khoản vận hành đang làm việc trong đơn vị (`workingTenant = true`, [ADR-0159](../../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 19). Mã đã có (bảng *Hành động dòng*). Còn mở với `architect`: card ghi *vai trò vẫn gán được cho nó* trong khi ô chỉ đọc — ô có cho sửa không.
- **Đã trả lời 2026-12-04 (người dùng) — câu chờ duyệt của lượt 2026-11-18** (ô vai trò, đơn vị chưa có vai trò, Buộc đăng xuất, toast tạo): duyệt toàn bộ, tiền tố đã gỡ.
- **Chờ người dùng — hai nút phụ của ô "Mật khẩu tạm" (2026-11-18):** icon `key`, `copy`, `accept` trên nút do mã chọn, chưa duyệt bằng mắt; việc khi bộ nhớ tạm bị từ chối (hôm nay mã không phản hồi gì) — [FormField.md](../Components/FormField.md) *Cần chốt* 8.
- **Chờ người dùng — tài khoản cũ không vai trò mở hộp sửa** phải chọn ít nhất một vai trò mới lưu được, kể cả khi chỉ sửa email (luật S34 áp ở `PUT`). Chấp nhận, hay ô "Vai trò" rỗng được giữ khi tập không đổi?

---

## Phân quyền theo nút — cả hai màn

Khoá lấy từ dòng `Quyền:` của card. Thiếu khoá thì **không vẽ** phần tử (directive `coreHasPermission`, [fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §3.4) — không vẽ nút mờ.

| Phần tử | Khoá | Card |
| --- | --- | --- |
| Vào hai màn | `core.user.read` | [users.md](../../contracts/users.md) §3, §4 |
| "Thêm mới" (hộp "Thêm người dùng") | `core.user.create` **và** `core.user.assign-role` **và** `core.role.read` — ô "Vai trò" bắt buộc, nguồn tìm cần `core.role.read` | §5 · [roles.md](../../contracts/roles.md) §1 |
| "Sửa" — nút ở màn chi tiết và nút ở cột hành động | `core.user.update` | §6 |
| Nút Xuất, nhãn *Xuất N* khi có dòng chọn | `core.user.export` | §12 · [exports.md](../../contracts/exports.md) §1 |
| Trường "Vai trò" trong panel lọc, tra tên vai trò theo `roleId` trên URL | `core.role.read` | [roles.md](../../contracts/roles.md) §1; `GET /api/v1/core/roles/{id}` cùng card |
| Ô `Combobox` "Vai trò" **sửa được** trong hộp sửa — thiếu một khoá thì ô chỉ đọc, không ẩn | `core.user.assign-role` **và** `core.role.read` | §6, §7 · [roles.md](../../contracts/roles.md) §1 |
| "Buộc đăng xuất…" — mục menu dòng, mục menu đầu trang chi tiết | `core.user.lock` | [ADR-0160](../../adr/0160-dang-xuat-xoay-security-stamp-huy-moi-phien-quan-tri-buoc-dang-xuat-mot-nguoi-khong-them-bang-phien.md) quyết định 3 |
| "Khoá tài khoản", "Mở khoá" — nút và mục menu dòng; hai nút hàng loạt Khoá, Mở khoá ở chế độ chọn | `core.user.lock` | §8, §13 |
| "Xoá" — mục menu dòng, mục menu đầu trang chi tiết, nút hàng loạt Xoá ở chế độ chọn | `core.user.delete` | §10, §13 |
| "Đặt lại mật khẩu" — nút và mục menu dòng | `core.user.reset-password` | §9 |
| Cột chọn của lưới, chế độ chọn của `Toolbar` | Ít nhất một mục `bulk` hiện (`core.user.lock` hoặc `core.user.delete`) **hoặc** Xuất hiện kèm `export.bySelection` (`core.user.export`) — người chỉ có `core.user.export` có cột chọn để dùng *Xuất N* ([DataGrid.md](../Components/DataGrid.md) mục *Chọn nhiều dòng*; người dùng chốt 2026-11-17) | §13 |
| Cột hành động của danh sách | Ít nhất một khoá trong các dòng "Sửa", "Khoá", "Buộc đăng xuất", "Xoá", "Đặt lại mật khẩu" ("Thêm mới", Xuất và hàng loạt không tính) | — |
| Chế độ xem đã lưu, Cài đặt bảng | Chỉ cần đăng nhập — dữ liệu của chính người gọi | [list-views.md](../../contracts/list-views.md) §1, §2 |

**Xem chính mình** — `id` trên tuyến, hoặc `id` của dòng ở danh sách, trùng `id` của phiên ([auth.md](../../contracts/auth.md) §5): không vẽ "Khoá tài khoản", "Buộc đăng xuất…", "Đặt lại mật khẩu" và "Xoá" kể cả khi có khoá quyền; vai trò hệ thống đang giữ đứng ngoài ô chọn ở hộp sửa. BE vẫn chặn cả bốn (luật 2, 3, 5, 6 ở [users.md](../../contracts/users.md) §2, HTTP 422) nên bảng mã lỗi của màn chi tiết giữ chỗ hiện cho các mã đó. **Xem tài khoản mang cờ quản trị đơn vị** (`hasPermissionBypass`): cùng bốn mục không vẽ, trừ khi người xem là tài khoản vận hành đang làm việc trong đơn vị (`workingTenant = true` ở `/auth/me`) — bảng *Hành động dòng*.

## Điểm mở rộng cho dự án hạ nguồn

Theo [ListScreen.md](../Templates/ListScreen.md) §5 và seam `CORE_SCREEN_EXT` khoá `users` ([fe-architecture.md](../../quy-uoc/fe-architecture.md) §2.7): màn danh sách nhận thêm **cột dạng chữ** — tiêu đề là khoá i18n, ô là chuỗi đã định dạng, không sắp xếp được — nối **sau** "Ngày tạo" và **trước** cột hành động, vì cột hành động do `DataGrid` vẽ và luôn ghim cuối ([DataGrid.md](../Components/DataGrid.md) mục *Biến thể*); cột thêm không chứa liên kết hay `Tag`. Màn nối chúng thành `DataGridColumn` cùng một mẫu ô đọc `value(row)` ([DataGrid.md](../Components/DataGrid.md) mục *API*); hợp đồng `ScreenExtColumn` không đổi trường nào nên dự án hạ nguồn không phải sửa gì. `hideBelow`, `priority` vẫn nhận, lưới không làm gì — hẹp thì cuộn ngang. Cột thêm có trong hộp Cài đặt bảng và đi theo chế độ xem đã lưu, nhưng **không** vào tệp xuất của Core. Trường lọc, mục thêm vào hành động dòng, nút vào Toolbar: **chưa có** điểm mở rộng, hoãn theo [ADR-0057](../../adr/0057-seam-fe-chi-mang-gia-tri-dung-duoc-o-composition-root.md). Không bớt cột nào. Màn chi tiết chưa có điểm mở rộng — seam hôm nay chỉ nói về màn danh sách.

## Ngoại lệ so với Fiori — cả hai màn

Mỗi chỗ hai màn này không theo List Report hay Object Page của Fiori 1.154, ngoài ngoại lệ chung của khuôn ở [ListScreen.md](../Templates/ListScreen.md) §8. Lý do theo năm mã của ADR-0141 quyết định 39; ngoại lệ giữ chức năng đang có (`nghiep-vu`) đã duyệt bằng câu của người dùng ở ADR-0141 quyết định 42.

| # | Chỗ | Fiori | Màn người dùng | Lý do | Vì sao |
| --- | --- | --- | --- | --- | --- |
| 1 | Lối vào chi tiết | List Report: bấm cả dòng (`ColumnListItem` `type="Navigation"`) | Chỉ liên kết ở ô "Tên đăng nhập"; không bấm cả dòng | `nghiep-vu` | Người dùng chốt 2026-10-08; ca ghim ở màn — giữ chức năng đang có |
| 2 | "Xoá bộ lọc" ở hàng chip gỡ cả từ khoá tìm | Fiori không có hàng chip (thanh lọc `FilterBar`) | Màn đưa từ khoá vào chip; "Xoá bộ lọc" gỡ cả từ khoá; thiếu `core.role.read` gỡ cả `roleId` | `nghiep-vu` | Một điều kiện đang chặn dữ liệu phải thấy và gỡ được; quyết định người dùng 2026-11-11 |
| 3 | Xung đột khi lưu trong hộp form | `MessageBox` một nút | `Alert` `warning` trong hộp đang mở + nút "Tải lại" | `nghiep-vu` | Hộp form còn mở với giá trị người dùng nhập; giữ chức năng đang có |
| 4 | Hộp xác nhận "rời biểu mẫu" khi bỏ hộp tạo đã đổi | `sap.m.Dialog` không tự hỏi | Hỏi bằng hộp xác nhận, chữ `chung.roiBieuMau.*` | `nghiep-vu` | Chức năng đang có, đã ghim bằng ca |
| 5 | Thanh lọc | `FilterBar` | Nút "Bộ lọc", panel, chip | `cho-nguon` | Q7 — giữ tạm |
| 6 | Toolbar thiếu Nhập | Bản xem trước: Nhập | Không khai `import` | `nghiep-vu` | Chưa có endpoint nhập; giao diện không hiện nút chưa làm được — ADR-0152 quyết định 6. Hành động hàng loạt, cột chọn và *Xuất N* đã có từ ADR-0154, nên hai hàng cũ về chúng đã gỡ |

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-11 | Ba hộp thoại ở màn chi tiết gửi bằng `(click)` trên nút chính; hộp sửa (ba ô) không gửi khi Enter, hộp gán không có `<form>` → cả ba bọc thân trong `<form id>`, nút chính `type="submit"` gắn `form`, Enter trong ô gửi | Người dùng chốt luật chung cho mọi hộp thoại có form — [Dialog.md](../Components/Dialog.md) mục *Hộp thoại có form*. Hộp tạo ở `Drawer` đã gửi bằng Enter; hai khung cùng loại việc phải cùng cách |
| 2026-11-11 | Khung giữ chỗ của màn chi tiết hiện ngay → hiện khi lần tải đầu quá một giây (`deferredLoading()`) | Người dùng chốt theo NXT ([Skeleton.md](../Components/Skeleton.md) *Cần chốt* 1): tải nhanh không nháy khung |
| 2026-11-11 | Tải lại chi tiết sau thao tác quá một giây: spec màn nói chuyển sang khung giữ chỗ → giữ dữ liệu cũ, không chuyển | Phiên chính chốt theo uỷ quyền chung duyệt hành vi theo NXT: khớp [Skeleton.md](../Components/Skeleton.md) hàng 11 của bảng hành vi, ca [CT-DT] `tải lại sau thao tác khi đã có dữ liệu → giữ nguyên hai thẻ, không thay bằng skeleton` và mã hôm nay — `.page.html` chuỗi `[loading]="dangTai() && !nd"` chỉ bật khi chưa có dữ liệu; không sửa mã |
| 2026-11-11 | Danh sách: bảng một dòng, cuộn ngang, cột ghim, phân trang số → Responsive Table, dòng con khi hẹp, tải thêm "Thêm [ n / N ]"; `pageSize` của chế độ xem thành ngưỡng tải thêm | Fiori; người dùng duyệt Q1 và việc giữ `pageSize` (lô 0b) |
| 2026-11-11 | Form tạo người dùng: `Drawer` `md` → `Dialog` `md`; nghiệp vụ, câu chữ giữ | Fiori không có ngăn kéo; Q2 |
| 2026-11-11 | Lỗi, cảnh báo đi toast → hộp thông báo (`MessageBox`); toast chỉ thành công | Q3 |
| 2026-11-11 | "Đã khoá" `Tag` `danger` → `ObjectStatus` Warning | Q4 |
| 2026-11-11 | Thao tác dòng hiện khi rê → luôn hiện, nút tràn `overflow`; hộp thoại bỏ nút ✕, nút nhấn mạnh trước Huỷ sau; chế độ xem đã sửa "Đã sửa" → "\*"; chi tiết đang tải khung giữ chỗ → lớp phủ bận; icon Tabler → SAP-icons | Fiori Horizon (lô 0b) |
| 2026-11-11 | Mục *Độ lệch so với khuôn NXT* → *Ngoại lệ so với Fiori* | Thứ bậc Fiori → NXT |
| 2026-11-11 | `pageSize` của chế độ xem đổi nghĩa thành ngưỡng → **bị bỏ qua**, ngưỡng cố định 20; nút "Thêm" → **"Tải thêm"**; tải lại sau ghi → **về lô đầu**; sắp xếp → menu cột | Người dùng trả lời sau cùng về `pageSize` (ADR-0141 quyết định 40); còn lại phiên chính chốt theo uỷ quyền 11/11 |
| 2026-11-11 | Ô email vẽ qua `app-break-text` → chữ trần, xuống dòng theo `sap.m.Text` | Phiên chính chốt theo uỷ quyền 11/11 ([Table.md](../Components/Table.md) *Cần chốt* 14) |
| 2026-11-12 | "URL và dây mang `page`, `pageSize`" → URL **không** mang `page`, `pageSize`, dây vẫn mang; hàng *Danh sách: Responsive Table* thành có ở mã | [fe-architecture.md](../../quy-uoc/fe-architecture.md) §2.8 luật 2; mã lô 2 đọc 2026-11-12. Phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-12 | Bảng *có thật hôm nay* sau lô 3a: form tạo `Drawer` → `Dialog` `md`, lỗi tầng `core/` và cảnh báo 409 → hộp thông báo, chi tiết đang tải → lớp phủ bận, bảng Responsive + `popinBelow`, nhãn `ObjectStatus` — từ "Chưa/Nợ FE" sang "Có"; Mở khoá `NOT_FOUND` chưa tải lại danh sách → 🚧 giữ hành vi cũ | Mã lô 3a đã về; phiên chính chốt theo uỷ quyền 2026-11-12 (nghiệp vụ hiện tại thắng spec ở vế tải lại) |
| 2026-11-12 | Mở khoá `NOT_FOUND`: hộp lỗi "rồi tải lại danh sách" (🚧 chưa làm) → hộp lỗi, **không** tải lại danh sách; gỡ 🚧 ở bảng đầu tệp, mục danh sách và bảng mã lỗi của màn chi tiết. Gỡ trỏ tới spec `Drawer` đã rút (dòng *Đóng khi chưa lưu*, mục *Cần chốt*) | Phiên chính chốt theo uỷ quyền 2026-11-12: nghiệp vụ hiện tại thắng spec (ADR-0141 quyết định 42); `Drawer` rút theo [`../COMPONENTS.md`](../COMPONENTS.md) §8 |
| 2026-11-16 | Danh sách: `core-table` Responsive, "Tải thêm [ n / N ]" ngưỡng 20, `pageSize` của chế độ xem bị bỏ qua, URL không mang `page`, `pageSize`, nút Xuất icon `excel-attachment` mang số lượng → `DataGrid` một dòng mỗi hàng, `Pagination` số trang (20, 50, 100), URL và chế độ xem mang `page`, `pageSize`; `Toolbar` khai Tìm, Lọc, Chế độ xem, Cài đặt bảng, Thêm, Xuất theo bộ lọc hiện tại; không cột chọn; không Nhập, không hành động hàng loạt | Người dùng chốt "sửa toàn bộ code sang component mới" 2026-11-16 — [ADR-0152](../../adr/0152-mo-luot-chuyen-man-ba-danh-sach-sang-datagrid-phan-trang-so-toolbar-chi-hanh-dong-co-be-go-data-table-roi-table-cuoi-luot.md) |
| 2026-11-16 | Sau thao tác ghi trên một dòng (Sửa, Khoá, Mở khoá, Đặt lại mật khẩu, Gán vai trò) và nút "Thử lại": "tải lại danh sách về trang 1" → tải lại và giữ trang đang xem (`reload({ keepPage: true })`); chỉ thao tác Tạo về trang 1. Gỡ "Sửa (chỉ ở dạng thu gọn)" khỏi hàng mục menu dòng — cột hành động luôn có nút Sửa icon và menu ⋯ ở mọi bề rộng; bỏ `nguoiDung.hanhDong.sua` khỏi hàng đó (khoá vẫn dùng ở màn chi tiết) | [fe-architecture.md](../../quy-uoc/fe-architecture.md) §2.8 luật 9; [ADR-0152](../../adr/0152-mo-luot-chuyen-man-ba-danh-sach-sang-datagrid-phan-trang-so-toolbar-chi-hanh-dong-co-be-go-data-table-roi-table-cuoi-luot.md); mã `danh-sach-nguoi-dung.page.ts` chuỗi `this.list.reload({ keepPage: true });` |
| 2026-11-17 | Nút chính "Thêm người dùng…" → "Thêm mới" (không `…`); nút Xuất chữ → chỉ icon, chữ ở tooltip; bỏ chip chỉ đọc "Đơn vị: …" khỏi hàng chip (`core-chip-khoa`, `chipKhoa` không còn ở màn) | Người dùng chốt 2026-11-17 sau khi tự kiểm màn: nhãn một nghĩa cho mọi màn danh sách (bảng dịch hàng 42, ngoại lệ có tên); chữ Xuất chiếm chỗ thanh; tên đơn vị đã ở thanh trên cùng (`AppShell.md` mục *Thương hiệu*) |
| 2026-11-17 | Danh sách: không cột chọn, không hành động hàng loạt, Xuất chỉ theo bộ lọc, không "Xoá" (*card không có endpoint xoá*) → cột chọn (bật khi `bulk` có mục), ba nút hàng loạt Khoá `danger` · Mở khoá `neutral` · Xoá `danger` trên các dòng đã chọn (tối đa 100, mỗi nút theo khoá `core.user.lock` hay `core.user.delete`), chế độ chọn của `Toolbar`, *Xuất N* xuất đúng các dòng đã chọn (vô hiệu trên 100; *chọn tất cả N kết quả* vẫn xuất theo bộ lọc), mục "Xoá" `danger` ở menu "⋯" của dòng và của đầu trang chi tiết, hộp xác nhận [Huỷ][Xác nhận] có số lượng, hộp kết quả từng mục, sau hành động tải lại giữ trang và bỏ chọn các id đã xử lý xong. Nhãn "Khoá", "Mở khoá" và cách hiển thị trạng thái giữ nguyên | Người dùng chốt 2026-11-17, [ADR-0154](../../adr/0154-ngung-hoat-dong-la-khoa-do-quan-tri-xoa-nguoi-dung-la-xoa-mem-giu-ten-dang-nhap-mo-hang-loat-man-nguoi-dung.md) quyết định 8–10; BE chưa về nên phần mới là 📐 |
| 2026-11-17 (sau lượt ADR-0154) | (1) Mọi câu còn tiền tố chờ duyệt của lượt → đã duyệt, gỡ tiền tố; H1–H7 đóng. (2) Khoá hàng loạt: `variant` `danger`, hộp `danger` (ADR-0154 quyết định 8) → `neutral`, hộp `warning` như Khoá từng dòng; Xoá vẫn `danger`. (3) Hộp xác nhận hàng loạt chỉ tiêu đề → tiêu đề + mô tả hậu quả qua `confirmMessageKey` của `ToolbarBulkAction`, mức hộp suy từ `variant`, vẫn `DialogService.confirm`; tiêu đề Xoá bỏ cụm "Không khôi phục được." (nay ở mô tả), thêm `nguoiDung.hangLoat.khoa.moTa`, `nguoiDung.hangLoat.xoa.moTa`. (4) Cột chọn chỉ suy từ `bulk` → suy từ `bulk` HOẶC `export.bySelection`: người chỉ có `core.user.export` có cột chọn, chế độ chọn chỉ còn *Xuất N*. (5) Mất kết nối giữa lúc chạy `bulk-*`: tải lại giữ trang, giữ lựa chọn. (6) Chân hộp thoại: "nút nhấn mạnh trước, Huỷ sau" (bản 2026-11-11) → [Huỷ][nút chính], theo [Dialog.md](../Components/Dialog.md) và mã | Người dùng 2026-11-17 ("sửa sau khi xem trên màn"; "warning hay error dùng component chung, chỉ đổi message"; cột chọn hiện khi có Xuất theo dòng chọn); dòng nhật ký ở [nhat-ky-quyet-dinh.md](../../adr/nhat-ky-quyet-dinh.md). Phần nối mã còn 📐 |
| 2026-11-18 | Hộp gán vai trò riêng (mục menu dòng, nút ở phần Vai trò); hộp sửa `sm` hai ô; ô "Vai trò" của hộp tạo tuỳ chọn, chỉ hiện khi có quyền; khoá `core.user.write`, `core.user.role.assign` → bỏ hộp gán; hộp sửa `md` mang ô "Vai trò" bắt buộc, chỉ đọc khi thiếu quyền gán, "Toàn quyền — quản trị đơn vị" cho đích mang cờ; ô "Vai trò" của hộp tạo bắt buộc, "Thêm mới" cần `core.user.create`, `core.user.assign-role`, `core.role.read`; thêm "Buộc đăng xuất…" ở menu dòng và menu đầu trang chi tiết | Người dùng chốt 2026-11-18 — [ADR-0159](../../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 3, 12, 14; [ADR-0160](../../adr/0160-dang-xuat-xoay-security-stamp-huy-moi-phien-quan-tri-buoc-dang-xuat-mot-nguoi-khong-them-bang-phien.md) quyết định 3 |
| 2026-11-18 (lượt dọn sau thi công) | Hộp xác nhận Buộc đăng xuất ghi `DialogService.confirm` → `core-dialog-confirm` khai báo trong template, hộp giữ mở để hiện lỗi trong hộp; hai hàng *Có thật hôm nay* mới (Buộc đăng xuất, `Alert` đơn vị chưa có vai trò) | Mã đã dựng theo hướng đó (đọc mã 2026-11-18); lệch nhỏ về cách mở hộp, không đổi hành vi hay câu chữ — spec khớp mã, không đổi quyết định nghiệp vụ |
| 2026-11-18 (lượt sau) | (1) Ô "Mật khẩu tạm" của hộp tạo và hộp đặt lại: chỉ ô + nút hiện/ẩn → thêm hai nút phụ "Tạo mật khẩu", "Sao chép" (component `core-temp-password-field`, mã đã về). (2) Menu ⋯ dòng và đầu trang chi tiết: ẩn Khoá, Buộc đăng xuất…, Đặt lại mật khẩu, Xoá chỉ khi dòng là chính mình → còn ẩn khi đích mang `hasPermissionBypass`, **trừ** khi người xem là tài khoản vận hành đang làm việc trong đơn vị (`workingTenant = true`); gỡ câu "FE không biết trước để ẩn mục" và mục *Chờ `architect`* về cờ trong `items` (card đã có trường). (3) Ô chọn vai trò: `minChars` 2 → 0 — mở ô với chuỗi rỗng là gọi máy chủ, hiện danh sách vai trò ngay, gõ thì lọc tiếp; `debounce` giữ theo component | (1) Người dùng chốt 2026-11-18, [FormField.md](../Components/FormField.md). (2) Ngoại lệ luật 4–6 ở [users.md](../../contracts/users.md) §2, [ADR-0159](../../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 19; mã đã sửa (đọc mã 2026-11-18). (3) Người dùng chốt 2026-11-18 sau báo lỗi: ô Vai trò ở Thêm mới, Sửa, Chi tiết mở ra trống, tưởng không tải được; mã: `models/nguong-tim-vai-tro.ts`, chuỗi `SO_KY_TU_TOI_THIEU_TIM_VAI_TRO = 0` |
| 2026-11-18 | Lỗi thường, cảnh báo của thao tác (xuất, mở khoá, xoá một dòng, xung đột 409, 429, `NO_SELECTED_ROWS`) hiện bằng hộp thông báo lỗi, hộp cảnh báo → toast đỏ, vàng khi màn không tự hiện tại chỗ; lỗi nặng giữ hộp | Người dùng chốt 2026-11-18 (quyết định 3); [`fe-api-client.md`](../../quy-uoc/fe-api-client.md) §2.2, đoạn *Kênh hiện lỗi*. Kết quả hàng loạt một phần (hộp kết quả) chưa nêu trong quyết định — giữ hộp, chờ người dùng |
| 2026-11-23 | Cột Vai trò chữ nối dấu phẩy, phần Vai trò ở chi tiết `Tag` tông `none` → mỗi vai trò một `Tag` tông `cat-<n>`, cùng tông ở hai chỗ; cách suy `n` và dòng từ hai vai trò chưa chốt — tới khi chốt giữ hình cũ | Người dùng chốt 2026-11-23 tô màu như bản xem trước bộ màu, khối *Màn Người dùng — xem tổng thể*; luật *Chọn `n`* ở [DESIGN.md](../DESIGN.md) §2 — câu hỏi lúc đó nay là quyết định ở chính đoạn *Chọn `n`* (tông `none` trong lúc tạm dừng) — và *Cần chốt* mục *Bộ màu* |
| 2026-11-23 (sau) | Cách suy `n` cho vai trò và dòng từ hai vai trò: chưa chốt, giữ hình cũ → tông lưu trên vai trò (đổi ở hộp vai trò của `11-vai-tro.md`); ô danh sách là nhãn vai trò đầu kèm "+n", rê chuột hiện đủ danh sách; cột Vai trò khai `wrap`, tên dài xuống dòng | Người dùng chốt 2026-11-23 ba câu của mục *Bộ màu*; [DESIGN.md](../DESIGN.md) §2, đoạn *Chọn `n`*; [DataGrid.md](../Components/DataGrid.md) đoạn *Ngoại lệ — cột `wrap`*; [Tooltip.md](../Components/Tooltip.md) nguồn chữ `data-core-tooltip-text` |
| 2026-11-23 (sau nữa) | Tông lưu trên vai trò, đã chốt → **tạm dừng**, chưa bỏ: tông của nhãn vai trò chờ câu hỏi ở DESIGN.md §10 lúc đó, nay đã chốt `none` ([DESIGN.md](../DESIGN.md) §2, đoạn *Chọn `n`*); giữ nhãn đầu kèm "+n", cột `wrap`, trạng thái giữ tông trạng thái | Người dùng tạm dừng hướng tông lưu trên bản ghi cùng ngày (qua phiên chính); lượt trước dừng giữa chừng để lại câu dở — dọn cho nhất quán |
| 2026-11-23 (cuối) | Tông nhãn vai trò trong lúc hướng tông lưu trên bản ghi tạm dừng: chờ → `none`, ở cột Vai trò của danh sách và phần Vai trò của chi tiết | Người dùng trả lời câu 13 của [DESIGN.md](../DESIGN.md) §10 (qua phiên chính) |
