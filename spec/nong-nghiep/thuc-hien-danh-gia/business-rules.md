---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Thực hiện đánh giá — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `DG-`. Câu hỏi: [`../README.md`](../README.md). **Nguồn không có màn nào cho việc làm đánh giá** (có thể chạy trên app di động hoặc trong chi tiết kế hoạch); chỉ suy từ trạng thái kế hoạch *Chờ đánh giá / Đang đánh giá / Hoàn thành*. Mọi thứ ⏳ P6-Q09 (và Q03, Q04, Q10).

| | |
| --- | --- |
| **Phân loại** | Module `nong-nghiep` — Pha 6, Kiểm soát nội bộ |
| **Ngày** | 2026-11-27 (đọc giao diện) · 2026-11-28 (người dùng chốt, kiến trúc sư ADR-0176) |
| **Trạng thái** | Đã đặc tả, chưa thi công — `⏳` là **giả định** (không chặn thi công), liệt kê ở [`../README.md`](../README.md) §7 |

## 1. Bối cảnh và phạm vi

Với mỗi **nông hộ** trong một kế hoạch đã chốt có một **phiếu đánh giá**. Người phụ trách trả lời bộ câu hỏi cho nông hộ đó; hệ thống tính **điểm %** và **Đạt/Không đạt** (ngưỡng của bộ).

**Có (đề xuất):** danh sách phiếu của một kế hoạch; mở phiếu, trả lời, lưu nháp, hoàn thành; xem kết quả (theo phiếu, theo kế hoạch, theo nông hộ).

**KHÔNG:** làm trên app di động tại hiện trường, ảnh, định vị, chữ ký (⏳ P6-Q09) · sửa phiếu đã hoàn thành · hành động khắc phục/tái đánh giá tự động (⏳ P6-Q10) · nhiều người cùng làm một phiếu · thông báo tự động.

Dữ liệu mẫu là minh hoạ.

## 2. User Story

### DG-US-01 — Xem phiếu đánh giá của kế hoạch

> Là người phụ trách, tôi muốn thấy những nông hộ tôi phải đánh giá và tiến độ.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| DG-AC-01.1 (⏳ P6-Q09) | Kế hoạch `KS-0001` `Chờ đánh giá` có 5 nông hộ, phụ trách `Võ Thanh Trai` | `Võ Thanh Trai` mở chi tiết kế hoạch | Danh sách 5 phiếu: Nông hộ, Nhóm, Ngày dự kiến, Trạng thái phiếu `Chưa làm` |
| DG-AC-01.2 (⏳ P6-Q09) | Người dùng **không** là người phụ trách và **không** có quyền Xem `control-assessments` | Mở chi tiết kế hoạch | Không thấy khối phiếu / không có nút Thực hiện; mở phiếu theo địa chỉ như không tồn tại |
| DG-AC-01.3 (CH-BR-08) | Có `read` nhưng không có `perform` | Mở phiếu | Xem được kết quả, **không** trả lời được |
| DG-AC-01.4 | Kế hoạch `Mới` | Mở chi tiết | Chưa có phiếu nào |

### DG-US-02 — Làm phiếu đánh giá

> Là người phụ trách, tôi muốn trả lời bộ câu hỏi cho một nông hộ, để có kết quả đánh giá.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| DG-AC-02.1 (⏳ P6-Q21) | Phiếu `Chưa làm` của `Nguyễn Thị Xuân`; kế hoạch `Chờ đánh giá` | Người phụ trách **mở phiếu từ chi tiết kế hoạch** (nút *Thực hiện*) | Màn gửi **lệnh bắt đầu phiếu**: phiếu thành `Đang làm`, kế hoạch thành `Đang đánh giá` (nếu là phiếu đầu tiên), rồi hiện biểu mẫu theo thứ tự nhóm, câu của bộ |
| DG-AC-02.1b (⏳ P6-Q21) | Phiếu `Chưa làm`; người có quyền Xem nhưng **không** là người phụ trách | Mở phiếu | Phiếu **vẫn `Chưa làm`** (chỉ xem không đổi trạng thái); không có nút Thực hiện |
| DG-AC-02.1c (⏳ P6-Q21) | Lệnh bắt đầu phiếu thất bại | Mở phiếu | Không hiện biểu mẫu; báo lỗi kèm *Thử lại*; phiếu giữ `Chưa làm` |
| DG-AC-02.2 (⏳ P6-Q02) | Câu `Chọn 1 đáp án` | Chọn một đáp án | Chỉ chọn được một |
| DG-AC-02.3 (⏳ P6-Q02) | Câu `Chọn nhiều đáp án` | Chọn hai đáp án | Chọn được nhiều |
| DG-AC-02.4 (⏳ P6-Q02) | Câu `Văn bản tự do` | Gõ nhận xét | Lưu chữ; không tính điểm |
| DG-AC-02.5 (Nguồn; ⏳ P6-Q19) | Câu `Thang điểm` (thang **1–10**) | Chọn 4 | Lưu 4; điểm câu `0,4` (4 ÷ 10 × điểm tối đa 1); chọn 11 hoặc 0 thì không nhận |
| DG-AC-02.6 (⏳ P6-Q09) | Đã trả lời một phần | Bấm Lưu nháp | Lưu; phiếu `Đang làm`; mở lại thấy câu trả lời |
| DG-AC-02.7 (⏳ P6-Q09) | Còn câu **chưa trả lời** | Bấm Hoàn thành | Không hoàn thành; chỉ ra câu thiếu (mọi câu bắt buộc trả lời) |
| DG-AC-02.8 (⏳ P6-Q03, P6-Q04) | Bộ 4 câu chấm được, trả lời đúng 3, ngưỡng đạt 70% | Hoàn thành | Phiếu `Đã hoàn thành`; điểm `75%`; kết quả `Đạt` |
| DG-AC-02.9 (⏳ P6-Q03, P6-Q04) | Như trên, trả lời đúng 2 | Hoàn thành | Điểm `50%`; `Không đạt` |
| DG-AC-02.10 (⏳ P6-Q04) | Điểm đúng bằng ngưỡng (70%) | Hoàn thành | `Đạt` (≥) |
| DG-AC-02.16 (⏳ P6-Q18, Q19) | Bộ `Trọng số theo mức độ`: câu A `Chính yếu` trả lời đúng, câu B `Thứ yếu` loại `Thang điểm` chọn 5 | Hoàn thành | Điểm = (1 × 2 + 0,5 × 1) ÷ (2 + 1) × 100 = **83,33%** |
| DG-AC-02.11 (⏳ P6-Q09) | Phiếu `Đã hoàn thành` | Mở | Chỉ đọc; không sửa, không làm lại |
| DG-AC-02.12 (⏳ P6-Q07) | Mọi phiếu của kế hoạch `Đã hoàn thành` | Xem kế hoạch | Trạng thái `Hoàn thành` |
| DG-AC-02.13 (⏳ P6-Q07) | Kế hoạch `Hủy` | Mở phiếu | Không làm được |
| DG-AC-02.14 (⏳ P6-Q09) | Ô ghi chú phiếu | Nhập 1.001 ký tự | Không lưu; tối đa 1.000 |
| DG-AC-02.15 (⏳ P6-Q05) | Sau khi hoàn thành, bộ/câu hỏi gốc đổi nội dung (nếu được phép) | Mở phiếu | Hiện **nội dung và đáp án lúc làm**, điểm không đổi |

