---
kind: quyet-dinh
scope: du-an
verified: chua-doi-chieu
---

# ADR-0170 — Nhánh dự án `projects/trung-tam-day-them/dev` thay bộ màu Navy + Đồng bằng bộ Pastel của khách, hai chế độ, làm giá trị mặc định của bảng token Core; nền mang chữ trắng dùng `#6E4EFB`, vòng focus và đồ hoạ giữ Primary `#7770E8`; nền trang sáng `#E9EDF8` có khối tròn trang trí vẽ bằng CSS; thanh bên tối chuyển sắc, thẻ số liệu nền chuyển sắc không làm mờ, màu nhấn Pink, nút, segmented, phân trang dạng viên thuốc; component giữ API. Kính mờ ở bề mặt thẻ: ADR-0171

> **Trạng thái:** Đã chấp nhận (2026-11-23) · Sửa một phần bởi [ADR-0172](0172-nhanh-du-an-dau-trang-cap-mot-trong-khung-len-the-thanh-dau-bang-cach-doi-mot-view-core-page-header-giu-api-man-khong-sua.md) (2026-11-23) · Sửa một phần bởi [ADR-0176](0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md) (2026-11-28)
>
> **Sửa tại chỗ cùng ngày, trước khi có dòng mã nào theo nó:** người dùng trả lời bảy câu của bản đầu, cả bảy theo đề xuất; phần kính mờ tách sang [ADR-0171](0171-nhanh-du-an-backdrop-filter-chi-o-core-card-tru-the-so-lieu-nen-dac-du-phong-do-cuon-tren-gpu-theo-adr-0146-va-thu-tay-khong-dat-thi-lui-cong-f79-chi-mien-card.md); thẻ số liệu bỏ làm mờ. Bản đầu và lý do: dòng 2026-11-23 *Bảy câu của ADR-0170* ở [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md).
>
> **Đổi tên tệp cùng ngày, trước lần commit đầu:** tên cũ nói về kính mờ — phần đã tách sang ADR-0171. Người dùng chốt; mọi chỗ trỏ tên cũ đã sửa theo, nội dung không đổi.

## Bối cảnh

[ADR-0165](0165-nhanh-du-an-dat-navy-dong-nen-vua-lam-mac-dinh-bang-token-core-them-token-nhan-va-phan-loai-cho-tag-badge-avatar-the-so-lieu-khong-gop-ve-main.md) đặt bộ màu Navy + Đồng, nền mức Vừa, làm giá trị mặc định của bảng token Core trên nhánh dự án, ngày 2026-11-19. Ngày 2026-11-23 người dùng báo bộ màu đó *"không hợp ý khách hàng"*, đưa bộ Pastel của khách, hai chế độ, kèm ảnh mẫu một trang tổng quan của khách. `design-expert` dựng bản xem trước mới — ngoài git, như bản xem trước của ADR-0165; mục 14 của tệp style bản xem trước mang số đo lấy từ ảnh mẫu. Người dùng duyệt bản xem trước cùng ngày.

### Người dùng chốt ngày 2026-11-23

Bộ màu của khách:

| Vai | Sáng | Tối |
| --- | --- | --- |
| Background | `#E9EDF8` | `#111827` |
| Surface | `#F4F5FC` | `#1E293B` |
| Primary | `#7770E8` | `#A69BFF` |
| Blue | `#8BB9F5` | `#60A5FA` |
| Green | `#8BD8C3` | `#4DD4AE` |
| Orange | `#F5BE91` | `#FFAD70` |
| Pink | `#E5A9D0` | `#F09ACD` |
| Text | `#202B50` | `#E8EAF5` |

Giữ nguyên component, chỉ đổi hình theo ảnh mẫu. Ba điểm người dùng chốt riêng:

| Điểm | Người dùng chốt | Vì sao phải chốt riêng |
| --- | --- | --- |
| Nền mang chữ trắng — nút chính, mục menu đang chọn, segmented đang chọn, trang hiện tại của phân trang | `#6E4EFB`, đo từ ảnh mẫu. Vòng focus và đồ hoạ giữ `#7770E8` | Chữ trắng trên Primary `#7770E8` chỉ đạt 3,99:1, dưới AA |
| Nền trang chế độ sáng | `#E9EDF8` của bảng màu, không theo dải đo từ ảnh mẫu; các khối tròn trang trí vẫn giữ | Ảnh mẫu đậm hơn bảng màu khách đưa |
| Kính mờ cho thẻ | Có điều kiện — ghi ở [ADR-0171](0171-nhanh-du-an-backdrop-filter-chi-o-core-card-tru-the-so-lieu-nen-dac-du-phong-do-cuon-tren-gpu-theo-adr-0146-va-thu-tay-khong-dat-thi-lui-cong-f79-chi-mien-card.md) | Va ba luật hiệu năng và nguồn hình thức; vòng đời khác bộ màu |

