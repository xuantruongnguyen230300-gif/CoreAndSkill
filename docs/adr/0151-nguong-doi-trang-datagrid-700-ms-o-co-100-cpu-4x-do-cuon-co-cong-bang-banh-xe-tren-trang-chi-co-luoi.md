---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0151 — Đổi trang của `DataGrid` ở cỡ trang 100, CPU chậm 4 lần có ngưỡng trung vị tối đa 700 ms, thay 200 ms; cỡ trang tối đa 100 và `track` theo khoá dòng giữ; số đo cuộn có cổng lấy bằng mô phỏng bánh xe chuột trong vùng cuộn của lưới trên trang chỉ có lưới, ngưỡng cuộn giữ; gán `scrollTop` chỉ là số tham khảo

> **Trạng thái:** Đã chấp nhận (2026-11-16)

## Bối cảnh

### Chốt ngày 2026-11-16

| # | Ai chốt | Nội dung |
| --- | --- | --- |
| 1 | Người dùng, sau khi xem số đo thật | *"600 ms cho 100 mục là hợp lý"* — ngưỡng đổi trang; giữ cỡ trang tối đa 100 và `track` theo khoá dòng |
| 2 | Phiên chính — người dùng **chưa** xác nhận trực tiếp, có thể đổi lại | Cách đo cuộn có cổng: mô phỏng bánh xe chuột trên trang chỉ có lưới; gán `scrollTop` trên trang trưng bày chỉ để tham khảo; ngưỡng cuộn không đổi |
| 3 | Người dùng, sau lượt đo bánh xe | Ma trận cổng cuộn: đạt ở CPU 1× với mọi cỡ trang, ở CPU 4× chỉ cỡ 20 — mặc định; cỡ 50 và 100 ở 4× là giới hạn đã biết — đo, ghi, không chặn; ngưỡng cuộn, dấu `…`, cột ghim giữ |

### Số đo ngày 2026-11-16

Bộ đo của [ADR-0146](0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md) quyết định 11, máy dev rảnh, CPU chậm 4 lần, cỡ trang 100, dữ liệu giả: đổi trang khoảng 600–657 ms, lượt sau 456–526 ms; DOM của lưới 2.749–2.869 phần tử; bố cục chênh 0px. Cuộn bằng bánh xe, cùng điều kiện: khung trung vị 16,7 ms, nhưng p95 50 ms và khoảng 75 khung rơi. Lệnh và chỗ đọc kết quả: ô *Ép bằng gì* của dòng F82 ở [`../RULES-FE.md`](../RULES-FE.md).

### Cái gì đổi so với quyết định cũ

- **Ngưỡng 200 ms** của ADR-0146 quyết định 3 do kiến trúc sư đề xuất, mượn ngưỡng *tốt* của độ trễ tương tác mà web.dev công bố, trong khi số đo của ADR-0146 lấy trên prototype JS thuần, không Angular. Lưới Angular thật đo gấp ba lần ngưỡng; người dùng xem số và duyệt khoảng 600 ms.
- **Cách đo cuộn.** ADR-0146 quyết định 4 chốt nhịp và ngưỡng nhưng không chốt cách tạo cuộn. Bộ đo đang gán `scrollTop` bằng script trên cả trang trưng bày: script chạy thêm mỗi khung — lượt đo ghi chi phí cuộn gần gấp đôi —, và trang trưng bày cộng chi phí của mọi component khác trên trang.

## Quyết định

1. **Người dùng chốt: đổi trang ở cỡ trang 100, CPU chậm 4 lần, dữ liệu giả trả ngay có trung vị tối đa 700 ms**, thay 200 ms của ADR-0146 quyết định 3; phép đo, số lần chạy giữ như quyết định 3, 5 của ADR đó.
   - **Cỡ trang tối đa 100 giữ** — ADR-0146 quyết định 1, [ADR-0145](0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md) quyết định 3.
   - **Hàng của lưới giữ `track` theo khoá dòng**, không ngoại lệ `track $index` — `docs/quy-uoc/fe-ui-conventions.md:106`.
