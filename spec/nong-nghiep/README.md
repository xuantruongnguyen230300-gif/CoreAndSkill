---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# `nong-nghiep` (Manager Green) — tổng quan

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Chưa có code, bảng, script nào của module này; mọi thứ trong thư mục này là spec để thi công. Nhánh làm việc `projects/manager-green/dev` ([ADR-0176](../../docs/adr/0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md)).
>
> **Cấu trúc.** Một menu một tệp `business-rules.md` (nghiệp vụ, US, AC, BR, bảng dữ liệu của menu đó). Tệp này giữ phần dùng chung: bối cảnh, phạm vi, bản đồ menu của cả sáu pha, luật chung, vai trò gợi ý, ERD, **giả định còn mở** (§7) và **quyết định đã chốt** (§8). Mỗi nội dung có đúng một chủ; tệp khác chỉ trỏ đường. Tệp này do BA Pha 1 và 6 gộp; menu của Pha 2 và Pha 3–5 do hai BA kia viết.
>
> **Cách đọc nhãn.** `Chốt` / `đã quyết` = người dùng hoặc kiến trúc sư đã quyết (§8). `Nguồn` = thấy trực tiếp trên giao diện hệ thống VNPT Green (chỉ đọc, 27/11/2026). `⏳ Pn-Qnn` = **giả định**: đề xuất mặc định **đơn giản nhất**, người dùng **chưa duyệt**, **không chặn thi công** — người dùng đổi thì sửa theo (§7). Không có nhãn = thao tác CRUD hiển nhiên hoặc luật chung `CH-`.
>
> **Mã.** Mã US, AC, BR, TB đặt tiền tố theo menu (§3); tiền tố `CH-` là của tệp này (luật chung). Pha 2 dùng thêm `P2-` cho luật chung của pha, Pha 3–5 dùng `KHO-` cho luật chung kho. Mã đã cấp không dùng lại cho nghĩa khác.

## 1. Bối cảnh

**Manager Green** quản lý **sản xuất nông nghiệp theo chuỗi** cho hợp tác xã, hội nông dân, doanh nghiệp: danh mục nền → tổ chức sản xuất (nhóm, nông hộ, vườn) → quy trình canh tác → mùa vụ → công việc, vật tư, dịch bệnh → thu hoạch, thu mua → kho nông sản; kèm kiểm soát nội bộ, thông báo, trang chủ. Nguồn nghiệp vụ tham khảo là hệ thống **VNPT Green** đọc qua giao diện (chỉ đọc; phần lớn danh sách rỗng nên **luật** — cách tính, ai duyệt, chuyển trạng thái — chưa thấy được và được ghi là giả định). Không chép thương hiệu VNPT; giao diện theo Core.

Hệ thống chạy trên Core (đăng nhập, người dùng, vai trò, phân quyền màn × thao tác, nhật ký hoạt động, nhập/xuất tệp, thông báo trong ứng dụng, biểu đồ đã có). Module này chỉ thêm nghiệp vụ nông nghiệp.

## 2. Phạm vi

**Có (bản đầu, sáu pha tuần tự):** Pha 1 danh mục nông nghiệp, vật tư, dịch bệnh; ngân hàng giá; tổ chức sản xuất; địa chỉ hành chính; tài khoản nông hộ · Pha 2 quy trình, mùa vụ, kế hoạch, công việc, nhật ký dịch bệnh, dự báo · Pha 3 kho vật tư · Pha 4 thu mua, thu hoạch · Pha 5 kho nông sản · Pha 6 kiểm soát nội bộ, thông báo, trang chủ.

**KHÔNG:**

- **Bản đồ số** (vùng trồng, vườn, ranh giới) — người dùng chốt 27/11/2026.
- **Chăn nuôi, thuỷ sản** — người dùng chốt 28/11/2026: làm **Trồng trọt trước**; cột lĩnh vực chừa sẵn.
- **Kênh thông báo ngoài ứng dụng** (email, SMS, Zalo) — chốt (ADR-0176 câu 7).
- Mã QR liên kết, mời nông hộ vào nhóm, khảo sát thực địa: **ngoài bản đầu** (giả định ⏳ P1-Q21, P1-Q23).
- Ứng dụng di động riêng; trang công khai không đăng nhập (truy xuất QR).
- Thiết kế giao diện: `docs/Design/` và `ui-spec.md` (chưa viết, `design-expert`).
- Thiết kế kỹ thuật (bảng, API): kiến trúc sư, backend.

## 3. Bản đồ menu và thứ tự làm

Cột *Khoá tài nguyên* là phần giữa của mã quyền `nong-nghiep.<tài-nguyên>.<thao-tác>` (ADR-0176 quyết định 2.1); là **gợi ý**, chốt khi viết khoá. **Danh sách thao tác nằm ở mục Quyền của tệp menu** (nguồn duy nhất). Khoá quyền ghi theo pha (ADR-0176 quyết định 2.3).

### Pha 1

| Bước | Menu | Tệp | Tiền tố | Khoá tài nguyên |
| --- | --- | --- | --- | --- |
| 1 | Nhóm nuôi trồng | [`nhom-nuoi-trong/`](nhom-nuoi-trong/business-rules.md) | `NNT` | `crop-groups` |
| 2 | Loài cây trồng | [`loai-cay-trong/`](loai-cay-trong/business-rules.md) | `LCT` | `crop-species` |
| 3 | Sản phẩm nông nghiệp | [`san-pham-nong-nghiep/`](san-pham-nong-nghiep/business-rules.md) | `SPN` | `agri-products` |
| 4 | Giống cây trồng | [`giong-cay-trong/`](giong-cay-trong/business-rules.md) | `GCT` | `crop-varieties` |
| 5 | Hoạt chất / thành phần | [`hoat-chat/`](hoat-chat/business-rules.md) | `HC` | `active-ingredients` |
| 6 | Thuốc bảo vệ thực vật | [`thuoc-bvtv/`](thuoc-bvtv/business-rules.md) | `TBV` | `pesticides` |
| 7 | Phân bón | [`phan-bon/`](phan-bon/business-rules.md) | `PB` | `fertilizers` |
| 8 | Thiết bị – dụng cụ | [`thiet-bi-dung-cu/`](thiet-bi-dung-cu/business-rules.md) | `TDC` | `equipment` |
| 9 | Dịch bệnh, dịch hại | [`dich-benh-dich-hai/`](dich-benh-dich-hai/business-rules.md) | `DBH` | `diseases` |
| 10 | Tác nhân gây hại | [`tac-nhan-gay-hai/`](tac-nhan-gay-hai/business-rules.md) | `TNH` | `pathogens` |
| 11 | Vị trí gây bệnh | [`vi-tri-gay-benh/`](vi-tri-gay-benh/business-rules.md) | `VTG` | `disease-locations` |
| 12 | Ngân hàng giá | [`ngan-hang-gia/`](ngan-hang-gia/business-rules.md) | `NHG` | `price-bank` |
| 13 | Doanh nghiệp vật tư đầu vào (nguồn không có menu) | [`doanh-nghiep-vat-tu/`](doanh-nghiep-vat-tu/business-rules.md) | `DNV` | `input-suppliers` |
| 14 | Nhóm sản xuất | [`nhom-san-xuat/`](nhom-san-xuat/business-rules.md) | `NSX` | `production-groups` |
| 15 | Ban quản lý | [`ban-quan-ly/`](ban-quan-ly/business-rules.md) | `BQL` | `management-boards` |
| 16 | Nông hộ (kèm tài khoản nông hộ) | [`nong-ho/`](nong-ho/business-rules.md) | `NH` | `households` |
| 17 | Vườn, ao, chuồng | [`vuon-ao-chuong/`](vuon-ao-chuong/business-rules.md) | `VAC` | `plots` |
| 18 | Địa chỉ hành chính Tỉnh → Xã (dữ liệu trong mã module, không màn) | [`dia-chi-hanh-chinh/`](dia-chi-hanh-chinh/business-rules.md) | `DCH` | — |
| 19 | Tài khoản nông hộ và vai trò (dùng Core) | [`loai-tai-khoan-doi-tuong/`](loai-tai-khoan-doi-tuong/business-rules.md) | `LTK` | — |

### Pha 2 (BA Pha 2)

| Menu | Tệp | Tiền tố | Khoá tài nguyên (đề xuất) |
| --- | --- | --- | --- |
| Quy trình sản xuất | `quy-trinh-san-xuat/` | `QT` | `production-processes` |
| Quy định xử lý dịch bệnh, dịch hại | `quy-dinh-dich-benh/` | `QD` | `disease-regulations` |
| Quản lý mùa vụ | `mua-vu/` | `MV` | `seasons` |
| Kế hoạch sản xuất | `ke-hoach-san-xuat/` | `KHSX` | `production-plans` |
| Kế hoạch chi phí | `ke-hoach-chi-phi/` | `KHCP` | `cost-plans` |
| Đánh giá chất lượng công việc | `cong-viec/` | `CV` | `tasks` |
| Nhật ký dịch bệnh, dịch hại | `nhat-ky-dich-benh/` | `NKDB` | `disease-diaries` |
| Dự báo sản lượng thu hoạch | `du-bao-san-luong/` | `DBSL` | `yield-forecasts` |

### Pha 3–5 (BA Pha 3–5)

| Pha | Menu | Tệp | Tiền tố | Khoá tài nguyên (đề xuất) |
| --- | --- | --- | --- | --- |
| chung | Luật kho dùng chung | `_chung-kho/` | `KHO` | — |
| 3 | Cấu hình kho nguyên vật liệu | `vat-tu-cau-hinh-kho/` | `VTCH` | `material-warehouse-config` |
| 3 | Quản lý kho nguyên vật liệu | `vat-tu-kho/` | `VTKH` | `material-warehouses` |
| 3 | Tồn kho vật tư đầu kỳ | `vat-tu-ton-dau-ky/` | `VTTK` | `material-opening-stocks` |
| 3 | Phiếu nhập kho NVL | `vat-tu-phieu-nhap/` | `VTNK` | `material-receipts` |
| 3 | Phiếu xuất kho NVL | `vat-tu-phieu-xuat/` | `VTXK` | `material-issues` |
| 3 | Phiếu điều chuyển kho | `vat-tu-dieu-chuyen/` | `VTDC` | `material-transfers` |
| 3 | Kiểm kê kho | `vat-tu-kiem-ke/` | `VTKK` | `material-stocktakes` |
| 3 | Phiếu yêu cầu cấp phát NVL | `vat-tu-yeu-cau-cap-phat/` | `VTCP` | `material-requisitions` |
| 4 | Kế hoạch thu mua | `ke-hoach-thu-mua/` | `KHTM` | `procurement-plans` |
| 4 | Thu hoạch | `thu-hoach/` | `TH` | `harvests` |
| 4 | Phiếu thu mua | `phieu-thu-mua/` | `PTM` | `purchase-orders` |
| 4 | Phiếu yêu cầu bán hàng | `yeu-cau-ban-hang/` | `YCBH` | `sale-requests` |
| 5 | Cấu hình kho nông sản | `nong-san-cau-hinh-kho/` | `NSCH` | `produce-warehouse-config` |
| 5 | Danh sách kho nông sản | `nong-san-kho/` | `NSKH` | `produce-warehouses` |
| 5 | Tồn kho nông sản đầu kỳ | `nong-san-ton-dau-ky/` | `NSTK` | `produce-opening-stocks` |
| 5 | Phiếu nhập kho nông sản | `nong-san-phieu-nhap/` | `NSNK` | `produce-receipts` |
| 5 | Phiếu xuất kho nông sản | `nong-san-phieu-xuat/` | `NSXK` | `produce-issues` |
| 5 | Điều chuyển kho nông sản | `nong-san-dieu-chuyen/` | `NSDC` | `produce-transfers` |
| 5 | Kiểm kê kho nông sản | `nong-san-kiem-ke/` | `NSKK` | `produce-stocktakes` |

### Pha 6

| Bước | Menu | Tệp | Tiền tố | Khoá tài nguyên |
| --- | --- | --- | --- | --- |
| 1 | Nhóm câu hỏi | [`nhom-cau-hoi/`](nhom-cau-hoi/business-rules.md) | `NCH` | `question-groups` |
| 2 | Câu hỏi | [`cau-hoi/`](cau-hoi/business-rules.md) | `CQ` | `questions` |
| 3 | Bộ câu hỏi | [`bo-cau-hoi/`](bo-cau-hoi/business-rules.md) | `BCH` | `question-sets` |
| 4 | Kế hoạch kiểm soát nội bộ | [`ke-hoach-kiem-soat/`](ke-hoach-kiem-soat/business-rules.md) | `KS` | `control-plans` |
| 5 | Thực hiện đánh giá (nguồn không có màn) | [`thuc-hien-danh-gia/`](thuc-hien-danh-gia/business-rules.md) | `DG` | `control-assessments` |
| 6 | Thông báo hệ thống | [`thong-bao-he-thong/`](thong-bao-he-thong/business-rules.md) | `THT` | `system-notices` |
| 7 | Lịch sử thông báo | [`lich-su-thong-bao/`](lich-su-thong-bao/business-rules.md) | `LSTB` | `notice-history` |
| 8 | Trang chủ (nguồn trống) | [`trang-chu/`](trang-chu/business-rules.md) | `TC` | — |

Menu của VNPT **không thuộc pha nào đã giao**: *Cấu hình tham số hệ thống* (màn rỗng, nút Thêm mới, Lưu cấu hình), *Thư viện biểu đồ*, *Danh mục về tiêu chuẩn* (chức năng có trong cây quyền nhưng không hiện ở tài khoản đã đọc) — hỏi người điều phối nếu cần.

## 4. Luật chung và thông báo chung

Áp cho mọi menu của Pha 1 và Pha 6 (tệp menu nêu menu nào áp điều nào). Khuôn nhập/xuất tệp và danh mục bám dự án mẫu `trung-tam-day-them` (spec đã gỡ khỏi cây; bản cuối đọc bằng `git show` ở `ea5f502:spec/trung-tam-day-them/`) và khuôn nhập tệp dùng chung của Core ([ADR-0158](../../docs/adr/0158-nhap-tep-dung-chung-dinh-nghia-anh-xa-dong-sang-lenh-tao-co-san-them-tep-mau-va-kiem-truoc-khong-ghi-thuc-hien-van-chay-nen-chi-them-moi-hop-nhap-chung-nhan-nguon-qua-ham.md)).

