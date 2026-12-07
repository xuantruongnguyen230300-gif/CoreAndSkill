---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Cấu hình kho nông sản — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `NSCH-`. Module `nong-nghiep` (Manager Green, nhánh `projects/manager-green/dev`), Pha 5 (kho nông sản). Luật kho dùng chung: [`../_chung-kho/business-rules.md`](../_chung-kho/business-rules.md). Nhãn `⏳ P?-Qnn` là **giả định đã chọn** theo quyết định người dùng 28/11/2026 (mọi câu còn mở lấy đề xuất mặc định đơn giản nhất): không chặn thi công, xem lại khi thử tay; câu hỏi gốc và phương án khác ở [`../_chung-kho/gia-dinh-pha-3-5.md`](../_chung-kho/gia-dinh-pha-3-5.md). Nhãn **(đọc từ giao diện)** là điều quan sát trực tiếp ở hệ thống nguồn ngày 27/11/2026.

| | |
| --- | --- |
| **Nguồn thấy** | Màn `Cấu hình Kho Nông sản`, **cả 3 tab đã đọc**. Tab 1: `Kho Công ty` (chọn `Kho vật lý`/`Kho ảo`), công tắc `Sử dụng Kho Nhóm sản xuất`, `Kho Nông hộ` (chỉ `Kho ảo`). Tab 2 và 3 xem dưới |
| **Giá trị mặc định (quyết định 28/11/2026)** | Đơn vị chưa mở màn cấu hình: **mọi công tắc tắt** (lô, hạn bảo quản, mùa vụ, phân loại, ba công tắc âm kho); tiền tố `PNK`, `PXK`, `PDCK`, `PKK`; không reset; ba chữ số (KHO-BR-18). Giá trị đang thấy ở hệ thống nguồn (lô bật, còn lại tắt; ngày bắt đầu năm tài chính `01/01`) chỉ là tham khảo |
| **Khác kho vật tư** | Công tắc `Sử dụng Kho Nhóm sản xuất`; thêm mục 5 **Phân loại sản phẩm**; **không** có công tắc âm tồn theo mùa vụ; **không** có "Độ dài tối đa" ở cấu hình mã; chữ số `3/4/5`; ngày bắt đầu năm tài chính là ô chọn dạng `dd/mm`. **Hai bộ cấu hình độc lập** (cùng đơn vị, giá trị khác nhau) |
| **Trạng thái** | Đã chốt hướng 28/11/2026, chưa thi công; mục `⏳` là giả định |

## 1. Bối cảnh và phạm vi

Khai kiểu kho, cách sinh mã và các công tắc nghiệp vụ cho kho nông sản. Kho công ty được mô tả là "kho trung tâm, quản lý toàn bộ vật tư và nông sản" — gợi ý một kho công ty dùng chung cho cả hai loại hàng, **nhưng cấu hình nghiệp vụ lại tách hai bộ** (P3-Q01).

**Có:** kiểu kho; công tắc kho nhóm sản xuất; cấu hình mã; cấu hình nghiệp vụ.

**KHÔNG:** thêm kho (`../nong-san-kho/`) · cấu hình kho vật tư.

## 2. User Story

### NSCH-US-01 — Chọn kiểu kho

> Là quản trị kho, tôi muốn khai kiểu kho công ty và bật/tắt kho nhóm sản xuất, để hệ thống cho thêm đúng loại kho. ⏳ P5-Q04

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NSCH-AC-01.1 (đọc từ giao diện) | Mở màn | Nhìn tab 1 | Kho Công ty có hai lựa chọn Kho vật lý / Kho ảo; công tắc `Sử dụng Kho Nhóm sản xuất`; Kho Nông hộ ghi `Kho ảo` |
| NSCH-AC-01.2 ⏳ P5-Q04 | Bật `Sử dụng Kho Nhóm sản xuất` | Lưu cấu hình | Từ đó thêm được kho cấp nhóm sản xuất ở `../nong-san-kho/` |
| NSCH-AC-01.3 ⏳ P5-Q04 | Đã có kho nhóm SX có chứng từ | Tắt công tắc | Từ chối NSCH-TB-01 |
| NSCH-AC-01.4 ⏳ P5-Q04 | Đã có kho và chứng từ | Đổi Kho công ty vật lý ↔ ảo | Từ chối NSCH-TB-01 (như VTCH-BR-02) |
| NSCH-AC-01.5 | Bấm `Hủy` khi đã đổi | — | CH-TB-08 |
| NSCH-AC-01.6 | Tài khoản không có `update` | Mở | Xem được, không có nút lưu |

