---
kind: luat
scope: core
verified: chua-doi-chieu
---

# Khuôn — màn danh sách

> **File này khác [`Screen.md`](./Screen.md), và khác ở một điều duy nhất.**
>
> `Screen.md` khai **cách viết một file spec màn hình** — frontmatter nào, mục nào, thứ tự nào. Nó áp cho mọi loại màn.
>
> File bạn đang đọc khai **bố cục bắt buộc của riêng loại màn danh sách**, dựng bằng `DataGrid` — toolbar cấu hình khai báo, phân trang số phía máy chủ, trạng thái trên URL (ADR-0145, ADR-0149, ADR-0152). Khuôn áp cho mọi màn danh sách, kể cả ba màn Core người dùng, vai trò, đơn vị — không màn nào giữ bố cục *tải thêm* (ADR-0152 quyết định 1). Viết spec một màn danh sách thì dùng cấu trúc file của `Screen.md` **và** bố cục của file này. Không file nào thay được file kia.
>
> 🛑 Khuôn này mang `scope: core` — nghĩa là nó **đi theo Core sang mọi dự án**. Các khuôn khác trong `Templates/` cũng mang `scope: core`; mỗi khuôn tự dặn `scope` của file sinh ra ở dòng "ĐỔI khi dùng" của nó.

---

## 1. Vì sao Core cần khuôn này

Core có đủ mảnh để dựng một màn danh sách: [`../Components/PageHeader.md`](../Components/PageHeader.md), [`../Components/Search.md`](../Components/Search.md), [`../Components/Filter.md`](../Components/Filter.md), [`../Components/ViewManager.md`](../Components/ViewManager.md), và ba component mới `DataGrid`, `Toolbar`, `Pagination` (spec viết ở W2). Mỗi mảnh đặc tả rất kỹ.

**Nhưng không có gì ép một màn danh sách phải lắp chúng lại cho đủ.** Hệ quả đã xảy ra thật: một bản dựng thử giao diện ra đời với màn lưới **không có thanh tìm kiếm và bộ lọc**, và nó không vi phạm spec nào cả — vì không spec nào nói màn danh sách phải có.

Đây không phải lỗi của người dựng. Đó là lỗ hổng của thư viện: **một mục lục component không mô tả được một màn hình.**

### Vì sao là khuôn, không phải một component gộp

Cách chữa hiển nhiên — gom các mảnh thành một `ListPage` — đã bị loại sau khi cân:

| Chiều | Đảo ngược được không |
| --- | --- |
| Các component rời + một khuôn | ✅ Một màn không theo khuôn vẫn chạy. Sửa khuôn không sửa code |
| Một component gộp | 🛑 Khi đã lan ra 30 màn thì gỡ ra là sửa 30 màn cùng lúc |

Thêm hai lý do cứng: một component gộp phải phơi toàn bộ biến thể của các con ra thành input, nên nó vượt ngưỡng năm biến thể mà [`../COMPONENTS.md`](../COMPONENTS.md) §2.3 cấm; và để lọc được, nó phải biết *"lọc theo trường nào"* — tức Core bắt đầu mang từ vựng của nghiệp vụ đầu tiên, đúng thứ [`../../kien-truc-core-module.md`](../../kien-truc-core-module.md) gọi là *"Core biết tên của nghiệp vụ"*.
Khuôn ép được kỷ luật lắp ghép mà không chạm một dòng nào của bề mặt Core. Đó là cách chữa rẻ hơn và đảo ngược được.

---

## 2. Bố cục màn danh sách — định nghĩa gốc

Sáu vùng, theo đúng thứ tự dọc này. Vùng 3 đến vùng 6 là **một khối danh sách** chung một khung của `DataGrid`:

