---
kind: lich-su
scope: core
verified: chua-doi-chieu
---

# Ma trận phân quyền — màn hình

> # 🗄️ TÀI LIỆU LỊCH SỬ
>
> **Màn đã bỏ ngày 2026-11-18 — đừng dựng theo tệp này, đừng trỏ vào nó từ spec sống.** Người dùng chốt bỏ hẳn màn ma trận chung vai trò × quyền; quyền của **một** vai trò sửa ở trang chi tiết vai trò ([ADR-0159](../../adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md) quyết định 3, phương án E). Tệp giữ vì nó là bằng chứng hành vi đã duyệt — hỏi khi gỡ quyền, giữ thay đổi khi 409, áp lại sau tải, lý do khoá từng ô — và là chỗ tra khi rút lui theo mục *Rút lui nếu sai* của ADR đó.
>
> | Trong file này | Thực tế hiện nay |
> | --- | --- |
> | Tuyến `/quan-tri/phan-quyen`, mục menu `quan-tri-phan-quyen`, khoá `core.permission.read`, `core.permission.write` | Tuyến và mục menu bỏ; khoá đọc là `core.role.read`, khoá ghi là `core.role.grant` — trang `/quan-tri/vai-tro/:id`, [`11-vai-tro.md`](./11-vai-tro.md) mục *Chi tiết vai trò* |
> | Một lời gọi `GET`, `PUT …/permissions/matrix` cho mọi vai trò, token là băm cả tập | `GET`, `PUT /roles/{id}/permissions` cho một vai trò, token là `version` của vai trò — [`../../contracts/permissions.md`](../../contracts/permissions.md) §3, §4, §6 |
> | Hàng là quyền, cột là vai trò, nhóm theo tài nguyên; bảng `<table>` gốc dựng tay | Hàng là màn hình, cột là thao tác chuẩn cộng cột "Khác"; component [`../Components/CheckMatrix.md`](../Components/CheckMatrix.md) |
> | Sau lưu `GET` lại ma trận để lấy `version` | `PUT` trả `version` mới, không `GET` lại |
> | Luồng hỏi khi gỡ, giữ thay đổi khi 409, bảng *Áp lại sau 409*, lý do khoá từng ô | Giữ, chép lại vào [`11-vai-tro.md`](./11-vai-tro.md) mục *Chi tiết vai trò* — nguồn sống là tệp đó |
> | Khoá dịch `phanQuyen.*` | Bỏ cùng màn; câu đã duyệt sang khoá `vaiTro.quyen.*` và `chung.bangDanhDau.*` |
>
> Nguồn sống: [`11-vai-tro.md`](./11-vai-tro.md) mục *Chi tiết vai trò*; [`../Components/CheckMatrix.md`](../Components/CheckMatrix.md).

Nhãn lúc còn sống — 🚧 ĐÃ CHỐT — ĐANG THI CÔNG: Màn đã dựng ở `src/FE` bằng cấu kiện bảng `table[coreTable]` trong `core-table-scroll`, ô đánh dấu `core-checkbox` có `readonly`. Màn không phải màn danh sách — ngoại lệ có tên ở [ListScreen.md](../Templates/ListScreen.md) §2; spec ghép từ component Core theo quyết định 4 của [ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md), chỗ khác nguồn hình thức ghi ở cuối. Chỗ code chưa theo nằm ở bảng "Có thật hôm nay → sẽ thành" ngay dưới. Chưa ai mở source ra so trọn từng mục nên `verified:` giữ `chua-doi-chieu`.

**Hình thức theo HIG đã dịch ([DESIGN.md](../DESIGN.md) §1.2).** Ma trận là bảng ô đánh dấu: ô một dòng, cột "Quyền" **ghim** khi cuộn ngang, cuộn cả dọc lẫn ngang — giữ. Thanh chân dồn phải theo thứ tự [Huỷ thay đổi][Lưu ma trận], nút chính ở mép cuối (hàng 35, 39); nhãn "Vai trò hệ thống" là `Tag` tông `none`; đang tải lần đầu là **lớp phủ bận** hiện sau khoảng trễ của LW14 thay hàng giữ chỗ; ô đánh dấu có dấu tick, không chỉ bằng màu (hàng 11, 53); icon theo [Icons.md](../Icons.md). **Nghiệp vụ giữ nguyên** — bảng checkbox D12, lưu cả ma trận một lần kèm `version`, huỷ thay đổi, hỏi khi gỡ quyền, lý do khoá từng ô, mọi câu thông báo và hợp đồng API (ADR-0141 quyết định 42). Lỗi lưu, lỗi tải hôm nay đã là `Alert` trong trang — đúng Q3, giữ; "toast chung" của lớp xuyên suốt đọc là hộp thông báo lỗi theo Q3.

Quản trị đơn vị xem, sửa ma trận vai trò × quyền của đơn vị hiện hành: tick ô rồi lưu **toàn bộ** ma trận một lần — bước 3–5 của [P1](../../luong/P1-tao-vai-tro-va-gan-quyen.md). Một màn, hai hộp xác nhận. Nghiệp vụ (deny-by-default, `version`, luật phủ đủ danh mục, bất biến vai trò hệ thống): [permissions.md](../../contracts/permissions.md) §2–§6 — không chép lại. Ma trận là **bảng ô đánh dấu**, không phải lưới điều hướng bằng phím mũi tên ([Table.md](../Components/Table.md) §Khi nào dùng).