Phần khác của bản xem trước, người dùng chấp nhận:

- thanh bên tối, nền chuyển sắc, ở cả hai chế độ;
- nền trang trí — dải chuyển và khối tròn — vẽ bằng CSS, không dùng `filter: blur`;
- thẻ số liệu nền chuyển sắc theo tông, ô icon tròn chuyển sắc — người dùng chốt thêm cùng ngày: thẻ số liệu **không làm mờ**, chỉ giữ nền chuyển sắc;
- màu nhấn đổi từ Đồng sang Pink;
- tag nền nhạt theo bộ Pastel;
- nút, segmented, phân trang dạng viên thuốc.

Người dùng cũng đã chốt: tông phân loại của môn học và vai trò lưu trên chính bản ghi (`DESIGN.md` §2). Phần thi công việc đó tạm dừng. Nó chạm hợp đồng API và schema của module — dấu hiệu ADR ở [`README.md`](README.md) §2 —, nên ADR này không ghi cách làm.

### Đọc hiện trạng ngày 2026-11-23

| Đo gì | Kết quả |
| --- | --- |
| Màu chủ đạo trên nhánh | `src/FE/src/styles/sinh-ngu-nghia.css`, chuỗi `--core-color-bg-primary: var(--core-color-navy-800);` |
| Bộ màu trong `DESIGN.md` | §2 còn nêu Navy + Đồng: `docs/Design/DESIGN.md:176` — `design-expert` đang sửa song song |

Tương phản kiến trúc sư tính theo công thức WCAG 2.2, trên giá trị hex của bảng trên:

| Cặp | Tỉ lệ |
| --- | --- |
| Chữ trắng trên `#6E4EFB` | 5,07:1 |
| Chữ trắng trên `#7770E8` | 3,99:1 |
| Chữ `#202B50` trên `#7770E8` | 3,46:1 |
| Vòng `#7770E8` trên Background `#E9EDF8` · trên Surface `#F4F5FC` | 3,40:1 · 3,67:1 |
| Chữ `#111827` trên `#A69BFF` (theme tối) | 7,39:1 |
| Chữ trắng trên các điểm dừng của dải mục menu đang chọn đo từ ảnh mẫu: `#765CFB` · `#8173F5` · `#948FF5` | 4,47:1 · 3,68:1 · 2,80:1 |

## Quyết định

1. **Người dùng chốt: mọi thứ ở ADR này chỉ sống trên nhánh `projects/trung-tam-day-them/dev`, không gộp về `main`** — nối quyết định 1 của ADR-0165. `main` giữ màu như hôm nay. Trên nhánh, luật 1 của [ADR-0016](0016-phan-phoi-core-bang-clone.md) tạm hoãn cho đúng các tệp Core kể ở hàng đầu bảng *Tiêu cực*.

2. **Người dùng chốt: bộ Pastel là giá trị mặc định của bảng token `DESIGN.md` §12 cho cả hai chế độ, thay Navy + Đồng.**
   - Tám màu của khách vào bảng nguyên thuỷ. Mọi bậc khác suy ra bằng `mix()` từ chúng — nguyên tắc ở quyết định 3 của ADR-0165 giữ.
   - Pink thay Đồng ở nhóm token nhấn. Dải sáu màu phân loại dựng từ năm màu sắc của khách; màu thứ sáu còn treo.
   - Ánh xạ vai sang token — nền trang, bề mặt, trạng thái, phân loại — theo bản xem trước đã duyệt; `design-expert` ghi ở §12.3. Bản xem trước giữ đỏ hiện có cho nguy hiểm: khách không có màu đỏ.

3. **Người dùng chốt: nền mang chữ trắng dùng `#6E4EFB`; vòng focus và đồ hoạ giữ `#7770E8`.**
   - Nền mang chữ trắng là nền của nút chính, mục menu đang chọn, segmented đang chọn, trang hiện tại của phân trang.
   - Theme tối theo bản xem trước: nền chủ đạo là Primary tối `#A69BFF`, chữ trên nó là chữ tối.
   - Mọi điểm của nền nằm dưới chữ trắng vẫn phải đạt 4,5:1 (LW3). Dải mục menu đo từ ảnh mẫu sáng dần quá ngưỡng đó từ khoảng 70 % bề rộng — bảng *Bối cảnh*. Cách giữ hình mà vẫn đạt do `design-expert` đề xuất, người dùng duyệt như mọi giá trị hình.