### NSCH-US-02 — Mã kho và mã phiếu

> Là quản trị kho, tôi muốn chọn kho tự sinh mã hay tự khai, và đặt tiền tố cho từng loại phiếu, để mã đồng nhất. *(đọc từ giao diện)*

Cùng cấu trúc với `VTCH-US-02`, khác biệt: Mục 1 mã kho: `Tiền tố*`, `Dấu phân cách*`, `Số chữ số*` (**chỉ 3, 4, 5**), không có độ dài tối đa. Mục 2 mã phiếu: công tắc `Reset số thứ tự mã phiếu` ("theo chu kỳ tùy chọn"), `Dấu phân cách*`, `Số chữ số*` (3, 4, 5); bảng **4 loại phiếu** `Phiếu nhập kho` (`PNK001`), `Phiếu xuất kho` (`PXK001`), `Phiếu điều chuyển kho` (`PDCK001`), `Phiếu kiểm kê` (`PKK001`). Ô chu kỳ khi bật reset ở nông sản **chưa mở xem** (vật tư: Tháng/Năm, yyyy/yy).

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NSCH-AC-02.1 | Tab 2 | Nhìn | Có hai lựa chọn mã kho, bảng đúng 4 loại phiếu có `Tiền tố` và `Xem trước` |
| NSCH-AC-02.2 | Số chữ số mã | Mở ô chọn | Chỉ có 3, 4, 5 |
| NSCH-AC-02.3 | Đặt tiền tố `NS-PN`, 3 chữ số | Rời ô | `Xem trước` theo mẫu tiền tố + dấu phân cách + `001` |
| NSCH-AC-02.4 ⏳ P3-Q15 | Hai loại phiếu cùng tiền tố | Lưu | Từ chối NSCH-TB-02 |
| NSCH-AC-02.5 | Chọn mã kho `Tự khai báo` | Thêm kho | Ô Mã kho gõ được; trùng thì KHO-TB-05 |
| NSCH-AC-02.6 | Bỏ trống `Tiền tố`, `Dấu phân cách`, `Số chữ số` | Lưu cấu hình | Từ chối, đúng ô |
| NSCH-AC-02.7 | Mục "Cấu hình mã kho" ghi "dành cho Kho vật lý" | Chọn Kho công ty = `Kho ảo` | **Giả định** mục mã kho bị ẩn hay vô hiệu — P5-Q04 |

### NSCH-US-03 — Cấu hình nghiệp vụ (năm mục)

> Là quản trị kho, tôi muốn bật các luật kho theo cách đơn vị làm việc. *(đọc từ giao diện)*

