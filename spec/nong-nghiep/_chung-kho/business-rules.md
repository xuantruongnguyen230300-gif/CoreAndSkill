---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Kho — luật dùng chung cho kho vật tư (Pha 3) và kho nông sản (Pha 5)

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `KHO-`. Module `nong-nghiep` (Manager Green, nhánh `projects/manager-green/dev`), dùng chung Pha 3 và Pha 5. Luật nền của mọi menu kho. Nhãn `⏳ P?-Qnn` là **giả định đã chọn** theo quyết định người dùng 28/11/2026 (mọi câu còn mở lấy đề xuất mặc định đơn giản nhất): không chặn thi công, xem lại khi thử tay; câu hỏi gốc và phương án khác ở [`gia-dinh-pha-3-5.md`](gia-dinh-pha-3-5.md). Nhãn **(đọc từ giao diện)** là điều quan sát trực tiếp ở hệ thống nguồn ngày 27/11/2026.

| | |
| --- | --- |
| **Phân loại** | Module `nong-nghiep`. **Giả định** động cơ kho có đưa lên Core hay không — xem README mục 6 (việc của architect) |
| **Nguồn** | Màn và form đọc từ hệ thống đang chạy, chỉ đọc; gần hết danh sách rỗng nên **không thấy luật tính** |
| **Trạng thái** | Đã chốt hướng 28/11/2026, chưa thi công; mục `⏳` là giả định |

## 1. Phạm vi

**Có:** luật chung của chứng từ kho (nhập, xuất, điều chuyển, kiểm kê, tồn đầu kỳ), tồn kho theo lô, ghi sổ, mã tự sinh.

**Bản đầu chỉ lĩnh vực Trồng trọt** (người dùng chốt 28/11/2026): danh mục vật tư gồm giống cây trồng, thuốc bảo vệ thực vật, phân bón, thiết bị – dụng cụ; **không** thuốc thú y, thức ăn chăn nuôi, giống vật nuôi, thuỷ sản, ao, chuồng.

**KHÔNG:** ngưỡng tồn tối thiểu và cảnh báo tồn thấp (giả định: không làm; không có ngưỡng tồn) · danh mục vật tư / nông sản / đơn vị tính (Pha 1) · công việc, nhật ký dịch bệnh sinh nhu cầu vật tư (Pha 2) · báo cáo tồn kho, thẻ kho (nguồn không thấy — P3-Q11) · giá trị tồn kho, đơn giá nhập xuất (nguồn không có cột — P3-Q09) · bán hàng nông sản ra ngoài.

## 2. Từ vựng

| Thuật ngữ | Nghĩa (theo chữ của hệ thống nguồn) |
| --- | --- |
| Chứng từ kho | Phiếu nhập, phiếu xuất, phiếu điều chuyển, phiếu kiểm kê, tồn đầu kỳ |
| Khởi tạo | Chứng từ đã lưu, **chưa ghi sổ** (nguồn: trạng thái `Khởi tạo`; ở nông sản có nút `Lưu nháp`) |
| Ghi sổ | Bước xác nhận chứng từ; nguồn có nút **Ghi sổ** và trạng thái `Đã ghi sổ`. Việc ghi sổ **làm đổi tồn** là giả định ⏳ P3-Q05 |
| Lô (batch) | Nhóm hàng cùng một số lô; có hạn sử dụng |
| Tồn | Số lượng hiện có của một mặt hàng trong một kho (theo lô ⏳ P3-Q02) |
| Tồn khả dụng | Cột `Tồn khả dụng` ở phiếu xuất nông sản; nghĩa chưa rõ ⏳ P3-Q06 |
| Kho vật lý / Kho ảo | Theo định nghĩa ở màn cấu hình nguồn: vật lý có vị trí thực, ảo chỉ là thực thể dữ liệu |
| DNLK | Doanh nghiệp liên kết (chữ của nguồn, chưa rõ quan hệ với "đơn vị" — P5-Q08) |

## 3. User Story

### KHO-US-01 — Ghi sổ phiếu nhập làm tăng tồn

