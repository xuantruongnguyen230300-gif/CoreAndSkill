---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Kế hoạch thu mua — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `KHTM-`. Module `nong-nghiep` (Manager Green, nhánh `projects/manager-green/dev`), Pha 4 (thu mua và thu hoạch). Luật kho dùng chung: [`../_chung-kho/business-rules.md`](../_chung-kho/business-rules.md). Nhãn `⏳ P?-Qnn` là **giả định đã chọn** theo quyết định người dùng 28/11/2026 (mọi câu còn mở lấy đề xuất mặc định đơn giản nhất): không chặn thi công, xem lại khi thử tay; câu hỏi gốc và phương án khác ở [`../_chung-kho/gia-dinh-pha-3-5.md`](../_chung-kho/gia-dinh-pha-3-5.md). Nhãn `✅ P?-Qnn` là câu **người dùng đã trả lời** (`P4-Q01`: vế giá 02/12/2026, đóng cả câu 04/12/2026; `P4-Q20`: 04/12/2026). Nhãn `⏳ P4-Q22` là **giả định theo khuyến nghị của phiên chính theo uỷ quyền người dùng, 2026-12-07 — người dùng CHƯA xác nhận** (người dùng đã uỷ "mọi vấn đề theo khuyến nghị của phiên chính" ngày 2026-12-06; danh sách điểm đã ghi ở [`../README.md`](../README.md) §7.6). Nhãn **(đọc từ giao diện)** là điều quan sát trực tiếp ở hệ thống nguồn ngày 27/11/2026.

| | |
| --- | --- |
| **Nguồn thấy** | Danh sách (cùng một màn xuất hiện ở **hai** menu của nguồn: `Quản lý kế hoạch` và `Thu mua thu hoạch`; **spec chỉ có một mục menu**, thuộc nhóm "Thu mua, thu hoạch" — giả định đơn giản nhất): Tên kế hoạch, Nhóm sản xuất, Mùa vụ, Sản phẩm nông nghiệp, Ngày bắt đầu, Ngày kết thúc, Trạng thái (`Khởi tạo` / `Đang tiến hành` / `Hoàn thành`); lọc Thời gian, Nhóm sản xuất, Mùa vụ, Trạng thái. Hộp `Thêm kế hoạch thu mua`: Nhóm sản xuất*, Mùa vụ*, **Tên kế hoạch thu mua*** (ô xám "Hệ thống tự cập nhật"), **Căn cứ kỳ dự báo** (xám, tự cập nhật), Ngày bắt đầu*, Ngày kết thúc*, Thời gian trễ thu mua (ngày), **Sản phẩm nông nghiệp*** (xám, tự cập nhật), Ghi chú; bảng đợt: Tên đợt thu mua, Ngày bắt đầu, Ngày kết thúc, Sản lượng dự báo, Kế hoạch thu mua, Đơn giá kế hoạch (vnđ/kg), Người phụ trách*; nút `Thêm đợt thu mua`, `Hủy`, `Lưu`, `Chốt kế hoạch` |
| **Không thấy** | Dòng dữ liệu thật; nút chuyển trạng thái; cách tính "Sản lượng dự báo" của đợt |
| **Trạng thái** | Đã chốt hướng 28/11/2026, chưa thi công; mục `⏳` là giả định |

## 1. Bối cảnh và phạm vi

Nhóm sản xuất lên kế hoạch mua sản phẩm của mùa vụ: chia thành các **đợt thu mua**, mỗi đợt có sản lượng kế hoạch, đơn giá kế hoạch và người phụ trách.

**Có:** lập, sửa, xoá kế hoạch; thêm đợt; **Chốt kế hoạch**; tìm, lọc.

**KHÔNG:** mùa vụ, kỳ dự báo (Pha 2) · phiếu thu mua (`../phieu-thu-mua/`) · thu hoạch (`../thu-hoach/`) · kế hoạch sản xuất, kế hoạch chi phí (Pha 2).