| Mục | Công tắc / ô | Ghi trên màn |
| --- | --- | --- |
| 1. Ngày bắt đầu năm tài chính | `Ngày bắt đầu*` (chọn `dd/mm`, ví dụ `01/01`) | `Tồn kho đầu kỳ — cho phép cấu hình ngày bắt đầu năm tài chính` |
| 2. Quản lý kho | `Cho phép xuất âm tồn kho` | Tắt: không thể tạo phiếu xuất khi tồn không đủ |
| 3. Quản lý kho theo mùa vụ | `Theo dõi kho theo mùa vụ` | Theo dõi nhập, xuất, kiểm kê, tồn đầu kỳ theo từng mùa vụ |
| 4. Quản lý lô và hạn sử dụng | `Quản lý theo lô hàng` | Mỗi lần nhập/xuất là một lô riêng, **bắt buộc nhập số lô** |
| | `Quản lý hạn sử dụng / Hạn bảo quản nông sản` | Theo dõi tuổi đời và cảnh báo nông sản suy giảm / quá hạn bảo quản |
| | `Cho phép xuất âm tồn kho theo lô (batch)` | Tắt: không thể tạo phiếu xuất khi tồn không đủ |
| 5. Phân loại sản phẩm | `Quản lý theo Phân loại sản phẩm` | **Bắt buộc** ghi nhận **phân cấp** Phân loại sản phẩm nông sản khi **Nhập, Xuất, Điều chuyển, Kiểm kê** kho |

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NSCH-AC-03.1 | Tab 3 | Nhìn | Đúng 5 mục như bảng |
| NSCH-AC-03.2 | `Quản lý theo Phân loại sản phẩm` **bật** | Lập phiếu nhập/xuất/điều chuyển/kiểm kê | Ô `Phân loại sản phẩm` **bắt buộc** ở mọi dòng (NSNK, NSXK, NSDC, NSKK) |
| NSCH-AC-03.3 ⏳ P5-Q02 | `Quản lý theo Phân loại sản phẩm` **tắt** | Lập phiếu | **Không** hiện ô phân loại |
| NSCH-AC-03.4 | `Theo dõi kho theo mùa vụ` bật | Lập chứng từ | Mùa vụ nằm trong khoá theo dõi của tồn: nhập, xuất, kiểm kê, tồn đầu kỳ đều theo mùa vụ (NSNK, NSTK) |
| NSCH-AC-03.5 | `Quản lý hạn sử dụng` bật | Lập phiếu nhập | Hạn sử dụng được theo dõi; **bắt buộc nhập hạn hay không**: ⏳ P5-Q11 |
| NSCH-AC-03.6 | `Quản lý hạn sử dụng` tắt | Lập phiếu nhập | Hạn sử dụng không bắt buộc |
| NSCH-AC-03.7 | `Cho phép xuất âm tồn kho` tắt | Lập phiếu xuất vượt tồn | Từ chối KHO-TB-02 |
| NSCH-AC-03.8 | Nông sản đã có chứng từ `Đã ghi sổ` | Đổi công tắc lô, mùa vụ hoặc phân loại | Từ chối NSCH-TB-01 (đổi **bộ chiều tồn** bị khoá) |
| NSCH-AC-03.8a | Như trên | Đổi âm kho, hạn bảo quản hoặc khuôn số phiếu | Được, bất cứ lúc nào; chỉ tác động việc về sau |
| NSCH-AC-03.10 | Đơn vị chưa từng mở màn cấu hình | Lập phiếu nhập nông sản đầu tiên | Mọi công tắc tắt: không đòi lô, hạn, mùa vụ, phân loại; mã phiếu `PNK001` (KHO-BR-18) |
| NSCH-AC-03.11 | Đã đổi giá trị ở nhiều tab | Bấm `Lưu cấu hình` | **Một nút lưu chung** cho cả ba tab; tab nào sai thì không lưu gì và báo lỗi ở đúng tab, đúng ô |
| NSCH-AC-03.9 | Không chọn ngày bắt đầu năm tài chính | Lưu | Từ chối, báo ô `Ngày bắt đầu*` |

### NSCH-US-04 — Khai danh mục phân loại sản phẩm (một tab thêm)

> Là quản trị kho, tôi muốn khai danh sách phân loại sản phẩm hai cấp ngay trong cấu hình kho nông sản, để phiếu nhập, xuất, điều chuyển, kiểm kê chọn được phân loại khi công tắc phân loại bật. ⏳ P5-Q02

Giả định đơn giản nhất (người dùng 28/11/2026): danh mục **chỉ khai ở đây**, không ở Pha 1; **hai cấp** (cấp 1 → cấp 2); thêm một tab `Phân loại sản phẩm` vào màn cấu hình kho nông sản; mỗi mục có tên và cờ hoạt động.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| NSCH-AC-04.1 ⏳ P5-Q02 | Màn cấu hình kho nông sản | Nhìn các tab | Có thêm tab `Phân loại sản phẩm` (ngoài ba tab của nguồn) |
| NSCH-AC-04.2 | Tab Phân loại | Thêm cấp 1 `Loại A`, rồi thêm cấp 2 `A1` dưới `Loại A` | Hiện cây `Loại A` → `A1` |
| NSCH-AC-04.3 | Đã có `Loại A` | Thêm cấp 1 khác cũng tên `loại a` | Từ chối NSCH-TB-03 (tên không trùng trong cùng cấp, không phân biệt hoa/thường) |
| NSCH-AC-04.4 | Đã có `A1` dưới `Loại A` | Thêm `A1` dưới `Loại B` | Được (trùng tên khác cấp cha) |
| NSCH-AC-04.5 | Cấp 2 `A1` | Thêm cấp 3 dưới `A1` | Không có đường thêm (chỉ hai cấp) |
| NSCH-AC-04.6 | `A1` chưa dùng ở chứng từ, tồn nào | Xoá `A1` và xác nhận | Xoá được |
| NSCH-AC-04.7 | `A1` đã dùng ở chứng từ hoặc tồn | Xoá | Từ chối NSCH-TB-04; gợi ý đặt `Ngừng hoạt động` |
| NSCH-AC-04.8 | `A1` đặt `Ngừng hoạt động` | Lập phiếu mới | `A1` không có trong ô chọn; phiếu cũ giữ nguyên |
| NSCH-AC-04.9 | Công tắc phân loại **bật**; danh mục chưa có mục nào | Lập phiếu nhập | Không chọn được phân loại nên không lưu được; báo NSCH-TB-05 (khai danh mục trước) |
| NSCH-AC-04.10 | `Loại A` có con `A1`, `A2` | Chọn phân loại ở dòng phiếu | Chỉ chọn được mục **lá**: `A1`, `A2` (cấp 1 có con thì không chọn); cấp 1 không có con thì chọn được |
| NSCH-AC-04.11 | Tài khoản không có quyền `classification` tương ứng | Mở tab | Xem được nếu có `read`; không có Thêm/Sửa/Xoá khi thiếu quyền |

