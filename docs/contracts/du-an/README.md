---
kind: tham-chieu
scope: du-an
verified: 2026-11-21
---

# `contracts/du-an/` — card hợp đồng của module dự án

Card của các tài nguyên thuộc module dự án, tách khỏi card Core để mục lục Core ([`../README.md`](../README.md)) không nhắc tên module nào — [ADR-0167](../../adr/0167-module-trung-tam-mot-khoa-ba-cach-viet-schema-trung-tam-bang-class-giu-ten-khoa-quyen-trong-migration-dau-fe-goi-http-go-module-vi-du-chua-cho-ngan-hang.md) quyết định 6. Khuôn card, ba trạng thái, envelope, tham số danh sách, bảo mật chung: [`../README.md`](../README.md) §2–§9, áp nguyên cho thư mục này. Điều kiện 1 của §3 ở đó đọc thư mục `Controllers/` của project `Endpoints` của module, không đọc thư mục của Core.

| Card | Module | Nội dung |
| --- | --- | --- |
| [`administrative-units.md`](administrative-units.md) | `nong-nghiep` | Đơn vị hành chính Tỉnh → Xã (hai endpoint chỉ đọc, `[AuthenticatedOnly]`) và hình dạng địa chỉ trên bản ghi dùng cho mọi tài nguyên có địa chỉ |
| [`library.md`](library.md) | `nong-nghiep` | Thư viện danh mục mẫu, *Thêm từ hệ thống*: trang bản mẫu `library` và sao chép `library/copy` — hai endpoint dùng chung của mười một tài nguyên danh mục |
| [`me-household.md`](me-household.md) | `nong-nghiep` | Phạm vi nông hộ của phiên: hồ sơ nông hộ mà tài khoản đăng nhập liên kết tới, hay `null` |
| [`catalog.md`](catalog.md) | `nong-nghiep` | **Khuôn** danh mục nông nghiệp, dùng chung: hình dạng bản ghi (`source`, `libraryKey`, `version`), danh sách + tìm không dấu + lọc `source`/`isActive`, chi tiết, thêm, sửa, xoá mềm, xuất, nhập, mã lỗi chung `NONGNGHIEP.CATALOG.CODE_TAKEN` |
| [`crop-groups.md`](crop-groups.md) | `nong-nghiep` | Nhóm nuôi trồng: chỉ phần khác khuôn — lĩnh vực, hai đơn vị, nơi dùng khi xoá, cột xuất; không nhập tệp |
| [`crop-species.md`](crop-species.md) | `nong-nghiep` | Loài cây trồng kèm giai đoạn sinh trưởng: nhóm cha, thời gian, `stages`, lọc `cropGroupId`, cột nhập (mã nhóm), thư viện kèm bản cha |
| [`agri-products.md`](agri-products.md) | `nong-nghiep` | Sản phẩm nông nghiệp: thêm **nhiều dòng một lần** (trọn hoặc không), loài cha, nhóm suy từ loài, lọc `cropGroupId`/`cropSpeciesId` |
| [`crop-varieties.md`](crop-varieties.md) | `nong-nghiep` | Giống cây trồng: loài cha, đơn vị tính, mô tả; hình ảnh chưa có; thư viện rỗng |
| [`active-ingredients.md`](active-ingredients.md) | `nong-nghiep` | Hoạt chất / thành phần: nhóm vật tư, phân loại phụ thuộc nhóm, tình trạng kiểm soát, nơi dùng khi xoá (thuốc, phân bón), thư viện rỗng |
| [`pesticides.md`](pesticides.md) | `nong-nghiep` | Thuốc bảo vệ thực vật kèm bảng hoạt chất và bảng đối tượng phòng trừ (cách ly, tái nhập): 13 phân loại, doanh nghiệp vật tư, tìm theo tên hoạt chất, cột nhập (mã doanh nghiệp), thư viện rỗng |
| [`fertilizers.md`](fertilizers.md) | `nong-nghiep` | Phân bón kèm bảng thành phần: 5 phân loại, doanh nghiệp vật tư, cột nhập, thư viện rỗng |
| [`equipment.md`](equipment.md) | `nong-nghiep` | Thiết bị – dụng cụ: phân loại, 12 đơn vị tính, thư viện rỗng |
| [`input-suppliers.md`](input-suppliers.md) | `nong-nghiep` | Doanh nghiệp vật tư đầu vào: địa chỉ, điện thoại, mã số thuế, nơi dùng khi xoá; không xuất, nhập, thư viện |
| [`diseases.md`](diseases.md) | `nong-nghiep` | Dịch bệnh, dịch hại: một tác nhân, một vị trí gây bệnh, nhiều loài mắc bệnh (`speciesIds`), 12 danh mục pháp lý, lọc theo nhóm tác nhân / nhóm nuôi trồng, nơi dùng khi xoá (thuốc), cột nhập (mã tác nhân, mã vị trí), thư viện rỗng |
| [`pathogens.md`](pathogens.md) | `nong-nghiep` | Tác nhân gây hại: 8 nhóm tác nhân, tên khoa học, lọc `pathogenGroup`, nơi dùng khi xoá (dịch bệnh), thư viện rỗng |
| [`disease-locations.md`](disease-locations.md) | `nong-nghiep` | Vị trí gây bệnh: chỉ mô tả, lĩnh vực mặc định không nhập, nơi dùng khi xoá (dịch bệnh), thư viện rỗng |
| [`price-bank.md`](price-bank.md) | `nong-nghiep` | Ngân hàng giá vật tư: **không theo khuôn danh mục** — dòng giá = vật tư (5 nhóm, id đa hình) + đơn giá VND nguyên; sửa chỉ đổi giá, ghi chú, Hoạt động; nhập theo mã vật tư; không thư viện; thẻ Nhân công chưa làm |
| [`production-groups.md`](production-groups.md) | `nong-nghiep` | Nhóm sản xuất: loài, sản phẩm chính, tiêu chuẩn (22 mã), toạ độ, địa chỉ; số tính ra (số nông hộ, tổng diện tích, năng lực sản xuất); mã khoá khi sửa; xoá chặn khi còn nông hộ; chưa ảnh, không xuất/nhập |
| [`management-boards.md`](management-boards.md) | `nong-nghiep` | Ban quản lý của nhóm: thành viên = nông hộ của nhóm + Loại vai trò/Vai trò chữ tự do, ô chọn nông hộ, danh sách vai trò; tự gỡ khi hộ ngừng/đổi nhóm/bị loại |
| [`households.md`](households.md) | `nong-nghiep` | Nông hộ: nhóm bắt buộc nhưng được *Loại bỏ khỏi nhóm*, sáu trường hồ sơ, địa chỉ, liên kết tài khoản `userId` (ô chọn người dùng của đơn vị, `ACCOUNT_TAKEN`), tự sửa hồ sơ, xuất tệp; không nhập |
| [`gardens.md`](gardens.md) | `nong-nghiep` | Vườn của nông hộ (đường dẫn và khoá quyền `plots`): mã `<mã nông hộ>.nnn` hệ thống cấp, diện tích, năng lực, địa chỉ riêng, quyền sở hữu; chưa ảnh, chưa nhập |
| [`production-processes.md`](production-processes.md) | `nong-nghiep` | Quy trình sản xuất (pha 2): bản đang soạn + phiên bản đã xuất bản không đổi, cấu trúc 1/2/3 cấp (giai đoạn → công đoạn → công việc mẫu, ba cờ, ngày thứ N, vật tư), lưu nháp, xuất bản, dừng hoạt động, lịch sử phiên bản, nhân bản, thư viện quy trình mẫu trong mã (xem, sao chép thành bản nháp); không nhập/xuất tệp |
| [`disease-regulations.md`](disease-regulations.md) | `nong-nghiep` | Quy định xử lý dịch bệnh, dịch hại (pha 2): loài, dịch bệnh, tiêu chuẩn, mô tả, bật/tắt Hoạt động (quyền `update-status`), xoá chặn khi mùa vụ chọn; tệp đính kèm chưa có; không nhập/xuất, không thư viện |
| [`seasons.md`](seasons.md) | `nong-nghiep` | Mùa vụ (pha 2): cấp nhóm, ghim phiên bản quy trình đã xuất bản, bốn trạng thái, vườn của mùa vụ không chồng thời gian, Khởi chạy một giao dịch (công việc theo quy trình × vườn + kế hoạch sản xuất + kế hoạch chi phí), xem trước khởi chạy, Hoàn thành chặn việc bắt buộc, Huỷ kèm lý do, hộp chọn vườn, dải tổng; phạm vi nông hộ; không xoá |
| [`production-plans.md`](production-plans.md) | `nong-nghiep` | Kế hoạch sản xuất (pha 2, chỉ xem): một kế hoạch cho mỗi mùa vụ đã khởi chạy, số tính từ vườn của mùa vụ, cây quy trình đã chốt kèm ngày dự kiến theo công việc mẫu, dải tổng |
| [`cost-plans.md`](cost-plans.md) | `nong-nghiep` | Kế hoạch chi phí (pha 2, chỉ xem): dự toán chốt lúc khởi chạy (vật tư = định mức × diện tích × đơn giá Ngân hàng giá; nhân công cần đơn giá giờ, hôm nay chưa có nguồn), dòng dự toán, thiếu đơn giá, dải tổng |
| [`tasks.md`](tasks.md) | `nong-nghiep` | Công việc (pha 2): hai nguồn (theo quy trình, phát sinh), vòng đời báo hoàn thành → chờ duyệt → duyệt / yêu cầu làm lại, Quá hạn tính khi đọc, số đếm theo trạng thái, 14 lý do phát sinh, hộ ngừng hoạt động, người báo thay; phạm vi nông hộ; không xoá |
| [`disease-diaries.md`](disease-diaries.md) | `nong-nghiep` | Nhật ký dịch bệnh, dịch hại (pha 2): nông hộ tự ghi theo vườn, ngày ghi nhận, quy định của mùa vụ cùng bệnh, yêu cầu cấp phát vật tư (chỉ ghi trạng thái, Pha 3 nối phiếu); không sửa, không xoá; phạm vi nông hộ |
| [`procurement-plans.md`](procurement-plans.md) | `nong-nghiep` | Kế hoạch thu mua (pha 4): đợt (sản lượng, đơn giá công bố cho nông hộ, người phụ trách), vòng đời Khởi tạo → Chốt → Hoàn thành, sửa ghi chú sau chốt, xoá khi chưa có phiếu; cấp nhóm; xuất tệp |
| [`harvests.md`](harvests.md) | `nong-nghiep` | Thu hoạch (pha 4): màn **chỉ xem** hai chế độ theo kế hoạch / khác, tổng hợp từ kỳ dự báo và phiếu thu mua hoàn thành |
| [`purchase-orders.md`](purchase-orders.md) | `nong-nghiep` | Phiếu thu mua (pha 4): hai hình thức theo kế hoạch / khác trong một form, tổng tiền tính, còn nợ nhập tay, kiểm tra chất lượng, sản phẩm phụ, Lưu nháp → Hoàn thành khoá, số đếm hai chế độ xem; cấp nông hộ; xuất tệp |
| [`sale-requests.md`](sale-requests.md) | `nong-nghiep` | Phiếu yêu cầu bán hàng (pha 4): nông hộ gửi, cán bộ xác nhận / từ chối kèm lý do, đã xử lý không đổi lại; cấp nông hộ |
| [`yield-forecasts.md`](yield-forecasts.md) | `nong-nghiep` | Dự báo sản lượng thu hoạch (pha 2): kỳ Tháng/Tuần/Quý/Tự chọn theo mùa vụ, trạng thái theo ngày cộng đóng tay, số dự báo của từng nông hộ (ghi đè, cộng tổng), bốn thẻ tổng; phạm vi nông hộ; không xoá |
| [`material-warehouse-config.md`](material-warehouse-config.md) | `nong-nghiep` | Cấu hình kho vật tư (pha 3): đọc có mặc định khi đơn vị chưa mở màn, công tắc lô/hạn/mùa vụ/âm kho (ba công tắc), khuôn số bốn loại phiếu kèm xem trước thuần, khoá công tắc đổi bộ chiều khi đã có chứng từ ghi sổ |
| [`material-warehouses.md`](material-warehouses.md) | `nong-nghiep` | Kho vật tư (pha 3): kho vật lý/ảo, kho cấp nhóm (phạm vi nhóm), mã tự sinh hay tự khai, địa chỉ hai cấp, người phụ trách; xoá chặn khi có tồn/chứng từ; đọc tồn theo lô/mùa vụ (`balances`) |
| [`material-receipts.md`](material-receipts.md) | `nong-nghiep` | Phiếu nhập kho vật tư (pha 3) và **khuôn chứng từ kho** dùng chung nhập/xuất/điều chuyển: hai pha DRAFT/POSTED, Ghi sổ trọn khối dưới khoá kho, số chứng từ cấp lúc Lưu, chiều tồn theo cấu hình, một lô một hạn, chứng từ hệ thống sinh, mã lỗi chung |
| [`material-issues.md`](material-issues.md) | `nong-nghiep` | Phiếu xuất kho vật tư (pha 3): cấp phát nhóm, huỷ, trả; đối tượng nhận; chống âm kho ở Lưu và Ghi sổ; phiếu xuất cấp phát nông hộ sinh từ yêu cầu |
| [`material-transfers.md`](material-transfers.md) | `nong-nghiep` | Phiếu điều chuyển kho vật tư (pha 3): một bước, kho xuất và kho nhập từng dòng, sinh kèm phiếu xuất và phiếu nhập hệ thống trong cùng giao dịch |
| [`material-opening-stocks.md`](material-opening-stocks.md) | `nong-nghiep` | Tồn đầu kỳ vật tư và kết chuyển năm (pha 3): khai báo lần đầu (nháp → chốt sổ), kết chuyển từng kho một giao dịch, chạy lại không trùng, năm đã chốt chặn ghi sổ |
| [`material-stocktakes.md`](material-stocktakes.md) | `nong-nghiep` | Kiểm kê kho vật tư (pha 3): lấy sổ sách, nhập số đếm, cân bằng sinh phiếu nhập/xuất kiểm kê, mỗi kho một đợt dở, tồn sổ lệch thì lấy lại |
| [`material-requisitions.md`](material-requisitions.md) | `nong-nghiep` | Phiếu yêu cầu cấp phát vật tư (pha 3, cấp nông hộ): nông hộ tự lập và chỉ thấy phiếu của mình, cán bộ duyệt/từ chối, duyệt sinh phiếu xuất nháp, liên kết nhật ký dịch bệnh |
| [`produce-warehouse-config.md`](produce-warehouse-config.md) | `nong-nghiep` | Cấu hình kho nông sản (pha 5): khuôn của kho vật tư kèm hai công tắc `trackByGrade`, `useGroupWarehouse`, chữ số 3/4/5, không độ dài tối đa |
| [`produce-warehouses.md`](produce-warehouses.md) | `nong-nghiep` | Kho nông sản (pha 5): khuôn kho vật tư, mã kho tuỳ chọn khi tự sinh, kho nhóm chỉ khi bật công tắc, tồn có chiều phân loại |
| [`produce-classifications.md`](produce-classifications.md) | `nong-nghiep` | Danh mục Phân loại sản phẩm hai cấp (pha 5): thêm, sửa, xoá nút, mục lá, đã dùng thì không xoá; khoá `classification` |
| [`produce-opening-stocks.md`](produce-opening-stocks.md) | `nong-nghiep` | Tồn kho nông sản đầu kỳ và chốt sổ năm (pha 5): khuôn vật tư, dòng có phân loại, hạn không bắt buộc |
| [`produce-receipts.md`](produce-receipts.md) | `nong-nghiep` | Phiếu nhập kho nông sản và **khuôn chứng từ nông sản** (pha 5): kho ở đầu phiếu, phân loại, nguồn nhập, nhập thu mua từ phiếu thu mua, chờ duyệt kho nhận (duyệt, từ chối), cờ người phụ trách kho nhận |
| [`produce-issues.md`](produce-issues.md) | `nong-nghiep` | Phiếu xuất kho nông sản (pha 5): bốn loại tạo tay, lý do huỷ bắt buộc khi xuất huỷ |
| [`produce-transfers.md`](produce-transfers.md) | `nong-nghiep` | Điều chuyển kho nông sản (pha 5): hai bước (xuất trừ ngay, nhập chờ kho nhận duyệt), điều kiện ≥ 2 kho vật lý |
| [`produce-stocktakes.md`](produce-stocktakes.md) | `nong-nghiep` | Kiểm kê kho nông sản (pha 5): khuôn vật tư, dòng đếm theo phân loại |
| [`document-attachments.md`](document-attachments.md) | `nong-nghiep` | Tệp đính kèm của chín chứng từ kho và phiếu thu mua: purpose và giới hạn theo loại, tải lên lúc Lưu qua `/core/files`, `attachmentIds` trong `POST`/`PUT`, `attachments` ở chi tiết, quyền tải về theo bản ghi chủ, khoá theo trạng thái |
| [`home.md`](home.md) | `nong-nghiep` | Trang chủ nông nghiệp (pha 6, chỉ đọc): dashboard đơn vị mười một chỉ số một lượt (bảy thẻ, ba biểu đồ, bảng công việc quá hạn) và trang của tài khoản Nông hộ; không chọn tháng; mỗi khối `null` khi người gọi thiếu quyền Xem nguồn; không khoá quyền của trang |
| [`staff-options.md`](staff-options.md) | `nong-nghiep` | Ô chọn người phụ trách: tra cứu người dùng Hoạt động của đơn vị (id, tên), tìm chữ, tối đa 20; cổng Thêm hoặc Sửa của kho, kế hoạch thu mua, kế hoạch kiểm soát; thay lối `GET /core/users` đòi `core.user.read` |