## 2. Từ vựng

| Thuật ngữ | Nghĩa |
| --- | --- |
| Kế hoạch thu mua | Kế hoạch mua một sản phẩm của một mùa vụ của một nhóm sản xuất |
| Đợt thu mua | Một khoảng thời gian trong kế hoạch có sản lượng, giá, người phụ trách |
| Căn cứ kỳ dự báo | Kỳ dự báo sản lượng (Pha 2) làm căn cứ — tự cập nhật |
| Đơn giá kế hoạch | Giá dự kiến mua, vnđ/kg ⏳ P4-Q03 |
| Thời gian trễ thu mua | Số ngày — **nghĩa chưa rõ** ⏳ P4-Q05 |
| Chốt kế hoạch | Bước xác nhận kế hoạch; sau chốt kế hoạch và đợt (kể cả đơn giá) không sửa, trừ ghi chú; cần mọi đợt đã có đơn giá ✅ P4-Q01 |
| Đợt chưa có đơn giá | Đợt có ô đơn giá kế hoạch **để trống hoặc bằng `0`** ✅ P4-Q20; ô gõ `0,00` hoặc `0.0` được đọc là giá trị `0` nên cũng là chưa có đơn giá ⏳ P4-Q22 |

## 3. User Story

### KHTM-US-01 — Lập kế hoạch thu mua