> **Khung:** khung ứng dụng ([00-khung-ung-dung.md](./00-khung-ung-dung.md))
> **Quyền:** `core.permission.read` để vào và đọc; `core.permission.write` để sửa và lưu ([permissions.md](../../contracts/permissions.md) §1). Guard theo [fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §1 — thiếu quyền đọc thì bị chặn, không thấy nội dung.

## Có thật hôm nay → sẽ thành

Đối chiếu lại 2026-11-12 sau lô 3b, chỉ bằng đọc mã (không chạy ứng dụng); hàng không ghi ngày khác là đọc 2026-11-10 và chưa đọc lại. `.html` và `.ts` dưới đây là `ma-tran-phan-quyen.page.html` và `ma-tran-phan-quyen.page.ts` ở `src/FE/src/app/platform/quan-tri/phan-quyen/pages/ma-tran/`. Neo bằng chuỗi tìm được trong tệp. Code của màn đang được chuyển sang component mới trong cùng ngày, nên bảng ghi trạng thái lúc đọc mã.

| Khoản | Có thật hôm nay | Sẽ thành |
| --- | --- | --- |
| Tuyến, guard, chặn rời màn | `src/FE/src/app/platform/quan-tri/phan-quyen/phan-quyen.routes.ts`: chuỗi `permissionGuard('core.permission.read')`, chuỗi `canDeactivate: [unsavedChangesGuard]`; `.ts`: chuỗi `this.unsavedChanges.dangKy(` | Giữ |
| Nút Huỷ và Lưu | Có (đọc mã 2026-11-12) — `.html`: chuỗi `<core-action-bar>` trong khối `@if (coQuyenGhi())`, là phần tử cuối của trang; chuỗi `<span coreActionBarStatus>` trong `@if (coDoi())` hiện chữ `phanQuyen.thanhChan.coThayDoi`; hai nút (đọc lại 2026-11-17): `variant="secondary"` ("Huỷ thay đổi") **trước**, `variant="primary"` ("Lưu ma trận") **sau** — đảo sau lần đo 2026-11-16, `[disabled]="!coDoi() \|\| dangTaiLaiMaTran()"`; lý do khoá ở `[coreTooltip]` với `phanQuyen.thanhChan.chuaDoi` và `phanQuyen.thanhChan.choDuLieuMoi`; `<core-page-header` chỉ tiêu đề và mô tả; vùng đầu của `core-action-bar` ẩn khi không có thông báo nên không thừa khe dọc khi hai nút giãn hết bề rộng dưới `$bp-xs` | Giữ — thứ tự [Huỷ thay đổi][Lưu ma trận] theo bảng dịch hàng 35, 39, [ActionBar.md](../Components/ActionBar.md); chưa đo lại bằng trình duyệt — `test-engineer` |
| Thông báo cả màn | `.html`: chuỗi `<core-alert tone="info">`, chuỗi `<core-alert tone="danger">` với `<strong>` tiêu đề và nút ở chuỗi `coreAlertActions`; chuỗi `<div coreLiveRegion="assertive">` bao hai `Alert` lưu hỏng và xung đột | Giữ — đã là `core-alert` ([Alert.md](../Components/Alert.md)). Tiêu đề thay `<strong>` bằng `heading` |
| Khung và vùng cuộn | Có (đọc mã 2026-11-12) — `.html`: chuỗi `<core-card class="ma-tran__khung" fill padding="none">` bọc `<core-table-scroll [label]=` kèm `fill`; `<table coreTable stickyHeader [loading]=` | Giữ ([Card.md](../Components/Card.md), [Table.md](../Components/Table.md)) |
| Cột "Quyền" cố định khi cuộn ngang | Có (đọc mã 2026-11-12) — `.html`: chuỗi `<th scope="col" class="core-table__sticky">` và `<th scope="row" class="core-table__sticky">` | Giữ |
| Nhóm hàng | `.html`: chuỗi `<th scope="rowgroup" [attr.colspan]="soCot()">`, mỗi nhóm một `<tbody>`; hàng quyền `<th scope="row">` | Giữ |
| Nhãn quyền và `code` | `.html`: chuỗi `<span class="ma-tran__ten">` rồi chuỗi `<span class="ma-tran__ma">{{ hang.code }}</span>` — `code` là dòng phụ dưới nhãn, không tooltip, không `tabindex` (đọc mã 2026-11-11); ca [MT-TT] `mã quyền hiện ngay thành chữ thấy được dưới tên quyền — không đợi rê chuột, không dựng hộp lời chú nào`, ca lưới `mã quyền hiện thành chữ thấy được dưới tên quyền; Tab không dừng ở tên quyền và không có lời chú` | Giữ — đã thành hiện trạng (phiên chính chốt 2026-11-11, thay cách "giữ tooltip + `tabindex=0`" chốt sáng cùng ngày; [Tooltip.md](../Components/Tooltip.md) *Cần chốt* #3). Kiểu chữ dòng phụ do mã chọn: `--core-color-text-subtle`, `--core-typography-caption` |
| Ô đánh dấu | Có (đọc mã 2026-11-12) — `.html`: chuỗi `<core-checkbox` kèm `hideLabel`, `[readonly]="lyDoKhoa !== null"`, `[invalid]="coLoiO(hang.permissionId, vt.id)"`, `(toggled)=`; mô tả lý do khoá nối **tự động** vào ô đang giữ focus bên trong `core-checkbox` ([Tooltip.md](../Components/Tooltip.md)) — màn không còn `[describedBy]` | Giữ |
| Lý do khoá hiện trên ô | Có (đọc mã 2026-11-12) — `.html`: chuỗi `[coreTooltip]="lyDoKhoa ? (lyDoKhoa \| translate) : ''"`; `.ts`: chuỗi `protected lyDoKhoaO(hang: HangHienThi, roleId: string): LyDoKhoaO \| null {` — ba câu `phanQuyen.o.lyDoKhoaHeThong`, `phanQuyen.o.lyDoKhoaChiXem`, `phanQuyen.o.lyDoKhoaDangTaiLai`, mỗi ô khoá đúng một câu (ca bền hơn thắng). Ca ghim đọc lý do: `ma-tran-phan-quyen.giu-hanh-vi-tooltip.spec.ts`, `ma-tran-phan-quyen.page.giu-hanh-vi-nhap-lieu.spec.ts` — một số ca còn đỏ ở lượt 3b (giao `frontend-expert`, chưa đối chiếu lại) | Ca ghim đỏ: `frontend-expert` / `test-engineer` |
| Tiêu đề cột vai trò hệ thống | Có (đọc mã 2026-11-12) — `.html`: chuỗi `<core-tag tone="none">{{ 'vaiTro.loai.heThong' \| translate }}</core-tag>` (nhãn "Vai trò hệ thống" theo `ObjectStatus`, tông `none`; dấu phẩy ngăn tên và nhãn ẩn thị giác) | Giữ |
| Dấu "đã đổi" | `.html`: chuỗi `ma-tran__o--da-doi` và `<span class="sr-only">{{ 'phanQuyen.o.daDoi'` | Giữ |
| Hộp xác nhận gỡ quyền | `.html`: chuỗi `<core-dialog-confirm` kèm `severity="warning"` và `phanQuyen.xacNhanGo.tieuDe` | Giữ |
| Hai ca rỗng | `.html`: chuỗi `variant="not-configured"` và `variant="first-use"` kèm chuỗi `coreEmptyActions`, thay cả khối bảng; không còn `size` — cỡ mặc định `md` | Giữ — [Table.md](../Components/Table.md) §Trạng thái `empty` cho phép `EmptyState` thay cả cấu kiện bảng |
| Lỗi tải | Có (đọc mã 2026-11-12) — `.html`: chuỗi `<core-alert tone="danger" [title]="'phanQuyen.loi.taiThatBai' \| translate"` trong `<td [attr.colspan]="soCot()">`, nút `chung.thuLai` ở chuỗi `coreAlertActions` | Giữ |
| Tô viền lỗi theo `messageParams` (cả hàng, cả cột) | Có (đọc mã 2026-11-12) — `.ts`: chuỗi `const thamSo = err.body?.error.messageParams;`, chuỗi `protected coLoiO(permissionId: string, roleId: string): boolean {` — `CORE.PERMISSION.NOT_FOUND` tô viền **cả hàng** của quyền (`messageParams.PermissionId`), `CORE.PERMISSION.ROLE_NOT_FOUND` tô viền **cả cột** của vai trò (`messageParams.RoleId`), cộng `Alert` `danger` (card [permissions.md](../../contracts/permissions.md) §6: 422, không `fieldErrors`; chỗ chỉ id sai là `messageParams`) | Giữ ([Checkbox.md](../Components/Checkbox.md) trạng thái `error`) |
| Luồng lưu, áp lại sau 409 | `.ts`: chuỗi `bamLuu`, chuỗi `version: mt.version`, chuỗi `taiMaTranSauLuu`, chuỗi `CORE.PERMISSION.VERSION_MISMATCH`, chuỗi `apDuLieuMoi` | Giữ nguyên hành vi — sơ đồ luồng lưu bên dưới |
| Nhãn hệ thống `Tag` tông `none`; lớp phủ bận lần đầu | Có (đọc mã 2026-11-12) — nhãn hệ thống: hàng *Tiêu đề cột vai trò hệ thống*; lớp phủ bận lần đầu: `.html`, chuỗi `<core-busy-indicator [busy]="dangTai()" />` trong khung (thay `tbody[coreTablePlaceholder]`); tải lại chỉ mờ và khoá ô để ô khoá còn focus được (lô 3b). Thứ tự nút thanh chân: hàng *Nút Huỷ và Lưu* | Không còn nợ |
| Đệm dưới của trang (viết 2026-11-17) | Theo khung chung — [AppShell.md](../Components/AppShell.md) bảng đầu tệp, hàng *Đệm dưới của vùng nội dung* | Thanh chân dính đáy giữ như hôm nay; khi trang không cuộn, thanh dừng cách đáy khung nhìn đúng đệm dưới `--core-space-section-md` |

---

## Ma trận phân quyền (`/quan-tri/phan-quyen`)

### Sơ đồ bố cục

Không phải màn danh sách — ngoại lệ có tên ở [ListScreen.md](../Templates/ListScreen.md) §2: không `Search`, không `ViewManager`, không `Pagination` (card cấm phân trang danh mục quyền, [permissions.md](../../contracts/permissions.md) §4). Chế độ xem đã lưu không áp dụng: không có tìm kiếm, bộ lọc, sắp xếp hay cột tuỳ biến để lưu.

```text
- Khung ứng dụng — 00-khung-ung-dung.md
  - main — vùng nội dung: đệm ngang --core-layout-page-padding-inline; đệm dọc --core-space-section-md cả trên lẫn dưới
           (AppShell.md mục Kích thước); cột flex dọc, khe --core-space-section-sm;
           màn lấp đúng chiều cao main nên main không cuộn — chỉ vùng cuộn của bảng cuộn (cả dọc lẫn ngang)
    - PageHeader — title + description; KHÔNG nút (nút ở thanh chân)
    - core-alert tone="info" — chỉ khi THIẾU core.permission.write: màn ở chế độ chỉ xem
    - core-alert tone="danger" — chỉ khi lưu hỏng (bảng mã lỗi); ca 409 mang nút "Tải lại ma trận" ở [coreAlertActions];
        nằm trong vùng [coreLiveRegion]="assertive" luôn có mặt trên trang để lỗi được đọc lên (Alert.md §Accessibility)
    - core-card fill padding="none" — không heading; khung một viền cho cả bảng
      - core-table-scroll fill, label = tên bảng — role="region", tabindex="0"; vùng cuộn DUY NHẤT của màn
        - table[coreTable] stickyHeader — <caption> ẩn thị giác; loading khi tải lần đầu hoặc tải lại
          - thead: một hàng
              th scope="col" "Quyền" — cột ghim (.table__sticky)
              th scope="col" mỗi vai trò một cột, theo thứ tự response: tên vai trò;
                  isSystem → Tag tông none (không icon) "Vai trò hệ thống" cạnh tên
          - thân — theo trạng thái:
              loading lần đầu: thân trống dưới lớp phủ bận BusyIndicator (hiện sau khoảng trễ LW14), tiêu đề cột giữ
              lỗi tải: một tbody, một tr, một td colspan = số cột → core-alert tone="danger" + nút "Thử lại"
              có dữ liệu: MỖI nhóm một tbody
                - tr nhóm: đúng một th scope="rowgroup" colspan = số cột; chữ = bản dịch resourceNameKey
                    (thiếu bản dịch thì resourceKey); không ô tick, không đổi nền khi rê chuột
                - tr quyền, mỗi quyền một hàng:
                    th scope="row" (cột ghim) — nhãn = bản dịch nameKey; dòng phụ = code, chữ phụ
                    td mỗi vai trò — core-checkbox hideLabel; label nêu cả quyền lẫn vai trò
                        checked  = roleId ∈ grantedRoleIds của hàng (hoặc giá trị đã sửa, chưa lưu)
                        readonly = đang tải lại, hoặc thiếu core.permission.write, hoặc hàng core.permission.write × cột isSystem
                        mọi ô readonly: kèm coreTooltip một câu lý do theo ca + describedBy — bảng "Lý do khoá của ô"
                        ô đã đổi so với lần tải gần nhất: dải nhấn ở mép trái ô, kèm chữ ẩn "đã đổi, chưa lưu"
    - core-action-bar — phần tử cuối của cột flex, dính đáy; CHỈ vẽ khi có core.permission.write
      - [coreActionBarStatus]: "Có thay đổi chưa lưu" khi có ô đổi; trống khi chưa
      - nút (dồn phải): button secondary "Huỷ thay đổi" · button primary "Lưu ma trận" — huỷ trước, nút chính cuối ở mép cuối
          (bảng dịch hàng 35, 39; ActionBar.md)
          cả hai khoá (aria-disabled, kèm lý do) khi chưa có ô đổi; "Lưu" còn khoá khi chờ version mới sau lưu; loading khi đang gửi
      - messages: rỗng — lỗi theo chỉ số tô ngay ô, không đưa vào danh sách thông báo
- Hộp xác nhận gỡ quyền — core-dialog-confirm mức warning, lớp nổi
- Hộp rời trang khi còn thay đổi chưa lưu — app-unsaved-changes-dialog đứng ở gốc ứng dụng (app.html), unsavedChangesGuard mở; màn không dựng
```

| Quyết định | Căn cứ |
| --- | --- |
| Dữ liệu từ **một** lời gọi `GET /api/v1/core/permissions/matrix`: hàng = mọi quyền của danh mục, cột = mọi vai trò; hàng **không bao giờ** dựng từ bảng cấp quyền; màn không gọi `.../by-resource` | card §5, §2 điểm 2, §7 |
| Gom nhóm theo tài nguyên **ở FE**, mỗi nhóm một `<tbody>` và một hàng tiêu đề nhóm `th scope="rowgroup"` trải hết số cột — cấu kiện bảng không có `groupBy`, nơi dùng tự vẽ. Nhóm theo thứ tự xuất hiện đầu tiên trong `rows`; màn truyền `rows` đã xếp để hàng cùng `resourceKey` nằm liền nhau | card §5 · [Table.md](../Components/Table.md) §Biến thể, dòng *Nhóm hàng*, và bảng hành vi hàng 29 |
| Bảng ô đánh dấu **không** là lưới điều hướng bằng phím mũi tên: không `role="grid"`, `Tab` đi qua từng ô theo thứ tự DOM. Ô khoá vẫn nhận focus và đọc được lý do | [ADR-0131](../../adr/0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 4 · [Table.md](../Components/Table.md) §Accessibility · [Checkbox.md](../Components/Checkbox.md) trạng thái `readonly` |
| Ô khoá dùng `readonly` kèm lý do qua `coreTooltip` cộng `describedBy`, không `disabled`: người dùng bàn phím tới được ô và nghe được lý do | [Checkbox.md](../Components/Checkbox.md) §Danh sách hành vi, hàng 5 |
| Ô hàng `core.permission.write` × cột `is_system` là ô bất biến, hiện `readonly` kèm lý do, thay vì cho tick rồi nhận 422 `CORE.PERMISSION.SYSTEM_ROLE_CANNOT_LOSE_WRITE`; mã vẫn có chỗ hiện ở bảng lỗi phòng dữ liệu lệch. Chỉ ô bất biến mang câu lý do này | card §6 |
| Thanh lưu/huỷ là `ActionBar` dính đáy, không phải nút ở `PageHeader`: người dùng cuộn xuống hàng cuối vẫn thấy nút kết thúc, và có chữ báo còn thay đổi chưa lưu. Thanh chỉ vẽ cho người có quyền ghi — người chỉ xem không có hành động kết thúc nào. Thanh dính đáy **giữ như hôm nay** dù `windows`, `layout` — macOS khuyên tránh hành động ở đáy cửa sổ: mặc định theo đề xuất, người dùng chưa duyệt riêng ([DESIGN.md](../DESIGN.md) §10 câu 4) | [ActionBar.md](../Components/ActionBar.md) §Khi nào dùng; [PageHeader.md](../Components/PageHeader.md) §Khi nào dùng |
| Thứ tự nút ở thanh chân: [Huỷ thay đổi][Lưu ma trận] — huỷ trước, nút chính ngoài cùng ở mép cuối, như mọi chân hành động kết thúc của Core | Bảng dịch hàng 35, 39 ([DESIGN.md](../DESIGN.md) §1.2); [ActionBar.md](../Components/ActionBar.md). Mặc định theo đề xuất 2026-11-17, người dùng chưa duyệt riêng |
| Cột "Quyền" ghim khi cuộn ngang bằng lớp `.table__sticky` của cấu kiện bảng, để nhãn quyền không trôi khỏi khung khi ma trận có nhiều vai trò. Cái giá còn lại: hàng tiêu đề nhóm `colspan` không phải ô ghim nên chữ nhóm cuộn đi khi cuộn ngang — `Cần chốt` 1 | [Table.md](../Components/Table.md) §Biến thể, dòng *Cố định cột định danh* |
| Khung bảng là `Card` `fill` không tiêu đề; cấu kiện bảng không tự vẽ khung | [Table.md](../Components/Table.md) §Khung; [Card.md](../Components/Card.md) |
| Luồng lưu: xác nhận nếu có gỡ quyền, tải lại từ server sau khi lưu; `version` cho lần lưu kế lấy từ lần `GET` đó, không dùng `version` trong response 200 của `PUT` | Quyết định giữ ở chính spec này — sơ đồ luồng lưu ngay dưới bảng |

**Lý do khoá của ô** — người dùng chốt 2026-11-11. Mỗi ô `readonly` mang đúng một câu ở `coreTooltip`, cũng là mô tả `describedBy` của ô. Ba ca khớp ba điều kiện khoá của mã (`.ts`, hàm `oBiKhoa`, đọc mã 2026-11-11). Nhiều ca cùng đúng thì lấy ca **đứng trên** — ca bền hơn, nên câu vẫn đúng sau khi ca tạm qua đi.

| Thứ tự | Ca khoá | Câu | Khoá i18n |
| --- | --- | --- | --- |
| 1 | Ô bất biến: hàng `core.permission.write` × cột vai trò `isSystem` | Vai trò hệ thống luôn giữ quyền sửa phân quyền. | `phanQuyen.o.lyDoKhoaHeThong` |
| 2 | Thiếu `core.permission.write` — màn ở chế độ chỉ xem (dòng *403* ở *Trạng thái*) | Cần quyền sửa phân quyền để thay đổi ô này. | `phanQuyen.o.lyDoKhoaChiXem` |
| 3 | Đang tải lại ma trận — sau lưu, sau "Tải lại ma trận", sau "Thử lại" (dòng *đang tải* ở *Trạng thái*) | Đang tải lại ma trận. | `phanQuyen.o.lyDoKhoaDangTaiLai` |

Không ca nào khác: **đang lưu** không khoá ô (dòng *đang lưu* ở *Trạng thái*); lần tải đầu chưa có ô — thân bảng trống dưới lớp phủ bận.

```text
bấm "Lưu ma trận"
   ├─ không ô nào chuyển từ có → không  ─────────────▶ gửi PUT
   └─ có ít nhất một ô gỡ quyền ─▶ core-dialog-confirm warning, câu mang SỐ ô bị gỡ
                                      ├─ huỷ  → giữ nguyên thay đổi trên màn
                                      └─ xác nhận → gửi PUT
PUT gửi version của lần GET gần nhất + entries phủ đủ MỌI hàng đã tải (card §6)
   ├─ 200 → mốc "đã đổi" dời NGAY về tập vừa gửi → toast thành công → GET lại ma trận (tải lại: giữ dữ liệu cũ, khoá ô)
   │      │   ô tick thêm trong lúc PUT chạy khác tập vừa gửi → vẫn mang dấu "đã đổi"
   │      │   nút "Lưu ma trận" khoá từ lúc này tới khi một GET thành công mang version mới về
   │      ├─ GET thành công → áp dữ liệu mới theo "Áp lại sau 409" (mốc = tập vừa gửi) → nút lưu theo lại luật "có ô đổi"
   │      └─ GET hỏng → bảng trạng thái lỗi như tải hỏng: cùng tiêu đề, cùng nút "Thử lại"; nút lưu vẫn khoá
   │             └─ bấm "Thử lại" → GET lại, giữ dữ liệu cũ, khoá ô → lại hai nhánh trên
   ├─ 409 VERSION_MISMATCH → GIỮ thay đổi trên màn, core-alert danger "dữ liệu đã thay đổi" + nút "Tải lại ma trận"
   │      └─ bấm → GET ma trận (version mới) → áp lại các ô đã đổi lên dữ liệu mới
   │                 → người dùng xem, rồi bấm "Lưu ma trận" lần nữa (lại qua bước xác nhận nếu có gỡ quyền)
   └─ lỗi khác → giữ nguyên thay đổi trên màn, core-alert danger (bảng mã lỗi)
```

**Áp lại sau 409.** *Giá trị đích* chỉ là những ô người dùng đã đổi so với lần tải gần nhất; tải lại **không** bỏ giá trị đích, **không** tự lưu (card §3.1). `GET` sau lưu dùng chung quy tắc này — mốc khi đó là tập vừa gửi, vì mốc đã dời về tập đó lúc nhận 200:

| Ca trên dữ liệu mới | Màn làm gì |
| --- | --- |
| Ô người dùng không chạm (bằng mốc) | Luôn lấy giá trị máy chủ mới, kể cả khi người khác vừa đổi nó; không mang dấu "đã đổi" |
| Ô còn, giá trị mới khác giá trị đích | Đặt ô về giá trị đích, giữ dấu "đã đổi" |
| Ô còn, giá trị mới đã bằng giá trị đích | Bỏ dấu "đã đổi" |
| Hàng quyền hoặc cột vai trò không còn | Thay đổi đó rơi |
| Ô bị khoá theo bất biến vai trò hệ thống | Không áp — giữ giá trị máy chủ |

"Huỷ thay đổi" đưa mọi ô về giá trị lần tải gần nhất, không gọi server, không hỏi xác nhận. Rời màn khi còn thay đổi chưa lưu → `unsavedChangesGuard` ([fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §4.1): hộp xác nhận dùng chung, câu `chung.roiTrang.*`, nút "Rời đi" — màn không tự dựng hộp.

### Câu chữ

Câu không ghi nguồn: người dùng duyệt 2026-09-15 ([Screen.md](../Templates/Screen.md) §2). Câu mới của lượt viết lại ngày 2026-11-10 (chữ trạng thái ở thanh chân, lý do nút khoá, 429) người dùng duyệt chung cùng ngày ([nhat-ky-quyet-dinh.md](../../adr/nhat-ky-quyet-dinh.md), dòng về phạm vi lời duyệt chung).

| Phần tử | Câu hiển thị | Khoá i18n |
| --- | --- | --- |
| Tiêu đề màn, tiêu đề tab | Phân quyền | `phanQuyen.tieuDe` |
| Mô tả dưới tiêu đề | Tick để cấp quyền cho vai trò. Thay đổi chỉ có hiệu lực sau khi lưu. | `phanQuyen.moTa` |
| Nút ở thanh chân — "Huỷ thay đổi" đứng trước, "Lưu ma trận" cuối | Huỷ thay đổi · Lưu ma trận | `phanQuyen.hanhDong.huyThayDoi` · `phanQuyen.hanhDong.luu` |
| Tên của thanh chân (landmark) | Thanh thao tác | `chung.thanhThaoTac.nhan` |
| Chữ trạng thái ở thanh chân | Có thay đổi chưa lưu | `phanQuyen.thanhChan.coThayDoi` |
| Lý do hai nút khoá khi chưa đổi gì | Chưa có thay đổi nào. | `phanQuyen.thanhChan.chuaDoi` |
| Lý do "Lưu ma trận" khoá khi chờ dữ liệu mới sau lưu | Đang chờ dữ liệu mới sau khi lưu. | `phanQuyen.thanhChan.choDuLieuMoi` |
| `Alert` chỉ xem | Bạn đang xem ma trận ở chế độ chỉ đọc. Cần quyền sửa phân quyền để thay đổi. | `phanQuyen.chiXem` |
| `<caption>` bảng (ẩn) · tên vùng cuộn · tiêu đề cột đầu | Ma trận vai trò và quyền · Ma trận vai trò và quyền · Quyền | `phanQuyen.bang.caption` · `phanQuyen.cot.quyen` |
| Tiêu đề nhóm | Bản dịch của `resourceNameKey` — khoá **đến từ dữ liệu** (card §5); thiếu bản dịch thì hiện `resourceKey` | `resource.*` |
| Nhãn nhóm rỗng (card §5 không cho `resourceKey` rỗng; giữ để đủ hợp đồng nơi dùng tự vẽ nhóm) | (Trống) | `chung.nhom.trong` |
| Nhãn hàng | Bản dịch của `nameKey` do BE trả (vd. `permission.core.user.read`) — khoá **đến từ dữ liệu**; thiếu bản dịch thì hiện chính khoá (card §4, Ghi chú). Dòng phụ là chính `code` | `permission.*` |
| `Tag` cột vai trò hệ thống (dùng chung với [11-vai-tro.md](./11-vai-tro.md)) | Vai trò hệ thống | `vaiTro.loai.heThong` |
| Nhãn một ô (`label` của `Checkbox`, ẩn) | Cấp quyền {{quyen}} cho vai trò {{vaiTro}} | `phanQuyen.o.nhan` |
| Chữ chỉ-đọc-lên ô đã đổi | đã đổi, chưa lưu | `phanQuyen.o.daDoi` |
| Lý do ô bất biến (`coreTooltip`, cũng là mô tả của ô) — ca 1 của bảng *Lý do khoá của ô* | Vai trò hệ thống luôn giữ quyền sửa phân quyền. | `phanQuyen.o.lyDoKhoaHeThong` |
| Lý do ô khoá khi thiếu quyền sửa — ca 2 | Cần quyền sửa phân quyền để thay đổi ô này. | `phanQuyen.o.lyDoKhoaChiXem` |
| Lý do ô khoá khi đang tải lại — ca 3 | Đang tải lại ma trận. | `phanQuyen.o.lyDoKhoaDangTaiLai` |
| Tiêu đề xác nhận gỡ | Gỡ {{soLuong}} quyền đã cấp? | `phanQuyen.xacNhanGo.tieuDe` |
| Mô tả xác nhận gỡ (hiệu lực từ request kế tiếp — [users.md](../../contracts/users.md) §7) · nút | Người dùng mang các vai trò này mất quyền tương ứng từ thao tác kế tiếp của họ. · Lưu và gỡ quyền | `phanQuyen.xacNhanGo.moTa` · `phanQuyen.xacNhanGo.xacNhan` |
| Toast lưu thành công | Đã lưu ma trận phân quyền. | `phanQuyen.thongBao.luuThanhCong` |
| `Alert` 409 — tiêu đề | Dữ liệu đã thay đổi | `phanQuyen.xungDot.tieuDe` |
| `Alert` 409 — thân | Người khác vừa lưu ma trận. Tải lại để xem dữ liệu mới; các ô bạn đã đổi được áp lại để bạn xem trước khi lưu lần nữa. | `phanQuyen.xungDot.noiDung` |
| Nút tải lại ở `Alert` 409 | Tải lại ma trận | `phanQuyen.hanhDong.taiLai` |
| Câu hỏi khi rời màn | Rời trang? Thay đổi chưa lưu sẽ mất. · nút Rời đi | `chung.roiTrang.tieuDe` · `chung.roiTrang.moTa` · `chung.roiTrang.xacNhan` |
| Rỗng — danh mục không có quyền nào | Chưa có quyền nào trong danh mục | `phanQuyen.trong.tieuDe` |
| Rỗng — đơn vị chưa có vai trò nào | Đơn vị chưa có vai trò nào · nút "Tạo vai trò" | `phanQuyen.trongVaiTro.tieuDe` · `phanQuyen.trongVaiTro.hanhDong` |
| Tiêu đề `Alert` lỗi tải ma trận | Không tải được ma trận phân quyền | `phanQuyen.loi.taiThatBai` |
| Nút thử lại | Thử lại | `chung.thuLai` |
| Gọi quá nhanh (429) | Bạn thao tác quá nhanh. Thử lại sau {{RetryAfterSeconds}} giây. — câu dùng chung của mã | `loi.CORE.RATE_LIMIT.EXCEEDED` |

Mã lỗi → chỗ hiện (câu sống ở `loi.<mã>`). Cả `GET` ma trận lẫn `PUT` mang `MAN_TU_HIEN_LOI`: màn tự hiện, interceptor không mở hộp lỗi chồng — trừ lớp lỗi xuyên suốt ([fe-api-client.md](../../quy-uoc/fe-api-client.md) §2.2). ✅ Đã đổi tên cờ và kênh (đọc mã 2026-11-12): `src/FE/src/app/core/http/api-result.model.ts`, chuỗi `export const MAN_TU_HIEN_LOI`; lỗi xuyên suốt hiện bằng hộp thông báo ([ADR-0142](../../adr/0142-loi-tu-tang-core-fe-hien-bang-hop-thong-bao-khong-bang-toast-co-bo-qua-toast-loi-doi-ten-man-tu-hien-loi.md)).

| Mã | Endpoint | Hiện ở |
| --- | --- | --- |
| `CORE.PERMISSION.VERSION_MISMATCH` | lưu | `Alert` `danger` dưới `PageHeader`, câu "dữ liệu đã thay đổi", nút "Tải lại ma trận"; thay đổi trên màn **giữ nguyên** và áp lại sau khi tải |
| `CORE.PERMISSION.SYSTEM_ROLE_CANNOT_LOSE_WRITE` | lưu | `Alert` `danger` |
| `CORE.VALIDATION.FAILED` · `CORE.PERMISSION.ENTRIES_INCOMPLETE` · `CORE.PERMISSION.DUPLICATE_ENTRY` (khoá `Entries`) | lưu | `Alert` `danger` — lỗi dựng payload của FE, không phải lỗi người dùng |
| `CORE.PERMISSION.NOT_FOUND` (`messageParams.PermissionId`) · `CORE.PERMISSION.ROLE_NOT_FOUND` (`messageParams.RoleId`) | lưu | `Alert` `danger`, **và** tô viền lỗi ([Checkbox.md](../Components/Checkbox.md) trạng thái `error`) cho **cả hàng** của quyền, **cả cột** của vai trò mà `messageParams` nêu đích danh — hai mã này là 422 `BusinessRule` không kèm `fieldErrors`, nên không có chỉ số `Entries[i]` để tô một ô ([permissions.md](../../contracts/permissions.md) §6) |
| `CORE.RATE_LIMIT.EXCEEDED` (429) | lưu | `Alert` `danger` dưới `PageHeader`, câu mang số giây chờ; thay đổi trên màn giữ nguyên, nút "Lưu ma trận" bấm lại được |
| `CORE.RATE_LIMIT.EXCEEDED` (429) | đọc ma trận | `Alert` `danger` trong hàng `colspan` của bảng cùng nút "Thử lại"; câu mang số giây chờ |
| `CORE.AUTH.FORBIDDEN` (403) | đọc, lưu | Đường chung ở [fe-routing-guard.md](../../quy-uoc/fe-routing-guard.md) §8: hộp thông báo lỗi chung kèm `traceId`, làm mới tập quyền; màn không điều hướng |

### Trạng thái

Mỗi trạng thái một mục; cái nào không áp dụng ghi lý do.

- **mặc định:** bảng đủ hàng, đủ cột; thanh chân có hai nút khoá và không chữ trạng thái cho tới khi có ô đổi; có ô đổi thì chữ "Có thay đổi chưa lưu" hiện và hai nút bấm được.
- **đang tải:** lần đầu — `table` `loading`, `aria-busy`: `<thead>` luôn có cột "Quyền", cột vai trò chỉ khi đã có (cũng đúng cho ca tải hỏng), thân trống dưới lớp phủ bận [BusyIndicator.md](../Components/BusyIndicator.md) — hiện sau khoảng trễ của LW14 ([Skeleton.md](../Components/Skeleton.md) mục *Thời gian*), không hàng giữ chỗ; hai nút ở thanh chân khoá. 🛑 **Không cho tick khi còn đang tải** (sự cố "tải thiếu rồi lưu", card §3.1). Tải lại sau khi lưu hoặc sau "Tải lại ma trận": giữ hàng và ô cũ, làm mờ, khoá mọi ô, `aria-busy`; không quay lại hàng giữ chỗ.
- **rỗng (chưa có bản ghi):** hai ca, hai câu, `EmptyState` thay cả khối bảng. *Danh mục không có quyền nào* — không kỳ vọng xảy ra (danh mục vào bằng migration, card §2): `not-configured`, không nút. *Đơn vị chưa có vai trò nào* — có hàng mà không có cột: `first-use` mời sang [11-vai-tro.md](./11-vai-tro.md), nút chỉ hiện khi có `core.role.write`.
- **rỗng (lọc không ra kết quả):** không áp dụng — không có tìm, không có lọc.
- **lỗi (lỗi tải):** tải hỏng → thân bảng là một hàng `colspan` chứa `Alert` `danger` cùng nút "Thử lại": tiêu đề `phanQuyen.loi.taiThatBai` luôn có; thân là câu `dichLoiChoMan`, lớp xuyên suốt thì không có thân (chi tiết và `traceId` ở toast); nút lưu khoá. `GET` sau lưu hỏng cũng vào đúng trạng thái này, cùng tiêu đề và nút "Thử lại"; "Thử lại" khi đó tải lại giữ dữ liệu cũ và khoá ô như tải lại ở mục đang tải. Lưu hỏng → bảng mã lỗi; thay đổi trên màn giữ nguyên.
- **403:** hai ca. Thiếu `core.permission.read` — `permissionGuard` đưa tới trang Không có quyền ([02-trang-loi.md](./02-trang-loi.md)), màn không dựng. Có quyền đọc, thiếu `core.permission.write` — màn dựng ở chế độ chỉ xem: `Alert` `info`, mọi ô `readonly`, **không vẽ thanh chân**. Mất quyền ghi giữa phiên — `PUT` trả 403, interceptor toast và làm mới quyền; thay đổi trên màn giữ nguyên, thanh chân biến mất khi tập quyền mới về.
- **429:** theo bảng mã lỗi: lưu → `Alert` `danger` đầu màn, thay đổi giữ nguyên, bấm Lưu lại được sau số giây chờ; đọc → `Alert` trong bảng cùng "Thử lại". Số giây chờ lấy từ `Retry-After` hoặc `messageParams.RetryAfterSeconds`.
- **kiểm tra dữ liệu (`fieldErrors`):** không có ô nhập chữ nên không có lỗi phía client. Id lạ trong payload (`messageParams.PermissionId`, `messageParams.RoleId` — [permissions.md](../../contracts/permissions.md) §6) tô viền **cả hàng** quyền hay **cả cột** vai trò đó theo bảng mã lỗi, cộng `Alert`; `fieldErrors` khoá `Entries` không chỉ vào ô nào là lỗi dựng payload của FE, chỉ vào `Alert`.
- **xung đột đồng thời (409):** theo sơ đồ luồng lưu: `Alert` `danger` kèm "Tải lại ma trận"; thay đổi trên màn giữ nguyên rồi áp lại sau tải.
- **đang lưu:** nút "Lưu ma trận" `loading`; ô giữ nguyên, không khoá riêng; bấm Lưu hai lần chỉ gửi một lần.

### Responsive

Bảng không ẩn cột theo bề rộng và không đổi sang thẻ ([Table.md](../Components/Table.md) §Responsive): dạng thẻ xoá quan hệ hàng–cột, đúng thứ màn này tồn tại để cho thấy. Vùng vẫn cuộn hai chiều, `th` dính đỉnh.

| Ngưỡng | Hành vi |
| --- | --- |
| ≥ `$bp-lg` | Bảng chiếm hết bề rộng `main`; cuộn ngang khi số vai trò vượt bề rộng; cột "Quyền" ghim |
| `$bp-md` … `$bp-lg` | Như trên |
| < `$bp-md` | Như trên; đệm ngang theo `--core-layout-page-padding-inline` của vùng nội dung ([AppShell.md](../Components/AppShell.md)). Thanh chân: chữ trạng thái xuống dòng trên hai nút |
| < `$bp-xs` | Như trên; hai nút ở thanh chân giãn hết bề rộng. Không có chế độ xem riêng cho khổ nhỏ |

**Ẩn đi đâu:** không thứ gì bị ẩn. Cái giá còn lại ở mọi khổ: cột "Quyền" ghim chiếm một phần bề rộng vùng cuộn ở màn hẹp; `aria-label` từng ô nêu **cả** quyền lẫn vai trò nên bàn phím và trình đọc màn hình không mất mốc. Vùng cuộn nhận focus (`tabindex="0"`, `role="region"`, nhãn) theo [Table.md](../Components/Table.md).

### Icon

Tên ổn định theo [Icons.md](../Icons.md) §5; màn không thêm tên mới. Nút "Huỷ thay đổi" và "Lưu ma trận" không icon; "Tải lại ma trận" và "Thử lại" không icon.

| Chỗ | Icon |
| --- | --- |
| Hộp xác nhận gỡ quyền (mức `warning`) | `alert` — do `Dialog` tự mang |
| `Alert` theo tông | Do `Alert` tự mang: `information`, `error` |
| `EmptyState` `not-configured` · `first-use` | Không hình minh hoạ — `EmptyState` chỉ có tiêu đề, mô tả, nút ([EmptyState.md](../Components/EmptyState.md)) |
| Ô đánh dấu · lý do khoá | Do `Checkbox` và `Tooltip` tự mang; ô khoá không có icon khoá riêng |

### Ảnh màn hình

Chưa có ảnh nào.

### Cần chốt

| # | Câu hỏi | Ai trả lời được |
| --- | --- | --- |
| 1 | Ghim cột "Quyền" với hàng nhóm `colspan`: chữ nhóm không phải ô ghim nên cuộn đi khi cuộn ngang. Chấp nhận, hay đặt chữ nhóm trong một phần tử `position: sticky` bên trong ô `colspan`. Chưa ai đo trên khung thật | `frontend-expert`, khi dựng; `design-expert` ghi lại quyết định |
| 2 | `ActionBar` đã về mã (2026-11-10) và nút Lưu, Huỷ đã ở thanh chân. Còn lại: hai nút giãn hết bề rộng dưới `$bp-xs` (bảng *Responsive* ở trên). **Đã trả lời 2026-11-10:** màn tự lo — `core-action-bar` không định kiểu được nút do nơi dùng chiếu vào và theo NXT không giãn nút ([ActionBar.md](../Components/ActionBar.md), *Responsive*, hàng cuối); `frontend-expert` đặt kiểu cho hai nút trong SCSS của trang ma trận | Đã trả lời |
| 3 | Ba câu mới ở thanh chân (`phanQuyen.thanhChan.*`) đã duyệt chung 2026-11-10; mã đặt lý do nút khoá ở `coreTooltip` (kèm `aria-describedby` do chỉ thị ghi), tên truy cập của nút giữ là chữ nhãn — cần xác nhận cách đó ([ActionBar.md](../Components/ActionBar.md) *Khi nào dùng*: nơi dùng khoá từng nút kèm lý do) | `design-expert` khi dựng |

## Ngoại lệ so với nguồn hình thức

Fiori không còn là nguồn ([../CLAUDE.md](../CLAUDE.md) §5). Chuẩn đo là HIG `lists-and-tables`, `toggles`, `alerts` đã dịch ([DESIGN.md](../DESIGN.md) §1.2): ô tick có dấu tick, không chỉ bằng màu (hàng 11, 53); hộp xác nhận khi gỡ quyền theo hàng 34–38; thứ tự nút thanh chân theo hàng 35, 39.

- **Không có hàng đã chốt.** Bốn hàng cũ đo khác Grid Table của Fiori — ô đi bằng `Tab` thay phím mũi tên, lưu một lần cả ma trận, hỏi xác nhận khi gỡ quyền, dải nhấn "đã đổi, chưa lưu" — đều là `nghiep-vu`, không khác điều gì HIG nói; nội dung giữ ở bảng *Quyết định* và sơ đồ luồng lưu trên.
- **Điểm va chưa chốt, mặc định theo đề xuất:** thanh chân dính đáy mang hành động kết thúc, trong khi `windows`, `layout` — macOS khuyên tránh hành động ở đáy cửa sổ ([DESIGN.md](../DESIGN.md) §10 câu 4) — giữ như hôm nay, người dùng chưa duyệt riêng.

## Lịch sử quyết định

| Ngày | Giá trị cũ → giá trị mới | Vì sao |
| --- | --- | --- |
| 2026-11-11 | Một câu lý do "vai trò hệ thống" gắn cho mọi ô khoá, kể cả ô khoá vì thiếu quyền ghi hay vì đang tải lại → bảng *Lý do khoá của ô*: ba ca, ba câu, ca bền hơn thắng; thêm `phanQuyen.o.lyDoKhoaChiXem`, `phanQuyen.o.lyDoKhoaDangTaiLai` | Người dùng chốt: câu lý do phải đúng ca — câu "vai trò hệ thống" trên ô của một vai trò thường là câu sai. Câu chữ theo lời duyệt chung câu chữ theo NXT, nên viết thẳng, không tiền tố chờ duyệt |
| 2026-11-11 | Thanh chân "Huỷ thay đổi" trước "Lưu ma trận"; "Vai trò hệ thống" `Tag` viên thuốc; lần đầu là hàng giữ chỗ; icon Tabler → "Lưu ma trận" trước; `ObjectStatus` tông none; lớp phủ bận; SAP-icons. Bố cục Grid Table — ô một dòng, cột ghim, cuộn ngang — giữ | Fiori Horizon (lô 0b) |
| 2026-11-11 | Mục *Độ lệch so với NXT* → *Ngoại lệ so với Fiori* | Thứ bậc Fiori → NXT |
| 2026-11-12 | Viền lỗi: "tô đúng ô theo chỉ số `Entries[i]`" → tô **cả hàng** của quyền, **cả cột** của vai trò theo `messageParams.PermissionId`, `messageParams.RoleId` | Card `permissions.md` §6: 422 `BusinessRule` không kèm `fieldErrors`, chỗ chỉ id sai là `messageParams` — câu `Entries[i]` trong spec không có căn cứ; mã lô 3b đã làm đúng card. Phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-12 | Bảng *có thật hôm nay* sau lô 3b: thanh chân đảo thứ tự, ghim cột Quyền, khung `core-card`, nhãn `core-tag` tông `none`, lớp phủ bận lần đầu, tô viền lỗi — từ "Chưa/Mới/Còn nợ" sang "Có"; ô khoá nối lý do tự động | Mã lô 3b đã về; phiên chính chốt theo uỷ quyền 2026-11-12 |
| 2026-11-17 | Thanh chân "Lưu ma trận" trước "Huỷ thay đổi" → "Huỷ thay đổi" trước, "Lưu ma trận" cuối ở mép cuối; mục *Ngoại lệ so với Fiori* → *Ngoại lệ so với nguồn hình thức* đo theo HIG; gỡ câu Fiori còn sót (`ObjectStatus`, chân `DynamicPage`, SAP-icons, lớp phủ ba chấm, hình minh hoạ của `EmptyState`), token đệm cũ → token đệm của vùng nội dung | Bảng dịch hàng 35, 39 và [ActionBar.md](../Components/ActionBar.md); kiểm HIG-web 2026-11-16 thấy nút chính không ở mép cuối. Thứ tự nút: mặc định theo đề xuất, người dùng chưa duyệt riêng; thanh chân dính đáy giữ |
