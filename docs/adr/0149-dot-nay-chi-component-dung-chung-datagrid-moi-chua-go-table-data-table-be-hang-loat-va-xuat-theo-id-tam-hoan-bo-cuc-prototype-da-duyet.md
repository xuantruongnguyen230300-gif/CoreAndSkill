---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0149 — Đợt đổi giao diện chỉ làm component dùng chung dưới `shared/components/`: `DataGrid`, `Toolbar`, `Pagination` là component mới, `table` và `data-table` đánh dấu bị thay nhưng chưa gỡ cho tới khi màn cuối chuyển; mọi việc ở màn nghiệp vụ và BE của hành động hàng loạt, xuất theo id tạm hoãn tới lượt chuyển màn; các quyết định bố cục của prototype được người dùng duyệt, trừ công tắc mật độ; màn đơn vị không có hành động hàng loạt; chuyển động không chạm màu

> **Trạng thái:** Đã chấp nhận (2026-11-13) · Sửa một phần bởi [ADR-0152](0152-mo-luot-chuyen-man-ba-danh-sach-sang-datagrid-phan-trang-so-toolbar-chi-hanh-dong-co-be-go-data-table-roi-table-cuoi-luot.md) (2026-11-16) · Tạm hoãn một phần bởi [ADR-0173](0173-nhanh-du-an-chuyen-dong-muc-ro-tran-350-ms-chieu-ra-theo-duong-dong-cua-cdk-chuyen-trang-view-transitions-goc-do-tren-gpu-vuot-ngan-sach-thi-giam-dung-cho.md) (2026-11-26)

## Bối cảnh

Cùng ngày viết [ADR-0143](0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md)–[ADR-0148](0148-co-dong-chon-thi-xuat-dung-cac-id-da-chon-khong-chon-thi-xuat-theo-bo-loc-chon-tat-ca-n-ket-qua-van-theo-bo-loc.md), người dùng trả lời ba điều và thu hẹp phạm vi:

| # | Người dùng chốt ngày 2026-11-13 |
| --- | --- |
| 1 | **Đợt này chỉ làm component dùng chung** — dưới `shared/components/`, tái dùng ở nhiều màn, không nghiệp vụ. Hành động hàng loạt, xuất theo id, nhập ở BE giữ quyết định nhưng **chưa thi công**: làm cùng lượt chuyển màn nghiệp vụ sang `DataGrid`. Toolbar, `DataGrid` chỉ định nghĩa API cấu hình trung tính; không màn nào buộc chuyển trong đợt |
| 2 | **`DataGrid` là component dùng chung mới; `table`, `data-table` đánh dấu bị thay nhưng chưa gỡ** — còn màn dùng; gỡ khi màn cuối chuyển |
| 3 | **Các quyết định bố cục ghi *cần duyệt* trong khối chú thích *Tab C* của prototype được tính là đã duyệt, trừ công tắc mật độ hàng** — một mật độ gọn duy nhất |
| 4 | **Màn đơn vị không có hành động hàng loạt *ngưng hoạt động*** trong đợt này — toolbar ẩn hành động hàng loạt, không thêm endpoint, không thêm quyền |

Khối chú thích của prototype — sửa lần cuối sau lúc [ADR-0146](0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md) được viết — ghi ở mục *Chuyển động*: *không animate width, height, màu*. ADR-0146 quyết định 9 cho phép chuyển tiếp màu trên control vì tin rằng prototype đã duyệt dùng nó; tiền đề đó không còn đúng.

## Quyết định

### Phạm vi

