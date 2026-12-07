---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Trang chủ nông nghiệp — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `TC-`. Luật chung `CH-`: [`../README.md`](../README.md) §4 (áp CH-BR-01, 13). Mục ghi *Chốt* là người dùng hoặc kiến trúc sư đã quyết; `⏳ P6-Qnn` là **giả định** (đề xuất mặc định, chưa duyệt, không chặn thi công). **Nguồn không có nội dung**: menu *Trang chủ 2* của VNPT Green báo "Chưa có Dashboard được thiết lập"; cây chức năng của vai trò có thêm mục *Trang chủ NH* (chưa đọc được). Danh sách chỉ số dưới đây là **đề xuất của BA** (người dùng yêu cầu chạy trọn, lấy mặc định đơn giản nhất), **chỉ gồm chỉ số đã có dữ liệu ở Pha 1–5**, mỗi chỉ số ghi pha và tài nguyên nguồn. Spec màn: `docs/Design/Screens/79-nong-nghiep-trang-chu-nong-nghiep.md`.

| | |
| --- | --- |
| **Phân loại** | Module `nong-nghiep` — Pha 6 |
| **Ngày** | 2026-11-27 (đọc giao diện) · 2026-11-28 (chốt 11 chỉ số, giả định) |
| **Trạng thái** | Đã đặc tả, chưa thi công — giả định: ⏳ P6-Q14, P6-Q15, P6-Q22 ([`../README.md`](../README.md) §7) |

## 1. Bối cảnh và phạm vi

Trang đầu tiên sau đăng nhập (`/trang-chu`), nối vào khung qua seam trang chủ của Core. Có **ba hình**, chọn lúc dựng: **dashboard của đơn vị**, **trang của tài khoản Nông hộ** (tài khoản liên kết nông hộ — CH-BR-13) và **trang chào của Core** (khi không khối nào vẽ được). Số do **máy chủ tính**; mọi số trong một đơn vị; tài khoản nông hộ chỉ đếm bản ghi **của hộ mình**.

**Có:** 11 chỉ số của dashboard đơn vị (TC-US-02), trang của tài khoản Nông hộ (TC-US-03), quyền xem theo khối.

**KHÔNG:**
- Chỉ số của **Pha 6** (kiểm soát nội bộ, thông báo) trên dashboard đơn vị — thêm khi cần.
- **Tồn kho thấp**: Pha 3 và 5 chưa có ngưỡng tồn tối thiểu; thay bằng *Phiếu nhập chờ kho nhận duyệt* (chỉ số 5).
- **Bộ lọc thời gian, chọn tháng**: không có; thẻ và biểu đồ 8, 9 là **hiện trạng hôm nay**, biểu đồ 10 là **cửa sổ cố định 12 tháng kết thúc ở tháng hiện tại**.
- Người dùng tự cấu hình thẻ, kéo thả, thêm biểu đồ.

## 2. User Story

### TC-US-01 — Mở trang chủ sau đăng nhập

> Là người dùng, tôi muốn vào một trang đầu tiên khi đăng nhập, để bắt đầu làm việc.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| TC-AC-01.1 | Người dùng đăng nhập, **không** liên kết nông hộ, có quyền Xem ít nhất một tài nguyên nguồn của chỉ số | Vào hệ thống | Mở **dashboard của đơn vị** với các khối mà người đó có quyền Xem nguồn |
| TC-AC-01.2 | Người dùng không có quyền ở menu nào của module | Mở trang chủ | Vẫn mở được, không báo lỗi; hiện **trang chào của Core** (không khối nào vẽ được) |
| TC-AC-01.3 (CH-BR-13) | Người dùng **liên kết nông hộ** | Vào hệ thống | Mở **trang của tài khoản Nông hộ** (TC-US-03), không phải dashboard đơn vị |
| TC-AC-01.4 (CH-BR-01) | Hai đơn vị | Mở trang chủ | Mỗi người chỉ thấy số của đơn vị mình |

### TC-US-02 — Mười một chỉ số của dashboard đơn vị

> Là quản trị hay cán bộ kỹ thuật, tôi muốn thấy ngay việc nào đang chờ và quy mô sản xuất, để biết việc cần làm trước.

Bảng **chốt đúng 11 chỉ số** (đề xuất BA, giả định ⏳ P6-Q22). Mỗi khối chỉ hiện khi người xem có quyền **Xem tài nguyên nguồn** (cột *Cần quyền Xem*); thiếu quyền thì **không vẽ khối** (không khối trống, không lỗi).