> Là cán bộ thu mua, tôi muốn lập kế hoạch cho một mùa vụ, chia đợt với sản lượng, giá dự kiến và người phụ trách, để chuẩn bị thu mua đúng thời điểm thu hoạch.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| KHTM-AC-01.1 | Hộp Thêm | Chọn Nhóm sản xuất N1 | Ô Mùa vụ chỉ hiện mùa vụ của N1 |
| KHTM-AC-01.2 ⏳ P4-Q04 | Chọn Mùa vụ M1 | Nhìn các ô xám | Tên kế hoạch, Căn cứ kỳ dự báo, Sản phẩm nông nghiệp **tự điền**; không gõ được (quy tắc đặt tên ⏳ P4-Q04) |
| KHTM-AC-01.3 ✅ P4-Q01 | Điền đủ ô bắt buộc, chưa có đợt | Bấm `Lưu` | Lưu được ở `Khởi tạo` (nguồn hiện "Chưa có đợt thu mua"); **không** cho Chốt (KHTM-AC-02.2) |
| KHTM-AC-01.4 | Ngày kết thúc trước ngày bắt đầu | Lưu | Từ chối KHTM-TB-01 |
| KHTM-AC-01.5 ⏳ P4-Q02 | Kế hoạch 01/03–30/04; đợt 1 từ 25/02 | Lưu | Từ chối KHTM-TB-02 (đợt phải nằm trong khoảng kế hoạch) |
| KHTM-AC-01.6 ⏳ P4-Q02 | Hai đợt chồng ngày nhau | Lưu | Được (đề xuất không chặn chồng) |
| KHTM-AC-01.7 | Đợt thiếu `Người phụ trách` | Lưu | Từ chối, báo đúng dòng, đúng ô |
| KHTM-AC-01.8 ⏳ P4-Q03, P4-Q22 | Đơn giá kế hoạch âm, chữ, hoặc có phần thập phân (ví dụ `8500,5`; theo chữ của khuyến nghị 2026-12-07 kể cả `0,00`, `0.0`) | Lưu | Từ chối CH-TB-07 kiểu: ô chỉ nhận **số nguyên đồng ≥ 0** (dạng có phần thập phân bị báo sai dạng, đúng ô) |
| KHTM-AC-01.9 | Đã nhập dở | Bấm `Hủy` | Hỏi bỏ thay đổi (CH-TB-08) |
| KHTM-AC-01.10 ⏳ P4-Q04 | Mùa vụ M1 đã có kế hoạch thu mua của cùng nhóm | Thêm kế hoạch thứ hai cho M1 | **Giả định** (đề xuất cho phép nhiều kế hoạch/mùa vụ) |
| KHTM-AC-01.11 | Tài khoản không có `create` | Mở danh sách | Không có nút Thêm mới |
| KHTM-AC-01.12 ⏳ P4-Q03, ✅ P4-Q20 | Đã thêm hai đợt: một đợt chưa điền đơn giá, một đợt đơn giá `0` | Nhìn dưới tiêu đề khối đợt, rồi bấm `Lưu` | Hiện nhắc "2 đợt chưa có đơn giá" (**đếm số đợt thiếu giá — trống hoặc `0`, KHTM-BR-07 — không có hạn ngày**); nhắc **không chặn Lưu** — kế hoạch lưu được ở `Khởi tạo` với đợt chưa có giá — nhưng **không chốt được** khi còn đợt chưa có đơn giá (KHTM-AC-02.8, KHTM-BR-07); nông hộ sẽ thấy giá ngay khi điền |
| KHTM-AC-01.13 ⏳ P4-Q03 | Điền đơn giá kế hoạch cho đợt | Lưu | Đơn giá hiển thị cho nông hộ của nhóm; không có hạn cập nhật |
| KHTM-AC-01.16 ⏳ P4-Q02, P4-Q05 | Đợt | Nhập `Sản lượng dự báo` và `Kế hoạch thu mua` | Số ≥ 0, nhập tay, không bắt buộc; `Thời gian trễ thu mua (ngày)` là số nguyên ≥ 0, chỉ thông tin, **không chặn** gì |
| KHTM-AC-01.14 (KHO-BR-15) | Kế hoạch K1 của nhóm N1, kế hoạch K2 của nhóm N2; tài khoản Nông hộ H1 thuộc N1, vai trò có `read` | H1 mở danh sách | Thấy K1 (cấp nhóm của nhóm mình), kể cả đợt và đơn giá; **không** thấy K2; không có Thêm, Sửa, Chốt |
| KHTM-AC-01.15 | H1 | Gõ địa chỉ chi tiết K2 | Như bản ghi không tồn tại |
| KHTM-AC-01.17 ⏳ P4-Q22 | Đã thêm hai đợt: ô đơn giá của đợt 1 gõ `0,00`, của đợt 2 gõ `0.0` | Nhìn dưới tiêu đề khối đợt | Hiện nhắc "2 đợt chưa có đơn giá": hai ô được đọc là giá trị `0` = chưa có đơn giá (KHTM-BR-07, KHTM-BR-09) |
| KHTM-AC-01.18 ⏳ P4-Q22 | Đợt có ô đơn giá | Gõ 9.007.199.254.740.992 rồi `Lưu`; sau đó gõ 9.007.199.254.740.991 rồi `Lưu` | Số đầu **từ chối** KHTM-TB-07, đúng ô, không lưu; số sau **lưu được** (trần ô là 9.007.199.254.740.991 đồng — KHTM-BR-09) |

### KHTM-US-02 — Chốt kế hoạch

