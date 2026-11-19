---
kind: quyet-dinh
scope: core
verified: chua-doi-chieu
---

# ADR-0137 — Mật khẩu hai role do lệnh cài database đặt không được nằm lại ở chỗ máy chủ Postgres lưu câu lệnh: lệnh tắt ghi câu lệnh trong phiên trước câu tạo role, và đòi superuser khi phải tạo role

> **Trạng thái:** Đã chấp nhận (2026-11-11)
>
> Bổ sung [ADR-0136](0136-cai-database-trong-bang-mot-lenh-bash-cap-quyen-va-nghiem-thu-thanh-tep-sql-tu-choi-database-khong-trong.md) quyết định 5 và 8. Mọi phần của ADR-0136 giữ nguyên hiệu lực.

## Bối cảnh

ADR-0136 quyết định 5 kể ba chỗ mật khẩu hai role `coreandskill_owner`, `coreandskill_app` không được nằm: tham số lệnh, tệp mới, lịch sử lệnh. Lượt `core-reviewer` BE vòng 1 ngày 2026-11-11 (finding F-01, 🔴) chỉ ra chỗ thứ tư mà quyết định đó không kể: **phía máy chủ**.

Câu tạo role của `database/cai-dat-db-moi.sh` mang mật khẩu dạng rõ tới máy chủ, ở cả hai chế độ. Chế độ thường dựng câu `CREATE ROLE … PASSWORD '<mật khẩu>'` rồi đưa vào `psql` qua stdin. `--compose` lấy mật khẩu bằng `\getenv` rồi nội suy ở phía `psql`. Tài liệu PostgreSQL, trang `CREATE ROLE`, cảnh báo đúng điều này: mật khẩu không mã hoá đi tới máy chủ dạng rõ và có thể vào log của máy chủ. Những chỗ máy chủ giữ văn bản câu lệnh:

- log máy chủ khi `log_statement` là `ddl` hay `all` — cấu hình hay gặp ở cụm cần kiểm toán;
- log máy chủ khi câu tạo role bị từ chối — `log_min_error_statement` mặc định ghi nguyên câu lỗi, chẳng hạn khi extension `passwordcheck` từ chối mật khẩu;
- log câu chậm và log lấy mẫu;
- `pg_stat_statements` khi cụm nạp nó;
- `pg_stat_activity`, trong lúc câu đang chạy.

Ở chế độ thường, cụm có thể dùng chung. Người đọc log cụm khi đó không nhất thiết là người được biết mật khẩu của ứng dụng. Log lại hay được chuyển sang hệ log tập trung và giữ lâu. Bộ che hiện có của lệnh — hàm `che_mat_khau` — chỉ che đầu ra của chính lệnh, không với tới máy chủ.

Cách chuẩn của PostgreSQL để không gửi mật khẩu dạng rõ là băm ở phía client thành verifier SCRAM-SHA-256 — việc `\password` của `psql` làm. Lượt thi công cùng ngày (`backend-expert`) đo được hai trở ngại: `\password` chỉ đọc mật khẩu từ terminal, nên không chạy được không tương tác; tự băm thì cần `openssl` đủ mới ở cả máy chạy lệnh lẫn container `db` — một phụ thuộc ngoài mới.

## Quyết định

`architect` chốt, theo finding của `core-reviewer`:

1. **Mật khẩu của hai role không được nằm lại ở chỗ nào máy chủ lưu câu lệnh** — log máy chủ, `pg_stat_statements` — ở cả hai chế độ của lệnh cài. Đây là chỗ thứ tư, nối vào ba chỗ của ADR-0136 quyết định 5.
2. **Cách đáp ứng: trong cùng phiên `psql`, ngay trước câu tạo role, lệnh tắt mọi đường ghi câu lệnh** — `log_statement`, log câu lỗi, log câu chậm, log lấy mẫu, và `pg_stat_statements.track_utility`. Cụm không nạp `pg_stat_statements` vẫn cài được. Một tham số không đặt được thì `psql` dừng **trước** câu tạo role.
3. **Phải tạo role thì tài khoản quản trị cụm phải là superuser** — các tham số ở điểm 2 chỉ superuser đặt được. Không phải superuser thì lệnh từ chối, mã 2, chưa ghi gì. Role đã có thì lệnh không gửi mật khẩu nào, nên không đòi điều này: người quản trị không phải superuser tạo trước hai role, đặt mật khẩu bằng `\password`, rồi chạy lệnh.
4. **Test bổ sung cho ADR-0136 quyết định 8.** Test nhóm `RequiresDocker` của chế độ thường dựng cụm có ghi câu lệnh, chạy lệnh cài, rồi đọc log **của máy chủ** và kiểm không có mật khẩu. Mỗi ca mở bằng một canary: câu tạo role gõ thẳng, không qua lệnh, phải để lại mật khẩu trong log của chính cụm đó — không thì phép kiểm xanh rỗng. `--compose` vẫn không có test tự động.
5. **Giá trị dev công khai nằm ngoài quyết định này.** `database/dev/tao-db-local.sql` đặt mật khẩu đã công khai trên GitHub ([ADR-0110](0110-db-cuc-bo-moi-dev-gia-tri-dev-cong-khai-trong-git-hoan-db-chung.md)).

## Phương án đã cân nhắc và vì sao loại

### Phương án A — Giữ ADR-0136 như cũ, ghi rủi ro vào hệ quả

Đây là phương án đơn giản nhất.