2. **Lựa chọn của phiên chính, người dùng chưa xác nhận trực tiếp và có thể đổi lại: số đo cuộn có cổng lấy bằng mô phỏng bánh xe chuột trong vùng cuộn của lưới, trên một trang trưng bày chỉ có lưới** — dữ liệu giả đủ cho cỡ trang đang đo, tập cột của [ADR-0149](0149-dot-nay-chi-component-dung-chung-datagrid-moi-chua-go-table-data-table-be-hang-loat-va-xuat-theo-id-tam-hoan-bo-cuc-prototype-da-duyet.md) quyết định 7. Lưới phân trang, không cuộn vô hạn: phép đo cuộn trong vùng bảng của một trang. Nhịp và ngưỡng của ADR-0146 quyết định 4 giữ nguyên: khung trung vị tối đa 17 ms, p95 tối đa 33,4 ms, khung rơi tối đa 2 % số khung trong ba giây ở 60 Hz — tức 3 khung.
   - **Gán `scrollTop` trên cả trang trưng bày** vẫn chạy, ghi vào kết quả làm **số tham khảo, không đỏ**.
3. **Người dùng chốt 2026-11-16 — ma trận cổng cuộn (F82):**

   | CPU | Cỡ trang 20 — mặc định | Cỡ trang 50, 100 |
   | --- | --- | --- |
   | 1× | Phải đạt | Phải đạt |
   | 4× | Phải đạt | **Giới hạn đã biết** — vẫn đo, ghi vào kết quả, không chặn cổng |

   Cỡ 50 vào ô giới hạn theo lượt đo sau cùng ngày: ở CPU 4×, trung vị 16,7 ms và p95 33,3 ms đạt, nhưng rơi 17 khung so với ngưỡng 3.

   - Ngưỡng cuộn của quyết định 2 giữ nguyên ở mọi ô.
   - Dấu `…` của ô một dòng và cột ghim (ADR-0145 quyết định 11, 12) giữ — không gỡ để cuộn nhanh hơn.
4. **Đây là điều chỉnh có chủ ý sau đo thật, không phải nới lỏng ngầm.** Ngưỡng đổi trang đổi vì người dùng duyệt số đo; ngưỡng cuộn không đổi — đổi cách tạo cuộn cho giống người dùng cuộn, và người dùng chấp nhận cỡ 50 và 100 ở CPU 4× là giới hạn đã biết.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Giữ 200 ms, tối ưu tới khi đạt

**Được:** ngưỡng neo vào một chuẩn ngoài.

**Mất:** khoảng cách gấp ba; đạt được thì phải cuộn ảo — ADR-0145 quyết định 3 loại — hoặc hạ cỡ trang.

**Vì sao loại:** người dùng thấy khoảng 600 ms hợp lý.

### Phương án B — Hạ cỡ trang tối đa về 50

**Được:** gần ngưỡng cũ hơn.

**Mất:** người dùng đã chốt 20, 50, 100.

**Vì sao loại:** trái lời chốt cỡ trang.

### Phương án C — `track $index` để tái dùng DOM của hàng

**Được:** đổi trang nhanh hơn, vì hàng cũ được dùng lại.

**Mất:** trạng thái gắn với phần tử — focus, ô chọn, menu hàng đang mở — dính sang bản ghi khác khi trang đổi.

**Vì sao loại:** sai khi danh sách đổi dữ liệu.

### Phương án D — Giữ gán `scrollTop` làm cổng, nới ngưỡng cuộn

**Được:** không sửa bộ đo.

**Mất:** số đỏ đo cả script và component khác, không đo lưới; nới ngưỡng để che cách đo sai là nới ngầm.

**Vì sao loại:** đo sai thứ cần đo.

## Hệ quả

### Tích cực

- Cổng đổi trang đo đúng thứ người dùng đã duyệt; cổng cuộn đo đúng đường cuộn của người dùng trên đúng component.
- Cỡ trang, `track`, ngưỡng cuộn không đổi — không thứ gì khác lỏng theo.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Ngưỡng không còn neo vào chuẩn ngoài** | 700 ms gấp 3,5 lần ngưỡng *tốt* của web.dev; ở máy chậm, người dùng thấy độ trễ khi đổi trang |
| **Dư địa không chắc** | Hai lượt đo cùng máy cho 600–657 ms rồi 456–526 ms: số đo máy dev dao động tới cỡ khoảng cách với ngưỡng; một thay đổi nhỏ ở hàng có thể làm đỏ |
| **Cuộn cỡ 50, 100 giật ở máy chậm** | Ở CPU 4×, cỡ 100 p95 50 ms và khoảng 75 khung rơi, cỡ 50 rơi 17 khung; không cổng nào chặn hai ô đó, nên nó có thể xấu thêm mà cổng vẫn xanh — chỉ số ghi trong kết quả cho thấy |
| **Cổng cuộn chỉ phủ bánh xe** | Kéo thanh cuộn, phím, cảm ứng không có cổng; số trên trang trưng bày đầy đủ chỉ để tham khảo |
| **Số đo vẫn chưa trên màn thật** | Trang trưng bày không có store, URL, interceptor (ADR-0149) |