> Là cán bộ thu mua, tôi muốn chốt kế hoạch khi đã đủ thông tin — kể cả đơn giá của từng đợt — để từ lúc đó thu mua theo đúng kế hoạch. ✅ P4-Q01

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| KHTM-AC-02.1 ✅ P4-Q01 | Kế hoạch `Khởi tạo` có ít nhất một đợt và **mọi đợt đã có đơn giá** | Bấm `Chốt kế hoạch` | Trạng thái `Đang tiến hành`; kế hoạch và đợt **không sửa** được, **kể cả đơn giá**; **ghi chú vẫn sửa được** (người dùng đóng cả câu P4-Q01, 04/12/2026) |
| KHTM-AC-02.2 ✅ P4-Q01 | Kế hoạch không có đợt | Chốt | Từ chối KHTM-TB-03 |
| KHTM-AC-02.3 ✅ P4-Q01 | Đã chốt | Phiếu thu mua `theo kế hoạch` | Chọn được kế hoạch và đợt này; kế hoạch `Khởi tạo` thì **không** chọn được |
| KHTM-AC-02.4 ✅ P4-Q01 | Kế hoạch `Đang tiến hành` | Bấm Hoàn thành (người có `confirm` bấm; **không** tự chuyển theo ngày) | `Hoàn thành`; không nhận phiếu thu mua mới |
| KHTM-AC-02.5 ✅ P4-Q01 | Kế hoạch `Khởi tạo` | Xoá | Được (CH-TB-05 xác nhận) |
| KHTM-AC-02.6 ✅ P4-Q01 | Kế hoạch đã chốt và đã có phiếu thu mua | Xoá | Từ chối CH-TB-06 |
| KHTM-AC-02.7 (khuyến nghị uỷ quyền 2026-12-07; khớp thẻ [`procurement-plans.md`](../../../docs/contracts/du-an/procurement-plans.md) §7) | Kế hoạch `Khởi tạo`; hai người cùng mở, người trước đã chốt xong | Người sau bấm `Chốt kế hoạch` | Kế hoạch chỉ chốt **một lần**, giữ `Đang tiến hành`; người sau không chốt được. Tuỳ thời điểm người sau bấm, họ nhận **một trong hai** kết quả, **cả hai đều đúng**: **409** (xung đột phiên bản) hoặc **422 `INVALID_STATUS`** (kế hoạch không còn `Khởi tạo`). Ý người dùng cần hiểu: KHTM-TB-04 (người khác đã chốt); câu chữ cụ thể của từng dạng do spec màn quyết |
| KHTM-AC-02.8 ✅ P4-Q01 | Kế hoạch `Khởi tạo` có 3 đợt, trong đó đợt "Đợt 2" và "Đợt 3" **chưa có đơn giá** | Bấm `Chốt kế hoạch` | Từ chối KHTM-TB-06 nêu số đợt thiếu giá (2) và tên các đợt đó (tối đa 5 tên đầu, theo thứ tự nhập); kế hoạch **giữ** `Khởi tạo`, sửa được |
| KHTM-AC-02.9 ✅ P4-Q20 | Như KHTM-AC-02.8, sau đó điền đơn giá "Đợt 2" = 9.000 và "Đợt 3" = `0`, `Lưu` | Bấm `Chốt kế hoạch` | Từ chối KHTM-TB-06 nêu 1 đợt chưa có đơn giá, tên "Đợt 3"; kế hoạch **giữ** `Khởi tạo`, sửa được (`0` là **chưa có** đơn giá — người dùng 04/12/2026) |
| KHTM-AC-02.10 ✅ P4-Q20 | Như KHTM-AC-02.9, sau đó sửa "Đợt 3" = 8.500, `Lưu` | Bấm `Chốt kế hoạch` | Chốt được, `Đang tiến hành` |

### KHTM-US-03 — Tìm kế hoạch

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| KHTM-AC-03.1 | Lọc Nhóm SX = N1, Trạng thái `Đang tiến hành` | Tìm | Chỉ kế hoạch của N1 đang tiến hành |
| KHTM-AC-03.2 | Gõ một phần tên mùa vụ | Tìm | Kế hoạch có mùa vụ khớp |
| KHTM-AC-03.3 | Không khớp | Tìm | CH-TB-10 |

## 4. Business Rule

