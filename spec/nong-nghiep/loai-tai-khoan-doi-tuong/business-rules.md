---
kind: luat
scope: du-an
verified: chua-doi-chieu
---

# Loại tài khoản và Đối tượng người dùng — luật nghiệp vụ

> 📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.** Tiền tố mã `LTK-`. Câu hỏi: [`../README.md`](../README.md). **Phân quyền (đơn vị, tài khoản, vai trò, ma trận quyền màn × thao tác) đã có ở Core** — spec này **chỉ ghi phần nghiệp vụ** còn lại và những gì **bỏ**. Mục ghi *Chốt* là người dùng hoặc kiến trúc sư đã quyết;

| | |
| --- | --- |
| **Phân loại** | Module `nong-nghiep` — Pha 1, Quản trị hệ thống (phần nghiệp vụ) |
| **Ngày** | 2026-11-27 (đọc giao diện) · 2026-11-28 (người dùng chốt, kiến trúc sư ADR-0176) |
| **Trạng thái** | Đã đặc tả, chưa thi công — `⏳` là **giả định** (không chặn thi công), liệt kê ở [`../README.md`](../README.md) §7 |

## 1. Bối cảnh và phạm vi

Nguồn có hai khái niệm phân loại người dùng: **Loại tài khoản** (*Quản trị hệ thống cấp cao*, *Kênh bán hàng*, *Nông hộ*, *Doanh nghiệp*) và **Đối tượng** của vai trò/tài khoản (*Ban ICS*, *Quản lý kho của cấp công ty*, *Quản lý kho của cấp nhóm sản xuất*, *Quản trị dữ liệu*, *Quản trị hệ thống Doanh nghiệp*, *Nông hộ*; ví dụ gán thật: "Nhóm quyền cơ bản, Quản trị hệ thống Doanh nghiệp", "Nông hộ của Lĩnh vực Trồng trọt"). Danh sách tài khoản có thẻ số (Tổng số người dùng, Hoạt động, Bị khoá, Mới trong tháng), trạng thái tài khoản *Chưa kích hoạt / Hoạt động / Khóa*.

**Đọc thêm 27/11/2026** (ghi chú đọc giao diện (ngoài repo), mục [5], [6], từ lần đọc của BA Pha 2 tệp đọc giao diện của BA Pha 2 (ngoài repo), `um2.txt`): hộp *Thêm mới vai trò* có Mã\*, Tên\*, Mô tả (≤ 1.000), **Đối tượng\*** (bắt buộc; 4 giá trị chọn được: *Ban ICS*, *Quản lý kho của cấp công ty*, *Quản lý kho của cấp nhóm sản xuất*, *Quản trị dữ liệu*), Hoạt động, và **Danh sách chức năng** dạng cây theo menu với cột thao tác (*Xem*, *Danh sách*, *Tất cả*) — tức vai trò VNPT cũng là **chức năng × thao tác** như Core. Cây chức năng có ba mục **không hiện ở menu của tài khoản đang xem**: *Trang chủ NH*, *Danh mục về tiêu chuẩn*, *Thư viện biểu đồ*. Danh sách tài khoản có tài khoản loại **Nông hộ** (đối tượng *Nông hộ*, vai trò *Nông hộ của Lĩnh vực Trồng trọt*) do quản trị tạo hàng loạt (cùng giờ 26/11/2026 17:54): **ở VNPT nông hộ có tài khoản** (đã quyết P1-Q06: bản mới có làm không).

**Chốt 28/11/2026:** nông hộ **tự đăng nhập** (xem LTK-BR-04, LTK-US-03). **Đề xuất cho phần còn lại:** Core đã đủ — **bỏ** *Loại tài khoản* và *Đối tượng*; dùng vai trò của Core. Spec này ghi lại (a) cái **bỏ** và vì sao, (b) **bộ vai trò gợi ý**, (c) các **cột phụ** nếu người dùng muốn giữ.

**KHÔNG (đề xuất):** loại *Kênh bán hàng*, vai trò *Ban ICS* (nguồn không nói nghiệp vụ gì; ngoài phạm vi) · giới hạn dữ liệu theo nhóm cho vai trò *Quản lý kho cấp nhóm* (⏳ P1-Q07) · màn quản lý tài khoản, vai trò (đã có ở Core).

## 2. User Story

### LTK-US-01 — Phân quyền người dùng bằng vai trò của Core