```text
┌─ PageHeader — đường dẫn · tiêu đề · mô tả một dòng ───────────────────────────────────────┐
├─ Alert (tuỳ chọn) ─────────────────────────────────────────────────────────────────────────┤
┌─ khối danh sách = khung DataGrid fill ─────────────────────────────────────────────────────┐
│ Toolbar — cao cố định ở mọi chế độ                                                         │
│  chế độ thường : [ô tìm] [Bộ lọc ⓷] [chế độ xem] [chip điều kiện] …  [Nhập] [Xuất] [hàng loạt] [Cột] | [nút chính] │
│  chế độ chọn   : N đã chọn · dải Chọn tất cả N kết quả · hành động hàng loạt               │
├─ vạch ─────────────────────────────────────────────────────────────────────────────────────┤
│  tiêu đề cột dính đỉnh                                                                     │
│  thân lưới — vùng cuộn DUY NHẤT; cột chọn, cột định danh ghim trái; cột hành động ghim phải │
├────────────────────────────────────────────────────────────────────────────────────────────┤
│  Pagination:  ‹ 1 2 3 … 9 ›   [20 ▾]   1–20 / 173                                          │
└────────────────────────────────────────────────────────────────────────────────────────────┘
```

| # | Vùng | Bắt buộc? | Ràng buộc |
| --- | --- | --- | --- |
| 1 | `PageHeader` | ✅ **Bắt buộc** | Nằm **trong** vùng nội dung: đường dẫn hàng trên (nếu trang sâu từ hai cấp), tiêu đề nói **danh sách của cái gì**, mô tả một dòng. Không nút nào — nút chính ở toolbar (ADR-0149 quyết định 6) |
| 2 | `Alert` | ⬜ Tuỳ chọn | Dải thông điệp cho bối cảnh cả màn. Đứng **ngoài** khối danh sách, trên nó. Không dùng để báo lỗi tải danh sách — lỗi tải thuộc trạng thái của lưới |
| 3 | `Toolbar` | ✅ **Bắt buộc** có ô tìm | Nhận cấu hình khai báo trung tính nghiệp vụ (ADR-0145 quyết định 10), cao cố định ở mọi chế độ; chip điều kiện, bộ đếm, dải *Chọn tất cả N kết quả* nằm trong chính khung toolbar — không thêm hàng |
| 4 | `DataGrid` | ✅ **Bắt buộc** | Thẻ `<table>` thật; thân lưới là **vùng cuộn duy nhất** của màn — §4. Hành động trên một dòng ở cột ghim phải, **luôn hiện**; lối vào chi tiết là liên kết ở ô định danh |
| 5 | Dải tổng | ⬜ Tuỳ chọn | Nhãn **phải** mang phạm vi |
| 6 | `Pagination` | ✅ **Bắt buộc** | Phân trang số phía máy chủ; cỡ trang `20`, `50`, `100`, mặc định `20`, tối đa `100` (ADR-0145 quyết định 3). Trang và cỡ trang trên URL, đổi lọc, từ khoá, sắp xếp hay cỡ trang thì về trang 1 (quyết định 4) |

**Đang tải** — tải lại giữ dòng cũ mờ đi; tải, rỗng, lỗi hiện trong thân lưới với chiều cao của vùng cuộn, không dời khung lưới (ADR-0145 quyết định 13, 15).

**Tạo, sửa** mở từ màn danh sách: form ngắn trong [`../Components/Dialog.md`](../Components/Dialog.md), form dài sang trang riêng — không ngăn kéo. **Thông báo**: thành công bằng [`../Components/Toast.md`](../Components/Toast.md); lỗi, cảnh báo của một thao tác bằng hộp thông báo của `Dialog`.

🛑 **Không chèn vùng nào khác vào giữa `Toolbar` và lưới**, và không bọc khối danh sách trong một `Card` — khung của `DataGrid` đã là bề mặt. Mỗi thứ chen vào khối đẩy lưới xuống và ăn mất chiều cao của thứ duy nhất người dùng mở màn này để xem.

### Toolbar — thứ tự cố định

