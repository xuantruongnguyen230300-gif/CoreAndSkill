---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0148 — Có dòng được chọn thì Xuất ghi đúng các dòng đã chọn, gửi danh sách id; không chọn dòng nào, hay chọn *tất cả N kết quả*, thì xuất theo bộ lọc như hôm nay; khuôn xuất nhận `ids` lặp khoá, tối đa 100, loại trừ tham số lọc; id lạ làm hỏng cả request bằng một mã không phân biệt *không có* với *ngoài đơn vị*

> **Trạng thái:** Đã chấp nhận (2026-11-13) · Tạm hoãn bởi [ADR-0149](0149-dot-nay-chi-component-dung-chung-datagrid-moi-chua-go-table-data-table-be-hang-loat-va-xuat-theo-id-tam-hoan-bo-cuc-prototype-da-duyet.md) (2026-11-13) · Sửa một phần bởi [ADR-0154](0154-ngung-hoat-dong-la-khoa-do-quan-tri-xoa-nguoi-dung-la-xoa-mem-giu-ten-dang-nhap-mo-hang-loat-man-nguoi-dung.md) (2026-11-17) · Hết hoãn bởi ADR-0154 (2026-11-17)

## Bối cảnh

[ADR-0135](0135-endpoint-xuat-nhan-columns-theo-thu-tu-trong-allowlist-cot-xuat-vang-thi-du-cot-nhat-ky-ghi-cot-da-xuat.md) quyết định 6 để *xuất hàng đã chọn* ngoài đợt, vì vượt phạm vi BE lúc đó. [ADR-0145](0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md) quyết định 8 và [ADR-0147](0147-hanh-dong-hang-loat-mot-request-ket-qua-tung-muc-khoa-mo-khoa-nguoi-dung-xoa-vai-tro-nhap-dung-khuon-co-san.md) quyết định 8 giữ điều đó: Xuất luôn theo bộ lọc, kể cả khi đang chọn một phần. Kiến trúc sư nêu cái giá — người dùng chọn 3 dòng, bấm Xuất, nhận cả kết quả lọc — và hỏi người dùng.

**Người dùng trả lời ngày 2026-11-13:** khi có dòng được chọn, Xuất ghi **đúng các dòng đã chọn** — đúng nhãn *Xuất N* của prototype đã duyệt —, không theo bộ lọc. Không chọn dòng nào thì xuất theo bộ lọc như hôm nay. Dải *Chọn tất cả N kết quả* vẫn nghĩa là xuất theo bộ lọc.

Hiện trạng đọc ngày 2026-11-13: endpoint xuất duy nhất là của người dùng — [`../contracts/users.md`](../contracts/users.md) §12, `GET`, quyền `core.user.export`, theo khuôn của [`../contracts/exports.md`](../contracts/exports.md) §1; vai trò và đơn vị không có endpoint xuất. Người dùng không bị xoá ([`../contracts/users.md`](../contracts/users.md) §10), nên một id đã chọn không biến mất giữa lúc chọn và lúc xuất.

## Quyết định

1. **Người dùng chốt: có lựa chọn theo khoá dòng thì Xuất gửi danh sách id và tệp chứa đúng các dòng đó; không có lựa chọn, hay đang ở chế độ *mọi kết quả khớp bộ lọc*, thì không gửi id và xuất theo bộ lọc.** Nhãn nút theo đúng điều nó làm: *Xuất N* khi có lựa chọn, *Xuất* theo bộ lọc khi không.
2. **Khuôn xuất nhận thêm `ids`** — mỗi id một lần lặp khoá trên query string, như `columns` ([ADR-0135](0135-endpoint-xuat-nhan-columns-theo-thu-tu-trong-allowlist-cot-xuat-vang-thi-du-cot-nhat-ky-ghi-cot-da-xuat.md) quyết định 1). Lựa chọn của kiến trúc sư về chi tiết:
   - **Trần 100 id** — bằng trần của hành động hàng loạt (ADR-0147 quyết định 1) và cỡ trang tối đa ([ADR-0146](0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md)). Vượt: 400 `CORE.VALIDATION.MAX_ITEMS`, `MaxItems`. Id trùng, id sai dạng: 400 `CORE.VALIDATION.FAILED`, `fieldErrors["Ids"]`. Lựa chọn trên 100 thì nút *Xuất N* vô hiệu kèm lý do, như hành động hàng loạt.
   - **`ids` loại trừ tham số lọc và `searchText`:** gửi cả hai là 400 — không vá âm thầm ([`../contracts/README.md`](../contracts/README.md) §8 quy tắc 1). `sortBy`, `sortDescending`, `columns`, `format` vẫn áp: thứ tự dòng theo sắp xếp đang xem, cột và thứ tự cột theo allowlist của ADR-0135.
   - **Id không có, hay thuộc đơn vị khác:** cả request hỏng, **một mã** cho cả hai trường hợp, kèm số id không thấy, không kèm id nào — không để người gọi dò sự tồn tại của bản ghi ở đơn vị khác. Mã và status do kiến trúc sư chốt khi viết thẻ. Quyền vẫn là quyền xuất của tài nguyên; không có phân quyền theo dòng.
   - **Nhật ký xuất** ghi cột đã xuất như ADR-0135 quyết định 4, và ghi danh sách id đã xuất ở chỗ của bộ lọc — trả lời được *dữ liệu của ai* đã rời hệ thống.
   - Trần số dòng `CORE.EXPORT.TOO_MANY_ROWS` không chạm tới: tối đa 100 dòng.