> Là quản trị đơn vị, tôi muốn tạo vai trò và gán quyền màn × thao tác của module, để mỗi nhân viên chỉ thấy và làm phần việc của họ.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| LTK-AC-01.1 | Module đã khai các khoá `nong-nghiep.<tài-nguyên>.<thao-tác>` | Mở màn Vai trò của Core, xem bảng quyền một vai trò | Có hàng cho từng tài nguyên của hai pha (README §2) với đúng các ô thao tác mà tệp menu khai |
| LTK-AC-01.2 | Vai trò chỉ có `nong-nghiep.crop-species.read` | Tài khoản với vai trò đó mở menu | Thấy menu Loài cây trồng, không có Thêm, Sửa, Xoá, Nhập, Xuất |
| LTK-AC-01.3 | Tài khoản toàn quyền của đơn vị (cờ bypass của Core) | Mở mọi màn | Thấy mọi nút |
| LTK-AC-01.4 (⏳ P1-Q08) | Màn Vai trò và Tài khoản | Tìm ô *Đối tượng* hay *Loại tài khoản* | **Không có** (đã bỏ) |
| LTK-AC-01.5 (⏳ P1-Q08) | Đơn vị mới tạo | Mở màn Vai trò | **Không** có vai trò nào của module được seed sẵn (chỉ vai trò Quản trị của Core) |

### LTK-US-02 — Gợi ý bộ vai trò của module

> Là quản trị đơn vị, tôi muốn có gợi ý nhóm quyền, để tự tạo vai trò nhanh.

Không có AC chạy được (vai trò là dữ liệu của đơn vị). Gợi ý ở README §5, **chưa duyệt**.

### LTK-US-03 — Tài khoản nông hộ tự đăng nhập

> Là nông hộ, tôi muốn đăng nhập và chỉ làm việc với dữ liệu của hộ mình. **Chốt 28/11/2026 (P1-Q06).** AC chi tiết của phạm vi dữ liệu nằm ở `nong-ho/` (NH-US-05); dưới đây là phần của tài khoản và vai trò.

| # | Cho trước | Khi | Thì |
| --- | --- | --- | --- |
| LTK-AC-03.1 | Người dùng `0849510130` liên kết nông hộ `Nguyễn Thị Xuân`, vai trò *Nông hộ* có `nong-nghiep.households.read`, `nong-nghiep.plots.read` | Đăng nhập | Thấy menu Nông hộ, Vườn–ao–chuồng; không thấy menu không có quyền |
| LTK-AC-03.2 | Người dùng có vai trò đầy đủ quyền nhưng **liên kết nông hộ** | Mở màn Nông hộ | Vẫn chỉ thấy nông hộ của mình (phạm vi theo liên kết, không theo vai trò — NH-BR-12) |
| LTK-AC-03.3 | Người dùng liên kết nông hộ bị khoá ở màn Người dùng của Core | Đăng nhập | Từ chối như mọi tài khoản bị khoá (Core); hồ sơ nông hộ không đổi |
| LTK-AC-03.4 (Chốt ADR-0179; ⏳ P1-Q35) | Gỡ liên kết (xoá ô Tài khoản đăng nhập của nông hộ) | Người dùng đó đăng nhập lại | Thành người dùng không liên kết: thấy theo vai trò như nhân viên; **vai trò không bị khoá** (quản trị tự đổi vai trò nếu cần) |

## 3. Business Rule

| # | Luật | Vi phạm thì sao | Căn cứ |
| --- | --- | --- | --- |
| LTK-BR-01 | Phân quyền **chỉ qua vai trò và ma trận quyền màn × thao tác của Core**; module không thêm "loại tài khoản" hay "đối tượng" | — | ⏳ P1-Q08 |
| LTK-BR-02 | Không seed vai trò của module | — | ⏳ P1-Q08 (theo khuôn dự án mẫu) |
| LTK-BR-03 | Mọi người dùng có quyền xem một màn thấy dữ liệu **mọi nhóm** của đơn vị | — | ⏳ P1-Q07 |
| LTK-BR-04 | **Loại tài khoản "Nông hộ"** = tài khoản (người dùng Core) **liên kết với một hồ sơ nông hộ** (NH-BR-07); không có cột *Loại tài khoản* riêng ở màn Người dùng của Core. Nông hộ **tự đăng nhập trên web** | — | **Chốt 28/11/2026** (P1-Q06) |
| LTK-BR-06 | Tài khoản liên kết nông hộ chỉ thấy dữ liệu **của nông hộ mình** (NH-BR-12); tài khoản không liên kết thấy mọi nông hộ của đơn vị. Quyền màn × thao tác vẫn theo vai trò của Core; gợi ý vai trò *Nông hộ* ở README | — | Giả định ⏳ P1-Q07 |
| LTK-BR-05 | Đơn vị (doanh nghiệp, HTX, hội nông dân) là **đơn vị của Core**, phẳng | — | đã quyết P1-Q01 |

## 4. Quyền

Không có khoá riêng của menu này.

## 5. Dữ liệu

Không có bảng của module.

## 6. Thông báo riêng

Không.

## 7. Giả định còn lại

Giả định (⏳) áp cho menu này: P1-Q07, P1-Q08. Nội dung từng giả định, đề xuất mặc định và lý do: [`../README.md`](../README.md) §7. Quyết định đã chốt: §8.