4. **Người dùng chốt: nền trang chế độ sáng là `#E9EDF8`, có khối tròn trang trí** vẽ bằng gradient CSS, không `filter: blur`, không ảnh. Màu của điểm dừng là token, hình học không viết `px` literal — luật F71 đang có. Theme tối dựng cùng cấu trúc trên màu tối của khách, theo bản xem trước.

5. **Người dùng chấp nhận phần còn lại của bản xem trước, và chốt giữ nguyên component.**
   - Thanh bên tối chuyển sắc ở cả hai chế độ, nền đục — không trong suốt, không làm mờ.
   - Thẻ số liệu nền chuyển sắc theo tông, ô icon tròn chuyển sắc, không làm mờ. Tag nền nhạt theo bộ Pastel. Nút, segmented, phân trang dạng viên thuốc.
   - *Giữ nguyên component*: không thêm input, không đổi hành vi. Bo góc, cỡ ô icon và số đo hình khác theo bản xem trước, giá trị ở §12. Hình mới nào không dựng được mà không đổi API thì `frontend-expert` báo, không tự thêm input.
   - Bóng tối đa hai lớp và luật chuyển động — [ADR-0146](0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md) quyết định 8, 9 — giữ.

6. **Giá trị, bộ sinh, gộp `main` — quyết định 5, 6 của ADR-0165 giữ.**
   - Mọi giá trị chỉ ở bảng `DESIGN.md` §12; CSS do bộ sinh phát; F78 canh.
   - Bộ sinh không diễn đạt được loại giá trị nào — trộn với trong suốt, dải chuyển — thì `frontend-expert` báo, không đoán.

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Giữ Navy + Đồng

**Được:** không lượt nào. **Mất:** khách không nhận. **Vì sao loại:** người dùng báo khách không hợp ý.

### Phương án B — Chỉ đổi tám màu gốc, giữ phong cách đang có

Đây là phương án đơn giản nhất: không nền trang trí, không thanh bên chuyển sắc, không thẻ số liệu chuyển sắc, không viên thuốc.

**Được:** chỉ bảng §12 và §12.6 đổi; không spec component nào đổi hình; ít chỗ xung đột khi gộp `main`.

**Mất:** hình khác ảnh mẫu khách chọn.

**Vì sao loại:** người dùng chấp nhận phong cách của bản xem trước.

### Phương án C — Đổi bộ màu qua tệp theme ngoài Core, như ADR-0164

**Được:** Core của nhánh không đổi giá trị; bộ màu đổi lần sau chỉ chạm tệp theme.

**Mất:** dựng cơ chế ở Core mà ADR-0165 đã loại; đổi đường giữa chừng.

**Vì sao loại:** người dùng giữ cách của ADR-0165 — bộ màu vào bảng token Core của nhánh. Lý do của phương án này mạnh lên nếu khách đổi bộ màu lần nữa — *Dấu hiệu*.

### Phương án D — Nền mang chữ trắng giữ Primary `#7770E8`, hoặc đổi sang chữ tối, hoặc trộn Primary với Text

**Được:** một giá trị chủ đạo cho mọi vai.

**Mất:** chữ trắng 3,99:1 và chữ `#202B50` 3,46:1 đều dưới AA. Trộn Primary với Text — phương án AA của bản xem trước — đạt, nhưng ra một màu khách chưa thấy.

**Vì sao loại:** người dùng chọn màu đo từ ảnh mẫu.

## Hệ quả

### Tích cực

- Hình gần ảnh mẫu khách chọn; component giữ API, không màn nào đổi mã vì màu.
- Nền mang chữ trắng đạt AA mà vẫn là màu khách thấy trên ảnh mẫu.
- Một nguồn giá trị, một cổng như ADR-0165.

### Tiêu cực