| # | Luật | Vi phạm | Căn cứ |
| --- | --- | --- | --- |
| KHTM-BR-01 | Kế hoạch bắt buộc: nhóm sản xuất, mùa vụ, ngày bắt đầu, ngày kết thúc; mỗi đợt bắt buộc người phụ trách | CH-TB-04 | Nguồn (`*`) |
| KHTM-BR-02 ⏳ P4-Q04 | Tên kế hoạch, căn cứ kỳ dự báo, sản phẩm **do hệ thống điền** từ mùa vụ | — | Nguồn (ô xám); cách điền là giả định |
| KHTM-BR-03 ⏳ P4-Q02 | Đợt nằm trong thời gian kế hoạch; đợt được chồng nhau; **không** ràng buộc tổng sản lượng đợt với dự báo | KHTM-TB-02 | Giả định |
| KHTM-BR-04 ⏳ P4-Q03 | Đơn giá kế hoạch là **giá công bố cho nông hộ** (nông hộ thấy ngay khi điền); không buộc giá phiếu thu mua | — | Công bố: đọc từ giao diện; không buộc giá phiếu: giả định |
| KHTM-BR-08 ⏳ P4-Q03 | Kế hoạch và đợt thu mua là bản ghi **cấp nhóm sản xuất**: nông hộ của nhóm đọc được (nếu vai trò có `read`), nhóm khác không | KHO-BR-15 | ADR-0179 (mặc định cấp nhóm); đơn giá hộ thấy được: đọc từ giao diện |
| KHTM-BR-07 ✅ P4-Q01, P4-Q20 | Đợt thu mua **được lưu khi chưa có đơn giá**; hệ thống chỉ nhắc cập nhật. **Không chốt được kế hoạch khi còn đợt chưa có đơn giá** (vì sau chốt không sửa được giá). Đơn giá **để trống hoặc bằng `0` đều là chưa có đơn giá**; ô gõ `0,00` hoặc `0.0` là giá trị `0` nên cũng là chưa có đơn giá (⏳ P4-Q22) | KHTM-TB-06 | Lưu không giá: đọc từ giao diện; chặn chốt: người dùng 02/12/2026; `0` là chưa có giá: người dùng 04/12/2026; `0,00`/`0.0`: khuyến nghị phiên chính theo uỷ quyền người dùng, 2026-12-07 (người dùng chưa xác nhận) |
| KHTM-BR-05 ✅ P4-Q01 | Kế hoạch đã chốt không sửa, **kể cả đơn giá đợt**, trừ ghi chú; kế hoạch đã có phiếu thu mua không xoá | KHTM-TB-05 | Không sửa giá sau chốt: người dùng 02/12/2026; phần còn lại: người dùng đóng cả câu P4-Q01 04/12/2026 |
| KHTM-BR-06 ⏳ P4-Q06 | Sản lượng tính bằng **kg** | — | Nguồn ghi vnđ/kg; còn lại giả định |
| KHTM-BR-09 ⏳ P4-Q22 | **Ô đơn giá kế hoạch của đợt** chỉ nhận **số nguyên đồng** (hoặc để trống); dạng có phần thập phân bị báo sai dạng; ô gõ `0,00`, `0.0` được đọc là giá trị `0` = chưa có đơn giá (KHTM-BR-07). **Trần**: ô nhập tối đa **9.007.199.254.740.991** đồng (giới hạn số chính xác của trình duyệt); máy chủ tối đa **9.999.999.999.999.999** đồng | CH-TB-07 (sai dạng), KHTM-TB-07 (vượt trần ô) | Khuyến nghị phiên chính theo uỷ quyền người dùng, 2026-12-07 (người dùng chưa xác nhận). Số nguyên đồng: KHTM-AC-01.8, CH-BR-11 |

## 5. Quyền (đề xuất)

`nong-nghiep.procurement-plans.` `read`, `create`, `update`, `delete`, **`confirm`** (chốt kế hoạch), `export`. Vai trò Nông hộ gợi ý có `read` để thấy kế hoạch, đợt, đơn giá của nhóm mình (KHO-BR-15).

## 6. Dữ liệu