- Ô tìm và Bộ lọc luôn đứng đầu và không bao giờ bị ẩn khi màn hẹp. Trên màn không đặt ô tìm thứ hai.
- Nút chính ngoài cùng bên phải, sau vạch ngăn — `Button` `primary`, nhãn đầy đủ. Mỗi vùng tối đa một nút `primary`.
- Hành động hàng loạt luôn hiện ở chế độ thường nhưng vô hiệu, lý do *Chọn ít nhất một dòng*; biến thể `danger` luôn hỏi xác nhận có số lượng; `neutral` khai `confirmKey` cũng hỏi (hộp `warning`); hậu quả nói ở dòng mô tả `confirmMessageKey`, hộp là `DialogService.confirm` chung ([`../Components/Toolbar.md`](../Components/Toolbar.md)).
- Chế độ chọn thay nội dung toolbar trong cùng khung; ô tìm ẩn tới khi bỏ chọn.
- Toolbar hẹp: Nhập, Xuất, hành động hàng loạt gộp vào menu *…*; hẹp hơn nữa thì nút chính chỉ còn icon. Ngưỡng do spec `Toolbar` chốt (ADR-0149 quyết định 6).
- Thiếu quyền thì **ẩn** mục — nơi dùng tính quyền rồi truyền vào cấu hình. Sai trạng thái thì khoá kèm lý do. Không bao giờ vẽ nút mờ để rồi báo "không có quyền".
- Chọn theo khoá dòng giữ qua trang; xoá khi đổi bộ lọc hay từ khoá, kèm toast. *Chọn tất cả N kết quả* chỉ cho Xuất (ADR-0145 quyết định 7, 8). Hành động hàng loạt và xuất theo id đã chọn: màn Người dùng đã mở (ADR-0154 quyết định 7, 8, 10; phần nối mã và BE còn 📐), màn khác còn chờ ADR mở lượt BE của chúng (ADR-0147, ADR-0148, ADR-0152 quyết định 3); màn không khai hành động hàng loạt và không khai `export.bySelection` thì không có cột chọn ([`../Components/DataGrid.md`](../Components/DataGrid.md) mục *Chọn nhiều dòng*).

### Ngoại lệ có tên — màn Core không phải màn danh sách

Màn trong bảng dưới **không** phải màn danh sách, nên sáu vùng ở trên và §3 không áp cho nó; spec màn tự khai bố cục. Một màn chỉ được coi là ngoại lệ khi có dòng ở đây, kèm lý do.

| Màn | Dựng bằng | Vì sao không phải màn danh sách |
| --- | --- | --- |
| Bảng quyền của trang chi tiết vai trò — [`../Screens/11-vai-tro.md`](../Screens/11-vai-tro.md) mục *Chi tiết vai trò* | [`../Components/CheckMatrix.md`](../Components/CheckMatrix.md) | Danh mục quyền không phân trang ([`../../contracts/permissions.md`](../../contracts/permissions.md) §4) và mọi ô đều tương tác — không phải `DataGrid` |

---

## 3. Tìm kiếm, bộ lọc, chế độ xem — thứ nào bắt buộc khi nào

> **Một màn danh sách không có ô tìm là một màn danh sách chưa xong.**

Không có ngoại lệ theo số bản ghi. Lý do: số bản ghi hôm nay không phải số bản ghi sang năm. Một danh sách vai trò có sáu dòng lúc bàn giao sẽ có sáu mươi dòng sau hai năm, và lúc đó không ai quay lại thêm ô tìm.