3. **Phạm vi:** chỉ endpoint xuất đang có — người dùng. Endpoint xuất cho vai trò, đơn vị, xuất nền, tệp để nhập lại vẫn ngoài đợt (ADR-0135 quyết định 6, phần còn lại).
4. **Việc của BE — chưa làm ở lượt này:**
   - Kiến trúc sư sửa thẻ khuôn [`../contracts/exports.md`](../contracts/exports.md) §1 — tham số `ids`, trần, loại trừ với tham số lọc, mã lỗi id lạ — và thẻ [`../contracts/users.md`](../contracts/users.md) §12, trước mã.
   - `backend-expert`: validator, truy vấn theo id trong đơn vị hiện hành, dòng nhật ký, test tích hợp — 100 id, 101 id, id trùng, id của đơn vị khác, `ids` cùng tham số lọc, thứ tự cột giữ —; kết thúc lượt bằng `CẦN CORE-REVIEW: BE`.
   - **Đo một lần ở W3:** 100 id lặp khoá cộng `columns` dài khoảng 4–5 KB trên dòng request; gọi thật qua Caddy và Kestrel của repo. Hỏng thì theo *Rút lui nếu sai* 1.
   - Không đổi schema, không script database.
5. **FE:** toolbar phát phạm vi chọn như ADR-0145 quyết định 10; màn chuyển phạm vi *danh sách khoá* thành `ids`, phạm vi *mọi kết quả* thành tham số lọc. Sau khi xuất, lựa chọn giữ nguyên.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Giữ xuất theo bộ lọc khi đang chọn một phần

Đây là phương án đơn giản nhất, không đổi BE.

**Được:** không tham số mới, không mã lỗi mới.

**Mất:** nhãn *Xuất N* nói một điều, tệp chứa điều khác.

**Vì sao loại:** người dùng chốt.

### Phương án B — Lọc ở FE: xuất theo bộ lọc rồi cắt tệp

**Mất:** FE không dựng tệp ([`../wiki-core/fe/11-grid-and-metadata.md`](../wiki-core/fe/11-grid-and-metadata.md) §8.2); dòng đã chọn ở trang khác có thể không nằm trong kết quả lọc hiện tại.

**Vì sao loại:** sai khi lựa chọn qua nhiều trang.

### Phương án C — `POST` có thân JSON mang `ids`

**Được:** không giới hạn độ dài dòng request.

**Mất:** khuôn xuất thành hai động từ cho một tài nguyên; `GET` hiện có, nhánh trả tệp ([ADR-0064](0064-nhanh-tra-tep-di-qua-apicontrollerbase.md)) và test của nó phải nhân đôi.

**Vì sao loại:** 100 id vừa một dòng request thường gặp; giữ làm đường rút lui.

### Phương án D — Id lạ thì bỏ qua, xuất phần còn lại

**Được:** không lỗi nào chặn người dùng.

**Mất:** tệp ít dòng hơn *Xuất N* mà không ai biết; người dùng không bị xoá, nên id lạ là lỗi của FE hay một lần dò.

**Vì sao loại:** im lặng che lỗi.