### Dấu hiệu quyết định này bắt đầu sai

- Người dùng chê chậm khi đổi trang.
- Trung vị đổi trang vượt 700 ms sau một thay đổi nhỏ ở hàng hay ô.
- Số ghi của ô cỡ 50, 100 ở CPU 4× xấu đi qua các lượt, hay người dùng chê cuộn giật ở hai cỡ đó.
- Lượt chuyển màn đo trên màn thật ra số khác xa trang trưng bày.

### Rút lui nếu sai

1. **Siết lại ngưỡng đổi trang:** tối ưu dựng hàng, đo lại theo ADR-0146 quyết định 5, chốt ngưỡng mới bằng một ADR sửa một phần ADR này.
2. **Đổi cách đo cuộn:** phép gán `scrollTop` vẫn chạy, nên đưa nó về làm cổng chỉ là cho nó đỏ khi vượt ngưỡng; ghi lý do bằng ADR mới.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | Đã đo trên lưới Angular, máy dev rảnh — số ở *Bối cảnh*. **Chưa đo** cuộn bằng bánh xe trên trang chỉ có lưới |
| 2 | Phương án đơn giản hơn, vì sao không đủ | A — giữ 200 ms — đòi cuộn ảo hay hạ cỡ trang, cả hai trái lời chốt |
| 3 | Chi phí vận hành thêm | Một trang trưng bày chỉ có lưới, một phép đo bánh xe; phép đo cũ thành số tham khảo |
| 4 | Ai bảo trì | `test-engineer`: bộ đo, trang đo. `frontend-expert`: giữ trong ngưỡng |
| 5 | Rút lui thế nào | Mục *Rút lui nếu sai* — không chạm dữ liệu hay BE |
| 6 | Có buộc Core biết nghiệp vụ không | Không — dữ liệu giả, component trung tính |

## ADR cũ — phần nào còn hiệu lực

| ADR | Quan hệ | Hết hay thêm | Còn |
| --- | --- | --- | --- |
| [0146](0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md) | Sửa một phần, bổ sung | Hết: quyết định 3 vế *trung vị tối đa 200 ms*; quyết định 4 vế *cỡ 100 ở CPU 4× chặn cổng*, không chặn ở cỡ 50 cũng vậy — thay bằng ma trận ở quyết định 3. Thêm: cách tạo cuộn cho quyết định 4 | Mọi phần khác, gồm quyết định 1, 2, 4 (nhịp, ngưỡng), 5, 11 |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

**Lượt viết ADR này sửa:** tệp này, [`muc-luc.md`](muc-luc.md), dòng trạng thái của ADR-0146, dòng F82 ở [`../RULES-FE.md`](../RULES-FE.md).

| Có thật hôm nay | Sẽ thành | Khi nào | Ai |
| --- | --- | --- | --- |
| Bộ đo gán `scrollTop` trên trang trưng bày làm cổng — dòng F82 | Bánh xe trên trang chỉ có lưới làm cổng, theo ma trận của quyết định 3; `scrollTop` thành số tham khảo; ngưỡng đổi trang 700 ms | Lượt bộ đo kế | `test-engineer` |
| Ngưỡng 200 ms chép ở `docs/Design/Components/DataGrid.md` mục *Hiệu năng* và hàng *Cỡ trang* của bảng ngoại lệ | 700 ms; lý do loại cỡ 200 nêu lại theo số đo | Lượt spec kế | `design-expert` |

## Liên quan

- [ADR-0145](0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md), [ADR-0146](0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md), [ADR-0149](0149-dot-nay-chi-component-dung-chung-datagrid-moi-chua-go-table-data-table-be-hang-loat-va-xuat-theo-id-tam-hoan-bo-cuc-prototype-da-duyet.md).