> Là thủ kho, tôi muốn phiếu nhập chỉ tăng tồn khi tôi ghi sổ, để số tồn trong hệ thống khớp hàng đã thực sự vào kho. ⏳ P3-Q05

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| KHO-AC-01.1 ⏳ P3-Q05 | Kho A chưa có `Phân NPK`; phiếu nhập 1 dòng: Kho A, Phân NPK, lô L01, 100 kg, hạn 31/12/2027 | Bấm **Lưu** | Phiếu ở trạng thái `Khởi tạo`; tồn `Phân NPK` lô L01 tại Kho A vẫn **0** |
| KHO-AC-01.2 ⏳ P3-Q05 | Như trên, phiếu `Khởi tạo` | Bấm **Ghi sổ** | Phiếu `Đã ghi sổ`; tồn lô L01 tại Kho A = **100 kg** |
| KHO-AC-01.3 | `Quản lý theo lô hàng` **bật**; lô L01 Kho A đang tồn 100; phiếu nhập khác cùng kho, cùng mặt hàng, cùng lô L01, 50 kg | Ghi sổ | Tồn lô L01 = **150**; vẫn **một** lô L01 (không tách hai lô) |
| KHO-AC-01.4 | `Quản lý theo lô hàng` bật; phiếu nhập cùng mặt hàng, lô **L02**, 20 kg | Ghi sổ | Tồn L01 giữ 150, tồn L02 = 20; hai lô tách riêng |
| KHO-AC-01.4a | `Quản lý theo lô hàng` bật; dòng nhập để trống `Số lô` | Lưu | Từ chối, đúng ô `Số lô` (công tắc ghi "bắt buộc nhập số lô") |
| KHO-AC-01.4b | Đơn vị chưa mở màn cấu hình, hoặc `Quản lý theo lô hàng` tắt | Lập phiếu nhập | Ô `Số lô` không bắt buộc, bỏ trống; tồn cộng theo (kho, mặt hàng): một dòng tồn, không tách theo lô |
| KHO-AC-01.4c | `Theo dõi kho theo mùa vụ` bật; nhập Phân NPK Kho A cho mùa vụ M1 100, rồi cho M2 50 | Ghi sổ cả hai | Tồn tách theo mùa vụ: M1 = 100, M2 = 50 (không cộng thành 150) |
| KHO-AC-01.4f ⏳ P3-Q32 | Phiếu **vật tư**, `Theo dõi kho theo mùa vụ` bật | Mở dòng phiếu nhập, phiếu xuất, điều chuyển, tồn đầu kỳ, kiểm kê | Dòng có ô **Mùa vụ bắt buộc**, để tồn có đủ chiều; tắt thì dòng **không** có ô Mùa vụ (nguồn không có ô này ở form vật tư dù công tắc bật — giả định theo ADR-0180) |
| KHO-AC-01.4d | `Quản lý theo lô hàng` bật; lô L01 của Phân NPK Kho A đã có hạn sử dụng 31/12/2027 | Nhập thêm cùng kho, mặt hàng, lô L01 nhưng hạn 30/06/2028 | Từ chối KHO-TB-08 (một lô một hạn dùng); tồn không đổi. Cùng lô, **cùng** hạn thì cộng dồn (KHO-AC-01.3) |
| KHO-AC-01.4e | Đơn vị chưa từng mở màn cấu hình (**mọi công tắc tắt**: lô, hạn sử dụng, mùa vụ, phân loại, ba công tắc âm kho) | Lập phiếu nhập Phân NPK 100 kg, ghi sổ; rồi lập phiếu xuất 150 kg | Phiếu nhập **không** đòi số lô, hạn, mùa vụ, phân loại; phiếu xuất 150 bị chặn KHO-TB-02 (tồn 100, âm kho tắt) |
| KHO-AC-01.5 | Phiếu nhập **không có dòng** | Ghi sổ | Từ chối, KHO-TB-01; trạng thái giữ `Khởi tạo` |
| KHO-AC-01.6 | Dòng thiếu Số lô, hoặc Hạn sử dụng (vật tư), hoặc Số lượng ≤ 0 | Lưu hoặc Ghi sổ ⏳ P3-Q05 | Từ chối, báo **đúng ô** sai (CH-TB-04 kiểu); không có gì được lưu |
| KHO-AC-01.7 ⏳ P3-Q05 | Hai người cùng mở phiếu `Khởi tạo` P1 | Cả hai bấm Ghi sổ | Tồn chỉ tăng **một lần**; người bấm sau thấy KHO-TB-04 |
| KHO-AC-01.8 ⏳ P3-Q07 | Phiếu `Đã ghi sổ` | Mở phiếu | **Không** có Sửa, Xoá, Ghi sổ lại |
| KHO-AC-01.9 ⏳ P3-Q21 | Kho nhập đang `Ngừng hoạt động` | Chọn kho ở dòng phiếu mới | Kho **không** có trong danh sách chọn |
| KHO-AC-01.10 | Tài khoản có `create` nhưng không có `post` | Mở phiếu `Khởi tạo` | Có Lưu, **không** có Ghi sổ ⏳ P3-Q16 |

