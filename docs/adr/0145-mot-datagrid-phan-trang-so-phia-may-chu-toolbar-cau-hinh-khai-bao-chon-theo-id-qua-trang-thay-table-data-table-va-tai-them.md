---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0145 — Mọi danh sách dữ liệu phía máy chủ dùng một `DataGrid` tự dựng, cùng `Toolbar` cấu hình khai báo trung tính nghiệp vụ và `Pagination` số trang; thay `table`, `data-table` và cơ chế *tải thêm*; cỡ trang 20, 50, 100 trên URL và trong chế độ xem; chọn theo khoá dòng giữ qua trang, *chọn tất cả N kết quả* chỉ cho Xuất; bố cục ổn định — trạng thái không dời khung lưới

> **Trạng thái:** Đã chấp nhận (2026-11-13) · Sửa một phần bởi [ADR-0148](0148-co-dong-chon-thi-xuat-dung-cac-id-da-chon-khong-chon-thi-xuat-theo-bo-loc-chon-tat-ca-n-ket-qua-van-theo-bo-loc.md) (2026-11-13) · Sửa một phần bởi [ADR-0149](0149-dot-nay-chi-component-dung-chung-datagrid-moi-chua-go-table-data-table-be-hang-loat-va-xuat-theo-id-tam-hoan-bo-cuc-prototype-da-duyet.md) (2026-11-13) · Tạm hoãn một phần bởi [ADR-0149](0149-dot-nay-chi-component-dung-chung-datagrid-moi-chua-go-table-data-table-be-hang-loat-va-xuat-theo-id-tam-hoan-bo-cuc-prototype-da-duyet.md) (2026-11-13) · Bổ sung bởi [ADR-0149](0149-dot-nay-chi-component-dung-chung-datagrid-moi-chua-go-table-data-table-be-hang-loat-va-xuat-theo-id-tam-hoan-bo-cuc-prototype-da-duyet.md) (2026-11-13) · Sửa một phần bởi [ADR-0150](0150-datagrid-doi-co-cot-bang-tay-cam-o-tieu-de-go-lop-core-fiori-cuoi-dot-component.md) (2026-11-16) · Hết hoãn bởi [ADR-0152](0152-mo-luot-chuyen-man-ba-danh-sach-sang-datagrid-phan-trang-so-toolbar-chi-hanh-dong-co-be-go-data-table-roi-table-cuoi-luot.md) (2026-11-16) · Tạm hoãn một phần bởi [ADR-0152](0152-mo-luot-chuyen-man-ba-danh-sach-sang-datagrid-phan-trang-so-toolbar-chi-hanh-dong-co-be-go-data-table-roi-table-cuoi-luot.md) (2026-11-16) · Sửa một phần bởi [ADR-0154](0154-ngung-hoat-dong-la-khoa-do-quan-tri-xoa-nguoi-dung-la-xoa-mem-giu-ten-dang-nhap-mo-hang-loat-man-nguoi-dung.md) (2026-11-17) · Hết hoãn bởi ADR-0154 (2026-11-17) · Tạm hoãn một phần bởi ADR-0154 (2026-11-17)

## Bối cảnh

### Người dùng chốt ngày 2026-11-13