| Cái giá | Nghĩa là |
| --- | --- |
| **Nhánh lệch `main` thêm trong vùng Core** | Ngoài danh sách của ADR-0165: tệp style và spec của Button, Segmented, Pagination; style toàn cục của nền trang; spec của mọi component khác mà bản xem trước đổi hình. Mỗi lần gộp `main` vào nhánh là xung đột ở đó |
| **Đổi bộ màu lần hai trong bốn ngày, lần nào cũng chạm Core của nhánh** | Phương án C rẻ hơn khi bộ màu đổi thường. ADR-0165 loại nó vì không muốn dựng cơ chế ở Core; khách đổi lần nữa thì lập luận đó yếu đi |
| **Tông trạng thái và tông phân loại dùng chung sắc** | Năm màu khách gánh cả thành công, cảnh báo, thông tin lẫn phân loại: nhãn một môn học màu lục trông như nhãn thành công, chỉ chữ phân biệt. Ràng buộc *màu không là kênh thông tin duy nhất* của `DESIGN.md` §2 giữ |
| **Màu chủ đạo hai vai ở theme sáng** | Người đọc bảng token phải biết vai nào dùng `#6E4EFB`, vai nào dùng `#7770E8`; câu *đổi màu chủ đạo là đổi đúng ba token vai* của `DESIGN.md` §2 thôi đúng |
| **Số ADR chỉ có trên nhánh** | Như ADR-0165: `main` sẽ dùng lại số 0170 |
| **Core trên nhánh không mang đi được** | Thêm bộ Pastel, nền trang trí, viên thuốc vào những thứ ADR-0165 đã nêu |
| **Nguồn số đo ở ngoài git** | Số đo của mục 14 chỉ sống ở bản xem trước trên máy người dùng. Giá trị vào §12 rồi thì giữ; mất tệp trước đó là mất nguồn |

### Dấu hiệu quyết định này bắt đầu sai

- Khách đổi bộ màu lần thứ ba — xét lại phương án C.
- §12.6 không tìm được cách giữ dải mục menu đang chọn mà chữ trắng vẫn đạt — hình của ảnh mẫu không giữ được ở chỗ đó.
- Nhãn trạng thái và nhãn phân loại bị người dùng đọc nhầm trên cùng một màn.

### Rút lui nếu sai

1. **Khách đổi bộ màu lần nữa:** ADR mới sửa một phần ADR này; đổi bảng §12, chạy `node scripts/sinh-token.mjs`, rồi `bash scripts/fe-gate.sh`. Lần đổi ấy xét lại phương án C.
2. **Về màu của `main`:** bước 1 mục *Rút lui nếu sai* của ADR-0165.

Không bước nào chạm database, hợp đồng API hay dữ liệu. Chi phí bước 1: một lượt `design-expert`, một lượt `frontend-expert`.

## Sáu câu hỏi trước khi chấp nhận

| # | Câu hỏi | Trả lời |
| --- | --- | --- |
| 1 | Vấn đề thật, đã đo chưa | **Có thật:** khách không nhận Navy + Đồng — người dùng báo. **Đã đo:** tương phản ở *Bối cảnh*; số đo ảnh mẫu ở bản xem trước. **Chưa đo:** giá trị tính được trên bản build; tương phản trên các tông mới của component |
| 2 | Phương án đơn giản hơn, vì sao không đủ | B — chỉ đổi tám màu gốc — đủ về kỹ thuật, không đủ về hình người dùng chấp nhận |
| 3 | Chi phí vận hành thêm | Mỗi lần gộp `main`: giải xung đột ở bảng và các spec, chạy bộ sinh. Không phụ thuộc, không hạ tầng mới |
| 4 | Ai bảo trì | `design-expert`: bảng §12, §12.6, spec. `frontend-expert`: CSS sinh, partial, component. `test-engineer`: ca đổi theo bảng mới. Người dùng: lệnh gộp |
| 5 | Rút lui thế nào | Mục *Rút lui nếu sai* |
| 6 | Có buộc Core biết nghiệp vụ không | Không: màu, nền trang trí là trình bày, không mang tên nghiệp vụ. Nhưng Core trên nhánh mang thêm giá trị chỉ đúng cho một dự án — người dùng nhận như ở ADR-0165 |

## ADR cũ — phần nào còn hiệu lực

Mọi quan hệ dưới đây chỉ đúng trên nhánh này; trên `main` các ADR đó giữ nguyên. Kính mờ, cùng quan hệ với ADR-0146 và ADR-0153: [ADR-0171](0171-nhanh-du-an-backdrop-filter-chi-o-core-card-tru-the-so-lieu-nen-dac-du-phong-do-cuon-tren-gpu-theo-adr-0146-va-thu-tay-khong-dat-thi-lui-cong-f79-chi-mien-card.md).

