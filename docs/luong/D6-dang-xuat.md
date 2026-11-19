---
kind: luat
scope: core
verified: chua-doi-chieu
---

# `D6` — Đăng xuất

📐 **ĐÍCH ĐẾN — CHƯA THI CÔNG.**

> Luồng ngắn nhất trong cả khu, và là luồng **luôn phải chạy được** — kể cả khi mọi cửa khác đang đóng.

---

## 1. Ai bắt đầu, ở đâu

Người dùng đã đăng nhập, từ menu tài khoản.

## 2. Điều kiện trước

| Cần có | Ghi chú |
| --- | --- |
| Một phiên bất kỳ | **Kể cả phiên đang bị buộc đổi mật khẩu** — đây là một trong bốn cửa mở của luồng `D2` |
| Token chống giả mạo | Đăng xuất là request ghi |

## 3. Các bước

| # | Ai làm | Hệ thống làm gì | Chi tiết ở |
| --- | --- | --- | --- |
| 1 | Người dùng | `POST /api/v1/core/auth/logout` | [`../contracts/auth.md`](../contracts/auth.md) §4 |
| 2 | BE | Xoay security stamp của tài khoản — **mọi phiên** của nó, trên mọi máy, kể cả bản sao cookie, trả 401 ở request kế tiếp; ghi dòng nhật ký `core.user.logout` | cùng trên §4 |
| 2b | BE | Xoá cookie của trình duyệt đang gọi — **kể cả khi bước 2 hỏng** | cùng trên §4 |
| 3 | FE | Xoá trạng thái cục bộ, quay về màn đăng nhập | |
| 4 | FE | 🛑 **Lấy lại token chống giả mạo** — token đang giữ gắn với danh tính người vừa đăng xuất | [`../contracts/auth.md`](../contracts/auth.md) §1.1 |

### Vì sao đăng xuất là một request ghi, không phải một liên kết

Một liên kết đăng xuất mà chỉ cần mở đường dẫn là **đăng xuất được người khác**: trang bất kỳ nhúng một ảnh trỏ tới đường dẫn đó sẽ đá người dùng ra. Không nguy hiểm, nhưng khó chịu và hoàn toàn tránh được — nên nó là `POST` kèm token chống giả mạo, như mọi request ghi.

### Vì sao nó nằm trong bốn cửa mở của luồng `D2`

Một người bị buộc đổi mật khẩu mà **không thoát được** là một tài khoản bị nhốt. Họ có thể đang đăng nhập nhầm tài khoản, hoặc đơn giản là muốn dừng lại.

## 4. Hỏng ở đâu — và người dùng thấy gì

> 📖 Loại lỗi và HTTP status của từng mã: [`../contracts/auth.md`](../contracts/auth.md) §4 và §11. Bảng dưới chỉ giữ `code`.

| Ca | Mã lỗi | Thấy gì |
| --- | --- | --- |
| Chưa đăng nhập | `CORE.AUTH.NOT_AUTHENTICATED` | FE nên coi là đã ở trạng thái mong muốn, không hiện lỗi |
| Thiếu token chống giả mạo | `CORE.AUTH.CSRF_REJECTED` | 🛑 Người dùng **không thoát được**, và không hiểu vì sao. FE phải lấy token trước khi gọi |
| FE xoá trạng thái mà request hỏng | không có mã lỗi, hoặc `CORE.CONCURRENCY.CONFLICT` | Người dùng thấy mình đã đăng xuất, nhưng stamp chưa xoay: phiên ở máy khác và bản sao cookie vẫn còn hiệu lực ở server |
| Người dùng đăng nhập ở hai máy | không có mã lỗi | Máy kia trả 401 ở request kế tiếp và về màn đăng nhập — cố ý, người dùng chốt *đăng xuất mọi máy* |
| Bước 4 bị bỏ | không có mã lỗi riêng | 🛑 Lần đăng nhập kế tiếp trên cùng trang bị `CORE.AUTH.CSRF_REJECTED`, dù người dùng gõ đúng mọi ô |

## 5. Quan hệ với đơn vị

**Thuộc đơn vị của chính tài khoản.** Luồng ghi đúng một bản ghi — tài khoản của người gọi — và một dòng nhật ký ở đơn vị của nó. Tài khoản vận hành đang làm việc trong một đơn vị khác thì tra và xoay ở **đơn vị gốc**, không ở đơn vị đang làm việc.

## 6. Câu chưa trả lời được

Không còn câu riêng của luồng này. Đăng xuất từng máy, xem mình đang đăng nhập ở đâu: **không có** — cần kho phiếu phía server ([`../adr/0160-dang-xuat-xoay-security-stamp-huy-moi-phien-quan-tri-buoc-dang-xuat-mot-nguoi-khong-them-bang-phien.md`](../adr/0160-dang-xuat-xoay-security-stamp-huy-moi-phien-quan-tri-buoc-dang-xuat-mot-nguoi-khong-them-bang-phien.md) phương án B). Quản trị buộc một người đăng xuất: [`../contracts/users.md`](../contracts/users.md) §14.