## Hệ quả

### Tích cực

- Nút Xuất làm đúng điều nhãn của nó nói.
- Nhật ký xuất trả lời được dữ liệu của ai đã rời hệ thống, không chỉ bộ lọc nào.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Hai nghĩa cho một nút** | Có chọn và không chọn cho hai tệp khác nhau; chỉ nhãn phân biệt |
| **Dòng request dài** | Khoảng 4–5 KB ở 100 id — **chưa đo** qua Caddy, Kestrel |
| **Thêm một mã lỗi và một nhánh nhật ký** | Thẻ khuôn, thẻ người dùng, test tích hợp lớn thêm |
| **Trần 100** | Lựa chọn qua nhiều trang quá 100 dòng phải xuất theo bộ lọc hay chia lần |

### Dấu hiệu quyết định này bắt đầu sai

- Lần đo ở W3 cho thấy dòng request bị cắt hay bị từ chối.
- Người dùng xin xuất lựa chọn trên 100 dòng.

### Rút lui nếu sai

1. **Dòng request quá dài:** thêm `POST` cùng route nhận thân `{ ids, columns, format }` — phương án C —, giữ `GET` cho xuất theo bộ lọc.
2. **Bỏ xuất theo id:** gỡ `ids` khỏi thẻ và validator; FE gửi bộ lọc như trước — dữ liệu không đổi.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | Nhãn *Xuất N* và tệp lệch nhau; người dùng chốt. **Chưa đo:** độ dài dòng request |
| 2 | Phương án đơn giản hơn, vì sao không đủ | A — giữ theo bộ lọc — người dùng bác |
| 3 | Chi phí vận hành thêm | Một tham số, một mã lỗi, một nhánh nhật ký, test |
| 4 | Ai bảo trì | Kiến trúc sư: hai thẻ. `backend-expert`: endpoint. `frontend-expert`: chuyển phạm vi chọn thành tham số |
| 5 | Rút lui thế nào | *Rút lui nếu sai* — thêm `POST` hay gỡ tham số, không đụng dữ liệu |
| 6 | Có buộc Core biết nghiệp vụ không | Không — `ids` là tham số của khuôn, không biết tài nguyên nào |

## ADR cũ — phần nào còn hiệu lực

| ADR | Quan hệ | Hết | Còn |
| --- | --- | --- | --- |
| [0135](0135-endpoint-xuat-nhan-columns-theo-thu-tu-trong-allowlist-cot-xuat-vang-thi-du-cot-nhat-ky-ghi-cot-da-xuat.md) | Sửa một phần | Quyết định 6 vế *không xuất hàng đã chọn* | Quyết định 1–5; quyết định 6 các vế còn lại |
| [0145](0145-mot-datagrid-phan-trang-so-phia-may-chu-toolbar-cau-hinh-khai-bao-chon-theo-id-qua-trang-thay-table-data-table-va-tai-them.md) | Sửa một phần | Quyết định 8 vế *xuất khi chỉ chọn một phần vẫn theo bộ lọc*; quyết định 18 mục *xuất hàng đã chọn* | Quyết định 8 vế *chọn tất cả N kết quả chỉ cho Xuất, theo bộ lọc*; mọi phần khác |
| [0147](0147-hanh-dong-hang-loat-mot-request-ket-qua-tung-muc-khoa-mo-khoa-nguoi-dung-xoa-vai-tro-nhap-dung-khuon-co-san.md) | Sửa một phần | Quyết định 8 vế *không thêm `ids`* | Mọi phần khác |

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

**Lượt viết ADR này sửa:** tệp này, [`muc-luc.md`](muc-luc.md), dòng trạng thái của ADR-0135, 0145, 0147.

| Có thật hôm nay | Sẽ thành | Khi nào | Ai |
| --- | --- | --- | --- |
| Khuôn xuất nhận `columns`, không nhận `ids` — `src/BE/Core/CoreAndSkill.Core.Application/Users/ExportUsersCommand.cs`, chuỗi `IReadOnlyList<string>? Columns = null` | Nhận `ids` theo quyết định 2 | W3 | Kiến trúc sư (thẻ), `backend-expert` (mã) |
| Toolbar chưa có — ADR-0145 | Nhãn *Xuất N*, gửi `ids` khi có lựa chọn | W4 lô 5 | `frontend-expert` |