### KHO-US-02 — Ghi sổ phiếu xuất làm giảm tồn

> Là thủ kho, tôi muốn phiếu xuất trừ đúng lô tôi chọn và không cho xuất quá số đang có, để không xuất hàng không có. ⏳ P3-Q03, P3-Q04

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| KHO-AC-02.1 ⏳ P3-Q03 | Kho A, Phân NPK, L01 tồn 150, L02 tồn 20 | Thêm dòng xuất, chọn lô L01 | Cột **Tồn kho** (nông sản: `Tồn khả dụng`) của dòng hiện **150** |
| KHO-AC-02.2 | Dòng xuất L01 số lượng 40 | Ghi sổ | Phiếu `Đã ghi sổ`; L01 = **110**; L02 không đổi |
| KHO-AC-02.3 | `Cho phép xuất âm tồn kho` **tắt**; L01 tồn 110 | Lập dòng xuất L01 số lượng **200** | Từ chối KHO-TB-02 nêu tồn hiện có 110; **không** dòng nào được ghi, tồn không đổi. Chặn ở **cả Lưu lẫn Ghi sổ**: lúc Lưu kiểm sớm (đọc tồn, **không giữ chỗ**); lúc Ghi sổ kiểm có hiệu lực |
| KHO-AC-02.4 | Công tắc âm tắt; L01 tồn 150; một phiếu có **hai dòng** cùng L01, mỗi dòng 100 | Ghi sổ | Từ chối KHO-TB-02 (so tổng các dòng cùng lô, không so từng dòng) |
| KHO-AC-02.4a ⏳ P3-Q04 | Mọi công tắc âm áp cho bộ chiều đều **bật** (chung; theo lô nếu đang theo dõi lô; theo mùa vụ nếu đang theo dõi mùa vụ); L01 tồn 110 | Ghi sổ xuất 200 | Được; tồn L01 = −90. Cảnh báo hay không: giả định không cảnh báo |
| KHO-AC-02.4b | `Cho phép xuất âm tồn kho` bật, `Quản lý theo lô hàng` bật nhưng `… theo lô` **tắt**; lô L01 tồn 110 | Xuất 200 từ L01 | Từ chối KHO-TB-02: xuất âm chỉ được khi **mọi** công tắc áp cho bộ chiều đều bật (ADR-0180) |
| KHO-AC-02.5 ⏳ P3-Q06 | L01 tồn 150; hai phiếu `Khởi tạo` mỗi phiếu xuất 100 L01 | Ghi sổ phiếu 1, rồi phiếu 2 | Phiếu 1 thành công (tồn 50); phiếu 2 bị từ chối KHO-TB-02 (Lưu không giữ chỗ) |
| KHO-AC-02.6 | L01 tồn đúng 40; dòng xuất 40 | Ghi sổ | Thành công, tồn = **0** (xuất hết được); lô tồn 0 vẫn còn ở lịch sử |
| KHO-AC-02.7 | Dòng xuất số lượng 0 hoặc âm | Lưu | Từ chối, báo đúng ô Số lượng |
| KHO-AC-02.8 ⏳ P3-Q10 | L01 hạn sử dụng đã qua | Chọn lô L01 ở dòng xuất | Lô **vẫn chọn được**, dòng hiện hạn sử dụng; không chặn (đề xuất). Lô sắp/đã hết hạn mang **nhãn cảnh báo** ở ô chọn lô (giả định đơn giản nhất) |
| KHO-AC-02.9 | `Quản lý hạn sử dụng` bật, số ngày cảnh báo 30; lô L01 hết hạn sau 20 ngày | Xem lô | L01 được đánh dấu "sắp hết hạn" (đọc từ giao diện: ô `Cảnh báo … sắp hết hạn (số ngày trước)`); nhãn hiện ở ô chọn lô và bảng dòng, không chặn (giả định ⏳ P3-Q10) |