1. **Người dùng chốt: đợt này thi công component dùng chung, khung ứng dụng, token, phông, icon, công cụ và cổng.** Màn dưới `src/FE/src/app/platform/` chỉ đổi theo token — tự động — và theo API công khai của component nó dùng, không đổi bố cục hay hành vi. Spec màn dưới `docs/Design/Screens/` viết lại ở lượt chuyển màn.
2. **`DataGrid`, `Toolbar`, `Pagination` là component mới**, dựng đủ API của [ADR-0145](0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md) quyết định 1–3, 6–16 ở mức component — `model()` cho trang, cỡ trang, sắp xếp, lựa chọn; cấu hình toolbar trung tính; bố cục ổn định — cùng harness. Nơi trình diễn và nơi đo trong đợt là trang trưng bày (F68), với dữ liệu giả.
3. **`table`, `data-table` ở lại, đánh dấu bị thay.** Spec `Table` mang một dòng *bị thay bởi `DataGrid` — gỡ theo ADR-0149*; lớp và selector công khai mang `@deprecated` trỏ ADR này. Chúng nhận token mới như mọi component, không nhận tính năng mới. **Điều kiện gỡ**, cả ba:
   - lệnh dưới đây không in dòng nào;
   - màn ma trận phân quyền đã sang bảng gốc cộng lớp kiểu dáng của Core (ADR-0145 quyết định 1);
   - mọi ca dùng harness của `data-table` đã sang harness của `DataGrid`.

   ```bash
   # Ở src/FE/src/app — PASS khi không in gì: không nơi dùng nào ngoài thư mục của hai component, kể cả spec
   grep -rlE "<core-table|coreTable|CoreTable\b|table\.harness" --include=*.html --include=*.ts . | grep -vE '^\./shared/components/(table|data-table)/'
   ```

   Lượt gỡ là lượt thay của [ADR-0131](0131-thay-primeng-bang-component-tu-so-huu-theo-nxt-design-go-primeng-trong-lo-dau-roi-thay-tai-cho-trong-shared-components.md) quyết định 10, kèm mục *Dự án phải làm gì* ở `CHANGELOG.md`.
4. **Tạm hoãn tới lượt chuyển màn nghiệp vụ sang `DataGrid`:**
   - ADR-0145 quyết định 4, 5 — `ListStateStore`, URL mang `page`, `pageSize`, `pageSize` trong chế độ xem — và quyết định 17 — hành động hàng loạt ở màn người dùng, vai trò. Màn hôm nay giữ *tải thêm* tới lượt đó.
   - Toàn bộ [ADR-0147](0147-hanh-dong-hang-loat-mot-request-ket-qua-tung-muc-khoa-mo-khoa-nguoi-dung-xoa-vai-tro-nhap-dung-khuon-co-san.md) và [ADR-0148](0148-co-dong-chon-thi-xuat-dung-cac-id-da-chon-khong-chon-thi-xuat-theo-bo-loc-chon-tat-ca-n-ket-qua-van-theo-bo-loc.md) — 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG**; quyết định giữ nguyên, không thẻ hợp đồng nào sửa trong đợt.
   - ADR-0143 quyết định 7 vế *chân hộp thoại form dưới `platform/`*: hộp xác nhận của `DialogService` và `core-dialog-confirm` đổi sang [Huỷ][Xác nhận] trong đợt; chân hộp thoại form do template của màn xếp giữ thứ tự hôm nay tới lượt chuyển màn.
   - Luật *mọi danh sách dữ liệu phía máy chủ dùng `DataGrid`* của ADR-0145 áp cho màn **mới**; màn đang có được miễn tới lượt chuyển.
   - **Hết hoãn:** một ADR mở lượt chuyển màn, nêu màn nào chuyển.
5. **Màn đơn vị — người dùng chốt:** không hành động hàng loạt; ADR-0147 quyết định 6 thành câu trả lời đã chốt, không còn là câu hỏi.

### Bố cục prototype đã duyệt