## 3. Business Rule

| # | Luật | Vi phạm | Căn cứ |
| --- | --- | --- | --- |
| NSCH-BR-01 | Mỗi đơn vị một bộ cấu hình kho nông sản, **độc lập** với kho vật tư | — | Đọc từ giao diện |
| NSCH-BR-02 | Kho nông hộ chỉ là kho ảo | — | Đọc từ giao diện |
| NSCH-BR-03 ⏳ P5-Q04 | Đã có kho/chứng từ thì không đổi kiểu kho và các công tắc nền | NSCH-TB-01 | Giả định |
| NSCH-BR-04 ⏳ P3-Q15 | Tiền tố phiếu không trùng nhau | NSCH-TB-02 | Giả định |
| NSCH-BR-05 | Phân loại sản phẩm **bắt buộc** ở 4 loại chứng từ khi công tắc bật | CH-TB-04 | Đọc từ giao diện |
| NSCH-BR-06 | Mặc định `Ngày bắt đầu` năm tài chính ở tài khoản đọc là `01/01` | — | Đọc từ giao diện (giá trị hiện có) |
| NSCH-BR-07 ⏳ P5-Q02 | Danh mục **Phân loại sản phẩm** hai cấp, do đơn vị khai ở cấu hình kho nông sản; tên không trùng trong cùng cấp; chỉ chọn mục lá ở dòng chứng từ; đã dùng thì không xoá (chỉ ngừng hoạt động) | NSCH-TB-03, NSCH-TB-04 | Giả định đơn giản nhất 28/11/2026 |

## 4. Quyền (đề xuất)

`nong-nghiep.produce-warehouse-config.` `read`, `update`. Danh mục phân loại: `nong-nghiep.classification.` `read`, `create`, `update`, `delete`.

## 5. Dữ liệu

| Thực thể | Trường |
| --- | --- |
| Cấu hình kho nông sản | kiểu kho công ty, dùng kho nhóm SX (bật/tắt), cách sinh mã kho (+ tiền tố, dấu phân cách, số chữ số), mã phiếu (reset, tiền tố 4 loại, dấu phân cách, số chữ số), ngày bắt đầu năm tài chính, công tắc: âm tồn, theo mùa vụ, theo lô, hạn sử dụng, âm theo lô, phân loại sản phẩm |

Nếu P3-Q01 chọn gộp: dùng **một** bảng cấu hình kho với cột `loại hàng`, vì hai bộ có **cùng loại công tắc** (chỉ khác công tắc phân loại và âm theo mùa vụ).

Thêm thực thể **Phân loại sản phẩm** (khoá quyền `classification`): tên, mục cha (trống ở cấp 1), hoạt động.

## 6. Thông báo

| # | Tình huống | Hiểu |
| --- | --- | --- |
| NSCH-TB-01 | Đổi cấu hình khi đã có dữ liệu | Không đổi được; nêu đang dùng ở đâu |
| NSCH-TB-02 | Trùng tiền tố | Nêu loại trùng |
| NSCH-TB-03 | Trùng tên phân loại cùng cấp | Nêu tên và cấp |
| NSCH-TB-04 | Xoá phân loại đang dùng | Đã dùng; gợi ý ngừng hoạt động |
| NSCH-TB-05 | Bật phân loại mà danh mục rỗng | Khai ít nhất một phân loại trước |

## 7. Giả định đang dùng và câu hỏi còn mở

P3-Q01, Q15, Q18, Q19; P5-Q02 (danh mục phân loại, tồn có tách), Q04, Q08, Q11. Đã trả lời (đọc giao diện): nội dung tab 2, tab 3.
