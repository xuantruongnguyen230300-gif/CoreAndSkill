---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0150 — `DataGrid` cho đổi cỡ cột bằng tay cầm chỉ ở ô tiêu đề, dùng được bằng bàn phím, kẹp trong khoảng tối thiểu–tối đa theo token; lớp `core.fiori` gỡ ở cuối đợt component, mỗi lô chuyển quy tắc còn cần của component mình về CSS riêng

> **Trạng thái:** Đã chấp nhận (2026-11-16)

## Bối cảnh

### Chốt ngày 2026-11-16

| # | Ai chốt | Nội dung |
| --- | --- | --- |
| 1 | Người dùng | **Cho đổi cỡ cột của `DataGrid` bằng kéo mép ô tiêu đề**, như bản xem trước người dùng đã duyệt — trái [ADR-0145](0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md) quyết định 18, vế *đổi độ rộng cột* |
| 2 | Người dùng | **Dời gỡ lớp `core.fiori` về cuối đợt component** — lượt nền W3 cho thấy gỡ ngay như [ADR-0143](0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 8 làm mất thứ chưa có chỗ khác giữ |

### Cái gì đổi so với quyết định cũ

- **Đổi cỡ cột.** ADR-0145 đặt đổi cỡ cột vào danh sách *không làm trong đợt này* mà không nêu lý do riêng; [ADR-0149](0149-dot-nay-chi-component-dung-chung-datagrid-moi-chua-go-table-data-table-be-hang-loat-va-xuat-theo-id-tam-hoan-bo-cuc-prototype-da-duyet.md) giữ quyết định 18. Người dùng duyệt bản xem trước có tính năng này.
- **Lớp `core.fiori`.** ADR-0143 quyết định 8 gỡ lớp ở W3 vì giữ qua W4 thì mỗi lượt component tranh với một tệp chung, và nhận cái giá *component chưa tới lượt mất phần chỉnh Fiori*. Mục *Sáu câu hỏi* của nó ghi **chưa đo** tác động của việc gỡ. Lượt W3 đo được: phần mất không chỉ là chỉnh Fiori mà gồm quy tắc trợ năng và bố cục mà spec mới vẫn giữ — bảng dưới.

### Hiện trạng đọc ngày 2026-11-16

| Đo gì | Kết quả |
| --- | --- |
| `DataGrid` | Có mã, chưa có đổi cỡ: `src/FE/src/app/shared/components/data-grid/data-grid.component.ts`, chuỗi `selector: 'core-data-grid'`. Spec `docs/Design/Components/DataGrid.md` đã có mục *Đổi cỡ cột* theo lời chốt cùng ngày, giá trị bề rộng và việc lưu còn ở *Cần chốt* của nó. Bảng tính năng ghi *chưa*, điều kiện *có yêu cầu thật*: `docs/wiki-core/fe/11-grid-and-metadata.md:221` |
| Ngân sách DOM của lưới | 3.000 phần tử ở cỡ trang 100 — [ADR-0146](0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md) quyết định 2 |
| Bố cục ổn định | ADR-0146 quyết định 6 đo một danh sách tương tác có tên và đếm cả mục `layout-shift` mang `hadRecentInput`; đổi cỡ cột không có trong danh sách |
| Lớp `core.fiori` | Các tệp `src/FE/src/styles/sinh-fiori-*.css`, khai ở `src/FE/src/styles/styles.scss`, chuỗi `core.fiori`. Liệt kê: `ls src/FE/src/styles/sinh-fiori-*.css` |
| Quy tắc chưa có chỗ khác giữ | Trợ năng NL-308 (viền ô dưới `forced-colors`), NL-461 (ô tự điền giữ nền, chữ) và bố cục `wide` của form-field NL-341 — cả ba ở `src/FE/src/styles/sinh-fiori-form-lop-phu.css`, chuỗi `NL-308`, `NL-461`, `NL-341`. Lý do từng mã chỉ nằm ở `scripts/chep-nxt/ngoai-le.json`, chuỗi `"ma": "NL-308"` — tệp mà bước 7 của ADR-0143 quyết định 9 xoá |
| Ca test đo lớp | `src/FE/src/app/shared/components/data-table/table.component.khung.spec.ts`, chuỗi `lớp core.fiori đặt lại nền hàng` |
| Tài liệu trích tên tệp lớp | `grep -rl 'sinh-fiori-' docs spec --include=*.md` — gỡ tệp mà không sửa các tệp này là để tài liệu tả thứ không có |

## Quyết định

### Đổi cỡ cột

1. **Người dùng chốt: `DataGrid` cho đổi cỡ cột bằng kéo mép phải ô tiêu đề.** Vế *đổi độ rộng cột* của ADR-0145 quyết định 18 hết; các vế còn lại của quyết định 18 giữ.
2. **Lựa chọn của kiến trúc sư — điều kiện, đủ cả sáu:**
   - **Tay cầm chỉ ở ô tiêu đề.** Mỗi ô tiêu đề đổi cỡ được có đúng một phần tử tay cầm; ô thân không thêm phần tử, thuộc tính hay trình nghe nào. Bề rộng đặt ở mức cột, không ở từng ô thân, nên phần tử thêm tỉ lệ với số cột, không với số dòng. Ngân sách DOM của ADR-0146 quyết định 2 giữ nguyên số, đo với tay cầm có mặt.
   - **Cột chọn và cột hành động dòng không đổi cỡ** — độ rộng cố định của ADR-0145 quyết định 15 giữ. Cột co giãn theo khung (ADR-0149 quyết định 6) vẫn lấp phần dư; spec `DataGrid` chốt nó có tay cầm hay không.
   - **Bàn phím:** tay cầm nhận focus bằng Tab; mũi tên trái, phải đổi một bước; Home về bề rộng tối thiểu, End về tối đa.
   - **ARIA:** tay cầm mang `role="separator"`, `aria-orientation="vertical"`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax`, cùng tên truy cập từ khoá dịch có tên cột.
   - **Tối thiểu, tối đa, bước phím là token** tầng component của `DataGrid`, giá trị lấy từ bậc ở bảng máy đọc của `DESIGN.md` ([ADR-0144](0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md)); `design-expert` đặt tên, chọn bậc ở spec, mã không viết số (F71). Kéo hay phím đều kẹp trong khoảng đó.
   - **Bố cục:** đổi cỡ là thao tác trực tiếp của người dùng, và các cột bên phải dời ngang trong vùng cuộn là kết quả người dùng muốn — không là dịch chuyển bố cục phải chặn. Khung lưới, toolbar, thanh phân trang giữ toạ độ và kích thước; hàng tiêu đề và mọi hàng giữ chiều cao (ô một dòng, ADR-0145 quyết định 11). Ca đo: trước và sau một lần kéo và một lần nhấn phím, khung lưới chênh 0px mọi chiều, hàng tiêu đề và hàng đầu chênh 0px về chiều cao và toạ độ dọc. Phép đếm `layout-shift` của ADR-0146 quyết định 6 không áp cho đổi cỡ; danh sách tương tác của quyết định đó giữ nguyên.
3. **Bề rộng cột là một `model()` của `DataGrid`** (checklist §6.1, F70): nơi dùng đọc và đặt được, component không tự lưu đi đâu.
4. **Người dùng chốt: không lưu bề rộng trong đợt này** — mục *Lưu bề rộng*. Vế *độ rộng cột không lưu* của ADR-0145 quyết định 5 giữ, đang hoãn cùng quyết định 5 theo ADR-0149 quyết định 4: bề rộng sống trong component tới khi rời màn.

### Thứ tự gỡ lớp `core.fiori`

5. **Người dùng chốt: lớp `core.fiori` và các tệp `sinh-fiori-*.css` gỡ ở cuối đợt component** — sau lô component cuối của W4, trước bước 7 của ADR-0143 quyết định 9. Vế *gỡ ở lượt nền (W3), cùng lượt đổi token* của ADR-0143 quyết định 8 hết.
   - **Mỗi lô component**, với từng component trong lô, xét từng quy tắc của lớp mà selector chạm component đó: hình thức mới còn cần thì chuyển vào CSS của component, kèm một hàng ở bảng *Ngoại lệ so với nguồn hình thức* của spec mang mã lý do (ADR-0143 quyết định 11) và lý do chép từ `ngoai-le.json`; chỉ phục vụ hình Fiori thì bỏ. Cả hai trường hợp, gỡ quy tắc đó khỏi tệp lớp và sửa ca test đo nó **trong cùng lượt**.
   - NL-308, NL-461, NL-341 đi cùng lô có `FormField`. `table`, `data-table` — component bị thay — xét như mọi component, trong lô có chúng.
   - **Lượt gỡ cuối:** xét theo cùng cách mọi quy tắc còn lại; rồi gỡ khai báo lớp ở `styles.scss`, xoá các tệp, sửa mọi tài liệu ở lệnh của bảng *Hiện trạng* — PASS khi lệnh đó không in gì.

### Luật sinh ra

Không dòng mới ở [`../RULES-FE.md`](../RULES-FE.md). Điều kiện của quyết định 2 là tiêu chí nghiệm thu của một component: spec `DataGrid` ghi, ca harness và ca lưới giao diện canh. Quyết định 5 là thứ tự thi công, `core-reviewer` đọc ở mỗi lô.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Giữ cấm đổi cỡ

Đây là phương án đơn giản nhất.

**Được:** không phần tử, điểm dừng Tab, ca đo nào thêm.

**Mất:** khác bản xem trước người dùng đã duyệt; cột hẹp chỉ đọc đủ qua chú giải.

**Vì sao loại:** người dùng chốt.

### Phương án B — Tay cầm ở cả ô thân

**Được:** vùng kéo dài suốt cột.

**Mất:** một phần tử mỗi ô — ở cỡ trang 100, phần tử thêm bằng số dòng nhân số cột, ăn thẳng vào ngân sách 3.000 của ADR-0146.

**Vì sao loại:** ngân sách DOM.

### Phương án C — Chỉ kéo bằng chuột

**Được:** không cần focus, phím, ARIA cho tay cầm.

**Mất:** một thao tác chỉ làm được bằng con trỏ — người dùng bàn phím và trình đọc màn hình không đổi cỡ được.

**Vì sao loại:** rào trợ năng.

### Phương án D — Gỡ `core.fiori` ở W3 như ADR-0143

**Được:** mỗi lô viết CSS không tranh với tệp chung.

**Mất:** giữa W3 và lô của `FormField`, mọi ô mất viền dưới `forced-colors` và hiện chữ đen trên nền tối khi trình duyệt tự điền; bố cục `wide` mất; lý do của NL-308, NL-461, NL-341 mất theo `ngoai-le.json` ở bước 7 nếu lô đó tới sau; ca test và tài liệu lệch cùng lúc.

**Vì sao loại:** mất trợ năng ở trạng thái trung gian, và lý do của ngoại lệ có thể mất hẳn.

### Phương án E — Giữ nguyên lớp tới lượt gỡ riêng sau W4

**Được:** một lượt gỡ, không lô nào chạm tệp lớp.

**Mất:** lớp đứng sau `core.components` nên thắng CSS mới; lượt component không thấy hình thật của mình tới cuối đợt, và lượt gỡ phải xét lại mọi component một lần nữa.

**Vì sao loại:** dồn việc xét của mọi lô vào một lượt cuối.

## Hệ quả

### Tích cực

- `DataGrid` khớp bản xem trước đã duyệt; DOM thêm theo số cột, không theo số dòng.
- Đổi cỡ dùng được bằng bàn phím, trình đọc màn hình đọc được giá trị.
- Không lúc nào trong đợt các quy tắc trợ năng NL-308, NL-461 vắng mặt; lý do của chúng sang spec trước khi `ngoai-le.json` bị xoá.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Thêm một điểm dừng Tab mỗi cột đổi cỡ được** | Đi qua hàng tiêu đề bằng Tab lâu hơn — cộng vào giá *không điều hướng phím mũi tên* của ADR-0145 |
| **Bố cục ổn định có một ngoại lệ có tên** | Phép đếm `layout-shift` không áp cho đổi cỡ; lỗi làm hàng đổi cao lúc kéo chỉ ca đo chiều cao bắt được |
| **Bề rộng mất khi rời màn** — tới ADR sau khi nối màn nghiệp vụ | Người dùng kéo lại mỗi lần vào màn |
| **Tệp lớp sống tới cuối W4 và bị sửa ở mọi lô** | Hai lô chạy song song không cùng sửa tệp lớp được — phần sửa tệp lớp phải tuần tự |
| **Giao diện lai theo kiểu khác** | Giữa W3 và lô của mình, component mang hình mới bị lớp Fiori chỉnh đè — thay cái giá *mất phần chỉnh* của ADR-0143 |

### Dấu hiệu quyết định này bắt đầu sai

- DOM lưới ở cỡ trang 100 vượt 3.000, hay đổi trang vượt 200 ms, sau khi thêm tay cầm.
- Người dùng xin giữ bề rộng sau khi tải lại — xét lại mục *Lưu bề rộng*.
- Một lô phải gỡ quy tắc của component khác khỏi tệp lớp mới xanh: selector của lớp chạm nhiều component hơn ranh giới lô.
- Cuối W4 tệp lớp còn quy tắc không component nào nhận.

### Rút lui nếu sai

1. **Bỏ đổi cỡ:** gỡ tay cầm và `model()` bề rộng khỏi `DataGrid`, sửa spec, gỡ ca đo; một ADR mới khôi phục vế của quyết định 18. Không dữ liệu nào phải xử lý khi bề rộng không lưu; đã lưu thì adapter bỏ qua khoá bề rộng trong tài liệu chế độ xem — BE không đổi.
2. **Muốn gỡ lớp sớm hơn:** một lượt chuyển NL-308, NL-461, NL-341 vào `FormField` cùng lý do, rồi chạy lượt gỡ cuối của quyết định 5 ngay.

## Lưu bề rộng — ba phương án, người dùng chốt (a) ngày 2026-11-16

1. **Lưu bề rộng cột vào chế độ xem đã lưu ([ADR-0134](0134-che-do-xem-va-tuy-bien-cot-luu-o-may-chu-mot-tai-lieu-json-mo-moi-nguoi-dung-moi-danh-sach-ghi-de-ca-tai-lieu.md)) hay không?**
   - (a) Không lưu — bề rộng sống trong component tới khi rời màn.
   - (b) Lưu cùng bố cục cột — khoá FE trong tài liệu JSON; BE và [`../contracts/list-views.md`](../contracts/list-views.md) không đổi; tài liệu không có khoá hay cột không còn thì dùng mặc định, giá trị ngoài khoảng thì kẹp. Giá: mỗi lần kéo đánh dấu chế độ xem *đã đổi*; khoá cột đổi tên làm mất bề rộng cũ.
   - (c) Lưu theo máy ở `localStorage`, như lựa chọn thu hẹp menu bên. Giá: nơi lưu thứ hai cho trạng thái danh sách, không theo người dùng sang máy khác.
   - **Người dùng chốt (a) trong đợt này.** Đợt chỉ làm component (ADR-0149), phần chế độ xem của ADR-0145 quyết định 5 đang hoãn; `model()` ở quyết định 3 khiến (b) về sau chỉ là việc của nơi dùng và adapter, không đổi component hay BE.
   - Lưu bề rộng thuộc ADR sau khi nối màn nghiệp vụ — ADR hết hoãn mà ADR-0149 quyết định 4 đòi —; muốn lưu thì ADR đó lật vế *độ rộng cột không lưu* của ADR-0145 quyết định 5.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | Đổi cỡ: người dùng duyệt bản xem trước; **chưa đo** DOM và thời gian đổi trang có tay cầm trên Angular. Lớp `core.fiori`: lượt W3 đo được ba quy tắc, một ca test và các tài liệu mất theo |
| 2 | Phương án đơn giản hơn, vì sao không đủ | A — giữ cấm — trái lời chốt; E — gỡ một lượt sau W4 — dồn việc xét vào cuối, lượt component không thấy hình thật |
| 3 | Chi phí vận hành thêm | Một phần tử, một điểm dừng Tab mỗi cột; ba token; ca harness bàn phím và ca đo bố cục khi đổi cỡ. Tệp lớp phải giữ và sửa tới cuối W4 |
| 4 | Ai bảo trì | `design-expert`: spec `DataGrid`, token, hàng ngoại lệ ở từng spec. `frontend-expert`: tay cầm, `model()`, chuyển quy tắc theo lô, lượt gỡ cuối. `test-engineer`: ca bàn phím, ca đo bố cục |
| 5 | Rút lui thế nào | Mục *Rút lui nếu sai* — không bước nào chạm BE hay dữ liệu đã lưu |
| 6 | Có buộc Core biết nghiệp vụ không | Không — tay cầm, bề rộng, token, thứ tự gỡ CSS là hạ tầng giao diện |

## ADR cũ — phần nào còn hiệu lực

| ADR | Quan hệ | Hết | Còn |
| --- | --- | --- | --- |
| [0145](0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md) | Sửa một phần | Quyết định 18 vế *đổi độ rộng cột* | Quyết định 18 các vế khác; quyết định 5 vế *độ rộng cột không lưu*; mọi phần khác theo dòng trạng thái của nó |
| [0143](0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) | Sửa một phần | Quyết định 8 vế *lớp `core.fiori` gỡ ở lượt nền (W3), cùng lượt đổi token*; hàng `sinh-fiori-*.css` cột *Khi nào* ghi W3 ở *Bảng chuyển tiếp* | Quyết định 9 nguyên vẹn; mọi phần khác |
| [0146](0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md), [0134](0134-che-do-xem-va-tuy-bien-cot-luu-o-may-chu-mot-tai-lieu-json-mo-moi-nguoi-dung-moi-danh-sach-ghi-de-ca-tai-lieu.md) | Không đổi | — | Toàn bộ |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

**Lượt viết ADR này sửa:** tệp này, [`muc-luc.md`](muc-luc.md), dòng trạng thái của ADR-0143, 0145.

| Có thật hôm nay | Sẽ thành | Khi nào | Ai |
| --- | --- | --- | --- |
| Mục *Đổi cỡ cột* ở `docs/Design/Components/DataGrid.md` chưa có giá trị tối thiểu, tối đa, bước | Đủ điều kiện của quyết định 2; ba giá trị chốt; *Cần chốt* 6 đóng theo quyết định 4 | Trước lượt mã | `design-expert` |
| `DataGrid` không tay cầm: `src/FE/src/app/shared/components/data-grid/data-grid.component.ts`, chuỗi `selector: 'core-data-grid'` | Tay cầm, `model()` bề rộng, harness | Sau spec | `frontend-expert`; ca: `test-engineer` |
| Hàng *Đổi độ rộng cột* ở `docs/wiki-core/fe/11-grid-and-metadata.md:221` | Lật khi mã về | Khi mã về | Người đối chiếu |
| Lớp `core.fiori` ở `src/FE/src/styles/styles.scss` và các tệp `src/FE/src/styles/sinh-fiori-*.css` | Quy tắc còn cần vào CSS component theo lô; gỡ lớp, tệp ở lượt cuối | W4 theo lô; lượt cuối trước bước 7 của ADR-0143 quyết định 9 | `frontend-expert`; hàng ngoại lệ: `design-expert` |

## Liên quan

- [ADR-0145](0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md), [ADR-0146](0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md), [ADR-0149](0149-dot-nay-chi-component-dung-chung-datagrid-moi-chua-go-table-data-table-be-hang-loat-va-xuat-theo-id-tam-hoan-bo-cuc-prototype-da-duyet.md) — lưới, ngân sách, phạm vi đợt.
- [ADR-0143](0143-nguon-hinh-thuc-ios-don-gian-tu-dung-tren-token-va-cdk-bo-fiori-nxt-ha-co-tep-sinh-go-cong-cu-chep-mat-do-gon-menu-thu-hep.md) quyết định 8, 9, 11 — hạ cờ sinh, bảng ngoại lệ.
- [`../wiki-core/fe/11-grid-and-metadata.md`](../wiki-core/fe/11-grid-and-metadata.md), [`../wiki-core/fe/05-component-library.md`](../wiki-core/fe/05-component-library.md) §6.1.