6. **Người dùng chốt: các điểm dưới đây là quyết định đã duyệt**, đầu vào của spec `Toolbar`, `DataGrid`, `Pagination`, `AppShell`, `PageHeader` ở W2:
   - Nút chính nằm trên toolbar, không ở đầu trang.
   - Hành động hàng loạt luôn hiện ở chế độ thường nhưng vô hiệu, lý do *Chọn ít nhất một dòng*.
   - Chế độ chọn thay nội dung toolbar trong cùng khung cao cố định 44px; ô tìm ẩn tới khi bỏ chọn; dải *Chọn tất cả N kết quả*, chip *ở trang khác*, ghi chú nằm trong khung đó.
   - Toolbar hẹp: Nhập, Xuất, hành động hàng loạt gộp vào menu *…*; hẹp hơn nữa thì nút chính chỉ còn icon — ngưỡng theo container query của prototype, spec chốt.
   - Vùng cuộn dọc nằm trong thẻ lưới, giữ chỗ thanh cuộn (`scrollbar-gutter: stable`) nên cột không đổi rộng; một cột duy nhất co giãn theo khung; nút số trang và ô tìm rộng cố định.
   - Đổi lọc hay từ khoá thì bỏ chọn, kèm toast.
   - Cột hành động dòng: các icon cùng cỡ.
   - Cài đặt cột dùng công tắc.
   - Mô tả trang một dòng, đủ nội dung ở chú giải.
   - Menu bên đổi giữa 212px và 56px **tức thì**, không chuyển động bề rộng; tự thu hẹp dưới khoảng 1100px và nhớ trạng thái — ADR-0143 quyết định 6.
   - Hộp xác nhận [Huỷ][Xác nhận] — lựa chọn của kiến trúc sư ở ADR-0143 quyết định 7 nay là quyết định người dùng duyệt.
   - Phân trang số, sắp xếp một cột, không cuộn ảo — như ADR-0145.
   - **Không thuộc sản phẩm:** công tắc mật độ hàng, bộ đo hiệu năng hiển thị trên trang, các tab A/B/C, dải *Máy chủ giả* — công cụ của prototype.

### Đo trong đợt

7. **Bộ đo của ADR-0146 quyết định 2–6 chạy trên trang trưng bày**, `DataGrid` với 100 dòng dữ liệu giả và đúng tập cột mặc định của màn người dùng, thay cho màn người dùng tới lượt chuyển màn. Ca bố cục ổn định cũng chạy ở đó.
8. **Chuyển động không chạm màu:** ngoại lệ chuyển tiếp `color`, `background-color`, `border-color` của ADR-0146 quyết định 9 hết. Chuyển động chỉ trên `transform` và `opacity` — nhấn nút `scale` cộng `opacity`; chú giải, toast, hộp `opacity`; công tắc `transform` —, đúng khối chú thích của prototype đã duyệt. Đổi màu khi hover là tức thì.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Giữ phạm vi cũ: chuyển cả ba màn và BE trong đợt

**Được:** không hai lớp bảng sống song song; không đợt thứ hai.

**Mất:** đợt gồm store, URL, ba màn, ba endpoint BE, hai thẻ hợp đồng — vượt sức hai vòng `core-reviewer` cho mỗi phạm vi.

**Vì sao loại:** người dùng thu hẹp.

### Phương án B — Gỡ `table`, `data-table` ngay, chuyển màn tối thiểu

**Được:** một lớp bảng ngay.

**Mất:** chuyển màn là chạm nghiệp vụ — đúng thứ người dùng vừa đưa ra ngoài đợt.

**Vì sao loại:** trái quyết định 1.

### Phương án C — Giữ ngoại lệ chuyển tiếp màu

**Được:** hover mềm hơn.

**Mất:** khác prototype đã duyệt; tiền đề của ngoại lệ sai.

**Vì sao loại:** nguồn hình thức nói *không animate màu*.

## Hệ quả

### Tích cực