| # | Người dùng chốt |
| --- | --- |
| 1 | **Một `DataGrid` duy nhất, tự phát triển**, thay `table` và `data-table` |
| 2 | **Phân trang phía máy chủ** — không cuộn vô hạn, không tải thêm |
| 3 | **Toolbar tái sử dụng bằng cấu hình khai báo**, trung tính nghiệp vụ: Thêm, Nhập, Xuất, hành động hàng loạt có biến thể `danger` hay `neutral` |
| 4 | **Chọn theo id giữ qua các trang; *Chọn tất cả N kết quả* chỉ áp cho Xuất** |
| 5 | Component trung tính nghiệp vụ nghiệm thu theo checklist §6.1 của [`../wiki-core/fe/05-component-library.md`](../wiki-core/fe/05-component-library.md); mật độ gọn — hàng bảng 32px ([ADR-0143](0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 5) |
| 6 | **Bố cục ổn định:** trạng thái của component — chọn dòng, lọc, tải, đổi chế độ — không làm đổi kích thước hay vị trí của component lớn liền kề; toolbar cao cố định ở mọi chế độ, chế độ chọn chỉ đổi nội dung bên trong; dải *Chọn tất cả N kết quả*, bộ đếm, chip, thông báo nằm trong chỗ giữ sẵn; toast, menu, hộp xác nhận là lớp nổi không chiếm chỗ; mục tiêu dịch chuyển bố cục bằng 0 cho các tương tác này |

### Cái gì đổi so với quyết định cũ

- **Tải thêm của Fiori** — Q1 của [ADR-0141](0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md) quyết định 40 — có lý do duy nhất là Fiori. ADR-0143 bỏ Fiori khỏi thứ bậc nguồn; người dùng chốt lại phân trang.
- **Phạm vi:** [ADR-0139](0139-fiori-1-154-tren-nxt-chep-nguyen-ma-nxt-bang-cong-cu-tat-dinh-tep-sinh-cam-sua-tay-bo-do-hai-tang-so-nxt-va-fiori.md) quyết định 13 đưa *cột chọn và thao tác hàng loạt* ra ngoài phạm vi. Người dùng chốt đưa vào.

### Hiện trạng đọc ngày 2026-11-13

| Đo gì | Kết quả |
| --- | --- |
| Hai lớp bảng | `table` — tập directive trên `<table>` gốc, `src/FE/src/app/shared/components/table/src/table.ts`, chuỗi `selector: 'table[coreTable]'`, cùng hộp chọn cột ở `columns.ts` cùng thư mục; `data-table` — vỏ mã riêng bọc nó, `src/FE/src/app/shared/components/data-table/table.component.ts`, chuỗi `selector: 'core-table'`, có harness `table.harness.ts` |
| Nơi dùng | Ba màn danh sách — người dùng, vai trò, đơn vị — dùng `core-table`; màn ma trận phân quyền dùng `table[coreTable]` trên bảng ô đánh dấu, không phân trang. Lệnh dưới |
| Tải thêm | `src/FE/src/app/core/list/list-state.store.ts`, chuỗi `loadMore(): void {` và `const KHOA_PHAN_TRANG_CU`; màn nối `(loadMore)="list.loadMore()"`. URL không mang `page`, `pageSize` — luật 2 ở `docs/quy-uoc/fe-architecture.md:401` |
| Hợp đồng dây | `page` từ 1, `pageSize` `1..200`, mặc định 20 — `docs/contracts/README.md:181`; không đổi |
| Chế độ xem đã lưu | [ADR-0134](0134-che-do-xem-va-tuy-bien-cot-luu-o-may-chu-mot-tai-lieu-json-mo-moi-nguoi-dung-moi-danh-sach-ghi-de-ca-tai-lieu.md): một tài liệu JSON mà BE không đọc bên trong; `pageSize` bị FE bỏ qua theo ADR-0141 quyết định 40 |
| Xuất | [ADR-0135](0135-endpoint-xuat-nhan-columns-theo-thu-tu-trong-allowlist-cot-xuat-vang-thi-du-cot-nhat-ky-ghi-cot-da-xuat.md): xuất theo bộ lọc, nhận `columns`; quyết định 6 — **không** xuất hàng đã chọn |
| Chọn nhiều dòng | Luật ở `docs/wiki-core/fe/11-grid-and-metadata.md:113` §5; §11 ghi chưa thi công |
| Cuộn ảo | `docs/wiki-core/fe/13-performance.md:155` §7: chỉ khi phải hiện hàng nghìn dòng cùng lúc và không phân trang được |
| Prototype | Prototype ngoài git dựng lưới, toolbar, phân trang, dải *Chọn tất cả N kết quả*; khối chú thích *Tab C* liệt kê chín quyết định bố cục ghi *cần duyệt* |

```bash
# Ở src/FE/src/app — nơi dùng hai lớp bảng ngoài thư mục của chúng, không tính spec
grep -rlE "<core-table|coreTable|CoreTable\b" --include=*.html --include=*.ts . | grep -v '\.spec\.ts$' | grep -vE '^\./shared/components/(table|data-table)/'
```

## Quyết định

### Một component cho danh sách dữ liệu

1. **Người dùng chốt: `DataGrid` là component duy nhất cho mọi danh sách dữ liệu phía máy chủ**, ở `src/FE/src/app/shared/components/<tên do frontend-expert đặt>/`. Một lượt thay theo [ADR-0131](0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 10: xoá `table` và `data-table`, chuyển mọi nơi dùng, giữ ngang chức năng (F67) — sắp xếp, cột ghim, hành động dòng, trạng thái rỗng có lọc, cài đặt cột.
   - **Lựa chọn của kiến trúc sư — bảng không phải danh sách dữ liệu:** bảng ô đánh dấu của màn ma trận phân quyền, không phân trang, không sắp xếp, dùng thẻ `<table>` gốc cộng một lớp kiểu dáng của Core ở CSS toàn cục, không component. Nó đọc cùng token với `DataGrid`. `ValueHelp`: spec của nó (W2) chọn `DataGrid` nếu dữ liệu đến từ máy chủ, bảng gốc nếu là danh sách cố định.
2. **`Toolbar`, `Pagination` là hai component dùng chung riêng**, `DataGrid` ghép chúng. Spec mới của `DataGrid`, `Toolbar`, `Pagination` do `design-expert` viết ở W2; tệp spec lịch sử cùng tên xử lý theo [`../Design/COMPONENTS.md`](../Design/COMPONENTS.md) §8.

### Phân trang và URL

3. **Người dùng chốt: phân trang số phía máy chủ.** Không tải thêm, không cuộn vô hạn, không cuộn ảo — khớp `13-performance.md` §7.
   - **Cỡ trang chọn trong `20`, `50`, `100`; mặc định `20`; tối đa `100`** — trần đo ở [ADR-0146](0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md). Trần `200` của API giữ cho mọi người gọi; giao diện không cho chọn quá `100`.
   - `Pagination`: trước, sau, số trang rút gọn bằng `…`, chọn cỡ trang, dòng *a–b / N*. Trang đầu là 1; số trang FE tự tính từ `totalCount` (`11-grid-and-metadata.md` §2.2).
4. **URL mang lại `page`, `pageSize`** — `11-grid-and-metadata.md` §3 giữ, luật 2, 3, 5, 9 ở [`../quy-uoc/fe-architecture.md`](../quy-uoc/fe-architecture.md) §2.8 viết lại:
   - Giá trị mặc định không lên URL. Đổi trang, đổi cỡ trang thêm một bước lịch sử; gõ ô tìm vẫn `replaceUrl`.
   - Đổi bộ lọc, từ khoá, sắp xếp hay cỡ trang thì về trang 1.
   - **Trang vượt trang cuối** — dữ liệu co lại giữa hai lần xem: store tải trang cuối có dữ liệu một lần, ghi URL bằng `replaceUrl`.
   - `loadMore`, `canLoadMore`, việc gỡ `page`, `pageSize` khỏi URL cũ rời `ListStateStore`.
5. **Chế độ xem đã lưu mang lại `pageSize`** — khoá FE trong tài liệu JSON; BE không đọc bên trong, hợp đồng [`../contracts/list-views.md`](../contracts/list-views.md) không đổi. Tài liệu không có khoá thì `20`; giá trị ngoài ba cỡ thì bỏ qua về `20`. Bố cục cột giữ như ADR-0134; độ rộng cột không lưu.
6. **Sắp xếp một cột** theo `sortBy`, `sortDescending` của hợp đồng; tiêu đề cột mang `aria-sort`.

### Chọn nhiều dòng

7. **Người dùng chốt: chọn theo khoá dòng, giữ qua trang.** Cụ thể hoá `11-grid-and-metadata.md` §5:
   - Cột chọn đứng đầu. Ô tiêu đề chọn hay bỏ **trang đang xem**, có trạng thái hỗn hợp.
   - Lựa chọn giữ qua đổi trang, đổi cỡ trang, đổi sắp xếp; **xoá khi đổi bộ lọc hay từ khoá**, kèm một thông báo.
   - Số đã chọn luôn hiện khi có lựa chọn.
   - Lựa chọn giữ ảnh chụp các trường mà hành động hàng loạt cần lúc chọn — chẳng hạn `version` của khoá tài khoản ([ADR-0147](0147-hanh-dong-hang-loat-mot-request-ket-qua-tung-muc-khoa-mo-khoa-nguoi-dung-xoa-vai-tro-nhap-dung-khuon-co-san.md)). Không lưu lên URL hay vào chế độ xem.
8. **Người dùng chốt: *Chọn tất cả N kết quả* chỉ áp cho Xuất.**
   - Dải hiện khi cả trang đang xem đã chọn và `N` lớn hơn số dòng của trang.
   - Bấm vào thì vào chế độ *mọi kết quả khớp bộ lọc*: chỉ Xuất dùng được, và xuất theo bộ lọc như hôm nay; mọi hành động hàng loạt khác vô hiệu kèm lý do.
   - **Xuất khi chỉ chọn một phần không xuất hàng đã chọn** — ADR-0135 quyết định 6 giữ. Nút Xuất của toolbar luôn xuất theo bộ lọc đang xem, và nhãn hay chú giải của nó nói điều đó.
9. **Hành động hàng loạt** áp cho các khoá đã chọn, tối đa bằng trần của endpoint — ADR-0147. Vượt trần thì nút vô hiệu, lý do nêu trần. Biến thể `danger` luôn hỏi xác nhận có **số lượng** trong câu (`11-grid-and-metadata.md` §5); hộp xác nhận theo ADR-0143 quyết định 7. Kết quả từng mục: mọi mục thành công thì một toast; có mục hỏng thì một hộp thông báo liệt kê mục hỏng và lý do, các mục hỏng **giữ** trong lựa chọn, các mục thành công bỏ chọn, rồi tải lại trang đang xem.

### Toolbar cấu hình khai báo

10. **Người dùng chốt: `Toolbar` nhận một cấu hình khai báo, không biết nghiệp vụ.** Khoá của cấu hình là khoá trung tính; nhãn đến từ khoá dịch do nơi dùng truyền.

    | Nhóm | Nơi dùng khai | Toolbar làm |
    | --- | --- | --- |
    | Tìm | khoá chữ gợi ý | Ô tìm nối vào store theo luật 4 của `fe-architecture.md` §2.8 |
    | Lọc, chế độ xem, cài đặt cột | bật hay tắt từng thứ | Đặt `Filter`, `ViewManager`, hộp chọn cột vào chỗ cố định |
    | Hành động chính | `id`, khoá nhãn, tên icon | Một nút chính — *Thêm* là cách dùng thường gặp, không là tên cứng |
    | Nhập, Xuất | bật hay tắt; định dạng của Xuất | Phát sự kiện; luồng tệp và việc nền theo ADR-0147 |
    | Hành động hàng loạt | mỗi mục: `id`, khoá nhãn, tên icon, biến thể `danger` hay `neutral`, khoá câu xác nhận | Hiện ở chế độ chọn; `danger` bắt buộc có xác nhận |
    | Mọi mục | `hidden`, `disabled` kèm khoá lý do | Toolbar không biết quyền — nơi dùng tính từ quyền rồi truyền vào (luật F11) |

    - Toolbar phát **một** sự kiện mang `id` của mục và phạm vi: danh sách khoá đã chọn, hay *mọi kết quả khớp bộ lọc*.
    - Hẹp chỗ thì nhóm thứ yếu gộp vào một menu *…* theo container query; ngưỡng do spec chốt.
    - Kiểu chính xác của cấu hình nằm ở spec `Toolbar` và mã, không ở ADR này.

### Ô, hàng, vùng cuộn

11. **Hàng và đầu bảng cao 32px; ô một dòng, tràn thì cắt bằng `…`.** Chữ đủ nằm trong DOM — trình đọc màn hình đọc đủ — và hiện ở chú giải khi bị cắt.
12. **Vùng lưới cuộn bên trong, đầu bảng dính.** Cột chọn và cột định danh ghim trái; cột hành động dòng ghim phải. Màn hẹp cuộn ngang trong vùng lưới — không dồn cột phụ xuống dòng con.
13. **Trạng thái:** bốn trạng thái của `11-grid-and-metadata.md` §7 cộng *rỗng do bộ lọc* như hôm nay; tải lại giữ dòng cũ mờ đi.
14. **Tiếp cận:** thẻ `<table>` thật, ô tiêu đề đúng; ô chọn mang nhãn từ cột định danh; `Pagination` trong `<nav>` có nhãn. **Lựa chọn của kiến trúc sư:** không điều hướng ô bằng phím mũi tên trong đợt này — Tab đi qua ô chọn, nút sắp xếp, hành động dòng, như `11-grid-and-metadata.md` §9.

### Bố cục ổn định

15. **Người dùng chốt: trạng thái của lưới không làm đổi kích thước hay vị trí của khung lưới, tiêu đề cột hay hàng đầu.**
    - **Toolbar cao cố định ở mọi chế độ.** Vào chế độ chọn chỉ thay nội dung bên trong toolbar — bộ đếm, dải *Chọn tất cả N kết quả*, hành động hàng loạt —, không thêm hàng.
    - **Chip lọc, bộ đếm, thông báo trong lưới nằm ở chỗ giữ sẵn**, cao cố định dù có hay không có nội dung; chip tràn thì gộp thành *+n*, không xuống hàng.
    - **Toast, menu, hộp xác nhận, chú giải là lớp nổi** — không chiếm chỗ trong luồng trang.
    - **Đổi trạng thái của một hàng** — chọn, hover, focus — không đổi cao hàng hay độ rộng cột; cột chọn và cột hành động có độ rộng cố định.
    - **Tải, rỗng, lỗi** hiện trong thân lưới với chiều cao của vùng cuộn; `Pagination` cao cố định, số nút trang đổi không dời thanh.
    - **Chuẩn đo:** toạ độ và kích thước khung lưới, hàng tiêu đề, hàng đầu trước và sau mỗi tương tác — chọn một dòng, chọn cả trang, *Chọn tất cả N kết quả*, áp bộ lọc, bắt đầu và xong lượt tải, mở toast, mở menu, mở hộp xác nhận — **chênh 0px**; không mục dịch chuyển bố cục nào trong lúc đó. Phép đo, chỗ chạy: ADR-0146.

### API và phạm vi

16. **`DataGrid`, `Toolbar`, `Pagination` đạt đủ tám mục checklist §6.1** — cột qua `ng-template` theo khoá cột, slot trạng thái rỗng và lỗi, `model()` cho lựa chọn, trang, cỡ trang, sắp xếp, khoá dịch cho mọi chuỗi mặc định, token tầng component, harness trên `@angular/cdk/testing` thay `table.harness.ts`. Đổi từ `core-table` là thay đổi phá vỡ: mục *Dự án phải làm gì* ở `CHANGELOG.md`.
17. **Phạm vi:** *cột chọn và thao tác hàng loạt* của ADR-0139 quyết định 13 mở lại cho màn người dùng — Khoá, Mở khoá — và màn vai trò — Xoá. Màn đơn vị chưa — xem ADR-0147. *Nhập Excel* vẫn ngoài phạm vi các màn Core; `Toolbar` hỗ trợ khai báo Nhập cho module.
18. **Không làm trong đợt này:** đổi độ rộng cột; sắp xếp nhiều cột; điều hướng ô bằng phím mũi tên; sửa tại chỗ — `EditableGrid` là component riêng ([ADR-0019](0019-ba-component-nang-thuoc-core.md)); xuất hàng đã chọn; mật độ thứ hai.

### Luật sinh ra — dòng ở `RULES-FE.md` viết ở W2, mã cấp lúc đó

| Luật | Mức | Ép bằng gì | Trạng thái |
| --- | --- | --- | --- |
| Mọi danh sách dữ liệu phía máy chủ dưới `src/FE/src/app/` dùng `DataGrid`; không màn nào tự dựng bảng có phân trang | MUST | Review (`core-reviewer`) — chưa có cổng | `🕳️`, kích hoạt: vi phạm thật thứ hai ([ADR-0114](0114-bo-so-no-luat-ve-rules-viec-ton-sang-issues-review-khong-sinh-viec-stop-chan-review-mot-lan-go-nhanh-chua-co-src.md)) |
| Trạng thái của lưới không dời khung lưới, tiêu đề cột, hàng đầu — quyết định 15 | MUST | Ca lưới giao diện đo toạ độ trước và sau, ADR-0146 | `📐` tới khi ca chạy; lưới chưa chạy ở CI |

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Giữ `table` và `data-table`, chỉ đổi hình

Đây là phương án đơn giản nhất.

**Được:** không lượt thay; harness và nơi dùng giữ nguyên.

**Mất:** hai lớp cho một vai — directive và vỏ —, API tách đôi; không chỗ cho toolbar cấu hình và chọn qua trang; tải thêm nằm trong vỏ.

**Vì sao loại:** người dùng chốt một `DataGrid`.

### Phương án B — Giữ tải thêm

**Được:** không đổi store, URL, chế độ xem.

**Mất:** không nhảy trang, không link tới trang 5; Back và tải lại về lô đầu.

**Vì sao loại:** người dùng chốt phân trang; lý do duy nhất của tải thêm là Fiori.

### Phương án C — Cuộn vô hạn hay cuộn ảo

**Được:** cuộn liền mạch.

**Mất:** ba bài toán của `13-performance.md` §7 — tìm trong trang, thanh cuộn nhảy, in —, vị trí không lên URL; cuộn ảo không giải bài toán tải.

**Vì sao loại:** trang tối đa 100 dòng không cần.

### Phương án D — Thư viện lưới

**Được:** sắp xếp, ghim, đổi độ rộng, ảo hoá có sẵn.

**Mất:** phụ thuộc lớn, một ADR thư viện chuyên dụng, kiểu dáng thứ hai — trái ADR-0144 quyết định 8 — cho trang tối đa 100 dòng.

**Vì sao loại:** cái giá vượt nhu cầu đã đo.

### Phương án E — Mỗi màn tự dựng toolbar

**Được:** màn toàn quyền bố cục.

**Mất:** ba màn ba toolbar lệch nhau; luật xác nhận có số lượng và bố cục ổn định phải nhớ ở từng màn.

**Vì sao loại:** đúng bệnh mà component dùng chung tồn tại để chữa.

### Phương án F — *Chọn tất cả N kết quả* cho mọi hành động

**Được:** khoá hàng nghìn tài khoản trong một lần bấm.

**Mất:** một thao tác nguy hiểm ẩn sau một ô tích — `11-grid-and-metadata.md` §5.

**Vì sao loại:** người dùng chốt chỉ Xuất.

### Phương án G — Cỡ trang tới 200

**Được:** ít lần lật trang.

**Mất:** đổi trang ở CPU chậm 4 lần vượt 200 ms và DOM của lưới vượt 3.000 phần tử — số đo ở ADR-0146.

**Vì sao loại:** trần ADR-0146.

## Hệ quả

### Tích cực

- Một component, một harness, một hợp đồng cho mọi danh sách; màn chỉ khai cột và cấu hình.
- URL lại mang trang: link, Back, tải lại giữ đúng chỗ đang xem.
- Hành động hàng loạt có xác nhận, có trần, kết quả từng mục — không lặp lại ở từng màn.
- Bố cục không nhảy khi chọn, lọc, tải.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Đảo tải thêm hai ngày sau khi thi công** | Store, ba màn, harness, ca test của luật 2, 9 viết lại |
| **Thay đổi phá vỡ** | Selector và harness của `core-table` mất; dự án hạ nguồn đổi theo `CHANGELOG.md` |
| **Chọn qua trang mang ảnh chụp cũ** | `version` chụp lúc chọn có thể đã cũ khi bấm hành động; mục đó hỏng 409 trong kết quả |
| **Xuất lúc chọn một phần vẫn xuất theo bộ lọc** | Người dùng chọn 3 dòng, bấm Xuất, nhận cả kết quả lọc; chỉ nhãn nút nói điều đó |
| **Chỗ giữ sẵn tốn chỗ** | Hàng chip và vùng thông báo chiếm chiều cao cả khi trống |
| **Ô một dòng** | Giá trị dài chỉ đọc đủ qua chú giải hay khi mở chi tiết |
| **Không điều hướng phím mũi tên** | Bảng lớn đi bằng Tab chậm hơn lưới kiểu bảng tính |

### Dấu hiệu quyết định này bắt đầu sai

- Một màn cần hơn 100 dòng cùng lúc.
- Người dùng xin xuất hàng đã chọn hơn một lần — lật ADR-0135 quyết định 6.
- Cấu hình toolbar bắt đầu mang khoá có tên nghiệp vụ.

### Rút lui nếu sai

1. **Về tải thêm:** `Pagination` thay bằng nút tải thêm trong `DataGrid`; store lấy lại `loadMore`; URL bỏ `page`, `pageSize`. BE không đổi.
2. **Nâng trần cỡ trang:** đo lại theo ADR-0146 rồi ghi một dòng nhật ký.
3. **Thêm xuất hàng đã chọn:** ADR mới lật ADR-0135 quyết định 6, thêm `ids` vào khuôn xuất.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | Người dùng chốt hành vi. Đã đo trên prototype: DOM và thời gian đổi trang theo cỡ trang (ADR-0146). **Chưa đo** trên Angular |
| 2 | Phương án đơn giản hơn, vì sao không đủ | A — giữ hai lớp, đổi hình — không có chỗ cho toolbar và chọn qua trang |
| 3 | Chi phí vận hành thêm | Ba component dùng chung với harness; ca đo bố cục ổn định |
| 4 | Ai bảo trì | `frontend-expert`: ba component, store. `design-expert`: ba spec, spec màn. `test-engineer`: ca ngang chức năng, ca bố cục |
| 5 | Rút lui thế nào | Mục *Rút lui nếu sai* — không bước nào chạm BE hay dữ liệu |
| 6 | Có buộc Core biết nghiệp vụ không | Không — cấu hình mang `id` trung tính, nhãn từ khoá dịch, quyền do nơi dùng tính |

## ADR cũ — phần nào còn hiệu lực

| ADR | Quan hệ | Hết | Còn |
| --- | --- | --- | --- |
| [0141](0141-phong-72-tam-hoan-vi-giay-phep-giu-plus-jakarta-sap-icons-ve-bang-svg-v5-tam-lech-lon-fiori-nguoi-dung-duyet.md) | Sửa một phần | Quyết định 40 vế Q1 — bảng responsive, tải thêm, xuống dòng, dòng con, `pageSize` rời chế độ xem; *Rút lui nếu sai* 3 thành việc của quyết định 5 ở đây | Phần ADR-0143, ADR-0144 không lấy |
| [0139](0139-fiori-1-154-tren-nxt-chep-nguyen-ma-nxt-bang-cong-cu-tat-dinh-tep-sinh-cam-sua-tay-bo-do-hai-tang-so-nxt-va-fiori.md) | Sửa một phần | Quyết định 13 mục *cột chọn và thao tác hàng loạt* | Các mục khác của quyết định 13, gồm *nhập Excel* cho màn Core |
| [0134](0134-che-do-xem-va-tuy-bien-cot-luu-o-may-chu-mot-tai-lieu-json-mo-moi-nguoi-dung-moi-danh-sach-ghi-de-ca-tai-lieu.md), [0135](0135-endpoint-xuat-nhan-columns-theo-thu-tu-trong-allowlist-cot-xuat-vang-thi-du-cot-nhat-ky-ghi-cot-da-xuat.md) | Không đổi | — | Toàn bộ |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

**Lượt viết ADR này sửa:** tệp này, [`muc-luc.md`](muc-luc.md), dòng trạng thái của ADR-0139, 0141.

| Có thật hôm nay | Sẽ thành | Khi nào | Ai |
| --- | --- | --- | --- |
| Tải thêm: `src/FE/src/app/core/list/list-state.store.ts`, chuỗi `loadMore(): void {` | `setPage`, `setPageSize`; URL mang `page`, `pageSize` | W4 lô 5 | `frontend-expert` |
| Luật 2, 3, 5, 9 tải thêm ở `docs/quy-uoc/fe-architecture.md:401` và các dòng sau; đoạn *số dòng mỗi lần tải* ở `docs/contracts/README.md` §8 | Viết lại theo quyết định 3–5 | W2 | `design-expert` hay kiến trúc sư theo chủ tệp |
| `core-table` ở `src/FE/src/app/shared/components/data-table/table.component.ts`, `table[coreTable]` ở `src/FE/src/app/shared/components/table/src/table.ts` | `DataGrid`, `Toolbar`, `Pagination`; lớp kiểu dáng bảng gốc cho ma trận | W4 lô 5 | `frontend-expert` |
| Spec `Table`, `ValueHelp`, màn 10, 11, 12, 20 dưới `docs/Design/` | Spec `DataGrid`, `Toolbar`, `Pagination` mới; spec màn theo chúng | W2 | `design-expert` |
| `11-grid-and-metadata.md` §5, §11 — chọn nhiều dòng chưa có | §5 theo quyết định 7–9; §11 lật khi mã về | W2, W6 | `design-expert`; người đối chiếu |

## Liên quan

- [ADR-0143](0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md), [ADR-0146](0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md), [ADR-0147](0147-hanh-dong-hang-loat-mot-request-ket-qua-tung-muc-khoa-mo-khoa-nguoi-dung-xoa-vai-tro-nhap-dung-khuon-co-san.md).
- [`../wiki-core/fe/11-grid-and-metadata.md`](../wiki-core/fe/11-grid-and-metadata.md), [`../wiki-core/fe/13-performance.md`](../wiki-core/fe/13-performance.md) §7, [`../contracts/README.md`](../contracts/README.md) §8.