### KHO-US-03 — Mã kho, mã chứng từ tự sinh

> Là người dùng, tôi muốn số phiếu và mã kho do hệ thống sinh theo tiền tố đã cấu hình, để mã không trùng và dễ nhận ra loại chứng từ. *(đọc từ giao diện 27/11/2026: mã = tiền tố + [tháng/năm nếu bật reset] + số thứ tự, có dấu phân cách và số chữ số cấu hình; 4 loại phiếu — chi tiết ở `VTCH-US-02`)*

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| KHO-AC-03.1 | Cấu hình sinh mã: phiếu nhập tiền tố `PNK`, 3 chữ số, không reset; cột `Xem trước` hiện `PNK001` (hàm định dạng với số 1, **không đọc bộ đếm**) | Mở form Thêm phiếu nhập | Ô `Số phiếu nhập` hiện **"Tự sinh khi lưu"**, không sửa được; **chưa** có số thật |
| KHO-AC-03.1x | Như trên; chưa có phiếu nhập nào | Điền đủ rồi bấm `Lưu` lần đầu | Số thật hiện ngay sau Lưu: `PNK001`; phiếu nhập kế tiếp `PNK002` |
| KHO-AC-03.1y | Mở form Thêm phiếu nhập rồi `Hủy` (hoặc đóng) không Lưu, làm ba lần | Lưu phiếu nhập đầu tiên | Số là `PNK001`: **mở form không tiêu số**, nên không có lỗ hổng. Lý do: số cấp lúc Lưu lần đầu, bằng bộ đếm riêng, cùng giao dịch tạo phiếu (ADR-0180) |
| KHO-AC-03.1a | Bật reset theo `Tháng`, định dạng năm `yyyy`; `Xem trước` hiện `PNK112026001` | Lưu phiếu nhập đầu tiên của tháng 11/2026, rồi phiếu đầu tiên của tháng 12/2026 | `PNK112026001`, rồi `PNK122026001`: số thứ tự về 001 ở chu kỳ mới |
| KHO-AC-03.1b | Reset theo `Tháng`; cấp lúc 23:50 ngày 30/11/2026 giờ Việt Nam, ngày chứng từ ghi 02/12/2026 | Lưu | Mã thuộc **kỳ 11** (kỳ tính theo **ngày cấp**, giờ Việt Nam, không theo ngày chứng từ) |
| KHO-AC-03.1c | Reset theo `Tháng`; cấp lúc 00:10 ngày 01/12/2026 giờ Việt Nam | Lưu | Mã thuộc **kỳ 12**, số thứ tự 001 |
| KHO-AC-03.1d | Số chữ số = 3; đã cấp 999 số trong kỳ | Lưu phiếu tiếp theo | `PNK1000`: số vượt số chữ số được in đủ, không cắt |
| KHO-AC-03.2 | Đã có phiếu mã `PNK005`; xoá phiếu đó khi còn nháp | Lưu phiếu mới | Mã mới là `PNK006`: mã đã cấp **không cấp lại**, kể cả khi nháp bị xoá; **chấp nhận lỗ số** do xoá nháp |
| KHO-AC-03.3 | Hai người cùng lúc bấm `Lưu` phiếu nhập mới | Cả hai Lưu | Hai mã khác nhau, liền nhau |
| KHO-AC-03.4 | Cấu hình mã kho là `Tự khai báo mã kho khi thêm mới`; kho `K01` đã có | Thêm kho mã `K01` | Từ chối KHO-TB-05 (mã trùng — hành vi chặn trùng là giả định, nguồn chỉ có hai hình thức sinh mã); chọn mã khác được |
| KHO-AC-03.5 | Cấu hình mã kho **tự động** | Mở form Thêm kho | Ô `Mã kho` hiện mã tự sinh, không gõ được |
| KHO-AC-03.6 | Đã có `PN017`; đổi tiền tố phiếu nhập từ `PN` sang `NK` | Xem phiếu cũ, rồi Lưu phiếu mới | Phiếu cũ **giữ** `PN017`; phiếu mới `NK018` (bộ đếm chạy tiếp, **không** đặt lại theo tiền tố) |

