---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0152 — Mở lượt chuyển màn: ba màn danh sách người dùng, vai trò, đơn vị chuyển sang `DataGrid` với phân trang số trên URL và trong chế độ xem, `ListStateStore` bỏ *tải thêm*; toolbar mỗi màn chỉ khai hành động có BE hôm nay — Thêm, Xuất theo bộ lọc —, màn không có hành động hàng loạt thật thì không có cột chọn; ADR-0147, 0148 vẫn hoãn; `data-table` gỡ khi màn cuối chuyển, `table` gỡ cuối cùng khi ma trận phân quyền và hai bảng tĩnh có chỗ mới — chỗ đó chờ người dùng chốt

> **Trạng thái:** Đã chấp nhận (2026-11-16) · Sửa một phần bởi [ADR-0154](0154-ngung-hoat-dong-la-khoa-do-quan-tri-xoa-nguoi-dung-la-xoa-mem-giu-ten-dang-nhap-mo-hang-loat-man-nguoi-dung.md) (2026-11-17)

## Bối cảnh

### Người dùng chốt ngày 2026-11-16

Người dùng chạy app, thấy màn Người dùng vẫn là `core-table` — không phải `DataGrid` của bản xem trước đã duyệt — và trả lời câu hỏi phạm vi: **"sửa toàn bộ code sang component mới"**.

### Cái gì đổi so với quyết định cũ

[ADR-0149](0149-dot-nay-chi-component-dung-chung-datagrid-moi-chua-go-table-data-table-be-hang-loat-va-xuat-theo-id-tam-hoan-bo-cuc-prototype-da-duyet.md) thu hẹp đợt về component dùng chung: màn dưới `platform/` không đổi bố cục hay hành vi, `table` và `data-table` ở lại tới *lượt chuyển màn*, và quyết định 4 của nó hoãn mọi việc ở màn tới khi *một ADR mở lượt chuyển màn, nêu màn nào chuyển*. ADR này là ADR đó. Lý do thu hẹp — đợt vượt sức hai vòng review — vẫn đúng với phần BE: hành động hàng loạt, xuất theo id chưa có endpoint nào, nên chúng ở ngoài lượt này.

### Hiện trạng đọc ngày 2026-11-16