### Luật

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| CH-BR-01 | Mọi danh mục và tổ chức **thuộc một đơn vị** (doanh nghiệp, HTX, hội nông dân = một đơn vị của Core, **phẳng**, không cha–con); người dùng đơn vị khác không thấy, không truy cập được. Ngoại lệ: dữ liệu chung trong mã module (đơn vị hành chính, thư viện danh mục mẫu — CH-BR-03) | Truy cập dữ liệu đơn vị khác: như bản ghi không tồn tại | **Chốt** (P1-Q01; ADR-0176; ADR-0013) |
| CH-BR-02 | Mỗi bản ghi danh mục có cờ **Hoạt động / Ngừng hoạt động**; bản ghi mới **mặc định Hoạt động**. Bản ghi **Ngừng hoạt động không hiện ở ô chọn** của form thêm/sửa khác, nhưng chứng từ và bản ghi cũ đã dùng nó **vẫn hiện tên** | — | Nguồn (ô *Hoạt động* tick sẵn; bộ lọc Trạng thái); phần ô chọn: ⏳ P1-Q10 |
| CH-BR-03 | **Nguồn dữ liệu**: bản ghi tự thêm (và nhập tệp) có nguồn *Doanh nghiệp* (`ENTERPRISE`); bản ghi lấy bằng *Thêm từ hệ thống* có nguồn *DN kế thừa* (`INHERITED`) và mang `library_key` của bản mẫu. *Thêm từ hệ thống* mở hộp chọn **nhiều** bản mẫu từ **thư viện nằm trong mã module** (ô tìm, lọc nhóm, lọc *Dữ liệu chưa thêm* mặc định / *đã thêm*); chọn rồi Lưu thì đơn vị **sao chép** vào danh mục của mình, **không đồng bộ ngược**, và sửa được. Một bản mẫu thêm được **một lần** cho mỗi đơn vị (nhận ra theo `library_key`, không theo mã). **Sao kèm bản cha**: bản mẫu tham chiếu bản cha (loài → nhóm, sản phẩm → loài, thuốc → hoạt chất…) thì bản cha chưa có được sao luôn trong cùng giao dịch; mã bản mẫu (hoặc bản cha) trùng một bản chưa xoá của đơn vị thì **không thêm gì cả lô** | Chọn lại bản đã thêm: không có trong danh sách (lọc mặc định *chưa thêm*). Mã trùng: CH-TB-12 nêu mọi mã trùng | **Chốt** (P1-Q02, Q03; [ADR-0178](../../docs/adr/0178-nhanh-du-an-don-vi-hanh-chinh-va-thu-vien-danh-muc-mau-la-tep-json-nhung-trong-module-api-chi-doc-don-vi-sao-chep-mang-library-key.md) quyết định 6–8); danh sách bản mẫu từng danh mục ở mục 8 của tệp menu |
| CH-BR-04 | Bản ghi **DN kế thừa sửa được như bản tự tạo** (nguồn: hộp *Cập nhật* của dòng kế thừa không khoá ô nào); Nguồn dữ liệu vẫn ghi *DN kế thừa* sau khi sửa. Xoá theo CH-BR-07 | — (CH-TB-13 không dùng, giữ mã) | **Chốt** (P1-Q04, đọc từ giao diện 27/11/2026) |
| CH-BR-05 | **Mã** bắt buộc, nhập tay, ≤ 50 ký tự, **duy nhất trong đơn vị** (không phân biệt hoa/thường, bỏ khoảng trắng hai đầu, trong bản ghi chưa xoá). Đơn vị khác dùng lại mã được. Ngoại lệ có chủ: **mã nhóm sản xuất khoá khi sửa**; **mã nông hộ nhập tay**; **mã vườn/ao/chuồng do hệ thống cấp** `<mã nông hộ>.nnn` | Trùng: CH-TB-12 | ⏳ P1-Q09, P1-Q27 |
| CH-BR-06 | **Tên** bắt buộc, ≤ 200 ký tự; **được trùng** tên. Mã và Tên là hai ô bắt buộc duy nhất của form danh mục khi menu không nêu thêm | Trống: CH-TB-04 | Nguồn (dấu \*) |
| CH-BR-07 | Bản ghi **đang được dùng** (có bản ghi khác trỏ tới) **không xoá được**; cách thay thế là Ngừng hoạt động. Xoá là xoá mềm. Mỗi tệp menu nêu "đang được dùng" nghĩa là gì với đối tượng của mình | CH-TB-06 | ⏳ P1-Q10 |
| CH-BR-08 | **Quyền** theo màn × thao tác của Core (`nong-nghiep.<tài-nguyên>.<thao-tác>`): thiếu `read` thì không thấy menu, địa chỉ màn bị chặn; thiếu thao tác nào thì nút đó **ẩn**. Nhập cần **cả** `import` và `create` | Thiếu `read`: không thấy menu, bị chặn | Core có sẵn; khoá là gợi ý |
| CH-BR-09 | **Tìm kiếm** theo Mã hoặc Tên (một ô, khớp một phần, không phân biệt hoa/thường **và dấu**); **lọc** theo Nguồn dữ liệu và Trạng thái; phân trang 10/20/30/40/50/100 dòng; **bản đầu không có cột STT**; sắp mặc định theo **Mã tăng dần** | Không khớp: CH-TB-10 | Nguồn (ô tìm, bộ lọc, chọn số dòng); không STT, sắp xếp: ⏳ P1-Q28 |
| CH-BR-10 | **Nhập/xuất tệp** (chỉ ở menu có nút trong nguồn): nhập theo khuôn Core — chỉ thêm mới, không kiểm trước, dòng lỗi trả về tệp `.xlsx`, dòng **trùng mã** là dòng lỗi; **cột tệp = trường phẳng của form Thêm trừ nguồn, trạng thái, bảng con (hoạt chất, thành phần, đối tượng phòng trừ, giai đoạn) và tệp đính kèm/ảnh**; ô chọn dùng **mã** của bản ghi được chọn; bảng con nhập tay sau khi nhập tệp. Xuất bằng tiếng Việt, ngày `dd/MM/yyyy`, theo bộ lọc đang áp | CH-TB-14…16 | ⏳ P1-Q11, P1-Q33 |
| CH-BR-11 | **Tiền** là đồng Việt Nam, số nguyên, không âm | CH-TB-07 | ⏳ P1-Q19 (theo dự án mẫu) |
| CH-BR-12 | Mọi thay đổi ghi **Nhật ký hoạt động** của Core; mỗi bản ghi mang người tạo, ngày tạo, người sửa cuối, ngày sửa cuối | — | Nguồn (cột người tạo/sửa); Core có sẵn |
| CH-BR-13 | **Nông hộ tự đăng nhập trên web.** Tài khoản nông hộ = người dùng Core của đơn vị **liên kết một hồ sơ nông hộ** (`household.user_id`, **duy nhất** trong đơn vị — `nong-ho/` NH-BR-07). Người dùng **liên kết nông hộ** chỉ thấy bản ghi **của nông hộ mình**: hồ sơ, vườn, nhóm (chỉ đọc), **bản ghi cấp nhóm của nhóm mình** (mùa vụ, kế hoạch… — chỉ đọc nếu vai trò cho `read`) và **mọi chứng từ có chủ thể là nông hộ đó** — quy tắc áp cho **mọi pha** (nhật ký, công việc, yêu cầu cấp phát, yêu cầu bán hàng, phiếu thu mua của hộ…); mở bản ghi của hộ khác như không tồn tại. Người dùng **không liên kết** thấy theo vai trò như nhân viên; vai trò đủ quyền mà liên kết vẫn bị giới hạn. **Gỡ liên kết không khoá vai trò** | Truy cập bản ghi hộ khác: như không tồn tại (CH-TB-11) | **Chốt 28/11/2026** (P1-Q06); phạm vi = giả định ⏳ P1-Q07, P1-Q35; cơ chế [ADR-0179](../../docs/adr/0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md) |
| CH-BR-14 | **Tài khoản nông hộ** do quản trị tạo ở màn Người dùng của Core rồi liên kết ở hồ sơ nông hộ; một tài khoản liên kết **tối đa một** nông hộ. Vai trò của tài khoản nông hộ là dữ liệu của đơn vị (gợi ý §5), không seed sẵn | — | **Chốt** (P1-Q06); cách liên kết ⏳ P1-Q21 |

### Thông báo chung

Chỉ ghi **ý nghĩa**; câu chữ và khoá dịch do `design-expert` khai ở spec màn.

| # | Tình huống | Người dùng cần hiểu điều gì |
| --- | --- | --- |
| CH-TB-01 | Thêm thành công | Đã thêm; nêu tên đối tượng |
| CH-TB-02 | Sửa, lưu thành công | Thay đổi đã lưu |
| CH-TB-03 | Xoá thành công | Đã xoá; nêu tên đối tượng |
| CH-TB-04 | Ô bắt buộc trống | Ô này phải có giá trị; chỉ đúng ô |
| CH-TB-05 | Hộp xác nhận xoá | Sắp xoá đối tượng nào |
| CH-TB-06 | Không xoá được vì đang được dùng | Còn được dùng ở đâu; gợi ý Ngừng hoạt động |
| CH-TB-07 | Số tiền không hợp lệ | Phải là số nguyên đồng, không âm |
| CH-TB-08 | Huỷ form khi đã nhập dở | Thay đổi chưa lưu sẽ mất; hỏi ở lại hay bỏ |
| CH-TB-09 | Danh sách rỗng thật | Chưa có dữ liệu; có thể thêm hoặc *Thêm từ hệ thống* (nếu có quyền) |
| CH-TB-10 | Không có kết quả theo tìm/lọc | Không khớp; có thể bỏ bộ lọc. Khác CH-TB-09 |
| CH-TB-11 | Mở bản ghi đã bị xoá hoặc không thuộc phạm vi của mình | Bản ghi không còn tồn tại |
| CH-TB-12 | Mã (hoặc liên kết) trùng | Mã này đã có trong đơn vị; nêu mã |
| CH-TB-13 | *(Không dùng, giữ mã)* | — |
| CH-TB-14 | Nhập xong, mọi dòng hợp lệ | Đã thêm N bản ghi |
| CH-TB-15 | Nhập xong, có dòng lỗi | Đã thêm N, M dòng lỗi chưa thêm; nút **Tải dòng lỗi** |
| CH-TB-16 | Lỗi cả tệp (sai định dạng, thiếu cột bắt buộc, quá lớn) | Không có gì được thêm; nêu lý do |
| CH-TB-17 | *Thêm từ hệ thống* không còn bản nào để thêm | Đơn vị đã có đủ bản mẫu |

### Luật chung của Pha 2 (`P2-BR`)

Áp cho tám menu Pha 2 (`quy-trinh-san-xuat`, `quy-dinh-dich-benh`, `mua-vu`, `ke-hoach-san-xuat`, `ke-hoach-chi-phi`, `cong-viec`, `nhat-ky-dich-benh`, `du-bao-san-luong`). Luật `CH-BR` ở trên vẫn đúng với Pha 2 trừ chỗ bảng này nói khác. Mã `P2-BR` đã cấp không dùng lại.

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| P2-BR-01 | Mọi dữ liệu thuộc một đơn vị (tenant) của Core; đơn vị khác không thấy | Như bản ghi không tồn tại | Quy ước Core |
| P2-BR-02 | Ô có dấu `*` ở nguồn là **bắt buộc**; thiếu thì không lưu | P2-TB-02 | Nguồn |
| P2-BR-03 | Bản ghi đang được dùng (quy trình có mùa vụ; quy định có mùa vụ chọn…) không xoá được; xoá là xoá mềm | P2-TB-03 | Quy ước Core; "đang được dùng" nghĩa là gì: từng menu |
| P2-BR-04 | Thiếu `read` của tài nguyên: không thấy menu, địa chỉ bị chặn; thiếu quyền thao tác: nút ẩn | Theo Core | Quy ước Core |
| P2-BR-05 | Tìm theo tên không phân biệt dấu và hoa thường | — | Quy ước Core |
| P2-BR-06 | Tên trạng thái, tên nút lấy **đúng chữ ở nguồn**; chỗ nguồn viết hai kiểu ("Dừng"/"Ngừng hoạt động") spec ghi kiểu của từng màn | — | Nguồn |
| P2-BR-07 | Tài khoản **gắn một nông hộ** chỉ thấy và chỉ ghi dữ liệu **của nông hộ đó** (công việc của vườn hộ, nhật ký của hộ, số dự báo của hộ, mùa vụ có vườn của hộ); tài khoản không gắn nông hộ thấy mọi nông hộ trong đơn vị theo quyền vai trò. Cùng luật với `CH-BR-13` | Dữ liệu hộ khác: như bản ghi không tồn tại | Người dùng 28/11/2026; phần còn lại GĐ P2-Q02 |
| P2-BR-08 | Nông hộ chỉ làm việc trong mùa vụ của nhóm mình; một tài khoản nông hộ gắn **một** nông hộ | — | GĐ P2-Q01, Q02 |

### Thông báo chung của Pha 2 (`P2-TB`)

Chỉ ghi **ý nghĩa**; câu chữ và khoá dịch do `design-expert` khai ở spec màn, mã lỗi thuộc catalog. Các tệp menu Pha 2 trỏ tới mã ở đây.

| # | Tình huống | Người dùng cần hiểu điều gì |
| --- | --- | --- |
| P2-TB-01 | Lưu, cập nhật, chuyển trạng thái thành công | Việc đã làm xong; nêu tên đối tượng |
| P2-TB-02 | Ô bắt buộc trống, sai kiểu, sai ngày, quá độ dài, hoặc Xuất bản/Khởi chạy còn thiếu điều kiện | Ô nào còn thiếu hay sai và sai ở đâu; chưa lưu gì (Xuất bản nêu **mọi** chỗ thiếu một lượt) |
| P2-TB-03 | Xoá bị chặn vì đang được dùng | Đang được dùng ở đâu (nêu tối đa 5 tên); gợi ý Dừng/Ngừng hoạt động thay vì xoá |
| P2-TB-04 | Bản ghi đã bị người khác xoá, sửa hay đổi trạng thái sau lúc mở (hai người cùng thao tác) | Thao tác **không** thực hiện; tải lại để thấy hiện trạng |
| P2-TB-05 | Thao tác không hợp với trạng thái hiện tại (sửa mùa vụ đã đóng, duyệt việc đã Hoàn thành, xuất bản khi không có thay đổi, dừng quy trình không Hoạt động…) | Trạng thái hiện tại là gì và vì sao không làm được |

## 5. Vai trò gợi ý

Vai trò là **dữ liệu** do đơn vị tạo ở màn Vai trò của Core, **không seed sẵn** (ADR-0176 quyết định 2.3). Gợi ý cấp quyền, **chưa duyệt**:

| Vai trò | Cấp |
| --- | --- |
| **Quản trị đơn vị** | Tài khoản toàn quyền của đơn vị (cờ bypass của Core) |
| **Quản lý danh mục** | Mọi tài nguyên danh mục Pha 1 đủ thao tác |
| **Cán bộ kỹ thuật** | `read` danh mục; tổ chức (`production-groups`, `households`, `plots`, `management-boards`) đủ thao tác; công việc, nhật ký dịch bệnh (Pha 2) |
| **Kiểm soát nội bộ** | Pha 6 kiểm soát nội bộ đủ thao tác kể cả `lock`, `cancel`, `perform`; `read` tổ chức |
| **Quản lý kho** | Pha 3–5 theo `_chung-kho` (BA Pha 3–5) |
| **Nông hộ** | Tài khoản **liên kết nông hộ** (CH-BR-13); chỉ `read` hồ sơ, vườn, nhóm; tạo nhật ký, công việc phát sinh, yêu cầu cấp phát, yêu cầu bán hàng **của hộ mình** (quyền cụ thể ở menu các pha đó) |