## 4. Business Rule

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| KHO-BR-01 ⏳ P3-Q05 | Chứng từ có hai pha: `Khởi tạo` (lưu, sửa được, xoá được) và `Đã ghi sổ`. **Chỉ Ghi sổ mới đổi tồn.** `Lưu` kiểm đủ ô bắt buộc như `Ghi sổ` | KHO-TB-01, CH-TB-04 | Nút `Lưu`/`Ghi sổ` và trạng thái thấy ở nguồn; tác dụng lên tồn là giả định |
| KHO-BR-02 | Tồn tính theo bộ **(kho, mặt hàng)** cộng thêm các chiều **do cấu hình bật**: **lô** (công tắc `Quản lý theo lô hàng`, bật thì bắt buộc số lô), **mùa vụ** (`Theo dõi kho theo mùa vụ`: nhập, xuất, kiểm kê, tồn đầu kỳ theo mùa vụ), **phân loại sản phẩm** (chỉ nông sản). Nhập cùng bộ thì cộng dồn. Tắt lô thì tồn theo (kho, mặt hàng): ⏳ P3-Q02 (phần "tắt") | — | **Đọc từ giao diện 27/11/2026** (, `ns-cau-hinh*`); hệ quả khi tắt là giả định |
| KHO-BR-03 | **Âm tồn là công tắc cấu hình** (ba công tắc: chung, theo mùa vụ, theo lô). **Tắt** (hiện có ở tài khoản đọc): không tạo được phiếu xuất khi tồn không đủ; tổng xuất một bộ chiều trong một phiếu không vượt tồn. **Bật**: cho xuất âm. Kiểm ở bước Lưu hay Ghi sổ, và cảnh báo khi bật: ⏳ P3-Q04 | KHO-TB-02 | **Đọc từ giao diện** (câu ghi: "Tắt: không thể tạo phiếu xuất khi tồn kho không đủ") |
| KHO-BR-04 ⏳ P3-Q03 | Người dùng **chọn lô** ở từng dòng xuất; hệ thống không tự chia lô FIFO/FEFO | — | Nguồn: cột `Số lô` bắt buộc ở dòng xuất; cách chọn là giả định |
| KHO-BR-05 ⏳ P3-Q07 | Phiếu `Đã ghi sổ` **không sửa, không xoá**. Sai thì lập chứng từ ngược (nhập/xuất khác hoặc kiểm kê) | KHO-TB-03 | Giả định |
| KHO-BR-06 ⏳ P3-Q08 | Số lượng > 0. Tồn lưu theo **đơn vị tính gốc** của mặt hàng; đơn vị nhập/xuất chọn ở dòng được quy đổi theo bảng của danh mục | KHO-TB-06 | Nguồn có cột ĐVT nhập/xuất riêng; quy đổi là giả định |
| KHO-BR-07 | Mã chứng từ và mã kho do **cấu hình sinh mã** tạo: tiền tố từng loại phiếu (4 loại: nhập, xuất, điều chuyển, kiểm kê), dấu phân cách, số chữ số, tuỳ chọn reset theo tháng/năm. Số **cấp lúc Lưu lần đầu** bằng bộ đếm riêng của module, kỳ tính theo **ngày cấp, giờ Việt Nam**; trước Lưu ô hiện "Tự sinh khi lưu". Mã **duy nhất** trong đơn vị, không đổi khi sửa, **không cấp lại** (xoá nháp để lại lỗ số, chấp nhận). Đổi tiền tố không đổi mã cũ và không đặt lại bộ đếm | KHO-TB-05 | **Đọc từ giao diện** (tab sinh mã); cách cấp số: quyết định 28/11/2026 (ADR-0180 câu 4, 5) |
| KHO-BR-08 ⏳ P3-Q21 | Kho `Ngừng hoạt động` không chọn được trên chứng từ **mới**; chứng từ cũ giữ nguyên | — | Giả định |
| KHO-BR-09 ⏳ P3-Q24 | Ngày chứng từ thuộc kỳ/năm đã **chốt sổ** thì không Ghi sổ được | KHO-TB-07 | Nguồn: có trạng thái `Đã chốt sổ`; hệ quả là giả định |
| KHO-BR-10 | Ghi sổ **trọn phiếu hoặc không gì cả**: một dòng không hợp lệ thì không dòng nào được ghi | Phiếu giữ `Khởi tạo` | Luật nghiệp vụ nhất quán của ghi sổ; BA đề nghị, ít rủi ro — vẫn cần người dùng xác nhận |
| KHO-BR-11 ⏳ P3-Q12 | Chứng từ do hệ thống sinh từ chứng từ khác (điều chuyển, kiểm kê, cấp phát, chốt sổ) **không sửa/xoá tay**; muốn đổi thì đổi ở chứng từ gốc. **Một ngoại lệ có tên:** phiếu xuất `Xuất cấp phát cho Nông hộ` sinh từ yêu cầu cấp phát (`VTCP-US-03`), khi còn `Khởi tạo`, thủ kho được chọn **kho, lô, số lượng**; **nông hộ nhận và mặt hàng cố định, không đổi**; xoá được khi còn `Khởi tạo`; sau Ghi sổ **khoá hẳn** | KHO-TB-03 | Giả định; ngoại lệ: chọn đơn giản nhất 28/11/2026 |
| KHO-BR-12 ⏳ P3-Q21 | Kho, mặt hàng đã có tồn hoặc chứng từ thì **không xoá được** (đổi `Ngừng hoạt động` thay thế) | CH-TB-06 | Theo mẫu CH-BR-03 của dự án mẫu |
| KHO-BR-13 | Mọi thao tác làm đổi tồn hoặc đổi trạng thái chứng từ để lại dòng nhật ký hoạt động của Core | Thiếu: lỗi triển khai | Core có sẵn nhật ký; theo mẫu dự án mẫu |
| KHO-BR-14 | Dữ liệu kho thuộc một đơn vị; đơn vị khác không thấy | Như bản ghi không tồn tại | Luật nền Core (đa đơn vị) — phạm vi theo nhóm sản xuất: P3-Q31 |
| KHO-BR-15 ⏳ P3-Q27 | **Phạm vi dữ liệu theo nông hộ** (ADR-0179). Tài khoản **liên kết một hồ sơ nông hộ** chỉ thấy bản ghi **cấp nông hộ của hộ mình** và bản ghi **cấp nhóm sản xuất của nhóm mình** nếu vai trò có `read` (chỉ đọc). Cấp nông hộ: phiếu yêu cầu cấp phát, phiếu yêu cầu bán hàng, phiếu thu mua, dòng thu hoạch của hộ. Cấp nhóm: kế hoạch thu mua và đợt thu mua (kể cả đơn giá kế hoạch), bản ghi thu hoạch của nhóm, kho cấp nhóm. Không chủ thể (kho công ty, cấu hình, tồn, chứng từ kho thường): đọc theo quyền vai trò. Mở bản ghi hộ khác hay nhóm khác: như bản ghi không tồn tại. Tài khoản **không liên kết** nông hộ thấy theo vai trò như nhân viên | Như bản ghi không tồn tại | Quyết định 28/11/2026 (nông hộ tự đăng nhập, ADR-0179); "nhóm thấy bản ghi cấp nhóm" là mặc định kỹ thuật, bảng nào cấp nhóm do spec từng menu xác nhận |
| KHO-BR-16 | Mọi hoạt động kho nằm **trong một đơn vị**: `Xuất cho DNLK`, `Nhập từ Nhóm sản xuất`, `Chờ duyệt kho nhận` là luồng giữa các kho và nhóm của **cùng đơn vị**, **không xuyên đơn vị**. Thông báo chỉ trong ứng dụng | — | Quyết định 28/11/2026 (ADR-0176) |
| KHO-BR-17 | **Một lô một hạn dùng**: cùng kho, mặt hàng, lô (và mùa vụ, phân loại nếu theo dõi) mà hạn dùng khác thì từ chối | KHO-TB-08 | Quyết định 28/11/2026 (ADR-0180 câu 3) |
| KHO-BR-18 | **Giá trị mặc định khi đơn vị chưa mở màn cấu hình**: mọi công tắc tắt (lô, hạn sử dụng, mùa vụ, phân loại, âm kho chung, theo lô, theo mùa vụ); tiền tố `PNK`, `PXK`, `PDCK`, `PKK`; không reset; ba chữ số | — | Quyết định 28/11/2026 (ADR-0180 câu 1) |
| KHO-BR-22 ⏳ P5-Q02 | **Phân loại sản phẩm** (chỉ nông sản; khoá quyền `classification`): khi công tắc phân loại bật thì chọn phân loại **mục lá** là **bắt buộc** ở nhập, xuất, điều chuyển, kiểm kê **và tồn đầu kỳ**, và là một chiều của tồn; danh mục hai cấp do đơn vị khai ở cấu hình kho nông sản (`NSCH-US-04`); tắt thì không hiện ô | CH-TB-04 | Giả định đơn giản nhất 28/11/2026; công tắc và "bắt buộc": đọc từ giao diện |
| KHO-BR-19 | **Chứng từ chốt sổ năm tài chính** (loại nghiệp vụ `Chốt sổ năm tài chính`, một phiếu xuất và một phiếu nhập) do **kết chuyển năm** sinh kèm, **cùng một giao dịch** với việc đánh dấu kho đã chốt năm và tạo tồn đầu kỳ năm sau; cả hai `Đã ghi sổ`, không sửa/xoá tay, **tổng biến động bằng không** (tồn không đổi). Kết chuyển chạy lại cùng kho, cùng năm không tạo bản trùng | VTTK-TB-08 | Quyết định 28/11/2026 (ADR-0180 quyết định 6) |
| KHO-BR-20 | **Lưu** và **Ghi sổ** (hoàn thành) là **hai lệnh riêng**, không có lệnh gộp "Lưu rồi Ghi sổ": tồn đầu kỳ `Lưu nháp` / `Chốt sổ`, kiểm kê `Lưu` / `Cân bằng`, phiếu thu mua `Lưu nháp` / `Hoàn thành`, điều chuyển `Lưu` / `Điều chuyển`. Người thao tác bấm Lưu, kiểm lại, rồi bấm lệnh sau | — | Giả định đơn giản nhất 28/11/2026 |
| KHO-BR-21 | Chứng từ có **bảng dòng** (phiếu nhập, xuất, điều chuyển, kiểm kê, tồn đầu kỳ, phiếu thu mua) mở ở **trang riêng**, không hộp thoại; phiếu nhập và phiếu xuất có **một ngày chứng từ duy nhất** (`Ngày nhập kho`, `Ngày xuất kho`) — không có ngày chứng từ riêng | — | Giả định đơn giản nhất 28/11/2026 (nguồn có hai ngày ở phiếu nhập) |
| KHO-BR-23 ⏳ P3-Q33, P3-Q34 | **Tệp đính kèm của chứng từ** (người dùng chốt 02/12/2026; [ADR-0184](../../../docs/adr/0184-nhanh-du-an-tep-dinh-kem-mot-bo-kieu-chung-cho-moi-chung-tu-ke-ca-dieu-chuyen-nong-san-toi-da-10-tep-moi-tep-50-mb-doc-chua-nhan.md)): mọi chứng từ có khối tệp — phiếu nhập, xuất, **điều chuyển** (vật tư **và** nông sản), kiểm kê, tồn đầu kỳ (vật tư và nông sản) và phiếu thu mua. **Tối đa 10 tệp mỗi chứng từ; mỗi tệp tối đa 50 MB; không giới hạn tổng dung lượng.** **Một bộ loại tệp chung** cho mọi loại chứng từ — danh sách loại ở [`../../../docs/contracts/du-an/document-attachments.md`](../../../docs/contracts/du-an/document-attachments.md) §1, spec không chép lại. Giả định đang dùng khi người dùng chưa trả lời: `.doc`, `xlsx`, `csv` **chưa** nằm trong bộ chung | KHO-TB-09 | Người dùng 02/12/2026 (10 tệp, 50 MB mỗi tệp, một bộ chung, mọi chứng từ có khối tệp); phần `.doc`, `xlsx`, `csv` là giả định |