| Thực thể | Trường | Ghi chú |
| --- | --- | --- |
| Kế hoạch thu mua | nhóm SX, mùa vụ, tên, căn cứ kỳ dự báo, ngày bắt đầu/kết thúc, thời gian trễ, sản phẩm, ghi chú, trạng thái | |
| Đợt thu mua | tên, ngày bắt đầu/kết thúc, sản lượng dự báo, kế hoạch thu mua (sản lượng), đơn giá kế hoạch, người phụ trách | `Kế hoạch thu mua` ở dòng đợt là **sản lượng kế hoạch** — giả định, P4-Q02 |

## 7. Thông báo

| # | Tình huống | Hiểu |
| --- | --- | --- |
| KHTM-TB-01 | Ngày kết thúc trước ngày bắt đầu | Nêu hai ngày |
| KHTM-TB-02 | Đợt ngoài thời gian kế hoạch | Nêu đợt và khoảng cho phép |
| KHTM-TB-03 | Chốt khi chưa có đợt | Cần ít nhất một đợt |
| KHTM-TB-04 | Kế hoạch đã chốt | Người khác đã chốt |
| KHTM-TB-05 | Sửa/xoá kế hoạch đã chốt/đã dùng | Nêu lý do |
| KHTM-TB-06 | Chốt khi còn đợt chưa có đơn giá (trống hoặc `0`) | Nêu số đợt chưa có đơn giá và tên các đợt đó (tối đa 5 tên đầu); điền đơn giá rồi chốt lại |
| KHTM-TB-07 | Đơn giá vượt trần của ô | Nêu trần 9.007.199.254.740.991 đồng; chỉ đúng ô |

## 8. Giả định đang dùng và câu hỏi còn mở

Còn mở (giả định đang dùng): P4-Q02…Q06; **P4-Q21** (kế hoạch đã chốt trước 04/12/2026 có đợt đơn giá `0`) — 🟡, **đã áp theo khuyến nghị phiên chính theo uỷ quyền người dùng, 2026-12-07** (người dùng chưa xác nhận); **P4-Q22** (dạng nhập và trần của ô đơn giá — khuyến nghị cùng nguồn, người dùng chưa xác nhận; phần còn mở nhỏ ghi ở [`../_chung-kho/gia-dinh-pha-3-5.md`](../_chung-kho/gia-dinh-pha-3-5.md)).

Đã trả lời:

- `P4-Q01` — vế giá 02/12/2026 (giữ cấm sửa giá sau chốt → chốt bị từ chối khi còn đợt chưa có giá); **đóng cả câu 04/12/2026** (người dùng): lưu kế hoạch không đợt (`KHTM-AC-01.3`), ghi chú sửa được sau chốt (`KHTM-AC-02.1`), xoá kế hoạch (`KHTM-AC-02.5`, `02.6`) là luật, không còn là giả định.
- `P4-Q20` — 04/12/2026 (người dùng): đơn giá `0` là **chưa có** giá, không chốt được (`KHTM-BR-07`, `KHTM-AC-02.9`, `02.10`). Thay giả định cũ "`0` là đã có giá".

**Ghi chú dữ liệu có sẵn (theo thẻ [`procurement-plans.md`](../../../docs/contracts/du-an/procurement-plans.md) §0, người dùng chưa nêu):** kế hoạch **đã chốt trước 02/12/2026** mà còn đợt chưa có đơn giá giữ nguyên trạng thái đó — không có đường sửa giá, không tự mở lại kế hoạch. Kế hoạch **đã chốt theo luật cũ có đợt đơn giá `0`** chưa có lời người dùng — câu mở P4-Q21; **giữ nguyên trạng thái, không mở lại** là khuyến nghị phiên chính theo uỷ quyền người dùng, 2026-12-07 (đã áp, người dùng chưa xác nhận; vẫn là giả định 🟡). Với đợt đơn giá `0` của kế hoạch như vậy, phiếu thu mua thuộc đợt điền sẵn giá `0` và người dùng sửa được (PTM-BR-05, PTM-BR-16 ở [`../phieu-thu-mua/`](../phieu-thu-mua/business-rules.md)).