| Thành phần | Điều kiện | Component |
| --- | --- | --- |
| Ô tìm | **Luôn** | [`../Components/Search.md`](../Components/Search.md) — `debounce` để `0`, nhịp chờ ở tầng trạng thái danh sách |
| Nút Bộ lọc, chip, panel | Từ **1** trường lọc người dùng đặt được. 0 trường thì không đặt `core-filter`; điều kiện hệ thống áp vẫn hiện chip chỉ đọc | [`../Components/Filter.md`](../Components/Filter.md) |
| Chế độ xem | Màn mà người dùng quay lại thường xuyên với nhiều cách lọc, hoặc có tuỳ biến cột. Danh mục ít dùng thì bỏ hàng | [`../Components/ViewManager.md`](../Components/ViewManager.md) — khoá danh sách `<khu>.<danh sách>` ([`../../contracts/list-views.md`](../../contracts/list-views.md) §1) |
| Cài đặt cột | Khi có chế độ xem (cột là một phần chế độ xem). Màn không có chế độ xem: tuỳ chọn | Mục cấu hình của `Toolbar`; hộp chọn cột dùng **ô tick**, ô tick thẳng một cột ([`../Components/Toolbar.md`](../Components/Toolbar.md) mục *API*, dòng `columnLayout`) |
| Xuất | Khi tài nguyên có endpoint xuất theo [`../../contracts/exports.md`](../../contracts/exports.md) §1 **và** người xem có quyền xuất riêng của nó | Mục cấu hình của `Toolbar`; xuất theo bộ lọc đang xem |

Ô tìm có trần bề rộng — trang đặt `flex: 1 1 var(--core-layout-item-min-sm)` và `max-inline-size: var(--core-layout-toolbar-search-width)` ([`../DESIGN.md`](../DESIGN.md) §12.4), không đọc token tầng component của `Search` — nên toolbar của mọi màn danh sách có cùng một nhịp: ô tìm ngắn bên trái, nút chính ở đầu phải. Mọi trường trong panel lọc có `<label>` thật nhìn thấy được — placeholder không thay nhãn.

Sáu điều đi kèm, không bỏ được:

1. **Mọi điều kiện đang bật phải hiện thành chip** ([`../Components/Filter.md`](../Components/Filter.md) `core-filter-chips`). Một bộ lọc đang chặn dữ liệu mà không thấy được là lý do phổ biến nhất của câu hỏi *"sao dữ liệu của tôi mất rồi?"*.
2. **Điều kiện do hệ thống tự áp cũng phải hiện**, ở dạng chip chỉ đọc. Giấu đi thì danh sách ngắn hơn người dùng tưởng mà không rõ vì sao. **Ngoại lệ có tên (người dùng chốt 2026-11-17): đơn vị của phiên** — phạm vi theo đơn vị là nền của mọi màn và tên đơn vị đã ở thanh trên cùng ([`../Components/AppShell.md`](../Components/AppShell.md) mục *Thương hiệu*), nên danh sách không vẽ chip đơn vị; điều kiện hệ thống áp khác vẫn theo luật này.
3. **Trạng thái rỗng phải phân biệt hai ca.** *Chưa có bản ghi nào* (`EmptyState` `first-use`) mời tạo mới; *lọc không ra kết quả* (`no-results`) nhắc điều kiện và cho xoá lọc. Trộn hai ca là lỗi hay gặp nhất ở màn danh sách.
4. **Số trên nút lọc chỉ đếm điều kiện người dùng đặt trong panel** — không đếm chip chỉ đọc, không đếm từ khoá ô tìm.
5. **Xuất lấy đúng cái đang xem:** tìm kiếm, bộ lọc, sắp xếp, **cột đang hiện theo thứ tự đang hiện**, tất cả các trang (có dòng chọn thì xuất đúng các dòng đó — 📐, ADR-0148; màn Người dùng đã mở theo ADR-0154 quyết định 10, màn khác còn chờ ADR mở lượt BE). Cột mở rộng của dự án không vào tệp xuất của Core ([ADR-0135](../../adr/0135-endpoint-xuat-nhan-columns-theo-thu-tu-trong-allowlist-cot-xuat-vang-thi-du-cot-nhat-ky-ghi-cot-da-xuat.md) quyết định 5).
6. **Không trộn bộ lọc áp ngay với bộ lọc phải bấm "Áp dụng" trên cùng một màn.** Ô tìm áp ngay; mọi tiêu chí khác vào panel và áp bằng nút. Người dùng không biết thay đổi nào đã có hiệu lực nếu hai kiểu cùng có mặt.

---