| ADR | Quan hệ | Còn hiệu lực |
| --- | --- | --- |
| [0165](0165-nhanh-du-an-dat-navy-dong-nen-vua-lam-mac-dinh-bang-token-core-them-token-nhan-va-phan-loai-cho-tag-badge-avatar-the-so-lieu-khong-gop-ve-main.md) | Sửa một phần | **Hết:** quyết định 2 — giá trị navy, đồng, sáu cặp phân loại, bậc mực đặc theo navy; quyết định 3 vế mức Vừa — bảng phần trăm, màu gốc nền navy. **Còn:** quyết định 1; quyết định 3 vế nguyên tắc — nền suy bằng `mix()` từ token gốc nội bộ, không ghi literal đã trộn, token gốc không công khai; giữ hay đổi `--core-color-tint-base`, giá trị `--core-color-bg-header` theo bản xem trước mới; quyết định 4 — token nhấn, dải phân loại, component dùng chúng, hai ràng buộc —, giá trị đổi; quyết định 5, 6 |
| [0016](0016-phan-phoi-core-bang-clone.md) | Tạm hoãn một phần | **Hoãn:** luật 1 cho các tệp Core kể ở hàng đầu bảng *Tiêu cực*. **Còn:** mọi phần khác; phần hoãn của ADR-0165, ADR-0167, ADR-0168 giữ nguyên |
| [0153](0153-nguon-hinh-thuc-la-apple-hig-components-dich-sang-web-muc-macos-la-chuan-luat-web-giu-tren-hig-khong-vat-lieu-kinh-khong-tai-san-apple.md) | Không đổi ở đây | Quyết định 9: bản xem trước 2026-11-23 là đầu vào một lần cho giá trị, như bản xem trước của ADR-0165. Phần tạm hoãn cho kính: ADR-0171 |
| [0144](0144-gia-tri-token-chi-o-bang-may-doc-cua-design-md-bo-sinh-css-co-cong-khop-bang-icon-lucide-ten-on-dinh-phong-inter-khong-them-thu-vien-ui.md) · [0125](0125-ca-thu-muc-styles-fe-vao-core-paths-bang-mau-du-an-cho-co-che-rieng.md) | Không đổi thêm | Phần hoãn của ADR-0165 phủ việc đổi giá trị và style toàn cục ở đây |

## Câu hỏi còn treo — ADR này không quyết

- **Màu phân loại thứ sáu.** Khách có năm màu sắc; bản xem trước tạm trộn Blue với Green.

## Bảng chuyển tiếp — có thật hôm nay → sẽ thành

Neo đọc 2026-11-23, trong lúc `design-expert` sửa `DESIGN.md` song song. **Lượt viết ADR này sửa:** tệp này, [`muc-luc.md`](muc-luc.md), dòng trạng thái của ADR-0165, 0016, một dòng ở [`nhat-ky-quyet-dinh.md`](nhat-ky-quyet-dinh.md).

| Có thật hôm nay | Sẽ thành | Khi nào | Ai |
| --- | --- | --- | --- |
| `DESIGN.md` §2 nêu Navy + Đồng: `docs/Design/DESIGN.md:176`; lịch sử §11: `docs/Design/DESIGN.md:413` | Bộ Pastel hai chế độ ở §2, §12; `#6E4EFB` cho nền mang chữ trắng; nền trang trí; §12.6 tính lại | Lượt đang chạy | `design-expert` (Opus) |
| `src/FE/src/styles/sinh-ngu-nghia.css`, chuỗi `--core-color-bg-primary: var(--core-color-navy-800);` | CSS sinh từ bảng mới; partial và component theo spec | Sau lượt `design-expert` | `frontend-expert` |
| Ca test khẳng định giá trị theo bảng cũ — như ADR-0165 *Bối cảnh* | Đo theo bảng mới, không literal | Sau lượt `frontend-expert` | `test-engineer` |

## Liên quan

- [ADR-0171](0171-nhanh-du-an-backdrop-filter-chi-o-core-card-tru-the-so-lieu-nen-dac-du-phong-do-cuon-tren-gpu-theo-adr-0146-va-thu-tay-khong-dat-thi-lui-cong-f79-chi-mien-card.md) — kính mờ ở bề mặt thẻ, cùng đợt.
- [ADR-0165](0165-nhanh-du-an-dat-navy-dong-nen-vua-lam-mac-dinh-bang-token-core-them-token-nhan-va-phan-loai-cho-tag-badge-avatar-the-so-lieu-khong-gop-ve-main.md) — cách đặt bộ màu thẳng vào bảng token Core của nhánh.
- [ADR-0164](0164-bo-mau-du-an-qua-tep-theme-ngoai-core-core-them-lop-nen-nga-sac-tuy-chon-mot-token-cong-khai-nhan-va-phan-loai-la-token-du-an.md) — đường tệp theme ngoài Core, giữ làm lối rút lui.
- [`../Design/DESIGN.md`](../Design/DESIGN.md) §2, §5.1, §8, §12.