**Được:** không thêm mã, không thêm test.
**Mất:** mật khẩu của tài khoản ứng dụng nằm dạng rõ ở log cụm, có khi ở hệ log tập trung, trong suốt thời gian giữ log.
**Vì sao loại:** quyết định 5 đã chặn ba chỗ cùng loại vì đúng lý do này. Để hở chỗ thứ tư là chặn nửa vời, và chỗ hở nằm ở nơi người vận hành không nhìn thấy khi chạy lệnh.

### Phương án B — Gửi verifier SCRAM-SHA-256 tính ở phía client

**Được:** mật khẩu dạng rõ không bao giờ rời máy chạy lệnh, không cần quyền superuser, phủ cả `pg_stat_activity`.
**Mất:** `\password` không chạy không tương tác; tự băm cần `openssl` đủ mới ở cả máy chạy lệnh lẫn container `db` — phụ thuộc ngoài mới, và hai bản `openssl` có thể khác nhau. Verifier vẫn vào log, và là đầu vào cho phép dò mật khẩu offline. Extension `passwordcheck` không kiểm được độ mạnh của mật khẩu đã băm.
**Vì sao loại:** phụ thuộc ngoài mới ở hai nơi, cho một lợi ích mà điểm 2 đạt gần đủ. Cần phủ `pg_stat_activity` hay cụm không superuser thì xét lại — đó là quyết định của người dùng, vì nó thêm phụ thuộc.

### Phương án C — Tạo role không mật khẩu, người vận hành đặt sau bằng `\password`

**Được:** mật khẩu không bao giờ qua lệnh cài.
**Mất:** `--compose` mất tính không tương tác. Người vận hành gõ lại mật khẩu đã có trong `.env` — đúng bẫy gõ lệch mà ADR-0136 quyết định 5 đóng.
**Vì sao loại:** mở lại một lỗi đã đóng để đóng một lỗi khác. Đường này vẫn còn, làm tay, cho quản trị không phải superuser — điểm 3.

## Hệ quả

### Tích cực

- Mật khẩu hai role không vào log máy chủ, kể cả khi câu tạo role bị từ chối.
- Máy chủ vẫn nhận mật khẩu dạng rõ, nên `passwordcheck` và chính sách mật khẩu phía máy chủ vẫn kiểm được.
- Role tạo ra giống hệt role tạo tay: máy chủ tự băm như mọi lần.

### Tiêu cực

- **Phải tạo role thì cần superuser.** Cụm được quản lý mà tài khoản quản trị không phải superuser không còn tự tạo role được — người vận hành tạo trước bằng tay. Điều này nới rộng giới hạn mà ADR-0136 đã nhận ở mục *Hệ quả*: cụm mà tài khoản quản trị không đổi vai được thì lệnh không chạy.
- **`pg_stat_activity` vẫn thấy câu tạo role trong lúc nó chạy** — với superuser và role mang `pg_read_all_stats`. Khoảnh khắc ngắn, và người thấy đã có quyền gần như toàn cụm.
- **Danh sách tham số tắt log phải theo phiên bản PostgreSQL.** Bản sau thêm một đường ghi câu lệnh mới thì danh sách hở mà không gì báo; test chỉ bắt đường nó bật.
- **Câu tạo role lỗi thì log máy chủ không còn nguyên câu**: chẩn đoán đi qua đầu ra của lệnh — đã che mật khẩu.
- **Thêm mã và một lớp test phải giữ:** khối tắt log ở lệnh cài, và lớp test đọc log máy chủ.

### Dấu hiệu quyết định này bắt đầu sai

- Một bản cài thật phải dùng cụm mà tài khoản quản trị không phải superuser, và việc tạo role tay bị bỏ qua hay làm sai.
- Một bản PostgreSQL mới ghi câu lệnh qua một tham số chưa có trong khối tắt log.
- Test đọc log máy chủ bị tắt hay bị nới để cài cho xong.

### Rút lui nếu sai

1. Gỡ khối tắt log và phép từ chối quản trị không superuser khỏi `database/cai-dat-db-moi.sh`.
2. Gỡ lớp test đọc log máy chủ.
3. Viết ADR mới đổi trạng thái ADR này, ghi rủi ro vào hệ quả như phương án A — hoặc chọn phương án B nếu người dùng nhận phụ thuộc `openssl`.

Không dữ liệu nào phải sửa: role tạo ra không khác gì.

## Sáu câu hỏi

| Câu | Trả lời |
| --- | --- |
| Vấn đề thật, đã đo chưa | Đo bằng đọc mã, rồi bằng test: canary của mỗi ca cho thấy câu tạo role gõ thẳng để lại mật khẩu trong log của cụm có ghi câu lệnh |
| Phương án đơn giản hơn | A — loại vì quyết định 5 đã chặn ba chỗ cùng loại |
| Chi phí vận hành | Không thêm thành phần chạy. Cụm không superuser phải tạo role tay. Danh sách tham số tắt log phải xem lại khi nâng bản lớn PostgreSQL |
| Ai bảo trì | Người sửa lệnh cài — test bắt ở CI. Thay đổi đi qua `core-reviewer`, vì lệnh nằm trong `core-paths` |
| Rút lui | Ba bước ở trên; không dữ liệu nào phải sửa |
| Core có biết nghiệp vụ | Không |

## Liên quan

- [ADR-0136](0136-cai-database-trong-bang-mot-lenh-bash-cap-quyen-va-nghiem-thu-thanh-tep-sql-tu-choi-database-khong-trong.md) quyết định 4, 5, 8 — ADR này **bổ sung**, không đổi phần nào.
- [`../database/script-runbook.md`](../database/script-runbook.md) §3.3 — cách gọi lệnh, đường tạo role tay cho quản trị không phải superuser.