## 4. Chỉ một vùng cuộn

**Thân lưới là vùng cuộn duy nhất của màn danh sách.** `PageHeader`, `Toolbar` (cả chip), dải tổng và `Pagination` đứng yên; hàng tiêu đề cột dính đỉnh vùng cuộn (`--core-z-sticky`); vùng cuộn giữ chỗ thanh cuộn nên cột không đổi rộng; màn hẹp cuộn ngang trong vùng lưới (ADR-0145 quyết định 12, ADR-0149 quyết định 6).

Vì sao: người dùng màn danh sách làm ba việc lặp đi lặp lại — đổi điều kiện lọc, đọc dữ liệu, đổi trang. Nếu cả trang cuộn thì hai trong ba việc đó đòi cuộn ngược lên trước. Ở một bảng 25 dòng, đó là hàng chục lần cuộn thừa mỗi phiên làm việc.

Hệ quả cho người dựng:

| Khoản | Quy định |
| --- | --- |
| Khung ứng dụng | Cao **đúng** `100dvh`; thanh trên đứng yên ở đỉnh; `main` là cột flex và là vùng cuộn dọc của khung — [`../Screens/00-khung-ung-dung.md`](../Screens/00-khung-ung-dung.md), [`../Components/AppShell.md`](../Components/AppShell.md) |
| Cách màn tự khai là màn danh sách | Phần tử gốc của trang mang `[coreFill]` ([`../Components/Layout.md`](../Components/Layout.md)): nó chiếm phần chiều cao còn lại của `main` và xếp con theo cột. `DataGrid` truyền `fill` và là mắt xích cuối của chuỗi — vùng cuộn ăn phần còn lại sau toolbar và thanh phân trang. Không có mixin riêng của màn, không có biến sàn riêng của màn: không khai `[coreFill]` là màn thường, không lấp chiều cao |
| Màn danh sách | Một cột dọc lấp **đúng** chiều cao của `main` trừ đệm dọc của vùng nội dung: `PageHeader`, `Alert` nếu có, rồi khối danh sách ăn **toàn bộ** phần còn lại. Khe giữa các khối là `--core-space-section-sm`. Đệm **dưới** `--core-space-section-md` như đệm trên ([`../Components/AppShell.md`](../Components/AppShell.md) mục *Kích thước*): khung lưới dừng cách đáy khung nhìn đúng khe đó, không chạm đáy, bo góc dưới không bị cắt. Phần tử không vẽ gì — host hộp thoại, vùng đọc to — không chiếm khe trong cột. Nội dung vừa khít nên `main` không có gì để cuộn |
| Vùng cuộn của lưới | Phần còn lại của khung `DataGrid` sau toolbar và thanh phân trang; không thấp hơn sàn khai ở token tầng component của `DataGrid` |
| Màn quá thấp — đường lui | Khi `main` thấp hơn tổng `PageHeader` + các dải của khối + sàn của vùng cuộn, nội dung tràn và **`main` cuộn** — vùng cuộn của lưới giữ đúng sàn, không co tiếp. Đây là đường lui duy nhất; không ẩn `PageHeader`, không thu toolbar |
| Màn không phải danh sách | Không lấp chiều cao; nội dung dài thì `main` cuộn như thường. Màn ngoại lệ ở §2 tự khai bố cục của nó |

Chiều cao khối là **quyết định của trang** qua chuỗi flex ở trên, không phải con số trong component.

**Focus lúc mở trang.** Mở màn danh sách thì focus vào ô tìm — người dùng vào để tìm. Mở từ một liên kết đã mang điều kiện (Back từ trang chi tiết, thông báo, liên kết chia sẻ) thì focus vào vùng cuộn của lưới, để đọc ngay kết quả. Luật áp cho **mọi** màn danh sách, không màn nào tự chọn bỏ: kiểm HIG-web 2026-11-16 thấy màn Vai trò và màn Đơn vị để focus ở `<body>` khi mở — cơ chế nên đặt ở một chỗ dùng chung của khuôn, không mỗi màn tự viết (LW13).