Vai trò theo phạm vi nhóm sản xuất (kho cấp nhóm…): ⏳ P1-Q07 — bản đầu **không** giới hạn người dùng nhân viên theo nhóm.

## 6. ERD sơ bộ

📐 Chỉ **khoá và quan hệ** của Pha 1 và Pha 6; cột chi tiết ở mục *Dữ liệu* của tệp menu sở hữu bảng. Pha 2 và 3–5 vẽ ERD riêng ở tệp menu hoặc README của BA đó; ô gọi tên chỉ để nối. Quy ước chung mọi bảng: `id` uuid v7 ứng dụng sinh; `tenant_id` id trần, không khoá ngoại tới `core.tenant`; năm cột kiểm toán và xoá mềm; `code` duy nhất theo đơn vị (xoá mềm không giữ mã). Tên bảng là gợi ý, chốt khi thi công. **Đơn vị hành chính và thư viện danh mục mẫu không phải bảng** (tệp JSON nhúng trong mã module, [ADR-0178](../../docs/adr/0178-nhanh-du-an-don-vi-hanh-chinh-va-thu-vien-danh-muc-mau-la-tep-json-nhung-trong-module-api-chi-doc-don-vi-sao-chep-mang-library-key.md)): bản ghi có địa chỉ lưu **năm cột** `province_code`, `province_name`, `ward_code`, `ward_name`, `address_detail` (máy chủ điền tên); bảng danh mục có thêm `source` (`ENTERPRISE`/`INHERITED`) và `library_key`.

```mermaid
erDiagram
    crop_group ||--o{ crop_species : "gồm loài"
    crop_species ||--o{ crop_variety : "có giống"
    crop_species ||--o{ agri_product : "có sản phẩm"

    active_ingredient ||--o{ pesticide_ingredient : "hoạt chất của"
    pesticide ||--o{ pesticide_ingredient : "chứa"
    pesticide ||--o{ pesticide_target : "đối tượng phòng trừ"
    active_ingredient ||--o{ fertilizer_ingredient : "thành phần của"
    fertilizer ||--o{ fertilizer_ingredient : "chứa"
    input_supplier ||--o{ pesticide : "cung cấp"
    input_supplier ||--o{ fertilizer : "cung cấp"
    pathogen |o--o{ disease : "gây ra"
    disease_location |o--o{ disease : "vị trí"
    disease }o--o{ crop_species : "loài mắc bệnh"
    price_bank_item }o--|| material : "giá của vật tư (đa hình theo loại)"

    production_group }o--|| crop_species : "loài chính"
    production_group }o--o| agri_product : "sản phẩm chính"
    production_group ||--o{ household : "có nông hộ"
    production_group ||--o{ management_board_member : "có ban quản lý"
    household ||--o{ plot : "có vườn ao chuồng"
    household |o--o| app_user : "tài khoản đăng nhập (id trần, core)"
    app_user ||--o{ management_board_member : "thành viên (id trần)"

    question_group ||--o{ question_set_group : "được dùng trong bộ"
    question_set ||--|{ question_set_group : "gồm nhóm"
    question_set_group ||--|{ question_set_item : "gồm câu hỏi"
    question ||--o{ question_set_item : "được dùng"
    question ||--o{ question_option : "có đáp án"
    question_set ||--o{ control_plan : "áp dụng cho"
    control_plan ||--o{ control_plan_assessor : "người phụ trách (id trần)"
    control_plan ||--|{ control_assessment : "mỗi nông hộ một phiếu"
    household ||--o{ control_assessment : "được đánh giá"
    control_assessment ||--o{ control_assessment_answer : "trả lời (bản chụp câu hỏi)"

    system_notice ||--o{ notice_log : "mỗi lần gửi tới một người"
```

**Chỗ cần backend/architect quyết** (không phải nghiệp vụ): (1) `price_bank_item` trỏ **đa hình** tới năm loại vật tư (cột loại + id, không khoá ngoại được — hoặc năm bảng giá); (2) địa chỉ năm cột như trên (ADR-0178; không `province_id`/`ward_id` kiểu `uuid`); (3) `question_set_item` và `control_assessment_answer` giữ **bản chụp** nội dung câu (⏳ P6-Q05); (4) lọc theo dòng cho tài khoản nông hộ (CH-BR-13, [ADR-0179](../../docs/adr/0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md)): cột `household_id` trên mọi bảng có chủ thể nông hộ (`IHouseholdOwned`), cột `production_group_id` trên bảng cấp nhóm (`IProductionGroupOwned`) — các pha khác theo cùng cột.

## 7. Giả định còn mở — người dùng chưa duyệt, KHÔNG chặn thi công

Mỗi giả định là **đề xuất mặc định đơn giản nhất** BA đã viết vào spec (người dùng chốt 28/11/2026: mọi câu còn mở lấy đề xuất mặc định). Người dùng đổi một giả định thì sửa mục có `⏳ <mã>` tương ứng. Cột *Giả định* là tóm tắt; **nội dung đầy đủ, lý do, phương án khác nằm ở mục có mã đó trong tệp menu** (nguồn duy nhất). Số giả định còn mở: **Pha 1 = 28 · Pha 6 = 22 · Pha 2 = 29 · Pha 3–5 = 54 · tổng 133** (gồm cả mục 7.5).

**Đáng xem lại khi thử tay (Pha 1, 6):** P1-Q07 (phạm vi dữ liệu nông hộ/nhân viên) · P1-Q21 (cách nông hộ vào nhóm, bản đầu không mời/QR) · P1-Q23 (khảo sát thực địa ngoài phạm vi) · P1-Q20 (kinh/vĩ độ, ảnh nhóm bắt buộc) · P6-Q09 (thực hiện đánh giá: nguồn không có màn) · P6-Q12/Q13 (người nhận, lịch gửi thông báo).

### 7.1 Pha 1