### DG-US-03 — Xem kết quả đánh giá

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| DG-AC-03.1 (⏳ P6-Q10) | Kế hoạch có 3 phiếu hoàn thành (80%, 50%, 90%), ngưỡng 70% | Xem kết quả kế hoạch | Mỗi nông hộ một dòng: điểm %, `Đạt`/`Không đạt`; tổng số Đạt `2`, Không đạt `1` |
| DG-AC-03.2 (⏳ P6-Q10) | Nông hộ đã được đánh giá ở hai kế hoạch | Xem chi tiết nông hộ | Danh sách các lần đánh giá: kế hoạch, ngày hoàn thành, điểm, kết quả |
| DG-AC-03.3 (⏳ P6-Q10) | Phiếu `Không đạt` | — | **Không** có hành động khắc phục tự động nào |

## 3. Business Rule

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| DG-BR-01 | Chốt kế hoạch sinh **một phiếu cho mỗi nông hộ**; phiếu: `Chưa làm` → `Đang làm` → `Đã hoàn thành` | — | ⏳ P6-Q09 |
| DG-BR-02 | Chỉ **người phụ trách** của kế hoạch (và quyền `perform`) làm được phiếu | Khác: nút ẩn | ⏳ P6-Q09 |
| DG-BR-03 | Hoàn thành khi **mọi câu** đã trả lời; phiếu hoàn thành **khoá** | DG-TB-01 | ⏳ P6-Q09 |
| DG-BR-04 | Điểm % và kết quả theo BCH-BR-04 và BCH-BR-03: điểm ≥ ngưỡng là Đạt | — | ⏳ P6-Q03, P6-Q04 |
| DG-BR-05 | Phiếu lưu **bản chụp** câu hỏi và đáp án tại lúc làm | — | ⏳ P6-Q05 |
| DG-BR-06 | Không đính kèm tệp/ảnh; có ghi chú chữ cho cả phiếu | — | ⏳ P6-Q09 |
| DG-BR-07 | Kết quả không kích hoạt hành động khác | — | ⏳ P6-Q10 |
| DG-BR-08 | **Bắt đầu phiếu** là **một lệnh riêng** của người phụ trách (phiếu `Chưa làm` → `Đang làm`, kế hoạch → `Đang đánh giá` nếu là phiếu đầu); mở **xem** phiếu không đổi trạng thái. Đây là **đề xuất của BA** theo spec màn 76 (nhân viên mở phiếu từ kế hoạch kiểm soát); **bỏ được** nếu việc đánh giá làm trên ứng dụng di động | — | Giả định ⏳ P6-Q21 |

## 4. Quyền

`nong-nghiep.control-assessments.read` · `perform` (gợi ý).

## 5. Dữ liệu

`control_assessment`: `control_plan_id`, `household_id`, `status`, `score_percent`, `passed`, `note`, `completed_at`, `completed_by` (id trần người dùng). `control_assessment_answer`: `control_assessment_id`, `question_snapshot` (nội dung, loại, đáp án lúc làm), `answer`, `is_correct`. Cột chung README §6.

## 6. Thông báo riêng

| # | Tình huống | Người dùng cần hiểu điều gì |
| --- | --- | --- |
| DG-TB-01 | Hoàn thành khi còn câu chưa trả lời | Chỉ ra câu còn thiếu |

## 7. Giả định còn lại

Giả định (⏳) áp cho menu này: P6-Q02, P6-Q03, P6-Q04, P6-Q05, P6-Q07, P6-Q09, P6-Q10. Nội dung từng giả định, đề xuất mặc định và lý do: [`../README.md`](../README.md) §7. Quyết định đã chốt: §8.