---

## 5. Điểm mở rộng — chỗ dự án hạ nguồn được phép khác

Đây là mục làm khuôn này có ích cho **dự án thứ hai**, không chỉ dự án đầu.

**Màn danh sách của một DỰ ÁN** tự ghép component, tự quyết tất cả. **Màn danh sách của CORE** — người dùng, vai trò, đơn vị — thì dự án hạ nguồn chỉ đổi được qua seam `CORE_SCREEN_EXT`, và seam đó hôm nay mở đúng một việc: **thêm cột dạng chữ**. Hợp đồng từng trường sống ở [`../../quy-uoc/fe-architecture.md`](../../quy-uoc/fe-architecture.md) §2.7; bảng dưới chỉ nói hệ quả nhìn thấy trên màn, không chép lại hợp đồng. Bảng nói về ca thứ hai, ca khó:

| Dự án đổi gì | Đổi ở đâu | Có phải sửa file Core không |
| --- | --- | --- |
| **Thêm** cột | Trường `columns` của seam, khai theo mã màn; cột nối vào **sau** cột của Core | Không |
| Tiêu đề cột thêm | Dự án cấp **khoá i18n**; màn Core dịch khi dựng cột. Không cấp chuỗi đã dịch | Không |
| Nội dung ô của cột thêm | Chỉ **chữ** — một hàm nhận dòng, trả chuỗi đã định dạng. Ô không chứa được liên kết, `Tag` hay nút: seam không nhận `TemplateRef` | Không |
| Bề rộng, căn lề của cột thêm | `width`, `align` — cùng nghĩa với cột của lưới. `hideBelow`, `priority` vẫn nhận nhưng lưới không làm gì: màn hẹp cuộn ngang trong vùng lưới, không ẩn cột | Không |
| Cột thêm trong Cài đặt cột và chế độ xem | Cột thêm hiện trong hộp Cài đặt cột, bật tắt và đổi thứ tự như cột Core, và đi theo chế độ xem đã lưu. **Không** vào tệp xuất — endpoint xuất của Core không biết nó | Không |
| Sắp xếp theo cột thêm | 🛑 Không có đường. Endpoint danh sách của Core chỉ sắp xếp theo cột nó biết | — |
| **Thêm** trường lọc | **Chưa có** điểm mở rộng — hoãn theo [`../../adr/0057-seam-fe-chi-mang-gia-tri-dung-duoc-o-composition-root.md`](../../adr/0057-seam-fe-chi-mang-gia-tri-dung-duoc-o-composition-root.md) | Có — hôm nay chỉ qua một PR Core kèm ADR mới |
| **Thêm** hành động trên một dòng | **Chưa có** điểm mở rộng — hoãn theo cùng ADR | Có — như dòng trên |
| Chèn nút riêng vào toolbar | **Chưa có** điểm mở rộng — hoãn theo cùng ADR | Có — như dòng trên |
| Thêm hành động hàng loạt | **Chưa có** điểm mở rộng — hợp đồng ở §2.7 không có trường nào cho việc này | Có — như dòng trên |
| **Bớt** cột, **bớt** hành động | 🛑 Không có đường. Cần bớt là dấu hiệu màn Core sai — sửa ở Core cho mọi dự án | — |
| Đổi **thứ tự sáu vùng** ở §2 | 🛑 Không được. Đây là phần khuôn ép | — |

🛑 **Một màn danh sách của Core mà dự án hạ nguồn cần cột riêng thì mở rộng qua `columns`, không phải bằng cách dựng một màn thứ hai.** Nhân đôi màn Core là hình thức fork tinh vi nhất: nó không sửa file nào của Core nên cổng không thấy, nhưng bản vá Core lần sau sẽ không tới được màn đã nhân đôi. Cột dạng chữ không đủ — cần ô bấm được, cần `Tag` — thì đó là tín hiệu nới hợp đồng ở Core bằng một ADR mới, cũng không phải lý do dựng màn thứ hai.