| # | Chỉ số (hình) | Pha · tài nguyên nguồn | Cần quyền Xem |
| --- | --- | --- | --- |
| 1 | **Mùa vụ đang chạy** — thẻ số (mùa vụ trạng thái *Trong mùa vụ*) | Pha 2 · `seasons` | Mùa vụ |
| 2 | **Công việc quá hạn** — thẻ số | Pha 2 · `tasks` | Công việc |
| 3 | **Công việc chờ duyệt** — thẻ số (*Chờ duyệt* + *Chờ duyệt phát sinh*) | Pha 2 · `tasks` | Công việc |
| 4 | **Yêu cầu cấp phát chờ phê duyệt** — thẻ số | Pha 3 · `material-requisitions` | Yêu cầu cấp phát |
| 5 | **Phiếu nhập chờ kho nhận duyệt** — thẻ số (phiếu nhập nông sản trạng thái *Chờ duyệt kho nhận*) | Pha 5 · `produce-receipts` | Phiếu nhập nông sản |
| 6 | **Nông hộ đang hoạt động** — thẻ số kèm chữ phụ "n nhóm sản xuất" | Pha 1 · `households`, `production-groups` | Nông hộ |
| 7 | **Tổng diện tích vườn (ha)** — thẻ số | Pha 1 · `plots` | Vườn |
| 8 | **Công việc theo trạng thái** — biểu đồ tròn (số công việc mỗi trạng thái) | Pha 2 · `tasks` | Công việc |
| 9 | **Mùa vụ theo trạng thái** — biểu đồ cột (Khởi tạo, Trong mùa vụ, Hoàn thành, Đã huỷ) | Pha 2 · `seasons` | Mùa vụ |
| 10 | **Nhật ký dịch bệnh 12 tháng** — biểu đồ đường (số lần ghi nhận mỗi tháng) | Pha 2 · `disease-diaries` | Nhật ký dịch bệnh |
| 11 | **Công việc quá hạn nhiều nhất** — bảng mười dòng theo số ngày quá hạn giảm dần | Pha 2 · `tasks` | Công việc |

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| TC-AC-02.1 | Đơn vị có 4 mùa vụ *Trong mùa vụ*, 2 *Hoàn thành* | Mở dashboard | Thẻ 1 hiện `4`; biểu đồ 9 có cột *Trong mùa vụ* = 4, *Hoàn thành* = 2 |
| TC-AC-02.2 | Đơn vị có 3 công việc quá hạn, 5 chờ duyệt | Mở dashboard | Thẻ 2 = `3`, thẻ 3 = `5`; biểu đồ 8 chia theo trạng thái, tổng bằng số công việc |
| TC-AC-02.3 | Đơn vị có 12 nông hộ *Hoạt động* (1 *Ngừng hoạt động*) thuộc 3 nhóm | Mở dashboard | Thẻ 6 = `12`, chữ phụ "3 nhóm sản xuất" (nông hộ ngừng không đếm) |
| TC-AC-02.4 | Vườn *Hoạt động* tổng 8,5 ha, vườn *Ngừng hoạt động* 2 ha | Mở dashboard | Thẻ 7 = `8,5 ha` |
| TC-AC-02.5 | Có 2 phiếu nhập nông sản *Chờ duyệt kho nhận* | Mở dashboard | Thẻ 5 = `2` |
| TC-AC-02.6 (TC-BR-03) | Hôm nay 28/11/2026 | Xem biểu đồ 10 | 12 điểm từ **12/2025** tới **11/2026**; tháng không có nhật ký là **0** |
| TC-AC-02.7 | Có 15 công việc quá hạn | Xem bảng 11 | Đúng **10** dòng, thứ tự số ngày quá hạn giảm dần; có liên kết *Xem tất cả* tới danh sách công việc lọc *Quá hạn* |
| TC-AC-02.8 | Người dùng chỉ có quyền Xem Mùa vụ | Mở dashboard | Chỉ thẻ 1 và biểu đồ 9; **không** có thẻ, biểu đồ nào của công việc, cấp phát… |
| TC-AC-02.9 | Đơn vị chưa có dữ liệu | Mở dashboard | Các thẻ hiện `0`, biểu đồ rỗng có chữ "chưa có dữ liệu", bảng 11 rỗng; không lỗi |
| TC-AC-02.10 | Bấm thẻ 2 | — | Mở danh sách công việc đã lọc *Quá hạn* (nếu có quyền tới đích; không thì thẻ không bấm được) |
| TC-AC-02.11 (TC-BR-03) | Dashboard đang mở | Tìm bộ lọc thời gian / chọn tháng | **Không có** |

### TC-US-03 — Trang của tài khoản Nông hộ

> Là nông hộ, tôi muốn thấy việc của hộ mình ngay sau đăng nhập, để biết hôm nay cần làm gì. Số chỉ đếm bản ghi **của hộ mình** (CH-BR-13).