## 5. Quyền (đề xuất đặt tên — backend chốt)

Khuôn khoá `nong-nghiep.<tài-nguyên>.<thao-tác>`. Thao tác chung của chứng từ kho: `read`, `create`, `update`, `delete` (xoá phiếu `Khởi tạo`), **`post`** (Ghi sổ), `export` (nếu có). Khoá cụ thể từng menu: mục Quyền của tệp menu. Việc tách `post` khỏi `create`, và có buộc người lập ≠ người ghi sổ hay không: ⏳ P3-Q16.

## 6. Thông báo (chỉ ý nghĩa)

| # | Tình huống | Người dùng cần hiểu |
| --- | --- | --- |
| KHO-TB-01 | Phiếu không có dòng | Phải có ít nhất một dòng |
| KHO-TB-02 | Xuất vượt tồn | Nêu mặt hàng, lô, tồn hiện có, số định xuất |
| KHO-TB-03 | Sửa/xoá chứng từ đã ghi sổ hoặc do hệ thống sinh | Chứng từ đã khoá; nêu cách đúng (lập chứng từ ngược) |
| KHO-TB-04 | Ghi sổ lần hai / người khác vừa ghi | Phiếu đã được ghi sổ rồi |
| KHO-TB-05 | Mã trùng | Mã đã dùng |
| KHO-TB-06 | Đơn vị tính không quy đổi được | Nêu đơn vị đang chọn và đơn vị gốc |
| KHO-TB-07 | Ngày thuộc kỳ đã chốt | Kỳ đã chốt sổ; nêu ngày chốt |
| KHO-TB-08 | Cùng lô khác hạn dùng | Lô này đã có hạn dùng khác; nêu hạn hiện có |
| KHO-TB-09 | Tệp đính kèm không nhận được: sai loại, một tệp quá 50 MB, hoặc quá 10 tệp | Nêu tên tệp và lý do (loại không nhận / vượt 50 MB); quá 10 tệp thì nêu giới hạn 10 |