- Đợt nhỏ lại, đủ cho hai vòng review mỗi phạm vi; màn nghiệp vụ không đổi hành vi.
- Component mới được đo trên trang trưng bày trước khi màn nào dựa vào nó.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Hai lớp bảng sống song song** | `table`, `data-table` và `DataGrid` cùng có trong Core tới lượt chuyển màn; dự án hạ nguồn thấy cả hai |
| **Màn lai hình** | Màn danh sách mang token mới nhưng bố cục cũ, *tải thêm*, chân hộp form xếp nút chính trước — khác hộp xác nhận [Huỷ][Xác nhận] |
| **Số đo chưa trên màn thật** | Trang trưng bày không có store, URL, interceptor; ngưỡng của ADR-0146 đo lại khi màn chuyển |
| **Quyết định đã chốt mà chưa thi công** | ADR-0145 quyết định 4, 5, 17, ADR-0147, ADR-0148 có thể cũ đi trước khi có lượt chuyển màn |

### Dấu hiệu quyết định này bắt đầu sai

- Một màn mới cần danh sách mà lượt chuyển màn chưa mở — nó phải dùng `DataGrid` với store hôm nay.
- `table`, `data-table` nhận sửa lỗi hơn một lần sau đợt.

### Rút lui nếu sai

1. **Mở lại phạm vi:** một ADR mở lượt chuyển màn — hết hoãn của quyết định 4.
2. **Muốn chuyển động màu:** ADR mới đổi quyết định 8, kèm thay đổi của prototype hay `DESIGN.md`.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | Phạm vi vượt sức một đợt review; người dùng chốt. Không có gì để đo |
| 2 | Phương án đơn giản hơn, vì sao không đủ | B — gỡ ngay — chạm nghiệp vụ |
| 3 | Chi phí vận hành thêm | Hai lớp bảng phải giữ tới lượt chuyển màn |
| 4 | Ai bảo trì | `frontend-expert`: ba component mới, dấu `@deprecated`. `design-expert`: spec, dòng *bị thay*. Kiến trúc sư: ADR mở lượt chuyển màn |
| 5 | Rút lui thế nào | Một ADR hết hoãn |
| 6 | Có buộc Core biết nghiệp vụ không | Không — chính là lý do thu hẹp |

## ADR cũ — phần nào còn hiệu lực

| ADR | Quan hệ | Hết hay hoãn | Còn áp dụng hôm nay |
| --- | --- | --- | --- |
| [0143](0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) | Tạm hoãn một phần | Hoãn: quyết định 7 vế chân hộp thoại form dưới `platform/`; spec màn của quyết định 13 | Mọi phần khác |
| [0145](0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md) | Sửa một phần, tạm hoãn một phần, bổ sung | Hết: quyết định 1 vế *cùng lượt xoá `table`, `data-table`* — thay bằng quyết định 3 ở đây. Hoãn: quyết định 4, 5, 17; luật *mọi danh sách dùng `DataGrid`* với màn đang có | Quyết định 1–3, 6–16 ở mức component; quyết định 18 |
| [0146](0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md) | Sửa một phần | Hết: quyết định 9 vế ngoại lệ chuyển tiếp màu; quyết định 2 vế *trên màn người dùng* trong đợt này | Mọi phần khác |
| [0147](0147-hanh-dong-hang-loat-mot-request-ket-qua-tung-muc-khoa-mo-khoa-nguoi-dung-xoa-vai-tro-nhap-dung-khuon-co-san.md) | Tạm hoãn | Toàn bộ | Không phần nào — quyết định giữ, chờ lượt chuyển màn |
| [0148](0148-co-dong-chon-thi-xuat-dung-cac-id-da-chon-khong-chon-thi-xuat-theo-bo-loc-chon-tat-ca-n-ket-qua-van-theo-bo-loc.md) | Tạm hoãn | Toàn bộ | Không phần nào — quyết định giữ, chờ lượt chuyển màn |

**Lượt viết ADR này sửa:** tệp này, [`muc-luc.md`](muc-luc.md), dòng trạng thái của ADR-0143, 0145, 0146, 0147, 0148.