Khối (mỗi khối chỉ hiện khi có quyền Xem nguồn; ⏳ P6-Q22): thẻ **Vườn của tôi** (Pha 1 · `plots`, kèm tổng ha) · **Mùa vụ tôi tham gia** (Pha 2 · `seasons` có vườn của hộ) · **Công việc cần làm** (Pha 2 · `tasks`: chưa thực hiện + yêu cầu làm lại) · **Công việc quá hạn** (Pha 2 · `tasks`) · thẻ thêm **Yêu cầu cấp phát đang chờ** (Pha 3 · `material-requisitions` của hộ) · khối **Việc cần làm của tôi** (bảng tối đa 10 dòng theo ngày dự kiến tăng dần, quá hạn lên đầu) · khối **lối tắt** (*Hồ sơ nông hộ của tôi*, *Nhật ký dịch bệnh*) · khối **Kết quả kiểm tra gần nhất** (Pha 6 · `control-assessments`, tối đa 5 dòng, **chỉ khi vai trò có quyền Xem kết quả đánh giá**; vai trò *Nông hộ* gợi ý ở README §5 **không** cấp quyền này). **Không biểu đồ.**

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| TC-AC-03.1 (CH-BR-13) | Nông hộ `Nguyễn Thị Xuân` có 1 vườn 1,9 ha, 2 công việc cần làm, 1 quá hạn; hộ khác có 5 công việc | Đăng nhập bằng tài khoản của hộ | Thẻ *Vườn của tôi* `1` (1,9 ha), *Công việc cần làm* `2`, *Công việc quá hạn* `1`; **không** cộng công việc của hộ khác |
| TC-AC-03.2 | Như trên | Nhìn bảng *Việc cần làm của tôi* | Tối đa 10 dòng, ngày dự kiến tăng dần, công việc quá hạn lên đầu |
| TC-AC-03.3 | Nông hộ không có quyền Xem công việc | Mở trang | Không có thẻ công việc, không có bảng việc cần làm |
| TC-AC-03.4 | Nông hộ vai trò gợi ý (không có quyền Xem kết quả đánh giá) | Mở trang | **Không** có khối *Kết quả kiểm tra gần nhất* |
| TC-AC-03.5 | Nông hộ bị *Loại bỏ khỏi nhóm* | Mở trang | Mô tả đầu trang ghi "Chưa thuộc nhóm nào"; số vườn của hộ vẫn hiện |
| TC-AC-03.6 | Nông hộ *Ngừng hoạt động* | Mở trang | Có cảnh báo "chưa tạo được chứng từ mới" (NH-AC-05.10) |
| TC-AC-03.7 | Không khối nào vẽ được | Mở trang | Hiện trang chào của Core |

## 3. Business Rule

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| TC-BR-01 | Trang chủ **không có khoá quyền riêng**; mọi người dùng đã đăng nhập của đơn vị mở được | — | Giả định ⏳ P6-Q15 |
| TC-BR-02 | **Mỗi khối** chỉ hiện khi người xem có quyền **Xem tài nguyên nguồn** của khối; số liệu thuộc đúng đơn vị; tài khoản liên kết nông hộ chỉ đếm bản ghi của hộ mình | Thiếu quyền: không vẽ khối | Giả định ⏳ P6-Q22; CH-BR-13 |
| TC-BR-03 | **Không chọn tháng, không bộ lọc thời gian**: thẻ và biểu đồ 8, 9 là hiện trạng hôm nay; biểu đồ 10 là **12 tháng cố định** kết thúc ở tháng hiện tại, tháng trống = 0 | — | Giả định ⏳ P6-Q22 |
| TC-BR-04 | **Chỉ 11 chỉ số** ở TC-US-02, chỉ lấy từ Pha 1–5; mỗi chỉ số có pha và tài nguyên nguồn như bảng | — | Giả định ⏳ P6-Q22 (người dùng yêu cầu chạy trọn, mặc định đơn giản nhất) |
| TC-BR-05 | **Trạng thái "quá hạn"** của công việc do Pha 2 định nghĩa; trang chủ chỉ đếm theo định nghĩa đó, không tự tính khác | — | Pha 2 (`cong-viec/`) |
| TC-BR-06 | Ba hình trang chủ: dashboard đơn vị / trang Nông hộ / trang chào của Core; chọn theo **liên kết nông hộ** và theo **khối vẽ được** | — | CH-BR-13; ⏳ P6-Q15 |

## 4. Quyền

Không có khoá riêng của trang. Mỗi khối theo quyền Xem của tài nguyên nguồn (cột *Cần quyền Xem*).

## 5. Dữ liệu

Không có bảng của trang chủ. Số liệu là **lời đọc tổng hợp** của máy chủ trên bảng của Pha 1–5 (backend thi công, không đặt tên trường ở đây).

## 6. Thông báo riêng

Không.

## 7. Giả định còn lại

Giả định (⏳) áp cho menu này: P6-Q14, P6-Q15, P6-Q22. Nội dung từng giả định, đề xuất mặc định và lý do: [`../README.md`](../README.md) §7. Quyết định đã chốt: §8.