| Đo gì | Kết quả |
| --- | --- |
| Ba màn danh sách | `core-table` với tải thêm: `src/FE/src/app/platform/quan-tri/nguoi-dung/pages/danh-sach/danh-sach-nguoi-dung.page.html`, chuỗi `(loadMore)="list.loadMore()"`; cùng chuỗi ở `src/FE/src/app/platform/quan-tri/vai-tro/pages/danh-sach/danh-sach-vai-tro.page.html` và `src/FE/src/app/platform/he-thong/don-vi/pages/danh-sach/danh-sach-don-vi.page.html` |
| Store | `src/FE/src/app/core/list/list-state.store.ts`, chuỗi `loadMore(): void {` và `const KHOA_PHAN_TRANG_CU` — một store cho cả ba màn |
| `DataGrid` | Có mã: `src/FE/src/app/shared/components/data-grid/data-grid.component.ts`, chuỗi `selector: 'core-data-grid'`. Cột chọn **luôn** vẽ: `data-grid.component.html` cùng thư mục, chuỗi `<th scope="col" class="o-chon ghim-dau">`. Nơi dùng duy nhất ngoài thư mục của nó là trang trưng bày, thư mục `src/FE/src/app/platform/trung-bay/components/mau-data-grid/` |
| Hành động của màn hôm nay | Người dùng: nút Thêm, Xuất theo bộ lọc — chuỗi `(click)="xuat()"` —, cài đặt cột, lọc, chế độ xem. Vai trò: nút Thêm, liên kết sang ma trận — chuỗi `routerLink="/quan-tri/phan-quyen"`. Đơn vị: nút Tạo — chuỗi `(click)="moHopTao()"`. Hành động dòng ở cả ba |
| BE hàng loạt, xuất theo id | Không có: ADR-0147, ADR-0148 mang `📐`, tạm hoãn bởi ADR-0149. Xuất người dùng theo bộ lọc có thật ([ADR-0135](0135-endpoint-xuat-nhan-columns-theo-thu-tu-trong-allowlist-cot-xuat-vang-thi-du-cot-nhat-ky-ghi-cot-da-xuat.md)) |
| Ma trận phân quyền | `src/FE/src/app/platform/quan-tri/phan-quyen/pages/ma-tran/ma-tran-phan-quyen.page.html`: chuỗi `<table coreTable stickyHeader [loading]=`, `<core-table-scroll [label]=`, `class="core-table__sticky"`, `th scope="rowgroup"`, ô `<core-checkbox`. Không phân trang, không sắp xếp, không chọn dòng, không toolbar; cột là vai trò — số cột theo dữ liệu —, hàng gom theo nhóm quyền, mỗi nhóm một `<tbody>` |
| Hai bảng tĩnh khác dùng `table` | `src/FE/src/app/shared/components/value-help/src/value-help.ts`, chuỗi `<table coreTable stickyHeader`; `src/FE/src/app/shared/components/view-manager/src/view-manage-dialog.ts`, chuỗi `<table coreTable class="core-view-dialog__table">`. Spec `ValueHelp` đã chọn bảng gốc cộng lớp kiểu dáng bảng ở CSS toàn cục, không `DataGrid` — `docs/Design/Components/ValueHelp.md:29` |
| Lớp kiểu dáng bảng gốc ở CSS toàn cục | Chưa có: `grep -rl table src/FE/src/styles` không in gì |
| Kiểu dùng chung nằm trong thư mục `table/` | `src/FE/src/app/shared/components/list-view/list-view-targets.ts`, chuỗi `import type { CoreColumnsState, CoreColumnsValue } from '../table/public-api';`; `src/FE/src/app/shared/components/view-manager/src/views.ts`, chuỗi `from '../../table/public-api'`. Lệnh điều kiện 1 của ADR-0149 quyết định 3 không bắt các import này |
| Seam cột dự án | `src/FE/src/app/platform/config/cot-mo-rong.ts`, chuỗi `import type { TableColumnDef } from '../../shared/components/data-table/table-column';`. Hợp đồng `ScreenExtColumn` ở `src/FE/src/app/platform/config/core-screen-ext.ts`: `hideBelow`, `priority` đã *nhận, không tác dụng*; `width` là chuỗi CSS, cùng kiểu với `DataGridColumn.width` ở `src/FE/src/app/shared/components/data-grid/data-grid.types.ts`, chuỗi `readonly width?: string;` |
| Lưới giao diện | `src/FE/e2e/man/ca-khoi-danh-sach.ts`, chuỗi `page.locator('core-table')`. Lệnh điều kiện 1 của ADR-0149 chỉ quét `src/FE/src/app`, không thấy `src/FE/e2e` — trong khi F67 đòi chuyển cả nơi dùng dưới `src/FE/e2e/` |
| Menu bên có ma trận | `src/BE/Core/CoreAndSkill.Core.Infrastructure/Tenants/CoreTenantSeedSource.cs`, chuỗi `"/quan-tri/phan-quyen"` |

## Quyết định

### Phạm vi