## 7. Đầu vào cho ADR dự án pha 3 (Ghi sổ, số chứng từ, chống âm kho)

Phần này chỉ nêu **luật nghiệp vụ** mà ADR phải bảo đảm; cách làm thuộc `architect`.

| # | Luật nghiệp vụ cần bảo đảm | Neo |
| --- | --- | --- |
| 1 | Ghi sổ một phiếu là **một khối trọn vẹn**: mọi dòng cùng đổi tồn hoặc không dòng nào; chỉ báo thành công sau khi tồn đã đổi | KHO-BR-10 |
| 2 | **Không ghi sổ hai lần**: hai người (hoặc hai lần bấm) cùng ghi sổ một phiếu thì đúng một lần có hiệu lực, người sau nhận KHO-TB-04 | KHO-AC-01.7 |
| 3 | **Chống âm kho khi đồng thời**: hai phiếu xuất khác nhau cùng ghi sổ trên cùng một bộ chiều tồn mà tổng vượt tồn thì tối đa một phiếu thành công (khi công tắc âm tồn tắt) | KHO-AC-02.3, 02.5 |
| 4 | **Số chứng từ** là bộ đếm riêng của module, theo (đơn vị, loại phiếu, chu kỳ reset tháng/năm nếu bật); hai người lập đồng thời không nhận trùng số; số cấp **lúc Lưu lần đầu** (mở form không tiêu số), kỳ tính theo ngày cấp giờ Việt Nam; số đã cấp **không cấp lại**, kể cả khi nháp bị xoá (chấp nhận thiếu số); số không đổi khi sửa | KHO-AC-03.1, 03.1y, 03.2, 03.3, KHO-BR-07 |
| 5 | Chứng từ do hệ thống sinh (điều chuyển, kiểm kê, cấp phát, kết chuyển) sinh **cùng khối** với chứng từ gốc khi chứng từ gốc ghi sổ: cả hai hoặc không | KHO-BR-11 |
| 6 | Kết chuyển năm chạy lại không tạo bản trùng | VTTK-AC-02.7 |
| 7 | Mọi Ghi sổ để lại dấu vết nhật ký; biến động tồn có sổ riêng để truy nguồn | KHO-BR-13 |
| 8 | Ghi sổ không xuyên đơn vị | KHO-BR-14, KHO-BR-16 |

## 8. Giả định đang dùng và câu hỏi còn mở

Toàn bộ ở [`gia-dinh-pha-3-5.md`](gia-dinh-pha-3-5.md): P3-Q01…Q11 (mô hình và tồn), Q12…Q17 (chứng từ), Q24 (kỳ chốt), Q33…Q34 (bộ loại tệp đính kèm).