---

## 6. Danh sách kiểm — trước khi coi một màn danh sách là xong

- [ ] Có tiêu đề trang (`PageHeader`) trong vùng nội dung với đường dẫn, tiêu đề và mô tả một dòng — **không** nút nào.
- [ ] Có `Toolbar` trong khung `DataGrid fill`, cấu hình khai báo, cao cố định ở mọi chế độ, và ô tìm hoạt động — **kể cả khi danh sách hôm nay chỉ có vài dòng**.
- [ ] Toolbar có **đúng một** nút chính `primary`, nhãn đầy đủ, đứng cuối ở đầu phải, sau vạch ngăn. **Ngoại lệ — màn chỉ đọc không có nút chính** ([`../Screens/13-nhat-ky-hoat-dong.md`](../Screens/13-nhat-ky-hoat-dong.md)): màn không tạo, sửa, xoá gì thì Toolbar không khai `primary`, nhóm phải trống.
- [ ] Có trường lọc thì có `core-filter` mang số điều kiện; mọi trường là `FormField` trong panel; không ô lọc nào nằm thẳng trong toolbar.
- [ ] Mọi điều kiện lọc đang bật đều hiện thành chip, gỡ được; điều kiện hệ thống áp hiện ở dạng chip chỉ đọc.
- [ ] Đã quyết màn có chế độ xem hay không; có thì `listKey` đúng quy ước `<khu>.<danh sách>`, và cột nằm trong chế độ xem.
- [ ] Có nút Xuất thì xuất theo bộ lọc đang xem, cột theo thứ tự đang hiện, và chỉ người có quyền xuất thấy nó.
- [ ] Hai ca rỗng (*chưa có gì* / *lọc không ra*) có câu chữ và nút khác nhau.
- [ ] Mỗi trạng thái lỗi của lưới có chỗ hiện riêng: lỗi tham số, không có quyền, quá tần suất, lỗi tải; tải, rỗng, lỗi hiện trong thân lưới, không dời khung lưới.
- [ ] Chỉ thân lưới cuộn; các vùng còn lại đứng yên; màn quá thấp thì `main` cuộn và vùng cuộn giữ sàn.
- [ ] Khung lưới dừng cách đáy khung nhìn đúng đệm dưới của vùng nội dung — không chạm đáy (§4).
- [ ] Mở màn thì focus vào ô tìm; mở từ liên kết mang điều kiện thì focus vùng cuộn của lưới (§4).
- [ ] Hành động trên một dòng ở cột ghim phải, **luôn hiện**, tối đa hai nút, phần dư vào nút tràn; không nút "xem" — lối vào chi tiết là liên kết ở ô định danh.
- [ ] Có dải tổng thì nhãn mang **phạm vi** ("Tổng cộng 137 bản ghi"), và số do máy chủ tính.
- [ ] Trạng thái lưới (sắp xếp, lọc, từ khoá, trang, cỡ trang) giữ trên URL — mở lại link ra đúng danh sách đó; giá trị mặc định không lên URL. Cột đang hiện không nằm trên URL: nó thuộc chế độ xem.
- [ ] Phân trang số, cỡ trang `20`, `50`, `100`; không tải thêm; tạo, sửa mở hộp thoại hay trang riêng, không ngăn kéo; thành công báo bằng toast; lỗi thường của thao tác bằng toast đỏ, lỗi nặng bằng hộp thông báo, lỗi ở lại trong trang bằng dải `Alert` ([`../../quy-uoc/fe-api-client.md`](../../quy-uoc/fe-api-client.md) §2.2, đoạn *Kênh hiện lỗi*; hình toast ở [`../Components/Toast.md`](../Components/Toast.md)).
- [ ] Đã trả lời: **dự án hạ nguồn đổi được thứ gì ở màn này mà không sửa file Core?**
- [ ] `bash .claude/check-docs.sh` xanh.

---

## 7. Việc khuôn này KHÔNG giải