1. **Người dùng chốt: lượt chuyển màn mở ngay, trong đợt đổi giao diện.** Màn người dùng, vai trò, đơn vị chuyển từ `core-table` sang `DataGrid` cùng `Toolbar`, `Pagination` và các component đã viết lại — bố cục theo [`../Design/Templates/ListScreen.md`](../Design/Templates/ListScreen.md) và các điểm đã duyệt ở ADR-0149 quyết định 6. Spec màn 10, 11, 20 dưới `docs/Design/Screens/` viết lại trước mã. Hành động dòng, hộp thoại, quyền của từng màn giữ nguyên chức năng.
2. **Hết hoãn theo ADR-0149 quyết định 4:**
   - [ADR-0145](0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md) quyết định 4, 5 — `ListStateStore` phân trang số, URL mang `page`, `pageSize`, chế độ xem đã lưu mang `pageSize` — và luật *mọi danh sách dữ liệu phía máy chủ dùng `DataGrid`* với ba màn đang có.
   - [ADR-0143](0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 7 vế *chân hộp thoại form dưới `platform/`* — [Huỷ] trước, nút chính sau — và spec màn của quyết định 13. **Lựa chọn của kiến trúc sư, đọc từ lời chốt "toàn bộ"; người dùng chưa xác nhận riêng** — *Câu hỏi mở* 3.
3. **Vẫn hoãn — chưa có BE:** ADR-0145 quyết định 17, toàn bộ [ADR-0147](0147-hanh-dong-hang-loat-mot-request-ket-qua-tung-muc-khoa-mo-khoa-nguoi-dung-xoa-vai-tro-nhap-dung-khuon-co-san.md) và [ADR-0148](0148-co-dong-chon-thi-xuat-dung-cac-id-da-chon-khong-chon-thi-xuat-theo-bo-loc-chon-tat-ca-n-ket-qua-van-theo-bo-loc.md). Chúng hết hoãn bằng một ADR mở lượt BE của chúng, không theo lượt chuyển màn này.

### Danh sách và store

4. **`ListStateStore` bỏ tải thêm, phân trang số theo hợp đồng list** ([`../contracts/README.md`](../contracts/README.md) §8): `page` từ 1; cỡ trang chọn trong `20`, `50`, `100`, mặc định `20`; URL mang `page`, `pageSize`, giá trị mặc định không lên URL; chế độ xem đã lưu mang `pageSize`. Luật 2, 3, 5, 9 đã viết theo phân trang số ở [`../quy-uoc/fe-architecture.md`](../quy-uoc/fe-architecture.md) §2.8. `loadMore`, `canLoadMore`, `KHOA_PHAN_TRANG_CU` rời store. Hợp đồng dây không đổi; BE không đổi.
   - **Lựa chọn của kiến trúc sư — không chế độ kép:** store đổi cùng lượt với cả ba màn nối nó. Một cờ *tải thêm hay phân trang* trong store sống tới màn cuối là mã chỉ để gỡ.
5. **Seam `CORE_SCREEN_EXT` giữ nguyên hợp đồng.** `ScreenExtColumn` không đổi trường nào; chỉ phép đổi bên trong `cot-mo-rong.ts` chuyển từ `TableColumnDef` sang `DataGridColumn`, cùng một mẫu ô dùng chung đọc `value(row)`. Khoá trùng vẫn ném lỗi ở cùng chỗ ([ADR-0084](0084-khoa-cot-mo-rong-trung-thi-man-core-nem-loi-khi-khoi-tao.md)). Dự án hạ nguồn khai cột mở rộng không phải sửa gì.

### Toolbar chỉ khai thứ có thật

6. **Lựa chọn của kiến trúc sư (phiên chính giao): mỗi màn chỉ khai hành động có BE hôm nay.**

   | Màn | Khai | Không khai |
   | --- | --- | --- |
   | Người dùng | Tìm, Lọc, Chế độ xem, Cài đặt cột, nút chính *Thêm*, *Xuất* | Nhập, Khoá hàng loạt, Mở khoá hàng loạt |
   | Vai trò | Tìm, Chế độ xem, nút chính *Thêm* | Nhập, Xuất, Xoá hàng loạt |
   | Đơn vị | Tìm, Chế độ xem, nút chính *Tạo* | Nhập, Xuất, hành động hàng loạt (ADR-0149 quyết định 5) |

   - **Xuất giữ đúng hành vi hôm nay:** theo bộ lọc, tìm kiếm, sắp xếp, cột đang hiện ([ADR-0135](0135-endpoint-xuat-nhan-columns-theo-thu-tu-trong-allowlist-cot-xuat-vang-thi-du-cot-nhat-ky-ghi-cot-da-xuat.md)); nhãn và chú giải nói *theo bộ lọc hiện tại*. Không gửi `ids`.
   - Ẩn, vô hiệu theo quyền như hôm nay; `Toolbar` không biết quyền.
   - Liên kết sang ma trận ở màn vai trò giữ chức năng; chỗ đặt nó trong bố cục mới là *Câu hỏi mở* 2.
7. **Màn không khai hành động hàng loạt nào thì `DataGrid` không vẽ cột chọn**, không vào chế độ chọn, không có dải *Chọn tất cả N kết quả*. Trong lượt này cả ba màn đều không có cột chọn. Cách khai — suy từ cấu hình `bulk` hay một input riêng — do spec `DataGrid` chốt; đây là đổi API của một component dùng chung, đi qua F70.
   - Khi ADR mở lượt BE của ADR-0147, 0148 về, cột chọn bật ở màn có hành động thật — ADR đó nêu cái giá *bố cục màn đổi lần thứ hai*.

### Gỡ hai lớp bảng — việc cuối của lượt

8. **`data-table` gỡ khi lệnh A không in gì** — ba màn, seam, mẫu `mau-table` của trang trưng bày, ca harness, lưới giao diện đã sang `DataGrid`. Lệnh A thay lệnh điều kiện 1 của ADR-0149 quyết định 3 cho riêng `data-table`, và tính cả `src/FE/e2e`:

   ```bash
   # Ở src/FE — PASS khi không in gì
   grep -rlE "core-table([^-_a-zA-Z]|$)|CoreDataTable|TableColumnDef|RowActionsContext|/data-table/|table\.harness" --include=*.html --include=*.ts --include=*.scss src e2e | grep -vE '^src/app/shared/components/(table|data-table)/'
   ```

9. **`table` gỡ sau `data-table`, khi lệnh B không in gì** — gồm ma trận, `ValueHelp`, hộp quản lý chế độ xem, mẫu `mau-table-cau-kien`, và các kiểu `CoreColumnsState`, `CoreColumnsValue`, `CoreSortState`, `CoreSortDirection` đã dời khỏi `table/` về thành phần dùng chúng — chỗ do `frontend-expert` chọn, chọn giữa hai chỗ thì một dòng nhật ký. Lệnh B thay lệnh điều kiện 1 của ADR-0149; điều kiện 2 — ma trận đã có chỗ mới — đợi *Câu hỏi mở* 1; điều kiện 3 nằm trong lệnh A.

   ```bash
   # Ở src/FE — PASS khi không in gì
   grep -rlE "core-table|coreTable|CoreTable|table\.harness|/(data-)?table/(public-api|src/|table)" --include=*.html --include=*.ts --include=*.scss src e2e | grep -vE '^src/app/shared/components/(table|data-table)/'
   ```

10. Mỗi lượt gỡ là lượt thay của [ADR-0131](0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 10 (F67), kèm mục *Dự án phải làm gì* ở `CHANGELOG.md`: selector `core-table`, `table[coreTable]`, kiểu `TableColumnDef`, harness `table.harness.ts` mất. Không còn câu hỏi mở nào chặn `data-table`.

### Ma trận phân quyền — không chốt ở đây

11. **Ma trận không phải danh sách dữ liệu.** Nó dùng `table[coreTable]` cho bốn việc: tiêu đề dính (`stickyHeader`), mờ và `aria-busy` khi tải (`[loading]`), vùng cuộn có tên nhận focus (`core-table-scroll`), cột *Quyền* ghim khi cuộn ngang (`core-table__sticky`). Không phân trang, không sắp xếp, không chọn dòng, không toolbar; cột sinh theo vai trò, hàng gom nhóm bằng `th scope="rowgroup"`, ô là `core-checkbox`. `DataGrid` không hợp: nó phân trang, có cột chọn và toolbar, không có nhóm hàng, cột khai trước. Ép ma trận vào `DataGrid` là thêm chế độ *không phân trang, nhóm hàng, cột động* cho đúng một màn.
12. ADR-0145 quyết định 1 đã có **lựa chọn của kiến trúc sư** — bảng gốc cộng lớp kiểu dáng của Core ở CSS toàn cục, không component — mà người dùng chưa xác nhận; spec `ValueHelp` đã theo nó. ADR này **không chốt** số phận ma trận và hai bảng tĩnh: câu hỏi ở mục *Câu hỏi mở* 1. Việc gỡ `table` chờ câu trả lời; việc chuyển ba màn và gỡ `data-table` không chờ.

### Đo

13. **Cổng đo giữ ở trang chỉ có lưới** theo [ADR-0151](0151-nguong-doi-trang-datagrid-700-ms-o-co-100-cpu-4x-do-cuon-co-cong-bang-banh-xe-tren-trang-chi-co-luoi.md); vế *tới lượt chuyển màn* của ADR-0149 quyết định 7 hết. Lượt chuyển màn đo **một lần** đổi trang trên màn người dùng thật — cỡ 100, CPU chậm 4 lần, API giả của lưới giao diện — và ghi làm số tham khảo, không cổng: đó là số mà mục *Dấu hiệu* của ADR-0151 và cái giá *số đo chưa trên màn thật* của ADR-0149 chờ.

### Luật sinh ra

Không dòng mới ở [`../RULES-FE.md`](../RULES-FE.md) từ ADR này. Dòng luật *mọi danh sách dữ liệu phía máy chủ dùng `DataGrid`* do ADR-0145 sinh — chưa viết vào `RULES-FE.md` — viết khi lệnh A trống, lúc miễn trừ cho màn đang có hết: bảng chuyển tiếp.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Giữ phạm vi ADR-0149, chỉ đổi hình `core-table` theo token

Đây là phương án đơn giản nhất: không đổi store, URL, màn.

**Được:** không đụng `core/`, không thay đổi phá vỡ, không viết lại lưới giao diện.

**Mất:** đúng thứ người dùng vừa chê — màn không giống bản xem trước: không toolbar cao cố định, không phân trang số, ô xuống dòng; hai lớp bảng sống tiếp không hạn.

**Vì sao loại:** người dùng chốt chuyển toàn bộ.

### Phương án B — Chuyển màn và làm luôn BE hàng loạt, xuất theo id

**Được:** toolbar đủ như bản xem trước — Khoá, Mở khoá, Xoá hàng loạt, *Xuất N*; cột chọn có ngay, bố cục không đổi lần hai.

**Mất:** ba endpoint, một nhánh xuất, hai thẻ hợp đồng, test tích hợp — phần ADR-0149 cắt vì vượt sức review; lượt chạm cả BE lẫn FE Core cùng lúc.

**Vì sao loại:** lý do thu hẹp của ADR-0149 với BE còn nguyên; người dùng chỉ chốt phần FE.

### Phương án C — Hiện Nhập, Khoá hàng loạt… ở trạng thái vô hiệu, lý do *sắp có*

**Được:** toolbar giống bản xem trước; không đổi bố cục khi BE về.

**Mất:** nút chết trên giao diện sản phẩm; phải có cột chọn chỉ để nút có nghĩa; câu *sắp có* là lời hứa sống trong mã.

**Vì sao loại:** giao diện chỉ hiện thứ làm được hôm nay.

### Phương án D — Gỡ `table` và `data-table` cùng lúc, ma trận dựng bằng `DataGrid`

**Được:** một lượt gỡ, không chờ câu hỏi nào.

**Mất:** `DataGrid` thêm chế độ không phân trang, nhóm hàng, cột động cho đúng một màn — đúng dấu hiệu *abstraction có một implementation* của Core phình; trái ADR-0145 quyết định 1.

**Vì sao loại:** sai component cho một bảng không phải danh sách.

### Phương án E — Store mang hai chế độ, chuyển từng màn

**Được:** mỗi lượt nhỏ, mỗi màn chuyển riêng.

**Mất:** một cờ chế độ trong `core/` sống tới màn cuối, hai nhánh URL, hai bộ test — rồi gỡ.

**Vì sao loại:** ba màn cùng khuôn; người dùng commit một lần cuối đợt nên trạng thái giữa chừng không lên nhánh.

## Hệ quả

### Tích cực

- Ba màn khớp bản xem trước đã duyệt; một component, một harness cho mọi danh sách.
- Link, Back, tải lại giữ đúng trang; chế độ xem nhớ cỡ trang.
- Giao diện không hiện nút nào không làm được.
- Khi `table` gỡ xong, Core còn một lớp bảng cho danh sách — hết cái giá *hai lớp bảng song song* của ADR-0149.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Lượt lớn chạm `core/` và `shared/`** | Store, API cột chọn của `DataGrid`, seam, hai lượt gỡ — mỗi phạm vi chỉ hai vòng `core-reviewer`; lượt store cùng ba màn có thể không vừa |
| **Thay đổi phá vỡ cho dự án hạ nguồn** | Selector `core-table`, `table[coreTable]`, `TableColumnDef`, harness mất; URL lại mang `page`, `pageSize` |
| **Bố cục đổi lần hai khi BE hàng loạt về** | Cột chọn, *Xuất N*, nút hàng loạt thêm vào màn người dùng, vai trò; người dùng thấy màn đổi hai lần |
| **Màn vẫn khác bản xem trước ở toolbar** | Bản xem trước có Nhập, hành động hàng loạt, *Xuất N*; màn thật không có tới ADR-0147, 0148 |
| **`table` có thể sống không hạn** | Câu hỏi ma trận treo thì lệnh B không bao giờ trống; lớp bảng thứ hai ở lại với ba nơi dùng |
| **Lưới giao diện viết lại giữa đợt** | Ca khối danh sách, ca giữ hành vi bảng của ba màn đổi selector và hành vi; giữa lượt mã và lượt ca, ba màn ít được canh hơn |
| **Số đo trên màn thật chỉ tham khảo** | Đổi trang trên màn thật xấu hơn trang chỉ có lưới thì không cổng nào đỏ |

### Dấu hiệu quyết định này bắt đầu sai

- Lệnh A trống mà câu hỏi ma trận chưa có trả lời — `table` thành lớp thứ hai lâu dài; xét lại ngay.
- Màn đã chuyển mà người dùng vẫn thấy khác bản xem trước ở chỗ không phải toolbar — lệch ở spec màn, không ở component.
- Lần đo trên màn thật vượt 700 ms trung vị ở cỡ 100.
- Một dự án hạ nguồn cần cột mở rộng có mẫu ô riêng — hợp đồng `ScreenExtColumn` không đủ, cần ADR đổi seam.

### Rút lui nếu sai

1. **Trước lượt gỡ:** hoàn ba màn và store về bản trong git; BE và dữ liệu không đổi. Tài liệu chế độ xem đã lưu mang `pageSize` thì store tải thêm bỏ qua khoá đó như trước ([ADR-0141](0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md) quyết định 40); URL mang `page`, `pageSize` thì store gỡ hai khoá như hôm nay.
2. **Sau lượt gỡ:** khôi phục thư mục `table/`, `data-table/` và spec `Table` từ lịch sử git, cộng một mục *Dự án phải làm gì* đảo ngược ở `CHANGELOG.md`. Không bảng, không endpoint nào phải sửa.
3. **Người dùng chọn giữ một cấu kiện bảng tĩnh cho ma trận** (*Câu hỏi mở* 1, phương án b): ADR mới sửa một phần ADR-0145 quyết định 1; lệnh B thu về thư mục còn lại; `data-table` không bị ảnh hưởng.

## Câu hỏi mở — người dùng chốt

1. **Ma trận phân quyền, cùng `ValueHelp` và hộp quản lý chế độ xem, dùng gì thay `table[coreTable]`?**
   - (a) Bảng gốc `<table>` cộng một lớp kiểu dáng bảng của Core ở CSS toàn cục — tiêu đề dính, cột ghim, trạng thái tải bằng `aria-busy` —, vùng cuộn có tên viết bằng thuộc tính trong template; không component. Đây là lựa chọn của kiến trúc sư ở ADR-0145 quyết định 1; spec `ValueHelp` đã theo. Giá: ba nơi tự viết phần trợ năng của vùng cuộn; không harness; lớp CSS mới cần spec của `design-expert`.
   - (b) Giữ một cấu kiện bảng tĩnh rút gọn từ `table` — tiêu đề dính, cột ghim, tải, vùng cuộn —, bỏ sắp xếp, chọn, hộp cột. Giá: Core giữ hai thứ cho bảng; ADR mới sửa ADR-0145 quyết định 1.
   - (c) Ma trận dùng `DataGrid` — kiến trúc sư đề nghị loại: phương án D.
   - **Đề xuất: (a).**
2. **Liên kết *Ma trận phân quyền* ở màn vai trò đặt ở đâu?** `ToolbarConfig` không có chỗ cho một liên kết phụ, và `PageHeader` của màn danh sách không mang nút ([`../Design/Templates/ListScreen.md`](../Design/Templates/ListScreen.md)).
   - (a) Giữ chức năng; `design-expert` chọn chỗ ở spec màn 11 — nếu cần một nhóm *liên kết phụ* trung tính trong `ToolbarConfig` thì đó là đổi API `Toolbar`, ghi ở spec.
   - (b) Bỏ nút; vào ma trận qua menu bên, nơi đã có mục này. Giá: bỏ một lối tắt đang có — đổi chức năng, cần người dùng duyệt.
   - **Đề xuất: (a).**
3. **Chân hộp thoại form dưới `platform/` đổi sang [Huỷ] trước, nút chính sau trong lượt này** — quyết định 2, kiến trúc sư đọc từ lời chốt "toàn bộ". Người dùng muốn để lại thì một dòng nhật ký hoãn vế này.
4. **Lưu bề rộng cột vào chế độ xem?** [ADR-0150](0150-datagrid-doi-co-cot-bang-tay-cam-o-tieu-de-go-lop-core-fiori-cuoi-dot-component.md) mục *Lưu bề rộng* để câu này cho ADR nối màn nghiệp vụ. ADR này giữ (a) — không lưu —; muốn (b) hay (c) thì ADR mới lật vế *độ rộng cột không lưu* của ADR-0145 quyết định 5.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | Người dùng thấy màn chạy thật khác bản xem trước đã duyệt; nơi dùng đếm bằng lệnh A, B. **Chưa đo** đổi trang trên màn thật — quyết định 13 |
| 2 | Phương án đơn giản hơn, vì sao không đủ | A — đổi hình `core-table` — không cho toolbar, phân trang, bố cục đã duyệt; người dùng bác |
| 3 | Chi phí vận hành thêm | Không component mới; bớt hai lớp bảng. Thêm: một input hay luật cột chọn ở `DataGrid`, một mẫu ô cho cột mở rộng, nếu chọn (a) ở câu hỏi 1 thì một lớp CSS bảng gốc |
| 4 | Ai bảo trì | `design-expert`: spec màn 10, 11, 20 (12 sau câu hỏi 1), cột chọn ở spec `DataGrid`, lớp kiểu dáng bảng gốc. `frontend-expert`: store, ba màn, seam, hai lượt gỡ. `test-engineer`: lưới giao diện, lần đo. Kiến trúc sư: dòng luật ở `RULES-FE.md`, các câu ở `fe-architecture.md`, `contracts/README.md` khi mã về |
| 5 | Rút lui thế nào | Mục *Rút lui nếu sai* — không bước nào chạm BE hay dữ liệu; tài liệu chế độ xem và URL mới vẫn đọc được bằng mã cũ |
| 6 | Có buộc Core biết nghiệp vụ không | Không — người dùng, vai trò, đơn vị là tài nguyên của Core; cấu hình toolbar mang khoá trung tính, quyền do màn tính |

## ADR cũ — phần nào còn hiệu lực

| ADR | Quan hệ | Hết hay hết hoãn | Còn áp dụng hôm nay |
| --- | --- | --- | --- |
| [0149](0149-dot-nay-chi-component-dung-chung-datagrid-moi-chua-go-table-data-table-be-hang-loat-va-xuat-theo-id-tam-hoan-bo-cuc-prototype-da-duyet.md) | Sửa một phần | Hết: quyết định 1 vế *màn dưới `platform/` không đổi bố cục hay hành vi*; quyết định 3 lệnh của điều kiện 1 — thay bằng lệnh A, B — và vế gỡ hai thư mục cùng lúc; quyết định 4 vế *hết hoãn khi một ADR mở lượt chuyển màn* áp cho ADR-0147, 0148, ADR-0145 quyết định 17; quyết định 7 vế *tới lượt chuyển màn* | Quyết định 2, 5, 6, 8; quyết định 3 điều kiện 2, 3 và dấu `@deprecated`; quyết định 4 phần hoãn của ADR-0147, 0148 và ADR-0145 quyết định 17 |
| [0145](0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md) | Hết hoãn, tạm hoãn một phần | Hết hoãn: quyết định 4, 5; luật *mọi danh sách dùng `DataGrid`* với màn đang có. Còn hoãn: quyết định 17 | Mọi phần khác theo dòng trạng thái của nó; quyết định 1 vế bảng không phải danh sách — chờ *Câu hỏi mở* 1 |
| [0143](0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) | Hết hoãn | Quyết định 7 vế chân hộp thoại form dưới `platform/`; spec màn của quyết định 13 | Toàn bộ, theo dòng trạng thái của nó |
| [0147](0147-hanh-dong-hang-loat-mot-request-ket-qua-tung-muc-khoa-mo-khoa-nguoi-dung-xoa-vai-tro-nhap-dung-khuon-co-san.md), [0148](0148-co-dong-chon-thi-xuat-dung-cac-id-da-chon-khong-chon-thi-xuat-theo-bo-loc-chon-tat-ca-n-ket-qua-van-theo-bo-loc.md) | Không đổi — vẫn tạm hoãn bởi ADR-0149 | — | Không phần nào; hết hoãn bằng ADR mở lượt BE |
| [0150](0150-datagrid-doi-co-cot-bang-tay-cam-o-tieu-de-go-lop-core-fiori-cuoi-dot-component.md), [0151](0151-nguong-doi-trang-datagrid-700-ms-o-co-100-cpu-4x-do-cuon-co-cong-bang-banh-xe-tren-trang-chi-co-luoi.md) | Không đổi | — | Toàn bộ; ADR-0150 quyết định 4 giữ tới *Câu hỏi mở* 4 |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

**Lượt viết ADR này sửa:** tệp này, [`muc-luc.md`](muc-luc.md), dòng trạng thái của ADR-0143, 0145, 0149; ô *Sẽ thành* của bảng 🚧 ở [`../quy-uoc/fe-architecture.md`](../quy-uoc/fe-architecture.md) §2.8 và [`../contracts/README.md`](../contracts/README.md) §8, câu `pageSize` của luật 11 ở `fe-architecture.md`.

| Có thật hôm nay | Sẽ thành | Khi nào | Ai |
| --- | --- | --- | --- |
| Spec màn 10, 11, 20 tả `core-table`, tải thêm — `docs/Design/Screens/10-nguoi-dung.md:48`; câu *màn danh sách đang có giữ tải thêm tới lượt chuyển màn* ở `docs/Design/Templates/ListScreen.md:13` | Spec màn theo `ListScreen`, `DataGrid`, toolbar ở quyết định 6; bỏ câu miễn | Trước mã | `design-expert` |
| `DataGrid` luôn vẽ cột chọn — `src/FE/src/app/shared/components/data-grid/data-grid.component.html`, chuỗi `<th scope="col" class="o-chon ghim-dau">` | Không cột chọn khi màn không khai hành động hàng loạt — quyết định 7 | Spec, rồi lượt màn | `design-expert`; `frontend-expert` |
| Store tải thêm — `src/FE/src/app/core/list/list-state.store.ts`, chuỗi `loadMore(): void {`; ba màn nối `core-table` | Phân trang số, URL, chế độ xem — quyết định 4; ba màn trên `DataGrid` | Lượt màn | `frontend-expert` — lượt chạm Core, qua `core-reviewer` |
| Seam đổi cột qua `TableColumnDef` — `src/FE/src/app/platform/config/cot-mo-rong.ts`; câu ở `docs/quy-uoc/fe-architecture.md:352` | `DataGridColumn` cùng mẫu ô đọc `value` — quyết định 5; câu §2.7 sửa theo | Lượt màn; câu khi mã về | `frontend-expert`; kiến trúc sư |
| Lưới giao diện bám `core-table` — `src/FE/e2e/man/ca-khoi-danh-sach.ts`, chuỗi `page.locator('core-table')` | Bám `DataGrid`; lần đo tham khảo — quyết định 13 | Sau lượt màn | `test-engineer` |
| `data-table`, spec `Table`, mẫu `mau-table` | Gỡ khi lệnh A trống; mục ở `CHANGELOG.md`; hàng *thay cho* ở `docs/Design/COMPONENTS.md` | Sau lượt màn | `frontend-expert`; spec, mục lục: `design-expert` |
| `table`, ma trận, `ValueHelp`, hộp quản lý chế độ xem, kiểu `CoreColumnsState` … trong `table/` | Gỡ khi lệnh B trống | Sau *Câu hỏi mở* 1, cuối lượt | `frontend-expert`; `design-expert` cho spec màn 12, lớp kiểu dáng |
| `docs/RULES-FE.md` chưa có dòng luật *mọi danh sách dùng `DataGrid`* của ADR-0145 | Dòng luật, `🕳️`, ép bằng review | Khi lệnh A trống | Kiến trúc sư |
| Bảng 🚧 ở `docs/quy-uoc/fe-architecture.md` §2.8, `docs/contracts/README.md` §8; hàng *Chọn nhiều dòng*, *Đổi độ rộng cột* ở `docs/wiki-core/fe/11-grid-and-metadata.md` §11 | Lật khi mã về | Khi mã về | Người đối chiếu |

## Liên quan

- [ADR-0145](0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md), [ADR-0149](0149-dot-nay-chi-component-dung-chung-datagrid-moi-chua-go-table-data-table-be-hang-loat-va-xuat-theo-id-tam-hoan-bo-cuc-prototype-da-duyet.md) — lưới, phạm vi đợt.
- [ADR-0147](0147-hanh-dong-hang-loat-mot-request-ket-qua-tung-muc-khoa-mo-khoa-nguoi-dung-xoa-vai-tro-nhap-dung-khuon-co-san.md), [ADR-0148](0148-co-dong-chon-thi-xuat-dung-cac-id-da-chon-khong-chon-thi-xuat-theo-bo-loc-chon-tat-ca-n-ket-qua-van-theo-bo-loc.md) — phần BE còn hoãn.
- [`../quy-uoc/fe-architecture.md`](../quy-uoc/fe-architecture.md) §2.7, §2.8; [`../contracts/README.md`](../contracts/README.md) §8; [`../wiki-core/fe/05-component-library.md`](../wiki-core/fe/05-component-library.md) §11 — F67.