| Mã | Câu | Giả định |
| --- | --- | --- |
| P1-Q07 | Ngữ cảnh *nhóm sản xuất* ở thanh đầu và phạm vi dữ liệu của người dùng | không có ngữ cảnh nhóm và không giới hạn phạm vi dữ liệu theo nhóm ở bản đầu: mọi người dùng có quyền xem một màn thì thấy dữ liệu mọi nhóm trong đơn vị; mỗi màn có ô lọc *Nhóm sản xuất*. Màn *Thông tin nhóm sản xuất* = chi tiết… |
| P1-Q08 | *Loại tài khoản* và *Đối tượng* người dùng có cần không? | bỏ *Loại tài khoản* và *Đối tượng*; chỉ dùng vai trò của Core. Phần nghiệp vụ duy nhất ghi lại: gợi ý bộ vai trò (không seed sẵn), ví dụ *Quản lý kho*, *Kỹ thuật*, *Ban quản lý*. *Kênh bán hàng*, *Ban ICS*: ngoài phạm vi (nguồn… |
| P1-Q09 | Mã của bản ghi: nhập tay hay hệ thống sinh? Có duy nhất không? | nhập tay, bắt buộc, độ dài ≤ 50, duy nhất trong đơn vị (không phân biệt hoa/thường, bỏ khoảng trắng hai đầu, trong số bản ghi chưa xoá). Đơn vị khác dùng lại mã được. Bản *DN kế thừa* mang mã gốc. Không sinh tự động ở bản đầu. |
| P1-Q10 | Xoá và ngừng hoạt động | có hai thao tác: Ngừng hoạt động (cờ *Hoạt động* tắt; bản ghi không hiện ở ô chọn của form mới, nhưng chứng từ cũ vẫn hiện tên) và Xoá (xoá mềm, chỉ khi bản ghi chưa được dùng: chưa có bản ghi nào ở danh mục/chứng từ khác trỏ… |
| P1-Q11 | Nhập/xuất tệp của danh mục | đúng theo nút nguồn có ở từng menu; nhập theo khuôn Core: chỉ thêm mới, không có bước kiểm trước, dòng đúng ghi, dòng lỗi trả về một tệp .xlsx; dòng trùng mã với bản ghi chưa xoá là dòng lỗi (không ghi đè); cột tệp = các trường… |
| P1-Q12 | Độ dài và kiểu từng ô của form danh mục (trường đã đọc từ giao diện) | Độ dài và kiểu mỗi ô là khởi điểm ở mục *Dữ liệu* của tệp menu, chốt khi thi công: số ngày là số nguyên ≥ 0; hàm lượng là số ≥ 0; một hoạt chất/thành phần không lặp hai dòng trong một vật tư; dòng bảng con thiếu ô bắt buộc thì… |
| P1-Q13 | Các danh sách giá trị cố định: là hằng số hay danh mục sửa được? | hằng số cố định, giá trị lấy đúng nguồn, nhãn tiếng Việt; không có màn quản lý. Riêng *Tình trạng kiểm soát*: ô văn bản tự do ≤ 100 ký tự cho tới khi người dùng cho biết giá trị. |
| P1-Q15 | Nhóm nuôi trồng → Loài → Giống → Sản phẩm | (a) một loài thuộc một nhóm; (b) giống thuộc một loài (nhóm suy ra từ loài); (c) mỗi dòng sản phẩm gồm Mã, Tên, Đơn vị tính, một loài nhiều sản phẩm; (d) cùng một danh mục loài, hiển thị "Loài cây trồng" khi lĩnh vực Trồng trọt. |
| P1-Q17 | Dịch bệnh — Tác nhân — Loài mắc bệnh — Vị trí gây bệnh | dịch bệnh chọn một tác nhân, nhiều loài mắc bệnh; *Vị trí gây bệnh* là danh mục độc lập, không gắn dịch bệnh (Pha 2 chọn khi ghi nhận). Tác nhân thuộc một nhóm tác nhân cố định (Q13) và một lĩnh vực. |
| P1-Q18 | Doanh nghiệp vật tư đầu vào: có màn quản lý riêng không, gồm những gì? | thêm một danh mục Doanh nghiệp vật tư đầu vào vào nhóm *Danh mục về vật tư* theo đúng khuôn danh mục chung (mã, tên, địa chỉ chữ, điện thoại, mã số thuế đều tuỳ chọn trừ mã/tên, nguồn dữ liệu, Hoạt động; không có *Thêm từ hệ… |
| P1-Q19 | Ngân hàng giá (vật tư và nhân công) | (a) một giá hiện hành cho mỗi vật tư, sửa đè, không lưu lịch sử; (b) mỗi vật tư một giá (doanh nghiệp suy ra từ vật tư); đơn giá là số nguyên đồng ≥ 0; (c) thẻ Nhân công: chưa làm cho tới khi người dùng nêu trường; (d) chỉ tham… |
| P1-Q20 | Nhóm sản xuất: trường và các số tính ra | (a) một lĩnh vực, một loài, một tiêu chuẩn (tuỳ chọn); (b) *Chế độ công khai* chỉ là nhãn (không đổi ai thấy gì ở bản đầu); (c) *Số lượng nông hộ* = số nông hộ trạng thái Hoạt động của nhóm (tính); *Tổng diện tích* = tổng diện… |
| P1-Q21 | Nông hộ vào nhóm bằng cách nào; một hộ thuộc mấy nhóm? | nhân viên/ban quản lý tạo nông hộ trực tiếp trong nhóm (hoặc chọn nông hộ có sẵn của đơn vị chưa thuộc nhóm nào); trạng thái chỉ Hoạt động / Ngừng hoạt động; không mời, không QR, không duyệt ở bản đầu; trường nông hộ: Mã (nhập… |
| P1-Q22 | Ban quản lý | Ban quản lý là danh sách thành viên ban quản lý của một nhóm: mỗi dòng gồm một nông hộ của nhóm + Loại vai trò + Vai trò (chữ gõ tự do ≤ 50 cho cả hai cho tới khi biết danh sách giá trị); một nông hộ tối đa một vai trò trong một… |
| P1-Q23 | Vườn / ao / chuồng | (a) Tên, Diện tích (ha, thập phân tối đa 4 chữ số, > 0), Địa chỉ (Tỉnh, Xã, chi tiết), Năng lực sản xuất (tấn/ha, tuỳ chọn), Nông hộ, Hoạt động; không có trường *Loại* và không có mã (nguồn không có); (b) không có toạ độ/ranh… |

### 7.2 Pha 6

| Mã | Câu | Giả định |
| --- | --- | --- |
| P6-Q01 | Cấu trúc bộ câu hỏi: nhóm → câu hỏi, dùng lại thế nào | nhóm trong bộ chọn từ danh mục Nhóm câu hỏi, câu trong nhóm chọn từ ngân hàng câu hỏi; một câu hỏi/nhóm dùng được trong nhiều bộ; thứ tự nhóm và câu sắp xếp được và lưu theo bộ. Mỗi bộ cần ≥ 1 nhóm, mỗi nhóm ≥ 1 câu hỏi mới lưu… |
| P6-Q02 | Loại câu hỏi và đáp án | *Thang điểm* chạy **1 đến 10** (theo nguồn VNPT) và **được chấm** (P6-Q19); *Chọn nhiều* đúng khi tập đáp án chọn đúng bằng tập đáp án đúng; *Văn bản tự do* không chấm; câu không bật đáp án đúng không chấm; mỗi câu chọn tối thiểu 2, tối đa 10 đáp án |
| P6-Q03 | Ba điểm nhỏ còn lại của cách tính điểm (công thức đã đọc từ giao diện) | YES = trả lời đúng đáp án đúng, N/A = người đánh giá đánh dấu *Không áp dụng*; trọng số nhóm nhập % mỗi nhóm, tổng phải 100%; *theo mức độ*: trọng số mức cố định (P6-Q18); điểm làm tròn 2 chữ số, *Đạt* khi ≥ ngưỡng đạt (%) |
| P6-Q04 | Ngưỡng đạt và ý nghĩa của kết quả | *Đạt* khi điểm% ≥ ngưỡng; ngưỡng nguyên 0–100; kết quả chỉ ghi nhận (Đạt/Không đạt), không tự kích hoạt hành động nào. |
| P6-Q05 | Sửa câu hỏi/bộ câu hỏi sau khi đã được dùng | bộ câu hỏi đã gắn vào một kế hoạch đã chốt (hoặc đã có đánh giá) thì khoá nội dung (nhóm, câu, ngưỡng, cách tính); chỉ đổi Hoạt động/Ngừng hoạt động và ghi chú; muốn đổi nội dung thì tạo bộ mới. Sửa một câu hỏi trong ngân hàng… |
| P6-Q06 | Nhập/xuất câu hỏi và bộ câu hỏi | Xuất câu hỏi và bộ câu hỏi theo khuôn P1-Q11; Nhập câu hỏi: mỗi dòng một câu, cột Mã câu hỏi, Nội dung, Loại, Hướng dẫn chấm, Đáp án 1…10, Đáp án đúng (số thứ tự, cách nhiều đáp án bằng dấu ;); chỉ thêm mới, trùng mã là dòng lỗi. |
| P6-Q07 | Trạng thái và luồng của kế hoạch kiểm soát nội bộ | *Lưu nháp* → Mới; *Chốt kế hoạch* → Chờ đánh giá (từ đây khoá bộ câu hỏi, tần suất, danh sách nông hộ; chỉ sửa ghi chú); nhân viên phụ trách mở phiếu đầu tiên → Đang đánh giá; mọi phiếu của nông hộ xong → Hoàn thành; Hủy được ở… |
| P6-Q08 | Kế hoạch: tần suất, phụ trách, danh sách nông hộ | *Tần suất* chỉ là nhãn, không tự sinh lặp lại, *Tái đánh giá* không gắn kế hoạch cũ; phụ trách = một hoặc nhiều người dùng của đơn vị (bắt buộc ≥ 1); nông hộ chọn từ mọi nhóm của đơn vị (≥ 1, mỗi nông hộ tối đa một lần trong một… |
| P6-Q09 | Thực hiện đánh giá (nguồn không có màn) | với mỗi nông hộ trong kế hoạch đã chốt có một phiếu đánh giá (*Chưa làm* / *Đang làm* / *Đã hoàn thành*). Người phụ trách của kế hoạch mở phiếu trên web, trả lời từng câu của bộ, lưu nháp hoặc hoàn thành; hoàn thành thì hệ thống… |
| P6-Q10 | Sau khi đánh giá: không đạt thì sao; *Khảo sát thực địa* ở Pha 1 | bản đầu không có luồng khắc phục sau đánh giá: chỉ xem kết quả theo kế hoạch và theo nông hộ (điểm%, Đạt/Không đạt, ngày); *Khảo sát thực địa* trên nông hộ ngoài phạm vi (P1-Q23). Không gửi thông báo tự động. |
| P6-Q12 | Thông báo gửi cho ai | Ba kiểu thống nhất `ALL` (tất cả người dùng *Hoạt động* của đơn vị), `ROLE` (theo ≥ 1 vai trò), `USER` (theo ≥ 1 người dùng) — theo [ADR-0181](../../docs/adr/0181-nhanh-du-an-thong-bao-he-thong-gui-ngay-qua-inotificationpublisher-cung-giao-dich-khong-outbox-hen-gio-de-sau-khu-thong-bao-fe-a16-dung-o-core.md) quyết định 2.2; bỏ kiểu *Khác* (nhập tay email/SĐT) và *theo doanh nghiệp liên kết* |
| P6-Q13 | Lịch gửi, loại thông báo, lịch sử | (a) **Chỉ Gửi ngay**: không hẹn giờ, không định kỳ (ADR-0181 quyết định 5.1); (b) lịch sử chỉ `SYSTEM`/`IN_APP`/`SUCCESS`, không thông báo nghiệp vụ; (c) nội dung chữ thuần ≤ 1.000 ký tự, **không đính kèm** (THT-BR-07 hoãn); (d) quyền *Gửi* là thao tác riêng `send` |
| P6-Q14 | Trang chủ hiển thị gì | **Chốt đúng 11 chỉ số** của dashboard đơn vị (`trang-chu/` TC-US-02), chỉ lấy từ Pha 1–5, mỗi chỉ số có pha và tài nguyên nguồn; thay *tồn kho thấp* bằng *phiếu nhập chờ kho nhận duyệt*; không chỉ số Pha 6 |
| P6-Q15 | Dashboard cấu hình theo tài khoản hay cố định | **Cố định theo hình**: dashboard đơn vị / trang Nông hộ / trang chào Core; khối chỉ hiện khi có quyền Xem tài nguyên nguồn; người dùng không tự cấu hình |

### 7.3 Pha 2 (BA Pha 2)

| Mã | Câu | Giả định |
| --- | --- | --- |
| P2-Q02 | Mùa vụ thuộc nhóm nào; người dùng thấy dữ liệu nhóm nào? | mùa vụ có ô chọn Nhóm sản xuất (bắt buộc) trong form; loài, lĩnh vực, sản phẩm chính điền từ nhóm; mọi người dùng của đơn vị thấy mùa vụ/công việc của mọi nhóm, lọc được theo nhóm. Lý do: Core chỉ có chọn đơn vị lúc đăng nhập,… |
| P2-Q04 | Điều kiện chuyển trạng thái mùa vụ | Khởi tạo → Trong mùa vụ bằng Khởi chạy · Trong mùa vụ → Hoàn thành bằng nút Hoàn thành (chặn khi còn việc Bắt buộc chưa xong) · Khởi tạo hoặc Trong mùa vụ → Đã huỷ bằng nút Huỷ kèm lý do · Hoàn thành và Đã huỷ là cuối, không quay… |
| P2-Q05 | Bấm "Khởi chạy" thì hệ thống làm gì? | Khởi chạy làm một lần, trong một giao dịch: (1) đổi trạng thái sang Trong mùa vụ; (2) chốt phiên bản quy trình; (3) sinh công việc theo quy trình cho từng vườn (xem Q11); (4) sinh kế hoạch sản xuất và kế hoạch chi phí (Q22, Q23).… |
| P2-Q06 | Gắn nông hộ, vườn vào mùa vụ: mức nào, chồng mùa vụ, đổi sau khởi chạy | sau khi lưu, mùa vụ Khởi tạo có phần "Nông hộ & vườn": liệt kê nông hộ và vườn của nhóm, chọn từng vườn (công việc phát sinh cũng giao ở mức vườn — xem Q14); cần ≥ 1 vườn mới Khởi chạy; sau khởi chạy không đổi; một vườn không… |
| P2-Q07 | Mùa vụ đã khởi chạy còn sửa, xoá được gì? | Khởi tạo: sửa mọi ô, xoá được · Trong mùa vụ: chỉ sửa *Ngày kết thúc dự kiến*, *Thời gian thu hoạch dự kiến*, *Ghi chú*; không xoá (chỉ Huỷ) · Hoàn thành / Đã huỷ: chỉ xem. Lý do: đổi quy trình, vườn giữa chừng làm sai công việc… |
| P2-Q08 | Chọn quy trình cho mùa vụ: lọc ra sao, phiên bản nào? | ô Quy trình chỉ liệt kê quy trình Hoạt động, cùng loài với mùa vụ (nếu quy trình có chọn giống thì cùng giống; nếu có khu vực thì khu vực mùa vụ nằm trong đó); *Tiêu chuẩn sản xuất* của mùa vụ lấy từ quy trình (ô không gõ tay,… |
| P2-Q09 | "Sản lượng dự kiến" của mùa vụ (và của quy trình) tính thế nào? | *Sản lượng dự kiến* của quy trình là năng suất trên một ha (đơn vị chọn từ danh mục, ví dụ tấn/ha); của mùa vụ = năng suất quy trình × tổng diện tích các vườn tham gia; không nhập tay. Lý do: nhóm sản xuất ở nguồn cũng có "năng… |
| P2-Q10 | Các ràng buộc về ngày của mùa vụ | bắt đầu ≤ kết thúc dự kiến (bằng nhau được); thu hoạch dự kiến nằm trong [bắt đầu, kết thúc dự kiến]; ngày cuối khởi chạy nằm trong [bắt đầu, kết thúc dự kiến] — tức cho phép khởi chạy trễ sau ngày bắt đầu đến hạn đó, và khởi… |
| P2-Q11 | Công việc theo quy trình sinh ra khi nào, cho ai, ngày nào? | khi Khởi chạy, mỗi công việc mẫu × mỗi vườn của mùa vụ = một dòng công việc; ngày dự kiến = ngày bắt đầu mùa vụ + số ngày tương đối của công việc mẫu (xem Q19); dòng sao chép tên, hướng dẫn, cờ, vật tư, định mức từ công việc mẫu,… |
| P2-Q12 | Vòng đời của công việc; "Quá hạn" là gì? | Chưa thực hiện (trạng thái đầu, chưa thấy ở nguồn) → nông hộ báo xong → Chờ duyệt → Hoàn thành hoặc Yêu cầu làm lại → làm lại, báo lại → Chờ duyệt. Quá hạn là trạng thái tự tính (ngày dự kiến đã qua mà chưa Hoàn thành), không… |
| P2-Q13 | Ba cờ của công việc nghĩa là gì? | Cần phê duyệt = báo xong thì qua Chờ duyệt, người có quyền Phê duyệt duyệt hoặc yêu cầu làm lại (bắt buộc ghi lý do; người duyệt khác người báo); không có cờ thì báo xong là Hoàn thành. Cần kỹ thuật kiểm tra = nhãn nhắc kỹ thuật… |
| P2-Q14 | Công việc phát sinh: ai tạo, khi nào phải duyệt, lý do | người của nhóm tạo cho mùa vụ Trong mùa vụ, chọn ≥ 1 vườn; người quản lý tạo không cần duyệt. Nếu nông hộ tự tạo (Q01 chọn b/c) và quy trình bật cờ thì việc ở trạng thái chờ duyệt phát sinh (chưa được làm) tới khi duyệt. 14 lý do… |
| P2-Q15 | Báo hoàn thành thì khai báo gì? | ngày thực hiện (không ở tương lai) + ghi chú + tệp/ảnh đính kèm (tuỳ chọn). Không khai vật tư thực dùng, giờ công thực tế ở bản đầu. Lý do: chưa có chi phí thực tế (Q24) nên chưa cần. |
| P2-Q16 | Vật tư của công việc có nối với cấp phát kho không? | công việc chỉ ghi nhu cầu vật tư (nhu cầu = định mức × diện tích vườn); không tự sinh phiếu; yêu cầu cấp phát tạo riêng ở Pha 3. |
| P2-Q17 | Công việc sửa, xoá được khi nào? | không có xoá công việc ở bản đầu · việc phát sinh chưa Hoàn thành: sửa được · việc theo quy trình chưa Hoàn thành: chỉ sửa *Ngày dự kiến* · việc Hoàn thành: không sửa. |
| P2-Q19 | Số ngày của công việc trong quy trình; "Lặp lại theo chu kỳ" | ngày thứ 1 = ngày bắt đầu mùa vụ; "n ngày" của giai đoạn = từ ngày bắt đầu sớm nhất tới ngày kết thúc muộn nhất của công việc con; Tổng số ngày = tới ngày kết thúc muộn nhất của mọi công việc; không làm "Lặp lại theo chu kỳ" ở… |
| P2-Q20 | Phiên bản, xuất bản, sửa sau xuất bản, dừng, xoá, đổi cấp | Lưu nháp cần đủ năm ô *; Xuất bản cần thêm ≥ 1 công việc, mọi tầng có tên · lần xuất bản đầu → phiên bản 1, Hoạt động · sửa quy trình Hoạt động = tạo bản nháp mới, xuất bản → n+1, mùa vụ đang chạy giữ phiên bản cũ; "Lịch sử phiên… |
| P2-Q21 | "Thư viện" quy trình là gì? | Thư viện = kho quy trình mẫu của hệ thống (không thuộc đơn vị nào), chỉ đọc; nút "Sao chép" lấy một mẫu về thành bản nháp trong đơn vị. Lưu ý cho architect: dữ liệu không có tenant. |
| P2-Q22 | Kế hoạch sản xuất sinh từ đâu? | mỗi mùa vụ đúng một kế hoạch, tự sinh khi Khởi chạy, tên mặc định = tên mùa vụ; số nông hộ, vườn, diện tích tính từ mùa vụ; Xem chi tiết chỉ đọc (quy trình, vườn, công việc theo giai đoạn). Lọc thời gian: hiện nếu khoảng ngày của… |
| P2-Q23 | Kế hoạch chi phí sinh từ đâu, cập nhật khi nào? | như Q22 — một kế hoạch/mùa vụ, tự sinh khi Khởi chạy; dự toán chốt lúc Khởi chạy, không đổi khi đơn giá hay công việc phát sinh đổi sau đó. |
| P2-Q24 | Tổng dự toán tính thế nào? Có cần chi phí thực tế? | vật tư = định mức/ha × diện tích vườn × đơn giá trong Ngân hàng giá tại lúc Khởi chạy (thiếu đơn giá: tính 0, đánh dấu "thiếu đơn giá", không chặn khởi chạy); nhân công = định mức giờ/ha × diện tích × đơn giá giờ của loại chi phí… |
| P2-Q25 | Quy định xử lý dịch bệnh dùng để làm gì? Tệp đính kèm ra sao? | quy định chỉ để tra cứu: mùa vụ chọn (tuỳ chọn), nhật ký dịch bệnh hiện ra quy định cùng bệnh để tham khảo; không tự sinh công việc hay cảnh báo. Quy định Ngừng hoạt động không chọn được cho mùa vụ mới; đang được mùa vụ chọn thì… |
| P2-Q26 | Nhật ký dịch bệnh: ai ghi, ghi những gì | người của nhóm ghi: Mùa vụ*, Nông hộ*, Vườn* (thuộc mùa vụ và nông hộ đó), Dịch bệnh dịch hại*, Thời gian ghi nhận* (không ở tương lai, không trước ngày bắt đầu mùa vụ), Mô tả, Tệp/ảnh. Chưa có mức độ, tác nhân, vị trí gây hại,… |
| P2-Q27 | Nhật ký ↔ yêu cầu cấp phát vật tư (liên Pha 3) | từ nhật ký có nút Yêu cầu cấp phát vật tư mở phiếu Pha 3 điền sẵn nông hộ, vườn, mùa vụ; trạng thái nhật ký = trạng thái phiếu gần nhất (chưa có phiếu = Không yêu cầu); đã có phiếu Chờ phê duyệt thì không tạo thêm; bị Từ chối thì… |
| P2-Q28 | Kỳ dự báo: loại kỳ, ràng buộc ngày, tên kỳ | loại kỳ chỉ là nhãn, ngày nhập tay cho mọi loại (không ép độ dài); ngày kết thúc ≥ bắt đầu; kỳ nằm trong [bắt đầu, kết thúc dự kiến] của mùa vụ; các kỳ cùng mùa vụ không chồng nhau; chỉ mùa vụ Khởi tạo / Trong mùa vụ được thêm… |
| P2-Q29 | Ai nhập sản lượng dự báo, mức nào, đơn vị, thẻ tổng | mỗi kỳ, mỗi nông hộ một số (≥ 0, người của nhóm nhập thay nếu Q01 chọn a), tổng kỳ = cộng; ghi đè (không lưu lịch sử; Core có nhật ký hoạt động); đơn vị = đơn vị tính của sản phẩm chính. Thẻ: *Tổng nông hộ* = số nông hộ có dự báo… |
| P2-Q30 | Trạng thái kỳ, đóng kỳ, nối với kế hoạch thu mua | Chưa diễn ra / Đang diễn ra tự tính theo ngày; Đã đóng = bấm "Đóng kỳ", không mở lại · Chưa diễn ra: sửa mọi ô · Đang diễn ra: sửa *Ngày kết thúc* và dự báo · Đã đóng: chỉ xem · không xoá kỳ. |
| P2-Q31 | Trùng tên | tên quy trình và tên quy định không trùng trong cùng đơn vị (không phân biệt hoa thường/dấu); tên mùa vụ không trùng trong cùng nhóm; tên công việc, kỳ dự báo, nhật ký cho trùng. Lý do: quy trình/quy định/mùa vụ được chọn từ danh… |
| P2-Q34 | Các thao tác phụ thấy trong bảng quyền nhưng chưa thấy trên màn: làm không? (mới) | không làm các thao tác này ở bản đầu, trừ "Lịch sử phiên bản" của quy trình (đã nằm trong Q20). Lý do: không có luật nào để viết ra, và nhiều thao tác phụ thuộc ứng dụng nông hộ (Q01). |
| P2-Q35 | Khối "Nông hộ và vườn" trong form mùa vụ (đồng bộ spec màn 55) | Form Thêm/Sửa mùa vụ Khởi tạo **có khối chọn vườn**; Khởi chạy ngay từ form cần ≥ 1 vườn, nếu chưa chọn thì không lưu, không khởi chạy; **vẫn có** thao tác gán riêng ở chi tiết (`assign`). Thay cho ý "gắn là thao tác riêng sau khi lưu" của P2-Q06 (mức chọn vẫn là vườn) |
| P2-Q36 | Tệp đính kèm của quy định dịch bệnh (đồng bộ card `disease-regulations`) | Bản đầu **không có tệp đính kèm**: ≥ 1 tệp chưa bắt buộc, form và hộp xem không có khối tệp; mô tả vẫn bắt buộc. Khi hợp đồng tệp có thì quay lại các AC đánh dấu 📐 (QD-AC-01.3, 01.5, 01.6, 03.5) |
| P2-Q37 | Mô hình quy trình: bản đang soạn + phiên bản đã xuất bản; Nhân bản; xem lại phiên bản (đồng bộ card `production-processes`) | Quy trình có **một bản đang soạn** và 0..n **phiên bản đã chụp**; sửa quy trình Hoạt động/Dừng hoạt động thì hiện nhãn "Chưa xuất bản", trạng thái giữ nguyên; Dừng hoạt động sửa rồi xuất bản lại thì thành Hoạt động (cách duy nhất bật lại); mỗi phiên bản xem lại được, chỉ đọc, không so sánh; **Nhân bản có** (quyền Thêm, tên "… (bản sao)"). Thay P2-Q34 ở phần Nhân bản |
| P2-Q38 | Thư viện quy trình mẫu (đồng bộ card) | Xem mẫu cần `library`; Sao chép cần **`library` và `create`** và đơn vị **đã có loài của mẫu** (chưa có hay đang ngừng thì không tạo, báo thiếu loài); bản nháp có loài của đơn vị, khu vực = mọi tỉnh, tên bỏ hậu tố "(mẫu)", **mẫu không mang vật tư** |
| P2-Q39 | Loại chi phí nhân công | Chữ tự do ≤ 100 ký tự, không phải danh mục (nguồn chưa rõ). Đổi sang danh mục khi người dùng cung cấp |
| P2-Q40 | Đơn vị cơ sở của công việc | Theo card quy trình: lấy theo **loài** (cây, công, gốc, ha, m²), chỉ đọc; **không** cố định "ha" (nguồn VNPT ghi "ha"). Áp cho công việc mẫu, công việc phát sinh, định mức nhân công và vật tư |
| P2-Q41 | Hai cờ Bắt buộc / Cần kỹ thuật kiểm tra cho việc phát sinh của nông hộ | Nông hộ **không đặt được** (luôn tắt, không hiện ô); chỉ người của nhóm đặt. Lý do: Bắt buộc chặn Hoàn thành mùa vụ — quyết định của người quản lý |
| P2-Q42 | Hộ Ngừng hoạt động | Ẩn "Thêm công việc phát sinh" và "Ghi nhận nhật ký"; **giữ** "Báo hoàn thành" và "Nhập dự báo" (sửa bản ghi sẵn có). Theo `NH-AC-05.10` |
| P2-Q43 | Chờ duyệt, Quá hạn, duyệt việc phát sinh | "Chờ duyệt" **gộp** việc đã báo xong và việc phát sinh chờ duyệt, khác nhãn ở hàng; Quá hạn chỉ cho việc Chưa thực hiện và Yêu cầu làm lại, **không đè** Chờ duyệt; việc phát sinh chờ duyệt chỉ có **Duyệt**, chưa có Từ chối |
| P2-Q44 | Độ dài ô chữ | Tên mùa vụ ≤ 200; ghi chú mùa vụ ≤ 1000; mô tả nhật ký ≤ 1000; hướng dẫn công việc ≤ 1000; **lý do huỷ mùa vụ ≤ 500; lý do yêu cầu làm lại ≤ 500; ghi chú báo hoàn thành ≤ 500**; loại chi phí nhân công ≤ 100 |
| P2-Q45 | Thời gian ghi nhận của nhật ký | Chỉ có **ngày** (không giờ). Đổi tên ô thành "Ngày ghi nhận"; mã P2-Q26 đổi nghĩa theo đó |
| P2-Q46 | Cách xét lọc Thời gian (Mùa vụ, Kế hoạch sản xuất, Kế hoạch chi phí) | Khớp khi khoảng [bắt đầu, kết thúc dự kiến] của dòng **giao** khoảng lọc |
| P2-Q47 | Ô nào điền theo nhóm ở form mùa vụ | Lĩnh vực, Loài cây trồng **chỉ đọc** (khớp nhóm); Sản phẩm chính điền sẵn nhưng **sửa được** |
| P2-Q48 | Thẻ tổng sản lượng khi nhiều đơn vị tính | Thẻ hiện "-" kèm "Nhiều đơn vị tính" khi các dòng khớp bộ lọc khác đơn vị (không cộng khác đơn vị) |
| P2-Q49 | Hoàn thành mùa vụ khi còn việc không bắt buộc; dữ liệu lưu thêm | Cho hoàn thành (chỉ chặn việc **bắt buộc**), việc còn lại không thực hiện được nữa, không cảnh báo riêng; lưu **ngày chuyển trạng thái** và **lý do huỷ** để hiện ở lịch sử trạng thái |
| P2-Q50 | Dự báo: đóng kỳ, nguồn sáu ô chỉ đọc, nhập số | "Đóng kỳ" bấm được cho kỳ Chưa diễn ra **và** Đang diễn ra; sáu ô chỉ đọc (loài, giống, sản phẩm chính, quy trình, tiêu chuẩn, sản lượng dự kiến) **đọc từ mùa vụ**, không chụp lại; thẻ Tổng nông hộ = số hộ **có dòng dự báo**; nhập số **từng hộ một hộp**, không nhập nhiều hộ cùng lúc ở bản đầu |
| P2-Q51 | Hiển thị quy định trong nhật ký và ô Dịch bệnh của quy định | Hộp xem nhật ký chỉ hiện quy định **của mùa vụ** cùng bệnh hoặc không gắn bệnh; nút yêu cầu cấp phát chỉ hiện khi *Không yêu cầu* hay *Từ chối*; ô Dịch bệnh của form quy định liệt kê **mọi** dịch bệnh Hoạt động (không lọc theo loài); ô tìm của nhật ký khớp tên nông hộ, vườn hoặc dịch bệnh |
| P2-Q52 | Người báo thay | Người của nhóm báo hoàn thành thay nông hộ được; nông hộ không thấy mục "báo thay"; vai trò Nông hộ có `report` (báo hoàn thành, nhập dự báo của mình) |
| P2-Q53 | Chi tiết kế hoạch sản xuất / kế hoạch chi phí | Là **trang** chỉ đọc, không hộp; ngày theo công việc **mẫu** của cây quy trình đã chốt, không theo từng dòng công việc đã sinh |
| P2-Q54 | Xoá mùa vụ | Nguồn không có quyền Xóa: bản đầu **không có Xoá** mùa vụ (chỉ Huỷ); chỉ thêm nếu người dùng duyệt thêm quyền `delete` |
| P2-Q55 | Cột STT | Spec nghiệp vụ Pha 2 **không có cột STT** ở lưới (theo spec màn; `CH-BR-09`) |

### 7.4 Pha 3–5 (BA Pha 3–5)

| Mã | Câu | Giả định |
| --- | --- | --- |
| P3-Q03 | Xuất kho lấy lô nào? | Người dùng chọn lô ở từng dòng; không tự động. Căn cứ: form xuất có cột Số lô* và Tồn kho/Tồn khả dụng nhập tay, không thấy nút "tự phân bổ". |
| P3-Q05 | Lưu và Ghi sổ: tồn thay đổi lúc nào? | Đúng: chỉ Ghi sổ đổi tồn; Lưu kiểm đủ ô bắt buộc như Ghi sổ (đơn giản, tránh nháp lỡ dở). Phiếu Khởi tạo sửa, xoá được. |
| P3-Q06 | Có "giữ chỗ" tồn khi Lưu phiếu xuất không (Tồn khả dụng là gì)? | Không giữ chỗ: tồn khả dụng = tồn sổ của lô; hai phiếu nháp cùng xuất một lô, phiếu ghi sổ sau bị từ chối nếu hết. Căn cứ: đơn giản nhất. |
| P3-Q07 | Ghi sổ rồi có sửa hay huỷ được không? | Không sửa, không xoá; sai thì lập phiếu ngược (nhập khác / xuất khác / kiểm kê). Căn cứ: sổ kho cần dấu vết; hệ thống nguồn không thấy nút "bỏ ghi sổ". |
| P3-Q08 | Đơn vị tính nhập/xuất quy đổi ra sao? | Mỗi mặt hàng có một đơn vị gốc; tồn lưu theo đơn vị gốc; đơn vị nhập/xuất chỉ chọn được trong các đơn vị có hệ số quy đổi khai trong danh mục (Pha 1); chưa khai quy đổi thì chỉ chọn đơn vị gốc. Căn cứ: nguồn có nhiều đơn vị (kg,… |
| P3-Q09 | Có theo dõi giá trị (đơn giá, tiền) của tồn kho không? | Không, chỉ số lượng. Căn cứ: form nhập/xuất/điều chuyển nguồn không có cột đơn giá (cột tiền chỉ có ở phiếu thu mua). |
| P3-Q10 | Hàng hết hạn: cảnh báo hay chặn? (đã biết một phần) | Xuất lô hết hạn không chặn, không cảnh báo; nhập với hạn trước ngày nhập kho chặn (hợp lý hiển nhiên). Căn cứ: đơn giản; xuất huỷ chính là cách xử lý hàng hết hạn. |
| P3-Q11 | Có màn xem tồn kho, thẻ kho, báo cáo nhập–xuất–tồn không? | Ngoài phạm vi Pha 3, 5 (nguồn không có menu xem tồn; số tồn chỉ hiện trong dòng phiếu xuất và kiểm kê). Đề nghị đưa vào đợt báo cáo/dashboard sau. |
| P3-Q12 | Loại nghiệp vụ nào người dùng tự tạo, loại nào hệ thống sinh? | Đúng. Tay: nhập Nhập lại, Nhập khác, Nhập từ Nhà Cung cấp; xuất Xuất cấp phát cho Nhóm sản xuất, Xuất hủy, Xuất trả. Còn lại hệ thống sinh, chỉ xem, không sửa/xoá. Căn cứ: danh sách chọn ở form nguồn. |
| P3-Q13 | Nghĩa của từng loại nghiệp vụ và vài cột | (a) chưa đoán; cần người dùng mô tả từng loại một câu. (b) số dòng vật tư (số mã). (c) có lý do tuỳ chọn (ô ghi chú phiếu). |
| P3-Q14 | Xuất cấp phát: nhóm sản xuất / nông hộ nhận ở đâu, hàng đi đâu? | (a) thêm ô Đối tượng nhận bắt buộc khi loại là cấp phát (nhóm SX hoặc nông hộ). (b) chỉ ghi nhận xuất, không tạo tồn ở kho ảo của bên nhận ở bản đầu (đơn giản nhất). |
| P3-Q16 | Ai được Ghi sổ? Người lập có được tự ghi sổ? | Quyền post tách riêng khỏi create; không bắt buộc người ghi sổ ≠ người lập (đơn vị nhỏ). Quyền gán qua vai trò như Core. |
| P3-Q17 | Điều chuyển vật tư: một bước? giữa kho nào? (có thêm bằng chứng) | Một bước: Lưu rồi bấm thực hiện điều chuyển → trừ kho xuất, cộng kho nhập cùng lúc. Chuyển giữa mọi kho Hoạt động của đơn vị; không ghi hao hụt. Khác nông sản (có chờ duyệt kho nhận, P5-Q06). |
| P3-Q18 | Kho vật lý / ảo, kho nhóm SX, kho nông hộ: ảnh hưởng gì? | Kho ảo: không bắt buộc địa chỉ, diện tích, sức chứa. Kho nhóm SX / nông hộ: người dùng tự thêm, không tự sinh. Đã có kho hoặc chứng từ thì khoá kiểu kho. |
| P3-Q21 | Kho: người phụ trách là ai? ngừng, xoá, sức chứa? | (a) người dùng của hệ thống (đồng nhất với Core). (b) ngừng được kể cả còn tồn, không xoá khi đã phát sinh. (c) sức chứa chỉ tham khảo; số > 0, tối đa 2 chữ số thập phân. |
| P3-Q22 | "Khai báo lần đầu": làm gì, được mấy lần? (đã biết phần nút) | (a) một bản/kho/năm; (b) không nếu kho đã có chứng từ ghi sổ; (c) lưu là tồn đầu kỳ ở Chưa chốt sổ (sửa được), tồn kho đổi khi chốt. |
| P3-Q23 | Chốt sổ năm tài chính và nút "Chuyển tự động" (đã trả lời phần kết chuyển) | (a) có; chốt sinh phiếu xuất/nhập loại Chốt sổ năm tài chính để chuyển số dư; (b) tạo cùng lúc bản tồn đầu kỳ năm sau cho các kho chưa chốt; (c) không, phải xử lý hết nháp; (d) không mở lại ở bản đầu; (e) quyền riêng close. |
| P3-Q24 | Chứng từ có ngày thuộc năm đã chốt? | Không (KHO-TB-07). |
| P3-Q25 | "Cân bằng" làm gì? Lý do chênh lệch? (đã biết phần nút) | Cân bằng sinh Nhập kiểm kê/Xuất kiểm kê đã ghi sổ cho các dòng chênh; chênh ≠ 0 bắt buộc lý do; đã cân bằng là khoá. Căn cứ: nguồn có hai loại nghiệp vụ kiểm kê. |
| P3-Q26 | Trong lúc kiểm kê, kho có bị khoá? Số sổ sách chốt lúc nào? (đã biết một phần) | (a) không khoá kho; chênh tính trên số sổ lúc lấy, nếu tồn lúc cân bằng đã khác thì yêu cầu lấy lại; (b) mỗi kho một đợt dở; (c) lấy lại giữ số đã nhập cho dòng khớp (kho, mặt hàng, lô), thêm dòng mới. |
| P3-Q27 | Ai tạo phiếu yêu cầu cấp phát, từ đâu? | Phiếu do cán bộ nhập hộ nông hộ trên web bằng nút Thêm (ứng dụng nông hộ ngoài phạm vi); phiếu có thể gắn tuỳ chọn một nhật ký dịch bệnh. Căn cứ: tránh dựng ứng dụng nông hộ. |
| P3-Q28 | Ai phê duyệt? | Một cấp; ai có quyền approve (gán qua vai trò). Căn cứ: Core có phân quyền theo màn × thao tác. |
| P3-Q29 | Duyệt xong, phiếu xuất sinh ra thế nào? | Tự tạo phiếu xuất ở Khởi tạo (liên kết với phiếu yêu cầu); thủ kho chọn kho, lô rồi Ghi sổ; duyệt không trừ kho. |
| P3-Q30 | Từ chối: lý do, đổi số lượng, mở lại? | lý do bắt buộc; không sửa số lượng (từ chối rồi nông hộ gửi phiếu mới); không mở lại. |
| P3-Q31 | Ngữ cảnh "Nhóm SX" ở thanh đầu có giới hạn dữ liệu thấy? (đã biết một phần) | Phạm vi dữ liệu là cấp đơn vị; ngữ cảnh nhóm SX chỉ là bộ lọc mặc định, không phải ranh giới quyền. Căn cứ: Core chỉ có quyền theo màn × thao tác, chưa có phạm vi dữ liệu theo nhóm. |
| P3-Q32 | Kho vật tư bật "theo dõi theo mùa vụ" nhưng form không có ô mùa vụ | Khi bật, dòng nhập/xuất vật tư có ô Mùa vụ (bắt buộc), như nông sản. |
| P3-Q33 | Nhận `.doc` (Word cũ) ở tệp đính kèm? | **Chưa nhận** — Core không nhận diện được `.doc`; nhận thì phải sửa Core. Chờ người dùng. |
| P3-Q34 | Thêm `xlsx`, `csv` vào bộ loại tệp chung? | **Không thêm** (người dùng chỉ nêu pdf, docx, ảnh, `.doc`). Chờ người dùng. |
| P4-Q01 ✅ | Vòng đời kế hoạch: Chốt kế hoạch làm gì? | **Người dùng giữ ngày 02/12/2026:** Lưu → Khởi tạo (sửa, xoá được); Chốt kế hoạch → Đang tiến hành (khoá, **kể cả đơn giá**, chỉ phiếu thu mua theo kế hoạch dùng được kế hoạch này); Hoàn thành do người dùng bấm. Chốt cần ít nhất một đợt **và mọi đợt đã có đơn giá** (KHTM-BR-07). **Người dùng đóng cả câu ngày 04/12/2026:** lưu được kế hoạch chưa có đợt; sau chốt vẫn sửa được ghi chú; xoá kế hoạch `Khởi tạo` được, kế hoạch đã có phiếu thu mua không xoá (KHTM-AC-01.3, 02.1, 02.5, 02.6). |
| P4-Q02 | Đợt thu mua: ràng buộc? (đã biết một phần) | Đợt nằm trong thời gian kế hoạch; chồng được; không ràng buộc tổng; sản lượng dự báo nhập tay; Kế hoạch thu mua = sản lượng định mua (kg). |
| P4-Q03 | Đơn giá kế hoạch so với giá thu mua thực tế (đã biết một phần) | Chỉ giá tham chiếu: điền sẵn vào ô Giá thu mua của phiếu thuộc đợt; sửa được; không chặn, không cảnh báo khi lệch. |
| P4-Q04 | Kế hoạch gắn mùa vụ thế nào? | Tên = "Kế hoạch thu mua <tên mùa vụ>"; sản phẩm = sản phẩm chính của mùa vụ; căn cứ = kỳ dự báo gần nhất của mùa vụ (nếu có, để trống nếu không); một mùa vụ nhiều kế hoạch được. |
| P4-Q05 | "Thời gian trễ thu mua (ngày)" nghĩa gì? | Chỉ là thông tin, không chặn gì. |
| P4-Q06 | Đơn vị khối lượng nông sản | Đơn vị tính theo danh mục sản phẩm (Pha 1); thu mua/thu hoạch/kế hoạch dùng đơn vị gốc của sản phẩm; kế hoạch giả định sản phẩm tính bằng kg. |
| P4-Q07 | "Thu hoạch theo kế hoạch" và "Thu hoạch khác"; ai ghi? (đã biết một phần) | Không đoán — form thu hoạch chưa đọc được. Cần người dùng cho xem/mô tả. Tạm: cán bộ nhập trên web theo từng nông hộ. |
| P4-Q08 | Lần thu hoạch, sản lượng, trạng thái (một phần mâu thuẫn đã giải) | Lần = số thứ tự tự động trong mùa vụ; sản lượng theo nông hộ; trạng thái do người dùng bấm; hoàn thành thì khoá. Mâu thuẫn nguồn: hai bộ cột khác nhau của danh sách (xem thu-hoach). |
| P4-Q09 | Từ thu hoạch/thu mua sang nhập kho nông sản | Không tự sinh. Thủ kho lập phiếu nhập loại Nhập thu mua / Nhập thu hoạch, chọn chứng từ nguồn (thu mua đã hoàn thành chưa nhập đủ), tự điền sản phẩm, số lượng, hạn; thủ kho chọn kho nhận, số lô. Căn cứ: đơn giản nhất, giữ nguyên… |
| P4-Q10 | "Số tiền còn nợ": nhập tay hay hệ thống tính? | Nhập tay lúc lập phiếu, 0 ≤ còn nợ ≤ tổng tiền; đã trả = tổng − còn nợ. Tiền là đồng, số nguyên, không âm. Căn cứ: đúng form nguồn. |
| P4-Q11 | Công nợ nông hộ trả thế nào? | Ngoài bản đầu: chỉ ghi số còn nợ trên phiếu; không có màn trả nợ. Chừa chỗ: bảng "lần thanh toán" của phiếu thu mua (theo mẫu Giao dịch thu) khi cần; khi đó còn nợ chuyển thành số tính. |
| P4-Q13 | Phiếu Hoàn thành sửa hay huỷ được không? | Hoàn thành khoá (không sửa, không xoá); sai thì lập phiếu điều chỉnh/phiếu mới. Phiếu nháp sửa, xoá được. Chỉ chọn được kế hoạch Đang tiến hành. |
| P4-Q15 | "Sản phẩm phụ" là gì? (đã biết một phần) | Dòng gồm sản phẩm (danh mục), số lượng, giá; tính vào tổng tiền thanh toán; nhập kho như sản phẩm chính. |
| P4-Q16 | Mã phiếu thu mua; bên mua, bên bán | Mã tự sinh theo P3-Q15; bên mua = đơn vị hiện tại (tự điền); tên phiếu người dùng nhập. |
| P4-Q17 | Ai tạo phiếu yêu cầu bán hàng, từ đâu? | Như P3-Q27: cán bộ nhập hộ trên web (cần nút Thêm); phiếu gồm vườn, sản phẩm, số lượng dự kiến, ngày dự kiến thu. |
| P4-Q18 | Ai xác nhận? Xác nhận rồi sinh gì? | Người có quyền confirm; xác nhận chỉ đổi trạng thái, không tự tạo phiếu thu mua. |
| P4-Q19 | Từ chối: lý do, gửi lại? | lý do bắt buộc; gửi lại = phiếu mới; không đổi lại. |
| P4-Q20 ✅ | Đợt có đơn giá `0` có tính là "đã có đơn giá" khi Chốt kế hoạch? | **Người dùng chốt ngày 04/12/2026: Không** — đơn giá trống hoặc `0` đều là chưa có giá; không chốt được kế hoạch khi còn đợt như vậy (KHTM-BR-07, KHTM-AC-02.9, 02.10). Thay giả định cũ "`0` là đã có giá". |
| P4-Q21 | Kế hoạch đã chốt trước 04/12/2026 có đợt đơn giá `0` xử lý thế nào? | Giữ nguyên trạng thái, không đường sửa giá, không tự mở lại (đề xuất, người dùng chưa nêu); **đã áp theo khuyến nghị phiên chính theo uỷ quyền người dùng, 2026-12-07** (§7.6) — vẫn là giả định 🟡. |
| P5-Q01 | Luật kho vật tư có áp y nguyên cho nông sản không? | Có, y nguyên (_chung-kho); khác biệt chỉ ở các câu dưới. Trả lời P3-Q01…Q08 một lần cho cả hai. |
| P5-Q02 | "Phân loại sản phẩm": là gì, có tách tồn? (đã biết một phần) | Phân loại là danh mục (do Pha 1 hoặc cấu hình) nêu cấp chất lượng; bật cấu hình thì tồn tách theo (kho, sản phẩm, lô, phân loại); tắt thì không hiện ô. |
| P5-Q04 | Cấu hình kho nông sản: kho nhóm SX, kho nông hộ | Bật → form kho có ô chọn nhóm SX (tuỳ chọn); kho nông hộ chỉ làm kho ảo người dùng tự thêm; kho ảo dùng mã tự khai. |
| P5-Q05 | Nhập kho nông sản: loại, nguồn, liên kết thu mua/thu hoạch | (a) tay tạo nhưng buộc chọn chứng từ nguồn (phiếu thu mua Hoàn thành / lần thu hoạch), số lượng cộng dồn không vượt nguồn; (b) nguồn nhập là ô riêng, bắt buộc, không ràng với loại; (c) thủ kho lập, chọn kho nhận. |
| P5-Q06 | "Chờ duyệt kho nhận": ai duyệt, khi nào phiếu rơi vào trạng thái này? (đã biết điều kiện điều chuyển) | Chỉ Nhập điều chuyển và Nhập từ Nhóm sản xuất vào Chờ duyệt kho nhận; người có quyền receive-approve (gán cho người phụ trách kho nhận); duyệt = ghi sổ cả phiếu, không duyệt một phần. |
| P5-Q07 | Hàng đang chuyển và khi kho nhận từ chối | Không thuộc kho nào (kho gửi đã trừ); từ chối kèm lý do → hàng hoàn về kho gửi bằng chứng từ ngược tự sinh; không có hạn chờ. |
| P5-Q08 | "Xuất cho DNLK": có xuyên đơn vị không? | Không xuyên đơn vị ở bản đầu: Xuất cho DNLK chỉ ghi nhận xuất ra ngoài, không tạo gì bên kia; Chờ duyệt kho nhận chỉ giữa hai kho cùng đơn vị. Mã phiếu theo từng đơn vị. |
| P5-Q09 | Xuất huỷ: lý do và duyệt | Bắt buộc chỉ khi loại Xuất hủy; chữ tự do từng dòng; không cần duyệt. |
| P5-Q10 | Nghĩa các loại xuất nông sản; bán hàng ở đâu? | Cần người dùng mô tả; bán ra ngoài tạm dùng Xuất khác kèm ghi chú. |
| P5-Q12 | Tồn đầu kỳ nông sản: có chốt sổ năm không? (đã biết một phần) | Chốt sổ năm làm như vật tư (P3-Q23); chỉ khác giao diện. |
| P5-Q13 | Kiểm kê nông sản: hao hụt, lý do | Bắt buộc lý do, chữ tự do. |
| P5-Q14 | Tệp của điều chuyển nông sản nằm ở phiếu nào; người duyệt kho nhận có xem được không? | Tệp ở phiếu điều chuyển; phiếu `Nhập điều chuyển` sinh kèm không có tệp; người chỉ có quyền duyệt kho nhận không xem được tệp (theo ADR-0184). |
| P3-Q15 (cập nhật ADR-0180) | Ô số phiếu trước khi Lưu; kỳ reset | Ô hiện "Tự sinh khi lưu"; số thật hiện sau `Lưu` lần đầu, cấp bằng bộ đếm riêng của module. Lý do: mở form rồi bỏ không tiêu số nên không có lỗ hổng; xoá nháp vẫn để lại lỗ số (chấp nhận, không cấp lại). Kỳ reset tính theo **ngày cấp, giờ Việt Nam**, không theo ngày chứng từ; số vượt số chữ số thì in đủ. Đổi tiền tố không đổi mã cũ, bộ đếm chạy tiếp (`_chung-kho` KHO-AC-03.1…03.6) |
| P3-Q02, P3-Q19 (cập nhật ADR-0180) | Giá trị mặc định kho; cùng số lô khác hạn dùng | Đơn vị chưa mở màn cấu hình: **mọi công tắc tắt** (lô, hạn, mùa vụ, phân loại, âm kho chung/theo lô/theo mùa vụ); tiền tố `PNK`, `PXK`, `PDCK`, `PKK`, không reset, ba chữ số. Công tắc **đổi bộ chiều tồn** (lô, mùa vụ, phân loại) khoá khi loại hàng đã có chứng từ `Đã ghi sổ`; âm kho, hạn dùng, khuôn số đổi bất cứ lúc. Cùng lô khác hạn: **từ chối** (KHO-BR-17, KHO-BR-18) |
| P3-Q04 (cập nhật ADR-0180) | Âm kho kiểm ở bước nào; ba công tắc kết hợp | Chặn ở **cả Lưu lẫn Ghi sổ** (Lưu kiểm sớm, không giữ chỗ; Ghi sổ kiểm có hiệu lực); xuất âm chỉ khi **mọi** công tắc áp cho bộ chiều đều bật |
| P3-Q23 (cập nhật ADR-0180) | Chứng từ chốt sổ năm | Kết chuyển sinh **cùng một giao dịch** hai phiếu loại `Chốt sổ năm tài chính` (một xuất ngày cuối năm, một nhập ngày đầu năm sau), `Đã ghi sổ`, tồn không đổi, không sửa tay; chạy lại cùng kho cùng năm không trùng; còn chứng từ dở ở năm đó thì từ chối; nhiều kho: mỗi kho một giao dịch (KHO-BR-19, `vat-tu-ton-dau-ky` VTTK-AC-02.11…02.15) |
| P3-Q27, P4-Q17 (cập nhật ADR-0179; thay hai dòng cũ về "cán bộ nhập hộ") | Nông hộ tự đăng nhập: thấy gì | Tài khoản liên kết một nông hộ thấy bản ghi **cấp nông hộ của hộ mình** (yêu cầu cấp phát, yêu cầu bán hàng, phiếu thu mua, dòng thu hoạch của hộ) và bản ghi **cấp nhóm của nhóm mình** nếu vai trò có `read` (kế hoạch thu mua kèm đợt và đơn giá, thu hoạch cấp nhóm). Tài khoản không liên kết thấy theo vai trò như nhân viên và chọn được nông hộ khi nhập hộ (KHO-BR-15) |
| P3-Q21 (cập nhật ADR-0178) | Địa chỉ kho | Năm cột `province_code`, `province_name`, `ward_code`, `ward_name`, `address_detail`: lưu mã và tên chụp tại lúc lưu, không khoá ngoại sang danh mục hành chính; kho ảo không bắt buộc địa chỉ |
| P3-Q29, KHO-BR-11 (đồng bộ spec màn 28/11/2026) | Phiếu xuất cấp phát từ yêu cầu cấp phát: ai sửa gì | Sinh ở `Khởi tạo`; thủ kho chỉ chọn **kho, lô, số lượng** (nông hộ nhận và mặt hàng cố định, số cấp có thể khác số xin); xoá được khi còn `Khởi tạo`; sau Ghi sổ khoá hẳn. Là **một ngoại lệ có tên** của luật "chứng từ hệ thống sinh không sửa tay" |
| P3-Q32 | Ô Mùa vụ ở dòng vật tư và tồn đầu kỳ | Hiện **bắt buộc** khi `Theo dõi kho theo mùa vụ` bật (nhập, xuất, điều chuyển, tồn đầu kỳ, kiểm kê vật tư); tắt thì không có ô (tồn có đủ chiều theo ADR-0180) |
| Mặc định màn kho (28/11/2026) | Cấu hình kho; kết chuyển; trang; ngày; lệnh | Cấu hình kho **một nút Lưu chung** cho ba tab (`Tiếp theo` chỉ chuyển tab); kết chuyển: `Đến năm` = `Từ năm` + 1, khoá; chứng từ có bảng dòng mở ở **trang riêng**; phiếu nhập/xuất **một ngày chứng từ**; **Lưu** và **Ghi sổ/Hoàn thành** là hai lệnh riêng (KHO-BR-20, KHO-BR-21) |
| P3-Q10, Q13, Q14 | Hết hạn; nghĩa `Nhập lại`; Đối tượng nhận | Lô sắp/đã hết hạn có **nhãn cảnh báo** ở ô chọn lô, không chặn xuất; `Nhập lại` là loại tạo tay như `Nhập khác`, không buộc phiếu xuất gốc; phiếu xuất có ô **Đối tượng nhận** (nhóm sản xuất, bắt buộc ở loại cấp phát cho nhóm; nông hộ cố định ở loại cấp phát cho nông hộ), chỉ ghi nhận xuất, không tạo tồn ở kho ảo bên nhận |
| P3-Q17, Q20, Q21 | Điều chuyển vật tư; năm tài chính; kho | Điều chuyển vật tư: nút `Điều chuyển`, **không** áp điều kiện ≥ 2 kho vật lý (chỉ nông sản có), kho xuất ≠ kho nhập, cả hai `Hoạt động`; ngày bắt đầu năm tài chính đổi được bất cứ lúc, chỉ tác động về sau; người phụ trách kho = người dùng Core (chọn một), diện tích và sức chứa > 0 tối đa 2 chữ số thập phân, sức chứa chỉ tham khảo |
| P3-Q22, Q23 (chi tiết) | Năm, kỳ chốt, tên nút | Ô năm: năm hiện tại, ba năm trước, một năm sau; `Kỳ chốt` = ngày cuối năm tài chính của bản đã chốt; kiểm kê: nút `Cân bằng` (tương ứng `Chốt sổ` ở nguồn). Tệp đính kèm: xem hàng *Tệp đính kèm (02/12/2026)* bên dưới |
| Tệp đính kèm (02/12/2026, KHO-BR-23) | Giới hạn tệp của mọi chứng từ kho và phiếu thu mua | **Người dùng chốt:** tối đa 10 tệp mỗi chứng từ, mỗi tệp tối đa 50 MB, không trần tổng, một bộ loại tệp chung cho mọi chứng từ (danh sách ở thẻ `document-attachments.md` §1), kể cả điều chuyển nông sản và phiếu nhập vật tư. Thay các giả định cũ theo từng màn (tối đa 5 tệp, pdf cho xuất vật tư, `xlsx` cho nông sản, tổng ≤ 50 MB). `.doc`, `xlsx`, `csv`: P3-Q33, Q34 |
| Kiểm kê: dòng ngoài sổ (02/12/2026, VTKK-BR-06) | Có thêm dòng không có trong sổ sách? | **Người dùng chốt:** không — mỗi dòng phải khớp một dòng tồn hiện hành khác 0 của kho; vật tư và nông sản |
| P4-Q02, Q03, Q05 | Kế hoạch thu mua | Kế hoạch thu mua chỉ **một mục menu** (nhóm "Thu mua, thu hoạch"); `Sản lượng dự báo` và `Kế hoạch thu mua` của đợt nhập tay, ≥ 0, không bắt buộc; **không có hạn ngày** cập nhật đơn giá, nhắc chỉ đếm số đợt thiếu giá; `Thời gian trễ thu mua` số nguyên ≥ 0, chỉ thông tin; "Hoàn thành kế hoạch" do người có `confirm` bấm, không tự chuyển theo ngày |
| P4-Q07 | Thu hoạch | Bản đầu **chỉ xem**; hộ thấy số liệu **cấp nhóm không che**, không thấy dòng của hộ khác (TH-BR-05) |
| P4-Q10, Q12, Q14, Q15, Q16 | Phiếu thu mua | Một form cho hai hình thức `Theo kế hoạch`/`Khác`; Vườn không bắt buộc ở `Khác`, Lần thu hoạch bắt buộc ở cả hai; còn nợ nhập tay, **Đã trả = tổng − còn nợ** hiện ở trang xem; làm tròn tiền do **máy chủ** (đến đồng, nửa lên); tỉ lệ đạt yêu cầu 0–100, tối đa 2 chữ số thập phân, chỉ ghi nhận; sản phẩm phụ: sản phẩm khác sản phẩm chính, số lượng > 0, giá ≥ 0, cộng vào tổng tiền; mã `PTM-<năm>-<số bốn chữ số>`, reset theo năm, cấp lúc Lưu lần đầu; bên mua = tên nhóm sản xuất của phiếu |
| P3-Q27, P4-Q17 (chi tiết) | Yêu cầu của nông hộ | Phiếu yêu cầu cấp phát có `Ghi chú` ≤ 500 ký tự (tuỳ chọn), mã `YCCP-<năm>-<số bốn chữ số>`; lý do từ chối ≤ 500 ký tự; nông hộ chưa có mùa vụ đang chạy thì **không gửi yêu cầu bán hàng** được; không có nút "Tạo phiếu thu mua từ yêu cầu" |
| Thông báo chung Pha 3–5 | Có luật chung `P3-TB-…`/`P4-TB-…` không | **Không**: thông báo chung của kho là `KHO-TB-01…08`, còn lại theo từng menu (`VTCH-TB`, `PTM-TB`, …); thông báo chỉ trong ứng dụng |
| P5-Q11 (đồng bộ spec màn Pha 5) | Hạn sử dụng ở phiếu nhập nông sản | **Bắt buộc khi công tắc hạn dùng bật**, nhất quán với vật tư; nguồn không đánh `*` ở cột hạn của nông sản nên đây là giả định |
| P5-Q02 | Danh mục Phân loại sản phẩm (nhiều cấp) | Chỉ khai **ở cấu hình kho nông sản** (thêm một tab `Phân loại sản phẩm`), **hai cấp** (cấp 1 → cấp 2), tên không trùng cùng cấp, đã dùng thì không xoá (ngừng hoạt động); chọn **mục lá** ở dòng chứng từ; khoá quyền `nong-nghiep.classification.*`. Khi công tắc phân loại bật: **bắt buộc** ở nhập, xuất, điều chuyển, kiểm kê **và tồn đầu kỳ**, là một chiều của tồn (KHO-BR-22, `nong-san-cau-hinh-kho` NSCH-US-04) |
| P5-Q10 | Nghĩa các loại xuất nông sản | `Xuất hủy` = hao hụt/hư hỏng, mỗi dòng có lý do; `Xuất sử dụng` = dùng nội bộ; `Xuất trả` = trả nhà cung cấp hoặc nông hộ; `Xuất khác` = còn lại; `Xuất thu mua`, `Xuất cho DNLK`, `Xuất điều chuyển`, `Xuất kiểm kê` **không tạo tay** |
| P5-Q06 (phạm vi duyệt) | Ai duyệt "Chờ duyệt kho nhận" | Người có `receive-approve` duyệt phiếu của **kho mình là người phụ trách** (theo người phụ trách hiện tại); quản trị đơn vị duyệt mọi kho (NSNK-BR-06) |
| P5-Q12, P5-Q06 (giữ) | Kết chuyển năm nông sản; lập điều chuyển nông sản | Kết chuyển chốt sổ năm nông sản làm **như vật tư** (KHO-BR-19); lập điều chuyển chỉ khi có ≥ 2 kho vật lý đang hoạt động, hai bước (xuất trừ ngay, nhập chờ kho nhận duyệt) |
| Tồn kho thấp | Ngưỡng tồn tối thiểu, cảnh báo tồn thấp | **Không làm** ở bản đầu (nguồn không có ngưỡng tồn); không có cột hay cảnh báo tồn thấp |

### 7.5 Giả định bổ sung 28/11/2026 (Pha 1 và Pha 6)

Phát sinh sau [ADR-0177…0181](../../docs/adr/0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md) và spec màn 44–51 của `design-expert` (mâu thuẫn/điểm mở họ nêu); BA lấy **mặc định đơn giản nhất**, không chặn thi công.

| Mã | Câu | Giả định |
| --- | --- | --- |
| P1-Q25 | Nhóm của nông hộ bắt buộc nhưng có hành động *Loại bỏ khỏi nhóm* | Giữ cả hai: hộ bị loại có Nhóm `—`; form Sửa **buộc chọn nhóm** trước khi lưu bất kỳ thay đổi nào (NH-BR-01) |
| P1-Q26 | Dấu bắt buộc và định dạng của hồ sơ nông hộ | Bắt buộc: Mã, Tên, Nhóm, Tỉnh, Xã. **SĐT tuỳ chọn** (10 chữ số bắt đầu bằng 0 khi có); Giới tính chỉ `Nam`/`Nữ`; CCCD không kiểm dạng; sáu trường hồ sơ (E-mail, Giới tính, Ngày sinh, CCCD, Nơi cấp, Ngày cấp) là dữ liệu thật của `household` |
| P1-Q27 | Mã nông hộ, mã vườn | Mã nông hộ **nhập tay**; mã vườn/ao/chuồng **hệ thống cấp** `<mã nông hộ>.nnn`; mã nhóm sản xuất nhập tay, khoá khi sửa |
| P1-Q28 | Cột STT và sắp xếp mặc định | **Không có cột STT** ở bản đầu; sắp theo Mã tăng dần (collation tiếng Việt) |
| P1-Q29 | Phần của nguồn bỏ khỏi bản đầu ở nhóm sản xuất, ban quản lý | Bỏ: khối chọn thành viên ban quản lý ở form Thêm nhóm; nhập/xuất tệp nhóm sản xuất. Thành viên ban quản lý **gỡ hẳn** khi nông hộ ngừng/chuyển nhóm/bị loại; Loại vai trò, Vai trò chữ tự do ≤ 100 |
| P1-Q30 | Ô bắt buộc trong bảng con, đơn vị hàm lượng | Thuốc: Hoạt chất + Đơn vị bắt buộc, Hàm lượng/Chất chính tuỳ chọn; Đối tượng phòng trừ: chỉ Dịch bệnh bắt buộc; phân bón: Thành phần + Đơn vị bắt buộc; **đơn vị hàm lượng chữ tự do ≤ 20**; không lặp hoạt chất/thành phần trong một vật tư |
| P1-Q31 | Danh sách nước xuất xứ | **Chữ tự do ≤ 100 ký tự**, bắt buộc ở thuốc và phân bón (nguồn có ô chọn nước; không liệt kê đủ) |
| P1-Q32 | Thư viện mẫu khởi điểm | Chỉ những gì đọc được ở VNPT: **2 nhóm nuôi trồng, 15 loài, 15 sản phẩm** (mục 8 của ba tệp menu); các danh mục khác (giống, hoạt chất, thuốc, phân bón, thiết bị, dịch bệnh, tác nhân, vị trí) **rỗng**; thuốc/phân bón rỗng vì kho thật có hàng nghìn dòng không có trong tay; bản thuốc/phân bón kế thừa để trống doanh nghiệp, form Sửa buộc điền |
| P1-Q33 | Tệp nhập của danh mục | Không có cột cho bảng con, ảnh, tệp đính kèm; ô chọn dùng mã (CH-BR-10); loài mắc bệnh của dịch bệnh nhập tay sau khi nhập tệp |
| P1-Q34 | Nông hộ tự sửa hồ sơ của mình | Sửa được thông tin cá nhân và địa chỉ (Tên, SĐT, E-mail, Giới tính, Ngày sinh, CCCD, Nơi cấp, Ngày cấp, Tỉnh/Xã/Địa chỉ chi tiết) khi vai trò có `update`; **không** sửa Mã, Nhóm, Tài khoản, Hoạt động; không xoá/ngừng/loại bỏ chính mình |
| P1-Q35 | Phạm vi của tài khoản nông hộ ở cấp nhóm; gỡ liên kết | Thấy bản ghi **cấp nhóm của nhóm mình** (mùa vụ, kế hoạch…) nếu vai trò cho `read`; gỡ liên kết **không khoá vai trò** (ADR-0179) |
| P1-Q36 | Hình ảnh của nhóm, vườn, danh mục | Tạm **một khối tệp** (nhiều ảnh jpg/jpeg/png ≤ 50 MB) qua `IFileStorage` của Core; hợp đồng tệp là việc backend |
| P1-Q37 | Ba chỗ nhỏ | Vật tư không có doanh nghiệp hiện `—` ở ngân hàng giá; đổi loài ở form Sửa sản phẩm được phép; tên giai đoạn lặp trong một loài không bị chặn |
| P6-Q16 | Kiểu người nhận và nội dung thông báo | Một chỗ duy nhất: `ALL`/`ROLE`/`USER` (THT-BR-02); nội dung chữ thuần ≤ 1.000 ký tự; không hẹn giờ, không đính kèm (đã ghi *bỏ khỏi bản đầu*) |
| P6-Q17 | Lịch sử thông báo bản đầu | Chỉ `SYSTEM`/`IN_APP`/`SUCCESS`; thẻ *Thất bại* luôn 0; không bộ lọc doanh nghiệp liên kết, nhóm sản xuất |
| P6-Q18 | Mức độ của câu hỏi và trọng số mức | Thêm ô **Mức độ** (`Chính yếu`/`Thứ yếu`) ở **dòng câu trong bộ câu hỏi**, mặc định `Thứ yếu`, chỉ dùng khi cách tính là *Trọng số theo mức độ*; trọng số mức **cố định Chính yếu 2, Thứ yếu 1** (hai ô % của nguồn bỏ); tỷ lệ đạt = Σ(điểm câu × trọng số mức) ÷ Σ(điểm tối đa × trọng số mức) × 100%, làm tròn 2 chữ số; *Đạt* khi ≥ ngưỡng % (BCH-BR-04, BCH-BR-08) |
| P6-Q19 | Câu *Thang điểm* có được chấm | **Có**: điểm câu = giá trị chọn ÷ 10 × điểm tối đa của câu (mặc định 1); vào cách tính điểm như câu chọn (CQ-BR-04) |
| P6-Q20 | Quyền đọc ngân hàng câu hỏi khi lập bộ | Người có quyền **Thêm hoặc Sửa bộ** được đọc nhóm câu hỏi và câu hỏi để chọn, **không cần** quyền Xem riêng của menu Câu hỏi, Nhóm câu hỏi (BCH-BR-09) |
| P6-Q21 | Thực hiện đánh giá: vào phiếu | Theo spec màn 76: nhân viên phụ trách mở phiếu từ chi tiết kế hoạch kiểm soát, có **lệnh bắt đầu phiếu** (`Chưa làm` → `Đang làm`); chỉ xem không đổi trạng thái. **Đề xuất của BA**, bỏ được nếu việc đánh giá làm trên ứng dụng di động (DG-BR-08) |
| P6-Q22 | Chi tiết 11 chỉ số trang chủ | Mỗi chỉ số kèm pha và tài nguyên nguồn; **không chọn tháng**; biểu đồ nhật ký dịch bệnh **cửa sổ cố định 12 tháng** kết thúc ở tháng hiện tại, tháng trống = 0; trang riêng cho tài khoản Nông hộ (không biểu đồ; khối *Kết quả kiểm tra* chỉ khi vai trò có quyền Xem kết quả) (TC-US-02, TC-US-03) |
| P6-Q23 | Khu thông báo trong ứng dụng | Người dùng thấy thông báo gửi cho mình/vai trò/tất cả, **đánh dấu đã đọc** từng cái và tất cả, **đếm chưa đọc** (`99+` từ 100); khu hỏi lại số chưa đọc **mỗi 60 giây**; không xét khoá quyền (THT-US-05, THT-BR-10) |

### 7.6 Khuyến nghị của phiên chính theo uỷ quyền người dùng, 2026-12-07 — người dùng CHƯA xác nhận

**Không phải quyết định của người dùng** (nên không nằm ở §8). Người dùng vắng và uỷ "mọi vấn đề theo khuyến nghị của phiên chính" (2026-12-06); phiên chính đưa khuyến nghị, spec ghi theo đó dưới dạng giả định. Người dùng đổi thì sửa theo. Hai câu mới `P4-Q22`, `P4-Q23` nằm ở bảng này; số đếm ở đầu mục 7 **chưa tính** chúng. Nội dung đầy đủ: [`_chung-kho/gia-dinh-pha-3-5.md`](_chung-kho/gia-dinh-pha-3-5.md).

| Mã | Câu | Khuyến nghị đã ghi | Nơi ghi |
| --- | --- | --- | --- |
| P4-Q22 | Ô đơn giá đợt kế hoạch thu mua: dạng nhập, trần | `0,00`, `0.0` là giá trị `0` → chưa có giá; ô chỉ nhận số nguyên đồng, dạng có phần thập phân báo sai dạng; trần ô nhập 9.007.199.254.740.991 đồng (giới hạn số chính xác của trình duyệt), máy chủ 9.999.999.999.999.999. **Còn mở nhỏ:** `0,00`/`0.0` ở thao tác Lưu (đang đọc theo chữ: báo sai dạng), ô chặn ngay khi gõ hay báo ở Lưu khi vượt trần | `ke-hoach-thu-mua/` KHTM-BR-09, KHTM-AC-01.8, 01.17, 01.18, KHTM-TB-07 |
| P4-Q23 | Giá thu mua `0` ở phiếu thu mua | Giá `0` nhập và hoàn thành được (hàng tặng, khuyến mãi); "không âm" (PTM-BR-03) giữ nguyên; điền sẵn từ đợt kế hoạch cũ có giá `0` thì điền `0`, sửa được | `phieu-thu-mua/` PTM-BR-16, PTM-BR-05, PTM-AC-01.23, 01.24 |
| — | Hai người cùng chốt kế hoạch thu mua (KHTM-AC-02.7) | Người sau nhận 409 (xung đột phiên bản) hoặc 422 `INVALID_STATUS` tuỳ thời điểm; cả hai là kết quả đúng — khớp thẻ `docs/contracts/du-an/procurement-plans.md` §7 | `ke-hoach-thu-mua/` KHTM-AC-02.7 |
| — | Tệp của phiếu thu mua nháp đã xoá | Không ai tải được, kể cả quản trị; không dọn; giữ như hiện tại (ADR-0183) | `phieu-thu-mua/` PTM-BR-17, PTM-AC-01.25 |
| P4-Q21 | Kế hoạch đã chốt có đợt giá `0`/`null` | Giữ nguyên, không mở lại — vẫn là giả định 🟡, đã áp theo khuyến nghị | `ke-hoach-thu-mua/` §8; hàng P4-Q21 ở §7.4 |

**Không nằm trong đợt này:** `P1-Q35` (vai trò Nông hộ bị gỡ liên kết) — vẫn chờ người dùng, không đổi.

## 8. Quyết định đã chốt

### 8.1 Người dùng

| Ngày | Quyết định | Ảnh hưởng |
| --- | --- | --- |
| 27/11/2026 | Làm **toàn bộ trừ Bản đồ số**; giao diện theo Core, **không chép thương hiệu VNPT**; thi công tuần tự 6 pha; hỏi gộp rồi mới thi công | Toàn module; §2 |
| 28/11/2026 | **Nông hộ tự đăng nhập trên web** (tài khoản loại "Nông hộ" thấy màn riêng: nhật ký, công việc của mình, yêu cầu cấp phát, yêu cầu bán hàng…) | **P1-Q06**; CH-BR-13, CH-BR-14; `nong-ho/` NH-US-05; `loai-tai-khoan-doi-tuong/` LTK-US-03; mọi pha có chủ thể nông hộ |
| 28/11/2026 | **Chỉ Trồng trọt trước**; chăn nuôi, thuỷ sản để sau, chừa cột lĩnh vực | **P1-Q05**, P2-Q03; mọi menu có ô *Lĩnh vực* |
| 28/11/2026 | **Kho vật tư và kho nông sản gộp lõi**, tách cấu hình theo loại hàng | P3-Q01 (BA Pha 3–5) |
| 28/11/2026 | **Mọi câu còn mở lấy đề xuất mặc định đơn giản nhất**, ghi rõ là giả định, không chặn | §7 |
| 02/12/2026 | **Giữ cấm sửa giá đợt sau chốt kế hoạch thu mua**; chốt bị từ chối khi còn đợt chưa có đơn giá | **P4-Q01** (đóng); KHTM-BR-07, KHTM-AC-02.8 |
| 02/12/2026 | **Tệp đính kèm:** 50 MB mỗi tệp (không tính tổng), tối đa 10 tệp mỗi chứng từ, một bộ loại tệp chung, mọi chứng từ kho và phiếu thu mua có khối tệp (kể cả điều chuyển nông sản) | KHO-BR-23; P3-Q33, Q34 (còn mở) |
| 02/12/2026 | **Kiểm kê không thêm dòng ngoài sổ** (vật tư và nông sản) | VTKK-BR-06 |
| 04/12/2026 | **Đóng cả câu P4-Q01**: lưu kế hoạch không đợt, sau chốt chỉ sửa ghi chú, xoá kế hoạch theo KHTM-AC-02.5, 02.6 | **P4-Q01** (đóng cả câu); KHTM-AC-01.3, 02.1, 02.5, 02.6, KHTM-BR-05 |
| 04/12/2026 | **Đơn giá kế hoạch `0` là chưa có giá**: không chốt được kế hoạch khi có đợt đơn giá trống hoặc `0` | **P4-Q20** (đóng); KHTM-BR-07, KHTM-TB-06, KHTM-AC-01.12, 02.9, 02.10; câu mới P4-Q21 |
| 04/12/2026 | **Nông hộ xem, tải tệp đính kèm của phiếu thu mua** của chính mình; không sửa | PTM-BR-15, PTM-AC-04.6…04.8 |

### 8.2 Kiến trúc sư — [ADR-0176](../../docs/adr/0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md)

| Quyết định | Câu | Ảnh hưởng |
| --- | --- | --- |
| **Một module `nong-nghiep` cho cả sáu pha**; khoá quyền `nong-nghiep.<tài-nguyên>.<thao-tác>` ghi theo pha | — | §3; mục Quyền mọi menu |
| **Đơn vị phẳng của Core** (ADR-0013): doanh nghiệp, HTX, hội = một đơn vị; nhóm sản xuất, ban quản lý, nông hộ, vườn là dữ liệu module trong đơn vị, nối người dùng bằng id | P1-Q01 | CH-BR-01; ERD |
| **Đơn vị hành chính và thư viện danh mục mẫu nằm trong mã module**, đơn vị sao chép vào danh mục của mình rồi sửa được; không bảng toàn hệ | P1-Q02, Q03, Q24 | CH-BR-03; `dia-chi-hanh-chinh/` |
| **Thông báo chỉ trong ứng dụng**; email, SMS, Zalo để sau | P6-Q11 | `thong-bao-he-thong/`, `lich-su-thong-bao/` |
| Nông hộ có đăng nhập không, ai thấy dữ liệu của ai: **spec pha 1 trả lời** | — | CH-BR-13 |
| [ADR-0177](../../docs/adr/0177-nhanh-du-an-manager-green-thi-cong-nong-nghiep-song-song-trung-tam-go-trung-tam-truoc-luot-cuoi-card-truoc-ma-mot-luot-be-mot-luc.md): thi công nông nghiệp song song, gỡ trung-tam trước lượt cuối, card trước mã, một lượt BE một lúc | — | Thứ tự thi công, §9 |
| [ADR-0178](../../docs/adr/0178-nhanh-du-an-don-vi-hanh-chinh-va-thu-vien-danh-muc-mau-la-tep-json-nhung-trong-module-api-chi-doc-don-vi-sao-chep-mang-library-key.md): **địa chỉ năm cột** (`province_code`, `province_name`, `ward_code`, `ward_name`, `address_detail`; máy chủ điền tên); thư viện mẫu là JSON nhúng, `library_key`, sao chép kèm bản cha, mã trùng thì không thêm gì cả lô | P1-Q02, Q03, Q24 | CH-BR-03; `dia-chi-hanh-chinh/`; mục 8 các tệp danh mục |
| [ADR-0179](../../docs/adr/0179-nhanh-du-an-tai-khoan-nong-ho-la-household-user-id-bo-loc-co-ten-household-scope-trong-nongnghiepdbcontext-nap-mot-lan-moi-request-dong-mac-dinh.md): `household.user_id` **duy nhất** trong đơn vị; phạm vi theo bộ lọc có tên `HouseholdScope` (`IHouseholdOwned`, `IProductionGroupOwned`); tài khoản nông hộ thấy bản ghi cấp nhóm của nhóm mình; gỡ liên kết không khoá vai trò | P1-Q06, Q07 (một phần), Q35 | CH-BR-13; `nong-ho/` NH-BR-07, NH-BR-12 |
| [ADR-0181](../../docs/adr/0181-nhanh-du-an-thong-bao-he-thong-gui-ngay-qua-inotificationpublisher-cung-giao-dich-khong-outbox-hen-gio-de-sau-khu-thong-bao-fe-a16-dung-o-core.md): thông báo hệ thống **gửi ngay** một giao dịch qua bên gửi tập trung; không outbox; **không hẹn giờ, không đính kèm** ở bản đầu; nội dung chữ thuần ≤ 1.000; lịch sử chỉ `SYSTEM`/`IN_APP`/`SUCCESS` | P6-Q11, Q13 (a), Q16, Q17 | `thong-bao-he-thong/`, `lich-su-thong-bao/` |

### 8.3 Đã trả lời bằng cách đọc giao diện VNPT Green (27/11/2026)

| Câu | Kết quả | Ở đâu |
| --- | --- | --- |
| P1-Q04 | Bản *DN kế thừa* **sửa được** như bản tự tạo | CH-BR-04 |
| P1-Q12 (trường) | Form của 12 danh mục đã đọc: trường, dấu bắt buộc | từng menu danh mục |
| P1-Q14 | Đơn vị tính là **ô chọn từ danh sách cố định**, không gõ tự do | `loai-cay-trong/`, `thuoc-bvtv/`, `thiet-bi-dung-cu/`… |
| P1-Q16 | Thuốc BVTV có bảng *Hoạt chất* và *Đối tượng phòng trừ*; phân bón có bảng *Thành phần* | `thuoc-bvtv/`, `phan-bon/` |
| P6-Q03 | Công thức ba cách tính điểm của bộ câu hỏi (còn ba điểm nhỏ giả định) | `bo-cau-hoi/` BCH-US-03 |

### 8.4 Pha 2 đồng bộ với card hợp đồng và spec màn (28/11/2026)

Spec nghiệp vụ Pha 2 **theo** hai card hợp đồng đã viết ([`production-processes.md`](../../docs/contracts/du-an/production-processes.md), [`disease-regulations.md`](../../docs/contracts/du-an/disease-regulations.md)) và spec màn 52–60 ở `docs/Design/Screens/`, không sửa các tệp đó. Giả định sinh ra ở §7.3 (P2-Q35…Q55).

| Nơi quyết | Điều đã theo | Giả định |
| --- | --- | --- |
| Card quy trình | Mô hình bản đang soạn + phiên bản đã xuất bản (`hasUnpublishedChanges`); Dừng hoạt động sửa và xuất bản lại để bật lại; xem lại từng phiên bản; **Nhân bản có**; thư viện cần `library` **và** `create`, cần đơn vị đã có loài của mẫu; loại chi phí nhân công chữ tự do ≤ 100; mẫu không mang vật tư; đơn vị cơ sở theo loài | P2-Q37…Q40 |
| Card quy định | Chưa có tệp đính kèm ở bản đầu | P2-Q36 |
| Spec màn mùa vụ | Khối "Nông hộ và vườn" trong form; Khởi chạy ngay từ form cần ≥ 1 vườn | P2-Q35 |
| Spec màn công việc, nhật ký, dự báo, màn nông hộ | Hai cờ không cho nông hộ; hộ Ngừng hoạt động; Chờ duyệt gộp, Quá hạn không đè; độ dài ô; ngày ghi nhận; thẻ nhiều đơn vị; đóng kỳ; nhập từng hộ | P2-Q41…Q55 |

## 9. Bàn giao và thứ tự

`ui-spec.md` chưa viết cho menu nào: màn chưa có spec thiết kế thì bàn giao `design-expert` trước `frontend-expert` — ưu tiên màn có cấu trúc riêng: chi tiết nhóm sản xuất (thẻ số + ba tab), chi tiết nông hộ, bộ câu hỏi (cây nhóm → câu hỏi, trang riêng), kế hoạch kiểm soát (trang riêng), hộp *Thêm từ hệ thống* (chọn nhiều + lọc). Thứ tự thi công theo pha 1 → 6 ([ADR-0176](../../docs/adr/0176-nhanh-du-an-manager-green-mot-module-nong-nghiep-go-trung-tam-sau-khi-commit-db-dev-rieng-mau-xanh-la-qua-bang-token-sau-pha.md) §5); trong Pha 1: Nhóm nuôi trồng → Loài → Giống, Hoạt chất, Thuốc, Phân bón, Thiết bị, Tác nhân, Vị trí, Dịch bệnh, Sản phẩm → Ngân hàng giá → Nhóm sản xuất → Nông hộ → Vườn → Ban quản lý.