Nói ra để không ai tưởng đã xong:

- **Tầng trạng thái danh sách đã có hiện thực, nhưng khuôn này không ép được chất lượng của nó.** [`../../quy-uoc/fe-architecture.md`](../../quy-uoc/fe-architecture.md) §2.8 khai `GridQuery` và `ListStateStore` kèm các luật của mục đó — giữ truy vấn, đồng bộ URL, chống gọi dồn dập, huỷ đáp ứng cũ. Code đã về (đối chiếu 2026-09-22, chỉ bằng đọc mã, không chạy test): `src/FE/src/app/core/list/list-state.store.ts` — class `ListStateStore`, đọc truy vấn từ URL ở § `docQuery`, ghi lại URL ở § `ghiUrl`, chống gọi dồn dập bằng § `debounceTime(NGUNG_GO_MS)` và § `distinctUntilChanged(cungTruyVan)`, huỷ đáp ứng cũ bằng § `switchMap`; `GridQuery` ở `src/FE/src/app/core/list/grid-query.ts`. Khuôn này chỉ khai bố cục màn — nó không kiểm được hiện thực đó đúng với từng luật của §2.8.
- **Hai cầu nối giữa component và `ListStateStore` — đã trả lời 2026-11-10 (kiến trúc sư):** `FilterState` nhận option `source`, `commit` ([`../Components/Filter.md`](../Components/Filter.md) mục `FilterState`); `ViewSet` nối bằng `listViewTargets` và áp một chế độ xem bằng một lần `applyQuery` ([`../Components/ViewManager.md`](../Components/ViewManager.md) mục *Nối với `ListStateStore`*). Luật: [`../../quy-uoc/fe-architecture.md`](../../quy-uoc/fe-architecture.md) §2.8 luật 11, 12.
- **Mọi màn Core phải tự đọc `CORE_SCREEN_EXT` và tự nối phần mở rộng.** Việc **đọc** token nay có cổng — F25 ở [`../../RULES.md`](../../RULES.md) §7: section `F25` của `scripts/fe-gate.sh` đòi mọi `*.page.ts` dưới `platform/` có dùng `ListStateStore` phải chứa `inject(CORE_SCREEN_EXT`. Cổng **chỉ** kiểm việc đọc. Màn đã đọc token mà quên nối một điểm mở rộng thì vẫn **im lặng không mở rộng được** ở điểm đó — dự án hạ nguồn khai cột mà cột không hiện ra, không lỗi biên dịch; và một màn danh sách không dùng `ListStateStore` thì cổng không nhận ra là màn danh sách. [`../../RULES.md`](../../RULES.md) giao phần "có hiện ra trên màn hay không" cho test của từng màn. Xem [`../../quy-uoc/fe-architecture.md`](../../quy-uoc/fe-architecture.md) §2.7.

Ba khoản trên là nợ nhìn thấy được, luật nào máy chưa ép thì dòng của nó ở [`../../RULES-FE.md`](../../RULES-FE.md) mang 🕳️.

---

## 8. Ngoại lệ so với nguồn hình thức

Mỗi chỗ khuôn Core khác trang HIG mà màn danh sách theo — `lists-and-tables`, `toolbars`, `search-fields` —, đã dịch theo bảng dịch của [`../DESIGN.md`](../DESIGN.md) §1, là một hàng *# · chỗ · nguồn hình thức · Core · lý do · vì sao*; lý do là một mã của [ADR-0143](../../adr/0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 11. Chỗ khác đã có hàng `luật web LW<n>` ở bảng dịch thì không lặp ([ADR-0153](../../adr/0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md) quyết định 12).

Không có. Ba chỗ khuôn khác HIG — ô tìm đứng đầu thanh công cụ, phân trang ở đáy khung lưới, focus vào ô tìm lúc vào màn — là luật web LW13 của [`../DESIGN.md`](../DESIGN.md) §1.1, người dùng giữ 2026-11-16; hàng khác thêm ở spec màn khi chuyển màn.
